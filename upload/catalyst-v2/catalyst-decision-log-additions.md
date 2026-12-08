# Staged additions: Catalyst in OpenELIS v2.0 and Custom Data Export v1.6

**Date:** 2026-10-20
**Status:** held. Provisional, pending Casey's review of `catalyst-frs.md` v2.0.
**Numbering:** the FRS uses local IDs CAT-1 to CAT-8. Main carries D-001 to D-249. Pending sets in `upload/` and the project already claim D-250 to D-312 (AMR v3, then Reference Data as Configuration). Give these rows the **next free IDs after the last set that lands**, then update FRS section 11 with the assigned IDs in the same PR.

## 1. Decision log rows

| ID | Decision | Why | Applies to | Scope | Status | Source |
|---|---|---|---|---|---|---|
| CAT-1 | **Catalyst is an optional OpenELIS module, off by default, used through OpenELIS screens**; the Catalyst Gateway is a back-end service and Catalyst's own interface is not shipped in OpenELIS | users need a built-in way in; one theme, one translation catalog | Catalyst, Reports | GLOBAL | provisional | Casey 2026-10-16; Catalyst FRS v2.0 |
| CAT-2 | **OpenELIS owns sign-in, privileges, audit and translation for Catalyst; the Gateway enforces the user's scope where queries run.** Model instructions and hidden columns are never the access control | a free query on lab data must not exceed the user's access | Catalyst, any AI feature over lab data | GLOBAL | provisional | Catalyst FRS v2.0 FR-K2 |
| CAT-3 | **Catalyst charts and dashboards render in OpenELIS**; Superset publication is optional and one-way | in-lab users stay in OpenELIS; central viewing stays outside it (D-041) | Catalyst, dashboards | FEATURE | provisional | Casey 2026-10-16 |
| CAT-4 | **Catalyst entry points:** Reports › Catalyst, Explore in Catalyst on exports, a context side panel on every page, Home tiles | reach users where the question arises | Catalyst, header, Home, Report Print Queue | FEATURE | provisional | Casey 2026-10-16 |
| CAT-5 | **Shared Catalyst work runs under the viewer's access**; imported export Datasets cannot be shared | sharing must never widen access | Catalyst | FEATURE | provisional | Catalyst FRS v2.0 FR-I3, I4 |
| CAT-6 | **Page context reaches an AI model as bound values, never as prompt text** | identifiers must not be sent to the model | Catalyst, any AI feature using page context | GLOBAL | provisional | Catalyst FRS v2.0 FR-G3 |
| CAT-7 | **Catalyst saved work is archived, never deleted** | MUST D; audit links runs to Datasets | Catalyst | FEATURE | provisional | Catalyst FRS v2.0 FR-I6 |
| CAT-8 | **Amends D-023:** Catalyst now exists as an optional module; near-term specs still stand alone and OpenELIS reporting works with Catalyst off | D-023 assumed Catalyst did not exist yet | any spec tempted to defer to Catalyst | GLOBAL | provisional | Catalyst FRS v2.0 |
| CDE-1 | **Every Custom Data Export runs as a background job**; no row estimate and no synchronous path; Review offers Download in place | the build proved the single path; simpler and recoverable | Custom Data Export | FEATURE | provisional | Custom Data Export v1.6 A1 |
| CDE-2 | **Saved export reports are shared across the lab**, with owner shown, Save a copy, and Archive instead of Delete | Casey ruled sharing intended (2 Oct 2026); MUST D | Custom Data Export | FEATURE | active | Casey 2026-10-02; v1.6 A3, B3 |
| CDE-3 | **One identifying-data privilege for all reporting tools** (`report:identifying_data`) | one decision governs identifying data in exports and Catalyst | Custom Data Export, Catalyst | GLOBAL | provisional | v1.6 V-D; Catalyst FRS v2.0 section 6 |
| CDE-4 | **Reporting dates and times are in the laboratory's time zone, labelled, with the offset in CSV timestamps** | the UTC label and local values disagreed in acceptance | exports, Catalyst, any CSV | GLOBAL | provisional | v1.6 C6 |

## 2. spec-registry.md rows (add or replace, match on Feature)

| Feature | Entities touched | Routes / pages | Shared concepts | Upstream deps | Downstream deps | Jira | Docs | Status |
|---|---|---|---|---|---|---|---|---|
| Catalyst in OpenELIS (v2.0) | Catalyst Gateway records (sessions, Datasets, charts, dashboards: held by the Gateway); OpenELIS: Home tile pins, user preferences, Catalyst settings, audit entries; reads export jobs and saved export reports | `/reports/catalyst`, `/reports/catalyst/saved`, `/reports/catalyst/dataset?id=`, `/reports/catalyst/dashboard?id=`, `/MasterListsPage/catalyst`; header action and side panel; Home tiles; Explore in Catalyst on `/ReportPrintQueue?type=export` | viewer-scoped sharing (CAT-5), bound context (CAT-6), QC exclusion (D-099), `report:identifying_data` (CDE-3), lab time zone (CDE-4) | Catalyst Gateway contract and scope enforcement (not built), Users and Roles #3443, Custom Data Export acceptance, Report Print Queue (OGC-1031), data source decision (OQ-1) | Home dashboard (tile area), In-app help (OGC-137 Catalyst tab retired) | OGC-70 | pending | draft (FRS v2.0, 2026-10-20) |
| Custom Data Export & My Report Queue (v1.6) | export job (built), `ReportDefinition` (reused for shared saved reports), Configuration settings (export limits) | `/reports/custom-data-export`; jobs in `/ReportPrintQueue?type=export` | grain families / report types, shared saved reports (CDE-2), background jobs (CDE-1), D-097 presets, D-099 | Report Print Queue (job rows), Admin Redesign Configuration (limits) | Catalyst (Explore in Catalyst), Report Print Queue, environmental and vector exports | OGC-479, OGC-481, OGC-483 | draft page 1707704440 | built on `develop` (Acceptance); spec v1.6 2026-10-20 |

## 3. current-state-gotchas.md

Replace the Catalyst bullet with:

- **Catalyst** exists as a separate application (DIGI-UW/catalyst-ai: Gateway, UI, Med Agent Hub, Superset), demo-grade, with no sign-in or permissions of its own. Nothing of it is in OpenELIS-Global-2 (submodule removed in #4519). The OpenELIS-side design is Catalyst FRS v2.0 (spec only). Native reporting (Custom Data Export) is built and never depends on Catalyst (D-023 as amended by CAT-8).
