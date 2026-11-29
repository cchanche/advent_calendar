// T035 paired captures. Reuses the attributed CDP harness; never changes runtime files.
export async function verifyMatrix(h, url) {
  const {
    command,
    evaluate,
    wait,
    painted,
    viewport,
    click,
    tap,
    pick,
    settled,
    returned,
    check,
    capture,
    swipePanel,
    recordViewport,
  } = h;
  const pairs = new Map();
  for (const [width, height] of [
    [375, 667],
    [667, 375],
  ]) {
    for (const photo of ["photo-1", "photo-2"]) {
      await command("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
      });
      await viewport(width, height);
      await command("Page.navigate", { url: "about:blank" });
      await command("Page.navigate", { url });
      await wait(
        `document.readyState==='complete'&&document.querySelectorAll('.slot-tap').length===10&&document.querySelector('[data-turntable]').dataset.shared==='ready'`,
      );
      await evaluate(`document.fonts.ready`);
      await wait(
        `[...document.querySelectorAll('.album-cover')].every(e=>e.complete&&e.naturalWidth>=1000)`,
      );
      await evaluate(`
        window.box=document.scrollingElement;window.held=document.querySelector('.held');
        window.study=()=>document.querySelector('.held-mount .study');
        window.pose=()=>study()?.querySelector('[data-pose]:checked').dataset.pose;
        window.rect=e=>e.getBoundingClientRect().toJSON();
        window.jackets=[...document.querySelectorAll('.jacket')];
        window.one=()=>document.querySelectorAll('.jacket').length===10&&jackets.every(j=>j.isConnected)&&document.querySelectorAll('.held .jacket').length===(held.hidden?0:1);
        window.outsidePoint=()=>{for(let y=24;y<innerHeight-22;y+=44){for(const x of [24,innerWidth-24,innerWidth/2]){if([-21,0,21].every(dx=>[-21,0,21].every(dy=>document.elementFromPoint(x+dx,y+dy)?.matches('[data-return]'))))return {x,y};}}return null;};
        window.matrixPose=()=>({scrollY,angle:parseFloat(document.querySelector('[data-turntable-moving]').style.transform.slice(7)),fit:document.querySelector('[data-turntable-assembly]').style.transform,layout:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],scale:visualViewport.scale,density:devicePixelRatio,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,pose:pose()??'browsing',stage:held.dataset.stage??'',heldScroll:document.querySelector('.held-scroll').scrollTop,left:study()?.querySelector('.left-copy').scrollTop??0,right:study()?.querySelector('.right-copy').scrollTop??0,lift:document.querySelector('[data-lifted]')?.dataset.date??'',controls:document.querySelector('[data-turntable-controls]').hidden,wrapMode:document.querySelector('[data-wrap-mode]').getAttribute('aria-pressed'),selectedDate:document.querySelector('[data-away]')?.dataset.date??'',fixturePoses:[...document.querySelectorAll('.slot')].map(e=>({date:e.dataset.date,pose:e.querySelector('[data-pose]:checked')?.dataset.pose??'held'}))});
      `);
      await click(`[data-photo="${photo}"]`);
      await wait(
        `document.querySelector('[data-turntable]').dataset.displayed==='${photo}'&&document.querySelector('[data-turntable]').dataset.state==='ready'`,
      );
      await painted();
      await recordViewport();
      const shot = async (state) => {
        await painted();
        const key = `${width}x${height}-${state}`;
        const current = await evaluate(`matrixPose()`);
        await check(
          `matrix ${key} ${photo}: complete unfiltered scene, current controls and one jacket per slot`,
          `document.querySelector('[data-turntable]').dataset.displayed==='${photo}'&&!document.querySelector('[data-turntable-assembly]').hidden&&getComputedStyle(document.querySelector('[data-turntable]')).filter==='none'&&one()&&devicePixelRatio===2&&visualViewport.scale===1&&document.documentElement.scrollWidth===innerWidth&&!held.querySelector('[data-panel],.panel-controls,[data-open],[data-unwrap],[data-close],[data-cover],[data-read]')`,
        );
        if (photo === "photo-1") pairs.set(key, current);
        else {
          const reference = pairs.get(key);
          const matching = Object.keys(reference).every((k) => {
            if (typeof reference[k] === "number") return Math.abs(reference[k] - current[k]) < 0.01;
            return JSON.stringify(reference[k]) === JSON.stringify(current[k]);
          });
          await check(
            `matrix ${key}: both photos have matching angle, scroll, layout, zoom and foreground pose`,
            JSON.stringify(matching),
          );
        }
        await capture(`matrix-${photo}-${state}-${width}x${height}.png`);
      };
      for (const [state, date] of [
        ["introduction", null],
        ["middle", "09"],
        ["lower", "12"],
        ["final", "14"],
      ]) {
        await evaluate(
          date
            ? `box.scrollTop+=document.querySelector('[data-date="${date}"].slot').getBoundingClientRect().top-innerHeight*.32`
            : `box.scrollTop=0`,
        );
        await painted();
        await wait(
          `[...document.querySelectorAll('.slot-anchor')].every(e=>!e.getAnimations().length)`,
        );
        await shot(state);
      }
      await click("[data-reset-box]");
      await pick("07");
      await shot("held-wrapped");
      await tap(".held .jacket");
      await settled();
      await shot("held-closed");
      await tap(".held .jacket");
      await settled();
      await shot("inside-left");
      await swipePanel("right");
      await settled();
      await evaluate(
        `document.querySelector('.held-scroll').scrollTop=0;study().querySelector('.right-copy').scrollTop=0`,
      );
      await shot("inside-right");
      await tap("[data-return]");
      await returned();
      await command("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      await painted();
      await evaluate(
        `box.scrollTop+=document.querySelector('[data-date="12"].slot').getBoundingClientRect().top-innerHeight*.32`,
      );
      await painted();
      await shot("reduced-browsing");
      await pick("07");
      await shot("reduced-held");
      await tap(".held .jacket");
      await settled();
      await shot("reduced-inside-left");
      await swipePanel("right");
      await settled();
      await evaluate(`document.querySelector('.held-scroll').scrollTop=0`);
      await shot("reduced-inside-right");
      await tap("[data-return]");
      await returned();
    }
  }
}
