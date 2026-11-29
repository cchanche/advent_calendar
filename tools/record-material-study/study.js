// Standalone synthetic study only: pose state is neither permission nor saved progress.
// Shared with the separate S03 lab. Each instance owns its existing jacket DOM.
window.createRecordMaterialStudy = (
  study,
  { onUnwrap = () => {}, settleOpeningOnRead = false } = {},
) => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const poses = [...study.querySelectorAll('input[name="pose"]')];
  const poseId = (pose) => pose.dataset.pose ?? pose.id;
  const currentPose = () => poseId(poses.find((pose) => pose.checked));
  const poseInput = (id) => poses.find((pose) => poseId(pose) === id);
  const wrapping = study.querySelector(".wrapping");
  const jacket = study.querySelector(".jacket");
  const position = study.querySelector(".object-position");
  const scene = study.querySelector(".scene-window");
  const readingPanels = [...study.querySelectorAll(".inside-copy")];
  const readNow = study.querySelector("[data-read]");
  const foldParts = [".object-position", ".jacket", ".front-leaf", ".back-leaf", ".back-inner"].map(
    (selector) => study.querySelector(selector),
  );
  let animations = [];
  let run = 0;
  let completionTimer;
  let swipe;
  let settlingTouch = false;

  function cancelSwipe() {
    swipe = undefined;
  }

  function cancelMotion() {
    cancelSwipe();
    run += 1;
    window.clearTimeout(completionTimer);
    delete study.dataset.unwrapping;
    delete study.dataset.folding;
    delete study.dataset.travelling;
    animations.forEach((animation) => animation.cancel());
    animations = [];
  }

  function selectPose(id) {
    const source = currentPose();
    cancelMotion();
    poseInput(id).checked = true;
    // These persistent scroll containers own visit-local offsets. No remount or
    // copied article is needed on switching. A fresh opening starts both at top.
    const inside = (pose) => ["open", "right", "spread"].includes(pose);
    if (id === "wrapped" || (inside(id) && !inside(source))) {
      readingPanels.forEach((panel) => (panel.scrollTop = 0));
    }
    if (readNow) readNow.textContent = id === "right" ? "Read right now" : "Read left now";
  }

  function viewPanel(destination) {
    const source = currentPose();
    // A panel action during opening or the construction overview is an immediate
    // reading shortcut. Travel only crosses an already-open, full-size jacket.
    const canTravel =
      ["open", "right"].includes(source) &&
      source !== destination &&
      study.dataset.folding === undefined;
    const initial = getComputedStyle(position).transform;
    selectPose(destination); // Intent and all controls update before decoration.
    if (!canTravel || motion.matches || typeof position.animate !== "function") return;

    const final = getComputedStyle(position).transform;
    study.dataset.travelling = destination;
    const currentRun = run;
    function finish() {
      if (run === currentRun) selectPose(destination);
    }
    try {
      // Translate the single flat spread: no scale, extra turn, tilt or copied face.
      // Sampling above cancellation makes a rapid reversal start at the current pose.
      const animation = position.animate([{ transform: initial }, { transform: final }], {
        duration: 520,
        easing: "cubic-bezier(.4, 0, .2, 1)",
        fill: "both",
      });
      animations.push(animation);
      animation.onfinish = finish;
      animation.oncancel = finish;
      completionTimer = window.setTimeout(finish, 720);
    } catch {
      finish();
    }
  }

  function unwrap() {
    // Repeated intent finishes the current unwrap instead of restarting it.
    if (study.dataset.unwrapping !== undefined) {
      selectPose("closed");
      return;
    }
    const fromInspection = poseInput("partial").checked;
    const initialJacket = getComputedStyle(jacket).transform;
    const initialTransforms = new Map(
      [...wrapping.querySelectorAll("*"), wrapping].map((piece) => [
        piece,
        getComputedStyle(piece).transform,
      ]),
    );
    selectPose("closed");
    onUnwrap(); // Study-visit state only; never a product progress acknowledgement.
    if (motion.matches || typeof wrapping.animate !== "function") return;

    study.dataset.unwrapping = fromInspection ? "inspection" : "";
    const currentRun = run;
    const duration = fromInspection ? 1000 : 1600;
    const liftOffset = fromInspection ? 0.1 : 0.32;
    const clearOffset = fromInspection ? 0.56 : 0.66;

    function move(selector, lifted, cleared) {
      const pieces = selector ? wrapping.querySelectorAll(selector) : [wrapping];
      pieces.forEach((piece) => {
        animations.push(
          piece.animate(
            [
              { transform: initialTransforms.get(piece), offset: 0, easing: "ease-in-out" },
              { transform: lifted, offset: liftOffset, easing: "cubic-bezier(.4, 0, .6, 1)" },
              { transform: cleared, offset: clearOffset },
              { transform: cleared, offset: 1 },
            ],
            { duration, fill: "both" },
          ),
        );
      });
    }

    function finish() {
      // A reset, another pose or a later replay makes this completion obsolete.
      if (run === currentRun) selectPose("closed");
    }

    try {
      // Paper shares the jacket's orientation; its exit has no competing spin.
      // Clear it before the strongest lean, so the exposed cover carries the cue.
      move("", "translateZ(7px)", "translate3d(0, 220%, 7px)");
      move(".flap-left", "rotateY(-25deg)", "rotateY(-112deg)");
      move(".flap-left .paper-segment", "rotateY(-12deg)", "rotateY(3deg)");
      move(".flap-right", "translateZ(.8px) rotateY(32deg)", "translateZ(.8px) rotateY(118deg)");
      move(".flap-right .paper-segment", "rotateY(11deg)", "rotateY(-3deg)");
      move(".fold-top", "translateZ(2px) rotateX(124deg)", "translateZ(2px) rotateX(165deg)");
      move(".fold-bottom", "translateZ(2px) rotateX(-114deg)", "translateZ(2px) rotateX(-155deg)");
      move(
        ".gift-band",
        "translate3d(90%, 35%, 26px) rotateZ(-16deg)",
        "translate3d(160%, 110%, 30px) rotateZ(-24deg)",
      );
      move(
        ".gift-tag",
        "translate3d(50%, 35%, 32px) rotateZ(-22deg)",
        "translate3d(140%, 110%, 36px) rotateZ(-30deg)",
      );
      // Shadows belong to the cover, not the removable wrapping.
      study.querySelectorAll(".flap-shadow").forEach((piece) => {
        animations.push(
          piece.animate(
            [
              { opacity: 0 },
              { opacity: 0.8, offset: liftOffset },
              { opacity: 0, offset: clearOffset },
              { opacity: 0 },
            ],
            { duration, fill: "both" },
          ),
        );
      });
      // One continuous lean, strongest when the cover is unobscured. Its exposed
      // settle remains part of the same unwrap, not an extra inspection action.
      animations.push(
        jacket.animate(
          [
            { transform: initialJacket, offset: 0, easing: "ease-in-out" },
            {
              transform: "rotateX(3deg) rotateY(-5deg) rotateZ(-.6deg)",
              offset: liftOffset,
              easing: "ease-in-out",
            },
            {
              transform: "rotateX(8deg) rotateY(-16deg) rotateZ(-2deg)",
              offset: clearOffset,
              easing: "cubic-bezier(.4, 0, .2, 1)",
            },
            { transform: "rotateX(0deg) rotateY(0deg) rotateZ(0deg)", offset: 1 },
          ],
          { duration, fill: "both" },
        ),
      );
      animations[0].onfinish = finish;
      // Recovery if a browser drops the completion event. Actions never wait for it.
      completionTimer = window.setTimeout(finish, duration + 200);
    } catch {
      finish();
    }
  }

  function fold(destination, continueFold = false) {
    const source = currentPose();
    if (source === destination && !(continueFold && study.dataset.folding !== undefined)) {
      selectPose(destination);
      return;
    }
    const opening = destination === "open";
    const interrupted = study.dataset.folding !== undefined;
    const initial = foldParts.map((part) => getComputedStyle(part).transform);
    // Settled reading uses flat, scroll-friendly leaves. Its equivalent hinged
    // pose has the same bounds; restore that geometry only while moving.
    if (!interrupted) {
      initial[2] = source === "open" || source === "right" ? "rotateY(-180deg)" : initial[2];
    }
    selectPose(destination);
    if (motion.matches || typeof wrapping.animate !== "function") return;

    const final = foldParts.map((part) => getComputedStyle(part).transform);
    final[2] = opening ? "translateZ(0px) rotateY(-180deg)" : "translateZ(2px) rotateY(0deg)";
    const size = foldParts[0].offsetWidth;
    // Pull back just enough to see both attached halves, then approach the chosen
    // resting view. Closing from the right uses the same hinge, not another leaf.
    const overview = [
      `translateX(${size * 0.25}px) scale(.5)`,
      "rotateX(0deg) rotateY(0deg) rotateZ(0deg)",
      "translateZ(0px) rotateY(-168deg)",
      "translateZ(0px)",
      "translateZ(0px)",
    ];
    // Show the handling while the cover is still nearly full size, before the
    // opening pull-back / after the closing approach. The hinge keeps moving.
    const nearCover = [
      `translate(${size * 0.025}px, ${size * 0.04}px) scale(.94)`,
      "rotateX(8deg) rotateY(-16deg) rotateZ(-2deg)",
      "translateZ(2px) rotateY(-24deg)",
      "translateZ(-2px)",
      "translateZ(1px)",
    ];
    study.dataset.folding = destination;
    const currentRun = run;
    const duration = opening ? 900 : 780;
    function finish() {
      if (run === currentRun) selectPose(destination);
    }
    try {
      foldParts.forEach((part, index) => {
        let frames = interrupted
          ? [{ transform: initial[index], easing: "ease-out" }, { transform: final[index] }]
          : opening
            ? [
                { transform: initial[index], offset: 0, easing: "ease-in-out" },
                {
                  transform: nearCover[index],
                  offset: 0.24,
                  easing: "cubic-bezier(.3, 0, .25, 1)",
                },
                { transform: overview[index], offset: 0.6, easing: "ease-in-out" },
                { transform: overview[index], offset: 0.7, easing: "cubic-bezier(.3, 0, .2, 1)" },
                { transform: final[index], offset: 1 },
              ]
            : [
                { transform: initial[index], offset: 0, easing: "cubic-bezier(.3, 0, .25, 1)" },
                { transform: overview[index], offset: 0.3, easing: "ease-in-out" },
                { transform: overview[index], offset: 0.38, easing: "cubic-bezier(.3, 0, .2, 1)" },
                { transform: nearCover[index], offset: 0.76, easing: "ease-in-out" },
                { transform: final[index], offset: 1 },
              ];
        // Carry the lean through the spread instead of losing it in the pull-back.
        // Reversal keeps the sampled pose and settles directly, without a new arc.
        if (part === jacket && !interrupted) {
          frames = [
            { transform: initial[index], offset: 0, easing: "ease-in-out" },
            {
              transform: opening
                ? nearCover[index]
                : "rotateX(6deg) rotateY(-12deg) rotateZ(-1.5deg)",
              offset: opening ? 0.24 : 0.3,
              easing: "ease-in-out",
            },
            {
              transform: opening
                ? "rotateX(6deg) rotateY(-12deg) rotateZ(-1.5deg)"
                : nearCover[index],
              offset: opening ? 0.7 : 0.76,
              easing: "cubic-bezier(.4, 0, .2, 1)",
            },
            { transform: final[index], offset: 1 },
          ];
        }
        animations.push(
          part.animate(frames, { duration: interrupted ? 420 : duration, fill: "both" }),
        );
      });
      animations[0].onfinish = finish;
      completionTimer = window.setTimeout(finish, duration + 200);
    } catch {
      finish();
    }
  }

  study
    .querySelectorAll("[data-unwrap]")
    .forEach((button) => button.addEventListener("click", unwrap));
  study.querySelector("[data-cover]")?.addEventListener("click", () => selectPose("closed"));
  study.querySelector("[data-open]")?.addEventListener("click", () => fold("open"));
  study.querySelector("[data-close]")?.addEventListener("click", () => fold("closed"));
  readNow?.addEventListener("click", () => selectPose(currentPose()));
  study.querySelector("[data-reset]")?.addEventListener("click", () => selectPose("wrapped"));
  study.querySelector("[data-replay]")?.addEventListener("click", () => {
    selectPose("wrapped");
    unwrap();
  });
  // Keep native labels as the no-script still-view fallback, but route scripted
  // panel intent before the radio's default change (including repeated selection).
  study.querySelectorAll("label[for]").forEach((label) => {
    if (poses.some((pose) => pose.id === label.htmlFor)) {
      label.addEventListener("click", (event) => {
        event.preventDefault();
        const destination = poseId(poses.find((pose) => pose.id === label.htmlFor));
        if (label.closest(".panel-controls")) viewPanel(destination);
        else selectPose(destination);
      });
    }
  });
  poses.forEach((pose) => pose.addEventListener("change", cancelMotion));
  // S01's immediate reading shortcut wins over S02 for the whole settling contact.
  // Swipe-only pickup also settles opening; the material lab keeps its default.
  const readingMotion = () =>
    study.dataset.travelling !== undefined ||
    (settleOpeningOnRead && study.dataset.folding === "open");
  function settleTravel() {
    if (readingMotion()) {
      selectPose(currentPose());
    }
  }
  scene.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "touch") {
        settlingTouch = readingMotion();
      }
      settleTravel();
    },
    { passive: true },
  );
  scene.addEventListener(
    "wheel",
    () => {
      cancelSwipe();
      settleTravel();
    },
    { passive: true },
  );
  scene.addEventListener("pointercancel", settleTravel, { passive: true });

  // Observe native Touch Events, never capture/prevent them or restrict touch-action.
  // With touch-action:auto a browser may cancel its Pointer Events stream to pan;
  // Touch Events continue. Actual touchcancel, scrolling, selection and pinch win.
  // The candidate contains input evidence only, never a second panel/motion state.
  const swipeSlop = 12;
  const swipeDistance = 48;
  const swipeRatio = 2;
  const browserEdge = 28;
  const controls =
    'a, button, input, select, textarea, label, summary, [role="button"], [role="link"], [draggable="true"]';
  const hasSelection = () => window.getSelection()?.isCollapsed === false;
  const zoomed = () => Math.abs((window.visualViewport?.scale ?? 1) - 1) > 0.01;

  function startSwipe(event) {
    cancelSwipe();
    // Also cover a Touch Events-only browser's reading shortcut.
    if (scene.contains(event.target) && readingMotion()) {
      settlingTouch = true;
      settleTravel();
    }
    if (
      event.touches.length !== 1 ||
      settlingTouch ||
      event.defaultPrevented ||
      hasSelection() ||
      zoomed()
    )
      return;
    const source = currentPose();
    if (!["open", "right"].includes(source) || study.dataset.folding !== undefined) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest(controls) || target.isContentEditable)
      return;
    const panel = target.closest(".inside-copy");
    if (panel !== study.querySelector(source === "open" ? ".left-copy" : ".right-copy")) return;
    const touch = event.touches[0];
    const width = window.visualViewport?.width ?? window.innerWidth;
    if (touch.clientX <= browserEdge || touch.clientX >= width - browserEdge) return;
    swipe = {
      id: touch.identifier,
      source,
      panel,
      x: touch.clientX,
      y: touch.clientY,
      top: panel.scrollTop,
      pageX: window.scrollX,
      pageY: window.scrollY,
      farthest: 0,
    };
  }

  function swipeDistanceAt(touch) {
    if (!swipe) return 0;
    const dx = touch.clientX - swipe.x;
    const dy = Math.abs(touch.clientY - swipe.y);
    const distance = dx * (swipe.source === "open" ? -1 : 1);
    const moved = Math.max(Math.abs(dx), dy) >= swipeSlop;
    if (
      hasSelection() ||
      zoomed() ||
      swipe.panel.scrollTop !== swipe.top ||
      window.scrollX !== swipe.pageX ||
      window.scrollY !== swipe.pageY ||
      (moved && (distance <= 0 || Math.abs(dx) < dy * swipeRatio)) ||
      swipe.farthest - distance > swipeSlop
    ) {
      cancelSwipe();
      return 0;
    }
    swipe.farthest = Math.max(swipe.farthest, distance);
    return distance;
  }

  document.addEventListener("touchstart", startSwipe, { passive: true });
  document.addEventListener(
    "touchmove",
    (event) => {
      if (!swipe) return;
      const touch = [...event.touches].find((item) => item.identifier === swipe.id);
      if (event.touches.length !== 1 || !touch || event.defaultPrevented) cancelSwipe();
      else swipeDistanceAt(touch);
    },
    { passive: true },
  );
  document.addEventListener(
    "touchend",
    (event) => {
      settlingTouch = false;
      if (!swipe) return;
      const touch = [...event.changedTouches].find((item) => item.identifier === swipe.id);
      const destination = swipe.source === "open" ? "right" : "open";
      const commit =
        event.touches.length === 0 &&
        !event.defaultPrevented &&
        touch &&
        swipeDistanceAt(touch) >= swipeDistance;
      cancelSwipe();
      if (commit) viewPanel(destination);
    },
    { passive: true },
  );
  document.addEventListener(
    "touchcancel",
    (event) => {
      settlingTouch = false;
      cancelSwipe();
      // An unrelated cancelled contact must not settle pickup's opening fold.
      if (study.dataset.travelling !== undefined || scene.contains(event.target)) settleTravel();
    },
    { passive: true },
  );
  document.addEventListener("selectionchange", () => {
    if (hasSelection()) cancelSwipe();
  });
  document.addEventListener("selectstart", cancelSwipe);
  document.addEventListener("contextmenu", cancelSwipe);
  document.addEventListener("dragstart", cancelSwipe);
  document.addEventListener("scroll", cancelSwipe, { capture: true, passive: true });
  window.visualViewport?.addEventListener("scroll", cancelSwipe, { passive: true });

  // Geometry/lifecycle changes settle at the latest requested destination.
  function settleMotion() {
    cancelSwipe();
    if (
      study.dataset.unwrapping !== undefined ||
      study.dataset.folding !== undefined ||
      study.dataset.travelling !== undefined
    ) {
      selectPose(currentPose());
    }
    // Browser layout clamps these too; make the contract explicit for both faces,
    // including the offscreen one, after orientation / visible-controls changes.
    readingPanels.forEach((panel) => {
      panel.scrollTop = Math.max(
        0,
        Math.min(panel.scrollTop, panel.scrollHeight - panel.clientHeight),
      );
    });
  }
  motion.addEventListener("change", settleMotion);
  window.addEventListener("resize", settleMotion);
  window.addEventListener("orientationchange", settleMotion);
  window.addEventListener("blur", settleMotion);
  window.visualViewport?.addEventListener("resize", settleMotion);
  window.addEventListener("pagehide", settleMotion);
  window.addEventListener("pageshow", settleMotion);
  document.addEventListener("visibilitychange", settleMotion);
  return {
    selectPose,
    unwrap,
    fold,
    gather: () => fold("closed", true),
    settleMotion,
    cancelSwipe,
    currentPose,
  };
};

const materialStudy = document.querySelector(".study:not([data-managed])");
if (materialStudy) window.createRecordMaterialStudy(materialStudy);
