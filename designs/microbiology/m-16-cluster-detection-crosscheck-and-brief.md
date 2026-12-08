# M-16 Cluster Detection & Outbreak Signals — Crosscheck + Design Brief

**Date:** 2026-09-04 · **Status:** Approved — FRS written (`m-16-cluster-detection-frs.md`)
**Revised:** 2026-09-04 after Casey's decisions — all three domains in v1; patient GPS capture default-on;
baseline gate, screening exclusion, no-NCE and configurable grid resolved (see Part 4).
**Module:** Microbiology (M-00 parent bundle) · **Proposed spec id:** M-16
**Companion:** `m-00-micro-module-parent.md`, `m-09-whonet-export.md`, `m-13-antibiogram.md`, `m-15-glass-fhir-surveillance.md`

---

## Part 1 — Crosscheck: M-16 Cluster Detection

**Verdict:** ⚠ **Proceed with coordination.** No contradiction with any active decision, but M-16 sits
on top of an upstream (the OGC-782 microbiology module) that is **not on `develop`** — it is a stacked
branch in UAT on `amr.openelis-global.org` with two open High findings. Declare that dependency
explicitly and sequence M-16 after M-09's de-duplication routine exists. Recommended next step: write
the FRS with the Dependencies section leading, and do not start build until OGC-782 merges.

### Footprint

- **Entities (read):** `micro_case` (`ward`, `department_code`, `patient_origin`, `workflow_type`),
  `micro_isolate` (organism), `micro_ast_run` + `result` (S/I/R interpretations),
  `Person.gpsLatitude` / `Person.gpsLongitude` (BigDecimal, OGC-650 / LO-01-01),
  `Sample` / `SampleItem` (collection date, specimen type).
- **Entities (new, declared):** `cluster_detection_run`, `cluster_signal`, `cluster_signal_isolate`,
  `cluster_investigation`, `cluster_watchlist_entry`, `cluster_detection_config`.
  All non-clinical: M-16 creates and modifies **no** clinical result data.
- **Routes / pages:** `Microbiology → Cluster Detection` (new SideNav submenu group);
  `Admin → Microbiology Reference Data → Cluster Detection` (config).
- **Shared concepts:** M-09 **first-isolate de-duplication** (reuse, do not re-define);
  Alerts + acknowledge-to-quiet (D-042); Critical Acknowledgment (M-11); Test Notification
  delivery channels; Deactivate-not-Delete (D-002); Domain enum (D-004).
- **Write / state actions:** system creates signals; a user dispositions a signal
  (Under investigation / Confirmed outbreak / Ruled out); a user edits detection parameters;
  a user sends a confirmed cluster outward to infection prevention and the reference lab.

### Contradictions (vs decision-log)

**None found.** The scan is deliberately checked against every active GLOBAL decision:

| Design choice | Decision checked | Outcome |
|---|---|---|
| Single-lab detection only; no cross-lab cluster view | D-001 (no multitenancy) | Clear — outbound notification is a push, not a shared view |
| Signals are dispositioned and closed, never deleted; watchlist entries deactivate | D-002 (no hard delete) | Clear |
| Cluster Detection uses SideNav submenus, not in-page Tabs | D-003 | Clear |
| Organism / antibiotic pickers in config are filterable ComboBox | D-007 (large catalogs) | Clear |
| Location = existing `Person` GPS + `micro_case.ward`; no invented geography field | D-009 (reuse data) | Clear |
| Access via existing Surveillance Officer / Lab Manager / Micro Supervisor bundles | D-006 (no per-action keys) | Clear |
| Confirmed cluster pushes outward; no in-app national roll-up | D-041 (multi-lab = external BI) | Clear |
| Reuses the M-09 dedup rather than defining a second one | D-015 pattern (reuse the threshold model) | Clear |

### Overlaps (vs spec-registry + sibling specs)

| With | Shared element | Why it matters | Severity |
|---|---|---|---|
| **M-09 WHONET Export** | first-isolate de-duplication routine | M-16 **must invoke the same routine**, not reimplement it. M-13 already set this precedent. Three different isolate denominators in one module would be indefensible. | **HIGH** |
| **M-13 Antibiogram** | de-duplicated isolate set; %S / %R over a period | The antibiogram's annual %S and M-16's baseline expectation must reconcile — a cluster "above baseline" and an antibiogram cell should be computed from the same isolates. | **HIGH** |
| **M-15 GLASS FHIR** | surveillance-eligible isolate selection; outbound push | Flagging a confirmed cluster's isolates for priority export touches M-15's submission run. Coordinate rather than building a parallel push. | MEDIUM |
| **M-11 Critical Result Acknowledgment** | alert model, acknowledge-to-quiet | A cluster signal is an alert. Reuse the ack model — but it is **not built** (see Dependencies). | MEDIUM |
| **Test Notification (built)** | 4 delivery channels, 3-tier template fallback | The IPC / reference-lab notification must reuse this delivery, not invent a fifth channel. | **HIGH** |
| **glass-amr-dashboard-indicators (OGC-918/794)** | AMR surveillance analytics | Boundary must be stated: **detection is in-app and operational; analytics roll-up is external Superset over FHIR.** Same boundary M-15 §4.7 draws. | MEDIUM |
| **Home page (OGC-896) / Mgmt Dashboard (OGC-897)** | Attention feed, lab snapshot tiles | An open cluster signal should surface there rather than only inside the module. | MEDIUM |
| **Env/Vector order entry (OGC-527)** | GPS, Domain enum | The same scan over VECTOR/ENVIRONMENTAL domain samples is a natural extension; keep the engine domain-agnostic even if v1 ships CLINICAL only. | LOW |

### Dependencies

**Upstream (must exist first):**

1. **OGC-782 Microbiology module — CRITICAL.** `micro_case`, `micro_isolate`, `micro_ast_run` and
   `/rest/microbiology/*` exist only on the stacked OGC-782 branch (`amr.openelis-global.org`,
   app 3.2.1.11, deployment `ad18410`). **Nothing matching `micro_case` or `MicroCase` exists on
   `develop`.** Two open High UAT findings (workflow-classification 500; amended results
   indistinguishable on the patient view). M-16 cannot start until this merges.
2. **M-09 first-isolate de-duplication — HIGH.** Specced (Phase 1B), not built. M-16 depends on it
   the same way M-13 does. If M-09 slips, M-16 slips.
3. **Critical-result acknowledgment / Alerts model — MEDIUM.** Listed in
   `current-state-gotchas.md` as a queued idea, not built. M-16 needs an alert surface; either it
   lands first or M-16 carries its own list and adopts the shared model later.
4. **Patient GPS populated — MEDIUM, and honest about it.** `Person.gpsLatitude/gpsLongitude` are
   **built** but gated behind `PATIENT_GPS_CAPTURE_ENABLED`, which defaults off, and no existing
   deployment has back-populated them. The spatial scan is therefore **dark on day one** in any lab
   that has not turned capture on and started collecting. M-16 must degrade to ward/department
   scanning and say so in the UI rather than silently producing a spaceless analysis.

**Downstream (affected, may need re-review):**

- **M-15 GLASS FHIR** — gains a priority-export trigger.
- **Home OGC-896 / Management Dashboard OGC-897** — gain an open-signal tile.
- **glass-amr-dashboard-indicators (OGC-918/794)** — the FHIR publication spec should carry cluster
  status so the external warehouse can report on detection performance.

### You may be forgetting (build-once nudges)

- **One isolate-selection service, three consumers.** M-09, M-13 and M-16 all need "the
  de-duplicated, finalized, non-contaminant isolate set for a period, with filters." Build it once
  as a named service; M-13 already committed to reusing M-09's. M-16 makes it three, which is the
  point at which it should stop being "M-09's dedup" and become the module's isolate-selection API.
- **`micro.cluster.*` i18n namespace** — reserve it now so it does not collide with
  `reports.antibiogram.*` or a future `micro.surveillance.*`.
- **Audit verb namespace** — `CLUSTER_SIGNAL_*` / `CLUSTER_INVESTIGATION_*`, consistent with the
  `ANALYZER_*` precedent.
- **Baseline windows are a shared model.** M-16's "expected count from prior experience" and the QA
  Dashboard's TAT threshold model are different things, but both are "what does normal look like."
  Do not let a third baseline concept appear later without checking these two.

### Registry upkeep triggered by this run

- **The spec registry has no rows for the M-00→M-15 microbiology bundle at all.** `/crosscheck`
  therefore gave false confidence — the overlaps above were found by reading the specs directly, not
  by the index. **Add rows for M-01, M-02, M-04, M-05, M-09, M-11, M-13, M-14, M-15 and M-16.**
- **Candidate new decisions** for `decision-log.md`:
  - **D-049 (proposed, GLOBAL to the micro module):** exactly one isolate-selection / first-isolate
    de-duplication implementation exists; M-09 owns it, M-13 and M-16 invoke it. A second denominator
    is a CRITICAL finding.
  - **D-050 (proposed, FEATURE):** outbreak *detection* is in-app and operational (single lab,
    real-time, actionable); outbreak *analytics and national roll-up* are external BI over the
    consolidated FHIR store. Extends D-041 into the surveillance domain.
  - **D-051 (proposed, FEATURE):** alert-volume budget — cluster detection targets roughly
    **3–6 signals per lab per year**, calibrated on the CLUSTER trial. Thresholds are tuned to that
    budget, not to statistical significance alone.

---

## Part 2 — Design Brief (Stage 2)

> Constitution Principle 7 / Stage 2. Committed in writing before any JSX or preview.

### Purpose

A clinical laboratory already holds, in its own database, the earliest signal that an outbreak is
starting — a run of the same organism, or the same resistance phenotype, appearing in one ward or one
neighbourhood faster than it usually does. Today nobody looks, because looking means exporting to
WHONET on a separate desktop machine and running a scan statistic that needs an epidemiologist. M-16
runs that analysis automatically inside OpenELIS, every night, on data the lab already produced, and
tells the lab — in a few words, a handful of times a year — that something is happening and here is
the evidence.

### Primary user action

**Open a signal and decide what it is.** Everything else in the feature exists to make that one
decision fast and defensible: the isolates behind the signal, the epidemic curve, where they are, and
a required disposition that closes it.

### Layout pattern

**Workbench + detail panel.** A signal list on the left (the queue), an investigation panel on the
right (the evidence and the decision). This matches the M-04 Case Workbench and M-07 Worklist the
micro user already knows, and it is the right shape for "a small number of items, each needing
judgement" — which is exactly what a 3-alerts-a-year budget produces. Not a dashboard: a dashboard
implies browsing, and this is a queue that should usually be empty.

### Interaction model

**Inline expansion, no modals.** Selecting a signal loads the investigation panel in place.
Disposition is an inline form in that panel. The only modal is the confirm on "Send to infection
prevention / reference lab", because that is an outbound, hard-to-retract action. Detection settings
use inline row expansion per the admin pattern (D-005).

### Scope boundary — what explicitly does NOT appear

- **No cross-lab or national cluster view.** Single tenant (D-001). Confirmed clusters are pushed
  outward; they are never aggregated in-app.
- **No genomic/WGS cluster confirmation.** The signal is phenotypic. Sequencing is what an
  investigator does *after* the alert, outside OpenELIS.
- **No contact tracing, no patient movement history, no bed-level tracking.** OpenELIS does not hold
  admission/transfer data. The line list carries what the lab knows.
- **No case-management workflow for the outbreak itself.** M-16 detects and hands off; it is not an
  outbreak management system.
- **No SaTScan binary.** The scan statistic is implemented natively (Casey, 2026-09-04).
- **No new clinical data.** Signals and investigations are non-clinical records over existing results.
- **v1 covers all three domains** — CLINICAL, ENVIRONMENTAL and VECTOR (Casey, 2026-09-04). The engine
  consumes a normalised detection-event stream so one scan serves all three; the scan never pools
  events across domains.

### Carbon components (primary)

`DataTable` (signal queue, isolate line list) · `Tag` (signal strength and disposition state) ·
`Tile` (investigation panel sections) · `InlineNotification` (degraded-mode and no-location warnings) ·
`ComboBox` (organism / antibiotic pickers in config, filterable per D-007) ·
`Accordion` (advanced detection parameters) · `Breadcrumb` · `DatePicker` (period) ·
`Modal` (outbound-send confirm only).

### IA Placement

**SideNav placement — a new top-level group, flagged not assumed.** All-domains scope broke the
original plan to nest this under `Microbiology`: environmental and vector users do not go there. The
existing tree has no home for cross-domain surveillance, so per the skill's rule this is raised as an
**IA gap with a proposed group**, not invented silently.

```
Surveillance                        ← proposed new top-level group
└── Cluster Detection
    ├── Signals                      (default landing)
    └── Detection History
```
Future home for `WHONET Export` (M-09) and `Surveillance Submission` (M-15), which sit under `Reports`
today. This work does not move them. Precedent for a new top-level group: `Analyzers` (D-027).
**Fallback if the group is rejected:** `Microbiology → Cluster Detection`, accepting that environmental
and vector users reach it through a clinical menu.

```
Admin
└── Microbiology Reference Data
    ├── Organism Master
    ├── Antibiotic Master
    ├── AST Panels
    ├── Culture Protocols
    ├── Patient Origin
    └── Cluster Detection          (M-16 config — new, listed last)
```

Submenus, not Tabs (D-003).

**Breadcrumb trails:**
- `Home / Surveillance / Cluster Detection / Signals`
- `Home / Surveillance / Cluster Detection / Detection History`
- `Home / Admin Management / Microbiology Reference Data / Cluster Detection`
  (preserving the shipped `Admin` → `Admin Management` drift, D-013)

**URL routes:**
- `/surveillance/clusters` — signal queue; deep-linkable as `/surveillance/clusters?signal=<uuid>`
  (identifiers in the query string, D-012)
- `/surveillance/clusters/history` — detection history
- `/MasterListsPage/clusterDetection` — admin config (path-segment `editorKey`, D-012)

> ⚠ **Route verification owed.** The micro module is not on `develop`, so these cannot be confirmed
> against `testing.openelis-global.org`. Per MUST C they are **provisional pending confirmation against
> `amr.openelis-global.org`**.

### Access

Described as user capability against existing role bundles; no new per-action keys (D-006).

| Capability | Role |
|---|---|
| See that a signal exists (Attention feed / module badge) | Microbiology Technician, Microbiology Supervisor, Lab Manager, Surveillance Officer |
| Open a signal, read the line list and epidemic curve | Microbiology Supervisor, Lab Manager, Surveillance Officer |
| Set a disposition (Under investigation / Confirmed / Ruled out) | Microbiology Supervisor, Lab Manager, Surveillance Officer |
| Send a confirmed cluster to infection prevention / reference lab | Lab Manager, Surveillance Officer |
| Change detection parameters and the sentinel watchlist | Lab Manager (Admin) |

A user without access does not see the Cluster Detection SideNav item at all. A Microbiology
Technician who can see the badge but not open a signal sees the item disabled with the count, so the
existence of a signal is never hidden from bench staff — only its clinical detail is.

---

## Part 3 — The statistical design (why this beats WHONET)

### What WHONET-SaTScan actually does, and where the bar is

WHONET has no algorithm of its own — it drives SaTScan through a separate interface, running
Kulldorff's space-time permutation and Poisson temporal scan statistics over first-isolate
de-duplicated data. The published validation used a 365-day baseline, a maximum 60-day cluster
window, 999 Monte Carlo replications, and a recurrence interval > 365 days as the signal threshold,
scanning organism, resistance profile, ward and service alone and in combination.

The comparison literature found WHONET's results consistent with full SaTScan **even though WHONET
cannot adjust for population at risk or for secular time trends** — and concluded its real advantage
was that lab staff without statistical training could run it.

So the bar has two halves, and they are not equally hard:

| | WHONET-SaTScan | M-16 target |
|---|---|---|
| Statistical method | Kulldorff scan statistic | **Same** — parity is the floor, not the goal |
| Where it runs | Separate desktop install | **Inside the LIMS, on live data** |
| Data preparation | Manual BacLink extraction | **None — the isolates are already here** |
| Cadence | Whenever someone remembers | **Nightly, automatic** |
| Space unit | Ward / service | **Ward/service + patient GPS** |
| Who can interpret the output | An epidemiologist | **A lab supervisor** |
| Signal volume | 287 raw signals / 3 years (Italian validation) | **3–6 per year, pre-merged** |
| What happens after a signal | Nothing — the tool ends | **Line list, disposition, outbound notification** |

**We beat WHONET on integration, cadence, signal discipline and follow-through. We match it on
statistics.** That is the honest claim, and it is a much stronger one than "better maths."

### Evidence the approach works

The CLUSTER trial (82 HCA hospitals, randomized, 2019–2022) ran automated detection on **clinical
culture data only, no sequencing** — an automated review of organisms grown from cultures plus a
statistical assessment against prior experience — across 100+ bacterial and fungal species. It
produced roughly **three alerts per hospital per year** and, in the pre-pandemic period, a **64%
reduction in the size of potential outbreaks**. Most hospitals in the trial were monitoring only a
handful of resistant organisms by hand.

Two design consequences follow directly and both are non-obvious:

1. **Broad organism coverage beats deep AMR focus.** The trial's value came from watching everything,
   not from watching carbapenem-resistant organisms very carefully. This is why the signal scope is
   organism clusters *and* resistance-phenotype clusters, not AMR alone.
2. **Alert volume is a design target, not an outcome.** Three per hospital per year is what a lab
   will actually act on. Thresholds get tuned to that budget. A statistically defensible signal that
   nobody reads is worth nothing, and WHONET's 287 raw signals is the failure mode to avoid.

### The engine

Native Java implementation in the OpenELIS backend — no SaTScan binary, no proprietary redistribution
question, works offline in an air-gapped ministry deployment.

- **Space-time permutation model** — the primary scan. Needs no population-at-risk denominator, which
  matters because OpenELIS has no patient-days data. This is the same model the WHONET-SaTScan
  validation used.
- **Poisson temporal model** — for the pure time scan when a case has no usable location.
- **Cylindrical scanning window** over (location, time), Monte Carlo replication for significance,
  recurrence interval as the reported strength — because "expected once every 4 years" is a sentence
  a lab supervisor understands and *p* = 0.008 is not.
- **Signal merging** — overlapping windows collapse into one signal before it ever reaches the queue.
  This is the step that turns 287 into 71, and then threshold tuning turns 71 into the handful that
  get shown.
- **Two spatial resolutions:** ward / department (hospital transmission) and a GPS grid
  (community transmission). Where patient GPS is absent, the ward scan runs alone and the UI says so.

### Signal classes

1. **Space-time cluster** — organism, or organism + resistance phenotype, above expectation in a
   location over a window. The scan statistic.
2. **Temporal cluster** — the same, lab-wide, when location is unusable.
3. **Sentinel first occurrence** — the first isolate of a watchlisted phenotype ever seen in this lab
   (first carbapenem-resistant *Acinetobacter*, first vancomycin-resistant *Enterococcus*). Fires at
   n = 1, so it can never be a scan-statistic finding, and it is often the most clinically urgent
   thing the lab will see all year. Deterministic, not statistical — labelled as such in the UI.

---

## Part 4 — Decisions taken (Casey, 2026-09-04)

| Question | Decision | Consequence in the FRS |
|---|---|---|
| Domains in v1 | **All three** — clinical, environmental, vector | Detection-event abstraction (§5.2); domain separation rule (§5.6); vector pool-positivity counting (§5.4) |
| Patient GPS availability | **Flip `PATIENT_GPS_CAPTURE_ENABLED` to default-on as part of this work** | FR-63; with FR-64 stating that existing patients are not back-populated and FR-65 showing coverage climbing |
| No baseline on a young deployment | **Suppress the statistical scan; keep sentinel alerts live** | FR-26 – FR-28, §5.10 |
| Screening cultures | **Exclude** | FR-9, §5.3 — prevents a signal feeding itself through outbreak-triggered screening |
| Confirmed cluster → NCE? | **No** | FR-50 — a cluster is an epidemiological finding, not a lab quality failure |
| GPS grid resolution | **Configurable** | FR-14, §5.5 — default 500 m, with the urban/rural tradeoff and the small-population privacy note stated |

### Still open, carried into `/analyze` and `/breakdown`

1. **The `Surveillance` top-level group needs an explicit yes or no.** Everything else in the IA
   depends on it.
2. **Sequencing.** Environmental and vector detection do **not** depend on OGC-782 or on the M-09
   de-duplication. They could ship first while clinical waits on the micro module merge. Worth
   deciding deliberately rather than by accident.
3. **Priority surveillance export** (FR-52) needs the M-09/M-15 export selection to gain a priority
   flag — a small change owned by those specs, not this one.
