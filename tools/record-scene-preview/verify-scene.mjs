/**
 * Synthetic Chromium-only verification. This is not phone/T021 acceptance.
 * Node 24; no packages, server management, or owner-browser connection.
 *
 * CLI: node tools/record-scene-preview/verify-scene.mjs
 * Optional custom contract: --plan '<JSON>'
 * Launcher-only diagnostic (no app navigation): --startup-only
 * Core settled journey plus normal pickup interruption, both sizes: --core
 * Core plus long/unbroken text in both motion modes: --final-targeted
 * Bounded opening/interruption and failed/incomplete right-panel checks: --t027-preview
 * Or import { verifyScene } and supply the same plan as a JS object.
 * The parent supplies selectors once the preview contract is ready:
 * {
 *   ready: '[data-preview-ready]',
 *   probe: '({ stage: document.querySelector("...").dataset.stage })',
 *   artworkPattern: '*synthetic-artwork*',
 *   scenarios: [{ id: 'long-content', steps: [
 *     { action: 'click', selector: '...', expect: { stage: 'wrapped' } },
 *     { action: 'swipe', selector: '...', direction: 'left' },
 *     { action: 'scroll', selector: '...', top: 500 },
 *     { action: 'releaseArtwork' },
 *     { action: 'check', visible: ['...'], controls: ['...'],
 *       text: ['...'], expect: { source: 'synthetic-a' } }
 *   ] }]
 * }
 * Each scenario starts from a fresh page, in both orientations at DPR 2.
 * `probe` is a trusted synthetic-fixture expression returning a small object.
 * Actual probe values, selectors, URLs, text, and browser errors are not logged.
 * A failing check sets exit status 1; a launcher/protocol failure sets status 2.
 * Default screenshots are saved beneath /tmp/opencode/record-scene-evidence-*.
 * A unique temporary browser
 * profile is removed when this script closes the separate browser it owns.
 */
import { spawn } from "node:child_process";
import { readdir, access, mkdtemp, rm, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const BASE_URL = "http://localhost:5173/tools/record-scene-preview/";
const SIZES = [
  [375, 667],
  [667, 375],
];
const TIMEOUT = 15_000;
const SYNTHETIC_ARTWORK = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#e5c999"/><circle cx="300" cy="300" r="180" fill="#a93724"/></svg>',
).toString("base64");

/** Selectors target the real component rather than a duplicate demo model. */
export function defaultPlan() {
  const object = "[data-record-object]";
  const outside = "[data-record-return]";
  const left = '[data-record-panel="left"]';
  const right = '[data-record-panel="right"]';
  const listen = '[data-readable="listen"]';
  const scenarios = [];
  for (const day of [1, 2, 3, 7, 8, 14, 15, 16]) {
    const date = `2026-12-${String(day).padStart(2, "0")}`;
    const slot = `[data-record-slot="${date}"]`;
    const held = { source: date, gapCount: 1, stage: "idle" };
    const earnedU = day === 2 || day === 3 ? 2 : 3;
    const earnedO = day === 3 ? 1 : 2;
    const long = day === 7 || day === 8;
    const steps = [
      {
        action: "inspect",
        selector: slot,
        expect: { pose: "collection", inspected: date, gapCount: 0, unwrapped: 2, opened: 1 },
        screenshot: true,
      },
      { action: "check", controls: [`${slot} .record-scene__pickup`] },
      {
        action: "click",
        selector: `${slot} .record-scene__pickup`,
        expect: {
          ...held,
          pose: day === 2 || day === 3 ? "held-closed" : "held-wrapped",
          panel: null,
          unwrapped: 2,
          opened: 1,
        },
        screenshot: true,
      },
    ];
    if (day !== 2 && day !== 3) {
      steps.push({
        action: "check",
        controls: [object, outside],
        expect: { wrapped: true, panel: null },
      });
      steps.push({
        action: "click",
        selector: object,
        expect: {
          ...held,
          pose: "held-closed",
          wrapped: false,
          panel: null,
          unwrapped: earnedU,
          opened: 1,
        },
        screenshot: true,
      });
    }
    if (day === 14)
      steps.push({
        action: "artworkPending",
        expect: { ...held, pose: "held-closed", imageLoaded: false },
        screenshot: true,
      });
    steps.push(
      { action: "check", controls: [object, outside] },
      {
        action: "click",
        selector: object,
        expect: { ...held, pose: "inside", panel: "left", unwrapped: earnedU, opened: earnedO },
        visible: [left],
        controls: [listen, outside],
        text: [
          `${left} [data-readable="title"]`,
          `${left} [data-readable="creator"]`,
          `${left} [data-readable="type"]`,
        ],
        screenshot: true,
      },
    );
    if (long)
      steps.push(
        {
          action: "swipe",
          selector: left,
          direction: "up",
          expect: { ...held, panel: "left", leftScrolled: true },
          pageScrollUnchanged: true,
          screenshot: true,
        },
        { action: "scroll", selector: left, top: 0 },
      );
    steps.push({
      action: "swipe",
      selector: left,
      direction: "left",
      expect: { ...held, pose: "inside", panel: "right" },
      visible: [right],
      controls: [listen, outside],
      text: [`${right} [data-readable="note"]`, `${right} [data-readable="trivia"]`],
      screenshot: true,
    });
    if (long)
      steps.push(
        {
          action: "swipe",
          selector: right,
          direction: "up",
          expect: { ...held, panel: "right", rightScrolled: true },
          pageScrollUnchanged: true,
          screenshot: true,
        },
        { action: "scroll", selector: right, top: 0 },
      );
    steps.push({
      action: "swipe",
      selector: right,
      direction: "right",
      expect: { ...held, pose: "inside", panel: "left" },
      visible: [left],
      controls: [listen, outside],
      screenshot: true,
    });
    if (day === 14)
      steps.push({
        action: "releaseArtwork",
        expect: { ...held, pose: "inside", imageLoaded: true },
        screenshot: true,
      });
    if (day === 1)
      steps.push({
        action: "rotate",
        expect: { ...held, pose: "inside", panel: "left" },
        visible: [left],
        controls: [listen, outside],
        screenshot: true,
      });
    steps.push(
      // Return positioning may scroll to fit the current holder's insertion path.
      // Ownership and projected endpoint checks below use that live holder.
      {
        action: "click",
        selector: outside,
        returnGeometry: true,
        expect: {
          pose: "collection",
          gapCount: 0,
          source: null,
          panel: null,
          unwrapped: earnedU,
          opened: earnedO,
        },
        screenshot: true,
      },
      {
        action: "click",
        selector: `${slot} .record-scene__pickup`,
        stagedMotion: day === 1,
        expect: { ...held, pose: "held-closed", wrapped: false, panel: null },
      },
      {
        action: "click",
        selector: outside,
        stagedMotion: day === 1,
        returnGeometry: true,
        expect: { pose: "collection", gapCount: 0 },
      },
    );
    scenarios.push({ id: `fixture-${day}`, steps });
  }
  for (const operation of ["unwrap", "open"]) {
    for (const outcome of ["wait", "fail"]) {
      const steps = [
        { action: "configure", value: `${outcome}-${operation}` },
        {
          action: "inspect",
          selector: '[data-record-slot="2026-12-01"]',
          expect: { pose: "collection", unwrapped: 2, opened: 1 },
        },
        {
          action: "click",
          selector: '[data-record-slot="2026-12-01"] .record-scene__pickup',
          expect: { pose: "held-wrapped", stage: "idle" },
        },
      ];
      if (operation === "open")
        steps.push({
          action: "click",
          selector: object,
          expect: { pose: "held-closed", stage: "idle", unwrapped: 3, opened: 1 },
        });
      const unwrapped = operation === "open" ? 3 : 2;
      steps.push(
        {
          action: "click",
          selector: object,
          expect: {
            stage: outcome === "wait" ? `preparing-${operation}` : "failed",
            unwrapped,
            opened: 1,
          },
          screenshot: true,
        },
        {
          action: "click",
          selector: outside,
          expect: { pose: "collection", gapCount: 0, unwrapped, opened: 1 },
          screenshot: true,
        },
      );
      if (outcome === "wait")
        steps.push({
          action: "completePreparations",
          expect: { pose: "collection", gapCount: 0, unwrapped, opened: 1 },
          screenshot: true,
        });
      scenarios.push({ id: `${outcome}-${operation}`, steps });
    }
  }
  return {
    ready: '#record-scene-preview[data-preview-ready="true"] .record-scene',
    screenshots: true,
    settle: true,
    artworkPattern: "*synthetic-pending.svg*",
    fulfillArtwork: true,
    probe: `(() => {
      const scene = document.querySelector('.record-scene');
      const held = scene?.querySelector('.record-scene__held');
      const image = held?.querySelector('.record-cover__image');
      return {
        pose: scene?.dataset.pose, stage: scene?.dataset.stage,
        unwrapped: Number(document.querySelector('#record-scene-preview')?.dataset.previewUnwrapped),
        opened: Number(document.querySelector('#record-scene-preview')?.dataset.previewOpened),
        inspected: scene?.querySelector('[data-inspected="true"]')?.dataset.recordSlot ?? null,
        source: scene?.querySelector('[data-gap="true"]')?.dataset.recordSlot ?? null,
        gapCount: scene?.querySelectorAll('[data-gap="true"]').length ?? 0,
        wrapped: held?.querySelector('.record-jacket')?.dataset.wrapped === 'true',
        panel: held?.querySelector('[data-record-panel][data-active="true"]')?.dataset.recordPanel ?? null,
        leftScrolled: (held?.querySelector('[data-record-panel="left"]')?.scrollTop ?? 0) > 1,
        rightScrolled: (held?.querySelector('[data-record-panel="right"]')?.scrollTop ?? 0) > 1,
        imageLoaded: Boolean(image?.complete && image.naturalWidth > 0)
      };
    })()`,
    scenarios: [
      ...["normal", "reduced"].flatMap((motion) =>
        scenarios.map((scenario) => ({ ...scenario, motion })),
      ),
      {
        id: "pickup-interruption",
        motion: "normal",
        steps: [
          {
            action: "inspect",
            selector: '[data-record-slot="2026-12-01"]',
            expect: { pose: "collection", unwrapped: 2, opened: 1 },
          },
          {
            action: "click",
            selector: '[data-record-slot="2026-12-01"] .record-scene__pickup',
            skipSettleAfter: true,
            expect: {
              pose: "held-wrapped",
              gapCount: 1,
              source: "2026-12-01",
              unwrapped: 2,
              opened: 1,
            },
          },
          {
            action: "click",
            selector: object,
            skipSettleBefore: true,
            requireMotionActive: true,
            expect: {
              pose: "held-closed",
              stage: "idle",
              gapCount: 1,
              source: "2026-12-01",
              unwrapped: 3,
              opened: 1,
            },
            screenshot: true,
          },
          {
            action: "click",
            selector: object,
            expect: {
              pose: "inside",
              stage: "idle",
              gapCount: 1,
              source: "2026-12-01",
              unwrapped: 3,
              opened: 2,
            },
          },
          {
            action: "click",
            selector: outside,
            expect: { pose: "collection", gapCount: 0, unwrapped: 3, opened: 2 },
            screenshot: true,
          },
        ],
      },
    ],
  };
}

function failure(category) {
  const error = new Error(category);
  error.category = category;
  return error;
}

/** Passive rAF observations: no animation seeking, speed changes, or presentation mutation. */
function observeMotion(selectors = {}, probe, readingGeometry) {
  window.__t027Motion?.stop();
  const samples = [];
  const start = performance.now();
  let stopped = false;
  let frame;
  const rect = (node) => {
    const r = node?.getBoundingClientRect();
    return r ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
  };
  const matrix = (node) => {
    if (!node) return null;
    const m = new DOMMatrixReadOnly(getComputedStyle(node).transform);
    return { a: m.m11, b: m.m12, c: m.m13, x: m.m41, y: m.m42 };
  };
  const sample = () => {
    if (stopped || samples.length >= 900) return;
    const scene = document.querySelector(".record-scene");
    const held = scene?.querySelector(".record-scene__held");
    const active = held?.querySelector('[data-record-panel][data-active="true"]');
    const gap = scene?.querySelector('[data-gap="true"]');
    const front = held?.querySelector(selectors.front ?? ".record-jacket__front-leaf");
    const back = held?.querySelector(selectors.back ?? ".record-jacket__back-leaf");
    samples.push({
      time: performance.now() - start,
      timestamp: (performance.timeOrigin + performance.now()) / 1000,
      pose: ["collection", "held-closed", "inside", "returning"].includes(scene?.dataset.pose)
        ? scene.dataset.pose
        : "other",
      panel: ["left", "right"].includes(active?.dataset.recordPanel)
        ? active.dataset.recordPanel
        : null,
      sameSource: !gap || gap === window.__t027Motion.source,
      tilt: rect(held?.querySelector(".record-scene__tilt")),
      active: rect(active),
      left: rect(held?.querySelector('[data-record-panel="left"]')),
      right: rect(held?.querySelector('[data-record-panel="right"]')),
      front: rect(front),
      back: rect(back),
      materialVisible:
        !!front?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
        !!back?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
      anchor: rect(gap?.querySelector("[data-record-anchor]")),
      leaf: matrix(front),
      body: matrix(held?.querySelector(selectors.body ?? ".record-jacket__body")),
      folding: !!held?.querySelector("[data-folding]"),
      opened: probe?.()?.opened ?? null,
      reading: readingGeometry(),
      width: innerWidth,
      height: innerHeight,
    });
    frame = requestAnimationFrame(sample);
  };
  window.__t027Motion = {
    source: document.querySelector('[data-gap="true"]'),
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      return samples;
    },
  };
  sample();
}

/** Inspect the actual content-bearing leaves, never an independent reading overlay. */
function readingGeometry() {
  const held = document.querySelector(".record-scene__held");
  const jacket = held?.querySelector(".record-jacket");
  const left = jacket?.querySelector('[data-record-panel="left"]');
  const right = jacket?.querySelector('[data-record-panel="right"]');
  const active = jacket?.querySelector('[data-record-panel][data-active="true"]');
  const r = active?.getBoundingClientRect();
  const body = jacket?.querySelector(".record-jacket__body");
  const matrix = body && new DOMMatrixReadOnly(getComputedStyle(body).transform);
  return {
    attached:
      held?.querySelectorAll(".record-jacket").length === 1 &&
      held?.querySelectorAll("[data-record-panel]").length === 2 &&
      !!left?.closest(".record-jacket__front-leaf") &&
      !!right?.closest(".record-jacket__back-leaf"),
    fullSize:
      !!r &&
      !!matrix &&
      Math.abs(matrix.m11 - 1) < 0.01 &&
      Math.abs(matrix.m22 - 1) < 0.01 &&
      active.offsetWidth > 0 &&
      active.offsetHeight > 0 &&
      Math.abs(r.width - active.offsetWidth) <= 2 &&
      Math.abs(r.height - active.offsetHeight) <= 2 &&
      r.left >= -2 &&
      r.top >= -2 &&
      r.right <= innerWidth + 2 &&
      r.bottom <= innerHeight + 2 &&
      active.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }),
  };
}

/** Synthetic cover geometry only: never collect text, image URLs, or authored attributes. */
function coverGeometry(root) {
  const cover = root?.querySelector(".record-cover");
  if (!cover) return null;
  const r = cover.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0 || cover.offsetHeight <= 0) return null;
  const relative = (box) => ({
    x: (box.x - r.x) / r.width,
    y: (box.y - r.y) / r.height,
    width: box.width / r.width,
    height: box.height / r.height,
  });
  const glyph = (selector) => {
    const element = cover.querySelector(selector);
    if (!element) return null;
    const range = document.createRange();
    range.selectNodeContents(element);
    const box = range.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(element).fontSize);
    return { ...relative(box), fontSize, fontRatio: fontSize / cover.offsetHeight };
  };
  const image = cover.querySelector(".record-cover__image");
  const style = image && getComputedStyle(image);
  return {
    width: r.width,
    height: r.height,
    number: glyph(".record-cover__number"),
    serial: glyph(".record-cover__serial"),
    image: image
      ? {
          ...relative(image.getBoundingClientRect()),
          objectFit: ["fill", "contain", "cover", "none", "scale-down"].includes(style.objectFit)
            ? style.objectFit
            : "other",
          centered: style.objectPosition === "50% 50%",
        }
      : null,
  };
}

function coverContinuity(before, after) {
  const checks = [];
  for (const part of ["number", "serial", "image"]) {
    const a = before?.[part],
      b = after?.[part];
    if (part === "image" && before && after && !a && !b) continue;
    const divergence =
      a && b
        ? Math.max(
            ...["x", "width"].map((key) => Math.abs(a[key] - b[key]) * after.width),
            ...["y", "height"].map((key) => Math.abs(a[key] - b[key]) * after.height),
            ...(part === "image" ? [] : [Math.abs(a.fontRatio - b.fontRatio) * after.height]),
          )
        : null;
    checks.push({
      category: `F1-return-cover-${part}-proportional-handoff`,
      pass:
        divergence !== null &&
        divergence <= 1 &&
        (part !== "image" || (a.objectFit === b.objectFit && a.centered === b.centered)),
      divergenceCssPixels: divergence,
      toleranceCssPixels: 1,
    });
  }
  return checks;
}

function motionChecks(samples, operation) {
  const intersects = (r, s) =>
    r &&
    r.width > 2 &&
    r.height > 2 &&
    r.x < s.width &&
    r.y < s.height &&
    r.x + r.width > 0 &&
    r.y + r.height > 0;
  const onScreen = (r, s) =>
    intersects(r, s) &&
    r.x >= -2 &&
    r.y >= -2 &&
    r.x + r.width <= s.width + 2 &&
    r.y + r.height <= s.height + 2;
  if (operation === "opening") {
    const during = samples.filter((s) => s.pose === "inside" && s.folding);
    const fold = during.filter((s) => s.materialVisible && s.leaf && Math.abs(s.leaf.a) < 0.95);
    const spread = during.filter(
      (s) =>
        s.materialVisible &&
        s.leaf?.a < -0.8 &&
        intersects(s.front, s) &&
        intersects(s.back, s) &&
        s.reading.attached &&
        onScreen(s.left, s) &&
        onScreen(s.right, s),
    );
    const bodyPositions = during.map((s) => s.body?.x).filter(Number.isFinite);
    return [
      {
        category: "opening-content-attached-to-single-jacket",
        pass: during.length >= 2 && during.every((s) => s.reading.attached),
      },
      {
        category: "opening-O-only-at-actual-fullsize-reading",
        pass:
          Number.isFinite(samples[0]?.opened) &&
          samples.some((s) => s.opened > samples[0].opened && s.reading.fullSize) &&
          samples.every((s) => s.opened <= samples[0].opened || s.reading.fullSize),
      },
      {
        category: "F2-normal-speed-intermediate-fold",
        pass: fold.length >= 2,
        samples: fold.length,
      },
      {
        category: "F2-connected-spread-during-opening",
        pass: spread.length >= 2 && Math.max(...bodyPositions) - Math.min(...bodyPositions) > 8,
        samples: spread.length,
      },
    ];
  }
  const before = samples[0];
  const returning = samples.filter((s) => s.pose === "returning" && s.tilt);
  const first = returning[0];
  const last = returning.at(-1);
  const distance = (a, b) =>
    a && b ? Math.hypot(a.x - b.x, a.y - b.y, a.width - b.width, a.height - b.height) : Infinity;
  // Content and material share one leaf; preserve its actual return-start geometry.
  const leaf = operation === "left" ? "front" : "back";
  const startDelta = distance(before?.[leaf], first?.[leaf]);
  const startScale = Math.max(before?.[leaf]?.width ?? 0, before?.[leaf]?.height ?? 0, 1);
  let maxNormalizedJump = 0;
  for (let index = 1; index < returning.length; index++) {
    const previous = returning[index - 1],
      current = returning[index];
    if (current.time - previous.time <= 80)
      maxNormalizedJump = Math.max(
        maxNormalizedJump,
        distance(previous.tilt, current.tilt) /
          Math.max(previous.tilt.width, previous.tilt.height, 1),
      );
  }
  const gathered = returning.filter(
    (s) => onScreen(s.tilt, s) && s.tilt.width < (before?.tilt?.width ?? 0) * 0.92,
  );
  return [
    {
      category: `F1-${operation}-return-start-continuity`,
      pass:
        before?.panel === operation &&
        !!first &&
        first.time < 150 &&
        startDelta <= Math.max(16, startScale * 0.15),
      startDelta,
      elapsed: first?.time ?? null,
    },
    {
      category: `F1-${operation}-return-path-continuity`,
      pass:
        returning.length >= 3 && returning.every((s) => s.sameSource) && maxNormalizedJump < 0.45,
      samples: returning.length,
      maxNormalizedJump,
    },
    {
      category: `F1-${operation}-return-holder-endpoint`,
      pass: !!last && distance(last.tilt, last.anchor) <= 20,
      endpointDelta: last ? distance(last.tilt, last.anchor) : null,
    },
    {
      category: `F3-${operation}-visible-gather-zoom-out`,
      pass: gathered.length >= 2,
      samples: gathered.length,
    },
  ];
}

/** Narrow complement to the production journey, not another full preview matrix. */
export function t027PreviewPlan() {
  const plan = defaultPlan();
  plan.recording = true;
  const initial = plan.scenarios.find((s) => s.id === "fail-open" && s.motion === "normal");
  const closed = initial.steps.slice(1, 4);
  const open = {
    action: "click",
    selector: "[data-record-object]",
    skipSettleAfter: true,
    expect: { pose: "inside", stage: "preparing-open", panel: "left", unwrapped: 3, opened: 1 },
  };
  const outside = "[data-record-return]";
  const reading = "[data-record-swipe]";
  plan.scenarios = [
    {
      id: "opening-fresh-reading-consumed",
      motion: "normal",
      steps: [
        ...closed,
        open,
        {
          action: "swipe",
          selector: reading,
          direction: "left",
          skipSettleBefore: true,
          requireOpeningActive: true,
          requireReadingSettlement: true,
          expect: { pose: "inside", stage: "idle", panel: "left", unwrapped: 3, opened: 2 },
          readingGeometry: true,
          screenshot: true,
        },
        {
          action: "swipe",
          selector: '[data-record-panel="left"]',
          direction: "left",
          expect: { panel: "right", opened: 2 },
          readingGeometry: true,
          screenshot: true,
        },
        {
          action: "click",
          selector: outside,
          observeMotion: "right",
          returnGeometry: true,
          expect: { pose: "collection", gapCount: 0, unwrapped: 3, opened: 2 },
        },
      ],
    },
    {
      id: "opening-early-outside-no-O",
      motion: "normal",
      steps: [
        ...closed,
        open,
        {
          action: "click",
          selector: outside,
          skipSettleBefore: true,
          requireOpeningActive: true,
          returnGeometry: true,
          expect: { pose: "collection", gapCount: 0, unwrapped: 3, opened: 1 },
          screenshot: true,
        },
        { action: "check", expect: { pose: "collection", unwrapped: 3, opened: 1 } },
      ],
    },
    {
      id: "opening-natural-fullsize-auto-O",
      motion: "normal",
      steps: [
        ...closed,
        {
          action: "click",
          selector: "[data-record-object]",
          observeMotion: "opening",
          expect: { pose: "inside", stage: "idle", panel: "left", unwrapped: 3, opened: 2 },
          readingGeometry: true,
          screenshot: true,
        },
        {
          action: "click",
          selector: outside,
          observeMotion: "left",
          returnGeometry: true,
          expect: { pose: "collection", gapCount: 0, unwrapped: 3, opened: 2 },
        },
      ],
    },
    plan.scenarios.find((s) => s.id === "wait-open" && s.motion === "normal"),
    ...["missing-right", "throw-right"].map((value) => ({
      id: value,
      motion: "normal",
      expectedRenderFailure: value === "throw-right",
      steps: initial.steps.map((step, index) => {
        if (index === 0) return { ...step, value };
        if (value === "missing-right" && step.expect?.stage === "failed")
          return { ...step, expect: { ...step.expect, stage: "preparing-open" } };
        return step;
      }),
    })),
  ];
  return plan;
}

export function safeError(error, phase) {
  const categories = new Set([
    "harness-error",
    "browser-cache-unavailable",
    "browser-candidate-count",
    "browser-profile-create-error",
    "browser-launch-error",
    "browser-launch-exit",
    "devtools-endpoint-timeout",
    "cdp-command-error",
    "cdp-command-timeout",
    "cdp-connection-closed",
    "cdp-connect-timeout",
    "cdp-connect-error",
    "cdp-send-error",
    "fixture-contract-required",
    "invalid-probe",
    "invalid-artwork-pattern",
    "scenario-steps-required",
    "invalid-action",
    "action-selector-required",
    "expect-requires-probe",
    "invalid-swipe-direction",
    "invalid-scroll-offset",
    "invalid-selector-list",
    "preview-http-status",
    "preview-unavailable",
    "fixture-evaluation-error",
    "fixture-state-timeout",
    "invalid-synthetic-route",
    "delayed-artwork-request-missing",
    "action-target-occluded",
    "action-target-not-visible",
    "invalid-cli-arguments",
    "invalid-plan-json",
  ]);
  const phases = new Set([
    "cli",
    "default-plan",
    "plan-validation",
    "preview-preflight",
    "browser-launch",
    "evidence-directory",
    "cdp-connect",
    "target-create",
    "context-create",
    "target-attach",
    "screenshot-write",
    "scenario",
    "recording-finalize",
    "target-close",
    "context-dispose",
    "browser-cleanup",
    "checkpoint-write",
    "report-write",
  ]);
  const names = [
    "Error",
    "TypeError",
    "ReferenceError",
    "RangeError",
    "SyntaxError",
    "AbortError",
    "TimeoutError",
  ];
  const codes = [
    "EACCES",
    "EPERM",
    "ENOENT",
    "ENOSPC",
    "EMFILE",
    "ENFILE",
    "EEXIST",
    "EBUSY",
    "ECONNREFUSED",
    "ECONNRESET",
  ];
  const frame = String(error?.stack ?? "").match(/verify-(scene|production)\.mjs:(\d+):(\d+)/);
  const resolvedPhase = phases.has(error?.phase)
    ? error.phase
    : phases.has(phase)
      ? phase
      : "unknown";
  return {
    category: categories.has(error?.category) ? error.category : "harness-error",
    phase: resolvedPhase,
    errorName: names.includes(error?.name) ? error.name : "OtherError",
    ...(codes.includes(error?.code) ? { code: error.code } : {}),
    ...(frame ? { harnessFile: `verify-${frame[1]}.mjs`, harnessLine: Number(frame[2]) } : {}),
  };
}

/** DOM metadata only: never emit text, URLs, markup, or arbitrary attributes. */
function hitMetadata(selector) {
  const element = document.querySelector(selector);
  if (!element) return { present: false };
  const rect = element.getBoundingClientRect();
  const safeClasses = (node) =>
    [...(node?.classList ?? [])].filter((name) =>
      /^(record-scene|record-jacket|record-inside|calendar-action)(?:__[a-z-]+|--[a-z-]+)?$/.test(
        name,
      ),
    );
  return {
    present: true,
    bounds: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    pointerEvents: getComputedStyle(element).pointerEvents,
    disabled: element.getAttribute("aria-disabled") === "true" || Boolean(element.disabled),
    samples: [
      [0.5, 0.5],
      [0.05, 0.5],
      [0.95, 0.5],
      [0.5, 0.05],
      [0.5, 0.95],
    ].map(([fx, fy]) => {
      const x = rect.x + rect.width * fx;
      const y = rect.y + rect.height * fy;
      const hit = document.elementFromPoint(x, y);
      const h = hit?.getBoundingClientRect();
      return {
        x,
        y,
        owns: element.contains(hit),
        classes: safeClasses(hit),
        hitBounds: h ? { x: h.x, y: h.y, width: h.width, height: h.height } : null,
        ancestors: [hit?.parentElement, hit?.parentElement?.parentElement].map(safeClasses),
      };
    }),
  };
}

/** Find a reachable 44px square, including on partially overlapped surfaces. */
function clearTouchRegion(element) {
  if (!element || element.disabled || element.getAttribute("aria-disabled") === "true") return null;
  const r = element.getBoundingClientRect();
  const left = Math.max(0, r.left) + 22;
  const top = Math.max(0, r.top) + 22;
  const right = Math.min(innerWidth, r.right) - 22;
  const bottom = Math.min(innerHeight, r.bottom) - 22;
  if (right < left || bottom < top) return null;
  const candidates = [{ x: (left + right) / 2, y: (top + bottom) / 2 }];
  for (let y = top; y <= bottom; y += 11) {
    for (let x = left; x <= right; x += 11) candidates.push({ x, y });
  }
  candidates.push({ x: right, y: bottom });
  return (
    candidates.find(({ x, y }) =>
      [-21, 0, 21].every((dx) =>
        [-21, 0, 21].every((dy) => element.contains(document.elementFromPoint(x + dx, y + dy))),
      ),
    ) ?? null
  );
}

function conciseReport(result) {
  return {
    kind: result.kind,
    pass: result.pass,
    evidenceDirectory: result.evidenceDirectory,
    scenarioCount: result.results.length,
    checkCount: result.results.reduce((sum, entry) => sum + entry.checks.length, 0),
    failures: result.results
      .filter((entry) => entry.checks.some((check) => !check.pass))
      .map((entry) => ({
        size: entry.size,
        scenario: entry.scenario,
        motion: entry.motion,
        counts: entry.counts,
        checks: entry.checks
          .filter((check) => !check.pass && !check.category.endsWith("hit-metadata"))
          .map(({ step, category, phase, errorName, code }) => ({
            step,
            category,
            phase,
            errorName,
            code,
          })),
      })),
  };
}

/** Checks launcher/CDP/evidence permissions on about:blank only; no app journey. */
export async function startupDiagnostic() {
  let phase = "default-plan";
  let browser;
  let cdp;
  let directory;
  try {
    checkPlan(defaultPlan());
    phase = "browser-launch";
    browser = await launch();
    phase = "evidence-directory";
    directory = await mkdtemp("/tmp/opencode/record-scene-startup-");
    phase = "cdp-connect";
    cdp = await CDP.connect(browser.endpoint);
    phase = "target-create";
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    phase = "screenshot-write";
    const image = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
    await writeFile(join(directory, "startup.png"), Buffer.from(image.data, "base64"));
    phase = "target-close";
    await cdp.send("Target.closeTarget", { targetId });
    return {
      kind: "synthetic-chromium-startup-only",
      pass: true,
      nodeMajor: Number(process.versions.node.split(".")[0]),
    };
  } catch (error) {
    return { kind: "synthetic-chromium-startup-only", pass: false, ...safeError(error, phase) };
  } finally {
    cdp?.socket.close();
    await browser?.stop();
    if (directory) await rm(directory, { recursive: true, force: true });
  }
}

async function browserBinary() {
  const pinned = join(homedir(), ".cache/ms-playwright/chromium-1255/chrome-linux64/chrome");
  try {
    await access(pinned, constants.X_OK);
    return pinned;
  } catch {
    // Retain cache discovery for machines with a different single installed build.
  }
  const root = join(homedir(), ".cache/ms-playwright");
  const found = [];
  async function walk(directory, depth = 0) {
    if (depth > 5) return;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await walk(path, depth + 1);
      else if (["chrome", "chromium", "headless_shell"].includes(entry.name)) {
        try {
          await access(path, constants.X_OK);
          found.push(path);
        } catch {
          /* Non-executable cache entries are not candidates. */
        }
      }
    }
  }
  try {
    await walk(root);
  } catch (cause) {
    const error = failure("browser-cache-unavailable");
    error.code = cause.code;
    throw error;
  }
  if (found.length !== 1) throw failure("browser-candidate-count");
  return found[0];
}

async function launch() {
  const executable = await browserBinary();
  let directory;
  try {
    directory = await mkdtemp("/tmp/opencode/record-scene-cdp-");
  } catch (cause) {
    const error = failure("browser-profile-create-error");
    error.code = cause.code;
    throw error;
  }
  const child = spawn(
    executable,
    [
      "--headless=new",
      "--remote-debugging-address=127.0.0.1",
      "--remote-debugging-port=0",
      `--user-data-dir=${directory}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-component-update",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let exited = false;
  const exit = new Promise((resolveExit) => {
    child.once("exit", () => {
      exited = true;
      resolveExit();
    });
    child.once("error", () => {
      exited = true;
      resolveExit();
    });
  });
  let stopping;
  const stop = () =>
    (stopping ??= (async () => {
      if (!exited) {
        child.kill("SIGTERM");
        await Promise.race([exit, delay(2_000)]);
        if (!exited) {
          child.kill("SIGKILL");
          await exit;
        }
      }
      await rm(directory, { recursive: true, force: true });
    })());
  try {
    const endpoint = await new Promise((resolveEndpoint, reject) => {
      let tail = "";
      const timer = setTimeout(() => reject(failure("devtools-endpoint-timeout")), TIMEOUT);
      const finish = (callback, value) => {
        clearTimeout(timer);
        callback(value);
      };
      child.once("error", (cause) => {
        const error = failure("browser-launch-error");
        error.code = cause.code;
        finish(reject, error);
      });
      child.once("exit", () => finish(reject, failure("browser-launch-exit")));
      child.stderr.on("data", (chunk) => {
        // Inspect locally; never emit Chromium stderr or error bodies.
        tail = (tail + chunk.toString()).slice(-4096);
        const match = tail.match(
          /DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[\w-]+)/,
        );
        if (match) finish(resolveEndpoint, match[1]);
      });
    });
    return { endpoint, stop };
  } catch (error) {
    await stop();
    throw error;
  }
}

class CDP {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Set();
    socket.addEventListener("message", ({ data }) => {
      let message;
      try {
        message = JSON.parse(data);
      } catch {
        return;
      }
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        clearTimeout(pending.timer);
        if (message.error) pending.reject(failure("cdp-command-error"));
        else pending.resolve(message.result);
      } else {
        for (const listener of this.listeners) listener(message);
      }
    });
    socket.addEventListener("close", () => {
      for (const pending of this.pending.values()) {
        clearTimeout(pending.timer);
        pending.reject(failure("cdp-connection-closed"));
      }
      this.pending.clear();
    });
  }

  static async connect(endpoint) {
    const socket = new WebSocket(endpoint);
    await new Promise((resolveConnection, reject) => {
      const timer = setTimeout(() => {
        socket.close();
        reject(failure("cdp-connect-timeout"));
      }, TIMEOUT);
      socket.addEventListener(
        "open",
        () => {
          clearTimeout(timer);
          resolveConnection();
        },
        { once: true },
      );
      socket.addEventListener(
        "error",
        () => {
          clearTimeout(timer);
          reject(failure("cdp-connect-error"));
        },
        { once: true },
      );
    });
    return new CDP(socket);
  }

  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    return new Promise((resolveCommand, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(failure("cdp-command-timeout"));
      }, TIMEOUT);
      this.pending.set(id, { resolve: resolveCommand, reject, timer });
      try {
        this.socket.send(JSON.stringify({ id, method, params, sessionId }));
      } catch {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(failure("cdp-send-error"));
      }
    });
  }
}

function checkPlan(plan) {
  if (
    !plan ||
    typeof plan.ready !== "string" ||
    !Array.isArray(plan.scenarios) ||
    !plan.scenarios.length
  ) {
    throw failure("fixture-contract-required");
  }
  if (plan.probe !== undefined && typeof plan.probe !== "string") throw failure("invalid-probe");
  if (
    plan.artworkPattern !== undefined &&
    (typeof plan.artworkPattern !== "string" || !plan.artworkPattern.length)
  )
    throw failure("invalid-artwork-pattern");
  for (const scenario of plan.scenarios) {
    if (!Array.isArray(scenario.steps) || !scenario.steps.length)
      throw failure("scenario-steps-required");
    for (const step of scenario.steps) {
      if (
        ![
          "check",
          "click",
          "swipe",
          "scroll",
          "inspect",
          "rotate",
          "configure",
          "completePreparations",
          "rememberScroll",
          "artworkPending",
          "releaseArtwork",
          "reload",
          "navigate",
        ].includes(step.action)
      )
        throw failure("invalid-action");
      if (
        ["click", "swipe", "scroll", "inspect"].includes(step.action) &&
        typeof step.selector !== "string"
      )
        throw failure("action-selector-required");
      if (step.expect && !plan.probe) throw failure("expect-requires-probe");
      if (step.action === "swipe" && !["left", "right", "up", "down"].includes(step.direction))
        throw failure("invalid-swipe-direction");
      if (step.action === "scroll" && !Number.isFinite(step.top))
        throw failure("invalid-scroll-offset");
      for (const key of ["visible", "controls", "text"]) {
        if (
          step[key] !== undefined &&
          (!Array.isArray(step[key]) || step[key].some((item) => typeof item !== "string"))
        )
          throw failure("invalid-selector-list");
      }
    }
  }
}

export async function verifyScene(plan = defaultPlan()) {
  const status = { phase: "plan-validation" };
  try {
    return await runScene(plan, status);
  } catch (error) {
    error.phase ??= status.phase;
    throw error;
  }
}

async function runScene(plan, status) {
  checkPlan(plan);
  const production = plan.syntheticProduction;
  const baseUrl = production ? "http://localhost:5173/#calendar" : BASE_URL;
  status.phase = "preview-preflight";
  // Fixed owner-server URLs only; production content is intercepted before navigation.
  try {
    const response = await fetch(baseUrl, {
      signal: AbortSignal.timeout(5_000),
      redirect: "error",
    });
    if (!response.ok) throw failure("preview-http-status");
    await response.body?.cancel();
  } catch (error) {
    throw failure(error.category ?? "preview-unavailable");
  }
  status.phase = "browser-launch";
  const browser = await launch();
  let cdp;
  let evidenceDirectory;
  const results = [];
  const reportSnapshot = () => ({
    kind: production ? "synthetic-production-route-chromium-only" : "synthetic-chromium-only",
    evidenceDirectory,
    pass:
      results.length > 0 && results.every((result) => result.checks.every((check) => check.pass)),
    results,
  });
  const shutdown = () => {
    void browser.stop();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  try {
    status.phase = "evidence-directory";
    if (plan.screenshots || plan.recording)
      evidenceDirectory = await mkdtemp(
        production
          ? "/tmp/opencode/record-production-current-"
          : "/tmp/opencode/record-scene-current-",
      );
    status.phase = "cdp-connect";
    cdp = await CDP.connect(browser.endpoint);
    for (const [width, height] of SIZES) {
      for (const [scenarioIndex, scenario] of plan.scenarios.entries()) {
        status.phase = "context-create";
        const { browserContextId } = await cdp.send("Target.createBrowserContext");
        status.phase = "target-create";
        const { targetId } = await cdp.send("Target.createTarget", {
          url: "about:blank",
          browserContextId,
        });
        status.phase = "target-attach";
        const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
        const send = (method, params) => cdp.send(method, params, sessionId);
        const evaluate = async (expression) => {
          const value = await send("Runtime.evaluate", {
            expression,
            awaitPromise: true,
            returnByValue: true,
          });
          if (value.exceptionDetails) throw failure("fixture-evaluation-error");
          return value.result.value;
        };
        const waitFor = async (expression) => {
          const deadline = Date.now() + TIMEOUT;
          do {
            if (await evaluate(expression)) return;
            await delay(50);
          } while (Date.now() < deadline);
          throw failure("fixture-state-timeout");
        };
        const counts = {
          consoleErrors: 0,
          consoleWarnings: 0,
          exceptions: 0,
          expectedRenderErrors: 0,
          expectedRenderExceptions: 0,
          typeErrors: 0,
          referenceErrors: 0,
          resizeObserverWarnings: 0,
          reactWarnings: 0,
          otherWarnings: 0,
          hmrUpdates: 0,
          hmrReloads: 0,
          networkFailures: 0,
          artworkHeld: 0,
          interceptionErrors: 0,
          syntheticEditions: 0,
          blockedRequests: 0,
          recordingErrors: 0,
        };
        let recording = false;
        let frameCount = 0;
        let frameWrites = Promise.resolve();
        const frames = [];
        const held = new Set();
        let releasing = false;
        let currentWidth = width;
        let currentHeight = height;
        const releaseRequest = (requestId) =>
          plan.fulfillArtwork
            ? send("Fetch.fulfillRequest", {
                requestId,
                responseCode: 200,
                responseHeaders: [
                  { name: "Content-Type", value: "image/svg+xml" },
                  { name: "Cache-Control", value: "no-store" },
                ],
                body: SYNTHETIC_ARTWORK,
              })
            : send("Fetch.continueRequest", { requestId });
        const listener = (event) => {
          if (event.sessionId !== sessionId) return;
          if (event.method === "Page.screencastFrame") {
            const { data, sessionId: frameSession, metadata } = event.params;
            const index = ++frameCount;
            const step = currentStep;
            frameWrites = frameWrites
              .then(async () => {
                if (index <= 2400 && evidenceDirectory) {
                  const filename = `${width}x${height}-scenario-${scenarioIndex + 1}-frame-${String(index).padStart(4, "0")}.png`;
                  await writeFile(join(evidenceDirectory, filename), Buffer.from(data, "base64"));
                  frames.push({
                    file: filename,
                    step,
                    timestamp: metadata.timestamp,
                    width: metadata.deviceWidth,
                    height: metadata.deviceHeight,
                  });
                }
              })
              .catch(() => {
                counts.recordingErrors++;
              })
              .finally(async () => {
                try {
                  await send("Page.screencastFrameAck", { sessionId: frameSession });
                } catch {
                  counts.recordingErrors++;
                }
              });
          }
          if (event.method === "Runtime.consoleAPICalled") {
            if (event.params.type === "error") {
              if (
                scenario.expectedRenderFailure &&
                JSON.stringify(event.params.args).includes("Synthetic right-panel render failure")
              )
                counts.expectedRenderErrors++;
              else counts.consoleErrors++;
            }
            if (event.params.type === "warning") {
              counts.consoleWarnings++;
              // Inspect locally, return only closed-vocabulary counters.
              const text = JSON.stringify(event.params.args);
              if (text.includes("ResizeObserver")) counts.resizeObserverWarnings++;
              else if (/React|react|ErrorBoundary|error boundary/.test(text))
                counts.reactWarnings++;
              else counts.otherWarnings++;
            }
          }
          if (event.method === "Runtime.exceptionThrown") {
            const name = event.params.exceptionDetails?.exception?.className;
            if (name === "TypeError") counts.typeErrors++;
            if (name === "ReferenceError") counts.referenceErrors++;
            if (
              scenario.expectedRenderFailure &&
              JSON.stringify(event.params.exceptionDetails).includes(
                "Synthetic right-panel render failure",
              )
            )
              counts.expectedRenderExceptions++;
            else counts.exceptions++;
          }
          if (event.method === "Network.webSocketFrameReceived") {
            try {
              const message = JSON.parse(event.params.response.payloadData);
              if (message.type === "update") counts.hmrUpdates++;
              if (message.type === "full-reload") counts.hmrReloads++;
            } catch {
              // Non-Vite websocket data has no diagnostic output.
            }
          }
          if (event.method === "Network.loadingFailed" && !event.params.canceled)
            counts.networkFailures++;
          if (event.method === "Fetch.requestPaused") {
            const { requestId } = event.params;
            if (production) {
              // Request-stage interception: never request the real edition payload.
              // No URL, body, error text or authored data is returned in diagnostics.
              void (async () => {
                const url = new URL(event.params.request.url);
                const fulfill = (text, type) =>
                  send("Fetch.fulfillRequest", {
                    requestId,
                    responseCode: 200,
                    responseHeaders: [
                      { name: "Content-Type", value: type },
                      { name: "Cache-Control", value: "no-store" },
                    ],
                    body: Buffer.from(text).toString("base64"),
                  });
                if (url.origin !== "http://localhost:5173") {
                  counts.blockedRequests++;
                  await send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
                } else if (
                  url.pathname === "/src/content/edition.json" &&
                  url.searchParams.has("url")
                ) {
                  await fulfill(
                    'export default "/__synthetic_t027_edition.json";',
                    "application/javascript",
                  );
                } else if (url.pathname === "/src/content/artwork.ts") {
                  // Synthetic edition has no artwork; avoid expanding the real eager asset map.
                  await fulfill(
                    "export function getArtworkUrl() { return undefined; }",
                    "application/javascript",
                  );
                } else if (
                  url.pathname === "/__synthetic_t027_edition.json" ||
                  url.pathname === "/src/content/edition.json"
                ) {
                  counts.syntheticEditions++;
                  await fulfill(JSON.stringify(production.edition), "application/json");
                } else if (
                  plan.turntableAssets &&
                  /^\/tools\/record-pickup-study\/assets\/turntable\/(player-source\.webp|hardware-r2\.png|platter-neutral-r2\.png|photo-1-r1\.png)$/.test(
                    url.pathname,
                  )
                ) {
                  await send("Fetch.continueRequest", { requestId });
                } else if (event.params.resourceType === "Image") {
                  await send("Fetch.fulfillRequest", {
                    requestId,
                    responseCode: 200,
                    responseHeaders: [{ name: "Content-Type", value: "image/svg+xml" }],
                    body: SYNTHETIC_ARTWORK,
                  });
                } else if (url.pathname.startsWith("/src/content/")) {
                  counts.blockedRequests++;
                  await send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
                } else {
                  await send("Fetch.continueRequest", { requestId });
                }
              })().catch(() => {
                counts.interceptionErrors++;
              });
              return;
            }
            if (releasing)
              void releaseRequest(requestId).catch(() => {
                counts.interceptionErrors++;
              });
            else {
              held.add(requestId);
              counts.artworkHeld++;
            }
          }
        };
        cdp.listeners.add(listener);
        const checks = [];
        let currentStep = 0;
        try {
          status.phase = "scenario";
          await send("Runtime.enable");
          await send("Network.enable");
          await send("Network.setCacheDisabled", { cacheDisabled: true });
          await send("Page.enable");
          if (production) {
            await send("Emulation.setTimezoneOverride", { timezoneId: "UTC" });
            await send("Page.addScriptToEvaluateOnNewDocument", {
              source: `(() => {
              const NativeDate = Date;
              const fixed = NativeDate.parse('2026-12-24T12:00:00Z');
              window.Date = class extends NativeDate {
                constructor(...args) { super(...(args.length ? args : [fixed])); }
                static now() { return fixed; }
              };
              // Isolated browser context owns storage; reload deliberately retains it.
              const key = ${JSON.stringify(production.storageKey)};
              const original = Storage.prototype.setItem;
              window.__t027Writes = 0;
              Storage.prototype.setItem = function(name, value) {
                if (this === localStorage && name === key) window.__t027Writes++;
                return original.call(this, name, value);
              };
            })()`,
            });
          }
          await send("Emulation.setDeviceMetricsOverride", {
            width,
            height,
            deviceScaleFactor: 2,
            mobile: true,
          });
          await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
          await send("Emulation.setEmulatedMedia", {
            features: [
              {
                name: "prefers-reduced-motion",
                value: scenario.motion === "reduced" ? "reduce" : "no-preference",
              },
            ],
          });
          if (production)
            await send("Fetch.enable", {
              patterns: [{ urlPattern: "*", requestStage: "Request" }],
            });
          else if (plan.artworkPattern)
            await send("Fetch.enable", {
              patterns: [
                { urlPattern: plan.artworkPattern, resourceType: "Image", requestStage: "Request" },
              ],
            });
          await send("Page.navigate", { url: baseUrl });
          await waitFor(`Boolean(document.querySelector(${JSON.stringify(plan.ready)}))`);
          if (plan.recording && scenario.motion !== "reduced") {
            await send("Page.startScreencast", {
              format: "png",
              maxWidth: width * 2,
              maxHeight: height * 2,
              everyNthFrame: 1,
            });
            recording = true;
          }
          for (const [stepIndex, step] of scenario.steps.entries()) {
            currentStep = stepIndex + 1;
            let gestureScrollBefore;
            if (plan.settle && !step.skipSettleBefore)
              await waitFor(
                `document.getAnimations().every(animation => animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity)`,
              );
            if (step.observeMotion)
              await evaluate(
                `(${observeMotion.toString()})(${JSON.stringify(plan.motionSelectors ?? {})}, () => (${plan.probe}), ${readingGeometry.toString()})`,
              );
            if (step.action === "reload") {
              await send("Page.reload", { ignoreCache: true });
              await waitFor(`Boolean(document.querySelector(${JSON.stringify(plan.ready)}))`);
            } else if (step.action === "navigate") {
              if (!/^#(?:calendar|day\/2026-12-(?:0[1-9]|1\d|2[0-4]))$/.test(step.hash))
                throw failure("invalid-synthetic-route");
              await evaluate(`location.hash = ${JSON.stringify(step.hash)}`);
            } else if (step.action === "configure") {
              await evaluate(`(() => {
                const select = [...document.querySelectorAll('select')].find(e => [...e.options].some(o => o.value === 'wait-unwrap'));
                if (!select) throw new Error('fixture-control-missing');
                select.value = ${JSON.stringify(step.value)};
                select.dispatchEvent(new Event('change',{bubbles:true}));
              })()`);
            } else if (step.action === "completePreparations") {
              await evaluate(`(() => {
                const button = [...document.querySelectorAll('button')].find(e => e.textContent.trim().startsWith('Complete queued preparations'));
                if (!button || button.disabled) throw new Error('fixture-control-unavailable');
                button.click();
              })()`);
              // Let promise completions and React's resulting render drain before assertions.
              await evaluate(
                "new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))",
              );
            } else if (step.action === "inspect") {
              await evaluate(
                `document.querySelector(${JSON.stringify(step.selector)}).scrollIntoView({block:'center',behavior:'instant'})`,
              );
            } else if (step.action === "rotate") {
              [currentWidth, currentHeight] = [currentHeight, currentWidth];
              await send("Emulation.setDeviceMetricsOverride", {
                width: currentWidth,
                height: currentHeight,
                deviceScaleFactor: 2,
                mobile: true,
                screenOrientation: {
                  type: currentWidth > currentHeight ? "landscapePrimary" : "portraitPrimary",
                  angle: currentWidth > currentHeight ? 90 : 0,
                },
              });
            } else if (step.action === "rememberScroll") {
              // Legacy custom-plan marker; isolation now captures each gesture directly.
            } else if (step.action === "artworkPending") {
              const deadline = Date.now() + TIMEOUT;
              while (counts.artworkHeld === 0 && Date.now() < deadline) await delay(50);
              if (counts.artworkHeld === 0) throw failure("delayed-artwork-request-missing");
            }
            if (["click", "swipe", "scroll"].includes(step.action)) {
              const selector = JSON.stringify(step.selector);
              await waitFor(`Boolean(document.querySelector(${selector}))`);
              if (step.action === "scroll") {
                await evaluate(
                  `document.querySelector(${selector}).scrollTo({top:${step.top},behavior:'instant'})`,
                );
              } else {
                if (
                  step.stagedMotion &&
                  scenario.motion === "normal" &&
                  step.selector.includes(".record-scene__pickup")
                )
                  await evaluate(`(() => {
                  const original = Element.prototype.animate;
                  const record = { animations:[], restore:() => { Element.prototype.animate = original; } };
                  window.__recordScenePickupSample = record;
                  Element.prototype.animate = function(keyframes, options) {
                    const animation = original.call(this,keyframes,options);
                    if (this.classList.contains('record-scene__travel')) {
                      const last = Array.isArray(keyframes) ? keyframes.at(-1) : null;
                      const entry = {property:last?.transform !== undefined ? 'transform' : last?.opacity !== undefined ? 'opacity' : 'other',outcome:'pending'};
                      record.animations.push(entry);
                      animation.addEventListener('finish',() => {entry.outcome='finish';});
                      animation.addEventListener('cancel',() => {if(entry.outcome === 'pending')entry.outcome='cancel';});
                    }
                    return animation;
                  };
                })()`);
                if (step.returnGeometry)
                  await evaluate(`(() => {
                  if (!window.__recordSceneAnimateOriginal) {
                    window.__recordSceneAnimateOriginal = Element.prototype.animate;
                    Element.prototype.animate = function(keyframes, options) {
                      const animation = window.__recordSceneAnimateOriginal.call(this,keyframes,options);
                      const role = this.classList.contains('record-scene__travel') ? 'travel' : this.classList.contains('record-scene__tilt') ? 'tilt' : null;
                      const record = window.__recordSceneReturnSample;
                      if (record && role) {
                        const frames = Array.isArray(keyframes) ? keyframes : [];
                        const last = frames.at(-1) ?? {};
                        const targetTransform = typeof last.transform === 'string' && /^(?:none|[a-zA-Z0-9().,%+ -]+)$/.test(last.transform) ? last.transform : null;
                        const entry = { role, property: last.transform !== undefined ? 'transform' : last.opacity !== undefined ? 'opacity' : 'other', targetTransform };
                        const snapshot = () => {
                          const anchor = document.querySelector('[data-gap="true"] [data-record-anchor]');
                          const tilt = document.querySelector('.record-scene__tilt');
                          const travel = document.querySelector('.record-scene__travel');
                          const rect = e => { const r=e?.getBoundingClientRect(); return r ? {x:r.x,y:r.y,width:r.width,height:r.height,offsetWidth:e.offsetWidth,offsetHeight:e.offsetHeight} : null; };
                          const divider = anchor?.closest('[data-record-slot]')?.querySelector('[data-record-divider]');
                          const a=anchor?.getBoundingClientRect(),d=divider?.getBoundingClientRect();
                          const releaseDistance=a&&d?Math.max(0,a.bottom-d.top+8):null;
                          const envelope=a&&d?{top:Math.min(a.top-releaseDistance-4,d.top),bottom:Math.max(a.bottom+4,d.bottom),left:Math.min(a.left-4,d.left),right:Math.max(a.right+4,d.right)}:null;
                          return {anchor:rect(anchor),divider:rect(divider),tilt:rect(tilt),travel:rect(travel),cover:(${coverGeometry.toString()})(tilt),viewport:{width:innerWidth,height:innerHeight,scrollY},releaseDistance,envelope,travelTransform: travel ? getComputedStyle(travel).transform : null,tiltTransform:tilt ? getComputedStyle(tilt).transform : null};
                        };
                        entry.start = snapshot();
                        record.animations.push(entry);
                        animation.addEventListener('finish', () => { entry.outcome='finish'; entry.end=snapshot(); });
                        animation.addEventListener('cancel', () => { entry.outcome ??= 'cancel'; entry.end ??= snapshot(); });
                      }
                      return animation;
                    };
                  }
                  const slot = document.querySelector('[data-gap="true"]');
                  const source = slot?.dataset.recordSlot;
                  const record = { samples:0, sameSource:true, last:null, maxCenterError:0, animations:[] };
                  window.__recordSceneReturnSample = record;
                  window.__recordSceneSeatedCover = () => (${coverGeometry.toString()})(slot?.querySelector('[data-record-anchor]'));
                  const sample = () => {
                    const gap = document.querySelector('[data-gap="true"]');
                    const tilt = document.querySelector('.record-scene__tilt');
                    const scene = document.querySelector('.record-scene');
                    if (!gap || !tilt) return;
                    if (scene.dataset.pose === 'returning') {
                      const a = gap.querySelector('[data-record-anchor]').getBoundingClientRect();
                      const b = tilt.getBoundingClientRect();
                      const centerError = Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2);
                      record.samples++;
                      record.sameSource &&= gap.dataset.recordSlot === source;
                      record.last = { centerError, widthError:Math.abs(a.width-b.width), heightError:Math.abs(a.height-b.height) };
                      record.maxCenterError = Math.max(record.maxCenterError,centerError);
                    }
                    requestAnimationFrame(sample);
                  };
                  requestAnimationFrame(sample);
                })()`);
                // Holder positioning now uses the study's rAF scroll before
                // extraction. Sample the interruption target after that scroll,
                // while the travel animation this scenario exercises is active.
                if (step.requireMotionActive)
                  await waitFor(
                    `document.getAnimations().some(animation => animation.playState === 'running' && animation.effect?.target?.classList.contains('record-scene__travel'))`,
                  );
                const box = await evaluate(`(() => {
                  const element = document.querySelector(${selector});
                  const r = element.getBoundingClientRect();
                  const point = (${clearTouchRegion.toString()})(element);
                  return {x:r.x,y:r.y,width:r.width,height:r.height,point};
                })()`);
                if (!box.point) {
                  checks.push({
                    step: stepIndex + 1,
                    category: "action-hit-metadata",
                    pass: false,
                    detail: await evaluate(`(${hitMetadata.toString()})(${selector})`),
                  });
                  throw failure("action-target-occluded");
                }
                const { x, y } = box.point;
                if (
                  box.width <= 0 ||
                  box.height <= 0 ||
                  x < 0 ||
                  y < 0 ||
                  x >= currentWidth ||
                  y >= currentHeight
                )
                  throw failure("action-target-not-visible");
                const touch = (type, px, py) =>
                  send("Input.dispatchTouchEvent", {
                    type,
                    touchPoints:
                      type === "touchEnd"
                        ? []
                        : [{ x: px, y: py, id: 1, radiusX: 5, radiusY: 5, force: 1 }],
                  });
                if (step.requireMotionActive) {
                  const active = await evaluate(
                    `document.getAnimations().some(animation => animation.playState === 'running' && animation.effect?.target?.classList.contains('record-scene__travel'))`,
                  );
                  checks.push({
                    step: stepIndex + 1,
                    category: "fresh-action-during-pickup-motion",
                    pass: active,
                  });
                }
                if (step.requireOpeningActive) {
                  const active = await evaluate(`(() => {
                    const actual = (${plan.probe});
                    return actual.stage === 'preparing-open' &&
                      !!document.querySelector('.record-scene__held [data-folding]') &&
                      document.getAnimations().some(animation => animation.playState === 'running' &&
                        animation.effect?.target?.closest('.record-jacket'));
                  })()`);
                  checks.push({
                    step: currentStep,
                    category: "fresh-action-before-usable-opening",
                    pass: active,
                  });
                }
                if (step.pageScrollUnchanged)
                  gestureScrollBefore = await evaluate("window.scrollY");
                await touch("touchStart", x, y);
                if (step.requireReadingSettlement) {
                  const settled = await evaluate(`(() => {
                    const actual = (${plan.probe});
                    const reading = (${readingGeometry.toString()})();
                    return actual.panel === 'left' && reading.attached && reading.fullSize &&
                      !document.querySelector('.record-scene__held [data-folding]') &&
                      !document.getAnimations().some(animation => animation.playState === 'running' &&
                        animation.effect?.target?.closest('.record-jacket'));
                  })()`);
                  checks.push({
                    step: currentStep,
                    category: "fresh-reading-contact-immediate-fullsize-left",
                    pass: settled,
                  });
                }
                if (step.action === "swipe") {
                  const horizontal = ["left", "right"].includes(step.direction);
                  const sign = ["left", "up"].includes(step.direction) ? -1 : 1;
                  const extent = Math.min(150, (horizontal ? box.width : box.height) * 0.35);
                  for (let frame = 1; frame <= 12; frame++) {
                    await touch(
                      "touchMove",
                      x + (horizontal ? (sign * extent * frame) / 12 : 0),
                      y + (horizontal ? 0 : (sign * extent * frame) / 12),
                    );
                    await delay(16);
                  }
                }
                await touch("touchEnd", x, y);
              }
            } else if (step.action === "releaseArtwork") {
              releasing = true;
              checks.push({
                step: stepIndex + 1,
                category: "delayed-artwork-observed",
                pass: counts.artworkHeld > 0,
              });
              for (const requestId of held) await releaseRequest(requestId);
              held.clear();
            }
            if (step.expect) {
              const expected = JSON.stringify(step.expect);
              await waitFor(
                `(() => { const actual = (${plan.probe}); return Object.entries(${expected}).every(([key,value]) => JSON.stringify(actual?.[key]) === JSON.stringify(value)); })()`,
              );
              checks.push({ step: stepIndex + 1, category: "fixture-state", pass: true });
            }
            if (plan.settle && !step.skipSettleAfter)
              await waitFor(
                `document.getAnimations().every(animation => animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity)`,
              );
            await evaluate(
              "new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))",
            );
            if (step.expect && plan.settle && !step.skipSettleAfter) {
              const stable = await evaluate(
                `(() => { const actual = (${plan.probe}); return Object.entries(${JSON.stringify(step.expect)}).every(([key,value]) => JSON.stringify(actual?.[key]) === JSON.stringify(value)); })()`,
              );
              checks.push({
                step: currentStep,
                category: "fixture-state-retained-after-settlement",
                pass: stable,
              });
            }
            if (step.observeMotion) {
              const samples = await evaluate("window.__t027Motion.stop()");
              checks.push(
                ...motionChecks(samples, step.observeMotion).map((check) => ({
                  step: currentStep,
                  ...check,
                })),
              );
              if (recording) {
                await frameWrites;
                const captured = (predicate) => {
                  const matching = samples.filter(predicate);
                  return frames.filter((frame) =>
                    matching.some((sample) => Math.abs(frame.timestamp - sample.timestamp) <= 0.04),
                  ).length;
                };
                const phases =
                  step.observeMotion === "opening"
                    ? [
                        ["fold", (s) => s.folding && s.leaf && Math.abs(s.leaf.a) < 0.95],
                        [
                          "spread",
                          (s) =>
                            s.folding &&
                            s.leaf?.a < -0.8 &&
                            s.body?.a < 0.9 &&
                            s.reading.attached &&
                            [s.left, s.right].every(
                              (r) =>
                                r &&
                                r.width > 2 &&
                                r.height > 2 &&
                                r.x >= -2 &&
                                r.y >= -2 &&
                                r.x + r.width <= s.width + 2 &&
                                r.y + r.height <= s.height + 2,
                            ),
                        ],
                      ]
                    : [
                        ["return", (s) => s.pose === "returning"],
                        [
                          "gather",
                          (s) =>
                            s.pose === "returning" &&
                            s.tilt &&
                            s.tilt.width < (samples[0]?.tilt?.width ?? 0) * 0.92 &&
                            s.tilt.x >= -2 &&
                            s.tilt.y >= -2 &&
                            s.tilt.x + s.tilt.width <= s.width + 2 &&
                            s.tilt.y + s.tilt.height <= s.height + 2,
                        ],
                      ];
                for (const [phase, predicate] of phases) {
                  const count = captured(predicate);
                  checks.push({
                    step: currentStep,
                    category: `lossless-normal-speed-${String(phase)}-frames`,
                    pass: count >= 2,
                    frames: count,
                  });
                }
              }
              if (evidenceDirectory)
                await writeFile(
                  join(
                    evidenceDirectory,
                    `${width}x${height}-scenario-${scenarioIndex + 1}-step-${currentStep}-motion.json`,
                  ),
                  JSON.stringify(samples),
                );
            }
            if (step.readingGeometry) {
              const reading = await evaluate(`(${readingGeometry.toString()})()`);
              checks.push({
                step: currentStep,
                category: "committed-fullsize-content-attached-reading",
                pass: reading.attached && reading.fullSize,
              });
            }
            if (step.quietStates) {
              const quiet = await evaluate(`(() => {
                const slots = [...document.querySelectorAll('[data-record-slot][data-available="true"]')];
                const routine = /\\b(?:available|unwrapped|opened|wrapped|ready)\\b/i;
                return slots.length > 0 && slots.every(slot => !routine.test(slot.innerText));
              })()`);
              checks.push({
                step: currentStep,
                category: "F4-no-routine-per-record-state-prose",
                pass: quiet,
              });
            }
            if (step.unavailableState) {
              const unavailable = await evaluate(`(() => {
                const slot = document.querySelector(${JSON.stringify(step.unavailableState)});
                return !!slot && /unavailable|isn't available|not available/i.test(slot.innerText);
              })()`);
              checks.push({
                step: currentStep,
                category: "F4-necessary-unavailable-retained",
                pass: unavailable,
              });
            }
            if (
              step.stagedMotion &&
              scenario.motion === "normal" &&
              step.selector.includes(".record-scene__pickup")
            ) {
              await waitFor(
                `(() => {const stages=window.__recordScenePickupSample.animations.filter(a=>a.property==='transform');return stages.length>=2 && stages.every(a=>a.outcome==='finish');})()`,
              );
              const animations = await evaluate(
                `(() => {const sample=window.__recordScenePickupSample;sample.restore();return sample.animations;})()`,
              );
              if (scenario.motion !== "reduced") {
                const stages = animations.filter((animation) => animation.property === "transform");
                const recoveryFade = animations.some(
                  (animation) => animation.property === "opacity",
                );
                checks.push({
                  step: stepIndex + 1,
                  category: "staged-pickup-motion",
                  pass:
                    stages.length >= 2 &&
                    stages.every((animation) => animation.outcome === "finish") &&
                    !recoveryFade,
                  transformStages: stages.length,
                  recoveryFade,
                });
              }
            }
            if (step.pageScrollUnchanged) {
              const currentScroll = await evaluate("window.scrollY");
              const delta =
                gestureScrollBefore === undefined ? null : currentScroll - gestureScrollBefore;
              checks.push({
                step: stepIndex + 1,
                category: "panel-scroll-isolation",
                pass: delta !== null && Math.abs(delta) <= 2,
                before: gestureScrollBefore,
                after: currentScroll,
                delta,
              });
            }
            if (step.returnGeometry) {
              const sample = await evaluate("window.__recordSceneReturnSample");
              if (["left", "right"].includes(step.observeMotion)) {
                const endpoint = sample.animations
                  .filter(
                    (animation) =>
                      animation.role === "travel" &&
                      animation.property === "transform" &&
                      animation.outcome === "finish",
                  )
                  .at(-1)?.end?.cover;
                const seated = await evaluate("window.__recordSceneSeatedCover()");
                checks.push(
                  ...coverContinuity(endpoint, seated).map((check) => ({
                    step: currentStep,
                    ...check,
                  })),
                );
              }
              checks.push({
                step: stepIndex + 1,
                category: "return-animation-evidence",
                pass: true,
                animations: sample.animations,
              });
              checks.push({
                step: stepIndex + 1,
                category: "return-source-ownership",
                pass: sample.sameSource,
              });
              if (scenario.motion !== "reduced") {
                if (step.stagedMotion) {
                  await waitFor(
                    `(() => {const stages=window.__recordSceneReturnSample.animations.filter(a=>a.role==='travel'&&a.property==='transform');return stages.length>=2 && stages.every(a=>a.outcome==='finish');})()`,
                  );
                  const travelStages = sample.animations.filter(
                    (animation) =>
                      animation.role === "travel" && animation.property === "transform",
                  );
                  const finishedStages = travelStages.filter(
                    (animation) => animation.outcome === "finish",
                  );
                  const recoveryFade = sample.animations.some(
                    (animation) => animation.role === "travel" && animation.property === "opacity",
                  );
                  checks.push({
                    step: stepIndex + 1,
                    category: "staged-return-motion",
                    pass:
                      travelStages.length >= 2 &&
                      finishedStages.length === travelStages.length &&
                      travelStages[0].targetTransform !== travelStages.at(-1).targetTransform &&
                      !recoveryFade,
                    transformStages: travelStages.length,
                    finishedStages: finishedStages.length,
                    recoveryFade,
                  });
                }
                checks.push({
                  step: stepIndex + 1,
                  category: "projected-return-endpoint",
                  pass:
                    sample.samples > 0 &&
                    sample.last?.centerError <= 8 &&
                    sample.last?.widthError <= 8 &&
                    sample.last?.heightError <= 8,
                  samples: sample.samples,
                  last: sample.last,
                });
              }
            }
            const measurements = await evaluate(`(() => {
              const spec = ${JSON.stringify({ visible: step.visible ?? [], controls: step.controls ?? [], text: step.text ?? [] })};
              const viewport = visualViewport;
              function visible(element) {
                if (!element) return false;
                const r = element.getBoundingClientRect();
                return element.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) && r.width > 0 && r.height > 0 && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
              }
              return {
                overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
                viewport: {layoutWidth:innerWidth,layoutHeight:innerHeight,visualWidth:viewport?.width ?? null,visualHeight:viewport?.height ?? null,scale:viewport?.scale ?? null,dpr:devicePixelRatio},
                visible: spec.visible.every(selector => visible(document.querySelector(selector))),
                controls: spec.controls.every(selector => {
                  const e = document.querySelector(selector);
                  if (!e || !e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) return false;
                  return Boolean((${clearTouchRegion.toString()})(e)) && Boolean(e.getAttribute('aria-label')?.trim() || e.textContent?.trim() || e.labels?.length);
                }),
                text: spec.text.every(selector => {
                  const e = document.querySelector(selector);
                  if (!e || !e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) || !e.textContent.trim()) return false;
                  return e.scrollWidth <= e.clientWidth + 1 && (e.scrollHeight <= e.clientHeight + 1 || ['auto','scroll'].includes(getComputedStyle(e).overflowY));
                })
              };
            })()`);
            checks.push({
              step: stepIndex + 1,
              category: "width-overflow",
              pass: !measurements.overflow,
            });
            checks.push({
              step: stepIndex + 1,
              category: "viewport",
              pass:
                Math.abs(measurements.viewport.layoutWidth - currentWidth) <= 1 &&
                Math.abs(measurements.viewport.layoutHeight - currentHeight) <= 1 &&
                measurements.viewport.dpr === 2,
              ...measurements.viewport,
            });
            for (const category of ["visible", "controls", "text"]) {
              if (step[category]?.length)
                checks.push({ step: stepIndex + 1, category, pass: measurements[category] });
            }
            if (step.controls?.length && !measurements.controls) {
              for (const [index, selector] of step.controls.entries()) {
                checks.push({
                  step: stepIndex + 1,
                  category: "control-hit-metadata",
                  control: index + 1,
                  pass: false,
                  detail: await evaluate(
                    `(${hitMetadata.toString()})(${JSON.stringify(selector)})`,
                  ),
                });
              }
            }
            if (evidenceDirectory && step.screenshot) {
              const filename = `${width}x${height}-scenario-${scenarioIndex + 1}-step-${stepIndex + 1}.png`;
              const image = await send("Page.captureScreenshot", {
                format: "png",
                captureBeyondViewport: false,
              });
              await writeFile(join(evidenceDirectory, filename), Buffer.from(image.data, "base64"));
            }
          }
        } catch (error) {
          checks.push({ step: currentStep, ...safeError(error, "scenario"), pass: false });
          if (evidenceDirectory) {
            try {
              const samples = await evaluate("window.__t027Motion?.stop() ?? []");
              if (samples.length)
                await writeFile(
                  join(
                    evidenceDirectory,
                    `${width}x${height}-scenario-${scenarioIndex + 1}-failure-motion.json`,
                  ),
                  JSON.stringify(samples),
                );
            } catch {
              // Failure category already recorded; never emit raw evaluation details.
            }
          }
          if (evidenceDirectory) {
            try {
              const image = await send("Page.captureScreenshot", {
                format: "png",
                captureBeyondViewport: false,
              });
              await writeFile(
                join(
                  evidenceDirectory,
                  `${width}x${height}-scenario-${scenarioIndex + 1}-failure.png`,
                ),
                Buffer.from(image.data, "base64"),
              );
            } catch {
              checks.push({ category: "failure-screenshot-unavailable", pass: false });
            }
          }
        } finally {
          status.phase = "recording-finalize";
          if (recording) {
            try {
              await send("Page.stopScreencast");
            } catch {
              counts.recordingErrors++;
            }
          }
          await frameWrites;
          if (recording && evidenceDirectory) {
            await writeFile(
              join(
                evidenceDirectory,
                `${width}x${height}-scenario-${scenarioIndex + 1}-frames.json`,
              ),
              JSON.stringify(
                { format: "png", normalSpeed: true, truncated: frameCount > 2400, frames },
                null,
                2,
              ),
            );
            checks.push({
              category: "normal-speed-recording",
              pass: frames.length > 2 && frameCount <= 2400 && counts.recordingErrors === 0,
              frames: frames.length,
            });
          }
          cdp.listeners.delete(listener);
          if (evidenceDirectory) {
            status.phase = "checkpoint-write";
            await writeFile(
              join(
                evidenceDirectory,
                `${width}x${height}-scenario-${scenarioIndex + 1}-checkpoint.json`,
              ),
              JSON.stringify(
                {
                  complete: false,
                  cleanupComplete: false,
                  size: { width, height, dpr: 2 },
                  counts,
                  checks,
                },
                null,
                2,
              ),
            );
          }
          status.phase = "target-close";
          await cdp.send("Target.closeTarget", { targetId });
          status.phase = "context-dispose";
          await cdp.send("Target.disposeBrowserContext", { browserContextId });
        }
        checks.push({
          category: "console-clean",
          pass:
            counts.consoleErrors === 0 && counts.consoleWarnings === 0 && counts.exceptions === 0,
        });
        checks.push({ category: "interception-clean", pass: counts.interceptionErrors === 0 });
        checks.push({
          category: "no-dev-source-update-during-journey",
          pass: counts.hmrUpdates === 0 && counts.hmrReloads === 0,
        });
        if (production)
          checks.push({
            category: "synthetic-edition-intercepted",
            pass: counts.syntheticEditions > 0 && counts.blockedRequests === 0,
          });
        results.push({
          size: { width, height, dpr: 2 },
          scenario: scenarioIndex + 1,
          motion: scenario.motion === "reduced" ? "reduced" : "normal",
          counts,
          checks,
        });
        if (evidenceDirectory) {
          status.phase = "checkpoint-write";
          await writeFile(
            join(evidenceDirectory, "checkpoint.json"),
            JSON.stringify(
              {
                ...reportSnapshot(),
                complete: false,
                cleanupComplete: false,
              },
              null,
              2,
            ),
          );
        }
      }
    }
  } catch (error) {
    error.phase ??= status.phase;
    throw error;
  } finally {
    status.phase = "browser-cleanup";
    cdp?.socket.close();
    await browser.stop();
    process.removeListener("SIGINT", shutdown);
    process.removeListener("SIGTERM", shutdown);
  }
  status.phase = "report-write";
  const report = { ...reportSnapshot(), complete: true, cleanupComplete: true };
  if (evidenceDirectory)
    await writeFile(join(evidenceDirectory, "report.json"), JSON.stringify(report, null, 2));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    if (args.length === 1 && args[0] === "--startup-only") {
      const result = await startupDiagnostic();
      console.log(JSON.stringify(result, null, 2));
      process.exitCode = result.pass ? 0 : 2;
    } else {
      const coreOnly = args.length === 1 && args[0] === "--core";
      const finalTargeted = args.length === 1 && args[0] === "--final-targeted";
      const t027Preview = args.length === 1 && args[0] === "--t027-preview";
      if (
        args.length &&
        !coreOnly &&
        !finalTargeted &&
        !t027Preview &&
        (args.length !== 2 || args[0] !== "--plan")
      )
        throw failure("invalid-cli-arguments");
      let plan = defaultPlan();
      if (t027Preview) plan = t027PreviewPlan();
      else if (coreOnly || finalTargeted) {
        const selected = finalTargeted
          ? ["fixture-1", "fixture-7", "fixture-8", "pickup-interruption"]
          : ["fixture-1", "pickup-interruption"];
        plan.scenarios = plan.scenarios.filter((scenario) => selected.includes(scenario.id));
      } else if (args.length) {
        try {
          plan = JSON.parse(args[1]);
        } catch {
          throw failure("invalid-plan-json");
        }
      }
      const result = await verifyScene(plan);
      console.log(JSON.stringify(conciseReport(result), null, 2));
      process.exitCode = result.pass ? 0 : 1;
    }
  } catch (error) {
    console.log(
      JSON.stringify({ kind: "synthetic-chromium-only", pass: false, ...safeError(error, "cli") }),
    );
    process.exitCode = 2;
  }
}
