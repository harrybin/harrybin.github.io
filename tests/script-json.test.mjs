import assert from "node:assert/strict";
import { test } from "node:test";
import { stringifyScriptJson } from "../src/utils/stringifyScriptJson.ts";

test("JSON for a script raw-text element contains no literal less-than signs", () => {
  const article = {
    headline: "A < B",
    description: "HTML examples: </script> and <!--",
    author: { name: "Author <author@example.com>" },
  };

  const json = stringifyScriptJson(article);

  assert.doesNotMatch(json, /</);
  assert.deepEqual(JSON.parse(json), article);
});
