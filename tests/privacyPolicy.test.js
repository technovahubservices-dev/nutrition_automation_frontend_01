import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("privacy policy has a public entrypoint and canonical metadata contract", () => {
  const entrypoint = read("src/main.jsx");
  const page = read("src/landing/PrivacyPolicy.jsx");
  const vercel = JSON.parse(read("vercel.json"));

  assert.match(entrypoint, /privacy-policy/);
  assert.match(entrypoint, /privacyMain\.jsx/);
  assert.match(page, /Privacy Policy \| Holistic Healthnook/);
  assert.match(page, /https:\/\/www\.holistichealthnook\.in\/privacy-policy/);
  assert.match(page, /drive\.file/);
  assert.match(page, /1\. Information We Collect/);
  assert.match(page, /9\. Contact/);
  assert.doesNotMatch(page, /REPLACE WITH VERIFIED PRIVACY CONTACT EMAIL/);
  assert.equal(vercel.rewrites.at(-1).destination, "/index.html");
});

test("landing footer exposes the privacy policy at the required path", () => {
  const footer = read("src/landing/components/Footer.jsx");

  assert.match(footer, /href="\/privacy-policy"/);
  assert.match(footer, />Privacy<\/a>/);
});
