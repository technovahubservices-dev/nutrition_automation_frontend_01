// Run after npm run build with node tests/browser/healthAssessment.mjs.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { extname, join } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as delay } from "node:timers/promises";

let patient = null;
let createRequests = 0;
let updateRequests = 0;
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpeg": "image/jpeg" };

async function readBody(request) {
  let body = "";
  for await (const chunk of request) body += chunk;
  return body ? JSON.parse(body) : {};
}

const server = createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  if (path === "/api/customers" && request.method === "GET") {
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(patient ? [{ ...patient, healthAssessment: undefined }] : []));
    return;
  }
  if (path === "/api/customers" && request.method === "POST") {
    const body = await readBody(request);
    patient = { _id: "test-patient", ...body };
    createRequests++;
    response.writeHead(201, { "Content-Type": "application/json" }).end(JSON.stringify({ customer: patient }));
    return;
  }
  if (path === "/api/customers/test-patient" && request.method === "GET") {
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ customer: patient }));
    return;
  }
  if (path === "/api/customers/test-patient" && request.method === "PUT") {
    const body = await readBody(request);
    patient = { ...patient, ...body, healthAssessment: { ...patient.healthAssessment, ...body.healthAssessment } };
    updateRequests++;
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ customer: patient }));
    return;
  }
  if (path.startsWith("/api/nutrition-plans/") || path.startsWith("/api/schedules/")) {
    response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ plans: [], schedules: [] }));
    return;
  }

  const asset = path.startsWith("/assets/") || path === "/nutrition_logo.jpeg";
  const file = new URL("../../dist" + (asset ? path : "/index.html"), import.meta.url);
  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[extname(file.pathname)] }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});

const profile = await mkdtemp(join(tmpdir(), "nutrition-assessment-"));
const chromePath = process.env.CHROME_PATH ||
  (process.platform === "win32" ? join(process.env.ProgramFiles || "C:/Program Files", "Google/Chrome/Application/chrome.exe") : "google-chrome");
const args = ["--headless=new", "--disable-extensions", "--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "--remote-debugging-port=0", "--user-data-dir=" + profile, "about:blank"];
if (process.env.CHROME_NO_SANDBOX === "1") args.unshift("--no-sandbox");
const chrome = spawn(chromePath, args, { stdio: "ignore", windowsHide: true });
let launchError;
chrome.on("error", (error) => { launchError = error; });
const closed = new Promise((resolve) => chrome.once("close", resolve));
let socket;

async function until(check, description) {
  for (let i = 0; i < 120; i++) {
    if (await check()) return;
    await delay(50);
  }
  throw new Error("Timed out: " + description);
}

try {
  await new Promise((resolve, reject) => server.listen(0, "127.0.0.1", resolve).once("error", reject));
  const origin = "http://127.0.0.1:" + server.address().port;
  let debuggingPort;
  await until(async () => {
    if (launchError) throw launchError;
    const info = await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "");
    debuggingPort = info.split("\n")[0];
    return debuggingPort;
  }, "Chrome to start");

  const targets = await fetch("http://127.0.0.1:" + debuggingPort + "/json/list").then((result) => result.json());
  socket = new WebSocket(targets.find(({ type }) => type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const responses = new Map();
  socket.addEventListener("message", ({ data }) => {
    const result = JSON.parse(data);
    const pending = responses.get(result.id);
    if (!pending) return;
    responses.delete(result.id);
    if (result.error) pending.reject(new Error(`${pending.method}: ${result.error.message}`));
    else pending.resolve(result.result);
  });
  function command(method, params) {
    return new Promise((resolve, reject) => {
      responses.set(++id, { resolve, reject, method });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    let evaluated;
    try {
      evaluated = await command("Runtime.evaluate", { expression, returnByValue: true });
    } catch (error) {
      throw new Error(`${error.message}: ${expression}`);
    }
    const { result, exceptionDetails } = evaluated;
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  }
  const waitFor = (expression) => until(() => evaluate(expression), expression);
  const click = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const fill = (selector, value) => evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set;
    setter.call(element, ${JSON.stringify(value)});
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);

  await command("Page.navigate", { url: origin + "/automation/patients" });
  await evaluate("localStorage.setItem('adminToken', 'fixture-only'); location.assign('/automation/patients')");
  await waitFor("!!document.querySelector('.patients-main')");
  await click(".add-patient-button");
  await waitFor("!!document.querySelector('.patient-form')");
  await fill("#patient-name", "Fixture Patient");
  await fill("#patient-phone", "5550100");
  await fill("#patient-whatsappNumber", "5550100");
  assert.equal(await evaluate("!!document.querySelector('#health-assessment-smokingPerDay')"), false);
  await click('input[name="smokes"][value="true"]');
  await waitFor("!!document.querySelector('#health-assessment-smokingPerDay')");
  await fill("#health-assessment-smokingPerDay", "3");

  await click(".health-assessment-section:nth-of-type(1) > summary");
  await click(".health-assessment-section:nth-of-type(2) > summary");
  await click('input[name="foodAllergies"][value="true"]');
  await fill("#health-assessment-foodAllergyDetails", "Fixture allergy");
  await click(".health-assessment-section:nth-of-type(2) > summary");
  await click(".health-assessment-section:nth-of-type(3) > summary");
  await fill("#health-assessment-weightKg", "62.5");
  assert.equal(await evaluate("document.querySelector('#health-assessment-smokingPerDay').value"), "3");
  await click(".patient-form button[type='submit']");
  await waitFor("document.querySelector('.patient-modal') === null && !!document.querySelector('.patients-table')");
  assert.equal(createRequests, 1);
  assert.equal(patient.healthAssessment.smokingPerDay, 3);
  assert.equal(patient.healthAssessment.foodAllergyDetails, "Fixture allergy");
  assert.equal(patient.healthAssessment.weightKg, 62.5);
  console.log("Add Patient saves partial questionnaire answers and retains data across collapsed sections");

  await click(".view-button");
  await waitFor("!!document.querySelector('.health-assessment-card') && document.querySelector('.health-assessment-card').textContent.includes('Fixture allergy')");
  await click(".health-assessment-heading button");
  await waitFor("!!document.querySelector('#health-assessment-age')");
  await fill("#health-assessment-age", "37");
  await click(".health-assessment-modal button[type='submit']");
  await waitFor("document.querySelector('.app-dialog[open]') === null && document.querySelector('.health-assessment-card').textContent.includes('37')");
  assert.equal(updateRequests, 1);
  assert.equal(patient.healthAssessment.age, 37);
  console.log("Patient Details retrieves, displays, and updates the questionnaire");
} finally {
  socket?.close();
  chrome.kill();
  await closed;
  server.closeAllConnections();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 3 });
}
