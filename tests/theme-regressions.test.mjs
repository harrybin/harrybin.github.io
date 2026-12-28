import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("search input has a descriptive accessible label", () => {
  const search = read("src/components/Search.tsx");
  assert.match(search, /aria-label="Search (?:posts|articles)"/);
});

test("privacy notice explains automatic Giscus connection and avoids anonymous analytics claim", () => {
  const privacy = read("src/pages/privacy.astro");
  const layout = read("src/layouts/Layout.astro");
  assert.match(privacy, /automatically/i);
  assert.match(privacy, /giscus\.app/i);
  assert.match(privacy, /query parameters/i);
  assert.doesNotMatch(layout, /anonymous analytics/i);
});

test("skip link and avatar use black text against accent", () => {
  const header = read("src/components/Header.astro");
  const post = read("src/layouts/PostDetails.astro");
  assert.match(header, /\.skip-link\s*\{[^}]*color:\s*#000\s*;/s);
  assert.match(post, /\.avatar\s*\{[^}]*color:\s*#000\s*;/s);
});

test("hint boxes use explicit contrasting text and prose children inherit it", () => {
  const hint = read("src/components/Hint.astro");
  const css = read("src/styles/base.css");
  assert.match(hint, /blog-hint/);
  assert.match(hint, /warning.*text-black/);
  assert.match(hint, /info.*text-white/);
  assert.match(css, /\.prose \.blog-hint[^{}]*\{[^}]*color:\s*inherit\s*;/s);
});
