import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../public/giscus-session.js", import.meta.url), "utf8");
function start(url, { failStorage = false } = {}) {
  const location = new URL(url);
  const state = { index: 4, scrollX: 2, scrollY: 3 };
  const history = { state, replaceState(data, _title, url) { this.state = data; this.url = url; location.href = url; } };
  const storage = new Map();
  const localStorage = { setItem(key, value) { if (failStorage) throw new Error("SecurityError"); storage.set(key, value); } };
  const events = {};
  runInNewContext(source, { URL, window: { location, history, localStorage }, document: { currentScript: { dataset: { giscusPage: "comments" } }, addEventListener(name, callback) { events[name] = callback; } } });
  return { history, storage, state, events };
}

test("OAuth return is cleaned synchronously while preserving Astro state", () => {
  const result = start("https://example.test/posts/one/?q=keep&giscus=session-value#section");
  assert.equal(result.storage.get("giscus-session"), JSON.stringify("session-value"));
  assert.equal(result.history.state, result.state);
  assert.equal(result.history.url, "https://example.test/posts/one/?q=keep#section");
});

test("OAuth parameter is removed even when storage is denied", () => {
  const result = start("https://example.test/posts/one/?giscus=session-value", { failStorage: true });
  assert.equal(result.history.state, result.state);
  assert.equal(result.history.url, "https://example.test/posts/one/");
});

test("ordinary navigation leaves state and storage untouched", () => {
  const result = start("https://example.test/posts/one/");
  assert.equal(result.history.url, undefined);
  assert.equal(result.storage.size, 0);
});

test("session cleanup script is loaded before analytics", () => {
  const layout = readFileSync(new URL("../src/layouts/Layout.astro", import.meta.url), "utf8");
  assert.ok(layout.indexOf('src="/giscus-session.js"') > 0);
  assert.ok(layout.indexOf('src="/giscus-session.js"') < layout.indexOf("function loadClarity()"));
});
