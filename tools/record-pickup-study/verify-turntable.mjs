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
    "V2: labelled photo chooser and registered layers exist",
    `
    !!document.querySelector('[data-photo="photo-1"]') &&
    !!document.querySelector('[data-turntable-moving]') &&
    !!document.querySelector('[data-turntable-hardware]')`,
  );
  await wait(`document.querySelector('[data-turntable]').dataset.displayed === 'photo-1'`);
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
    photo().naturalWidth === 2204 && feedback.textContent.includes('Showing Photo 1') &&
    getComputedStyle(scene).pointerEvents === 'none' && scene.getAttribute('aria-hidden') === 'true'`,
  );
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
        `V2 ${width}x${height} ${position}: chooser is reachable, labelled and >=44px`,
        `
        visibleControls().every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}) &&
        document.documentElement.scrollWidth===innerWidth &&
        [...document.querySelectorAll('[data-photo]')].some(e=>e.getAttribute('aria-pressed')==='true')`,
      );
      await evaluate(
        `window.savedBrowse={y:box.scrollTop,lift:document.querySelector('[data-lifted]').dataset.date,wrap:document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed'),angle:moving.style.transform};`,
      );
      for (const id of ["photo-1", "photo-2"]) {
        await click(`[data-photo="${id}"]`);
        await wait(`scene.dataset.displayed==='${id}' && scene.dataset.state==='ready'`);
        await check(
          `V2 ${width}x${height} ${position}: ${id} preserves foreground and pose`,
          `
          box.scrollTop===savedBrowse.y && document.querySelector('[data-lifted]').dataset.date===savedBrowse.lift &&
          document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed')===savedBrowse.wrap &&
          moving.style.transform===savedBrowse.angle && one()`,
        );
        await capture(`static-${id}-${position}-${width}x${height}.png`);
        await click("[data-inspect-toggle]");
        for (let n = 1; n <= 12; n += 1) {
          await click('[data-angle="30"]');
          if (n % 3 === 0) await capture(`turn-${id}-${position}-${width}x${height}-${n * 30}.png`);
        }
        for (let n = 0; n < 12; n += 1) await click('[data-angle="-30"]');
        await click("[data-inspection-exit]");
      }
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
      `V2 ${width}x${height}: final return restores chooser`,
      `!controls.hidden && one()`,
    );
    // Reset inspection angle through real step controls for the next orientation.
    await click("[data-inspect-toggle]");
    await click('[data-angle="1"]');
    for (let n = 0; n < 12; n += 1) await click('[data-angle="-30"]');
    await click("[data-inspection-exit]");
  }
  await viewport(375, 667);
  await click('[data-photo="photo-1"]');
  await wait(`scene.dataset.displayed==='photo-1'`);
  await evaluate(
    `imageGates.set('photo-2-source.png',true);window.oldRecord=photo();window.statusHeight=feedback.getBoundingClientRect().height`,
  );
  await click('[data-photo="photo-2"]');
  await wait(`imageWaiting.some(x=>x.name==='photo-2-source.png')`);
  await check(
    "V3: pending B retains A with showing/loading text and reserved feedback",
    `
    photo()===oldRecord && feedback.textContent.includes('Showing Photo 1') && feedback.textContent.includes('Loading Photo 2') &&
    feedback.getBoundingClientRect().height===statusHeight && scene.dataset.requested==='photo-2'`,
  );
  await click('[data-photo="photo-1"]');
  await evaluate(`releaseImage('photo-2-source.png')`);
  await painted();
  await check(
    "V3: A/B/A ignores stale success",
    `photo()===oldRecord && scene.dataset.displayed==='photo-1' && scene.dataset.state==='ready'`,
  );
  await click('[data-photo="photo-2"]');
  await wait(`imageWaiting.some(x=>x.name==='photo-2-source.png')`);
  await click('[data-photo="photo-1"]');
  await evaluate(`releaseImage('photo-2-source.png',true)`);
  await painted();
  await check(
    "V3: A/B/A ignores stale error",
    `scene.dataset.state==='ready' && document.querySelector('[data-photo-retry]').hidden`,
  );
  await click('[data-photo="photo-2"]');
  await wait(`imageWaiting.some(x=>x.name==='photo-2-source.png')`);
  await evaluate(`releaseImage('photo-2-source.png',true)`);
  await wait(`scene.dataset.state==='error'`);
  await check(
    "V3: candidate failure retains complete A and offers retry",
    `photo()===oldRecord && !document.querySelector('[data-photo-retry]').hidden && feedback.textContent.includes('Unavailable Photo 2')`,
  );
  await click("[data-photo-retry]");
  await wait(`imageWaiting.some(x=>x.name==='photo-2-source.png')`);
  await pick("06");
  await evaluate(
    `window.heldAngle=moving.style.transform;releaseImage('photo-2-source.png');imageGates.clear()`,
  );
  await wait(`scene.dataset.displayed==='photo-2'`);
  await check(
    "V3: ready replacement during hold uses current pose without exposing controls",
    `controls.hidden && moving.style.transform===heldAngle && one()`,
  );
  await click("[data-return]");
  await returned();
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
    `testRoot.querySelector('[data-turntable]').dataset.displayed==='photo-1'`,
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
    "V3: ready shared layers await first candidate before revealing",
    `testRoot.querySelector('[data-turntable-assembly]').hidden`,
  );
  await evaluate(`releaseImage('photo-1-r1.png',true)`);
  await wait(`testRoot.querySelector('[data-turntable]').dataset.state==='error'`);
  await check(
    "V3: initial candidate failure preserves fallback and another choice",
    `testRoot.querySelector('[data-turntable-assembly]').hidden && !testRoot.querySelector('[data-photo-retry]').hidden`,
  );
  await evaluate(`imageGates.clear();testRoot.querySelector('[data-photo="photo-2"]').click()`);
  await wait(`testRoot.querySelector('[data-turntable]').dataset.displayed==='photo-2'`);
  await check(
    "V3: alternate candidate recovers initial failure",
    `!testRoot.querySelector('[data-turntable-assembly]').hidden`,
  );
  await evaluate(`testController.destroy();testRoot.remove()`);
  await click('[data-photo="photo-1"]');
  await wait(`scene.dataset.displayed==='photo-1'`);
}
