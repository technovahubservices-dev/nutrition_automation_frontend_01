// Run after npm run build with node tests/browser/automationFeedback.mjs.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const patient = { _id: "test-patient", name: "Test patient", active: true };
let deletionRequests = 0;
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpeg": "image/jpeg" };
const server = createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  if (path.startsWith("/api/")) {
    if (request.method === "DELETE" && path === "/api/customers/test-patient") deletionRequests++;
    const data = path === "/api/customers" ? [patient] : [];
    response.writeHead(request.method === "DELETE" ? 202 : 200, { "Content-Type": "application/json" }).end(JSON.stringify(data));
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

const profile = await mkdtemp(join(tmpdir(), "nutrition-confirmation-"));
const chromePath = process.env.CHROME_PATH ||
  (process.platform === "win32" ? join(process.env.ProgramFiles || "C:/Program Files", "Google/Chrome/Application/chrome.exe") : "google-chrome");
const chromeArgs = [
  "--headless=new",
  "--disable-extensions",
  "--no-proxy-server",
  "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
  "--remote-debugging-port=0",
  "--user-data-dir=" + profile,
  "about:blank",
];
if (process.env.CHROME_NO_SANDBOX === "1") chromeArgs.unshift("--no-sandbox");
const chrome = spawn(chromePath, chromeArgs, { stdio: "ignore", windowsHide: true });
let launchError;
chrome.on("error", (error) => { launchError = error; });
const closed = new Promise((resolve) => chrome.once("close", resolve));

async function until(check, description) {
  for (let attempt = 0; attempt < 120; attempt++) {
    if (await check()) return;
    await delay(50);
  }
  throw new Error("Timed out: " + description);
}

let socket;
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
  let nextId = 0;
  const responses = new Map();
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    const pending = responses.get(message.id);
    if (!pending) return;
    responses.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  });

  function command(method, params) {
    return new Promise((resolve, reject) => {
      responses.set(++nextId, { resolve, reject });
      socket.send(JSON.stringify({ id: nextId, method, params }));
    });
  }
  async function evaluate(expression) {
    const { result, exceptionDetails } = await command("Runtime.evaluate", { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  }
  const login = "/automation";
  const dashboard = "/automation/dashboard";
  const patients = "/automation/patients";
  const dialog = "!!document.querySelector('dialog[open]')";
  const click = (selector) => evaluate("document.querySelector(" + JSON.stringify(selector) + ").click()");
  const waitFor = (expression) => until(() => evaluate(expression), expression);
  const at = (path) => "location.pathname === " + JSON.stringify(path);
  const confirmButton = ".confirm-delete-button";
  // A detached button's click would bypass React event delegation, so capture the handler directly.
  const captureConfirm = `(() => {
    const button = document.querySelector('${confirmButton}');
    const propsKey = Object.keys(button).find(key => key.startsWith('__reactProps$'));
    return button[propsKey].onClick;
  })()`;
  const openDelete = async () => {
    await waitFor("!!document.querySelector('.patient-actions .delete-button')");
    await click(".patient-actions .delete-button");
    await waitFor(dialog);
  };
  const cancelledOn = async (path) => {
    await waitFor(at(path) + " && !" + dialog);
    assert.equal(deletionRequests, 0);
  };

  const navigation = await command("Page.navigate", { url: origin + login });
  assert.equal(navigation.errorText, undefined);
  await waitFor(at(login) + " && !!document.querySelector('.login-page')");
  await evaluate("localStorage.setItem('adminToken', 'fixture-only'); location.assign('" + dashboard + "')");
  await waitFor(at(dashboard) + " && !!document.querySelector('.dashboard-main')");
  await click(".app-nav a[href='/automation/patients']");
  await openDelete();

  await evaluate("history.back()");
  await cancelledOn(dashboard);
  console.log("A Browser Back cancels deletion");

  await evaluate("history.forward()");
  await waitFor(at(patients));
  await click(".app-nav a[href='/automation/dashboard']");
  await waitFor(at(dashboard));
  await evaluate("history.back()");
  await waitFor(at(patients));
  await openDelete();
  await evaluate("history.forward()");
  await cancelledOn(dashboard);
  console.log("B Browser Forward cancels deletion");

  await click(".app-nav a[href='/automation/patients']");
  await openDelete();
  await evaluate("window.staleConfirm = " + captureConfirm);
  await click(".app-nav a[href='/automation/dashboard']");
  await cancelledOn(dashboard);
  console.log("C Sidebar route changes cancel deletion");

  await evaluate("window.staleConfirm()");
  assert.equal(deletionRequests, 0);
  await click(".app-nav a[href='/automation/patients']");
  await openDelete();
  await evaluate("window.staleConfirm()");
  assert.equal(await evaluate(dialog), true);
  assert.equal(deletionRequests, 0);
  console.log("F An old handler cannot confirm or close a newer dialog");

  await click("dialog .modal-actions button:first-child");
  await cancelledOn(patients);
  console.log("D Cancel sends no request");

  await openDelete();
  await evaluate("location.hash = 'patient-table'");
  await waitFor("location.hash === '#patient-table' && !" + dialog);
  await openDelete();
  await evaluate("history.back()");
  await waitFor("location.hash === '' && !" + dialog);
  // React Router's history entry already exists, so replace only its URL then replay the route event.
  await openDelete();
  await evaluate("history.replaceState(history.state, '', '?filter=test'); dispatchEvent(new PopStateEvent('popstate', { state: history.state }))");
  await waitFor("location.search === '?filter=test' && !" + dialog);
  assert.equal(deletionRequests, 0);
  console.log("Search and hash changes cancel deletion");

  await openDelete();
  await evaluate(`(() => {
    const handler = ${captureConfirm};
    history.replaceState(history.state, '', '?filter=next');
    dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    handler();
  })()`);
  await waitFor("location.search === '?filter=next' && !" + dialog);
  assert.equal(deletionRequests, 0);
  console.log("An old handler cannot confirm during the browser-to-Router update");

  await openDelete();
  await evaluate(`(() => { const handler = ${captureConfirm}; handler(); handler(); })()`);
  await waitFor("!document.querySelector('dialog[open]') && document.querySelector('.app-notice')?.textContent.includes('Patient deletion queued')");
  assert.equal(deletionRequests, 1);
  console.log("E Same-route confirmation sends exactly one DELETE");
} finally {
  socket?.close();
  chrome.kill();
  await closed;
  server.closeAllConnections();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 3 });
}
