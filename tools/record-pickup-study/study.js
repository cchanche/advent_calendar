// S03: synthetic visit state and measured outer travel. No routing or persistence.
(() => {
  const box = document.scrollingElement;
  const list = document.querySelector(".slot-list");
  const held = document.querySelector(".held");
  const mount = document.querySelector(".held-mount");
  const heldScroll = document.querySelector(".held-scroll");
  const returnVeil = document.querySelector("[data-return]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const albums = window.pickupStudyAlbums;
  const wrapMode = document.querySelector("[data-wrap-mode]");
  const records = [];
  let lifted;
  let active;
  let phase = "box";
  let generation = 0;
  let animation;
  let timer;
  let shell;
  let clip;
  let veilAnimation;
  let scrollFrame;
  let expectedScroll;
  let geometry;
  let layoutObserver;
  let compactHeight;
  let compactWidth;
  let earlyReturn = false;
  let loseGeometry = false;
  let gatherObserver;
  let browseFrame;
  let recordContact;
  let heldScrollOperation = 0;
  let heldScrollOwner;
  let heldScrollTouch;
  let heldScrollWheelIntent = false;
  let heldScrollTouchIntent = false;
  const pointers = new Set();
  const wash = document.createElement("div");
  wash.className = "handling-wash";
  held.prepend(wash);
  held.dataset.handlingRevision = "staged-r1";
  held.dataset.inputRevision = "tap-r1";
  held.dataset.controlsRevision = "swipe-r1";
  let background = {
    hold(value) {
      document.querySelector("[data-turntable-controls]").hidden = value;
    },
  };
  try {
    background = window.createTurntableStudy?.() ?? background;
  } catch {
    // Decoration is fail-isolated; the jacket stays usable if initialization fails.
    document.querySelector("[data-turntable-assembly]").hidden = true;
    document.querySelector("[data-photo-status]").textContent = "Background unavailable.";
  }

  function viewport() {
    const view = window.visualViewport;
    const width = view?.width ?? innerWidth;
    const style = document.documentElement.style;
    style.setProperty("--view-width", `${width}px`);
    style.setProperty("--view-height", `${view?.height ?? innerHeight}px`);
    style.setProperty("--view-left", `${view?.offsetLeft ?? 0}px`);
    style.setProperty("--view-top", `${view?.offsetTop ?? 0}px`);
    // Reading keeps normal text size; the box scales the same square, not its controls.
    const size = Math.max(180, Math.min(340, width - 64));
    style.setProperty("--record-size", `${size}px`);
    // Compactness is a browsing layout, never a selected-jacket animation. A
    // toolbar expansion may reduce it; toolbar retraction does not pump it larger.
    const height = view?.height ?? innerHeight;
    if (compactWidth !== width) compactHeight = height;
    else compactHeight = Math.min(compactHeight ?? height, height);
    compactWidth = width;
    const base = Math.min(512, width) - 72;
    const available = compactHeight - (height <= 420 ? 44 : 52) - 84;
    const factor = Math.min(1, Math.max(64 / base, available / (2.04 * base + 64)));
    const slotSize = base * factor;
    style.setProperty("--collection-width", `${(base + 36) * factor + 36}px`);
    style.setProperty("--collection-factor", String(factor));
    style.setProperty("--slot-pitch", `${Math.max(60, 184 * factor)}px`);
    style.setProperty("--tab-height", `${Math.max(34, 49 * factor)}px`);
    style.setProperty("--date-size", `${Math.max(24, 35 * factor)}px`);
    const listTop = list.getBoundingClientRect().top + box.scrollTop;
    const pitch = Math.max(60, 184 * factor);
    style.setProperty("--collection-before", `${Math.max(62, slotSize + 84 - listTop)}px`);
    style.setProperty(
      "--collection-after",
      `${Math.max(0, slotSize + 48 * factor - pitch + 84)}px`,
    );
    style.setProperty("--slot-size", `${slotSize}px`);
    style.setProperty("--slot-scale", String(slotSize / size));
  }
  viewport();

  function beginHeldScrollOperation() {
    heldScrollOperation += 1;
    heldScrollOwner = undefined;
    heldScrollTouch = undefined;
    heldScrollWheelIntent = false;
    heldScrollTouchIntent = false;
  }

  function rememberHeldScroll() {
    // Read after our DOM/reset transaction so layout clamping is included. Keep
    // this position through delayed/coalesced notifications, not just one event.
    if (heldScrollWheelIntent || heldScrollTouchIntent) return;
    heldScrollOwner = {
      operation: heldScrollOperation,
      generation,
      record: active,
      left: heldScroll.scrollLeft,
      top: heldScroll.scrollTop,
    };
  }

  function ownsHeldScroll() {
    return (
      !heldScrollWheelIntent &&
      !heldScrollTouchIntent &&
      heldScrollOwner?.operation === heldScrollOperation &&
      heldScrollOwner.generation === generation &&
      heldScrollOwner.record === active &&
      heldScrollOwner.left === heldScroll.scrollLeft &&
      heldScrollOwner.top === heldScroll.scrollTop
    );
  }

  function invalidate() {
    const ownedHeldScroll = ownsHeldScroll();
    generation += 1;
    // Cancellation may precede the notification from an earlier owned reset.
    // Carry only an unchanged, uninterrupted position into the replacement route.
    if (ownedHeldScroll) heldScrollOwner.generation = generation;
    else heldScrollOwner = undefined;
    clearTimeout(timer);
    gatherObserver?.disconnect();
    gatherObserver = undefined;
    cancelAnimationFrame(scrollFrame);
    scrollFrame = undefined;
    if (veilAnimation) {
      wash.style.opacity = getComputedStyle(wash).opacity;
      veilAnimation.cancel();
      veilAnimation = undefined;
    }
    if (animation) {
      animation.onfinish = null;
      animation.oncancel = null;
      animation.cancel();
      animation = undefined;
    }
  }

  function animate(element, frames, duration, finish) {
    const own = generation;
    let completed = false;
    const complete = () => {
      if (own !== generation || completed) return;
      completed = true;
      clearTimeout(timer);
      Object.assign(element.style, frames.at(-1));
      if (animation) {
        animation.onfinish = null;
        animation.oncancel = null;
        animation.cancel();
        animation = undefined;
      }
      finish();
    };
    if (reduced.matches || typeof element.animate !== "function") return complete();
    try {
      animation = element.animate(frames, {
        duration,
        easing: "cubic-bezier(.3, 0, .2, 1)",
        fill: "both",
      });
      animation.onfinish = complete;
      animation.oncancel = complete;
      timer = setTimeout(complete, duration + 220);
    } catch {
      complete();
    }
  }

  function browse(backgroundTicket) {
    background.sample?.(backgroundTicket);
    if (active) return;
    const line = (window.visualViewport?.height ?? innerHeight) * 0.32;
    const nearest = records.reduce((best, record) => {
      const distance = Math.abs(record.slot.getBoundingClientRect().top + 60 - line);
      return !best || distance < best.distance ? { record, distance } : best;
    }, undefined)?.record;
    if (nearest === lifted) return;
    if (lifted) delete lifted.slot.dataset.lifted;
    lifted = nearest;
    if (lifted) lifted.slot.dataset.lifted = "";
  }

  function scheduleBrowse() {
    cancelAnimationFrame(browseFrame);
    const ticket = background.ticket?.();
    browseFrame = requestAnimationFrame(() => browse(ticket));
  }

  // Native click remains the command, but a pan/pinch must never become pickup/return.
  function tapOnly(element, action) {
    let contact;
    element.addEventListener("pointerdown", (event) => {
      contact = event.isPrimary
        ? { x: event.clientX, y: event.clientY, yScroll: box.scrollTop, valid: true }
        : undefined;
    });
    element.addEventListener("pointermove", (event) => {
      if (contact && Math.hypot(event.clientX - contact.x, event.clientY - contact.y) > 8)
        contact.valid = false;
    });
    element.addEventListener("pointercancel", () => {
      contact = undefined;
    });
    element.addEventListener("click", (event) => {
      if (
        event.detail > 0 &&
        (!contact?.valid || (element !== returnVeil && contact.yScroll !== box.scrollTop))
      )
        return;
      if (getSelection()?.toString()) return;
      contact = undefined;
      action();
    });
  }

  // Click is the sole activation event. Pointer/touch release never invokes a
  // command, so its synthesized click cannot advance a second state. Remember
  // the destination at contact start, not whichever state a later click finds.
  function recordAction(target) {
    if (!active || returning() || !active.study.contains(target) || !target.closest?.(".jacket"))
      return;
    if (target.closest("button, label, a, input, summary, .inside-copy")) return;
    const pose = active.controller.currentPose();
    if (pose === "wrapped" || pose === "closed") return { record: active, pose };
  }
  const cancelRecordContact = () => {
    recordContact = undefined;
  };
  document.addEventListener(
    "pointerdown",
    (event) => {
      pointers.add(event.pointerId);
      const action = recordAction(event.target);
      recordContact =
        pointers.size === 1 &&
        event.isPrimary &&
        event.button === 0 &&
        action &&
        !getSelection()?.toString()
          ? { ...action, id: event.pointerId, x: event.clientX, y: event.clientY, released: false }
          : undefined;
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    "pointermove",
    (event) => {
      if (
        recordContact &&
        Math.hypot(event.clientX - recordContact.x, event.clientY - recordContact.y) > 8
      )
        cancelRecordContact();
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    "pointerup",
    (event) => {
      pointers.delete(event.pointerId);
      if (recordContact?.id === event.pointerId) {
        if (Math.hypot(event.clientX - recordContact.x, event.clientY - recordContact.y) > 8)
          cancelRecordContact();
        else recordContact.released = true;
      }
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    "pointercancel",
    (event) => {
      pointers.delete(event.pointerId);
      cancelRecordContact();
    },
    { capture: true, passive: true },
  );
  document.addEventListener("selectionchange", () => {
    if (getSelection()?.toString()) {
      heldScrollTouch = undefined;
      heldScrollTouchIntent = false;
      cancelRecordContact();
    }
  });
  document.addEventListener("wheel", cancelRecordContact, { capture: true, passive: true });
  document.addEventListener("dragstart", cancelRecordContact, true);
  document.addEventListener(
    "scroll",
    (event) => {
      // Owned holder positioning may pass beneath a stationary fresh contact.
      if (event.target === document && picking()) return;
      if (event.target === heldScroll && ownsHeldScroll()) return;
      cancelRecordContact();
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    "click",
    (event) => {
      const candidate = recordContact;
      cancelRecordContact();
      const action = recordAction(event.target);
      if (!action || getSelection()?.toString()) return;
      // Detail-zero .click()/keyboard activation has no physical pointer contact.
      // A touch-generated PointerEvent, even with zero detail, must own one.
      if (event.detail > 0 || event.pointerType) {
        if (
          !candidate?.released ||
          candidate.record !== action.record ||
          candidate.pose !== action.pose
        )
          return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      settlePickup(true);
      if (action.pose === "wrapped") action.record.controller.unwrap();
      else action.record.controller.fold("open");
    },
    true,
  );

  function slotGeometry(record) {
    const rect = record.anchor.getBoundingClientRect();
    const divider = record.slot.getBoundingClientRect();
    const view = window.visualViewport;
    const top = view?.offsetTop ?? 0;
    const bottom = top + (view?.height ?? innerHeight);
    const orientation = new DOMMatrix(getComputedStyle(record.anchor).transform);
    // The measured center already includes the in-slot lift.
    orientation.m41 = 0;
    orientation.m42 = 0;
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      transform: orientation.toString(),
      rect,
      divider: record.slot.querySelector(".divider").getBoundingClientRect(),
      valid: record.anchor.isConnected && rect.width > 0 && rect.height > 0,
      visible: divider.bottom > top + 44 && divider.top < bottom - 44,
    };
  }

  function locate(record) {
    // Only move the collection when its selected divider is no longer visible.
    // Never restore an old scrollTop or send the collection to its beginning.
    const tab = record.slot.querySelector(".slot-label").getBoundingClientRect();
    const controls = document.querySelector("[data-turntable-controls]");
    const top =
      Math.max(
        window.visualViewport?.offsetTop ?? 0,
        controls.hidden ? 52 : controls.getBoundingClientRect().bottom,
      ) + 8;
    const bottom =
      (window.visualViewport?.offsetTop ?? 0) + (window.visualViewport?.height ?? innerHeight);
    if (tab.top < top || tab.bottom > bottom) {
      writeScroll(box.scrollTop + tab.top - top);
    }
  }

  function createShell() {
    if (shell) return;
    const route = held.dataset.route;
    delete held.dataset.route;
    const rect = active.position.getBoundingClientRect();
    if (route) held.dataset.route = route;
    shell = document.createElement("div");
    shell.className = "travel-shell";
    shell.style.setProperty("--travel-size", `${active.position.offsetWidth}px`);
    shell.style.left = `${rect.left}px`;
    shell.style.top = `${rect.top}px`;
    clip = document.createElement("div");
    clip.className = "travel-clip";
    active.study.querySelector(".scene-window").append(clip);
    clip.append(shell);
    shell.append(active.position);
  }

  function removeShell() {
    if (!shell) return;
    active.stage.append(active.position);
    clip.remove();
    shell = undefined;
    clip = undefined;
  }

  const returning = () => held.hasAttribute("data-returning");
  const picking = () => ["positioning-pickup", "extracting", "centering"].includes(phase);
  function stage(value) {
    phase = value;
    held.dataset.stage = value;
  }
  function writeScroll(y) {
    // Our own rAF scroll, not uncancellable browser smooth scrolling.
    box.scrollTo({ top: y, behavior: "instant" });
    expectedScroll = box.scrollTop;
  }
  function measurePath() {
    const source = slotGeometry(active);
    const view = window.visualViewport;
    const inset = parseFloat(getComputedStyle(held).getPropertyValue("--handling-top-inset"));
    const top = (view?.offsetTop ?? 0) + inset + 8;
    const bottom = (view?.offsetTop ?? 0) + (view?.height ?? innerHeight) - 60;
    const left = view?.offsetLeft ?? 0;
    const right = left + (view?.width ?? innerWidth);
    const label = active.slot.querySelector(".slot-label").getBoundingClientRect();
    const distance = source.rect.bottom - source.divider.top + 8;
    const release = { ...source, y: source.y - distance };
    const envelope = {
      top: Math.min(source.rect.top - distance - 4, label.top),
      bottom: Math.max(source.rect.bottom + 4, source.divider.bottom),
      left: Math.min(source.rect.left - 4, source.divider.left, label.left),
      right: Math.max(source.rect.right + 4, source.divider.right, label.right),
    };
    const low = Math.max(0, box.scrollTop + envelope.bottom - bottom);
    const high = Math.min(box.scrollHeight - box.clientHeight, box.scrollTop + envelope.top - top);
    const valid =
      source.valid &&
      view &&
      Math.abs(view.scale - 1) < 0.01 &&
      low <= high &&
      envelope.left >= left &&
      envelope.right <= right;
    held.dataset.usableTop = String(top);
    held.dataset.usableBottom = String(bottom);
    held.dataset.fit = valid ? "fits" : "recovery";
    held.dataset.pathBounds = JSON.stringify(envelope);
    const alreadyFits = box.scrollTop >= low - 1 && box.scrollTop <= high + 1;
    return {
      source,
      release,
      envelope,
      valid,
      target: alreadyFits ? box.scrollTop : Math.min(high, Math.max(low, box.scrollTop)),
    };
  }
  function transformTo(pose) {
    return `translate(${pose.x - parseFloat(shell.style.left) - shell.offsetWidth / 2}px, ${pose.y - parseFloat(shell.style.top) - shell.offsetHeight / 2}px) ${pose.transform}`;
  }
  function occlude() {
    // Preserve the actual next divider/tab silhouette when moving the one jacket
    // into a foreground rig. The screen-space aperture stays at the holder.
    const next = active.slot.nextElementSibling;
    if (!next) {
      clip.style.clipPath = "none";
      return;
    }
    const d = next.querySelector(".divider").getBoundingClientRect();
    const t = next.querySelector(".slot-label").getBoundingClientRect();
    clip.style.clipPath = `polygon(0 0, 100% 0, 100% ${d.top}px, ${t.right}px ${d.top}px, ${t.right}px ${t.top}px, ${t.left}px ${t.top}px, ${t.left}px ${d.top}px, 0 ${d.top}px)`;
  }
  function alignSource() {
    shell.style.transform = transformTo(slotGeometry(active));
    occlude();
  }
  function fadeVeil(to, duration) {
    const from = getComputedStyle(wash).opacity;
    wash.style.opacity = String(to);
    if (!reduced.matches && typeof wash.animate === "function") {
      try {
        veilAnimation = wash.animate([{ opacity: from }, { opacity: to }], {
          duration,
          fill: "both",
          easing: "ease",
        });
      } catch {
        /* Immediate veil is usable. */
      }
    }
  }
  function positionHolder(forReturn, finish, correction = 0) {
    geometry = measurePath();
    if (!geometry.valid || loseGeometry) return recovery(forReturn);
    const start = box.scrollTop;
    const target = geometry.target;
    const verify = () => {
      geometry = measurePath();
      if (!geometry.valid) return recovery(forReturn);
      if (Math.abs(geometry.target - box.scrollTop) > 1) {
        if (correction >= 1) return recovery(forReturn);
        return positionHolder(forReturn, finish, correction + 1);
      }
      finish();
    };
    if (Math.abs(target - start) <= 1 || reduced.matches) {
      writeScroll(target);
      if (!forReturn) alignSource();
      return verify();
    }
    const own = generation;
    let began;
    timer = setTimeout(() => {
      if (own !== generation || !active) return;
      cancelAnimationFrame(scrollFrame);
      scrollFrame = undefined;
      if (forReturn) completeReturn();
      else settlePickup(true);
    }, 900);
    const frame = (now) => {
      if (own !== generation || !active) return;
      began ??= now;
      const progress = Math.min(1, (now - began) / 360);
      writeScroll(start + (target - start) * (1 - (1 - progress) ** 3));
      if (!forReturn) alignSource();
      if (progress < 1) scrollFrame = requestAnimationFrame(frame);
      else {
        clearTimeout(timer);
        scrollFrame = undefined;
        verify();
      }
    };
    scrollFrame = requestAnimationFrame(frame);
  }
  function recovery(forReturn) {
    stage("recovery");
    held.dataset.fit = "recovery";
    if (forReturn) animate(shell, [{ opacity: 1 }, { opacity: 0 }], 180, completeReturn);
    else animate(shell, [{ opacity: 1 }, { opacity: 0 }], 160, () => settlePickup(true));
  }
  function extract() {
    stage("extracting");
    alignSource();
    animate(
      shell,
      [{ transform: shell.style.transform }, { transform: transformTo(geometry.release) }],
      520,
      () => {
        if (!active.anchor.isConnected) return recovery(false);
        clip.style.clipPath = "none";
        stage("centering");
        fadeVeil(1, 440);
        animate(shell, [{ transform: shell.style.transform }, { transform: "none" }], 440, () =>
          settlePickup(true),
        );
      },
    );
  }

  function settlePickup(force = false) {
    if (!active || returning() || (!picking() && !force)) return;
    invalidate();
    removeShell();
    stage("held");
    wash.style.opacity = "1";
    delete held.dataset.route;
    rememberHeldScroll();
  }

  function pickup(record) {
    cancelRecordContact();
    if (active) {
      settlePickup();
      return;
    }
    beginHeldScrollOperation();
    invalidate();
    const sourceTransform = getComputedStyle(record.anchor).transform;
    background?.hold(true);
    expectedScroll = box.scrollTop;
    active = record;
    // The inline matrix freezes automatic lift, including an in-flight lift.
    record.anchor.style.transform = sourceTransform;
    earlyReturn = false;
    active.slot.dataset.away = "";
    held.hidden = false;
    document.body.dataset.holding = "";
    held.dataset.route = "pickup";
    wash.style.opacity = "0";
    stage("positioning-pickup");
    mount.append(active.study); // Same mounted jacket and reading containers.
    heldScroll.scrollTop = 0;
    createShell();
    alignSource();
    if (typeof ResizeObserver === "function") {
      const dimensions = [record.anchor, record.slot.querySelector(".divider")].map((node) => ({
        node,
        width: node.offsetWidth,
        height: node.offsetHeight,
      }));
      layoutObserver = new ResizeObserver(() => {
        if (active !== record) return;
        if (
          dimensions.some(
            ({ node, width, height }) => node.offsetWidth !== width || node.offsetHeight !== height,
          )
        ) {
          layoutObserver.disconnect();
          if (returning()) completeReturn();
          else if (picking()) settlePickup();
        }
      });
      dimensions.forEach(({ node }) => layoutObserver.observe(node));
    }
    rememberHeldScroll();
    positionHolder(false, reduced.matches ? () => settlePickup(true) : extract);
  }

  function completeReturn() {
    cancelRecordContact();
    if (!active) return;
    const recordForPlacement = active;
    layoutObserver?.disconnect();
    layoutObserver = undefined;
    invalidate();
    active.controller.selectPose(active.unwrapped ? "closed" : "wrapped");
    removeShell();
    locate(active);
    active.anchor.append(active.study);
    active.anchor.style.transform = "";
    delete active.slot.dataset.away;
    active = undefined;
    phase = "box";
    loseGeometry = false;
    held.hidden = true;
    delete document.body.dataset.holding;
    delete held.dataset.route;
    delete held.dataset.returning;
    held.dataset.stage = "box";
    // Control restoration can change the real document range (inspection was open).
    // Keep a second suspension until final current-holder correction has completed.
    background.suspend?.("placement");
    background?.hold(false);
    locate(recordForPlacement);
    background.resume?.("placement");
    rememberHeldScroll();
    scheduleBrowse();
  }

  function routeReturn() {
    if (!active) return;
    invalidate();
    stage("positioning-return");
    held.dataset.route = "return";
    // During pickup this shell is already at its sampled instantaneous position.
    let initial = "none";
    if (shell) initial = shell.style.transform || "none";
    else createShell();
    shell.style.transform = initial;
    rememberHeldScroll();
    positionHolder(true, () => {
      if (reduced.matches) return completeReturn();
      if (earlyReturn) {
        stage("inserting");
        occlude();
        return animate(
          shell,
          [{ transform: shell.style.transform }, { transform: transformTo(geometry.source) }],
          420,
          completeReturn,
        );
      }
      stage("approaching");
      clip.style.clipPath = "none";
      fadeVeil(0, 440);
      animate(
        shell,
        [{ transform: shell.style.transform }, { transform: transformTo(geometry.release) }],
        440,
        () => {
          if (veilAnimation) {
            veilAnimation.cancel();
            veilAnimation = undefined;
          }
          wash.style.opacity = "0";
          stage("inserting");
          occlude();
          animate(
            shell,
            [{ transform: shell.style.transform }, { transform: transformTo(geometry.source) }],
            520,
            completeReturn,
          );
        },
      );
    });
  }

  function putBack() {
    cancelRecordContact();
    if (!active) return;
    if (returning()) {
      completeReturn();
      return;
    }
    // Capture the route before cancellation; preserve the existing object's pose.
    const sampled = shell ? getComputedStyle(shell).transform : undefined;
    earlyReturn = ["positioning-pickup", "extracting"].includes(phase);
    beginHeldScrollOperation();
    invalidate();
    if (shell && sampled) shell.style.transform = sampled;
    active.controller.cancelSwipe();
    held.dataset.returning = "";
    const pose = active.controller.currentPose();
    const folding = active.study.dataset.folding !== undefined;
    if (["open", "right", "spread"].includes(pose) || folding) {
      stage("gathering");
      const own = generation;
      // The accepted close samples panel travel / the hinge mid-fold. Its own
      // recovery timer settles even if the browser loses the completion event.
      active.controller.gather();
      rememberHeldScroll();
      const gathered = () => {
        if (generation === own && active?.study.dataset.folding === undefined) routeReturn();
      };
      gatherObserver = new MutationObserver(gathered);
      gatherObserver.observe(active.study, { attributes: true, attributeFilter: ["data-folding"] });
      gathered();
    } else {
      active.controller.selectPose(active.unwrapped ? "closed" : "wrapped");
      routeReturn();
    }
  }

  for (let index = 0; index < albums.length; index += 1) {
    const album = albums[index];
    const date = String(index + 5).padStart(2, "0");
    const slot = document.createElement("section");
    slot.className = "slot";
    slot.dataset.date = date;
    slot.style.setProperty("--order", String(index + 1));
    slot.innerHTML = `<div class="divider"><p class="slot-label"><strong>${date}</strong><span>DEC</span></p></div><div class="source-gap"></div><div class="slot-anchor"></div><button class="slot-tap" type="button" aria-label="Pick up ${date} December record"></button>`;
    const study = document
      .querySelector("#record-template")
      .content.firstElementChild.cloneNode(true);
    study.dataset.record = date;
    study.querySelectorAll("[data-date]").forEach((node) => (node.textContent = date));
    for (const field of ["title", "artist", "year"])
      study
        .querySelectorAll(`[data-album-${field}]`)
        .forEach((node) => (node.textContent = album[field]));
    const artwork = study.querySelector(".album-cover");
    artwork.addEventListener("error", () => {
      artwork.hidden = true;
    });
    study.querySelectorAll("[data-pose]").forEach((input) => {
      input.id = `sample-${date}-${input.dataset.pose}`;
      // Controller discovery uses the common name inside this study; separate form
      // ownership keeps the radio groups independent without duplicate IDs.
    });
    const form = document.createElement("form");
    form.id = `sample-${date}`;
    form.hidden = true;
    document.body.append(form);
    study.querySelectorAll("[data-pose]").forEach((input) => input.setAttribute("form", form.id));
    const anchor = slot.querySelector(".slot-anchor");
    anchor.append(study);
    list.append(slot);
    const record = {
      date,
      slot,
      anchor,
      study,
      unwrapped: true,
      loadCover: () => {
        artwork.hidden = false;
        artwork.src = `./assets/${album.file}`;
      },
      stage: study.querySelector(".stage"),
      position: study.querySelector(".object-position"),
    };
    record.controller = window.createRecordMaterialStudy(study, {
      settleOpeningOnRead: true,
      onUnwrap: () => {
        record.unwrapped = true;
        record.loadCover();
      },
    });
    record.controller.selectPose(record.unwrapped ? "closed" : "wrapped");
    record.loadCover();
    tapOnly(slot.querySelector(".slot-tap"), () => pickup(record));
    // Return owns input from its first tap. This also blocks obsolete label defaults.
    study.addEventListener(
      "click",
      (event) => {
        if (active !== record || returning()) {
          event.preventDefault();
          event.stopImmediatePropagation();
          return;
        }
        settlePickup();
      },
      true,
    );
    records.push(record);
  }

  background.restore?.();
  browse();
  tapOnly(returnVeil, putBack);
  returnVeil.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      putBack();
    }
  });
  function resetSamples(wrapped) {
    background.suspend?.("reset");
    if (active) completeReturn();
    const position = box.scrollTop;
    wrapMode.setAttribute("aria-pressed", String(wrapped));
    wrapMode.textContent = wrapped ? "Show all album covers" : "Try gift wrapping";
    records.forEach((record, index) => {
      record.unwrapped = !wrapped || index % 2 === 1;
      record.controller.selectPose(record.unwrapped ? "closed" : "wrapped");
      if (record.unwrapped) record.loadCover();
      else record.study.querySelector(".album-cover").removeAttribute("src");
    });
    box.scrollTop = position;
    background.resume?.("reset");
    scheduleBrowse();
  }
  document.querySelector("[data-reset-box]").addEventListener("click", () => resetSamples(true));
  wrapMode.addEventListener("click", () =>
    resetSamples(wrapMode.getAttribute("aria-pressed") !== "true"),
  );
  document.querySelector("[data-shift-box]").addEventListener("click", () => {
    box.scrollTop = box.scrollTop < box.scrollHeight / 2 ? box.scrollHeight : 0;
  });
  document.querySelector("[data-lose-geometry]").addEventListener("click", () => {
    loseGeometry = true;
  });

  function recover(event) {
    cancelRecordContact();
    pointers.clear();
    background.beginRecovery?.(event);
    const returnedRecord = returning() ? active : undefined;
    if (returning()) completeReturn();
    else if (active && (picking() || phase === "recovery")) settlePickup(true);
    active?.controller.settleMotion();
    viewport();
    if (active) {
      // Layout recovery retires the old source scale as well as the flight path.
      active.anchor.style.transform = "";
      active.anchor.style.transform = getComputedStyle(active.anchor).transform;
    }
    if (returnedRecord) locate(returnedRecord);
    rememberHeldScroll();
    background.endRecovery?.();
    scheduleBrowse();
  }
  function userTravel(event) {
    if (!active || !event.target.closest?.(".return-veil")) return;
    if (returning()) completeReturn();
    else if (picking()) settlePickup();
  }
  returnVeil.addEventListener("wheel", userTravel, { passive: true });
  returnVeil.addEventListener("touchmove", userTravel, { passive: true });
  // Fresh reading travel supersedes decoration even at a scroll boundary. These
  // passive observers leave scrolling, zoom, selection and edge gestures native.
  const ordinaryHeldScale = () => Math.abs((window.visualViewport?.scale ?? 1) - 1) < 0.01;
  function interruptHeldTravel() {
    heldScrollOwner = undefined;
    cancelRecordContact();
    if (returning()) completeReturn();
    else if (picking()) settlePickup();
  }
  heldScroll.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && ordinaryHeldScale() && (event.deltaX || event.deltaY)) {
        heldScrollWheelIntent = true;
        interruptHeldTravel();
      }
    },
    { passive: true },
  );
  heldScroll.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.touches[0];
      if (
        event.touches.length !== 1 ||
        !ordinaryHeldScale() ||
        getSelection()?.toString() ||
        touch.clientX < 28 ||
        touch.clientX > innerWidth - 28
      ) {
        heldScrollTouch = undefined;
        heldScrollTouchIntent = false;
        return;
      }
      heldScrollTouch = { id: touch.identifier, x: touch.clientX, y: touch.clientY };
    },
    { passive: true },
  );
  heldScroll.addEventListener(
    "touchmove",
    (event) => {
      const touch = [...event.touches].find((item) => item.identifier === heldScrollTouch?.id);
      if (
        !touch ||
        event.touches.length !== 1 ||
        event.defaultPrevented ||
        !ordinaryHeldScale() ||
        getSelection()?.toString()
      ) {
        heldScrollTouch = undefined;
        heldScrollTouchIntent = false;
        return;
      }
      const dx = touch.clientX - heldScrollTouch.x;
      const dy = touch.clientY - heldScrollTouch.y;
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        heldScrollTouchIntent = true;
        interruptHeldTravel();
      }
    },
    { passive: true },
  );
  heldScroll.addEventListener("touchend", () => (heldScrollTouch = undefined), { passive: true });
  heldScroll.addEventListener(
    "touchcancel",
    () => {
      heldScrollTouch = undefined;
      heldScrollTouchIntent = false;
    },
    { passive: true },
  );
  window.addEventListener(
    "scroll",
    () => {
      if (active && Math.abs(box.scrollTop - (expectedScroll ?? box.scrollTop)) > 1) {
        cancelRecordContact();
        if (returning()) completeReturn();
        else if (picking()) settlePickup();
      }
      expectedScroll = box.scrollTop;
      scheduleBrowse();
    },
    { passive: true },
  );
  heldScroll.addEventListener(
    "scroll",
    () => {
      if (ownsHeldScroll()) return;
      heldScrollOwner = undefined;
      if (picking()) settlePickup();
      if (returning()) completeReturn();
    },
    { passive: true },
  );
  for (const event of [
    "resize",
    "orientationchange",
    "blur",
    "focus",
    "pagehide",
    "pageshow",
    "load",
  ])
    window.addEventListener(event, recover);
  document.addEventListener("visibilitychange", recover);
  window.visualViewport?.addEventListener("resize", recover);
  window.visualViewport?.addEventListener("scroll", recover);
  reduced.addEventListener("change", recover);
})();
