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
        `!held.hidden&&wash()===0&&outsidePoint()!==null&&neighborsStable()`,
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
        await h.swipePanel("right");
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
    touchPoints: [await evaluate(`outsidePoint()`)],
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

// The original swipe helper's scrollIntoView produces the observed reading residue;
// this is not proof of user vertical scrolling. Preserve the next pickup's full
// path. Notification probes are synthetic; separate wheel/touch probes use CDP.
export async function verifyOwnedHeldScroll(h) {
  const { evaluate, check, wait, click, painted, viewport, settled, returned, command } = h;
  await viewport(667, 375);
  await painted();
  await click("[data-reset-box]");
  await evaluate(`
    window.ownedScroller=document.querySelector('.held-scroll');
    window.ownedEvents=[];window.ownedTrace=[];window.ownedTraceOn=false;
    window.ownedAngle=()=>parseFloat(document.querySelector('[data-turntable-moving]').style.transform.slice(7));
    window.ownedRecord=(e,boundary)=>{
      if(!ownedScroller.contains(e.target))return;
      ownedEvents.push({type:e.type,boundary,trusted:e.isTrusted,stage:held.dataset.stage,
        animation:window.ownedPickupAnimation?.playState??null,
        top:ownedScroller.scrollTop,left:ownedScroller.scrollLeft,
        inside:ownedScroller.contains(e.target),returning:held.hasAttribute('data-returning')});
      if(ownedEvents.length>120)ownedEvents.shift();
    };
    window.ownedObserve=e=>ownedRecord(e,'before');
    window.ownedObserveAfter=e=>ownedRecord(e,'after');
    ['scroll','wheel','touchmove'].forEach(type=>{
      document.addEventListener(type,ownedObserve,{capture:true,passive:true});
      ownedScroller.addEventListener(type,ownedObserveAfter,{passive:true});
    });
    window.beginOwnedTrace=()=>{
      ownedTrace=[];ownedTraceOn=true;
      const frame=()=>{if(!ownedTraceOn)return;const jacket=document.querySelector('.held .object-position'),holder=document.querySelector('[data-away] .divider');
        ownedTrace.push({stage:held.dataset.stage,angle:ownedAngle(),wash:+getComputedStyle(document.querySelector('.handling-wash')).opacity,
          jacket:jacket?rect(jacket):null,holder:holder?rect(holder):null});requestAnimationFrame(frame);};frame();
    };
    window.ownedOrder=(...names)=>{const stages=ownedTrace.map(x=>x.stage);let i=-1;return names.every(n=>(i=stages.indexOf(n,i+1))>=0)};
    window.ownedContained=()=>ownedTrace.filter(x=>x.stage==='extracting').length>1&&ownedTrace.filter(x=>x.stage==='extracting').every(x=>x.wash===0&&x.jacket.top>=Number(held.dataset.usableTop)-1&&x.jacket.bottom<=Number(held.dataset.usableBottom)+1&&x.jacket.left>=-1&&x.jacket.right<=innerWidth+1&&x.holder.bottom<=Number(held.dataset.usableBottom)+1);
  `);
  const observations = h.observations;
  try {
    await h.pick("09");
    await click(".held .jacket");
    await click(".held .jacket");
    await settled();
    await h.swipePanel("right");
    await settled();
    await check(
      "owned scroll regression: landscape right reading leaves the observed 5px residue",
      `pose()==='right'&&ownedScroller.scrollTop===5&&one()`,
    );
    await evaluate(`box.scrollTop=0`);
    await painted();
    await click("[data-return]");
    await returned();
    // Preserve the original return/reparent clamp and queued reset notification.
    // Do not zero the scroller or suppress its events in the fixture.
    await evaluate(
      `box.scrollTop+=document.querySelector('[data-date="14"].slot').getBoundingClientRect().top+20`,
    );
    await painted();
    await wait(
      `[...document.querySelectorAll('.slot-anchor')].every(e=>!e.getAnimations().length)`,
    );
    await evaluate(
      `window.ownedIdentity=document.querySelector('[data-date="14"] .jacket');window.ownedFrozen=ownedAngle();beginOwnedTrace();document.querySelector('[data-date="14"] .slot-tap').click()`,
    );
    await wait(`held.dataset.stage==='extracting'`);
    await check(
      "owned scroll regression: reset notification leaves final-holder extraction unveiled",
      `+getComputedStyle(document.querySelector('.handling-wash')).opacity===0&&study().querySelector('.jacket')===ownedIdentity&&one()`,
    );
    await settled();
    await check(
      "owned scroll regression: full final-holder extraction and centering survive reading residue",
      `ownedOrder('extracting','centering','held')&&ownedContained()&&ownedTrace.every(x=>x.angle===ownedFrozen)&&study().querySelector('.jacket')===ownedIdentity&&one()`,
    );
    observations.residueJourney = await evaluate(
      `({events:[...ownedEvents],stages:ownedTrace.map(x=>x.stage),finalHeldTop:ownedScroller.scrollTop})`,
    );
    await evaluate(`ownedTraceOn=false`);
    await click("[data-return]");
    await returned();

    const start = async () => {
      await evaluate(`box.scrollTop=0`);
      await painted();
      await evaluate(
        `ownedEvents=[];window.ownedFrozen=ownedAngle();document.querySelector('[data-date="14"] .slot-tap').click()`,
      );
      await check(
        "owned scroll fixture: next probe starts during positioning",
        `held.dataset.stage==='positioning-pickup'&&one()`,
      );
    };
    await start();
    await evaluate(
      `ownedScroller.dispatchEvent(new Event('scroll'));ownedScroller.dispatchEvent(new Event('scroll'))`,
    );
    await check(
      "owned scroll synthetic: repeated synchronous equal-offset notifications retain positioning",
      `held.dataset.stage==='positioning-pickup'&&ownedAngle()===ownedFrozen`,
    );
    await wait(`held.dataset.stage==='extracting'`);
    await evaluate(
      `ownedScroller.dispatchEvent(new Event('scroll'));ownedScroller.dispatchEvent(new Event('scroll'))`,
    );
    await check(
      "owned scroll synthetic: equal-offset notifications delivered later in extraction cannot skip it",
      `held.dataset.stage==='extracting'&&ownedAngle()===ownedFrozen&&one()`,
    );
    await settled();
    await click("[data-return]");
    await returned();

    const visibleHeldPoint = () =>
      evaluate(
        `(()=>{for(let y=40;y<innerHeight-30;y+=16)for(let x=40;x<innerWidth-30;x+=24){const t=document.elementFromPoint(x,y);if(t?.closest('.held-scroll')&&!t.closest('button,label,input,a,summary'))return {x,y};}throw new Error('No visible held input target');})()`,
      );
    for (const input of ["wheel", "touch"]) {
      await start();
      await wait(`held.dataset.stage==='extracting'`);
      await evaluate(
        `window.ownedPickupAnimation=document.querySelector('.travel-shell').getAnimations().find(a=>a.playState==='running');if(!ownedPickupAnimation)throw new Error('No active pickup animation');ownedPickupAnimation.pause();ownedPickupAnimation.currentTime=ownedPickupAnimation.effect.getComputedTiming().duration*.5;ownedEvents=[]`,
      );
      await painted();
      await check(
        `owned scroll controlled ${input}: native-input probe requires paused active extraction`,
        `held.dataset.stage==='extracting'&&ownedPickupAnimation.playState==='paused'&&!!document.querySelector('.travel-shell')`,
      );
      const point = await visibleHeldPoint();
      if (input === "wheel") {
        await command("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          ...point,
          deltaX: 0,
          deltaY: 24,
        });
      } else {
        await h.path(point, 0, -24);
      }
      await painted();
      await check(
        `owned scroll controlled native ${input}: delivered input cancels paused extraction in its handling event`,
        `held.dataset.stage==='held'&&ownedEvents.some(e=>e.type==='${input === "wheel" ? "wheel" : "touchmove"}'&&e.boundary==='before'&&e.trusted&&e.inside&&e.stage==='extracting'&&e.animation==='paused')&&ownedEvents.some((e,i)=>e.boundary==='before'&&e.trusted&&e.stage==='extracting'&&e.animation==='paused'&&ownedEvents[i+1]?.type===e.type&&ownedEvents[i+1]?.boundary==='after'&&ownedEvents[i+1]?.stage==='held'&&ownedEvents[i+1]?.animation==='idle')&&ownedAngle()===ownedFrozen&&one()&&!document.querySelector('.travel-shell')`,
      );
      observations[input] = await evaluate(
        `({events:[...ownedEvents],top:ownedScroller.scrollTop})`,
      );
      await click("[data-return]");
      await returned();
    }

    for (const input of ["wheel", "touchmove"]) {
      await start();
      await wait(`held.dataset.stage==='extracting'`);
      await evaluate(`window.ownedEqualTop=ownedScroller.scrollTop;window.ownedEqualLeft=ownedScroller.scrollLeft;
        ${input === "wheel" ? "ownedScroller.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:24}));" : `(()=>{const target=ownedScroller,start=new Touch({identifier:901,target,clientX:180,clientY:180}),end=new Touch({identifier:901,target,clientX:180,clientY:156});target.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[start],targetTouches:[start],changedTouches:[start]}));target.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,touches:[end],targetTouches:[end],changedTouches:[end]}));target.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],targetTouches:[],changedTouches:[end]}));})()`}
        ownedScroller.dispatchEvent(new Event('scroll'));`);
      await check(
        `owned scroll synthetic ${input}: equal-offset input notification is not mistaken for reset bookkeeping`,
        `held.dataset.stage==='held'&&ownedScroller.scrollTop===ownedEqualTop&&ownedScroller.scrollLeft===ownedEqualLeft&&ownedAngle()===ownedFrozen&&one()&&ownedEvents.some(e=>e.type==='${input}'&&!e.trusted&&e.inside)`,
      );
      await click("[data-return]");
      await returned();
    }

    await h.pick("09");
    await click(".held .jacket");
    await click(".held .jacket");
    await settled();
    await h.swipePanel("right");
    await settled();
    await evaluate(
      `ownedEvents=[];window.ownedReturnIdentity=study().querySelector('.jacket');window.ownedReturnAngle=ownedAngle()`,
    );
    await click("[data-return]");
    await evaluate(
      `document.getAnimations().filter(a=>a.effect?.target?.closest('.held')).forEach(a=>{a.pause();a.currentTime=100})`,
    );
    await check(
      "owned scroll return fixture: open record is actively gathering",
      `held.dataset.stage==='gathering'&&held.hasAttribute('data-returning')`,
    );
    const returningPoint = await visibleHeldPoint();
    await command("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      ...returningPoint,
      deltaX: 0,
      deltaY: 24,
    });
    await painted();
    await check(
      "owned scroll native wheel: genuine reading input cannot defeat return precedence",
      `held.hidden&&one()&&document.querySelector('[data-date="09"] .jacket')===ownedReturnIdentity&&ownedAngle()===ownedReturnAngle&&ownedEvents.some(e=>e.type==='wheel'&&e.trusted&&e.inside&&e.stage==='gathering')`,
    );

    // An ordinary synthetic scroll event carries no generation identity. This
    // probes an indistinguishable late notification after immediate repick, not
    // proof that an event retained an actual prior-generation browser queue entry.
    await start();
    await evaluate(
      `document.querySelector('[data-return]').click();document.querySelector('[data-return]').click();window.ownedReturned=held.hidden;document.querySelector('[data-date="14"] .slot-tap').click();window.ownedNewIdentity=study().querySelector('.jacket');ownedScroller.dispatchEvent(new Event('scroll'))`,
    );
    await check(
      "owned scroll synthetic: indistinguishable late notification after repeat return and repick retains route",
      `ownedReturned&&!held.hidden&&['positioning-pickup','extracting'].includes(held.dataset.stage)&&study().querySelector('.jacket')===ownedNewIdentity&&one()`,
    );
    await settled();
    await click("[data-return]");
    await returned();
    await evaluate(`ownedScroller.dispatchEvent(new Event('scroll'))`);
    await check(
      "owned scroll synthetic: extra notification after final reparent cannot reopen or duplicate",
      `held.hidden&&document.querySelector('[data-date="14"] .jacket')===ownedNewIdentity&&one()`,
    );
  } finally {
    observations.final = await evaluate(
      `({events:[...ownedEvents],trace:[...ownedTrace],stage:held.dataset.stage,top:ownedScroller.scrollTop,left:ownedScroller.scrollLeft,angle:ownedAngle()})`,
    );
    await evaluate(
      `ownedTraceOn=false;['scroll','wheel','touchmove'].forEach(type=>{document.removeEventListener(type,ownedObserve,true);ownedScroller.removeEventListener(type,ownedObserveAfter)})`,
    );
  }
  return observations;
}
