# Decision Log Additions: Reference Data as Configuration and Import Review

**Date:** 2026-10-20
**Source:** `reference-data-config-frs.md` v0.7 section 15 (RD-1 to RD-27) and `import-review-frs.md` v0.5
**Held:** do not append until the gallery thread has checked main's highest decision ID.

## Numbering

The IDs below are **provisional**. Main carries D-001 to D-249, with D-250 as the next free ID. The AMR v3 set waiting in `upload/amr-micro-v3/` holds D-250 to D-295.

- If the AMR v3 set lands first, these rows take **D-296 to D-313** as written.
- Otherwise, renumber them from main's next free ID.

When renumbering, update the "Ledger mapping" paragraph in the architecture section 15 and the Coordination section of the Import Review FRS in the same PR.

Only decided or provisional-applied decisions are registered. Open recommendations (RD-1, RD-2, RD-7, RD-18) and confirmations (RD-4, RD-5, RD-9, RD-10) stay in the architecture document until Casey decides them. RD-3, RD-8 and RD-11 are covered by the rows below. RD-6 is superseded. RD-17 is deferred, not decided.

## Rows for `references/decision-log.md`

| ID | Decision | Why | Applies to | Scope | Status | Source |
|---|---|---|---|---|---|---|
| D-296 | **Reference data is configuration:** every configurable table loads from CSV (later a workbook or pack) through one pipeline; Liquibase keeps only system-required rows | one way to set up and update a lab; central management later uses the same path | any new reference data, seed changes | GLOBAL | provisional | Reference Data Architecture 1, 4.6 (RD-1, RD-16) |
| D-297 | **Every FRS that adds reference data declares its import area** (columns, matching identifier, Replace scope, dependencies) | stops new lists that only a developer can load | every FRS that adds a list or catalog | GLOBAL | active | Reference Data Architecture 4.13 (RD-19) |
| D-298 | **Central sources explain, don't lock:** a centrally sourced field edited locally is explained and a central update asks before overwriting it; locking only when a pack declares it | lab leads must be able to fix a local problem today | packs, registry, subscription | GLOBAL | provisional | Reference Data Architecture 4.4, 4.7 (RD-3, RD-12) |
| D-299 | **One Import Review component** on each area's own page (`importReview` keys), with a central page only for the workbook and packs | a lab learns one screen; areas keep their own pages | every import page | GLOBAL | provisional | Reference Data Architecture 4.9 (RD-15); Admin Redesign AS-36 exception |
| D-300 | **Preview is a promise:** Apply writes exactly what the preview showed; a record changed after the preview in a field the row writes waits in Changed since preview, and the rest applies | a preview the user cannot trust is worse than none | every import | GLOBAL | active | Import Review BR-1, FR-H3 (RD-20) |
| D-301 | **Apply what is ready:** unanswered questions never block Apply; those rows wait and can be answered later from the run | one hard question must not hold up 1,800 good rows | every import | GLOBAL | active | Import Review FR-C8 |
| D-302 | **Undo a whole import run**, first on Organizations; a later import does not block it; values changed later are shown with Keep the later value preselected | a bad file should cost minutes, not a day of repairs | every import | GLOBAL | active | Import Review section J (RD-11, RD-13, RD-21) |
| D-303 | **`(clear)` keyword** (translated) empties an optional field through import; a blank cell always means unchanged | blank cells were silently wiping values | every import area | GLOBAL | provisional | Reference Data Architecture R-2 (RD-14) |
| D-304 | **Catalog half of the Import Review is specified in the Import Review FRS** (section O), not a separate FRS | one component, one spec | catalog import | FEATURE | active | RD-22 |
| D-305 | **Mode name "Replace" kept**, with always-visible help, a translator note and the under-a-quarter question | users know the word; the guardrails catch the mistake | import mode | FEATURE | active | RD-23 |
| D-306 | **A unit or result-type change on a test with results is a decision**, not a tick: Create a new version (recommended), a relabel only between equivalent UCUM units, or Skip; unanswered rows wait | results do not store their unit; a relabel would make 90 mg/dL read as 90 mmol/L | catalog import, test editor | GLOBAL | active | Reference Data Architecture 4.11 (RD-24); Import Review FR-O8 |
| D-307 | **Range coverage warning:** an import that leaves an age span or sex without the normal range it had is a warning that must be checked | children's results silently lose their flags | catalog import, range editor | FEATURE | active | Reference Data Architecture 4.10; Import Review FR-O3 |
| D-308 | **Import Review layout:** a Before you apply panel lists everything that needs the user; the review is collapsible sections with one Show filter; no outcome tiles, no in-page tabs; warnings are checked where they are shown | the user must see what is theirs to do; the page must not grow with the file (D-003 holds) | Import Review, any long review screen | FEATURE | active | Import Review FR-B3, FR-B4, FR-G5 (RD-25) |
| D-309 | **Discard this preview** ends an open preview without applying; the run is kept as Discarded | stale open previews block and confuse other admins | every import | FEATURE | active | Import Review FR-H7 (RD-26) |
| D-310 | **Change control before Apply is out of this pass**; run history keeps who applied what and when | too heavy for site leads now (Casey, 19 Oct) | imports | FEATURE | active | RD-17; D-112 holds |
| D-311 | **Amends D-108:** Replace scope is decided **per record**. A record with several organization types is in scope only when the file has rows of every type. An OpenELIS export's `#` filter line limits scope to the filters it records. System-required records are never in scope | re-importing a referral-lab export would have deactivated 44 referring clinics (OGC-1420) | Locations & Organizations and catalog import | FEATURE | active | Import Review FR-D4; amends D-108 |
| D-312 | **Amends D-109:** a lab can set active status on registry and other central records, kept beside the source's own status | a lab must be able to stop using a facility the registry still lists | registry sync, packs | FEATURE | provisional (lands with the P2 FRS) | Reference Data Architecture 4.7 |
| D-313 | **Backend loads use the same import mechanism as uploads:** start-up, reload API and pack loads create runs through one import service; unattended runs apply what is ready and hold decisions, meaning changes, guarded fields, warnings and in-use deactivations; they deactivate only records with no dependencies; they show in Recent imports (source, user "System") with Undo | one set of rules, checks and history whatever the source; nothing clinical applies unseen | every import source, the configuration loader | GLOBAL | active | Reference Data Architecture 4.14 (RD-27); Import Review FR-K5 |

## Rows for `references/spec-registry.md`

| Feature | Entities touched | Routes / pages | Shared concepts | Upstream deps (→) | Downstream deps (←) | Jira | Docs | Status |
|---|---|---|---|---|---|---|---|---|
| Reference Data as Configuration (architecture and roadmap, v0.7) | every configurable table; `configuration_import_run`, `unresolved_reference`, `reference_alias`; **NEW:** change set, run snapshot, record source, matching identifiers, pack manifest, readiness report | Admin import pages; future Reference Data page | packs and layers, matching identifier vs reporting code (D-107), Preview equals Apply, sense checks, guarded fields, impact check | Liquibase seed (to retire), OGC-1194 catalog loader, L&O identifiers | every FRS that adds reference data (D-297); Catalog Subscription (OGC-1044); distros | OGC-1530 | pending | specced |
| Import Review (v0.5) | `configuration_import_run` (+ type, status incl. Discarded, links), per-run row results and answers, run snapshot, Organization, Test (`orderable`), Result (read) | `/MasterListsPage/locations/import`, `/MasterListsPage/CatalogImport` | Before you apply panel, decision groups, Replace scope per record, Undo, Compare only, `importReview` keys | Locations & Organizations (OGC-1363), catalog import (OGC-1194), Reference Data P1a | L&O v0.7 (FR-F6, F9 replaced), Providers import, P3 domains | OGC-1531 | pending | specced |
