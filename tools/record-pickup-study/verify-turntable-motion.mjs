// V4–V6 observable browser scenarios. Test-only frame/readiness controls never ship
// in the live study. Native input and synthetic boundary probes are distinguished.
export const frameControl = `
(() => {
  const frame = window.requestAnimationFrame.bind(window);
  const cancel = window.cancelAnimationFrame.bind(window);
  let next = -1;
  const queued = new Map();
  window.pauseStudyFrames = false;
  window.requestAnimationFrame = callback => {
    if (!pauseStudyFrames) return frame(callback);
    const id = next--; queued.set(id, callback); return id;
  };
  window.cancelAnimationFrame = id => { queued.delete(id); cancel(id); };
  window.releaseStudyFrames = () => {
    const callbacks = [...queued.values()]; queued.clear();
    callbacks.forEach(callback => callback(performance.now()));
  };
  window.discardStudyFrames = () => { queued.clear(); pauseStudyFrames = false; };
})();`;

async function setup(h) {
  await h.wait(`document.querySelector('[data-turntable]').dataset.shared==='ready'`);
  await h.evaluate(`
    window.scene=document.querySelector('[data-turntable]');
    window.moving=document.querySelector('[data-turntable-moving]');
    window.controls=document.querySelector('[data-turntable-controls]');
    window.photo=()=>document.querySelector('[data-turntable-record]');
    window.turn=()=>parseFloat(moving.style.transform.slice(7));
    window.fixed=()=>document.querySelector('[data-turntable-assembly]').style.transform;
    window.backgroundPose=()=>({angle:turn(),y:box.scrollTop,fit:fixed(),lift:document.querySelector('[data-lifted]')?.dataset.date});
  `);
}

async function stopped(h) {
  await h.evaluate(`new Promise((resolve,reject)=>{
    let previous=scrollY, stable=0, frames=0;
    function sample(){ stable=scrollY===previous?stable+1:0;previous=scrollY;
      if(stable>=8)resolve();else if(++frames>240)reject(new Error('Scroll did not settle'));else requestAnimationFrame(sample);
    } requestAnimationFrame(sample);
  })`);
}

export async function verifyScroll(h) {
  const { check, evaluate, wait, viewport, painted, command, recordViewport, capture } = h;
  await setup(h);
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    await viewport(width, height);
    await painted();
    await recordViewport();
    {
      const id = "photo-1";
      await wait(`scene.dataset.state==='ready'`);
      await evaluate(
        `box.scrollTop+=document.querySelector('[data-date="10"].slot').getBoundingClientRect().top+60-innerHeight*.32`,
      );
      await painted();
      await evaluate(`window.before=backgroundPose()`);
      await command("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        x: width / 2,
        y: height * 0.75,
        deltaX: 0,
        deltaY: 24,
      });
      await stopped(h);
      await check(
        `V4 ${width}x${height} ${id}: native short travel turns record/rim without changing nearest sleeve`,
        `box.scrollTop>before.y && turn()>before.angle && fixed()===before.fit && document.querySelector('[data-lifted]').dataset.date===before.lift && held.hidden && moving.contains(photo()) && moving.contains(document.querySelector('[data-turntable-rim]'))`,
      );
      await evaluate(`window.forward=backgroundPose()`);
      await command("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        x: width / 2,
        y: height * 0.75,
        deltaX: 0,
        deltaY: -16,
      });
      await stopped(h);
      await check(
        `V4 ${width}x${height} ${id}: reversed native input reverses displayed pose`,
        `box.scrollTop<forward.y && turn()<forward.angle && fixed()===before.fit`,
      );
      await evaluate(`box.scrollTop=before.y`);
      await painted();
      await check(
        `V4 ${width}x${height} ${id}: same position restores pose`,
        `Math.abs(turn()-before.angle)<.00001`,
      );
      await evaluate(
        `window.before=backgroundPose();pauseStudyFrames=true;box.scrollTop+=16;dispatchEvent(new Event('scroll'));releaseStudyFrames();window.forward=backgroundPose();box.scrollTop-=8;dispatchEvent(new Event('scroll'));releaseStudyFrames();window.reverse=backgroundPose();discardStudyFrames()`,
      );
      await check(
        `V4 ${width}x${height} ${id}: next eligible queued update follows latest reversed position`,
        `forward.angle>before.angle && reverse.angle<forward.angle && reverse.angle>before.angle`,
      );
      await evaluate(`window.before=backgroundPose()`);
      await h.path({ x: width / 2, y: height * 0.8 }, 0, -70);
      await stopped(h);
      await evaluate(`window.stop=backgroundPose()`);
      await painted();
      await check(
        `V4 ${width}x${height} ${id}: touch flick settles without autonomous coast`,
        `stop.y>before.y && stop.angle>before.angle && turn()===stop.angle && box.scrollTop===stop.y && fixed()===before.fit`,
      );
      await capture(`scroll-${id}-lower-${width}x${height}.png`);
    }
  }
  for (const boundary of ["top", "bottom"]) {
    await evaluate(`box.scrollTop=${boundary === "top" ? "0" : "box.scrollHeight"}`);
    await painted();
    await evaluate(
      `window.bound=backgroundPose();pauseStudyFrames=true;Object.defineProperty(box,'scrollTop',{configurable:true,get:()=>${boundary === "top" ? "-37" : "box.scrollHeight-box.clientHeight+37"}});dispatchEvent(new Event('scroll'));releaseStudyFrames();delete box.scrollTop;dispatchEvent(new Event('scroll'));releaseStudyFrames();discardStudyFrames()`,
    );
    await check(
      `V4: synthetic ${boundary} elastic samples clamp without rebound turn`,
      `turn()===bound.angle`,
    );
  }
  await evaluate(`box.scrollTop=700`);
  await painted();
  await evaluate(
    `window.before=backgroundPose();pauseStudyFrames=true;Object.defineProperty(box,'scrollTop',{configurable:true,get:()=>before.y+.25});dispatchEvent(new Event('scroll'));releaseStudyFrames();window.fraction=turn();Object.defineProperty(box,'scrollTop',{configurable:true,get:()=>before.y+.5});dispatchEvent(new Event('scroll'));releaseStudyFrames();window.fraction2=turn();delete box.scrollTop;discardStudyFrames()`,
  );
  await check(
    "V4: fractional native-position samples are retained",
    `fraction>before.angle && fraction2>fraction`,
  );
  await evaluate(`dispatchEvent(new Event('scroll'))`);
  await painted();
  await evaluate(
    `window.frozen=turn();window.queued=0;window.countedFrame=requestAnimationFrame;window.requestAnimationFrame=callback=>{queued++;return countedFrame(callback)}`,
  );
  await evaluate(`new Promise(r=>countedFrame(()=>countedFrame(()=>countedFrame(r))))`);
  await check(
    "V4: a stationary scene schedules no autonomous decorative frames",
    `queued===0 && turn()===frozen`,
  );
  await evaluate(`window.requestAnimationFrame=countedFrame`);
}

export async function verifyContinuity(h) {
  const {
    check,
    evaluate,
    click,
    painted,
    pick,
    inspect,
    settled,
    returned,
    viewport,
    command,
    capture,
  } = h;
  await setup(h);
  await viewport(375, 667);
  await painted();
  if (!h.lifecycleOnly) {
    await click("[data-reset-box]");
    await inspect("09");
    await evaluate(
      `window.before=backgroundPose();pauseStudyFrames=true;box.scrollTop+=20;dispatchEvent(new Event('scroll'));document.querySelector('[data-date="09"] .slot-tap').click();window.frozen=turn();box.scrollTop+=45;releaseStudyFrames();discardStudyFrames()`,
    );
    await check(
      "V5: pickup synchronously flushes pending travel then rejects queued held work",
      `frozen>before.angle && turn()===frozen && !held.hidden && controls.hidden && one()`,
    );
    await settled();
    await check("V5: wrapped hold keeps latest pose", `pose()==='wrapped' && turn()===frozen`);
    await click(".held .jacket");
    await check("V5: unwrap starts with frozen background", `turn()===frozen`);
    await settled();
    await check("V5: closed unwrapped hold retains pose", `pose()==='closed' && turn()===frozen`);
    await click(".held .jacket");
    await check("V5: opening remains frozen", `turn()===frozen`);
    await settled();
    await evaluate(
      `study().querySelector('.left-copy').scrollTop=120;document.querySelector('.held-scroll').scrollTop=90;box.scrollTop+=60;dispatchEvent(new Event('scroll'))`,
    );
    await painted();
    await check(
      "V5: panel, held-container and programmatic document travel cannot turn held background",
      `turn()===frozen && pose()==='open' && one()`,
    );
    await h.swipePanel("right");
    await check("V5: panel travel retains background pose", `turn()===frozen`);
    await settled();
    await evaluate(`study().querySelector('.right-copy').scrollTop=180`);
    await h.swipePanel("open");
    await click("[data-return]");
    await check(
      "V5: interrupted panel travel gathers with frozen background",
      `turn()===frozen && held.hasAttribute('data-returning')`,
    );
    await click("[data-return]");
    await returned();
    await painted();
    await check(
      "V5: repeated return settles once without catch-up",
      `turn()===frozen && !controls.hidden && one()`,
    );
    await evaluate(`window.before=backgroundPose();box.scrollTop+=10`);
    await painted();
    await check(
      "V5: final-position continuation follows only new travel",
      `turn()>before.angle && turn()-before.angle<10`,
    );

    for (const recovery of ["offscreen", "lost"]) {
      await pick("13");
      await evaluate(`window.frozen=turn();window.identity=study().querySelector('.jacket')`);
      if (recovery === "offscreen") await click("[data-shift-box]");
      else await click("[data-lose-geometry]");
      await click("[data-return]");
      await returned();
      await painted();
      await check(
        `V5: ${recovery} geometry return preserves pose and same jacket`,
        `turn()===frozen && one() && document.querySelector('[data-date="13"].slot .jacket')===identity`,
      );
      await evaluate(`window.before=backgroundPose();box.scrollTop-=10`);
      await painted();
      await check(
        `V5: ${recovery} recovery rebases at final page position`,
        `turn()<before.angle && before.angle-turn()<10`,
      );
    }
    for (const mode of ["browsing", "held"]) {
      if (mode === "held") await pick("08");
      await evaluate(`window.before=backgroundPose()`);
      await click("[data-wrap-mode]");
      await painted();
      await check(
        `V5: ${mode} wrapping reset preserves position, photo, pose and identity`,
        `held.hidden && turn()===before.angle && box.scrollTop===before.y && scene.dataset.state==='ready' && photo().src.endsWith('/photo-1-r1.png') && one()`,
      );
    }
    await click("[data-inspect-toggle]");
    await click('[data-angle="30"]');
    await evaluate(`window.frozen=turn();box.scrollTop-=40`);
    await painted();
    await check("V5: manual inspection pauses native coupling", `turn()===frozen`);
    await click("[data-inspection-exit]");
    await painted();
    await check("V5: inspection exit retains pose", `turn()===frozen`);
    await evaluate(`box.scrollTop+=10`);
    await painted();
    await check("V5: inspection exit rebases future browsing", `turn()>frozen && turn()-frozen<10`);
  }

  const preference = async (value) => {
    await command("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value }],
    });
    await painted();
  };
  await preference("reduce");
  await evaluate(`window.frozen=turn();box.scrollTop=600`);
  await painted();
  await check("V6: enabling reduced motion freezes current angle without reset", `turn()===frozen`);
  await preference("no-preference");
  await check("V6: disabling reduced motion does not catch up", `turn()===frozen`);
  await evaluate(`box.scrollTop+=15`);
  await painted();
  await check(
    "V6: after reduced motion only subsequent browsing turns",
    `turn()>frozen && turn()-frozen<10`,
  );

  for (const [name, enter, exit] of [
    ["blur", `dispatchEvent(new Event('blur'))`, `dispatchEvent(new Event('focus'))`],
    [
      "hidden",
      `Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))`,
      `delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`,
    ],
    ["pagehide", `dispatchEvent(new Event('pagehide'))`, `dispatchEvent(new Event('pageshow'))`],
  ]) {
    await evaluate(
      `window.frozen=turn();pauseStudyFrames=true;box.scrollTop+=20;dispatchEvent(new Event('scroll'));${enter};releaseStudyFrames();discardStudyFrames()`,
    );
    await check(`V6: ${name} rejects queued undisplayed travel`, `turn()===frozen`);
    await evaluate(`box.scrollTop+=50;${exit}`);
    await painted();
    await check(`V6: ${name} recovery preserves displayed pose`, `turn()===frozen && one()`);
    await evaluate(`box.scrollTop+=10`);
    await painted();
    await check(`V6: ${name} resumes only future movement`, `turn()>frozen && turn()-frozen<10`);
  }

  await preference("reduce");
  await pick("06");
  await evaluate(
    `window.frozen=turn();dispatchEvent(new Event('blur'));dispatchEvent(new Event('pagehide'));Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('pageshow'));dispatchEvent(new Event('focus'));box.scrollTop+=30`,
  );
  await painted();
  await check(
    "V6: pageshow/focus do not clear hidden, held or reduced reasons",
    `turn()===frozen && controls.hidden`,
  );
  await evaluate(`delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))`);
  await click("[data-return]");
  await returned();
  await evaluate(`box.scrollTop+=20`);
  await painted();
  await check("V6: completed return cannot clear reduced-motion reason", `turn()===frozen`);
  await preference("no-preference");
  await check("V6: final reason clears without a catch-up turn", `turn()===frozen`);

  await evaluate(
    `window.before=backgroundPose();Object.defineProperty(visualViewport,'height',{configurable:true,value:500});visualViewport.dispatchEvent(new Event('resize'))`,
  );
  await painted();
  await check(
    "V6: synthetic toolbar-only visual height preserves fit and angle",
    `turn()===before.angle && fixed()===before.fit`,
  );
  await evaluate(`delete visualViewport.height;visualViewport.dispatchEvent(new Event('resize'))`);
  await painted();
  await evaluate(`window.before=backgroundPose()`);
  await viewport(667, 375);
  await painted();
  await check(
    "V6: true orientation refits registered assembly with continuous angle",
    `turn()===before.angle && fixed()!==before.fit && one()`,
  );
  await pick("08");
  await evaluate(`window.frozen=turn()`);
  await viewport(375, 667);
  await painted();
  await check(
    "V6: held orientation preserves one jacket and frozen pose",
    `turn()===frozen && one() && controls.hidden`,
  );
  await click("[data-return]");
  await viewport(667, 375);
  await returned();
  await painted();
  await check(
    "V6: orientation during return rebases after final foreground recovery",
    `turn()===frozen && one()`,
  );

  await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1.5 });
  await painted();
  await evaluate(`window.frozen=turn();box.scrollTop=700`);
  await evaluate(
    `window.spacer=document.createElement('div');spacer.style.height='120px';document.body.append(spacer)`,
  );
  await painted();
  await check(
    "V6: zoomed range change retains frozen pose and inspection controls",
    `turn()===frozen && !controls.hidden && visualViewport.scale>1 && one()`,
  );
  await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
  await painted();
  await check("V6: ordinary zoom restores without catch-up", `turn()===frozen`);
  await evaluate(`box.scrollTop+=10`);
  await painted();
  await check(
    "V6: post-zoom browsing continues from final position",
    `turn()>frozen && turn()-frozen<10`,
  );
  await evaluate(`window.frozen=turn();spacer.remove();dispatchEvent(new Event('scroll'))`);
  await painted();
  await check("V6: layout range change is not earned rotation", `turn()===frozen`);

  // Delayed Photo 1 readiness while reduced/zoomed is checked on fresh entry:
  // a ready sole-source scene no longer offers source replacement.
  await capture("continuity-landscape.png");
  await viewport(375, 667);
  await painted();
  await click("[data-wrap-mode]");
  // Restore cover-review fixture state for the inherited group.
  await evaluate(
    `if(document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed')==='true')document.querySelector('[data-wrap-mode]').click();box.scrollTop=0`,
  );
  await painted();
}

// Separate fresh-page checks exercise entry/restoration and failure without leaking
// fixture state into inherited scenarios. Injected browser signals remain synthetic.
export async function verifyEntry(h, url) {
  const { command, evaluate, wait, check, painted, click, settled, returned } = h;
  async function loaded(pendingPhoto = false) {
    await wait(
      `document.readyState==='complete' && document.querySelectorAll('.slot-tap').length===10 && document.querySelector('[data-turntable]').dataset.shared==='ready'`,
    );
    await evaluate(`document.fonts.ready`);
    await evaluate(
      `window.box=document.scrollingElement;window.held=document.querySelector('.held');window.study=()=>document.querySelector('.held-mount .study');window.pose=()=>study()?.querySelector('[data-pose]:checked').dataset.pose;window.one=()=>document.querySelectorAll('.jacket').length===10;`,
    );
    await setup(h);
    if (!pendingPhoto) await wait(`scene.dataset.state==='ready'`);
    await painted();
    await painted();
  }
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await command("Page.navigate", { url });
  await loaded();
  await evaluate(`window.frozen=turn();box.scrollTop=800`);
  await painted();
  await check(
    "V6: reduced motion at entry supplies complete static scene",
    `turn()===frozen && !document.querySelector('[data-turntable-assembly]').hidden && fixed().includes('scale(')`,
  );
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await painted();
  await evaluate(`box.scrollTop=950`);
  await painted();
  await command("Page.reload");
  await loaded();
  await check(
    "V6: reload at browser-restored lower position is settled, without travel from zero",
    `box.scrollTop>500 && turn()===0`,
  );
  await evaluate(`window.before=backgroundPose();box.scrollTop+=10`);
  await painted();
  await check(
    "V6: restored entry follows only subsequent browsing",
    `turn()>before.angle && turn()-before.angle<10`,
  );

  let injected = await command("Page.addScriptToEvaluateOnNewDocument", {
    source: `imageGates.set('photo-1-r1.png',true);`,
  });
  await command("Page.navigate", { url });
  await loaded(true);
  await wait(`imageWaiting.some(x=>x.name==='photo-1-r1.png')`);
  await evaluate(`box.scrollTop=700`);
  await painted();
  await evaluate(`window.frozen=turn();releaseImage('photo-1-r1.png');imageGates.clear()`);
  await wait(`scene.dataset.state==='ready'`);
  await check(
    "V3/V4: first image readiness uses logical browsing pose earned while loading",
    `frozen>0 && turn()===frozen && !document.querySelector('[data-turntable-assembly]').hidden`,
  );
  await command("Page.removeScriptToEvaluateOnNewDocument", injected);

  // Sole-source loading/retry must still respect handling and lifecycle reasons.
  // Fresh navigation exercises reachable Photo 1 requests instead of reloading a
  // successfully displayed image through the now-retired comparison chooser.
  for (const reason of ["held", "zoomed", "reduced"]) {
    injected = await command("Page.addScriptToEvaluateOnNewDocument", {
      source: `imageGates.set('photo-1-r1.png',true);`,
    });
    await command("Page.navigate", { url });
    await loaded(true);
    await h.viewport(...(reason === "zoomed" ? [667, 375] : [375, 667]));
    await painted();
    await wait(`imageWaiting.some(x=>x.name==='photo-1-r1.png')`);
    await evaluate(
      `box.scrollTop=700;window.feedbackGeometry=()=>{const status=document.querySelector('[data-photo-status]').getBoundingClientRect(),controls=document.querySelector('[data-turntable-controls]').getBoundingClientRect(),slot=document.querySelector('.slot').getBoundingClientRect();return {statusHeight:status.height,controlsHeight:controls.height,firstSlotY:slot.top+scrollY}}`,
    );
    await painted();
    await evaluate(`window.loadingGeometry=feedbackGeometry()`);
    await check(
      `Photo1-r1 ${reason}: loading is labelled, fallback remains and browsing earns pose`,
      `scene.dataset.state==='loading' && document.querySelector('[data-photo-status]').textContent.includes('Loading Photo 1') && document.querySelector('[data-turntable-assembly]').hidden && turn()>0 && held.hidden && one()`,
    );
    await evaluate(`releaseImage('photo-1-r1.png',true)`);
    await wait(`scene.dataset.state==='error'`);
    await painted();
    h.readinessGeometry.push(
      await evaluate(
        `({reason:${JSON.stringify(reason)},transition:'loading-to-error',before:loadingGeometry,after:feedbackGeometry(),layout:[innerWidth,innerHeight]})`,
      ),
    );
    await h.capture(`photo1-error-${reason}.png`);
    await check(
      `Photo1-r1 ${reason}: loading-to-failure preserves observed feedback, controls and first-slot geometry`,
      `(()=>{const current=feedbackGeometry();return Object.keys(loadingGeometry).every(k=>Math.abs(current[k]-loadingGeometry[k])<1)})()`,
    );
    await check(
      `Photo1-r1 ${reason}: failure retains fallback and reachable labelled >=44px retry`,
      `(()=>{const r=document.querySelector('[data-photo-retry]').getBoundingClientRect(),status=document.querySelector('[data-photo-status]');return document.querySelector('[data-turntable-assembly]').hidden && !document.querySelector('[data-photo-retry]').hidden && document.querySelector('[data-photo-retry]').textContent.includes('Photo 1') && status.textContent.includes('Unavailable Photo 1') && status.scrollHeight<=status.clientHeight && r.width>=44 && r.height>=44 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight && one();})()`,
    );
    await h.tap("[data-photo-retry]");
    await wait(`imageWaiting.some(x=>x.name==='photo-1-r1.png')`);
    await painted();
    h.readinessGeometry.push(
      await evaluate(
        `({reason:${JSON.stringify(reason)},transition:'error-to-retry',before:loadingGeometry,after:feedbackGeometry(),layout:[innerWidth,innerHeight]})`,
      ),
    );
    await check(
      `Photo1-r1 ${reason}: retry preserves observed feedback, controls and first-slot geometry`,
      `(()=>{const current=feedbackGeometry();return Object.keys(loadingGeometry).every(k=>Math.abs(current[k]-loadingGeometry[k])<1)})()`,
    );
    if (reason === "held") await h.pick("06");
    else if (reason === "zoomed") {
      await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1.5 });
      await painted();
      await evaluate(
        `window.spacer=document.createElement('div');spacer.style.height='120px';document.body.append(spacer)`,
      );
    } else {
      await command("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      await painted();
    }
    await evaluate(`window.frozen=turn();box.scrollTop+=40`);
    await painted();
    await evaluate(
      `window.readyY=box.scrollTop;window.retryGeometry=feedbackGeometry();window.pendingBrowse={lift:document.querySelector('[data-lifted]')?.dataset.date,wrap:document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed')};releaseImage('photo-1-r1.png');imageGates.clear()`,
    );
    await wait(`scene.dataset.state==='ready'`);
    h.readinessGeometry.push(
      await evaluate(
        `({reason:${JSON.stringify(reason)},transition:'retry-to-ready',before:retryGeometry,after:feedbackGeometry(),layout:[innerWidth,innerHeight]})`,
      ),
    );
    await check(
      `Photo1-r1 ${reason}: ready completion preserves current feedback, controls and first-slot geometry`,
      `(()=>{const current=feedbackGeometry();return Object.keys(retryGeometry).every(k=>Math.abs(current[k]-retryGeometry[k])<1)})()`,
    );
    await check(
      `Photo1-r1 ${reason}: retry readiness uses current frozen pose without changing foreground`,
      `turn()===frozen && photo().src.endsWith('/photo-1-r1.png') && !document.querySelector('[data-turntable-assembly]').hidden && controls.hidden===${reason === "held"} && box.scrollTop===readyY && document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed')===pendingBrowse.wrap && document.querySelector('[data-lifted]')?.dataset.date===pendingBrowse.lift && one()`,
    );
    if (reason === "held") {
      await click("[data-return]");
      await returned();
    } else if (reason === "zoomed") {
      await evaluate(`spacer.remove()`);
      await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    } else {
      await command("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
      });
    }
    await painted();
    await check(
      `Photo1-r1 ${reason}: retry recovery resumes without catch-up`,
      `turn()===frozen && held.hidden && !controls.hidden && one()`,
    );
    await evaluate(`box.scrollTop+=10`);
    await painted();
    await check(
      `Photo1-r1 ${reason}: only subsequent browsing turns after recovery`,
      `turn()>frozen && turn()-frozen<10`,
    );
    await command("Page.removeScriptToEvaluateOnNewDocument", injected);
  }

  injected = await command("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(window,'visualViewport',{configurable:true,value:undefined});`,
  });
  await command("Page.navigate", { url });
  await loaded();
  await evaluate(`window.frozen=turn();box.scrollTop=500`);
  await painted();
  await check(
    "V6: absent viewport scale information keeps conservative static fallback",
    `turn()===frozen && !document.querySelector('[data-turntable-assembly]').hidden && fixed().includes('scale(')`,
  );
  await command("Page.removeScriptToEvaluateOnNewDocument", injected);

  for (const layer of [
    "player-source.webp",
    "platter-neutral-r2.png",
    "hardware-r2.png",
    "photo-1-r1.png",
    "all",
  ]) {
    injected = await command("Page.addScriptToEvaluateOnNewDocument", {
      source: `${JSON.stringify(layer === "all" ? ["player-source.webp", "platter-neutral-r2.png", "hardware-r2.png", "photo-1-r1.png"] : [layer])}.forEach(name=>imageGates.set(name,true));`,
    });
    await command("Page.navigate", { url });
    await wait(
      `document.querySelectorAll('.slot-tap').length===10 && imageWaiting.length>=${layer === "all" ? 4 : 1}`,
    );
    if (layer === "all") {
      await evaluate(`document.fonts.ready`);
      await evaluate(
        `window.combinedGeometry={};window.feedbackGeometry=()=>{const status=document.querySelector('[data-photo-status]').getBoundingClientRect(),controls=document.querySelector('[data-turntable-controls]').getBoundingClientRect(),slot=document.querySelector('.slot').getBoundingClientRect();return {statusHeight:status.height,controlsHeight:controls.height,firstSlotY:slot.top+scrollY}}`,
      );
      for (const [width, height] of [
        [375, 667],
        [667, 375],
      ]) {
        await h.viewport(width, height);
        await painted();
        await evaluate(`combinedGeometry[${width}]=feedbackGeometry()`);
      }
    }
    await evaluate(
      `window.box=document.scrollingElement;window.held=document.querySelector('.held');window.study=()=>document.querySelector('.held-mount .study');window.pose=()=>study()?.querySelector('[data-pose]:checked').dataset.pose;window.one=()=>document.querySelectorAll('.jacket').length===10;while(imageWaiting.length)releaseImage(imageWaiting[0].name,true);imageGates.clear()`,
    );
    await wait(
      `document.querySelector('[data-turntable]').dataset.${layer === "photo-1-r1.png" ? "state==='error'" : "shared==='failed'"}`,
    );
    for (const [width, height] of [
      [375, 667],
      [667, 375],
    ]) {
      await h.viewport(width, height);
      await painted();
      if (layer === "all") {
        h.readinessGeometry.push(
          await evaluate(
            `({reason:'combined',transition:'loading-to-error',before:combinedGeometry[${width}],after:feedbackGeometry(),layout:[innerWidth,innerHeight]})`,
          ),
        );
        await check(
          `Photo1-r1 ${width}x${height}: combined failure preserves observed feedback, controls and first-slot geometry`,
          `(()=>{const current=feedbackGeometry(),before=combinedGeometry[${width}];return Object.keys(before).every(k=>Math.abs(current[k]-before[k])<1)})()`,
        );
        await h.capture(`combined-error-${width}x${height}.png`);
      }
      await check(
        `Photo1-r1 ${width}x${height}: ${layer} failure keeps labelled inspection/retry controls reachable and >=44px`,
        `(()=>{const controls=[...document.querySelectorAll('[data-turntable-controls] button,[data-turntable-controls] summary')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible');return controls.length>1&&controls.every(e=>{const r=e.getBoundingClientRect();return e.textContent.trim()&&r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})&&document.documentElement.scrollWidth===innerWidth;})()`,
      );
    }
    await click("[data-reset-box]");
    await h.pick("07");
    await click(".held .jacket");
    await settled();
    await click(".held .jacket");
    await settled();
    await h.swipePanel("right");
    await settled();
    await check(
      `V3/V5: ${layer} failure keeps unwrap and both-panel reading usable`,
      `pose()==='right' && one() && document.querySelector('[data-turntable-assembly]').hidden`,
    );
    await click("[data-return]");
    await returned();
    await check(`V3/V5: ${layer} failure permits current-slot return`, `held.hidden && one()`);
    if (layer === "all") {
      await evaluate(
        `['player-source.webp','platter-neutral-r2.png','hardware-r2.png','photo-1-r1.png'].forEach(name=>imageGates.set(name,true));document.querySelector('[data-background-retry]').click();document.querySelector('[data-photo-retry]').click()`,
      );
      await wait(`imageWaiting.length===4`);
      for (const phase of ["retry", "ready"]) {
        if (phase === "ready") {
          await evaluate(
            `while(imageWaiting.length)releaseImage(imageWaiting[0].name);imageGates.clear()`,
          );
          await wait(
            `document.querySelector('[data-turntable]').dataset.state==='ready' && document.querySelector('[data-turntable]').dataset.shared==='ready'`,
          );
        }
        for (const [width, height] of [
          [375, 667],
          [667, 375],
        ]) {
          await h.viewport(width, height);
          await painted();
          h.readinessGeometry.push(
            await evaluate(
              `({reason:'combined',transition:${JSON.stringify(phase)},before:combinedGeometry[${width}],after:feedbackGeometry(),layout:[innerWidth,innerHeight]})`,
            ),
          );
          await check(
            `Photo1-r1 ${width}x${height}: combined ${phase} preserves observed feedback, controls and first-slot geometry`,
            `(()=>{const current=feedbackGeometry(),before=combinedGeometry[${width}];return Object.keys(before).every(k=>Math.abs(current[k]-before[k])<1)})()`,
          );
        }
      }
      await check(
        "Photo1-r1: combined retry restores complete Photo 1 scene and clears both retry actions",
        `!document.querySelector('[data-turntable-assembly]').hidden && document.querySelector('[data-turntable-record]').src.endsWith('/photo-1-r1.png') && document.querySelector('[data-photo-retry]').hidden && document.querySelector('[data-background-retry]').hidden && one()`,
      );
    }
    await command("Page.removeScriptToEvaluateOnNewDocument", injected);
  }
}
