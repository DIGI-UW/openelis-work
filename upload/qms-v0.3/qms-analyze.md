# Spec Analysis: QMS (Document Library and Accreditation Readiness) v0.3

**Artifacts:** `qms-frs.md` v0.3 (v0.2 findings below, then the v0.3 delta), `qms-preview.html` (JSX mockup deferred to handoff)
**Date:** 2026-11-05
**Checked against:** OpenELIS-Global-2 `develop` `aabc579`; design addendum MUSTs A to F; decision log; SLIPTA Checklist V3 (22 Dec 2023)

## Summary

Part B (Accreditation Readiness) was folded into the Document Library FRS, which becomes one QMS spec. The combined FRS and preview are consistent and there are no CRITICAL findings. The pass found three HIGH items: Part A's access model was out of date, about 60 preview strings had no keys, and a readiness log duplicated the audit trail. All three are fixed, along with the MEDIUM items. Five open questions are left for Casey or the developer because they need a decision or a content owner, not an edit. The preview renders with no console errors and was exercised in a headless browser across five roles and every Part B flow.

## Findings

| ID | Pass | Location | Issue | Severity | Status |
|---|---|---|---|---|---|
| F-01 | J Access | §6 (Part A) | v0.1 limited Document Library editing to Global Administrator because "no QMS manage permission exists". `develop` ships a QA permission model (`liquibase/qa/004`) with a QA Officer role and `qa.manage.accreditation` | HIGH | Fixed: §6 rewritten for both parts; NEW `qa.manage.documents` and `qa.readiness.score`; nominated privileges table with #3443 crosswalk; AC-1 and AC-26 updated |
| F-02 | A i18n | §19 | About 60 visible strings in the Part B preview (empty cells, helper notes, start-version labels, report headings, batch bar, loader domain names) had no key | HIGH | Fixed: §19.7 |
| F-03 | O Parallel mechanism | FR-R36, §16.2 | A new "Readiness change" record duplicated the audit trail | HIGH | Fixed: readiness changes are audit-trail system events; record removed |
| F-04 | M Crosscheck | Shipped Test Accreditation | Hard Delete on accrediting bodies and enrollments (D-002); deleting an enrollment would change accreditation marks on reprinted reports | MEDIUM (shipped defect, in scope because awards write bodies) | Fixed in the design: FR-R50 Deactivate, FR-R51 End enrollment with Effective until; AC-R24 |
| F-05 | G Invented data | Preview evidence | Evidence of record type "QC" is not in FR-R19's record types | MEDIUM | Fixed: shown as a File |
| F-06 | E Coverage | Preview Import page | FR-R54 loader domains missing | MEDIUM | Fixed: two profile domain rows and a locked-version skip |
| F-07 | L Lab Context | §1 | "QC" and "distro" not expanded on first use in the rewritten text | MEDIUM | Fixed |
| F-08 | D / Part A | §11 | Dependency said sibling QMS items are Global Administrator only; they need `qa.view.qms` | MEDIUM | Fixed |
| F-09 | Data | §17.1, brief | ASLM's transition note gives SLIPTA V3 275 points; the V3 checklist score sheet totals 373 | MEDIUM | Fixed: 373 used throughout; brief corrected |
| F-10 | Data | §16.3, AC-R9 | SLIPTA's points-to-stars table follows no single rounding rule (4 stars from 315 of 373 = 84.4%) | MEDIUM | Made a profile setting (`levelRounding`); open question 4 |
| F-11 | E Coverage | Preview | FR-R33 licensed text, FR-R35 removed lab items and the empty Readiness list are not shown | LOW | Declared in the preview note (SLIPTA is public text, so no licensed field appears) |
| F-12 | B Carbon | FR-R10 | Score bar with level markers has no single Carbon component | LOW | FR-R10 names `ProgressBar` with threshold ticks overlaid |
| F-13 | IA | §2.1 | The Accreditation parent has no page; its breadcrumb target was undefined | LOW | Crumb links to Readiness |
| F-14 | K Slicing | `document-library-breakdown.md` | Slicing guide covers Part A only | MEDIUM | Open: Part B slices to be added at `/breakdown` |
| F-15 | B Carbon (carried from v0.1 F-11) | Type tags | Categorical tag colors overlap the status mapping | LOW | Open, developer may use outline tags |
| F-16 | Lab Context length | §1 | Covering two parts, Lab Context reads in about two minutes rather than 90 seconds | LOW | Accepted: each subsection is split by part so a reader can take one |

## Constitution and addendum

No violations. MUST A: every new record and field is declared in §16.2 and §21; profile content comes from cited sources or is left blank (§17.2). MUST B: no cross-lab view (§23). MUST C: routes, menu rows, permission keys and endpoints were read from `develop`. MUST D: pathways close, lab items are removed with a reason and can be restored, bodies deactivate, enrollments end-date, evidence removal keeps the file in history, reports are never deleted. MUST E: every picker over site data is a search (profiles, bodies, documents, records). MUST F: §16.1 names the shipped mechanism for each need; no new threshold rule, loader, file store, audit log or permission mechanism.

## Pass results

- **A i18n:** pass after F-02.
- **B Carbon:** pass; F-12 and F-15 low.
- **C Interaction:** pass. Inline rows for start, scoring, evidence, request, outcome, start version and copy targets; modals only for destructive confirmations; no in-page tabs.
- **D Constitution and addendum:** pass after F-04.
- **E Coverage:** every FR-R has a preview element or a declared non-visual behaviour (FR-R36, FR-R44, FR-R55, FR-R56, FR-R57) or is listed in F-11.
- **F Harmonization:** review tags (red overdue, warm-gray due soon, 90 days) match Part A; indicator tone reuses the QI rule; Inspector readiness gets one answer, not a second panel.
- **G Invented data:** pass after F-05.
- **H Multitenancy:** pass.
- **I Stubs:** pass. Shipped, unchanged sections on Accreditations held and QA Overview are labelled as such.
- **J Access:** pass after F-01.
- **K Slicing guide:** F-14.
- **L Lab Context:** pass after F-07.
- **M Crosscheck:** §10 (Part A) and §22 (Part B).
- **N Docs impact:** declared in §11 and §21.
- **O Parallel mechanism:** pass after F-03.

## Preview test (headless Chromium, local copies of the CDN libraries)

Checked as QA Officer, Section head, Validation, Bench technician and Global Administrator: list tiles and filters; start pathway with the duplicate-profile block; pathway readiness and score (302 of 364 points, 82%, 3 stars, 8 points to 4 stars); blocker links; section and flat item tables; Yes without evidence and Partial without comment both blocked; sub-question scoring; document-driven review overdue (CHEM-SOP-011); batch Mark reviewed; assessment request on a not-ready pathway; outcome with the body-change confirmation, after which Accreditations held shows 3 stars to 30 Sep 2029; report overlay; copy targets; new-version summary; QA Overview question 5; role gating (Section head scores but cannot manage, Validation is read-only, Bench technician has no Accreditation menu); every Part A view still renders. No console errors.

## Open questions (FRS §24.2)

1. Third SideNav level styling, with a fallback.
2. Who writes each profile.
3. US benchmark default sources.
4. SLIPTA rounding rule.
5. EQA performance percentage from `/rest/eqa/lab-performance`.

---

## v0.3 delta (2026-11-05)

Casey answered the five open questions. Changes: third SideNav level kept and a third child, **Profiles**, added; shipped profiles cut to those with public source text (SLIPTA V3, US CLIA, CAP's published Q-Tracks percentiles) plus the blank profile; a Profiles page to import, template, export and retire profiles (FR-R58 to FR-R64); benchmark and source metadata on every profile and benchmark item (FR-R67, FR-R68, section 17); SLIPTA's own level rule (points table at 373, percentage bands when items are N/A); EQA and per-test TAT metrics checked on `develop` (FR-R26, FR-R66).

| ID | Pass | Location | Issue | Severity | Status |
|---|---|---|---|---|---|
| G-01 | G Invented data | §17.4 QT-1 | Comparability note said OpenELIS counts rejected samples; `RejectionReportServiceImpl` counts rejected tests (analyses) over tests started | MEDIUM | Fixed |
| G-02 | G Invented data | Preview CLIA rows | D-tag numbers would have been guessed | MEDIUM | Avoided: preview shows regulation sections only; D-tags come from Appendix C at content work (§17.5) |
| G-03 | D / data model | FR-R32, preview L.10 | A lab item showed a benchmark, but only profile items carried one | MEDIUM | Fixed: Add item from another profile copies metric, defaults and benchmark |
| G-04 | M Crosscheck | FR-R33, FR-R54 | Text still described shipping licensed checklists as references and paraphrases | MEDIUM | Fixed: OpenELIS ships no licensed text; references-only imports get lab-entered text, excluded from Export |
| G-05 | A i18n | §19.7 | Keys for Profiles, benchmark block, test mapping, add-from-profile | HIGH if missing | Added with the change |
| G-06 | O Parallel mechanism | FR-R60 | Profile import could become its own screen | n/a | Uses the shared Import Review (D-299), Import Catalog page until it ships |
| G-07 | Data | §17.1 | SLIPTA V3 has no licence statement | Open | Recorded as metadata; ASLM agreement listed as a dependency with a references-only fallback |
| G-08 | Data | §17.4 | Q-Tracks percentiles are from 2011-2012, older than CAP's own ten-year guidance | n/a | Shown on every item (FR-R67 tag); newer public data ships as a new profile version |

**Checks against `develop` `aabc579`:** `EQALabPerformanceService.getAcceptanceRate(from, to)` (acceptable ÷ graded); `kpis.onTimeRate` and `kpis.uncoveredTestCount` (12 months); `TATReportRestController` `/summary` with `testIds`, `priority`, `segment` (`OVERALL` = order created to validated) and `median`; `RejectionReportServiceImpl` (rejected analyses ÷ analyses started); `AmendmentReportServiceImpl` (corrected after report ÷ released).

**Preview test:** all v0.2 flows pass; plus SLIPTA level 83%, 3 stars, 6 points to go (AC-R9); troponin indicator unmapped (excluded) then mapped to 47 min on target (AC-R29); Profiles page lists 5 current profiles, benchmark row shows percentiles and the age tag (AC-R28), import preview and apply, licensed-export warning (FR-R62). No console errors.

**Open:** ASLM agreement to redistribute the SLIPTA V3 question text (FRS §24.3).

**Sources used in v0.3:** [SLIPTA Checklist V3 (ASLM)](https://aslm.org/wp-content/uploads/2019/12/SLIPTA-Checklist-V3-22-Dec-2023.pdf); [CAP Quality Indicator Monitoring Guidance](https://documents-cloud.cap.org/capprd-ccs-acc-resources/quality-indicator-monitoring.pdf); [QSO-25-10-CLIA REVISED](https://www.cms.gov/files/document/qso-25-10-clia-revised-2025-06-23.pdf); [42 CFR Part 493 Subpart K (eCFR)](https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-G/part-493/subpart-K/subject-group-ECFRc96daead380f6ed).
