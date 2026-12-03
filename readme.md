# Advent calendar

A frontend-only music advent calendar for the intended visitor's iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari. One edition has 25 December doors, intentional musical discoveries, device-local date unlocking, unrestricted catch-up, and silent best-effort saved progress. Listening uses an explicit external link; there is no autoplay.

**Status: existing Spec Kit acceptance is CLOSED by scoped evidence and owner waivers.** Features 001–003 and S01–S03 have no outstanding acceptance gate. The owner permanently waived remaining phone evidence under constitution 4.0.0: **do not ask for phone observations, measurements, recordings, console or lifecycle checks**. T051 remains administratively closed and technically incomplete; its former release blockers are now waived, not passed. T050/feature-003 acceptance and historical failures remain intact. See [final closure and next code workflow](specs/acceptance-closure.md) and the [attributed matrix](specs/002-physical-record-opening/implementation-evidence.md#t054t055-reconciliation-checkpoint--2026-11-30). Production remains handoff-attributed to `8f01a1c`; local continuity is not deployed-asset identity. This documentation closure is authorized for commit, not push/deployment. Proceed next with bounded owner-requested code iterations and normal automated checks.

The owner selected the edition identity in `src/content/edition.json` and accepted the existing data model on 2026-11-23. On 2026-11-30 the owner explicitly approved the edition at `3db81fb`: its curated selections, every intentional empty date, and each new/changed listening destination after following it and confirming the intended selection. That approval does not cover subsequent content changes; the newly added December 25 is an empty placeholder. The [safe date/status approval and inherited-gate reconciliation](specs/002-physical-record-opening/implementation-evidence.md#t054-publication-decision-and-inherited-gates) supersede the earlier unapproved-example status. The owner separately waived the inherited in-season normal-mode first-use observation, not the constitution's phone release requirements.

For edition link examples and native-app handoff behavior, see [YouTube and Spotify sources](docs/listening-sources.md).

## Development

Work directly on `main`. Use nvm and the standalone global Vite+ CLI with the existing npm lockfile. In **every new shell**, select and verify the exact `.nvmrc` version before running project commands:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
node --version
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
```

The current pin is **24.22.3**. If absent, run `nvm install "$(cat .nvmrc)"` and repeat the preamble. `.nvmrc` and npm engine checks do not automatically select Node. Keep `.nvmrc`, package engines, and the lockfile aligned on deliberate upgrades; retain the owner's Node manager and global defaults.

After selection in that shell:

```bash
vp pm ci      # Clean install from package-lock.json
vp dev        # Owner starts this in a visible terminal
```

The stack is React, strict TypeScript, Vite+ 1.6.0, Tailwind 3.4, PostCSS, and Autoprefixer. Source-owned components and shared styles provide the controls. The standalone `vp` delegates to the pinned project toolchain. Run all automated gates before accepting changes:

```bash
vp fmt --check # Non-mutating format validation; vp fmt applies formatting
vp check      # Formatting, type-aware lint, and strict types
vp test run   # Deterministic unit/integration and isolated publication tests
vp build      # Validate edition/artwork and generate dist/
```

The `npm run check`, `npm run test`, and `npm run build` aliases invoke the same gates. Strict checking includes app code, tests, tooling, and Vite/Tailwind configuration. Tests use synthetic content and controlled dates/storage; they never depend on live listening services. See the [validation guide](specs/001-music-advent-calendar/quickstart.md).

### VS Code formatting

`vp fmt` uses **Oxfmt**, supplied by the pinned Vite+ dependency (currently Oxfmt **0.78.0** with Vite+ **1.6.0**). The `fmt` block in `vite.config.ts` sets `objectWrap: "collapse"` for `**/*.json` only: objects collapse to one line when they fit. The frozen SC-005 performance fixture is excluded to preserve its recorded bytes. Other file types retain Oxfmt's defaults. Keep custom options in that block rather than a separate Prettier/Oxfmt configuration. JSON, JSONC, and JSON5 are supported; the collapse override applies to JSON, including `src/content/edition.json`.

Install the recommended [Oxc extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode), identifier **`oxc.oxc-vscode`**. In VS Code Quick Open (`Ctrl+P`, or `Cmd+P` on macOS), run:

```text
ext install oxc.oxc-vscode
```

For a Remote SSH, WSL, or container workspace, install it in that workspace's extension host when VS Code offers **Install in …**. Run `vp pm ci` after the Node selection preamble so the local toolchain is available. Current Oxc versions detect Vite+ and use its local formatter and configuration; no separate formatter dependency is needed.

The shared `.vscode/settings.json` selects Oxc as the project default, enables whole-file format on save, and includes individual language overrides for JSON and the other project file types. Those overrides prevent user-level language-specific defaults (for example, Prettier for JSON) from taking precedence. `.vscode/extensions.json` recommends the extension; it does not install it automatically.

After installation, open a JSON file and use **Format Document With… → Oxc** to confirm it is available, then save. `vp fmt --check` should agree with the editor. If the formatter is not detected, run **Oxc: Restart oxfmt Server** and inspect **Output → Oxc (Fmt)**. See the official [Vite+ editor setup](https://viteplus.dev/guide/ide-integration) and [formatter guide](https://viteplus.dev/guide/fmt).

## Implemented paths

The integrated [Physical Record Opening feature](specs/002-physical-record-opening/spec.md)
uses native page scrolling to browse dated sleeves and automatically lift a nearby
record. One eligible sleeve tap picks it up; a fresh held-record tap unwraps it,
and a separate fresh cover tap opens it. Pickup alone reveals no new artwork or
details and earns no progress. Wrapped and closed holds last until further input.
Previously unwrapped records show their current supplied cover or fallback.
When artwork is loading, unwrap and previously unwrapped pickup animations wait for
the image; opening and return remain usable, and a failed image uses the fallback.

Opening presents the left inside (title, creator and type); swipe left to the right
inside (all trivia/notes), and right to return left. Both panels support vertical
reading and explicit **YouTube / Spotify source icons**, without autoplay. Tap outside to gather and return
to the selected dated holder. Fresh reading input settles decorative opening or
panel travel immediately; return remains usable during motion. A new pickup starts
wrapped or closed and a fresh opening starts left. **Help** retains the calendar explanation.

`#calendar` returns to the collection; `#day/YYYY-MM-DD` identifies a date without
granting reveal permission. Cold links/reload/Back/Forward restore retained opened
content directly to left reading. Wrapped or unwrapped-only dates restore safe
inspection with explicit pickup; unwrapped-only history after clock rollback permits
cover/pickup but not first opening before release. Invalid/unknown dates offer return
only. Released empty dates can be picked up; trying to unwrap keeps the gift wrapped
and gently invites a later visit, without a retry button or earned progress.

`specs/001-music-advent-calendar/` owns the inherited foundation; its
[first record-box iteration](specs/001-music-advent-calendar/record-box-ui.md) and two
`record-object-*` drafts are historical. Feature 002 owns the current specification,
contracts and implementation tasks. T021's scoped owner review and T022–T027/F1–F4
integration are complete; the [US3 checkpoint](specs/002-physical-record-opening/implementation-evidence.md#resumed-us3-verification-and-evidence-reconciliation--2026-11-29)
records all three completed stories. Production/browser/phone release gates remain.

### Production phone-test mode

Open `/?mode=test` at the deployed app root, or `/subdirectory/?mode=test` when
hosted below a path. This uses the real loaded edition with every date eligible,
fresh in-memory progress on each document load, and the usual pickup, unwrap and
opening stages. Same-visit progress is retained; normal saved progress is untouched.
The owner explicitly approved exposing supplied future content through this public
query mode. See [phone-test instructions and verification status](docs/phone-test-mode.md).
Phone-test mode does not verify normal-mode persistence/date behavior; remaining phone evidence is now waived under the closure above.

### Real-component preview and implementation evidence

On the owner's existing `vp dev` server, open `/tools/record-scene-preview/` for the
[synthetic real-component preview](tools/record-scene-preview/README.md). It uses the
shared `RecordScene` and synthetic scenarios for wrapped/unwrapped/opened history,
long text, artwork and readiness failures. It requires Vite (not direct file opening)
and is development-only, outside the production build. Open `/` for the integrated
app. Standalone material/pickup studies below remain design references.

**Historical US3 checkpoint:** current synthetic artifact results are linked above.
The completed US3 checkpoint reports **700 tests / 25 files**, build **46 modules**,
formatting **384 files** and static checking **82 files / 0 errors / 1 inherited
marker warning**, under Node **24.22.3**. These are coordinator-reported prior
checkpoint results, not new T048 runs. Browser evidence reports **674 passing checks /
21 scenario executions across focused runs**: **488 / 19 reused pre-CSS** and
**186 / 2 fresh affected long-reading** checks after the short-landscape correction.
They are not a combined campaign or production/physical-phone acceptance. Reused
counts and network outcomes retain browser-writer attribution where older summaries
omit them. Historical precommit/then-uncommitted results retain their tested-tree
attribution; committing work did not rerun checks. See the linked evidence for exact
results, retained failures and limitations.

### Current design review and handoff

The following dated study decisions retain their historical scope. Current integrated
US1–US3 completion is recorded above; earlier mentions of pending T020/T021 do not
reopen those completed gates. Feature 003's waiver remains permanent, while S02 and
production/release requirements remain separate.

The owner reviews the [live record-material study](tools/record-material-study/README.md#current-handoff)
directly. Open `tools/record-material-study/index.html` in a browser, or use
`/tools/record-material-study/` on the owner's existing dev server. Its README is
the current handoff for R3.C8's optional swipe over the owner-accepted R3.C6/R3.C7 baseline, repository evidence and remaining
questions. The [geometry-first brief](specs/002-physical-record-opening/design/3d-study-brief.md)
connects the exploration to feature requirements and acceptance gates.

**Current review: [S03.4 staged pickup and reverse return](tools/record-pickup-study/README.md)**.
**Feature 003 acceptance is COMPLETE — 2026-11-29.** The owner durably waives the
remaining T036 / QR-001 / SC-005 phone evidence requirement; phases 4/5 are closed.
**T035 integrated verification/evidence reconciliation is complete**.
[Completion and outcomes](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
T036 is now an [owner-reported full V7 phone pass](tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md),
with unknown installed-version, viewport/zoom and console facts left unrecorded.
T037's [formal review record](tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md)
maps existing acceptance and confirmed Photo 1 normal-speed review. The owner now
explicitly retires Photo 2's live option; delivery/checks pass and **T037 is complete**.
[Current scope](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29).
[T038–T040 are complete](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#owner-waiver-and-current-continuation--2026-11-29):
no tuning needed, evidence reuse and phase-exit reconciliation. No further feature 003
phone follow-up is required. Next: separately authorized feature 002 work; its
real-scene, separate S02 and production/release gates retain their status.
Open `tools/record-pickup-study/index.html` directly or `/tools/record-pickup-study/`
on the owner's existing server. Feature 003 replaces the blurred record-shop backdrop
with a registered player and selected **Photo 1** plus **Inspect full turn**
manual steps. Photo 2 originals/prepared assets and historical comparison evidence remain preserved.
Native scrolling now turns the record/rim together; pickup/reading/return,
preferences, lifecycle and zoom preserve the pose. Framing enlarges the registered
assembly 25%. The selected V3 rim has owner acceptance
with documented repair tradeoffs. The owner authorized closer framing and T021–T034
with required checks, then a stop for review. The owner accepted the closer framing
on 2026-11-29 and subsequently accepted the rotation speed. After a slight blur trial,
the owner requested removing the blur and **approved the design's reflections**.
The unfiltered scene is restored, and **Photo 1 is approved as the final source choice**.
The owner has now **closed background design review**, accepting the current result
with no further adjustment requested. **S03.4 `staged-r1` handling is also implemented
and owner-accepted as reviewed**, including positioned unveiled extraction before
centering/veil, gather-first reverse return and compact browsing. [Latest acceptance
and handoff](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
The current quiet/swipe UI, collection and full standalone inherited journey are
design-accepted; [T037's formal record](tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md)
maps that acceptance. Full V7 has an owner-reported pass; remaining feature 003 phone
evidence is waived, with unknown facts unrecorded. The ten reference album
covers, floating dated sleeves, automatic lift, direct pickup/outside return and
accepted unwrap/fold/reading remain study fixtures. Follow the
[current evidence and review](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md)
for feature 003's completed T034 scope, narrow S03.4 delivery and attributed decisions.
T038–T040 reconcile completed tasks and the owner-waiver phase closure; T037 is
complete in the linked formal record. T035 is complete as recorded above. Feature 002's
real-scene complete-journey gates remain separate.

**Latest study input revision:** separately authorized `tap-r1` implements direct
held-record taps to unwrap, then open the revealed closed cover, with no dedicated
unwrap/open buttons. [Delivery and verification](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-delivery--2026-11-29).
Its delivery-time pending review is superseded by the combined UI acceptance below;
accepted background/staged handling and separate feature 002/S02/production gates retain their status.
The later `close-r1` also removes Close sleeve: outside tap gathers and returns,
with no separate close-and-hold action. [Follow-up delivery and verification](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#close-sleeve-removal-delivery--2026-11-29).
Latest **`skip-r1`** removes pickup-only animation interruption buttons (See cover
now, Read left/right now). Ordinary input still supersedes decoration immediately;
the material lab retains its controls. [Current delivery and owner-review scope](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#animation-skip-removal--2026-11-29).
The owner subsequently states **"the simplified ui is good enough"**, accepting
delivered `tap-r1` / `close-r1` / `skip-r1` as reviewed, with no further UI adjustment
requested. [Scoped acceptance and next review](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
That earlier checkpoint's remaining design review is superseded by the three-area
acceptance below. Later T035/T037 and owner-reported T036 outcomes are recorded above;
the later owner waiver closes feature 003 acceptance, while separate integration/release gates remain pending.

**Latest `quiet-r1` presentation cleanup:** the owner subsequently requests removal
of transient pickup banners and redundant held-view state/side/gesture/return explanations.
The narrow revision is delivered with passing affected browser checks; repository/document
gates were pending at that checkpoint, superseded by the passing swipe-r1 gates below.
Owner review was pending at delivery and is superseded by the later acceptance below.
Actual album/artist/reading content, labelled functional controls and
immediate fresh taps/outside return remain. [Current direction and scope](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-intake-and-authorization--2026-11-29).
The prior UI acceptance applies to the pre-quiet baseline; staging/background remain accepted.
[Delivery and actual evidence](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-delivery--2026-11-29).

**Latest `swipe-r1`:** the owner then requests removing See both halves and both
View left/right buttons, using swipes alone. Affected/inherited/material browser checks
and repository/document gates pass; the current design is now owner-accepted. Actual
content, disabled Listen/study controls, native gesture protections and immediate
reading-touch settling/outside return remain. Independent material controls are retained.
[Current scope](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-panel-direction--2026-11-29).
Quiet-r1 checks and earlier acceptance retain their pre-swipe attribution.
[Actual delivery evidence](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).

**Latest owner acceptance — 2026-11-29:** “you can validate all 3 already”, clarified
by **“Accept all three designs”**, accepts the current standalone quiet/swipe UI,
collection presentation and full inherited journey as reviewed. No adjustment is
requested and no environment/device outcome was supplied. [Attribution and remaining scope](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
That acceptance alone authorized no task execution, implementation, phone work,
integration or Git mutation. The subsequent historical task-by-task instruction began
with [T035 evidence reconciliation/integrated checks](tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-task-by-task-execution--2026-11-29);
the current owner waiver supersedes its remaining feature 003 phone-evidence obligation.

As of 2026-11-27, routine design iterations use concise repository decisions and
evidence, without Penpot connection, uploads, boards, audits or exports. The
[native archive](design/archive/README.md) and
[historical Penpot record](specs/002-physical-record-opening/design/penpot.md) remain
optional references for earlier explorations. The standalone study is not production
integration or completion of the formal integrated, real-scene and device gates.

The owner accepted the existing material/reading/unwrap/fold/handling on 2026-11-27;
keep paper exit and opening pacing. [Future study briefs](specs/002-physical-record-opening/design/study-follow-ups.md)
record accepted S01 panel travel, S02 optional swipe design owner-approved on 2026-11-28
(physical Safari verification pending), and S03.4's current quiet/swipe UI, collection
and full standalone journey accepted as reviewed. T035/T037 integrated records are
complete; T036's owner-reported full V7 pass is preserved and its remaining feature 003
evidence requirement is waived. S02's separate physical Safari gate remains pending.
R3.C7's new motion and physical iPhone Safari study verification are owner-approved on
2026-11-27; [approval attribution](tools/record-material-study/evidence/r3-c7/README.md#owner-approval--2026-11-27)
distinguishes owner confirmation from agent-run checks and unsupplied device measurements.
Formal performance acceptance is retired; [current acceptance scope](specs/acceptance-scope.md)
defines the confirmed phone/browser and remaining functional/device requirements.

| Path                                                   | Responsibility                                                                                 |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `src/content/edition.json`, `src/content/artwork/`     | Single active owner-maintained edition and optional local images                               |
| `src/domain/`                                          | Edition/date capabilities and validated two-milestone progress                                 |
| `src/browser/`                                         | Build-pinned loading, clock/navigation/storage and `useRecordSceneMotion.ts` geometry/recovery |
| `src/app/`                                             | `useCalendarSession.ts` authorization/readiness and `record-handling.ts` semantic state        |
| `src/components/`, `src/styles/calendar.css`           | Shared `RecordScene`, `RecordJacket`, `RecordCover`, `RecordInside`, touch controls and styles |
| `tools/record-scene-preview/`                          | Development-only synthetic real-component demonstration and attributed browser evidence        |
| `tooling/validate-edition-plugin.ts`                   | Publication validation through the normal Vite build                                           |
| `tests/unit/`, `tests/integration/`, `tests/fixtures/` | Deterministic behavior, publication checks, and synthetic fixtures                             |

## Content authoring and continuity

The current [data model](specs/001-music-advent-calendar/data-model.md) and [edition contract](specs/001-music-advent-calendar/contracts/edition-content.md) are accepted for content authoring. The owner withdrew the proposed refinement in [the specification clarification](specs/001-music-advent-calendar/spec.md#session-2026-11-23); production content can use the existing shape.

- Keep the edition `id` and `year` stable for its lifetime. Keep every December 1–25 date present exactly once. A different edition/year uses a new ID and separate progress.
- Each `discovery` is either explicitly `null` or complete: title, creator, supported type, `sources` containing YouTube, Spotify, or both, and nonblank trivia and/or note. `other` requires `typeLabel`. Text is plain text and displayed in full. Null dates are valid, including a deliberately all-empty edition; structural validity alone is not approval. Current empty dates have the dated owner approval above.
- Optional artwork lives directly under `src/content/artwork/`. Name each image with its two-digit day and an underscore, such as `04_anything.png`; the matching discovery uses it automatically, without an `artwork` field. Leave a day without a matching image for the fallback cover. Use only one image per day; duplicate matches for a discovery fail the build. Use an image format supported by the selected phone's Safari; the build checks containment and file signatures, not actual device rendering. Older authored `artwork` fields are still validated at build time but ignored by the app; remove them.
- `vp build` rejects malformed JSON, invalid schedules/discoveries, unknown fields, and invalid artwork. Diagnostics identify safe date/field/error categories without echoing personal prose or destination URLs. Fix all issues and rebuild; never deploy an earlier `dist/` after a failed build.
- Follow every new or changed listening destination yourself and confirm the intended selection before publication. Record confirmation by date/status in implementation evidence, keeping personal prose and full URLs in the content source.
- Adding, editing, deleting (`discovery: null`), or restoring content preserves edition/date identity and both retained unwrapped/opened milestones. Progress contains no content snapshots or build identifiers. Storage failure is silent and keeps current-visit successes usable; reload can lose memory-only progress.

Each document loads a validated, separate hashed JSON asset and retains that snapshot. Initial load retry can request the same build asset. Empty discoveries invite a later visit after an unwrap attempt; a new document loads the current deployment. Retained opened content is directly readable; a first opening still requires intentional actions. An invalid/unknown date link offers only return to the calendar. Artwork is permitted after explicit eligible unwrap intent or retained unwrapped/opened permission, with offscreen collection bytes deferred; image failure preserves text and actions.

Progress now uses `music-advent:progress:v2:<editionId>` with `unwrappedDates` and
`openedDates`; the authored edition schema stays version 1. Successful usable closed
presentation earns unwrapped; readable left plus complete reachable right earns opened,
without requiring a right-panel visit, artwork load or animation timer. Opened implies
unwrapped, never the reverse. Restore independently imports valid v1 opened history into
both milestones and merges v2 plus visit memory without writing. The next new milestone
writes the normalized union to v2, leaving v1 intact. Older builds cannot read v2-only
progress; there is no dual-write/downgrade synchronization. See the
[migration and failure rules](specs/002-physical-record-opening/quickstart.md#two-milestone-storage-and-migration).

## Automated releases

On a push to `main`, the **CI** workflow uses Release Drafter to create or update the next draft independently of checks and the build. Drafting runs alongside the build, so failed checks still leave a draft representing the pushed commit. Deployment requires both jobs to succeed. The draft collects merged pull requests and individual commits since the previous published release; commits associated with a pull request are omitted to avoid duplicate entries. The first release establishes the baseline for subsequent changelogs.

`.github/release-drafter.yml` enables `include-commits` and formats both kinds of change with a title, linked PR number or short commit SHA, and authors, newest first. The release name and tag use the next patch version (`vX.Y.Z`). After the deployment script confirms it uploaded `index.html`, CI publishes that exact draft by its release ID. Both drafting and publication target the run's commit SHA. Failed deployments and outdated runs that skip publication leave the release in draft; the next successful deployment updates and publishes it.

The action is pinned to commit `18706c7461eca02b589258398f335d281e164c44` from upstream [`main`](https://github.com/release-drafter/release-drafter/tree/main). This is unreleased v8 code with individual-commit support and the `$CHANGE_*` template variables; the latest published release, v7.11.0, does not support this configuration. When updating the pin, retain that support. The draft job uses the built-in GitHub token with `contents: write` and `pull-requests: read` permissions; deployment needs `contents: write` to publish. Entire `main` workflows share the `production-deploy` concurrency lock so concurrent pushes cannot overwrite a draft during deployment. A newer push waits for the active run before updating the draft; GitHub keeps only the latest pending run. Pull request builds do not draft or publish releases.

## CI and deployment

GitHub Actions runs the app checks, build, and offline Terraform/deployment tests on pull requests and pushes to `main`. After a successful `main` build, it applies the AWS Terraform configuration and publishes that run's **`advent-calendar-dist`** artifact. Deployments are serialized; a run checks that its commit is still the tip of `main` before publishing. The artifact is also retained for 30 days. Keep the CI Vite+ version aligned with the project pin.

AWS hosting is a **public** custom-domain site: Route 53 DNS and an ACM certificate point to CloudFront, which reads a private S3 bucket. HTTPS is required. Anyone with the URL can view the site and bundled content. The existing home-Wi-Fi deployment and its [Ansible procedure](../debugged-cloud/README.md) remain separate. Current content is owner-approved; remaining phone evidence is waived, not verified.

### AWS setup

Prerequisites: Terraform 1.10.5, AWS CLI, `jq` for deployment-script tests, an AWS account, and an existing **public Route 53 hosted zone** for an already registered domain. The configuration creates DNS records and a certificate; it does not register or purchase a domain. Choose a website name in that zone and two different globally unique S3 bucket names. ACM uses `us-east-1` for the CloudFront certificate; the site and state buckets use your chosen AWS region. AWS resources incur charges; review current CloudFront, S3, and Route 53 pricing before applying.

Use the same Terraform version locally and in CI: a newer local version can write state that the older CI version cannot read. Upgrade them together rather than changing your global Terraform installation automatically.

Use a hostname without existing conflicting DNS records. Terraform does not automatically take over existing website or certificate-validation records; review and import existing resources deliberately before applying. The public domain must delegate DNS to the selected hosted zone for certificate validation to succeed.

Use an AWS IAM principal authorized to manage the site and state buckets, CloudFront, ACM certificates in `us-east-1`, and records in the selected Route 53 zone. The GitHub key must also be able to read/write the state object and create/delete its S3 lock file. Restrict its permissions to what you can; automatic Terraform applies have broader privileges than a site-only upload. Do not use root credentials. A change to `main` can alter or remove infrastructure, so protect `main` and limit repository and secret access. Long-lived access keys carry additional risk; rotate them and revoke them if exposed. Never paste them into chat or put them in Terraform variables, state, or Git.

1. Configure local AWS credentials outside this repository and select the intended profile with `AWS_PROFILE` if needed. If you use `aws login`, set up the separate process profile described below. Verify the intended account with `aws sts get-caller-identity`. Install Terraform 1.10.5 and AWS CLI locally.
2. Copy `infra/bootstrap/terraform.tfvars.example` to `infra/bootstrap/terraform.tfvars` and set your region and **state** bucket name. These `tfvars` files are Terraform's values files; they are ignored by Git. Run:

   ```bash
   terraform -chdir=infra/bootstrap init
   terraform -chdir=infra/bootstrap plan
   terraform -chdir=infra/bootstrap apply
   ```

   This one-time bootstrap creates a private, encrypted, versioned state bucket. Its own state is local in `infra/bootstrap/terraform.tfstate`: back it up securely outside the checkout, and retain the backup and values file. Do not delete the state bucket or lose this bootstrap state. Terraform's `prevent_destroy` helps prevent accidental bucket removal, but does not replace backups or account access controls.

3. Copy `infra/terraform.tfvars.example` to `infra/terraform.tfvars`. Set the same region, your website domain, the **hosted-zone ID** (the final part of its ARN, without `/hostedzone/`), and the separate **site** bucket name. Both bucket names must be globally unique.
4. Copy `infra/backend.s3.tfbackend.example` to `infra/backend.s3.tfbackend` and set the same state bucket name and region used in step 2. Keep the state key unless you deliberately migrate the backend. Encryption and state locking are enabled in the Terraform configuration. The backend file is ignored by Git; do not put credentials in it. Initialize the shared backend and inspect the site plan:

   ```bash
   terraform -chdir=infra init -backend-config=backend.s3.tfbackend
   terraform -chdir=infra plan
   ```

   Local `terraform -chdir=infra apply` is optional; GitHub applies the same configuration on successful `main` pushes. Local and GitHub runs must use the **same backend values**. State locking prevents simultaneous applies. The state bucket and backend region/key must remain stable. To move existing state, back it up and use `terraform -chdir=infra init -migrate-state -backend-config=backend.s3.tfbackend`, with access to both old and new backends; review Terraform's migration prompt.

5. In GitHub **Settings → Secrets and variables → Actions → Secrets**, add these repository secrets before pushing the deployment workflow:

   | Secret                                       | Value                                                                  |
   | -------------------------------------------- | ---------------------------------------------------------------------- |
   | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Long-lived IAM access key pair for the authorized deployment principal |
   | `AWS_REGION`                                 | Region of the state and site buckets                                   |
   | `TF_STATE_BUCKET`                            | State bucket from `infra/backend.s3.tfbackend`                         |
   | `TF_STATE_KEY`                               | State key from `infra/backend.s3.tfbackend`                            |
   | `DOMAIN_NAME`                                | Website domain from `infra/terraform.tfvars`                           |
   | `HOSTED_ZONE_ID`                             | Public Route 53 hosted-zone ID from `infra/terraform.tfvars`           |
   | `SITE_BUCKET_NAME`                           | Site bucket name from `infra/terraform.tfvars`                         |

   Create the access key outside Terraform so its secret is not recorded in state. Set secrets directly in GitHub, not in this repository or conversation. CI constructs a temporary backend file from `TF_STATE_BUCKET`, `AWS_REGION`, and `TF_STATE_KEY`, then removes it after deployment. Each must match the corresponding value in your local backend file; `TF_BACKEND_CONFIG` is no longer used. Subsequent successful pushes to `main` apply infrastructure changes and deploy automatically. Certificate validation, CloudFront provisioning, and DNS propagation can take time. Confirm the GitHub run succeeds and visit the HTTPS domain.

### Local `aws login` credentials

The pinned AWS provider 5.100.0 cannot directly read credentials from `aws login` profiles. If you use one, create a **separate, unused** profile that obtains its temporary credentials through the AWS CLI. This example uses the `default` login profile; replace `default` if you signed in with another profile:

```bash
aws configure set credential_process 'aws configure export-credentials --profile default --format process' --profile advent-terraform-process
export AWS_PROFILE=advent-terraform-process
aws sts get-caller-identity
```

Confirm the account and identity before running Terraform. The process profile must differ from the login profile to avoid recursion. No keys are stored in the repository or printed by these commands; the login session still needs to be refreshed when it expires. AWS IAM Identity Center (`aws sso login`) profiles use a different credential mechanism and do not need this bridge.

For credential-free local infrastructure checks, with Terraform 1.10.5 installed:

```bash
terraform -chdir=infra fmt -check -recursive
terraform -chdir=infra init -backend=false -lockfile=readonly
terraform -chdir=infra validate
terraform -chdir=infra test
terraform -chdir=infra/bootstrap init -backend=false -lockfile=readonly
terraform -chdir=infra/bootstrap validate
terraform -chdir=infra/bootstrap test
bash tests/deploy.test.sh
```

These mock tests do not create AWS resources or verify IAM, DNS, TLS, or a real deployment. CI uses `-lockfile=readonly` so it cannot change the committed provider lock files; normal local initialization can update them if needed. If Terraform asks to reinitialize the **same** backend after an earlier initialization or offline checks, use `terraform -chdir=infra init -reconfigure -backend-config=backend.s3.tfbackend`. `-reconfigure` forgets the previous local backend configuration; it does not migrate state. If the bucket, region, or key changes, follow the state migration procedure above instead of using it blindly.

When updating the provider version, run `terraform -chdir=infra providers lock -platform=darwin_arm64 -platform=linux_amd64` and repeat with `-chdir=infra/bootstrap`. Commit both lock files so readonly initialization and validation work on the local Mac and Linux CI.

The deployment uploads non-HTML files before switching `index.html` and retains old files rather than deleting them, so already-open builds can still fetch their hashed assets. AWS disables CloudFront caching and asks browsers to revalidate files. Retained files remain publicly retrievable and accumulate in S3; removing sensitive content requires an explicit S3 cleanup and verification. Do not reuse a previously built artifact after a failed build.

Serve the **whole artifact** as static files; no application server or serving-time Node runtime is needed. Publish it as one unit or retain prior hashed assets during replacement. Revalidate HTML normally and allow immutable caching for hashed assets. Serve HTML, JavaScript, CSS, JSON, images, and the manifest with appropriate content types.

The relative Vite base supports a directory URL ending in `/`; redirect its slashless form. Calendar/day navigation uses `#calendar` and `#day/YYYY-MM-DD`, with no per-route server rewrites. Before release, verify the actual production artifact at both root and subdirectory URLs: initial load/reload, JSON and deferred artwork requests, fragments, retry, and complete-artifact replacement. Automated base-aware asset checks do not replace this browser gate. `vp preview` is local rehearsal only; the owner starts it when browser verification is scheduled.

## Safari support and remaining release gates

The target is **iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari
(27.2 release line)**. Check standard **375 × 667 / 667 × 375 CSS layouts at 2×**
and actual visible-controls viewports. The former Safari 15.8+ and first-generation-SE
matrix are retired. Existing conservative `safari15.6`/`ios15.6` build targets remain
implementation settings, not an acceptance obligation. See [acceptance scope](specs/acceptance-scope.md)
for public device references and exact-version recording.

Feature 002's [Phase 6 tasks](specs/002-physical-record-opening/tasks.md#phase-6-polish--cross-cutting-concerns)
separate implementation from release: **T046–T050 are complete; T051 is administratively
closed by owner direction, with technical verification incomplete**. Remaining installed-version,
measurement, console and normal-mode phone gaps remain release blockers in the linked evidence.
T054–T055 retain publication reconciliation and
the final acceptance matrix; T052–T053 performance gates are retired, not passed.

Inherited work remains tracked in [feature 001 Phase 6](specs/001-music-advent-calendar/tasks.md#phase-6-polish--cross-cutting-concerns)
(IDs below belong to feature 001):

- **T039:** curated content, intentional empty-date approval, and listening-destination confirmation before publication; the model-refinement dependency is resolved.
- **T042:** partial owner-operated Chrome evidence at root/subdirectory covers reveal/catch-up, reload/tab closure and visible schedule copy. Full browser closure, boundary/lifecycle, maintenance/retry/failure, and network/deployment checks remain.
- **T043:** touch/readability on the confirmed A2275/iOS 27.2.1 bundled Safari, both target orientations at 2×, actual viewports/zoom, long text, ≥44 × 44 targets, scroll return, rotation, visible controls and real background/resume; record installed versions and outcomes, and inspect schedule wording.
- **T044 — retired 2026-11-27:** the owner removed formal performance budgets, Lighthouse/trace campaigns and calibrated timing. Existing reports remain historical evidence, not a newly passed gate.
- **T045:** the acceptance-to-evidence matrix is complete with explicit blocked gates; update it as additional results arrive.

See [release verification evidence](specs/001-music-advent-calendar/implementation-evidence.md#phase-6--release-verification-t042t045) and the [remaining check run sheet](specs/001-music-advent-calendar/release-checks.md), applying their current-scope notices to historical procedures/results. T039 and T042–T043 remain incomplete. The available iPhone 13, Chromium emulation and jsdom are supplementary to the confirmed phone's acceptance. The app is frontend-only, with no service worker, offline caching, or backend; existing Home Screen metadata does not add installation acceptance to this feature. Future bundled content remains inspectable, and device-clock/progress rules are experience behavior rather than access control.

The approved [calendar specification](specs/001-music-advent-calendar/spec.md), active [physical-record specification](specs/002-physical-record-opening/spec.md), [current acceptance scope](specs/acceptance-scope.md) and constitution govern the feature. Handoffs in `docs/` preserve historical context; their starter/deployment status is outdated.
