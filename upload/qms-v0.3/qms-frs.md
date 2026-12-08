# Quality Management System: Document Library and Accreditation Readiness - Functional Requirements Specification

| | |
|---|---|
| **Feature** | QMS module, two parts. **Part A, Document Library:** versioned SOPs and other controlled documents, linked to tests and methods, shown at result entry and validation. **Part B, Accreditation Readiness:** the lab picks an accreditation pathway (SLIPTA, ISO 15189, CAP and others), scores each requirement with evidence, tracks quality indicators against targets, and sees when it is ready to request the assessment |
| **FRS version** | 0.3 (draft for review). v0.3 settles the five open questions of v0.2 (Casey, 2026-11-05): third SideNav level; ship only profiles whose source text is public, and add a Profiles page to import the rest; US benchmarks with full source metadata; SLIPTA's own scoring rule; EQA metric checked on `develop`. v0.2 folded in Part B; v0.1 (2026-09-26) was the Document Library alone |
| **Date** | 2026-11-05 |
| **Author** | Casey Iiams-Hauser (DIGI) |
| **Status** | Draft, pending review |
| **Stage** | Part A: stage 1 (light document register); stage 2 (full document control) is outlined in section 13 for forward compatibility only. Part B: full feature |
| **Standards** | ISO 15189:2022 §8.3 (control of documents), §7.3.6 (procedures at point of use), §8.8 (evaluations, quality indicators), §8.9 (management review); CLIA 42 CFR 493.1251 (procedure manual); WHO AFRO SLIPTA Checklist V3 (2023) |
| **Builds on (shipped, `develop` `aabc579`)** | QA menu and QMS & Improvement group; Test Accreditation page (OGC-686); Inspector readiness on QA Overview (OGC-694); QI Configuration and Dashboard (OGC-710); CAPA and NCE registers; EQA module; QA permission model (`qa.*` keys, QA Officer role) |
| **Replaces** | Document Library FRS v0.1; Accreditation Status outline v0.2 (`designs/quality/accreditation-status-outline.md`), whose register was built in a different shape as OGC-686; clarify brief `accreditation-readiness/accreditation-readiness-clarify-brief.md` (decisions C-1 to C-6) |
| **Jira** | Epic [OGC-1612](https://uwdigi.atlassian.net/browse/OGC-1612) (created 2026-11-05; relates to OGC-682 QA Menu Release umbrella and OGC-686 Test Accreditation) |

**How this document is organised.** Sections 1 to 3 cover both parts. Part A (sections 4 to 13) is the Document Library as reviewed in v0.1, with Access (section 6) rewritten for both parts. Part B (sections 14 to 24) is Accreditation Readiness. Part B uses Part A's documents as evidence, so Part A comes first, but Part B can ship before Part A: until the library exists, document evidence is an uploaded file or a link.

---

## 1. Lab Context

### Current State

**Controlled documents.** Every accredited laboratory keeps a Standard Operating Procedure (SOP) for each test: a written, step-by-step procedure that says exactly how the test is run, how controls are checked, and how results are reported. Labs also keep shorter bench cards (a one-page summary pinned next to the instrument), forms (paper logs and worksheets), and the manufacturer's package insert (the instructions for use that ship with each test kit). Today these live outside OpenELIS: in a ring binder at the bench, in a shared network drive, on a SharePoint site, or on a Ministry of Health website. A quality officer keeps a spreadsheet listing every SOP, its current version, when it took effect, and when it is due for review.

**Getting accredited.** Accreditation is an outside body's confirmation that the lab works to a published standard. In Africa many public labs work through the WHO AFRO SLIPTA scheme (Stepwise Laboratory Quality Improvement Process Towards Accreditation): a 12-section checklist worth 373 points, audited by ASLM (the African Society for Laboratory Medicine), which awards 0 to 5 stars. Labs then go on to ISO 15189, the international standard for medical labs. Environmental and food labs use ISO/IEC 17025. US labs must meet CLIA (the federal Clinical Laboratory Improvement Amendments) and are usually accredited by CAP (College of American Pathologists), COLA or The Joint Commission. To prepare, the quality officer prints the checklist, holds internal audits with section heads, and tracks every question's answer and its evidence in a spreadsheet or binder. Quality indicators such as turnaround time and specimen rejection rate come from separate reports.

### Pain

- **The wrong version gets used.** When an SOP is revised (for example, the creatinine SOP changes calibration from weekly to daily), old printed copies stay in drawers. Auditors routinely write this up against ISO 15189 §8.3.
- **"Which procedure produced this result?" takes an afternoon.** During an audit or complaint, the lab must show which SOP version was in effect when a result was produced. Reconstructing it from a spreadsheet takes hours per result and is often impossible.
- **Reviews are missed.** SOPs must be reviewed on a schedule, commonly every two years. A national reference lab with 150 documents typically finds one or two overdue at the audit, not before.
- **Nobody knows if the lab is ready.** The readiness spreadsheet goes out of date the week after the internal audit. A lab books its SLIPTA audit believing it is at 4 stars, then scores 3 because six SOPs lapsed their review, an EQA (external quality assessment) round was failed, and nobody re-checked the "Yes" answers from eight months earlier. The next audit is a year away.
- **Evidence is scattered.** For each "Yes" the assessor asks to see the proof: the SOP, the training record, the EQA report, the corrective action. The quality officer spends days before the audit finding files across drives, binders and email.
- **Indicators live elsewhere.** OpenELIS already computes turnaround time, rejection rate, QC (quality control) status and EQA performance, but the checklist spreadsheet does not see them, so they are copied in by hand and are stale by the time anyone reads them.
- **New deployments start empty.** When a Ministry of Health rolls OpenELIS out to 20 labs, each lab rebuilds the same SOP list and the same SLIPTA spreadsheet by hand.

### What Changes

The lab keeps its SOPs, bench cards, forms and package inserts in a Document Library inside OpenELIS, each with a code, versions with effective dates, and a review schedule. Technicians open the right procedure from the result they are entering; validators see which version was in effect on the result's date. A national distribution (distro) of OpenELIS can ship the national SOP set.

For accreditation, the quality officer starts a **pathway** from a ready-made checklist (for example "SLIPTA V3, target 4 stars"). Each question becomes an item that section heads score Yes, Partial or No with a comment, and back up with evidence: a document from the library, a CAPA (corrective and preventive action) or EQA record in OpenELIS, an uploaded file or a link. Items that OpenELIS can measure (QC in control, EQA performance, turnaround time, rejection rate, critical-result callbacks, overdue SOP reviews) are computed live and compared with the pathway's targets. Every answer has a review date, and an answer goes stale when its date passes or its SOP's review lapses. The pathway page always shows the current score, the star level, and exactly what stands between the lab and its target. When the page says **Ready to request assessment**, the quality officer prints the readiness report, sends it with the audit request, and records the request and later the outcome. An award updates the lab's list of accreditations held, which already drives the accreditation logos on patient reports.

---

## 2. Overview

The QMS module joins the QMS & Improvement group of the Quality Assurance menu.

**Part A, Document Library,** is a controlled-document register. It stores documents of five types (SOP, Work instruction, Bench card, Form, Package insert), each with versioned content held either as an uploaded PDF (reusing the result-attachment storage shipped in OGC-811) or as an external URL. Version status (Draft, Scheduled, Effective, Superseded) is derived from release state and effective dates, so the register answers "which version was in effect on date X" without any per-result record. Documents link many-to-many to tests and methods. Results Entry and Validation show the applicable documents in a new "Procedures" section of the expanded result panel. The library tracks periodic review, shows active tests without an SOP, and can be preloaded through the configuration loader. Stage 1 records approval as plain fields; stage 2 adds approval routing with electronic signatures, read-and-acknowledge, reminders, language links and NCE/CAPA links (section 13).

**Part B, Accreditation Readiness,** turns accreditation checklists into live, evidence-backed pathways. OpenELIS ships **profiles** (a scheme's checklist, scoring rules and default targets, in a version) only where the source text is public: WHO AFRO SLIPTA V3, US CLIA, and US quality indicator benchmarks from CAP's published Q-Tracks percentiles. Every profile carries its source metadata (publisher, document, version, date, URL, licence, retrieval date) and every benchmark carries its statistics and data years. Labs and national programmes add other schemes (ISO 15189, ISO/IEC 17025, CAP, COLA, The Joint Commission, national checklists) on a **Profiles** page that imports, exports and templates profiles, or through the configuration loader. A lab starts a **pathway** from a profile, sets its target, scores items with evidence, and adds its own items. Indicator items read values OpenELIS already computes and judge them with the shipped QI threshold rule. A pathway is **Ready** when every applicable item is scored and current, the score reaches the target, and every indicator is on target. Ready is a status, not an alert. The pathway records the assessment request and outcome, produces a readiness report PDF, moves to a new checklist version when the lab chooses, and on award creates or renews the accrediting body on the shipped Test Accreditation page, renamed **Accreditations held**. The shipped Inspector readiness answer on QA Overview reports pathway readiness.

Part B reverses one earlier rule on purpose: the Accreditation Status outline v0.2 had no overall readiness rollup, because a default clause mapping was too costly for OpenELIS to author (decided 2026-04-23). Part B rolls up per pathway, not across pathways, and the mapping cost is paid once per profile, not per lab (QMS-1).

### 2.1 Navigation & URL

The Quality Assurance menu and its QMS & Improvement group are shipped (`clinlims.menu` rows in `liquibase/qa/001-add-qa-menu-items.xml`): E-signature log (30), CAPA Register (40), Accreditation (50, `/qa/qms/accreditation`), plus the rehomed NCE and Audit Trail items. This FRS turns **Accreditation** into a parent item with two children and adds the Document Library after it.

| Surface | SideNav placement | Breadcrumb | URL route |
|---|---|---|---|
| Accreditation (parent, no page) | Quality Assurance → QMS & Improvement → **Accreditation** (order 50, unchanged) | n/a | none (menu parent) |
| Readiness (list of pathways) | … → Accreditation → **Readiness** (first child) | Home / Quality Assurance / QMS & Improvement / Accreditation / Readiness | `/qa/qms/accreditation/readiness` |
| One pathway | same (no separate SideNav item) | Home / Quality Assurance / QMS & Improvement / Accreditation / Readiness / {pathway name} | `/qa/qms/accreditation/readiness?id=<uuid>` |
| Accreditations held (shipped Test Accreditation page) | … → Accreditation → **Accreditations held** (second child) | Home / Quality Assurance / QMS & Improvement / Accreditation / Accreditations held | `/qa/qms/accreditation` (unchanged, so bookmarks and the Inspector readiness link keep working) |
| Profiles (installed accreditation profiles; import and export) | … → Accreditation → **Profiles** (third child) | Home / Quality Assurance / QMS & Improvement / Accreditation / Profiles | `/qa/qms/accreditation/profiles`; one profile expanded: `?id=<uuid>` |
| Document Library (list) | Quality Assurance → QMS & Improvement → **Document Library** (order 60, after Accreditation) | Home / Quality Assurance / QMS & Improvement / Document Library | `/qa/qms/document-library` |
| Document Library, one document expanded (deep link) | same | same | `/qa/qms/document-library?id=<uuid>` |
| Test coverage view | same (reached from the coverage tile) | Home / Quality Assurance / QMS & Improvement / Document Library / Test Coverage | `/qa/qms/document-library/coverage` |
| Test Catalog editor, Documents section | Admin → Test Catalog → (test) → **Documents** (after Methods) | Home / Admin Management / Test Catalog / {test name} / Documents | `/MasterListsPage/TestCatalogEditor/<testId>/documents` |
| Results Entry and Validation, Procedures section | existing pages (no menu change) | unchanged | unchanged |
| QA Overview, Inspector readiness | existing page (no menu change) | unchanged | `/qa/overview` |

Notes:
- The **Accreditation** crumb has no page of its own and links to Readiness.
- The existing item `menu_qa_qms_accreditation` keeps its element id, order and route but becomes the second child of a new parent `menu_qa_qms_accreditation_group` (label key `sideNav.label.qa.qms.accreditationGroup`, "Accreditation"), and its label changes to "Accreditations held". The new child `menu_qa_qms_readiness` is first and the new child `menu_qa_qms_accreditation_profiles` is third. This is a third SideNav level (Quality Assurance → QMS & Improvement → Accreditation); `ConfiguredSideNav.jsx` renders child menus recursively, so no new component is needed (third level confirmed, Casey 2026-11-05).
- The Test Catalog editor section key `documents` is inserted after `methods` in `sectionConfig.js` (`V1_SECTIONS`). "Admin Management" preserves the shipped SideNav and breadcrumb drift (D-013).
- Filters on the Document Library list and the Readiness list are encoded in the URL so a filtered view can be bookmarked (for example `/qa/qms/document-library?type=SOP&status=overdue`, `/qa/qms/accreditation/readiness?id=<uuid>&show=attention`).

---

## 3. User Stories

**Part A, Document Library**

1. **As a bench technician**, I want to open the current SOP, bench card and package insert for the test I am resulting, directly from the result row, so that I follow the right procedure without leaving OpenELIS.
2. **As a validator**, I want to see which SOP version was in effect when a result was produced, and whether it has since been replaced, so that I can judge whether the result was produced under the correct procedure before I release it.
3. **As a quality officer**, I want to add a new version of an SOP with a future effective date and have it replace the old version automatically on that date, so that there is never a period with two versions in use.
4. **As a quality officer**, I want to see which documents are overdue for review and which active tests have no linked SOP, so that I can close these gaps before an accreditation audit instead of during it.
5. **As a national implementer**, I want to ship the national SOP library, including the PDFs and the links to tests, in the distro, so that every laboratory starts with the same controlled documents.

**Part B, Accreditation Readiness**

6. **As a quality officer**, I want to start a SLIPTA pathway with a 4-star target from a ready-made checklist, so that I do not rebuild the checklist in a spreadsheet and everyone works from the same list.
7. **As a section head**, I want to score the checklist items for my section and attach the SOP, training record or EQA report that proves each answer, so that the evidence is ready when the assessor asks for it.
8. **As a quality officer**, I want the pathway to tell me exactly which items, stale answers and off-target indicators stand between us and our target, so that I fix the right things and request the audit only when we will pass.
9. **As a lab director**, I want to print a readiness report and record the assessment request and its outcome, so that I can send proof of readiness with the request and show the history at the next assessment.
10. **As a national quality programme lead**, I want to publish our national accreditation checklist as a profile that every lab loads, and later publish a new version, so that every lab measures itself the same way and moves to the new version when it is ready.
11. **As a quality officer at a lab preparing for ISO 15189**, I want to import the checklist from our own licensed copy as a profile, so that I can track readiness for a scheme OpenELIS does not ship.

---

# Part A: Document Library

## 4. Functional Requirements

### 4.1 Document Library list

| ID | Requirement | Notes |
|---|---|---|
| FR-1 | The Document Library page lists documents in a table with columns: Code, Title, Type, Lab unit, Current version (label and effective date), Status, Next review, Links (count of linked tests and methods, as text such as "12 tests, 1 method"). | Sortable by Code, Title, Type, Next review. Default sort: Code ascending. |
| FR-2 | A row of four summary tiles sits above the table: **Effective documents** (count), **Overdue for review** (count), **Drafts and scheduled** (count of documents with an unreleased or future-dated version), **Active tests without an SOP** (count). Clicking a tile applies the matching filter; the last tile opens the Test Coverage view. | Mirrors the tile pattern on the shipped CAPA Register. |
| FR-3 | The toolbar offers: free-text search (matches code and title, case-insensitive, accent-insensitive); Type filter (multi-select, selected types shown as removable tags with their labels); Lab unit filter (searchable ComboBox); Applies-at filter (Pre-examination, Examination, Post-examination); Status filter (Effective, No effective version, Due for review within 90 days, Overdue for review); and a **Show retired** toggle, off by default. | Retired documents are hidden unless Show retired is on (D-002). Filter state is encoded in the URL (section 2.1). |
| FR-4 | The list is paginated (default 25 rows per page, options 25/50/100) and must remain responsive with 1,000 documents and 10,000 versions. | Server-side search, filter and paging. |
| FR-5 | Users who can edit the library see an **Add document** primary button. Clicking it inserts an editable row at the top of the table (inline, not a modal) with the document fields from FR-8. | D-005. |
| FR-6 | Clicking a row's expand control shows the document detail inline beneath the row: document fields, Versions, Links, Review, and (for bench cards and SOPs) Parent/Child documents. Only one row is expanded at a time. Opening `/qa/qms/document-library?id=<uuid>` loads the page with that document expanded and scrolled into view. | Inline row expansion, D-005. |
| FR-7 | Empty states: with no documents at all, the table area shows "No documents yet" with an Add document button (for editors) or "No documents have been added to the library" (for viewers). With filters that match nothing, it shows "No documents match these filters" and a **Clear filters** action. Loading shows a DataTable skeleton. A failed load shows an inline error notification with Retry. | |

### 4.2 Document record

| ID | Requirement | Notes |
|---|---|---|
| FR-8 | A document has: **Code** (required, unique across the library including retired documents, up to 30 characters, letters, digits, hyphen, underscore and period); **Title** (required, up to 200 characters, localizable); **Type** (required: SOP, Work instruction, Bench card, Form, Package insert); **Lab unit** (optional, an existing lab unit); **Applies at** (optional, one or more of Pre-examination, Examination, Post-examination); **Description** (optional, up to 1,000 characters); **Review interval** in months (required for all types except Package insert and Form; default 24; 1 to 60); **Parent document** (optional, bench cards and work instructions only, must be an SOP). | Code is how labs cite documents on paper; it is the loader identity (section 9). |
| FR-9 | Code cannot be changed once any version of the document has been released. Before first release it can be edited. | Released versions are cited externally by code. |
| FR-10 | A **Package insert** document is marked as external: its versions record the manufacturer's revision label and a lab adoption date, "Approved by" is optional, and it has no review interval (it is superseded when the manufacturer issues a new revision). The Type tag shows "Package insert" and an "External" tag. | ISO 15189 §8.3 covers external documents. |
| FR-11 | **Retire** (for editors) retires the whole document after a confirmation modal that requires a retirement reason (up to 500 characters). A retired document keeps all versions and files, is removed from results and validation displays for results produced after the retirement date, and still displays for results produced while it was in effect. **Reactivate** restores it. There is no delete. | D-002. Confirmation modal is a destructive confirmation (D-005 allows it). |
| FR-12 | When a bench card or work instruction has a parent SOP, and the parent gets a new Effective version after the child's current version took effect, the child shows a warm-gray **Parent revised** tag in the list and in its detail, until the child is either given a new version or marked reviewed (FR-24). | ISO 15189: condensed documents must correspond to the full procedure. |

### 4.3 Versions

| ID | Requirement | Notes |
|---|---|---|
| FR-13 | Each document has one or more versions, listed in the expanded row newest first with columns: Version, Source (PDF or Link, with an **Open** action), Status, Effective date, Approved by, Approval date, Change summary, Discontinued. | |
| FR-14 | A version has: **Version label** (required, up to 30 characters, unique within the document, e.g. "3.0" or "Rev. F"); **Source**, exactly one of an uploaded **PDF file** or an **external URL**; **Change summary** (required when the document already has a released version, up to 1,000 characters); and, when released, **Effective date**, **Approved by** (free text name, up to 100 characters) and **Approval date**. | Approved by is free text because the approver (often the laboratory director) may not be an OpenELIS user. Stage 2 replaces it with an electronic signature. |
| FR-15 | Editors add a version with **Add version**, which inserts an inline row in the Versions table (not a modal). The row offers **Save as draft** and **Release**. | D-005 and the inline-rows convention. |
| FR-16 | **Release** requires Effective date, Approved by and Approval date (Approved by optional for Package insert). Approval date cannot be in the future and cannot be after the Effective date. The Effective date must be later than the effective date of every other released version of the same document. The Effective date may be in the past (recording a version already in use), today, or in the future. | Uniqueness of effective dates makes "version in effect on date X" unambiguous. |
| FR-17 | Once released, a version's Source, Version label, Effective date, Approved by, Approval date and Change summary are locked. The version detail shows a lock icon and the text "Released versions cannot be changed. Add a new version instead." | Traceability. |
| FR-18 | A draft version can be edited freely and can be **discarded**. Discarding permanently removes the draft and its file after a confirmation. | Justified exception to D-002: an unreleased draft has never been effective, is not cited by any result, and has no audit or referential significance. The discard itself is recorded in the audit trail. |
| FR-19 | Version status is derived, never entered (see section 5.2): **Draft** (blue), **Scheduled** (purple), **Effective** (green), **Superseded** (gray). A retired document additionally shows a **Retired** (gray) tag on the document. The **Discontinued** column shows the date a superseded version stopped being in effect (the next version's effective date) or the document's retirement date. | Tag kinds follow the skill's status mapping. |
| FR-20 | A document with no Effective version (only drafts, or only a scheduled version) shows the status **No effective version** (gray) in the list, and is counted in the "Drafts and scheduled" tile. | |

### 4.4 Files and links

| ID | Requirement | Notes |
|---|---|---|
| FR-21 | **PDF upload** uses the shipped file input component and validation from OGC-811 result attachments, restricted to PDF (`application/pdf`, `.pdf`) and the same 10 MB maximum. Errors: "Only PDF files can be added to the Document Library" and "This file is larger than 10 MB". | Other image types accepted for result attachments are not accepted here: controlled documents must open reliably at the bench. |
| FR-22 | On upload the system records the file name, size and SHA-256 fingerprint. The version detail shows file name and size. **Open** displays the PDF inline in a new browser tab; a secondary **Download** action saves it. Files are only served to signed-in users. | Same view/download behavior as OGC-811 attachments. |
| FR-23 | An **external URL** must start with `http://` or `https://` (validated on blur: "Enter a web address starting with http:// or https://"). A **Test link** ghost button opens the URL in a new tab so the editor can confirm it works. If the URL looks like it points to an editable document (host `docs.google.com` with `/edit`, or a SharePoint or OneDrive URL containing `/edit` or `?web=1`), an inline warning notification reads: "This link may point to a document that can still be edited. For a released version, link to a fixed copy such as a published PDF." The warning does not block saving. | Retention of externally linked files is the responsibility of the lab's own document store (stated in the page help text). |

### 4.5 Periodic review

| ID | Requirement | Notes |
|---|---|---|
| FR-24 | The Review block in the expanded row shows: Review interval, Last reviewed (date and name), Next review due. Editors see **Mark reviewed, no change**, which records today's date and the current user as the last review, after a confirmation that shows the new next-due date. | Records a review that found nothing to change. |
| FR-25 | **Next review due** = the later of (Last reviewed date, current Effective version's effective date) plus the review interval. Releasing a version whose effective date arrives counts as a review. Documents without a review interval (Package insert, Form) show "Not applicable". | |
| FR-26 | The list shows a red **Overdue** tag next to the Next review date when it has passed, and a warm-gray **Due soon** tag when it falls within the next 90 days (matches common lab QMS practice for 12 to 24 month cycles). | Retired documents never show review tags. |

### 4.6 Linking documents to tests and methods

| ID | Requirement | Notes |
|---|---|---|
| FR-27 | In the expanded document row, the **Linked tests** block lists linked tests as removable tags showing the test's display name and, when present, its local code (for example "Creatinine (CREA)"). Editors add tests with a searchable ComboBox that matches test name and local code across the full catalog (500+ tests). Inactive tests are excluded from the picker. | D-007. Labels, never a bare count (addendum convention). |
| FR-28 | The **Linked methods** block works the same way for methods. | Linking from the Method Management page itself is out of scope (section 12). |
| FR-29 | A document can link to many tests and methods, and a test or method can link to many documents. Linking the same pair twice is prevented silently (the tag is already present). | |
| FR-30 | The **Test Catalog editor** gains a **Documents** section (route in section 2.1). It lists every document that applies to the test in a table: Code, Title, Type, Current version, Status, **Linked via** ("This test" or "Method: {method name}"), and an Open action. Documents linked through a method are read-only here, with the text "Linked through the method. Change it in the Document Library." Editors add a document with a searchable ComboBox over code and title (retired documents excluded) and remove a direct link with **Unlink**. | Removing a link is a configuration change, recorded in the audit trail; no document or version is lost. |
| FR-31 | The Test Catalog editor Documents section shows an empty state for a test with no documents: "No documents are linked to this test." For editors it adds: "Link the SOP and package insert so staff can open them from Results Entry and Validation." | |

### 4.7 Procedures section in Results Entry and Validation

| ID | Requirement | Notes |
|---|---|---|
| FR-32 | The expanded result panel in Results Entry and in Validation gains a **Procedures** section in the reference zone, built like the shipped Order info, Storage and Attachments sections: collapsible, with a one-line summary when collapsed, its open/closed state remembered per user, and included in Reset layout. It is placed first in the reference zone. | Reuses the reference-zone section pattern shipped in OGC-1021 (`ExpandedPanel.tsx`) and `ValidationReviewPanel.jsx`. Follows the shipped app over the older D-011 inline-row wording (D-008). |
| FR-33 | The section lists the documents linked to the result's test, plus the documents linked to the method selected on the result, each listed once even if linked both ways. Forms are not shown. Retired documents are excluded unless they were in effect on the result date. | If the technician changes the Method on an editable row, the list updates immediately. |
| FR-34 | Each row shows: Code, Title, Type tag, Version label, Effective date, and an **Open** link that opens that specific version (PDF inline in a new tab, or the external URL in a new tab). Rows are ordered Examination first, then Pre-examination, then Post-examination, then untagged, then by code. | |
| FR-35 | **Which version is shown.** For a result that has not yet been saved, the current Effective version is shown. For a saved result (all rows in Validation, and saved rows in Results Entry), the version shown is the one in effect on the **result date**: the analysis completed date, falling back to the date the result was last saved when no completed date exists. | Derived from effective dates; nothing is stored on the result (section 5.2). |
| FR-36 | When a newer version has taken effect since the result date, the row shows a warm-gray **Newer version in effect** tag with the newer version's label, and a secondary **Open current** link. | Lets the validator judge whether the change matters. |
| FR-37 | When a linked document had no version in effect on the result date (its first version took effect later), the row shows a gray **Not in effect on {date}** tag and opens the earliest released version. | Edge case for newly added documents. |
| FR-38 | Collapsed summary: "{n} procedures" followed by the codes and versions of the first three (version labels that start with a digit are prefixed with "v"; others such as "Rev. 12" are shown as entered), for example "3 procedures: HEM-SOP-004 v3.0, HEM-BC-004A v2.0, PI-XN-550 Rev. 12". If any row carries a Newer version in effect tag, the summary ends with "(1 newer version in effect)". | |
| FR-39 | When the test and method have no linked documents, the section is not rendered, matching the shipped rule that reference-zone sections render only when they have content. | FR-C5 of the shipped panel. |

### 4.8 Test coverage view

| ID | Requirement | Notes |
|---|---|---|
| FR-40 | The Test Coverage view lists **active tests with no linked SOP** (directly or through their method) in a table: Test name, Local code, Lab unit, Sample types, Method, and a **Link SOP** action. The action (for editors) opens the test's Documents section in the Test Catalog editor. A toggle **Include tests without a package insert** widens the check to tests missing either an SOP or a package insert. | The first question at most accreditation visits. |
| FR-41 | The view has search (test name, local code) and a Lab unit filter, is paginated, and has an empty state "Every active test has a linked SOP." | |

### 4.9 Export and ZIP import

Moved to stage 2 as "library transfer" (section 13). Stage 1 has one bulk path (the configuration loader, fed by the distro or by CSVs on the Import Catalog (CSV) page) and one single-document path (the Document Library itself).

### 4.10 Distro preload (configuration loader)

| ID | Requirement | Notes |
|---|---|---|
| FR-43 | The configuration loader gains two domains, `documents` and `document-versions`, loaded from `configs/configuration/backend/<domain>/<instanceId>/*.csv` at start-up, through the reload API, and through the Import Catalog (CSV) page, with the same instance scoping, checksums, file-name-based domain detection, preview (dry run), and import-run summaries as the catalog domains. Column contract in section 9. | Extends OGC-1193 / OGC-1194. |
| FR-44 | PDFs referenced by `document-versions` rows are read from `configs/configuration/document-files/<instanceId>/` and stored in the same file storage as uploaded PDFs (FR-21), with their SHA-256 recorded. The Import Catalog (CSV) page does not accept PDFs; bundled files arrive only with the distro. | One storage, one viewer, one backup. |
| FR-45 | Loader behavior follows the rules in section 9.3 (upsert by identity, released versions locked, links additive, no deletes, file checks, order-independent parent resolution). | |

### 4.11 Audit

| ID | Requirement | Notes |
|---|---|---|
| FR-46 | Every create, edit, release, discard, retire, reactivate, review, file upload, link and unlink is recorded in the existing audit trail with user and timestamp, whether made in the app or by the loader. The audit history of a document is reachable from the expanded row through a **View history** link to the shipped audit trail page filtered to that document. | Uses the existing audit trail (QA → QMS & Improvement → Audit Trail). |

---

## 5. Information & Data

### 5.1 Records

All records below are new (declared in section 11, Dependencies). They reuse existing records for Lab unit (`test_section`), Test, Method and system user.

**Document**
- Code (unique, required), Title (localizable), Type, Lab unit (optional), Applies at (zero or more), Description
- Review interval (months), Last reviewed date, Last reviewed by
- Parent document (optional)
- Active flag, Retired date, Retirement reason
- Stage 2 placeholders (present, unused in stage 1): Document owner, Review due override

**Document version**
- Document, Version label (unique within the document)
- Source: either a stored PDF (file name, size, SHA-256, content) or an external URL
- Released flag, Effective date, Approved by (text), Approval date, Change summary
- Created by, Created date, Released by, Released date
- Stage 2 placeholders (present, unused in stage 1): Approval signature reference, Acknowledgement required flag

**Document–test link** and **Document–method link**
- Document, Test (or Method), Created by, Created date. Unique per pair.

**Document type** is a system-seeded list (SOP, Work instruction, Bench card, Form, Package insert) whose display labels are localizable. The behavior tied to Package insert (external, no review interval) and Form (hidden from results) is fixed to those seeded entries.

### 5.2 Derived status and version in effect

Nothing is stored on a result. The version shown for a result is computed from the versions' release state and effective dates.

| Version status | Rule |
|---|---|
| Draft | Not released |
| Scheduled | Released, effective date after today |
| Effective | Released, effective date on or before today, and no other released version of the document has a later effective date that is on or before today |
| Superseded | Released, and another released version has a later effective date that is on or before today |

**Version in effect on date D** = the released version with the latest effective date on or before D. If the document was retired on or before D, no version is in effect (FR-33, FR-37).

**Uniqueness rules:** Code unique across all documents; Version label unique within a document; Effective date unique within a document's released versions; one link per document–test and document–method pair.

**Lifecycle:** Document: Active ↔ Retired (Reactivate). Version: Draft → Released (locked), or Draft → Discarded (FR-18).

---

---

## 6. Access (both parts)

The shipped QA permission model (`liquibase/qa/004-add-qa-permission-model.xml`) registers `qa.*` keys as system modules, grants them to roles in Role Management, and turns them into Spring authorities at login (`QaPermissions.java`, each check also allows Global Administrator). It ships a **QA Officer** role holding `qa.view.overview`, `qa.view.qc`, `qa.view.eqa`, `qa.view.qi`, `qa.view.qms`, `qa.manage.qi` and `qa.manage.accreditation`; Reception and Validation hold `qa.view.qms` for compatibility. v0.1 of this FRS limited Document Library editing to Global Administrators because no QMS manage permission existed; that is no longer true, and editing now follows the same model as the shipped Accreditation page.

### 6.1 Who can do what

| Action | Who can do it | What others see |
|---|---|---|
| Open the Document Library, search, filter, open any document version, use Test Coverage | Every signed-in user | n/a |
| See the Procedures section in Results Entry and Validation and open linked versions | Anyone who can already open those pages | n/a |
| Add or edit documents, add, release or discard versions, upload files, retire or reactivate, mark reviewed, link and unlink tests and methods in the library | Holders of **Manage documents** (QA Officer and Global Administrator by default) | Edit controls are hidden (Add document, Add version, Retire, Mark reviewed). Link tags show without their remove control |
| Documents section in the Test Catalog editor | Global Administrator (the Admin area requires it today) | n/a |
| Open Readiness, any pathway, its items, evidence, history and generated reports; generate a readiness report | Holders of **View QMS** (QA Officer, Global Administrator, and today's compatibility grants to Reception and Validation) | The Accreditation menu is hidden, as for other QMS pages |
| Score items (Yes, Partial, No, Not applicable) with comments, add and remove evidence, mark items reviewed, enter measured values, link CAPAs | Holders of **Score readiness items** (QA Officer and Global Administrator by default; a lab can give it to section heads) | Score controls, Add evidence and Mark reviewed are hidden; the item shows read-only |
| Start, edit, close and reopen pathways; set targets and review intervals; map indicator tests; add lab items and sections; record assessment requests and outcomes; start a new profile version; on award, create or renew the accrediting body; import, export as profile, and mark profiles current or not current | Holders of **Manage accreditation** (shipped key; QA Officer and Global Administrator) | Start pathway, Edit pathway, Record request, Record outcome, Start new version, Add item and target edits are hidden |
| Copy a pathway's targets into QI Configuration | Holders of **Manage QI** (shipped key) | The action is hidden |
| Accreditations held page (shipped): read, and manage bodies and enrollments | As shipped: `qa.view.qms` to read, `qa.manage.accreditation` to change | As shipped |

Every check is made on the server as well as by hiding controls. Hidden, not disabled, matches the shipped QMS pages.

### 6.2 Nominated privileges

These follow the shipped `qa.*` key family, which already appears in Role Management. The role builder's catalogue (PR #3443, `category:action`) should list them under **Quality**; the crosswalk is given so the catalogue does not mint duplicates.

| Capability | Privilege | Catalogue form (#3443) | Group | Default grant on upgrade |
|---|---|---|---|---|
| View QMS pages, Readiness, pathways and readiness reports | `qa.view.qms` | `qms:view` | Quality | As today |
| Manage the Document Library | `qa.manage.documents` **NEW** | `document:manage` | Quality | Roles that already hold `qa.manage.accreditation` |
| Score readiness items and manage their evidence | `qa.readiness.score` **NEW** | `readiness:score` | Quality | Roles that already hold `qa.manage.accreditation` |
| Manage pathways, targets, assessments and accrediting bodies | `qa.manage.accreditation` | `accreditation:manage` | Quality | As today |
| Copy pathway targets into QI Configuration | `qa.manage.qi` | `qi:manage` | Quality | As today |

NEW codes: `qa.manage.documents`, `qa.readiness.score`. Each is a new `system_module` row with a translated description, granted by a Liquibase changeset shaped like `qa-037-grant-qa-permissions`.

---

## 7. Localization (Part A)

Keys follow the shipped QMS namespace (`qa.qms.capaRegister.*`, `qa.qms.accreditation.*`) and the existing results (`label.results.*`) and Test Catalog (`label.testCatalog.*`) namespaces. **REUSE** keys are generic strings to take from the `common.*` canonical set (constitution Principle VII); each must be confirmed with `npm run i18n:find` before minting anything. All other keys are **NEW** and domain-namespaced.

### 7.1 Navigation and page

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `sideNav.label.qa.qms.documentLibrary` | Document Library | NEW | SideNav item and breadcrumb leaf |
| `qa.qms.documentLibrary.title` | Document Library | NEW | Page title |
| `qa.qms.documentLibrary.subtitle` | SOPs, bench cards, forms and package inserts, with their versions and the tests they apply to. | NEW | Page subtitle |
| `qa.qms.documentLibrary.help.externalRetention` | Files linked from outside OpenELIS stay in your own document store. Keep retired versions there for as long as your retention policy requires. | NEW | Page help text |
| `qa.qms.documentLibrary.coverage.title` | Test Coverage | NEW | Coverage view title and breadcrumb leaf |

### 7.2 Tiles, toolbar and filters

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.documentLibrary.tile.effective` | Effective documents | NEW | Tile |
| `qa.qms.documentLibrary.tile.overdue` | Overdue for review | NEW | Tile |
| `qa.qms.documentLibrary.tile.draftsScheduled` | Drafts and scheduled | NEW | Tile |
| `qa.qms.documentLibrary.tile.testsWithoutSop` | Active tests without an SOP | NEW | Tile |
| `qa.qms.documentLibrary.action.addDocument` | Add document | NEW | Primary button |
| `qa.qms.documentLibrary.search.placeholder` | Search by code or title | NEW | Toolbar search |
| `qa.qms.documentLibrary.filter.type` | Type | NEW | Filter label |
| `qa.qms.documentLibrary.filter.labUnit` | Lab unit | NEW | Filter label (check REUSE of an existing lab unit label first) |
| `qa.qms.documentLibrary.filter.appliesAt` | Applies at | NEW | Filter label |
| `qa.qms.documentLibrary.filter.status` | Status | NEW | Filter label |
| `qa.qms.documentLibrary.filter.showRetired` | Show retired | NEW | Toggle |
| `common.clearFilters` | Clear filters | NEW (common) | Empty-state action. No `common.*` key exists on `develop`; only feature-scoped copies (`referral.action.clearFilters`, `shipment.filter.clear`, others). Mint the canonical common key rather than borrowing a feature key (Principle VII) |

### 7.3 Table columns and field labels

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.documentLibrary.column.code` | Code | NEW | Column / field |
| `qa.qms.documentLibrary.column.title` | Title | NEW | Column / field |
| `qa.qms.documentLibrary.column.type` | Type | NEW | Column / field |
| `qa.qms.documentLibrary.column.currentVersion` | Current version | NEW | Column |
| `qa.qms.documentLibrary.column.status` | Status | NEW | Column |
| `qa.qms.documentLibrary.column.nextReview` | Next review | NEW | Column |
| `qa.qms.documentLibrary.column.links` | Links | NEW | Column |
| `qa.qms.documentLibrary.links.summary` | {tests} tests, {methods} methods | NEW | Links cell (ICU plural) |
| `qa.qms.documentLibrary.field.description` | Description | NEW | Field |
| `qa.qms.documentLibrary.field.reviewInterval` | Review interval (months) | NEW | Field |
| `qa.qms.documentLibrary.field.parent` | Parent SOP | NEW | Field |
| `qa.qms.documentLibrary.version.column.version` | Version | NEW | Versions table |
| `qa.qms.documentLibrary.version.column.source` | Source | NEW | Versions table |
| `qa.qms.documentLibrary.version.column.effectiveDate` | Effective date | NEW | Versions table / field |
| `qa.qms.documentLibrary.version.column.approvedBy` | Approved by | NEW | Versions table / field |
| `qa.qms.documentLibrary.version.column.approvalDate` | Approval date | NEW | Versions table / field |
| `qa.qms.documentLibrary.version.column.changeSummary` | Change summary | NEW | Versions table / field |
| `qa.qms.documentLibrary.version.column.discontinued` | Discontinued | NEW | Versions table |
| `qa.qms.documentLibrary.version.source.pdf` | PDF | NEW | Source value |
| `qa.qms.documentLibrary.version.source.link` | Link | NEW | Source value |
| `qa.qms.documentLibrary.version.source.upload` | Upload PDF | NEW | Source radio |
| `qa.qms.documentLibrary.version.source.url` | External link | NEW | Source radio |
| `qa.qms.documentLibrary.version.field.url` | Web address | NEW | URL field |

### 7.4 Enumerations

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.documentLibrary.type.SOP` | SOP | NEW | Type |
| `qa.qms.documentLibrary.type.WORK_INSTRUCTION` | Work instruction | NEW | Type |
| `qa.qms.documentLibrary.type.BENCH_CARD` | Bench card | NEW | Type |
| `qa.qms.documentLibrary.type.FORM` | Form | NEW | Type |
| `qa.qms.documentLibrary.type.PACKAGE_INSERT` | Package insert | NEW | Type |
| `qa.qms.documentLibrary.tag.external` | External | NEW | Tag on package inserts |
| `qa.qms.documentLibrary.appliesAt.PRE` | Pre-examination | NEW | Applies at |
| `qa.qms.documentLibrary.appliesAt.EXAM` | Examination | NEW | Applies at |
| `qa.qms.documentLibrary.appliesAt.POST` | Post-examination | NEW | Applies at |
| `qa.qms.documentLibrary.status.draft` | Draft | NEW | Version status |
| `qa.qms.documentLibrary.status.scheduled` | Scheduled | NEW | Version status |
| `qa.qms.documentLibrary.status.effective` | Effective | NEW | Version status |
| `qa.qms.documentLibrary.status.superseded` | Superseded | NEW | Version status |
| `qa.qms.documentLibrary.status.retired` | Retired | NEW | Document status |
| `qa.qms.documentLibrary.status.noEffective` | No effective version | NEW | Document status |
| `qa.qms.documentLibrary.review.overdue` | Overdue | NEW | Review tag |
| `qa.qms.documentLibrary.review.dueSoon` | Due soon | NEW | Review tag |
| `qa.qms.documentLibrary.review.notApplicable` | Not applicable | NEW | Review value |
| `qa.qms.documentLibrary.tag.parentRevised` | Parent revised | NEW | Bench card tag |

### 7.5 Actions and messages

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.documentLibrary.action.addVersion` | Add version | NEW | Versions table |
| `qa.qms.documentLibrary.action.saveDraft` | Save as draft | NEW | Version row |
| `qa.qms.documentLibrary.action.release` | Release | NEW | Version row |
| `qa.qms.documentLibrary.action.discardDraft` | Discard draft | NEW | Version row |
| `qa.qms.documentLibrary.action.open` | Open | NEW | Open a version |
| `qa.qms.documentLibrary.action.download` | Download | NEW | Download a PDF (check REUSE of a common download key) |
| `qa.qms.documentLibrary.action.testLink` | Test link | NEW | URL field |
| `qa.qms.documentLibrary.action.retire` | Retire | NEW | Document action |
| `qa.qms.documentLibrary.action.reactivate` | Reactivate | NEW | Document action (check REUSE of existing Reactivate key) |
| `qa.qms.documentLibrary.action.markReviewed` | Mark reviewed, no change | NEW | Review block |
| `qa.qms.documentLibrary.action.viewHistory` | View history | NEW | Link to audit trail |
| `qa.qms.documentLibrary.retire.title` | Retire {code}? | NEW | Confirmation modal |
| `qa.qms.documentLibrary.retire.body` | Retired documents stay in the library and remain linked to results produced while they were in effect. Staff will no longer see them on new results. | NEW | Confirmation modal |
| `qa.qms.documentLibrary.retire.reason` | Reason for retiring | NEW | Confirmation modal field |
| `qa.qms.documentLibrary.discard.body` | This draft has never been released. Discarding it removes it and its file permanently. | NEW | Discard confirmation |
| `qa.qms.documentLibrary.review.confirm` | Record a review today with no change? The next review will be due on {date}. | NEW | Mark reviewed confirmation |
| `qa.qms.documentLibrary.locked` | Released versions cannot be changed. Add a new version instead. | NEW | Locked version note |
| `qa.qms.documentLibrary.error.pdfOnly` | Only PDF files can be added to the Document Library | NEW | Upload error |
| `qa.qms.documentLibrary.error.tooLarge` | This file is larger than 10 MB | NEW | Upload error |
| `qa.qms.documentLibrary.error.url` | Enter a web address starting with http:// or https:// | NEW | URL validation |
| `qa.qms.documentLibrary.error.codeTaken` | Another document already uses this code | NEW | Code validation |
| `qa.qms.documentLibrary.error.versionTaken` | This document already has a version with this label | NEW | Version validation |
| `qa.qms.documentLibrary.error.effectiveDate` | The effective date must be later than {date}, the effective date of version {version} | NEW | Release validation |
| `qa.qms.documentLibrary.error.approvalDate` | The approval date cannot be in the future or after the effective date | NEW | Release validation |
| `qa.qms.documentLibrary.warning.editableLink` | This link may point to a document that can still be edited. For a released version, link to a fixed copy such as a published PDF. | NEW | URL warning |
| `qa.qms.documentLibrary.empty.none` | No documents yet | NEW | Empty state |
| `qa.qms.documentLibrary.empty.viewer` | No documents have been added to the library | NEW | Empty state, viewers |
| `qa.qms.documentLibrary.empty.filtered` | No documents match these filters | NEW | Empty state, filtered |
| `qa.qms.documentLibrary.error.load` | The Document Library could not be loaded. | NEW | Load error |
| `qa.qms.documentLibrary.coverage.empty` | Every active test has a linked SOP. | NEW | Coverage empty state |
| `qa.qms.documentLibrary.coverage.includeInserts` | Include tests without a package insert | NEW | Coverage toggle |
| `qa.qms.documentLibrary.coverage.linkSop` | Link SOP | NEW | Coverage action |
| `common.save` / `common.cancel` / `common.edit` / `common.retry` | Save / Cancel / Edit / Retry | REUSE | Inline row actions and load-error retry (all four confirmed in `en.json` on `develop`) |
| `home.label`, `sideNav.label.qa`, `sideNav.label.qa.qms` | Home / Quality Assurance / QMS & Improvement | REUSE | Breadcrumb crumbs (confirmed in `en.json`) |

### 7.6 Test Catalog editor

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `label.testCatalog.section.documents` | Documents | NEW | Editor SideNav section |
| `label.testCatalog.documents.linkedVia` | Linked via | NEW | Column |
| `label.testCatalog.documents.viaTest` | This test | NEW | Linked via value |
| `label.testCatalog.documents.viaMethod` | Method: {method} | NEW | Linked via value |
| `label.testCatalog.documents.methodReadOnly` | Linked through the method. Change it in the Document Library. | NEW | Read-only note |
| `label.testCatalog.documents.add` | Link a document | NEW | ComboBox label |
| `label.testCatalog.documents.unlink` | Unlink | NEW | Row action |
| `label.testCatalog.documents.empty` | No documents are linked to this test. | NEW | Empty state |
| `label.testCatalog.documents.empty.hint` | Link the SOP and package insert so staff can open them from Results Entry and Validation. | NEW | Empty state, editors |

### 7.7 Results Entry and Validation

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `label.results.procedures` | Procedures | NEW | Reference-zone section title |
| `label.results.procedures.summary` | {count} procedures: {list} | NEW | Collapsed summary (ICU plural) |
| `label.results.procedures.summary.newer` | ({count} newer version in effect) | NEW | Summary suffix (ICU plural) |
| `label.results.procedures.newer` | Newer version in effect: {version} | NEW | Row tag |
| `label.results.procedures.openCurrent` | Open current | NEW | Row link |
| `label.results.procedures.notInEffect` | Not in effect on {date} | NEW | Row tag |
| `label.results.procedures.effective` | Effective {date} | NEW | Row date |

### 7.8 Section headings, field labels and helper text

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.documentLibrary.section.versions` | Versions | NEW | Expanded row heading |
| `qa.qms.documentLibrary.section.linkedTests` | Linked tests | NEW | Expanded row heading |
| `qa.qms.documentLibrary.section.linkedMethods` | Linked methods | NEW | Expanded row heading |
| `qa.qms.documentLibrary.section.review` | Review | NEW | Expanded row heading |
| `qa.qms.documentLibrary.section.children` | Bench cards and work instructions | NEW | Expanded row, SOP children |
| `qa.qms.documentLibrary.field.appliesAt` | Applies at | NEW | Field label |
| `qa.qms.documentLibrary.field.labUnit` | Lab unit | NEW | Field label |
| `qa.qms.documentLibrary.field.lastReviewed` | Last reviewed | NEW | Review block |
| `qa.qms.documentLibrary.field.nextReviewDue` | Next review due | NEW | Review block |
| `qa.qms.documentLibrary.field.retired` | Retired | NEW | Retired document detail |
| `qa.qms.documentLibrary.links.addTest` | Link a test | NEW | ComboBox label |
| `qa.qms.documentLibrary.links.addTest.placeholder` | Type 2 or more letters of a test name or local code | NEW | ComboBox placeholder |
| `qa.qms.documentLibrary.links.addMethod` | Link a method | NEW | ComboBox label |
| `qa.qms.documentLibrary.links.addMethod.placeholder` | Type 2 or more letters of a method name | NEW | ComboBox placeholder |
| `qa.qms.documentLibrary.links.noTests` | No tests linked. | NEW | Empty links |
| `qa.qms.documentLibrary.links.noMethods` | No methods linked. | NEW | Empty links |
| `qa.qms.documentLibrary.combo.noMatches` | No matches | NEW | ComboBox empty (check REUSE of a common key) |
| `qa.qms.documentLibrary.action.editDocument` | Edit document | NEW | Expanded row action |
| `qa.qms.documentLibrary.upload.dropzone` | Drag a PDF here or browse. PDF only, up to 10 MB. | NEW | File input |
| `qa.qms.documentLibrary.version.effectiveHelper` | Must be after {date} (version {version}) | NEW | Effective date helper |
| `qa.qms.documentLibrary.version.releaseHint` | Effective date, Approved by and Approval date are required to release. Save as draft to finish later. | NEW | Add version row |
| `qa.qms.documentLibrary.version.approvedByOptional` | Approved by (optional) | NEW | Package insert |
| `qa.qms.documentLibrary.version.manufacturer` | Manufacturer | NEW | Approved by cell for package inserts |
| `qa.qms.documentLibrary.addDocument.hint` | The document is saved with no version. Add and release a version to make it effective. | NEW | Add document row |
| `qa.qms.documentLibrary.parentRevised.body` | {parent} version {version} took effect on {date}, after this document's current version. Release a new version, or mark it reviewed if it still matches. | NEW | Parent revised notification |
| `qa.qms.documentLibrary.review.notApplicable.insert` | Package inserts are superseded when the manufacturer issues a new revision. | NEW | Review block |
| `qa.qms.documentLibrary.review.notApplicable.form` | Forms are not reviewed on a schedule. | NEW | Review block |
| `qa.qms.documentLibrary.filter.type.add` | Add type filter | NEW | Type filter placeholder |
| `qa.qms.documentLibrary.filter.allLabUnits` | All lab units | NEW | Filter option |
| `qa.qms.documentLibrary.filter.allStages` | All stages | NEW | Filter option |
| `qa.qms.documentLibrary.filter.allStatuses` | All statuses | NEW | Filter option |
| `qa.qms.documentLibrary.coverage.subtitle` | Active tests with no SOP linked directly or through their method. | NEW | Coverage subtitle |
| `qa.qms.documentLibrary.coverage.column.test` | Test | NEW | Coverage column |
| `qa.qms.documentLibrary.coverage.column.localCode` | Local code | NEW | Coverage column |
| `qa.qms.documentLibrary.coverage.column.sampleTypes` | Sample types | NEW | Coverage column |
| `qa.qms.documentLibrary.coverage.column.method` | Method | NEW | Coverage column |
| `qa.qms.documentLibrary.coverage.column.missing` | Missing | NEW | Coverage column |
| `qa.qms.documentLibrary.coverage.back` | Back to Document Library | NEW | Coverage link |
| `label.testCatalog.documents.intro` | Documents staff can open from Results Entry and Validation for this test. Forms are listed here but not shown on results. | NEW | Documents section intro |
| `label.testCatalog.documents.add.placeholder` | Type 2 or more letters of a code or title | NEW | ComboBox placeholder |

Loader skip reasons and import-run summary lines (section 9.3) follow the catalog loader's existing message handling on the Import Catalog (CSV) page; the developer reuses that mechanism rather than minting page keys per message. Carbon's built-in pagination text is localized by the existing pagination translations.

---

## 8. Acceptance Criteria (Part A)

**Library and versions**

- **AC-1.** Given a QA Officer on `/qa/qms/document-library`, when they click Add document, enter Code `HEM-SOP-004`, Title "Full blood count on the Sysmex XN-550", Type SOP, and save, then the document appears in the list with status "No effective version" and no modal was opened at any point.
- **AC-2.** Given document `HEM-SOP-004` exists, when an administrator tries to add another document with code `hem-sop-004` or `HEM-SOP-004`, then saving is blocked with "Another document already uses this code" (codes compare case-insensitively).
- **AC-3.** Given `HEM-SOP-004` has version 2.0 released with effective date 2025-03-01, when an administrator adds version 3.0, uploads a 2.4 MB PDF, enters Approved by "Dr. N. Kila", approval date 2026-09-20, effective date 2026-10-01, and clicks Release on 2026-09-26, then version 3.0 shows **Scheduled** and 2.0 remains **Effective**. On 2026-10-01, 3.0 shows **Effective**, 2.0 shows **Superseded** with Discontinued 2026-10-01, with no user action.
- **AC-4.** Given version 3.0 is released, when an administrator opens it, then Source, Version label, Effective date, Approved by, Approval date and Change summary are read-only and the text "Released versions cannot be changed. Add a new version instead." is shown.
- **AC-5.** Given released versions with effective dates 2025-03-01 and 2026-10-01, when an administrator tries to release a new version with effective date 2026-06-15, then release is blocked with the effective-date error naming 2026-10-01 and version 3.0.
- **AC-6.** Given an administrator uploads `hem-sop-004.docx` or a 12 MB PDF, then the upload is refused with "Only PDF files can be added to the Document Library" or "This file is larger than 10 MB" respectively, and nothing is stored.
- **AC-7.** Given an administrator enters `https://docs.google.com/document/d/abc123/edit` as the source, then the editable-link warning appears and saving is still allowed. Given `ftp://files.lab.local/sop.pdf`, then the URL error appears on blur and saving is blocked.
- **AC-8.** Given a draft version, when the administrator clicks Discard draft and confirms, then the draft and its file are gone from the Versions table, and the audit trail shows the discard with user and time.
- **AC-9.** Given an administrator retires `QA-SOP-002` with reason "Merged into QA-SOP-001", then it disappears from the default list, appears with a Retired tag when Show retired is on, and Reactivate restores it. No Delete action exists anywhere on the page.

**Review**

- **AC-10.** Given `CHEM-SOP-011` with review interval 24 months, last reviewed 2024-05-10, and current version effective 2023-11-01, then Next review due is 2026-05-10 and the row shows a red **Overdue** tag on 2026-09-26.
- **AC-11.** Given the same document, when an administrator clicks Mark reviewed, no change and confirms on 2026-09-26, then Last reviewed shows 2026-09-26 with their name, Next review due shows 2028-09-26, and the Overdue tag is gone.
- **AC-12.** Given bench card `HEM-BC-004A` (version 2.0 effective 2025-03-15) with parent `HEM-SOP-004`, when HEM-SOP-004 version 3.0 becomes Effective on 2026-10-01, then HEM-BC-004A shows a **Parent revised** tag until a new bench card version is released or it is marked reviewed.

**Linking and Test Catalog editor**

- **AC-13.** Given a catalog of 600 tests, when an administrator types "creat" in the Linked tests ComboBox, then matching tests (for example "Creatinine (CREA)", "Creatinine, urine (UCREA)") appear within 1 second, and the chosen test appears as a tag with its full name.
- **AC-14.** Given `HEM-SOP-004` is linked to test Full Blood Count, and `HEM-SOP-010` is linked to method "Automated haematology analyser" which is the test's method, when an administrator opens `/MasterListsPage/TestCatalogEditor/<FBC id>/documents`, then both documents are listed, HEM-SOP-004 shows Linked via "This test" with an Unlink action, and HEM-SOP-010 shows "Method: Automated haematology analyser" with no Unlink action.

**Results Entry and Validation**

- **AC-15.** Given test Full Blood Count has linked `HEM-SOP-004` (SOP, examination), `HEM-BC-004A` (bench card) and `PI-XN-550` (package insert), and form `FRM-HEM-002`, when a technician expands an unsaved FBC result in Results Entry on 2026-09-26, then the reference zone shows a Procedures section whose collapsed summary reads "3 procedures: HEM-SOP-004 v2.0, HEM-BC-004A v2.0, PI-XN-550 Rev. 12", and the form is not listed.
- **AC-16.** Given an FBC result completed on 2026-09-20 and HEM-SOP-004 version 3.0 effective 2026-10-01, when a validator expands it on 2026-10-03, then the HEM-SOP-004 row shows version 2.0, a **Newer version in effect: 3.0** tag, and both Open (opens 2.0) and Open current (opens 3.0) links; the collapsed summary ends with "(1 newer version in effect)".
- **AC-17.** Given a document linked both to a test and to that test's method, then it is listed once in the Procedures section.
- **AC-18.** Given a result whose test and method have no linked documents, then no Procedures section is rendered.
- **AC-19.** Given a technician changes the Method on an editable result row to a method with linked document `CHEM-SOP-012`, then CHEM-SOP-012 appears in the Procedures section without saving or reloading.

**Coverage, export and loader**

- **AC-20.** Given 214 active tests of which 37 have no SOP linked directly or through their method, then the "Active tests without an SOP" tile shows 37 and the Test Coverage view lists exactly those 37.
- **AC-22.** Given a distro with `documents-national.csv`, `document-versions-national.csv` and the referenced PDFs in `document-files/<inst>/`, when the container starts on an empty database, then every row loads, the import-run summary shows created counts matching the row counts, and a second start creates nothing.
- **AC-23.** Given a released version already loaded, when a later distro changes that row's `file` to a different PDF under the same version label, then the row is skipped with its line number and "released version is locked; add a new version", and the stored file is unchanged.
- **AC-24.** Given a `document-versions` row whose `file` does not exist in `document-files/<inst>/`, then that row is skipped with its line number and "file not found", and other rows still load.
- **AC-25.** Given a `documents` row listing test `XYZ-999` that matches no test, then the document loads, the other links load, and `XYZ-999` appears in the import decision queue.

**Access and localization**

- **AC-26.** Given a signed-in user without Manage documents (`qa.manage.documents`), when they open the Document Library, then they can search, filter, expand documents and open versions, and no Add document, Add version, Retire, Mark reviewed or tag-remove controls are visible.
- **AC-27.** Given the interface language is French, then every label, tag, message and empty state on the Document Library, the Documents section and the Procedures section displays from its i18n key, and no English string is hard-coded.

---

## 9. Distro Preload Contract

### 9.1 Layout

```
configs/configuration/backend/
  documents/<inst>/documents-*.csv                    order 400   needs test-sections, tests
  document-versions/<inst>/document-versions-*.csv    order 410   needs documents
configs/configuration/document-files/<inst>/*.pdf     read by document-versions; not a loader domain
```

Instance scoping, checksums (`documents-checksums.properties`, `document-versions-checksums.properties`), domain detection from the start of the file name, preview, and import-run summaries behave as for catalog domains. Header matching is case-insensitive and unknown columns are ignored.

### 9.2 Columns

**`documents`**

| Column | Required | Notes |
|---|---|---|
| `documentCode` | Yes | Identity. Up to 30 characters. |
| `title` | Yes | Up to 200 characters. `localization:xx` columns (for example `localization:fr`) give translated titles. |
| `documentType` | Yes | `SOP`, `WORK_INSTRUCTION`, `BENCH_CARD`, `FORM`, `PACKAGE_INSERT` |
| `labUnit` | No | Lab unit name exactly as in `test-sections` |
| `appliesAt` | No | `PRE`, `EXAM`, `POST`; several separated by `\|` |
| `parentDocumentCode` | No | Bench cards and work instructions only; must be an SOP |
| `reviewIntervalMonths` | No | Default 24; ignored for `PACKAGE_INSERT` and `FORM` |
| `lastReviewedDate` | No | `yyyy-MM-dd` |
| `tests` | No | Tests separated by `\|`; each matched on local code first, then on normalized name, as the catalog loader does |
| `methods` | No | Method names separated by `\|` |
| `description` | No | Up to 1,000 characters |
| `isActive` | No | `false` retires the document (retirement reason "Retired by configuration") |

**`document-versions`**

| Column | Required | Notes |
|---|---|---|
| `documentCode` | Yes | Must exist (this run or already loaded) |
| `versionLabel` | Yes | Identity together with `documentCode` |
| `url` | One of `url` / `file` | `http://` or `https://` |
| `file` | One of `url` / `file` | File name inside `document-files/<inst>/` |
| `status` | No | `DRAFT` (default) or `RELEASED` |
| `effectiveDate` | When `RELEASED` | `yyyy-MM-dd`; unique within the document |
| `approvedBy` | When `RELEASED`, except `PACKAGE_INSERT` | Up to 100 characters |
| `approvalDate` | When `RELEASED`, except `PACKAGE_INSERT` | `yyyy-MM-dd`; not after `effectiveDate` |
| `changeSummary` | No | Up to 1,000 characters |

The discontinued date is always derived (the next version's effective date, or the retirement date) and is not a column.

### 9.3 Loader rules

1. **Upsert by identity.** `documents` rows match on `documentCode`; `document-versions` rows on `documentCode` + `versionLabel`. A second load of the same files creates nothing.
2. **Released versions are locked.** A row that would change a released version's `url`, `file`, `effectiveDate`, `approvedBy`, `approvalDate` or `changeSummary` is skipped with its line number and "released version is locked; add a new version". A row may release a draft.
3. **Links are additive.** Listed tests and methods are linked; links added in the app are never removed by a load. Unmatched tests and methods go to the import decision queue.
4. **No deletes.** `isActive=false` retires; nothing is removed.
5. **Bundled files are verified.** A row whose `file` is missing is skipped with "file not found". Non-PDF or over-10 MB files are skipped with the same messages as the app. On release the SHA-256 is recorded; if a later load finds a different file behind a released version, the row is skipped (rule 2) and a warning is written to the import-run summary.
6. **Row order does not matter.** Parent documents resolve within the same run regardless of row order.
7. **Import Catalog (CSV) page.** Both domains appear in the page's domain list and support Preview. The page accepts only the CSVs; a `file` reference resolves only if the PDF is already in the configuration tree.

---

## 10. Crosscheck Summary (Part A)

**Verdict:** Proceed with coordination. Nothing blocks this, but two earlier specs change and one shipped rule is interpreted.

| With | Finding | Resolution |
|---|---|---|
| Methods Management Redesign (`designs/admin-config/methods.md`) | Proposes a separate `method_document` store with file uploads and a hard Delete. | **Superseded** by this library. The Methods redesign's Documents tab should render the method's Document Library links instead of its own uploads. New decision **D-085**. |
| M-00 Microbiology parent | States "SOP via method_document". | Culture-protocol SOPs link to the method through this library. Wording update only. |
| QA menu roadmap | Lists document control (ISO 15189 §8.3) as a deferred QMS stub. | This is stage 1 of that module. The QMS group is shipped; this adds one item. |
| OGC-811 result attachments | Shipped PDF/image storage, 10 MB limit, view/download endpoints, file input component. | Reused for document files (FR-21, FR-22). New decision **D-086**. |
| OGC-1021 expanded result panel, Validation review panel | Reference-zone section pattern. | Procedures is a new reference-zone section in both (FR-32). Supersedes the older D-011 wording that additions are inline rows, per D-008 (shipped app is canonical). |
| Catalog loader (OGC-1193 / OGC-1194) | Loader framework and Import Catalog (CSV) page. | Two new domains (section 9). |
| D-002 No hard delete | Draft discard is a delete. | Justified narrow exception (FR-18). |
| D-006 Role bundles; QA permission model (shipped) | "Test Catalog Manager" is not a role in code; the shipped QA model has a QA Officer role and `qa.*` keys. | Editing needs the NEW `qa.manage.documents`, granted by default to roles holding `qa.manage.accreditation` (section 6). |

**Candidate decisions to log**

- **D-085** (FEATURE): One Document Library serves tests and methods; linked documents replace the proposed `method_document` store. Documents link many-to-many to tests and methods.
- **D-086** (FEATURE): Document files reuse the OGC-811 attachment storage pattern (PDF only, 10 MB), arrive by in-app upload or distro bundle, and are locked once the version is released. The version shown on a result is derived from effective dates; no per-result snapshot.

---

## 11. Dependencies (Part A)

| Dependency | Type | Status |
|---|---|---|
| New records: Document, Document version (with stored file), Document–test link, Document–method link, seeded Document type list | New data | To build (section 5) |
| OGC-811 attachment storage, validation and file input component | Reuse | Shipped on `develop` (`OrderAttachmentServiceImpl`, `OrderAttachmentRestController`, `FileInput.tsx`). The developer decides whether to share code with it or mirror the pattern; the `order_attachment` table itself is not reused because every row requires an order. |
| QA → QMS & Improvement menu group and `/qa/qms/*` routes | Upstream | Shipped |
| The QMS group's menu visibility must let every signed-in user reach the Document Library item, although its sibling QMS items need `qa.view.qms` | Upstream change | To build |
| Reference-zone section pattern in `ExpandedPanel.tsx` and `ValidationReviewPanel.jsx` | Reuse | Shipped |
| Test Catalog editor section registry (`sectionConfig.js`) | Reuse | Shipped |
| Configuration loader and Import Catalog (CSV) page | Reuse | Shipped (OGC-1193, OGC-1194) |
| Analysis completed date as the result date for version resolution | Existing data | Developer to confirm the field used when no completed date exists (FR-35) |
| QA permission model (`liquibase/qa/004`), NEW key `qa.manage.documents` | Reuse and extend | Model shipped; key to add (section 6.2) |
| Database sizing | Deployment | Files are never purged (retention). Rough guide: 200 documents × 5 versions × 2 MB ≈ 2 GB. Note in deployment guidance. |

**Docs impact:** New feature with no existing manual page. The Confluence configuration guide (v7) and the `openelis-test-catalog-csv` skill must add the two loader domains when this ships. The Test Catalog editor manual page gains a Documents section. The Results Entry and Validation manual pages gain the Procedures section.

---

## 12. Out of Scope (Part A, stage 1)

- Approval routing, electronic signatures on approval, and approval notifications (stage 2)
- Staff read-and-acknowledge of new versions, and blocking a version from taking effect until staff are trained (stage 2)
- Review reminders by notification or email (stage 1 shows tags and tiles only; stage 2)
- Language-specific links for one version (stage 2)
- Linking NCEs and CAPAs to the document version involved (stage 2)
- Showing documents at sample collection or on the Workplan (stage 2, using Applies at)
- Linking documents to panels
- Linking or unlinking documents from the Method Management page (methods are linked from the Document Library; the Methods redesign will show them)
- Recording document versions on each result (version is derived from dates)
- Editing documents inside OpenELIS, document templates, or version comparison
- Uploading non-PDF files
- Showing documents on patient reports
- A count on the QA Overview page
- Syncing documents or versions from an external quality-management system (possible later option; stage 2 builds document control in OpenELIS)
- Exporting the library as a ZIP, and importing a ZIP of CSVs plus PDFs on the Import Catalog (CSV) page (stage 2, library transfer)

---

## 13. Stage 2 Outline (Part A, for forward compatibility only)

Stage 2 turns the register into full document control **built inside OpenELIS** (decided 2026-09-26). Most OpenELIS deployments have no separate quality-management system, so OpenELIS becomes the lab's document control system rather than a mirror of one. Labs that already run an external QMS keep using external URLs, with their QMS as the master. Syncing from an external QMS is a possible later option, not part of stage 2. Stage 2 is listed here so the stage 1 data can carry it without migration; it is not specified here.

- **Approval routing:** a version moves Draft → In review → Approved → Released, with approvers signing through the shipped Electronic Signature Log. Uses the stage 1 approval signature placeholder.
- **Read-and-acknowledge:** named roles or users must acknowledge a new version before or after it takes effect; acknowledgement status per user. Uses the acknowledgement-required placeholder.
- **Review reminders:** notifications to the document owner before Next review due. Uses the document owner placeholder.
- **Language links:** a version may carry one file or link per language; the interface language picks.
- **Point of use:** Procedures shown at sample collection (Pre-examination documents) and on the Workplan (Examination documents).
- **NCE and CAPA links:** an NCE with subcategory "SOP not followed" or root cause "Process gap" can cite the document version; a CAPA can record the new version it produced.
- **QA Overview:** overdue-review and coverage counts on the QA Overview page.
- **Library transfer:** an Export action producing a ZIP (`documents-export.csv`, `document-versions-export.csv`, `document-files/` with every PDF) in the loader format, and ZIP upload on the Import Catalog (CSV) page that resolves `file` references against the PDFs inside the ZIP (PDF only, 10 MB each, total ZIP size and file-count limits set by the developer). Together they let a library move between running servers without server access.

---

# Part B: Accreditation Readiness

## 14. Terms

| Term | Meaning |
|---|---|
| **Profile** | A published accreditation checklist with its scoring rules and default targets, in one version, for example "WHO AFRO SLIPTA, V3 (2023)". Shipped with OpenELIS or loaded by a national programme (section 15.14). Read-only in the app. |
| **Section** | A group of items in a profile, for example SLIPTA section 8, Process Management. |
| **Item** | One requirement. Three kinds: a **checklist item** that a person scores; an **indicator** that OpenELIS computes and compares with a target; a **measured item** whose value the lab enters for a period and which is compared with a target (for monitors OpenELIS cannot compute). An item may have **sub-items** (SLIPTA's sub-questions). |
| **Pathway** | The lab's work toward one profile version: its name, target, scores, evidence, indicator targets, lab-added items, assessments and reports. |
| **Gate** | The profile's rule for being ready: reach a **level** (SLIPTA stars) or have **all applicable items met** (CAP, CLIA, ISO checklists). |
| **Readiness** | Computed, never entered: **Ready to request assessment** or **Not ready**, with the list of blockers. |
| **Phase** | Where the pathway is in the assessment cycle, set by people: Preparing, Assessment requested, Accredited, Closed. |

The shipped QA Overview has an "Inspector readiness" panel. To avoid confusion, Part B never calls a pathway an "inspection"; the panel keeps its name and reports pathway readiness (FR-R53).

## 15. Functional Requirements

### 15.1 Readiness list

| ID | Requirement | Notes |
|---|---|---|
| FR-R1 | `/qa/qms/accreditation/readiness` lists pathways in a table: Pathway (name, link to the pathway page), Profile (name and version), Target (for example "4 stars" or "All applicable items met"), Score (for example "76%, 3 stars" or "142 of 160 items met"), Readiness tag, Phase tag, Next assessment (date), Last scored (date). Default sort: Phase (Preparing, Assessment requested, Accredited), then name. | Sortable by Pathway, Score, Next assessment, Last scored. |
| FR-R2 | Four tiles above the table: **Pathways in progress** (phase Preparing or Assessment requested), **Ready to request assessment**, **Items needing attention** (total blockers across open pathways), **Assessments requested**. Clicking a tile filters the table. | CAPA Register tile pattern, as FR-2. |
| FR-R3 | Toolbar: search (pathway or profile name), Phase filter, **Show closed** toggle (off by default). | D-002 pattern. |
| FR-R4 | Holders of Manage accreditation see **Start pathway**, which inserts an inline row (not a modal): **Profile** (searchable ComboBox over installed profile versions marked current, each shown as "name, version"; plus **Lab-defined (blank)**), **Name** (required, defaults to the profile's short name and next year, editable, up to 100 characters), **Target** (for a level gate, a select of the profile's levels, default the level above the lab's last awarded level or the profile's suggested target; for an all-met gate, the read-only text "All applicable items met"), **Accrediting body** (optional, searchable ComboBox over bodies on Accreditations held), **Planned assessment date** (optional). Save creates the pathway in phase Preparing with every checklist item Not scored and every indicator computed at once. | Inline add row, D-005. |
| FR-R5 | Only one open pathway (any phase but Closed) may use a given profile version. Saving a second shows "{pathway} already uses {profile} {version}. Open it, or close it first." with a link. | Prevents two competing scores. |
| FR-R6 | Empty states: no pathways at all shows "No accreditation pathways yet" with Start pathway (managers) or "No accreditation pathways have been started" (others), and one line explaining pathways. Filters that match nothing show "No pathways match these filters" with Clear filters. Loading shows a DataTable skeleton; a failed load shows an inline error with Retry. | |

### 15.2 Pathway page

| ID | Requirement | Notes |
|---|---|---|
| FR-R7 | Clicking a pathway opens `/qa/qms/accreditation/readiness?id=<uuid>`. The breadcrumb ends with the pathway name. A wrong or unknown id shows "This pathway was not found" with a link back to Readiness. | Deep-linkable. |
| FR-R8 | The header shows name, profile and version, Phase tag, Target, Accrediting body (link to Accreditations held), Planned or next assessment date, and the actions the user may take: **Generate readiness report**; **Record assessment request**, **Record outcome**, **Edit pathway**, **Close pathway** or **Reopen** (Manage accreditation). A closed pathway is read-only and shows a gray **Closed** tag and the closing date and reason. | |
| FR-R9 | Below the header, the **Readiness** panel shows either a green success notification **Ready to request assessment** with the computed time, or a **Not ready** panel listing blockers by kind with counts: items not scored; items scored No or Partial that stop the gate (all-met gates) or the score below target by {n} points (level gates); must-be-Yes items not Yes; items with review overdue; indicators or measured items off target or without data. Each blocker line is a link that filters the item table to those items. | The answer to "what stands between us and the target". |
| FR-R10 | The **Score** panel shows, for a level gate: points earned of applicable points and the percentage ("281 of 368 applicable points, 76%"), the current level ("3 stars"), the target level and its threshold ("Target: 4 stars at 85%, 32 points to go"), and a horizontal bar marked at each level threshold (Carbon `ProgressBar` with threshold ticks overlaid, labels from the profile's levels). For an all-met gate: "142 of 160 applicable items met", with a bar. Indicators show their own summary line ("9 of 11 indicators on target"). | Not-applicable points are removed from the total before the percentage, as SLIPTA scores it. |
| FR-R11 | The **Sections** table lists each section: number and name, Points (earned of applicable) or Items met (all-met gates), Percentage, Needs attention (count), Last scored. Clicking a row expands it inline to show that section's items (FR-R12). One section expanded at a time. | Mirrors the SLIPTA audit score sheet. |
| FR-R12 | The **item table** (inside an expanded section, or across all sections when a blocker link or the Show filter is used) has columns: Ref (for example "8.21"), Item (text or paraphrase, one line, full on expand), Kind (Checklist, Indicator, Measured; Lab item tag when lab-added), Points, Score (tag), Evidence (titles of the first two evidence entries as links, then "and {n} more"), Last reviewed (date, with Review due soon or Review overdue tag), Status (Met, Not met, Not scored, Not applicable, On target, Off target, No data). Toolbar: **Show** (All, Needs attention, Not scored, No or Partial, Review overdue, Not applicable, Lab items), search by ref or text. | Labels, not bare counts (addendum convention). |
| FR-R13 | Score tags: Yes (green), Partial (warm-gray), No (red), Not applicable (gray), Not scored (outline gray). Indicator tags: On target (green), Near target (warm-gray, between target and action), Off target (red), No data (gray). | One mapping for every QMS page. |
| FR-R14 | Empty, loading and error states as FR-R6. A pathway whose profile has no items (a new lab-defined pathway) shows "This pathway has no items yet" and, for managers, Add section and Add item. | |

### 15.3 Scoring checklist items

| ID | Requirement | Notes |
|---|---|---|
| FR-R15 | Expanding an item row shows inline: reference and full text (or, for licensed checklists, the reference, the project's paraphrase and any requirement text the lab entered, FR-R33); the profile's guidance; **Suggested evidence** from the profile, with links to the OpenELIS page that holds it where one exists (for example "EQA enrolment and last cycle results" links to EQA lab performance); the score controls; the Evidence block (FR-R19); Review (FR-R22); Linked CAPAs; and **View history**. | |
| FR-R16 | Holders of Score readiness items score with a radio group: **Yes**, **Partial** (only when the profile gives partial credit), **No**, **Not applicable** (only when the profile allows it for the item), plus **Comment**. Comment is required for Partial, No and Not applicable (Not applicable: "Justification"). **Yes requires at least one evidence entry.** Save records the score, comment, scorer and time; Cancel discards. | SLIPTA V3 requires a comment for every Partial, No and NA, and documented justification for NA. |
| FR-R17 | Points: Yes earns the item's points; Partial earns the profile's partial credit (SLIPTA: 1 point whatever the item is worth); No earns 0; Not applicable removes the item's points from the applicable total. | |
| FR-R18 | An item with sub-items is not scored directly. It earns its points only when every sub-item is Yes or Not applicable; it shows **Partial** when at least one sub-item is Yes or Partial and the rest are not all Yes or Not applicable; otherwise No; Not scored while any sub-item is not scored. Sub-items are scored like checklist items but carry no points of their own. | SLIPTA V3 sub-question rule. |
| FR-R19 | **Evidence** block: a list of evidence entries (title, kind tag, added by and date, Open link, and for documents the current version and its review status) and **Add evidence**, which offers four kinds in an inline row: **Document** (searchable ComboBox over Document Library code and title, active documents only; available once Part A ships), **OpenELIS record** (pick the record type, CAPA, NCE, EQA programme enrolment, or Instrument once the Instruments FRS ships, then search that type by its number or name), **File** (PDF, PNG or JPEG up to 10 MB, the OGC-811 file input, with a title), **Link** (title and web address, validated and warned as FR-23). | One entry may back many items; picking the same document again on another item is allowed. |
| FR-R20 | **Remove from item** removes an evidence entry from the item after a confirmation. The entry and any uploaded file are kept in the item history and can be opened from there. | No hard delete (D-002). |
| FR-R21 | Holders of Score readiness items can select several item rows and use the batch action **Mark reviewed, no change**, which records today's review for each selected scored item after a confirmation listing them and their new review-due dates. Items scored Not scored or with a document evidence that is overdue are skipped and listed as skipped. | SLIPTA has over a hundred questions; an annual re-check must not take a hundred clicks. |

### 15.4 Review dates and staleness

| ID | Requirement | Notes |
|---|---|---|
| FR-R22 | Each scored item has **Last reviewed** (the date of its latest score or Mark reviewed), **Review interval** (months, from the profile item, else the profile default, else 12; Manage accreditation can change it per item, 1 to 36) and **Review due** = Last reviewed plus interval. | |
| FR-R23 | An item shows a red **Review overdue** tag when Review due has passed, and a warm-gray **Review due soon** tag within 90 days of it. | Same 90-day window as FR-26. |
| FR-R24 | A Yes or Partial item is also **Review overdue** when any of its Document evidence is Overdue for review (FR-26), has no Effective version (FR-20), or is Retired (FR-11). The tag's tooltip and the expanded item name the document and the reason. When the document is reviewed or a new version takes effect, the item clears without being re-scored. | The lab keeps one review date per SOP, in the library (C-3). |
| FR-R25 | A Review overdue item keeps its score in the total but blocks Ready (FR-R34). | The score reflects what the lab attests; readiness reflects whether it is current. |

### 15.5 Indicators and measured items

| ID | Requirement | Notes |
|---|---|---|
| FR-R26 | An **indicator** item names one metric from this list, computed over the item's period (profile default, usually the last 90 days) from the source shown: | |

| Metric | Direction | Source (shipped unless stated) |
|---|---|---|
| QC in control: instruments in control, % | Higher better | QC dashboard summary (`QCDashboardSummary`, as Inspector readiness Q1) |
| EQA acceptance rate: results graded acceptable ÷ results graded, by graded date, % | Higher better | `EQALabPerformanceService.getAcceptanceRate(from, to)` (checked on `develop`; also used by the quality rollup) |
| EQA on-time submission rate, % | Higher better | EQA lab performance `kpis.onTimeRate`; fixed 12-month window set by the EQA service |
| Tests with no EQA coverage, count | Lower better | EQA lab performance `kpis.uncoveredTestCount`; fixed 12-month window |
| EQA coverage of accredited scope, % | Higher better | `/rest/accreditation/eqa-coverage`; only when the pathway has an accrediting body |
| Mean turnaround time, hours | Lower better | QI TAT (`/rest/reports/tat/summary`) |
| Turnaround time for one test, median, minutes | Lower better | `/rest/reports/tat/summary` with `testIds` (the mapped test, FR-R66), `segment` (default `OVERALL`, order created to validated), optional `priority`; uses the response's `median` |
| Specimen rejection rate, % | Lower better | QI rejection report |
| Amended report rate, % | Lower better | QI amendment report |
| Critical result callback compliance, % | Higher better | QI callback (`/rest/critical-callback/summary`) |
| Critical NCEs pending acknowledgement, count | Lower better | NCE dashboard (`/rest/nce/dashboard`, as Inspector readiness Q4) |
| Open CAPAs, count | Lower better | CAPA Register (`/rest/nce/capa-register`) |
| Documents overdue for review, count | Lower better | Part A (FR-26), once built |
| Active tests without an SOP, count | Lower better | Part A (FR-40), once built |
| Instruments out of service or with an overdue required check, count | Lower better | Instruments FRS (OGC-1015), once built |

| ID | Requirement | Notes |
|---|---|---|
| FR-R27 | Each indicator in a pathway has a **target** and an **action threshold** (defaults from the profile; Manage accreditation edits them inline in the item row). Its tone uses the shipped QI rule (`qiThresholds.rateTone`): On target at or better than target, Off target at or worse than action, Near target between, No data when there is no value. A metric whose source is not built yet shows "Not available in this version" and is excluded from readiness. | One threshold rule for QI and readiness. |
| FR-R28 | An indicator item is met only when On target. Near target, Off target and No data block Ready. In profiles with points, a met indicator earns its points and any other state earns 0. | |
| FR-R29 | The indicator row shows value, period, target, action, tone and a link to the source page. | |
| FR-R30 | **Copy targets to QI Configuration** (Manage QI) appears on the Indicators summary when the pathway has TAT, rejection, amendment or callback targets that differ from QI Configuration's default values. It lists each indicator with its current QI value and the pathway value, and writes the selected ones on confirmation. Never automatic. | QI Configuration stays the lab's day-to-day setting; a pathway may be stricter. |
| FR-R31 | A **measured item** is for a monitor OpenELIS cannot compute (for example patient identification band errors, blood culture contamination, specimen labelling errors). Holders of Score readiness items enter a value for a period: period start and end, value, optional numerator and denominator, source note, optional evidence. It is judged against target and action like an indicator, and is Review overdue when its period ended more than its review interval ago. Entered values are kept as a history, newest shown. | |
| FR-R66 | **Metric parameters.** An indicator whose metric needs a test (turnaround time for one test) carries the test's name from the profile (for example "Troponin") but ships unmapped. Holders of Manage accreditation map it on the item to a local test with a searchable ComboBox over active tests, and may set the priority filter (for example STAT) and the time segment. Until mapped, the item shows No data with **Map a test**, and is excluded from readiness. | Profiles cannot know local test codes. |
| FR-R67 | **Benchmark.** An indicator or measured item that carries a benchmark shows a **Benchmark** block in its expanded row and in the target editor: source (linked), data years, number of participating labs, the 10th, 50th and 90th percentile values in the item's unit, how the defaults were set (target at the median, action threshold at the poorer-performing 10th or 90th percentile), and how closely OpenELIS's measure matches the benchmark's definition (**Same**, **Close**, or **Different**, with the profile's note). When the data years end more than 10 years before today, a warm-gray **Benchmark over 10 years old** tag shows. | CAP's own guidance prefers benchmarks from the last ten years; the tag keeps the age visible. |
| FR-R68 | Every profile shows its source on the pathway header (profile name linked to its Profiles row) and in the readiness report header: publisher, document title, version, date, and licence. | |

### 15.6 Lab-added items, sections and not applicable

| ID | Requirement | Notes |
|---|---|---|
| FR-R32 | Holders of Manage accreditation can **Add item** to any section of a pathway, and **Add section** (inline rows). A lab item has: reference (lab's own, unique in the pathway), text, kind (Checklist, Indicator, Measured), points (profiles with points; 0 to 5, where 0 means the item gates readiness without changing the score, for example a turnaround-time indicator added to a SLIPTA pathway), Must be Yes (yes or no), review interval, and for indicators the metric, period, target and action. Lab items carry a **Lab item** tag, count in the score and the gate, and are copied when the pathway moves to a new profile version. **Add item from another profile** picks an indicator or measured item from any installed profile (searchable by profile, reference and name); it is copied with its metric, parameters, unit, defaults and benchmark, shows "From {profile}, {ref}", and is otherwise a lab item. | Lab-defined pathways are built this way from the blank profile. A SLIPTA pathway can add US benchmark indicators this way. |
| FR-R33 | For profiles imported with references only (`textScope` REFERENCES, for example a national programme sharing an ISO 15189 profile without the standard's text), Manage accreditation can enter **Requirement text** per item from the lab's own licensed copy. It shows on the item and in the readiness report, and is not included in Export. | OpenELIS ships no licensed checklist text (section 17.1). |
| FR-R34 | **Gate.** A pathway is **Ready to request assessment** when all of these hold: (a) no applicable item or sub-item is Not scored; (b) for a level gate, the percentage reaches the target level's threshold; for an all-met gate, every applicable checklist item is Yes; (c) every item marked Must be Yes is Yes; (d) no item is Review overdue; (e) every applicable indicator and measured item is On target. Otherwise it is **Not ready**, and each failing condition is a blocker (FR-R9). | |
| FR-R35 | Not applicable needs a justification (FR-R16) and is offered only where the profile allows it. Lab items can be **Removed from pathway** by Manage accreditation after a confirmation with a reason; the item becomes inactive, leaves the score, and can be restored from **Show removed items**. Profile items cannot be removed, only marked Not applicable. | D-002. |
| FR-R36 | Readiness is recomputed whenever a score, evidence, review, target, document status or indicator value changes. Indicator values refresh when the pathway page opens and at least daily. The panel shows "Computed {date time}". Every change between Not ready and Ready is written to the existing audit trail as a system event with its cause (for example "CHEM-SOP-011 overdue for review"); the Readiness panel shows "Not ready since {date}, when {cause}" from the latest one. No message is sent (C-4). | No separate readiness log (Pass O). | |

### 15.7 Assessment and award

| ID | Requirement | Notes |
|---|---|---|
| FR-R37 | **Record assessment request** (Manage accreditation) opens an inline form under the header: Date requested (required, not in the future), Requested from (defaults to the accrediting body or the profile's publisher, editable), Planned assessment date (optional), Reference number (optional), Note (optional), and optional evidence (the request letter). When the pathway is Not ready, a warning above Save reads "This pathway is not ready: {n} blockers. You can still record the request." Saving moves the phase to **Assessment requested**. | Labs book assessments months ahead (C-4). |
| FR-R38 | **Record outcome** (Manage accreditation, phase Assessment requested or Accredited): Assessment date (required), Outcome (**Accredited**, **Not accredited**, **Postponed**), Level awarded (level gates, a select of the profile's levels, required when Accredited), Certificate valid until (required when Accredited), Findings summary (optional, up to 2,000 characters), and optional evidence (the assessor's report). | |
| FR-R39 | When the outcome is **Accredited**: if the pathway has an accrediting body, OpenELIS shows the change to that body ("Valid until 14 Jun 2027 → 30 Sep 2029; Level → 3 stars; reactivate") and applies it on confirmation; if not, an inline form prefilled from the profile (body code, name) and the outcome (valid until, level) creates the body on Accreditations held and links it. The phase becomes **Accredited**, Next assessment becomes the certificate date (or a planned surveillance date the user enters), and the item table stays live so the lab keeps its readiness for the next visit. A notification offers **Enroll tests in scope** (link to Accreditations held filtered to the body). | Award writes the shipped `AccreditingBody` (C-4). |
| FR-R40 | **Not accredited** and **Postponed** return the phase to **Preparing**. The findings summary and evidence stay in the assessment history. | Findings that need fixing become CAPAs in the CAPA Register; items can link them (FR-R15). |
| FR-R41 | The **Assessments** block on the pathway page lists every request and outcome, newest first: date, kind, outcome, level, valid until, recorded by, evidence links. Entries are never edited or removed; a mistake is corrected by recording a new entry with a note. | |

### 15.8 Readiness report

| ID | Requirement | Notes |
|---|---|---|
| FR-R42 | **Generate readiness report** (View QMS) produces a PDF in the user's interface language, on the lab's report paper size (Report Management setting), containing: header with lab name and logo, pathway, profile and version, target, generated by and at, readiness state and computed time; score summary (points, percentage, level or items met); section score table (earned, applicable, percentage), laid out like the profile's score sheet; indicators and measured items with value, period, target and tone; blockers, each with reference, item, score, comment and linked CAPAs; Not applicable items with justifications; evidence index (each item's evidence titles, and for documents the code and the version in effect on the report date); lab items marked; page "x of y" and an end-of-report line. | SLIPTA score sheet layout for SLIPTA. |
| FR-R43 | Each generated report is stored with its SHA-256 and listed in **Reports** on the pathway page (date, generated by, readiness and score at the time, Open). Reports are never deleted. | What was sent with a request can be shown later. |
| FR-R44 | Generating a report never changes scores, reviews or phase. | |

### 15.9 New profile versions

| ID | Requirement | Notes |
|---|---|---|
| FR-R45 | When a newer current version of a pathway's profile is installed, the pathway page shows an informational notification "A newer version is available: {profile} {version}. Start it when you are ready." with **Start new version** (Manage accreditation). The Readiness list shows a blue **New version available** tag on the row. | Opt-in (C-6). |
| FR-R46 | **Start new version** shows an inline summary before anything is created: items carried over (mapped, unchanged), items changed (mapped, changed), new items, items no longer in the profile, lab items to copy, indicator targets to copy. Confirm creates a new pathway in phase Preparing (name "{old name}, {version}", editable), linked to the old one, where: carried items copy score, comment, evidence and Last reviewed (so review dates keep running); changed items start Not scored and show the old answer under **Previous version** for reference; new items start Not scored; lab items and indicator targets are copied. | Mapping comes from the profile (FR-R54). |
| FR-R47 | The old pathway stays open and editable until a manager closes it, and shows a gray **Superseded by {new pathway}** tag; the new one shows **Continues {old pathway}**. Only the old pathway is exempt from FR-R5 for the new version. | Two versions can run during a transition. |

### 15.10 Accreditations held (changes to the shipped page)

| ID | Requirement | Notes |
|---|---|---|
| FR-R48 | The shipped Test Accreditation page becomes **Accreditations held**: SideNav label and page title change; route, subtitle and content stay. | C-5. |
| FR-R49 | The Accrediting Bodies table gains a **Level** column (the body's current level, for example "3 stars"; editable in the body form; set by FR-R39) and a **Pathway** column linking to the pathway that last updated the body. | |
| FR-R50 | **Delete body** is replaced by **Deactivate** and **Reactivate** (the body record already has an active flag and an Inactive status), with a **Show inactive** toggle on the table, off by default. An inactive body's logo stops printing on new reports. | Shipped hard delete conflicts with D-002. |
| FR-R51 | **Remove enrollment** is replaced by **End enrollment**, which records an Effective until date (default today). Ended enrollments stay listed under **Show ended**, and reports keep treating the test as accredited for results produced while the enrollment was in effect. | Reprinting an old report must not change its accreditation marks. |

### 15.11 QA Overview

| ID | Requirement | Notes |
|---|---|---|
| FR-R52 | Inspector readiness question 5 ("Accreditation status?") answers from pathways when any pathway is open: the least-ready open pathway, for example "SLIPTA 2027: not ready, 76% (target 4 stars), 14 blockers", tone green when every open pathway is Ready, amber when any is Not ready, red when any accrediting body has expired. Clicking it opens Readiness. With no open pathways it answers as shipped (bodies and expiry). | Extends `InspectorReadiness.jsx`; one readiness summary in the app. |
| FR-R53 | No other QA Overview change. | |

### 15.12 Profiles through the configuration loader

| ID | Requirement | Notes |
|---|---|---|
| FR-R54 | The configuration loader gains two domains, `accreditation-profiles` and `accreditation-profile-items` (column contract in section 17.3), loaded at start-up, through the reload API, and through the Import Catalog (CSV) page with preview and import-run summaries, like FR-43. The three shipped profiles (section 17.1) are in the core configuration; labs and national programmes add others in a distro, by CSV, or on the Profiles page (FR-R60). | One loader; declares the import area (D-297). |
| FR-R55 | A loaded profile version that any pathway uses is **locked**: rows that would change its items are skipped with the line number and "profile version in use; publish a new version". A profile version can be marked not current (no new pathways), never deleted. | Same rule as released document versions (FR-17). |
| FR-R56 | Profile item text has `localization:xx` columns; the app and the report show the user's language, falling back to the profile's base language. | |
| FR-R58 | **Profiles page** (`/qa/qms/accreditation/profiles`, View QMS) lists installed profile versions: Profile, Version, Publisher, Source (**Shipped with OpenELIS**, **Configuration**, or **Imported by {user} on {date}**), Text (**Full text** or **References only**), Licence, Items, Used by (pathways, as links), Current tag. Search by name or publisher; **Show not current** toggle, off by default. | |
| FR-R59 | Expanding a row shows the profile's metadata (all profile-level columns in section 17.3, including source title, URL, date, licence, retrieved on, authored by, reviewed by) and its sections and items read-only (reference, text, points, kind, metric, benchmark). | |
| FR-R60 | **Import profile** (Manage accreditation) takes the two files of section 17.3 (profile and items) and runs them through the shared Import Review component (D-299: preview first, then Apply) with the loader rules of FR-R55. The Source becomes "Imported by {user} on {date}". Until the shared Import Review ships, the Import Catalog (CSV) page (Global Administrator) is the route and this button links to it. | One import screen across OpenELIS. |
| FR-R61 | **Download template** gives the two CSV files with every column header, a comment line per column explaining it, and one example section and item. | So a lab can build ISO, CAP, COLA or Joint Commission profiles from its own copy. |
| FR-R62 | **Export** (View QMS) downloads a profile version as the two files of section 17.3, metadata included. When the profile is marked as containing licensed text, a non-blocking warning reads "This profile contains requirement text under your laboratory's licence. Share it only where the licence allows." | |
| FR-R63 | On a **lab-defined pathway**, **Export as profile** (Manage accreditation) writes the pathway's sections and lab items as a new profile file pair (version "1", publisher the lab's name), so a national programme can build a checklist in the app and distribute it. | Replaces an in-app profile editor. |
| FR-R64 | **Mark not current** and **Make current** (Manage accreditation) control whether a version is offered when starting a pathway. Pathways already on it are unaffected. | Never deleted (FR-R55). |

### 15.13 Audit

| ID | Requirement | Notes |
|---|---|---|
| FR-R57 | Every pathway create, edit, close and reopen; score, comment, Not applicable, Mark reviewed; evidence added or removed; measured value; target or interval change; lab item or section added or removed; assessment request and outcome; body created or renewed by an award; report generated; new version started; and every Ready or Not ready change is written to the existing audit trail with user and time. **View history** on the pathway and on each item opens the audit trail filtered to it. | Existing audit trail (QA → QMS & Improvement → Audit Trail). |

---

## 16. Information & Data (Part B)

### 16.1 Reused (checked on `develop` `aabc579`)

| Need | Reuses | Where |
|---|---|---|
| Accreditations held, body, level, test scope | Accrediting body and test enrollment, extended | `org.openelisglobal.accreditation` (`AccreditingBody`, `TestAccreditation`), `/rest/accreditation/*` |
| Indicator tone | Shipped QI threshold rule and direction | `frontend/src/components/qa/qi/qiThresholds.js` (`rateTone`); `QiIndicator` enum (TAT, REJECTION, AMENDMENT, NCE, CALLBACK) |
| Indicator values | Shipped QA endpoints | QC summary (`/rest/qa/overview/summary`), EQA lab performance, EQA coverage, TAT summary, critical callback summary, NCE dashboard, CAPA register (table in FR-R26) |
| Document evidence and its review status | Part A Document, version, review status | Sections 4 and 5 |
| Uploaded evidence and stored reports | OGC-811 attachment pattern, as FR-21 and FR-22 (own table; `order_attachment` needs an order) | `OrderAttachmentServiceImpl`, `FileInput.tsx` |
| Profiles | Configuration loader and Import Catalog (CSV) page, as FR-43 | OGC-1193, OGC-1194 |
| Readiness report PDF | Existing JasperReports pipeline and report paper-size setting | Report Management (patient report FRS) |
| Audit | Existing audit trail | QA → QMS & Improvement → Audit Trail |
| Permissions and menu | QA permission model; `clinlims.menu` rows | `liquibase/qa/004-add-qa-permission-model.xml`, `liquibase/qa/001-add-qa-menu-items.xml` |
| QA Overview answer | Inspector readiness Q5 | `components/qa/overview/InspectorReadiness.jsx` |
| CAPA links | CAPA Register records | `/qa/qms/capa-register` |

No new list, threshold model, file store, loader, audit log or permission mechanism is introduced.

### 16.2 New records (declared in section 21)

- **Profile version:** code, name, short name, version label, publisher, suggested body code and name, gate type (Level, All met), levels (name, threshold %, and optional points-from for the full total, ordered), full total points, level rounding, partial credit (points, or none), Not applicable allowed by default, default review interval, current flag, base language, licensed-text flag, text scope (full text or references only); source metadata: source title, source URL, source version and date, licence statement, retrieved on, authored by, reviewed by; origin (shipped, configuration, imported) with importing user and date.
- **Profile section:** profile version, number, name (localizable), order.
- **Profile item:** profile version, section, reference, parent item (for sub-items), kind (Checklist, Indicator, Measured), text or paraphrase (localizable), guidance, points, Must be Yes, Not applicable allowed, suggested evidence (text and optional link target), metric code, metric parameters (test name to map, priority, segment), period days, default target and action, unit, review interval, source reference (for example a CLIA D-tag), continues item (reference in the previous version) and changed flag; benchmark: source, URL, data years, participants, 10th, 50th and 90th percentile, statistic, definition, comparability (Same, Close, Different) and note.
- **Pathway:** name, profile version, target level, accrediting body (optional), planned assessment date, next assessment date, phase, closed date and reason, predecessor pathway, created by and at.
- **Pathway section** and **Pathway item:** the lab's sections and items (lab-added), plus per profile item the lab's settings: requirement text entered by the lab, review interval override, target and action override, mapped test and filters (FR-R66), the profile item a lab item was copied from (FR-R32), active flag and removal reason (lab items only).
- **Item score:** pathway, item, score (Yes, Partial, No, Not applicable), comment, scored by and at, last reviewed date and by. Each change is a new entry; the newest is current; earlier ones stay in history.
- **Evidence entry:** pathway item, kind (Document, OpenELIS record, File, Link), reference (document id, record type and id, stored file, or URL), title, added by and at, removed by and at.
- **Measured value:** pathway item, period start and end, value, numerator, denominator, source note, entered by and at.
- **Assessment event:** pathway, kind (Request, Outcome), dates, requested from, reference, outcome, level awarded, valid until, findings, recorded by and at, evidence.
- **Readiness report:** pathway, stored PDF with SHA-256, readiness and score at generation, generated by and at.

Extensions to shipped records: **Accrediting body** gains Current level (text, optional) and Last updated by pathway; **Test enrollment** gains Effective until (date, optional).

### 16.3 Derived rules

- **Applicable points** = sum of points of applicable, active checklist, indicator and measured items (Not applicable and removed items excluded). **Earned points** per FR-R17, FR-R18, FR-R28. **Percentage** = earned ÷ applicable × 100. **Level:** when the profile gives a points table for its full total and no item is Not applicable (applicable = full total), the level is read from the points table; otherwise it is read from the percentage compared with the level thresholds after the profile's rounding rule (`levelRounding`: none, nearest whole percent with halves up, or down). This is SLIPTA V3's own rule: "Add the sum of all main questions marked (NA) and subtract that sum of (NAs) from the total of 373 … the star level will then be determined using % score." The checklist states its bands in whole percentages without a rounding rule, so the SLIPTA profile uses nearest whole percent. **Points to go** is the gap to the target level's points-from (points table) or to the smallest earned total whose rounded percentage reaches the target threshold.
- **Current level** = the highest level whose threshold is at or below the percentage.
- **Items met** (all-met gates) = applicable checklist items scored Yes plus indicators and measured items On target.
- **Review overdue** per FR-R22 to FR-R24. **Readiness** per FR-R34.
- **Uniqueness:** one open pathway per profile version (FR-R5, except FR-R47); item reference unique within a pathway; profile code plus version label unique.
- **Lifecycle:** Phase Preparing → Assessment requested → Accredited or back to Preparing; any phase → Closed → (Reopen) previous phase. Profile version: current → not current; never deleted.

---

## 17. Starter Profiles

### 17.1 Shipped set (public source text only)

| Profile | Source and licence | Structure | Gate | Text shipped |
|---|---|---|---|---|
| **WHO AFRO SLIPTA, Version 3:2023** | "Stepwise Laboratory Quality Improvement Process Towards Accreditation (SLIPTA) Checklist, Version 3:2023, for Clinical and Public Health Laboratories", WHO Regional Office for Africa with ASLM; published by ASLM 22 Dec 2023, in use from Jan 2024; `https://aslm.org/wp-content/uploads/2019/12/SLIPTA-Checklist-V3-22-Dec-2023.pdf`. Licence: none stated in the document | 12 sections, 145 questions, 373 points: Documents and Records 22; Organisation and Leadership 26; Personnel Management 34; Customer Focus 24; Equipment Management 44; Assessment 24; Supplier and Inventory Management 27; Process Management 71; Information Management 24; Nonconforming Events 13; Continual Improvement 7; Facilities and Safety 57. Items 2 or 3 points; Partial 1 point; sub-question rule (FR-R18); comment for P, N and NA; NA needs documented justification | Level, by points table at 373 (no stars 0 to 205; 1 star 206; 2 stars 241; 3 stars 278; 4 stars 315; 5 stars 353) and by percentage when items are NA (55, 65, 75, 85, 95%, nearest whole percent). Suggested target: the level above the last award | Full question text, guidance notes and points |
| **US CLIA, 42 CFR Part 493** | 42 CFR Part 493, Laboratory Requirements (eCFR, text as of the profile's retrieved date), with CMS State Operations Manual Appendix C, Survey Procedures and Interpretive Guidelines for Laboratories, as revised by QSO-25-10-CLIA REVISED (23 Jun 2025). US federal works, public domain | Sections by subpart for nonwaived testing: H (proficiency testing), J (facility administration), K (quality system: general, preanalytic, analytic, postanalytic), M (personnel). Each item is one regulation section or paragraph; reference = section number plus Appendix C D-tag (for example "§493.1251, D5401"); guidance = the interpretive guideline | All met | Full regulation text and interpretive guidance |
| **US quality indicator benchmarks (CAP Q-Tracks 2011-2012)** | College of American Pathologists, "Quality Management: Quality Indicator Monitoring Guidance", Figure 2, Q-TRACKS statistics for 2011-2012; `https://documents-cloud.cap.org/capprd-ccs-acc-resources/quality-indicator-monitoring.pdf`. Published percentiles cited as facts with attribution; no reuse notice in the document | 9 items in one section (section 17.4), each with full benchmark metadata | All met (every applicable indicator on target) | Indicator names, definitions and percentile values; no CAP checklist text |
| **Lab-defined (blank)** | The lab | One empty section | All met | n/a |

**Not shipped, added on the Profiles page or by the loader:** ISO 15189:2022, ISO/IEC 17025:2017, CAP accreditation checklists, COLA, The Joint Commission, and national schemes. Their text is copyrighted or belongs to a national body. A lab imports them from its own licensed copy using the template (FR-R61), a national programme ships them in its distro, or the project adds a references-only version later.

**SLIPTA redistribution.** The checklist carries no licence statement. Casey is in contact with ASLM (2026-11-05) and the full text ships; ASLM's written agreement is recorded in the profile's `licence` field when received. If ASLM asks otherwise, the profile switches to references, short labels and points without a code change, and labs import the text from their own copy.

### 17.2 Content rules

- Every profile carries the source metadata of section 17.3. A profile without a source title, URL or retrieved-on date is refused by the loader.
- A default target comes from a cited benchmark or is left blank for the lab to set. OpenELIS never invents a benchmark value.
- Benchmark defaults: target = the median; action threshold = the poorer-performing decile (the 90th percentile when lower is better, the 10th when higher is better). The lab can change both (FR-R27).
- Each profile item that matches an OpenELIS metric is shipped as an indicator item, or as a checklist item whose suggested evidence links to the OpenELIS page (for example SLIPTA 8.21, participation in EQA, links to EQA lab performance).
- Profiles holding licensed text are marked (`licensedText`) so FR-R33 and FR-R62 apply.

### 17.3 Column contract

**`accreditation-profiles`** (one row per profile version): `profileCode` (identity with `versionLabel`), `versionLabel`, `name`, `shortName`, `publisher`, `bodyCode`, `bodyName`, `gateType` (`LEVEL`, `ALL_MET`), `levels` (`name:threshold` or `name:threshold:pointsFrom` separated by `|`, for example `1 star:55:206|2 stars:65:241|3 stars:75:278|4 stars:85:315|5 stars:95:353`), `totalPoints`, `partialPoints` (blank = no partial credit), `levelRounding` (`NONE`, `NEAREST`, `DOWN`; default `DOWN`), `naAllowed` (default `true`), `reviewIntervalMonths` (default 12), `isCurrent` (default `true`), `licensedText` (default `false`), `textScope` (`FULL`, `REFERENCES`), **source metadata (required):** `sourceTitle`, `sourceUrl`, `sourceVersion`, `sourceDate`, `licence` (free text, for example "US federal work, public domain" or "None stated; redistribution agreed by ASLM on {date}"), `retrievedOn`; optional `authoredBy`, `reviewedBy`; `localization:xx` columns for `name`.

**`accreditation-profile-items`**: `profileCode`, `versionLabel`, `sectionNumber`, `sectionName`, `sectionOrder`, `ref` (identity within the version), `parentRef`, `kind` (`CHECKLIST`, `INDICATOR`, `MEASURED`), `text`, `guidance`, `points`, `mustBeYes`, `naAllowed`, `suggestedEvidence`, `evidenceLink` (an OpenELIS route), `metric` (codes in FR-R26: `QC_IN_CONTROL`, `EQA_PERFORMANCE`, `EQA_COVERAGE`, `TAT`, `REJECTION`, `AMENDMENT`, `CALLBACK`, `NCE_CRITICAL_PENDING`, `CAPA_OPEN`, `DOCS_OVERDUE`, `TESTS_WITHOUT_SOP`, `INSTRUMENTS_OUT`), `metricTest` (test name to map, FR-R66), `metricPriority`, `metricSegment`, `periodDays`, `unit`, `target`, `action`, `reviewIntervalMonths`, `sourceRef` (for example a CLIA D-tag), `continuesRef`, `changed`; **benchmark columns (when the item has one):** `benchmarkSource`, `benchmarkUrl`, `benchmarkYears`, `benchmarkN`, `benchmarkP10`, `benchmarkP50`, `benchmarkP90`, `benchmarkUnit`, `benchmarkDefinition`, `comparability` (`SAME`, `CLOSE`, `DIFFERENT`), `comparabilityNote`; `localization:xx` columns for `text`, `guidance`, `sectionName`. Metric codes add `EQA_ON_TIME`, `EQA_UNCOVERED_TESTS` and `TAT_TEST` to the FR-R26 list.

Loader rules: upsert by identity; locked when in use (FR-R55); rows reference a profile in the same run or already loaded; an unknown `metric` or `kind` skips the row with its line number.

### 17.4 US quality indicator benchmark profile

Source for every row: CAP, "Quality Management: Quality Indicator Monitoring Guidance", Figure 2, Q-TRACKS data 2011-2012 (retrieved 2026-11-05). Defaults follow section 17.2. "Close" means the definitions match in intent but are counted differently; the item's note says how.

| Ref | Item | Kind and OpenELIS metric | Labs (n) | 10th | Median | 90th | Default target / action | Comparability |
|---|---|---|---|---|---|---|---|---|
| QT-1 | Specimen rejection rate (%) | Indicator, `REJECTION` | 119 | 0.06 | 0.52 | 1.21 | ≤ 0.52 / ≥ 1.21 | Close: OpenELIS counts rejected tests over tests started in the period (`RejectionReportServiceImpl`); Q-Tracks counted rejected specimens over specimens submitted |
| QT-2 | Critical values reporting rate (%) | Indicator, `CALLBACK` | 111 | 94.92 | 99.65 | 100.00 | ≥ 99.65 / ≤ 94.92 | Close: OpenELIS measures critical results with a documented, read-back callback; Q-Tracks measured critical values reported to a responsible caregiver |
| QT-3 | Test result correction rate | Indicator, `AMENDMENT` | 99 | 0.8 | 2.8 | 9.1 per 10,000 billable tests | ≤ 0.028% / ≥ 0.091% | Close: converted to %; OpenELIS counts results corrected after their report went out over results released (`AmendmentReportServiceImpl`), Q-Tracks corrected results over billable tests |
| QT-4 | Median troponin order-to-report time (minutes), laboratory testing only | Indicator, `TAT_TEST` (test "Troponin", segment `OVERALL`) | 71 | 39 | 50 | 62 | ≤ 50 / ≥ 62 | Close: OpenELIS's `OVERALL` runs from order creation to validation; point-of-care testing excluded as in Q-Tracks |
| QT-5 | Stat test turnaround time outlier rate (%) | Measured | 82 | 0.75 | 7.52 | 38.95 | ≤ 7.52 / ≥ 38.95 | Different: needs per-test stat TAT limits, which OpenELIS does not hold; the lab enters it |
| QT-6 | Patient wristband error rate (%) | Measured | 91 | 0.00 | 0.16 | 1.52 | ≤ 0.16 / ≥ 1.52 | Different: wristband checks happen outside OpenELIS |
| QT-7 | Outpatient order entry error rate (%) | Measured | 86 | 0.99 | 5.26 | 22.64 | ≤ 5.26 / ≥ 22.64 | Different: requires an audit of orders against requisitions |
| QT-8 | Blood culture contamination rate (%) | Measured | 121 | 1.22 | 2.17 | 3.66 | ≤ 2.17 / ≥ 3.66 | Different: until the microbiology module reports contaminants as a rate |
| QT-9 | Blood product wastage rate (%) | Measured | 88 | 0.62 | 1.48 | 3.36 | ≤ 1.48 / ≥ 3.36 | Different: blood bank wastage is outside OpenELIS today |

Not included: overall patient satisfaction (the source does not state the scale), and anatomic pathology corrected reports and specimen labelling (the source gives no values). The whole profile's data years are 2011-2012, so every item shows the **Benchmark over 10 years old** tag (FR-R67). When CAP or another body publishes newer public percentiles, they ship as a new profile version (FR-R45).

### 17.5 What the shipped profiles need from content work

| Profile | Work | Check |
|---|---|---|
| SLIPTA V3 | Transcribe 145 questions with sub-questions, points, guidance notes; map items whose evidence lives in OpenELIS (EQA, QC, NCE, CAPA, documents) to suggested-evidence links | Section totals add to 373; second person compares against the PDF |
| US CLIA | Extract nonwaived-testing sections of Subparts H, J, K, M from eCFR with their Appendix C D-tags and guidance | Every D-tag in Appendix C for those subparts appears once |
| US benchmarks | Nine rows above | Values match Figure 2 |

---

## 18. Access (Part B)

Covered with Part A in section 6.

---

## 19. Localization (Part B)

Keys follow the shipped `qa.qms.*` and `sideNav.label.qa.qms.*` namespaces. REUSE keys must be confirmed with `npm run i18n:find`; all others are NEW. Profile content (section and item text) is localized through the loader's `localization:xx` columns, not i18n keys.

### 19.1 Navigation and pages

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `sideNav.label.qa.qms.accreditationGroup` | Accreditation | NEW | SideNav parent and breadcrumb crumb |
| `sideNav.label.qa.qms.readiness` | Readiness | NEW | SideNav item, breadcrumb leaf |
| `sideNav.label.qa.qms.accreditation` | Accreditations held | REUSE (value changes from "Accreditation") | SideNav item |
| `qa.qms.accreditation.title` | Accreditations held | REUSE (value changes from "Test Accreditation") | Page title |
| `qa.qms.readiness.title` | Accreditation readiness | NEW | Page title |
| `qa.qms.readiness.subtitle` | Work toward an accreditation: score each requirement with evidence, track indicators against targets, and see when you are ready to request the assessment. | NEW | Page subtitle |
| `qa.qms.readiness.notFound` | This pathway was not found. | NEW | Unknown id |
| `qa.qms.readiness.backToList` | Back to Readiness | NEW | Link |

### 19.2 List, tiles and toolbar

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.readiness.tile.inProgress` | Pathways in progress | NEW | Tile |
| `qa.qms.readiness.tile.ready` | Ready to request assessment | NEW | Tile |
| `qa.qms.readiness.tile.attention` | Items needing attention | NEW | Tile |
| `qa.qms.readiness.tile.requested` | Assessments requested | NEW | Tile |
| `qa.qms.readiness.column.pathway` | Pathway | NEW | Column |
| `qa.qms.readiness.column.profile` | Profile | NEW | Column / field |
| `qa.qms.readiness.column.target` | Target | NEW | Column / field |
| `qa.qms.readiness.column.score` | Score | NEW | Column |
| `qa.qms.readiness.column.readiness` | Readiness | NEW | Column |
| `qa.qms.readiness.column.phase` | Phase | NEW | Column / filter |
| `qa.qms.readiness.column.nextAssessment` | Next assessment | NEW | Column |
| `qa.qms.readiness.column.lastScored` | Last scored | NEW | Column |
| `qa.qms.readiness.search.placeholder` | Search by pathway or profile | NEW | Search |
| `qa.qms.readiness.filter.showClosed` | Show closed | NEW | Toggle |
| `qa.qms.readiness.action.start` | Start pathway | NEW | Primary button |
| `qa.qms.readiness.field.name` | Name | NEW | Start row |
| `qa.qms.readiness.field.body` | Accrediting body | NEW | Start row |
| `qa.qms.readiness.field.plannedDate` | Planned assessment date | NEW | Start row, request form |
| `qa.qms.readiness.profile.blank` | Lab-defined (blank) | NEW | Profile option |
| `qa.qms.readiness.target.allMet` | All applicable items met | NEW | Target value |
| `qa.qms.readiness.error.duplicate` | {pathway} already uses {profile} {version}. Open it, or close it first. | NEW | FR-R5 |
| `qa.qms.readiness.empty.none` | No accreditation pathways yet | NEW | Empty state |
| `qa.qms.readiness.empty.viewer` | No accreditation pathways have been started | NEW | Empty state |
| `qa.qms.readiness.empty.explain` | A pathway tracks your lab's progress toward one accreditation, item by item, with evidence. | NEW | Empty state |
| `qa.qms.readiness.empty.filtered` | No pathways match these filters | NEW | Empty state |
| `qa.qms.readiness.error.load` | Accreditation readiness could not be loaded. | NEW | Load error |
| `qa.qms.readiness.tag.newVersion` | New version available | NEW | Row tag |
| `common.clearFilters` | Clear filters | NEW (common, minted by Part A) | Empty state |

### 19.3 Phases, readiness, scores and statuses

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.readiness.phase.PREPARING` | Preparing | NEW | Phase tag |
| `qa.qms.readiness.phase.REQUESTED` | Assessment requested | NEW | Phase tag |
| `qa.qms.readiness.phase.ACCREDITED` | Accredited | NEW | Phase tag |
| `qa.qms.readiness.phase.CLOSED` | Closed | NEW | Phase tag |
| `qa.qms.readiness.state.ready` | Ready to request assessment | NEW | Readiness tag and panel |
| `qa.qms.readiness.state.notReady` | Not ready | NEW | Readiness tag and panel |
| `qa.qms.readiness.state.blockers` | {count, plural, one {# blocker} other {# blockers}} | NEW | Tag suffix |
| `qa.qms.readiness.computed` | Computed {datetime} | NEW | Panel |
| `qa.qms.readiness.blocker.notScored` | {count} items not scored | NEW | Blocker line (ICU plural) |
| `qa.qms.readiness.blocker.belowTarget` | Score {points} points below the target | NEW | Blocker line |
| `qa.qms.readiness.blocker.notMet` | {count} items scored No or Partial | NEW | Blocker line |
| `qa.qms.readiness.blocker.mustBeYes` | {count} must-be-Yes items not Yes | NEW | Blocker line |
| `qa.qms.readiness.blocker.overdue` | {count} items with review overdue | NEW | Blocker line |
| `qa.qms.readiness.blocker.indicators` | {count} indicators off target or without data | NEW | Blocker line |
| `qa.qms.readiness.score.points` | {earned} of {applicable} applicable points, {percent}% | NEW | Score panel |
| `qa.qms.readiness.score.level` | Current level: {level} | NEW | Score panel |
| `qa.qms.readiness.score.toGo` | Target: {level} at {threshold}%, {points} points to go | NEW | Score panel |
| `qa.qms.readiness.score.itemsMet` | {met} of {applicable} applicable items met | NEW | Score panel |
| `qa.qms.readiness.score.indicators` | {met} of {total} indicators on target | NEW | Score panel |
| `qa.qms.readiness.answer.YES` | Yes | NEW | Score |
| `qa.qms.readiness.answer.PARTIAL` | Partial | NEW | Score |
| `qa.qms.readiness.answer.NO` | No | NEW | Score |
| `qa.qms.readiness.answer.NA` | Not applicable | NEW | Score |
| `qa.qms.readiness.answer.NONE` | Not scored | NEW | Score |
| `qa.qms.readiness.tone.onTarget` | On target | NEW | Indicator |
| `qa.qms.readiness.tone.near` | Near target | NEW | Indicator |
| `qa.qms.readiness.tone.off` | Off target | NEW | Indicator |
| `qa.qms.readiness.tone.noData` | No data | NEW | Indicator |
| `qa.qms.readiness.tone.unavailable` | Not available in this version | NEW | Indicator |
| `qa.qms.readiness.status.met` | Met | NEW | Status column |
| `qa.qms.readiness.status.notMet` | Not met | NEW | Status column |
| `qa.qms.readiness.kind.CHECKLIST` | Checklist | NEW | Kind |
| `qa.qms.readiness.kind.INDICATOR` | Indicator | NEW | Kind |
| `qa.qms.readiness.kind.MEASURED` | Measured | NEW | Kind |
| `qa.qms.readiness.tag.labItem` | Lab item | NEW | Tag |
| `qa.qms.readiness.tag.reviewOverdue` | Review overdue | NEW | Tag |
| `qa.qms.readiness.tag.reviewSoon` | Review due soon | NEW | Tag |
| `qa.qms.readiness.tag.superseded` | Superseded by {pathway} | NEW | Tag |
| `qa.qms.readiness.tag.continues` | Continues {pathway} | NEW | Tag |

### 19.4 Pathway page sections, columns and fields

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.readiness.section.readiness` | Readiness | NEW | Panel heading |
| `qa.qms.readiness.section.score` | Score | NEW | Panel heading |
| `qa.qms.readiness.section.sections` | Sections | NEW | Table heading |
| `qa.qms.readiness.section.indicators` | Indicators | NEW | Table heading |
| `qa.qms.readiness.section.assessments` | Assessments | NEW | Block heading |
| `qa.qms.readiness.section.reports` | Reports | NEW | Block heading |
| `qa.qms.readiness.section.evidence` | Evidence | NEW | Item block |
| `qa.qms.readiness.section.guidance` | Guidance | NEW | Item block |
| `qa.qms.readiness.section.suggestedEvidence` | Suggested evidence | NEW | Item block |
| `qa.qms.readiness.section.capas` | Linked CAPAs | NEW | Item block |
| `qa.qms.readiness.section.previous` | Previous version | NEW | Changed item block |
| `qa.qms.readiness.column.ref` | Ref | NEW | Item column |
| `qa.qms.readiness.column.item` | Item | NEW | Item column |
| `qa.qms.readiness.column.kind` | Kind | NEW | Item column |
| `qa.qms.readiness.column.points` | Points | NEW | Columns |
| `qa.qms.readiness.column.answer` | Score | NEW | Item column |
| `qa.qms.readiness.column.evidence` | Evidence | NEW | Item column |
| `qa.qms.readiness.column.lastReviewed` | Last reviewed | NEW | Item column |
| `qa.qms.readiness.column.status` | Status | NEW | Item column |
| `qa.qms.readiness.column.percent` | Percentage | NEW | Section column |
| `qa.qms.readiness.column.attention` | Needs attention | NEW | Section column |
| `qa.qms.readiness.column.value` | Value | NEW | Indicator column |
| `qa.qms.readiness.column.period` | Period | NEW | Indicator column |
| `qa.qms.readiness.column.actionThreshold` | Action threshold | NEW | Indicator column (check REUSE of `qa.qiConfig.field.action`) |
| `qa.qms.readiness.evidence.more` | and {count} more | NEW | Evidence cell |
| `qa.qms.readiness.show.label` | Show | NEW | Item filter |
| `qa.qms.readiness.show.ALL` / `.ATTENTION` / `.NOT_SCORED` / `.NO_PARTIAL` / `.OVERDUE` / `.NA` / `.LAB` | All / Needs attention / Not scored / No or Partial / Review overdue / Not applicable / Lab items | NEW | Filter options |
| `qa.qms.readiness.search.items` | Search by reference or text | NEW | Item search |
| `qa.qms.readiness.field.comment` | Comment | NEW | Score form |
| `qa.qms.readiness.field.justification` | Justification | NEW | Score form, NA |
| `qa.qms.readiness.field.reviewInterval` | Review interval (months) | NEW | Item |
| `qa.qms.readiness.field.reviewDue` | Review due | NEW | Item |
| `qa.qms.readiness.field.requirementText` | Requirement text (from your licensed copy) | NEW | FR-R33 |
| `qa.qms.readiness.field.mustBeYes` | Must be Yes | NEW | Lab item |
| `qa.qms.readiness.field.metric` | Metric | NEW | Lab indicator item |
| `qa.qms.readiness.field.periodStart` / `.periodEnd` | Period start / Period end | NEW | Measured value |
| `qa.qms.readiness.field.numerator` / `.denominator` | Numerator / Denominator | NEW | Measured value |
| `qa.qms.readiness.field.sourceNote` | Source | NEW | Measured value |
| `qa.qms.readiness.metric.{CODE}` | One label per metric in FR-R26 (for example "Mean turnaround time (hours)") | NEW | Metric names, 15 keys |

### 19.5 Actions and messages

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.readiness.action.report` | Generate readiness report | NEW | Header |
| `qa.qms.readiness.action.recordRequest` | Record assessment request | NEW | Header |
| `qa.qms.readiness.action.recordOutcome` | Record outcome | NEW | Header |
| `qa.qms.readiness.action.edit` | Edit pathway | NEW | Header |
| `qa.qms.readiness.action.close` | Close pathway | NEW | Header |
| `qa.qms.readiness.action.reopen` | Reopen | NEW | Header (check REUSE) |
| `qa.qms.readiness.action.addEvidence` | Add evidence | NEW | Item |
| `qa.qms.readiness.action.removeEvidence` | Remove from item | NEW | Evidence row |
| `qa.qms.readiness.action.markReviewed` | Mark reviewed, no change | NEW | Batch action |
| `qa.qms.readiness.action.addItem` | Add item | NEW | Section |
| `qa.qms.readiness.action.addSection` | Add section | NEW | Pathway |
| `qa.qms.readiness.action.removeItem` | Remove from pathway | NEW | Lab item |
| `qa.qms.readiness.action.showRemoved` | Show removed items | NEW | Toggle |
| `qa.qms.readiness.action.addValue` | Enter value | NEW | Measured item |
| `qa.qms.readiness.action.copyTargets` | Copy targets to QI Configuration | NEW | Indicators |
| `qa.qms.readiness.action.startVersion` | Start new version | NEW | Notification |
| `qa.qms.readiness.action.enrollTests` | Enroll tests in scope | NEW | Award notification |
| `qa.qms.readiness.action.viewHistory` | View history | REUSE `qa.qms.documentLibrary.action.viewHistory` or mint `common.viewHistory` | Links |
| `qa.qms.readiness.evidence.kind.DOCUMENT` / `.RECORD` / `.FILE` / `.LINK` | Document / OpenELIS record / File / Link | NEW | Evidence kinds |
| `qa.qms.readiness.evidence.recordType.CAPA` / `.NCE` / `.EQA` / `.INSTRUMENT` | CAPA / NCE / EQA enrolment / Instrument | NEW | Record types |
| `qa.qms.readiness.evidence.title` | Title | NEW | File and link evidence |
| `qa.qms.readiness.evidence.docOverdue` | {code} is overdue for review | NEW | Item tooltip |
| `qa.qms.readiness.evidence.docNoEffective` | {code} has no effective version | NEW | Item tooltip |
| `qa.qms.readiness.evidence.docRetired` | {code} is retired | NEW | Item tooltip |
| `qa.qms.readiness.error.yesNeedsEvidence` | Add at least one piece of evidence to score Yes. | NEW | Score validation |
| `qa.qms.readiness.error.commentRequired` | A comment is required for Partial, No and Not applicable. | NEW | Score validation |
| `qa.qms.readiness.request.notReady` | This pathway is not ready: {count} blockers. You can still record the request. | NEW | Request warning |
| `qa.qms.readiness.request.from` | Requested from | NEW | Request form |
| `qa.qms.readiness.request.date` | Date requested | NEW | Request form |
| `qa.qms.readiness.request.reference` | Reference number | NEW | Request form |
| `qa.qms.readiness.outcome.date` | Assessment date | NEW | Outcome form |
| `qa.qms.readiness.outcome.label` | Outcome | NEW | Outcome form |
| `qa.qms.readiness.outcome.ACCREDITED` / `.NOT_ACCREDITED` / `.POSTPONED` | Accredited / Not accredited / Postponed | NEW | Outcome |
| `qa.qms.readiness.outcome.level` | Level awarded | NEW | Outcome form |
| `qa.qms.readiness.outcome.validUntil` | Certificate valid until | NEW | Outcome form |
| `qa.qms.readiness.outcome.findings` | Findings summary | NEW | Outcome form |
| `qa.qms.readiness.outcome.bodyChange` | This will update {body}: {changes}. | NEW | Award confirmation |
| `qa.qms.readiness.outcome.bodyCreate` | Add {body} to Accreditations held | NEW | Award form heading |
| `qa.qms.readiness.close.reason` | Reason for closing | NEW | Close confirmation |
| `qa.qms.readiness.close.body` | A closed pathway is kept with all its scores, evidence and reports, and can be reopened. | NEW | Close confirmation |
| `qa.qms.readiness.version.available` | A newer version is available: {profile} {version}. Start it when you are ready. | NEW | Notification |
| `qa.qms.readiness.version.summary` | {carried} items carried over, {changed} changed, {new} new, {removed} no longer in the profile, {lab} lab items copied | NEW | Start-version summary |
| `qa.qms.readiness.copyTargets.body` | Replace these QI Configuration targets with this pathway's targets? | NEW | Confirmation |
| `qa.qms.readiness.markReviewed.body` | Record a review today for {count} items? Skipped: {skipped}. | NEW | Batch confirmation |
| `qa.qms.readiness.empty.items` | This pathway has no items yet | NEW | Empty pathway |
| `qa.qms.readiness.report.title` | Accreditation readiness report | NEW | PDF title |
| `qa.qms.readiness.report.endOfReport` | End of report | NEW | PDF (check REUSE of patient report key) |
| `common.save` / `common.cancel` / `common.edit` / `common.retry` | Save / Cancel / Edit / Retry | REUSE | Forms |

### 19.6 Accreditations held and QA Overview

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.accreditation.body.column.level` | Level | NEW | Bodies column |
| `qa.qms.accreditation.body.column.pathway` | Pathway | NEW | Bodies column |
| `qa.qms.accreditation.body.field.level` | Current level | NEW | Body form |
| `qa.qms.accreditation.body.deactivate` / `.reactivate` | Deactivate body / Reactivate body | NEW (replace `.delete` keys) | Row actions |
| `qa.qms.accreditation.bodies.showInactive` | Show inactive | NEW | Toggle |
| `qa.qms.accreditation.enrollment.end` | End enrollment | NEW (replaces `.remove`) | Row action |
| `qa.qms.accreditation.enrollment.column.effectiveUntil` | Effective until | NEW | Column |
| `qa.qms.accreditation.enrollments.showEnded` | Show ended | NEW | Toggle |
| `qa.overview.inspector.q5.pathway` | {pathway}: {state}, {percent}% (target {target}), {count} blockers | NEW | Inspector readiness answer |

### 19.7 Further strings (added by the analyze pass)

| Key | English fallback | Reuse/New | Context |
|---|---|---|---|
| `qa.qms.readiness.notReadySince` | Not ready since {date}, when {cause} | NEW | Readiness panel (FR-R36) |
| `qa.qms.readiness.points.gatesOnly` | Gates only | NEW | Points cell of a 0-point lab item or lab section |
| `qa.qms.readiness.tag.labSection` | Lab section | NEW | Section tag |
| `qa.qms.readiness.section.naPoints` | {points} not applicable | NEW | Section points cell |
| `qa.qms.readiness.score.naTotal` | {points} points not applicable. | NEW | Score panel |
| `qa.qms.readiness.empty.filterItems` | No items match this filter. | NEW | Item table |
| `qa.qms.readiness.evidence.none` | None | NEW | Evidence cell |
| `qa.qms.readiness.evidence.empty` | No evidence yet. | NEW | Evidence block |
| `qa.qms.readiness.evidence.documentLabel` | Document Library | NEW (check REUSE of `sideNav.label.qa.qms.documentLibrary`) | Add evidence |
| `qa.qms.readiness.evidence.recordTypeLabel` | Record type | NEW | Add evidence |
| `qa.qms.readiness.evidence.recordLabel` | Record | NEW | Add evidence |
| `qa.qms.readiness.evidence.recordPlaceholder` | Search by number or name | NEW | Add evidence |
| `qa.qms.readiness.evidence.dropzone` | Drag a PDF, PNG or JPEG here or browse. Up to 10 MB. | NEW | Add evidence, File |
| `qa.qms.readiness.evidence.add` | Add | REUSE a `common.add` key if present, else NEW | Add evidence |
| `label.testCatalog.documents.add.placeholder`, `qa.qms.documentLibrary.version.field.url` | Type 2 or more letters of a code or title / Web address | REUSE (Part A) | Add evidence |
| `qa.qms.readiness.item.sectionOf` | Section {number}, {name} | NEW | Item detail |
| `qa.qms.readiness.item.source` | Source: {source} | NEW | Indicator detail |
| `qa.qms.readiness.item.toneRule` | On target at or better than the target, off target at or worse than the action threshold, near target between. | NEW | Indicator detail |
| `qa.qms.readiness.item.lowerBetter` / `.higherBetter` | Lower is better. / Higher is better. | NEW | Indicator detail |
| `qa.qms.readiness.item.gatesOnly` | This lab item gates readiness only; it does not change the score. | NEW | Indicator detail |
| `qa.qms.readiness.item.lastEntered` | Last entered {date}; review interval {months} months | NEW | Measured item |
| `qa.qms.readiness.item.unavailableBody` | This metric's source is not built yet. The item is excluded from readiness until it is. | NEW | Indicator detail |
| `qa.qms.readiness.item.docBlocks` | This answer counts in the score but blocks readiness until the document is reviewed or a new version takes effect. It clears without re-scoring. | NEW | Item detail (FR-R24) |
| `qa.qms.readiness.indicator.noValue` | No value | NEW | Indicator value |
| `qa.qms.readiness.capa.none` | None. | NEW | Linked CAPAs |
| `qa.qms.readiness.capa.openRegister` | Open CAPA Register | NEW | Linked CAPAs |
| `qa.qms.readiness.sub.column` | Sub-question | NEW | Sub-item table |
| `qa.qms.readiness.sub.rule` | This question earns its {points} points only when every sub-question is Yes or Not applicable. It is now {score} ({earned} points). | NEW | Sub-item table (ICU plural) |
| `qa.qms.readiness.batch.selected` | {count} items selected | NEW | Batch bar (check Carbon `TableBatchActions` translation first) |
| `qa.qms.readiness.markReviewed.done` | Recorded a review today for {count} items. | NEW | Batch result |
| `qa.qms.readiness.markReviewed.skipped` | Skipped: {refs} (not scored, indicator, or a linked document is overdue). | NEW | Batch result |
| `qa.qms.readiness.start.note` | Every checklist item starts Not scored. Indicators are computed as soon as the pathway is saved. | NEW | Start row |
| `qa.qms.readiness.start.targetOption` | {level} ({threshold}%) | NEW | Target option |
| `qa.qms.readiness.start.profilePlaceholder` | Type to search installed profiles | NEW | Start row |
| `qa.qms.readiness.start.bodyPlaceholder` | Search Accreditations held | NEW | Start row |
| `qa.qms.readiness.version.carried` / `.changed` / `.new` / `.removed` / `.labCopied` | Carried over (unchanged) / Changed / New / No longer in the profile / Lab items copied | NEW | Start-version summary labels |
| `qa.qms.readiness.version.carriedDetail` | {count} items keep score, comment, evidence and review date | NEW | Start-version summary |
| `qa.qms.readiness.version.changedDetail` | {count} items start Not scored, previous answer shown | NEW | Start-version summary |
| `qa.qms.readiness.version.newDetail` | {count} items start Not scored | NEW | Start-version summary |
| `qa.qms.readiness.version.removedDetail` | {count} items (kept on this pathway) | NEW | Start-version summary |
| `qa.qms.readiness.version.newName` | New pathway name | NEW | Start-version summary |
| `qa.qms.readiness.version.supersedeNote` | This pathway stays open until you close it and will show "Superseded by {pathway}". | NEW | Start-version summary |
| `qa.qms.readiness.version.created` | Created {pathway} in phase Preparing. This pathway is now marked Superseded. | NEW | Success notification |
| `qa.qms.readiness.outcome.bodyUpdated` | {body} updated on Accreditations held: valid until {date}, level {level}. | NEW | Success notification |
| `qa.qms.readiness.outcome.recorded` | Outcome recorded. The pathway is back in Preparing. | NEW | Success notification |
| `qa.qms.readiness.copyTargets.columnQi` / `.columnPathway` / `.action` / `.done` | QI Configuration / This pathway / Copy selected / QI Configuration targets updated. The QI Dashboard now uses them. | NEW | Copy targets |
| `qa.qms.readiness.never` / `qa.qms.readiness.notSet` / `qa.qms.readiness.none` | Never / Not set / None | NEW (check REUSE of common keys) | Empty cells on Readiness and Accreditations held |
| `qa.qms.accreditation.enrollment.open` | Open | NEW | Effective until cell when not ended |
| `qa.qms.readiness.report.generated` | Generated {date} by {user} | NEW | PDF header |
| `qa.qms.readiness.report.page` | Page {page} of {pages} | NEW (check REUSE of patient report key) | PDF footer |
| `qa.qms.readiness.report.summary` | {pathway}: {profile} {version}. Target {target}. Readiness: {state}, computed {datetime}. | NEW | PDF |
| `qa.qms.readiness.report.column.obtained` / `.applicable` / `.possible` / `.total` | Obtained / Applicable / Possible / Total | NEW | PDF score sheet |
| `qa.qms.readiness.report.blockers` / `.evidenceIndex` / `.naItems` / `.indicators` | Blockers / Evidence index / Not applicable items / Indicators and measured items | NEW | PDF headings |
| `importReview.domain.accreditationProfiles` / `.accreditationProfileItems` | Accreditation profiles / Accreditation profile items | NEW (follow the loader's domain-label convention) | Import Catalog (CSV) domain list |
| `qa.qms.readiness.loader.locked` | Profile version in use; publish a new version | NEW (loader skip reason, FR-R55) | Import-run summary |
| `qa.qms.readiness.loader.sourceRequired` | Source title, source URL and retrieved-on date are required | NEW | Import-run summary (section 17.2) |
| `sideNav.label.qa.qms.profiles` | Profiles | NEW | SideNav item, breadcrumb leaf |
| `qa.qms.profiles.title` / `.subtitle` | Accreditation profiles / Checklists, scoring rules and benchmarks that pathways are built from, with their sources. | NEW | Page |
| `qa.qms.profiles.column.profile` / `.version` / `.publisher` / `.source` / `.text` / `.licence` / `.items` / `.usedBy` | Profile / Version / Publisher / Source / Text / Licence / Items / Used by | NEW | Columns |
| `qa.qms.profiles.source.SHIPPED` / `.CONFIG` / `.IMPORTED` | Shipped with OpenELIS / Configuration / Imported by {user} on {date} | NEW | Source values |
| `qa.qms.profiles.text.FULL` / `.REFERENCES` | Full text / References only | NEW | Text values |
| `qa.qms.profiles.tag.current` / `.notCurrent` | Current / Not current | NEW | Tags |
| `qa.qms.profiles.showNotCurrent` | Show not current | NEW | Toggle |
| `qa.qms.profiles.action.import` / `.template` / `.export` / `.exportAsProfile` / `.markNotCurrent` / `.makeCurrent` | Import profile / Download template / Export / Export as profile / Mark not current / Make current | NEW | Actions |
| `qa.qms.profiles.action.preview` | Preview | NEW (or REUSE the Import Review's preview key) | Import profile |
| `qa.qms.profiles.import.dropzone` | Drag the profile file and the items file here, or browse. CSV only. | NEW | Import profile |
| `qa.qms.profiles.export.licensedWarning` | This profile contains requirement text under your laboratory's licence. Share it only where the licence allows. | NEW | FR-R62 |
| `qa.qms.profiles.meta.sourceTitle` / `.sourceUrl` / `.sourceVersion` / `.sourceDate` / `.retrievedOn` / `.authoredBy` / `.reviewedBy` | Source document / Source address / Source version / Source date / Retrieved on / Authored by / Reviewed by | NEW | Metadata block |
| `qa.qms.readiness.benchmark.title` | Benchmark | NEW | FR-R67 block |
| `qa.qms.readiness.benchmark.line` | {source}, {years}, {n} laboratories: 10th percentile {p10}, median {p50}, 90th percentile {p90} | NEW | FR-R67 |
| `qa.qms.readiness.benchmark.rule` | Default target at the median; action threshold at the poorer-performing decile. | NEW | FR-R67 |
| `qa.qms.readiness.benchmark.comparability.SAME` / `.CLOSE` / `.DIFFERENT` | Same measure / Close measure / Different measure | NEW | FR-R67 |
| `qa.qms.readiness.benchmark.old` | Benchmark over 10 years old | NEW | FR-R67 tag |
| `qa.qms.readiness.metric.mapTest` | Map a test | NEW | FR-R66 |
| `qa.qms.readiness.action.addFromProfile` / `qa.qms.readiness.item.copiedFrom` | Add item from another profile / From {profile}, {ref} | NEW | FR-R32 |
| `qa.qms.readiness.metric.mappedTest` / `.priority` / `.segment` | Test / Priority / Time segment | NEW | FR-R66 |

---

## 20. Acceptance Criteria (Part B)

**Readiness list and starting a pathway**

- **AC-R1.** Given a QA Officer on `/qa/qms/accreditation/readiness` with SLIPTA V3 installed and no pathways, when they click Start pathway, choose "WHO AFRO SLIPTA, V3", name it "SLIPTA 2027", choose target 4 stars and save, then the pathway appears with phase Preparing, readiness Not ready, every checklist item Not scored, and no modal opened.
- **AC-R2.** Given an open pathway on SLIPTA V3, when a QA Officer starts a second SLIPTA V3 pathway, then saving is blocked with the FR-R5 message naming the existing pathway.
- **AC-R3.** Given a Validation-role user (holds `qa.view.qms` only), when they open Readiness and a pathway, then they see everything read-only and can generate a report, and no Start pathway, score controls, Add evidence, Record request or Record outcome control is visible.
- **AC-R4.** Given a user with `qa.readiness.score` but not `qa.manage.accreditation`, then they can score items and add evidence but cannot change targets, add items or record an assessment; a direct API call to change a target is refused.

**Scoring and the score**

- **AC-R5.** Given SLIPTA item 1.1 (2 points), when a scorer chooses Yes with no evidence, then saving is blocked with "Add at least one piece of evidence to score Yes."; after adding Document evidence `QA-SOP-001`, Yes saves and the section shows 2 more earned points.
- **AC-R6.** Given an item worth 3 points scored Partial with no comment, then saving is blocked with the comment message; with a comment it saves and earns 1 point.
- **AC-R7.** Given items worth 10 points in total marked Not applicable with justifications, then applicable points are 363 and the percentage is computed on 363.
- **AC-R8.** Given an item with three sub-items scored Yes, Not applicable, Yes, then the parent earns its full points; when one sub-item changes to Partial, the parent shows Partial and earns 1 point.
- **AC-R9.** Given the SLIPTA V3 profile with no item Not applicable and 315 of 373 points earned, then the level is 4 stars from the points table, although 315 ÷ 373 is 84.4%. Given items worth 9 points Not applicable (applicable 364) and 302 points earned, then the score shows 83% (82.97%, nearest whole percent), 3 stars, and "Target: 4 stars at 85%, 6 points to go" (308 ÷ 364 = 84.6%, which rounds to 85%).

**Staleness and readiness**

- **AC-R10.** Given item 1.4 scored Yes on 2025-09-01 with a 12-month interval, then on 2026-11-05 it shows Review overdue and the Readiness panel lists "1 items with review overdue"; after Mark reviewed, no change, the tag clears and Review due is 2027-11-05.
- **AC-R11.** Given item 8.3 scored Yes with Document evidence `CHEM-SOP-011`, when CHEM-SOP-011 becomes Overdue for review in the Document Library, then item 8.3 shows Review overdue naming CHEM-SOP-011, without being re-scored; when the document is marked reviewed, item 8.3 clears.
- **AC-R12.** Given a pathway with target 4 stars at 88%, every item scored and current, and the TAT indicator Near target, then readiness is Not ready with one blocker "1 indicators off target or without data"; when TAT returns On target, readiness becomes Ready to request assessment and the pathway history records the change and its cause.
- **AC-R13.** Given 40 selected items of which 2 are Not scored, when a scorer uses Mark reviewed, no change, then 38 items get today's review and the 2 are listed as skipped.

**Indicators and measured items**

- **AC-R14.** Given a TAT indicator with target 4 and action 6 hours and a 90-day mean of 5.1 hours, then it shows Near target in warm-gray; at 6.3 hours, Off target in red; with no completed results in the period, No data in gray.
- **AC-R15.** Given pathway TAT target 4 hours and QI Configuration TAT target 6 hours, when a user with `qa.manage.qi` uses Copy targets to QI Configuration and confirms TAT, then QI Configuration's TAT target is 4 and the QI Dashboard tile uses it; a user without `qa.manage.qi` does not see the action.
- **AC-R16.** Given a measured item "Blood culture contamination rate" with target 3% and action 5%, when a scorer enters 2.4% for July to September 2026, then it shows On target; with a 6-month interval it shows Review overdue from 2027-04-01.

**Assessment and award**

- **AC-R17.** Given a Not ready pathway with 14 blockers, when a QA Officer records an assessment request, then the not-ready warning shows, the request saves, the phase becomes Assessment requested, and the Assessments block lists the request.
- **AC-R18.** Given a pathway linked to body "ASLM-SLIPTA" (valid until 2027-06-14, level 2 stars), when the outcome Accredited, level 3 stars, valid until 2029-09-30 is recorded and confirmed, then Accreditations held shows ASLM-SLIPTA valid until 2029-09-30 with Level 3 stars and a Pathway link, and the pathway phase is Accredited.
- **AC-R19.** Given a pathway with no body, when outcome Accredited is recorded, then the prefilled body form appears, and after saving the body exists on Accreditations held and is linked to the pathway.
- **AC-R20.** Given outcome Not accredited, then the phase returns to Preparing and the findings stay in the Assessments block.

**Report, versions, loader and shipped-page changes**

- **AC-R21.** Given a pathway at 76%, when a user generates the readiness report, then the PDF contains the score sheet by section, every blocker with its comment, the evidence index with document codes and the versions in effect on the report date, and "Page x of y"; the report is listed under Reports with its date, user, readiness and score; scores and phase are unchanged.
- **AC-R22.** Given a SLIPTA V3 pathway and a newly loaded SLIPTA V4 in which 100 items continue unchanged, 12 changed and 8 are new, when a manager starts the new version, then the summary shows those counts; the new pathway has the 100 items with their scores, evidence and review dates, the 12 Not scored with their previous answers shown, the 8 Not scored; the old pathway shows Superseded by the new one and stays open.
- **AC-R23.** Given SLIPTA V3 is used by a pathway, when a later configuration load changes item 8.21's points, then the row is skipped with its line number and "profile version in use; publish a new version", and the item is unchanged.
- **AC-R24.** Given an accrediting body with enrolled tests, then Accreditations held offers Deactivate and Reactivate and no Delete; End enrollment sets Effective until, the enrollment shows under Show ended, and a patient report reprinted for a result produced before that date still carries the body's accreditation mark.
- **AC-R25.** Given one open pathway at 76% Not ready with 14 blockers, then QA Overview Inspector readiness question 5 reads "SLIPTA 2027: not ready, 76% (target 4 stars), 14 blockers" in amber and opens Readiness when clicked.
- **AC-R27.** Given a QA Officer on Profiles, when they download the template, fill an ISO 15189:2022 profile from their licensed copy with source title, URL, licence and retrieved-on date, and import both files, then the Import Review previews 1 profile and its items, Apply installs it with Source "Imported by {user} on {date}", and it is offered in Start pathway. The same files without `sourceTitle` are refused with the line number and the missing column.
- **AC-R28.** Given the US benchmark profile, when a user expands QT-1 on Profiles or in a pathway, then the Benchmark block shows CAP Q-Tracks 2011-2012, 119 labs, 10th 0.06%, median 0.52%, 90th 1.21%, the default rule, "Close" with its note, and the Benchmark over 10 years old tag.
- **AC-R29.** Given QT-4 unmapped, then it shows No data with Map a test and is not a blocker; after a manager maps it to "Troponin I, high sensitivity (HSTNI)" with priority STAT, the value is the median of `/rest/reports/tat/summary` for that test, segment OVERALL, over the item period.
- **AC-R30.** Given EQA results graded in the last 90 days of which 46 of 50 are acceptable, then the EQA acceptance rate indicator shows 92%, matching `getAcceptanceRate` for the same dates.
- **AC-R31.** Given a lab-defined pathway with 2 sections and 18 lab items, when a manager uses Export as profile, then two CSV files download that import cleanly as a new profile on another server.
- **AC-R32.** Given the SLIPTA V3 profile is used by a pathway, then Mark not current hides it from Start pathway, the pathway is unaffected, and no Delete action exists on Profiles.
- **AC-R26.** Given the interface language is French, then every label, tag, message and empty state on Readiness, the pathway page and the readiness report displays from its i18n key, and profile item text displays from its `localization:fr` column where the profile provides one.

---

## 21. Dependencies (Part B)

| Dependency | Type | Status |
|---|---|---|
| New records in section 16.2 | New data | To build |
| Extensions: Accrediting body Current level; Test enrollment Effective until | Change to shipped data | To build |
| Accreditations held changes (FR-R48 to FR-R51) | Change to shipped page | To build |
| Menu restructure (section 2.1) | Change to shipped menu rows | To build |
| QA permission model; two NEW keys (section 6.2) | Reuse and extend | Shipped model |
| Indicator sources in FR-R26 | Reuse | Shipped, except Document Library (Part A), Instruments (OGC-1015) |
| Part A Document Library for Document evidence and FR-R24 | Upstream | Designed (this FRS). Until it ships, document evidence is a File or Link and FR-R24 does not apply |
| Instruments FRS (OGC-1015) for Instrument evidence and the instruments metric | Upstream | Approved for handoff, not built |
| Configuration loader domains (FR-R54) | Reuse and extend | Loader shipped |
| JasperReports pipeline and report paper size | Reuse | Shipped |
| Profile content for the three shipped profiles (section 17.5) | Content work | Not started. Other schemes are imported by labs or programmes (FR-R60, FR-R61) |
| ASLM agreement to redistribute the SLIPTA V3 text (section 17.1) | Permission | In progress: Casey in contact with ASLM (2026-11-05). Full text ships; record the agreement in the profile's licence field |
| Shared Import Review component (Reference Data as Configuration, D-299) for FR-R60 | Upstream | In design; until it ships, profiles import through the Import Catalog (CSV) page |
| TAT summary with `testIds`, `priority`, `segment`, `median` | Reuse | Shipped (`TATReportRestController`) |
| EQA acceptance rate, on-time rate, uncovered tests | Reuse | Shipped (`EQALabPerformanceService`) |
| Inspector readiness Q5 extension | Change to shipped component | To build |

**Docs impact:** The shipped Test Accreditation manual page (if published) changes: title, Level column, Deactivate and End enrollment. New manual pages for Readiness and the pathway page. The Confluence configuration guide and the `openelis-test-catalog-csv` skill gain the two profile loader domains.

---

## 22. Crosscheck (Part B)

**Verdict:** Proceed with coordination. Nothing blocks Part B. It changes one shipped page and one shipped panel, and reverses one outline decision on purpose.

| With | Finding | Resolution |
|---|---|---|
| Accreditation Status outline v0.2 (2026-04-23) | Register plus evidence tiles, "no overall page status" (§5.2), binder deferred (DEC09) | Superseded. The register shipped as OGC-686 in a different shape and becomes Accreditations held. Readiness rolls up per pathway (QMS-1). The readiness report is not the binder; a binder bundling every evidence file stays out of scope |
| `qms-pillar-expert-review.md` §C | Records why clause mapping was dropped | Add a note pointing here: the mapping is paid per profile, by the project or a national programme, not per lab |
| Test Accreditation (OGC-686, shipped) | Hard Delete on bodies and enrollments; no level | FR-R49 to FR-R51 fix both (D-002) and add level |
| Inspector readiness (OGC-694, shipped) | A second readiness summary would compete | Q5 reports pathways (FR-R52); no new Overview panel |
| QI Configuration (OGC-710, shipped) | Threshold rule and indicator targets | Reused (`rateTone`); pathway targets are separate and copied only on request (FR-R30, QMS-4) |
| Part A Document Library | Review status is the source of item staleness for SOP evidence | FR-R24; one review date per SOP |
| Reference Data as Configuration (D-296, D-297, provisional) | Every new reference list declares its import area | Profiles are loader domains with a column contract (section 17.3) |
| Patient report FRS (OGC-1111) | Accreditation marks print for in-scope tests | End enrollment keeps historical scope (FR-R51) so reprints do not change |
| CAPA Register | Findings and gaps become CAPAs | Items link CAPAs; no new action tracker |
| Reference Data as Configuration (Import Review, D-299) | Shared import screen | Profiles import through it (FR-R60) |
| Users and Roles FRS / PR #3443 | Privilege catalogue | Two NEW `qa.*` keys with catalogue crosswalk (section 6.2) |

---

## 23. Out of Scope (Part B)

- Sending the assessment request or the report to the accrediting body from OpenELIS (the lab sends it)
- Notifications or email when a pathway becomes Ready or drops back (C-4)
- An evidence binder that bundles every evidence file into one download
- Comparing readiness across labs or rolling it up nationally (single-tenant, MUST B; a national view belongs to central reporting)
- An in-app editor for profiles (profiles are imported from the template or exported from a lab-defined pathway; labs adapt them with lab items, targets and Not applicable)
- Shipping ISO, CAP, COLA or Joint Commission checklist text
- Fetching benchmark updates from CAP or any other publisher automatically
- Scheduling internal audits, auditor assignment, or audit checklists for a single visit
- Management review records (ISO 15189 §8.9)
- Automatic scoring of checklist items from OpenELIS data (indicators are separate items; checklist answers are always a person's judgement)
- Linking evidence to panels, samples or individual results

---

## 24. Decisions and Open Questions

### 24.1 Decisions (provisional IDs; renumber from main's next free ID at registration)

| ID | Decision | Scope | Source |
|---|---|---|---|
| QMS-1 | **Accreditation readiness rolls up per pathway, from shipped profiles.** Reverses the v0.2 "no overall status" rule; the clause-mapping cost is paid once per profile, not per lab | FEATURE | C-1, 2026-11-04 |
| QMS-2 | **Checklist items are scored Yes, Partial, No or Not applicable with SLIPTA's rules** (Partial 1 point; comment for P, N, NA; sub-question rule); Yes requires evidence | FEATURE | C-3 |
| QMS-3 | **An item's evidence goes stale on its own review date or when a linked Document Library document lapses**; stale answers keep their points but block Ready | FEATURE | C-3 |
| QMS-4 | **Pathway indicator targets are separate from QI Configuration and judged with the same rule**; copying into QI Configuration is an explicit action | FEATURE | 2026-11-05 |
| QMS-5 | **Ready is a computed status, not a notification**; the request and outcome are recorded by people; an award writes the accrediting body | FEATURE | C-4 |
| QMS-6 | **Readiness lives under QMS & Improvement → Accreditation, beside Accreditations held (the shipped Test Accreditation page)** | FEATURE | C-5 |
| QMS-7 | **New profile versions are opt-in; mapped unchanged items carry over; profile versions in use are locked** | FEATURE | C-6 |
| QMS-8 | **Accrediting bodies are deactivated, enrollments are end-dated**; neither is deleted | FEATURE | D-002 applied to OGC-686 |
| QMS-9 | **Document Library and Accreditation Readiness are one QMS spec**; Document Library editing moves from Global Administrator to a `qa.manage.documents` key | FEATURE | Casey, 2026-11-05 |
| QMS-10 | **OpenELIS ships only profiles whose source text is public** (SLIPTA V3, US CLIA, CAP's published Q-Tracks percentiles); other schemes are imported on the Profiles page from a template | FEATURE | Casey, 2026-11-05 |
| QMS-11 | **Every profile and benchmark carries its source metadata**; benchmark defaults are target at the median, action at the poorer decile; benchmarks older than ten years are tagged | FEATURE | Casey, 2026-11-05 |
| QMS-12 | **Profiles follow their publisher's scoring rule**; for SLIPTA V3, the points table at 373 and percentage bands when items are Not applicable | FEATURE | Casey, 2026-11-05 |
| QMS-13 | **Readiness is the third SideNav level** under QA → QMS & Improvement → Accreditation, with Readiness, Accreditations held and Profiles | FEATURE | Casey, 2026-11-05 |

### 24.2 Questions settled in v0.3 (Casey, 2026-11-05)

1. **Third SideNav level:** yes (QMS-13).
2. **Who writes the profiles:** ship only the public-text profiles; others are imported (QMS-10, FR-R58 to FR-R64).
3. **US benchmark defaults:** CAP's published Q-Tracks percentiles with full metadata (section 17.4, QMS-11).
4. **SLIPTA rounding:** follow the checklist's rule (QMS-12, section 16.3).
5. **EQA metric:** checked on `develop` `aabc579`: `EQALabPerformanceService.getAcceptanceRate(from, to)` returns acceptable ÷ graded EQA results for any date range; the lab-performance page also gives on-time rate and uncovered tests over 12 months (FR-R26).

### 24.3 Open

1. **SLIPTA text redistribution:** going ahead with the full text; Casey is in contact with ASLM (2026-11-05). Record the written agreement in the profile's licence field before the content PR merges (section 17.1).
