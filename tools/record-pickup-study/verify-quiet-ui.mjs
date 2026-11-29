// Quiet-r1: observe only local study furniture, geometry and synthetic reading.
// Baseline mode preserves pre-change captures without running regression groups.
export async function verifyQuietUI(h, baseline = false) {
  const { evaluate, check, click, tap, settled, returned, painted, capture, wait } = h;
  const observations = [];
  await evaluate(`
    window.quietVisible=e=>{if(!e||!e.getClientRects().length)return false;const s=getComputedStyle(e),r=rect(e);return s.visibility==='visible'&&s.display!=='none'&&+s.opacity>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
    window.quietFurniture=()=>Object.fromEntries(['.held-heading','[data-held-status]','.pose-caption','.return-hint','.scroll-hint','.reading-hint','.end-mark'].map(selector=>{const e=held.querySelector(selector);return [selector,{present:!!e,visible:quietVisible(e),bounds:e?rect(e):null}]}));
  `);
  const observe = async (label, state) => {
    observations.push(
      await evaluate(
        `({layout:[innerWidth,innerHeight],state:${JSON.stringify(state)},stage:held.dataset.stage,pose:pose(),furniture:quietFurniture(),outsideReachable:outsidePoint()!==null,readingSize:rect(study().querySelector('.object-position')).width,usableTop:Number(held.dataset.usableTop)})`,
      ),
    );
    if (!baseline)
      await check(
        `quiet ${label} ${state}: no explanatory banner or held hint`,
        `Object.values(quietFurniture()).every(x=>!x.present)&&outsidePoint()!==null`,
      );
  };
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    const label = `${width}x${height}`;
    await h.viewport(width, height);
    await painted();
    await h.recordViewport();
    await click("[data-reset-box]");
    if (!baseline)
      await check(
        `quiet ${label}: photo, wrapping and manual study controls retained`,
        `document.querySelectorAll('[data-photo]').length===2&&document.querySelectorAll('[data-angle]').length===4&&!!document.querySelector('[data-inspect-toggle]')&&!!document.querySelector('[data-wrap-mode]')&&!!document.querySelector('[data-photo-retry]')&&!!document.querySelector('[data-background-retry]')`,
      );
    await h.inspect("07");
    await evaluate(`window.quietIdentity=document.querySelector('[data-date="07"] .jacket')`);
    await click('[data-date="07"] .slot-tap');
    await wait(`held.dataset.stage==='extracting'`);
    await evaluate(
      `window.quietRoute=document.querySelector('.travel-shell').getAnimations()[0];quietRoute.pause();quietRoute.currentTime=quietRoute.effect.getTiming().duration*.5`,
    );
    await painted();
    await observe(label, "pickup");
    if (baseline)
      await check(
        `baseline ${label}: transient top and bottom furniture reproduced`,
        `quietFurniture()['.held-heading'].visible&&quietFurniture()['.pose-caption'].visible`,
      );
    else
      await check(
        `quiet ${label}: accepted extraction inset independent of heading`,
        `Number(held.dataset.usableTop)===${height === 375 ? 52 : 60}&&study().querySelector('.jacket')===quietIdentity&&one()`,
      );
    await capture(`pickup-${label}.png`);
    await evaluate(`quietRoute.play()`);
    await settled();
    await observe(label, "wrapped");
    if (!baseline) await capture(`quiet-wrapped-${label}.png`);
    await tap(".held .jacket");
    if (!baseline) await observe(label, "unwrapping");
    await wait(`!study().hasAttribute('data-unwrapping')`);
    await observe(label, "closed");
    if (!baseline) await capture(`quiet-closed-${label}.png`);
    await tap(".held .jacket");
    if (!baseline) await observe(label, "opening");
    await settled();
    await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
    await painted();
    await observe(label, "left");
    await capture(`${baseline ? "" : "quiet-"}left-${label}.png`);
    await check(
      `${baseline ? "baseline" : "quiet"} ${label}: connected reading, touch targets and real outside surface remain`,
      `pose()==='open'&&connected()&&targets()&&outsidePoint()!==null`,
    );
    if (!baseline) {
      await check(
        `quiet ${label}: full-size reading, metadata and long fixtures retained`,
        `(()=>{const left=study().querySelector('.left-copy'),right=study().querySelector('.right-copy');return rect(study().querySelector('.object-position')).width===${width === 375 ? 311 : 340}&&left.querySelector('[data-album-title]').textContent==='Mezzanine'&&left.querySelector('[data-album-artist]').textContent==='Massive Attack'&&left.querySelector('[data-album-year]').textContent==='1998'&&right.querySelector('.eyebrow').textContent.trim()==='07'&&left.querySelector('.sample-credit:last-child').textContent.includes('every line belongs on the same inside face')&&right.querySelector('.sample-credit:last-child').textContent.includes('AnEntirelySyntheticUnbrokenWinterListeningRoomReferenceForSmallScreenWrapping')&&left.scrollHeight>left.clientHeight&&right.scrollHeight>right.clientHeight;})()`,
      );
      await check(
        `quiet ${label}: disabled Listen remains without panel or overview controls`,
        `!study().querySelector('[data-panel],.panel-controls')&&study().querySelector('.held-actions').children.length===1&&study().querySelector('.held-actions button').disabled&&study().querySelector('.held-actions button').textContent==='Listen · sample only'&&targets()`,
      );
    }
    await h.swipePanel("right");
    if (!baseline) await observe(label, "panel-travel");
    await settled();
    await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
    await painted();
    await observe(label, "right");
    if (!baseline) {
      await capture(`quiet-right-${label}.png`);
      await tap(".held-lab summary");
      for (const selector of ["[data-shift-box]", "[data-lose-geometry]"]) {
        await evaluate(`document.querySelector('${selector}').scrollIntoView({block:'nearest'})`);
        await painted();
        await check(
          `quiet ${label}: expanded geometry control ${selector} is reachable by scrolling`,
          `(()=>{const e=document.querySelector('${selector}'),r=rect(e);return document.querySelector('.held-lab').open&&quietVisible(e)&&e===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)&&targets();})()`,
        );
      }
      await tap(".held-lab summary");
    }
    await tap("[data-return]");
    if (!baseline) await observe(label, "gathering");
    await returned();
    await check(
      `${baseline ? "baseline" : "quiet"} ${label}: actual backdrop touch returns one same set of jackets`,
      `held.hidden&&one()`,
    );
    if (!baseline)
      await check(
        `quiet ${label}: same unwrapped identity and browsing controls restored`,
        `document.querySelector('[data-date="07"] .jacket')===quietIdentity&&document.querySelector('[data-date="07"] [data-pose="closed"]').checked&&!document.querySelector('[data-turntable-controls]').hidden`,
      );
  }
  return observations;
}
