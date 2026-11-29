// Supplementary CDP checks against local synthetic HTML. No server/dependencies.
// Same Node-built-in pipe approach as ../record-material-study/verify-panel-travel.mjs.
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readinessControl, verifyTurntable } from "./verify-turntable.mjs";
import { verifyStagedHandling, verifyOwnedHeldScroll } from "./verify-staged-handling.mjs";
import { verifyRecordTap } from "./verify-record-tap.mjs";
import { verifyOutsideReturn } from "./verify-outside-return.mjs";
import { verifySkipControls } from "./verify-skip-controls.mjs";
import { verifyQuietUI } from "./verify-quiet-ui.mjs";
import { verifySwipeOnly } from "./verify-swipe-only.mjs";
import {
  verifyScroll,
  verifyContinuity,
  verifyEntry,
  frameControl,
} from "./verify-turntable-motion.mjs";

if (!process.env.CHROME_BIN) throw new Error("Set CHROME_BIN to an existing Chromium executable.");
const directory = fileURLToPath(new URL(".", import.meta.url));
const output = process.env.STUDY_OUTPUT ?? join(directory, "evidence/s03-proportions");
const group = process.env.STUDY_GROUP ?? "all";
if (
  ![
    "all",
    "static",
    "inherited",
    "staged",
    "staged-owned",
    "tap",
    "close",
    "skip",
    "quiet-baseline",
    "quiet-presentation",
    "quiet",
    "swipe",
    "swipe-diagnostic",
    "scroll",
    "continuity",
    "lifecycle",
    "motion",
    "entry",
  ].includes(group)
)
  throw new Error("Unknown study scenario group");
const studyURL = process.env.STUDY_URL ?? pathToFileURL(join(directory, "index.html")).href;
await mkdir(output, { recursive: true });
const profile = await mkdtemp("/tmp/opencode/record-pickup-chrome-");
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
let buffer = "";
const pending = new Map();
const consoleCounts = { warnings: 0, errors: 0, exceptions: 0 };
const retiredSourceRequests = { photo2: 0 };
browser.stdio[4].on("data", (data) => {
  buffer += data;
  let end;
  while ((end = buffer.indexOf("\0")) >= 0) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (
      message.method === "Network.requestWillBeSent" &&
      new URL(message.params.request.url).pathname.includes("photo-2")
    )
      retiredSourceRequests.photo2 += 1;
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
      if (message.error) callback.reject(new Error(`Browser command failed: ${callback.method}`));
      else callback.resolve(message.result);
    }
  }
});
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject, method });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  });
}
const report = {
  revision:
    process.env.STUDY_REVISION ??
    "S03.4 / photo1-r1 sole source over swipe-r1 / quiet-r1 / tap-r1 / staged-r1 / scroll-r2-v3-accepted",
  group,
  mode: studyURL.startsWith("file:") ? "direct-file" : "existing static server",
  environment: "Supplementary Chromium, local study HTML and artwork; not physical Safari",
  touchHarness:
    "Unique raw-CDP contact IDs; delivered final move and zero-active end/cancel acknowledgements; nonpreventing main-thread touchmove observer avoids this Chromium build's delayed contact leakage",
  checks: [],
  viewports: [],
  captures: [],
  consoleCounts,
  retiredSourceRequests,
};
let passed = false;
try {
  report.browser = (await send("Browser.getVersion")).product;
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  // Validate browser-delivered contacts, not merely CDP command completion.
  // The observer below never cancels an event. Its non-passive move registration
  // keeps this Chromium build from delivering a queued move after contact end.
  let nextTouchID = 0;
  const activeTouchIDs = new Map();
  let finalTouchMove;
  const command = async (method, params) => {
    if (method !== "Input.dispatchTouchEvent") return send(method, params, sessionId);
    const ending = ["touchEnd", "touchCancel"].includes(params.type);
    if (ending && finalTouchMove) {
      const moved = await send(
        "Runtime.evaluate",
        {
          expression: `new Promise((resolve,reject)=>{const deadline=performance.now()+4500;const poll=()=>{if(${JSON.stringify(finalTouchMove)}.every(p=>window.touchDelivery.events.some(e=>e.type==='touchmove'&&e.points.some(t=>t.id===p.id&&Math.abs(t.x-p.x)<.1&&Math.abs(t.y-p.y)<.1))))resolve(true);else if(performance.now()>deadline)reject(new Error('Final touch move not delivered'));else requestAnimationFrame(poll)};poll()})`,
          awaitPromise: true,
          returnByValue: true,
        },
        sessionId,
      );
      if (moved.exceptionDetails) {
        report.touchDelivery = (
          await send(
            "Runtime.evaluate",
            { expression: "window.touchDelivery", returnByValue: true },
            sessionId,
          )
        ).result.value;
        throw new Error("Final touch move not delivered");
      }
    }
    const touchPoints = params.touchPoints.map((point, index) => {
      const sourceID = point.id ?? index;
      if (!activeTouchIDs.has(sourceID)) activeTouchIDs.set(sourceID, ++nextTouchID);
      return { ...point, id: activeTouchIDs.get(sourceID) };
    });
    const eventType = {
      touchStart: "touchstart",
      touchEnd: "touchend",
      touchCancel: "touchcancel",
    }[params.type];
    const ids = ending ? [...activeTouchIDs.values()] : touchPoints.map((point) => point.id);
    const before = eventType
      ? (
          await send(
            "Runtime.evaluate",
            { expression: `window.touchDelivery?.sequence??0`, returnByValue: true },
            sessionId,
          )
        ).result.value
      : 0;
    const result = await send(method, { ...params, touchPoints }, sessionId);
    if (params.type === "touchMove") finalTouchMove = touchPoints;
    if (eventType) {
      const ack = await send(
        "Runtime.evaluate",
        {
          expression: `new Promise((resolve,reject)=>{const deadline=performance.now()+4500;const poll=()=>{if(${JSON.stringify(ids)}.every(id=>window.touchDelivery?.events.some(e=>e.sequence>${before}&&e.type===${JSON.stringify(eventType)}&&e.ids.includes(id)))&&${ending ? "window.touchDelivery.active.length===0" : `JSON.stringify([...window.touchDelivery.active].sort())===JSON.stringify(${JSON.stringify(ids)}.sort())`})resolve(true);else if(performance.now()>deadline)reject(new Error('Touch delivery not acknowledged'));else requestAnimationFrame(poll)};poll()})`,
          awaitPromise: true,
          returnByValue: true,
        },
        sessionId,
      );
      if (ack.exceptionDetails) {
        report.touchDelivery = (
          await send(
            "Runtime.evaluate",
            { expression: "window.touchDelivery", returnByValue: true },
            sessionId,
          )
        ).result.value;
        throw new Error("Touch delivery active-contact mismatch");
      }
    }
    if (ending) {
      activeTouchIDs.clear();
      finalTouchMove = undefined;
    }
    return result;
  };
  await command("Page.enable");
  await command("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.touchDelivery={sequence:0,events:[],active:[]};['touchstart','touchmove','touchend','touchcancel'].forEach(type=>document.addEventListener(type,e=>{if(!e.isTrusted)return;const delivery=window.touchDelivery;delivery.active=[...e.touches].map(t=>t.identifier);delivery.events.push({sequence:++delivery.sequence,type,ids:[...e.changedTouches].map(t=>t.identifier),points:[...e.changedTouches].map(t=>({id:t.identifier,x:t.clientX,y:t.clientY})),active:delivery.active});if(delivery.events.length>32)delivery.events.shift()},{capture:true,passive:type!=='touchmove'}));`,
  });
  await command("Page.addScriptToEvaluateOnNewDocument", { source: readinessControl });
  await command("Page.addScriptToEvaluateOnNewDocument", { source: frameControl });
  await command("Runtime.enable");
  await command("Log.enable");
  await command("Network.enable");
  await command("Emulation.setTouchEmulationEnabled", { enabled: true });
  const evaluate = async (expression) => {
    const response = await command("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (response.exceptionDetails) {
      report.evaluationError = response.exceptionDetails.exception?.className ?? "EvaluationError";
      const state = await command("Runtime.evaluate", {
        expression: `JSON.stringify({stage:document.querySelector('.held')?.dataset.stage,fit:document.querySelector('.held')?.dataset.fit,animations:document.getAnimations().map(a=>({state:a.playState,time:a.currentTime,timing:a.effect?.getComputedTiming(),target:a.effect?.target?.className})),scrollY})`,
        returnByValue: true,
      });
      report.evaluationState = state.result.value;
      report.pathDiagnostic = (
        await command("Runtime.evaluate", {
          expression: `JSON.stringify({...document.querySelector('.held')?.dataset})`,
          returnByValue: true,
        })
      ).result.value;
      throw new Error("Synthetic evaluation failed");
    }
    return response.result.value;
  };
  const check = async (name, expression) => {
    const passed = (await evaluate(expression)) === true;
    report.checks.push({ name, passed });
    if (!passed) {
      report.diagnostic = await evaluate(
        `({heldHidden:held.hidden, heldData:{...held.dataset},pose:pose(),boxTop:box.scrollTop,savedTop:window.savedTop,identityPreserved:study()?.querySelector('.jacket')===window.identity,one:one(),jackets:document.querySelectorAll('.jacket').length,shells:document.querySelectorAll('.travel-shell').length,reading:[...document.querySelectorAll('.held .inside-copy')].map(p=>({bounds:rect(p),scrollTop:p.scrollTop,scrollHeight:p.scrollHeight,clientHeight:p.clientHeight,last:p.lastElementChild?rect(p.lastElementChild):null})),motion:typeof backgroundPose==='function'?{before:window.before,current:backgroundPose()}:undefined})`,
      );
      report.turntableDiagnostic = await evaluate(
        `({state:document.querySelector('[data-turntable]')?.dataset.state,shared:document.querySelector('[data-turntable]')?.dataset.shared,loadingGeometry:window.loadingGeometry,retryGeometry:window.retryGeometry,currentGeometry:window.feedbackGeometry?.(),retry:[...document.querySelectorAll('[data-photo-retry],[data-background-retry]')].map(e=>({hidden:e.hidden,bounds:e.getBoundingClientRect().toJSON()})),layout:[innerWidth,innerHeight]})`,
      );
      if (["swipe", "swipe-diagnostic"].includes(group)) {
        report.swipeEvents = await evaluate(`window.swipeEvents`);
        if (process.env.STUDY_CANDIDATE_TRACE === "1")
          report.swipeCandidateTrace = await evaluate(`window.swipeCandidateTrace`);
      }
      throw new Error("Check failed");
    }
  };
  const wait = (expression) =>
    evaluate(
      `new Promise((resolve,reject)=>{const deadline=performance.now()+4500; function frame(){if(${expression})resolve(true); else if(performance.now()>deadline)reject(new Error('Condition not reached'));else requestAnimationFrame(frame);}frame();})`,
    );
  const painted = () =>
    evaluate(`new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))`);
  const viewport = (width, height) =>
    command("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: true,
    });
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const settled = () =>
    wait(
      `!held.dataset.route && !study()?.dataset.folding && !study()?.dataset.unwrapping && !study()?.dataset.travelling`,
    );
  const returned = () => wait("held.hidden");
  const recordViewport = async () => {
    report.viewports.push(
      await evaluate(
        `({layout:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],scale:visualViewport.scale,density:devicePixelRatio,kind:'target CSS layout'})`,
      ),
    );
  };
  const capture = async (name) => {
    const { data } = await command("Page.captureScreenshot", { format: "png" });
    await writeFile(join(output, name), Buffer.from(data, "base64"));
    report.captures.push({
      name,
      ...(await evaluate(
        `({sceneRevision:window.turntableStudyConfig.revision,sourceRevision:'photo1-r1',handlingRevision:held.dataset.handlingRevision,inputRevision:held.dataset.inputRevision,stage:held.dataset.stage,pathBounds:held.dataset.pathBounds,fit:held.dataset.fit,slotSize:getComputedStyle(document.documentElement).getPropertyValue('--slot-size'),backgroundFilter:getComputedStyle(document.querySelector('[data-turntable]')).filter,source:window.turntableStudyConfig.record.id,readiness:document.querySelector('[data-turntable]').dataset.state,angle:document.querySelector('[data-angle-readout]').textContent,scrollY,layout:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],viewportKind:[540,280].includes(innerHeight)?'reduced-height proxy, not Safari controls':'target CSS layout',scale:visualViewport.scale,density:devicePixelRatio,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches})`,
      )),
    });
  };
  const tap = async (selector) => {
    const point = await evaluate(
      `(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(e.matches('[data-return]')){const point=outsidePoint();if(!point)throw new Error('No reachable backdrop');return point;}const before=e.getBoundingClientRect(),x=before.x+before.width/2,y=before.y+before.height/2;if(e.matches('.slot-tap')&&document.elementFromPoint(x,y)===e)return {x,y};e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`,
    );
    await painted();
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  // Explicit interrupted-travel checks only. Ordinary taps keep their unpaused path.
  const controlledTravelContact = async (selector, destination) => {
    const outside = selector === "[data-return]";
    if (!outside && ![".held .left-copy", ".held .right-copy"].includes(selector))
      throw new Error("Unsupported controlled-travel target");
    await check(
      `Controlled ${destination}: interrupted contact requires active panel travel`,
      `study()?.dataset.travelling===${JSON.stringify(destination)}&&study().querySelector('.object-position').getAnimations().some(a=>a.playState==='running')`,
    );
    await evaluate(`
      window.controlledTravel=study().querySelector('.object-position').getAnimations().find(a=>a.playState==='running');
      controlledTravel.pause();controlledTravel.currentTime=controlledTravel.effect.getComputedTiming().duration*.5;
      window.controlledContact=[];
      window.controlledTarget=document.querySelector(${JSON.stringify(selector)});
      window.observeControlledContact=e=>{
        const p=e.changedTouches?.[0]??e,t=e.target;
        controlledContact.push({type:e.type,trusted:e.isTrusted,detail:e.detail??0,
          travel:study()?.dataset.travelling??'',animation:controlledTravel.playState,
          target:t.closest?.('[data-return]')?'return':t.closest?.('.inside-copy')&&!t.closest('button,label,a,input,summary')?'reading':'other',
          hit:document.elementFromPoint(p.clientX,p.clientY)===t,
          requestedTarget:controlledTarget.contains(t),
          x:p.clientX,y:p.clientY,width:innerWidth,height:innerHeight,scale:visualViewport.scale,
          active:e.touches?.length??null});
      };
      ['pointerdown','touchend','click'].forEach(type=>document.addEventListener(type,observeControlledContact,{capture:true,passive:true}));
    `);
    try {
      await painted();
      const point = await evaluate(`(()=>{
        if(study().dataset.travelling!==${JSON.stringify(destination)}||controlledTravel.playState!=='paused')throw new Error('Travel expired before contact');
        const e=document.querySelector(${JSON.stringify(selector)});
        if(${outside}){const p=outsidePoint();if(p&&document.elementFromPoint(p.x,p.y)===e)return p;}
        else {
          const r=e.getBoundingClientRect(),left=Math.max(29,r.left+2),right=Math.min(innerWidth-29,r.right-2),top=Math.max(24,r.top+2),bottom=Math.min(innerHeight-24,r.bottom-2);
          for(const fy of [.5,.25,.75])for(const fx of [.5,.25,.75]){
            const x=left+(right-left)*fx,y=top+(bottom-top)*fy,t=document.elementFromPoint(x,y);
            if(left<right&&top<bottom&&e.contains(t)&&!t.closest('button,label,a,input,summary'))return {x,y};
          }
        }
        throw new Error('No visible controlled-travel target');
      })()`);
      await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
      await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      if (outside)
        await wait(
          `controlledContact.some(e=>e.type==='click'&&e.trusted&&e.target==='return'&&e.detail>0&&e.travel===${JSON.stringify(destination)}&&e.animation==='paused'&&e.hit&&e.requestedTarget)`,
        );
      await check(
        `Controlled ${destination}: trusted ${outside ? "outside return" : "reading"} contact reaches active paused travel`,
        `(()=>{const events=controlledContact,down=events.find(e=>e.type==='pointerdown');return !!down&&down.trusted&&down.hit&&down.requestedTarget&&down.travel===${JSON.stringify(destination)}&&down.animation==='paused'&&down.target===${JSON.stringify(outside ? "return" : "reading")}&&down.x>=0&&down.x<down.width&&down.y>=0&&down.y<down.height&&down.scale===1&&events.some(e=>e.type==='touchend'&&e.trusted&&e.active===0)&&${outside ? `events.some(e=>e.type==='click'&&e.trusted&&e.target==='return'&&e.detail>0&&e.travel===${JSON.stringify(destination)}&&e.animation==='paused'&&e.hit&&e.requestedTarget)` : "true"};})()`,
      );
    } finally {
      (report.controlledContacts ??= []).push({
        selector,
        destination,
        events: await evaluate("controlledContact"),
      });
      await evaluate(
        `['pointerdown','touchend','click'].forEach(type=>document.removeEventListener(type,observeControlledContact,true))`,
      );
    }
  };
  const path = async (point, dx, dy) => {
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
    for (let n = 1; n <= 4; n++) {
      const target = { x: point.x + (dx * n) / 4, y: point.y + (dy * n) / 4 };
      await command("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [target] });
      await painted();
    }
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await painted();
  };
  const inspect = async (date) => {
    await evaluate(
      `window.pickTarget='[data-date="${date}"] .slot-tap';box.scrollTop += document.querySelector('[data-date="${date}"].slot').getBoundingClientRect().top-Math.min(innerHeight-210,document.querySelector('[data-turntable-controls]').offsetHeight+48)`,
    );
    await painted();
    await wait(
      `document.querySelectorAll('.slot-anchor').length===10 && [...document.querySelectorAll('.slot-anchor')].every(e=>e.getAnimations().length===0)`,
    );
  };
  // Real touch navigation only; no hidden label or material-controller shortcut.
  const swipePanel = async (destination) => {
    const source = await evaluate(`pose()`);
    if (source === destination) return tap(`.held .${source === "right" ? "right" : "left"}-copy`);
    const selector = `.held .${source === "right" ? "right" : "left"}-copy`;
    await evaluate(
      `document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`,
    );
    await painted();
    const point = await evaluate(
      `(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width*${source === "right" ? 0.35 : 0.65},y:Math.max(45,Math.min(innerHeight-45,r.y+r.height*.5))}})()`,
    );
    await path(point, source === "right" ? 80 : -80, 0);
    await painted();
  };
  const pickup = () => evaluate(`document.querySelector(pickTarget).click()`);
  const pick = async (date) => {
    await inspect(date);
    await tap(`[data-date="${date}"] .slot-tap`);
    await settled();
  };
  await viewport(375, 667);
  await command("Page.navigate", { url: studyURL });
  await evaluate(
    `new Promise(resolve=>document.readyState==='complete'?resolve():addEventListener('load',resolve,{once:true}))`,
  );
  await evaluate(`
    window.box=document.scrollingElement;window.held=document.querySelector('.held');
    window.study=()=>document.querySelector('.held-mount .study');
    window.pose=()=>study()?.querySelector('[data-pose]:checked').dataset.pose;
    window.rect=e=>e.getBoundingClientRect().toJSON();
    window.jackets=[...document.querySelectorAll('.jacket')];
    window.one=()=>document.querySelectorAll('.jacket').length===10 && jackets.every(j=>j.isConnected) && document.querySelectorAll('.held .jacket').length===(held.hidden?0:1) && document.querySelectorAll('[data-away] .jacket').length===0;
    window.connected=()=>{const l=study().querySelector('.front-inner').getBoundingClientRect(),r=study().querySelector('.back-inner').getBoundingClientRect();return Math.abs(l.right-r.left)<1&&Math.abs(l.top-r.top)<1&&Math.abs(l.width-study().querySelector('.object-position').offsetWidth)<1;};
    window.targets=()=>[...document.querySelectorAll(held.hidden?'.slot-tap':'.held button, .held label, .held summary, [data-return]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44;});
    window.outsidePoint=()=>{for(let y=24;y<innerHeight-22;y+=44){for(const x of [24,innerWidth-24,innerWidth/2]){if([-21,0,21].every(dx=>[-21,0,21].every(dy=>document.elementFromPoint(x+dx,y+dy)?.matches('[data-return]'))))return {x,y};}}return null;};
  `);
  await evaluate(`document.fonts.ready`);
  await wait(
    `[...document.querySelectorAll('.album-cover')].every(e=>e.complete&&e.naturalWidth>=1000)`,
  );
  if (["all", "static"].includes(group))
    await verifyTurntable({
      check,
      evaluate,
      wait,
      click,
      painted,
      viewport,
      recordViewport,
      capture,
      pick,
      returned,
    });
  const motionHarness = {
    check,
    evaluate,
    wait,
    click,
    painted,
    viewport,
    recordViewport,
    capture,
    pick,
    inspect,
    settled,
    returned,
    command,
    path,
    tap,
    controlledTravelContact,
    recordTapObservations: (report.recordTapScroll ??= []),
    readinessGeometry: (report.readinessGeometry ??= []),
    swipePanel,
  };
  if (["all", "scroll", "motion"].includes(group)) await verifyScroll(motionHarness);
  if (["quiet-baseline", "quiet-presentation", "quiet"].includes(group))
    report.quietObservations = await verifyQuietUI(motionHarness, group === "quiet-baseline");
  if (["all", "swipe", "swipe-diagnostic"].includes(group))
    await verifySwipeOnly({ ...motionHarness, diagnosticOnly: group === "swipe-diagnostic" });
  if (["all", "skip", "quiet"].includes(group)) await verifySkipControls(motionHarness);
  if (["all", "close", "skip", "quiet"].includes(group)) await verifyOutsideReturn(motionHarness);
  if (["all", "tap", "close", "skip", "quiet"].includes(group))
    await verifyRecordTap(motionHarness);
  if (["all", "staged"].includes(group)) await verifyStagedHandling(motionHarness);
  if (["all", "staged", "staged-owned"].includes(group)) {
    report.ownedHeldScroll = {};
    await verifyOwnedHeldScroll({ ...motionHarness, observations: report.ownedHeldScroll });
  }
  if (["all", "continuity", "motion"].includes(group)) await verifyContinuity(motionHarness);
  if (group === "lifecycle") await verifyContinuity({ ...motionHarness, lifecycleOnly: true });
  if (["all", "inherited"].includes(group)) {
    await wait(`document.querySelector('[data-turntable]').dataset.shared==='ready'`);
    await check(
      "Ten distinct real album covers load locally at high resolution, initially unwrapped",
      `one()&&new Set([...document.querySelectorAll('.album-cover')].map(e=>e.src)).size===10&&[...document.querySelectorAll('.album-cover')].every(e=>e.naturalWidth>=1000&&e.naturalHeight>=1000&&getComputedStyle(e).objectFit==='contain')&&[...document.querySelectorAll('.study')].every(e=>e.querySelector('[data-pose="closed"]').checked)&&!document.body.textContent.includes('Winter Study')`,
    );
    await check(
      "Floating collection has no crafted crate; custom date typography and prepared player load",
      `getComputedStyle(document.querySelector('.box-shell')).borderLeftWidth==='0px'&&!document.querySelector('.box-lip')&&document.fonts.check('700 35px "Barlow Condensed"')&&getComputedStyle(document.querySelector('.slot-label')).justifyContent==='center'&&document.querySelector('[data-turntable]').dataset.shared==='ready'`,
    );
    await check(
      "Artwork stays sharp without grain or tint overlays",
      `[...document.querySelectorAll('.front-outer')].every(e=>getComputedStyle(e,'::after').display==='none'&&getComputedStyle(e,'::before').display==='none')&&[...document.querySelectorAll('.album-cover')].every(e=>getComputedStyle(e).filter==='none')`,
    );
    await capture("box-375x667.png");
    await pick("05");
    await check(
      "First album cover paints above its generic fallback",
      `(()=>{const image=study().querySelector('.album-cover');return !image.hidden&&getComputedStyle(image).display!=='none'&&Number(getComputedStyle(image).zIndex)>Number(getComputedStyle(study().querySelector('.cover-fallback')).zIndex);})()`,
    );
    await capture("air-375x667.png");
    await tap("[data-return]");
    await returned();
    await pick("06");
    await capture("album-375x667.png");
    await tap("[data-return]");
    await returned();
    await viewport(667, 375);
    await evaluate(`box.scrollTop=0`);
    await painted();
    await capture("box-667x375.png");
    await viewport(375, 667);
    await painted();
    const browsePoint = await evaluate(`({x:innerWidth/2,y:innerHeight*.7})`);
    await path(browsePoint, 0, -100);
    await check(
      "Native touch browsing scrolls the page, lifts automatically, and never picks up",
      `box.scrollTop>0&&held.hidden&&document.querySelectorAll('[data-lifted]').length===1&&document.querySelector('.box-scroll').scrollTop===0`,
    );
    for (const [width, height] of [
      [375, 667],
      [667, 375],
      [375, 540],
      [667, 280],
    ]) {
      const label = `${width}x${height}`;
      await viewport(width, height);
      await painted();
      await click("[data-reset-box]");
      report.viewports.push(
        await evaluate(
          `({layout:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],scale:visualViewport.scale,density:devicePixelRatio,kind:'${height === 540 || height === 280 ? "reduced-height proxy, not Safari controls" : "target CSS layout"}'})`,
        ),
      );
      await evaluate(
        `window.beforeSlots=[...document.querySelectorAll('.slot')].map(e=>e.offsetTop);window.beforeHeight=box.scrollHeight`,
      );
      await inspect("07");
      await check(
        `${label}: automatic modest lift, fixed neighbors, no click-focus UI or separate pickup`,
        `document.querySelectorAll('[data-lifted]').length===1 && beforeSlots.every((v,i)=>v===document.querySelectorAll('.slot')[i].offsetTop) && beforeHeight===box.scrollHeight && !document.querySelector('[data-pickup], [data-inspected]') && [...document.querySelectorAll('.divider')].every(e=>getComputedStyle(e).outlineStyle==='none')`,
      );
      await check(
        `${label}: full-width page box, square covers contained by dated sleeves and readable month labels`,
        `getComputedStyle(document.querySelector('.box-scroll')).overflowY==='visible'&&rect(document.querySelector('.box-shell')).width===innerWidth&&[...document.querySelectorAll('.slot')].every(s=>{const d=rect(s.querySelector('.divider')),a=rect(s.querySelector('.front-outer')),l=rect(s.querySelector('.slot-label')),m=s.querySelector('.slot-label span');return Math.abs(a.width-a.height)<1&&a.width/d.width>.89&&a.width/d.width<.97&&Math.min(a.left-d.left,d.right-a.right,a.top-d.top,d.bottom-a.bottom)>=0&&l.bottom<=d.top+2&&l.top<d.top&&parseFloat(getComputedStyle(m).fontSize)>=13&&/^\\d{2}DEC$/.test(s.querySelector('.slot-label').textContent);})`,
      );
      await check(
        `${label}: orientation keeps the intended viewport and normal zoom`,
        `innerWidth===${width}&&innerHeight===${height}&&visualViewport.scale===1&&document.documentElement.scrollWidth===innerWidth`,
      );
      await evaluate(
        `window.savedTop=box.scrollTop;window.identity=document.querySelector('[data-date="07"].slot .jacket')`,
      );
      await tap('[data-date="07"] .slot-tap');
      await check(
        `${label}: one same jacket and recognizable gap during pickup`,
        `one()&&study().querySelector('.jacket')===identity&&document.querySelector('[data-date="07"].slot').hasAttribute('data-away')&&box.scrollTop===savedTop&&pose()==='wrapped'`,
      );
      await settled();
      await evaluate(`window.savedTop=box.scrollTop`);
      await check(
        `${label}: wrapped hold, targets and reachable surrounding veil return`,
        `pose()==='wrapped'&&targets()&&outsidePoint()!==null&&!document.querySelector('button[data-return]')&&one()`,
      );
      await click(".held .scene-window");
      await check(
        `${label}: wrapper activation does not unwrap or return through the veil`,
        `!held.hidden&&!held.hasAttribute('data-returning')&&pose()==='wrapped'`,
      );
      await path(await evaluate(`outsidePoint()`), 95, 0);
      await check(
        `${label}: dragging on the veil cannot become a return tap or scroll the source`,
        `!held.hidden&&!held.hasAttribute('data-returning')&&box.scrollTop===savedTop`,
      );
      await tap("[data-return]");
      await returned();
      await check(
        `${label}: wrapped return to same visible selected slot`,
        `one()&&rect(document.querySelector('[data-date="07"] .slot-label')).top>=0&&rect(document.querySelector('[data-date="07"] .slot-label')).bottom<=innerHeight&&document.querySelector('[data-date="07"].slot .jacket')===identity&&document.querySelector('[data-date="07"] [data-pose="wrapped"]').checked`,
      );
      await pick("09");
      await tap(".held .jacket");
      await settled();
      await tap(".held .jacket");
      await settled();
      await check(
        `${label}: accepted left-first fold and connected reading`,
        `pose()==='open'&&connected()&&targets()`,
      );
      await evaluate(`study().querySelector('.left-copy').scrollIntoView({block:'center'})`);
      await painted();
      const point = await evaluate(
        `(()=>{const r=rect(study().querySelector('.left-copy'));return {x:r.x+r.width*.5,y:Math.min(innerHeight-25,r.y+r.height*.7)};})()`,
      );
      await path(point, 0, -78);
      await check(
        `${label}: native vertical reading`,
        `study().querySelector('.left-copy').scrollTop>0&&pose()==='open'`,
      );
      await evaluate(
        `study().querySelector('.left-copy').scrollTop=86;window.savedLeft=study().querySelector('.left-copy').scrollTop`,
      );
      await swipePanel("right");
      await settled();
      await evaluate(
        `study().querySelector('.right-copy').scrollTop=191;window.savedRight=study().querySelector('.right-copy').scrollTop`,
      );
      await swipePanel("open");
      await settled();
      await swipePanel("right");
      await settled();
      await check(
        `${label}: both retained offsets and full-size travel`,
        `connected()&&study().querySelector('.left-copy').scrollTop===savedLeft&&study().querySelector('.right-copy').scrollTop===savedRight`,
      );
      await evaluate(
        `(()=>{const p=study().querySelector('.right-copy');p.scrollIntoView({block:'center'});p.scrollTop=p.scrollHeight;const end=rect(p.querySelector('.sample-credit:last-child'));document.querySelector('.held-scroll').scrollTop+=Math.max(0,end.bottom-innerHeight+12);})()`,
      );
      await painted();
      await check(
        `${label}: long/unbroken text contained and final passage reachable`,
        `(()=>{const p=study().querySelector('.right-copy'),last=p.querySelector('.sample-credit:last-child'),r=rect(p),end=last&&rect(last);return !!last&&last.textContent.includes('AnEntirelySyntheticUnbrokenWinterListeningRoomReferenceForSmallScreenWrapping')&&p.scrollHeight>p.clientHeight&&p.scrollTop>0&&Math.abs(p.scrollTop-(p.scrollHeight-p.clientHeight))<=1&&p.scrollWidth<=p.clientWidth+1&&end.top>=r.top-1&&end.bottom<=r.bottom+1&&end.top>=0&&end.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&targets();})()`,
      );
      if (height === 667 || height === 375) await capture(`reading-${label}.png`);
      await tap("[data-return]");
      await check(
        `${label}: veil return from right gathers leaves with reachable repeat-tap skip`,
        `held.dataset.returning!==undefined&&study().dataset.folding==='closed'&&outsidePoint()!==null`,
      );
      await returned();
      await check(
        `${label}: earned unwrapping retained in dated slot`,
        `one()&&document.querySelector('[data-date="09"] [data-pose="closed"]').checked`,
      );
      await pick("09");
      await check(`${label}: revisiting starts unwrapped and closed`, `pose()==='closed'`);
      await tap(".held .jacket");
      await settled();
      await tap("[data-return]");
      await returned();
      await check(
        `${label}: left return and one usable box`,
        `one()&&document.querySelector('[data-date="09"] [data-pose="closed"]').checked`,
      );
      await pick("06");
      await check(`${label}: seeded already-unwrapped sample`, `pose()==='closed'`);
      await tap("[data-return]");
      await returned();
    }
    await viewport(375, 667);
    await painted();
    await click("[data-reset-box]");
    await check(
      "Wrapping lab hides and removes image sources until deliberate unwrap",
      `[...document.querySelectorAll('.slot')].every((e,i)=>i%2===1||(!e.querySelector('.album-cover').hasAttribute('src')&&e.querySelector('[data-pose="wrapped"]').checked))`,
    );
    await inspect("05");
    await evaluate(`window.firstLift=document.querySelector('[data-lifted]').dataset.date`);
    await inspect("09");
    await check(
      "Scrolling changes the automatic lift without selecting or extracting a jacket",
      `document.querySelector('[data-lifted]').dataset.date!==firstLift&&held.hidden&&one()`,
    );
    // Tap a visible sleeve other than the automatically lifted one. No prerequisite selection.
    await evaluate(`box.scrollTop=0`);
    await painted();
    await tap('[data-date="06"] .slot-tap');
    await settled();
    await check(
      "A single tap on a non-lifted sleeve picks up that date directly",
      `study().dataset.record==='06'&&pose()==='closed'&&one()`,
    );
    await tap("[data-return]");
    await returned();
    await pick("06");
    await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
    await painted();
    // Blank scene space beside the square belongs to the veil, not a modal card.
    await check(
      "Blank space beside the held jacket reaches the return veil",
      `document.elementFromPoint(18,300).matches('[data-return]')`,
    );
    await command("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: 18, y: 300 }],
    });
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await returned();
    await check("A real outside tap returns without a dedicated button", `one()&&held.hidden`);
    // Intentional 10-second observations required by interaction contract §1;
    // motion assertions elsewhere wait on state/frames, never fixed delays.
    for (const [date, expected] of [
      ["07", "wrapped"],
      ["06", "closed"],
    ]) {
      await pick(date);
      await evaluate(`new Promise(resolve=>setTimeout(resolve,10020))`);
      await check(
        `Held ${expected} never advances during ten seconds without input`,
        `pose()==='${expected}'&&one()`,
      );
      await click("[data-return]");
      await returned();
    }
    await inspect("07");
    await pickup();
    await wait(`held.dataset.stage==='extracting'`);
    await evaluate(
      `window.sourceRect=rect(document.querySelector('[data-date="07"] .slot-anchor'));window.route=document.querySelector('.travel-shell').getAnimations()[0];route.pause();route.currentTime=0`,
    );
    await check(
      "Measured pickup frame zero matches position, proportions and orientation",
      `(()=>{const r=rect(study().querySelector('.object-position'));return ['x','y','width','height'].every(k=>Math.abs(r[k]-sourceRect[k])<1)&&one();})()`,
    );
    await evaluate(`route.currentTime=350`);
    await capture("pickup-375x667.png");
    await evaluate(
      `route.currentTime=350;window.staleFinish=route.onfinish;window.midRect=rect(study().querySelector('.object-position'));document.querySelector('[data-return]').click();window.ret=document.querySelector('.travel-shell').getAnimations()[0];ret.pause();ret.currentTime=0`,
    );
    await check(
      "Return during pickup starts at sampled instantaneous geometry",
      `(()=>{const r=rect(study().querySelector('.object-position'));return ['x','y','width','height'].every(k=>Math.abs(r[k]-midRect[k])<1)&&one();})()`,
    );
    await evaluate(`ret.currentTime=430`);
    await capture("return-375x667.png");
    await evaluate(`ret.finish()`);
    await returned();
    await check(
      "Return endpoint matches the current dated-slot center and proportions",
      `(()=>{const r=rect(document.querySelector('[data-date="07"] .object-position')),s=rect(document.querySelector('[data-date="07"] .slot-anchor'));return ['x','y','width','height'].every(k=>Math.abs(r[k]-s[k])<1);})()`,
    );
    await evaluate(`staleFinish()`);
    await check("Obsolete pickup callback cannot reopen after return", `held.hidden&&one()`);
    await click("[data-return]");
    await returned();
    await pick("07");
    await click(".held .jacket");
    await click("[data-return]");
    await returned();
    await check(
      "Return during unwrapping retains earned cover",
      `document.querySelector('[data-date="07"] [data-pose="closed"]').checked&&one()`,
    );
    for (const action of ["opening", "gathering", "panel"]) {
      await pick("06");
      await click(".held .jacket");
      if (action !== "opening") await settled();
      if (action === "gathering") {
        await click("[data-return]");
        await check(
          "Outside return starts gathering before repeat-return settling",
          `held.dataset.stage==='gathering'&&study().dataset.folding==='closed'`,
        );
        await evaluate(
          `window.oldGather=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean)`,
        );
        await click(".held .jacket");
        await tap(".held .scene-window");
        await click("[data-return]");
        await evaluate(`oldGather.forEach(f=>f())`);
        await check(
          "Repeated outside return settles gathering; late input/completion cannot reopen",
          `held.hidden&&one()&&document.querySelector('[data-date="06"] [data-pose="closed"]').checked`,
        );
        continue;
      }
      if (action === "panel") await swipePanel("right");
      await click("[data-return]");
      await check(
        `Return visibly gathers during ${action}`,
        `study().dataset.folding==='closed'&&held.dataset.returning!==undefined`,
      );
      await click(".held .jacket");
      await tap(".held .scene-window");
      await returned();
      await check(
        `Return supersedes ${action}; late scene inputs cannot reopen`,
        `one()&&document.querySelector('[data-date="06"] [data-pose="closed"]').checked`,
      );
    }
    await pick("08");
    await click(".held .jacket");
    await settled();
    await swipePanel("right");
    await settled();
    await evaluate(`study().querySelector('.right-copy').scrollTop=121`);
    await viewport(667, 375);
    await painted();
    await check(
      "Rotation retains selected panel and scroll",
      `pose()==='right'&&study().querySelector('.right-copy').scrollTop===121&&connected()&&targets()`,
    );
    await click("[data-return]");
    await returned();
    await check(
      "Rotated return reaches current slot geometry",
      `one()&&document.querySelector('[data-date="08"] .jacket')!==null`,
    );
    await viewport(375, 667);
    await painted();
    await pick("06");
    await click(".held .jacket");
    await settled();
    await evaluate(
      `window.touchTarget=study().querySelector('.left-copy');window.touch=(type,x)=>{const t=new Touch({identifier:81,target:touchTarget,clientX:x,clientY:300});touchTarget.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}));};touch('touchstart',200);touch('touchmove',130);`,
    );
    await click("[data-return]");
    await evaluate(`touch('touchend',130)`);
    await returned();
    await check(
      "Unreleased swipe is invalidated by return; delayed release cannot reopen",
      `held.hidden&&one()&&document.querySelector('[data-date="06"] [data-pose="closed"]').checked`,
    );
    await pick("06");
    await click(".held .jacket");
    await settled();
    await evaluate(`study().querySelector('.left-copy').scrollIntoView({block:'center'})`);
    await painted();
    const swipePoint = await evaluate(
      `(()=>{const r=rect(study().querySelector('.left-copy'));return {x:r.x+r.width*.65,y:Math.max(120,r.y+r.height*.5)};})()`,
    );
    await path(swipePoint, -80, 0);
    await settled();
    await check(
      "Accepted optional swipe works within the separate held scene",
      `pose()==='right'&&connected()`,
    );
    await click("[data-return]");
    await evaluate(
      `study().querySelectorAll('.object-position,.jacket,.front-leaf,.back-leaf,.back-inner').forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=250}));`,
    );
    await capture("gather-375x667.png");
    await click("[data-return]");
    await returned();
    await inspect("08");
    await pickup();
    await viewport(667, 375);
    await painted();
    await check(
      "Rotation during pickup settles one frontal held jacket",
      `pose()==='closed'&&one()&&!document.querySelector('.travel-shell')`,
    );
    await click("[data-return]");
    await viewport(375, 667);
    await painted();
    await check(
      "Rotation during return restores selected divider",
      `held.hidden&&one()&&rect(document.querySelector('[data-date="08"].slot')).top<innerHeight`,
    );
    await pick("09");
    await click("[data-shift-box]");
    await click("[data-return]");
    await returned();
    await check(
      "Scrolled-away source fallback locates selected divider, not collection start",
      `box.scrollTop>0&&rect(document.querySelector('[data-date="09"].slot')).top>=0&&rect(document.querySelector('[data-date="09"].slot')).top<innerHeight-44&&one()`,
    );
    await pick("07");
    await click("[data-lose-geometry]");
    await click("[data-return]");
    await check(
      "Explicit lost-geometry lab uses short fade",
      `document.querySelector('.travel-shell').getAnimations()[0].effect.getKeyframes().at(-1).opacity==='0'`,
    );
    await returned();
    for (const event of ["pagehide", "pageshow", "blur", "visibilitychange"]) {
      await pick("06");
      await click(".held .jacket");
      await settled();
      await swipePanel("right");
      await evaluate(
        `(${event === "visibilitychange" ? "document" : "window"}).dispatchEvent(new Event('${event}'))`,
      );
      await check(
        `Synthetic ${event} settles selected reading`,
        `pose()==='right'&&!study().dataset.travelling&&one()`,
      );
      await click("[data-return]");
      await evaluate(
        `(${event === "visibilitychange" ? "document" : "window"}).dispatchEvent(new Event('${event}'))`,
      );
      await check(`Synthetic ${event} completes pending return`, `held.hidden&&one()`);
    }
    await pick("05");
    await click("[data-return]");
    await returned();
    await inspect("05");
    await pickup();
    await command("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await painted();
    await check(
      "Preference change during pickup settles wrapped",
      `pose()==='wrapped'&&!document.querySelector('.travel-shell')&&one()`,
    );
    await click(".held .jacket");
    await click(".held .jacket");
    await swipePanel("right");
    await check(
      "Reduced motion retains swipe navigation to both readable states",
      `pose()==='right'&&!study().dataset.folding&&!study().dataset.travelling&&connected()`,
    );
    await click("[data-return]");
    await check("Reduced-motion return completes synchronously", `held.hidden&&one()`);
    await command("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
    await painted();
    for (const fault of ["missing", "throwing", "cancel", "dropped"]) {
      await inspect("06");
      await evaluate(
        `window.originalAnimate=Element.prototype.animate;${fault === "missing" ? "Element.prototype.animate=undefined;" : fault === "throwing" ? "Element.prototype.animate=()=>{throw new Error('Synthetic animation failure')};" : ""}`,
      );
      await pickup();
      if (!["missing", "throwing"].includes(fault)) await wait(`held.dataset.stage==='extracting'`);
      if (fault === "cancel")
        await evaluate(`document.querySelector('.travel-shell').getAnimations()[0].cancel()`);
      if (fault === "dropped")
        await evaluate(`document.querySelector('.travel-shell').getAnimations()[0].onfinish=null`);
      await settled();
      await check(
        `${fault} pickup animation recovers to one held scene`,
        `pose()==='closed'&&one()&&!document.querySelector('.travel-shell')`,
      );
      await click("[data-return]");
      if (!["missing", "throwing"].includes(fault))
        await wait(`held.dataset.stage==='approaching'`);
      if (fault === "cancel")
        await evaluate(`document.querySelector('.travel-shell').getAnimations()[0].cancel()`);
      if (fault === "dropped")
        await evaluate(`document.querySelector('.travel-shell').getAnimations()[0].onfinish=null`);
      await returned();
      await check(`${fault} return animation recovers to one box`, `one()`);
      await evaluate(`Element.prototype.animate=originalAnimate`);
    }
    await pick("07");
    await capture("held-375x667.png");
    await wait(
      `study().querySelector('.album-cover').complete&&study().querySelector('.album-cover').naturalWidth>=1000`,
    );
    await evaluate(
      `window.failedCover=study().querySelector('.album-cover');window.heldSize=rect(study().querySelector('.object-position'));failedCover.dispatchEvent(new Event('error'))`,
    );
    await check(
      "Artwork failure shows generic fallback without losing jacket geometry or actions",
      `failedCover.hidden&&rect(study().querySelector('.object-position')).width===heldSize.width&&pose()==='closed'&&one()&&targets()`,
    );
    await tap(".held .jacket");
    await settled();
    await check(
      "Failed artwork still permits complete readable content",
      `pose()==='open'&&connected()&&study().querySelector('[data-album-title]').textContent==='Mezzanine'`,
    );
    await click("[data-return]");
    await returned();
    await click("[data-wrap-mode]");
    await wait(
      `[...document.querySelectorAll('.album-cover')].every(e=>e.complete&&e.naturalWidth>=1000&&!e.hidden)`,
    );
    await pick("14");
    await check(
      "Tenth album has its own dated identity and real title",
      `study().dataset.record==='14'&&study().querySelector('.left-copy [data-album-title]').textContent==='xx'&&one()`,
    );
    await tap("[data-return]");
    await returned();
    await evaluate(
      `box.scrollTop+=document.querySelector('[data-date="11"].slot').getBoundingClientRect().top-60`,
    );
    await painted();
    await capture("lower-albums-375x667.png");
    await inspect("14");
    await capture("last-album-375x667.png");
  }
  await check(
    "Study assets cause no third-party runtime requests",
    `performance.getEntriesByType('resource').every(e=>!/^https?:/.test(e.name)||new URL(e.name).origin===location.origin)`,
  );
  if (["all", "motion", "continuity", "lifecycle", "entry"].includes(group))
    await verifyEntry(motionHarness, studyURL);
  if (
    ![
      "inherited",
      "quiet-baseline",
      "quiet-presentation",
      "quiet",
      "swipe",
      "swipe-diagnostic",
    ].includes(group)
  ) {
    const { identifier } = await command("Page.addScriptToEvaluateOnNewDocument", {
      source: `Object.defineProperty(window,'createTurntableStudy',{configurable:true,set(){},get(){return ()=>{throw new Error('Synthetic initialization failure')}}});`,
    });
    await command("Page.navigate", { url: studyURL });
    await wait(`document.querySelectorAll('.slot-tap').length===10`);
    await evaluate(
      `window.box=document.scrollingElement;window.held=document.querySelector('.held');window.study=()=>document.querySelector('.held-mount .study');window.pose=()=>study()?.querySelector('[data-pose]:checked').dataset.pose;window.one=()=>document.querySelectorAll('.jacket').length===10;`,
    );
    await check(
      "V3: throwing initialization leaves dark fallback and ten usable jackets",
      `document.querySelector('[data-turntable-assembly]').hidden && document.querySelector('[data-photo-status]').textContent.includes('unavailable') && one()`,
    );
    await pick("06");
    await check(
      "V3: failed decoration still hides controls during pickup",
      `!held.hidden && document.querySelector('[data-turntable-controls]').hidden && one()`,
    );
    await click(".held .jacket");
    await settled();
    await check(
      "V3: failed decoration retains readable jacket actions",
      `pose()==='open' && one()`,
    );
    await click("[data-return]");
    await returned();
    await check(
      "V3: failed decoration permits return and recovery controls",
      `held.hidden && !document.querySelector('[data-turntable-controls]').hidden && one()`,
    );
    await command("Page.removeScriptToEvaluateOnNewDocument", { identifier });
  }
  await check(
    "No browser warnings, errors or exceptions",
    `${Object.values(consoleCounts).every((n) => n === 0)}`,
  );
  await check(
    "Photo1-r1: Photo 2 is absent from live controls, configuration and runtime requests",
    `!document.querySelector('[data-photo]') && !document.body.textContent.includes('Photo 2') && window.turntableStudyConfig.record.id==='photo-1' && !JSON.stringify(window.turntableStudyConfig).includes('photo-2') && ${retiredSourceRequests.photo2 === 0} && performance.getEntriesByType('resource').every(e=>!new URL(e.name).pathname.includes('photo-2'))`,
  );
  passed = true;
} catch (error) {
  report.failureCategory = error.message;
} finally {
  report.passed = passed;
  await writeFile(join(output, "browser-checks.json"), JSON.stringify(report, null, 2) + "\n");
  await send("Browser.close").catch(() => {});
  await new Promise((resolve) =>
    browser.exitCode !== null ? resolve() : browser.once("exit", resolve),
  );
  await rm(profile, { recursive: true, force: true });
}
console.log(
  JSON.stringify({
    passed,
    checks: report.checks.length,
    lastCheck: report.checks.at(-1),
    consoleCounts,
    failureCategory: report.failureCategory,
    diagnostic: report.diagnostic,
    evaluationState: report.evaluationState,
    pathDiagnostic: report.pathDiagnostic,
  }),
);
if (!passed) process.exitCode = 1;
