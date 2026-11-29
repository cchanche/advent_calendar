// Close-r1: leaving the inside is an outside return, never a close-and-hold gesture.
export async function verifyOutsideReturn(h) {
  const { evaluate, check, click, tap, pick, settled, returned, painted, capture } = h;
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    await h.viewport(width, height);
    await painted();
    await h.recordViewport();
    await click("[data-reset-box]");
    await pick("07");
    await evaluate(
      `window.returnIdentity=study().querySelector('.jacket');window.returnAngle=document.querySelector('[data-turntable-moving]').style.transform`,
    );
    await tap(".held .jacket");
    await h.wait(`!study().hasAttribute('data-unwrapping')`);
    await tap(".held .jacket");
    await click('.held [data-panel="open"]');
    await check(
      `close ${width}x${height}: inside has no close control or empty action row`,
      `!study().querySelector('[data-close],.pose-controls')&&pose()==='open'&&targets()`,
    );
    await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
    await painted();
    await capture(`return-left-${width}x${height}.png`);
    await tap(".held .left-copy");
    await check(
      `close ${width}x${height}: reading touch remains left and never returns`,
      `pose()==='open'&&!held.hasAttribute('data-returning')`,
    );
    await evaluate(
      `(()=>{const copy=study().querySelector('.left-copy');copy.scrollTop=60;getSelection().selectAllChildren(copy.querySelector('h2'));copy.click()})()`,
    );
    await check(
      `close ${width}x${height}: scrolling and selected reading stay open`,
      `pose()==='open'&&study().querySelector('.left-copy').scrollTop>0&&!held.hasAttribute('data-returning')`,
    );
    await evaluate(`getSelection().removeAllRanges()`);
    await click('.held [data-panel="spread"]');
    await check(
      `close ${width}x${height}: overview remains available without closing`,
      `pose()==='spread'&&!held.hasAttribute('data-returning')`,
    );
    await click('.held [data-panel="right"]');
    await settled();
    await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
    await painted();
    await capture(`return-right-${width}x${height}.png`);
    await tap("[data-return]");
    await check(
      `close ${width}x${height}: right outside tap immediately commits gather and return`,
      `held.dataset.stage==='gathering'&&held.hasAttribute('data-returning')&&study().dataset.folding==='closed'&&document.querySelector('[data-turntable-moving]').style.transform===returnAngle`,
    );
    await returned();
    await check(
      `close ${width}x${height}: same unwrapped jacket returns with frozen background`,
      `held.hidden&&document.querySelector('[data-date="07"] .jacket')===returnIdentity&&document.querySelector('[data-date="07"] [data-pose="closed"]').checked&&document.querySelector('[data-turntable-moving]').style.transform===returnAngle&&one()`,
    );
    await pick("07");
    await check(
      `close ${width}x${height}: subsequent pickup is closed and preserves identity`,
      `pose()==='closed'&&study().querySelector('.jacket')===returnIdentity`,
    );
    await tap(".held .jacket");
    await check(
      `close ${width}x${height}: fresh cover tap reopens left`,
      `pose()==='open'&&study().dataset.folding==='open'`,
    );
    await tap("[data-return]");
    await check(
      `close ${width}x${height}: outside return interrupts opening with gathering`,
      `held.hasAttribute('data-returning')&&study().dataset.folding==='closed'`,
    );
    await evaluate(
      `window.obsoleteGather=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean);study().querySelector('.jacket').click();study().querySelector('[data-panel="right"]').click()`,
    );
    await tap("[data-return]");
    await check(
      `close ${width}x${height}: repeat outside settles gathering immediately`,
      `held.hidden&&one()`,
    );
    await evaluate(`obsoleteGather.forEach(f=>f())`);
    await check(
      `close ${width}x${height}: stale gathering and late object/panel input cannot reopen`,
      `held.hidden&&document.querySelector('[data-date="07"] [data-pose="closed"]').checked&&one()`,
    );
    await pick("07");
    await tap(".held .jacket");
    await settled();
    await click('.held [data-panel="right"]');
    await tap("[data-return]");
    await check(
      `close ${width}x${height}: outside return interrupts panel travel`,
      `held.hasAttribute('data-returning')&&study().dataset.folding==='closed'&&!study().dataset.travelling`,
    );
    await returned();
  }
  await h.command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await painted();
  await pick("07");
  await tap(".held .jacket");
  await click('.held [data-panel="right"]');
  await tap("[data-return]");
  await check(
    "close reduced motion: right outside tap places unwrapped jacket immediately",
    `held.hidden&&document.querySelector('[data-date="07"] [data-pose="closed"]').checked&&one()`,
  );
  await h.command("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
}
