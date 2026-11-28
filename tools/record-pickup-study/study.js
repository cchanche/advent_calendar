// S03: synthetic visit state and measured outer travel. No routing or persistence.
(() => {
  const box = document.scrollingElement;
  const list = document.querySelector(".slot-list");
  const held = document.querySelector(".held");
  const mount = document.querySelector(".held-mount");
  const heldScroll = document.querySelector(".held-scroll");
  const heldStatus = document.querySelector("[data-held-status]");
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
  let loseGeometry = false;
  let gatherObserver;
  let browseFrame;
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
    // Leave an 18px inset inside the actual divider, including at the list's width cap.
    // The slight rotation/thickness still fits within that border on either side.
    const listStyle = getComputedStyle(list);
    const slotSize =
      list.clientWidth -
      parseFloat(listStyle.paddingLeft) -
      parseFloat(listStyle.paddingRight) -
      36;
    style.setProperty("--slot-size", `${slotSize}px`);
    style.setProperty("--slot-scale", String(slotSize / size));
  }
  viewport();

  function invalidate() {
    generation += 1;
    clearTimeout(timer);
    gatherObserver?.disconnect();
    gatherObserver = undefined;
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

  function browse() {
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
    browseFrame = requestAnimationFrame(browse);
  }

  // Native click remains the command, but a pan/pinch must never become pickup/return.
  function tapOnly(element, action) {
    let contact;
    element.addEventListener("pointerdown", (event) => {
      contact = event.isPrimary ? { x: event.clientX, y: event.clientY, valid: true } : undefined;
    });
    element.addEventListener("pointermove", (event) => {
      if (contact && Math.hypot(event.clientX - contact.x, event.clientY - contact.y) > 8)
        contact.valid = false;
    });
    element.addEventListener("pointercancel", () => {
      contact = undefined;
    });
    element.addEventListener("click", (event) => {
      if (event.detail > 0 && !contact?.valid) return;
      contact = undefined;
      action();
    });
  }

  function slotGeometry(record) {
    const rect = record.anchor.getBoundingClientRect();
    const divider = record.slot.getBoundingClientRect();
    const view = window.visualViewport;
    const top = view?.offsetTop ?? 0;
    const bottom = top + (view?.height ?? innerHeight);
    const visible = divider.bottom > top + 44 && divider.top < bottom - 44;
    const orientation = new DOMMatrix(getComputedStyle(record.anchor).transform);
    // The measured center already includes the in-slot lift.
    orientation.m41 = 0;
    orientation.m42 = 0;
    return {
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      transform: orientation.toString(),
      valid: record.anchor.isConnected && rect.width > 0 && rect.height > 0 && visible,
    };
  }

  function locate(record) {
    // Only move the collection when its selected divider is no longer visible.
    // Never restore an old scrollTop or send the collection to its beginning.
    if (!slotGeometry(record).valid) {
      box.scrollTop += record.slot.getBoundingClientRect().top - 60;
    }
  }

  function createShell() {
    const rect = active.position.getBoundingClientRect();
    shell = document.createElement("div");
    shell.className = "travel-shell";
    shell.style.setProperty("--travel-size", `${active.position.offsetWidth}px`);
    shell.style.left = `${rect.left}px`;
    shell.style.top = `${rect.top}px`;
    active.study.querySelector(".scene-window").append(shell);
    shell.append(active.position);
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }

  function removeShell() {
    if (!shell) return;
    active.stage.append(active.position);
    shell.remove();
    shell = undefined;
  }

  function settlePickup() {
    if (!active || phase !== "pickup") return;
    invalidate();
    removeShell();
    phase = "held";
    delete held.dataset.route;
    heldStatus.textContent = `${active.date} December · in your hands`;
  }

  function pickup(record) {
    if (active) {
      settlePickup();
      return;
    }
    invalidate();
    const source = slotGeometry(record); // Sample before ownership/layout changes.
    background?.hold(true);
    active = record;
    phase = "pickup";
    active.slot.dataset.away = "";
    held.hidden = false;
    document.body.dataset.holding = "";
    held.dataset.route = "pickup";
    mount.append(active.study); // Same mounted jacket and reading containers.
    heldScroll.scrollTop = 0;
    heldStatus.textContent = `${active.date} December · picking up`;
    const target = createShell();
    const start = `translate(${source.x - target.x}px, ${source.y - target.y}px) ${source.transform}`;
    if (!source.valid) {
      animate(shell, [{ opacity: 0 }, { opacity: 1 }], 160, settlePickup);
    } else {
      animate(
        shell,
        [{ transform: start }, { transform: "translate(0px, 0px) matrix(1, 0, 0, 1, 0, 0)" }],
        820,
        settlePickup,
      );
    }
  }

  function completeReturn() {
    if (!active) return;
    invalidate();
    active.controller.selectPose(active.unwrapped ? "closed" : "wrapped");
    removeShell();
    locate(active);
    active.anchor.append(active.study);
    delete active.slot.dataset.away;
    active = undefined;
    phase = "box";
    loseGeometry = false;
    held.hidden = true;
    delete document.body.dataset.holding;
    delete held.dataset.route;
    delete held.dataset.returning;
    background?.hold(false);
    scheduleBrowse();
  }

  function routeReturn() {
    if (!active) return;
    invalidate();
    phase = "return";
    held.dataset.route = "return";
    heldStatus.textContent = `${active.date} December · returning to its divider`;
    // During pickup this shell is already at its sampled instantaneous position.
    let initial = "none";
    if (shell) initial = shell.style.transform || "none";
    else createShell();
    const source = {
      x: parseFloat(shell.style.left) + shell.offsetWidth / 2,
      y: parseFloat(shell.style.top) + shell.offsetHeight / 2,
    };
    const destination = slotGeometry(active); // Always current, never pickup coordinates.
    const sceneRect = shell.getBoundingClientRect();
    const onScreen = sceneRect.bottom > 0 && sceneRect.top < innerHeight;
    if (!destination.valid || loseGeometry || !onScreen) {
      heldStatus.textContent = `${active.date} December · locating divider (short settle)`;
      animate(
        shell,
        [
          { opacity: 1, transform: initial },
          { opacity: 0, transform: initial },
        ],
        180,
        completeReturn,
      );
      return;
    }
    const target = `translate(${destination.x - source.x}px, ${destination.y - source.y}px) ${destination.transform}`;
    animate(shell, [{ transform: initial }, { transform: target }], 740, completeReturn);
  }

  function putBack() {
    if (!active) return;
    if (["gather", "return"].includes(phase)) {
      completeReturn();
      return;
    }
    // Capture the route before cancellation; preserve the existing object's pose.
    const sampled = shell ? getComputedStyle(shell).transform : undefined;
    invalidate();
    if (shell && sampled) shell.style.transform = sampled;
    active.controller.cancelSwipe();
    held.dataset.returning = "";
    const pose = active.controller.currentPose();
    const folding = active.study.dataset.folding !== undefined;
    if (["open", "right", "spread"].includes(pose) || folding) {
      phase = "gather";
      heldStatus.textContent = `${active.date} December · gathering open leaves`;
      const own = generation;
      // The accepted close samples panel travel / the hinge mid-fold. Its own
      // recovery timer settles even if the browser loses the completion event.
      active.controller.gather();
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
    study
      .querySelectorAll("[data-panel]")
      .forEach((label) => (label.htmlFor = `sample-${date}-${label.dataset.panel}`));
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
        if (active !== record || ["gather", "return"].includes(phase)) {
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

  browse();
  tapOnly(returnVeil, putBack);
  returnVeil.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      putBack();
    }
  });
  function resetSamples(wrapped) {
    if (active) completeReturn();
    wrapMode.setAttribute("aria-pressed", String(wrapped));
    wrapMode.textContent = wrapped ? "Show all album covers" : "Try gift wrapping";
    records.forEach((record, index) => {
      record.unwrapped = !wrapped || index % 2 === 1;
      record.controller.selectPose(record.unwrapped ? "closed" : "wrapped");
      if (record.unwrapped) record.loadCover();
      else record.study.querySelector(".album-cover").removeAttribute("src");
    });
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
    heldStatus.textContent = `${active.date} December · next return uses lab short settle`;
  });

  function recover() {
    if (["gather", "return"].includes(phase)) completeReturn();
    else settlePickup();
    active?.controller.settleMotion();
    viewport();
    scheduleBrowse();
  }
  window.addEventListener(
    "scroll",
    () => {
      if (phase === "pickup") settlePickup();
      if (phase === "return") completeReturn();
      scheduleBrowse();
    },
    { passive: true },
  );
  heldScroll.addEventListener(
    "scroll",
    () => {
      if (phase === "pickup") settlePickup();
      if (phase === "return") completeReturn();
    },
    { passive: true },
  );
  for (const event of ["resize", "orientationchange", "blur", "pagehide", "pageshow"])
    window.addEventListener(event, recover);
  document.addEventListener("visibilitychange", recover);
  window.visualViewport?.addEventListener("resize", recover);
  window.visualViewport?.addEventListener("scroll", recover);
  reduced.addEventListener("change", recover);
})();
