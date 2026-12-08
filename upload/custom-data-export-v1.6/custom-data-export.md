# Custom Data Export & My Report Queue
## Functional Requirements Specification, v1.6

**Version:** 1.6 (reconciles the merged build; see Build reconciliation: v1.6)
**Date:** 2026-10-20 (v1.5 candidate: 2026-09-13)
**Status:** Draft for Review
**Next checkpoint:** Casey and Piotr confirm the v1.6 amendments (Build reconciliation: v1.6, V-A and V-B); the build fixes V-C before OGC-479, OGC-481 and OGC-483 leave Acceptance.
**Jira Stories:**
- [OGC-479](https://uwdigi.atlassian.net/browse/OGC-479), Custom Data Export: 3-step report builder wizard
- [OGC-481](https://uwdigi.atlassian.net/browse/OGC-481), My Report Queue: Async job queue
- [OGC-483](https://uwdigi.atlassian.net/browse/OGC-483), Saved Export Configurations
**Parent Epic:** [OGC-70](https://uwdigi.atlassian.net/browse/OGC-70), Catalyst LLM-Powered Lab Data Assistant (proposed in v1.6: move to a native reporting epic, see V-E)
**Technology:** Java Spring Framework, Carbon React
**Related Modules:** Patient Report Print Queue, Catalyst (OGC-70), Reports, User Preferences, Printed Reports Configuration

> **Companion release requirement:** OGC-479 and OGC-481 MUST ship in the same release. The primary use cases (TAT monitoring, quarterly extracts) exceed the sync thresholds by definition and are only retrievable via the queue. Async job submission MUST NOT be enabled in a build that does not include the My Report Queue page. *v1.6 (B1): the job list moves to the Report Print Queue; until that ships, the queue view in the export page satisfies this requirement.*

### Build reconciliation: v1.6

**Date:** 2026-10-20. **Author:** Casey Iiams-Hauser (with Claude). **Status:** proposed amendments for Casey and Piotr to confirm; items marked *Proposed* are recommendations, items marked *Decided* were already ruled.

The MVP described below was merged to `develop` on 23 and 24 Sep 2026 (PRs #4304, #4307 to #4310, #4312, #4314, #4315, #4318, #4323; spec package `specs/479-reporting-mvp/` in OpenELIS-Global-2). OGC-479, OGC-481 and OGC-483 are in Acceptance. v1.6 does three things: it makes this specification match what was built where the build is the better answer, it states what the build must still change to pass acceptance, and it adds the handoff to Catalyst (Catalyst FRS v2.0). Where a v1.6 rule below conflicts with an older requirement in this document, **v1.6 wins**; the older text is kept for history.

#### V-A. Amendments that accept the build

| # | Topic | v1.6 rule | Supersedes | State |
|---|---|---|---|---|
| A1 | Every export is a background job | There is no row estimate and no immediate download path. **Create CSV** always queues a job; the Review step shows the job's state and offers **Download** in place when it is Ready, so a small export still feels immediate. Remove the `/estimate` endpoint from the contract | FR-3-003, FR-3-004, FR-4-001 to FR-4-003, FR-5-001 to FR-5-003, BR-001, BR-005, and the estimate wording in FR-3-005 and section 7 | Proposed |
| A2 | Report types and layouts | Report types are configurations of one engine (report-source definitions). Sample & Testing offers **Spreadsheet** (configured tests as columns, repeated tests as extra rows, default) and **Detailed result list** (one row per result). The field catalog is instance-aware: no fixed field count | FR-1-002 (wording), BR-012 (Sample & Testing row grain) | Proposed |
| A3 | Saved reports are shared | Saved report settings are visible to and usable by every user with export access. Each shows its owner and last editor. Anyone with export access can **Save a copy**; the owner (or an administrator) updates it, with confirmation when someone else changed it first. Jobs and files stay with the user who ran them | FR-7-005, BR-016 (saved settings only) | Decided (Casey, 2 Oct 2026) |
| A4 | Access reuses existing rules | Export access, lab-unit scope and identifying-data access reuse the user's existing reporting, patient-data and lab-section access. The `DATA_EXPORT`, `DATA_EXPORT_PII_DEMOGRAPHICS` and `DATA_EXPORT_PII_IDENTIFIERS` keys and the `PiiAccessLog` entity are withdrawn; privileges are nominated for the role builder in V-D | Section 3 permission keys, section 11 table, BR-004 and BR-008 key names | Proposed |
| A5 | Navigation | Reports › **Custom Data Export** is one menu entry at `/reports/custom-data-export` (D-064, D-065). The export overview, builder steps and saved list are states of that route. The job list moves to the Report Print Queue (A6) | Section 7 Navigation Path, FR-6-014 (menu wording) | Proposed |

#### V-B. Amendments that align with other specs

| # | Topic | v1.6 rule | Supersedes | State |
|---|---|---|---|---|
| B1 | **Export jobs live in the Report Print Queue** | Export jobs are typed rows in `/ReportPrintQueue?type=export` (Report Print Queue FRS section 5.11, D-142). The export page keeps a **Your recent exports** list (latest 5 jobs, with state and Download) and a **View all in Report Print Queue** link; the full queue view inside `/reports/custom-data-export` is retired, and its old query-string state redirects to the queue. Until the Report Print Queue ships, the built queue view stays as it is | FR-6-001, FR-6-002, FR-6-011 (location), companion-release note (now: OGC-479 and OGC-481 ship together *with whichever queue view exists at that release*) | Proposed |
| B2 | **No Delete on jobs** | Jobs are never deleted by users. Ready jobs expire after the retention period (BR-006) and Cancelled jobs drop out of the list after 24 hours (BR-013). The unconnected Delete action is removed | FR-6-010, the DELETE job endpoint | Proposed |
| B3 | **Saved reports are archived, not deleted** | Saved report settings offer **Archive** (with confirmation) and **Restore**; the saved list hides archived items unless **Show archived** is on (MUST D, D-002). Saved reports may become distribution presets (D-097) | FR-7-003 (deletion), DELETE saved-config endpoint | Proposed |
| B4 | **Limits in Configuration** | The Printed Reports Configuration page is being removed (OGC-1111, D-066 Remove). Export limits (maximum date range, active jobs per user, retention days, saved-report limit) become settings in Admin › **Configuration**, Reports area (Admin Redesign section 11), editable by administrators, with today's deployment values as defaults | FR-5-004, section 8 configuration location | Proposed |
| B5 | **QC rows excluded by default** | Exports leave out QC samples, controls and blanks unless the user adds the **Include QC samples** filter (D-099) | Adds to FR-2 | Proposed |
| B6 | **Explore in Catalyst** | When Catalyst is enabled (Catalyst FRS v2.0, FR-A4), a Ready export job shows **Explore in Catalyst** in the Report Print Queue and in Your recent exports, and a saved report shows **Run and explore**. The export never depends on Catalyst: with Catalyst off nothing changes (D-023). The variable catalog and `filterSpec` no longer need to stay stable "for Catalyst Wizard Mode"; Catalyst reads the finished file | Section 1 (Catalyst foundation sentence), OGC-479 comment of 25 Mar 2026 | Proposed |

#### V-C. Acceptance fixes the build still needs

These come from Casey's acceptance checks on testing (OGC-479 comments of 27 Sep and 12 Oct 2026; OGC-481; OGC-483). Each is a requirement in v1.6.

| # | Finding | v1.6 requirement | Severity |
|---|---|---|---|
| C1 | Every export returned 0 rows on testing 3.3.0-SNAPSHOT (12 Oct), including broad periods with known results | An export over a period containing validated results returns those results. Add an end-to-end test on the seeded testing data that asserts a non-zero row count and specific accessions | Blocker |
| C2 | Orders with no collection date are silently left out of Sample & Testing | Step 2 gets a **Date basis** for Sample & Testing: **Collection date** (default) or **Received date**, as Non-Conformance already has. When the chosen basis is Collection date and some matching results have no collection date, Review shows "{count} results have no collection date and are not included. Use Received date to include them." | High |
| C3 | Test names show in French on an English session | Test, panel, sample type and lab unit names in the field catalog, filters, headers and CSV use the localized name for the user's interface language, falling back to the default name (the same rule as the patient report redesign, OGC-1111 slice 4b) | High |
| C4 | Dates display month first (MM/DD/YYYY) | Date inputs and displayed dates use the application's configured date format, the same as the rest of OpenELIS. CSV dates stay ISO 8601 (BR-017) | Medium |
| C5 | Controls marked "Not yet connected" (filters, File name) | No control is shown unless it works. Hide unconnected filters and the File name field until they are wired; the auto-generated file name (FR-3-002) is used meanwhile | Medium |
| C6 | Time zone: the date filter says "dates in UTC" but times are exported as typed locally | All dates and times in filters, screens and CSV are in the **laboratory's time zone**, labelled as such ("Dates are in the laboratory's time zone, UTC+10"). CSV timestamps carry the offset (`2026-09-26T01:00+10:00`). The UTC wording is removed | Medium |
| C7 | Sample Status exported as "Entered " with a trailing space | Exported values are trimmed; status values use the same labels as the status filter (FR-2-003) | Low |
| C8 | Fields only respond after their group is expanded | Search results show matching fields with Add available even inside collapsed groups (FR-1-010 candidate behaviour); closes R4 in favour of the v1.5 grouped catalog with this fix | Medium |
| C9 | Queue: Submitted At in US-format local time | Same as C4 and C6 | Low |
| C10 | Saved reports: duplicate names save silently; no rename; no limit | Saving with a name already in use asks "Replace the existing report, or save with a new name?" (FR-7-002 overwrite rule). The owner can **Rename**. The saved-report limit becomes a lab-wide setting (B4; proposed default 50, since reports are shared) | Medium |

#### V-D. Access: nominated privileges

Codes follow the #3443 `category:action` pattern, display group **Reports** (Users and Roles Appendix A). Default grants name the privilege a role must already hold, so no lab loses access on upgrade.

| Capability | Privilege | Default grant on upgrade |
|---|---|---|
| Open Custom Data Export, create exports, download own files, use and copy saved reports | `report:run` (existing) | As today |
| Save, update, rename and archive saved report settings | **NEW** `report:save_definition` | Roles with `report:run` |
| Include identifying patient fields (name, date of birth, national ID, phone, address, program codes) | **NEW** `report:identifying_data` | Roles that hold the patient-data access the merged build checks today (confirm the exact code in the #3443 seed before slicing) |
| Change export limits in Configuration | `system:configure` (existing) | As today |

`report:identifying_data` is shared with Catalyst (Catalyst FRS v2.0 section 6), so one decision governs identifying data in every reporting tool. Identifying-field exports are recorded in the audit trail at submission (BR-008, without the `PiiAccessLog` name).

#### V-E. Jira

OGC-479, OGC-481 and OGC-483 describe native reporting, not AI work (Piotr, 14 Sep 2026). Proposed: move them out of OGC-70 to a native reporting epic (or link them to OGC-1031 Report Print Queue), and record the testing server in a comment on each, per the OGC workflow. Plan in `catalyst-v2/catalyst-breakdown.md`.

### MVP review update: v1.2

The OpenELIS screens, styling and reporting requirements stay in this repository.
[The interactive HTML mock](custom-data-export.html) is the current workflow
review surface; the JSX file is only a compatibility wrapper for existing gallery links.
[The Catalyst-side draft](https://pmanko.github.io/clinical-ai-validation-harness/catalyst-design/?view=integration&app=catalyst)
and [cross-project roadmap](https://github.com/pmanko/clinical-ai-validation-harness/blob/main/specs/openelis-reporting-catalyst-integration.md)
link here instead of reproducing OpenELIS screens.

This update retains the seven domains and three row families below. The initial
complete downloadable **fictional review example** is August 2026 Virology:
HIV viral load, validated results, collection-date filtering, one row per result,
and accession number / collection date / lab section / test / result / unit /
result status. The five rows include two distinct results for one accession and
one blank result value. The example does not prove live exports or parity.
Broader fields remain required for application delivery; the mock explains its
fixture limitation rather than inventing values for them.

The prototype connects generation to the queue, produces an actual fictional
CSV, saves reusable choices without dates, and preserves drafts while switching
views or recovering from access changes. Reviewer controls simulate failure and
access. No application, authentication, clinical-data or AI requests are added.

Patient printing, Jasper replacement, automatic scheduling and dashboards are
outside this export MVP. OpenELIS keeps its own Carbon styling; Catalyst keeps
its approved Workbench styling. Owner design approval, application implementation,
real-source parity and deployment remain separately recorded milestones.

### Design-readiness update: v1.3

The reporting landing page now gives equal weight to creating a new export and
rerunning saved report settings. New exports retain the three-step builder. Users
choose the report type before fields, search only that type's field catalog, see
common filters first, and reveal additional filters when needed. Saved report
settings open directly at a fresh reporting period and keep field editing available.

The review step adds direct Change actions, treats the CSV file name separately
from optional saved report settings, and uses **Create CSV** as the primary action.
The queue distinguishes continuing the current draft from starting a new export,
uses named actions, and adapts to narrow screens. Preview-only permission and
failure controls remain outside the staff workflow. These changes preserve the
three row families, full field catalog, permission rules, retained input, queue
recovery and companion-release requirement.

### Column-builder update: v1.4

Step 1 now pairs a searchable, grouped **Available fields** browser with a numbered
**Your CSV columns** list. Add and Remove replace the checkbox grid; Move up and
Move down let users build the actual export order. The preview, review, saved
settings, submitted job, retry and download all preserve that order. Narrow
screens offer one-tap switching between the two lists without losing choices.

The owner approved this direction on 2026-09-12. BR-009's fixed catalog ordering
was an unnecessary restriction: deterministic output requires an explicit order,
not one mandatory order for everyone. The catalog still supplies sensible defaults
and stable header labels. FR-1 and the related tests below supersede the old
checkbox, accordion and selected-tag requirements for columns only; filter tags
and the full field/permission coverage remain required.

### Grouped-catalog candidate: v1.5

The owner requested a working iteration to try before deciding on the interaction.
Categories remain useful as headings, including in search results. This candidate
replaces exclusive category tabs with one continuous catalog: groups start collapsed,
several can be opened together, search covers field and group names, and ordered CSV columns remain
beside the catalog. Group controls never clear the search. Clearing search restores
the earlier browsing folds. Expand all and Collapse all act on the current catalog
or search results without changing selections. Compact rows and a scrolling catalog keep search handy.
Selected columns now have a drag grip for moving several positions in one gesture,
compact stacked up/down chevrons, and a separate remove icon. The insertion line
shows the destination; cancelling a drag retains the original order.

This is a mock/spec review candidate, not final owner approval or a production
change. It retains v1.4 ordering, permissions, saved settings and queue behavior.
FR-1-002/010/011 below describe the candidate; R4 records whether it should become the
implementation baseline. The narrow-screen list switcher is retained for this trial.

### Changelog: v1.0 → v1.1

| # | Change | Sections |
|---|---|---|
| 1 | **Grain families introduced.** Variable domains are grouped into three mutually exclusive grain families (Sample & Testing, Referrals, Non-Conformance). An export draws from exactly one family; the wizard locks the others once a selection is made. Replaces the v1.0 free-mix model and BR-012's partial join rules. | 4.1, 5, 8 (BR-012, BR-015), 10, 12 |
| 2 | **Quality Control domain removed.** Deferred from the seven-domain MVP. The original no-model rationale is superseded by the 2026-09-12 code audit below; export mapping and its separate review remain outstanding. | 4.1, 5, 9 |
| 3 | **Selections show labels, never just a count** (Constitution II amendment, 2026-07-09). Step 1 originally used dismissible tags (replaced by the labeled, ordered column list in v1.4); all filter MultiSelects retain selected-value tags. | 4.1, 4.2, 12 |
| 4 | **Duplicate saved-config name = confirm & overwrite** (resolves v1.0 FR/AC contradiction in favor of FR-7-002). | 4.7, 9, 12 |
| 5 | **Thresholds live in the existing General Configuration → Printed Reports Configuration admin page.** No new admin page. All limits (sync row/date thresholds, max date range, active job limit, saved-config limit, retention days) are named configuration properties. | 4.5, 8 |
| 6 | **Maximum date range cap added** (default 90 days, configurable), was previously only a risk-mitigation note on OGC-479. | 4.2, 8 (BR-002), 10 |
| 7 | **Data model aligned to OpenELIS conventions**: entities extend `BaseObject<String>` (String IDs), Liquibase changesets required, explicit non-FHIR justification, `grainFamily` column added to `DataExportJob`. | 5 |
| 8 | **Derived/sourced variables annotated**: `resultValue` type resolution, `referenceRange`/`abnormalFlag` computed from ResultLimit, program fields sourced from ObservationHistory, `loincCode` sparse. Status filter values mapped to real StatusService statuses. | 4.2, 5 |
| 9 | **API paths aligned to `/rest/` controller convention** (Constitution IV); ownership rule made explicit (BR-016); CSV format defined (BR-017); async worker & restart recovery defined (BR-018); notification mechanism specified (FR-6-012). | 6, 8, 11 |
| 10 | **Section 4.8 FR IDs renumbered** (FR-8-00x) to fix collision with Saved Configurations. Testing Requirements section added (Constitution V). | 4.8, 13 |
| 11 | **Family color coding & wayfinding helpers.** Each grain family has an assigned color used consistently across group headers, card edge-stripes, the selection summary, and a new Step 1 legend, so users can see which variables travel together *before* selecting anything. Once locked, a persistent helper banner names the active family and offers "Clear all selections" to switch. | 4.1 (FR-1-008, FR-1-009), 7, 9 |

---

## Table of Contents

1. Executive Summary
2. Problem Statement
3. User Roles & Permissions
4. Functional Requirements
5. Data Model
6. API Endpoints
7. UI Design
8. Business Rules
9. Localization
10. Validation Rules
11. Security & Permissions
12. Acceptance Criteria
13. Testing Requirements
14. Design Revision and Implementation Readiness

---

## 1. Executive Summary

The Custom Data Export feature gives authorized laboratory staff a self-service tool to extract structured CSV data from OpenELIS Global without requiring LLM configuration or DBA intervention. Users select from a curated catalog of variables within one of three **grain families**, Sample & Testing, Referrals, or Non-Conformance, apply date range and lab section filters, and receive an estimated row count before submission. Small reports download immediately; large reports are processed asynchronously via a personal report queue with download notification. OpenELIS reporting is delivered independently of Catalyst and AI. Catalyst independently queries its configured OpenELIS source; reuse of this export schema, variable catalog or queue is not an integration prerequisite. Shared organizational sign-in and equivalent lab-unit/identifying-field authorization require separate implementation; there is no application link, embedded Catalyst UI or report-criteria transfer in the agreed integration design.

**Out of scope:** Quality Control export remains a separate follow-on to the approved seven-domain MVP. Current OpenELIS code now includes a QC model; the earlier claim that none exists is superseded. Its export fields, row meaning and access mapping still require a separate design review before adding a QC grain family.

---

## 2. Problem Statement

**Current state:** Generating custom data extracts from OpenELIS Global requires either running preconfigured Jasper reports (which cover a limited set of fixed queries), writing ad hoc SQL, or requesting data from a system administrator. No self-service mechanism exists for variable-composition data export.

**Impact:** Lab managers, QA officers, and program case managers cannot independently generate the operational reports they need for accreditation submissions, TAT monitoring, QC reviews, or program follow-up. This creates bottlenecks and reliance on technical staff for routine data needs. Users with data needs outside the fixed Jasper report set have no recourse.

**Proposed solution:** A structured 3-step report builder wizard in the Reports section allows users to select variables from predefined groups within a single grain family, apply date and section filters, preview estimated row counts, and receive their data as a CSV file, either immediately for small requests or via an async queue for larger ones. RBAC ensures users only export data from lab sections they are authorized to access, and PII fields require explicit two-tier additional permissions.

---

## 3. User Roles & Permissions (permission keys superseded by v1.6 A4 and V-D)

| Role | Access Level | Notes |
|---|---|---|
| Lab Technician | Build & download personal exports | Scoped to assigned lab sections; no PII by default |
| Lab Manager | Build & download personal exports | Scoped to assigned sections; may hold PII permissions |
| QA Officer | Build & download personal exports | Scoped to assigned sections |
| Case Manager | Build & download personal exports | May hold PII permissions. *Note: program-level scoping (beyond lab section scoping) is NOT enforced in this phase, Case Managers are scoped by lab section like all other roles.* |
| System Administrator | Full | Access to all sections; may hold PII permissions |

**Required permission keys:**

- `DATA_EXPORT`, Required to access the Custom Data Export page and My Report Queue, submit jobs, and download results. All other export permissions are additive to this base key.
- `DATA_EXPORT_PII_DEMOGRAPHICS`, Required to include patient demographics (name, DOB, sex) in an export. Without this key, the Demographics variable group is visible but locked with a lock icon.
- `DATA_EXPORT_PII_IDENTIFIERS`, Required to include strong patient identifiers (national ID, program codes, phone, address) in an export. Without this key, the Identifiers variable group is visible but locked.

**Permission seeding (Liquibase):** The three permission keys are added to the role-module tree via Liquibase changeset. On migration, `DATA_EXPORT` is granted to roles that currently hold access to the Reports menu; the two PII keys are granted to **no roles by default**, administrators grant them explicitly. The changeset MUST include a rollback.

---

## 4. Functional Requirements

### 4.1 Report Builder, Step 1: Variable Selection

**FR-1-001:** The report builder MUST be a 3-step wizard rendered with a Carbon `ProgressIndicator`: (1) Choose columns, (2) Set Filters, (3) Review & Submit. Users may navigate backwards freely; forward navigation from Step 1 requires at least one column.

**FR-1-002:** Step 1 MUST ask the user to choose a plain-language report type before choosing fields. Each type maps to one grain family. A searchable **Available fields** browser shows that family's domain groups alongside **Your CSV columns**. The complete catalog, including clearly restricted groups, remains browsable. Once columns exist, show the chosen type compactly with an explicit change-and-clear action.

| Grain Family | Domain Groups | Output Row Grain |
|---|---|---|
| **SAMPLE_TESTING** | Sample / Order; Test Results; Patient Demographics *(🔒 `DATA_EXPORT_PII_DEMOGRAPHICS`)*; Patient Identifiers *(🔒 `DATA_EXPORT_PII_IDENTIFIERS`)*; Turnaround Time | One row per test result per accession when Test Results or Turnaround Time variables are selected; otherwise one row per accession |
| **REFERRAL** | Referrals | One row per referred analysis |
| **NON_CONFORMANCE** | Non-Conformance / Rejections | One row per non-conforming event |

All groups within the chosen report type are initially collapsed in one continuous
catalog. Category headings expand or collapse independently; opening one never
closes another. Search matches field labels and category names across the whole
report type and keeps matches grouped. Each search edit reveals matching groups;
users can then fold individual result groups without clearing the search. Clearing
search restores the earlier browsing folds. Each heading shows how many of that
category's fields are already selected. New categories use the same grouping
interaction without adding navigation tabs. **Expand all** and **Collapse all**
apply to the currently displayed groups; during search they never reveal unrelated
groups or change the saved browsing folds. Outside search, fields open only through
an individual group action or Expand all. Examples and saved settings also start
with groups collapsed while retaining their selected columns. Search never changes
selected columns.

**FR-1-003:** Available fields MUST show the display name and an explicit **Add** action, changing to **Added** when selected. Adding appends a field once; duplicate additions are prevented. Do not show technical sourcing annotations in staff-facing labels; Section 5 retains those implementation details and the complete catalog.

**FR-1-004:** Patient Demographics and Patient Identifiers groups MUST remain visible, labeled **Identifying data**, with an explanation of required access and audited exports. Without the corresponding permission, Add is unavailable and visibly **Restricted**, with guidance to contact an administrator. Previously selected fields remain visible after access loss; they are not silently removed (BR-004). The technical permission key belongs in administrative help.

**FR-1-005:** Each eligible domain offers **Add all shown**, appending missing visible matches in catalog order without moving existing columns. When every shown field is selected, **Remove shown** removes only those visible matches. Searching limits these actions to the shown matches. Locked fields cannot be added; selected restricted fields can still be deliberately removed.

**FR-1-006:** **Your CSV columns** MUST show a count, full labels, numbered positions and a Remove action for each column. Labels remain visible while browsing/searching on desktop. At narrow widths, **Available fields** and **Your columns** switch between panels in one action and retain all choices; do not squeeze both lists into unreadable columns. The Next button is disabled when no columns remain. This satisfies Constitution II's labels requirement without selected-variable tags.

**FR-1-007:** Column selection and its exact order MUST survive backward navigation, overview/queue visits and access recovery. Navigation does not reset or re-sort choices.

**FR-1-008 (Report-type integrity):** The report-type choice MUST occur before field selection and determine the submitted grain family. After any field is selected, switching type requires the explicit **Change type and clear fields** action. The client MUST never submit mixed-family keys, and the server MUST continue to enforce BR-015.

**FR-1-009 (Report-type guidance):** Each report-type choice MUST name the type, describe its purpose in plain language and state its output row meaning. Color MAY reinforce the choice but MUST NOT be the only distinction. The chosen type remains visible in the selection summary and review step.

**FR-1-010:** Search and group controls MUST use labeled inputs and semantic buttons with visible keyboard focus. Group buttons expose expanded state and control their own field list. Search stays above a keyboard-scrollable catalog and reports matching field/group counts. Clear search returns focus to the input. Group changes, no-match results and column edits MUST retain search text and selected-column order. Search does not hide the selected-column list on desktop or clear its state on narrow screens. Compact rows retain readable labels and usable Add controls.

**FR-1-011 (Column order):** Each selected column MUST have a drag grip for moving directly to another position, compact stacked up/down buttons, and a separate remove icon. Show an insertion line during dragging; commit the order only on a valid drop. Cancelling or dropping outside the list retains the order. Keep the buttons usable without dragging; the focused grip also supports ArrowUp/ArrowDown for adjacent moves and Home/End for first/last position. Keep focus on the moved control, announce its new position, and make boundary actions unavailable. All icon controls require accessible names identifying the column. Removing a column moves focus to a surviving adjacent control, or the field search when empty. New selections append; existing choices retain relative order. The displayed order is the authoritative `selectedVariables` sequence (BR-009).

**FR-1-012 (Layout preview):** Show CSV headers in the chosen order, with a keyboard-scrollable table on small screens. The design mock may show explicitly fictional sample rows for supported fields; other choices show a clearly labeled header-only layout. This is a column-layout preview, not a query or filtered-data preview: browsing fields must not retrieve clinical rows. Final review shows the same ordered labels.

### 4.2 Report Builder, Step 2: Filters

**FR-2-001:** Step 2 MUST include a mandatory date range filter using two `DatePickerInput` fields: "Date From" and "Date To". Both fields are required. The date anchor depends on the export's grain family:
- **SAMPLE_TESTING**, sample collection date
- **REFERRAL**, referral sent date
- **NON_CONFORMANCE**, rejection/NCE date

Date From and Date To are inclusive calendar dates in the laboratory server's
configured timezone. Include the whole final day; do not interpret it as midnight
at the start of that day. The first virology slice uses collection dates.

**FR-2-002:** Step 2 MUST include a Lab Section `MultiSelect` populated with the lab sections the current user has access to. If the user has access to exactly one section, it MUST be pre-selected and the control MUST be read-only. If the user has access to multiple sections, no sections are pre-selected by default (selecting none is equivalent to selecting all accessible sections).

**FR-2-003:** Step 2 MUST include an optional Sample Status `MultiSelect` filter (SAMPLE_TESTING family only; hidden for other families). Displayed values map to OpenELIS `StatusService` sample statuses:

| Display Value | StatusService Mapping *(dev-verify exact enum)* |
|---|---|
| Received | `SampleStatus.Entered` |
| In Progress | `SampleStatus.Started` |
| Completed | `SampleStatus.Finished` |
| Cancelled | `SampleStatus.Canceled` |

> *v1.0 listed "Resulted" and "Validated" as sample statuses; these are analysis-level states in OpenELIS and have been removed from this filter.*

**FR-2-004:** Step 2 MUST include an optional Result Status `MultiSelect` filter, disabled (greyed with tooltip) when no variables from the Test Results domain are selected. Displayed values map to OpenELIS `StatusService` analysis statuses:

| Display Value | StatusService Mapping *(dev-verify exact enum)* |
|---|---|
| Preliminary (technically accepted) | `AnalysisStatus.TechnicalAcceptance` |
| Validated (finalized) | `AnalysisStatus.Finalized` |
| Corrected | Correction state per existing correction workflow |

**FR-2-005:** Step 2 MUST include an optional Priority `MultiSelect` filter with values: Routine, Urgent, STAT.

**FR-2-006:** Step 2 MUST include an optional Referring Site `ComboBox` with search, allowing users to filter by a single referring facility.

**FR-2-007:** Both date fields are required, but an empty form MUST NOT show a
reversed-range error. After the user attempts to continue, each missing field MUST
show its own required error. The "Date To" field shows "Date To must be on or after
Date From" only when both values exist and the order is invalid. Continue remains
unavailable for missing, reversed or over-limit periods.

**FR-2-008:** Filter state MUST persist when the user navigates backwards from Step 3 to Step 2. Navigating back does not reset filter selections.

**FR-2-009 (Labels, not counts):** All `MultiSelect` filters MUST render their selected values as visible dismissible tags (Carbon `FilterableMultiSelect` selected-item tags or an adjacent tag row), never a bare count. Per Constitution Principle II, a count MAY appear alongside the labels, never instead of them.

**FR-2-010 (Maximum date range):** The date range MUST NOT exceed the configured maximum (`dataExport.maxDateRangeDays`, default 90). If exceeded, the Date To field MUST display `invalidText`: "Date range cannot exceed {max} days." The "Next" button MUST be disabled while this error is active. The limit is also enforced server-side (Section 10).

**FR-2-011 (Test filter):** When Test Results variables are selected, provide an
optional test selector using the existing Carbon `ComboBox`/filter conventions.
Show the selected test by name in Step 3 and saved configurations. An empty
selection means all eligible tests; one selected test restricts the result rows
to that test. Backend IDs, catalog lookup and enforcement are verified during
implementation. It must not replace the authorized lab-section restriction.

**FR-2-012 (Progressive filter disclosure):** The reporting period, date basis,
authorized lab scope and any selected test/result status MUST be visible without
opening another panel. Less common filters such as sample status, priority and
referring site MAY be grouped under **More filters**. Collapsing that group retains
all values and displays a plain-language summary of any active filters.

### 4.3 Report Builder, Step 3: Review & Submit

**FR-3-001:** Step 3 MUST show the report type and selected columns' full labels in their actual CSV order, with a count and numbered positions; also show the reporting period, lab sections by name (or All accessible sections), and selected optional filters by name. Direct Change actions preserve the current order and filters.

**FR-3-002:** Step 3 MUST include an optional **File name** `TextInput`. If left blank on submission, the system auto-generates `[Domains]_[DateFrom]_to_[DateTo]` (for example, `Test_Results_2026-01-01_to_2026-03-31`). Maximum 100 characters. This name is distinct from the saved report-settings name in FR-7-002.

**FR-3-003:** Step 3 MUST automatically fetch a row count estimate via `POST /rest/reports/data-export/estimate` when the user arrives at Step 3 (not on button click). A skeleton/loading state MUST be shown while the estimate is pending. If estimation fails or times out, an `InlineNotification` with kind `warning` MUST be displayed: "Row count estimate unavailable. The export will be queued for processing." The user can still submit.

**FR-3-004:** Based on the estimate response:
- If `routedAsync: false` → display `InlineNotification` kind `info`: "This report will download immediately (~{count} rows)."
- If `routedAsync: true` → display `InlineNotification` kind `info`: "This report will be queued, you will be notified when it is ready (~{count} rows, ~{wait} min)."

**FR-3-005:** Clicking **Create CSV** triggers `POST /rest/reports/data-export/jobs`. The button may add "and add to queue" when the estimate predicts async processing. On success:
- Sync (200): Browser initiates file download immediately; `InlineNotification` kind `success` confirms: "Your export is downloading."
- Async (202): `InlineNotification` kind `success` confirms queuing and includes a "View My Report Queue" link.

**FR-3-006:** Submitting an export MUST retain the current variables and filters while the job generates and after failure or retry. Users can return from My Report Queue to review or adjust those choices without rebuilding the request. Loading a saved configuration or re-running an expired job still requires fresh dates (FR-7-001).

### 4.4 Row Estimation (superseded by v1.6 A1)

**FR-4-001:** The `/rest/reports/data-export/estimate` endpoint MUST execute a `COUNT(*)` query using the same filter predicates as the full export, but without materializing result rows. Response schema:
```json
{ "estimatedRows": 12450, "routedAsync": true, "estimatedWaitSeconds": 45 }
```

**FR-4-002:** The estimate MUST complete within 5 seconds. If the query exceeds 5 seconds, the endpoint MUST return a timeout response (HTTP 200 with `{ "estimatedRows": null, "timedOut": true, "routedAsync": true }`). The UI MUST display a warning that the estimate is unavailable and assume the export will be queued.

**FR-4-003:** The row estimate displayed to the user MUST be prefixed with a tilde to indicate approximation (e.g., "~12,450 rows estimated"). It MUST NOT be presented as exact.

**FR-4-004 (Query strategy):** Export and estimate queries MUST be composed via HQL or the JPA Criteria API, native SQL is prohibited (Constitution IV). If join performance across the Sample→SampleItem→Analysis→Result chain proves inadequate, a read-optimized database view MAY be introduced **via Liquibase changeset** and mapped as a read-only entity; this decision and its rationale MUST be documented in the implementation PR.

### 4.5 Sync vs Async Routing (superseded by v1.6 A1; FR-5-004 by B4)

**FR-5-001:** If `estimatedRows ≤ dataExport.syncRowLimit` (default 5,000) AND the date range span is ≤ `dataExport.syncDateRangeDays` (default 7 calendar days), the job MUST be routed synchronously. The CSV is generated within the HTTP request/response and returned as a file download with `Content-Disposition: attachment`.

**FR-5-002:** If either threshold is exceeded, the job MUST be routed asynchronously. `POST /rest/reports/data-export/jobs` returns HTTP 202 with the job ID. The job enters the async processing queue.

**FR-5-003:** If a sync job exceeds 30 seconds of server-side generation time, it MUST be automatically promoted to async. The HTTP response transitions to 202 with the job ID. The frontend MUST handle a delayed 202 response gracefully by redirecting to the queue view with an explanatory notification.

**FR-5-004 (Configuration):** All data export limits MUST be exposed as named configuration properties at the specified **Admin → General Configuration → Printed Reports Configuration** location (new "Data Export" property group, no new admin page). Verify the corresponding configuration component in the implementation checkout; the design location is not proof that a reusable page already exists:

| Property | Default | Description |
|---|---|---|
| `dataExport.syncRowLimit` | 5000 | Max estimated rows for sync routing |
| `dataExport.syncDateRangeDays` | 7 | Max date range (days) for sync routing |
| `dataExport.maxDateRangeDays` | 90 | Hard cap on export date range |
| `dataExport.maxActiveJobs` | 5 | Max concurrent QUEUED+GENERATING jobs per user |
| `dataExport.maxSavedConfigs` | 20 | Max saved configurations per user |
| `dataExport.jobRetentionDays` | 7 | Days a READY file is retained before expiry |

All user-facing messages referencing these limits MUST interpolate the configured value, no hardcoded limit numbers in i18n strings.

### 4.6 My Report Queue Page (location amended by v1.6 B1; Delete removed by B2)

**FR-6-001:** The My Report Queue page MUST display a paginated Carbon `DataTable` of the current user's export jobs, defaulting to jobs created in the last 30 days, sorted by most-recently-created first.

**FR-6-002:** Each queue row MUST display the following columns: Job Name, Domains, Date Range, Submitted At, Status, Rows / File Size, and Actions.

At narrow widths the same information MUST reflow into readable row cards instead
of requiring horizontal scrolling. Status-specific primary actions use visible
labels: Download, Cancel, Retry or Re-run. Details and Delete remain secondary.

**FR-6-003:** Job statuses MUST use Carbon `Tag` kinds as follows:

| Status | Tag Kind |
|---|---|
| QUEUED | `purple` |
| GENERATING | `blue` |
| READY | `green` |
| FAILED | `red` |
| EXPIRED | `gray` |
| CANCELLED | `warm-gray` |

**FR-6-004:** READY jobs MUST display a primary "Download" button. Clicking it triggers a file download via `GET /rest/reports/data-export/jobs/{id}/download`. Downloading does NOT change job status, repeat downloads are permitted until expiry.

**FR-6-005:** QUEUED jobs MUST display a ghost "Cancel Job" button. Confirming cancellation transitions the job to CANCELLED and removes it from the processing queue. A destructive confirmation `Modal` MUST be shown before cancellation executes.

**FR-6-006:** FAILED jobs MUST display a secondary "Retry" button. Clicking Retry re-submits an identical job (new job record, same ordered `selectedVariables` and `filterSpec`) and routes it through the standard sync/async evaluation. The original failed job remains in the queue.

**FR-6-007:** EXPIRED jobs MUST display a ghost "Re-run" button. Clicking Re-run navigates the user to the Report Builder with all variable selections in their saved order and optional filters pre-populated from the expired job's parameters. The date range is NOT pre-populated, the user must set a new date range before submitting.

**FR-6-008:** READY and EXPIRED jobs MUST display the row count and file size (e.g., "4,312 rows · 847 KB") in the Rows / File Size column.

**FR-6-009:** QUEUED jobs MUST display an estimated wait time (e.g., "~2 min") in the Rows / File Size column. The estimate is computed as queue position × rolling average generation time of the last 20 completed jobs (see BR-018).

**FR-6-010:** Any job in any status EXCEPT GENERATING may be deleted from the queue. A ghost "Delete" action MUST be available via an `OverflowMenu` per row. Deleting a READY job purges both the record and the output file from storage. Attempting to delete a GENERATING job MUST show an error notification.

**FR-6-011:** The queue page MUST automatically poll `GET /rest/reports/data-export/jobs` every 15 seconds while any job is in QUEUED or GENERATING status. Polling MUST stop when no active jobs exist. The DataTable MUST update in place without a full page reload.

**FR-6-012 (Cross-page notification):** When an async job transitions to READY or FAILED, an in-app notification (banner) MUST be displayed, even if the user has navigated to a different page. **Mechanism:** an app-shell-level notification context polls `GET /rest/reports/data-export/jobs?status=QUEUED,GENERATING` every 30 seconds while the user has known active jobs (tracked in app state after a submission or a queue page visit); on a transition to READY or FAILED, the banner is shown. Polling stops when no active jobs remain. WebSockets/push are out of scope for this phase. The notification for READY jobs MUST include a direct download link.

**FR-6-013 (Draft-aware queue navigation):** The queue MUST distinguish
**Continue current export** from **New export**. Continue returns to the retained
builder state. New export starts a clean builder only after the user chooses that
action; it MUST NOT silently reopen or silently discard the previous draft.

**FR-6-014 (Return to export overview):** The sidebar's **Custom Data Export**
item and a visible **Export overview** control in both the builder and queue MUST
return to the reporting landing page. Returning preserves the current draft,
including fields, filters, dates and step. **Continue current export** on the
landing page resumes that draft; only **Start a new export** deliberately resets
it. The return control MUST remain available when the sidebar is hidden, and
keyboard users MUST be able to return and resume without losing focus.

### 4.7 Saved Report Configurations (sharing per v1.6 A3; archive per B3; names per C10)

**FR-7-001:** The reporting landing page MUST show the current user's saved report settings by name, sorted most-recently-used first, beside the new-export entry point. Choosing **Use report** loads its report type, ordered columns and non-date filters and opens Step 2 for a fresh reporting period. The user can return to Step 1 to edit fields. Dates are never saved or pre-populated.

**FR-7-002:** On Step 3, saving report settings MUST be optional and collapsed by default behind **Save these report settings for later**. Opting in reveals a distinct **Saved report name** input and Save action. Clicking Save creates a `DataExportSavedConfig`. If the name already exists for the user, an accessible confirmation modal asks whether to replace it. Confirming updates the existing record in place, including the chosen column order; cancelling makes no change.

**FR-7-003:** Saved report settings are accessible from the reporting landing page and the Step 3 save section only. Managing names and deletion is done from the landing page or a linked management dialog; management MUST NOT compete with Create CSV on the review step.

**FR-7-004:** A user MAY have up to `dataExport.maxSavedConfigs` (default 20) saved configurations. Attempting to exceed the limit MUST display an error notification: "You have reached the maximum of {max} saved configurations. Delete one before saving a new one."

**FR-7-005:** Saved configurations are personal, they are not visible to or shareable with other users in this phase.

**FR-7-006 (Stale key handling):** On load, the server MUST validate saved variable keys against the current catalog; unknown keys are silently excluded from the loaded selection and the UI shows a warning notification listing the dropped variables.

### 4.8 User Preferences

**FR-8-001:** The user's items-per-page selection for the queue MUST be persisted to their server-side user profile and restored on subsequent sessions. Default: 20. Browser local storage MUST NOT be used for preference persistence. A `UserDataExportPreference` record is created on first explicit preference change; if no record exists, the default of 20 is applied silently. *(Renumbered from FR-7-001 in v1.0 to fix the ID collision with Saved Report Configurations.)*

---

## 5. Data Model

### Conventions (Constitution IV & VI)

- All new entities extend `BaseObject<String>`, **IDs are String** (numeric, sequence-generated via `@GenericGenerator`), with inherited `sys_user_id` and `lastupdated`. The v1.0 `Long` ID types were incorrect.
- All schema changes ship as **Liquibase changesets** with rollback scripts; no direct DDL.
- **No FHIR exposure (Principle III justification):** these entities are internal reporting infrastructure, job bookkeeping, preferences, and audit records. They carry no clinical data themselves and are not exchanged with external systems, so no `fhir_uuid` column or FHIR transform is required. The *exported data* originates from FHIR-mapped clinical entities, but the export artifact is a flat CSV outside FHIR scope.
- JPA annotations only, no `.hbm.xml` mappings.

### New Entities

**DataExportJob**, Represents one export request.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | String | Yes | Primary key (sequence) |
| userId | String | Yes | FK to SystemUser |
| jobName | String | Yes | User-provided or auto-generated; max 100 chars |
| jobStatus | Enum | Yes | QUEUED, GENERATING, READY, FAILED, CANCELLED, EXPIRED |
| routingType | Enum | Yes | SYNC, ASYNC |
| grainFamily | Enum | Yes | SAMPLE_TESTING, REFERRAL, NON_CONFORMANCE |
| selectedVariables | JSON | Yes | Authoritative CSV column order as a list of unique variable keys; all keys MUST belong to `grainFamily` (BR-009/015) |
| filterSpec | JSON | Yes | Serialized filter state (dateFrom, dateTo, labSectionIds, testIds, sampleStatuses, resultStatuses, priorities, referringSiteId) |
| estimatedRowCount | Integer | No | From pre-flight estimate; null if estimate timed out |
| actualRowCount | Integer | No | Set on successful completion |
| outputFileKey | String | No | Storage key for generated CSV; null until READY. Files stored on the server filesystem under a configured export directory (`dataExport.storagePath`); object storage out of scope this phase |
| outputFileSizeBytes | Long | No | Set on successful completion |
| createdAt | Timestamp | Yes | Job submission time |
| startedAt | Timestamp | No | When async generation began |
| completedAt | Timestamp | No | When generation finished (success or failure) |
| expiresAt | Timestamp | No | Set to completedAt + `dataExport.jobRetentionDays` when status transitions to READY |
| errorMessage | String | No | Set on FAILED; max 1000 chars |
| parentJobId | String | No | FK to DataExportJob; set when this job is a retry of a prior job |

**DataExportJobSection**, Lab sections in scope for audit trail.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | String | Yes | Primary key |
| jobId | String | Yes | FK to DataExportJob |
| labSectionId | String | Yes | FK to existing test section entity |

**UserDataExportPreference**, One record per user, upserted on change.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | String | Yes | Primary key |
| userId | String | Yes | FK to SystemUser; unique constraint |
| itemsPerPage | Integer | Yes | Default: 20 |

**DataExportSavedConfig**, A named, reusable report configuration saved by a user.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | String | Yes | Primary key |
| userId | String | Yes | FK to SystemUser |
| configName | String | Yes | User-provided name; max 100 chars; unique per user (overwrite-with-confirmation updates in place) |
| grainFamily | Enum | Yes | SAMPLE_TESTING, REFERRAL, NON_CONFORMANCE |
| selectedVariables | JSON | Yes | Same ordered structure as `DataExportJob.selectedVariables`; restore without re-sorting |
| filterSpec | JSON | Yes | Same structure as `DataExportJob.filterSpec`, date range is excluded (never saved) |
| createdAt | Timestamp | Yes | none |
| updatedAt | Timestamp | Yes | Updated on overwrite/rename |

**PiiAccessLog**, Immutable record created when PII variables are included in an export.

| Field | Type | Required | Notes |
|---|---|---|---|
| id | String | Yes | Primary key |
| jobId | String | Yes | FK to DataExportJob |
| userId | String | Yes | FK to SystemUser |
| piiTier | Enum | Yes | DEMOGRAPHICS, IDENTIFIERS |
| accessedAt | Timestamp | Yes | Server-generated at job submission; not user-editable |

### Variable Catalog

The following variable keys are valid values in the `selectedVariables` JSON array. The catalog is also returned by `GET /rest/reports/data-export/variables` (each entry includes its domain, grain family, PII tier, and a `derived` flag). Variables marked **[derived]** are computed at export time, not read from stored columns; variables marked **[sourced]** require resolution from a non-obvious source table, both carry implementation notes below their table.

#### Grain Family: SAMPLE_TESTING

**Domain: SAMPLE_ORDER**

| Variable Key | Display Name | Notes |
|---|---|---|
| accessionNumber | Accession Number | none |
| collectionDate | Collection Date | none |
| collectionTime | Collection Time | none |
| receivedDate | Received Date | none |
| receivedTime | Received Time | none |
| orderDate | Order Date | none |
| sampleType | Sample Type | none |
| sampleStatus | Sample Status | Mapped via StatusService (see FR-2-003) |
| priority | Priority | Routine / Urgent / STAT |
| referringSite | Referring Site / Facility | none |
| requestingProvider | Requesting Provider | none |
| labSection | Lab Section | none |
| numberOfTests | Number of Tests Ordered | **[derived]** count of analyses on the sample |

**Domain: TEST_RESULTS**

| Variable Key | Display Name | Notes |
|---|---|---|
| testName | Test Name | none |
| loincCode | LOINC Code | Nullable, LOINC coverage is sparse in most installations; blank when unmapped |
| resultValue | Result Value | **[derived]** type-aware resolution, see note |
| resultUnit | Result Unit | none |
| referenceRange | Reference Range | **[derived]** from ResultLimit by patient age/sex at test time, see note |
| resultStatus | Result Status | Mapped via StatusService (see FR-2-004) |
| abnormalFlag | Abnormal Flag | **[derived]** result vs. ResultLimit bounds (H / L / Critical), see note |
| dateResulted | Date Resulted | none |
| enteredBy | Entered By (Technician) | Display name |
| validatedBy | Validated By | Display name |
| validationDate | Validation Date | none |
| resultNotes | Result Notes / Comments | none |

> **`resultValue` resolution rule:** Result is type-polymorphic. Dictionary results MUST be resolved to their dictionary display text (not the stored ID); multiselect dictionary results MUST be joined into one cell with `; ` separators; numeric results MUST apply the test's significant-digit rules; free-text results are exported verbatim. One output cell per result row in all cases.
>
> **`referenceRange` / `abnormalFlag` computation:** neither is a stored Result column. Both MUST be computed from the applicable `ResultLimit` for the patient's age and sex **at the time of the test**, matching the logic used by results entry/validation screens. `abnormalFlag` values: `H`, `L`, `Critical`, blank.
>
> **Cross-reference:** this is the same abnormal-flag signal `designs/reports/positivity-rate.md`'s `ALL_ABNORMAL` match mode uses to define positivity for numeric-result tests (BR-003 in that FRS). A raw per-result export using this column agrees with that report's aggregate rate for any test using `ALL_ABNORMAL`. Ad hoc `SPECIFIC_CODES` positivity definitions aren't exportable as a static column here, since they're chosen per report run rather than being a property of the result.

**Domain: PATIENT_DEMOGRAPHICS** *(🔒 Requires `DATA_EXPORT_PII_DEMOGRAPHICS`)*

| Variable Key | Display Name | Notes |
|---|---|---|
| patientName | Patient Name | "LastName, FirstName" format; sourced from Person |
| dateOfBirth | Date of Birth | none |
| sex | Sex / Gender | none |

**Domain: PATIENT_IDENTIFIERS** *(🔒 Requires `DATA_EXPORT_PII_IDENTIFIERS`)*

| Variable Key | Display Name | Notes |
|---|---|---|
| nationalId | National / External ID | **[sourced]** PatientIdentity by identity type |
| programPatientCode | Program Patient Code | **[sourced]** ObservationHistory by observation type (HIV, TB, etc.), see note |
| programEnrollment | Program Enrollment | **[sourced]** ObservationHistory by observation type, see note |
| phoneNumber | Phone Number | Sourced from Person |
| address | Address | Sourced from Person/address parts |

> **Program fields:** `programPatientCode` and `programEnrollment` are not columns, they are `ObservationHistory` records keyed by `ObservationHistoryType`. The implementation MUST resolve them by type name and handle absence (blank cell). Dev-verify the exact type names used by the target installations.

**Domain: TURNAROUND_TIME**

*All TAT fields are **[derived]** at export time from existing timestamps via date arithmetic, they are not stored columns. TAT variables force the one-row-per-test-result grain.*

| Variable Key | Display Name | Notes |
|---|---|---|
| orderToResultMinutes | Order to Result (min) | Computed: dateResulted − orderDate |
| receivedToValidatedMinutes | Received to Validated (min) | Computed: validationDate − receivedDate |
| orderToCollectionMinutes | Order to Collection (min) | Computed: collectionDate − orderDate |
| collectionToReceivedMinutes | Collection to Received (min) | Computed: receivedDate − collectionDate |
| resultedToValidatedMinutes | Resulted to Validated (min) | Computed: validationDate − dateResulted |

#### Grain Family: REFERRAL

**Domain: REFERRALS**

| Variable Key | Display Name | Notes |
|---|---|---|
| referralAccessionNumber | Accession Number | none |
| referringLab | Referring Lab | none |
| referredTestName | Referred Test Name | none |
| referralDate | Referral Date | Date anchor for this family |
| referralResultValue | Referral Result Value | none |
| referralResultDate | Referral Result Date | none |
| referralStatus | Referral Status | Pending / Received / Complete |

#### Grain Family: NON_CONFORMANCE

**Domain: NON_CONFORMANCE**

| Variable Key | Display Name | Notes |
|---|---|---|
| ncAccessionNumber | Accession Number | none |
| rejectionReason | Rejection Reason | none |
| rejectionDate | Rejection Date | Date anchor for this family |
| rejectionStage | Rejection Stage | Pre-analytical / Analytical / Post-analytical |
| rejectedBy | Rejected By | Display name |

> **Deferred from this MVP:** the QUALITY_CONTROL domain (qcLotNumber, qcTestName, qcResultValue, qcPassFail, qcDate, analyzerInstrument, qcTechnician). Current OpenELIS has `QCResult` and `QCControlLot` entities; the old no-model rationale is retired. Mapping these proposed export fields, their row meaning and access rules belongs to a separately reviewed QC export follow-on. No QC field is silently added to this approved catalog.

---

## 6. API Endpoints

> **Path convention:** endpoints use the existing OpenELIS `/rest/` controller convention per Constitution IV (`@RequestMapping("/rest/{module}")`). Patient Report Print Queue is a design reference, not a verified implementation dependency; no printing-queue controller is required before these endpoints can be implemented.

All endpoints are **scoped to the authenticated user** (BR-016): job and saved-config resources belonging to another user return HTTP 404.

| Method | Path | Description | Permission |
|---|---|---|---|
| GET | `/rest/reports/data-export/variables` | List variable catalog with domain, grain family, PII and derived flags | `DATA_EXPORT` |
| POST | `/rest/reports/data-export/estimate` | Estimate row count for given filter spec | `DATA_EXPORT` |
| POST | `/rest/reports/data-export/jobs` | Submit new export job (sync or async) | `DATA_EXPORT` |
| GET | `/rest/reports/data-export/jobs` | List current user's jobs | `DATA_EXPORT` |
| GET | `/rest/reports/data-export/jobs/{id}` | Get single job status (owner only) | `DATA_EXPORT` |
| GET | `/rest/reports/data-export/jobs/{id}/download` | Download completed CSV file (owner only) | `DATA_EXPORT` |
| DELETE | `/rest/reports/data-export/jobs/{id}` | Cancel (QUEUED) or delete a job (owner only) | `DATA_EXPORT` |
| GET | `/rest/reports/data-export/preferences` | Get current user's queue preferences | `DATA_EXPORT` |
| PUT | `/rest/reports/data-export/preferences` | Update current user's queue preferences | `DATA_EXPORT` |
| GET | `/rest/reports/data-export/saved-configs` | List current user's saved configurations | `DATA_EXPORT` |
| POST | `/rest/reports/data-export/saved-configs` | Save a new named configuration | `DATA_EXPORT` |
| PUT | `/rest/reports/data-export/saved-configs/{id}` | Rename or overwrite a saved configuration (owner only) | `DATA_EXPORT` |
| DELETE | `/rest/reports/data-export/saved-configs/{id}` | Delete a saved configuration (owner only) | `DATA_EXPORT` |

**POST `/rest/reports/data-export/estimate`, Request Body:**
```json
{
  "selectedVariables": ["accessionNumber", "testName", "resultValue"],
  "filterSpec": {
    "dateFrom": "2026-01-01",
    "dateTo": "2026-03-31",
    "labSectionIds": ["12", "15"],
    "testIds": [],
    "sampleStatuses": ["FINISHED"],
    "resultStatuses": ["FINALIZED"],
    "priorities": [],
    "referringSiteId": null
  }
}
```
**Response:** `{ "estimatedRows": 12450, "routedAsync": true, "estimatedWaitSeconds": 45, "timedOut": false }`

*The grain family is derived server-side from `selectedVariables`; a request mixing families is rejected with HTTP 422 (BR-015).*

**POST `/rest/reports/data-export/jobs`, Request Body:**
```json
{
  "jobName": "Hematology TAT Q1 2026",
  "selectedVariables": ["accessionNumber", "testName", "resultValue"],
  "filterSpec": { "dateFrom": "2026-01-01", "dateTo": "2026-03-31", ... }
}
```
- **Sync (200):** CSV file with `Content-Disposition: attachment; filename="<jobName>.csv"`
- **Async (202):** `{ "jobId": "4821", "jobName": "Hematology TAT Q1 2026", "routedAsync": true }`

**GET `/rest/reports/data-export/jobs`, Query Parameters:**

| Parameter | Type | Description |
|---|---|---|
| status | String | Comma-separated status filter; omit for all |
| page | Integer | 0-indexed page number |
| pageSize | Integer | Items per page |

---

## 7. UI Design

See the paired design artifacts:
- `custom-data-export.html`, authoritative interactive review workflow.
- `custom-data-export-example.js`, fictional August 2026 fixture and downloadable CSV helper.
- `custom-data-export.jsx`, thin compatibility wrapper that renders the HTML workflow; it contains no second design.

### Navigation Path

Two new menu items are added to the Reports section of the left navigation sidebar, alongside the patient-report entries shown in the design. Verify existing navigation in the implementation checkout; this export work does not implement a patient printing queue:

- **Reports → Custom Data Export**, The 3-step report builder wizard
- **Reports → My Report Queue**, The async job queue for data exports

### Key Screens

1. **Reporting landing page**, equally clear Start a new export and Use a saved report paths
2. **Report Builder, Step 1 (Field selection)**, explicit report type, grouped available-field browser, permission-aware Add actions, ordered selected columns and a CSV layout preview
3. **Report Builder, Step 2 (Filters)**, required reporting period and lab scope; common filters visible; less common filters under More filters with retained values
4. **Report Builder, Step 3 (Review & Submit)**, direct Change actions, row estimate, optional file name, optional saved report settings and Create CSV
5. **My Report Queue**, responsive job list with named Download / Cancel / Retry / Re-run actions, draft-aware navigation and 15-second polling

### Interaction Patterns

- **`ProgressIndicator`** for wizard step tracking; back navigation free; forward requires validation
- **Plain-language report-type choices** before field selection; color may reinforce but never carries meaning alone
- **Searchable grouped catalog + ordered native list** composed with Carbon search, expandable groups, buttons and layout primitives; independently expanded groups and per-group Add all shown / Remove shown
- **Full column labels with a drag grip, compact up/down chevrons and a separate remove icon**; retain named keyboard-operable buttons and grip shortcuts as alternatives to dragging. Use a native ordered list rather than interactive controls inside ARIA listbox options.
- **Dismissible `Tag`s** remain for filter values; the column list itself displays selection labels (Constitution II)
- **Field labels show display names only**, no technical sourcing annotations (FR-1-003)
- **`DatePicker`** with Carbon built-in `invalidText` for date validation
- **`MultiSelect`** for lab sections (pre-scoped to user's authorized sections)
- **`InlineNotification`** for row estimate, routing preview (sync/async), and job submission feedback
- **Responsive `DataTable`** with named primary actions and 15-second auto-polling for queue

---

## 8. Business Rules

**BR-001:** A job is routed SYNC if `estimatedRows ≤ dataExport.syncRowLimit` AND the date range spans ≤ `dataExport.syncDateRangeDays`. If either threshold is exceeded, the job is routed ASYNC. Both thresholds are configured in Admin → General Configuration → Printed Reports Configuration (FR-5-004).

**BR-002:** A job MUST have at least one variable selected (enforced UI and API) and a date range applied (both Date From and Date To required). The date range MUST NOT exceed `dataExport.maxDateRangeDays` (default 90), enforced server-side with error key `error.dataExport.dateRangeTooLarge`. Unbounded full-table exports are not permitted.

**BR-003:** All export queries MUST be scoped to lab sections the requesting user is currently authorized to access, enforced server-side. An explicitly requested unauthorized lab section MUST result in a clear access-denied response, not a silently narrowed export. Recheck the requested scope before generation and access to the generated file before download. A denied request returns no clinical data and preserves the builder's choices for review.

**BR-004:** PII variable keys (`patientName`, `dateOfBirth`, `sex`, `nationalId`, `programPatientCode`, `programEnrollment`, `phoneNumber`, `address`) require the corresponding current `DATA_EXPORT_PII_DEMOGRAPHICS` or `DATA_EXPORT_PII_IDENTIFIERS` permission. Recheck before generation and download. If requested identifying fields are no longer authorized, deny the operation with an explanation and retain the draft; do not silently remove columns or release a previously generated file containing unauthorized data. This rule supersedes the earlier silent-column-omission behavior and is enforced server-side regardless of what the UI submitted.

**BR-005:** A sync job that exceeds 30 seconds of server-side generation MUST be automatically promoted to ASYNC status. The HTTP response transitions to 202 with the job ID. The UI MUST handle a delayed 202 gracefully by displaying a notification and linking to the queue.

**BR-006:** Completed READY jobs expire `dataExport.jobRetentionDays` (default 7) days after `completedAt`. On expiry, the job transitions to EXPIRED status and the output file is purged from storage. The `DataExportJob` record and associated `PiiAccessLog` entries are retained indefinitely for audit purposes.

**BR-007:** A GENERATING job MUST NOT be cancelled. The Cancel action is only available for QUEUED jobs. The UI MUST not render the Cancel button for GENERATING rows. If a DELETE request is received for a GENERATING job, the API MUST return HTTP 409 Conflict.

**BR-008:** A `PiiAccessLog` entry MUST be created at job submission time (not at download time) for each PII tier included in the job's `selectedVariables`. If both DEMOGRAPHICS and IDENTIFIERS variables are selected, two separate log entries are created.

**BR-009:** CSV columns MUST follow the explicit order of the unique keys in `selectedVariables`, as arranged by the user. The same ordered sequence drives header labels and row values. Preserve it in preview, review, saved configurations, immutable submitted jobs, retry, expired-job restoration and downloads. Catalog order is a default for examples/bulk addition, never a server-side override of the user's order. Existing configurations retain their stored sequence; identical ordered requests remain deterministic. This replaces the former mandatory catalog-order rule.

**BR-010:** A maximum of `dataExport.maxActiveJobs` (default 5) concurrent active jobs (QUEUED + GENERATING combined) are permitted per user at any time. Submitting a job that would exceed this limit MUST return HTTP 429 with error key `error.dataExport.jobLimitExceeded` (message interpolates the configured limit).

**BR-011:** The "Re-run" action on an EXPIRED job pre-populates the Report Builder with the expired job's `selectedVariables` and optional filter fields (statuses, priority, site). The date range MUST NOT be pre-populated, the user must set a new date range before submitting. This prevents accidental resubmission of stale date ranges.

**BR-012 (Row grain per family):** Output row grain is determined by the job's grain family (see FR-1-002): SAMPLE_TESTING exports are one row per test result per accession when Test Results or TAT variables are selected, otherwise one row per accession; REFERRAL exports are one row per referred analysis; NON_CONFORMANCE exports are one row per non-conforming event. *(Replaces the v1.0 cross-domain join rules, which are superseded by BR-015.)*

The first virology slice selects result fields and therefore emits one row per
individual result. Preserve distinct result records even when accession or display
values repeat; deduplication by display values is not permitted. It initially
includes validated results. Verify corrected-result representation against the
production model before accepting that slice; this is not permission to silently
omit corrected records or an assertion that the fictional fixture proves it.

**BR-013:** CANCELLED jobs are retained in the queue view for 24 hours after cancellation, then automatically deleted. Their `PiiAccessLog` entries (if any) are retained.

**BR-014:** Retry jobs (created via the Retry action) set `parentJobId` to the ID of the failed job, creating an auditable chain for repeated failures.

**BR-015 (Grain family integrity):** All keys in `selectedVariables` MUST belong to a single grain family. The server derives the family from the submitted keys and MUST reject any request mixing families with HTTP 422 and error key `error.dataExport.mixedGrainFamilies`, regardless of client-side enforcement (FR-1-008).

**BR-016 (Ownership):** All job, download, and saved-config resources are scoped to their owning user. A request for another user's resource MUST return HTTP 404 (not 403, to avoid resource-existence disclosure). Administrator cross-user queue visibility is out of scope for this phase.

**BR-017 (CSV format):** Exports are RFC 4180 CSV: UTF-8 with BOM (for Excel compatibility), comma delimiter, double-quote escaping. Dates use ISO 8601 (`yyyy-MM-dd`; timestamps `yyyy-MM-dd HH:mm`) in the laboratory server's timezone. Null values are empty cells. The header row uses the catalog's canonical English display names (fixed, not localized) so column headers are stable for downstream tooling regardless of the submitting user's locale. Stable header labels do not imply a fixed column order; BR-009 governs ordering.

**BR-018 (Async worker & recovery):** Async jobs are processed by a single background executor (Spring `TaskExecutor`/`@Scheduled` polling loop), FIFO by `createdAt`, one job at a time per application instance. On application startup, any job found in GENERATING status MUST be transitioned to FAILED with `errorMessage` "Interrupted by system restart" (retryable via the standard Retry action); QUEUED jobs survive restarts untouched. `estimatedWaitSeconds` = queue position × rolling average generation time of the last 20 completed jobs (fallback 60s when no history exists).

---

## 9. Localization

All UI text is externalized. **Per Constitution VII, keys are added to `en.json` ONLY**, all other locales come from Transifex. The following i18n keys must be added:

| i18n Key | Default English Text |
|---|---|
| `heading.dataExport.builderTitle` | Custom Data Export |
| `heading.dataExport.queueTitle` | My Report Queue |
| `heading.dataExport.step1` | Choose columns |
| `heading.dataExport.step2` | Set Filters |
| `heading.dataExport.step3` | Review & Submit |
| `heading.dataExport.queueTable` | Export Jobs |
| `label.dataExport.domain.sampleOrder` | Sample / Order |
| `label.dataExport.domain.testResults` | Test Results |
| `label.dataExport.domain.patientDemographics` | Patient Demographics |
| `label.dataExport.domain.patientIdentifiers` | Patient Identifiers |
| `label.dataExport.domain.turnaroundTime` | Turnaround Time |
| `label.dataExport.domain.referrals` | Referrals |
| `label.dataExport.domain.nonConformance` | Non-Conformance / Rejections |
| `label.dataExport.family.sampleTesting` | Sample & Testing |
| `label.dataExport.family.referral` | Referrals |
| `label.dataExport.family.nonConformance` | Non-Conformance |
| `label.dataExport.family.activeExport` | {family} report |
| `heading.dataExport.reportType` | What kind of information do you need? |
| `label.dataExport.reportType.help` | Choose one report type so every CSV row has a clear meaning. |
| `label.dataExport.family.desc.sampleTesting` | Orders, results, patients & turnaround times · one row per test result |
| `label.dataExport.family.desc.referral` | Tests referred to other labs · one row per referred analysis |
| `label.dataExport.family.desc.nonConformance` | Rejected samples & non-conforming events · one row per event |
| `message.dataExport.reportTypeBanner` | You're building a {family} report. |
| `button.dataExport.changeReportType` | Change type and clear fields |
| `label.dataExport.variablesSelected` | {count} fields selected |
| `label.dataExport.selectAll` | Add all shown |
| `button.dataExport.removeShown` | Remove shown |
| `heading.dataExport.availableFields` | Available fields |
| `heading.dataExport.yourColumns` | Your CSV columns ({count}) |
| `label.dataExport.searchFieldsPlaceholder` | Search all fields and groups… |
| `button.dataExport.clearFieldSearch` | Clear search |
| `button.dataExport.expandAllGroups` | Expand all |
| `button.dataExport.collapseAllGroups` | Collapse all |
| `label.dataExport.groupAddedCount` | {selected} / {total} added |
| `label.dataExport.scrollableCatalog` | Scrollable field catalog |
| `button.dataExport.addField` | Add {field} |
| `label.dataExport.addedField` | Added {field} |
| `button.dataExport.removeField` | Remove {field} |
| `button.dataExport.moveFieldUp` | Move {field} up |
| `button.dataExport.moveFieldDown` | Move {field} down |
| `button.dataExport.dragField` | Drag {field} to reorder |
| `label.dataExport.dragFieldKeyboardHelp` | Arrow keys move one position. Home moves to the first position and End to the last. |
| `label.dataExport.columnOrderHelp` | Drag a handle to change column order, or use the arrows. |
| `message.dataExport.columnMoved` | {field} moved to column {position}. |
| `message.dataExport.columnAdded` | {field} added. {count} columns. |
| `message.dataExport.columnRemoved` | {field} removed. {count} columns. |
| `message.dataExport.shownFieldsChanged` | {count} shown fields {action}. {total} columns. |
| `message.dataExport.catalogFields` | {count} fields across {groups} groups |
| `message.dataExport.matchingFields` | {count} matching fields across {groups} groups |
| `message.dataExport.noFieldMatches` | No fields match your search. |
| `message.dataExport.noColumns` | Add fields to build your CSV. |
| `label.dataExport.restrictedField` | Restricted |
| `heading.dataExport.csvPreview` | CSV preview |
| `label.dataExport.csvPreviewRegion` | Scrollable CSV preview |
| `label.dataExport.previewLayoutOnly` | Column layout only; no clinical rows are retrieved. |
| `label.dataExport.fieldSearch` | Find a field |
| `placeholder.dataExport.fieldSearch` | Search fields... |
| `label.dataExport.piiLocked` | Requires additional identifying-data access |
| `label.dataExport.piiTag` | Identifying data |
| `tooltip.dataExport.piiTag` | Contains patient-identifying data. Additional access is required and exports are audited. |
| `label.dataExport.dateFrom` | Date From |
| `label.dataExport.dateTo` | Date To |
| `label.dataExport.labSections` | Lab Sections |
| `label.dataExport.allSections` | All accessible sections |
| `label.dataExport.sampleStatus` | Sample Status |
| `label.dataExport.resultStatus` | Result Status |
| `label.dataExport.priority` | Priority |
| `label.dataExport.referringSite` | Referring Site |
| `label.dataExport.exportName` | File name |
| `label.dataExport.estimatedRows` | ~{count} rows estimated |
| `label.dataExport.estimatingRows` | Estimating row count... |
| `label.dataExport.jobName` | Job Name |
| `label.dataExport.domains` | Domains |
| `label.dataExport.dateRange` | Date Range |
| `label.dataExport.submittedAt` | Submitted At |
| `label.dataExport.status` | Status |
| `label.dataExport.rowsFileSize` | Rows / File Size |
| `label.dataExport.status.queued` | Queued |
| `label.dataExport.status.generating` | Generating |
| `label.dataExport.status.ready` | Ready |
| `label.dataExport.status.failed` | Failed |
| `label.dataExport.status.expired` | Expired |
| `label.dataExport.status.cancelled` | Cancelled |
| `label.dataExport.estimatedWait` | ~{minutes} min wait |
| `label.dataExport.rowsFileSummary` | {rows} rows · {size} |
| `button.dataExport.next` | Next |
| `button.dataExport.back` | Back |
| `button.dataExport.submit` | Create CSV |
| `button.dataExport.download` | Download |
| `button.dataExport.cancelJob` | Cancel Job |
| `button.dataExport.retry` | Retry |
| `button.dataExport.rerun` | Re-run |
| `button.dataExport.delete` | Delete |
| `button.dataExport.viewQueue` | View My Report Queue |
| `button.dataExport.newExport` | New Export |
| `button.dataExport.continueExport` | Continue current export |
| `button.dataExport.moreFilters` | Show more filters |
| `button.dataExport.fewerFilters` | Hide more filters |
| `button.dataExport.change` | Change |
| `message.dataExport.routeSync` | This report will download immediately (~{count} rows). |
| `message.dataExport.routeAsync` | This report will be queued, you will be notified when it is ready (~{count} rows, ~{wait} min). |
| `message.dataExport.submitSuccess.sync` | Your export is downloading. |
| `message.dataExport.submitSuccess.async` | Your export has been queued. You will be notified when it is ready. |
| `message.dataExport.jobReady` | Your export "{name}" is ready to download. |
| `message.dataExport.jobFailed` | Your export "{name}" failed. Please retry or adjust your filters. |
| `message.dataExport.estimateUnavailable` | Row count estimate unavailable. The export will be queued for processing. |
| `message.dataExport.cancelSuccess` | Export job cancelled. |
| `message.dataExport.deleteSuccess` | Export job deleted. |
| `message.dataExport.empty` | No export jobs found |
| `message.dataExport.emptySubtext` | You have not generated any exports yet. Use the Report Builder to create your first export. |
| `message.dataExport.cancelConfirm` | Are you sure you want to cancel this export job? This action cannot be undone. |
| `error.dataExport.noVariables` | Select at least one variable to continue. |
| `error.dataExport.noDateFrom` | Date From is required. |
| `error.dataExport.noDateTo` | Date To is required. |
| `error.dataExport.invalidDateRange` | Date To must be on or after Date From. |
| `error.dataExport.dateRangeTooLarge` | Date range cannot exceed {max} days. |
| `error.dataExport.mixedGrainFamilies` | Selected variables must all belong to the same data family. |
| `error.dataExport.jobLimitExceeded` | You have reached the maximum of {max} active export jobs. Please wait for a job to complete before submitting a new one. |
| `error.dataExport.submitFailed` | Failed to submit export. Please try again. |
| `error.dataExport.downloadFailed` | Failed to download export. Please try again. |
| `error.dataExport.deletingGenerating` | A generating job cannot be deleted. Use Cancel Job to stop a queued job. |
| `nav.dataExport.builderMenuItem` | Custom Data Export |
| `nav.dataExport.queueMenuItem` | My Report Queue |
| `placeholder.dataExport.exportName` | e.g. Hematology TAT Q1 2026 |
| `placeholder.dataExport.referringSite` | Search referring sites... |
| `placeholder.dataExport.labSections` | Select lab sections... |
| `label.dataExport.savedConfig.loadHeading` | Use a saved report |
| `label.dataExport.savedConfig.selectPlaceholder` |, Select saved report settings, |
| `label.dataExport.savedConfig.saveHeading` | Save these report settings for later |
| `label.dataExport.savedConfig.saveSubtext` | Save fields, column order and filters to reuse. The reporting period is not saved. |
| `label.dataExport.savedConfig.nameLabel` | Saved report name |
| `label.dataExport.savedConfig.namePlaceholder` | e.g. Hematology Monthly TAT |
| `button.dataExport.loadConfig` | Use report |
| `button.dataExport.saveConfig` | Save report settings |
| `button.dataExport.deleteConfig` | Delete saved report |
| `message.dataExport.configSaveSuccess` | Saved report "{name}" updated. |
| `message.dataExport.configLoadSuccess` | Saved report "{name}" loaded. Choose a fresh reporting period. |
| `message.dataExport.configOverwriteConfirm` | Saved report settings named "{name}" already exist. Replace them? |
| `message.dataExport.configStaleVariables` | Some saved variables are no longer available and were removed: {variables} |
| `message.dataExport.configDeleteConfirm` | Are you sure you want to delete the saved configuration "{name}"? |
| `message.dataExport.configDeleteSuccess` | Configuration deleted. |
| `error.dataExport.configLimitExceeded` | You have reached the maximum of {max} saved configurations. Please delete one before saving a new configuration. |
| `error.dataExport.configNameRequired` | Configuration name is required. |

> **Removed in v1.1:** `label.dataExport.domain.qualityControl` (QC domain cut), `error.dataExport.configNameDuplicate` (replaced by `message.dataExport.configOverwriteConfirm`). Limit-bearing messages now interpolate `{max}` instead of hardcoding 5/20.

---

## 10. Validation Rules

| Field | Rule | Error Key |
|---|---|---|
| selectedVariables | Must contain at least one unique key; preserve submitted order | `error.dataExport.noVariables` |
| selectedVariables | All keys must belong to one grain family (server-derived; HTTP 422 on violation) | `error.dataExport.mixedGrainFamilies` |
| selectedVariables (PII keys) | Must match user's current PII permission tier at generation and download | Explained access denial; retain draft and release no unauthorized CSV (BR-004) |
| filterSpec.dateFrom | Required | `error.dataExport.noDateFrom` |
| filterSpec.dateTo | Required; must be ≥ dateFrom | `error.dataExport.noDateTo` / `error.dataExport.invalidDateRange` |
| filterSpec date range | Must not exceed `dataExport.maxDateRangeDays` (server + client) | `error.dataExport.dateRangeTooLarge` |
| jobName (if provided) | Max 100 characters | none |
| configName | Required on save; max 100 characters | `error.dataExport.configNameRequired` |
| Active concurrent jobs | Max `dataExport.maxActiveJobs` per user (QUEUED + GENERATING); HTTP 429 | `error.dataExport.jobLimitExceeded` |
| Saved configs | Max `dataExport.maxSavedConfigs` per user; HTTP 422 | `error.dataExport.configLimitExceeded` |
| labSectionIds | All explicitly requested IDs must be in the user's currently authorized sections | Explained access denial; retain draft rather than silently narrowing scope (BR-003) |

---

## 11. Security & Permissions (permission keys superseded by v1.6 A4 and V-D)

| Action | Required Permission | UI Behavior if Denied |
|---|---|---|
| View Custom Data Export page | `DATA_EXPORT` | Menu item hidden; direct URL returns HTTP 403 |
| View My Report Queue page | `DATA_EXPORT` | Menu item hidden; direct URL returns HTTP 403 |
| Submit an export job | `DATA_EXPORT` | Submit button hidden; API returns HTTP 403 |
| Download a completed export | `DATA_EXPORT` + resource ownership | Download button hidden; API returns HTTP 403 (no permission) / 404 (not owner) |
| Access another user's job or saved config | (never permitted) | API returns HTTP 404 (BR-016) |
| Select Patient Demographics variables | `DATA_EXPORT_PII_DEMOGRAPHICS` | Group visible with restricted Add actions; API denies unauthorized requests explicitly (BR-004) |
| Select Patient Identifier variables | `DATA_EXPORT_PII_IDENTIFIERS` | Group visible with restricted Add actions; API denies unauthorized requests explicitly (BR-004) |

**Ownership (BR-016):** every job, download, and saved-config endpoint verifies the resource belongs to the authenticated user; non-owned resources return HTTP 404 to avoid disclosing resource existence. Administrator cross-user visibility is out of scope this phase.

**Section scoping (enforced at API layer):** All export queries MUST be filtered to the lab sections mapped to the current user's active roles. If a user's role is modified during a session to remove section access, subsequent API calls MUST reflect the updated scoping immediately.

**PII audit logging:** All jobs that include Patient Demographics or Patient Identifier variable keys MUST create a `PiiAccessLog` entry at job submission time. The log is immutable and cannot be deleted via any API endpoint.

**Mid-session permission loss:** If `DATA_EXPORT` is removed from the user's role while they have the page open, the next API call MUST return HTTP 403. Explain the denial, block generation/download, and retain the unsubmitted report choices through access recovery. Do not discard the draft through an unconditional redirect. Previously generated output must also be checked against current lab-section and identifying-field access before download (BR-003/004).

---

## 12. Acceptance Criteria

### Functional

- [ ] **[FR-1-001, FR-7-001, Section 3]** User with `DATA_EXPORT` permission reaches a reporting landing page with equally clear new-export and saved-report paths; starting new opens the three-step builder
- [ ] **[FR-1-002, FR-1-003, FR-1-010]** Explicit report-type selection shows all matching domain headings collapsed in one catalog; field/group-name search expands only grouped matches without losing selections or coverage
- [ ] **[FR-1-004]** Patient Demographics and Patient Identifiers groups are visible with restricted Add actions and identifying-data access guidance for users without respective `DATA_EXPORT_PII_DEMOGRAPHICS` / `DATA_EXPORT_PII_IDENTIFIERS` permissions
- [ ] **[FR-1-005]** Add all shown appends missing matches once, retaining existing order; Remove shown removes only visible matches; restricted fields cannot be added
- [ ] **[FR-1-006]** Numbered CSV-column list shows full labels and count, with Remove for each; desktop search retains visible selected columns, narrow layout offers one-tap switching; Next is disabled when empty
- [ ] **[FR-1-007]** Navigating back from Step 2 or 3 to Step 1 preserves variable selections
- [ ] **[FR-1-008, BR-015]** Report type determines the grain family before field selection; switching after selection uses the explicit clear-and-change action; server rejects mixed-family submissions with HTTP 422
- [ ] **[FR-1-010]** Add fields from three groups, fold/open groups, search across categories and reorder columns without losing search or selections; multiple groups can stay open, new search reveals matches, clearing restores browsing folds and focus, and no-match results retain columns. Expand all / Collapse all work by keyboard and apply only to the displayed catalog or search groups
- [ ] **[FR-1-011/012, BR-009]** Drag a column across several positions in either direction; verify insertion feedback and cancellation without changes. Compact move buttons and grip keyboard shortcuts preserve focus, prevent duplicates and update header/value alignment. Preview, review, saved/reloaded configurations, immutable jobs, retries, expired re-runs and downloaded CSV retain the requested order.
- [ ] **[FR-2-001, FR-2-007]** Empty dates show no reversed-range error; Continue reveals field-specific required errors; a complete reversed or over-limit period blocks progression
- [ ] **[FR-2-002]** Lab Sections `MultiSelect` shows only user's authorized sections; single-section users see it pre-selected and read-only
- [ ] **[FR-2-004]** Result Status filter is disabled when no Test Results domain variables are selected
- [ ] **[FR-2-009]** All MultiSelect filters display selected values as visible dismissible tags, never a bare count
- [ ] **[FR-2-010, BR-002]** Date range exceeding the configured maximum shows `invalidText` and blocks progression; server rejects over-limit ranges independently
- [ ] **[FR-2-012]** Common filters are visible; More filters retains values when collapsed and summarizes active values
- [ ] **[FR-2-008]** Navigating back from Step 3 to Step 2 preserves filter selections
- [ ] **[FR-3-003]** Row estimate is fetched automatically on reaching Step 3; loading skeleton shown while pending; warning shown if estimate fails; user can still submit
- [ ] **[FR-3-004]** `InlineNotification` shows sync vs async routing based on threshold evaluation; estimated row count and wait time displayed
- [ ] **[FR-3-001, FR-3-002]** Review has direct Change actions for fields and filters; file name is clearly distinct from optional saved report settings
- [ ] **[FR-3-005, BR-001]** Create CSV downloads sync jobs immediately; async jobs return 202 and appear in queue with QUEUED status
- [ ] **[FR-3-006]** Variables and filters survive submission, queue navigation, generation failure and retry
- [ ] **[FR-6-001 – FR-6-013]** My Report Queue shows all user jobs; correct status `Tag` kinds per status; named Download/Cancel/Retry/Re-run actions remain reachable on narrow screens; queue auto-polls every 15 seconds while active jobs exist; polling stops when no active jobs
- [ ] **[FR-6-004]** Download does not change job status; repeat downloads permitted until expiry
- [ ] **[FR-6-012]** READY/FAILED transition triggers an in-app banner even on other pages (app-shell poller); READY banner includes a download link
- [ ] **[FR-6-013]** Continue current export restores the retained draft; New export deliberately starts clean
- [ ] **[FR-6-014]** Return from the builder or queue to the export overview, including with a hidden sidebar; resume the same fields, dates and step, or load a saved report with fresh dates required
- [ ] **[BR-006]** Jobs expire per configured retention days after completion; status transitions to EXPIRED; file no longer downloadable; Re-run option available
- [ ] **[BR-010]** Submitting a job beyond the configured active-job limit returns HTTP 429 with `error.dataExport.jobLimitExceeded` displayed as `InlineNotification` kind `error`
- [ ] **[BR-012]** SAMPLE_TESTING jobs with Test Results/TAT variables produce one row per test result per accession; Sample/Order-only jobs produce one row per accession; REFERRAL jobs one row per referred analysis; NON_CONFORMANCE jobs one row per NCE event
- [ ] **[BR-003, BR-004]** Server rechecks lab scope and identifying-field access before generation and download; revoked access gives an explained denial, releases no unauthorized CSV and retains the draft without silently changing its fields or explicit lab selection
- [ ] **[BR-016]** Requesting another user's job, download, or saved config returns HTTP 404
- [ ] **[BR-017]** Output CSV is UTF-8 with BOM, RFC 4180, ISO 8601 dates, canonical English headers

### Non-Functional

- [ ] **[Constitution VII]** All UI strings use i18n keys, zero hardcoded English text in JSX; new keys added to `en.json` only
- [ ] **[FR-4-002]** Row estimate endpoint responds within 5 seconds under normal conditions
- [ ] **[OGC-483]** Saved report operations (save, load and delete) complete within one second under normal conditions; retain the existing story performance requirement
- [ ] **[Section 11]** All permissions enforced at both UI layer (hidden/disabled controls) and API layer (HTTP 403 for unauthorized requests)
- [ ] **[Constitution II]** All components use Carbon Design System from `@carbon/react`; no Bootstrap, Tailwind, or custom component libraries
- [ ] **[FR-8-001]** User preferences (items per page) persisted server-side; browser local storage not used
- [ ] **[Constitution VII]** Feature verified with the `fr` locale loaded, no untranslated key strings visible *(v1.0 referenced Malagasy, which is not in the supported locale set)*

### Integration

- [ ] **[Integration boundary]** OpenELIS exports work with Catalyst and AI unavailable. Shared export APIs or a Catalyst wizard are not required for this release. Real cross-application sign-in and equivalent authorization are verified separately under the integration roadmap.
- [ ] **[Queue consistency]** My Report Queue uses the specified Carbon `DataTable` and status `Tag` conventions, OpenELIS `/rest/` controllers and server-side preferences. Reuse compatible patient printing components if present; the design reference alone does not establish a reusable implementation.
- [ ] **[BR-008, Section 11]** `PiiAccessLog` entries created at job submission time for all jobs including PII variables; verified in database after test submission
- [ ] **[Companion release]** Build containing OGC-479 without OGC-481 has async submission disabled (over-threshold requests rejected with guidance to narrow the range), enforced only if the stories ever ship separately, which is not planned

### Saved Report Settings

- [ ] **[FR-7-001]** Landing page lists the user's saved report settings beside Start a new export; Use report restores type, fields and non-date filters at Step 2 with blank dates
- [ ] **[FR-7-002]** Save these report settings is off by default; opting in reveals a distinct name and Save action
- [ ] **[FR-7-002]** Saving with a duplicate name opens an accessible confirmation `Modal`; confirming replaces the existing config in place; cancelling makes no change
- [ ] **[FR-7-004]** Exceeding the configured saved-config limit returns `error.dataExport.configLimitExceeded`; user must delete one before saving
- [ ] **[FR-7-005]** Saved configurations are stored server-side in `DataExportSavedConfig`; date range is NOT persisted; personal to the user; persist across sessions
- [ ] **[FR-7-006]** Loading a config containing retired variable keys drops them silently and shows a warning listing the removed variables

---

## 13. Testing Requirements (Constitution V)

**Backend (JUnit 4 + Mockito; >80% line coverage on new code via JaCoCo):**
- Unit tests for the query-builder service: variable→column mapping per grain family, inclusive lab-timezone date boundaries, filter predicate composition, revoked identifying-field access (BR-004), section scoping and access loss before generation/download (BR-003), grain family rejection (BR-015). Every test MUST satisfy the Inversion Test (V.6).
- Unit tests for routing logic (BR-001, BR-005) including threshold boundary cases and configuration overrides.
- ORM validation tests (V.4) for all five new entities, mapping correctness without a database connection.
- Integration test: `PiiAccessLog` row created on submission with PII variables; absent without (AC requirement).
- Worker tests: FIFO ordering, restart recovery (GENERATING→FAILED), expiry transition and file purge (BR-006, BR-018).

**Frontend (React Testing Library; >70% coverage on new components):**
- Landing and wizard state: new/saved entry paths, explicit report type, field search, tag dismissal, progressive filters, back-navigation persistence and validation gating.
- Queue: status-conditional named actions, draft-aware navigation, narrow presentation and polling start/stop.

**E2E (Playwright, new tests; no Cypress):**
1. Sync happy path: build small export → immediate download.
2. Async path: over-threshold export → 202 → queue shows QUEUED→READY → download.
3. PII lock: user without PII keys sees locked groups; submission never contains PII columns.
4. Report type: choose Referrals → matching catalog only → changing type after selection explicitly clears fields.
5. Saved report: save → landing page → load with blank dates → overwrite-confirm flow.

**CI gates:** `mvn spotless:check`, `mvn clean install`, Playwright suite, all green before merge to `develop`.



### MVP mock acceptance checkpoint

Continue with the [current design-readiness checkpoint](#14-design-revision-and-implementation-readiness).
Its acceptance covers the wizard, saved choices, queue recovery, reporting meaning,
access examples and fictional CSV limitation. Do not maintain a separate checklist here.

Technical checks and a published mock are not owner acceptance or application
implementation. The interactive HTML preview is the source for these mock paths;
its in-memory timers represent queue behavior without implementing a worker.

## 14. Design revision and implementation readiness

**Status (2026-10-20, v1.6):** the MVP is implemented and merged on `develop` (see Build reconciliation: v1.6). The checkpoints below are the dated design-readiness record and are not reopened. R4 is proposed closed by V-C C8 (keep the v1.5 grouped catalog, with search reaching fields inside collapsed groups). Slice ownership below is historical: Piotr delivered slices A to E as the ten-PR stack.

**Goal:** Deliver a reviewed, implementation-ready OpenELIS reporting MVP design
that supports an equal mix of new exports and rerunning familiar reports, while
retaining configurable fields, OpenELIS styling and reliable recovery.

**Status (2026-09-13):** v1.5 is a working candidate for owner testing. It keeps
categories as headings in a continuous catalog and grouped search results,
replacing the category tabs and their search reset. The owner remains undecided
about the interaction; requesting the iteration does not close R4. It starts from
`a620b09` (PR #321); the refreshed open PR list has no competing reporting change.

**Previous baseline (2026-09-12):** The owner approved the reporting defaults and then the
field-browser/ordered-column revision. v1.4 replaces the fixed-order rule and
checkbox selection in the same mock/spec; final owner review remains R4. The
revision starts from `cb4f82c` (PR #319), preserving the return-to-overview and
resume-draft fixes. A fresh open-PR check found no competing reporting change.
PR #320 is merged as `6028d4df603b3a482179b96148de4eeb30dd2394` and
[gallery deployment](https://github.com/DIGI-UW/openelis-work/actions/runs/34718413037)
passed. Its live HTML, specification and CSV helper were verified against source,
and the published column-builder and export-to-queue path were exercised.
The earlier v1.3 publication remains a dated baseline, not acceptance of v1.4.

### Artifact ownership

| Artifact | Responsibility |
| --- | --- |
| This specification, including section 14 | OpenELIS product requirements, this checkpoint's sequence, decisions and acceptance. Keep one progress register here. |
| [Interactive mock](custom-data-export.html) and [fictional example helper](custom-data-export-example.js) | Current OpenELIS review experience and downloadable fictional CSV. |
| [Gallery compatibility wrapper](custom-data-export.jsx) | Preserves existing registry and manifest links by rendering the authoritative HTML. It contains no competing workflow. |
| [Integration roadmap](https://github.com/pmanko/clinical-ai-validation-harness/blob/main/specs/openelis-reporting-catalyst-integration.md) | Cross-project milestones, source parity and shared-access decisions; links here for OpenELIS progress. |
| [Catalyst integration design](https://github.com/DIGI-UW/catalyst-ai/blob/main/docs/specs/openelis-reporting-integration/spec.md) | Catalyst's independent connected-source workflow. OpenELIS screens stay in this repository. |

### Delivery checkpoints

| ID | Work and acceptance | Status |
| --- | --- | --- |
| R1, Establish the implementation baseline | Inspect current OpenELIS code and relevant open/merged work for OGC-479, OGC-481 and OGC-483. Identify reusable components, duplicate efforts and missing behavior. Resolve product decisions that block the first implementation slice; record evidence and any owner decision here. | Baseline and reporting defaults approved; production mapping verification belongs to Slice A |
| R2, Revise mock and specification together | Implement the UX changes below in the existing review surface and reconcile every affected requirement, acceptance case and localization entry. Both new and repeat-report journeys remain complete. Every old requirement is retained, amended with rationale or explicitly deferred. | v1.5 grouped-catalog candidate implemented for review; retains v1.4 ordering and reporting scope |
| R3, Validate and publish for review | Run focused browser journeys and existing repository tests/build. Inspect desktop and narrow screenshots, keyboard/focus, recovery and downloaded CSV. Publish through the existing gallery, verify the actual live source revision/assets, and provide usable review links. | v1.5 local candidate: 278 tests and build pass; desktop/narrow screenshots inspected. PR #322 and local preview for owner testing; CI and public publication recorded separately |
| R4, Review and hand off | Record owner review and resolve blocking findings. Prepare small implementation slices linked to the existing stories, with code ownership, dependencies and behavioral acceptance. The first slice needs no unresolved product assumptions. | Handoff prepared below; owner testing the grouped-catalog interaction before selecting the implementation baseline |

### Baseline evidence: 2026-09-11

- OpenELIS `develop` was refreshed at `672c92a6`. The current Reports menu still
  routes Routine CSV to `CISampleRoutineExport` from
  `frontend/src/components/reports/Routine.jsx`.
- `CSVRoutineSampleExportReport.java` remains a synchronous, fixed-column generator.
  No configurable-field builder, personal saved-report store or personal async
  report queue was found in the current product path. The existing FHIR data-export
  status administration code serves a different purpose and is not reusable as
  the staff report queue without a deliberate design change.
- No open GitHub pull request or issue matching OGC-479, OGC-481, OGC-483,
  Custom Data Export or My Report Queue was found in `DIGI-UW/OpenELIS-Global-2`.
- At that inspection, Jira recorded OGC-479 as **Selected for Development**, assigned to
  mozzy mutesa; OGC-481 and OGC-483 are **Backlog** and unassigned. The three
  stories therefore describe the intended split but do not show an active
  implementation for the queue or saved reports.
- Reuse targets are Reports navigation, Carbon form/table patterns, localization
  and role-module permissions. Printed Reports Configuration and Patient Report
  Print Queue were also proposed as references; their implementation availability
  was not established; verify availability in the implementation checkout.

Baseline refreshed on 2026-09-12 at OpenELIS `develop`
`5ef1a5a31f9b59840fab1d8a508652acadc4ccc3`. Changes since `672c92a6` concern
order entry and translations; the inspected Routine CSV path is unchanged.
`Routine.jsx` still routes `CISampleRoutineExport`; its report class writes the
existing column-builder output synchronously using Windows-1252. The new contract
requires UTF-8 with BOM and explicit column order, so reusing that generator
unchanged cannot satisfy Slice A. A code search found no `DataExportJob`,
`DATA_EXPORT` or new job/saved-config/estimate endpoints. A fresh GitHub search
found no corresponding implementation PR; an unrelated merged catalog PR was
excluded. This establishes a baseline, not proof of every unmerged branch.
The same revision contains the persisted `qc_result` model in
`src/main/java/org/openelisglobal/qc/valueholder/QCResult.java` and a control-lot
model. The old no-QC-model claim is therefore corrected above; the approved MVP
catalog stays at seven domains while the separate QC export design remains open.

Jira was re-read and reconciled on 2026-09-12. OGC-479 remains assigned to
mozzy mutesa (Selected for Development); OGC-481 and OGC-483 remain unassigned
(Backlog). Description updates point to this specification and the live mock;
no assignment, priority or workflow status was changed.

| Retired story instruction | Current authority/disposition |
| --- | --- |
| v1.0 filenames and `/api/v1/reports/...` examples | Current mock/spec links and Section 6 `/rest/reports/...` contracts |
| Eight domains, checkbox grid, technical annotations, 1280px-only review | Seven domains/three report types; FR-1 field browser, ordered columns, plain labels and narrow-screen interaction |
| Silently exclude unauthorized columns; Catalyst must share export infrastructure | Explicit denial with retained choices (BR-003/004); independent Catalyst connection and separate integration milestones |
| Load saved settings in Step 1; management competing with Create CSV | FR-7 landing-page reruns, fresh period in Step 2, optional saving and separate management |
| Queue must copy the printing queue exactly | Reuse compatible components; export-specific ownership, responsive actions and FR-6 lifecycle remain authoritative |

Existing story requirements for persistence, limits, audit retention, failure
recovery, localization and saved-operation response time are retained. The mock
illustrates these flows; it does not implement server persistence or security.

The current mock/spec candidate retains v1.3/v1.4 behavior and revises catalog browsing:

- Give new exports and saved reports clear entry points. New exports retain three
  steps; a saved setup opens at a fresh reporting period, with field editing available.
- Make report type explicit before field selection and provide grouped search results
  and selected labels without removing permitted coverage. Within the chosen type,
  all groups start collapsed, open independently or through Expand all, and reveal
  matching fields automatically during search (FR-1-002/010).
  Preserve incompatible-family prevention and explain it separately from permissions.
- Keep the period, date basis, lab scope and active filters visible. Reveal less
  common filters on request; retain their values. Empty dates must not display a
  reversed-range error. Update FR-2-007 and the matching tests.
- Provide direct Change actions from review, preserving input and returning to
  review. Make Create CSV the primary action and saving a reusable setup optional;
  distinguish its name from the generated file name. Reconcile FR-7 and its acceptance.
- Clarify starting a new export versus continuing the retained draft. Keep Download,
  Retry and Re-run understandable and reachable on narrow screens; preserve failure,
  expiry and fresh-period behavior. Reconcile queue requirements and acceptance.
- Use existing Carbon components/patterns, including semantic field/group buttons,
  visible focus and clear error associations. Keep preview-only controls separate
  from the staff workflow. Reuse existing localization keys where appropriate.

The rationale is to reveal relevant choices without reducing capability, following
[Carbon form guidance](https://carbondesignsystem.com/patterns/forms-pattern/) and
[progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/).
Review editing follows the [check-answers pattern](https://design-system.service.gov.uk/patterns/check-answers/);
the paired lists follow [PatternFly dual-list guidance](https://www.patternfly.org/components/dual-list-selector/design-guidelines/).
The v1.5 candidate follows [Carbon's caution about tabs for cross-group comparison](https://carbondesignsystem.com/components/tabs/usage/)
and [explicit filtering guidance](https://carbondesignsystem.com/patterns/filtering/):
search and grouping affect the catalog, while selected columns remain stable.
Visible selected labels support [recognition rather than recall](https://www.nngroup.com/articles/ten-usability-heuristics/).
Move buttons avoid a [drag-only requirement](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
Use native lists with buttons: [ARIA listbox guidance](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
does not support interactive buttons inside an option.
These guides inform the design; they do not establish usability with lab staff.

### Decisions and implementation handoff

| Decision for the first complete path | Proposed review default | State |
| --- | --- | --- |
| Output rows | Sample & Testing, one row per individual result; repeated accessions are expected when an accession has multiple results | Approved 2026-09-12 |
| Reporting period | Inclusive collection dates in the laboratory server timezone | Approved 2026-09-12 |
| Result state | Validated results for the first virology path; corrected-result representation must be verified against the production model | Approved direction; mapping verification in Slice A |
| Duplicates and missing values | Preserve distinct result records; write missing values as blank CSV cells; never deduplicate by matching display values alone | Approved 2026-09-12 |
| Existing Routine CSV | Coexist during development; decide replacement only after CSV comparison and owner acceptance | Approved 2026-09-12 |
| Column selection and ordering | Available fields alongside Your CSV columns; explicit Add/Remove/Move controls; save and export the selected order instead of forcing catalog order | Approved 2026-09-12 |
| Catalog browsing candidate | Keep categories collapsed initially in a continuous list; search reveals grouped matches, manual group and Expand all / Collapse all actions retain search and ordered selections | Requested for testing and refined 2026-09-13; overall interaction choice remains open |
| Permission loss | Recheck access before generation and download, retain the draft, and explain denial. BR-003/004 and their acceptance/tests now reflect this. | Approved 2026-09-12 |

Approved entries govern the first complete export; the catalog candidate remains
open for review. These decisions do not reduce the
full reporting scope. BR-012 retains other families' row meanings. Routine CSV
coexists while the new export is developed. BR-003/004 now reject unauthorized
requests explicitly instead of silently changing their scope or columns. Validate
reuse, result identity and corrected-result mapping against actual OpenELIS code
in Slice A; do not infer implementation from this mock.

Start implementation with one complete, bounded export journey that includes
retrieval and failure recovery, then expand required coverage and saved-report
capabilities in manageable slices. The seven-domain product scope remains required
unless explicitly amended; the seven-column fictional example is not the whole MVP.
Preserve the companion-release requirement for export generation and its queue.

Each slice must name its existing story/owner or unassigned ownership, dependency,
affected component, completion behavior and relevant tests. Record actual
implementation, merge, deployment and acceptance separately when those stages begin.
Detailed application tasks should live with their owning OpenELIS work, linked here.

#### Manageable implementation slices

| Slice | Owning story | Concrete result | Dependencies and acceptance |
| --- | --- | --- | --- |
| A, one virology CSV path | OGC-479: mozzy mutesa; OGC-481: unassigned | Authorized user selects and orders the seven fictional-example fields, chooses an inclusive collection period, creates a job and retrieves a UTF-8 CSV through the real queue path | Approved rules above; verify lab scope, result identity and corrected-result mapping in production code; focused service/API tests and one browser download path verify ordered headers/values, immutable job choices and retry; tests pass |
| B, reporting shell and field catalog | OGC-479: mozzy mutesa | Landing page, explicit report type, complete authorized catalog, field browser and ordered-column list, required/common/more filters, review Change actions and retained draft use Carbon/OpenELIS components | Slice A contracts exist; keyboard, validation and permission states pass component/browser tests |
| C, queue resilience | OGC-481: unassigned | Personal queue covers generating, ready, failed/retry and expired/re-run states with named responsive actions and notification behavior | Ships in the same release as OGC-479; restart, ownership, polling and file-retention tests pass |
| D, saved report settings | OGC-483: unassigned | Save, list, load ordered columns with fresh dates, replace, rename/delete and stale-field handling | Builder contracts stable; personal ownership and limit tests pass |
| E, full required coverage | OGC-479: mozzy mutesa | All seven domains, three row grains, optional filters, identifying-data audit and correction/status rules are implemented | Production model verification and representative-data acceptance pass; does not rely on the seven-column fixture alone |

Slice A is the first implementation checkpoint. It crosses submission, generation,
queue retrieval and CSV verification so the project tests the risky path early.
Slices B–E may use separate reviewable pull requests, but OGC-479 and OGC-481 remain
a single release boundary.

**Slice A entry and completion:** use the existing Reports React area
(`frontend/src/components/reports/`) and report controller/service packages
(`src/main/java/org/openelisglobal/reports/`), with the existing roles,
localization and Liquibase conventions. Verify the seven fields against `Result`,
`Analysis`, `SampleItem` and `Test` plus the existing lab-section/source relationships;
record corrected-result representation before accepting generated rows. A queue
implementer is still unassigned; the story provides the ownership boundary,
not a new assignment or delivery commitment. The first implementation PR must
include an authorized collection-period request, immutable ordered job choices,
CSV retrieval, a recoverable failure/retry, and assertions for header/value
alignment, distinct result identity, blank values and inclusive date boundaries.
Service/API tests and one browser download journey prove that complete path.
The existing Routine CSV remains available until separate comparison and approval.

### Validation and completion

Exercise field search/add/remove/reorder and matching header/value order through
preview, review, save/restore and queue retry, plus new export creation, saved-setup
reruns with fresh dates, review edits,
empty/invalid periods, duplicate setup names, navigation with drafts, failed jobs,
retries, expiry, restricted access and actual fictional CSV download. Check column
values, row meaning and exclusions, not only counts. Recheck manual date entry;
the prior browser inspection used the example shortcut after unreliable automated
native-date input. Inspect desktop/narrow screenshots and keyboard interaction.
Use the existing OpenELIS theme; this checkpoint does not add a dark theme.

Historical v1.3 validation on 2026-09-11 exercised both landing paths, explicit report
type, field-label search, empty-date validation, the 31-day queued path, review
Change actions, sign-in recovery, deliberate new-versus-continue behavior and
the ready/failed/expired queue actions. Keyboard Enter toggled the Test Results
accordion. At 390 × 844 the queue reflowed without page-level horizontal overflow.
The ready-job download link contains the expected BOM-prefixed seven-column,
five-row fictional CSV; the then-current fixture tests checked the former catalog order,
quoting, repeated accessions and blank cells. The browser logged no application
errors. The repository's 268 tests and production gallery build passed; the build
still reports pre-existing duplicate-key warnings in unrelated designs.

v1.4 validation on 2026-09-12: all 273 gallery tests and the production build
pass. Focused tests cover all 38 Sample & Testing, seven Referral and five
Non-Conformance fields, restricted additions, retained identifying-field choices,
column-order preview/review, saved configurations with fresh dates, focus after
movement/removal, and failed-job retry with an immutable order after draft edits.
CSV assertions verify both ordered headers and corresponding values, repeated
accessions, blank cells and date boundaries. Desktop and 390-pixel screenshots
were inspected; the narrow column view and banner spacing were checked, along
with keyboard reordering, search-scoped bulk removal/addition, saving, queue
submission, sign-in recovery and expired-job restoration. Native date-fill
automation did not commit a changed value; keyboard date adjustment did trigger
validation. Representative manual date entry remains part of owner/staff review.
Existing build warnings concern unrelated design duplicate keys and tooling
deprecations; no new dependency or application backend was introduced.

v1.5 candidate validation on 2026-09-13: all 278 tests and the production gallery
build pass. Added behavior checks cover choosing across three groups, grouped
field/category-name search, collapsed defaults, keyboard Expand all / Collapse all,
independent keyboard folding, retained search, no-match
recovery, restoring browsing folds, search-scoped bulk actions and column reordering. Search bulk actions affect only matching groups; clearing search
restores manual browsing folds. Desktop and narrow browser checks also exercised
these controls.
Added drag checks cover multi-position moves in both directions, cancellation, grip keyboard shortcuts, retained focus, saved configuration restoration and header/value alignment in the downloaded CSV. Desktop browser gestures moved the last column to the first position and the first to the last; preview headers followed the new order. Compact chevrons and the remove control were inspected at both widths. Existing save/fresh-period, immutable retry CSV and permission checks still pass.
Browser screenshots were inspected at 1280 and 390 pixels. At 390 pixels, adding
from search and reordering through the columns panel retained the search and all
eight choices; page width stayed at 390 pixels and no browser errors were logged.
Touch-device dragging has not been verified; move buttons remain available without dragging.
The owner can try the local candidate; no owner acceptance or public v1.5 publication
is claimed by these checks.

| Acceptance record | Current state |
| --- | --- |
| Revised mock/spec agreement and focused behavior checks | v1.5 candidate retains full catalog, order, save/retry and permission behavior; grouped-search, fold-state and drag-order tests added |
| Repository tests/build and verified live gallery revision | v1.5: 278 tests and local build pass; desktop/narrow browser checks pass. CI and public publication pending. Published v1.4 evidence above remains a separate baseline |
| Owner design review, including report meaning, access and fixture limitations | Reporting defaults and ordered-column direction approved; v1.5 catalog interaction requested for hands-on testing and remains undecided |
| Implementation backlog and first-slice readiness | Slices A–E, story ownership and first-path acceptance recorded; Jira references reconciled; technical field/status mapping belongs to Slice A; queue/saved-report implementers remain unassigned |
| Representative staff usability sessions | Not performed; arrange a small round if participants are available, otherwise record it as pending with the remaining usability uncertainty |
| Application implementation, deployment and real-source parity | Outside this design-readiness goal; tracked separately |

Completion requires R1–R4, a synchronized mock/spec, verified live preview, recorded
owner acceptance and an actionable first implementation slice. Do not claim staff
validation from automated checks. Keep raw screenshots, traces and session evidence
outside Git; retain concise requirement rationale and validation outcomes here.

OpenELIS continues to work without AI. Patient printing, Jasper replacement,
scheduling and dashboards remain outside this goal. Catalyst's approved upgrade
continues independently; shared sign-in, equivalent authorization and real-source
CSV/Dataset parity remain requirements of the separate integration milestones.
