// Behavioral staging checks: sample painted geometry, identity, ordering and input.
// Artistic scale, clearance, gain and duration are deliberately not pass criteria.
export async function verifyStagedHandling(h) {
  const { evaluate, check, wait, click, painted, viewport, settled, returned, capture, command } =
    h;
  await wait(`document.querySelector('[data-turntable]').dataset.shared==='ready'`);
  await evaluate(`
    window.turn=()=>parseFloat(document.querySelector('[data-turntable-moving]').style.transform.slice(7));
    window.stage=()=>held.dataset.stage;
    window.wash=()=>{const e=document.querySelector('.handling-wash');return e?+getComputedStyle(e).opacity:1};
    window.beginTrace=()=>{
      window.trace=[]; window.traceOn=true;
      window.traceFrame=()=>{
        if(!traceOn)return;
        const jacket=document.querySelector('.held .object-position'), holder=document.querySelector('[data-away] .divider');
        trace.push({stage:stage(),y:scrollY,angle:turn(),wash:wash(),jacket:jacket?rect(jacket):null,holder:holder?rect(holder):null,fold:study()?.dataset.folding});
        requestAnimationFrame(traceFrame);
      };traceFrame();
    };
    window.stageOrder=(...names)=>{const stages=trace.map(x=>x.stage);let i=-1;return names.every(n=>(i=stages.indexOf(n,i+1))>=0)};
    window.remember= date=>{
      const slot=document.querySelector('[data-date="'+date+'"].slot');
      window.identity=slot.querySelector('.jacket');window.neighbors=[...document.querySelectorAll('.slot')].map(e=>e.offsetTop-slot.offsetTop);
      window.sourceSize=rect(slot.querySelector('.object-position')).width;
      window.frozen=turn();window.beforeY=scrollY;
    };
    window.neighborsStable=()=>{const slots=[...document.querySelectorAll('.slot')];return slots.every((e,i)=>e.offsetTop-slots[0].offsetTop===neighbors[i]-neighbors[0])};
  `);
  for (const [width, height] of [
    [375, 667],
    [667, 375],
    [375, 540],
    [667, 280],
  ]) {
    await viewport(width, height);
    await painted();
    await click("[data-reset-box]");
    for (const [date, placement] of [
      ["05", "high"],
      ["09", "low"],
      ["14", "clipped"],
    ]) {
      const label = `staged ${width}x${height} ${date} ${placement}`;
      await evaluate(
        `box.scrollTop+=document.querySelector('[data-date="${date}"].slot').getBoundingClientRect().top-(${placement === "low" ? "innerHeight-65" : placement === "clipped" ? "-20" : "110"})`,
      );
      await painted();
      await wait(
        `[...document.querySelectorAll('.slot-anchor')].every(e=>!e.getAnimations().length)`,
      );
      await evaluate(
        `remember('${date}');beginTrace();document.querySelector('[data-date="${date}"] .slot-tap').click()`,
      );
      await check(
        `${label}: pickup starts unveiled with a reachable outside target`,
        `!held.hidden&&wash()===0&&document.elementFromPoint(20,24).matches('[data-return]')&&neighborsStable()`,
      );
      await wait(`stage()==='extracting'`);
      await check(
        `${label}: extraction precedes veil and retains one wrapped/unwrapped object`,
        `wash()===0&&one()&&study().querySelector('.jacket')===identity&&neighborsStable()&&getComputedStyle(document.querySelector('[data-away] .source-gap')).display!=='none'`,
      );
      if (date === "14") await capture(`extraction-${width}x${height}.png`);
      await settled();
      await check(
        `${label}: full measured extraction sweep fits the usable area`,
        `trace.filter(x=>x.stage==='extracting').length>1&&trace.filter(x=>x.stage==='extracting').every(x=>x.jacket.top>=Number(held.dataset.usableTop)-1&&x.jacket.bottom<=Number(held.dataset.usableBottom)+1&&x.jacket.left>=-1&&x.jacket.right<=innerWidth+1&&x.holder.bottom<=Number(held.dataset.usableBottom)+1)&&stageOrder('extracting','centering','held')`,
      );
      await check(
        `${label}: held size stays readable and background froze before movement`,
        `trace.every(x=>Math.abs(x.angle-frozen)<.0001)&&rect(study().querySelector('.object-position')).width>=Math.min(300,innerWidth-64)&&targets()&&neighborsStable()`,
      );
      await evaluate(`window.placedY=scrollY;traceOn=false;beginTrace()`);
      if (date === "09") {
        await click(".held .jacket");
        await click(".held .jacket");
        await settled();
        await click('.held [data-panel="right"]');
        await settled();
        await evaluate(`box.scrollTop=0`);
        await painted();
      }
      await click("[data-return]");
      await returned();
      await painted();
      await evaluate(`traceOn=false`);
      await check(
        `${label}: approach fades first, then unveiled insertion to the same current holder`,
        `stageOrder('approaching','inserting')&&trace.filter(x=>x.stage==='inserting').every(x=>x.wash===0&&x.jacket.top>=Number(held.dataset.usableTop)-1&&x.jacket.bottom<=Number(held.dataset.usableBottom)+1)&&document.querySelector('[data-date="${date}"] .jacket')===identity&&one()&&neighborsStable()`,
      );
      if (date === "09")
        await check(
          `${label}: open leaves gather before return page positioning`,
          `stageOrder('gathering','positioning-return','approaching','inserting')&&trace.filter(x=>x.stage==='gathering').every(x=>x.y===0)`,
        );
      await check(
        `${label}: final restoration retains selected holder and frozen angle`,
        `Math.abs(turn()-frozen)<.0001&&rect(document.querySelector('[data-date="${date}"] .slot-label')).top>=0&&rect(document.querySelector('[data-date="${date}"] .slot-label')).bottom<=innerHeight&&targets()`,
      );
      await evaluate(`window.finalY=scrollY;window.finalAngle=turn();box.scrollTop+=5`);
      await painted();
      await check(
        `${label}: only subsequent browsing changes the angle`,
        `scrollY>finalY&&turn()>finalAngle`,
      );
    }
    await capture(`compact-browsing-${width}x${height}.png`);
    await check(
      `staged ${width}x${height}: compact dates and touch areas remain legible`,
      `[...document.querySelectorAll('.slot-label strong')].every(e=>parseFloat(getComputedStyle(e).fontSize)>=24&&e.scrollWidth<=e.clientWidth+1&&rect(e).height<parseFloat(getComputedStyle(e).fontSize)*1.5)&&targets()&&document.documentElement.scrollWidth===innerWidth`,
    );
  }
  await viewport(375, 667);
  await painted();
  await evaluate(`box.scrollTop=0`);
  await painted();
  await evaluate(`document.querySelector('[data-date="09"] .slot-tap').click()`);
  await wait(`stage()==='extracting'`);
  await evaluate(
    `window.firstRoute=document.querySelector('.travel-shell').getAnimations()[0];firstRoute.pause();firstRoute.currentTime=0;window.mask=getComputedStyle(document.querySelector('.travel-clip')).clipPath`,
  );
  await check(
    "staged occlusion: reparented source remains masked by the next holder",
    `mask!=='none'&&one()`,
  );
  await evaluate(`firstRoute.finish()`);
  await settled();
  await click("[data-return]");
  await returned();
  // Keep an already feasible offset rather than repeatedly pulling to a fixed line.
  await evaluate(
    `window.suitableY=scrollY;document.querySelector('[data-date="09"] .slot-tap').click()`,
  );
  await settled();
  await check("staged fit: already suitable page position is retained", `scrollY===suitableY`);
  await click("[data-return]");
  await returned();
  for (const changed of ["geometry", "layout", "reduced", "user-scroll", "lost"]) {
    await evaluate(`box.scrollTop=0`);
    await painted();
    await evaluate(`document.querySelector('[data-date="09"] .slot-tap').click()`);
    await wait(`stage()==='extracting'`);
    if (changed === "geometry") await viewport(667, 375);
    if (changed === "layout")
      await evaluate(`document.querySelector('[data-away] .divider').style.height='1px'`);
    if (changed === "reduced")
      await command("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
    if (changed === "user-scroll") await evaluate(`box.scrollTop+=27`);
    if (changed === "lost") {
      await click("[data-lose-geometry]");
      await click("[data-return]");
      await check(
        "staged lost geometry is explicitly recovery, not full-path success",
        `stage()==='recovery'&&held.dataset.fit==='recovery'`,
      );
      await returned();
    } else {
      await painted();
      await check(
        `staged ${changed}: obsolete route settles to usable held actions`,
        `stage()==='held'&&!document.querySelector('.travel-shell')&&one()&&targets()`,
      );
      await click("[data-return]");
      await returned();
    }
    await viewport(375, 667);
    if (changed === "layout")
      await evaluate(`document.querySelector('[data-date="09"] .divider').style.height=''`);
    await command("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
    await painted();
  }
  for (const phase of [
    "positioning-pickup",
    "extracting",
    "centering",
    "positioning-return",
    "approaching",
    "inserting",
  ]) {
    await evaluate(`box.scrollTop=0;document.querySelector('[data-date="09"] .slot-tap').click()`);
    if (phase.includes("return") || ["approaching", "inserting"].includes(phase)) {
      await settled();
      await evaluate(`box.scrollTop=0`);
      await painted();
      await click("[data-return]");
    }
    await wait(`stage()==='${phase}'`);
    await evaluate(
      `window.stale=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean);window.earlyWash=wash();document.querySelector('[data-return]').click()`,
    );
    if (["positioning-pickup", "extracting"].includes(phase))
      await check(
        `staged ${phase}: early return avoids opaque centered detour`,
        `wash()<=earlyWash&&!['centering','held'].includes(stage())`,
      );
    await click("[data-return]");
    await returned();
    await evaluate(`window.finalY=scrollY;stale.forEach(f=>f());releaseStudyFrames()`);
    await painted();
    await check(
      `staged ${phase}: repeated exit cancels owned scroll and stale completions`,
      `held.hidden&&scrollY===finalY&&one()`,
    );
  }
  // Actual tap and conservative rejected contacts while the collection is unveiled.
  await evaluate(`box.scrollTop=0`);
  await painted();
  await evaluate(`document.querySelector('[data-date="09"] .slot-tap').click()`);
  await wait(`stage()==='positioning-pickup'`);
  await h.tap("[data-return]");
  await returned();
  await check(
    "staged positioning: real outside touch returns without waiting for centering",
    `held.hidden&&one()`,
  );
  await evaluate(`box.scrollTop=0`);
  await painted();
  await evaluate(`document.querySelector('[data-date="09"] .slot-tap').click()`);
  await wait(`stage()==='positioning-pickup'`);
  await command("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 20, y: 24 }],
  });
  await wait(`stage()==='extracting'`);
  await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await returned();
  await check(
    "staged stationary contact across owned positioning still returns",
    `held.hidden&&one()`,
  );
  await click("[data-reset-box]");
  await evaluate(`box.scrollTop=0`);
  await painted();
  await evaluate(`document.querySelector('[data-date="09"] .slot-tap').click()`);
  await wait(`stage()==='extracting'`);
  await evaluate(`
    const target=document.querySelector('[data-return]');
    target.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,clientX:20,clientY:24}));
    target.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,isPrimary:true}));
    target.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
  `);
  await check(
    "staged cancelled contact never becomes outside return",
    `!held.hasAttribute('data-returning')`,
  );
  await click(".held .jacket");
  await check(
    "staged explicit unwrap bypasses decorative extraction immediately",
    `stage()==='held'&&pose()==='closed'`,
  );
  await click(".held .jacket");
  await settled();
  await evaluate(
    `const selection=getSelection();selection.selectAllChildren(study().querySelector('.left-copy h2'));document.querySelector('[data-return]').click()`,
  );
  await check(
    "staged selection does not become outside return",
    `!held.hasAttribute('data-returning')&&pose()==='open'`,
  );
  await evaluate(
    `getSelection().removeAllRanges();window.frozen=turn();dispatchEvent(new Event('blur'));document.querySelector('[data-return]').click()`,
  );
  await click("[data-return]");
  await returned();
  await evaluate(`box.scrollTop+=10`);
  await painted();
  await check("staged final placement retains overlapping focus suspension", `turn()===frozen`);
  await evaluate(`dispatchEvent(new Event('focus'))`);
  await painted();
  // Lost positioning frames must not strand a transaction or later overwrite it.
  await evaluate(`box.scrollTop=0`);
  await painted();
  await evaluate(
    `pauseStudyFrames=true;document.querySelector('[data-date="14"] .slot-tap').click();window.heldBefore=turn()`,
  );
  await evaluate(`new Promise(resolve=>setTimeout(resolve,1100))`);
  await check(
    "staged dropped scroll frames have bounded recovery",
    `stage()==='held'&&turn()===heldBefore`,
  );
  await evaluate(
    `discardStudyFrames();document.querySelector('[data-return]').click();document.querySelector('[data-return]').click();window.afterDrop=scrollY;releaseStudyFrames()`,
  );
  await painted();
  await check(
    "staged dropped-scroll cleanup cannot restore old coordinates",
    `held.hidden&&scrollY===afterDrop&&one()`,
  );
  await h.pick("07");
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await painted();
  await click("[data-return]");
  await check("staged reduced: return places immediately", `held.hidden&&one()`);
  await evaluate(`document.querySelector('[data-date="14"] .slot-tap').click()`);
  await check(
    "staged reduced: pickup positions immediately with explicit actions",
    `stage()==='held'&&one()&&targets()`,
  );
  await click("[data-return]");
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await painted();
}
