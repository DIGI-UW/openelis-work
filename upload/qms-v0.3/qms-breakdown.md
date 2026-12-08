# QMS: Document Library and Accreditation Readiness - Slicing Guide

**Status:** Suggestion for the developer, not binding. The developer slices the work; this guide shows one dependency-ordered way to do it.
**FRS:** `qms-frs.md` v0.3 · **Preview:** `qms-preview.html` · **Mockups:** `qms-document-library-mockup.jsx` (Part A), `qms-readiness-mockup.jsx` (Part B)
**Replaces:** `document-library-breakdown.md` (v0.1, Part A only)
**Pipeline assumption:** Claude Code implements. Each slice is one branch, one PR, one review. Human story points are shown for planning reference only.
**Totals:** 13 slices (6 Part A, 6 Part B, 1 content), about 108 human points.

## Handoff ticket

- **Jira:** [OGC-1612](https://uwdigi.atlassian.net/browse/OGC-1612), created 2026-11-05; relates to OGC-682 (QA Menu Release umbrella) and OGC-686 (Test Accreditation). Labels `qa-menu`, `pillar-qms`, `global`, `iso-15189`, `slipta`; Contract DIGI-UW / I-TECH; unassigned.
- **Type:** Epic. Two parts, nine new records, three new pages, changes to two shipped pages, five loader domains. Far beyond one screen or one PR.
- **Title:** QMS: Document Library and Accreditation Readiness
- **Description summary:** A versioned SOP library linked to tests and shown at result entry and validation, plus accreditation pathways (SLIPTA, CLIA, US quality indicator benchmarks, and imported schemes) that score each requirement with evidence, track indicators against targets, and show when the lab is ready to request its assessment.

## Two tracks

Part A and Part B can be built in parallel. They meet in one place: Document evidence and document-driven staleness in slice B2 need slice A1. If B2 lands first, it ships File, Link and Record evidence and adds the Document kind when A1 merges.

## Part A: Document Library (unchanged from v0.1 except access)

| # | Slice (what a user can do) | FRs | Depends on | Human pts |
|---|---|---|---|---|
| A1 | A quality officer builds the library with **linked** (URL) versions, and everyone can browse it | FR-1 to FR-11, FR-13 to FR-20, FR-23, FR-46 | QA menu (built) | 13 |
| A2 | A quality officer **uploads PDFs** as versions; staff open them in the browser | FR-21, FR-22 | A1, OGC-811 pattern (built) | 5 |
| A3 | A quality officer **links documents to tests and methods**, from the library and from the Test Catalog editor | FR-27 to FR-31 | A1 | 8 |
| A4 | Technicians and validators **open the right procedure from the result**, with the version in effect on the result date | FR-32 to FR-39 | A3 | 8 |
| A5 | A quality officer **tracks reviews and gaps**: due soon and overdue, mark reviewed, parent revised, Test Coverage | FR-12, FR-24 to FR-26, FR-40, FR-41 | A1, A3 | 8 |
| A6 | A national implementer **preloads the library from the distro** (CSV and bundled PDFs) | FR-43 to FR-45 (section 9) | A1, A2, A3 | 8 |

**Access change for every Part A slice:** library edit controls check the NEW `qa.manage.documents` (granted by Liquibase to roles that hold `qa.manage.accreditation`), not Global Administrator. Slice A1 adds the `system_module` row and grant, shaped like `qa-037-grant-qa-permissions`. The Test Catalog editor section stays Global Administrator.

## Part B: Accreditation Readiness

| # | Slice (what a user can do) | FRs | Depends on | Human pts |
|---|---|---|---|---|
| B1 | A quality officer **starts a pathway from a loaded profile and the team scores the checklist** with comments and File or Link evidence; the pathway shows its score and level | FR-R1 to FR-R20 (File and Link evidence), FR-R54 to FR-R56, FR-R57, FR-R68; §2.1 menu; §6.2 privileges; §16.3 level rule | Configuration loader (built) | 13 |
| B2 | Section heads **keep answers current**: review dates, review overdue (including when a linked SOP lapses), batch Mark reviewed, CAPA, NCE, EQA and Document evidence | FR-R19 (Record and Document kinds), FR-R21 to FR-R25, FR-R36 | B1; A1 for Document evidence | 8 |
| B3 | A quality officer **tracks indicators against targets**, maps tests, sees benchmarks, enters measured values, adds lab items and items from another profile | FR-R26 to FR-R33, FR-R35, FR-R66, FR-R67 | B1; shipped QI, EQA, TAT, NCE, CAPA endpoints | 8 |
| B4 | The lab **sees when it is ready, records the request and the outcome**, and an award updates Accreditations held; QA Overview reports readiness | FR-R34, FR-R37 to FR-R41, FR-R48 to FR-R53 | B2, B3 | 8 |
| B5 | The lab director **prints the readiness report** to send with the request | FR-R42 to FR-R44 | B4 | 5 |
| B6 | A lab or national programme **imports, exports and retires profiles**, and moves a pathway to a new checklist version | FR-R45 to FR-R47, FR-R58 to FR-R64 | B1; shared Import Review (D-299) or the Import Catalog page as fallback | 8 |

## Content

| # | Slice | Section | Depends on | Human pts |
|---|---|---|---|---|
| C1 | Labs **start from the shipped profiles**: SLIPTA V3 (145 questions, 373 points), US CLIA (Subparts H, J, K, M with Appendix C D-tags), US quality indicator benchmarks (9 rows) | §17.1, §17.4, §17.5 | B1 (loader), B3 (metric and benchmark columns); ASLM agreement recorded in the SLIPTA licence field before merge | 5 |

### Slice notes

**B1.** Adds the `accreditation-profiles` and `accreditation-profile-items` loader domains, the Accreditation menu parent with Readiness, Accreditations held and Profiles (Profiles lists installed profiles read-only until B6), the two NEW privileges, the Readiness list, the pathway page header, Readiness and Score panels, Sections and item tables, scoring with SLIPTA's rules (Partial 1 point, comments for P, N and NA, sub-question rule) and the level rule (points table at the full total, percentage bands otherwise). Ship with a small test profile in the PR; real profile content is C1. Check with AC-R1 to AC-R9.
*Watch:* the level and points-to-go are computed on the server; the client only displays them.

**B2.** Staleness is computed on read (or nightly). Document evidence reads the library's review status, so a document review clears items without re-scoring. Readiness transitions go to the audit trail as system events, not a new log (Pass O). Check with AC-R5, AC-R10, AC-R11, AC-R13.

**B3.** Indicator values come from the shipped services: `EQALabPerformanceService.getAcceptanceRate`, `kpis.onTimeRate`, `kpis.uncoveredTestCount`, `/rest/reports/tat/summary` (`testIds`, `priority`, `segment`, `median`), the QI rejection, amendment and callback computes, NCE dashboard and CAPA register. Tone uses `qiThresholds.rateTone`. Check with AC-R14 to AC-R16, AC-R28 to AC-R30.

**B4.** The award writes the shipped `AccreditingBody` (expiry, active, new Current level) and links the pathway. This slice also replaces the shipped hard deletes: Deactivate and Reactivate on bodies, End enrollment with an Effective until date on `TestAccreditation`, and reports honouring Effective until. Inspector readiness Q5 changes in `InspectorReadiness.jsx`. Check with AC-R12, AC-R17 to AC-R20, AC-R24, AC-R25.

**B5.** JasperReports template; paper size from Report Management; stored PDF with SHA-256 using the attachment pattern. Check with AC-R21.

**B6.** Import runs through the shared Import Review when it exists; until then the button links to the Import Catalog (CSV) page. Export writes the loader format with metadata; licensed text entered per item (FR-R33) is not exported. Start new version uses each item's `continuesRef` and `changed`. Check with AC-R22, AC-R23, AC-R27, AC-R31, AC-R32.

**C1.** CSV files only, in the core configuration. SLIPTA: second person checks section totals against the PDF (373). CLIA: every Appendix C D-tag in scope appears once. Benchmarks: values match CAP's Figure 2.

## Suggested order

A1 and B1 first, in parallel. Then A2, A3 and B2, B3. Then A4, A5, B4. Then A6, B5, B6 and C1. A lab can use readiness from B1 with an imported test profile; the shipped profiles arrive with C1.

## Coverage check

- Every Part A FR (FR-1 to FR-41, FR-43 to FR-46) appears in one A slice. FR-42 moved to stage 2 in v0.1.
- Every Part B FR (FR-R1 to FR-R64, FR-R66 to FR-R68; there is no FR-R65) appears in one B slice.
- Every mockup surface is built by a slice: Document Library, Test Coverage, Test Catalog Documents, Procedures (A1 to A5); Readiness list and pathway page (B1 to B4); Profiles (B1 read-only, B6); Accreditations held changes and Q5 (B4); report (B5).
- Every slice is titled by what a user can do and ships backend and UI together.
- Localization and access are inside each slice: `qa.view.qms` to see, `qa.readiness.score` to score, `qa.manage.accreditation` to manage, `qa.manage.qi` to copy targets, `qa.manage.documents` for the library.

## Docs

A Feature Doc child is expected when the Epic reaches In Review. Manual entries are written at Acceptance or later from the shipped app: Document Library, Test Catalog Documents section, Procedures section, Readiness and the pathway page, Profiles, and the changed Accreditations held page.
