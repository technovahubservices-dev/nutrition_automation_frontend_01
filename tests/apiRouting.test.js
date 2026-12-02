import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("Vercel forwards API requests to Render before the SPA fallback", () => {
  const { rewrites } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url)));
  const [api, fallback] = rewrites;
  assert.equal(api.source, "/api/:path*");
  assert.equal(api.destination, "https://nutrition-automation-backend-01.onrender.com/api/:path*");
  assert.equal(fallback.destination, "/index.html");
});
