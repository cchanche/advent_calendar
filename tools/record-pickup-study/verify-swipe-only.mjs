// Swipe-r1: all navigation evidence uses CDP touch contacts, never hidden labels.
export async function verifySwipeOnly(h) {
  const {
    evaluate,
    check,
    click,
    tap,
    pick,
    settled,
    returned,
    painted,
    capture,
    path,
    command,
    swipePanel,
  } = h;
  await evaluate(
    `window.swipeEvents=[];window.traceSwipe=${h.diagnosticOnly ? "false" : "true"};['pointerdown','pointercancel','touchstart','touchmove','touchend','touchcancel','scroll','selectionchange','selectstart'].forEach(type=>document.addEventListener(type,e=>{if(!traceSwipe)return;swipeEvents.push({type,tag:e.target.tagName,className:typeof e.target.className==='string'?e.target.className:undefined,targetPanel:e.target.closest?.('.inside-copy')?.className,pose:pose(),fold:study()?.dataset.folding,travel:study()?.dataset.travelling,points:[...(e.changedTouches??[])].map(t=>({id:t.identifier,x:t.clientX,y:t.clientY})),contacts:e.touches?.length,defaultPrevented:e.defaultPrevented,selectionCollapsed:getSelection().isCollapsed,scale:visualViewport.scale,offsets:{page:[scrollX,scrollY],held:[document.querySelector('.held-scroll').scrollLeft,document.querySelector('.held-scroll').scrollTop],scene:study()?[study().querySelector('.scene-window').scrollLeft,study().querySelector('.scene-window').scrollTop]:null,panels:[...document.querySelectorAll('.held .inside-copy')].map(p=>({className:p.className,x:p.scrollLeft,y:p.scrollTop}))}});if(swipeEvents.length>100)swipeEvents.shift()},{passive:true,capture:true}));`,
  );
  const point = async (side, fraction = 0.5) => {
    await evaluate(`study().querySelector('.${side}-copy').scrollIntoView({block:'center'})`);
    await painted();
    return evaluate(
      `(()=>{const r=rect(study().querySelector('.${side}-copy'));return {x:r.x+r.width*${fraction},y:Math.max(50,Math.min(innerHeight-50,r.y+r.height*.5))}})()`,
    );
  };
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    const label = `swipe ${width}x${height}`;
    await h.viewport(width, height);
    await painted();
    await h.recordViewport();
    await click("[data-reset-box]");
    await pick("07");
    await evaluate(
      `window.swipeIdentity=study().querySelector('.jacket');window.swipeAngle=document.querySelector('[data-turntable-moving]').style.transform`,
    );
    await tap(".held .jacket");
    await h.wait(`!study().hasAttribute('data-unwrapping')`);
    await tap(".held .jacket");
    await evaluate(
      `window.oldOpening=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean);[...document.getAnimations()].forEach(a=>{if(a.effect?.target?.closest('.held')){a.pause();a.currentTime=300}})`,
    );
    await painted();
    await check(
      `${label}: paused opening retains left-first intent without controls`,
      `pose()==='open'&&study().dataset.folding==='open'&&!study().querySelector('[data-panel],.panel-controls')&&!study().textContent.match(/See both halves|View (left|right) inside/)`,
    );
    // The whole first contact belongs to settlement, even with sideways movement.
    const openingPoint = await evaluate(
      `(()=>{const r=rect(study().querySelector('.scene-window'));return {x:innerWidth/2,y:Math.max(40,Math.min(innerHeight-40,r.y+r.height*.5))}})()`,
    );
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [openingPoint] });
    await check(
      `${label}: actual touch settles paused opening immediately`,
      `pose()==='open'&&!study().dataset.folding&&connected()`,
    );
    await command("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: openingPoint.x - 80, y: openingPoint.y }],
    });
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await evaluate(`oldOpening.forEach(f=>f())`);
    await check(
      `${label}: same opening contact and stale finish cannot switch or reclose`,
      `pose()==='open'&&!study().dataset.folding&&connected()`,
    );
    await swipePanel("right");
    await check(
      `${label}: fresh real leftward swipe reaches right during normal motion`,
      `pose()==='right'&&study().dataset.travelling==='right'`,
    );
    await evaluate(
      `window.oldTravel=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean);study().querySelector('.object-position').getAnimations().forEach(a=>{a.pause();a.currentTime=220})`,
    );
    await painted();
    const settlingPoint = await evaluate(
      `(()=>{const r=rect(study().querySelector('.scene-window'));return {x:innerWidth/2,y:Math.max(45,Math.min(innerHeight-45,r.y+r.height*.5))}})()`,
    );
    await path(settlingPoint, 80, 0);
    await check(
      `${label}: one travelling contact settles right and cannot reverse`,
      `pose()==='right'&&!study().dataset.travelling&&connected()`,
    );
    await check(
      `${label}: settling contact leaves no text selection or zoom blocking a fresh swipe`,
      `getSelection().isCollapsed&&visualViewport.scale===1`,
    );
    if (h.diagnosticOnly) {
      await evaluate(`window.traceSwipe=true;window.swipeEvents=[];window.swipeCandidateTrace=[]`);
      if (process.env.STUDY_CANDIDATE_TRACE === "1") {
        await command("Debugger.enable");
        const conditions = [
          [
            367,
            `{kind:'start',settlingTouch,pose:currentPose(),fold:study.dataset.folding,travel:study.dataset.travelling,contacts:event.touches.length,ids:[...event.touches].map(t=>t.identifier),target:event.target.className,control:!!event.target.closest(controls),samePanel:event.target.closest('.inside-copy')===study.querySelector(currentPose()==='open'?'.left-copy':'.right-copy'),selection:hasSelection(),zoom:zoomed(),prevented:event.defaultPrevented,sceneContains:scene.contains(event.target)}`,
          ],
          [
            380,
            `{kind:'first-guard-rejected',settlingTouch,contacts:event.touches.length,prevented:event.defaultPrevented,selection:hasSelection(),zoom:zoomed()}`,
          ],
          [382, `{kind:'pose-guard',pose:currentPose(),fold:study.dataset.folding}`],
          [
            387,
            `{kind:'panel-guard',samePanel:panel===study.querySelector(source==='open'?'.left-copy':'.right-copy'),panelClass:panel?.className,source}`,
          ],
          [390, `{kind:'edge-guard',x:touch.clientX,width,browserEdge}`],
          [
            402,
            `{kind:'candidate-created',id:swipe?.id,source:swipe?.source,x:swipe?.x,y:swipe?.y,top:swipe?.top,pageX:swipe?.pageX,pageY:swipe?.pageY}`,
          ],
          [
            410,
            `{kind:'distance',id:touch.identifier,x:touch.clientX,y:touch.clientY,dx,dy,distance,moved,farthest:swipe.farthest,selection:hasSelection(),zoom:zoomed(),panelScroll:swipe.panel.scrollTop,initialScroll:swipe.top,pageX:scrollX,pageY:scrollY,initialPageX:swipe.pageX,initialPageY:swipe.pageY}`,
          ],
          [
            440,
            `{kind:'end',settlingTouch,candidate:!!swipe,ids:[...event.changedTouches].map(t=>t.identifier),contacts:event.touches.length,prevented:event.defaultPrevented}`,
          ],
          [450, `{kind:'commit',commit,destination}`],
          [
            27,
            `{kind:'cancel',candidate:!!swipe,settlingTouch,callsite:(new Error().stack??'').split('\\n').slice(1,4).map(s=>s.replace(/(?:file|https?):\\/\\/[^ )]+/g,'<LOCAL_SCRIPT>'))}`,
          ],
        ];
        for (const [lineNumber, fields] of conditions)
          await command("Debugger.setBreakpointByUrl", {
            urlRegex: "record-material-study/study\\.js$",
            lineNumber,
            condition: `(study===window.study()&&window.traceSwipe&&window.swipeCandidateTrace.push(${fields}),false)`,
          });
      }
    }
    await swipePanel("open");
    await settled();
    await check(
      `${label}: fresh rightward swipe selects left before stale callback replay`,
      `pose()==='open'&&connected()`,
    );
    if (h.diagnosticOnly) return;
    await evaluate(`oldTravel.forEach(f=>f())`);
    await check(
      `${label}: fresh rightward swipe reaches left and rejects stale completion`,
      `pose()==='open'&&connected()&&study().querySelector('.jacket')===swipeIdentity`,
    );
    await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
    await painted();
    await capture(`swipe-left-${width}x${height}.png`);
    await check(
      `${label}: readable square, long fixtures, metadata and quiet presentation retained`,
      `rect(study().querySelector('.object-position')).width===${width === 375 ? 311 : 340}&&study().querySelector('.left-copy [data-album-title]').textContent==='Mezzanine'&&study().querySelector('.left-copy [data-album-artist]').textContent==='Massive Attack'&&study().querySelector('.left-copy .sample-credit').textContent.includes('every line belongs on the same inside face')&&study().querySelector('.right-copy .sample-credit').textContent.includes('AnEntirelySyntheticUnbrokenWinterListeningRoomReferenceForSmallScreenWrapping')&&!held.querySelector('.held-heading,.pose-caption,.scroll-hint,.reading-hint,.end-mark')&&!!study().querySelector('[data-pose="spread"]')`,
    );
    await path(await point("left"), 0, -85);
    await check(
      `${label}: native vertical reading scrolls without changing panel`,
      `pose()==='open'&&study().querySelector('.left-copy').scrollTop>0`,
    );
    await evaluate(`window.leftOffset=study().querySelector('.left-copy').scrollTop`);
    for (const [name, dx, dy] of [
      ["short", -22, 0],
      ["diagonal", -45, -55],
      ["outward", 80, 0],
    ]) {
      await path(await point("left"), dx, dy);
      await check(
        `${label}: ${name} movement cannot switch`,
        `pose()==='open'&&!held.hasAttribute('data-returning')`,
      );
    }
    const cancelPoint = await point("left");
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [cancelPoint] });
    await command("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: cancelPoint.x - 75, y: cancelPoint.y }],
    });
    await command("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    await check(`${label}: cancelled touch cannot switch`, `pose()==='open'`);
    await evaluate(`getSelection().selectAllChildren(study().querySelector('.left-copy h2'))`);
    await path(await point("left"), -80, 0);
    await check(`${label}: selected text excludes panel switching`, `pose()==='open'`);
    await evaluate(`getSelection().removeAllRanges()`);
    const pinchPoint = await point("left");
    await command("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [
        { ...pinchPoint, id: 1 },
        { x: pinchPoint.x + 35, y: pinchPoint.y + 35, id: 2 },
      ],
    });
    await command("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        { x: pinchPoint.x - 30, y: pinchPoint.y, id: 1 },
        { x: pinchPoint.x + 65, y: pinchPoint.y + 35, id: 2 },
      ],
    });
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await check(`${label}: real multi-touch cannot switch`, `pose()==='open'`);
    await command("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    await painted();
    await path({ x: width - 16, y: Math.floor(height / 2) }, -80, 0);
    await check(
      `${label}: browser-edge contact cannot switch or return`,
      `pose()==='open'&&!held.hasAttribute('data-returning')`,
    );
    await evaluate(
      `study().querySelector('.left-copy').scrollTop=60;window.leftOffset=study().querySelector('.left-copy').scrollTop`,
    );
    await swipePanel("right");
    await settled();
    await path(await point("right"), 0, -85);
    await check(
      `${label}: right note scrolls natively without changing panel`,
      `pose()==='right'&&study().querySelector('.right-copy').scrollTop>0`,
    );
    await evaluate(`window.rightOffset=study().querySelector('.right-copy').scrollTop`);
    await swipePanel("open");
    await settled();
    await swipePanel("right");
    await settled();
    await check(
      `${label}: both native offsets survive bidirectional swipes`,
      `study().querySelector('.left-copy').scrollTop===leftOffset&&study().querySelector('.right-copy').scrollTop===rightOffset&&connected()`,
    );
    await evaluate(
      `(()=>{const p=study().querySelector('.right-copy');p.scrollIntoView({block:'center'});p.scrollTop=p.scrollHeight;const end=rect(p.lastElementChild);document.querySelector('.held-scroll').scrollTop+=Math.max(0,end.bottom-innerHeight+12)})()`,
    );
    await painted();
    await check(
      `${label}: final unbroken paragraph remains contained and reachable`,
      `(()=>{const p=study().querySelector('.right-copy'),last=p.querySelector('.sample-credit:last-child'),r=rect(last);return p.scrollTop>0&&Math.abs(p.scrollTop-(p.scrollHeight-p.clientHeight))<=1&&p.scrollWidth<=p.clientWidth+1&&r.top>=0&&r.bottom<=innerHeight+1})()`,
    );
    await capture(`swipe-right-end-${width}x${height}.png`);
    await evaluate(`study().querySelector('.held-actions').scrollIntoView({block:'nearest'})`);
    await painted();
    await check(
      `${label}: nonempty action row retains disabled Listen and 44px targets`,
      `(()=>{const row=study().querySelector('.held-actions'),button=row.querySelector('button'),r=rect(button);return row.children.length===1&&button.disabled&&button.textContent==='Listen · sample only'&&r.top>=0&&r.bottom<=innerHeight&&targets()&&!!document.querySelector('.held-lab summary')})()`,
    );
    await capture(`swipe-actions-${width}x${height}.png`);
    await tap("[data-return]");
    await check(
      `${label}: outside contact wins with immediate gather and frozen background`,
      `held.dataset.stage==='gathering'&&study().dataset.folding==='closed'&&document.querySelector('[data-turntable-moving]').style.transform===swipeAngle`,
    );
    await evaluate(
      `window.oldGather=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean);document.getAnimations().forEach(a=>{if(a.effect?.target?.closest('.held')){a.pause();a.currentTime=200}})`,
    );
    const closingPoint = await evaluate(
      `(()=>{const r=rect(study().querySelector('.jacket'));return {x:r.x+r.width/2,y:Math.max(30,Math.min(innerHeight-30,r.y+r.height/2))}})()`,
    );
    await command("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [closingPoint] });
    await command("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await check(
      `${label}: reading contact during closing cannot reopen`,
      `held.hasAttribute('data-returning')&&pose()==='closed'`,
    );
    await tap("[data-return]");
    await returned();
    await evaluate(`oldGather.forEach(f=>f())`);
    await check(
      `${label}: repeat return and stale work retain same unwrapped holder`,
      `held.hidden&&one()&&document.querySelector('[data-date="07"] .jacket')===swipeIdentity&&document.querySelector('[data-date="07"] [data-pose="closed"]').checked`,
    );
    await pick("07");
    await tap(".held .jacket");
    await settled();
    await check(
      `${label}: reopened sleeve starts left with both offsets reset`,
      `pose()==='open'&&study().querySelector('.left-copy').scrollTop===0&&study().querySelector('.right-copy').scrollTop===0`,
    );
    await tap("[data-return]");
    await returned();
    await pick("07");
    await tap(".held .jacket");
    await evaluate(
      `document.getAnimations().forEach(a=>{if(a.effect?.target?.closest('.held')){a.pause();a.currentTime=300}})`,
    );
    await painted();
    const wheelPoint = await evaluate(
      `(()=>{const r=rect(study().querySelector('.scene-window'));return {x:innerWidth/2,y:Math.max(45,Math.min(innerHeight-45,r.y+r.height*.5))}})()`,
    );
    await command("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      ...wheelPoint,
      deltaX: 0,
      deltaY: 30,
    });
    await painted();
    await check(
      `${label}: ordinary wheel settles paused opening to readable left`,
      `pose()==='open'&&!study().dataset.folding&&connected()`,
    );
    await tap("[data-return]");
    await returned();
    await pick("07");
    await tap(".held .jacket");
    await evaluate(
      `document.getAnimations().forEach(a=>{if(a.effect?.target?.closest('.held')){a.pause();a.currentTime=300}})`,
    );
    // Explicit synthetic fallback coverage, separate from all real-touch navigation.
    await evaluate(
      `(()=>{const target=study().querySelector('.scene-window'),start=new Touch({identifier:83,target,clientX:180,clientY:180}),end=new Touch({identifier:83,target,clientX:100,clientY:180});target.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[start],changedTouches:[start]}));target.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,touches:[end],changedTouches:[end]}));target.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[end]}))})()`,
    );
    await check(
      `${label}: synthetic Touch Events-only opening fallback settles and consumes contact`,
      `pose()==='open'&&!study().dataset.folding&&connected()`,
    );
    await swipePanel("right");
    await settled();
    await check(
      `${label}: fresh actual swipe still works after touch-only fallback`,
      `pose()==='right'&&connected()`,
    );
    await tap("[data-return]");
    await returned();
    await command("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await painted();
    await pick("07");
    await tap(".held .jacket");
    await swipePanel("right");
    await check(
      `${label}: reduced-motion swipe reaches right immediately`,
      `pose()==='right'&&!study().dataset.travelling&&connected()`,
    );
    await swipePanel("open");
    await check(
      `${label}: reduced-motion reverse swipe reaches left immediately`,
      `pose()==='open'&&!study().dataset.travelling&&connected()`,
    );
    await tap("[data-return]");
    await returned();
    await command("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
  }
}
