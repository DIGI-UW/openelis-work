# Catalyst in OpenELIS: Slicing Guide and Jira Plan

**FRS:** `catalyst-frs.md` v2.0 · **Preview:** `catalyst-preview.html` · **Gap analysis:** `catalyst-integration-gap-analysis.md`
**Related spec:** `custom-data-export.md` v1.6
**Date:** 2026-10-20
**Status:** plan only. **No Jira changes have been made.** Section 4 lists the exact changes, to run after Casey approves.

This guide is a non-binding suggestion for the developers. Slices are sized as reviewable pull requests, because the implementation pipeline is agentic (Piotr's Codex stack): each slice is one coherent change a reviewer can read in one sitting, independently shippable and in dependency order. Where a slice needs work in both repos, it is one Catalyst PR and one OpenELIS PR merged together; neither half ships alone. Localization, access and audit are inside each slice, not separate stories.

---

## 1. Track A: Custom Data Export acceptance (first, Piotr)

Catalyst's export handoff and pathways 1 and 2 depend on a correct export, so this track goes first.

| Slice | What a user can do afterwards | v1.6 items | Depends on |
|---|---|---|---|
| A-1 | **Get the right rows.** An export over a period with results returns them; orders without a collection date can be included with Received date as the basis, and Review says how many were left out otherwise; times are in the lab's time zone with the offset in the CSV; status values are clean | C1, C2, C6, C7, B5 | none |
| A-2 | **Read the export in their language and format.** Localized test and lab unit names, the app's date format, no "Not yet connected" controls, search reaching fields in collapsed groups | C3, C4, C5, C8, C9 | A-1 |
| A-3 | **Manage shared saved reports safely.** Owner and last editor shown, replace-or-rename on a duplicate name, Rename, Archive and Restore with Show archived, lab-wide limit; export limits editable in Configuration; `report:save_definition` and `report:identifying_data` nominated | A3, B3, B4, C10, V-D | A-1; Admin Redesign Configuration page (else keep deployment config and add the settings later) |
| A-4 | **Find export jobs in the Report Print Queue.** Export rows in `/ReportPrintQueue?type=export`, Your recent exports on the export page, old queue state redirects; no Delete | B1, B2 | Report Print Queue (OGC-1031) |

Acceptance on testing after A-1 and A-2 closes OGC-479 and OGC-481; A-3 closes OGC-483. A-4 lands with the Report Print Queue.

---

## 2. Track B: Catalyst in OpenELIS

### v1: Ask and save, inside OpenELIS

| Slice | What a user can do afterwards | FRS | Size (human points, for reference) |
|---|---|---|---|
| B-1 | **An administrator turns Catalyst on and a lab manager gets a scoped answer.** Catalyst settings (enable, connection, Check connection, model profile, data source, limits); Reports › Catalyst › Ask a question; Continue, plain-language description, advice, Get results, first rows; lab-unit scope, identifying columns withheld and QC excluded at the source; read-only; time limit; audit of runs; `catalyst:use` and `catalyst:configure`; all strings in `catalyst.*` keys with French | FR-A1 to A3, A6, A7, B1 to B11, B13 to B15, J1 to J6, K1 to K5 | 13 (Gateway contract subset + scope enforcement + OpenELIS proxy + page) |
| B-2 | **Keep and rerun answers.** Save as Dataset, Saved work (Datasets section, search, filters, Show archived), Dataset page, Refresh with versions, Start from this question, Download CSV, Archive and Restore, Report a problem | FR-C1 to C5, C7, I1, I6, K6 | 8 |

v1 total: about 21 points; agentic estimate four PRs (two per slice).

### v2: Charts, dashboards and the ways in

| Slice | What a user can do afterwards | FRS | Size |
|---|---|---|---|
| B-3 | **Turn a Dataset into charts and a dashboard drawn in OpenELIS.** Chart editor side panel, five types, Show / For each / Over time / Split by, thresholds, Carbon Charts with data-table view; dashboards with widths, move up and down, Refresh all (staggered), Print or save as PDF | FR-D1 to D7, E1 to E5, E7 | 8 |
| B-4 | **Explore a finished export without downloading it.** Explore in Catalyst on Ready jobs, import review, Imported export Datasets, Run and explore on saved reports, Run export again | FR-A4, C6, H1 to H5 | 5 (needs Track A A-1, and A-4 or the built queue view) |
| B-5 | **Ask about the page you are on.** Ask Catalyst header action, side panel with context tags, bound context values, compact result, Open full view | FR-A3, G1 to G6 | 5 |
| B-6 | **Share with the team and pin to Home.** Only me or Shared with the lab, viewer-scoped shared items, Duplicate, Change owner, imported Datasets personal only; Home tiles, Pin for everyone, tile refresh; `catalyst:share` | FR-A5, F1 to F5, I2 to I5, I7 | 8 |

v2 total: about 26 points, over the 20-point human sprint target. **Proposed split:** v2a = B-3 and B-4 (13); v2b = B-5 and B-6 (13). For the agentic pipeline, four PR pairs.

### v3: Analyst and central options

| Slice | What a user can do afterwards | FRS | Size |
|---|---|---|---|
| B-7 | **Analysts edit queries; labs publish centrally.** Advanced mode with `catalyst:edit_query`, edited-query versions, out-of-date marking; Publish to Superset with `catalyst:publish` and states; external cloud model confirmation and composer warning | FR-B12, E6, J3 (cloud), J4 (Superset) | 5 |

### Cross-repo and release work (not user slices, tracked on the Epic)

- Gateway, Med Agent Hub and model packaged in the OpenELIS distributions, off by default; sizing guidance (local CPU, central server, cloud).
- Harness run of the four pathways against an OpenELIS build with scope enforcement, as release evidence.
- Manual pages at Acceptance (FRS section 12).

### Coverage check

- Every FR in the FRS appears in a slice: FR-A1 to A7 (B-1, B-4, B-5, B-6), B1 to B15 (B-1, B-7), C1 to C7 (B-2, B-4), D (B-3), E1 to E5 and E7 (B-3), E6 (B-7), F (B-6), G (B-5), H (B-4), I (B-2, B-6), J (B-1, B-7), K (B-1, B-2). Yes.
- Every screen in the preview is built by a slice: Ask (B-1), Saved work and Dataset (B-2), chart editor and dashboard (B-3), Report Print Queue action and import review (B-4), side panel (B-5), Home tiles (B-6), settings (B-1, B-7). Yes.
- Every slice is titled by what a user can do, not by layer. Yes.
- Localization and access are inside each slice. Yes.

---

## 3. Dependencies and blocking decisions

| Before | Needs | Owner |
|---|---|---|
| B-1 | Data source decision (FRS OQ-1); Gateway accepts user scope and enforces it; plain-language description output | Casey (decision), Piotr |
| B-3 | Chart data endpoint in the Gateway; Carbon Charts available in the OpenELIS front end | Piotr, core front end |
| B-4 | Track A A-1 accepted | Piotr |
| B-6 | Home tile area agreed with the Home dashboard work | Casey |
| Any privilege | Users and Roles (#3443) for the role builder; fallback mapping in FRS section 6 | Core |

---

## 4. Jira changes to make after approval (none made yet)

### 4.1 Native reporting stories

| Issue | Change | Why |
|---|---|---|
| OGC-479, OGC-481, OGC-483 | Remove parent OGC-70. Either set a new parent Epic **"Native configurable reporting"** (to create) or link each to OGC-1031 with "relates to". *Casey to choose.* | Piotr (14 Sep): native reporting, not AI work; parenting is historical |
| OGC-479, OGC-481, OGC-483 | Comment: link to Custom Data Export v1.6, the V-C list relevant to that story, and the testing server it was checked on (testing.openelis-global.org, 3.3.0-SNAPSHOT) | OGC workflow: record the testing surface on the story |
| OGC-479 | Update acceptance criteria references from `/estimate`, sync routing and `DATA_EXPORT` keys to v1.6 A1 and A4 | Description still lists withdrawn behaviour |
| OGC-480 | None (Done, duplicate) | |

### 4.2 Catalyst Epic

Reuse **OGC-70** as the one handoff ticket rather than creating a new Epic: it already holds the Catalyst history and Piotr is assigned.

- Replace its description with the body below (Form B, four sections plus links).
- Unlink OGC-113 (Catalyst Form Builder, a visual order entry designer, not Catalyst reporting) and leave it in Backlog under its own name; and close or rescope OGC-152 (Catalyst Help) and the Catalyst tab of OGC-137, since the context side panel replaces them. *Casey to confirm each.*
- Labels: `global`, `reporting`, `ai`, `catalyst`. Contract field: as Casey sets it.
- Documentation note: Feature Doc child expected at In Review.

**Proposed OGC-70 description (Form B, about 330 words):**

> **What the lab user is trying to do**
> Lab managers, quality officers and program officers need numbers no fixed report gives, such as suppressed viral loads by month and clinic, or GeneXpert results released within 48 hours by site. Today they wait days for someone who can write a database query, and the answer comes back as a spreadsheet copy with patient names in it.
>
> **What we're building**
> Catalyst inside OpenELIS. A user types a question, reads a plain-language description of what will be counted, and chooses when to run it. Results are limited to the user's lab units and identifying-data access. Answers are saved as Datasets, turned into charts and dashboards drawn in OpenELIS, shared with the lab, and pinned to Home. A side panel answers questions about the page the user is on, and a finished Custom Data Export can be explored without downloading it. The Catalyst Gateway (DIGI-UW/catalyst-ai) runs as a back-end service; the model never sees result rows.
>
> **How it fits the lab workflow**
> Reports › Catalyst › Ask a question and Saved work (`/reports/catalyst`), an Ask Catalyst header action on every page, Explore in Catalyst on export jobs in the Report Print Queue, and Home tiles. Off by default; an administrator enables it in Admin › Automation › Catalyst (`/MasterListsPage/catalyst`). OpenELIS works the same with Catalyst off.
>
> **What it touches in OpenELIS**
> Reports menu, header, Home, Report Print Queue export rows, Custom Data Export, a new admin settings page, the audit trail, translation catalogs, and new `catalyst:*` privileges for the role builder (#3443).
>
> **Links:** FRS v2.0 · preview · gap analysis · slicing guide (all in `openelis-work/designs/reports/`) · Catalyst repo DIGI-UW/catalyst-ai · reporting pathways at openclinai.org/catalyst/reporting-pathways
>
> **Out of scope:** scheduled delivery; replacing Jasper reports or export presets; cross-lab views inside OpenELIS.
>
> **Documentation:** a Feature Doc child is expected when this reaches In Review.

### 4.3 Order

1. Casey approves the FRS v2.0, Custom Data Export v1.6 and this plan; decides OQ-1 and the 4.1 parent choice.
2. Apply 4.1 (three edits and three comments).
3. Gallery thread registers the files (`REGISTER-catalyst-v2.md`), then the OGC-70 description gets the gallery links.
4. Apply 4.2.
