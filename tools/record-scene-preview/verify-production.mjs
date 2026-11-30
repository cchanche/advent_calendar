/**
 * Bounded T027 root-dev-route journey. Run only after application writers finish:
 *   node tools/record-scene-preview/verify-production.mjs
 * Separately: node tools/record-scene-preview/verify-scene.mjs --t027-preview
 *
 * No server startup/install. CDP request-stage interception replaces both the
 * edition URL module and JSON before any real edition request can proceed.
 * A new browser context per orientation supplies empty storage. Fixed UTC local
 * December 24 controls availability; animation clocks retain normal speed.
 * Real application modules/session/navigation/persistence remain under test.
 * Never read an authored edition, click Listen, or emit raw browser errors.
 *
 * Contract: .record-scene[data-pose][data-stage], data-record-slot/anchor/gap,
 * .record-scene__pickup, data-record-object/return/panel, data-active, and jacket
 * leaf/body classes. Optional plan.motionSelectors {front,back,body} scope passive
 * geometry sampling; reading must remain attached to the single jacket's leaves.
 * No dedicated reveal button or routine status prose required.
 * Counts use only the synthetic v2 progress key; write counts reset on reload.
 * A U-only route reload is date-preview (closed cover in collection), not inside.
 *
 * Output is unique /tmp/opencode/record-production-current-*; historical reports
 * are untouched. Lossless PNG screencast + timestamp index is a normal-speed capture,
 * not a constant-frame-rate movie. Timestamp-matched intermediate fold/spread and
 * return/gather PNG frames accompany passive rAF F1/F2/F3 geometry checks.
 * Geometry checks are bounded regression proxies; frames still need human visual
 * review, and Chromium/dev-route checks do not establish Safari/build acceptance.
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { safeError, verifyScene } from "./verify-scene.mjs";

const ID = "synthetic-t027";
const KEY = `music-advent:progress:v2:${ID}`;
const DAY = "2026-12-01";
const SLOT = `[data-record-slot="${DAY}"]`;
const PICKUP = `${SLOT} .record-scene__pickup`;
const OBJECT = "[data-record-object]";
const RETURN = "[data-record-return]";
const LEFT = '[data-record-panel="left"]';
const RIGHT = '[data-record-panel="right"]';

export function productionPlan() {
  const edition = {
    schemaVersion: 1,
    id: ID,
    name: "Synthetic verification calendar",
    year: 2026,
    doors: Array.from({ length: 24 }, (_, index) => ({
      date: `2026-12-${String(index + 1).padStart(2, "0")}`,
      discovery:
        index === 3
          ? null
          : {
              title: `Synthetic record ${index + 1}`,
              creator: "Synthetic creator",
              type: "album",
              listeningUrl: "https://example.com/synthetic-t027",
              note: "Synthetic accompanying note for isolated browser verification.",
              trivia: ["Synthetic trivia for the complete right panel."],
            },
    })),
  };
  const counts = (unwrapped, opened, writes) => ({ unwrapped, opened, writes, unique: true });
  const held = { source: DAY, gapCount: 1 };
  return {
    ready: ".record-scene [data-record-slot]",
    syntheticProduction: { edition, storageKey: KEY },
    screenshots: true,
    recording: true,
    settle: true,
    probe: `(() => {
      const scene = document.querySelector('.record-scene');
      const held = scene?.querySelector('.record-scene__held');
      const saved = JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}) || '{}');
      const u = saved.unwrappedDates || [], o = saved.openedDates || [];
      const closed = document.querySelector(${JSON.stringify(`${SLOT} .record-jacket`)});
      return {
        pose: scene?.dataset.pose, stage: scene?.dataset.stage,
        source: scene?.querySelector('[data-gap="true"]')?.dataset.recordSlot ?? null,
        gapCount: scene?.querySelectorAll('[data-gap="true"]').length ?? 0,
        panel: held?.querySelector('[data-record-panel][data-active="true"]')?.dataset.recordPanel ?? null,
        unwrapped: u.length, opened: o.length, writes: window.__t027Writes,
        unique: new Set(u).size === u.length && new Set(o).size === o.length,
        storedDayU: u.includes(${JSON.stringify(DAY)}), storedDayO: o.includes(${JSON.stringify(DAY)}),
        closedSlot: !!closed && closed.dataset.wrapped === 'false' && closed.dataset.open === 'false',
        routeDay: location.hash === '#day/${DAY}', routeCalendar: location.hash === '#calendar',
      };
    })()`,
    scenarios: [
      {
        id: "t027-production-storage-navigation-motion",
        motion: "normal",
        steps: [
          {
            action: "check",
            expect: { pose: "collection", ...counts(0, 0, 0) },
            quietStates: true,
          },
          { action: "inspect", selector: SLOT },
          {
            action: "click",
            selector: PICKUP,
            skipSettleAfter: true,
            expect: { pose: "held-wrapped", routeDay: true, ...held, ...counts(0, 0, 0) },
          },
          // Fresh contact while pickup is running: no fixed wait and no animation fast-forward.
          {
            action: "click",
            selector: OBJECT,
            skipSettleBefore: true,
            requireMotionActive: true,
            expect: {
              pose: "held-closed",
              stage: "idle",
              ...counts(1, 0, 1),
              storedDayU: true,
              storedDayO: false,
            },
            screenshot: true,
          },
          {
            action: "reload",
            expect: {
              pose: "date-preview",
              panel: null,
              gapCount: 0,
              closedSlot: true,
              routeDay: true,
              ...counts(1, 0, 0),
            },
            screenshot: true,
          },
          {
            action: "navigate",
            hash: "#calendar",
            expect: { pose: "collection", ...counts(1, 0, 0) },
          },
          { action: "inspect", selector: SLOT, quietStates: true },
          {
            action: "click",
            selector: PICKUP,
            expect: { pose: "held-closed", ...held, ...counts(1, 0, 0) },
          },
          // Left is left alone: no settling touch, swipe, or reveal shortcut before O.
          {
            action: "click",
            selector: OBJECT,
            observeMotion: "opening",
            readingGeometry: true,
            expect: {
              pose: "inside",
              panel: "left",
              stage: "idle",
              ...counts(1, 1, 1),
              storedDayO: true,
            },
            visible: [LEFT],
            controls: [RETURN, '[data-readable="listen"]'],
            screenshot: true,
          },
          { action: "check", expect: { panel: "left", ...counts(1, 1, 1) } },
          {
            action: "click",
            selector: RETURN,
            observeMotion: "left",
            returnGeometry: true,
            expect: { pose: "collection", routeCalendar: true, gapCount: 0, ...counts(1, 1, 1) },
            screenshot: true,
          },
          { action: "click", selector: PICKUP, expect: { pose: "held-closed", ...held } },
          {
            action: "click",
            selector: OBJECT,
            expect: { pose: "inside", panel: "left", ...counts(1, 1, 1) },
          },
          {
            action: "swipe",
            selector: LEFT,
            direction: "left",
            expect: { panel: "right", ...counts(1, 1, 1) },
            visible: [RIGHT],
            readingGeometry: true,
            screenshot: true,
          },
          {
            action: "click",
            selector: RETURN,
            observeMotion: "right",
            returnGeometry: true,
            expect: { pose: "collection", routeCalendar: true, gapCount: 0, ...counts(1, 1, 1) },
            screenshot: true,
          },
          {
            action: "navigate",
            hash: `#day/${DAY}`,
            expect: { pose: "inside", panel: "left", ...counts(1, 1, 1) },
          },
          {
            action: "reload",
            expect: { pose: "inside", panel: "left", ...counts(1, 1, 0) },
            screenshot: true,
          },
          {
            action: "rotate",
            expect: { pose: "inside", panel: "left", ...counts(1, 1, 0) },
            visible: [LEFT],
            controls: [RETURN],
            screenshot: true,
          },
          { action: "click", selector: RETURN, expect: { pose: "collection", ...counts(1, 1, 0) } },
          {
            action: "inspect",
            selector: '[data-record-slot="2026-12-04"]',
            expect: { stage: "unavailable", ...counts(1, 1, 0) },
            controls: ['[data-record-slot="2026-12-04"] .record-scene__pickup'],
            quietStates: true,
            screenshot: true,
          },
        ],
      },
    ],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 2)
      throw Object.assign(new Error("arguments"), { category: "invalid-cli-arguments" });
    const report = await verifyScene(productionPlan());
    // Explicit allowlist: never print arbitrary browser/protocol errors or probe values.
    console.log(
      JSON.stringify(
        {
          kind: report.kind,
          pass: report.pass,
          evidenceDirectory: report.evidenceDirectory,
          scenarios: report.results.map((result) => ({
            size: result.size,
            checks: result.checks.length,
            diagnostics: {
              consoleErrors: result.counts.consoleErrors,
              consoleWarnings: result.counts.consoleWarnings,
              exceptions: result.counts.exceptions,
              typeErrors: result.counts.typeErrors,
              referenceErrors: result.counts.referenceErrors,
              resizeObserverWarnings: result.counts.resizeObserverWarnings,
              reactWarnings: result.counts.reactWarnings,
              otherWarnings: result.counts.otherWarnings,
              hmrUpdates: result.counts.hmrUpdates,
              hmrReloads: result.counts.hmrReloads,
            },
            failures: result.checks
              .filter((check) => !check.pass)
              .map((check) => ({ step: check.step, category: check.category })),
          })),
        },
        null,
        2,
      ),
    );
    process.exitCode = report.pass ? 0 : 1;
  } catch (error) {
    console.log(
      JSON.stringify({
        kind: "synthetic-production-route-chromium-only",
        pass: false,
        ...safeError(error, "cli"),
      }),
    );
    process.exitCode = 2;
  }
}
