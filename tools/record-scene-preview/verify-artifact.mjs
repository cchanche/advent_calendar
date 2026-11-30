/**
 * T049: real synthetic production artifacts; never development/source interception.
 * Run only in the coordinator's exclusive application/browser slot:
 *   node tools/record-scene-preview/verify-artifact.mjs --serial-slot --runtime-frozen
 *
 * Fixture adapter contract (artifact-fixtures.mjs):
 * buildArtifactFixtures({workspaceRoot,tempRoot}) -> {variants,manifest};
 * startArtifactServer({variants}) -> {origin,mounts,setVariant,stop,requestDiagnostics}.
 * expectations provides synthetic editions, year, ID and named role dates;
 * manifest.variants provides emitted JSON/entry/style/artwork paths. Directory
 * inventory is read locally from these synthetic outputs only. Baseline's added
 * date becomes supplied in changed; its deleted date returns in restored.
 * Each variant is a complete build. No emitted application file is rewritten here.
 *
 * All content is synthetic. Diagnostics contain counts/categories, never request URLs,
 * console text, DOM text, raw protocol errors, authored content or local profile paths.
 * This is functional Chromium evidence, not T050 visual or physical Safari acceptance.
 */
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const EVIDENCE = new URL("./evidence/artifact-checks.json", import.meta.url);
const SIZES = [[375, 667]];
const SCENARIOS = [
  "journey-tab-process-restoration",
  "unavailable-invalid-future",
  "initial-load-retry",
  "whole-artifact-replacement",
];
const TIMEOUT = 15000;
const fail = (category) => Object.assign(new Error(category), { category });
const safeCategory = (value) =>
  typeof value === "string" && /^[a-z0-9-]{1,100}$/.test(value) ? value : "harness-error";
const q = JSON.stringify;
const slot = (date) => `[data-record-slot="${date}"]`;
const pickup = (date) => `${slot(date)} .record-scene__pickup`;
const OBJECT = "[data-record-object]";
const RETURN = "[data-record-return]";
const pose = (value) => `document.querySelector('.record-scene')?.dataset.pose===${q(value)}`;
const selected = (side) =>
  `${pose("inside")}&&document.querySelector('[data-record-panel="${side}"]')?.dataset.active==='true'`;

// Include untracked source and configuration, without reporting filenames or hashes.
async function sourceState(root) {
  const git = (...args) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const commit = git("rev-parse", "HEAD").trim();
  if (!/^[a-f0-9]{40,64}$/.test(commit)) throw fail("source-attribution-unavailable");
  const hash = createHash("sha256").update(commit);
  const inputs = [
    "src",
    "public",
    "tooling",
    "index.html",
    "vite.config.ts",
    "tailwind.config.ts",
    "package.json",
    "package-lock.json",
    ".nvmrc",
    "tsconfig.json",
    "tsconfig.app.json",
    "tsconfig.node.json",
    "tools/record-material-study/paper-grain.svg",
    "tools/record-scene-preview/artifact-fixtures.mjs",
    "tools/record-scene-preview/verify-artifact.mjs",
  ];
  async function visit(path, relative) {
    let entries;
    try {
      entries = await readdir(path, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") return;
      if (error.code !== "ENOTDIR") throw fail("runtime-input-unreadable");
      hash.update(relative).update(await readFile(path));
      return;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.isSymbolicLink()) throw fail("runtime-input-symlink");
      await visit(join(path, entry.name), `${relative}/${entry.name}`);
    }
  }
  for (const input of inputs) await visit(join(root, input), input);
  return {
    token: hash.digest("hex"),
    metadata: { commit, dirty: git("status", "--porcelain").trim().length > 0 },
  };
}

class CDP {
  pending = new Map();
  listeners = new Set();
  next = 0;
  constructor(socket) {
    this.socket = socket;
    socket.addEventListener("message", ({ data }) => {
      let message;
      try {
        message = JSON.parse(data);
      } catch {
        return;
      }
      if (message.id) {
        const p = this.pending.get(message.id);
        if (!p) return;
        clearTimeout(p.timer);
        this.pending.delete(message.id);
        if (message.error) p.reject(fail("protocol-command"));
        else p.done(message.result);
      } else for (const listener of this.listeners) listener(message);
    });
    socket.addEventListener("close", () => {
      for (const p of this.pending.values()) {
        clearTimeout(p.timer);
        p.reject(fail("protocol-closed"));
      }
      this.pending.clear();
    });
  }
  static async connect(endpoint) {
    const socket = new WebSocket(endpoint);
    await new Promise((done, reject) => {
      const timer = setTimeout(() => {
        socket.close();
        reject(fail("protocol-connect-timeout"));
      }, TIMEOUT);
      socket.addEventListener(
        "open",
        () => {
          clearTimeout(timer);
          done();
        },
        { once: true },
      );
      socket.addEventListener(
        "error",
        () => {
          clearTimeout(timer);
          reject(fail("protocol-connect"));
        },
        { once: true },
      );
    });
    return new CDP(socket);
  }
  send(method, params = {}, sessionId) {
    return new Promise((done, reject) => {
      const id = ++this.next;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(fail("protocol-timeout"));
      }, TIMEOUT);
      this.pending.set(id, { done, reject, timer });
      try {
        this.socket.send(JSON.stringify({ id, method, params, sessionId }));
      } catch {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(fail("protocol-send"));
      }
    });
  }
}

async function launch(profile) {
  const binary = join(homedir(), ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome");
  try {
    await access(binary);
  } catch {
    throw fail("pinned-browser-missing");
  }
  const child = spawn(
    binary,
    [
      "--headless=new",
      "--remote-debugging-address=127.0.0.1",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-extensions",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let exited = false;
  const exit = new Promise((done) => {
    child.once("exit", () => {
      exited = true;
      done();
    });
    child.once("error", () => {
      exited = true;
      done();
    });
  });
  let stopping;
  const stop = () =>
    (stopping ??= (async () => {
      if (!exited) {
        child.kill("SIGTERM");
        await Promise.race([exit, delay(3000)]);
        if (!exited) {
          child.kill("SIGKILL");
          await exit;
        }
      }
      return exited;
    })());
  try {
    const endpoint = await new Promise((done, reject) => {
      let tail = "";
      const timer = setTimeout(() => reject(fail("browser-endpoint-timeout")), TIMEOUT);
      const rejectSafe = () => {
        clearTimeout(timer);
        reject(fail("browser-launch"));
      };
      child.once("error", rejectSafe);
      child.once("exit", rejectSafe);
      child.stderr.on("data", (chunk) => {
        tail = (tail + chunk.toString()).slice(-4096);
        const match = tail.match(
          /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[\w-]+)/,
        );
        if (match) {
          clearTimeout(timer);
          done(match[1]);
        }
      });
    });
    return { cdp: await CDP.connect(endpoint), stop };
  } catch (error) {
    await stop();
    throw error;
  }
}

async function fixtureContract(fixtures) {
  const expectations = fixtures?.expectations;
  if (
    !expectations ||
    fixtures.manifest?.synthetic !== true ||
    fixtures.manifest.runtimeInputsUnchanged !== true
  )
    throw fail("synthetic-production-provenance-required");
  const m = {
    editionId: expectations.editionId,
    year: expectations.year,
    now: "2026-12-10T12:00:00Z",
    dates: {
      ...expectations.dates,
      journey: expectations.dates.edited,
      unavailable: expectations.dates.added,
      legacy: expectations.dates.live,
    },
    variants: {},
  };
  for (const name of ["baseline", "changed", "restored"]) {
    const files = [];
    async function inventory(directory, prefix = "") {
      for (const e of await readdir(directory, { withFileTypes: true })) {
        if (e.isSymbolicLink()) throw fail("artifact-symlink");
        if (e.isDirectory()) await inventory(join(directory, e.name), `${prefix}${e.name}/`);
        else if (e.isFile()) files.push(`${prefix}${e.name}`);
      }
    }
    await inventory(fixtures.variants[name]);
    const v = fixtures.manifest.variants[name];
    m.variants[name] = {
      files,
      edition: v.editionJson,
      artwork: v.artworkFiles,
      background: v.decorativeArtworkFiles,
      entryScripts: v.entryScripts,
      stylesheets: v.stylesheets,
      content: expectations.editions[name],
    };
  }
  if (
    !m ||
    !/^[a-z0-9-]+$/.test(m.editionId) ||
    !Number.isInteger(m.year) ||
    !Number.isFinite(Date.parse(m.now))
  )
    throw fail("fixture-manifest-contract");
  const date = (value) =>
    Number.isInteger(value) ? `${m.year}-12-${String(value).padStart(2, "0")}` : value;
  const dates = Object.fromEntries(
    ["journey", "unavailable", "futureSupplied", "futureEmpty", "legacy"].map((key) => [
      key,
      date(m.dates?.[key]),
    ]),
  );
  if (
    Object.values(dates).some(
      (value) =>
        typeof value !== "string" ||
        !new RegExp(`^${m.year}-12-(0[1-9]|1[0-9]|2[0-4])$`).test(value),
    ) ||
    new Set(Object.values(dates)).size !== 5
  )
    throw fail("fixture-date-contract");
  for (const name of ["baseline", "changed", "restored"]) {
    const v = m.variants?.[name];
    if (!v || !Array.isArray(v.files) || !Array.isArray(v.artwork) || typeof v.edition !== "string")
      throw fail("fixture-assets-contract");
    for (const file of [...v.files, ...v.artwork, v.edition]) {
      if (
        typeof file !== "string" ||
        !/^[A-Za-z0-9_./-]+$/.test(file) ||
        file.startsWith("/") ||
        file.split("/").includes("..")
      )
        throw fail("fixture-asset-path");
    }
    if (
      !v.files.includes("index.html") ||
      !v.files.includes(v.edition) ||
      !v.artwork.length ||
      v.artwork.some((file) => !v.files.includes(file))
    )
      throw fail("fixture-incomplete-artifact");
  }
  if (m.variants.baseline.edition === m.variants.changed.edition)
    throw fail("fixture-replacement-not-distinct");
  return {
    ...m,
    dates: { ...m.dates, ...dates },
    key: `music-advent:progress:v2:${m.editionId}`,
    legacyKey: `music-advent:progress:v1:${m.editionId}`,
  };
}

function touchPoint(selector) {
  const element = document.querySelector(selector);
  if (!element) return null;
  const r = element.getBoundingClientRect(),
    v = window.visualViewport;
  const left = Math.max(r.left, v?.offsetLeft ?? 0),
    top = Math.max(r.top, v?.offsetTop ?? 0);
  const right = Math.min(r.right, (v?.offsetLeft ?? 0) + (v?.width ?? innerWidth));
  const bottom = Math.min(r.bottom, (v?.offsetTop ?? 0) + (v?.height ?? innerHeight));
  for (let y = top + 22; y <= bottom - 22; y += 12)
    for (let x = left + 22; x <= right - 22; x += 12) {
      if (
        [-21.5, 0, 21.5].every((dy) =>
          [-21.5, 0, 21.5].every((dx) => {
            const hit = document.elementFromPoint(x + dx, y + dy);
            return hit && (hit === element || element.contains(hit));
          }),
        )
      )
        return { x, y };
    }
  return null;
}

async function page(
  browser,
  { origin, mount, size, manifest: m, result, initialFailure = false, instrumentDocument = true },
) {
  const { cdp } = browser;
  // Default persistent context is deliberately used: isolated profile survives process exit.
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);
  const counts = {
    documents: 0,
    scripts: 0,
    stylesheets: 0,
    editions: 0,
    artwork: 0,
    externalAttempts: 0,
    unexpectedRequests: 0,
    interceptionErrors: 0,
    consoleErrors: 0,
    consoleWarnings: 0,
    exceptions: 0,
    expectedLoadErrors: 0,
    injectedFailures: 0,
    popupTargets: 0,
    interceptedListens: 0,
    verifiedListenDocuments: 0,
    wrappedArtworkAttempts: 0,
  };
  const requests = [],
    responses = [];
  const pending = new Set();
  let failEdition = initialFailure;
  let activeLoader = null,
    listenBudget = 0,
    expectedListen = null;
  const faultUrls = new Set(),
    childSessions = new Map();
  const permissionDates = new Set();
  const targetTypes = {};
  const artDates = new Map();
  for (const variant of Object.values(m.variants))
    for (const door of variant.content.doors) {
      if (!door.discovery?.artwork) continue;
      const stem = door.discovery.artwork.file.replace(/\.[^.]+$/, "");
      for (const file of variant.artwork.filter((file) => file.startsWith(`assets/${stem}-`))) {
        if (!artDates.has(file)) artDates.set(file, new Set());
        artDates.get(file).add(door.date);
      }
    }
  const allFiles = new Set(Object.values(m.variants).flatMap((v) => v.files));
  const editions = new Set(Object.values(m.variants).map((v) => v.edition));
  const art = new Set(Object.values(m.variants).flatMap((v) => v.artwork));
  const track = (promise) => {
    pending.add(promise);
    void promise
      .catch(() => {
        counts.interceptionErrors++;
      })
      .finally(() => pending.delete(promise));
  };
  const listener = (event) => {
    if (event.method === "Target.attachedToTarget") {
      const child = event.params.sessionId,
        info = event.params.targetInfo;
      const kind = [
        "page",
        "iframe",
        "worker",
        "shared_worker",
        "service_worker",
        "tab",
        "browser",
      ].includes(info.type)
        ? info.type
        : "other";
      targetTypes[kind] = (targetTypes[kind] ?? 0) + 1;
      if (info.type === "service_worker" && info.url.startsWith("chrome-extension:")) {
        track(cdp.send("Target.closeTarget", { targetId: info.targetId }));
        return;
      }
      if (info.type === "tab") {
        track(
          (async () => {
            await cdp.send(
              "Target.setAutoAttach",
              { autoAttach: true, waitForDebuggerOnStart: true, flatten: true },
              child,
            );
            await cdp.send("Runtime.runIfWaitingForDebugger", {}, child);
          })(),
        );
        return;
      }
      if (info.targetId === targetId || (info.url === "about:blank" && !info.openerId)) {
        track(cdp.send("Runtime.runIfWaitingForDebugger", {}, child));
        return;
      }
      childSessions.set(child, info.targetId);
      counts.popupTargets++;
      track(
        (async () => {
          try {
            if (info.type !== "page" || event.params.waitingForDebugger !== true)
              throw fail("child-target-not-paused");
            await cdp.send(
              "Fetch.enable",
              { patterns: [{ urlPattern: "*", requestStage: "Request" }] },
              child,
            );
            await cdp.send(
              "Target.setAutoAttach",
              { autoAttach: true, waitForDebuggerOnStart: true, flatten: true },
              child,
            );
            await cdp.send("Runtime.runIfWaitingForDebugger", {}, child);
          } catch (error) {
            await cdp.send("Target.closeTarget", { targetId: info.targetId });
            throw error;
          }
        })(),
      );
      return;
    }
    if (childSessions.has(event.sessionId)) {
      if (event.method === "Fetch.requestPaused")
        track(
          (async () => {
            const { requestId, request, resourceType } = event.params;
            if (
              listenBudget === 1 &&
              request.url === expectedListen &&
              request.method === "GET" &&
              resourceType === "Document"
            ) {
              listenBudget = 0;
              counts.interceptedListens++;
              await cdp.send(
                "Fetch.fulfillRequest",
                {
                  requestId,
                  responseCode: 200,
                  responseHeaders: [
                    { name: "Content-Type", value: "text/html" },
                    {
                      name: "Content-Security-Policy",
                      value:
                        "sandbox; default-src 'none'; img-src data:; base-uri 'none'; form-action 'none'",
                    },
                  ],
                  body: Buffer.from(
                    '<!doctype html><title>Synthetic Listen destination</title><link rel="icon" href="data:,"><p data-artifact-listen>Listening destination unavailable. Return to the calendar.</p>',
                  ).toString("base64"),
                },
                event.sessionId,
              );
              const end = Date.now() + TIMEOUT;
              while (Date.now() < end) {
                const probe = await cdp.send(
                  "Runtime.evaluate",
                  {
                    expression:
                      "document.title==='Synthetic Listen destination'&&!!document.querySelector('[data-artifact-listen]')",
                    returnByValue: true,
                  },
                  event.sessionId,
                );
                if (probe.result?.value === true) {
                  counts.verifiedListenDocuments++;
                  return;
                }
                await delay(50);
              }
              throw fail("listen-document-unverified");
            }
            counts.externalAttempts++;
            await cdp.send(
              "Fetch.failRequest",
              { requestId, errorReason: "BlockedByClient" },
              event.sessionId,
            );
          })(),
        );
      return;
    }
    if (event.sessionId !== sessionId) return;
    if (event.method === "Network.requestWillBeSent" && event.params.type === "Document")
      activeLoader = event.params.loaderId;
    if (event.method === "Runtime.consoleAPICalled") {
      if (event.params.type === "error") counts.consoleErrors++;
      if (event.params.type === "warning") counts.consoleWarnings++;
    }
    if (event.method === "Runtime.exceptionThrown") counts.exceptions++;
    if (event.method === "Log.entryAdded") {
      const entry = event.params.entry;
      if (entry.level === "error" && entry.source === "network" && faultUrls.delete(entry.url))
        counts.expectedLoadErrors++;
      else if (entry.level === "error") counts.consoleErrors++;
      else if (entry.level === "warning") counts.consoleWarnings++;
    }
    if (event.method === "Network.responseReceived") {
      const r = event.params.response;
      const url = new URL(r.url);
      if (url.origin === origin && url.pathname.startsWith(mount))
        responses.push({
          file: url.pathname.slice(mount.length) || "index.html",
          status: r.status,
          type: event.params.type,
          mime: r.mimeType,
          loader: event.params.loaderId,
        });
    }
    if (event.method !== "Fetch.requestPaused") return;
    track(
      (async () => {
        const { requestId, request, resourceType } = event.params;
        const url = new URL(request.url);
        const block = () =>
          send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
        if (url.origin !== origin) {
          counts.externalAttempts++;
          await block();
          return;
        }
        const relative = url.pathname.startsWith(mount)
          ? url.pathname.slice(mount.length) || "index.html"
          : null;
        if (!relative || !allFiles.has(relative) || url.search) {
          counts.unexpectedRequests++;
          await block();
          return;
        }
        requests.push({ file: relative, type: resourceType });
        if (resourceType === "Document") counts.documents++;
        if (resourceType === "Script") counts.scripts++;
        if (resourceType === "Stylesheet") counts.stylesheets++;
        if (editions.has(relative)) {
          counts.editions++;
          if (failEdition) {
            counts.injectedFailures++;
            faultUrls.add(request.url);
            await block();
            return;
          }
        }
        if (art.has(relative)) {
          counts.artwork++;
          if (![...(artDates.get(relative) ?? [])].some((date) => permissionDates.has(date)))
            counts.wrappedArtworkAttempts++;
        }
        await send("Fetch.continueRequest", { requestId });
      })(),
    );
  };
  cdp.listeners.add(listener);
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails) throw fail("synthetic-probe-error");
    return r.result.value;
  };
  const check = async (category, expression, timeout = TIMEOUT) => {
    let pass = false;
    const end = Date.now() + timeout;
    do {
      pass =
        typeof expression === "boolean"
          ? expression
          : typeof expression === "function"
            ? Boolean(await expression())
            : Boolean(await evaluate(expression));
      if (pass || typeof expression === "boolean") break;
      await delay(50);
    } while (Date.now() < end);
    result.checks.push({ category, pass });
    if (!pass) throw fail(category);
  };
  const settle = () =>
    check(
      "decoration-settles",
      "document.getAnimations().every(a=>a.playState!=='running'||a.effect?.getComputedTiming().iterations===Infinity)",
    );
  const contact = async (point, end = point) => {
    const touch = (p) => ({ ...p, id: 1, radiusX: 1, radiusY: 1, force: 1 });
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [touch(point)] });
    if (point.x !== end.x || point.y !== end.y) {
      for (let n = 1; n <= 6; n++) {
        await send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [
            touch({
              x: point.x + ((end.x - point.x) * n) / 6,
              y: point.y + ((end.y - point.y) * n) / 6,
            }),
          ],
        });
        await delay(20);
      }
      await delay(180);
    }
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const tap = async (selector, beforeContact) => {
    await settle();
    // Separate deliberate contacts from native double-tap/swipe suppression.
    await delay(1000);
    const point = await evaluate(`(${touchPoint.toString()})(${q(selector)})`);
    if (!point) throw fail("touch-target-unavailable");
    beforeContact?.();
    await contact(point);
  };
  const tapLabel = async (label) => {
    await evaluate(
      `(()=>{document.querySelector('[data-artifact-control]')?.removeAttribute('data-artifact-control');const e=[...document.querySelectorAll('button,a')].find(e=>e.checkVisibility()&&e.textContent.trim()===${q(label)});if(e){e.dataset.artifactControl='true';e.scrollIntoView({block:'center',behavior:'instant'});}})()`,
    );
    await tap("[data-artifact-control]");
  };
  const inspect = async (date) => {
    await evaluate(
      `(()=>{const e=document.querySelector(${q(slot(date))});if(e){const r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.45,behavior:'instant'});}})()`,
    );
    await check(
      "selected-holder",
      `document.querySelector(${q(slot(date))})?.dataset.inspected==='true'`,
    );
  };
  const history = () => evaluate("({length:history.length,hash:location.hash})");
  const progress = () =>
    evaluate(`({v2:localStorage.getItem(${q(m.key)}),v1:localStorage.getItem(${q(m.legacyKey)})})`);
  const exactProgress = (u, o) =>
    `(()=>{const p=JSON.parse(localStorage.getItem(${q(m.key)})||'{}');return p.editionId===${q(m.editionId)}&&p.schemaVersion===2&&JSON.stringify(p.unwrappedDates?.slice().sort())===${q(q([...u].sort((a, b) => a.localeCompare(b))))}&&JSON.stringify(p.openedDates?.slice().sort())===${q(q([...o].sort((a, b) => a.localeCompare(b))))};})()`;
  const navigate = async (hash) => {
    await evaluate(`location.hash=${q(hash)}`);
  };
  const load = async (hash = "#calendar") => {
    await send("Page.navigate", { url: `${origin}${mount}${hash}` });
  };
  const ready = () =>
    check("calendar-ready", "!!document.querySelector('.record-scene [data-record-slot]')");
  const reload = async () => {
    const before = await evaluate("window.__artifactDocument");
    await send("Page.reload", { ignoreCache: true });
    await check("new-document", `window.__artifactDocument>${before}`);
  };
  const swipe = async (side) => {
    await settle();
    const point = await evaluate(
      "(()=>{const e=document.querySelector('[data-record-panel][data-active=true]');if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.max(35,r.left+30),right:Math.min(innerWidth-35,r.right-30),y:Math.max(35,r.top+Math.min(r.height/2,80))};})()",
    );
    if (!point || point.right - point.x < 60) throw fail("swipe-surface-unavailable");
    const a = { x: side === "right" ? point.right : point.x, y: point.y };
    const b = { x: side === "right" ? point.x : point.right, y: point.y };
    await contact(a, b);
    await check(`panel-${side}`, selected(side));
  };
  const hold = async (expected, condition) => {
    // Real browser monotonic time; Date override does not accelerate the hold.
    const observed = await evaluate(
      `new Promise(resolve=>{const start=performance.now();let stable=true;const tick=()=>{stable=stable&&(${pose(expected)})&&(${condition});const elapsed=performance.now()-start;if(elapsed>=10100)resolve({stable,elapsed});else setTimeout(tick,50);};tick();})`,
    );
    result.holds.push({
      pose: expected,
      elapsedMs: Math.floor(observed.elapsed),
      stable: observed.stable,
    });
    await check("ten-second-state-retention", observed.stable && observed.elapsed >= 10000);
  };
  try {
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Page.enable");
    await send("Log.enable");
    await send("Network.setCacheDisabled", { cacheDisabled: true });
    await send("Emulation.setTimezoneOverride", { timezoneId: "UTC" });
    await send("Emulation.setDeviceMetricsOverride", {
      width: size[0],
      height: size[1],
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    if (instrumentDocument)
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `(()=>{const NativeDate=Date;const now=NativeDate.parse(${q(m.now)});window.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};window.__artifactDocument=Number(sessionStorage.getItem('artifact-documents')||0)+1;sessionStorage.setItem('artifact-documents',String(__artifactDocument));window.__artifactWrites=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&(k===${q(m.key)}||k===${q(m.legacyKey)}))__artifactWrites++;return set.call(this,k,v);};})()`,
      });
    await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
    await cdp.send("Target.setAutoAttach", {
      autoAttach: true,
      waitForDebuggerOnStart: true,
      flatten: true,
    });
  } catch (error) {
    cdp.listeners.delete(listener);
    await cdp.send("Target.closeTarget", { targetId });
    throw error;
  }
  const close = async () => {
    await Promise.allSettled(pending);
    for (const id of childSessions.values()) await cdp.send("Target.closeTarget", { targetId: id });
    await cdp.send("Target.setAutoAttach", {
      autoAttach: false,
      waitForDebuggerOnStart: false,
      flatten: true,
    });
    result.network.push({ ...counts });
    result.targetTypes = { ...result.targetTypes, ...targetTypes };
    cdp.listeners.delete(listener);
    const closed = await cdp.send("Target.closeTarget", { targetId });
    await check("actual-tab-closed", closed.success === true);
  };
  const clean = async () => {
    await Promise.allSettled(pending);
    await check(
      "safe-network-and-console",
      counts.externalAttempts === 0 &&
        counts.unexpectedRequests === 0 &&
        counts.interceptionErrors === 0 &&
        counts.consoleErrors === 0 &&
        counts.consoleWarnings === 0 &&
        counts.exceptions === 0 &&
        counts.wrappedArtworkAttempts === 0,
    );
  };
  const listen = async (destination) => {
    await check(
      "no-music-before-explicit-listen",
      counts.externalAttempts === 0 && counts.interceptedListens === 0 && counts.popupTargets === 0,
    );
    const saved = await progress(),
      before = await history();
    await tap('[data-readable="listen"]', () => {
      const pass =
        counts.externalAttempts === 0 &&
        counts.interceptedListens === 0 &&
        counts.popupTargets === 0;
      result.checks.push({ category: "no-listen-attempt-before-contact", pass });
      if (!pass) throw fail("no-listen-attempt-before-contact");
      expectedListen = destination;
      listenBudget = 1;
    });
    await check(
      "explicit-listen-exact-synthetic-destination",
      () =>
        counts.interceptedListens === 1 &&
        counts.verifiedListenDocuments === 1 &&
        listenBudget === 0,
    );
    for (const [sid, id] of childSessions) {
      await cdp.send("Target.closeTarget", { targetId: id });
      childSessions.delete(sid);
    }
    await send("Page.bringToFront");
    await check(
      "listen-return-keeps-reading-progress-history",
      q(await progress()) === q(saved) && q(await history()) === q(before),
    );
    await check("listen-return-usable", `Boolean((${touchPoint.toString()})(${q(RETURN)}))`);
  };
  return {
    send,
    diagnostic: (key, value) => {
      result[key] = value;
    },
    evaluate,
    check,
    tap,
    tapLabel,
    inspect,
    history,
    progress,
    exactProgress,
    navigate,
    load,
    ready,
    reload,
    swipe,
    hold,
    counts,
    requests,
    responses,
    close,
    clean,
    listen,
    permitArtwork: (...dates) => dates.forEach((date) => permissionDates.add(date)),
    currentResponses: () => responses.filter((r) => r.loader === activeLoader),
    allowEdition: () => {
      failEdition = false;
    },
  };
}

async function assertArtifact(c, m, variant) {
  const expected = m.variants[variant];
  await c.check("real-built-html-js-css-json", () => {
    const responses = c.currentResponses();
    return (
      responses.some(
        (r) =>
          r.file === "index.html" &&
          r.type === "Document" &&
          r.status === 200 &&
          r.mime === "text/html",
      ) &&
      responses.some(
        (r) =>
          r.type === "Script" &&
          expected.files.includes(r.file) &&
          r.status === 200 &&
          /^(?:text|application)\/javascript$/.test(r.mime),
      ) &&
      responses.some(
        (r) =>
          r.type === "Stylesheet" &&
          expected.files.includes(r.file) &&
          r.status === 200 &&
          r.mime === "text/css",
      ) &&
      responses.some(
        (r) => r.file === expected.edition && r.status === 200 && r.mime === "application/json",
      )
    );
  });
  await c.check(
    "no-dev-runtime",
    "![...document.scripts].some(s=>s.src.includes('@vite')||s.src.includes('/src/'))",
  );
  await c.check(
    "exact-build-entry-and-styles",
    () =>
      expected.entryScripts.every((file) =>
        c
          .currentResponses()
          .some((r) => r.file === file && r.status === 200 && r.mime.endsWith("javascript")),
      ) &&
      expected.stylesheets.every((file) =>
        c
          .currentResponses()
          .some((r) => r.file === file && r.status === 200 && r.mime === "text/css"),
      ),
  );
  if (expected.background.length)
    await c.check("actual-background-image-response", () =>
      expected.background.some((file) =>
        c
          .currentResponses()
          .some((r) => r.file === file && r.status === 200 && r.mime.startsWith("image/")),
      ),
    );
  else {
    const background = await c.evaluate(
      `(async()=>{const values=[...document.querySelectorAll('.record-jacket__paper-face')].map(e=>getComputedStyle(e).backgroundImage);const value=values.find(s=>s.includes('data:image/'));if(!value)return {panels:values.length,inline:false,decoded:false};const match=value.match(/url\\("([^"\\n]+)"\\)/);if(!match)return {panels:values.length,inline:true,parsed:false,decoded:false};const image=new Image();image.src=match[1];try{await image.decode();return {panels:values.length,inline:true,parsed:true,decoded:image.naturalWidth>0};}catch{return {panels:values.length,inline:true,parsed:true,decoded:false};}})()`,
    );
    c.diagnostic("inlineBackground", background);
    await c.check("built-inline-background-decodes", background.decoded === true);
  }
}

async function internal(c, action) {
  const before = await c.history();
  await action();
  await c.check("internal-action-keeps-history", q(await c.history()) === q(before));
}

// Independent DOM evidence: exact synthetic fields, exposed descendants, active
// full-size plane and scroll-capable inactive right. Never import runtime helpers.
function readableDiscovery(expected) {
  const root = document.querySelector(".record-scene");
  if (!root) return false;
  const label = {
    album: "Album",
    song: "Song",
    "live-performance": "Live performance",
    other: expected.typeLabel,
  }[expected.type];
  for (const side of ["left", "right"]) {
    const faces = root.querySelectorAll(`[data-record-panel="${side}"]`);
    if (faces.length !== 1) return false;
    const face = faces[0],
      inactive = face.dataset.active === "false";
    if ((side === "left") === inactive) return false;
    const fields =
      side === "left"
        ? { title: [expected.title], creator: [expected.creator], type: [label] }
        : { trivia: expected.trivia ?? [], note: expected.note ? [expected.note] : [] };
    for (const [field, values] of Object.entries(fields)) {
      const nodes = [...face.querySelectorAll(`[data-readable="${field}"]`)];
      if (nodes.length !== values.length) return false;
      for (const [index, node] of nodes.entries()) {
        if (node.textContent !== values[index]) return false;
        for (const child of [node, ...node.querySelectorAll("*")]) {
          for (let e = child; e; e = e.parentElement) {
            const s = getComputedStyle(e);
            if (
              !(inactive && e === face) &&
              (e.hidden ||
                e.inert ||
                e.getAttribute("aria-hidden") === "true" ||
                e.getAttribute("aria-busy") === "true" ||
                s.display === "none" ||
                s.visibility === "hidden" ||
                s.opacity === "0" ||
                s.contentVisibility === "hidden" ||
                parseFloat(s.fontSize) === 0)
            )
              return false;
            if (e === face) break;
          }
        }
      }
    }
    const s = getComputedStyle(face),
      r = face.getBoundingClientRect();
    if (!["auto", "scroll"].includes(s.overflowY) && face.scrollHeight > face.clientHeight + 1)
      return false;
    if (side === "left") {
      if (
        !face.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) ||
        r.width < 44 ||
        r.height < 44 ||
        Math.abs(r.width - face.offsetWidth) > 1 ||
        Math.abs(r.height - face.offsetHeight) > 1 ||
        r.left < -1 ||
        r.top < -1 ||
        r.right > innerWidth + 1 ||
        r.bottom > innerHeight + 1
      )
        return false;
      let matrix = new DOMMatrix();
      for (let e = face; e && e !== root; e = e.parentElement) {
        const t = getComputedStyle(e).transform;
        if (t !== "none") matrix = new DOMMatrix(t).multiply(matrix);
      }
      if (
        Math.abs(matrix.m11 - 1) > 0.001 ||
        Math.abs(matrix.m22 - 1) > 0.001 ||
        [matrix.m12, matrix.m13, matrix.m21, matrix.m23].some((v) => Math.abs(v) > 0.001)
      )
        return false;
    }
  }
  const listen = root.querySelector('[data-readable="listen"]');
  return (
    !!listen &&
    listen.href === expected.listeningUrl &&
    listen.checkVisibility() &&
    listen.getAttribute("aria-disabled") !== "true"
  );
}

function discovery(m, variant, date) {
  const found = m.variants[variant].content?.doors?.find((door) => door.date === date)?.discovery;
  if (!found) throw fail("fixture-expected-discovery-required");
  return found;
}

async function completeReadable(c, m, variant, date) {
  await c.check(
    "usable-left-complete-reachable-unvisited-right",
    `(${readableDiscovery.toString()})(${q(discovery(m, variant, date))})`,
  );
  await c.check(
    "listen-and-return-usable",
    `Boolean((${touchPoint.toString()})('[data-readable="listen"]'))&&Boolean((${touchPoint.toString()})(${q(RETURN)}))`,
  );
}

async function restoredPresentation(c, m, opened) {
  if (opened) {
    await completeReadable(c, m, "baseline", m.dates.journey);
    return;
  }
  await c.check(
    "restored-u-cover-without-opened-marking",
    `(()=>{const s=document.querySelector(${q(slot(m.dates.journey))});const jacket=s?.querySelector('.record-jacket');return s?.dataset.opened==='false'&&jacket?.dataset.wrapped==='false'&&jacket.dataset.open==='false'&&!document.querySelector('[data-record-panel]')&&s.querySelector('.record-scene__pickup')?.checkVisibility();})()`,
  );
  await c.check(
    "restored-u-artwork-or-fallback",
    `(()=>{const s=document.querySelector(${q(slot(m.dates.journey))});return [...(s?.querySelectorAll('img')||[])].some(i=>i.complete&&i.naturalWidth>0)||(!s?.querySelector('img')&&!!s?.querySelector('.record-cover__print'));})()`,
  );
}

async function fragments(c, date, expected) {
  const saved = await c.progress();
  await c.navigate("#calendar");
  await c.check("calendar-fragment", pose("collection"));
  await c.navigate(`#day/${date}`);
  await c.check("day-fragment", pose(expected));
  await c.reload();
  await c.ready();
  await c.check("fragment-reload", pose(expected));
  await c.evaluate("history.back()");
  await c.check("browser-back-calendar", `${pose("collection")}&&location.hash==='#calendar'`);
  await c.evaluate("history.forward()");
  await c.check("browser-forward-day", `${pose(expected)}&&location.hash===${q(`#day/${date}`)}`);
  await c.check("navigation-preserves-milestones", q(await c.progress()) === q(saved));
}

async function journey(c, m) {
  const d = m.dates.journey;
  await c.load();
  await c.ready();
  await assertArtifact(c, m, "baseline");
  await c.check(
    "wrapped-no-artwork-or-progress",
    c.counts.artwork === 0 && (await c.progress()).v2 === null,
  );
  await fragments(c, d, "date-preview");
  await c.inspect(d);
  await internal(c, async () => {
    await c.tap(pickup(d));
    await c.check("held-wrapped", pose("held-wrapped"));
  });
  await c.hold(
    "held-wrapped",
    `!document.querySelector('[data-record-panel]')&&localStorage.getItem(${q(m.key)})===null`,
  );
  await c.check(
    "held-wrapped-no-artwork-or-progress",
    c.counts.artwork === 0 && (await c.progress()).v2 === null,
  );
  c.permitArtwork(d);
  await internal(c, async () => {
    await c.tap(OBJECT);
    await c.check("unwrap-closed", pose("held-closed"));
  });
  await c.hold(
    "held-closed",
    `${c.exactProgress([d], [])}&&!document.querySelector('[data-record-panel]')`,
  );
  await c.check("unwrapped-only", c.exactProgress([d], []));
  await c.check(
    "permitted-artwork-decoded",
    "[...document.querySelectorAll('.record-scene img')].some(i=>i.complete&&i.naturalWidth>0)",
  );
  await c.check(
    "built-artwork-request",
    c.responses.some(
      (r) =>
        m.variants.baseline.artwork.includes(r.file) &&
        r.status === 200 &&
        r.mime.startsWith("image/"),
    ),
  );
  await c.tap(RETURN);
  await c.check("return-without-open", pose("collection"));
  await fragments(c, d, "date-preview");
  await c.check(
    "u-only-closed-after-reload",
    `document.querySelector(${q(`${slot(d)} .record-jacket`)})?.dataset.wrapped==='false'&&!document.querySelector('[data-record-panel]')`,
  );
}

async function openLeft(c, m) {
  const d = m.dates.journey;
  await c.inspect(d);
  await c.tap(pickup(d));
  await c.check("restored-u-held-closed", pose("held-closed"));
  await internal(c, async () => {
    await c.tap(OBJECT);
    await c.check("first-open-left", selected("left"));
  });
  await completeReadable(c, m, "baseline", d);
  await c.check("opened-implies-unwrapped", c.exactProgress([d], [d]));
  // Return without visiting right: first-open persistence must not depend on a swipe.
  await c.tap(RETURN);
  await c.check("left-only-return", pose("collection"));
  await fragments(c, d, "inside");
}

async function completePanels(c, m) {
  await c.check("restored-open-left", selected("left"));
  await completeReadable(c, m, "baseline", m.dates.journey);
  await internal(c, async () => {
    await c.swipe("right");
    const expected = discovery(m, "baseline", m.dates.journey);
    await c.check(
      "right-content-readable",
      `(()=>{const p=document.querySelector('[data-record-panel="right"]');const note=p?.querySelector('[data-readable="note"]');return p?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&note?.textContent===${q(expected.note)}&&JSON.stringify([...p.querySelectorAll('[data-readable="trivia"]')].map(e=>e.textContent))===${q(q(expected.trivia))}&&[...p.querySelectorAll('[data-readable]')].every(e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))&&(['auto','scroll'].includes(getComputedStyle(p).overflowY)||p.scrollHeight<=p.clientHeight+1);})()`,
    );
    await c.check(
      "right-listen-return-usable",
      `Boolean((${touchPoint.toString()})('[data-readable="listen"]'))&&Boolean((${touchPoint.toString()})(${q(RETURN)}))`,
    );
    await c.listen(expected.listeningUrl);
    await c.swipe("left");
  });
  await c.check("panel-switch-no-repeat-milestone", "window.__artifactWrites===0");
  await c.tap(RETURN);
  await c.check("opened-return", pose("collection"));
  await c.inspect(m.dates.journey);
  await c.tap(pickup(m.dates.journey));
  await c.check("opened-pickup-stays-closed", pose("held-closed"));
  await c.tap(OBJECT);
  await c.check("reopen-left", selected("left"));
}

async function states(c, m) {
  await c.load();
  await c.ready();
  for (const hash of ["#day/not-a-date", `#day/${m.year + 1}-12-01`]) {
    await c.navigate(hash);
    await c.check(
      "invalid-unknown-return-only",
      "(()=>{const a=[...document.querySelectorAll('.calendar-surface > :first-child button,.calendar-surface > :first-child a')];return a.length===1&&a[0].textContent.trim()==='Back to calendar'&&!document.querySelector('.record-scene')?.checkVisibility();})()",
    );
    await c.tapLabel("Back to calendar");
    await c.check("invalid-return-calendar", pose("collection"));
  }
  const signatures = [];
  for (const date of [m.dates.futureSupplied, m.dates.futureEmpty]) {
    await c.navigate(`#day/${date}`);
    await c.ready();
    await c.inspect(date);
    await c.check(
      "future-no-pickup-or-content",
      `document.querySelector(${q(pickup(date))})?.getAttribute('aria-disabled')==='true'&&!document.querySelector('[data-record-panel]')`,
    );
    const before = await c.progress();
    await c.tap(pickup(date));
    await c.check(
      "future-touch-cannot-pick-up",
      `${pose("date-preview")}&&!document.querySelector('[data-record-object]')`,
    );
    await c.check("future-touch-no-progress", q(await c.progress()) === q(before));
    signatures.push(
      await c.evaluate(
        `(()=>{const e=document.querySelector(${q(slot(date))});return {available:e.dataset.available,pickupDisabled:e.querySelector('.record-scene__pickup')?.getAttribute('aria-disabled'),retry:[...e.querySelectorAll('button,a')].some(a=>a.textContent.trim()==='Try again'),hasImage:!!e.querySelector('img'),wrapped:e.querySelector('.record-jacket')?.dataset.wrapped,midnight:/midnight/.test(e.textContent)};})()`,
      ),
    );
  }
  await c.check("future-supplied-empty-indistinguishable", q(signatures[0]) === q(signatures[1]));
  await c.navigate(`#day/${m.dates.unavailable}`);
  await c.inspect(m.dates.unavailable);
  await c.check(
    "known-unavailable-retry-without-pickup",
    `document.querySelector(${q(pickup(m.dates.unavailable))})?.getAttribute('aria-disabled')==='true'&&/Try again/.test(document.querySelector(${q(slot(m.dates.unavailable))})?.textContent||'')`,
  );
  await c.tap(pickup(m.dates.unavailable));
  await c.check(
    "unavailable-touch-cannot-pick-up",
    `${pose("date-preview")}&&!document.querySelector('[data-record-object]')`,
  );
  await c.check("unavailable-future-no-artwork", c.counts.artwork === 0);
}

async function initialRetry(c, m) {
  await c.load();
  await c.check(
    "initial-load-failure",
    "/The calendar isn't available/.test(document.querySelector('main')?.textContent||'')&&!document.querySelector('.record-scene')",
  );
  const documents = c.counts.documents;
  const marker = await c.evaluate("window.__artifactDocument");
  c.allowEdition();
  await c.tapLabel("Try again");
  await c.ready();
  const json = c.requests.filter((r) => r.file === m.variants.baseline.edition);
  await c.check(
    "initial-retry-same-pinned-json-no-document-reload",
    json.length === 2 &&
      c.counts.editions === 2 &&
      c.counts.documents === documents &&
      c.counts.injectedFailures === 1,
  );
  await c.check("initial-retry-same-document-marker", `window.__artifactDocument===${marker}`);
  await assertArtifact(c, m, "baseline");
}

async function replacement(c, m, server) {
  const date = m.dates.unavailable;
  await c.load(`#day/${date}`);
  await c.ready();
  await c.inspect(date);
  const documents = c.counts.documents;
  const before = await c.progress();
  const marker = await c.evaluate("window.__artifactDocument");
  await server.setVariant("changed");
  await c.tapLabel("Try again");
  await c.check("changed-deployment-document-reload", `window.__artifactDocument>${marker}`);
  await c.check("changed-deployment-document-request", c.counts.documents > documents);
  await c.ready();
  await c.check(
    "changed-deployment-same-fragment",
    `location.hash===${q(`#day/${date}`)}&&${pose("date-preview")}`,
  );
  await c.check(
    "changed-content-restored-wrapped",
    `document.querySelector(${q(slot(date))})?.dataset.available==='true'&&document.querySelector(${q(`${slot(date)} .record-jacket`)})?.dataset.wrapped==='true'&&!document.querySelector('[data-record-panel]')`,
  );
  await assertArtifact(c, m, "changed");
  await c.check(
    "whole-build-new-json",
    c.requests.some((r) => r.file === m.variants.changed.edition),
  );
  await c.check("replacement-no-new-progress", q(await c.progress()) === q(before));
  c.permitArtwork(date);
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.check("changed-wrapped-pickup", pose("held-wrapped"));
  await c.tap(OBJECT);
  await c.check("changed-unwrap", pose("held-closed"));
  await c.tap(OBJECT);
  await c.check("changed-open-left", selected("left"));
  await completeReadable(c, m, "changed", date);
  await c.tap(RETURN);
  await c.check("changed-return", pose("collection"));
  await c.navigate(`#day/${date}`);
  await c.check("changed-selected", selected("left"));
  await server.setVariant("restored");
  await c.reload();
  await c.ready();
  await assertArtifact(c, m, "restored");
  await c.check("restored-build-same-fragment", `location.hash===${q(`#day/${date}`)}`);
  // Earn retained milestones through the real UI, then encounter deletion in a
  // complete deployment. Its retry is the only transition to restored content.
  for (const opened of [false, true]) {
    await server.setVariant("baseline");
    await c.evaluate(`localStorage.removeItem(${q(m.key)})`);
    const retainedDate = m.dates.deleted;
    await c.load(`#day/${retainedDate}`);
    await c.reload();
    await c.ready();
    await assertArtifact(c, m, "baseline");
    await c.check(
      "replacement-baseline-fresh-empty-progress",
      `localStorage.getItem(${q(m.key)})===null`,
    );
    await c.inspect(retainedDate);
    await c.tap(pickup(retainedDate));
    await c.check("replacement-earn-wrapped", pose("held-wrapped"));
    c.permitArtwork(retainedDate);
    await c.tap(OBJECT);
    await c.check("replacement-earn-unwrapped", c.exactProgress([retainedDate], []));
    if (opened) {
      await c.tap(OBJECT);
      await c.check("replacement-earn-left", selected("left"));
      await completeReadable(c, m, "baseline", retainedDate);
      await c.check("replacement-earn-opened", c.exactProgress([retainedDate], [retainedDate]));
    }
    await c.tap(RETURN);
    await c.check("replacement-return", pose("collection"));
    await c.navigate(`#day/${retainedDate}`);
    await c.check("replacement-selected-retained", pose(opened ? "inside" : "date-preview"));
    const saved = await c.progress();
    await server.setVariant("changed");
    const startArt = c.counts.artwork;
    await c.reload();
    await c.ready();
    await c.inspect(retainedDate);
    await c.check(
      "retained-unavailable-no-pickup-no-inside",
      `document.querySelector(${q(pickup(retainedDate))})?.getAttribute('aria-disabled')==='true'&&!document.querySelector('[data-record-panel]')&&/Try again/.test(document.querySelector(${q(slot(retainedDate))})?.textContent||'')`,
    );
    await c.tap(pickup(retainedDate));
    await c.check(
      "retained-unavailable-touch-cannot-pick-up",
      `${pose("date-preview")}&&!document.querySelector('[data-record-object]')`,
    );
    await c.check(
      "retained-unavailable-no-artwork-no-progress-change",
      c.counts.artwork === startArt && q(await c.progress()) === q(saved),
    );
    const marker = await c.evaluate("window.__artifactDocument");
    const requestStart = c.requests.length,
      responseStart = c.responses.length;
    await server.setVariant("restored");
    await c.tapLabel("Try again");
    await c.check("retained-retry-new-document", `window.__artifactDocument>${marker}`);
    await c.ready();
    await c.check(
      "retained-retry-same-fragment",
      `location.hash===${q(`#day/${retainedDate}`)}&&${pose(opened ? "inside" : "date-preview")}`,
    );
    await c.check(
      "retained-retry-current-entry-and-json",
      m.variants.restored.entryScripts.every((file) =>
        c.requests.slice(requestStart).some((r) => r.file === file),
      ) &&
        c.responses
          .slice(responseStart)
          .some(
            (r) =>
              r.file === m.variants.restored.edition &&
              r.mime === "application/json" &&
              r.status === 200,
          ),
    );
    await c.check("retained-retry-preserves-exact-progress", q(await c.progress()) === q(saved));
    if (opened) await completeReadable(c, m, "restored", retainedDate);
    else {
      await c.check(
        "retained-u-restored-closed",
        `document.querySelector(${q(`${slot(retainedDate)} .record-jacket`)})?.dataset.wrapped==='false'`,
      );
      await c.inspect(retainedDate);
      await c.tap(pickup(retainedDate));
      await c.check("retained-u-pickup-closed", pose("held-closed"));
      await c.tap(OBJECT);
      await c.check("retained-u-current-content-left", selected("left"));
      await completeReadable(c, m, "restored", retainedDate);
    }
  }
}

/** No browser/server/build work occurs unless both coordinator gates are explicit. */
export async function verifyArtifact({
  serialSlot = false,
  runtimeFrozen = false,
  workspaceRoot = ROOT,
  only,
  mountOnly,
} = {}) {
  if (!serialSlot || !runtimeFrozen) throw fail("parent-serial-slot-and-runtime-freeze-required");
  if (process.version !== "v24.22.3") throw fail("node-pin-required");
  if (
    (only && !SCENARIOS.includes(only)) ||
    (mountOnly && !["root", "subdirectory"].includes(mountOnly))
  )
    throw fail("invalid-focused-scope");
  const before = await sourceState(workspaceRoot);
  const report = {
    kind: "synthetic-production-artifact-chromium-only",
    startedAt: new Date().toISOString(),
    pass: false,
    node: process.version,
    browser: null,
    source: before.metadata,
    runtimeStableDuringRun: false,
    physicalSafari: "not-run",
    visualAcceptance: "not-run",
    scope: { scenario: only ?? "all", mount: mountOnly ?? "both", aggregateAcceptance: false },
    results: [],
    cleanup: [],
  };
  let temporary, server, browser, current, fixtures, activeResult;
  try {
    temporary = await mkdtemp("/tmp/opencode/artifact-check-");
    const { buildArtifactFixtures, startArtifactServer } = await import("./artifact-fixtures.mjs");
    fixtures = await buildArtifactFixtures({ workspaceRoot, tempRoot: temporary });
    const m = await fixtureContract(fixtures);
    report.artifactProvenance = {
      synthetic: true,
      runtimeInputsUnchanged: fixtures.manifest.runtimeInputsUnchanged,
      copiedInputCount: fixtures.manifest.copiedInputCount,
    };
    server = await startArtifactServer({ variants: fixtures.variants });
    const url = new URL(server.origin);
    if (
      url.protocol !== "http:" ||
      url.hostname !== "127.0.0.1" ||
      !url.port ||
      url.port === "5173" ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      q(server.mounts) !== q(["/", "/artifact-check/"])
    )
      throw fail("loopback-server-contract");
    const freeze = async () => {
      if ((await sourceState(workspaceRoot)).token !== before.token)
        throw fail("runtime-changed-during-run");
    };
    const launchProfile = async (profile) => {
      browser = await launch(profile);
      const version = await browser.cdp.send("Browser.getVersion");
      report.browser = /^Chrome\/[\d.]+$/.test(version.product) ? version.product : "chromium";
    };
    const stopBrowser = async () => {
      if (current) {
        await current.clean();
        await current.close();
        report.cleanup.push({ category: "tab-closed", pass: true });
        current = null;
      }
      if (browser) {
        browser.cdp.socket.close();
        await browser.stop();
        report.cleanup.push({ category: "browser-process-stopped", pass: true });
        browser = null;
      }
    };
    for (const mount of server.mounts)
      for (const size of SIZES) {
        if (mountOnly && mountOnly !== (mount === "/" ? "root" : "subdirectory")) continue;
        const result = {
          id: "journey-tab-process-restoration",
          mount: mount === "/" ? "root" : "subdirectory",
          size,
          checks: [],
          holds: [],
          network: [],
        };
        activeResult =
          !only || only === result.id
            ? result
            : {
                id: only,
                mount: result.mount,
                size,
                checks: [],
                holds: [],
                network: [],
                completed: false,
              };
        report.results.push(activeResult);
        await freeze();
        server.setVariant("baseline");
        server.setMount(mount);
        const serverStart = server.requestDiagnostics.length;
        const profile = await mkdtemp(join(temporary, "profile-"));
        const options = { origin: server.origin, mount, size, manifest: m, result };
        const newPage = async (permissions = []) => {
          current = await page(browser, options);
          current.permitArtwork(...permissions);
          return current;
        };
        const reopenTab = async (expected) => {
          await current.clean();
          await current.close();
          current = null;
          const c = await newPage([m.dates.journey]);
          await c.load(`#day/${m.dates.journey}`);
          await c.ready();
          await c.check("tab-restores-pose", pose(expected));
          await c.check("tab-restore-read-only", "window.__artifactWrites===0");
          return c;
        };
        const reopenProcess = async (expected) => {
          await stopBrowser();
          result.checks.push({ category: "actual-browser-process-exited", pass: true });
          await launchProfile(profile);
          const c = await newPage([m.dates.journey]);
          await c.load(`#day/${m.dates.journey}`);
          await c.ready();
          await c.check("process-restores-pose", pose(expected));
          await c.check("process-restore-read-only", "window.__artifactWrites===0");
          return c;
        };
        if (!only || only === result.id) {
          activeResult = result;
          await launchProfile(profile);
          await journey(await newPage(), m);
          let c = await reopenTab("date-preview");
          await c.check("tab-u-only", c.exactProgress([m.dates.journey], []));
          await restoredPresentation(c, m, false);
          c = await reopenProcess("date-preview");
          await c.check("process-u-only", c.exactProgress([m.dates.journey], []));
          await restoredPresentation(c, m, false);
          await openLeft(c, m);
          c = await reopenTab("inside");
          await c.check("tab-opened", c.exactProgress([m.dates.journey], [m.dates.journey]));
          await restoredPresentation(c, m, true);
          c = await reopenProcess("inside");
          await c.check("process-opened", c.exactProgress([m.dates.journey], [m.dates.journey]));
          await restoredPresentation(c, m, true);
          await completePanels(c, m);
          // Add a genuine legacy record locally, then restore without eager migration.
          const legacy = {
            schemaVersion: 1,
            editionId: m.editionId,
            openedDates: [m.dates.legacy],
          };
          await c.evaluate(`localStorage.setItem(${q(m.legacyKey)},${q(q(legacy))})`);
          await c.clean();
          await c.close();
          current = null;
          c = await newPage([m.dates.journey, m.dates.legacy]);
          await c.load(`#day/${m.dates.legacy}`);
          await c.ready();
          await c.check("legacy-tab-readable", selected("left"));
          await c.check("legacy-tab-read-only", "window.__artifactWrites===0");
          await completeReadable(c, m, "baseline", m.dates.legacy);
          const retained = await c.progress();
          await stopBrowser();
          await launchProfile(profile);
          c = await newPage([m.dates.journey, m.dates.legacy]);
          await c.load(`#day/${m.dates.legacy}`);
          await c.ready();
          await c.check("legacy-process-readable", selected("left"));
          await completeReadable(c, m, "baseline", m.dates.legacy);
          await c.check(
            "legacy-process-no-eager-migration",
            (await c.evaluate("window.__artifactWrites")) === 0 &&
              q(await c.progress()) === q(retained),
          );
          await stopBrowser();
          await freeze();
          result.completed = true;
          activeResult = null;
        }
        for (const id of [
          "unavailable-invalid-future",
          "initial-load-retry",
          "whole-artifact-replacement",
        ]) {
          if (only && only !== id) continue;
          const r =
            activeResult?.id === id
              ? activeResult
              : { id, mount: result.mount, size, checks: [], holds: [], network: [] };
          if (!report.results.includes(r)) report.results.push(r);
          activeResult = r;
          const requestStart = server.requestDiagnostics.length;
          server.setVariant("baseline");
          const isolated = await mkdtemp(join(temporary, "profile-"));
          await launchProfile(isolated);
          current = await page(browser, {
            ...options,
            result: r,
            initialFailure: id === "initial-load-retry",
          });
          if (id === "unavailable-invalid-future") await states(current, m);
          else if (id === "initial-load-retry") await initialRetry(current, m);
          else await replacement(current, m, server);
          await stopBrowser();
          await freeze();
          const observed = server.requestDiagnostics.slice(requestStart);
          r.checks.push({
            category: "strict-mount-no-root-fallback",
            pass:
              observed.length > 0 &&
              observed.every((entry) => entry.mount === mount && entry.status < 400),
          });
          r.completed = true;
          activeResult = null;
        }
        const requests = server.requestDiagnostics.slice(serverStart);
        if (!only || only === result.id)
          result.checks.push({
            category: "strict-mount-no-root-fallback",
            pass: requests.length > 0 && requests.every((r) => r.mount === mount && r.status < 400),
          });
      }
  } catch (error) {
    if (activeResult) {
      activeResult.completed = false;
      activeResult.checks.push({ category: safeCategory(error.category), pass: false });
    } else
      report.results.push({
        id: "campaign-boundary",
        completed: false,
        checks: [{ category: safeCategory(error.category), pass: false }],
      });
  } finally {
    const cleanup = async (category, action) => {
      try {
        await action();
        report.cleanup.push({ category, pass: true });
      } catch {
        report.cleanup.push({ category, pass: false });
        report.results.push({
          id: "cleanup",
          completed: false,
          checks: [{ category, pass: false }],
        });
      }
    };
    if (current) {
      await cleanup("tab-cleanup", () => current.close());
    }
    if (browser) {
      await cleanup("browser-socket-cleanup", () => browser.cdp.socket.close());
      await cleanup("browser-process-stopped", () => browser.stop());
    }
    if (server) {
      await cleanup("server-stopped", () => server.stop());
    }
    if (fixtures?.cleanup) {
      await cleanup("fixture-directories-removed", () => fixtures.cleanup());
    }
    if (temporary)
      await cleanup("isolated-profiles-removed", () =>
        rm(temporary, { recursive: true, force: true }),
      );
  }
  try {
    const after = await sourceState(workspaceRoot);
    report.runtimeStableDuringRun = after.token === before.token;
    report.sourceAfter = after.metadata;
  } catch {
    report.results.push({
      id: "campaign-boundary",
      completed: false,
      checks: [{ category: "final-source-inspection-failed", pass: false }],
    });
  }
  report.completedAt = new Date().toISOString();
  report.pass =
    report.runtimeStableDuringRun &&
    report.results.length === (only ? 1 : SCENARIOS.length) * (mountOnly ? 1 : 2) &&
    report.results.every(
      (r) => r.completed === true && r.checks.length && r.checks.every((c) => c.pass),
    );
  // Preserve only safe prior summaries; never replay old detailed logs.
  let previous;
  try {
    previous = JSON.parse(await readFile(EVIDENCE, "utf8"));
  } catch {
    /* First campaign. */
  }
  const summary = (r) => ({
    pass: r.pass === true,
    commit: /^[a-f0-9]{40,64}$/.test(r.source?.commit ?? r.commit ?? "")
      ? (r.source?.commit ?? r.commit)
      : null,
    runtimeStableDuringRun: r.runtimeStableDuringRun === true,
    cleanup: (r.cleanup ?? []).map((entry) => ({
      category: safeCategory(entry.category),
      pass: entry.pass === true,
    })),
    completedAt: /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(r.completedAt ?? "") ? r.completedAt : null,
    scenarioSummaries: (r.results ?? r.scenarioSummaries ?? []).map((s) => ({
      id: safeCategory(s.id),
      mount: ["root", "subdirectory"].includes(s.mount) ? s.mount : null,
      completed: s.completed === true,
      passedChecks: Array.isArray(s.checks)
        ? s.checks.filter((c) => c.pass === true).length
        : Number.isInteger(s.passedChecks)
          ? s.passedChecks
          : null,
      failures: (s.checks
        ? s.checks.filter((c) => c.pass !== true).map((c) => c.category)
        : (s.failures ?? [])
      ).map(safeCategory),
      network: (s.network ?? []).map((n) =>
        Object.fromEntries(
          [
            "documents",
            "scripts",
            "stylesheets",
            "editions",
            "artwork",
            "externalAttempts",
            "unexpectedRequests",
            "interceptionErrors",
            "consoleErrors",
            "consoleWarnings",
            "exceptions",
            "expectedLoadErrors",
            "injectedFailures",
            "popupTargets",
            "interceptedListens",
            "verifiedListenDocuments",
            "wrappedArtworkAttempts",
          ].map((k) => [k, Number.isInteger(n[k]) && n[k] >= 0 ? n[k] : null]),
        ),
      ),
    })),
  });
  report.priorRuns = previous
    ? [...(previous.priorRuns ?? []).map(summary), summary(previous)]
    : [];
  await mkdir(dirname(fileURLToPath(EVIDENCE)), { recursive: true });
  await writeFile(EVIDENCE, JSON.stringify(report, null, 2) + "\n");
  return report;
}

// Reuse the isolated production transport without invoking the T049 campaign.
export { launch, fixtureContract, page, assertArtifact, touchPoint };

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    if (
      args.some(
        (arg) =>
          !["--serial-slot", "--runtime-frozen"].includes(arg) &&
          !/^--(?:only|mount)=[a-z-]+$/.test(arg),
      )
    )
      throw fail("invalid-cli-arguments");
    const report = await verifyArtifact({
      serialSlot: args.includes("--serial-slot"),
      runtimeFrozen: args.includes("--runtime-frozen"),
      only: args.find((arg) => arg.startsWith("--only="))?.slice(7),
      mountOnly: args.find((arg) => arg.startsWith("--mount="))?.slice(8),
    });
    console.log(
      JSON.stringify(
        {
          kind: report.kind,
          pass: report.pass,
          source: report.source,
          runtimeStableDuringRun: report.runtimeStableDuringRun,
          scenarios: report.results.map((r) => ({
            id: r.id,
            mount: r.mount,
            size: r.size,
            passed: r.checks.filter((c) => c.pass).length,
            failures: r.checks.filter((c) => !c.pass).map((c) => c.category),
          })),
        },
        null,
        2,
      ),
    );
    process.exitCode = report.pass ? 0 : 1;
  } catch (error) {
    console.log(
      JSON.stringify({
        kind: "synthetic-production-artifact-chromium-only",
        pass: false,
        category: safeCategory(error.category),
      }),
    );
    process.exitCode = 2;
  }
}
