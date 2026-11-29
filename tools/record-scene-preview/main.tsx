import { StrictMode, useCallback, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import type { PresentationCandidate, RecordMilestone } from "../../src/app/record-handling";
import { RecordInsidePanel, type RecordInsidePanelProps } from "../../src/components/RecordInside";
import { RecordScene } from "../../src/components/RecordScene";
import { validateEdition } from "../../src/domain/edition";
import { mergeProgress } from "../../src/domain/progress";
import { createRecordOpeningFixture } from "../../tests/fixtures/record-opening";
import "../../src/styles/calendar.css";

const fixture = createRecordOpeningFixture();
const validation = validateEdition(fixture.edition);
if (!validation.ok) throw new Error("Synthetic preview fixture is invalid.");
const edition = validation.edition;

// Deliberately invalid image data exercises the real image-error fallback without a request.
const failedArtwork = "data:image/png;base64,not-an-image";
const wideArtwork = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><rect width="900" height="600" fill="#e5c999"/><rect x="20" y="20" width="860" height="560" fill="none" stroke="#563c2e" stroke-width="12"/><circle cx="450" cy="300" r="180" fill="#a93724"/><circle cx="450" cy="300" r="45" fill="#e5c999"/></svg>',
)}`;

function previewArtworkUrl(file: string): string | undefined {
  if (file === "synthetic-pending.svg") return "/tools/record-scene-preview/synthetic-pending.svg";
  if (file === "synthetic-failed.svg") return failedArtwork;
  if (file === "synthetic-wide.svg") return wideArtwork;
  // Unresolved artwork deliberately leaves the usable generic cover in place.
  return undefined;
}

const scenarios = {
  normal: "Normal journey",
  "fail-unwrap": "Fail closed-cover preparation · no new U",
  "fail-open": "Fail inside preparation · retain U, no new O",
  "wait-unwrap": "Delay closed-cover preparation · interrupt by returning",
  "wait-open": "Delay inside preparation · interrupt by returning",
  "missing-right": "Incomplete right panel · no new O",
  "throw-right": "Right-panel render error · no new O",
} as const;
type Scenario = keyof typeof scenarios;

function incompletePanel(props: RecordInsidePanelProps) {
  return props.panel === "right" ? null : <RecordInsidePanel {...props} />;
}

function failingPanel(props: RecordInsidePanelProps) {
  if (props.panel === "right") throw new Error("Synthetic right-panel render failure.");
  return <RecordInsidePanel {...props} />;
}

function Preview() {
  const [revision, setRevision] = useState(0);
  const [progress, setProgress] = useState(() => mergeProgress(edition, fixture.progress));
  const [scenario, setScenario] = useState<Scenario>("normal");
  const [today, setToday] = useState("2026-12-24");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [browseDate, setBrowseDate] = useState(fixture.dates.longText);
  const deferred = useRef<Array<() => void>>([]);
  const [pendingCount, setPendingCount] = useState(0);

  const completePreparations = useCallback(() => {
    const pending = deferred.current.splice(0);
    for (const complete of pending) complete();
    setPendingCount(0);
  }, []);

  const reset = () => {
    completePreparations();
    setProgress(mergeProgress(edition, fixture.progress));
    setRevision((current) => current + 1);
  };

  const onMilestone = useCallback((milestone: RecordMilestone) => {
    if (milestone.editionId !== edition.id) return;
    setProgress((current) =>
      mergeProgress(edition, current, {
        editionId: edition.id,
        unwrapped: new Set([milestone.date]),
        opened: new Set(milestone.operation === "open" ? [milestone.date] : []),
      }),
    );
  }, []);

  const preparePresentation = useCallback(
    (candidate: PresentationCandidate) => {
      if (scenario === `fail-${candidate.operation}`) {
        throw new Error("Synthetic presentation preparation failure.");
      }
      if (scenario === `wait-${candidate.operation}`) {
        // Intentionally resolves even after cancellation to exercise the scene's stale-work guard.
        return new Promise<void>((resolve) => {
          deferred.current.push(resolve);
          setPendingCount(deferred.current.length);
        });
      }
    },
    [scenario],
  );

  return (
    <>
      <header className="preview-controls">
        <h1>Record scene · synthetic preview</h1>
        <p>Development-only T020 demonstration · {edition.year} · no saved browser progress.</p>
        <details>
          <summary>Review route and fixture guide</summary>
          <p>
            Scroll the collection, tap a record to pick it up, then use separate fresh taps to
            unwrap and open. Swipe across the writing to change panels; tap outside to put it back.
            Try a fresh action during motion and pause in each held state.
          </p>
          <ul>
            <li>01 wrapped; 02 previously unwrapped; 03 previously opened; 04 empty.</li>
            <li>05 note only; 06 trivia only; 07 long text; 08 unbroken text.</li>
            <li>09 song; 10 album; 11 live performance; 12 custom-labelled other.</li>
            <li>
              13 absent artwork; 14 local artwork; 15 failed image; 16 wide synthetic artwork.
            </li>
          </ul>
          <p>Listen uses a synthetic example.com destination and requires an explicit tap.</p>
        </details>
        <details>
          <summary>Review-only scenarios</summary>
          <label>
            Presentation scenario (starts a new synthetic visit)
            <select
              value={scenario}
              onChange={(event) => {
                setScenario(event.target.value as Scenario);
                reset();
              }}
            >
              {Object.entries(scenarios).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Synthetic local date (retains this visit's milestones)
            <select value={today} onChange={(event) => setToday(event.target.value)}>
              <option value="2026-12-24">December 24 · all dates released</option>
              <option value="2026-12-01">
                December 1 · future dates and retained-cover rollback
              </option>
              <option value="2026-11-30">November 30 · before release</option>
            </select>
          </label>
          <label>
            Motion
            <select
              value={reducedMotion ? "reduce" : "system"}
              onChange={(event) => setReducedMotion(event.target.value === "reduce")}
            >
              <option value="system">Follow device preference</option>
              <option value="reduce">Request reduced motion</option>
            </select>
          </label>
          <label>
            Browse a fixture (scroll only)
            <select value={browseDate} onChange={(event) => setBrowseDate(event.target.value)}>
              {Object.entries(fixture.dates).map(([label, date]) => (
                <option key={date} value={date}>
                  {date.slice(8)} · {label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              document
                .querySelector<HTMLElement>(`[data-record-slot="${browseDate}"]`)
                ?.scrollIntoView({ block: "center", behavior: "instant" });
            }}
          >
            Browse selected date
          </button>
          <p>
            For delayed preparation, attempt the action, return outside, then complete the queued
            work here. A late completion must not add a milestone or reopen the record. Incomplete
            or failed inside preparation must retain unwrapping without earning opening.
          </p>
          <button type="button" disabled={!pendingCount} onClick={completePreparations}>
            Complete queued preparations ({pendingCount})
          </button>
          <p role="status">
            Visit progress · unwrapped: {progress.unwrapped.size} · opened: {progress.opened.size}
          </p>
          <p>
            Seeded dates: unwrapped 02/03, opened 03. Choose Normal journey to recover from an
            injected failure and start again. Reset retains the selected scenario, date and motion
            preference.
          </p>
        </details>
        <button type="button" onClick={reset}>
          Reset synthetic visit
        </button>
      </header>
      <main
        id="record-scene-preview"
        data-preview-ready="true"
        data-preview-scenario={scenario}
        data-preview-unwrapped={progress.unwrapped.size}
        data-preview-opened={progress.opened.size}
      >
        <RecordScene
          key={revision}
          edition={edition}
          today={today}
          progress={progress}
          onMilestone={onMilestone}
          artworkUrl={previewArtworkUrl}
          reducedMotion={reducedMotion ? true : undefined}
          preparePresentation={preparePresentation}
          renderPanel={
            scenario === "missing-right"
              ? incompletePanel
              : scenario === "throw-right"
                ? failingPanel
                : undefined
          }
        />
      </main>
    </>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Preview />
    </StrictMode>,
  );
}
