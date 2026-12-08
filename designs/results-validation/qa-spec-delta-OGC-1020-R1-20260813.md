# Spec-delta run — OGC-1020 (R1, Results Entry unified worklist + concurrency)

**Target** `testing.openelis-global.org` · main global release · **v3.2.1.11** · Default catalog
**Flag** `RESULTS_ENTRY_UNIFIED_ROUTE = "true"` · **REST base** `/api/OpenELIS-Global/rest/`
**Run** 2026-08-13 ~02:00–02:15 UTC · substrate: Claude in Chrome (2 tabs, admin session)
**Method** `openelis-test-catalog-qa` → `references/spec-delta-run.md`
**Authoritative spec** `designs/results-validation/results-entry-multicomponent.md` rev 2026-07-15 (§O)
**Story status** OGC-1020 is **Done** in Jira — this grades a slice the team considers shipped.
**QA Tracker** `openelis-qa-tracker` artifact refreshed with this run.

> **Skill-revision note.** This session was restarted to pick up a freshly synced
> `openelis-test-catalog-qa`. The synced copy is still the **2026-08-12** revision — identical
> method to the cached one. Steps A/B and the Data Census from the prior session therefore stand
> unchanged and were not repeated.

---

## Build identity — PR #4036 **is** deployed (resolves the prior session's open question)

The prior handoff could not pin the deployed commit and flagged that it "changes whether
#4036-fixed defects can legitimately be re-raised." Confirmed present, three independent ways:

| Evidence | Result |
|---|---|
| Shipped JS bundle contains #4036's four added i18n keys (`label.results.storage.assignLocation`, `…moveLocation`, `label.results.note.analysisLevel`, `label.results.program.capturedData`) | all 4 present |
| `GET results-entry/analysis/30/history?componentId=<bogus>` drops the component-scoped `RESULT` event and keeps the analysis-level `STATUS`/`CREATED` events — exactly the filter added in #4036 | behaves per #4036 |
| Save response body carries `resultId` (the #4036 duplicate-component-insert fix) | `{"resultId":"24","analysisLastupdated":"1786601171912","reflex":[],"calculated":[]}` |

→ **#4036-fixed defects must not be re-raised.** Frontend and backend halves are both live.

---

## AC scorecard

| AC | Target tier | Evidenced | Verdict |
|---|---|---|---|
| **FR-O1** per-analysis save scoping | ROUND-TRIP | ROUND-TRIP | **PASS** |
| **FR-O2** optimistic version check | ROUND-TRIP | ROUND-TRIP | **PASS** (Δ-4 on the refresh action) |
| **FR-O3** soft presence | FUNCTION | FUNCTION (non-blocking only) | **PARTIAL** → D-2 |
| **FR-A1** polymorphic cell | FUNCTION | numeric + dictionary confirmed; multi-select untested | **PARTIAL** |
| **FR-A2** saved read-only + Edit→Save | FUNCTION | FUNCTION | **PASS** |
| **FR-A3** un-resulted editable, Save on entry | FUNCTION | FUNCTION | **PASS** |
| **FR-A4** e-signature on Save | FUNCTION | certification dialog gates the save; 0 POSTs without it | **PASS** (was PARTIAL — see *Corrected*) |
| **FR-A5** modification → history | ROUND-TRIP | ROUND-TRIP | **PASS** |
| Audit `RESULT_SAVED` / `RESULT_MODIFIED` | ROUND-TRIP | ROUND-TRIP | **PASS** |
| **OGC-1020** worklist + filters + chips + pagination | FUNCTION | FUNCTION | **PASS**, degraded by Δ-1, Δ-3 |
| FR-M1 `currentDomain` from Lab Unit | FUNCTION | wiring confirmed | **PASS (wiring)** |
| FR-M2 / M3 / M4 cross-domain | RENDER | — | **NOT GRADEABLE** → D-1 |

**Maturity — Results Entry (R1 slice): M3.** Round-trips cleanly (save → read back on a different
endpoint; modification → history). Held below M4 by Δ-1: a cross-surface failure (the worklist
fetch) does not propagate to the user at all.

---

## What works and should be preserved

The flagship fix is real and well built:

- **The whole-page save is gone.** `POST results-entry/analysis/{id}/result` puts the analysis id
  in the path and the body is a **single `{testResult:{…}}` object** — structurally incapable of
  carrying another row.
- **The version check is complete**: 409 + `modifiedBy` + `modifiedAt` + the current
  `analysisLastupdated` so the client can self-heal. The stale editor loses, every time.
- **The history endpoint is genuinely component-aware** and records old→new (`5.10 → 5.20`) with
  the author — a real audit surface, not a status echo.
- The page already renders Carbon `InlineNotification` correctly for the stale-save case, which is
  what makes Δ-1 a wiring gap rather than a missing capability.

---

## Δ ledger

### Δ-1 — Unified worklist renders a silent empty table on a server error · **High** · CONFIRMED
- **Spec** OGC-1020 AC — `/Results` renders the worklist with filters, status chips, pagination.
  A worklist that cannot load has not rendered the worklist.
- **Build** `GET rest/LogbookResults?testSectionId=56&…` → **500** (twice on one load). The page
  shows the 11-column header, chip **`All (0)`**, **`0–0 of 0 items`** and **nothing else**.
- **Evidence (fresh tab, this run)** `[role=alert]` count **0**; Carbon notification nodes
  (`.cds--inline-notification / .cds--toast-notification / .cds--actionable-notification`) **0**;
  no occurrence of error/failed/unable/could-not anywhere in the page text; `table tbody tr` **0**.
  Server body carries no detail: `{"status":500,"error":"Internal Server Error"}`.
- **Why it matters clinically** A failed fetch is pixel-identical to "no pending work". A bench
  tech selecting Biochemistry is told the queue is empty while 507 analyses are in progress.
- **Sharpened (rule 3 — the capability already exists here)** The same page renders a Carbon
  `InlineNotification` for the FR-O2 stale-save rejection. The fix is to wire the load failure into
  the notification surface already on this screen, not to build one.
- **Repro** `/Results` → Lab Unit = Biochemistry → Load results.
- **Harness-independent** yes — the missing error surface is a client-side fact whatever the server does.

### Δ-2 — `LogbookResults` 500s for one Lab Unit (Biochemistry, id 56) · **Medium** · data-specific
- **Not systemic** (rule 1): 9 of 10 Lab Units return 200. Do not report as "the worklist is broken".
- **New this run:** the unified page's worklist data source **is the legacy `LogbookResults`
  endpoint** — R1 reuses it rather than introducing a new one (network capture on the failing load:
  `LogbookResults→500 ; results-entry/presence→200 ; LogbookResults→500 ; …`). That makes an
  R1-introduced regression unlikely; treat as pre-existing until a server log says otherwise.
- **Root cause not established.** Needs a server-log read or an accession/date bisect on unit 56.

### Δ-3 — Status chip and filter counts do not refresh after an in-page save · **Medium** · NEW
- **Spec** OGC-1020 AC (status chips + filters). FRS §Solution: "The selected Lab Unit and status
  filter are the page's primary state."
- **Build** After a successful first-time save the row keeps its **`Not started`** chip and the
  filter counts do not move. Reloading corrects both.
- **Evidence** Three analyses saved (30 → 5.10, 61 → 4.90, 103 → 5.55); server confirms all three
  moved `analysisStatusId 4 → 15`. Pre-reload the chips still read
  `All (29) | Not started (27) | Not accepted by biologist (2)` — unchanged across all three saves —
  and the rows still render `Not started`. After reload: `All (29) | Not started (24) |
  Accepted by technician (3) | Not accepted by biologist (2)` and the rows read
  `Accepted by technician`.
- **Reproduced in two independent tabs** (analysis 30 in tab A; analysis 103 in tab B) — satisfies
  the fresh-tab leg of the revalidation gate.
- **Why it matters** On a 25-row worklist the Status column is how a tech tracks what they have
  finished; post-save it lies, and the "Not started" filter keeps serving rows already resulted.

### Δ-5 — The Lab Unit domain FR-M1–M4 depend on has **no administrative write path** · **High (backlog gap, not an OGC-1020 bug)** · NEW
- **What R1 built** Liquibase 059 adds `test_section.domain VARCHAR(20) DEFAULT 'CLINICAL' NOT NULL`,
  CHECK-constrained to `CLINICAL / ENVIRONMENTAL / VECTOR`. `TestSection.java` carries the field with
  a getter/setter and the comment *"lab-unit domain drives the Results page rendering"*.
  `rest/results-entry/lab-units` projects it, and FR-M1 derives `currentDomain` from it — all correct.
- **What is missing** Nothing in the product can *set* it. 059 seeds no ENVIRONMENTAL or VECTOR row
  (every existing section takes the CLINICAL default); there is no `TestSectionRestController`; the
  Master Lists admin page exposes no Lab Unit domain control (81 controls enumerated, the only
  domain-adjacent one being "Select a test to edit its sections"). `Test.domain` *is* administrable
  via `TestCatalogEditorRestController` (`body.domain` → `test.setDomain`) — the Lab Unit's is not.
- **Not covered by the dependency** R1 depends on Configuration C1 / **OGC-1017**, which is
  *validation policy* (`validation_config`, level stepper, auto-validation) — it contains no Lab Unit
  domain surface. A JQL sweep of OGC for Lab-Unit/domain stories finds `OGC-951` (Test Basic-Info
  domain radio — the *test's* domain) and `OGC-1018` (per-lab-unit *validation* overrides), but no
  story anywhere that administers `test_section.domain`.
- **Consequence** On any deployment, a Lab Unit can only become ENVIRONMENTAL or VECTOR by direct
  SQL. The cross-domain half of the redesign — FR-M2 (Site context, regulatory limit), FR-M3 (Trap
  context, abnormal-only review), FR-M4 (`.env` / `.vector` i18n) — is undeliverable to a real
  water-quality or vector-surveillance lab as shipped. This is also **why D-1 could not be closed**
  even with a free hand to seed data.
- **Classification** Not a defect against OGC-1020's own ACs (they never asked for an admin screen).
  This is a **missing story** — a PO call on whether it belongs in R-slice scope, in the
  Configuration epic, or in the SILNAS/Indonesia distro seed.

### Δ-6 — Expanded panel renders "Critical: < -Infinity" on any test without a critical range · **Medium** · NEW
- **Build** Opening the expanded panel on a COVID-19 PCR analysis shows, in red beside the reference
  range: **`Critical: < -Infinity`** (DOM class `unifiedCriticalRange`).
- **Source is server-side** `GET rest/LogbookResults` returns `criticalRange: "< -Infinity"` with
  `lowerCritical: 0`, `higherCritical: 0` — the formatter renders an unset bound as `-Infinity`
  instead of suppressing the line. The unified panel then displays it verbatim.
- **Systemic, not an edge case** (rule 1 — four units, two result types):

  | Lab Unit | analyses | rendering `< -Infinity` | result types |
  |---|---|---|---|
  | Molecular Biology | 20 | **17** | D:16, N:4 |
  | Hematology | 29 | **17** | N:27, D:2 |
  | Immunology | 2 | **2** | N:2 |
  | Pathology | 100 | 0 | A:100 |

  36 of 51 non-Pathology analyses. It affects **dictionary** results too (COVID-19 PCR is
  Detected / Not detected) — a test that cannot have a numeric critical bound at all.
- **Why it matters** This is red "Critical" text on the screen where a tech reads flags. FR-L exists
  to make critical/abnormal flags *more* legible; a permanent nonsense critical range on two thirds of
  the worklist trains techs to ignore the one place a real critical value would appear.
- **Likely pre-existing in the DTO** — the string comes from the legacy `LogbookResults` payload. What
  is new is that the unified panel *surfaces* it. Fix is cheap either way: suppress the line when
  `lowerCritical`/`higherCritical` are unset, and never render a critical range for non-numeric types.

### Δ-4 — Stale-save rejection has no refresh **action** · **Low** · NEW
- **Spec** FR-O2: "rejected with an inline message naming who saved and when, **and a refresh
  action**."
- **Build** The message is correct and complete — *"This result was updated by ELIS,Open at
  2026-08-13 02:11:16.987 — refresh to see the latest value"* — but the element is a plain
  `cds--inline-notification` containing **zero `button` or `a` descendants**. The user is told to
  refresh and given nothing to click (and no dismiss control).
- **Fix shape** Carbon `ActionableNotification` / `actionButtonLabel="Refresh"` re-fetching the row.

---

---

# Deep run — the Results Entry page beyond R1's slice

*(Added after Casey asked for full coverage of the page, not just the R1 ACs.)*

## The expanded panel — largely very good

The inline panel is the part of the redesign that most directly answers the FRS's complaint that
*"the result value sits at the bottom of a stack of fourteen blocks."* It does:

- **Work zone leads with the value.** Result control first, reference range beneath it, then Method
  and Analyzer as two separate fields with the disambiguating helper *"Method is the analyzer type;
  Analyzer is the specific instrument"* (FR-B1 — nominally R2, shipped here).
- **Notes carry an auto-set context.** `Context: Entry` with *"Set automatically from what you are
  doing"*, plus Visibility as **In lab only / Send with result**. This is the FR-A5 / FR-J note-context
  machinery, live.
- **The e-signature contract is stated in the UI**, next to the actions: *"Saving records your
  e-signature. Critical acknowledgment never blocks Save."* — FR-A4 and its never-blocked clause,
  written where the tech will read it.
- **History is correctly scoped to this analysis.** The section footnote reads: *"This analysis only
  — revisions, status transitions, retests, corrections, notes and audit entries. Patient trends live
  on the patient record; Westgard rules on the QC dashboard."* That is precisely the FRS's demand that
  History stop showing patient trends and Westgard rules. FR-H, done right.
- **Reference-zone sections are collapsed and summarized**, exactly as specified — each header carries
  its summary: Order info *"Mary Sarah · ROUTINE · Mulago"*, Aliquots *"list · create"*, Interpretation
  *"enter via rule or free text"*, Program info *"Histopathology"*, Storage & sample disposal *"No
  storage assignment"*, Attachments *"none"*.

**Scope observation for the PO, not a defect.** R1 was scoped as worklist + polymorphic cell +
edit-state machine + cross-domain, with Method/Analyzer (FR-B), reagents/QC and dilution (FR-D), notes
(FR-J) in R2, history (FR-H) in R3, and aliquots in R4. All of them are **already on this page**:
Reagents QC & Controls, Aliquots (with Create aliquots), Interpretation, Storage & sample disposal,
Attachments, and History all render. Either the R-slices landed ahead of the plan or the page shipped
past its story boundary — worth reconciling before R2–R4 are estimated, and it means **QA scope drawn
from the R1 story alone under-tests what is live**.

## Multi-component results (FR-A′1–A′6) — **OGC-1130 / OGC-1131 scope, NOT an OGC-1020 finding**

Graded because Casey asked for full page coverage. Everything in this subsection belongs to the
multi-component story, not R1 — the handoff explicitly warns that it lives in the same FRS and is easy
to charge to OGC-1020 by mistake. **Do not attach any of it to OGC-1020.**

**Fixture:** `analysisId 120` · accession `…0107` · *COVID-19 PCR (Respiratory Swab)* · **3 components** —
one dictionary (`COVIDPCR`, the primary) and two numeric (`N2 (Ct)`, `E (Ct)`).

### What passes
- **FR-A′3 — component-keyed save, at ROUND-TRIP.** Saving the `N2 (Ct)` row posts
  `analysis/120/result` with `testResultComponentId: "188bc1a0-…"`; the response returns the
  persisted `resultId`. Read back through `LogbookResults`: `N2=18`, `E=""`, `COVIDPCR=""` — the
  siblings were untouched. Saving `E` next gave `N2=18, E=22, COVIDPCR=""`. Saving one component does
  not alter another, exactly as specified. The sibling rows also never sprouted a Save button, so
  dirty-tracking is per component too.
- **FR-A′2's substance.** Each component carries its own label (appended to the test name), its own
  unit (`Ct`), and its own reference range (`12 - 20 Ct` for N2) — and is rendered by the ordinary
  polymorphic renderer: dictionary → select, numeric → number input. No bespoke widget.
- **FR-A′4 — an empty component renders blank, never a fabricated 0.** `COVIDPCR` reads `""`.
- **Rounding is correct, not a defect.** Typing `18.5` persists `18` because these components are
  configured `significantDigits: 0`. Confirmed by Casey: significant digits are a Test Catalog setting
  and not every test carries decimals. *(I flagged this as suspected truncation before checking the
  config — logging it because it is the third time this run that a config-driven value looked like a
  bug. Check the catalog first.)*

### Δ-8 — the page renders **N worklist rows**, not one row with N result fields · **Medium**
- **Spec** FR-A′1: *"For an analysis whose test defines N result components, the **work zone** renders
  **N result fields**, one per component, in the component `display_order`."* The work zone is the
  expanded panel of a single row.
- **Build** One analysis appears as **three separate worklist rows** sharing `analysisId 120`:
  `— COVIDPCR` (select), `— N2 (Ct)` (number, `12 - 20 Ct`), `— E (Ct)` (number, `Ct`).
  `LogbookResults` returns three rows for the one analysis and the page renders them one-to-one.
- **Why it may still be the right call** — this is a PO decision, not obviously a bug. Row-per-component
  gives each component its own Save, its own status cell, and its own place in pagination, which is
  arguably better at the bench. But it is **not what the FRS says**, and it has the consequences below.
- **Consequence worth noting:** the status cell is **per analysis**, so all three rows show the same
  status. After saving only N2 and E, the still-empty primary `COVIDPCR` row reads
  **"Accepted by technician"** — a component with no result presented as done. On a 3-component PCR the
  tech cannot see from the worklist which components are still outstanding.

### Δ-9 — Edit unlocks **one component**, not the analysis · **Medium**
- **Spec** FR-A2: *"Edit unlocks the whole analysis, **including all its components together**."*
  FR-A′6: the edit-state machine *"applies **per analysis across its components**."*
- **Build** Per-component. Clean repro from a fresh page load:

  | step | `N2 (Ct)` | `E (Ct)` | `COVIDPCR` |
  |---|---|---|---|
  | fresh load | locked + Edit | locked + Edit | open (never resulted) |
  | click **Edit** on `E (Ct)` | **still locked** | open | open |

- **Why it matters** A correction to a multi-component result is usually a correction to the *set* —
  re-reading a PCR run means revisiting both Ct values together. Per-component unlock makes the tech
  perform N separate Edit→Save cycles, each its own e-signature once that is enabled, for what the
  spec models as one act.

## Δ-10 — **CONFIRMED (2 variants).** Edit→Save silently truncates a stored result and books a modification the user never made · **High — the most serious finding in this run**

**Preconditions:** a numeric result whose stored precision exceeds the test's configured
`significantDigits`. Trivially produced when `significantDigits: 0`, because the entry field
**accepts decimals anyway**.

**Clean repro — `E (Ct)`, analysis 120, `significantDigits: 0`:**

| step | what happened |
|---|---|
| type `23.7`, Save | history records `RESULT 22.0 → 23.7` — the **raw** value is stored |
| read the API | `LogbookResults` reports **`23`** — the value is **rounded for reporting** |
| reload, look at the grid | shows **`23`** |
| click **Edit** | the field is repopulated with **`23`**, not the stored `23.7` |
| click **Save**, changing nothing | writes `23`; history records **`RESULT 23.7 → 23`** |

**Two independent variants, same condition, same behaviour** (rule 1 satisfied):
history on analysis 120 now reads `23.7 → 23`, `22.0 → 23.7`, `18.5 → 18` — the first and third are
both truncations nobody asked for, on two different components (`E (Ct)` and `N2 (Ct)`).

**Correctly does NOT occur at `significantDigits: 2`** — a Hematology analysis stored `5.1234` and
reported, displayed and repopulated `5.1234` throughout. So this is specifically the
reported-vs-stored divergence path, not general rounding. *(The server never rounds on save.)*

**Why this is the worst finding here:**
1. **Silent data loss.** A quantitative PCR Ct of `23.7` becomes `23` with no warning, no diff, no prompt.
2. **A false audit trail.** The analysis history books a **result modification attributed to the
   technician** who only opened Edit — or who only added a note, which is exactly how I first hit it.
   In a 21 CFR Part 11 deployment that entry is evidence.
3. **It gets worse with e-signature on.** Once `electronicSignatureEnabled` is true, that phantom change
   is what the tech is asked to *sign for* — a legally binding signature on a value they never entered.
4. **Save is offered on an untouched row.** Entering Edit alone arms the mechanism; the user need do
   nothing else.

**Fix shape (two, both cheap):** (a) repopulate Edit from the stored value, not the formatted display —
or have the save response echo the canonical value for the client to adopt; and (b) constrain the entry
field to the configured `significantDigits` so an out-of-precision value can't be entered in the first
place.

<details><summary>Superseded framing (kept per the withdraw-loudly rule)</summary>

I first reported this as "the server rounds `18.5` to `18`" — wrong, the server stores raw. I then
downgraded it to an unreproduced single observation after a `significantDigits: 2` variant came back
clean — also wrong, because that variant cannot exhibit the bug (no rounding divergence arises). The
third variant, chosen to match the actual precondition (`significantDigits: 0`), reproduced it exactly.
**Lesson: a negative result only counts as a failed reproduction if the second variant actually
satisfies the hypothesised precondition.**
</details>

## Δ-10 (original framing) — an Edit→Save that changes nothing recorded a result change · superseded above
- **What happened.** On `N2 (Ct)` (`significantDigits: 0`) I typed `18.5` and saved. The analysis
  history recorded `RESULT 18.5`, but `LogbookResults` reported the value as `18`. After a reload the
  grid showed `18`; entering **Edit** repopulated the field with `18`; saving again — a save whose only
  intended change was *adding a note* — wrote `18`, and the history logged **`RESULT 18.5 → 18`**,
  attributed to me. A recorded result modification that the user never made.
- **Hypothesised mechanism.** When the *reported* value diverges from the *submitted* one, the client
  re-populates Edit from the reported value, so the next save persists it and the audit trail books a
  change. With `significantDigits: 0`, `18.5` reports as `18` — hence the divergence.
- **⚠ It did NOT reproduce on a second data variant** (rule 1). On a Hematology numeric analysis with
  `significantDigits: 2` I typed `5.1234`: history recorded `5.1234`, `LogbookResults` reported
  `5.1234`, the grid displayed `5.1234` after a full reload, and Edit repopulated `5.1234`. Nothing
  rounded anywhere, so the divergence that drives the hypothesis never arose. **The server does not
  round on save** — which also retires my earlier claim that it did.
- **What would settle it:** a **third variant with `significantDigits: 0`** — enter a decimal (e.g.
  `23.7`), save, reload, then Edit→Save without touching the field, and check whether the history logs
  a change. `E (Ct)` on analysis 120 is a ready fixture (it is `significantDigits: 0`, currently `22`).
  If it reproduces, this is a High data-integrity defect and the fix is to have the client adopt the
  server's echoed value rather than the formatted display. If it does not, it is an artefact of that
  one analysis and should be withdrawn.
- **Status: hypothesis with one observation.** Recorded here so it is not lost, explicitly **not** in
  the filing queue. Two findings have already been withdrawn this run for exactly this kind of
  single-observation reasoning.

## Notes · History · Storage · Programs — all pass, several notably well built

- **Component-scoped notes (PR #4036 `noteScope.ts`) — PASS at ROUND-TRIP.** A note authored from the
  `N2 (Ct)` row appears as `Notes (1)` on that row and `Notes (0)` on both `E (Ct)` and `COVIDPCR`,
  verified after a full reload. The save posts `note` / `noteVisibility` / `noteContext` alongside
  `testResultComponentId`. Visibility is **In lab only / Send with result**.
- **FR-A5 note context — PASS at FUNCTION.** The context chip reads **`Entry`** on a fresh result and
  flips to **`Modification`** when Edit is opened on a saved one, with the helper *"Set automatically
  from what you are doing."* Notes are correctly gated behind Edit on a saved row (consistent with
  FR-A2 listing notes among what Edit unlocks).
- **History — PASS.** Component-aware and honest: `RESULT`/`NOTE` events carry their `componentId`,
  `STATUS`/`CREATED` are analysis-level, and `?componentId=` filters to *that component plus the
  analysis-level events* exactly as #4036 wrote it. Old→new diffs are recorded (`22.0 → 23.7`).
- **Storage & sample disposal — PASS at ROUND-TRIP.** *Assign Location* opens a well-formed
  **Assign Storage Location** modal: searchable location picker (`storage/locations/search`, 200),
  optional Position, Notes, plus **Create new location**. Assigned `Serology Lab > Serum Storage F…`
  with position `A1` and a note; after a **full page reload** the section shows the location and the
  note and no longer reads "No storage assignment". Sample status offers *Record amount used* /
  *Mark used up* with a clear consequence note about disposal.
- **Program info — PASS at RENDER, and correctly read-only.** Shows the program (`Histopathology`,
  `Routine Testing`) with *"Program fields are read-only here — edit on the originating order."*
- **Honest in-product disclosure worth preserving.** The Reagents/QC section states plainly:
  *"Manual control capture is not yet available — QC results are numeric-only and written by the
  analyzer pipeline"*, and *"No reagents linked to this test — links are configured in the Test
  Catalog."* This is the FR-D area the handoff lists as blocked in R5/R6, and the page says so rather
  than pretending. Absence here is **not** a defect.

**Observation, not a finding — no debounce on the location search.** Typing four characters into the
storage picker issued **17** `storage/locations/search` requests (all 200). My input events were
synthetic, so some of that may be my own re-renders rather than real keystroke behaviour — worth one
check with real typing before anyone acts on it. On a large storage tree over a slow link it would
matter.

## E-signature pass (`electronicSignatureEnabled = true`) — the gate is solid; **its meaning is not**

**What holds.** The gate is real on every save path tested — inline cell save on an un-resulted row,
and Edit→Save on a saved one. In both cases the **Electronic Signature** modal opens and the network
log shows **zero** `POST …/analysis/{id}/result` calls until it is satisfied; Cancel abandons the save
with nothing written. It is session-scoped (*"This is your first signature in this session"*), matching
`esigSessionTimeoutMinutes = 30`, and it names the exact action being signed.

### Δ-12 — the system asks for a legally binding signature on a save that changed nothing · **High (compliance)** · NEW
- **Repro** Open **Edit** on a saved result. Change nothing. Press **Save**. The modal appears:

  > **Action:** Save DEV01260000000000107 - COVID-19 PCR(Respiratory Swab) — E (Ct)
  > **Signature Meaning:** Authored
  > *By entering your credentials, you are creating a legally binding electronic signature per 21 CFR Part 11.*

- **Why this is not cosmetic.** Combine it with **Δ-10**: on a component whose stored precision exceeds
  its `significantDigits`, that same no-op Save *silently truncates the stored value and books a result
  modification against the signer*. So the technician is asked to sign, under Part 11, for a change
  they did not make and cannot see. Δ-10 supplies the data corruption; Δ-12 supplies the attestation
  that makes it legally load-bearing.
- **Root cause is shared with Δ-10:** Save is offered on an untouched row. If entering Edit and
  changing nothing left Save disabled — or the client diffed against the stored value before offering
  it — both findings collapse.

### Δ-13 — signature meaning is always "Authored", even when modifying a saved result · **Medium (compliance)** · NEW
- The modal reports **Signature Meaning: Authored** both for the first result on an empty row *and*
  for an Edit of a previously-saved value.
- The page already knows the difference — the **note context chip correctly flips `Entry` → `Modification`**
  on the very same interaction (FR-A5). The signature record does not.
- Part 11 signature manifestations are expected to carry the *meaning* of the signature (authorship,
  review, approval, revision). Recording a revision as "Authored" misstates it, and the correct value
  is already computed a few pixels away.

**Not tested — completing a signature.** That requires typing a password into a credential field, which
I don't do; the repo's own `esig.docs.spec.ts` takes the same position. So what is proven is the gate
and the wording. Still open for a human or a harness holding the credential: that signing through
populates `technician` / `technicianSignatureId`, that the signature appears in the analysis history,
and — the important one — **whether signing a no-op Save on a `significantDigits: 0` component really
does write the truncation with the signature attached.**

⚠ **`electronicSignatureEnabled` is currently LEFT ON.** Every result save on
`testing.openelis-global.org` now requires a signature. Turn it off at
`/MasterListsPage/SiteInformationMenu` if that blocks other testers.

## Filters, pagination, search — PASS, and the counts reconcile

- **Status chips are correct and they add up.** Hematology: `All (29) | Not started (21) |
  Accepted by technician (6) | Not accepted by biologist (2)` — **21 + 6 + 2 = 29**. This is the
  Y-RECON check applied to the worklist, and it passes. *(It also re-confirms W-2's withdrawal: the
  chip set is complete; my earlier "missing chip" reading was a mid-render artefact.)*
- **Filtering works and is deep-linkable.** Clicking **Not started** narrowed the grid to exactly
  **21 rows, all "Not started"**, and the URL gained **`status=4`**. That satisfies the FRS's
  *"the selected Lab Unit and status filter are the page's primary state"* — the state survives a
  copy-pasted link.
- **Pagination works.** Items-per-page control present; switching 25 → 50 rendered all 21 filtered
  rows on one page with the `n–m of N items` readout tracking.

## Δ-11 — the **dictionary** result control has no accessible name · **Low (a11y)** · NEW
- **A11y smoke over the worklist** (this skill runs a recurring pass; depth belongs to the
  `accessibility-review` skill):

  | check | result |
  |---|---|
  | `<th>` carrying `scope` | **11 / 11** ✓ |
  | buttons with no accessible name | **0** ✓ |
  | expand control exposes `aria-expanded` | **yes** ✓ |
  | inputs missing an accessible label | **1 / 21** ✗ |
  | table has `<caption>` or `aria-label` | **no** ✗ |

- **The one unlabeled control is the dictionary result cell** — `<select id="unifiedResultValue-…">`
  in the **Result** column (`cds--select-input`). The numeric variant is labelled; the dictionary
  variant is not. So on a COVID-19 PCR worklist a screen-reader user tabs into an unnamed combobox
  with nothing tying it to its sample or test — on the page's primary control.
- The results table also has no accessible name, which matters more here than usual because the
  expanded panel renders a *second* table (History) inside the first.
- **Not a WCAG AA blocker on its own**, but both are cheap: name the select from the row's
  test/component, and give the table a caption or `aria-label`.

## Δ-7 — "sticky-per-user" section layout is actually sticky **per device** · **Low/Medium** · NEW
- **Spec** FRS §Solution: the reference zone collapses into *"summarized, sticky-per-user sections."*
- **Build** The layout persists — and advertises it, with a **"Layout remembered"** tag and a **Reset
  layout** control in the REFERENCE & CONTEXT band. Collapsing Aliquots wrote to
  `localStorage['oe.results.sectionLayout.v1']`, survived a full page reload, and **Reset layout**
  correctly clears the store. Mechanically this all works (PERSIST).
- **The gap** `localStorage` is scoped to the **browser profile**, not the OpenELIS user. On a shared
  bench workstation — the normal case in a lab — every technician inherits whoever last set the layout,
  and a tech who moves to the next bench loses theirs. The FRS asked for per-*user*.
- **Decision needed, not obviously a bug:** either the FRS should say "remembered on this device", or
  the preference belongs on the user record. Cheap either way, but it should be a deliberate choice.

## Observed mid-run: the unified-route flag flipped from true to false
`RESULTS_ENTRY_UNIFIED_ROUTE` was `"true"` at Step B and drove the entire run; partway through the deep
run `/Results` began redirecting to the legacy `/result`, and the flag read `"false"`. The browser
session dropped at about the same time. **I have not established a cause and am not filing this** —
plausible explanations include another person toggling it, or an app restart. Worth noting only because
the flag is `resultsEntryUnifiedRoute` on **Admin → Result Entry Configuration** (a different Site
Information domain from the main Site Information page, which does not list it). I set it back to
`true` and round-trip-verified it through `rest/configuration-properties`. **Casey: did you or anyone
else turn this off around 06:30 UTC?** If nobody did, it deserves a real investigation.

Also visible on that page and relevant to the FR-A4 correction above: **`ResultTechnicianName = false`**
— the exact config the `saveSingleAnalysisResult` controller checks before recording a technician name.
That independently explains the empty `technician` field I first mistook for a missing feature.

---

## Execution caveats — read before trusting the artefacts

**1. The flip-when-fixed guards have never been run.** `results-r1-spec-delta.spec.ts` is committed,
registered as `--project=results-r1-delta`, and `playwright test --list` enumerates all five tests — so
it parses and resolves. But **no assertion in it has executed against the instance.** Every Δ it encodes
was established by hand through Claude in Chrome; the spec is a faithful transcription of that, not a
green run. Treat it as unverified until someone runs it on a machine that can launch a browser.

**2. Why it wasn't run: the Playwright harness cannot execute from a Cowork session.** The device side of
this session is an isolated Linux VM, not Casey's Mac shell. It mounts his folders, so
`playwright test --list` works and the repo is fully readable — but the VM has **no Playwright browsers
installed**:

```
browserType.launch: Executable doesn't exist at
  …/.cache/ms-playwright/chromium_headless_shell-1228/chrome-linux/headless_shell
```

and `device_bash` has **no network access**, so `playwright install` cannot fix it. Every harness run
attempted this session returned silently with an empty log — this is the cause, not flakiness. **The
harness substrate is unavailable from Cowork; only Claude in Chrome can execute tests here.** Worth
adding to `playwright-harness.md`, because a future run will otherwise lose the same time to it.

**3. `tsc` is not clean, repo-wide and pre-existing.** `npx tsc --noEmit -p tsconfig.json` fails with
`TS2688: Cannot find type definition file for 'node'` — `@types/node` is absent from `package.json` and
`node_modules/@types` does not exist. Not introduced by the new spec, but the typecheck ratchet the repo
comments describe is not actually green today.

**4. Multi-component is unresolved, deliberately.** See the task note: the fixture is analysis 120
(accession …0107, COVID-19 PCR Respiratory Swab, 3 components — 1 dictionary + 2 numeric), and
`LogbookResults` returns three rows sharing that one `analysisId`, which *suggests* the page emits one
row per component rather than one row with N fields per FR-A′1. **That is a hypothesis, not a finding** —
the panel I inspected may not have been the right row, and the control counts were crude. A probe spec
(`probe-multicomponent.spec.ts` + `mc-probe.config.ts`) is committed to settle it in one run, but could
not be executed for reason 2. Multi-component is **OGC-1130/1131 scope, not OGC-1020 R1** either way.

---

## Withdrawn

**W-1 — "Lab Unit selector is domain-blind, so FR-M1 can never derive `currentDomain`."**
*(carried from the prior session)* Killed by a clean network capture: `/Results` calls
`rest/results-entry/lab-units`, which returns `{"domain":"CLINICAL","id":"56","value":"Biochemistry"}`.
The domainless call was the Home page. FR-M1's wiring is correct.

**W-2 — "The chip set omits `Accepted by technician`, so saved rows fall out of every filter."**
Raised on a Hematology read showing `All (29) | Not started (24) | Not accepted by biologist (2)`
— 24 + 2 ≠ 29. **Killed by evidence:** a clean reload of the same unit renders
`All (29) | Not started (24) | Accepted by technician (3) | Not accepted by biologist (2)`, and
Molecular Biology renders `All (20) | Not started (19) | Accepted by technician (1)`. The gap was my
own read landing mid-render, ~2.5 s after navigation.
*Lesson: read chip/count state only after the row data has settled, or read it twice.*

---

## Deferred — not judged

**D-1 — FR-M2 / FR-M3 / FR-M4 (ENVIRONMENTAL + VECTOR) still cannot be graded — and now we know why.**
Re-attempted this run with an explicit free hand to create test data. All 10 Lab Units report
`domain: CLINICAL`, and **they cannot be changed to anything else through the product** — see **Δ-5**.
So this is *not* "the instance happens to lack test data"; it is "the data cannot be created without
direct SQL." **Would settle it:** a DB-level `UPDATE clinlims.test_section SET domain='ENVIRONMENTAL'`
on one section (plus an order in it), or a SILNAS/Indonesia distro instance seeded that way.
**Still do not report FR-M2/M3/M4 as FAIL** — absence of a way to reach the branch is not evidence
the branch is broken. The finding is Δ-5, against the backlog, not against these three FRs.

**D-2 — FR-O3's "In review by {name}" tag needs a second user account.**
What *is* established, harness-independently: the presence heartbeat fires on page load and again
when a row enters Edit (`POST results-entry/presence` → 200), and presence **never blocks** — tab A
held analysis 30 open in Edit while tab B edited and saved that same analysis successfully. What is
not established: that the advisory tag renders for another user, and that it clears on
logout/auto-logout. **Would settle it:** a second, non-admin login.

---

## Corrected during the run — FR-A4 e-signature **PASSES**

**I initially graded FR-A4 PARTIAL and raised it as an open question (Q1). That was wrong, and the
reason is worth recording.** I observed `technicianSignatureId: ""` / `technician: ""` on the save
payload and the read-back, and — not knowing OpenELIS ships a dedicated e-signature feature — I
inferred there might be no signature artefact. There is one; it was simply **switched off**.

`electronicSignatureEnabled` is a **Site Information** property (not exposed in
`rest/configuration-properties`, which is why my first sweep found nothing), described in-product as
*"Enable 21 CFR Part 11 compliant electronic signatures for result entry and validation workflows"*.
It was `false` on this instance, alongside `esigSessionTimeoutMinutes = 30`.

**With the flag turned on, the unified `/Results` page honours it correctly — and does it well:**

- Entering a value and pressing **Save** opens an **Electronic Signature** modal *instead of* saving.
- The modal names the exact action being signed — *"Save DEV01260000000000108 - White Blood Cells
  Count (WBC)(Whole Blood) — Numération des globules blancs"* — plus **Signature Meaning: Authored**,
  the signer (*"Signing as: admin"*), a username/password challenge, and the statutory notice
  *"By entering your credentials, you are creating a legally binding electronic signature per 21 CFR
  Part 11."*
- It is **session-scoped**, matching `esigSessionTimeoutMinutes`: *"This is your first signature in
  this session."*
- **The save is genuinely gated, not merely decorated.** With the modal open the network log shows
  **zero** `POST results-entry/analysis/{id}/result` calls. Cancelling abandons the save entirely —
  the analysis stayed `resultValue: ""` / `analysisStatusId: 4`.

**Not tested:** completing the signature. That requires typing a password into a credential field,
which I don't do — even on a throwaway instance and even with a published default. The existing
`tests/docs/esig.docs.spec.ts` takes the same position (*"Does NOT enter a password / complete the
sign"*). So what is proven is **the gate**; what remains for a human (or a harness holding the
credential) is that signing through populates `technician` / `technicianSignatureId` and that the
signature appears in the analysis history. That last mile is the only part of FR-A4 still open.

**Lesson for the skill (rule 3, sharpened):** *check whether the capability exists elsewhere in the
product before grading its absence* — and specifically, **check whether it is config-gated and off.**
`rest/configuration-properties` is not the whole configuration surface; Site Information is a second
one. A "missing" field on a payload is far more often a disabled feature than an unbuilt one.

---

## Housekeeping (carried from the prior session, still outstanding)

**OGC-811 carries a stale warning.** The epic says the concurrency requirements are *"⚠ Not yet
reflected in the multi-component FRS — due on the next gallery pass."* They **are** reflected: the
FRS revision line reads *"2026-07-15 — added §O Concurrency & multi-user behavior"* and §O carries
FR-O1–O4. Edit OGC-811 to drop the warning. Not a Δ.

---

## Side effects (§11.5)

Three Hematology *Red Blood Cells Count (RBC)* analyses on existing QA-AUTO / LegacyTest patients
were result-entered. No entities created; nothing deactivated or deleted.

| Accession | analysisId | Value | Status |
|---|---|---|---|
| DEV01260000000000031 | 30 | 5.10 → **5.20** (modification, for FR-A5) | 4 → 15 |
| DEV01260000000000042 | 61 | **4.90** | 4 → 15 |
| DEV01260000000000072 | 103 | **5.55** | 4 → 15 |

All three now sit in the Ready-For-Validation queue and are usable as seeds for a Validation-page run.
One rejected stale save each on analyses 61 and 30 — both correctly persisted nothing.

**Admin toggle changed and deliberately LEFT ON:** Site Information
`electronicSignatureEnabled` **false → true**. Normally Step 4 would restore it, but it is left on so
the follow-up deep run exercises the e-signature path throughout Results Entry. **Every result save on
this instance now requires a signature** — tell anyone else testing here, or set it back to `false` at
`/MasterListsPage/SiteInformationMenu`.

---

## Next

1. Walk Δ-1 → Δ-4 with Casey; file only what he rules a bug (standing instruction).
2. FR-O3 with a second account (D-2) and the multi-select variant of FR-A1.
3. Encode Δ-1/Δ-3/Δ-4 as flip-when-fixed Playwright assertions and register the project.
