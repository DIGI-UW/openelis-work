# Catalyst in OpenELIS: Ask Questions of Lab Data
## Functional Requirements Specification, v2.0

**Version:** 2.0 (draft for review)
**Date:** 2026-10-20
**Supersedes:** Catalyst FRS v1.0 (Nov 2025, `assets/requirements-docs/catalyst-functional-requirements.md`)
**Epic:** [OGC-70](https://uwdigi.atlassian.net/browse/OGC-70), Catalyst: LLM-Powered Lab Data Assistant
**Related:** Custom Data Export v1.6 (OGC-479, OGC-481, OGC-483), Report Print Queue (OGC-1031), Users and Roles (#3443), Result Delivery (OGC-1506), DIGI-UW/catalyst-ai (Catalyst Gateway, Med Agent Hub)
**Companions:** `catalyst-preview.html`, `catalyst-integration-gap-analysis.md`, `catalyst-breakdown.md`, `catalyst-decision-log-additions.md`
**Technology:** OpenELIS (Java Spring, Carbon for React) calling the Catalyst Gateway (Python) as a back-end service

### What changed from v1.0

v1.0 described Catalyst before it was built. Catalyst now exists as a separate application with its own interface. v2.0 keeps the parts of that application that work (the question, review and run sequence; saved, versioned Datasets, charts and dashboards; CSV import) and moves the user experience into OpenELIS:

| Topic | v1.0 | v2.0 |
|---|---|---|
| Where users work | Side panel in OpenELIS | OpenELIS pages under Reports, a context side panel, an export handoff and Home tiles. Catalyst's own interface is not used in OpenELIS |
| Who enforces access | OpenELIS roles (mechanism unstated) | OpenELIS checks privileges; the Catalyst Gateway enforces the user's scope where it runs the query |
| Dashboards | My Dashboard in OpenELIS | Drawn in OpenELIS; Superset publication optional |
| Wizard mode | Catalyst wizard | Custom Data Export is the no-AI path; Catalyst can explore an export |
| Scheduling, presets, delivery | In scope | Out of scope (section 13) |
| Data source | Curated schema | Source-agnostic; the production source is an open decision (OQ-1) |

---

## 1. Lab Context

### Current State

When a lab manager, quality officer or program officer needs a number that no fixed report gives (for example, how many HIV viral load results were suppressed by month for each referring clinic), they ask the system administrator or the national data team. That person writes a database query or exports a spreadsheet, cleans it in Excel, builds a chart and emails it back. In a national reference laboratory this happens several times a week; at district labs it often does not happen at all because nobody can write the query.

OpenELIS now has Custom Data Export, which lets staff pick columns and download a CSV without help. Charts and follow-up questions still happen in Excel, by hand, on a copy of the data that is out of date the moment it is saved.

### Pain

A turnaround-time question from a donor review ("what share of TB GeneXpert results went out within 48 hours last quarter, by site?") takes two to five working days to answer and is answered again from scratch next quarter. The spreadsheet copies carry patient names and leave the lab on laptops and email. Different people answer the same question with different filters, so the quality manager and the program officer bring different numbers to the same meeting. Staff who could answer their own question if they could ask it in words cannot, because the only tools that answer questions need SQL (Structured Query Language, the language databases are queried in).

### What Changes

A lab manager opens Reports › Catalyst, types "Suppressed HIV viral load results by month and referring clinic, January to September 2026", reads a plain-language description of what will be counted, and runs it. The table appears in OpenELIS, limited to the lab units she is allowed to see and without patient names unless she holds that access. She saves it, turns it into a bar chart, adds it to a dashboard her team shares, and pins the chart to her Home page. Next quarter she opens the dashboard and presses Refresh. A bench supervisor looking at an order can open the side panel and ask "previous results for this patient on this test" without leaving the screen. Someone who has already built a Custom Data Export can press Explore in Catalyst on the finished file and chart it without downloading anything. No spreadsheet copy leaves the lab, and every run is in the audit trail.

---

## 2. Overview

Catalyst is an optional OpenELIS module that answers questions about the lab's data. A model drafts a query from the question and the database structure; the user reviews a plain-language description (and, if allowed, the query itself) and chooses when to run it. Results are saved as **Datasets**. A Dataset can become a **chart or table**; charts can be arranged on a **dashboard**; a chart can be pinned to **Home**. Everything is saved as versions and can be refreshed.

The model never receives result rows, patient data or credentials. It receives the question, the structure of the data the user is allowed to query, and short descriptions of the columns. OpenELIS keeps working the same way when Catalyst is disabled or unreachable.

**Architecture (decided 2026-10-16):** OpenELIS draws every screen in its own Carbon theme with OpenELIS translation keys. OpenELIS server endpoints check the user's privileges, pass the user's scope (user, lab units, identifying-data access, language, current context) to the Catalyst Gateway, and record audit entries. The Gateway prepares, runs and stores the work. Med Agent Hub runs the models. Superset is used only when a lab turns on publication.

### 2.1 Navigation and URL

| Page | SideNav placement | Breadcrumb | Route |
|---|---|---|---|
| Ask a question | Reports › Catalyst › Ask a question (first child) | `Home / Reports / Catalyst / Ask a question` | `/reports/catalyst` (a session: `/reports/catalyst?session=<id>`) |
| Saved work | Reports › Catalyst › Saved work (second child) | `Home / Reports / Catalyst / Saved work` | `/reports/catalyst/saved` (filters `?type=dataset\|chart\|dashboard`, `?owner=me\|shared`) |
| Dataset | (from Saved work) | `Home / Reports / Catalyst / Saved work / <Dataset name>` | `/reports/catalyst/dataset?id=<uuid>` |
| Dashboard | (from Saved work) | `Home / Reports / Catalyst / Saved work / <Dashboard name>` | `/reports/catalyst/dashboard?id=<uuid>` |
| Catalyst settings | Admin › Automation › Catalyst (after Notifications) | `Home / Admin Management / Catalyst` | `/MasterListsPage/catalyst` |

- **Reports › Catalyst** is placed after Custom Data Export in the Reports section (D-064). "Catalyst" has children and no route of its own (D-065).
- **Context side panel:** a header action ("Ask Catalyst") beside Help, on every page, opening a right-hand panel. No route; it can open the current session full screen.
- **Chart editor** is a side panel on the Dataset page, not a route.
- `/reports/catalyst` follows the `/reports/<feature>` pattern already used by `/reports/custom-data-export` on `develop`. Verify on testing before build.

---

## 3. User Stories

1. **As a lab manager,** I want to ask a question in my own words and see the answer as a table I can trust, so that I don't wait days for a database query.
2. **As a quality officer,** I want to save a question, chart it and refresh it each month, so that my turnaround numbers are counted the same way every time.
3. **As a bench supervisor,** I want to ask about the patient, order or test I am looking at without leaving the page, so that I can check history during review.
4. **As a lab manager,** I want to share a dashboard with my team and pin key charts to Home, so that everyone sees the same numbers.
5. **As a data clerk who already built a Custom Data Export,** I want to explore that file in Catalyst, so that I can chart it without downloading and re-uploading it.
6. **As a lab administrator,** I want to turn Catalyst on, connect it to our model server and choose who may use it, so that the lab controls where its data goes.

---

## 4. Functional Requirements

### 4.1 Availability and entry points (A)

| ID | Requirement |
|---|---|
| FR-A1 | Catalyst is **off** until an administrator enables it (FR-J1). While off, no Catalyst menu item, header action, export action or Home tile option is shown, and Catalyst routes show "Catalyst is not enabled in this laboratory" with a link to Home. |
| FR-A2 | When enabled, users with `catalyst:use` see Reports › Catalyst with **Ask a question** and **Saved work**. Users without it see neither. |
| FR-A3 | When enabled, the header shows an **Ask Catalyst** action (Carbon `HeaderGlobalAction`, icon `Chat`) beside Help for users with `catalyst:use`. It opens the context side panel (4.7). |
| FR-A4 | When enabled, a Ready Custom Data Export job shows **Explore in Catalyst** in the Report Print Queue (`/ReportPrintQueue?type=export`), in **Your recent exports** on the export page and on the export's Review step (Custom Data Export v1.6 B1, B6); a saved export report shows **Run and explore** (4.8). |
| FR-A5 | When enabled, Home shows an **Add a chart** tile action for users with `catalyst:use` (4.6). |
| FR-A6 | If the Gateway cannot be reached, entry points stay visible. Pages show an error `InlineNotification` ("Catalyst can't be reached right now. Your saved work is safe.") with **Try again**; Home tiles keep their last result marked "Couldn't refresh". Nothing else in OpenELIS is affected. |
| FR-A7 | Every Catalyst page shows the data source and its freshness in a single line under the title, for example "OpenELIS live data" or "FHIR analytics, refreshed 09:40 today". |

### 4.2 Ask a question (B)

| ID | Requirement |
|---|---|
| FR-B1 | The empty page shows a heading "What would you like to find out?", the composer (`TextArea`, label "Your question") and a **What data is available?** link. No example-question buttons. |
| FR-B2 | Under the composer, a line reads "Don't type patient names or ID numbers. To ask about one patient, open their record and use Ask Catalyst." When the model connection is an external cloud service (FR-J3), a warning notification adds "Questions are sent to an external service." |
| FR-B3 | **What data is available?** opens a side panel beside the composer listing the tables and fields the user may query, by friendly name and short description, searchable. Typing in the composer stays possible while it is open. It never shows rows. Fields the user cannot see (identifying data without access, lab units outside scope) are not listed. |
| FR-B4 | **Continue** sends the question. A loading state ("Preparing your question") shows with **Cancel**. Continue never runs a query. |
| FR-B5 | The response is one of: **Ready** (a candidate query), **Needs clarification** (a question back, answered in the composer, labelled "Your answer"), or **Can't answer** (a plain reason, for example "That data isn't recorded in OpenELIS"). |
| FR-B6 | A Ready candidate shows a **plain-language description** of what will be counted or listed, including the period, filters and grouping (for example "Validated HIV viral load results, collected 1 January to 30 September 2026, counted by month and referring clinic"), followed by **Get results**. The query is behind **Show query** (read-only code snippet). |
| FR-B7 | Advice from the Gateway's checks shows as warning notifications above Get results, for example "No date limit: this looks at every result since 2015" or "This includes QC samples". Each has a plain fix suggestion. Advice never blocks Get results. |
| FR-B8 | **Get results** runs the candidate once. A loading state with **Cancel** shows elapsed time. On success: row count, the first 50 rows in a `DataTable` with column labels, and actions **Save as Dataset**, **Download CSV**, **Ask a follow-up**. On failure: the plain error, the query kept, **Try again**, and (with `catalyst:edit_query`) **Edit query**. |
| FR-B9 | Results over the configured row cap (FR-J5) show the first rows and "Showing 10,000 of 48,213 rows. Save as Dataset to keep them all, or narrow the question." |
| FR-B10 | Each question and result is a **turn**. Earlier turns collapse to a one-line summary ("Question 2: by referring clinic · 412 rows") that can be expanded read-only. Only the latest turn can be edited. |
| FR-B11 | **Ask a follow-up** keeps the context of earlier turns ("now only for children under 5"). |
| FR-B12 | With `catalyst:edit_query`, **Advanced mode** (Toggle in the page header, off by default, remembered per user on the server) makes the query editable. Editing marks any shown result "Out of date: the query changed" until Get results is pressed again. Generated and edited versions are both kept. |
| FR-B13 | A session belongs to one data source. **New session** starts a fresh one. Recent sessions are listed under the composer (last 10, title from the first question) and reopen at their latest turn. |
| FR-B14 | Leaving and returning (another page, side panel, sign-in timeout) keeps the unsent question and the latest turn. |
| FR-B15 | Questions are accepted in the user's interface language, and plain-language descriptions, clarifications and reasons are returned in it. Column labels use the localized catalog name where one exists. |

### 4.3 Datasets (C)

| ID | Requirement |
|---|---|
| FR-C1 | **Save as Dataset** asks for a name (required, unique among the user's Datasets, 100 characters) and an optional description, then saves an immutable version with its question, query, source, run time, row count and columns. |
| FR-C2 | The Dataset page shows name, description, origin (Question or Imported export), owner, sharing, source, "Results as of" time, row count, and the full result in a paginated `DataTable` (search, sort, 25/50/100 rows). |
| FR-C3 | **Refresh** reruns the saved query under the current user's access and saves a new version; the previous version stays listed under **Versions** (date, who refreshed, row count), each viewable. |
| FR-C4 | **Start from this question** opens Ask a question with the question and query loaded and not run. |
| FR-C5 | **Download CSV** produces the same CSV format as Custom Data Export (UTF-8 with BOM, comma, quotes, ISO dates, blank for null), within the download cap (FR-J5). |
| FR-C6 | An **Imported export** Dataset (4.8) shows its export name, report type, period, columns and the export job it came from. It has no question or query, cannot be refreshed, and offers **Run export again** (opens the export with the same settings and a fresh period). |
| FR-C7 | Columns of a Dataset can be relabelled for display (relabels do not change the saved result). |

### 4.4 Charts and tables (D)

| ID | Requirement |
|---|---|
| FR-D1 | **Create chart or table** on a Dataset opens the chart editor side panel. Types: **Table**, **Single value**, **Bar**, **Line (over time)**, **Proportion bar**. No pie charts. |
| FR-D2 | The editor suggests a type from the Dataset's columns (a date and a number suggests Line; a category and a number suggests Bar). The user can change it. |
| FR-D3 | Controls: **Show** (Number of records, Total of, Average of; Total and Average list only number columns), **For each** (a category column, or All records), **Over time** (Line only: a date column and Day, Week, Month or Quarter), **Split by** (optional second category, Bar and Line), title and axis labels. |
| FR-D4 | Count includes every row, including repeated accessions and blanks. Total and Average skip blank values; a group with only blanks shows "No values", never 0. |
| FR-D5 | The preview is drawn with Carbon Charts from the full Dataset, with a data table toggle for screen readers and color-independent series (pattern or label). |
| FR-D6 | **Save** stores an immutable chart version linked to the Dataset version it used. Cancel keeps unfinished choices if the editor is reopened on the same Dataset. |
| FR-D7 | **Single value** charts can set a threshold (above or below a number) that colors the value red, amber or green and shows an icon and text, never color alone. |

### 4.5 Dashboards (E)

| ID | Requirement |
|---|---|
| FR-E1 | **New dashboard** asks for a name and optional description. Charts are added from a searchable list of the user's and shared charts. |
| FR-E2 | Each chart has a width (Full, Half, Third) and can be moved up or down with buttons (drag optional, never required). Maximum charts per dashboard is set in FR-J5 (default 12). |
| FR-E3 | All charts on a dashboard read one data source. Charts from imported exports can be mixed in; their "as of" time is shown per chart. |
| FR-E4 | The dashboard shows "As of" per chart and **Refresh all**, which refreshes charts one at a time (staggered) and reports any that failed with **Try again**. Opening a dashboard refreshes charts older than the configured interval (default 24 hours) automatically. |
| FR-E5 | **Add to Home** on a dashboard chart pins it (4.6). |
| FR-E6 | When Superset publication is on (FR-J4) and the user has `catalyst:publish`, **Publish to Superset** sends the dashboard and shows its state (Sent, Imported, Failed with reason). The OpenELIS dashboard remains the one users work with; changes made in Superset are overwritten on the next publication, and the dialog says so. |
| FR-E7 | **Print or save as PDF** prints the dashboard with title, "As of" times, source and the lab name, in black-and-white-safe styles. |

### 4.6 Home tiles (F)

| ID | Requirement |
|---|---|
| FR-F1 | A user can pin up to 6 charts to their own Home from a chart, a dashboard or Home's **Add a chart** action. |
| FR-F2 | A user with `catalyst:share` can also **Pin for everyone** a shared chart; such tiles show for every Catalyst user, after their own, marked "Lab". Up to 4 lab tiles. |
| FR-F3 | A tile shows the chart title, the chart, "As of" time, a refresh action and a link to the chart's Dataset. Tiles render after the existing Home tiles and below the Attention feed, never above it. |
| FR-F4 | Tiles refresh on Home load when older than the interval (FR-J5), one at a time, without blocking the rest of Home. Each tile runs under the viewing user's access. |
| FR-F5 | **Unpin** removes a tile from Home (the chart is unchanged). |

### 4.7 Context side panel (G)

| ID | Requirement |
|---|---|
| FR-G1 | **Ask Catalyst** opens a right-hand panel (Carbon `HeaderPanel`, 400 px, resizable to 640 px) over the current page without navigating away. |
| FR-G2 | The panel shows the context taken from the current page as removable `Tag`s: Patient (patient record, order, results and validation pages), Order (lab number), Test, Lab unit, Program, Non-conformity, Referral. Pages with no context show "No context: questions cover the whole lab". |
| FR-G3 | Context is passed to the Gateway as a **bound value** (for example the order's internal ID), never written into the question text the model receives. The model sees a placeholder such as "the current order". |
| FR-G4 | The panel uses the same sequence as Ask a question (FR-B4 to FR-B8) in a compact layout: description, Get results, first 10 rows, **Open full view** (opens `/reports/catalyst?session=<id>` with the session) and **Save as Dataset**. |
| FR-G5 | Patient context is available only on pages the user can already open for that patient; results are still limited by lab-unit and identifying-data access. |
| FR-G6 | The panel remembers its open state and width per user across pages; closing it keeps the session. |

### 4.8 Explore an export (H)

| ID | Requirement |
|---|---|
| FR-H1 | **Explore in Catalyst** on a Ready export job sends the job's file from the OpenELIS server to the Gateway (no download, no upload by the user) and opens a review: file name, report type, period, row and column counts, ordered columns with suggested types (Text, Number, Date), and the first 25 rows. |
| FR-H2 | Types are editable. Identifiers with leading zeros and mixed results such as `<20` stay Text. Blank cells and repeated rows are kept as they are. |
| FR-H3 | **Save as Dataset** is explicit; Cancel saves nothing. The saved Dataset is an Imported export (FR-C6). |
| FR-H4 | **Run and explore** on a saved export report asks for a period (with the export's own date validation), queues the export, and opens the review automatically when the job is Ready. If the user leaves, the Ready job's row shows Explore in Catalyst as usual. |
| FR-H5 | An Imported export Dataset contains identifying columns only if the user who ran the export had identifying-data access at that time, as the export already enforces. |

### 4.9 Saved work, sharing and lifecycle (I)

| ID | Requirement |
|---|---|
| FR-I1 | Saved work lists three stacked sections, **Datasets**, **Charts and tables**, **Dashboards**, each a `DataTable` with name, owner, sharing, last refreshed, and actions. One search box and filters (Type, Owner: Mine or Shared with the lab, Show archived) apply to all three. No in-page tabs. |
| FR-I2 | Sharing has two levels: **Only me** (default) and **Shared with the lab** (needs `catalyst:share`). Shared items are visible to every user with `catalyst:use`. |
| FR-I3 | A shared Dataset, chart or dashboard always runs under the **viewer's** access. A viewer with fewer lab units sees fewer rows; identifying columns the viewer cannot see show as "Withheld". The item says "Results are limited to what you can see" when that happens. |
| FR-I4 | Imported export Datasets, and charts built only from them, can be **Only me** only, because their rows were fixed under the exporter's access. The share control is disabled with that reason. |
| FR-I5 | Only the owner (or a user with `catalyst:configure`) edits, renames, shares, unshares or archives an item. Others can **Duplicate** a shared item into their own work. |
| FR-I6 | Items are **archived, never deleted**. Archived items disappear from lists unless Show archived is on, stop refreshing, and are removed from Home tiles and dashboards (dashboards show "A chart on this dashboard was archived"). **Restore** brings them back. Archiving a Dataset that charts use lists those charts and asks to confirm. |
| FR-I7 | When a user is deactivated, their shared items remain usable. A user with `catalyst:configure` can **Change owner** on any item from Saved work. |

### 4.10 Administration (J)

| ID | Requirement |
|---|---|
| FR-J1 | Catalyst settings (`/MasterListsPage/catalyst`, Settings surface page type) has **Enable Catalyst** (Toggle, off by default). Turning it off hides all entry points (FR-A1) and keeps saved work. |
| FR-J2 | **Connection:** Gateway address, credential (selected from External Connections), and **Check connection**, which shows Gateway, model service and data source status as `Tag`s (Connected green, Unreachable red, Not configured gray) with the last check time. |
| FR-J3 | **Model:** model profile (`Select` from the profiles the Gateway lists) and where it runs (Local server, Central server, External cloud service). Choosing External cloud service needs a confirmation that questions and data structure leave the lab, and turns on the composer warning (FR-B2). |
| FR-J4 | **Data source:** the source this lab's Catalyst reads (OQ-1), with its freshness. **Superset publication:** Toggle (off) and Superset address. |
| FR-J5 | **Limits** (each with its default): query time limit (60 s), rows shown on screen (10,000), rows saved per Dataset (100,000), rows per CSV download (100,000), automatic refresh interval (24 h), charts per dashboard (12), active runs per user (2). |
| FR-J6 | Every settings change is saved with Save and Cancel, validated inline, and recorded in the audit trail with old and new values. |

### 4.11 Safety, limits and audit (K)

| ID | Requirement |
|---|---|
| FR-K1 | Every run is read-only. A query that tries to change data is refused by the data source and reported as "Catalyst can only read data". |
| FR-K2 | A run never returns rows from lab units outside the user's lab-unit roles, or identifying columns without identifying-data access. This is enforced where the query runs, not by instructions to the model or by hiding columns in the browser. |
| FR-K3 | QC samples, controls and blanks are left out unless the question asks for QC (D-099). The description says "QC samples left out" when that applies. |
| FR-K4 | A run over the time limit stops and says "This took longer than 60 seconds. Try a shorter period or fewer groups." A user over the active-run limit sees "You already have 2 questions running" with the running ones listed. |
| FR-K5 | The audit trail records, with user and time: each run (source, query, bound context, row count, outcome), each CSV download, each share and unshare, each publication, archive and restore, change of owner, and settings changes. The free text of questions is not written to the audit trail; it stays in the user's session history. |
| FR-K6 | **Report a problem** on any result sends the turn (question, description, query, outcome, user comment) to the Catalyst feedback log visible to administrators, without result rows. |

---

## 5. Information and Data

| Information | Held by | Notes |
|---|---|---|
| Session, turn (question, clarification, candidate description, query versions, outcome) | Catalyst Gateway | Per user; resumable |
| Dataset version (origin, query or import provenance, source, run time, columns, rows) | Catalyst Gateway | Immutable; archived flag |
| Chart version (type, settings, Dataset version) | Catalyst Gateway | Immutable |
| Dashboard version (charts, widths, order) | Catalyst Gateway | Immutable |
| Sharing level and owner of each item | Catalyst Gateway, set through OpenELIS | Only me / Shared with the lab |
| Home tile pins (user, chart, position, "for everyone") | OpenELIS | New user preference data |
| Side panel open state and width, Advanced mode | OpenELIS | User preferences on the server, never browser storage |
| Catalyst settings | OpenELIS | Section 4.10 |
| User scope sent with each call | OpenELIS (derived) | System user ID, lab-unit roles, identifying-data access, language, context |
| Audit entries | OpenELIS audit trail | Section 4.11 |
| Export job file and settings | OpenELIS (Custom Data Export) | Read for FR-H1 |

No new clinical data is created. Lab-unit roles, users, export jobs and saved export reports already exist.

---

## 6. Access: nominated privileges

Codes follow the #3443 `category:action` pattern. A new `catalyst` category shows in the **Reports** display group (Users and Roles Appendix A), except `catalyst:configure`, which is administrative. Default grants name the privilege a role must already hold. Until #3443 merges, `catalyst:use` maps to Reports module access and `catalyst:configure` to Global Administrator.

| Capability | Privilege | Group | Default grant on upgrade |
|---|---|---|---|
| See Reports › Catalyst and the side panel; ask, run, save, chart, build dashboards, pin to own Home, download CSV | **NEW** `catalyst:use` | Reports | Roles with `report:run` (nothing is visible until Catalyst is enabled) |
| Share with the lab; Pin for everyone | **NEW** `catalyst:share` | Reports | Roles with `report:run` |
| Advanced mode: see and edit the query, run an edited query | **NEW** `catalyst:edit_query` | Reports | None (granted by an administrator) |
| Publish a dashboard to Superset | **NEW** `catalyst:publish` | Reports | None |
| See identifying patient columns in results | `report:identifying_data` (nominated by Custom Data Export v1.6; shared, not Catalyst-only) | Reports | As set by Custom Data Export v1.6 |
| Catalyst settings; change owner or archive anyone's item; read the feedback log | **NEW** `catalyst:configure` | Administration | Roles with `system:configure` |

What a user without access sees: no menu item, no header action, no Explore in Catalyst action, no Add a chart on Home. A direct link shows "You don't have access to Catalyst. Ask your administrator." Share, Advanced mode and Publish are hidden for users without those privileges.

Every check is made on the OpenELIS server and repeated by the Gateway against the scope it is sent.

---

## 7. Localization

All strings below need English fallbacks and French and Spanish entries before release. Model-generated text (descriptions, clarifications, reasons) is requested in the user's interface language (FR-B15).

| Key | English fallback | Context |
|---|---|---|
| `nav.reports.catalyst` | Catalyst | Reports menu parent |
| `nav.reports.catalyst.ask` | Ask a question | Menu, breadcrumb, page title |
| `nav.reports.catalyst.saved` | Saved work | Menu, breadcrumb, page title |
| `nav.admin.catalyst` | Catalyst | Admin sidebar, breadcrumb |
| `header.catalyst.open` | Ask Catalyst | Header action tooltip |
| `label.catalyst.source.live` | OpenELIS live data | Source line |
| `label.catalyst.source.fhir` | FHIR analytics, refreshed {time} | Source line |
| `message.catalyst.disabled` | Catalyst is not enabled in this laboratory. | Disabled route |
| `message.catalyst.noAccess` | You don't have access to Catalyst. Ask your administrator. | Direct link without privilege |
| `message.catalyst.unreachable` | Catalyst can't be reached right now. Your saved work is safe. | Gateway down |
| `button.catalyst.tryAgain` | Try again | Retry |
| `heading.catalyst.ask.empty` | What would you like to find out? | Empty Ask page |
| `label.catalyst.question` | Your question | Composer |
| `label.catalyst.followUp` | Ask a follow-up | Composer after a result |
| `label.catalyst.answer` | Your answer | Composer after a clarification |
| `helper.catalyst.noIdentifiers` | Don't type patient names or ID numbers. To ask about one patient, open their record and use Ask Catalyst. | Composer helper |
| `warning.catalyst.externalModel` | Questions are sent to an external service. | Composer, cloud model |
| `link.catalyst.dataAvailable` | What data is available? | Schema panel link |
| `heading.catalyst.dataAvailable` | Data you can ask about | Schema panel title |
| `button.catalyst.continue` | Continue | Prepare candidate |
| `status.catalyst.preparing` | Preparing your question | Loading |
| `button.catalyst.cancel` | Cancel | Cancel preparing or running |
| `label.catalyst.willCount` | What will be counted | Description heading |
| `button.catalyst.showQuery` | Show query | Reveal query |
| `button.catalyst.hideQuery` | Hide query | Hide query |
| `button.catalyst.getResults` | Get results | Run |
| `status.catalyst.running` | Getting results ({seconds} s) | Loading |
| `message.catalyst.cantAnswer` | Catalyst can't answer this: {reason} | Unsupported |
| `advice.catalyst.noDateLimit` | No date limit: this looks at every result since {year}. | Advice |
| `advice.catalyst.qcIncluded` | This includes QC samples. | Advice |
| `label.catalyst.qcExcluded` | QC samples left out | Description note |
| `label.catalyst.rowCount` | {count} rows | Result |
| `message.catalyst.rowCap` | Showing {shown} of {total} rows. Save as Dataset to keep them all, or narrow the question. | Large result |
| `button.catalyst.saveDataset` | Save as Dataset | Result action |
| `button.catalyst.downloadCsv` | Download CSV | Result and Dataset action |
| `button.catalyst.editQuery` | Edit query | Failure action |
| `label.catalyst.advancedMode` | Advanced mode | Header toggle |
| `message.catalyst.outOfDate` | Out of date: the query changed. | Edited query |
| `label.catalyst.turnSummary` | Question {n}: {summary} | Collapsed turn |
| `button.catalyst.newSession` | New session | Ask page |
| `heading.catalyst.recent` | Recent questions | Ask page |
| `message.catalyst.readOnly` | Catalyst can only read data. | Write refused |
| `message.catalyst.timeout` | This took longer than {seconds} seconds. Try a shorter period or fewer groups. | Time limit |
| `message.catalyst.tooManyRuns` | You already have {count} questions running. | Active-run limit |
| `button.catalyst.reportProblem` | Report a problem | Feedback |
| `label.catalyst.datasetName` | Dataset name | Save dialog |
| `label.catalyst.description` | Description (optional) | Save dialogs |
| `label.catalyst.origin.question` | Question | Dataset origin |
| `label.catalyst.origin.import` | Imported export | Dataset origin |
| `label.catalyst.resultsAsOf` | Results as of {time} | Dataset, chart |
| `button.catalyst.refresh` | Refresh | Dataset, chart, tile |
| `heading.catalyst.versions` | Versions | Dataset |
| `button.catalyst.startFrom` | Start from this question | Dataset |
| `button.catalyst.runExportAgain` | Run export again | Imported Dataset |
| `button.catalyst.createChart` | Create chart or table | Dataset |
| `label.catalyst.chart.table` | Table | Chart type |
| `label.catalyst.chart.single` | Single value | Chart type |
| `label.catalyst.chart.bar` | Bar | Chart type |
| `label.catalyst.chart.line` | Line (over time) | Chart type |
| `label.catalyst.chart.proportion` | Proportion bar | Chart type |
| `label.catalyst.chart.show` | Show | Chart editor |
| `label.catalyst.chart.count` | Number of records | Show option |
| `label.catalyst.chart.total` | Total of {column} | Show option |
| `label.catalyst.chart.average` | Average of {column} | Show option |
| `label.catalyst.chart.forEach` | For each | Chart editor |
| `label.catalyst.chart.allRecords` | All records | For each option |
| `label.catalyst.chart.overTime` | Over time | Chart editor |
| `label.catalyst.chart.splitBy` | Split by | Chart editor |
| `label.catalyst.chart.noValues` | No values | Blank group |
| `label.catalyst.chart.threshold` | Threshold | Single value |
| `button.catalyst.newDashboard` | New dashboard | Saved work |
| `label.catalyst.width.full` | Full width | Dashboard |
| `label.catalyst.width.half` | Half width | Dashboard |
| `label.catalyst.width.third` | Third width | Dashboard |
| `button.catalyst.moveUp` | Move up | Dashboard |
| `button.catalyst.moveDown` | Move down | Dashboard |
| `button.catalyst.refreshAll` | Refresh all | Dashboard |
| `button.catalyst.addToHome` | Add to Home | Chart, dashboard |
| `button.catalyst.pinForEveryone` | Pin for everyone | Chart |
| `button.catalyst.unpin` | Unpin | Home tile |
| `label.catalyst.tile.lab` | Lab | Lab-wide tile tag |
| `message.catalyst.tile.couldntRefresh` | Couldn't refresh | Tile |
| `button.catalyst.publish` | Publish to Superset | Dashboard |
| `message.catalyst.publish.overwrite` | Changes made in Superset are replaced the next time you publish. | Publish dialog |
| `button.catalyst.print` | Print or save as PDF | Dashboard |
| `heading.catalyst.panel` | Ask Catalyst | Side panel |
| `label.catalyst.context.none` | No context: questions cover the whole lab | Side panel |
| `label.catalyst.context.patient` | Patient | Context tag |
| `label.catalyst.context.order` | Order {labNo} | Context tag |
| `label.catalyst.context.test` | Test {name} | Context tag |
| `label.catalyst.context.labUnit` | Lab unit {name} | Context tag |
| `button.catalyst.openFull` | Open full view | Side panel |
| `button.catalyst.explore` | Explore in Catalyst | Export job, review step |
| `button.catalyst.runAndExplore` | Run and explore | Saved export report |
| `heading.catalyst.importReview` | Review the export | Import review |
| `label.catalyst.type.text` | Text | Column type |
| `label.catalyst.type.number` | Number | Column type |
| `label.catalyst.type.date` | Date | Column type |
| `heading.catalyst.datasets` | Datasets | Saved work |
| `heading.catalyst.charts` | Charts and tables | Saved work |
| `heading.catalyst.dashboards` | Dashboards | Saved work |
| `label.catalyst.sharing.me` | Only me | Sharing |
| `label.catalyst.sharing.lab` | Shared with the lab | Sharing |
| `message.catalyst.sharing.importOnly` | Imported exports can't be shared because their rows were fixed under the exporter's access. | Disabled share |
| `message.catalyst.limitedResults` | Results are limited to what you can see. | Viewer scope |
| `label.catalyst.withheld` | Withheld | Identifying column |
| `button.catalyst.duplicate` | Duplicate | Shared item |
| `button.catalyst.archive` | Archive | Item |
| `button.catalyst.restore` | Restore | Archived item |
| `label.catalyst.showArchived` | Show archived | Filter |
| `button.catalyst.changeOwner` | Change owner | Admin action |
| `label.admin.catalyst.enable` | Enable Catalyst | Settings |
| `label.admin.catalyst.gateway` | Gateway address | Settings |
| `label.admin.catalyst.credential` | Credential | Settings |
| `button.admin.catalyst.check` | Check connection | Settings |
| `label.admin.catalyst.profile` | Model profile | Settings |
| `label.admin.catalyst.runsOn` | Where the model runs | Settings |
| `label.admin.catalyst.runsOn.local` | Local server | Settings |
| `label.admin.catalyst.runsOn.central` | Central server | Settings |
| `label.admin.catalyst.runsOn.cloud` | External cloud service | Settings |
| `label.admin.catalyst.source` | Data source | Settings |
| `label.admin.catalyst.superset` | Superset publication | Settings |
| `heading.admin.catalyst.limits` | Limits | Settings |
| `status.catalyst.connected` | Connected | Status tag |
| `status.catalyst.unreachable` | Unreachable | Status tag |
| `status.catalyst.notConfigured` | Not configured | Status tag |
| `privilege.catalyst.use` | Use Catalyst | Role builder |
| `privilege.catalyst.share` | Share Catalyst work with the lab | Role builder |
| `privilege.catalyst.editQuery` | See and edit Catalyst queries | Role builder |
| `privilege.catalyst.publish` | Publish Catalyst dashboards to Superset | Role builder |
| `privilege.catalyst.configure` | Configure Catalyst | Role builder |

---

## 8. Acceptance Criteria

| ID | Criterion |
|---|---|
| AC-1 | With Catalyst disabled, a user with `catalyst:use` sees no Catalyst menu item, header action, Explore in Catalyst action or Add a chart tile action; `/reports/catalyst` shows the disabled message. |
| AC-2 | A user without `catalyst:use` sees none of the entry points with Catalyst enabled; a direct link shows the no-access message. |
| AC-3 | Continue on a question never executes a query (verified in the Gateway run log) and returns Ready, Needs clarification or Can't answer. |
| AC-4 | A Ready candidate shows a plain-language description naming the period, filters and grouping before Get results is available. |
| AC-5 | A user with lab-unit roles for Virology only, asking for results by lab unit, receives rows for Virology only; the same saved Dataset opened by a user with Virology and Hematology shows both. |
| AC-6 | A user without `report:identifying_data` never receives patient name, date of birth, national ID, phone or address values, whether by question, edited query, shared Dataset, side panel or imported export; shared items show "Withheld". |
| AC-7 | An edited query containing an UPDATE is refused with "Catalyst can only read data" and changes nothing. |
| AC-8 | A question about result counts leaves QC samples out and says so; a question that asks for QC includes them. |
| AC-9 | A query running past the time limit stops and shows the time-limit message; the user can edit and retry without losing the question. |
| AC-10 | Save as Dataset, then Refresh, keeps both versions; the earlier version's rows are unchanged. |
| AC-11 | A bar chart of an imported export with an accession repeated twice counts it twice; a group whose number column is all blank shows "No values". |
| AC-12 | A dashboard with three charts refreshes them one at a time; a failed chart shows Try again while the others show new "As of" times. |
| AC-13 | A pinned chart appears on Home after the existing tiles and below the Attention feed, with its "As of" time; Home renders before tiles finish refreshing. |
| AC-14 | From an order page, Ask Catalyst shows an Order tag; the Gateway request contains the order ID as a bound value and the text sent to Med Agent Hub does not contain the lab number. |
| AC-15 | Explore in Catalyst on a Ready export opens the review without any file download in the browser; Cancel saves nothing; Save creates an Imported export Dataset whose share control is disabled. |
| AC-16 | Archiving a Dataset used by two charts lists both and, once confirmed, removes them from dashboards and Home with the archived notice; Restore brings all back. No delete action exists. |
| AC-17 | Every run, download, share, publish, archive, restore, change of owner and settings change appears in the audit trail with user and time; question text does not. |
| AC-18 | With the interface in French, a French question returns a French description, and menu items, buttons and messages are in French. |
| AC-19 | With the Gateway stopped, Catalyst pages show the unreachable message with Try again, Home tiles keep their last result marked Couldn't refresh, and Custom Data Export, Report Print Queue and order entry work normally. |
| AC-20 | Choosing External cloud service in settings requires confirmation and shows the external-service warning in every composer. |
| AC-21 | Publish to Superset is hidden when publication is off or the user lacks `catalyst:publish`; a publication shows Sent, then Imported or Failed with the reason. |
| AC-22 | Every Catalyst screen is usable by keyboard alone, charts offer a data table view, and no status relies on color alone. |

---

## 9. Dependencies

| Dependency | Needed for | State |
|---|---|---|
| Catalyst Gateway service contract for OpenELIS (versioned): sessions, turns, Continue and Get results, cancel, Datasets, charts, dashboards, chart data, CSV import from a server, archive, health; every call accepts user scope and language | All of section 4 | Not built. The Gateway has a Dashboard Builder API for its own UI (`docs/contracts/dashboard-builder-api.md`) |
| Scope enforcement at the source (lab units, identifying columns, QC exclusion) | FR-K2, FR-K3, FR-I3 | Not built; listed as later work in Catalyst |
| Plain-language description of each candidate | FR-B6 | Not built; needs Hub prompt and Gateway output field |
| Bound context values | FR-G3 | Not built |
| Chart data endpoint (aggregated series) so OpenELIS draws charts | FR-D5, FR-E, FR-F | Not built; Superset renders today |
| Answers in the user's language | FR-B15 | Not verified with current models |
| Production data source (OQ-1) | FR-A7, FR-J4 | Open decision |
| Users and Roles role builder (#3443) | Section 6 | Open PR; fallback mapping in section 6 |
| Report Print Queue export rows (`/ReportPrintQueue?type=export`) | FR-A4, FR-H1 | Spec only (OGC-1031); until it ships, the action appears on the Custom Data Export queue view |
| Custom Data Export passes acceptance (v1.6) | Section 4.8 | In Acceptance with open defects |
| Carbon Charts in the OpenELIS front end | FR-D5 | Verify; add `@carbon/charts-react` if absent |
| Packaging the Gateway, Hub and model in OpenELIS distributions | Deployment | Not started |

Feature flag: the Enable Catalyst setting (FR-J1) is the flag; it defaults off in every distribution.

---

## 10. Open Questions

| ID | Question | Notes |
|---|---|---|
| OQ-1 | Which data source does production Catalyst read: the live database through a scoped reporting view layer, FHIR analytics (Data Pipes and Spark), or either per deployment? | Comparison in the gap analysis section 6. The OpenELIS screens do not change. |
| OQ-2 | Should `catalyst:share` be granted by default to every role with `report:run`, or only to supervisors? | Shared items run under the viewer's access, so the risk is clutter, not exposure. |
| OQ-3 | Should a lab be able to turn the side panel off while keeping the Reports pages? | Default: one switch for all of Catalyst. |
| OQ-4 | Minimum model host for an acceptable answer time at a district lab | Piotr to measure with the default profile |

---

## 11. Decisions

Provisional; register in the decision log with the next free IDs (see `catalyst-decision-log-additions.md`).

| Local ID | Decision |
|---|---|
| CAT-1 | Catalyst is an optional OpenELIS module, off by default, used through OpenELIS screens; the Catalyst Gateway is a back-end service and Catalyst's own interface is not shipped in OpenELIS (Casey, 2026-10-16). |
| CAT-2 | OpenELIS owns sign-in, privileges, audit and translation for Catalyst; the Gateway enforces the user's scope where queries run; model instructions and hidden columns are never the control. |
| CAT-3 | Saved charts and dashboards render in OpenELIS; Superset publication is optional and one-way (Casey, 2026-10-16). |
| CAT-4 | Entry points: Reports › Catalyst, Explore in Catalyst on exports, a context side panel on every page, Home tiles (Casey, 2026-10-16). |
| CAT-5 | Shared Catalyst work always runs under the viewer's access; imported export Datasets cannot be shared. |
| CAT-6 | Page context reaches Catalyst as bound values, never as text in the model prompt. |
| CAT-7 | Catalyst work is archived, never deleted (MUST D). |
| CAT-8 | Catalyst does not replace Custom Data Export, its presets (D-097) or fixed reports; OpenELIS reporting works with Catalyst off (amends D-023: Catalyst exists, and near-term specs still stand alone). |

---

## 12. Docs Impact

No Catalyst page exists in the manual. New pages at Acceptance (via the `openelis-user-manual` skill): Ask a question, Saved work, Dashboards and Home tiles, Ask Catalyst panel, Catalyst settings. The Custom Data Export and Report Print Queue pages gain a short section on Explore in Catalyst.

---

## 13. Out of Scope

- Scheduled runs and delivery by email or SMS (to follow Result Delivery's foundation, D-222).
- Replacing Jasper reports or Custom Data Export presets.
- One question changing several Datasets, charts and dashboards at once; shared dashboard filters (Catalyst follow-on A).
- Metabase or Evidence renderers (Catalyst follow-ons B and C); maps; drill-down and cross-filtering between charts.
- Cross-lab or national views inside OpenELIS (D-041).
- Editing in Superset and syncing back.
- Catalyst's OpenMRS integration and its standalone interface, which continue outside OpenELIS.
- Uploading arbitrary CSV files from a user's computer into Catalyst through OpenELIS (only OpenELIS export jobs are imported).
