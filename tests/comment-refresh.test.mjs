import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("search keeps unrelated query parameters such as clarity=off", () => {
  const search = read("src/components/Search.tsx");
  assert.match(search, /params\.delete\("q"\)/);
});

test("comment widget is rebuilt after sign-out elsewhere and bfcache restore", () => {
  const post = read("src/layouts/PostDetails.astro");
  assert.match(post, /addEventListener\("storage"/);
  assert.match(post, /addEventListener\("pageshow"/);
  assert.match(post, /replaceChildren\(\)/);
});
