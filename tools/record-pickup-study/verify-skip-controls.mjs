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
    await tap(".held .scene-window");
    await check(
      `skip ${width}x${height}: ordinary scene contact makes opening readable immediately`,
      `pose()==='open'&&!study().dataset.folding&&connected()&&targets()`,
    );
    await h.swipePanel("right");
    await check(
      `skip ${width}x${height}: panel travel has no dedicated skip controls or hints`,
      `study().dataset.travelling==='right'&&noSkip()&&pose()==='right'`,
    );
    await capture(`travel-${width}x${height}.png`);
    // Sample visible pixels during actual travel; scrolling the moving destination
    // into view can otherwise leave its measured center outside the viewport.
    await h.controlledTravelContact(".held .right-copy", "right");
    await check(
      `skip ${width}x${height}: ordinary reading touch settles travel without changing panel`,
      `pose()==='right'&&!study().dataset.travelling&&!held.hasAttribute('data-returning')&&connected()`,
    );
    await h.swipePanel("open");
    await evaluate(
      `window.oldPanelFinish=[...document.getAnimations()].map(a=>a.onfinish).filter(Boolean)`,
    );
    await h.controlledTravelContact(".held .left-copy", "open");
    await h.swipePanel("right");
    await h.controlledTravelContact(".held .right-copy", "right");
    await evaluate(`oldPanelFinish.forEach(f=>f())`);
    await check(
      `skip ${width}x${height}: fresh swipe and reading contact settle and reject stale travel`,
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
