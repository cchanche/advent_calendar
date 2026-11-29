// Input contract checks use real CDP touch/mouse contacts plus deliberately stale
// synthetic events. No command is invoked through the material-controller API.
export async function verifyRecordTap(h) {
  const { evaluate, check, click, tap, command, pick, settled, returned, painted, capture } = h;
  await click("[data-reset-box]");
  await pick("07");
  await check(
    "tap: collection contact only picks up the wrapped record",
    `pose()==='wrapped'&&one()`,
  );
  await tap(".held .jacket");
  await check(
    "tap: fresh held-record touch unwraps without opening",
    `pose()==='closed'&&study().hasAttribute('data-unwrapping')&&one()`,
  );
  await check(
    "tap: dedicated unwrap/open buttons are absent",
    `!study().querySelector('[data-unwrap], [data-open]')`,
  );
  await evaluate(
    `window.oldUnwrap=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean)`,
  );
  await tap(".held .jacket");
  await check(
    "tap: fresh contact opens left before paper decoration finishes",
    `pose()==='open'&&study().dataset.folding==='open'&&!study().hasAttribute('data-unwrapping')`,
  );
  await evaluate(`oldUnwrap.forEach(f=>f())`);
  await settled();
  await check(
    "tap: stale paper completion cannot close the opened sleeve",
    `pose()==='open'&&connected()`,
  );
  await click("[data-return]");
  await returned();

  await evaluate(`
    window.contact=(target,kind='pointerdown',extra={})=>target.dispatchEvent(new PointerEvent(kind,{bubbles:true,pointerId:71,pointerType:'touch',isPrimary:true,clientX:180,clientY:220,...extra}));
    window.contactClick=target=>target.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
    window.syntheticTap=target=>{contact(target);contact(target,'pointerup');contactClick(target)};
    window.tapScrollEvents=[];
    window.observeTapScroll=e=>{const s=document.querySelector('.held-scroll');if(!s.contains(e.target))return;const p=e.changedTouches?.[0]??e;tapScrollEvents.push({type:e.type,trusted:e.isTrusted,top:s.scrollTop,active:e.touches?.length??null,x:p.clientX??null,y:p.clientY??null,wrapped:pose()==='wrapped'});};
  `);
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    const scrollHeight = height === 667 ? 540 : height;
    const scrollLabel = `${width}x${scrollHeight}${height === 667 ? " reduced-height proxy, not Safari controls" : " target layout"}`;
    await h.viewport(width, height);
    await painted();
    await h.recordViewport();
    await click("[data-reset-box]");
    await pick("07");
    await capture(`wrapped-${width}x${height}.png`);
    await check(
      `tap ${width}x${height}: wrapped object is reachable without caption or dedicated action`,
      `(()=>{const e=study().querySelector('.jacket'),r=rect(e),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width>=44&&r.height>=44&&e.contains(hit)&&!study().querySelector('.pose-caption,[data-unwrap],[data-open]')&&targets()})()`,
    );
    for (const rejected of [
      "drag",
      "release-moved",
      "native-drag",
      "cancel",
      "pinch",
      "selection",
      "scroll",
      "wheel",
      "control",
      "wrapper",
    ]) {
      if (rejected === "scroll") {
        // Expand the existing lab to expose real scroll range; no synthetic CSS.
        try {
          if (scrollHeight !== height) await h.viewport(width, scrollHeight);
          await painted();
          await click(".held-lab summary");
          await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
          await painted();
          h.recordTapObservations.push({
            viewport: [width, scrollHeight],
            viewportKind: scrollLabel,
            kind: "expanded-lab range precondition",
            state: await evaluate(
              `(()=>{const s=document.querySelector('.held-scroll');return {open:document.querySelector('.held-lab').open,top:s.scrollTop,scrollHeight:s.scrollHeight,clientHeight:s.clientHeight,stage:held.dataset.stage,pose:pose()}})()`,
            ),
          });
          await check(
            `tap ${scrollLabel}: existing expanded lab supplies settled scroll range`,
            `document.querySelector('.held-lab').open&&document.querySelector('.held-scroll').scrollTop===0&&document.querySelector('.held-scroll').scrollHeight-document.querySelector('.held-scroll').clientHeight>=16&&held.dataset.stage==='held'&&pose()==='wrapped'`,
          );
          await evaluate(
            `tapScrollEvents=[];document.querySelector('.held-scroll').addEventListener('scroll',observeTapScroll,{capture:true,passive:true});window.target=study().querySelector('.jacket');window.tapScrollStart=document.querySelector('.held-scroll').scrollTop;contact(target);document.querySelector('.held-scroll').scrollTop=tapScrollStart+16`,
          );
          try {
            await h.wait(
              `tapScrollEvents.some(e=>e.type==='scroll'&&e.top!==tapScrollStart)&&document.querySelector('.held-scroll').scrollTop!==tapScrollStart`,
            );
            await evaluate(`contact(target,'pointerup');contactClick(target);contactClick(target)`);
            await check(
              `tap ${scrollLabel}: browser-delivered programmatic offset change cancels synthetic contact and stale clicks`,
              `tapScrollEvents.some(e=>e.type==='scroll'&&e.top!==tapScrollStart)&&document.querySelector('.held-scroll').scrollTop!==tapScrollStart&&pose()==='wrapped'&&!held.hasAttribute('data-returning')&&one()`,
            );
          } finally {
            h.recordTapObservations.push({
              viewport: [width, scrollHeight],
              viewportKind: scrollLabel,
              kind: "synthetic pointer contact with programmatic offset change; browser-delivered scroll is not user-input proof",
              events: await evaluate(`tapScrollEvents`),
            });
            await evaluate(
              `document.querySelector('.held-scroll').removeEventListener('scroll',observeTapScroll,true)`,
            );
            await evaluate(
              `document.querySelector('.held-lab').open=false;document.querySelector('.held-scroll').scrollTop=0`,
            );
            await painted();
          }
        } finally {
          await evaluate(
            `document.querySelector('.held-lab').open=false;document.querySelector('.held-scroll').scrollTop=0`,
          );
          if (scrollHeight !== height) await h.viewport(width, height);
          await painted();
        }
        continue;
      }
      await evaluate(`
        window.target=study().querySelector('.jacket');
        contact(target);
        ${rejected === "drag" ? "contact(target,'pointermove',{clientX:202});contact(target,'pointermove');" : ""}
        ${rejected === "native-drag" ? "target.dispatchEvent(new Event('dragstart',{bubbles:true}));" : ""}
        ${rejected === "cancel" ? "contact(target,'pointercancel');" : ""}
        ${rejected === "pinch" ? "contact(document.querySelector('[data-return]'),'pointerdown',{isPrimary:false,pointerId:72});contact(document.querySelector('[data-return]'),'pointerup',{isPrimary:false,pointerId:72});" : ""}
        ${rejected === "selection" ? "getSelection().selectAllChildren(study().querySelector('.gift-tag'));document.dispatchEvent(new Event('selectionchange'));getSelection().removeAllRanges();" : ""}
        ${rejected === "wheel" ? "target.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:20}));" : ""}
        ${rejected === "control" ? "contact(document.querySelector('.held-lab summary'));" : ""}
        ${rejected === "wrapper" ? "contact(study().querySelector('.scene-window'));" : ""}
        contact(target,'pointerup',${rejected === "release-moved" ? "{clientX:204}" : "{}"});contactClick(target);
      `);
      await check(
        `tap ${width}x${height}: ${rejected} contact cannot unwrap`,
        `pose()==='wrapped'&&!held.hasAttribute('data-returning')`,
      );
    }
    try {
      if (scrollHeight !== height) await h.viewport(width, scrollHeight);
      await painted();
      await click(".held-lab summary");
      await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
      await painted();
      await check(
        `tap ${scrollLabel}: native gesture fixture has existing held scroll range`,
        `document.querySelector('.held-lab').open&&document.querySelector('.held-scroll').scrollTop===0&&document.querySelector('.held-scroll').scrollHeight-document.querySelector('.held-scroll').clientHeight>=16&&pose()==='wrapped'`,
      );
      const scrollPoint = await evaluate(
        `(()=>{const e=study().querySelector('.jacket'),r=rect(e);for(const f of [.65,.5,.35]){const x=Math.max(40,Math.min(innerWidth-40,r.x+r.width*.5)),y=Math.max(100,Math.min(innerHeight-40,r.y+r.height*f));if(e.contains(document.elementFromPoint(x,y)))return {x,y};}throw new Error('No visible wrapped scrolling target')})()`,
      );
      await evaluate(
        `tapScrollEvents=[];window.tapScrollStart=document.querySelector('.held-scroll').scrollTop;['touchstart','touchmove','touchend','scroll'].forEach(type=>document.querySelector('.held-scroll').addEventListener(type,observeTapScroll,{capture:true,passive:true}))`,
      );
      try {
        await h.path(scrollPoint, 0, -60);
        await h.wait(`tapScrollEvents.some(e=>e.type==='scroll'&&e.top>tapScrollStart)`);
        await check(
          `tap ${scrollLabel}: trusted vertical touch scrolls held content without unwrap or return`,
          `tapScrollEvents.some(e=>e.type==='touchstart'&&e.trusted&&e.active===1)&&tapScrollEvents.some(e=>e.type==='touchmove'&&e.trusted&&e.active===1)&&tapScrollEvents.some(e=>e.type==='scroll'&&e.top>tapScrollStart)&&tapScrollEvents.some(e=>e.type==='touchend'&&e.trusted&&e.active===0)&&window.touchDelivery.active.length===0&&pose()==='wrapped'&&!held.hasAttribute('data-returning')&&one()`,
        );
      } finally {
        h.recordTapObservations.push({
          viewport: [width, scrollHeight],
          viewportKind: scrollLabel,
          kind: "native CDP vertical touch with actual held-scroll displacement",
          events: await evaluate(`tapScrollEvents`),
        });
        await evaluate(
          `['touchstart','touchmove','touchend','scroll'].forEach(type=>document.querySelector('.held-scroll').removeEventListener(type,observeTapScroll,true))`,
        );
        await evaluate(`document.querySelector('.held-lab').open=false`);
      }
    } finally {
      await evaluate(
        `document.querySelector('.held-lab').open=false;document.querySelector('.held-scroll').scrollTop=0`,
      );
      if (scrollHeight !== height) await h.viewport(width, height);
      await painted();
    }
    await click("[data-return]");
    await returned();
    await pick("07");
    // A genuinely new pickup owns its reset offsets and clears the previous
    // operation's wheel/touch intent. No input probe precedes this fresh contact.
    await check(
      `tap ${width}x${height}: scroll-rejected record remains wrapped on fresh pickup`,
      `pose()==='wrapped'&&held.dataset.stage==='held'&&one()`,
    );
    await evaluate(
      `window.target=study().querySelector('.jacket');window.tapOwnedTop=document.querySelector('.held-scroll').scrollTop;window.tapOwnedLeft=document.querySelector('.held-scroll').scrollLeft;contact(target);document.querySelector('.held-scroll').dispatchEvent(new Event('scroll'));contact(target,'pointerup');contactClick(target)`,
    );
    await check(
      `tap ${width}x${height}: synthetic unchanged owned notification preserves one fresh stationary unwrap`,
      `document.querySelector('.held-scroll').scrollTop===tapOwnedTop&&document.querySelector('.held-scroll').scrollLeft===tapOwnedLeft&&pose()==='closed'&&!study().dataset.folding&&!held.hasAttribute('data-returning')&&one()`,
    );
    await evaluate(
      `contactClick(target);target.dispatchEvent(new PointerEvent('click',{bubbles:true,pointerType:'touch',pointerId:71,detail:0}))`,
    );
    await check(
      `tap ${width}x${height}: one contact and duplicate/synthesized clicks unwrap only`,
      `pose()==='closed'`,
    );
    await h.wait(`!study().hasAttribute('data-unwrapping')`);
    await check(
      `tap ${width}x${height}: paper completion remains closed without automatic opening`,
      `pose()==='closed'&&!study().hasAttribute('data-unwrapping')`,
    );
    await capture(`closed-${width}x${height}.png`);
    await check(
      `tap ${width}x${height}: revealed closed cover remains reachable without instructional chrome`,
      `(()=>{const e=study().querySelector('.jacket'),r=rect(e),image=e.querySelector('.album-cover');return pose()==='closed'&&!study().querySelector('.pose-caption')&&image.complete&&image.naturalWidth>=1000&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&targets()})()`,
    );
    await tap(".held .jacket");
    await tap(".held .scene-window");
    await check(
      `tap ${width}x${height}: ordinary scene contact settles opening`,
      `pose()==='open'&&!study().dataset.folding&&connected()`,
    );
    await capture(`left-${width}x${height}.png`);
    await h.swipePanel("right");
    await settled();
    await tap(".held .right-copy");
    await check(
      `tap ${width}x${height}: reading touch does not reopen or change panel`,
      `pose()==='right'&&connected()`,
    );
    await tap("[data-return]");
    await returned();
    await pick("07");
    await check(
      `tap ${width}x${height}: repick after reading returns the unwrapped closed cover`,
      `pose()==='closed'`,
    );
    await tap(".held .jacket");
    await check(
      `tap ${width}x${height}: fresh cover contact after repick opens left`,
      `pose()==='open'`,
    );
    await settled();
    await evaluate(
      `window.lateTarget=study().querySelector('.jacket');contact(lateTarget);document.querySelector('[data-return]').click();contact(lateTarget,'pointerup');contactClick(lateTarget)`,
    );
    await check(
      `tap ${width}x${height}: outside return wins over an unreleased contact`,
      `held.hasAttribute('data-returning')&&pose()==='closed'`,
    );
    await click("[data-return]");
    await returned();
    await evaluate(`contactClick(lateTarget)`);
    await check(
      `tap ${width}x${height}: late click cannot reopen after placement`,
      `held.hidden&&one()`,
    );
  }
  await h.viewport(375, 667);
  await painted();
  await click("[data-reset-box]");
  await pick("09");
  await click("[data-return]");
  await returned();
  await painted();
  await evaluate(
    `document.querySelector('[data-date="09"] .slot-tap').click();window.earlyStage=held.dataset.stage;study().querySelector('.jacket').click()`,
  );
  await check(
    "tap: fresh click bypasses pickup decoration and unwraps immediately",
    `['positioning-pickup','extracting','centering'].includes(earlyStage)&&held.dataset.stage==='held'&&pose()==='closed'&&study().hasAttribute('data-unwrapping')`,
  );
  await click("[data-return]");
  await click("[data-return]");
  await returned();
  await click("[data-reset-box]");
  await pick("07");
  await click("[data-return]");
  await returned();
  await painted();
  await evaluate(`document.querySelector('[data-date="07"] .slot-tap').click()`);
  await h.wait(`held.dataset.stage==='extracting'`);
  await evaluate(
    `(()=>{const route=document.querySelector('.travel-shell').getAnimations()[0];route.pause();route.currentTime=route.effect.getTiming().duration*.8})()`,
  );
  await painted();
  const earlyPoint = await evaluate(
    `(()=>{const r=rect(study().querySelector('.jacket'));return {x:r.x+r.width/2,y:r.y+r.height/2}})()`,
  );
  await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [earlyPoint] });
  await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await check(
    "tap: real fresh touch during extraction unwraps without waiting",
    `held.dataset.stage==='held'&&pose()==='closed'&&study().hasAttribute('data-unwrapping')`,
  );
  await click("[data-return]");
  await click("[data-return]");
  await returned();
  await pick("09");
  await click(".held .jacket");
  await h.wait(`!study().hasAttribute('data-unwrapping')`);
  await evaluate(
    `window.mouseTarget=study().querySelector('.jacket');mouseTarget.scrollIntoView({block:'nearest'})`,
  );
  await painted();
  const point = await evaluate(
    `(()=>{const r=rect(mouseTarget);return {x:r.x+r.width/2,y:r.y+r.height/2}})()`,
  );
  await command("Input.dispatchMouseEvent", {
    type: "mousePressed",
    button: "left",
    clickCount: 1,
    ...point,
  });
  await command("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    button: "left",
    clickCount: 1,
    ...point,
  });
  await check("tap: real mouse click opens the revealed closed cover", `pose()==='open'`);
  await click("[data-return]");
  await click("[data-return]");
  await returned();
  // Carryover from the collection must not retarget the now-held object.
  await click("[data-reset-box]");
  await evaluate(
    `const slot=document.querySelector('[data-date="07"] .slot-tap');syntheticTap(slot);contactClick(study().querySelector('.jacket'))`,
  );
  await check("tap: retargeted pickup synthesized click cannot unwrap", `pose()==='wrapped'`);
  await click("[data-return]");
  await click("[data-return]");
  await returned();
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await painted();
  await click("[data-reset-box]");
  await pick("07");
  await tap(".held .jacket");
  await check(
    "tap: reduced-motion unwrap stays closed with one contact",
    `pose()==='closed'&&!study().hasAttribute('data-unwrapping')`,
  );
  await tap(".held .jacket");
  await check(
    "tap: reduced-motion fresh cover tap opens immediately",
    `pose()==='open'&&!study().dataset.folding&&connected()`,
  );
  await click("[data-return]");
  await returned();
  await click("[data-reset-box]");
  await pick("07");
  await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1.5 });
  await painted();
  await evaluate(`syntheticTap(study().querySelector('.jacket'))`);
  await check(
    "tap: fresh stationary contact remains usable after zoom settles",
    `visualViewport.scale>1&&pose()==='closed'`,
  );
  await click("[data-return]");
  await returned();
  await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
  await command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
}
