// Existing owner dev server; synthetic edition, real decorative Photo 1 assets.
// Run serially after application checks, with runtime files frozen.
import { productionPlan } from "./verify-production.mjs";
import { safeError, verifyScene } from "./verify-scene.mjs";

const plan = productionPlan();
plan.turntableAssets = true;
plan.recording = false;
plan.ready = ".turntable-background__assembly:not([hidden])";
const originalProbe = plan.probe;
plan.probe = `(() => {
  const moving = document.querySelector('.turntable-background__moving');
  const room = document.querySelector('.turntable-background');
  return { ...(${originalProbe}),
    backgroundReady: !!document.querySelector('.turntable-background__assembly:not([hidden])'),
    decorative: room?.getAttribute('aria-hidden') === 'true' && getComputedStyle(room).pointerEvents === 'none',
    turned: !!moving?.style.transform && moving.style.transform !== 'rotate(0deg)',
    comeBack: !!document.querySelector('.record-scene__come-back'),
    retry: [...document.querySelectorAll('button')].some(button => button.textContent.trim() === 'Try again'),
    darkVeil: !document.querySelector('.record-scene__veil') || getComputedStyle(document.querySelector('.record-scene__veil')).backgroundColor === 'rgba(23, 23, 23, 0.9)',
  };
})()`;
plan.syntheticProduction.edition.name = "A little music. Every day.";
for (const door of plan.syntheticProduction.edition.doors) {
  if (!door.discovery) continue;
  door.discovery.note = "A deliberately long synthetic listening note. ".repeat(60);
  door.discovery.trivia = ["Unbroken".repeat(80), "Synthetic collection detail."];
}
const slot = '[data-record-slot="2026-12-01"]';
const left = '[data-record-panel="left"]';
const right = '[data-record-panel="right"]';
const emptySlot = '[data-record-slot="2026-12-04"]';
const steps = [
  { action: "check", expect: { backgroundReady: true, decorative: true }, screenshot: true },
  {
    action: "click",
    selector: ".record-help",
    screenshot: true,
  },
  {
    action: "inspect",
    selector: ".calendar-modal .calendar-action",
    controls: [".calendar-modal .calendar-action"],
    screenshot: true,
  },
  { action: "click", selector: ".calendar-modal .calendar-action" },
  { action: "inspect", selector: slot, screenshot: true },
  {
    action: "click",
    selector: `${slot} .record-scene__pickup`,
    expect: { pose: "held-wrapped", darkVeil: true },
    screenshot: true,
  },
  { action: "click", selector: "[data-record-object]", expect: { pose: "held-closed" } },
  {
    action: "click",
    selector: "[data-record-object]",
    expect: { pose: "inside", panel: "left" },
    visible: [left],
    controls: ['[data-readable="listen"]', "[data-record-return]"],
    screenshot: true,
  },
  {
    action: "swipe",
    selector: left,
    direction: "left",
    expect: { panel: "right" },
    visible: [right],
    screenshot: true,
  },
  { action: "scroll", selector: right, top: 700, visible: [right], screenshot: true },
  {
    action: "rotate",
    expect: { panel: "right", backgroundReady: true },
    visible: [right],
    controls: ['[data-readable="listen"]', "[data-record-return]"],
    screenshot: true,
  },
  {
    action: "click",
    selector: "[data-record-return]",
    expect: { pose: "collection", backgroundReady: true },
    screenshot: true,
  },
  { action: "inspect", selector: emptySlot, expect: { comeBack: false, retry: false } },
  {
    action: "click",
    selector: `${emptySlot} .record-scene__pickup`,
    expect: { pose: "held-wrapped", comeBack: false, unwrapped: 1, opened: 1 },
  },
  {
    action: "click",
    selector: "[data-record-object]",
    expect: { pose: "held-wrapped", comeBack: true, retry: false, unwrapped: 1, opened: 1 },
    visible: [".record-scene__come-back"],
    controls: ["[data-record-return]"],
    screenshot: true,
  },
  {
    action: "rotate",
    expect: { pose: "held-wrapped", comeBack: true },
    visible: [".record-scene__come-back"],
    controls: ["[data-record-return]"],
    screenshot: true,
  },
  {
    action: "click",
    selector: "[data-record-return]",
    skipSettleAfter: true,
    expect: { comeBack: false, retry: false, unwrapped: 1, opened: 1 },
    screenshot: true,
  },
  {
    action: "check",
    expect: { pose: "collection", comeBack: false, retry: false, unwrapped: 1, opened: 1 },
  },
];
plan.scenarios = [
  {
    id: "turntable-normal",
    motion: "normal",
    steps: steps.map((step) => {
      if (step.skipSettleAfter) return { ...step, expect: { ...step.expect, pose: "returning" } };
      return step.action === "inspect" && step.selector === slot
        ? { ...step, expect: { turned: true } }
        : step;
    }),
  },
  {
    id: "turntable-reduced",
    motion: "reduced",
    steps: steps.map((step) => ({ ...step, expect: { ...step.expect, turned: false } })),
  },
];
try {
  const report = await verifyScene(plan);
  console.log(JSON.stringify(report, null, 2));
  if (!report.pass) process.exitCode = 1;
} catch (error) {
  console.log(JSON.stringify(safeError(error, "background-verification")));
  process.exitCode = 1;
}
