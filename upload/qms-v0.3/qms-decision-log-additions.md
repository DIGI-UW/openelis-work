# Staged additions: QMS (Document Library and Accreditation Readiness) v0.3

**Date:** 2026-11-05
**Status:** held. Provisional, Epic OGC-1612 created 2026-11-05.
**Numbering:** the FRS uses local IDs QMS-1 to QMS-13 (§24.1) and carries two v0.1 candidates (D-085, D-086) that were never registered and may now collide. Main carries D-001 to D-249; pending sets in `upload/` and the project claim D-250 to D-343 (AMR v3, Reference Data as Configuration, QC parity Runs) and Catalyst's CAT-1 to CAT-8. Give these rows the **next free IDs after the last set that lands**, then update FRS §10 and §24.1 with the assigned IDs in the same PR.

## 1. Decision log rows

| ID | Decision | Why | Applies to | Scope | Status | Source |
|---|---|---|---|---|---|---|
| DL-1 (was D-085) | **One Document Library serves tests and methods**; linked documents replace the proposed `method_document` store | one controlled-document register | Document Library, Methods redesign, M-00 | FEATURE | provisional | QMS FRS §10 |
| DL-2 (was D-086) | **Document files reuse the OGC-811 attachment pattern** (PDF, 10 MB), are locked once released, and the version shown on a result is derived from effective dates | traceability without per-result snapshots | Document Library | FEATURE | provisional | QMS FRS §10 |
| QMS-1 | **Accreditation readiness rolls up per pathway, from profiles**; reverses the Accreditation Status v0.2 "no overall status" rule; the mapping cost is paid once per profile | v0.1 failed because every lab would author mappings | Accreditation | FEATURE | provisional | C-1 |
| QMS-2 | **Checklist items are scored Yes, Partial, No or Not applicable with SLIPTA's rules**; Yes requires evidence | matches how assessors score | Readiness | FEATURE | provisional | C-3 |
| QMS-3 | **An answer goes stale on its review date or when a linked document lapses**; stale answers keep points but block Ready | one review date per SOP | Readiness, Document Library | FEATURE | provisional | C-3 |
| QMS-4 | **Pathway indicator targets are separate from QI Configuration and judged with the same rule** (`rateTone`); copying is explicit | accreditation targets can be stricter than daily targets | Readiness, QI | FEATURE | provisional | Casey 2026-11-05 |
| QMS-5 | **Ready is a computed status, not a notification**; request and outcome are recorded by people; an award writes the accrediting body | no false alerts; the director decides when to request | Readiness, Test Accreditation | FEATURE | provisional | C-4 |
| QMS-6 | **Readiness lives under QMS & Improvement → Accreditation, beside Accreditations held (the shipped Test Accreditation page)** | no in-page tabs; one accreditation home | QA menu | FEATURE | provisional | C-5 |
| QMS-7 | **New profile versions are opt-in; mapped unchanged items carry over; versions in use are locked** | labs move when ready; history stays true | Readiness, profiles | FEATURE | provisional | C-6 |
| QMS-8 | **Accrediting bodies deactivate and enrollments end-date**; neither is deleted | D-002; reprinted reports keep their accreditation marks | Test Accreditation (OGC-686), patient report | FEATURE | provisional | FR-R50, FR-R51 |
| QMS-9 | **Document Library and Accreditation Readiness are one QMS spec**; library editing uses `qa.manage.documents`, not Global Administrator | the QA permission model shipped | QMS | FEATURE | provisional | Casey 2026-11-05 |
| QMS-10 | **OpenELIS ships only profiles whose source text is public** (SLIPTA V3, US CLIA, CAP's published Q-Tracks percentiles); others are imported from a template | licensed text stays with the licensee | Readiness, profiles | FEATURE | provisional | Casey 2026-11-05 |
| QMS-11 | **Every profile and benchmark carries its source metadata**; benchmark defaults are target at the median and action at the poorer decile; benchmarks over ten years old are tagged | targets must be traceable to a source | Readiness; any feature shipping reference benchmarks | GLOBAL | provisional | Casey 2026-11-05 |
| QMS-12 | **Profiles follow their publisher's scoring rule**; SLIPTA V3: points table at 373, percentage bands (nearest whole percent) when items are Not applicable | follow the scheme, not our own rounding | Readiness | FEATURE | provisional | Casey 2026-11-05 |
| QMS-13 | **QA SideNav may use a third level** (QA → QMS & Improvement → Accreditation → Readiness, Accreditations held, Profiles) | keeps Readiness beside Accreditations held without tabs | QA menu | FEATURE | provisional | Casey 2026-11-05 |

IDs match FRS §24.1. When D-numbers are assigned, update FRS §10 (DL-1, DL-2) and §24.1 in the same PR.

## 2. Spec registry row

| Feature | Entities | Routes / pages | Shared concepts | Upstream (must exist) | Downstream (affected) | Status | Jira | Docs |
|---|---|---|---|---|---|---|---|---|
| QMS: Document Library and Accreditation Readiness | NEW: Document, Document version, Document-test link, Document-method link, Profile version, Profile section, Profile item, Pathway, Pathway item, Item score, Evidence entry, Measured value, Assessment event, Readiness report. EXTENDED: AccreditingBody (+ current level), TestAccreditation (+ effective until) | `/qa/qms/document-library`, `/qa/qms/document-library/coverage`, `/MasterListsPage/TestCatalogEditor/<id>/documents`, `/qa/qms/accreditation/readiness`, `/qa/qms/accreditation/profiles`, `/qa/qms/accreditation` (renamed), Results Entry and Validation reference zone, `/qa/overview` Q5 | QI threshold rule (`rateTone`), QA permission keys, configuration loader domains (documents, document-versions, accreditation-profiles, accreditation-profile-items), Import Review, audit trail, attachment storage | QA menu and permission model (built), configuration loader (built), QI, EQA, TAT, NCE, CAPA endpoints (built), Import Review (D-299, in design), Instruments (OGC-1015) for one metric | Test Accreditation page, Inspector readiness, patient report accreditation marks (OGC-1111), Methods redesign, M-00, Report Management (paper size) | FRS v0.3, Epic created | OGC-1612 | `-` |

## 3. Current-state notes to add

- QA permission model is built: `qa.view.*`, `qa.manage.qi`, `qa.manage.accreditation`, QA Officer role (`liquibase/qa/004`). Specs should nominate `qa.*` keys and grant by held privilege.
- Test Accreditation (OGC-686) is built at `/qa/qms/accreditation` with hard Delete on bodies and enrollments (to be replaced by QMS B4).
- `EQALabPerformanceService.getAcceptanceRate(from, to)` exists; TAT summary supports `testIds`, `priority`, `segment`, `median`.
