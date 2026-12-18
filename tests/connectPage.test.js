import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("connect is a separate public entrypoint without exposing the normal Connect control", () => {
  const entrypoint = read("src/main.jsx");
  const layout = read("src/components/AutomationLayout.jsx");
  const connectEntry = read("src/connectMain.jsx");
  const page = read("src/pages/ConnectPage.jsx");

  assert.match(entrypoint, /connectMain\.jsx/);
  assert.doesNotMatch(layout, /className="app-connect"/);
  assert.match(connectEntry, /ConnectPage/);
  assert.match(page, /\/auth\/me/);
  assert.match(page, /\/google-drive\/status/);
  assert.match(page, /\/google-drive\/authorize/);
  assert.match(page, /admin\.active !== true/);
  assert.match(page, /\/automation/);
});
