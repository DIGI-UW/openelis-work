# Catalyst and OpenELIS Reporting: Gap Analysis and Integration Plan

**Date:** 2026-10-20
**Author:** Casey Iiams-Hauser (with Claude)
**For:** Casey, Piotr Mankowski, OpenELIS core developers
**Covers:** OGC-70 (Catalyst), OGC-479 / OGC-481 / OGC-483 (Custom Data Export, queue, saved reports), OGC-1031 (Report Print Queue)
**Companion documents:** `catalyst-frs.md` (v2.0), `catalyst-preview.html`, `catalyst-breakdown.md`, `custom-data-export.md` v1.6

---

## 1. Summary

Piotr has built two things, and they meet only through CSV files and FHIR:

1. **Native configurable reporting inside OpenELIS** (Custom Data Export, its queue and shared saved reports). Merged to `develop` on 23 and 24 Sep 2026 as ten PRs (#4304 to #4323). It is in Acceptance and does not pass yet: on testing (3.3.0-SNAPSHOT, 12 Oct) every export returned 0 rows.
2. **Catalyst**, a separate AI reporting application (DIGI-UW/catalyst-ai, demo at catalyst.openelis-global.org). A user asks a question, reviews the SQL the model drafts, runs it, saves the result as a Dataset, builds charts and dashboards, and publishes them to Apache Superset. It is demo-grade: no sign-in of its own, no permissions, and a database reader that can read every table.

Catalyst's own integration spec says the two apps "open independently: no product links, embedded interface, transferred report criteria is proposed." That leaves OpenELIS users with no way in. **Decided 2026-10-16:** Catalyst is used inside OpenELIS. OpenELIS builds the screens in its own Carbon theme and calls Catalyst as a back-end service through the OpenELIS server. OpenELIS owns sign-in, permissions, audit and translation. Charts and dashboards render in OpenELIS; Superset publication becomes optional. Users reach Catalyst from four places: the Reports section, a finished export, a context side panel on any screen, and Home dashboard tiles.

**Still open:** which data source production Catalyst reads (section 6).

---

## 2. What exists today

### 2.1 Native reporting in OpenELIS (`develop`)

| Area | Built |
|---|---|
| Route | `/reports/custom-data-export`. Overview, builder steps, saved list and queue are query-string states of this one route |
| Builder | Report type (Sample & Testing, Referrals, Non-Conformance), then ordered columns, then filters, then review. Sample & Testing has a spreadsheet layout (tests as columns) and a detailed list (one row per result) |
| Jobs | Every export is a background job; the Review step polls and offers Download in place. Lifecycle: Queued, Generating, Ready, Failed, Expired, Cancelled; retry creates a linked job; files kept 7 days; 5 active jobs per user |
| Saved reports | Shared across the whole instance (ratified by Casey on 2 Oct); versioned, update with confirmation, save a copy |
| Limits | Deployment configuration only; no admin screen |
| Access | Reuses existing Reports, patient-data and lab-section access; no new permission keys |
| API | `/rest/reports/data-export/` (report-types, variables, jobs, download, retry, cancel, saved-configs) |
| Also built | Configurable menu with section headings (#4315, now D-064); FHIR replay endpoint for selected samples (#4323) |
| Removed | The Catalyst git submodule and its old spec folder (#4519, 4 Oct) |

**Open acceptance findings** (OGC-479 comments of 27 Sep and 12 Oct; OGC-481; OGC-483):

1. Every export returned 0 rows on testing (12 Oct). Blocker.
2. Orders with no collection date are silently left out of Sample & Testing exports.
3. Test names show in French on an English session.
4. Dates display month first (MM/DD/YYYY), unlike the rest of the app.
5. Several filters say "Not yet connected"; the File name field says "Custom names are not yet connected".
6. The date filter says "dates in UTC" but times are exported in the time typed at entry.
7. Sample Status exports as "Entered " with a trailing space.
8. Fields only respond after their group is expanded.
9. Queue Delete is not connected; Submitted At shows US-format local time.
10. Saved reports: no confirmation on a duplicate name, no limit, no rename.

### 2.2 Catalyst (DIGI-UW/catalyst-ai, `main` at `94742f1`)

| Component | What it does |
|---|---|
| Catalyst Gateway | Python (FastAPI) service. Builds model requests, reads the data source, runs the selected SQL, stores Datasets, Widgets and Dashboards as immutable versions, imports CSV files, writes Superset bundles |
| Catalyst UI | React 19 and Carbon, with its own purple theme. **Explore** (ask, review SQL, Get results) and **Saved work** (Datasets, Charts and tables, Dashboards) |
| Med Agent Hub | Separate service that holds model profiles and runs the writer and optional reviewer models (Gemma, Qwen on CPU). It never sees data or runs SQL |
| Superset | Renders published dashboards. Publication is one-way |
| Validation Harness | Repeatable checks and published evidence (pmanko/clinical-ai-validation-harness) |

The four pathways demonstrated on 16 Sep (openclinai.org/catalyst/reporting-pathways):

| Path | Flow | AI |
|---|---|---|
| 1 | OpenELIS export, then CSV, then Superset upload | No |
| 2 | OpenELIS CSV imported into Catalyst, then Dataset, charts, dashboard | No |
| 3 | Catalyst questions on the OpenELIS PostgreSQL database | Yes |
| 4 | OpenELIS FHIR, then FHIR Data Pipes and Spark, then Catalyst | Yes |

Final owner acceptance (FP-009, FP-010) is open. Production identity, permissions, row-level access and sensitive-data controls are listed as "later work".

---

## 3. Original design (Nov 2025) against what was built

| Original Catalyst FRS v1.0 | Built | v2 decision |
|---|---|---|
| Launcher in the OpenELIS header; side panel with context from the current screen | Standalone app, no links into or out of OpenELIS | **Restore.** Context side panel on any screen, plus Reports entries, export handoff and Home tiles |
| Chat mode and Wizard mode | Turn-based Workbench; the wizard became the native Custom Data Export | Keep the Workbench interaction. The native export builder is the no-AI path |
| Curated safe subset of tables; admin can restrict tables and fields | Model sees every readable table; restricted lists explicitly out of scope | **Open** (section 6). Whichever source is chosen, what a user can see is enforced at the source, never by model instructions |
| SELECT-only; prompt-injection protection | Lint findings are advisory; read-only transaction and database role are the hard stop | Keep advisory lint for the user; require read-only execution and scoped access at the source |
| My Reports in the Reports menu; My Dashboard | Saved work and Superset | Saved work inside OpenELIS; dashboards render in OpenELIS |
| Sharing: personal, lab unit, all users | Not built | Two levels: Only me, or Shared with the lab. Shared items always run with the viewer's own access |
| Scheduling, quiet hours, export endpoints | Not built | Out of scope for v2; will follow Result Delivery |
| Presets migrated from Jasper | Not built | Out of scope. Regulatory formats are Custom Data Export presets (D-097) |
| Role-based access respected | Not built | Nominated privileges (FRS section 9) |
| Multi-language prompts and answers | Not built | Required; i18n is never deferred |
| Audit of every execution, export and share | Trace IDs only | Every run, export, share and publication goes to the OpenELIS audit trail |
| Local, central or cloud model hosting | Hub on CPU; profiles configurable | Keep. Admin chooses the Gateway connection and profile |

---

## 4. The integrated model (decided 2026-10-16)

```
 OpenELIS browser (Carbon, OpenELIS theme, i18n)
   Reports › Catalyst pages · context side panel · Home tiles · "Explore in Catalyst"
                    │  OpenELIS session
                    ▼
 OpenELIS server  ── checks privileges, lab units, identifying-data access; writes audit
                    │  service call carrying user scope
                    ▼
 Catalyst Gateway ── Datasets, charts, dashboards, CSV import, query execution
        │                         │                          │
        ▼                         ▼                          ▼
  Med Agent Hub          Data source (open:            Superset (optional,
  (schema + question     live database, scoped,         publication only)
   only; no rows)        or FHIR analytics)
```

What changes for each party:

- **OpenELIS** gains the Catalyst pages, a header action for the side panel, an "Explore in Catalyst" action on export jobs and saved reports, Home tiles, an admin settings page and nominated privileges. It forwards each request with the user's identity and scope.
- **Catalyst Gateway** becomes headless for OpenELIS. It must accept a user scope on every call and enforce it where it runs SQL. It must also accept a CSV from OpenELIS server to server, and serve chart data for OpenELIS to draw.
- **Catalyst UI** stays for OpenMRS, the public demo and the Harness. It is not shipped inside OpenELIS.
- **Superset** is optional: publication for central or national viewing (fits D-041 and D-050).

---

## 5. Integration work

| # | Work | Owner | Depends on |
|---|---|---|---|
| I-1 | **Pass native export acceptance.** Fix the ten findings in 2.1; v1.6 of the export spec says how | Piotr | none |
| I-2 | **Gateway service contract**, versioned: sessions, turns, Continue and Get results, Datasets, Widgets, Dashboards, CSV import, chart data, health; every call carries user ID, lab units, identifying-data flag and language | Piotr | none |
| I-3 | **Scope enforcement at the source** (section 6): no row outside the user's lab units, no identifying columns without the privilege, QC rows excluded by default (D-099) | Piotr + core | data source decision |
| I-4 | **OpenELIS proxy and privileges**: server endpoints that check the nominated privileges, forward scope, and write audit entries | Core | Users and Roles (#3443) for the role builder; works on today's roles until then |
| I-5 | **OpenELIS pages**: Ask a question, Saved work, Dataset, Chart editor, Dashboard, rebuilt in OpenELIS Carbon with i18n keys | Core front end | I-2 |
| I-6 | **Explore in Catalyst** from a Ready export job and a saved report (server-to-server CSV import with provenance) | Core + Piotr | I-1, I-2, Report Print Queue export rows |
| I-7 | **Context side panel**: header action, context chips from the current page, context passed as bound parameters, never as model text | Core front end | I-5 |
| I-8 | **Home tiles**: pin a saved chart or KPI; "as of" time; refresh | Core front end | I-5 |
| I-9 | **Admin settings**: enable, Gateway connection, model profile, data source, limits, Superset publication, health check | Core | I-2 |
| I-10 | **Translation**: questions and clarifications in the user's language (Hub prompt work), column labels from the localized catalog | Piotr | I-2 |
| I-11 | **Packaging**: Gateway, Hub and model in the distributions; sizing guidance for local CPU, central Ministry of Health server or cloud | Piotr (distros) | I-2 |
| I-12 | **Evidence**: extend the Harness to run the four pathways against an OpenELIS build with scope enforcement | Piotr | I-3 |

Order: I-1 first (the export is the foundation and Path 1 and 2 depend on a correct CSV), then I-2 and I-3, then I-4 to I-9 in user-value slices (`catalyst-breakdown.md`).

---

## 6. Open decision: the production data source

| | Live database, scoped (Path 3) | FHIR analytics (Path 4) |
|---|---|---|
| Freshness | Current | As of the last pipeline refresh |
| Coverage | Everything OpenELIS stores | Only what OpenELIS sends to FHIR (FP-008 not yet proven) |
| Scope enforcement | Needs per-user scoped access in PostgreSQL: row-level security or views filtered by lab unit, identifying columns withheld | Done in the Spark layer; same need, different place |
| Load on the lab server | Queries hit the operational database (timeouts and a read replica recommended) | None on OpenELIS |
| What the model sees | The OpenELIS schema (large, technical names) | Flattened FHIR views (smaller, standard names) |
| Infrastructure | Gateway and Hub only | Plus FHIR store, Data Pipes and Spark at each lab, or central |
| Fits central or national reporting | No (single lab) | Yes, if run on the consolidated FHIR store (D-041) |

**Recommendation for discussion:** design the OpenELIS side to be source-agnostic (the FRS does). Pilot with the live database through a **scoped reporting view layer** that OpenELIS owns and versions, because it needs no new infrastructure at a lab and it is the only path whose coverage is complete today. Revisit FHIR analytics for central deployments once FP-008 is proven. This also answers the original "curated safe subset" requirement without an application allowlist: the view layer is the curated subset, and the model sees all of it.

Questions for Piotr:

1. Can the Gateway accept a user scope per request and apply it at execution (session variables for row-level security, or scope-bound views)?
2. What is the minimum host for an acceptable answer time with the default profile at a district lab?
3. Can Hub prompts accept and answer in French and Spanish with the current models?
4. Are chart data endpoints (aggregated series for a Widget) available, or is Superset the only renderer today?
5. Is the Catalyst UI's Advanced mode (editing SQL) something lab users should have, or analysts only?

---

## 7. Crosscheck against the portfolio

**Verdict:** Proceed with coordination. No active GLOBAL decision is contradicted, but four shared surfaces need coordination before build.

| Decision or spec | Effect on Catalyst v2 |
|---|---|
| D-023 (Catalyst is a future layer; near-term specs stand alone) | Still holds. Custom Data Export, dashboards and reports never depend on Catalyst. Proposed update: Catalyst is now an optional, separately enabled module (decision log additions) |
| D-041, D-050 (cross-lab and national views are external BI over the consolidated FHIR store) | Consistent. In-lab dashboards render in OpenELIS; Superset publication is the optional central path |
| D-064, D-065 (menu sections; one destination per entry; three levels at most) | Catalyst sits under the Reports section: Reports › Catalyst › Ask a question, Saved work |
| D-097 (regulatory exports are Custom Data Export presets) | Catalyst does not replace presets |
| D-099 (QC rows never reach client reports or statistics by default) | **Must apply to Catalyst.** A free SQL query on the live database would include QC rows. The scoped view layer must exclude them unless the user asks for QC |
| D-142, Report Print Queue FR-11.6 (export jobs listed in `/ReportPrintQueue?type=export`) | "Explore in Catalyst" is a row action there, and on the export overview |
| D-002 / MUST D (no hard delete) | Saved work is archived and restorable, never deleted |
| Users and Roles (#3443) | New `catalyst` category, display group Reports; `catalyst:configure` in Administration |
| Result Delivery (D-222) | Any future scheduled Catalyst delivery must use the delivery foundation, not its own sender |
| Home dashboard | Pinned tiles join the existing Home tiles; they must not compete with the Attention feed |
| In-app help viewer (OGC-737) | The original FRS put "Catalyst AI" in the Help menu (OGC-137). The side panel replaces that; Help stays documentation |

---

## 8. Next steps

1. Casey: review this document, the FRS v2.0 and the preview; decide the data source (section 6).
2. Piotr: answer the five questions in section 6; confirm the Gateway contract shape (I-2).
3. Piotr: fix the acceptance findings against Custom Data Export v1.6.
4. After approval: re-parent OGC-479, OGC-481 and OGC-483 (plan in `catalyst-breakdown.md`), and create the Catalyst v2 handoff ticket under OGC-70.
