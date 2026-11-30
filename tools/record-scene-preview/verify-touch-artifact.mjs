/** T050 supplementary Chromium touch probes against complete synthetic artifacts.
 * No development interception, application hooks, animation acceleration, or authored content.
 * Normal-speed owner review and actual phone/Safari observations remain separate.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { launch, fixtureContract, page, assertArtifact, touchPoint } from "./verify-artifact.mjs";
import { buildArtifactFixtures, startArtifactServer } from "./artifact-fixtures.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const EVIDENCE = new URL("./evidence/touch-artifact-checks.json", import.meta.url);
const q = JSON.stringify;
const OBJECT = "[data-record-object]";
const RETURN = "[data-record-return]";
const LISTEN = '[data-readable="listen"]';
const panel = (side) => `[data-record-panel="${side}"]`;
const slot = (date) => `[data-record-slot="${date}"]`;
const pickup = (date) => `${slot(date)} .record-scene__pickup`;
const pose = (value) => `document.querySelector('.record-scene')?.dataset.pose===${q(value)}`;
const selected = (side) =>
  `${pose("inside")}&&document.querySelector(${q(panel(side))})?.dataset.active==='true'`;
const running =
  "document.getAnimations().some(a=>a.playState==='running'&&a.effect?.getComputedTiming().iterations!==Infinity)";
const category = (value) =>
  typeof value === "string" && /^[a-z0-9-]{1,120}$/.test(value) ? value : "harness-error";
const fail = (name) => Object.assign(new Error(name), { category: name });
const SIZES = { portrait: [375, 667], landscape: [667, 375] };
const GROUPS = ["types", "long-reading", "gestures", "motion-returns"];
const GAP_GROUPS = [
  "rollback-access",
  "schedule-catchup",
  "listen-right",
  "artwork-variants",
  "edition-separation",
];
const FOCUSED = [...GROUPS, "history-motion", ...GAP_GROUPS];

// Explicit source classes only; never traverse src/content, public content, .env,
// configuration directories, logs or transcripts. Hashes remain process-local.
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
      if (entry.isSymbolicLink()) throw fail("source-symlink");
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
      dirty: git("status", "--porcelain").length > 0,
      runtimeInputCount: inputs.length,
    },
  };
}

function augment(c, result, manifest) {
  const settle = () => c.check("decoration-settles", `!(${running})`);
  let contactId = 10;
  const contact = async (a, b = a, { cancel = false, startOnly = false } = {}) => {
    const id = ++contactId;
    const touch = (p) => ({ x: p.x, y: p.y, id, radiusX: 1, radiusY: 1, force: 1 });
    await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [touch(a)] });
    if (startOnly) return { id, touch };
    if (a.x !== b.x || a.y !== b.y) {
      for (let n = 1; n <= 5; n++) {
        await c.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [touch({ x: a.x + ((b.x - a.x) * n) / 5, y: a.y + ((b.y - a.y) * n) / 5 })],
        });
        await delay(18);
      }
      if (a.y === b.y) await delay(180);
    }
    await c.send("Input.dispatchTouchEvent", {
      type: cancel ? "touchCancel" : "touchEnd",
      touchPoints: [],
    });
  };
  const target = async (selector, name) =>
    c.check(
      `${name}-clear-forty-four-square`,
      await c.evaluate(`Boolean((${touchPoint.toString()})(${q(selector)}))`),
    );
  const instantTap = async (selector) => {
    const point = await c.evaluate(`(${touchPoint.toString()})(${q(selector)})`);
    if (!point) throw fail("moving-touch-target-unavailable");
    await contact(point);
  };
  // Observe the actual native contact in capture phase, before application input
  // handlers run. Stage and all required hit squares are evaluated together.
  // This read-only DOM listener neither changes events nor application methods.
  const stageContact = async (name, stage, selectors, selector, { startOnly = false } = {}) => {
    const p = await c.evaluate(
      `(${touchPoint.toString()})(${q(selector ?? "[data-record-swipe]")})`,
    );
    if (!p) throw fail(`${name}-contact-point-missing`);
    const observation = c.evaluate(
      `new Promise(resolve=>{let timer;const done=value=>{clearTimeout(timer);document.removeEventListener('pointerdown',observe,true);resolve(value);};const observe=()=>done(Boolean((${stage})&&${q(selectors)}.every(selector=>(${touchPoint.toString()})(selector))));document.addEventListener('pointerdown',observe,{capture:true,once:true});timer=setTimeout(()=>done(false),2500);})`,
    );
    // Protocol ordering barrier ensures the observer was installed before input.
    await c.send("Runtime.evaluate", { expression: "true" });
    const started = await contact(p, p, { startOnly });
    await c.check(`${name}-actual-contact-stage-and-targets`, await observation);
    return { point: p, ...started };
  };
  const reducedEndpoint = async (name, endpoint) =>
    c.check(
      `${name}-reduced-no-decoration-endpoint`,
      await c.evaluate(
        `matchMedia('(prefers-reduced-motion: reduce)').matches&&(${endpoint})&&!(${running})&&!document.querySelector('.record-scene__held [data-folding]')`,
      ),
    );
  const resize = (size) =>
    c.send("Emulation.setDeviceMetricsOverride", {
      width: size[0],
      height: size[1],
      deviceScaleFactor: 2,
      mobile: true,
    });
  const motion = (reduced) =>
    c.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }],
    });
  const viewport = async (label) => {
    const metrics = await c.evaluate(
      "({layout:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],offset:[visualViewport.offsetLeft,visualViewport.offsetTop],scale:visualViewport.scale,dpr:devicePixelRatio,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches})",
    );
    result.viewports.push({ label, ...metrics });
    await c.check("dpr-two-scale-one-proxy", metrics.dpr === 2 && metrics.scale === 1);
  };
  const uniqueHeld = () =>
    c.check(
      "one-held-jacket-without-duplicate-panels",
      `document.querySelectorAll('.record-scene__held').length===1&&document.querySelectorAll('.record-scene__held .record-jacket').length===1&&['left','right'].every(side=>document.querySelectorAll('[data-record-panel="'+side+'"]').length<=1)`,
    );
  const controls = async () => {
    await target(LISTEN, "listen");
    await target(RETURN, "outside-return");
  };
  const point = async () =>
    c.evaluate(
      "(()=>{for(const selector of ['[data-record-panel][data-active=true]','[data-record-panel]'])for(const e of document.querySelectorAll(selector)){const r=e.getBoundingClientRect(),left=Math.max(40,r.left+35),right=Math.min(innerWidth-40,r.right-25);for(let y=Math.max(40,r.top+35);y<Math.min(innerHeight-40,r.bottom-25);y+=20)for(const x of [(left+right)/2,left,right]){const hit=document.elementFromPoint(x,y);if(hit&&e.contains(hit)&&!hit.closest('a,button,input,textarea,select'))return{x,y};}}return null;})()",
    );
  const swipeNow = async (side) => {
    const p = await point();
    if (!p) throw fail("swipe-surface-missing");
    const sign = side === "right" ? -1 : 1;
    await contact({ x: p.x - sign * 45, y: p.y }, { x: p.x + sign * 45, y: p.y });
  };
  const open = async (date, { fresh = false } = {}) => {
    await c.inspect(date);
    await target(pickup(date), "pickup");
    await c.tap(pickup(date));
    await uniqueHeld();
    const wrapped = await c.evaluate(pose("held-wrapped"));
    await target(OBJECT, "held-object");
    await target(RETURN, "held-return");
    if (fresh) await c.check("fresh-wrapped-start", wrapped);
    c.permitArtwork(date);
    if (wrapped) {
      await c.tap(OBJECT);
      await c.check("unwrap-closed", pose("held-closed"));
    }
    await c.tap(OBJECT);
    await c.check("open-left", selected("left"));
    await settle();
  };
  const putBack = async () => {
    await c.tap(RETURN);
    await c.check("return-collection", pose("collection"));
    await settle();
  };
  const progress = () => c.evaluate(`JSON.parse(localStorage.getItem(${q(manifest.key)})||'null')`);
  return {
    ...c,
    settle,
    contact,
    target,
    instantTap,
    stageContact,
    reducedEndpoint,
    resize,
    motion,
    viewport,
    controls,
    point,
    swipeNow,
    open,
    putBack,
    storedProgress: progress,
    uniqueHeld,
  };
}

async function layout(c, side) {
  await c.check(
    `full-size-contained-reading-${side}`,
    `(()=>{const e=document.querySelector(${q(panel(side))});if(!e)return false;const r=e.getBoundingClientRect(),v=visualViewport,s=getComputedStyle(e);return ${selected(side)}&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&r.width>=44&&r.height>=44&&Math.abs(r.width-e.offsetWidth)<1&&Math.abs(r.height-e.offsetHeight)<1&&r.left>=v.offsetLeft-1&&r.top>=v.offsetTop-1&&r.right<=v.offsetLeft+v.width+1&&r.bottom<=v.offsetTop+v.height+1&&e.scrollWidth<=e.clientWidth+1&&['auto','scroll'].includes(s.overflowY)&&[...e.querySelectorAll('[data-readable]')].every(t=>getComputedStyle(t).visibility==='visible'&&parseFloat(getComputedStyle(t).fontSize)>=12);})()`,
  );
  await c.check(
    `reading-clipping-hit-proxy-${side}`,
    `(()=>{const e=document.querySelector(${q(panel(side))}),r=e.getBoundingClientRect();let a={left:r.left,top:r.top,right:r.right,bottom:r.bottom};for(let n=e.parentElement;n;n=n.parentElement){const s=getComputedStyle(n),b=n.getBoundingClientRect();if(['hidden','clip','scroll','auto'].includes(s.overflowX)){a.left=Math.max(a.left,b.left);a.right=Math.min(a.right,b.right);}if(['hidden','clip','scroll','auto'].includes(s.overflowY)){a.top=Math.max(a.top,b.top);a.bottom=Math.min(a.bottom,b.bottom);}}return a.right-a.left>=r.width-2&&a.bottom-a.top>=r.height-2&&[.15,.5,.85].every(y=>[.15,.5,.85].every(x=>{const hit=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return hit&&(hit===e||e.contains(hit));}));})()`,
  );
  await c.controls();
}

async function exactFields(c, discovery) {
  const type = {
    song: "Song",
    album: "Album",
    "live-performance": "Live performance",
    other: discovery.typeLabel,
  }[discovery.type];
  c.diagnostic(
    "fieldComparison",
    await c.evaluate(
      `(()=>{const text=k=>document.querySelector('[data-readable="'+k+'"]')?.textContent;return {title:text('title')===${q(discovery.title)},creator:text('creator')===${q(discovery.creator)},type:text('type')===${q(type)},triviaCount:document.querySelectorAll('[data-readable="trivia"]').length,expectedTriviaCount:${discovery.trivia?.length ?? 0},note:text('note')===${q(discovery.note ?? "")},panels:document.querySelectorAll('[data-record-panel]').length};})()`,
    ),
  );
  await c.check(
    "exact-synthetic-type-and-complete-fields",
    `(()=>{const text=k=>document.querySelector('[data-readable="'+k+'"]')?.textContent;return text('title')===${q(discovery.title)}&&text('creator')===${q(discovery.creator)}&&text('type')===${q(type)}&&JSON.stringify([...document.querySelectorAll('[data-readable="trivia"]')].map(e=>e.textContent))===${q(q((discovery.trivia ?? []).map((item) => item.trim())))}&&text('note')===${discovery.note === undefined ? "undefined" : q(discovery.note)};})()`,
  );
}

async function types(c, m) {
  for (const type of ["song", "album", "live-performance", "other"]) {
    const door = m.variants.baseline.content.doors.find(
      (d) => d.discovery?.type === type && d.date <= "2026-12-10",
    );
    if (!door) throw fail("missing-touch-type-fixture");
    await c.open(door.date, { fresh: true });
    await exactFields(c, door.discovery);
    await layout(c, "left");
    await end(c, "left");
    await finalPassage(c, "left");
    await c.swipe("right");
    await c.settle();
    await layout(c, "right");
    await end(c, "right");
    await finalPassage(c, "right");
    await c.swipe("left");
    await c.settle();
    await layout(c, "left");
    await c.putBack();
  }
  await c.check("all-types-four-opened", (await c.storedProgress())?.openedDates.length === 4);
}

async function scroll(c, side, distance = 90) {
  const before = await c.evaluate(`document.querySelector(${q(panel(side))}).scrollTop`);
  const p = await c.evaluate(
    `(()=>{const r=document.querySelector(${q(panel(side))}).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*.78,dy:Math.min(${distance},r.height*.48)};})()`,
  );
  await c.contact(p, { x: p.x, y: p.y - p.dy });
  await c.check(
    `native-vertical-scroll-without-panel-switch-${side}`,
    `${selected(side)}&&document.querySelector(${q(panel(side))}).scrollTop>${before + 8}`,
  );
  let previous = -1;
  for (let n = 0; n < 35; n++) {
    const top = await c.evaluate(`document.querySelector(${q(panel(side))}).scrollTop`);
    if (Math.abs(top - previous) < 0.1) return top;
    previous = top;
    await delay(80);
  }
  throw fail("native-scroll-did-not-settle");
}

async function end(c, side) {
  // The shared four-type fixture is deliberately larger than historical US3;
  // short-landscape left panels can exceed 13,000 CSS pixels of native scroll.
  for (let n = 0; n < 220; n++) {
    const p = await c.evaluate(
      `(()=>{const e=document.querySelector(${q(panel(side))}),r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*.85,dy:r.height*.67,remaining:e.scrollHeight-e.clientHeight-e.scrollTop};})()`,
    );
    if (p.remaining <= 1) return;
    await c.contact(p, { x: p.x, y: p.y - p.dy });
    await delay(80);
  }
  c.diagnostic(
    "scrollFailure",
    await c.evaluate(
      `(()=>{const e=document.querySelector(${q(panel(side))}),r=e.getBoundingClientRect();return{side:${q(side)},top:e.scrollTop,max:e.scrollHeight-e.clientHeight,height:r.height,selected:e.dataset.active,selectionLength:window.getSelection()?.toString().length??0,hitPanel:document.elementFromPoint(r.left+r.width/2,r.top+r.height*.85)?.closest('[data-record-panel]')?.dataset.recordPanel};})()`,
    ),
  );
  throw fail(`native-end-unreachable-${side}`);
}

async function finalPassage(c, side) {
  await c.check(
    `native-final-passage-visible-${side}`,
    `(()=>{const e=document.querySelector(${q(panel(side))}),t=e.querySelector('[data-readable="${side === "left" ? "type" : "note"}"]');if(!t?.firstChild)return false;const r=document.createRange();r.selectNodeContents(t);r.setStart(t.firstChild,Math.max(0,t.firstChild.textContent.length-8));const a=e.getBoundingClientRect(),b=r.getBoundingClientRect();return ${selected(side)}&&b.top>=a.top-1&&b.bottom<=a.bottom+1&&e.scrollTop>0;})()`,
  );
}

async function longReading(c, m, dates, size) {
  await c.open(dates.long, { fresh: true });
  await exactFields(
    c,
    m.variants.baseline.content.doors.find((d) => d.date === dates.long).discovery,
  );
  const saved = await c.progress();
  await layout(c, "left");
  const left = await scroll(c, "left", 65);
  await c.swipe("right");
  await c.settle();
  await layout(c, "right");
  let right = await scroll(c, "right", 110);
  if (Math.abs(left - right) <= 8) right = await scroll(c, "right", 65);
  await c.check(
    "distinct-independent-scroll-offsets",
    left > 8 && right > 8 && Math.abs(left - right) > 8,
  );
  for (const [side, offset] of [
    ["left", left],
    ["right", right],
  ]) {
    await c.swipe(side);
    await c.settle();
    await c.check(
      `${side}-offset-retained`,
      `Math.abs(document.querySelector(${q(panel(side))}).scrollTop-${offset})<=1`,
    );
  }
  await c.resize([size[1], size[0]]);
  await c.settle();
  await c.viewport("rotated");
  await c.check("rotation-keeps-right", selected("right"));
  await layout(c, "right");
  await c.resize([667, 300]);
  await c.settle();
  await c.viewport("short-visible-controls-proxy");
  for (const side of ["right", "left"]) {
    if (side === "left") await c.swipe(side);
    await c.settle();
    await layout(c, side);
    await end(c, side);
    await finalPassage(c, side);
  }
  await c.swipe("right");
  await c.settle();
  const before = await c.evaluate(
    `['left','right'].map(side=>{const e=document.querySelector('[data-record-panel="'+side+'"]');return{side,top:e.scrollTop,max:e.scrollHeight-e.clientHeight};})`,
  );
  await c.resize([667, 375]);
  await c.settle();
  for (const item of before) {
    await c.check(
      `native-clamp-precondition-${item.side}`,
      `(()=>{const e=document.querySelector(${q(panel(item.side))}),max=e.scrollHeight-e.clientHeight;return max<${item.max}-1&&${item.top}>max+1;})()`,
    );
    await c.check(
      `native-clamp-after-growth-${item.side}`,
      `(()=>{const e=document.querySelector(${q(panel(item.side))});return Math.abs(e.scrollTop-(e.scrollHeight-e.clientHeight))<=1&&e.scrollTop>0;})()`,
    );
  }
  await c.check("reading-does-not-change-progress", q(await c.progress()) === q(saved));
  await c.putBack();
  await c.open(dates.long);
  await c.check(
    "fresh-open-left-and-both-offsets-reset",
    `${selected("left")}&&['left','right'].every(side=>document.querySelector('[data-record-panel="'+side+'"]').scrollTop===0)`,
  );
  await c.putBack();
}

async function gestures(c, m, dates, size) {
  await c.open(dates.long, { fresh: true });
  const saved = await c.progress();
  await c.check(
    "no-panel-or-overview-controls",
    "![...document.querySelectorAll('.record-scene button')].some(e=>/next panel|previous panel|overview|show left|show right/i.test((e.textContent||'')+' '+(e.getAttribute('aria-label')||'')))",
  );
  for (const [name, dx, dy, cancel] of [
    ["short", -12, 0, false],
    ["ambiguous", -35, -40, false],
    ["cancelled", -95, 0, true],
    ["left-boundary", 95, 0, false],
  ]) {
    const p = await c.point();
    await c.contact(p, { x: p.x + dx, y: p.y + dy }, { cancel });
    await c.check(`${name}-does-not-switch`, selected("left"));
    await c.settle();
  }
  await scroll(c, "left");
  await c.swipe("right");
  await c.settle();
  const p = await c.point();
  await c.contact(p, { x: p.x - 95, y: p.y });
  await c.check("right-boundary-does-not-switch", selected("right"));
  await c.resize([size[1], size[0]]);
  await c.settle();
  await c.check("gesture-rotation-retains-right", selected("right"));
  await layout(c, "right");
  await c.motion(true);
  await c.check("preference-change-retains-right", selected("right"));
  await c.swipe("left");
  await c.settle();
  await layout(c, "left");
  await c.check("gestures-do-not-write-progress", q(await c.progress()) === q(saved));
  await c.listen(
    m.variants.baseline.content.doors.find((d) => d.date === dates.long).discovery.listeningUrl,
  );
  await c.check("listen-control-preserves-left", selected("left"));
  await c.putBack();
}

async function motionReturns(c, m, dates, size, reduced) {
  const date = dates.song;
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.check("pickup-wrapped", pose("held-wrapped"));
  if (reduced) {
    await c.reducedEndpoint("pickup", pose("held-wrapped"));
    await c.instantTap(RETURN);
    await c.reducedEndpoint("pickup-return", pose("collection"));
  } else
    await c.stageContact(
      "extraction-return",
      `${pose("held-wrapped")}&&${running}&&getComputedStyle(document.querySelector('.record-scene__clip')).clipPath!=='none'`,
      [OBJECT, RETURN],
      RETURN,
    );
  await c.check("return-from-pickup", `${pose("returning")}||${pose("collection")}`);
  if (await c.evaluate(`!!document.querySelector('${RETURN}')`)) await c.instantTap(RETURN);
  await c.check("repeated-return-settles-pickup", pose("collection"));
  await c.settle();
  await c.check("pickup-return-no-milestone", (await c.storedProgress()) === null);
  if (!reduced) {
    await c.inspect(date);
    await c.tap(pickup(date));
    await c.check(
      "centering-observed-dom-proxy",
      `${pose("held-wrapped")}&&${running}&&getComputedStyle(document.querySelector('.record-scene__clip')).clipPath==='none'`,
      2000,
    );
    await c.stageContact(
      "centering-return",
      `${pose("held-wrapped")}&&${running}&&getComputedStyle(document.querySelector('.record-scene__clip')).clipPath==='none'`,
      [OBJECT, RETURN],
      RETURN,
    );
    await c.check("return-from-centering", pose("collection"));
    await c.settle();
  }
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.settle();
  c.permitArtwork(date);
  await c.tap(OBJECT);
  await c.check("unwrap-closed", pose("held-closed"));
  if (reduced) {
    await c.reducedEndpoint("unwrap", pose("held-closed"));
    await c.instantTap(RETURN);
    await c.reducedEndpoint("unwrap-return", pose("collection"));
  } else
    await c.stageContact(
      "unwrap-return",
      `${pose("held-closed")}&&${running}`,
      [OBJECT, RETURN],
      RETURN,
    );
  await c.check("return-from-unwrap", `${pose("returning")}||${pose("collection")}`);
  await c.check("unwrap-return-settles", pose("collection"));
  await c.settle();
  await c.check("unwrap-only-progress", c.exactProgress([date], []));
  await c.inspect(date);
  await c.tap(pickup(date));
  await c.settle();
  await c.tap(OBJECT);
  await c.check("opening-left", selected("left"));
  if (!reduced) {
    await c.check(
      "opening-fold-running-before-contact",
      "!!document.querySelector('.record-scene__held [data-folding]')&&" + running,
      1000,
    );
    const { point: p, touch } = await c.stageContact(
      "opening-reading",
      `${selected("left")}&&!!document.querySelector('.record-scene__held [data-folding]')&&${running}`,
      [RETURN, LISTEN],
      null,
      { startOnly: true },
    );
    await c.check(
      "fresh-opening-contact-immediate-full-size-left",
      await c.evaluate(
        `${selected("left")}&&!document.querySelector('.record-scene__held [data-folding]')`,
      ),
    );
    await layout(c, "left");
    await c.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [touch({ x: p.x - 95, y: p.y })],
    });
    await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await c.check("opening-contact-cannot-also-switch", selected("left"));
  } else await c.reducedEndpoint("opening", selected("left"));
  await c.swipe("right");
  await c.check("next-fresh-swipe-right", selected("right"));
  if (reduced) await c.reducedEndpoint("panel-travel", selected("right"));
  else
    await c.stageContact(
      "panel-travel-reading",
      `${selected("right")}&&${running}`,
      [RETURN, LISTEN],
      null,
    );
  if (!reduced) {
    await c.check(
      "reading-contact-settles-selected-right",
      await c.evaluate(`${selected("right")}&&!(${running})`),
    );
    await c.swipe("left");
    await c.settle();
    await c.swipe("right");
    await c.check(
      "travel-running-before-preference-change",
      await c.evaluate(`${selected("right")}&&${running}`),
    );
  }
  await c.motion(true);
  // Allow the browser media-query event and React preference effect two frames,
  // bounded well below the 520 ms travel. Never wait for animation settlement.
  await c.check(
    "preference-update-within-two-frame-budget",
    await c.evaluate(
      "new Promise(resolve=>{const start=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()-start<100)));})",
    ),
  );
  await c.reducedEndpoint("preference-change", selected("right"));
  await c.motion(reduced);
  await c.swipeNow("left");
  if (reduced) {
    await c.reducedEndpoint("opposite-panel-travel", selected("left"));
    await c.instantTap(RETURN);
    await c.reducedEndpoint("opposite-travel-return", pose("collection"));
  } else
    await c.stageContact(
      "opposite-travel-return",
      `${selected("left")}&&${running}`,
      [RETURN, LISTEN],
      RETURN,
    );
  await c.check("return-supersedes-travel", `${pose("returning")}||${pose("collection")}`);
  await c.resize([size[1], size[0]]);
  if (await c.evaluate(`!!document.querySelector('${RETURN}')`)) await c.instantTap(RETURN);
  await c.check("rotation-and-repeated-return-collection", pose("collection"));
  await c.settle();
  // DOM/CSS stage proxies observe natural-speed motion without application hooks.
  // They establish interruption coverage, not continuous visual coherence.
  if (!reduced) {
    await c.inspect(date);
    await c.tap(pickup(date));
    await c.settle();
    await c.tap(OBJECT);
    await c.check(
      "fold-before-outside-return",
      "!!document.querySelector('.record-scene__held [data-folding]')&&" + running,
      1000,
    );
    await c.stageContact(
      "fold-outside-return",
      `${selected("left")}&&!!document.querySelector('.record-scene__held [data-folding]')&&${running}`,
      [RETURN, LISTEN],
      RETURN,
    );
    await c.check("outside-return-during-fold", pose("collection"));
    await c.settle();
    for (const stage of ["gathering", "approaching", "inserting"]) {
      await c.open(date);
      await c.swipe("right");
      await c.settle();
      await c.instantTap(RETURN);
      const stageProbe =
        stage === "gathering"
          ? // Position is the outer jacket; lean is its existing inner body.
            // Observe both concurrent tracks, without depending on their durations.
            "['.record-jacket','.record-jacket__body','.record-jacket__front-leaf'].every(selector=>document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.closest('.record-scene__held')&&a.effect.target.matches(selector)))"
          : stage === "approaching"
            ? "document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.matches('.record-scene__veil'))"
            : "getComputedStyle(document.querySelector('.record-scene__clip')).clipPath!=='none'";
      await c.check(
        `${stage}-observed-dom-proxy`,
        `${pose("returning")}&&${running}&&(${stageProbe})`,
        3000,
      );
      await c.stageContact(
        `${stage}-return`,
        `${pose("returning")}&&${running}&&(${stageProbe})`,
        [RETURN],
        RETURN,
      );
      await c.check(`${stage}-repeated-outside-settles`, pose("collection"));
      await c.settle();
    }
  }
  for (const side of ["left", "right"]) {
    await c.open(date);
    if (side === "right") {
      await c.swipe(side);
      await c.settle();
    }
    await c.putBack();
    await c.check(
      `stable-${side}-return-keeps-unwrapped-holder`,
      `document.querySelector(${q(`${slot(date)} .record-jacket`)})?.dataset.wrapped==='false'&&!document.querySelector('.record-scene__held')`,
    );
  }
  await c.check("motion-returns-exact-progress", c.exactProgress([date], [date]));
}

async function historyMotion(c, m, dates) {
  const date = dates.song;
  await c.open(date, { fresh: true });
  await c.putBack();
  const saved = await c.progress();
  await c.navigate(`#day/${date}`);
  await c.check("history-route-restores-left", selected("left"));
  await c.settle();
  await c.putBack();
  for (const phase of ["opening", "gathering"]) {
    if (phase === "opening") {
      await c.inspect(date);
      await c.tap(pickup(date));
      await c.settle();
      await c.tap(OBJECT);
    } else {
      await c.open(date);
      await c.swipe("right");
      await c.settle();
      await c.instantTap(RETURN);
    }
    const moving =
      phase === "opening"
        ? `${selected("left")}&&!!document.querySelector('.record-scene__held [data-folding]')&&${running}`
        : `${pose("returning")}&&['.record-jacket','.record-jacket__body','.record-jacket__front-leaf'].every(selector=>document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.closest('.record-scene__held')&&a.effect.target.matches(selector)))`;
    // Same evaluation observes the active tracks and initiates native history.
    await c.check(
      `back-during-${phase}-observed`,
      await c.evaluate(
        `(()=>{const active=Boolean(${moving});if(active)history.back();return active;})()`,
      ),
    );
    if (phase === "gathering") {
      // Put-back has already pushed #calendar. Back therefore restores the
      // preceding day cold/left-first; Forward returns to the calendar entry.
      await c.check(
        "back-gathering-restores-cold-left",
        `${selected("left")}&&location.hash===${q(`#day/${date}`)}`,
      );
      await c.settle();
      await layout(c, "left");
      await c.uniqueHeld();
      await c.check(
        "back-gathering-cleans-five-track-transforms",
        "(()=>{const root=document.querySelector('.record-scene__held .record-jacket');return !!root&&!root.hasAttribute('data-folding')&&[root,...root.querySelectorAll('.record-jacket__body,.record-jacket__front-leaf,.record-jacket__back-leaf,.record-jacket__back-inner')].every(e=>!e.style.transform);})()",
      );
      await c.check("back-gathering-progress-unchanged", q(await c.progress()) === q(saved));
      await c.evaluate("history.forward()");
    }
    await c.check(
      `back-${phase}-calendar-without-held-actor`,
      `${pose("collection")}&&location.hash==='#calendar'&&!document.querySelector('.record-scene__held')`,
    );
    await c.check(
      `back-${phase}-no-fold-track-leaks`,
      "!document.querySelector('.record-jacket[data-folding]')&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.closest('.record-jacket'))",
    );
    await c.check(`back-${phase}-progress-unchanged`, q(await c.progress()) === q(saved));
    if (phase === "gathering") continue;
    await c.evaluate("history.forward()");
    await c.check(
      `forward-${phase}-correct-date-left`,
      `${selected("left")}&&location.hash===${q(`#day/${date}`)}`,
    );
    await c.settle();
    await layout(c, "left");
    await c.uniqueHeld();
    await c.check(
      `forward-${phase}-five-tracks-clean`,
      "(()=>{const root=document.querySelector('.record-scene__held .record-jacket');if(!root)return false;return !root.hasAttribute('data-folding')&&[root,...root.querySelectorAll('.record-jacket__body,.record-jacket__front-leaf,.record-jacket__back-leaf,.record-jacket__back-inner')].every(e=>!e.style.transform)&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.closest('.record-jacket'));})()",
    );
    await c.check(`forward-${phase}-progress-unchanged`, q(await c.progress()) === q(saved));
    await c.putBack();
  }
}

async function gapClock(c, instant) {
  // Deliberately scoped browser clock fixture: Date only, no app callbacks,
  // storage instrumentation, accelerated timers, visibility getters or source seams.
  await c.evaluate(
    `(()=>{const NativeDate=window.__t050NativeDate??Date;window.__t050NativeDate=NativeDate;const now=NativeDate.parse(${q(instant)});window.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};dispatchEvent(new Event('focus'));})()`,
  );
}

async function rollbackAccess(c, m, dates) {
  const u = dates.song,
    opened = dates.album,
    legacy = dates.live;
  const saved = {
    v2: q({
      schemaVersion: 2,
      editionId: m.editionId,
      unwrappedDates: [u, opened],
      openedDates: [opened],
    }),
    v1: q({ schemaVersion: 1, editionId: m.editionId, openedDates: [legacy] }),
  };
  await c.check(
    "rollback-initial-storage-exact-seed-bytes-both-versions",
    q(await c.progress()) === q(saved),
  );
  await c.check(
    "rollback-u-only-cover-retained",
    `document.querySelector(${q(`${slot(u)} .record-jacket`)})?.dataset.wrapped==='false'&&document.querySelector(${q(slot(u))})?.dataset.opened==='false'`,
  );
  await c.inspect(u);
  await c.tap(pickup(u));
  await c.check(
    "rollback-u-only-closed-disabled",
    `${pose("held-closed")}&&document.querySelector('${OBJECT}')?.getAttribute('aria-disabled')==='true'`,
  );
  await c.target(OBJECT, "locked-object");
  await c.target(RETURN, "locked-return");
  await c.tap(OBJECT);
  await c.check(
    "rollback-first-open-blocked-with-midnight",
    `${pose("held-closed")}&&!document.querySelector('[data-record-panel]')&&/midnight/.test(document.querySelector('.record-scene__controls')?.textContent||'')`,
  );
  await c.putBack();
  for (const [name, date] of [
    ["new", opened],
    ["legacy", legacy],
  ]) {
    await c.navigate(`#day/${date}`);
    await c.check(`${name}-opened-access-before-release`, selected("left"));
    await c.settle();
    await layout(c, "left");
    await exactFields(c, m.variants.baseline.content.doors.find((d) => d.date === date).discovery);
    await c.swipe("right");
    await c.settle();
    await layout(c, "right");
    await c.putBack();
  }
  await c.check(
    "rollback-restoration-does-not-rewrite-storage",
    q(await c.progress()) === q(saved),
  );
  await c.check(
    "rollback-new-and-legacy-opened-markings",
    `[${q(opened)},${q(legacy)}].every(date=>document.querySelector('[data-record-slot="'+date+'"]').dataset.opened==='true')`,
  );
  await c.check("rollback-exact-original-v2-progress", c.exactProgress([u, opened], [opened]));
  await c.check(
    "rollback-u-only-never-earned-open",
    !(await c.storedProgress()).openedDates.includes(u),
  );
}

async function scheduleCatchup(c, m, dates) {
  await c.check(
    "next-midnight-schedule",
    "/Next opening: 6 Dec.*midnight/.test(document.querySelector('.calendar-schedule')?.textContent||'')",
  );
  await c.tapLabel("Help");
  await c.check(
    "help-unrestricted-catchup-and-post-december-wording",
    "(()=>{const e=document.querySelector('[role=dialog]');return !!e&&/midnight/.test(e.textContent)&&/any order/.test(e.textContent)&&/no daily limit/.test(e.textContent)&&/after December 24/.test(e.textContent);})()",
  );
  await c.tapLabel("Back to the box");
  await c.check("help-dismisses-without-milestones", "!document.querySelector('[role=dialog]')");
  await c.check("help-progress-still-empty", (await c.storedProgress()) === null);
  for (const date of [dates.other, dates.song]) {
    await c.open(date, { fresh: true });
    await c.putBack();
  }
  await c.check(
    "nonchronological-multiple-same-day-opens",
    c.exactProgress([dates.other, dates.song], [dates.other, dates.song]),
  );
  const saved = await c.progress();
  await gapClock(c, `${m.year}-12-06T00:00:01Z`);
  await c.check(
    "midnight-refresh-next-schedule",
    "/Next opening: 7 Dec.*midnight/.test(document.querySelector('.calendar-schedule')?.textContent||'')",
  );
  await gapClock(c, `${m.year + 1}-07-01T12:00:00Z`);
  await c.check(
    "post-december-catchup-schedule",
    "/All opening dates have passed.*Catch up or revisit/.test(document.querySelector('.calendar-schedule')?.textContent||'')",
  );
  await c.check("clock-refresh-does-not-change-progress", q(await c.progress()) === q(saved));
  await c.open(m.dates.futureSupplied, { fresh: true });
  await layout(c, "left");
  await c.putBack();
  await c.check(
    "post-december-late-date-earned",
    c.exactProgress(
      [dates.other, dates.song, m.dates.futureSupplied],
      [dates.other, dates.song, m.dates.futureSupplied],
    ),
  );
}

async function listenRight(c, m, dates) {
  await c.open(dates.song, { fresh: true });
  await c.swipe("right");
  await c.settle();
  await layout(c, "right");
  const saved = await c.progress();
  await c.listen(
    m.variants.baseline.content.doors.find((d) => d.date === dates.song).discovery.listeningUrl,
  );
  await c.check("right-listen-service-unavailable-return-keeps-panel", selected("right"));
  await c.check("right-listen-progress-unchanged", q(await c.progress()) === q(saved));
  await c.controls();
  await c.swipe("left");
  await c.settle();
  await layout(c, "left");
  await c.putBack();
}

// Wrap only the transport's continue command for exact emitted synthetic artwork.
// The inherited request allowlist, counters and popup policy remain authoritative.
function artworkTransport(browser, origin, manifest) {
  const cdp = browser.cdp,
    send = cdp.send.bind(cdp);
  const allowed = new Set(Object.values(manifest.variants).flatMap((v) => v.artwork));
  const requests = new Map(),
    held = new Map();
  const counts = { delayed: 0, failedDecode: 0, released: 0 };
  let fault = null;
  const listener = (event) => {
    if (event.method !== "Fetch.requestPaused") return;
    const url = new URL(event.params.request.url);
    if (url.origin !== origin) return;
    const file = url.pathname.slice(1);
    if (allowed.has(file)) requests.set(event.params.requestId, file);
  };
  cdp.listeners.add(listener);
  cdp.send = async (method, params = {}, sessionId) => {
    const file = requests.get(params.requestId);
    if (method !== "Fetch.continueRequest" || !fault || file !== fault.file)
      return send(method, params, sessionId);
    requests.delete(params.requestId);
    if (fault.mode === "failed") {
      counts.failedDecode++;
      return send(
        "Fetch.fulfillRequest",
        {
          requestId: params.requestId,
          responseCode: 200,
          responseHeaders: [{ name: "Content-Type", value: "image/svg+xml" }],
          body: Buffer.from("Synthetic undecodable image").toString("base64"),
        },
        sessionId,
      );
    }
    counts.delayed++;
    return new Promise((resolveHeld, rejectHeld) =>
      held.set(params.requestId, { params, sessionId, resolveHeld, rejectHeld }),
    );
  };
  const release = async () => {
    fault = null;
    for (const [id, item] of held) {
      held.delete(id);
      try {
        const value = await send("Fetch.continueRequest", item.params, item.sessionId);
        counts.released++;
        item.resolveHeld(value);
      } catch {
        item.rejectHeld(fail("artwork-release-failed"));
      }
    }
  };
  return {
    counts,
    arm(file, mode) {
      if (!allowed.has(file) || !["delayed", "failed"].includes(mode))
        throw fail("artwork-fault-contract");
      fault = { file, mode };
    },
    release,
    async close() {
      await release();
      cdp.listeners.delete(listener);
      cdp.send = send;
    },
  };
}

async function artworkVariants(c, m, dates, size, reduced, extra) {
  const { artwork, transport } = extra;
  const fallback = (name) =>
    c.check(
      `${name}-square-cover-fallback`,
      "(()=>{const e=document.querySelector('.record-scene__held .record-cover'),r=e?.getBoundingClientRect();return !!r&&r.width>=44&&Math.abs(r.width-r.height)<=1&&!document.querySelector('.record-scene__held img');})()",
    );
  let before = c.counts.artwork;
  await c.open(artwork.absentDate, { fresh: true });
  // Measure the studyable closed cover, not its hidden/open backface geometry.
  await c.putBack();
  await c.inspect(artwork.absentDate);
  await c.tap(pickup(artwork.absentDate));
  await c.settle();
  await fallback("absent-art");
  await c.check("absent-art-no-image-request", c.counts.artwork === before);
  await c.tap(OBJECT);
  await c.check("absent-art-reopens-readable-left", selected("left"));
  await c.settle();
  await layout(c, "left");
  await c.swipe("right");
  await c.settle();
  await layout(c, "right");
  await c.putBack();
  await c.open(artwork.nonsquareDate, { fresh: true });
  await c.check(
    "genuine-nonsquare-image-decoded-contained",
    `[...document.querySelectorAll('.record-scene__held img')].some(e=>e.complete&&e.naturalWidth===${artwork.width}&&e.naturalHeight===${artwork.height}&&getComputedStyle(e).objectFit==='contain')`,
  );
  await layout(c, "left");
  await c.swipe("right");
  await c.settle();
  await layout(c, "right");
  await c.putBack();
  for (const [mode, date] of [
    ["delayed", dates.live],
    ["failed", dates.other],
  ]) {
    const discovery = m.variants[artwork.variant].content.doors.find(
      (d) => d.date === date,
    ).discovery;
    const file = m.variants[artwork.variant].artworkByDate[date];
    transport.arm(file, mode);
    await c.open(date, { fresh: true });
    await c.check(`${mode}-actual-image-request-exercised`, () =>
      mode === "delayed" ? transport.counts.delayed > 0 : transport.counts.failedDecode > 0,
    );
    if (mode === "failed") {
      await c.putBack();
      await c.inspect(date);
      await c.tap(pickup(date));
      await c.settle();
      await fallback("failed-art");
      await c.tap(OBJECT);
      await c.check("failed-art-reopens-readable-left", selected("left"));
      await c.settle();
    }
    await exactFields(c, discovery);
    await layout(c, "left");
    await c.swipe("right");
    await c.settle();
    await layout(c, "right");
    if (mode === "delayed") {
      await c.check(
        "delayed-art-not-decoded-before-release",
        "![...document.querySelectorAll('.record-scene__held img')].some(e=>e.complete&&e.naturalWidth>0)",
      );
      await transport.release();
      await c.check(
        "released-image-decodes-with-right-retained",
        `${selected("right")}&&[...document.querySelectorAll('.record-scene__held img')].some(e=>e.complete&&e.naturalWidth>0)`,
      );
    }
    await c.putBack();
  }
  c.diagnostic("artworkTransport", { ...transport.counts });
}

async function editionSeparation(c, m, dates, size, reduced, extra) {
  const original = { id: m.editionId, key: m.key, legacyKey: m.legacyKey };
  await c.open(dates.song, { fresh: true });
  await c.putBack();
  const saved = await c.progress();
  extra.server.setVariant(extra.separateEdition.variant);
  m.editionId = extra.separateEdition.editionId;
  m.key = `music-advent:progress:v2:${m.editionId}`;
  m.legacyKey = `music-advent:progress:v1:${m.editionId}`;
  await c.send("Page.reload", { ignoreCache: true });
  await c.ready();
  await assertArtifact(c, m, extra.separateEdition.variant);
  await c.check("new-edition-no-inherited-milestones", (await c.storedProgress()) === null);
  await c.check(
    "new-edition-matching-date-wrapped",
    `document.querySelector(${q(`${slot(dates.song)} .record-jacket`)})?.dataset.wrapped==='true'&&document.querySelector(${q(slot(dates.song))})?.dataset.opened==='false'`,
  );
  await c.open(dates.song, { fresh: true });
  await c.putBack();
  await c.check("new-edition-own-exact-history", c.exactProgress([dates.song], [dates.song]));
  await c.check(
    "old-edition-storage-preserved",
    await c.evaluate(
      `localStorage.getItem(${q(original.key)})===${q(saved.v2)}&&localStorage.getItem(${q(original.legacyKey)})===${q(saved.v1)}`,
    ),
  );
  extra.server.setVariant("baseline");
  m.editionId = original.id;
  m.key = original.key;
  m.legacyKey = original.legacyKey;
  await c.send("Page.reload", { ignoreCache: true });
  await c.ready();
  await assertArtifact(c, m, "baseline");
  await c.navigate(`#day/${dates.song}`);
  await c.check("original-edition-restores-own-left", selected("left"));
  await c.settle();
  await layout(c, "left");
  await c.check("original-edition-history-unchanged", q(await c.progress()) === q(saved));
  await c.putBack();
}

const runners = {
  "artwork-variants": artworkVariants,
  "edition-separation": editionSeparation,
  "rollback-access": rollbackAccess,
  "schedule-catchup": scheduleCatchup,
  "listen-right": listenRight,
  types,
  "long-reading": longReading,
  gestures,
  "motion-returns": motionReturns,
  "history-motion": historyMotion,
};

function safeAttempt(value) {
  return {
    id: category(value.id),
    pass: value.pass === true,
    sourceCommit: /^[a-f0-9]{40}$/.test(value.sourceCommit ?? "") ? value.sourceCommit : null,
    startedAt: /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(value.startedAt ?? "") ? value.startedAt : null,
    runtimeStable: value.runtimeStable === true,
    failure: value.failure ? category(value.failure) : null,
    cases: (value.cases ?? []).map((c) => ({
      id: category(c.id),
      pass: c.pass === true,
      passedChecks: Number.isInteger(c.passedChecks)
        ? c.passedChecks
        : (c.checks ?? []).filter((x) => x.pass).length,
      failures: (c.failures ?? (c.checks ?? []).filter((x) => !x.pass).map((x) => x.category)).map(
        category,
      ),
      size: Array.isArray(c.size) ? c.size.filter(Number.isFinite) : [],
      reduced: c.reduced === true,
      mount: c.mount === "subdirectory" ? "subdirectory" : "root",
      clockFixture:
        c.clockFixture === "Date-only-synthetic-UTC-with-explicit-focus-events"
          ? c.clockFixture
          : "none",
      storageFixture: ["initial-synthetic-v2-and-legacy-history", "empty"].includes(
        c.storageFixture,
      )
        ? c.storageFixture
        : "empty",
      artworkTransport: c.artworkTransport
        ? Object.fromEntries(
            ["delayed", "failedDecode", "released"].map((key) => [
              key,
              Number.isInteger(c.artworkTransport[key]) ? c.artworkTransport[key] : null,
            ]),
          )
        : null,
      viewports: (c.viewports ?? []).map((v) => ({
        label: category(v.label),
        layout: (v.layout ?? []).filter(Number.isFinite),
        visual: (v.visual ?? []).filter(Number.isFinite),
        offset: (v.offset ?? []).filter(Number.isFinite),
        scale: Number.isFinite(v.scale) ? v.scale : null,
        dpr: Number.isFinite(v.dpr) ? v.dpr : null,
        reduced: v.reduced === true,
      })),
      network: (c.network ?? []).map((n) =>
        Object.fromEntries(
          Object.entries(n).filter(
            ([key, val]) => /^[a-zA-Z]+$/.test(key) && Number.isInteger(val) && val >= 0,
          ),
        ),
      ),
    })),
  };
}

export async function verifyTouchArtifact({
  serialSlot = false,
  runtimeFrozen = false,
  only,
  orientation,
  motion: motionOnly,
  mount: mountOnly,
} = {}) {
  if (!serialSlot || !runtimeFrozen) throw fail("exclusive-slot-and-runtime-freeze-required");
  if (process.version !== "v24.22.3") throw fail("node-pin-required");
  if (
    (only && !FOCUSED.includes(only)) ||
    (orientation && !Object.hasOwn(SIZES, orientation)) ||
    (motionOnly && !["normal", "reduced"].includes(motionOnly)) ||
    (mountOnly && !["root", "subdirectory"].includes(mountOnly))
  )
    throw fail("invalid-scope");
  let before;
  const report = {
    kind: "t050-synthetic-production-touch-chromium-proxies",
    id: `attempt-${Date.now()}`,
    startedAt: new Date().toISOString(),
    sourceCommit: null,
    source: null,
    pass: false,
    runtimeStable: false,
    ownerNormalSpeed: "not-run",
    physicalSafari: "not-run",
    realBackgroundResume: "not-run",
    nativeSelectionPinchSafariEdge: "not-run",
    additionalSectionFourCoverage:
      "Scope is per focused command; priorAttempts retain separately attributed results. Supplementary rollback, artwork, schedule/catchup, edition separation and right-panel Listen are opt-in. Listen uses an actual intercepted child document for synthetic service unavailability. Callback-throw launch failure is a historical deterministic seam, unreachable in unchanged production. Actual destination/device/background acceptance remains separate.",
    scope: {
      only: only ?? "all",
      orientation: orientation ?? "both",
      motion: motionOnly ?? "both",
      mount: mountOnly ?? "root-plus-bounded-subdirectory",
    },
    cases: [],
    cleanup: [],
  };
  let temporary, fixtures, server, browser;
  try {
    try {
      before = await sourceState();
      report.sourceCommit = before.metadata.commit;
      report.source = before.metadata;
    } catch {
      throw fail("initial-source-inventory-failed");
    }
    temporary = await mkdtemp("/tmp/opencode/t050-touch-");
    fixtures = await buildArtifactFixtures({
      workspaceRoot: ROOT,
      tempRoot: temporary,
      profile: "t050",
      extendedCoverage: ["artwork-variants", "edition-separation"].includes(only),
      // A synthetic loopback destination, fulfilled by the paused-popup Fetch
      // handler before delivery. No service is started or expected on this port.
      listeningOrigin: "http://127.0.0.1:49152",
    });
    const m = await fixtureContract(fixtures);
    const extended = fixtures.expectations.extendedCoverage;
    if (["artwork-variants", "edition-separation"].includes(only)) {
      if (!extended?.artwork || !extended?.separateEdition)
        throw fail("extended-fixture-contract-missing");
      for (const name of [extended.artwork.variant, extended.separateEdition.variant]) {
        const summary = fixtures.manifest.variants[name];
        const content = fixtures.expectations.editions[name];
        if (!summary || !content || !fixtures.variants[name])
          throw fail("extended-variant-missing");
        const files = [];
        async function inventory(directory, prefix = "") {
          for (const item of await readdir(directory, { withFileTypes: true })) {
            if (item.isSymbolicLink()) throw fail("extended-artifact-symlink");
            if (item.isDirectory())
              await inventory(join(directory, item.name), `${prefix}${item.name}/`);
            else if (item.isFile()) files.push(`${prefix}${item.name}`);
          }
        }
        await inventory(fixtures.variants[name]);
        m.variants[name] = {
          files,
          edition: summary.editionJson,
          artwork: summary.artworkFiles,
          artworkByDate: summary.artworkByDate,
          background: summary.decorativeArtworkFiles,
          entryScripts: summary.entryScripts,
          stylesheets: summary.stylesheets,
          content,
        };
      }
    }
    const dates = Object.fromEntries(
      (fixtures.expectations.touchReview?.cases ?? []).map((item) => [item.key, item.date]),
    );
    dates.long = dates.song;
    if (!dates?.long || !dates?.song) throw fail("touch-fixture-contract-missing");
    report.fixtureProvenance = {
      synthetic: fixtures.manifest.synthetic,
      unchangedRuntimeInputs: fixtures.manifest.runtimeInputsUnchanged,
    };
    server = await startArtifactServer({ variants: fixtures.variants });
    const origin = new URL(server.origin);
    if (
      origin.hostname !== "127.0.0.1" ||
      origin.protocol !== "http:" ||
      !origin.port ||
      origin.port === "5173"
    )
      throw fail("loopback-server-contract");
    const matrix = [];
    if (GAP_GROUPS.includes(only) && mountOnly !== "subdirectory")
      matrix.push({
        group: only,
        size: SIZES[orientation ?? "portrait"],
        reduced: motionOnly !== "normal",
        orientation: orientation ?? "portrait",
        mount: "root",
      });
    if (only === "history-motion" && mountOnly !== "subdirectory" && motionOnly !== "reduced")
      matrix.push({
        group: "history-motion",
        size: SIZES[orientation ?? "portrait"],
        reduced: false,
        orientation: orientation ?? "portrait",
        mount: "root",
      });
    for (const [name, size] of Object.entries(SIZES))
      for (const reduced of [false, true])
        for (const group of GROUPS) {
          if (
            (orientation && name !== orientation) ||
            (motionOnly && (reduced ? "reduced" : "normal") !== motionOnly) ||
            (only && group !== only) ||
            mountOnly === "subdirectory"
          )
            continue;
          matrix.push({ group, size, reduced, orientation: name, mount: "root" });
        }
    if ((!mountOnly || mountOnly === "subdirectory") && (!only || only === "gestures"))
      matrix.push({
        group: "gestures",
        size: SIZES.landscape,
        reduced: true,
        orientation: "landscape",
        mount: "subdirectory",
      });
    if (!matrix.length) throw fail("empty-case-selection");
    for (const entry of matrix) {
      const result = {
        id: `${entry.group}-${entry.orientation}-${entry.reduced ? "reduced" : "normal"}-${entry.mount}`,
        ...entry,
        checks: [],
        holds: [],
        network: [],
        viewports: [],
        pass: false,
      };
      report.cases.push(result);
      let c, transport;
      try {
        if ((await sourceState()).token !== before.token) throw fail("runtime-changed-before-case");
        const initialVariant =
          entry.group === "artwork-variants" ? extended.artwork.variant : "baseline";
        server.setVariant(initialVariant);
        server.setMount(entry.mount === "root" ? "/" : "/artifact-check/");
        const profile = await mkdtemp(join(temporary, "profile-"));
        browser = await launch(profile);
        if (entry.group === "artwork-variants")
          transport = artworkTransport(browser, server.origin, m);
        const version = await browser.cdp.send("Browser.getVersion");
        report.browser = /^Chrome\/[\d.]+$/.test(version.product) ? version.product : "chromium";
        c = augment(
          await page(browser, {
            origin: server.origin,
            mount: entry.mount === "root" ? "/" : "/artifact-check/",
            size: entry.size,
            manifest: m,
            result,
            instrumentDocument: false,
          }),
          result,
          m,
        );
        if (["rollback-access", "schedule-catchup"].includes(entry.group)) {
          const rollback = entry.group === "rollback-access";
          const instant = rollback ? `${m.year}-11-30T12:00:00Z` : `${m.year}-12-05T12:00:00Z`;
          const seed = {
            schemaVersion: 2,
            editionId: m.editionId,
            unwrappedDates: [dates.song, dates.album],
            openedDates: [dates.album],
          };
          const legacySeed = {
            schemaVersion: 1,
            editionId: m.editionId,
            openedDates: [dates.live],
          };
          await c.send("Page.addScriptToEvaluateOnNewDocument", {
            source: `(()=>{const NativeDate=Date;window.__t050NativeDate=NativeDate;const now=NativeDate.parse(${q(instant)});window.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};${rollback ? `localStorage.setItem(${q(m.key)},${q(q(seed))});localStorage.setItem(${q(m.legacyKey)},${q(q(legacySeed))});` : ""}})();`,
          });
          result.clockFixture = "Date-only-synthetic-UTC-with-explicit-focus-events";
          result.storageFixture = rollback ? "initial-synthetic-v2-and-legacy-history" : "empty";
          if (rollback) c.permitArtwork(dates.song, dates.album, dates.live);
        }
        await c.motion(entry.reduced);
        await c.load();
        await c.ready();
        await assertArtifact(c, m, initialVariant);
        await c.viewport("initial");
        await runners[entry.group](c, m, dates, entry.size, entry.reduced, {
          ...extended,
          server,
          transport,
        });
        await c.clean();
        result.pass = true;
      } catch (error) {
        result.checks.push({ category: category(error.category ?? error.message), pass: false });
        if (c) {
          try {
            result.failureState = await c.evaluate(
              "({pose:document.querySelector('.record-scene')?.dataset.pose,selected:['left','right'].filter(side=>document.querySelector('[data-record-panel=\"'+side+'\"]')?.dataset.active==='true'),finiteRunning:document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getComputedTiming().iterations!==Infinity).length})",
            );
          } catch {
            /* Diagnostics cannot replace the original failure. */
          }
        }
      } finally {
        if (transport) {
          try {
            await transport.close();
          } catch {
            result.pass = false;
            result.checks.push({ category: "artwork-transport-cleanup-failed", pass: false });
          }
        }
        if (c) {
          try {
            await c.clean();
          } catch {
            result.pass = false;
          }
          try {
            await c.close();
          } catch {
            result.pass = false;
            result.checks.push({ category: "page-cleanup-failed", pass: false });
          }
        }
        if (browser) {
          browser.cdp.socket.close();
          await browser.stop();
          browser = null;
        }
        result.passedChecks = result.checks.filter((check) => check.pass).length;
        result.failures = result.checks
          .filter((check) => !check.pass)
          .map((check) => check.category);
      }
    }
  } catch (error) {
    report.failure = category(error.category ?? error.message);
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
    report.cases.length > 0 &&
    report.cases.every((c) => c.pass && c.checks.every((x) => x.pass)) &&
    report.cleanup.every((c) => c.pass);
  let previous;
  try {
    previous = JSON.parse(await readFile(EVIDENCE, "utf8"));
  } catch {
    /* First run. */
  }
  report.priorAttempts = previous
    ? [...(previous.priorAttempts ?? []).map(safeAttempt), safeAttempt(previous)]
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
          !["--serial-slot", "--runtime-frozen"].includes(arg) &&
          !/^--(?:only|orientation|motion|mount)=[a-z-]+$/.test(arg),
      )
    )
      throw fail("invalid-cli-arguments");
    const value = (key) => args.find((arg) => arg.startsWith(`--${key}=`))?.slice(key.length + 3);
    const report = await verifyTouchArtifact({
      serialSlot: args.includes("--serial-slot"),
      runtimeFrozen: args.includes("--runtime-frozen"),
      only: value("only"),
      orientation: value("orientation"),
      motion: value("motion"),
      mount: value("mount"),
    });
    console.log(
      JSON.stringify({
        ...safeAttempt(report),
        failure: report.failure,
        browser: report.browser,
        cleanup: report.cleanup,
      }),
    );
    process.exitCode = report.pass ? 0 : 1;
  } catch (error) {
    console.log(
      JSON.stringify({ pass: false, category: category(error.category ?? error.message) }),
    );
    process.exitCode = 1;
  }
}
