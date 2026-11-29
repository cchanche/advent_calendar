// Skip-r1 removes special interruption UI, not interruption by ordinary intent.
export async function verifySkipControls(h) {
  const { evaluate, check, click, tap, pick, returned, painted, capture } = h;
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
      `window.skipIdentity=study().querySelector('.jacket');window.noSkip=()=>!study().querySelector('[data-read],[data-cover],.pose-controls')&&!study().textContent.match(/read now to skip|Read (left|right) now|See cover now/)`,
    );
    await tap(".held .jacket");
    await check(
      `skip ${width}x${height}: unwrap has no dedicated skip controls or hints`,
      `study().hasAttribute('data-unwrapping')&&noSkip()&&pose()==='closed'`,
    );
    await capture(`unwrap-${width}x${height}.png`);
    await tap(".held .jacket");
    await check(
      `skip ${width}x${height}: fresh ordinary cover input interrupts paper and opens left`,
      `pose()==='open'&&study().dataset.folding==='open'&&!study().hasAttribute('data-unwrapping')&&noSkip()&&study().querySelector('.jacket')===skipIdentity`,
    );
    await capture(`opening-${width}x${height}.png`);
    await click('.held [data-panel="open"]');
    await check(
      `skip ${width}x${height}: ordinary selected-panel action makes opening readable immediately`,
      `pose()==='open'&&!study().dataset.folding&&connected()&&targets()`,
    );
    await click('.held [data-panel="right"]');
    await check(
      `skip ${width}x${height}: panel travel has no dedicated skip controls or hints`,
      `study().dataset.travelling==='right'&&noSkip()&&pose()==='right'`,
    );
    await capture(`travel-${width}x${height}.png`);
    // Actual pointer contact uses the existing reading-touch settling owner.
    await evaluate(`study().querySelector('.right-copy').scrollIntoView({block:'nearest'})`);
    await painted();
    await tap(".held .right-copy");
    await check(
      `skip ${width}x${height}: ordinary reading touch settles travel without changing panel`,
      `pose()==='right'&&!study().dataset.travelling&&!held.hasAttribute('data-returning')&&connected()`,
    );
    await click('.held [data-panel="open"]');
    await evaluate(
      `window.oldPanelFinish=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean)`,
    );
    await click('.held [data-panel="right"]');
    await click('.held [data-panel="right"]');
    await evaluate(`oldPanelFinish.forEach(f=>f())`);
    await check(
      `skip ${width}x${height}: ordinary repeated panel intent settles and rejects stale travel`,
      `pose()==='right'&&!study().dataset.travelling&&connected()`,
    );
    await tap("[data-return]");
    await check(
      `skip ${width}x${height}: outside return still gathers immediately`,
      `held.hasAttribute('data-returning')&&study().dataset.folding==='closed'`,
    );
    await tap("[data-return]");
    await returned();
    await check(
      `skip ${width}x${height}: repeat return retains same unwrapped jacket`,
      `one()&&document.querySelector('[data-date="07"] .jacket')===skipIdentity&&document.querySelector('[data-date="07"] [data-pose="closed"]').checked`,
    );
  }
}
