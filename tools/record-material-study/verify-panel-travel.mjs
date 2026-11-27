// Supplementary synthetic Chromium checks; no server or browser dependency install.
// CHROME_BIN=/path/to/chrome node tools/record-material-study/verify-panel-travel.mjs
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

if (!process.env.CHROME_BIN) throw new Error("Set CHROME_BIN to an existing Chromium executable.");
const directory = fileURLToPath(new URL(".", import.meta.url));
const output = join(directory, "evidence/r3-c7");
await mkdir(output, { recursive: true });
const profile = await mkdtemp("/tmp/opencode/record-panel-chrome-");
const browser = spawn(
  process.env.CHROME_BIN,
  [
    "--headless",
    "--no-sandbox",
    "--no-first-run",
    "--disable-background-networking",
    "--remote-debugging-pipe",
    `--user-data-dir=${profile}`,
  ],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
);
let sequence = 0;
let buffered = "";
const pending = new Map();
const consoleCounts = { warnings: 0, errors: 0, exceptions: 0 };
browser.stdio[4].on("data", (data) => {
  buffered += data;
  let end;
  while ((end = buffered.indexOf("\0")) >= 0) {
    const message = JSON.parse(buffered.slice(0, end));
    buffered = buffered.slice(end + 1);
    if (message.method === "Runtime.exceptionThrown") consoleCounts.exceptions += 1;
    if (message.method === "Runtime.consoleAPICalled") {
      if (message.params.type === "warning") consoleCounts.warnings += 1;
      if (message.params.type === "error") consoleCounts.errors += 1;
    }
    if (message.method === "Log.entryAdded") {
      if (message.params.entry.level === "warning") consoleCounts.warnings += 1;
      if (message.params.entry.level === "error") consoleCounts.errors += 1;
    }
    if (message.id) {
      const callback = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) callback.reject(new Error("Browser command failed"));
      else callback.resolve(message.result);
    }
  }
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
}

const report = {
  revision: "R3.C7",
  environment: "Supplementary headless Chromium; local synthetic HTML",
  checks: [],
  viewports: [],
  consoleCounts,
};
try {
  report.browser = (await send("Browser.getVersion")).product;
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const command = (method, params) => send(method, params, sessionId);
  await command("Page.enable");
  await command("Runtime.enable");
  await command("Log.enable");
  await command("Emulation.setTouchEmulationEnabled", { enabled: true });
  const evaluate = async (expression) => {
    const response = await command("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (response.exceptionDetails) {
      report.evaluationError = response.exceptionDetails.exception?.className ?? "EvaluationError";
      throw new Error("Synthetic browser evaluation failed");
    }
    return response.result.value;
  };
  const check = async (name, expression) => {
    const passed = (await evaluate(expression)) === true;
    report.checks.push({ name, passed });
    if (!passed) {
      report.diagnostic = await evaluate(
        `({pose:pose(), pageY:scrollY, left:{top:left.scrollTop,height:left.clientHeight,total:left.scrollHeight,rect:left.getBoundingClientRect().toJSON()},right:{top:right.scrollTop,height:right.clientHeight,total:right.scrollHeight}})`,
      );
      throw new Error("Check failed");
    }
  };
  const waitFor = (expression) =>
    evaluate(`new Promise((resolve, reject) => {
    const deadline = performance.now() + 4000;
    function frame() {
      if (${expression}) resolve(true);
      else if (performance.now() > deadline) reject(new Error('Condition not reached'));
      else requestAnimationFrame(frame);
    }
    frame();
  })`);
  const viewport = (width, height) =>
    command("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: true,
    });
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const painted = () =>
    evaluate(`new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))`);
  const scrollTouch = async (point) => {
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    for (let step = 1; step <= 6; step += 1) {
      await command("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: point.x, y: point.y - step * 16 }],
      });
      await painted();
    }
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await painted();
  };
  const tap = async (selector) => {
    const point = await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      element.scrollIntoView({block:'center'});
      const r = element.getBoundingClientRect();
      return {x:r.x+r.width/2,y:r.y+r.height/2};
    })()`);
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const settled = () =>
    waitFor(
      `study.dataset.unwrapping === undefined && study.dataset.folding === undefined && study.dataset.travelling === undefined`,
    );
  const pauseTravel = (fraction = 0.45) =>
    evaluate(`(() => {
    const animation = position.getAnimations()[0];
    animation.pause(); animation.currentTime = animation.effect.getTiming().duration * ${fraction};
  })()`);
  const capture = async (name) => {
    const { data } = await command("Page.captureScreenshot", { format: "png" });
    await writeFile(join(output, name), Buffer.from(data, "base64"));
  };
  await viewport(375, 667);
  await command("Page.navigate", { url: pathToFileURL(join(directory, "index.html")).href });
  await evaluate(
    `new Promise(resolve => document.readyState === 'complete' ? resolve() : addEventListener('load', resolve, {once:true}))`,
  );
  await evaluate(`
    window.study = document.querySelector('.study');
    window.position = document.querySelector('.object-position');
    window.left = document.querySelector('.left-copy');
    window.right = document.querySelector('.right-copy');
    window.pose = () => document.querySelector('input[name="pose"]:checked').id;
    window.matrix = () => new DOMMatrix(getComputedStyle(position).transform);
    window.clean = () => position.getAnimations().length === 0 && study.dataset.travelling === undefined;
    window.connected = () => {
      const l = document.querySelector('.front-inner').getBoundingClientRect();
      const r = document.querySelector('.back-inner').getBoundingClientRect();
      return Math.abs(l.right-r.left)<1 && Math.abs(l.top-r.top)<1 && Math.abs(l.width-position.offsetWidth)<1 && Math.abs(r.width-position.offsetWidth)<1;
    };
  `);

  // Real-time baseline journey, plus both required layouts and shorter viewport proxies.
  for (const [width, height] of [
    [375, 667],
    [667, 375],
    [375, 540],
    [667, 280],
  ]) {
    const label = `${width}x${height}`;
    await viewport(width, height);
    await click("[data-reset]");
    await tap("[data-unwrap]");
    await settled();
    await check(`${label}: unwrap ends closed`, `pose()==='closed'`);
    await tap("[data-open]");
    await settled();
    await check(
      `${label}: opening ends left, reset scroll`,
      `pose()==='open' && left.scrollTop===0 && right.scrollTop===0 && connected()`,
    );
    report.viewports.push(
      await evaluate(
        `({layout:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],scale:visualViewport.scale,density:devicePixelRatio,kind:${JSON.stringify(height === 540 || height === 280 ? "reduced-height proxy, not Safari controls" : "target CSS layout")}})`,
      ),
    );
    await evaluate(`left.scrollIntoView({block:'center'})`);
    await painted();
    const point = await evaluate(
      `(() => { const r=left.getBoundingClientRect(); return {x:r.x+r.width/2,y:Math.min(innerHeight-30,r.y+r.height*.7)}; })()`,
    );
    await scrollTouch(point);
    await check(`${label}: native left touch scrolling`, `left.scrollTop>0`);
    await evaluate(`left.scrollTop=87; window.savedLeft=left.scrollTop`);
    await tap('.panel-controls [for="right"]');
    await check(
      `${label}: right intent immediate and travelling`,
      `pose()==='right' && study.dataset.travelling==='right' && document.querySelector('[data-read]').textContent==='Read right now'`,
    );
    await settled();
    await check(
      `${label}: right destination connected and 1:1`,
      `pose()==='right' && clean() && connected() && Math.abs(matrix().a-1)<.001 && Math.abs(matrix().m41)<1`,
    );
    await evaluate(`right.scrollIntoView({block:'center'})`);
    await painted();
    const rightPoint = await evaluate(
      `(() => { const r=right.getBoundingClientRect(); return {x:r.x+r.width/2,y:Math.min(innerHeight-30,r.y+r.height*.7)}; })()`,
    );
    await scrollTouch(rightPoint);
    await check(`${label}: native right touch scrolling`, `right.scrollTop>0`);
    await evaluate(`right.scrollTop=193; window.savedRight=right.scrollTop`);
    await tap('.panel-controls [for="open"]');
    await settled();
    await check(
      `${label}: both offsets retained`,
      `left.scrollTop===savedLeft && right.scrollTop===savedRight && pose()==='open' && connected()`,
    );
    await tap('.panel-controls [for="right"]');
    await tap("[data-read]");
    await check(
      `${label}: immediate reading skip`,
      `pose()==='right' && clean() && right.scrollTop===savedRight`,
    );
    await check(
      `${label}: long text and target sizes`,
      `(() => {
      const targets=[...study.querySelectorAll('label,button,summary')].filter(e=>e.getClientRects().length && getComputedStyle(e).visibility==='visible');
      return document.documentElement.scrollWidth===innerWidth && [left,right].every(p=>p.scrollWidth<=p.clientWidth) && targets.every(e=>{ const r=e.getBoundingClientRect(); return r.width>=44 && r.height>=44 && r.left>=0 && r.right<=innerWidth; });
    })()`,
    );
    await evaluate(`right.scrollTop=right.scrollHeight; right.scrollIntoView({block:'center'})`);
    await check(
      `${label}: final passage reachable`,
      `(() => { const end=right.querySelector('.end-mark').getBoundingClientRect(), r=right.getBoundingClientRect(); return end.bottom<=r.bottom+1 && end.top>=r.top; })()`,
    );
    if (height === 667 || height === 375) await capture(`reading-${label}.png`);
    await tap("[data-close]");
    await settled();
    await tap("[data-open]");
    await tap("[data-read]");
    await check(
      `${label}: fresh reopen starts left with both offsets reset`,
      `pose()==='open' && left.scrollTop===0 && right.scrollTop===0`,
    );
  }

  await viewport(375, 667);
  // Paused-frame inspection must not race the real-time recovery timer while CDP
  // captures a still. Hold only that timer; the final recovery check restores it.
  await evaluate(
    `window.realSetTimeout=window.setTimeout; window.setTimeout=(callback,delay,...args)=>realSetTimeout(callback,delay===720 ? 10000 : delay,...args)`,
  );
  await painted();
  await evaluate(
    `document.querySelector('.pose-controls').scrollIntoView(); left.scrollTop=65; right.scrollTop=140;`,
  );
  await click('.panel-controls [for="right"]');
  await pauseTravel();
  await check(
    "Mid-travel has connected unscaled faces and usable controls",
    `connected() && matrix().m41>0 && matrix().m41<position.offsetWidth && matrix().a===1 && getComputedStyle(document.querySelector('[data-close]')).display!=='none' && document.querySelectorAll('.jacket').length===1 && getComputedStyle(document.querySelector('.front-outer')).display==='none'`,
  );
  await check(
    "Travel has one clear status and unscaled touch controls",
    `(() => {
      const captions=[...document.querySelectorAll('.pose-caption p')].filter(p=>getComputedStyle(p).display!=='none');
      const controls=[document.querySelector('[data-read]'),document.querySelector('[data-close]'),...document.querySelectorAll('.panel-controls label')];
      return captions.length===1 && captions[0].classList.contains('travelling-right') && controls.every(control=>{const r=control.getBoundingClientRect(); return r.width>=44 && r.height>=44 && r.left>=0 && r.right<=innerWidth && getComputedStyle(control).transform==='none';});
    })()`,
  );
  await capture("travel-right-375x667.png");
  await evaluate(
    `window.previousX=matrix().m41; window.staleFinish=position.getAnimations()[0].onfinish`,
  );
  await click('.panel-controls [for="open"]');
  await pauseTravel(0);
  await check(
    "Reversal samples current position",
    `pose()==='open' && Math.abs(matrix().m41-previousX)<1 && connected()`,
  );
  await evaluate(`staleFinish()`);
  await check(
    "Obsolete completion cannot overwrite reversal",
    `pose()==='open' && study.dataset.travelling==='open'`,
  );
  await click('.panel-controls [for="right"]');
  await click('.panel-controls [for="open"]');
  await click('.panel-controls [for="right"]');
  await settled();
  await check(
    "Rapid alternation settles latest right intent",
    `pose()==='right' && clean() && left.scrollTop===65 && right.scrollTop===140`,
  );
  await click('.panel-controls [for="open"]');
  await pauseTravel();
  await capture("travel-left-375x667.png");
  await click('.panel-controls [for="open"]');
  await check("Repeated selection settles immediately", `pose()==='open' && clean()`);
  await click('.panel-controls [for="right"]');
  await pauseTravel();
  await evaluate(
    `window.previousX=matrix().m41; window.staleFinish=position.getAnimations()[0].onfinish`,
  );
  await click("[data-close]");
  await evaluate(
    `position.getAnimations()[0].pause(); position.getAnimations()[0].currentTime=0; staleFinish();`,
  );
  await check(
    "Close takes over current travel pose",
    `pose()==='closed' && study.dataset.folding==='closed' && study.dataset.travelling===undefined && Math.abs(matrix().m41-previousX)<1`,
  );
  await click("[data-open]");
  await settled();
  await check(
    "Close/reopen interruption still ends left",
    `pose()==='open' && clean() && left.scrollTop===0 && right.scrollTop===0`,
  );

  for (const [name, interruption, destination] of [
    ["reset", `document.querySelector('[data-reset]').click()`, "wrapped"],
    ["still cover", `document.querySelector('label[for="closed"]').click()`, "closed"],
    ["overview", `document.querySelector('label[for="spread"]').click()`, "spread"],
    ["pagehide (simulated)", `dispatchEvent(new Event('pagehide'))`, "right"],
    [
      "visibility change (simulated)",
      `document.dispatchEvent(new Event('visibilitychange'))`,
      "right",
    ],
    [
      "pointer cancellation",
      `document.querySelector('.scene-window').dispatchEvent(new Event('pointercancel'))`,
      "right",
    ],
    ["animation cancellation", `position.getAnimations()[0].cancel()`, "right"],
  ]) {
    await click('.panel-controls [for="open"]');
    await click('.panel-controls [for="open"]');
    await click('.panel-controls [for="right"]');
    await evaluate(`window.staleFinish=position.getAnimations()[0].onfinish; ${interruption};`);
    await settled();
    await evaluate(`staleFinish()`);
    await check(
      `${name}: settled, stale completion ignored`,
      `pose()===${JSON.stringify(destination)} && clean()`,
    );
  }

  await click('.panel-controls [for="open"]');
  await click('.panel-controls [for="open"]');
  await click('.panel-controls [for="right"]');
  await pauseTravel();
  await tap(".scene-window");
  await check("Touch reading area settles without a wait", `pose()==='right' && clean()`);
  await click('.panel-controls [for="open"]');
  await evaluate(`document.querySelector('.scene-window').dispatchEvent(new WheelEvent('wheel'))`);
  await check("Wheel input settles before native reading scroll", `pose()==='open' && clean()`);
  await viewport(375, 667);
  await evaluate(
    `left.scrollTop=left.scrollHeight; right.scrollTop=right.scrollHeight; window.offsets=[left.scrollTop,right.scrollTop]`,
  );
  await click('.panel-controls [for="open"]');
  await viewport(667, 375);
  await settled();
  await check(
    "Rotation settles selection and clamps both offsets",
    `pose()==='open' && clean() && [left,right].every((p,i)=>Math.abs(p.scrollTop-Math.min(offsets[i],p.scrollHeight-p.clientHeight))<1)`,
  );
  await evaluate(
    `left.scrollTop=left.scrollHeight; right.scrollTop=right.scrollHeight; window.offsets=[left.scrollTop,right.scrollTop]`,
  );
  await click('.panel-controls [for="right"]');
  await viewport(375, 667);
  await painted();
  await settled();
  await check(
    "Resize to larger reading faces clamps previously maximal offsets",
    `pose()==='right' && clean() && [left,right].every((p,i)=>p.scrollHeight-p.clientHeight<offsets[i] && p.scrollTop===p.scrollHeight-p.clientHeight)`,
  );
  await click('.panel-controls [for="open"]');
  await click('.panel-controls [for="open"]');
  await click('.panel-controls [for="right"]');
  await viewport(667, 280);
  await settled();
  await check(
    "Reduced viewport height settles selected panel",
    `pose()==='right' && clean() && connected()`,
  );

  await click('.panel-controls [for="open"]');
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await settled();
  await check("Mid-travel reduced motion settles selection", `pose()==='open' && clean()`);
  await click('.panel-controls [for="right"]');
  await check("Reduced-motion right selection is immediate", `pose()==='right' && clean()`);
  await click('.panel-controls [for="open"]');
  await check("Reduced-motion left selection is immediate", `pose()==='open' && clean()`);
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await waitFor(`!matchMedia('(prefers-reduced-motion: reduce)').matches`);
  await painted();
  await evaluate(`window.savedAnimate=position.animate; position.animate=undefined`);
  await click('.panel-controls [for="right"]');
  await check("Missing animation API settles right", `pose()==='right' && clean() && connected()`);
  await evaluate(`position.animate=()=>{throw new Error('Synthetic setup failure')}`);
  await click('.panel-controls [for="open"]');
  await check("Animation setup failure settles left", `pose()==='open' && clean() && connected()`);
  await evaluate(`position.animate=savedAnimate`);
  await evaluate(`window.setTimeout=realSetTimeout`);
  await evaluate(
    `document.querySelector('.panel-controls [for="right"]').click(); position.getAnimations()[0].onfinish=null`,
  );
  await settled();
  await check("Dropped completion event uses recovery settle", `pose()==='right' && clean()`);
  await click("[data-close]");
  await click("[data-cover]");
  await click("[data-open]");
  await click('.panel-controls [for="right"]');
  await check(
    "Panel selection during opening is immediate readable shortcut",
    `pose()==='right' && clean() && study.dataset.folding===undefined && connected()`,
  );
  report.checks.push({
    name: "No browser warnings, errors or exceptions",
    passed: Object.values(consoleCounts).every((value) => value === 0),
  });
} catch {
  report.failure =
    "Verification stopped at the last recorded check or browser command; inspect locally.";
  process.exitCode = 1;
} finally {
  report.passed = !report.failure && report.checks.every((check) => check.passed);
  if (!report.passed) process.exitCode = 1;
  await writeFile(join(output, "browser-checks.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(
    JSON.stringify({
      passed: report.passed,
      checks: report.checks.length,
      lastCheck: report.checks.at(-1),
      consoleCounts,
    }),
  );
  await send("Browser.close").catch(() => {});
  await new Promise((resolve) =>
    browser.exitCode !== null ? resolve() : browser.once("exit", resolve),
  );
  await rm(profile, { recursive: true, force: true });
}
