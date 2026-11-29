// V2/V3 scenarios, invoked by the existing CDP driver before inherited regressions.
// Real local images still load/decode; controlled decode promises expose readiness races.
export const readinessControl = `
(() => {
  const decode = HTMLImageElement.prototype.decode;
  window.imageGates = new Map();
  window.imageWaiting = [];
  HTMLImageElement.prototype.decode = function () {
    const name = this.src.split('/').pop();
    const gate = imageGates.get(name);
    const ready = decode.call(this);
    if (!gate) return ready;
    return ready.then(() => new Promise((resolve, reject) => imageWaiting.push({name, resolve, reject})));
  };
  window.releaseImage = (name, fail = false) => {
    const index = imageWaiting.findIndex(x => x.name === name);
    if (index < 0) throw new Error('Missing synthetic readiness gate');
    const [item] = imageWaiting.splice(index, 1);
    if (fail) item.reject(new Error('Synthetic decode failure')); else item.resolve();
  };
})();`;

export async function verifyTurntable(h) {
  const {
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
  } = h;
  await check(
    "Photo1-r1: sole Photo 1 source and registered layers exist without comparison controls",
    `
    window.turntableStudyConfig.record.id==='photo-1' && !window.turntableStudyConfig.candidates &&
    !document.querySelector('[data-photo]') && !document.body.textContent.includes('Photo 2') &&
    !!document.querySelector('[data-turntable-moving]') &&
    !!document.querySelector('[data-turntable-hardware]')`,
  );
  await wait(`document.querySelector('[data-turntable]').dataset.state === 'ready'`);
  await evaluate(`
    window.scene = document.querySelector('[data-turntable]');
    window.moving = document.querySelector('[data-turntable-moving]');
    window.controls = document.querySelector('[data-turntable-controls]');
    window.feedback = document.querySelector('[data-photo-status]');
    window.photo = () => document.querySelector('[data-turntable-record]');
    window.visibleControls = () => [...controls.querySelectorAll('button,summary')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible');
  `);
  await check(
    "V2: complete initial Photo 1 scene, local assets and pointer-transparent decoration",
    `
    scene.dataset.shared === 'ready' && scene.dataset.state === 'ready' &&
    !document.querySelector('[data-turntable-assembly]').hidden &&
    photo().naturalWidth === 2204 && photo().src.endsWith('/photo-1-r1.png') && feedback.textContent.includes('Showing Photo 1') &&
    getComputedStyle(scene).pointerEvents === 'none' && scene.getAttribute('aria-hidden') === 'true'`,
  );
  await evaluate(
    `window.readyRecord=photo();window.readyStatus=feedback.textContent;window.readyAngle=moving.style.transform;window.photoLoads=0;window.savedImage=window.Image;window.Image=class extends savedImage{set src(value){if(String(value).endsWith('/photo-1-r1.png'))photoLoads++;super.src=value}get src(){return super.src}};document.querySelector('[data-photo-retry]').click()`,
  );
  await painted();
  await check(
    "Photo1-r1: retry after ready is a no-op preserving complete scene, status and angle without a source request",
    `photoLoads===0 && photo()===readyRecord && feedback.textContent===readyStatus && moving.style.transform===readyAngle && scene.dataset.state==='ready' && !document.querySelector('[data-turntable-assembly]').hidden && document.querySelector('[data-photo-retry]').hidden`,
  );
  await evaluate(`window.Image=savedImage`);
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    await viewport(width, height);
    await painted();
    await recordViewport();
    for (const position of ["intro", "lower"]) {
      await evaluate(`box.scrollTop=${position === "intro" ? "0" : "1200"}`);
      await painted();
      await check(
        `V2 ${width}x${height} ${position}: inspection controls are reachable, labelled and >=44px`,
        `
        visibleControls().every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}) &&
        document.documentElement.scrollWidth===innerWidth &&
        visibleControls().length>0 && visibleControls().every(e=>e.textContent.trim())`,
      );
      await evaluate(
        `window.savedBrowse={y:box.scrollTop,lift:document.querySelector('[data-lifted]').dataset.date,wrap:document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed'),angle:moving.style.transform};`,
      );
      await capture(`static-photo-1-${position}-${width}x${height}.png`);
      await click("[data-inspect-toggle]");
      for (let n = 1; n <= 12; n += 1) {
        await click('[data-angle="30"]');
        if (n % 3 === 0) await capture(`turn-photo-1-${position}-${width}x${height}-${n * 30}.png`);
      }
      for (let n = 0; n < 12; n += 1) await click('[data-angle="-30"]');
      await click("[data-inspection-exit]");
      await check(
        `V2 ${width}x${height} ${position}: Photo 1 full-turn inspection preserves foreground and restores pose`,
        `
        box.scrollTop===savedBrowse.y && document.querySelector('[data-lifted]').dataset.date===savedBrowse.lift &&
        document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed')===savedBrowse.wrap &&
        Math.abs(parseFloat(moving.style.transform.slice(7))-parseFloat(savedBrowse.angle.slice(7)))<.00001 && one()`,
      );
    }
    await click("[data-inspect-toggle]");
    await check(
      `V2 ${width}x${height}: expanded inspection fits short viewport`,
      `visibleControls().every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.top>=0&&r.bottom<=innerHeight})`,
    );
    await evaluate(
      `window.fixedBefore=document.querySelector('[data-turntable-player]').getBoundingClientRect().toJSON();window.startTurn=parseFloat(moving.style.transform.slice(7))`,
    );
    for (let n = 0; n < 12; n += 1) await click('[data-angle="30"]');
    await check(
      `V2 ${width}x${height}: full turn retains one common group and stationary player`,
      `
      Math.abs(parseFloat(moving.style.transform.slice(7))-startTurn-360)<.00001 &&
      moving.contains(photo()) && moving.contains(document.querySelector('[data-turntable-rim]')) &&
      ['x','y','width','height'].every(k=>Math.abs(document.querySelector('[data-turntable-player]').getBoundingClientRect()[k]-fixedBefore[k])<.01)`,
    );
    await click('[data-angle="-1"]');
    await check(
      `V2 ${width}x${height}: fine reverse inspection`,
      `Math.abs(parseFloat(moving.style.transform.slice(7))-startTurn-359)<.00001`,
    );
    await pick("08");
    await check(
      `V2 ${width}x${height}: pickup closes inspection and removes all background hit targets`,
      `controls.hidden && !document.querySelector('[data-inspection]').open && one()`,
    );
    await click("[data-return]");
    await returned();
    await check(
      `V2 ${width}x${height}: final return restores inspection controls`,
      `!controls.hidden && one()`,
    );
    // Reset inspection angle through real step controls for the next orientation.
    await click("[data-inspect-toggle]");
    await click('[data-angle="1"]');
    for (let n = 0; n < 12; n += 1) await click('[data-angle="-30"]');
    await click("[data-inspection-exit]");
  }
  await viewport(375, 667);
  // A fresh detached study root exercises invalid/shared configuration without
  // changing the original foreground or adding production test flags.
  await evaluate(`
    window.testRoot=document.createElement('div');
    testRoot.hidden=true;
    testRoot.innerHTML=scene.outerHTML+controls.outerHTML;
    document.body.append(testRoot);
    window.testConfig=structuredClone(window.turntableStudyConfig);
    testConfig.platterPlane.projection[0]=NaN;
    window.testController=window.createTurntableStudy(testRoot,testConfig);
  `);
  await check(
    "V3: invalid calibration falls back locally with usable foreground",
    `testRoot.querySelector('[data-turntable-assembly]').hidden && testRoot.querySelector('[data-photo-status]').textContent.includes('unavailable') && one()`,
  );
  await evaluate(`testController.destroy();testRoot.remove();imageGates.set('platter-neutral-r2.png',true);
    testRoot=document.createElement('div');testRoot.hidden=true;testRoot.innerHTML=scene.outerHTML+controls.outerHTML;document.body.append(testRoot);
    testController=window.createTurntableStudy(testRoot);`);
  await wait(`imageWaiting.some(x=>x.name==='platter-neutral-r2.png')`);
  await check(
    "V3: pending shared layer cannot reveal an incomplete assembly",
    `testRoot.querySelector('[data-turntable-assembly]').hidden`,
  );
  await evaluate(`releaseImage('platter-neutral-r2.png',true)`);
  await wait(`testRoot.querySelector('[data-turntable]').dataset.shared==='failed'`);
  await check(
    "V3: failed shared material has dark fallback and explicit retry",
    `testRoot.querySelector('[data-turntable-assembly]').hidden && !testRoot.querySelector('[data-background-retry]').hidden && one()`,
  );
  await evaluate(`imageGates.clear();testRoot.querySelector('[data-background-retry]').click()`);
  await wait(`!testRoot.querySelector('[data-turntable-assembly]').hidden`);
  await check(
    "V3: shared retry assembles all ready layers",
    `testRoot.querySelector('[data-turntable]').dataset.shared==='ready'`,
  );
  await evaluate(`testController.destroy();testRoot.remove();window.savedDecode=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=undefined;
    testRoot=document.createElement('div');testRoot.hidden=true;testRoot.innerHTML=scene.outerHTML+controls.outerHTML;document.body.append(testRoot);
    testController=window.createTurntableStudy(testRoot);`);
  await wait(`!testRoot.querySelector('[data-turntable-assembly]').hidden`);
  await check(
    "V3: native load fallback works without decode()",
    `testRoot.querySelector('[data-turntable]').dataset.state==='ready' && testRoot.querySelector('[data-turntable-record]').src.endsWith('/photo-1-r1.png')`,
  );
  await evaluate(
    `testController.destroy();testRoot.remove();HTMLImageElement.prototype.decode=savedDecode;box.scrollTop=0`,
  );
  await evaluate(`imageGates.set('photo-1-r1.png',true);
    testRoot=document.createElement('div');testRoot.hidden=true;testRoot.innerHTML=scene.outerHTML+controls.outerHTML;document.body.append(testRoot);
    testController=window.createTurntableStudy(testRoot);`);
  await wait(
    `imageWaiting.some(x=>x.name==='photo-1-r1.png') && testRoot.querySelector('[data-turntable]').dataset.shared==='ready'`,
  );
  await check(
    "V3: ready shared layers await Photo 1 before revealing",
    `testRoot.querySelector('[data-turntable-assembly]').hidden`,
  );
  await evaluate(`releaseImage('photo-1-r1.png',true)`);
  await wait(`testRoot.querySelector('[data-turntable]').dataset.state==='error'`);
  await check(
    "V3: Photo 1 failure preserves fallback and labelled retry",
    `testRoot.querySelector('[data-turntable-assembly]').hidden && !testRoot.querySelector('[data-photo-retry]').hidden && testRoot.querySelector('[data-photo-status]').textContent.includes('Unavailable Photo 1')`,
  );
  await evaluate(`imageGates.clear();testRoot.querySelector('[data-photo-retry]').click()`);
  await wait(`testRoot.querySelector('[data-turntable]').dataset.state==='ready'`);
  await check(
    "V3: retry recovers the same Photo 1 source",
    `!testRoot.querySelector('[data-turntable-assembly]').hidden && testRoot.querySelector('[data-turntable-record]').src.endsWith('/photo-1-r1.png') && testRoot.querySelector('[data-photo-retry]').hidden`,
  );
  await evaluate(`testController.destroy();testRoot.remove()`);
  // Source switching is retired. Pending work still must not mutate a successor
  // controller after destruction, for either successful or failed decodes.
  for (const fail of [false, true]) {
    await evaluate(`imageGates.set('photo-1-r1.png',true);imageGates.set('platter-neutral-r2.png',true);
      testRoot=document.createElement('div');testRoot.hidden=true;testRoot.innerHTML=scene.outerHTML+controls.outerHTML;document.body.append(testRoot);
      testController=window.createTurntableStudy(testRoot);`);
    await wait(`imageWaiting.length===2`);
    await evaluate(
      `testController.destroy();imageGates.clear();testController=window.createTurntableStudy(testRoot)`,
    );
    await wait(`!testRoot.querySelector('[data-turntable-assembly]').hidden`);
    await evaluate(
      `testRoot.querySelector('[data-inspection]').open=true;testRoot.querySelector('[data-angle="30"]').click();window.successorRecord=testRoot.querySelector('[data-turntable-record]');window.successorRim=testRoot.querySelector('[data-turntable-rim]');window.successorStatus=testRoot.querySelector('[data-photo-status]').textContent;window.successorAngle=testRoot.querySelector('[data-turntable-moving]').style.transform;releaseImage('photo-1-r1.png',${fail});releaseImage('platter-neutral-r2.png',${fail})`,
    );
    await painted();
    await check(
      `Photo1-r1: destroyed controller's stale ${fail ? "failure" : "success"} cannot alter ready successor`,
      `testRoot.querySelector('[data-turntable-record]')===successorRecord && testRoot.querySelector('[data-turntable-rim]')===successorRim && !testRoot.querySelector('[data-turntable-assembly]').hidden && testRoot.querySelector('[data-turntable]').dataset.state==='ready' && testRoot.querySelector('[data-turntable]').dataset.shared==='ready' && testRoot.querySelector('[data-photo-retry]').hidden && testRoot.querySelector('[data-background-retry]').hidden && testRoot.querySelector('[data-photo-status]').textContent===successorStatus && testRoot.querySelector('[data-turntable-moving]').style.transform===successorAngle`,
    );
    await evaluate(`testController.destroy();testRoot.remove()`);
  }
  // Synthetic overlapping retry events probe the remaining generation guard;
  // the ordinary visible retry is separately exercised with trusted touch input.
  for (const fail of [false, true]) {
    await evaluate(`imageGates.set('photo-1-r1.png',true);
      testRoot=document.createElement('div');testRoot.hidden=true;testRoot.innerHTML=scene.outerHTML+controls.outerHTML;document.body.append(testRoot);
      testController=window.createTurntableStudy(testRoot);`);
    await wait(
      `imageWaiting.length===1 && testRoot.querySelector('[data-turntable]').dataset.shared==='ready'`,
    );
    await evaluate(`releaseImage('photo-1-r1.png',true)`);
    await wait(`testRoot.querySelector('[data-turntable]').dataset.state==='error'`);
    await evaluate(`testRoot.querySelector('[data-photo-retry]').click()`);
    await wait(`imageWaiting.length===1`);
    await evaluate(
      `window.staleRetry=imageWaiting.shift();testRoot.querySelector('[data-photo-retry]').click()`,
    );
    await wait(`imageWaiting.length===1`);
    await evaluate(`releaseImage('photo-1-r1.png');imageGates.clear()`);
    await wait(`testRoot.querySelector('[data-turntable]').dataset.state==='ready'`);
    await evaluate(
      `testRoot.querySelector('[data-inspection]').open=true;testRoot.querySelector('[data-angle="30"]').click();window.successorRecord=testRoot.querySelector('[data-turntable-record]');window.successorStatus=testRoot.querySelector('[data-photo-status]').textContent;window.successorAngle=testRoot.querySelector('[data-turntable-moving]').style.transform;${fail ? "staleRetry.reject(new Error('Synthetic stale retry failure'))" : "staleRetry.resolve()"}`,
    );
    await painted();
    await check(
      `Photo1-r1: stale overlapping retry ${fail ? "failure" : "success"} preserves latest image, status and angle`,
      `testRoot.querySelector('[data-turntable-record]')===successorRecord && testRoot.querySelector('[data-turntable]').dataset.state==='ready' && !testRoot.querySelector('[data-turntable-assembly]').hidden && testRoot.querySelector('[data-photo-retry]').hidden && testRoot.querySelector('[data-photo-status]').textContent===successorStatus && testRoot.querySelector('[data-turntable-moving]').style.transform===successorAngle`,
    );
    await evaluate(`testController.destroy();testRoot.remove()`);
  }
  await check(
    "Photo1-r1: no retired Photo 2 runtime requests during inspection, retry or stale work",
    `performance.getEntriesByType('resource').every(e=>!new URL(e.name).pathname.includes('photo-2'))`,
  );
}
