/** Bounded built-artifact smoke for ?mode=test. Synthetic content only; real Date,
 * production loader and handling. No application hooks or storage instrumentation.
 * Requires an explicitly granted exclusive browser slot and frozen runtime.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { buildArtifactFixtures, startArtifactServer } from "./artifact-fixtures.mjs";
import { launch, fixtureContract, touchPoint } from "./verify-artifact.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const EVIDENCE = new URL("./evidence/phone-test-mode-checks.json", import.meta.url);
const q = JSON.stringify;
const fail = (category) => Object.assign(new Error(category), { category });
const safe = (value) =>
  typeof value === "string" && /^[a-z0-9-]{1,100}$/.test(value) ? value : "harness-error";
const slot = (date) => `[data-record-slot="${date}"]`;
const pickup = (date) => `${slot(date)} .record-scene__pickup`;
const pose = (name) => `document.querySelector('.record-scene')?.dataset.pose===${q(name)}`;
const left = `${pose("inside")}&&document.querySelector('[data-record-panel="left"]')?.dataset.active==='true'`;
const OBJECT = "[data-record-object]",
  RETURN = "[data-record-return]";

async function sourceState() {
  const inputs = [
    ".nvmrc",
    "package.json",
    "package-lock.json",
    "index.html",
    "vite.config.ts",
    "tailwind.config.ts",
    "tsconfig.json",
    "tooling/validate-edition-plugin.ts",
    "src/content/artwork.ts",
    "tools/record-material-study/paper-grain.svg",
  ];
  async function visit(directory) {
    for (const entry of await readdir(join(ROOT, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (path === "src/content") continue;
      if (entry.isSymbolicLink()) throw fail("runtime-symlink");
      if (entry.isDirectory()) await visit(path);
      else if (/\.(?:tsx?|jsx?|css)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name))
        inputs.push(path);
    }
  }
  await visit("src");
  const hash = createHash("sha256");
  for (const path of inputs.sort())
    hash
      .update(path)
      .update("\0")
      .update(await readFile(join(ROOT, path)))
      .update("\0");
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  return {
    token: hash.digest("hex"),
    metadata: {
      commit: git("rev-parse", "HEAD"),
      dirty: !!git("status", "--porcelain"),
      runtimeInputCount: inputs.length,
    },
  };
}

async function context(browser, origin, mount, manifest, result) {
  const { cdp } = browser;
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params = {}) => cdp.send(method, params, sessionId);
  const counts = {
    externalAttempts: 0,
    unexpectedRequests: 0,
    interceptionErrors: 0,
    consoleErrors: 0,
    consoleWarnings: 0,
    exceptions: 0,
    documents: 0,
    scripts: 0,
    stylesheets: 0,
    editions: 0,
    artwork: 0,
  };
  result.network = counts;
  const files = new Set(manifest.variants.baseline.files);
  const pending = new Set();
  let loader,
    responses = [];
  const listener = (event) => {
    if (event.sessionId !== sessionId) return;
    const p = event.params;
    if (event.method === "Runtime.consoleAPICalled") {
      if (p.type === "error") counts.consoleErrors++;
      if (p.type === "warning") counts.consoleWarnings++;
    }
    if (event.method === "Runtime.exceptionThrown") counts.exceptions++;
    if (event.method === "Log.entryAdded") {
      if (p.entry.level === "error") counts.consoleErrors++;
      if (p.entry.level === "warning") counts.consoleWarnings++;
    }
    if (event.method === "Network.requestWillBeSent" && p.type === "Document") loader = p.loaderId;
    if (event.method === "Network.responseReceived") {
      const url = new URL(p.response.url);
      if (url.origin === origin && url.pathname.startsWith(mount))
        responses.push({
          file: url.pathname.slice(mount.length) || "index.html",
          status: p.response.status,
          type: p.type,
          loader: p.loaderId,
        });
    }
    if (event.method !== "Fetch.requestPaused") return;
    const task = (async () => {
      const url = new URL(p.request.url);
      const file = url.pathname.startsWith(mount)
        ? url.pathname.slice(mount.length) || "index.html"
        : null;
      const documentQuery =
        p.resourceType === "Document" && ["", "?mode=test", "?mode=Test"].includes(url.search);
      if (url.origin !== origin) counts.externalAttempts++;
      else if (!file || !files.has(file) || (url.search && !documentQuery))
        counts.unexpectedRequests++;
      else {
        if (p.resourceType === "Document") counts.documents++;
        if (p.resourceType === "Script") counts.scripts++;
        if (p.resourceType === "Stylesheet") counts.stylesheets++;
        if (file === manifest.variants.baseline.edition) counts.editions++;
        if (manifest.variants.baseline.artwork.includes(file)) counts.artwork++;
        await send("Fetch.continueRequest", { requestId: p.requestId });
        return;
      }
      await send("Fetch.failRequest", { requestId: p.requestId, errorReason: "BlockedByClient" });
    })();
    pending.add(task);
    void task.catch(() => counts.interceptionErrors++).finally(() => pending.delete(task));
  };
  cdp.listeners.add(listener);
  const evaluate = async (expression) => {
    const value = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (value.exceptionDetails) throw fail("browser-probe-error");
    return value.result.value;
  };
  const check = async (category, condition, timeout = 15000) => {
    const deadline = Date.now() + timeout;
    let pass;
    do {
      pass = typeof condition === "boolean" ? condition : Boolean(await evaluate(condition));
      if (pass || typeof condition === "boolean") break;
      await delay(40);
    } while (Date.now() < deadline);
    result.checks.push({ category, pass });
    if (!pass) throw fail(category);
  };
  const settle = () =>
    check(
      "decoration-settles",
      "document.getAnimations().every(a=>a.playState!=='running'||a.effect?.getComputedTiming().iterations===Infinity)",
    );
  const tap = async (selector) => {
    await settle();
    await delay(700);
    const point = await evaluate(`(${touchPoint.toString()})(${q(selector)})`);
    await check("touch-target-clear-forty-four-square", !!point);
    await send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...point, id: 1, radiusX: 1, radiusY: 1, force: 1 }],
    });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const inspect = async (date) => {
    await evaluate(
      `(()=>{const e=document.querySelector(${q(slot(date))}),r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.45,behavior:'instant'});})()`,
    );
    await check(
      "holder-inspected",
      `document.querySelector(${q(slot(date))})?.dataset.inspected==='true'`,
    );
  };
  const readyArtifact = async (query, hash) => {
    await check("calendar-ready", "document.querySelectorAll('[data-record-slot]').length===24");
    await check(
      "built-json-document-script-style-loaded",
      await (async () => {
        const deadline = Date.now() + 15000;
        do {
          const current = responses.filter((r) => r.loader === loader && r.status === 200);
          if (
            ["Document", "Script", "Stylesheet"].every((type) =>
              current.some((r) => r.type === type),
            ) &&
            current.some((r) => r.file === manifest.variants.baseline.edition)
          )
            return true;
          await delay(40);
        } while (Date.now() < deadline);
        return false;
      })(),
    );
    result.locationProbes ??= [];
    result.locationProbes.push(
      await evaluate(
        `({pathMatches:location.pathname===${q(mount)},queryMatches:location.search===${q(query)},hashMatches:location.hash===${q(hash)},actualHashKind:location.hash==='#calendar'?'calendar':location.hash.startsWith('#day/')?'day':'other',expectedHashKind:${q(hash === "#calendar" ? "calendar" : "day")}})`,
      ),
    );
    await check(
      "query-hash-and-mount-preserved",
      `location.pathname===${q(mount)}&&location.search===${q(query)}&&location.hash===${q(hash)}`,
    );
    await check(
      "no-dev-runtime",
      "![...document.scripts].some(s=>s.src.includes('/src/')||s.src.includes('@vite'))",
    );
  };
  const load = async (query = "", hash = "#calendar") => {
    const previousDocument = await evaluate("performance.timeOrigin");
    const navigation = await send("Page.navigate", { url: `${origin}${mount}${query}${hash}` });
    if (!navigation.loaderId) await send("Page.reload", { ignoreCache: true });
    await check("new-document-committed", `performance.timeOrigin!==${previousDocument}`);
    await readyArtifact(query, hash);
  };
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Emulation.setDeviceMetricsOverride", {
    width: 375,
    height: 667,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
  return {
    send,
    evaluate,
    check,
    tap,
    inspect,
    load,
    readyArtifact,
    settle,
    async close() {
      await Promise.allSettled(pending);
      await check(
        "network-and-console-clean",
        [
          "externalAttempts",
          "unexpectedRequests",
          "interceptionErrors",
          "consoleErrors",
          "consoleWarnings",
          "exceptions",
        ].every((key) => counts[key] === 0),
      );
      cdp.listeners.delete(listener);
      await cdp.send("Target.closeTarget", { targetId });
    },
  };
}

async function smoke(c, m, mount) {
  const date = m.dates.journey,
    retained = m.dates.legacy;
  const seed = q({
    schemaVersion: 2,
    editionId: m.editionId,
    unwrappedDates: [retained],
    openedDates: [retained],
  });
  const legacySeed = q({ schemaVersion: 1, editionId: m.editionId, openedDates: [retained] });
  const intact = `localStorage.getItem(${q(m.key)})===${q(seed)}&&localStorage.getItem(${q(m.legacyKey)})===${q(legacySeed)}&&localStorage.getItem('phone-mode-canary')==='synthetic-unchanged'`;
  const reset = `document.querySelectorAll('[data-record-slot]').length===24&&!document.querySelector('[data-record-panel]')&&[...document.querySelectorAll('[data-record-slot]')].every(e=>e.dataset.opened==='false'&&e.querySelector('.record-jacket')?.dataset.wrapped==='true')`;
  await c.load();
  await c.check(
    "real-browser-date-precedes-edition",
    `(()=>{const now=new Date();return now.getFullYear()<${m.year}||(now.getFullYear()===${m.year}&&now.getMonth()<11);})()`,
  );
  await c.check(
    "ordinary-url-date-locked",
    `document.querySelector(${q(pickup(date))})?.getAttribute('aria-disabled')==='true'`,
  );
  await c.evaluate(
    `localStorage.setItem(${q(m.key)},${q(seed)});localStorage.setItem(${q(m.legacyKey)},${q(legacySeed)});localStorage.setItem('phone-mode-canary','synthetic-unchanged')`,
  );
  await c.load("?mode=Test");
  await c.check(
    "nonexact-mode-remains-locked",
    `document.querySelector(${q(pickup(date))})?.getAttribute('aria-disabled')==='true'`,
  );
  await c.check(
    "ordinary-retained-history-readable",
    `document.querySelector(${q(slot(retained))})?.dataset.opened==='true'`,
  );
  await c.load("?mode=test");
  await c.check("test-mode-ignores-saved-history-and-starts-wrapped", reset);
  await c.check(
    "all-supplied-dates-eligible-including-last",
    `${q(m.variants.baseline.content.doors.filter((door) => door.discovery).map((door) => door.date))}.every(date=>{const e=document.querySelector('[data-record-slot="'+date+'"] .record-scene__pickup');return !!e&&e.getAttribute('aria-disabled')!=='true';})`,
  );
  await c.check("initial-test-mode-storage-unchanged", intact);
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.check("pickup-only-held-wrapped", pose("held-wrapped"));
  await c.tap(OBJECT);
  await c.check("unwrap-only-held-closed", pose("held-closed"));
  await c.tap(RETURN);
  await c.check("return-collection", pose("collection"));
  await c.check(
    "visit-local-u-retained-without-o",
    `document.querySelector(${q(slot(date))})?.dataset.opened==='false'&&document.querySelector(${q(`${slot(date)} .record-jacket`)})?.dataset.wrapped==='false'`,
  );
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.check("repickup-stays-closed", pose("held-closed"));
  await c.tap(OBJECT);
  await c.check("fresh-open-left", left);
  await c.check(
    "usable-listen-and-return",
    `Boolean((${touchPoint.toString()})('[data-readable="listen"]'))&&Boolean((${touchPoint.toString()})(${q(RETURN)}))`,
  );
  await c.check(
    "handling-preserves-mode-and-day-fragment",
    `location.pathname===${q(mount)}&&location.search==='?mode=test'&&location.hash===${q(`#day/${date}`)}`,
  );
  await c.tap(RETURN);
  await c.check(
    "opened-marking-retained-this-document",
    `document.querySelector(${q(slot(date))})?.dataset.opened==='true'`,
  );
  await c.check("earned-uo-never-touches-persistent-storage", intact);
  await c.inspect(m.dates.futureSupplied);
  await c.tap(pickup(m.dates.futureSupplied));
  await c.check("last-supplied-record-picks-up-wrapped", pose("held-wrapped"));
  await c.tap(OBJECT);
  await c.check("last-supplied-record-unwraps", pose("held-closed"));
  await c.tap(OBJECT);
  await c.check("last-supplied-record-opens-left", left);
  await c.tap(RETURN);
  await c.check("last-supplied-record-returned", pose("collection"));
  await c.check("last-record-milestones-do-not-touch-storage", intact);
  // Page.navigate creates a new document; same URL/hash also exercises fresh load.
  await c.load("?mode=test", `#day/${date}`);
  await c.check("new-document-resets-uo-with-day-fragment", reset);
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.tap(OBJECT);
  await c.check("second-document-earns-only-u", pose("held-closed"));
  const previousDocument = await c.evaluate("performance.timeOrigin");
  await c.send("Page.reload", { ignoreCache: true });
  await c.check("reload-new-document-committed", `performance.timeOrigin!==${previousDocument}`);
  await c.readyArtifact("?mode=test", `#day/${date}`);
  await c.check("reload-resets-uo", reset);
  await c.check(
    "reload-keeps-query-and-fragment",
    `location.search==='?mode=test'&&location.hash===${q(`#day/${date}`)}`,
  );
  await c.check("reload-storage-canaries-unchanged", intact);
  await c.load("", `#day/${retained}`);
  await c.check("ordinary-mode-original-history-restores-left", left);
  await c.check("ordinary-mode-original-storage-preserved", intact);
}

function summary(report) {
  return {
    startedAt: report.startedAt,
    completedAt: report.completedAt,
    pass: report.pass === true,
    source: report.source,
    runtimeStable: report.runtimeStable === true,
    failure: report.failure ? safe(report.failure) : null,
    cleanup: report.cleanup,
    cases: (report.cases ?? []).map((item) => ({
      mount: item.mount,
      pass: item.pass === true,
      passedChecks: item.passedChecks ?? item.checks.filter((c) => c.pass).length,
      failures: item.failures ?? item.checks.filter((c) => !c.pass).map((c) => safe(c.category)),
      network: item.network,
      firstTabNetwork: item.firstTabNetwork,
    })),
  };
}

export async function verifyPhoneTestMode({
  serialSlot = false,
  runtimeFrozen = false,
  mountOnly,
} = {}) {
  if (!serialSlot || !runtimeFrozen) throw fail("exclusive-slot-and-freeze-required");
  if (process.version !== "v24.22.3") throw fail("node-pin-required");
  if (mountOnly && !["root", "subdirectory"].includes(mountOnly)) throw fail("invalid-mount");
  const report = {
    kind: "synthetic-built-phone-test-mode-chromium-smoke",
    startedAt: new Date().toISOString(),
    node: process.version,
    pass: false,
    runtimeStable: false,
    clockOverride: false,
    applicationHooks: false,
    physicalPhone: "not-run",
    cases: [],
    cleanup: [],
  };
  let before, temporary, fixtures, server, browser;
  try {
    before = await sourceState();
    report.source = before.metadata;
    temporary = await mkdtemp("/tmp/opencode/phone-mode-");
    fixtures = await buildArtifactFixtures({ workspaceRoot: ROOT, tempRoot: temporary });
    report.fixtureProvenance = {
      synthetic: fixtures.manifest.synthetic,
      copiedInputCount: fixtures.manifest.copiedInputCount,
      runtimeInputsUnchanged: fixtures.manifest.runtimeInputsUnchanged,
    };
    const m = await fixtureContract(fixtures);
    server = await startArtifactServer({ variants: fixtures.variants });
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(server.origin)) throw fail("loopback-server-contract");
    for (const mount of server.mounts) {
      const name = mount === "/" ? "root" : "subdirectory";
      if (mountOnly && mountOnly !== name) continue;
      const result = { mount: name, pass: false, checks: [] };
      report.cases.push(result);
      let c;
      try {
        if ((await sourceState()).token !== before.token) throw fail("runtime-changed-before-case");
        server.setVariant("baseline");
        server.setMount(mount);
        browser = await launch(await mkdtemp(join(temporary, "profile-")));
        const version = await browser.cdp.send("Browser.getVersion");
        report.browser = /^Chrome\/[\d.]+$/.test(version.product) ? version.product : "chromium";
        c = await context(browser, server.origin, mount, m, result);
        await smoke(c, m, mount);
        await c.close();
        c = null;
        // A second actual tab shares the browser profile but must have fresh
        // visit-local progress despite persistent ordinary-mode canaries.
        const firstNetwork = result.network;
        c = await context(browser, server.origin, mount, m, result);
        result.firstTabNetwork = firstNetwork;
        await c.load("?mode=test", `#day/${m.dates.legacy}`);
        await c.check(
          "new-tab-does-not-inherit-ordinary-or-test-progress",
          "document.querySelectorAll('[data-record-slot]').length===24&&!document.querySelector('[data-record-panel]')&&[...document.querySelectorAll('[data-record-slot]')].every(e=>e.dataset.opened==='false'&&e.querySelector('.record-jacket')?.dataset.wrapped==='true')",
        );
        await c.check(
          "new-tab-persistent-canary-present",
          "localStorage.getItem('phone-mode-canary')==='synthetic-unchanged'",
        );
        result.pass = true;
      } catch (error) {
        result.checks.push({ category: safe(error.category), pass: false });
      } finally {
        if (c) {
          try {
            await c.close();
          } catch {
            result.pass = false;
            result.checks.push({ category: "context-cleanup-or-diagnostics-failed", pass: false });
          }
        }
        if (browser) {
          browser.cdp.socket.close();
          await browser.stop();
          browser = null;
        }
      }
    }
  } catch (error) {
    report.failure = safe(error.category);
  } finally {
    for (const { name, cleanup } of [
      { name: "browser", cleanup: () => browser?.stop() },
      { name: "server", cleanup: () => server?.stop() },
      { name: "fixtures", cleanup: () => fixtures?.cleanup() },
      {
        name: "temporary",
        cleanup: () => temporary && rm(temporary, { recursive: true, force: true }),
      },
    ]) {
      try {
        await cleanup();
        report.cleanup.push({ category: `${name}-cleaned`, pass: true });
      } catch {
        report.cleanup.push({ category: `${name}-cleanup-failed`, pass: false });
      }
    }
  }
  try {
    report.runtimeStable = !!before && (await sourceState()).token === before.token;
  } catch {
    report.failure = "final-source-inventory-failed";
  }
  report.completedAt = new Date().toISOString();
  report.pass =
    !report.failure &&
    report.runtimeStable &&
    report.cases.length === (mountOnly ? 1 : 2) &&
    report.cases.every((c) => c.pass && c.checks.every((check) => check.pass)) &&
    report.cleanup.every((c) => c.pass);
  let previous;
  try {
    previous = JSON.parse(await readFile(EVIDENCE, "utf8"));
  } catch {
    /* First invocation. */
  }
  report.priorAttempts = previous
    ? [...(previous.priorAttempts ?? []).map(summary), summary(previous)]
    : [];
  await mkdir(dirname(fileURLToPath(EVIDENCE)), { recursive: true });
  await writeFile(EVIDENCE, JSON.stringify(report, null, 2) + "\n");
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    if (
      args.some(
        (arg) =>
          !["--serial-slot", "--runtime-frozen", "--mount=root", "--mount=subdirectory"].includes(
            arg,
          ),
      )
    )
      throw fail("invalid-cli-arguments");
    const report = await verifyPhoneTestMode({
      serialSlot: args.includes("--serial-slot"),
      runtimeFrozen: args.includes("--runtime-frozen"),
      mountOnly: args.find((arg) => arg.startsWith("--mount="))?.slice(8),
    });
    console.log(JSON.stringify({ ...summary(report), node: report.node, browser: report.browser }));
    process.exitCode = report.pass ? 0 : 1;
  } catch (error) {
    console.log(JSON.stringify({ pass: false, category: safe(error.category) }));
    process.exitCode = 1;
  }
}
