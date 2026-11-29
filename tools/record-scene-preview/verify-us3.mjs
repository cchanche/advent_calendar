/**
 * Bounded US3 / T034–T045 real-root Chromium harness. Synthetic fixtures only.
 * Run ONLY in the parent's granted serial slot after all runtime writers freeze:
 *   node tools/record-scene-preview/verify-us3.mjs --serial-slot --runtime-frozen
 * Uses the owner's existing localhost:5173 server; never starts a server/installs.
 * Core cases run at both 375×667 and 667×375, DPR 2. Supplements are partitioned.
 * Lifecycle/viewport probes are synthetic Chromium evidence, not physical Safari.
 * Local protocol/console bodies and authored data never enter reports or stdout.
 * Independent copy of reviewed US2 CDP/safety plumbing: no shared-file refactor.
 */
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const ORIGIN = "http://localhost:5173";
const ID = "synthetic-us3";
const KEY = `music-advent:progress:v2:${ID}`;
const LEGACY = `music-advent:progress:v1:${ID}`;
const ASSET = "/__synthetic_us3_build.json";
const LISTEN = "https://example.invalid/synthetic-us3";
const EVIDENCE = new URL("./evidence/us3-checks.json", import.meta.url);
const SIZES = [
  [375, 667],
  [667, 375],
];
const date = (day) => `2026-12-${String(day).padStart(2, "0")}`;
const slot = (day) => `[data-record-slot="${date(day)}"]`;
const pickup = (day) => `${slot(day)} .record-scene__pickup`;
const panel = (side) => `[data-record-panel="${side}"]`;
const OBJECT = "[data-record-object]";
const RETURN = "[data-record-return]";
const LINK = '[data-readable="listen"]';
const DEFAULT_SEED = { u: [2, 3, 4, 5, 6], o: [3, 4, 5, 6], legacy: [7] };
const fail = (category) => Object.assign(new Error(category), { category });
const category = (value) =>
  typeof value === "string" && /^[a-z0-9-]{1,100}$/.test(value) ? value : "harness-error";
const stamp = (value) =>
  typeof value === "string" && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(value) ? value : null;
const svg = (wide = false) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${wide ? 900 : 600}" height="600"><rect width="100%" height="100%" fill="#dfcbaa"/><rect x="1" y="1" width="${wide ? 898 : 598}" height="598" fill="none" stroke="#ad4925" stroke-width="8"/></svg>`;

function fixture(version = "a", { art = "normal", long = false, distant = false } = {}) {
  return {
    schemaVersion: 1,
    id: ID,
    name: "Synthetic US3 calendar",
    year: 2026,
    doors: Array.from({ length: 24 }, (_, index) => {
      const day = index + 1;
      if ((!distant && day > 7) || (day === 3 && version === "deleted"))
        return { date: date(day), discovery: null };
      const type = { 4: "song", 5: "live-performance", 6: "other" }[day] ?? "album";
      const lengthy = long && day === 3;
      const discovery = {
        title: lengthy
          ? `Synthetic ${version} title ${"UnbrokenTitle".repeat(18)}`
          : `Synthetic ${version} record ${day}`,
        creator: lengthy
          ? `Synthetic creator ${"Complete credited creator. ".repeat(18)}`.trim()
          : "Synthetic creator",
        type,
        ...(type === "other" ? { typeLabel: "Synthetic custom selection" } : {}),
        listeningUrl: LISTEN,
        ...(day === 5
          ? {}
          : {
              note: lengthy
                ? `${"Synthetic paragraph with complete reading. ".repeat(30)}${"UnbrokenNote".repeat(25)} END-NOTE`
                : `Synthetic ${version} note ${day}.`,
            }),
        ...(day === 4
          ? {}
          : {
              trivia: lengthy
                ? [
                    "Synthetic first trivia.",
                    `${"Synthetic second trivia. ".repeat(12)} END-TRIVIA`,
                  ]
                : [`Synthetic ${version} trivia ${day}.`],
            }),
        ...(art === "absent"
          ? {}
          : {
              artwork: {
                file: `synthetic-${version}-${day}.svg`,
                width: art === "nonsquare" ? 900 : 600,
                height: 600,
              },
            }),
      };
      return { date: date(day), discovery };
    }),
  };
}

function sourceState() {
  const git = (...args) =>
    execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const commit = git("rev-parse", "HEAD").trim();
  if (!/^[a-f0-9]{40,64}$/.test(commit)) throw fail("source-attribution-unavailable");
  const status = git("status", "--porcelain", "--untracked-files=normal")
    .split("\n")
    .filter(Boolean);
  const runtime = git("diff", "HEAD", "--", "src");
  return {
    metadata: {
      commit,
      dirty: status.length > 0,
      changedEntryCount: status.length,
      runtimeDirty: runtime.length > 0,
    },
    // Local equality token only, never report hashes of confidential source.
    token: createHash("sha256").update(commit).update(runtime).digest("hex"),
  };
}

function networkSummary(diagnostics) {
  return Object.fromEntries(
    [
      "interceptionErrors",
      "blockedRequests",
      "externalAttempts",
      "popupTargets",
      "interceptedListens",
      "verifiedListenDocuments",
      "editionRequests",
      "documentRequests",
      "artworkRequests",
      "failedImages",
    ].map((key) => [
      key,
      Number.isInteger(diagnostics?.[key]) && diagnostics[key] >= 0 ? diagnostics[key] : null,
    ]),
  );
}

function summary(report) {
  return {
    startedAt: stamp(report.startedAt),
    pass: report.pass === true,
    scope: category(report.scope),
    commit: /^[a-f0-9]{40,64}$/.test(report.source?.commit ?? "") ? report.source.commit : null,
    runtimeStableDuringRun: report.runtimeStableDuringRun === true,
    scenarioCount: Array.isArray(report.results) ? report.results.length : 0,
    scenarioSummaries: (report.results ?? []).map((r) => ({
      id: category(r.id),
      size: SIZES.some((s) => JSON.stringify(s) === JSON.stringify(r.size)) ? r.size : null,
      passedChecks: (r.checks ?? []).filter((c) => c.pass).length,
      failedChecks: (r.checks ?? []).filter((c) => !c.pass).length,
      network: networkSummary(r.diagnostics),
    })),
    failures: (report.results ?? []).flatMap((r) =>
      (r.checks ?? [])
        .filter((c) => !c.pass)
        .map((c) => ({
          id: category(r.id),
          size: SIZES.some((s) => JSON.stringify(s) === JSON.stringify(r.size)) ? r.size : null,
          category: category(c.category),
        })),
    ),
  };
}

async function priorRuns() {
  let text;
  try {
    text = await readFile(EVIDENCE, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw fail("prior-evidence-unreadable");
  }
  let previous;
  try {
    previous = JSON.parse(text);
  } catch {
    throw fail("prior-evidence-invalid");
  }
  if (previous.kind !== "synthetic-us3-root-chromium-only")
    throw fail("prior-evidence-unrecognized");
  return [
    ...(Array.isArray(previous.priorRuns) ? previous.priorRuns : []).map((r) => ({
      ...summary({
        ...r,
        source: { commit: r.commit },
        results: (r.failures ?? []).map((f) => ({
          id: f.id,
          size: f.size,
          checks: [{ category: f.category, pass: false }],
        })),
      }),
      scenarioCount: Number.isInteger(r.scenarioCount) ? r.scenarioCount : 0,
      scenarioSummaries: (r.scenarioSummaries ?? []).map((s) => ({
        id: category(s.id),
        size: SIZES.some((size) => JSON.stringify(size) === JSON.stringify(s.size)) ? s.size : null,
        passedChecks: Number.isInteger(s.passedChecks) ? s.passedChecks : 0,
        failedChecks: Number.isInteger(s.failedChecks) ? s.failedChecks : 0,
        network: networkSummary(s.network),
      })),
    })),
    summary(previous),
  ];
}

async function launch() {
  const binary = join(homedir(), ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome");
  try {
    await access(binary);
  } catch {
    throw fail("pinned-browser-missing");
  }
  const directory = await mkdtemp("/tmp/opencode/us3-browser-");
  const child = spawn(
    binary,
    [
      "--headless=new",
      "--remote-debugging-address=127.0.0.1",
      "--remote-debugging-port=0",
      `--user-data-dir=${directory}`,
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
  const stop = async () => {
    if (!exited) {
      child.kill("SIGTERM");
      await Promise.race([exit, delay(2000)]);
    }
    if (!exited) {
      child.kill("SIGKILL");
      await exit;
    }
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  try {
    const endpoint = await new Promise((done, reject) => {
      const timer = setTimeout(() => reject(fail("browser-start-timeout")), 15000);
      let tail = "";
      for (const event of ["error", "exit"])
        child.once(event, () => {
          clearTimeout(timer);
          reject(fail("browser-start-error"));
        });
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
    return { endpoint, stop };
  } catch (error) {
    await stop();
    throw error;
  }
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
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        clearTimeout(pending.timer);
        if (message.error) pending.reject(fail("protocol-command"));
        else pending.done(message.result);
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
      }, 15000);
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
      }, 15000);
      this.pending.set(id, { done, reject, timer });
      this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
}

function safeModuleRequest(url, type) {
  if (!["Script", "Stylesheet"].includes(type)) return false;
  const path = url.pathname;
  return (
    [
      "/@vite/client",
      "/@react-refresh",
      "/src/main.tsx",
      "/src/App.tsx",
      "/src/style.css",
    ].includes(path) ||
    /^\/src\/(?:app|browser|components|domain|styles)\/[A-Za-z0-9_./-]+\.(?:tsx?|css)$/.test(
      path,
    ) ||
    /^\/node_modules\/\.vite\/deps\/[A-Za-z0-9_-]+\.js$/.test(path) ||
    /^\/node_modules\/(?:vite\/dist\/(?:vite\/)?client\/env\.mjs|@vitejs\/plugin-react\/dist\/refresh-runtime\.js)$/.test(
      path,
    ) ||
    /^\/@fs\/[^?]*\/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?(?:vite|@vitejs\/plugin-react)\/dist\/(?:client\/(?:client|env)\.mjs|refresh-runtime\.js)$/.test(
      path,
    )
  );
}

// Reviewed US2 probe: actual 44px square, samples inset by 0.5 CSS px.
function usableTouchSquare(selector) {
  const element = document.querySelector(selector);
  if (!element) return null;
  const r = element.getBoundingClientRect(),
    v = window.visualViewport;
  const left = Math.max(r.left, v?.offsetLeft ?? 0),
    top = Math.max(r.top, v?.offsetTop ?? 0);
  const right = Math.min(r.right, (v?.offsetLeft ?? 0) + (v?.width ?? innerWidth));
  const bottom = Math.min(r.bottom, (v?.offsetTop ?? 0) + (v?.height ?? innerHeight));
  if (right - left < 44 || bottom - top < 44) return null;
  const positions = (a, b) => {
    const values = [(a + b) / 2, a + 22, b - 22];
    for (let n = a + 22; n <= b - 22; n += 12) values.push(n);
    return values;
  };
  for (const y of positions(top, bottom))
    for (const x of positions(left, right)) {
      if (
        [-21.5, -11, 0, 11, 21.5].every((dy) =>
          [-21.5, -11, 0, 11, 21.5].every((dx) => {
            const hit = document.elementFromPoint(x + dx, y + dy);
            return hit && (hit === element || element.contains(hit));
          }),
        )
      )
        return { x, y };
    }
  return null;
}

function bootstrap(options) {
  const seed = options.seed ?? DEFAULT_SEED;
  return `(() => {
    const nativeDate=Date, key=${JSON.stringify(KEY)}, legacy=${JSON.stringify(LEGACY)};
    const seed=${JSON.stringify(seed)};
    const days=a=>a.map(d=>'2026-12-'+String(d).padStart(2,'0'));
    window.__us3={now:nativeDate.parse('2026-12-10T12:00:00Z'),hidden:false,writes:Number(sessionStorage.getItem('us3-writes')||0),events:JSON.parse(sessionStorage.getItem('us3-events')||'[]'),
      allowed:new Set([...seed.u,...seed.o,...seed.legacy]),resolutions:[],forbiddenResolutions:0,
      preparations:[],mode:'normal',listenFailure:false,listenIntents:0,unhandled:0,
      documentNumber:Number(sessionStorage.getItem('us3-documents')||0)+1};
    sessionStorage.setItem('us3-documents',String(__us3.documentNumber));
    window.Date=class extends nativeDate {constructor(...a){super(...(a.length?a:[__us3.now]));}static now(){return __us3.now;}};
    Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>__us3.hidden?'hidden':'visible'});
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>__us3.hidden});
    if(!sessionStorage.getItem('us3-seeded')) {
      localStorage.setItem(key,JSON.stringify({schemaVersion:2,editionId:${JSON.stringify(ID)},unwrappedDates:days(seed.u),openedDates:days(seed.o)}));
      localStorage.setItem(legacy,JSON.stringify({schemaVersion:1,editionId:${JSON.stringify(ID)},openedDates:days(seed.legacy)}));
      sessionStorage.setItem('us3-seeded','true');
    }
    __us3.seedRaw=localStorage.getItem(key); __us3.legacyRaw=localStorage.getItem(legacy);
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value){if(this===localStorage&&name===key){__us3.writes++;original.call(sessionStorage,'us3-writes',String(__us3.writes));}return original.call(this,name,value);};
    window.__us3Milestone=(operation,date)=>{__us3.events.push({operation,day:Number(date.slice(8))});sessionStorage.setItem('us3-events',JSON.stringify(__us3.events));};
    addEventListener('unhandledrejection',()=>__us3.unhandled++);
    window.__us3Prepare=candidate=>{
      if(__us3.mode==='wait-'+candidate.operation) return new Promise(resolve=>__us3.preparations.push(resolve));
      if(__us3.mode==='fail-'+candidate.operation) return Promise.reject(new Error('Synthetic failure'));
    };
    ${options.animation === "missing" ? "Element.prototype.animate=undefined;" : ""}
    ${options.animation === "rejected" ? "const animate=Element.prototype.animate;Element.prototype.animate=function(...args){const a=animate.apply(this,args);queueMicrotask(()=>a.cancel());return a;};" : ""}
  })()`;
}

const APP = `import React from '/node_modules/.vite/deps/react.js';
import {CalendarApp} from '/src/app/CalendarApp.tsx';
export default function App(){return React.createElement(CalendarApp,{
preparePresentation:window.__us3Prepare,
onUnwrapped:(_,date)=>__us3Milestone('unwrap',date),
onOpened:(_,date)=>__us3Milestone('open',date),
onListen:()=>{__us3.listenIntents++;if(__us3.listenFailure)throw new Error('Synthetic listening failure');}
});}`;
const ART = `export function getArtworkUrl(file){const m=/^synthetic-(a|b|restored)-(\\d+)\\.svg$/.exec(file);
const day=m?Number(m[2]):0;__us3.resolutions.push({day,version:m?.[1]});
if(!__us3.allowed.has(day))__us3.forbiddenResolutions++;
return m?'/__synthetic_us3_artwork/'+m[1]+'/'+day+'.svg':undefined;}`;
// Freeze-only development transport seam. Runtime modules/CSS stay real; no HMR,
// dev service worker or websocket can mutate a serial frozen verification run.
const VITE_CLIENT = `const styles=new Map();export function updateStyle(id,content){let e=styles.get(id);if(!e){e=document.createElement('style');document.head.append(e);styles.set(id,e);}e.textContent=content;}export function removeStyle(id){styles.get(id)?.remove();styles.delete(id);}export const createHotContext=()=>({data:{},accept(){},acceptExports(){},dispose(){},prune(){},invalidate(){},on(){},off(){},send(){}});export const injectQuery=(url)=>url;`;
const HTML =
  '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Synthetic US3</title><script type="module">import RefreshRuntime from "/@react-refresh";RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;</script></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>';

async function context(cdp, size, options = {}) {
  const { browserContextId } = await cdp.send("Target.createBrowserContext");
  const { targetId } = await cdp.send("Target.createTarget", {
    url: "about:blank",
    browserContextId,
  });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);
  const counts = {
    consoleErrors: 0,
    consoleWarnings: 0,
    exceptions: 0,
    interceptionErrors: 0,
    interceptionKinds: {},
    blockedRequests: 0,
    editionRequests: 0,
    documentRequests: 0,
    artworkRequests: 0,
    hmrUpdates: 0,
    hmrReloads: 0,
    popupTargets: 0,
    interceptedListens: 0,
    verifiedListenDocuments: 0,
    externalAttempts: 0,
    failedImages: 0,
    targetTypes: {},
    targetOrigins: {},
    consoleKinds: {},
    popupSetupStage: "none",
  };
  const childSessions = new Set(),
    childRequests = new Map(),
    childTargets = new Map(),
    jobs = new Set(),
    heldArt = [],
    requestedArt = [];
  let edition = fixture("a", options),
    artMode = options.art ?? "normal",
    listenBudget = 0;
  const fulfill = (sid, requestId, text, type = "text/html", headers = []) =>
    cdp.send(
      "Fetch.fulfillRequest",
      {
        requestId,
        responseCode: 200,
        responseHeaders: [
          { name: "Content-Type", value: type },
          { name: "Cache-Control", value: "no-store" },
          ...headers,
        ],
        body: Buffer.from(text).toString("base64"),
      },
      sid,
    );
  const block = (sid, requestId) =>
    cdp.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, sid);
  const track = (job) => {
    jobs.add(job);
    void job
      .catch((error) => {
        counts.interceptionErrors++;
        const kind = category(error.category);
        counts.interceptionKinds[kind] = (counts.interceptionKinds[kind] ?? 0) + 1;
      })
      .finally(() => jobs.delete(job));
  };
  const listener = (event) => {
    if (
      !event.sessionId &&
      event.method === "Target.attachedToTarget" &&
      event.params.targetInfo.type === "service_worker" &&
      event.params.targetInfo.url.startsWith("chrome-extension:")
    ) {
      // Installed browser-policy extension is not app content or an app popup.
      // Keep its worker paused; do not execute it or attribute it to the scenario.
      return;
    }
    if (
      !event.sessionId &&
      event.method === "Target.attachedToTarget" &&
      event.params.targetInfo.browserContextId !== browserContextId
    ) {
      // The launcher's unused about:blank is owned by this harness, not a popup.
      track(cdp.send("Target.closeTarget", { targetId: event.params.targetInfo.targetId }));
      return;
    }
    if (
      !event.sessionId &&
      event.method === "Target.attachedToTarget" &&
      event.params.targetInfo.targetId === targetId
    ) {
      // Browser-wide attachment may also announce the already instrumented root.
      track(cdp.send("Runtime.runIfWaitingForDebugger", {}, event.params.sessionId));
      return;
    }
    if (
      (!event.sessionId || event.sessionId === sessionId || childSessions.has(event.sessionId)) &&
      event.method === "Target.attachedToTarget"
    ) {
      const child = event.params.sessionId;
      const type = ["page", "iframe", "worker", "shared_worker", "service_worker"].includes(
        event.params.targetInfo.type,
      )
        ? event.params.targetInfo.type
        : "other";
      counts.targetTypes[type] = (counts.targetTypes[type] ?? 0) + 1;
      const targetOrigin = event.params.targetInfo.url.startsWith(ORIGIN)
        ? "local"
        : event.params.targetInfo.url.startsWith("chrome-extension:")
          ? "extension"
          : "other";
      counts.targetOrigins[targetOrigin] = (counts.targetOrigins[targetOrigin] ?? 0) + 1;
      childSessions.add(child);
      childRequests.set(child, 0);
      childTargets.set(child, event.params.targetInfo.targetId);
      counts.popupTargets++;
      // Related targets are paused at birth. Deny all child networking before resume.
      track(
        (async () => {
          // A newborn page may not yet have a renderer: browser-side Fetch and
          // Target setup can run here, renderer Emulation commands cannot be
          // assumed available. Never resume an unexpected/unpaused target.
          if (type !== "page" || event.params.waitingForDebugger !== true) {
            counts.popupSetupStage = "unexpected-target";
            throw fail("popup-not-paused-page");
          }
          counts.popupSetupStage = "fetch";
          await cdp.send(
            "Fetch.enable",
            { patterns: [{ urlPattern: "*", requestStage: "Request" }] },
            child,
          );
          counts.popupSetupStage = "auto-attach";
          await cdp.send(
            "Target.setAutoAttach",
            { autoAttach: true, waitForDebuggerOnStart: true, flatten: true },
            child,
          );
          counts.popupSetupStage = "resume";
          await cdp.send("Runtime.runIfWaitingForDebugger", {}, child);
          counts.popupSetupStage = "ready";
        })().catch(async (error) => {
          // Await cleanup inside this tracked task. A failed setup never falls
          // through to resume; interception stays installed if resume failed.
          // Keep the session registered to deny late requests until teardown.
          try {
            const closed = await cdp.send("Target.closeTarget", {
              targetId: event.params.targetInfo.targetId,
            });
            if (closed.success === false) throw fail("popup-setup-close-failed");
          } catch {
            counts.interceptionErrors++;
            counts.interceptionKinds["popup-setup-close-failed"] =
              (counts.interceptionKinds["popup-setup-close-failed"] ?? 0) + 1;
          }
          throw error;
        }),
      );
      return;
    }
    if (childSessions.has(event.sessionId)) {
      if (event.method === "Fetch.requestPaused")
        track(
          (async () => {
            const { requestId, request, resourceType } = event.params;
            const ordinal = (childRequests.get(event.sessionId) ?? 0) + 1;
            childRequests.set(event.sessionId, ordinal);
            if (
              request.url === LISTEN &&
              resourceType === "Document" &&
              request.method === "GET" &&
              ordinal === 1 &&
              listenBudget > 0
            ) {
              listenBudget--;
              await fulfill(
                event.sessionId,
                requestId,
                '<!doctype html><title>Synthetic intercepted Listen</title><link rel="icon" href="data:,"><script>globalThis.__us3PopupScriptRan=true;</script>',
                "text/html",
                [
                  {
                    name: "Content-Security-Policy",
                    value:
                      "sandbox; default-src 'none'; script-src 'none'; img-src data:; base-uri 'none'; form-action 'none'",
                  },
                ],
              );
              counts.interceptedListens++;
              // This deliberately harmless sentinel verifies the replacement
              // script boundary after commit, rather than assuming CSP worked.
              // No child request is ever continued to a network destination.
              const end = Date.now() + 4000;
              while (Date.now() < end) {
                const result = await cdp
                  .send(
                    "Runtime.evaluate",
                    {
                      expression:
                        "document.readyState==='complete'&&document.title==='Synthetic intercepted Listen'&&document.scripts.length===1&&globalThis.__us3PopupScriptRan===undefined",
                      returnByValue: true,
                    },
                    event.sessionId,
                  )
                  .catch((error) => {
                    // Cross-process initial navigation can replace the execution
                    // context between fulfillment and this read-only probe.
                    if (error.category === "protocol-command") return null;
                    throw error;
                  });
                if (result?.result?.value === true) {
                  await cdp.send("Target.closeTarget", {
                    targetId: childTargets.get(event.sessionId),
                  });
                  counts.verifiedListenDocuments++;
                  return;
                }
                await delay(30);
              }
              throw fail("popup-sandbox-script-boundary-unverified");
            } else {
              counts.externalAttempts++;
              await block(event.sessionId, requestId);
            }
          })(),
        );
      return;
    }
    if (event.sessionId !== sessionId) return;
    if (event.method === "Runtime.consoleAPICalled") {
      if (event.params.type === "error") {
        counts.consoleErrors++;
        const text = event.params.args.map((a) => a.value ?? "").join(" ");
        const kind = /vite|WebSocket|websocket/.test(text) ? "vite-transport" : "other";
        counts.consoleKinds[kind] = (counts.consoleKinds[kind] ?? 0) + 1;
      }
      if (["warning", "warn"].includes(event.params.type)) counts.consoleWarnings++;
    }
    if (event.method === "Runtime.exceptionThrown") counts.exceptions++;
    if (event.method === "Network.webSocketFrameReceived") {
      try {
        const message = JSON.parse(event.params.response.payloadData);
        if (message.type === "update") counts.hmrUpdates++;
        if (message.type === "full-reload") counts.hmrReloads++;
      } catch {
        /* Safe categories only. */
      }
    }
    if (event.method !== "Fetch.requestPaused") return;
    track(
      (async () => {
        const { requestId, request, resourceType } = event.params;
        const url = new URL(request.url),
          respond = (text, type) => fulfill(sessionId, requestId, text, type);
        if (url.origin !== ORIGIN) {
          counts.externalAttempts++;
          await block(sessionId, requestId);
        } else if (url.pathname === "/src/content/edition.json" && url.searchParams.has("url"))
          await respond(`export default ${JSON.stringify(ASSET)};`, "application/javascript");
        else if (url.pathname === "/@vite/client")
          await respond(VITE_CLIENT, "application/javascript");
        else if (url.pathname === "/src/content/artwork.ts")
          await respond(ART, "application/javascript");
        else if (url.pathname === "/src/App.tsx") await respond(APP, "application/javascript");
        else if (url.pathname === ASSET || url.pathname === "/src/content/edition.json") {
          counts.editionRequests++;
          await respond(JSON.stringify(edition), "application/json");
        } else if (resourceType === "Document" && url.pathname === "/" && !url.search) {
          counts.documentRequests++;
          await respond(HTML, "text/html");
        } else if (
          /^\/__synthetic_us3_artwork\/(a|b|restored)\/(?:[1-9]|1\d|2[0-4])\.svg$/.test(
            url.pathname,
          ) &&
          resourceType === "Image"
        ) {
          counts.artworkRequests++;
          requestedArt.push(url.pathname);
          if (artMode === "delayed") heldArt.push(() => respond(svg(), "image/svg+xml"));
          else if (artMode === "failed") {
            counts.failedImages++;
            await respond("synthetic-invalid-image", "image/svg+xml");
          } else await respond(svg(artMode === "nonsquare"), "image/svg+xml");
        } else if (
          [
            "/favicon.ico",
            "/icons/icon-192.png",
            "/icons/apple-touch-icon.png",
            "/tools/record-material-study/paper-grain.svg",
          ].includes(url.pathname)
        )
          await respond(svg(), "image/svg+xml");
        else if (url.pathname === "/manifest.webmanifest")
          await respond(
            '{"name":"Synthetic US3","start_url":"/","display":"browser"}',
            "application/manifest+json",
          );
        else if (safeModuleRequest(url, resourceType))
          await send("Fetch.continueRequest", { requestId });
        else {
          counts.blockedRequests++;
          await block(sessionId, requestId);
        }
      })(),
    );
  };
  cdp.listeners.add(listener);
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) throw fail("synthetic-probe-error");
    return r.result.value;
  };
  const wait = async (expression, timeout = 8000) => {
    const end = Date.now() + timeout;
    do {
      if (await evaluate(expression)) return true;
      await delay(40);
    } while (Date.now() < end);
    return false;
  };
  const checks = [];
  const check = async (name, expression, timeout) => {
    const pass = typeof expression === "boolean" ? expression : await wait(expression, timeout);
    checks.push({ category: name, pass });
    if (!pass) throw fail(name);
  };
  const settle = () =>
    wait(
      "document.getAnimations().every(a=>a.playState!=='running'||a.effect?.getComputedTiming().iterations===Infinity)",
    );
  let touchId = 1;
  const contact = async (point, end = point) => {
    const id = ++touchId;
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: point.x, y: point.y, radiusX: 1, radiusY: 1, force: 1, id }],
    });
    if (end.x !== point.x || end.y !== point.y) {
      for (let n = 1; n <= 5; n++) {
        await send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [
            {
              x: point.x + ((end.x - point.x) * n) / 5,
              y: point.y + ((end.y - point.y) * n) / 5,
              radiusX: 1,
              radiusY: 1,
              force: 1,
              id,
            },
          ],
        });
        await delay(18);
      }
      // End a deliberate swipe at rest rather than injecting a fling whose
      // browser-level tap suppression would consume the next fresh contact.
      if (end.y === point.y) await delay(180);
    }
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const tap = async (selector, { instant = false } = {}) => {
    await evaluate(
      "__us3.touch=[];for(const type of ['pointerdown','pointerup','pointercancel','click','touchstart','touchend'])document.addEventListener(type,e=>{__us3.touch.push({type,prevented:e.defaultPrevented,target:e.target.closest('[data-record-return]')?'return':e.target.closest('[data-readable=listen]')?'listen':e.target.closest('[data-record-panel]')?'panel':'other',x:e.clientX,y:e.clientY,pointerId:e.pointerId});},{once:true,passive:true})",
    );
    if (!instant && !(await settle())) throw fail("motion-settle-timeout");
    // Browser gesture suppression can outlive the CSS panel animation after a
    // swipe. Keep independent actions outside the native double-tap/fling window.
    if (!instant) await delay(1000);
    const p = await evaluate(`(${usableTouchSquare.toString()})(${JSON.stringify(selector)})`);
    if (!p) throw fail("touch-target-unavailable");
    await contact(p);
    await delay(60);
    if (!instant) await delay(60);
  };
  const pose = (value) =>
    `document.querySelector('.record-scene')?.dataset.pose===${JSON.stringify(value)}`;
  const selected = (side) =>
    `${pose("inside")}&&document.querySelector(${JSON.stringify(panel(side))})?.dataset.active==='true'`;
  const navigate = async (hash) => {
    await evaluate(`location.hash=${JSON.stringify(hash)}`);
    await delay(80);
  };
  const inspect = async (day) => {
    await evaluate(
      `(()=>{const e=document.querySelector(${JSON.stringify(slot(day))});const r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.45,behavior:'instant'});})()`,
    );
    await check(
      `inspected-${day}`,
      `document.querySelector(${JSON.stringify(slot(day))})?.dataset.inspected==='true'`,
    );
  };
  const swipe = async (side, { instant = false } = {}) => {
    if (!instant && !(await settle())) throw fail("motion-settle-timeout");
    const p = await evaluate(
      `(()=>{const elements=[...document.querySelectorAll('[data-record-panel]')];const e=${instant ? "elements.sort((a,b)=>{const visible=e=>{const r=e.getBoundingClientRect();return Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left));};return visible(b)-visible(a);})[0]" : "elements.find(e=>e.dataset.active==='true')"};if(!e)return null;const r=e.getBoundingClientRect();const x=Math.max(30,r.left+24),right=Math.min(innerWidth-30,r.right-24);return {x:(x+right)/2,y:Math.max(30,r.top+Math.min(r.height/2,80)),span:Math.min(80,(right-x)/2)};})()`,
    );
    if (!p || p.span < 26) throw fail("swipe-surface-unavailable");
    const sign = side === "right" ? -1 : 1;
    await contact({ x: p.x - sign * p.span, y: p.y }, { x: p.x + sign * p.span, y: p.y });
    if (!instant) await check(`selected-${side}`, selected(side));
  };
  const noEvents = () =>
    `__us3.events.length===0&&__us3.writes===0&&localStorage.getItem(${JSON.stringify(KEY)})===__us3.seedRaw&&localStorage.getItem(${JSON.stringify(LEGACY)})===__us3.legacyRaw`;
  const historyExact = (u, o, events = []) =>
    `(()=>{const p=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}));return JSON.stringify(Object.keys(p).sort())===JSON.stringify(['editionId','openedDates','schemaVersion','unwrappedDates'])&&p.schemaVersion===2&&p.editionId===${JSON.stringify(ID)}&&JSON.stringify(p.unwrappedDates)===${JSON.stringify(JSON.stringify(u.map(date).sort()))}&&JSON.stringify(p.openedDates)===${JSON.stringify(JSON.stringify(o.map(date).sort()))}&&JSON.stringify(__us3.events)===${JSON.stringify(JSON.stringify(events))};})()`;
  const resize = (dimensions) =>
    send("Emulation.setDeviceMetricsOverride", {
      width: dimensions[0],
      height: dimensions[1],
      deviceScaleFactor: 2,
      mobile: true,
    });
  const motion = (reduce) =>
    send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }],
    });
  const tapLabel = async (text) => {
    await evaluate(
      `(()=>{document.querySelector('[data-us3-control]')?.removeAttribute('data-us3-control');const e=[...document.querySelectorAll('a,button')].find(e=>e.checkVisibility()&&e.textContent.trim()===${JSON.stringify(text)});if(e){e.dataset.us3Control='true';e.scrollIntoView({block:'center',behavior:'instant'});}})()`,
    );
    await tap("[data-us3-control]");
  };
  try {
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Page.enable");
    await send("Network.setCacheDisabled", { cacheDisabled: true });
    await send("Emulation.setTimezoneOverride", { timezoneId: "UTC" });
    await resize(size);
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    await send("Page.bringToFront");
    await motion(options.normalMotion !== true);
    await send("Page.addScriptToEvaluateOnNewDocument", { source: bootstrap(options) });
    await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
    // Browser scope also captures noopener target=_blank pages. The owned browser
    // has no other user contexts. Every new target pauses before its first request.
    await cdp.send("Target.setAutoAttach", {
      autoAttach: true,
      waitForDebuggerOnStart: true,
      flatten: true,
    });
    await send("Page.navigate", { url: ORIGIN + "/" + (options.hash ?? "#calendar") });
  } catch (error) {
    // Destroy owned pages while interception and pause-on-birth remain active.
    await cdp.send("Target.disposeBrowserContext", { browserContextId });
    await cdp.send("Target.setAutoAttach", {
      autoAttach: false,
      waitForDebuggerOnStart: false,
      flatten: true,
    });
    cdp.listeners.delete(listener);
    throw error;
  }
  return {
    counts,
    checks,
    requestedArt,
    send,
    evaluate,
    wait,
    check,
    settle,
    tap,
    contact,
    pose,
    selected,
    navigate,
    inspect,
    swipe,
    noEvents,
    historyExact,
    resize,
    motion,
    tapLabel,
    snapshot: (version) => {
      edition = fixture(version, options);
    },
    reload: async () => {
      const next = (await evaluate("__us3.documentNumber")) + 1;
      await send("Page.reload", { ignoreCache: true });
      const end = Date.now() + 8000;
      while (Date.now() < end) {
        try {
          if (await evaluate(`window.__us3?.documentNumber===${next}`)) return;
        } catch (error) {
          if (!["protocol-command", "synthetic-probe-error"].includes(error.category)) throw error;
        }
        await delay(40);
      }
      throw fail("document-reload-timeout");
    },
    releaseArtwork: async () => {
      artMode = "normal";
      await Promise.all(heldArt.splice(0).map((fn) => fn()));
    },
    delayedArtwork: () => heldArt.length,
    listen: async () => {
      const before = counts.interceptedListens;
      const verifiedBefore = counts.verifiedListenDocuments;
      listenBudget++;
      await tap(LINK);
      const end = Date.now() + 4000;
      while (counts.verifiedListenDocuments === verifiedBefore && Date.now() < end) await delay(30);
      await check(
        "explicit-listen-intercepted-before-contact",
        counts.interceptedListens === before + 1 && listenBudget === 0,
      );
      await check(
        "listen-sandbox-blocks-synthetic-script",
        counts.verifiedListenDocuments === verifiedBefore + 1,
      );
      await send("Page.bringToFront");
      await delay(350);
    },
    async close() {
      // Release deliberately held image responses before draining; never discard
      // interception failures merely because scenario work has finished.
      await Promise.all(heldArt.splice(0).map((fn) => fn()));
      let quiet = 0;
      for (let n = 0; n < 40 && quiet < 3; n++) {
        if (jobs.size) {
          quiet = 0;
          await Promise.allSettled(jobs);
        } else quiet++;
        await delay(40);
      }
      if (jobs.size || quiet < 3) counts.interceptionErrors++;
      await cdp.send("Target.disposeBrowserContext", { browserContextId });
      await Promise.allSettled(jobs);
      await cdp.send("Target.setAutoAttach", {
        autoAttach: false,
        waitForDebuggerOnStart: false,
        flatten: true,
      });
      cdp.listeners.delete(listener);
    },
  };
}

async function ready(c) {
  await c.check(
    "root-real-calendar-ready",
    "document.querySelectorAll('.record-scene [data-record-slot]').length===24",
  );
  await c.check(
    "dpr-two-visible-scale-one",
    "devicePixelRatio===2&&visualViewport.scale===1&&document.visibilityState==='visible'",
  );
}

async function controls(c) {
  for (const [name, selector] of [
    ["listen", LINK],
    ["outside-return", RETURN],
  ])
    await c.check(
      `${name}-clear-forty-four-square`,
      `Boolean((${usableTouchSquare.toString()})(${JSON.stringify(selector)}))`,
    );
}

async function noMusic(c) {
  await c.check(
    "no-music-contact-before-explicit-listen",
    c.counts.interceptedListens === 0 &&
      c.counts.externalAttempts === 0 &&
      c.counts.popupTargets === 0,
  );
  await c.check(
    "no-music-preconnect-prefetch-player",
    "!document.querySelector('audio,video,iframe,link[rel=preconnect],link[rel=dns-prefetch],link[rel=prefetch],link[rel=prerender]')&&__us3.listenIntents===0",
  );
}

async function fullContent(c, expected) {
  await c.check(
    "complete-current-synthetic-content",
    `(()=>{const text=k=>document.querySelector('[data-readable="'+k+'"]')?.textContent;return text('title')===${JSON.stringify(expected.title)}&&text('creator')===${JSON.stringify(expected.creator)}&&text('type')===${JSON.stringify({ song: "Song", album: "Album", "live-performance": "Live performance", other: expected.typeLabel }[expected.type])}&&JSON.stringify([...document.querySelectorAll('[data-readable="trivia"]')].map(e=>e.textContent))===${JSON.stringify(JSON.stringify(expected.trivia ?? []))}&&text('note')===${expected.note === undefined ? "undefined" : JSON.stringify(expected.note)};})()`,
  );
}

async function restored(c) {
  await ready(c);
  await c.check("cold-v2-opened-direct-left", c.selected("left"));
  await c.check("restoration-exact-storage-no-events", c.noEvents());
  await fullContent(c, fixture().doors[2].discovery);
  await controls(c);
  await c.swipe("right");
  await controls(c);
  await c.tap(RETURN);
  await c.check("return-collection", c.pose("collection"));
  await c.check(
    "opened-exact-membership-including-legacy",
    `JSON.stringify([...document.querySelectorAll('[data-record-slot][data-opened="true"]')].map(e=>e.dataset.recordSlot).sort())===${JSON.stringify(JSON.stringify([3, 4, 5, 6, 7].map(date)))}`,
  );
  await c.check(
    "unwrapped-exact-membership-including-legacy",
    `JSON.stringify([...document.querySelectorAll('[data-record-slot]')].filter(e=>e.querySelector('.record-jacket')?.dataset.wrapped==='false').map(e=>e.dataset.recordSlot).sort())===${JSON.stringify(JSON.stringify([2, 3, 4, 5, 6, 7].map(date)))}`,
  );
  await c.navigate(`#day/${date(7)}`);
  await c.check("legacy-opened-direct-left", c.selected("left"));
  await c.reload();
  await ready(c);
  await c.check("legacy-reload-direct-left", c.selected("left"));
  await c.tap(RETURN);
  await c.check("legacy-return-collection", c.pose("collection"));
  await c.inspect(3);
  await c.tap(pickup(3));
  await c.check("live-opened-pickup-held-closed", c.pose("held-closed"));
  await c.tap(OBJECT);
  await c.check("live-reopen-left", c.selected("left"));
  await c.swipe("right");
  await c.evaluate("history.back()");
  await c.check("back-calendar", c.pose("collection"));
  await c.evaluate("history.forward()");
  await c.check("forward-fresh-direct-left", c.selected("left"));
  await c.evaluate(
    "window.dispatchEvent(new PopStateEvent('popstate'));window.dispatchEvent(new HashChangeEvent('hashchange'))",
  );
  await c.check("deduplicated-route-no-events", `${c.selected("left")}&&${c.noEvents()}`);
  await noMusic(c);
}

async function uOnly(c) {
  await ready(c);
  await c.check(
    "cold-u-only-inspection",
    `${c.pose("date-preview")}&&!document.querySelector('[data-record-panel]')`,
  );
  await c.check(
    "u-only-cover-no-opened-mark",
    `document.querySelector(${JSON.stringify(slot(2))})?.dataset.opened==='false'&&document.querySelector(${JSON.stringify(slot(2) + " .record-jacket")})?.dataset.wrapped==='false'&&${c.noEvents()}`,
  );
  const entries = await c.evaluate("history.length");
  await c.inspect(2);
  await c.tap(pickup(2));
  await c.check(
    "same-date-pickup-no-history-push",
    `${c.pose("held-closed")}&&history.length===${entries}`,
  );
  await c.reload();
  await ready(c);
  await c.check("u-only-reload-not-opened", c.pose("date-preview"));
  await c.evaluate(
    "__us3.now=Date.parse('2026-11-30T12:00:00Z');dispatchEvent(new Event('focus'))",
  );
  await c.inspect(2);
  await c.tap(pickup(2));
  await c.check(
    "rollback-keeps-cover-disables-first-open",
    `${c.pose("held-closed")}&&document.querySelector('[data-record-object]')?.getAttribute('aria-disabled')==='true'`,
  );
  await c.tap(OBJECT);
  await c.check("rollback-u-no-events", `${c.pose("held-closed")}&&${c.noEvents()}`);
  await c.tap(RETURN);
  await c.check("u-return", c.pose("collection"));
  await noMusic(c);
}

async function wrappedHistory(c) {
  await ready(c);
  await c.check("cold-wrapped-inspection", c.pose("date-preview"));
  await c.check(
    "cold-wrapped-no-content",
    "!document.querySelector('[data-readable],[data-record-panel]')&&!__us3.resolutions.some(r=>r.day===1)",
  );
  await c.reload();
  await ready(c);
  await c.check("wrapped-reload-inspection", c.pose("date-preview"));
  await c.navigate("#calendar");
  await c.check("wrapped-history-calendar-anchor", c.pose("collection"));
  await c.navigate(`#day/${date(1)}`);
  await c.check("wrapped-history-date-anchor", c.pose("date-preview"));
  await c.inspect(1);
  await c.tap(pickup(1));
  await c.check("wrapped-explicit-pickup", c.pose("held-wrapped"));
  await c.evaluate("history.back()");
  await c.check("wrapped-back-collection", c.pose("collection"));
  await c.evaluate("history.forward()");
  await c.check("wrapped-forward-inspection", c.pose("date-preview"));
  await c.check("wrapped-no-restoration-milestones", c.noEvents());
  await noMusic(c);
}

async function maintenance(c) {
  await ready(c);
  await c.check("snapshot-a-readable", c.selected("left"));
  await fullContent(c, fixture().doors[2].discovery);
  c.snapshot("b");
  await c.swipe("right");
  await fullContent(c, fixture().doors[2].discovery);
  await c.check("loaded-snapshot-stays-pinned", c.counts.editionRequests === 1);
  await c.reload();
  await ready(c);
  await c.check("edited-snapshot-restores-left", c.selected("left"));
  await fullContent(c, fixture("b").doors[2].discovery);
  await c.check(
    "edited-current-art-resolved",
    "__us3.resolutions.some(r=>r.day===3&&r.version==='b')&&!__us3.resolutions.some(r=>r.version==='a')",
  );
  await c.evaluate(
    "__us3.now=Date.parse('2026-11-30T12:00:00Z');dispatchEvent(new Event('focus'))",
  );
  await c.check(
    "edited-retained-opened-rollback-readable",
    `${c.selected("left")}&&${c.noEvents()}`,
  );
  c.snapshot("deleted");
  await c.reload();
  await ready(c);
  await c.check(
    "deleted-unavailable-no-substitution-art-pickup",
    `(()=>{const e=document.querySelector(${JSON.stringify(slot(3))});return !document.querySelector('[data-record-panel],[data-readable]')&&e?.dataset.opened==='true'&&!e.querySelector('img')&&e.querySelector('.record-scene__pickup')?.getAttribute('aria-disabled')==='true'&&/Try again/.test(e.textContent)&&!__us3.resolutions.some(r=>r.day===3);})()`,
  );
  await c.check("deleted-retains-exact-milestones", c.noEvents());
  const doc = await c.evaluate("__us3.documentNumber");
  c.snapshot("restored");
  await c.tapLabel("Try again");
  await c.check(
    "restored-same-date-deployment-retry",
    `window.__us3?.documentNumber===${doc + 1}&&location.hash==='#day/${date(3)}'&&${c.selected("left")}`,
  );
  await fullContent(c, fixture("restored").doors[2].discovery);
  await c.check(
    "restored-current-art-no-events",
    `__us3.resolutions.some(r=>r.day===3&&r.version==='restored')&&${c.noEvents()}`,
  );
  await noMusic(c);
}

async function nativeScroll(c, side, distance = 100) {
  const selector = panel(side);
  const before = await c.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollTop`);
  const point = await c.evaluate(
    `(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.75,dy:Math.min(${distance},r.height*.45)};})()`,
  );
  await c.contact(point, { x: point.x, y: point.y - point.dy });
  await c.check(
    `native-touch-scroll-${side}`,
    `document.querySelector(${JSON.stringify(selector)}).scrollTop>${before + 8}&&${c.selected(side)}`,
  );
  // Wait for native momentum to finish before testing visit-local retention.
  let previous = -1;
  for (let n = 0; n < 25; n++) {
    const top = await c.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollTop`);
    if (Math.abs(top - previous) < 0.1) return top;
    previous = top;
    await delay(80);
  }
  throw fail("native-scroll-did-not-settle");
}

async function readingLayout(c, side) {
  await c.check(
    "zero-offset-chromium-viewport-proxy",
    "visualViewport.offsetLeft===0&&visualViewport.offsetTop===0&&visualViewport.scale===1",
  );
  await c.check(
    `reading-layout-proxy-full-size-${side}`,
    `(()=>{const e=document.querySelector(${JSON.stringify(panel(side))}),r=e?.getBoundingClientRect();if(!e||!r)return false;const s=getComputedStyle(e);return e.dataset.active==='true'&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&r.width>=44&&r.height>=44&&Math.abs(r.width-e.offsetWidth)<1&&Math.abs(r.height-e.offsetHeight)<1&&r.left>=-1&&r.top>=-1&&r.right<=visualViewport.width+1&&r.bottom<=visualViewport.height+1&&e.scrollWidth<=e.clientWidth+1&&['auto','scroll'].includes(s.overflowY)&&[...e.querySelectorAll('[data-readable]')].every(t=>getComputedStyle(t).visibility==='visible'&&Number.parseFloat(getComputedStyle(t).fontSize)>=12);})()`,
  );
  await c.check(
    `reading-ancestor-clipping-hit-proxy-${side}`,
    `(()=>{const e=document.querySelector(${JSON.stringify(panel(side))});let r=e.getBoundingClientRect();let a={left:r.left,top:r.top,right:r.right,bottom:r.bottom};for(let n=e.parentElement;n;n=n.parentElement){const s=getComputedStyle(n),b=n.getBoundingClientRect();if(['hidden','clip','scroll','auto'].includes(s.overflowX)){a.left=Math.max(a.left,b.left);a.right=Math.min(a.right,b.right);}if(['hidden','clip','scroll','auto'].includes(s.overflowY)){a.top=Math.max(a.top,b.top);a.bottom=Math.min(a.bottom,b.bottom);}}if(a.right-a.left<r.width-2||a.bottom-a.top<r.height-2)return false;return [.15,.5,.85].every(y=>[.15,.5,.85].every(x=>{const hit=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return hit&&(hit===e||e.contains(hit));}));})()`,
  );
}

async function nativeEnd(c, side) {
  const selector = JSON.stringify(panel(side));
  for (let n = 0; n < 90; n++) {
    const metrics = await c.evaluate(
      `(()=>{const e=document.querySelector(${selector}),r=e.getBoundingClientRect();return {remaining:e.scrollHeight-e.clientHeight-e.scrollTop,x:r.left+r.width/2,y:r.top+r.height*.86,dy:r.height*.68};})()`,
    );
    if (metrics.remaining <= 1) {
      await c.check(`native-final-passage-end-${side}`, true);
      return;
    }
    await c.contact(metrics, { x: metrics.x, y: metrics.y - metrics.dy });
    await delay(80);
  }
  throw fail(`native-final-passage-unreachable-${side}`);
}

async function finalPassage(c, side) {
  await c.check(
    `final-passage-visible-${side}`,
    `(()=>{const e=document.querySelector('${panel(side)}'),t=e.querySelector('[data-readable="${side === "left" ? "type" : "note"}"]');if(!t?.firstChild)return false;const r=document.createRange();r.selectNodeContents(t);r.setStart(t.firstChild,Math.max(0,t.firstChild.textContent.length-8));const a=e.getBoundingClientRect(),b=r.getBoundingClientRect();return ${c.selected(side)}&&b.bottom<=a.bottom+1&&b.top>=a.top&&e.scrollTop>0;})()`,
  );
}

async function longReading(c, size) {
  await ready(c);
  await c.check("long-direct-left", c.selected("left"));
  await c.settle();
  await fullContent(c, fixture("a", { long: true }).doors[2].discovery);
  await readingLayout(c, "left");
  await controls(c);
  const left = await nativeScroll(c, "left", 65);
  await c.swipe("right");
  await readingLayout(c, "right");
  await controls(c);
  let right = await nativeScroll(c, "right", 110);
  // Native momentum is browser-owned; if different gestures happen to settle
  // together, move the right panel again rather than assign a synthetic offset.
  if (Math.abs(left - right) <= 8) right = await nativeScroll(c, "right", 65);
  await c.check(
    "independent-nonzero-distinct-panel-offsets",
    left > 8 && right > 8 && Math.abs(left - right) > 8,
  );
  await c.swipe("left");
  await c.check(
    "left-offset-retained",
    `Math.abs(document.querySelector('${panel("left")}').scrollTop-${left})<=1`,
  );
  await c.swipe("right");
  await c.check(
    "right-offset-retained",
    `Math.abs(document.querySelector('${panel("right")}').scrollTop-${right})<=1`,
  );
  await c.swipe("left");
  await nativeEnd(c, "left");
  await c.check(
    "last-credit-vertically-reachable",
    `(()=>{const e=document.querySelector('${panel("left")}'),t=e.querySelector('[data-readable="type"]'),a=e.getBoundingClientRect(),b=t.getBoundingClientRect();return b.bottom<=a.bottom+1&&b.top>=a.top&&e.scrollTop>0;})()`,
  );
  await c.swipe("right");
  await c.evaluate(
    "__us3.hidden=true;document.dispatchEvent(new Event('visibilitychange'));__us3.hidden=false;document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('pageshow'));dispatchEvent(new Event('focus'))",
  );
  await c.check(
    "resume-preserves-right-and-offset",
    `${c.selected("right")}&&Math.abs(document.querySelector('${panel("right")}').scrollTop-${right})<=1`,
  );
  await c.resize([size[1], size[0]]);
  await c.check("rotation-preserves-selected-right", c.selected("right"));
  await c.settle();
  await readingLayout(c, "right");
  await controls(c);
  await nativeEnd(c, "right");
  await c.resize([667, 300]);
  await c.settle();
  await c.check(
    "short-viewport-selected-right-valid-scroll-bounds",
    `(()=>{const e=document.querySelector('${panel("right")}');return ${c.selected("right")}&&e.scrollTop<=e.scrollHeight-e.clientHeight+1&&e.scrollTop>0;})()`,
  );
  await readingLayout(c, "right");
  await controls(c);
  await nativeEnd(c, "right");
  await c.check(
    "last-passage-vertically-reachable",
    `(()=>{const e=document.querySelector('${panel("right")}'),t=e.querySelector('[data-readable="note"]'),r=document.createRange();r.selectNodeContents(t);r.setStart(t.firstChild,t.textContent.length-8);const a=e.getBoundingClientRect(),b=r.getBoundingClientRect();return b.bottom<=a.bottom+1&&b.top>=a.top&&e.scrollTop>0;})()`,
  );
  await c.swipe("left");
  await readingLayout(c, "left");
  await controls(c);
  await nativeEnd(c, "left");
  await finalPassage(c, "left");
  await c.swipe("right");
  const beforeGrowth = await c.evaluate(
    `['left','right'].map(side=>{const e=document.querySelector('[data-record-panel="'+side+'"]');return {side,top:e.scrollTop,max:e.scrollHeight-e.clientHeight};})`,
  );
  await c.resize([667, 375]);
  await c.settle();
  for (const previous of beforeGrowth) {
    // Observe the browser's clamp BEFORE any input that could move this panel.
    await c.check(
      `resize-growth-reduces-maximum-${previous.side}`,
      `(()=>{const e=document.querySelector('${panel(previous.side)}'),max=e.scrollHeight-e.clientHeight;return max<${previous.max}-1&&${previous.top}>max+1;})()`,
    );
    await c.check(
      `resize-growth-native-clamps-bottom-${previous.side}`,
      `(()=>{const e=document.querySelector('${panel(previous.side)}');return Math.abs(e.scrollTop-(e.scrollHeight-e.clientHeight))<=1&&e.scrollTop>0;})()`,
    );
  }
  for (const side of ["right", "left"]) {
    if (side === "left") await c.swipe(side);
    await readingLayout(c, side);
    await controls(c);
    await nativeEnd(c, side);
    await finalPassage(c, side);
  }
  await c.tap(RETURN);
  await c.check("long-return", c.pose("collection"));
  await c.inspect(3);
  await c.tap(pickup(3));
  await c.tap(OBJECT);
  await c.check(
    "fresh-open-left-reset",
    `${c.selected("left")}&&document.querySelector('${panel("left")}').scrollTop===0`,
  );
  await c.swipe("right");
  await c.check(
    "fresh-open-right-reset",
    `document.querySelector('${panel("right")}').scrollTop===0`,
  );
  await c.check("reading-never-adds-progress", c.noEvents());
  await noMusic(c);
  await c.listen();
  await c.check("listen-preserves-right", c.selected("right"));
  await c.swipe("left");
  await c.listen();
  await c.check("listen-preserves-left", c.selected("left"));
  await c.evaluate("__us3.listenFailure=true");
  await c.tap(LINK);
  await c.check(
    "observable-listen-failure-retains-reading",
    `${c.selected("left")}&&/try Listen again/i.test(document.querySelector('.record-scene__controls [role="status"]')?.textContent||'')`,
  );
  await controls(c);
  await c.tap(RETURN);
  await c.check("listen-failure-return-usable", c.pose("collection"));
}

async function pending(c) {
  await ready(c);
  await c.inspect(2);
  await c.tap(pickup(2));
  await c.evaluate("__us3.mode='wait-open'");
  await c.tap(OBJECT);
  await c.check(
    "pending-open-feedback",
    "document.querySelector('.record-scene')?.dataset.stage==='preparing-open'&&/Preparing record/.test(document.querySelector('.record-scene__controls')?.textContent||'')",
  );
  const queued = await c.evaluate("__us3.preparations.length");
  await c.check("pending-preparation-actually-held", queued > 0);
  await c.tap(panel("left"));
  await c.check("pending-repeat-does-not-queue", `__us3.preparations.length===${queued}`);
  await c.check("pending-no-milestones", c.noEvents());
  await c.tap(RETURN);
  await c.check("pending-return-immediate", c.pose("collection"));
  await c.navigate(`#day/${date(2)}`);
  await c.inspect(2);
  await c.tap(pickup(2));
  await c.evaluate("__us3.preparations.splice(0).forEach(resolve=>resolve())");
  await delay(120);
  await c.check(
    "stale-same-date-resolution-cannot-reopen",
    `${c.pose("held-closed")}&&${c.noEvents()}`,
  );
  await c.evaluate("__us3.mode='wait-open'");
  await c.tap(OBJECT);
  await c.check("new-pending-generation", "__us3.preparations.length>0");
  await c.evaluate(
    "__us3.hidden=true;document.dispatchEvent(new Event('visibilitychange'));__us3.preparations.splice(0).forEach(resolve=>resolve())",
  );
  await delay(150);
  await c.check("hidden-completion-cannot-acknowledge", c.noEvents());
  await c.evaluate(
    "__us3.now=Date.parse('2026-11-30T12:00:00Z');__us3.hidden=false;document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('focus'))",
  );
  await c.check(
    "resume-refresh-rejects-pending-open-after-rollback",
    `${c.pose("held-closed")}&&!document.querySelector('[data-record-panel]')&&${c.noEvents()}`,
  );
  await c.tap(RETURN);
  await c.check("pending-final-return", c.pose("collection"));
  await noMusic(c);
}

async function contentAndArt(c, options) {
  await ready(c);
  await c.check("type-art-restored-left", c.selected("left"));
  await c.tap(RETURN);
  await c.check("type-art-return-for-visible-cover", c.pose("collection"));
  await c.inspect(options.day);
  await c.tap(pickup(options.day));
  await c.check("type-art-visible-held-cover", c.pose("held-closed"));
  await c.check(
    "fallback-reserves-square-shape",
    "(()=>{const e=document.querySelector('.record-scene__held .record-cover'),r=e?.getBoundingClientRect();return !!r&&r.width>=44&&Math.abs(r.width-r.height)<=1;})()",
  );
  if (options.art === "delayed" || options.art === "failed") {
    const end = Date.now() + 4000;
    while (c.counts.artworkRequests === 0 && Date.now() < end) await delay(40);
    await c.check("optional-art-request-observed", c.counts.artworkRequests > 0);
  }
  await c.tap(OBJECT);
  await c.check("optional-art-independent-opening", c.selected("left"));
  await c.settle();
  await fullContent(c, fixture("a", options).doors[options.day - 1].discovery);
  await readingLayout(c, "left");
  await controls(c);
  if (options.art === "absent")
    await c.check(
      "absent-art-fallback",
      "!document.querySelector('.record-scene__held img')&&!!document.querySelector('.record-scene__held .record-cover')",
    );
  if (options.art === "failed")
    await c.check(
      "failed-art-fallback",
      "!document.querySelector('.record-scene__held img')&&!!document.querySelector('.record-scene__held .record-cover')",
    );
  if (options.art === "failed")
    await c.check("failed-image-response-actually-exercised", c.counts.failedImages > 0);
  if (options.art === "failed") {
    const path = `/__synthetic_us3_artwork/a/${options.day}.svg`;
    const before = c.requestedArt.filter((value) => value === path).length;
    await c.check("same-url-retry-initial-failure-requested", before > 0);
    await c.releaseArtwork();
    c.snapshot("a");
    await c.reload();
    await ready(c);
    await c.check("same-url-retry-new-snapshot-left", c.selected("left"));
    await c.tap(RETURN);
    await c.check("same-url-retry-show-cover-collection", c.pose("collection"));
    await c.inspect(options.day);
    await c.tap(pickup(options.day));
    await c.check("same-url-retry-show-cover-held", c.pose("held-closed"));
    await c.check(
      "same-url-retry-image-loaded",
      `[...document.querySelectorAll('.record-scene__held img')].some(e=>new URL(e.src).pathname===${JSON.stringify(path)}&&e.complete&&e.naturalWidth===600)`,
    );
    await c.check(
      "same-url-retry-fresh-byte-request",
      c.requestedArt.filter((value) => value === path).length > before,
    );
    await c.check("same-url-retry-new-edition-load", c.counts.editionRequests === 2);
    await c.tap(OBJECT);
    await c.check("same-url-retry-content-still-readable", c.selected("left"));
  }
  if (options.art === "absent")
    await c.check("absent-art-no-image-resolution", "__us3.resolutions.length===0");
  if (options.art === "delayed") {
    await c.check("delayed-art-does-not-block-reading", c.delayedArtwork() > 0);
    await c.swipe("right");
    await controls(c);
    await c.releaseArtwork();
    await c.check(
      "delayed-art-eventually-loaded",
      "[...document.querySelectorAll('.record-scene__held img')].some(e=>e.complete&&e.naturalWidth>0)",
    );
    await c.swipe("left");
  }
  if (options.art === "nonsquare")
    await c.check(
      "non-square-art-intrinsics-contain-layout-proxy",
      "[...document.querySelectorAll('.record-scene__held img')].some(e=>e.complete&&e.naturalWidth===900&&e.naturalHeight===600&&getComputedStyle(e).objectFit==='contain')",
    );
  await c.swipe("right");
  await readingLayout(c, "right");
  await controls(c);
  await c.check("type-art-no-new-milestones", c.noEvents());
  await noMusic(c);
  await c.listen();
  await c.swipe("left");
  await c.listen();
  await c.tap(RETURN);
  await c.check("type-art-return", c.pose("collection"));
}

async function freshNormalMotion(c) {
  await ready(c);
  await c.inspect(1);
  await c.tap(pickup(1));
  await c.check("fresh-normal-wrapped", c.pose("held-wrapped"));
  await c.evaluate("__us3.allowed.add(1)");
  await c.tap(OBJECT, { instant: true });
  await c.check(
    "fresh-unwrap-one-event",
    "__us3.events.length===1&&__us3.events[0].operation==='unwrap'&&__us3.events[0].day===1",
  );
  await c.tap(OBJECT, { instant: true });
  await c.check("fresh-normal-opening-inside", c.pose("inside"));
  // A fresh reading contact consumes the fold; it must not also switch panels.
  const point = await c.evaluate(
    "(()=>{const r=document.querySelector('[data-record-swipe]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()",
  );
  await c.check(
    "opening-fold-actually-running",
    "!!document.querySelector('.record-scene__held [data-folding]')&&document.getAnimations().some(a=>a.playState==='running')",
  );
  await c.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ ...point, radiusX: 1, radiusY: 1, force: 1, id: 1 }],
  });
  await c.check(
    "first-reading-contact-immediate-full-size-left",
    await c.evaluate(
      `${c.selected("left")}&&!document.querySelector('.record-scene__held [data-folding]')`,
    ),
  );
  await readingLayout(c, "left");
  await c.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: point.x - 65, y: point.y, radiusX: 1, radiusY: 1, force: 1, id: 1 }],
  });
  await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await c.check("opening-contact-settles-left", c.selected("left"));
  await c.swipe("right", { instant: true });
  await c.check("fresh-swipe-selects-opposite-right", c.selected("right"));
  // During panel travel a contact settles; the next separate contact reverses.
  await c.swipe("left", { instant: true });
  await c.swipe("left", { instant: true });
  await c.check("fresh-opposite-swipe-back-left", c.selected("left"));
  await c.motion(true);
  await c.check("mid-journey-reduced-motion-keeps-left", c.selected("left"));
  await c.settle();
  await c.check(
    "fresh-exact-membership-once",
    c.historyExact(
      [1],
      [1],
      [
        { operation: "unwrap", day: 1 },
        { operation: "open", day: 1 },
      ],
    ),
  );
  await c.check("fresh-exact-two-writes", "__us3.writes===2");
  await noMusic(c);
  await c.motion(false);
  await c.swipe("right", { instant: true });
  await c.motion(true);
  await c.check("preference-change-during-travel-preserves-right", c.selected("right"));
  await c.settle();
  await readingLayout(c, "right");
  await controls(c);
  await c.motion(false);
  await c.swipe("left", { instant: true });
  await c.tap(RETURN, { instant: true });
  await c.check(
    "return-supersedes-panel-travel",
    `${c.pose("returning")}||${c.pose("collection")}`,
    1500,
  );
  if (await c.evaluate(`!!document.querySelector('${RETURN}')`))
    await c.tap(RETURN, { instant: true });
  await c.check("repeated-return-settles", c.pose("collection"));
  await c.check(
    "return-never-duplicates-events",
    c.historyExact(
      [1],
      [1],
      [
        { operation: "unwrap", day: 1 },
        { operation: "open", day: 1 },
      ],
    ),
  );
}

async function motionFallback(c) {
  await ready(c);
  await c.inspect(2);
  await c.tap(pickup(2));
  await c.check("motion-fallback-closed", c.pose("held-closed"));
  await c.tap(OBJECT);
  await c.check("motion-fallback-readable-left", c.selected("left"));
  await c.swipe("right");
  await controls(c);
  await c.swipe("left");
  await c.tap(RETURN);
  await c.check("motion-fallback-return", c.pose("collection"));
  await c.check(
    "motion-fallback-single-open",
    "__us3.events.length===1&&__us3.events[0].operation==='open'&&__us3.events[0].day===2&&__us3.unhandled===0",
  );
}

async function distantArtwork(c) {
  await ready(c);
  await c.check("distant-art-collection", c.pose("collection"));
  const unauthorized = `(()=>{const slots=[...document.querySelectorAll('[data-record-slot]')];return __us3.forbiddenResolutions===0&&slots.filter(e=>![2,24].includes(Number(e.dataset.recordSlot.slice(8)))).every(e=>!e.querySelector('img'));})()`;
  await c.check(
    "distant-permitted-url-resolved-lazy",
    `(()=>{const e=document.querySelector('${slot(24)} img');return __us3.resolutions.some(r=>r.day===24)&&e?.loading==='lazy'&&e.getBoundingClientRect().top>innerHeight+1800;})()`,
  );
  // Real collection geometry, no CSS spacer or request holding. Near-viewport
  // native prefetch is allowed; only the measured distant sentinel must defer.
  await c.check(
    "near-permitted-art-loaded",
    `(()=>{const e=document.querySelector('${slot(2)} img');return e?.complete&&e.naturalWidth===600;})()`,
  );
  await delay(1000);
  await c.check(
    "distant-permitted-zero-byte-requests",
    !c.requestedArt.includes("/__synthetic_us3_artwork/a/24.svg"),
  );
  await c.check("unauthorized-art-before-scroll", unauthorized);
  await c.inspect(24);
  await c.check(
    "distant-permitted-loaded-when-near",
    `(()=>{const e=document.querySelector('${slot(24)} img');return e?.complete&&e.naturalWidth===600;})()`,
  );
  await c.check(
    "distant-permitted-byte-request-on-approach",
    c.requestedArt.includes("/__synthetic_us3_artwork/a/24.svg"),
  );
  await c.check("unauthorized-art-after-scroll", unauthorized);
  await c.check(
    "unauthorized-zero-byte-traffic",
    c.requestedArt.every((path) => /^\/__synthetic_us3_artwork\/a\/(2|24)\.svg$/.test(path)),
  );
  await c.check("art-byte-loading-no-milestones", c.noEvents());
  await noMusic(c);
}

export async function verifyUS3({ serialSlot = false, runtimeFrozen = false, only } = {}) {
  if (!serialSlot || !runtimeFrozen) throw fail("parent-serial-slot-and-runtime-freeze-required");
  if (process.version !== "v24.22.3") throw fail("node-pin-required");
  const source = sourceState(),
    history = await priorRuns();
  const report = {
    kind: "synthetic-us3-root-chromium-only",
    pass: false,
    startedAt: new Date().toISOString(),
    scope: only ? `attributed-rerun-${only}` : "full-bounded-us3",
    node: process.version,
    browser: null,
    source: source.metadata,
    runtimeStableDuringRun: false,
    physicalSafari: "not-run",
    lifecycle: "synthetic-events",
    rootComposition: "real-calendar-app-observer-and-preparation-props",
    priorRuns: history,
    results: [],
  };
  const core = [
    { id: "restored-live-history", options: { hash: `#day/${date(3)}` }, run: restored },
    { id: "u-only-reload-rollback", options: { hash: `#day/${date(2)}` }, run: uOnly },
    { id: "wrapped-cold-history", options: { hash: `#day/${date(1)}` }, run: wrappedHistory },
    {
      id: "changed-deleted-restored-snapshots",
      options: { hash: `#day/${date(3)}` },
      run: maintenance,
    },
    {
      id: "long-scroll-rotation-listen",
      options: { hash: `#day/${date(3)}`, long: true },
      run: longReading,
    },
    { id: "pending-stale-hidden-resume", run: pending },
    {
      id: "distant-permitted-artwork",
      options: { distant: true, seed: { u: [2, 24], o: [24], legacy: [] } },
      run: distantArtwork,
    },
  ];
  const supplement = [
    ...["absent", "delayed", "failed", "nonsquare"].map((art, index) => ({
      id: `type-art-${art}`,
      options: { art, day: index + 3, hash: `#day/${date(index + 3)}` },
      run: (c) => contentAndArt(c, { art, day: index + 3 }),
    })),
    {
      id: "fresh-normal-motion-opposite-return",
      options: { normalMotion: true, seed: { u: [], o: [], legacy: [] } },
      run: freshNormalMotion,
    },
    ...["missing", "rejected"].map((animation) => ({
      id: `motion-api-${animation}`,
      options: { normalMotion: true, animation },
      run: motionFallback,
    })),
  ];
  if (only && ![...core, ...supplement].some((s) => s.id === only))
    throw fail("unknown-rerun-scenario");
  const browser = await launch();
  let cdp;
  try {
    cdp = await CDP.connect(browser.endpoint);
    const version = await cdp.send("Browser.getVersion");
    report.browser = /^(?:HeadlessChrome|Chrome)\/[\d.]+$/.test(version.product)
      ? version.product
      : "unrecorded";
    for (const [index, size] of SIZES.entries()) {
      const scenarios = [...core, ...supplement.filter((_, n) => n % 2 === index)].filter(
        (s) => !only || s.id === only,
      );
      for (const scenario of scenarios) {
        const result = {
          id: scenario.id,
          group: core.includes(scenario) ? "two-viewport-core" : "partitioned-supplement",
          size,
          density: 2,
          motion: scenario.options?.normalMotion ? "normal-with-interruptions" : "reduced",
          startedAt: new Date().toISOString(),
          checks: [],
          diagnostics: {},
        };
        report.results.push(result);
        let c;
        try {
          c = await context(cdp, size, scenario.options);
          result.checks = c.checks;
          result.diagnostics = c.counts;
          await scenario.run(c, size);
          await c.check("no-forbidden-artwork-resolution", "__us3.forbiddenResolutions===0");
          await c.check("no-unhandled-rejections", "__us3.unhandled===0");
          await c.check(
            "clean-safe-diagnostics",
            c.counts.consoleErrors === 0 &&
              c.counts.consoleWarnings === 0 &&
              c.counts.exceptions === 0 &&
              c.counts.interceptionErrors === 0 &&
              c.counts.blockedRequests === 0 &&
              c.counts.externalAttempts === 0 &&
              c.counts.hmrUpdates === 0 &&
              c.counts.hmrReloads === 0,
          );
        } catch (error) {
          if (c)
            result.failureState = await c
              .evaluate(
                `(()=>{const scene=document.querySelector('.record-scene'),active=document.querySelector('[data-record-panel][data-active="true"]');return {pose:scene?.dataset.pose,stage:scene?.dataset.stage,active:active?.dataset.recordPanel,returnPresent:!!document.querySelector('[data-record-return]'),panels:document.querySelectorAll('[data-record-panel]').length,events:__us3.events.length,writes:__us3.writes,selection:!!getSelection()?.toString(),touch:__us3.touch};})()`,
              )
              .catch(() => null);
          if (c && result.failureState)
            result.failureState.layout = await c
              .evaluate(
                `(()=>{const e=document.querySelector('[data-record-panel][data-active="true"]');if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,width:r.width,height:r.height,offsetWidth:e.offsetWidth,offsetHeight:e.offsetHeight,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,scrollTop:e.scrollTop,maxScroll:e.scrollHeight-e.clientHeight,overflowY:s.overflowY,viewport:[visualViewport.width,visualViewport.height],fontSizes:[...e.querySelectorAll('[data-readable]')].map(t=>parseFloat(getComputedStyle(t).fontSize))};})()`,
              )
              .catch(() => null);
          if (!result.checks.some((check) => !check.pass))
            result.checks.push({ category: category(error.category), pass: false });
        } finally {
          if (c) {
            try {
              await c.close();
            } catch (error) {
              result.checks.push({ category: category(error.category), pass: false });
            }
            result.checks.push({
              category: "post-drain-safe-diagnostics",
              pass:
                c.counts.consoleErrors === 0 &&
                c.counts.consoleWarnings === 0 &&
                c.counts.exceptions === 0 &&
                c.counts.interceptionErrors === 0 &&
                c.counts.blockedRequests === 0 &&
                c.counts.externalAttempts === 0 &&
                c.counts.hmrUpdates === 0 &&
                c.counts.hmrReloads === 0,
            });
          }
          result.completedAt = new Date().toISOString();
        }
        // Runtime edits invalidate the campaign; do not keep running on shifting code.
        if (sourceState().token !== source.token) throw fail("runtime-changed-during-run");
      }
    }
  } catch (error) {
    report.results.push({
      id: "campaign-boundary",
      checks: [{ category: category(error.category), pass: false }],
    });
  } finally {
    cdp?.socket.close();
    await browser.stop();
  }
  const after = sourceState();
  report.sourceAfter = after.metadata;
  report.runtimeStableDuringRun = source.token === after.token;
  report.completedAt = new Date().toISOString();
  report.pass =
    report.runtimeStableDuringRun &&
    report.results.length > 0 &&
    report.results.every((r) => r.checks.length > 0 && r.checks.every((c) => c.pass));
  // Only actual browser execution produces evidence. Prior failures remain attributed.
  await writeFile(EVIDENCE, JSON.stringify(report, null, 2) + "\n");
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    if (
      args.some(
        (arg) =>
          !["--serial-slot", "--runtime-frozen"].includes(arg) && !/^--only=[a-z0-9-]+$/.test(arg),
      )
    )
      throw fail("invalid-cli-arguments");
    const report = await verifyUS3({
      serialSlot: args.includes("--serial-slot"),
      runtimeFrozen: args.includes("--runtime-frozen"),
      only: args.find((a) => a.startsWith("--only="))?.slice(7),
    });
    console.log(
      JSON.stringify(
        {
          kind: report.kind,
          pass: report.pass,
          scope: report.scope,
          scenarios: report.results.map((r) => ({
            id: r.id,
            size: r.size,
            checks: r.checks.length,
            failures: r.checks.filter((c) => !c.pass).map((c) => c.category),
            diagnostics: r.diagnostics,
            failureState: r.failureState,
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
        kind: "synthetic-us3-root-chromium-only",
        pass: false,
        category: category(error.category),
        errorType: ["TypeError", "ReferenceError", "Error"].includes(error.name)
          ? error.name
          : "other",
      }),
    );
    process.exitCode = 2;
  }
}
