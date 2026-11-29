// S03.3 scroll-coupled comparison. Calibration is local data, never fetched from file://.
// Source: preparation-r2.json, owner-accepted V3 material (2026-11-28).
(() => {
  const path = "./assets/turntable/";
  const config = {
    revision: "scroll-r2-v3-accepted",
    playerExtent: [2000, 2000],
    playerPivot: [818, 982],
    player: `${path}player-source.webp`,
    hardware: `${path}hardware-r2.png`,
    platterPlane: {
      extent: [1300, 1300],
      pivot: [650, 650],
      radius: 644,
      image: `${path}platter-neutral-r2.png`,
      projection: [
        0.961931799151384, -0.006670092206995087, 185.85377409241357, -0.014720723001242043,
        0.9670904653733661, 349.4828382421704, -0.000014067543940165792, -0.000007046084786058498,
        1,
      ],
    },
    recordMount: { radius: 575 },
    candidates: [
      {
        id: "photo-1",
        label: "Photo 1 — red label",
        image: `${path}photo-1-r1.png`,
        extent: [2204, 2204],
        pivot: [1102, 1102],
        radius: 1024,
        orientation: 0,
      },
      {
        id: "photo-2",
        label: "Photo 2 — white label",
        image: `${path}photo-2-source.png`,
        extent: [1000, 1000],
        pivot: [499, 501],
        radius: 474.78125,
        orientation: 0,
      },
    ],
    // Review framing, not acceptance constants. Stable small viewport height
    // keeps Safari toolbar changes from continually recentering the photograph.
    placement: {
      portraitX: 0.8,
      landscapeX: 0.79,
      y: 0.52,
      portraitRadius: 0.9875,
      landscapeRadius: 0.625,
    },
    gain: 0.18,
    tonalTreatment: "unchanged source colours; accepted neutral rim; localized heading backing",
  };
  window.turntableStudyConfig = config;

  function valid(c) {
    const pair = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
    const extent = (v) => pair(v) && v.every((n) => n > 0);
    const local = (v) =>
      typeof v === "string" && /^\.\/assets\/turntable\/[\w.-]+\.(png|webp)$/.test(v);
    if (
      !c ||
      !extent(c.playerExtent) ||
      !pair(c.playerPivot) ||
      !local(c.player) ||
      !local(c.hardware) ||
      !extent(c.platterPlane?.extent) ||
      !pair(c.platterPlane?.pivot) ||
      !local(c.platterPlane?.image) ||
      !Number.isFinite(c.platterPlane.radius) ||
      c.platterPlane.radius <= 0 ||
      !Number.isFinite(c.recordMount?.radius) ||
      c.recordMount.radius <= 0 ||
      !Number.isFinite(c.gain) ||
      !c.placement ||
      Object.values(c.placement).some((v) => !Number.isFinite(v) || v <= 0)
    )
      return false;
    const m = c.platterPlane.projection;
    if (!Array.isArray(m) || m.length !== 9 || !m.every(Number.isFinite)) return false;
    const [a, b, d, e, f, g, h, i, j] = m;
    const determinant = a * (f * j - g * i) - b * (e * j - g * h) + d * (e * i - f * h);
    const [w, height] = c.platterPlane.extent;
    const denominators = [
      [0, 0],
      [w, 0],
      [0, height],
      [w, height],
    ].map(([x, y]) => h * x + i * y + j);
    if (
      Math.abs(determinant) < 1e-10 ||
      !(denominators.every((v) => v > 1e-8) || denominators.every((v) => v < -1e-8))
    )
      return false;
    return (
      Array.isArray(c.candidates) &&
      c.candidates.length === 2 &&
      new Set(c.candidates.map((v) => v.id)).size === 2 &&
      c.candidates.every(
        (v) =>
          ["photo-1", "photo-2"].includes(v.id) &&
          typeof v.label === "string" &&
          local(v.image) &&
          extent(v.extent) &&
          pair(v.pivot) &&
          v.pivot.every((n, k) => n > 0 && n < v.extent[k]) &&
          Number.isFinite(v.radius) &&
          v.radius > 0 &&
          Number.isFinite(v.orientation),
      )
    );
  }

  function load(source) {
    const image = new Image();
    image.alt = "";
    image.decoding = "async";
    return new Promise((resolve, reject) => {
      image.onload = async () => {
        try {
          if (typeof image.decode === "function") await image.decode();
          if (!image.naturalWidth || !image.naturalHeight) throw new Error("image.empty");
          image.onload = image.onerror = null;
          resolve(image);
        } catch {
          image.onload = image.onerror = null;
          reject(new Error("image.decode"));
        }
      };
      image.onerror = () => {
        image.onload = image.onerror = null;
        reject(new Error("image.load"));
      };
      image.src = source;
    });
  }

  window.createTurntableStudy = (root = document, settings = config) => {
    const $ = (selector) => root.querySelector(selector);
    const scene = $("[data-turntable]");
    const assembly = $("[data-turntable-assembly]");
    const moving = $("[data-turntable-moving]");
    const controls = $("[data-turntable-controls]");
    const status = $("[data-photo-status]");
    const inspection = $("[data-inspection]");
    const retry = $("[data-photo-retry]");
    const retryBackground = $("[data-background-retry]");
    const abort = new AbortController();
    let alive = true;
    let requestGeneration = 0;
    let sharedGeneration = 0;
    let requested = "photo-1";
    let displayed = null;
    let choiceState = "loading";
    let sharedState = "loading";
    let angle = 0;
    let anchorAngle = 0;
    let anchorY = 0;
    let maxScrollY = 0;
    let frameGeneration = 0;
    let geometrySignature = "";
    let fallbackHeight;
    let fallbackWidth;
    let restoreFrame;
    let restoreGeneration = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const suspensions = new Set(["restoring"]);
    if (reduced.matches) suspensions.add("reduced");
    if (document.hidden) suspensions.add("hidden");
    if (!document.hasFocus()) suspensions.add("unfocused");
    let candidateImage;
    const usable = valid(settings);
    const candidate = (id) => settings.candidates.find((v) => v.id === id);
    const on = (element, event, handler) =>
      element.addEventListener(event, handler, { signal: abort.signal });
    assembly.hidden = true;
    controls.hidden = false;

    function position() {
      const page = document.scrollingElement;
      const max = Math.max(0, page.scrollHeight - page.clientHeight);
      return { max, y: Math.max(0, Math.min(max, page.scrollTop)) };
    }

    function rebase() {
      const { max, y } = position();
      anchorAngle = angle;
      anchorY = y;
      maxScrollY = max;
      frameGeneration += 1;
    }

    function suspend(reason) {
      suspensions.add(reason);
      frameGeneration += 1;
    }

    function resume(reason) {
      rebase();
      suspensions.delete(reason);
    }

    function sample(own = frameGeneration) {
      if (!alive || !usable || own !== frameGeneration || suspensions.size || inspection.open)
        return;
      const { max, y } = position();
      // Layout/chrome changing the usable range is not browsing displacement.
      if (max !== maxScrollY) return rebase();
      angle = anchorAngle + (y - anchorY) * settings.gain;
      paintAngle();
    }

    function preferences() {
      const view = window.visualViewport;
      for (const [reason, active] of [
        ["reduced", reduced.matches],
        // With no scale information, retain the complete static scene rather than
        // risk mapping native pinch/pan into rotation.
        ["zoomed", !view || !Number.isFinite(view.scale) || Math.abs(view.scale - 1) > 0.01],
      ]) {
        if (active && !suspensions.has(reason)) suspend(reason);
        else if (!active && suspensions.has(reason)) resume(reason);
      }
    }

    function restore() {
      suspend("restoring");
      const own = ++restoreGeneration;
      cancelAnimationFrame(restoreFrame);
      // Two bounded layout frames accommodate browser-restored scroll and font/slot
      // layout. This is restoration work, not a decorative animation loop.
      restoreFrame = requestAnimationFrame(() => {
        if (!alive || own !== restoreGeneration) return;
        restoreFrame = requestAnimationFrame(() => {
          if (!alive || own !== restoreGeneration) return;
          fit();
          resume("restoring");
        });
      });
    }

    function render() {
      scene.dataset.requested = requested;
      scene.dataset.displayed = displayed ?? "";
      scene.dataset.state = choiceState;
      scene.dataset.shared = sharedState;
      assembly.hidden = !usable || sharedState !== "ready" || !displayed;
      controls.hidden = suspensions.has("held");
      retry.hidden = choiceState !== "error" || !usable;
      retryBackground.hidden = sharedState !== "failed" || !usable;
      for (const button of controls.querySelectorAll("[data-photo]")) {
        button.setAttribute("aria-pressed", String(button.dataset.photo === requested));
      }
      if (!usable) {
        status.textContent = "Background unavailable · invalid calibration.";
        return;
      }
      const showing = displayed ? `Showing ${candidate(displayed).label}. ` : "";
      const pending =
        choiceState === "loading"
          ? `Loading ${candidate(requested).label}.`
          : choiceState === "error"
            ? `Unavailable ${candidate(requested).label}.`
            : "";
      status.textContent =
        sharedState === "failed"
          ? "Background unavailable · retry background."
          : sharedState === "loading"
            ? "Preparing background. " + pending
            : showing + pending;
    }

    function fit() {
      // An unavailable scale freezes coupling, but still needs an initial fitted
      // composition. Once fitted, real zoom keeps that geometry until ordinary scale.
      if (!usable || !alive || (suspensions.has("zoomed") && geometrySignature)) return;
      const width = document.documentElement.clientWidth;
      const probe = document.createElement("div");
      probe.style.cssText = "position:fixed;height:100svh;visibility:hidden;pointer-events:none";
      document.body.append(probe);
      if (fallbackWidth !== width) {
        fallbackWidth = width;
        fallbackHeight = innerHeight;
      }
      const height = probe.getBoundingClientRect().height || fallbackHeight;
      probe.remove();
      const landscape = width > height;
      const signature = `${width}:${height}:${landscape}`;
      if (signature === geometrySignature) return;
      geometrySignature = signature;
      const p = settings.placement;
      const scale =
        (width * (landscape ? p.landscapeRadius : p.portraitRadius)) / settings.platterPlane.radius;
      const x = width * (landscape ? p.landscapeX : p.portraitX) - settings.playerPivot[0] * scale;
      const y = height * p.y - settings.playerPivot[1] * scale;
      assembly.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }

    function paintAngle() {
      moving.style.transform = `rotate(${angle}deg)`;
      $("[data-angle-readout]").textContent = `${Number(angle.toFixed(2))}°`;
    }

    function install(image, selector) {
      const previous = $(selector);
      for (const attribute of previous.attributes)
        if (attribute.name !== "src") image.setAttribute(attribute.name, attribute.value);
      previous.replaceWith(image);
    }

    function commit() {
      if (!candidateImage || !alive) return;
      const item = candidate(requested);
      const scale = settings.recordMount.radius / item.radius;
      const [cx, cy] = settings.platterPlane.pivot;
      candidateImage.style.width = `${item.extent[0] * scale}px`;
      candidateImage.style.height = `${item.extent[1] * scale}px`;
      candidateImage.style.left = `${cx - item.pivot[0] * scale}px`;
      candidateImage.style.top = `${cy - item.pivot[1] * scale}px`;
      candidateImage.style.transformOrigin = `${item.pivot[0] * scale}px ${item.pivot[1] * scale}px`;
      candidateImage.style.transform = `rotate(${item.orientation}deg)`;
      // Set only semantic attributes here: copying the previous style/src would
      // restore the old candidate after a correctly decoded replacement.
      candidateImage.setAttribute("data-turntable-record", "");
      $("[data-turntable-record]").replaceWith(candidateImage);
      candidateImage = undefined;
      displayed = requested;
      choiceState = "ready";
      paintAngle();
      render();
    }

    async function choose(id) {
      if (!usable || !alive || !candidate(id)) return;
      const own = ++requestGeneration;
      requested = id;
      candidateImage = undefined;
      if (displayed === id) {
        choiceState = "ready";
        render();
        return;
      }
      choiceState = "loading";
      render();
      try {
        const image = await load(candidate(id).image);
        if (!alive || own !== requestGeneration) return;
        if (
          image.naturalWidth !== candidate(id).extent[0] ||
          image.naturalHeight !== candidate(id).extent[1]
        )
          throw new Error("image.dimensions");
        candidateImage = image;
        commit();
      } catch {
        if (!alive || own !== requestGeneration) return;
        choiceState = "error";
        render();
      }
    }

    async function shared() {
      if (!usable || !alive) return;
      const own = ++sharedGeneration;
      sharedState = "loading";
      render();
      try {
        const images = await Promise.all(
          [settings.player, settings.platterPlane.image, settings.hardware].map(load),
        );
        if (!alive || own !== sharedGeneration) return;
        const extents = [
          settings.playerExtent,
          settings.platterPlane.extent,
          settings.playerExtent,
        ];
        if (
          images.some(
            (image, i) =>
              image.naturalWidth !== extents[i][0] || image.naturalHeight !== extents[i][1],
          )
        )
          throw new Error("image.dimensions");
        ["[data-turntable-player]", "[data-turntable-rim]", "[data-turntable-hardware]"].forEach(
          (selector, i) => install(images[i], selector),
        );
        sharedState = "ready";
      } catch {
        if (!alive || own !== sharedGeneration) return;
        sharedState = "failed";
      }
      render();
    }

    function finishInspection() {
      inspection.open = false;
      resume("inspection");
    }

    const controller = {
      sample,
      rebase,
      suspend,
      resume,
      ticket: () => frameGeneration,
      restore,
      beginRecovery(event) {
        suspend("recovering");
        const type = event?.type;
        if (type === "blur") suspend("unfocused");
        if (type === "focus") resume("unfocused");
        if (type === "pagehide") suspend("page-hidden");
        if (type === "pageshow") resume("page-hidden");
        if (type === "visibilitychange") {
          if (document.hidden) suspend("hidden");
          else resume("hidden");
        }
        if (type === "pageshow" || type === "load") restore();
        preferences();
      },
      endRecovery() {
        fit();
        resume("recovering");
      },
      hold(value) {
        if (value) {
          if (suspensions.has("held")) return;
          sample();
          suspend("held");
          controls.style.height = `${controls.getBoundingClientRect().height}px`;
          finishInspection();
        } else {
          controls.style.height = "";
          // Final foreground placement and any control-height clamp precede rebase.
          suspensions.delete("held");
          render();
          rebase();
        }
        render();
      },
      fit,
      destroy() {
        alive = false;
        requestGeneration += 1;
        sharedGeneration += 1;
        restoreGeneration += 1;
        cancelAnimationFrame(restoreFrame);
        abort.abort();
      },
    };
    if (!usable) {
      sharedState = "failed";
      choiceState = "error";
      render();
      return controller;
    }
    const [a, b, c, d, e, f, g, h, i] = settings.platterPlane.projection;
    $("[data-turntable-projection]").style.transform =
      `matrix3d(${a},${d},0,${g},${b},${e},0,${h},0,0,1,0,${c},${f},0,${i})`;
    for (const button of controls.querySelectorAll("[data-photo]"))
      on(button, "click", () => choose(button.dataset.photo));
    for (const button of controls.querySelectorAll("[data-angle]"))
      on(button, "click", () => {
        if (!inspection.open || suspensions.has("held")) return;
        angle += Number(button.dataset.angle);
        paintAngle();
      });
    on(inspection, "toggle", () => {
      if (inspection.open && !suspensions.has("held")) suspend("inspection");
      else if (suspensions.has("inspection")) resume("inspection");
    });
    on($("[data-inspection-exit]"), "click", finishInspection);
    on(retry, "click", () => choose(requested));
    on(retryBackground, "click", shared);
    preferences();
    fit();
    rebase();
    paintAngle();
    // Both loaders handle their own failures and update recoverable UI states.
    void shared();
    void choose("photo-1");
    return controller;
  };
})();
