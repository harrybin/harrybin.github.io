import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { GiscusWidget } from "giscus";
import ts from "typescript";

const scriptJs = code => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ESNext } }).outputText;

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const layout = read("src/layouts/Layout.astro");
const post = read("src/layouts/PostDetails.astro");
const sessionScript = read("public/giscus-session.js");
const inlineScripts = [...layout.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const themeScript = inlineScripts.find(code => code.includes("applyTheme"));
const analyticsScripts = inlineScripts.filter(code => /cookieConsentV2|clarity\.ms/.test(code));
const consentKey = "clarityConsentV3";

function setup({ href = "https://example.test/about/", referrer = "", comments = false,
  storage = {}, failRead = false, failWrite = false, failRemove = false,
  failHistory = false, session = true } = {}) {
  const values = new Map(Object.entries(storage));
  const calls = [], tags = [];
  const location = new URL(href);
  location.reload = () => calls.push("reload");
  location.replace = url => calls.push(String(url));
  const history = { state: { index: 4, scrollY: 3 }, replaceState(state, _, url) {
    if (failHistory) throw new Error("SecurityError");
    this.state = state;
    location.href = url;
  } };
  const localStorage = {
    getItem: key => { if (failRead) throw new Error("SecurityError"); return values.get(key) ?? null; },
    setItem: (key, value) => { if (failWrite) throw new Error("QuotaExceededError"); values.set(key, value); },
    removeItem: key => { if (failRemove) throw new Error("SecurityError"); values.delete(key); },
  };
  const elements = Object.fromEntries(["cookie-banner", "cookie-accept", "cookie-decline", "consent-withdraw", "consent-status"]
    .map(id => [id, Object.assign(new EventTarget(), { hidden: true, textContent: "" })]));
  const window = Object.assign(new EventTarget(), { location, history, localStorage });
  const targetDocument = () => {
    const root = {}, meta = {};
    const el = data => ({ setAttribute: (key, value) => { data[key] = value; }, getAttribute: key => data[key] });
    return { root, meta, documentElement: el(root), querySelector: () => el(meta) };
  };
  const document = Object.assign(new EventTarget(), targetDocument(), {
    referrer, currentScript: { dataset: { giscusPage: comments ? "comments" : "analytics" } },
    getElementById: id => elements[id], createElement: () => ({}),
    head: { append: script => tags.push(script.src) },
    getElementsByTagName: () => [{ parentNode: { insertBefore: script => tags.push(script.src) } }],
  });
  document.documentElement.dataset = { theme: "dark" };
  const context = { window, URL, document, localStorage, location, Event,
    matchMedia: () => ({ matches: true }) };
  const run = code => runInNewContext(code, context);
  if (session) run(sessionScript);
  return { window, document, location, history, calls, tags, elements, values, run, context, targetDocument,
    analytics: () => analyticsScripts.forEach(run), click: id => elements[id].dispatchEvent(new Event("click")) };
}

test("Astro serves ClientRouter and Giscus in a different document from the Clarity loader", () => {
  assert.match(post, /<Layout\s+comments(?:\s|>)/);
  assert.match(layout, /\{comments && <ClientRouter \/>\}/);
  assert.match(layout, /\{!comments && \([\s\S]*?clarity\.ms/);
  assert.match(layout, /<meta name="referrer" content="no-referrer"/);
});

test("return cleanup precedes storage, preserves Astro state and cleans swaps", () => {
  const env = setup({ comments: true, href: "https://example.test/posts/a/?q=keep&giscus=synthetic#section" });
  assert.equal(env.location.href, "https://example.test/posts/a/?q=keep#section");
  assert.deepEqual(env.history.state, { index: 4, scrollY: 3 });
  assert.equal(env.values.get("giscus-session"), '"synthetic"');
  env.location.href = "https://example.test/posts/b/?%67iscus=next";
  env.document.dispatchEvent(new Event("astro:after-swap"));
  assert.equal(env.location.href, "https://example.test/posts/b/");
  assert.equal(env.values.get("giscus-session"), '"next"');
});

test("full storage still strips callback; failed history never writes it", () => {
  const href = "https://example.test/posts/a/?giscus=synthetic";
  const full = setup({ href, comments: true, failWrite: true });
  assert.equal(full.location.search, "");
  assert.equal(full.window.giscusPage.status, "unavailable");
  const dirty = setup({ href, comments: true, failHistory: true });
  assert.equal(dirty.location.href, href);
  assert.equal(dirty.window.giscusPage.status, "unsafe");
  assert.equal(dirty.values.has("giscus-session"), false);
});

test("Clarity fails closed on comments, callback, stale referrer, or cleanup failure/outage", () => {
  const callback = "https://example.test/about/?%67iscus=synthetic";
  for (const options of [ { comments: true }, { session: false }, { href: callback },
    { href: callback, failHistory: true }, { referrer: callback } ]) {
    const env = setup({ ...options, storage: { [consentKey]: "true", cookieConsentV2: "true" } });
    env.analytics();
    env.click("cookie-accept");
    assert.deepEqual(env.tags, [], JSON.stringify(options));
  }
});

test("Clarity requires explicitly stored consent and injects at most once", () => {
  const env = setup({ storage: { cookieConsentV2: "true" } });
  env.analytics();
  assert.deepEqual(env.tags, []);
  env.click("cookie-accept");
  env.click("cookie-accept");
  assert.equal(env.values.get(consentKey), "true");
  assert.equal(env.tags.length, 1);
  assert.match(env.tags[0], /^https:\/\/www\.clarity\.ms\/tag\//);
  assert.equal(env.window.clarity.q[0][0], "consentv2");
  assert.equal(env.window.clarity.q[0][1].analytics_Storage, "granted");
});

test("Clarity does not load with an existing Giscus session and leaves on a new cross-tab session", () => {
  const consent = { [consentKey]: "true" };
  const signedIn = setup({ storage: { ...consent, "giscus-session": '"synthetic"' } });
  signedIn.analytics();
  assert.deepEqual(signedIn.tags, []);
  const active = setup({ storage: consent });
  active.analytics();
  assert.equal(active.tags.length, 1);
  active.values.set("giscus-session", '"synthetic"');
  active.window.dispatchEvent(Object.assign(new Event("storage"), { key: "giscus-session" }));
  assert.deepEqual(active.calls, ["reload"]);
});

test("installed Giscus sends the local session in iframe src, not the cleaned origin or backlink", () => {
  const env = setup({ comments: true, href: "https://example.test/posts/a/?q=keep&giscus=synthetic#section" });
  const previous = Object.getOwnPropertyDescriptors(globalThis);
  Object.assign(globalThis, { location: env.location, document: { querySelector: () => null }, localStorage: env.window.localStorage, window: env.window });
  try {
    const widget = new GiscusWidget();
    widget.id = "";
    widget.lang = "de";
    widget.mapping = "pathname";
    const iframe = new URL(widget.getIframeSrc());
    assert.ok(widget.render().values.includes(iframe.href));
    assert.equal(iframe.origin, "https://giscus.app");
    assert.equal(iframe.searchParams.get("session"), "synthetic");
    assert.equal(iframe.searchParams.get("origin"), "https://example.test/posts/a/?q=keep");
    assert.equal(iframe.searchParams.get("backLink"), "https://example.test/posts/a/?q=keep");
    assert.equal(iframe.searchParams.get("term"), "posts/a/");
  } finally {
    for (const key of ["location", "document", "localStorage", "window"]) {
      if (previous[key]) Object.defineProperty(globalThis, key, previous[key]);
      else delete globalThis[key];
    }
  }
});

test("denied reads and quota errors do not grant or load analytics", () => {
  for (const options of [{ failRead: true }, { failWrite: true }]) {
    const env = setup(options);
    env.analytics();
    env.click("cookie-accept");
    assert.deepEqual(env.tags, []);
    assert.equal(env.values.has(consentKey), false);
  }
});

test("withdrawal persists before the full reload", () => {
  const env = setup({ storage: { [consentKey]: "true" } });
  env.analytics();
  assert.equal(env.tags.length, 1);
  env.click("consent-withdraw");
  assert.notEqual(env.values.get(consentKey), "true");
  assert.deepEqual(env.calls, ["reload"]);
  assert.equal(env.window.clarity.q[1][1].analytics_Storage, "denied");
  const next = setup({ storage: Object.fromEntries(env.values) });
  next.analytics();
  assert.deepEqual(next.tags, []);
});

test("if withdrawal cannot persist, navigate to an explicitly analytics-free URL", () => {
  const env = setup({ failWrite: true, failRemove: true, storage: { [consentKey]: "true" } });
  env.analytics();
  env.click("consent-withdraw");
  const [href] = env.calls;
  assert.match(href, /clarity=off/);
  const next = setup({ href, storage: { [consentKey]: "true" } });
  next.analytics();
  assert.deepEqual(next.tags, []);
  assert.match(next.elements["consent-status"].textContent, /clear.*browser/i);
});

test("header attaches on a full load and a failed theme write still updates the widget event", () => {
  const env = setup({ failWrite: true });
  const button = new EventTarget();
  env.document.getElementById = id => id === "theme-btn" ? button : null;
  const events = [];
  env.window.addEventListener("theme-change", event => events.push(event.detail));
  env.context.CustomEvent = CustomEvent;
  const script = read("src/components/Header.astro").match(/<script>([\s\S]*?)<\/script>/i)[1];
  env.run(scriptJs(script));
  button.dispatchEvent(new Event("click"));
  assert.deepEqual(events, ["light"]);
  assert.equal(env.document.meta.content, "#faf8f6");
  env.document.dispatchEvent(new Event("astro:page-load"));
  button.dispatchEvent(new Event("click"));
  assert.deepEqual(events, ["light", "dark"]);
});

test("Giscus never mounts without cleanup or when callback storage or history failed", () => {
  const href = "https://example.test/posts/a/?giscus=synthetic";
  for (const options of [{ session: false }, { href, failHistory: true }, { href, failWrite: true }, { failRead: true }]) {
    const env = setup({ comments: true, ...options });
    const { widgets, status } = mountComments(env);
    assert.deepEqual(widgets, [], JSON.stringify(options));
    assert.match(status.textContent, /unavailable/i);
  }
});

test("Giscus retains pathname mapping and theme through article swaps", () => {
  const env = setup({ comments: true, href: "https://example.test/posts/a/?giscus=synthetic" });
  const { widgets, swap } = mountComments(env);
  assert.equal(widgets[0].mapping, "pathname");
  assert.equal(widgets[0].repo, "harrybin/harrybin.github.io");
  assert.equal(widgets[0].theme, "transparent_dark");
  env.document.documentElement.dataset.theme = "light";
  env.window.dispatchEvent(new Event("theme-change"));
  assert.equal(widgets[0].theme, "light");
  swap("https://example.test/posts/b/");
  assert.equal(widgets.length, 2);
  assert.equal(widgets[1].theme, "light");
});

function mountComments(env) {
  const widgets = [], status = { textContent: "" };
  const container = { firstElementChild: null, append(widget) { this.firstElementChild = widget; widgets.push(widget); } };
  env.document.getElementById = id => ({ "giscus-container": container, "giscus-status": status })[id];
  env.document.querySelector = () => container.firstElementChild;
  env.document.createElement = () => ({});
  env.context.GiscusWidget = class {
    constructor() { env.context.localStorage.getItem("giscus-session"); }
  };
  const script = post.match(/<script>([\s\S]*?)<\/script>/i)[1].replace(/^\s*import.*$/m, "");
  env.run(scriptJs(script));
  env.document.dispatchEvent(new Event("astro:page-load"));
  return { widgets, status, swap(href) {
    env.location.href = href;
    container.firstElementChild = null;
    env.document.dispatchEvent(new Event("astro:after-swap"));
    env.document.dispatchEvent(new Event("astro:page-load"));
  } };
}

test("theme falls back to system when reads are denied, then respects the current theme on swaps", () => {
  const env = setup({ failRead: true });
  env.run(themeScript);
  assert.equal(env.document.root["data-theme"], "dark");
  assert.equal(env.document.meta.content, "#0c1116");
  env.document.documentElement.setAttribute("data-theme", "light");
  const next = env.targetDocument();
  env.document.dispatchEvent(Object.assign(new Event("astro:before-swap"), { newDocument: next }));
  assert.equal(next.root["data-theme"], "light");
  assert.equal(next.meta.content, "#faf8f6");
});
