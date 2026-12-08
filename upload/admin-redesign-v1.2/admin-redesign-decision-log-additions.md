# Decision log additions: Admin Redesign FRS v1.2 (2026-11-30)

Append to `skills/openelis-design/references/decision-log.md`. v1.0 and v1.1 of this file used D-190 to D-202, which the Microbiology decisions took first in the ledger; none of the admin rows were appended. v1.2 renumbers them D-400 to D-412 (old ID + 210) and adds D-413 to D-416. The ledger on `main` ends at D-374 and pending uploads claim up to D-398, so D-400 to D-416 are free; if any is taken by the time this lands, renumber this block and FRS §17 together.

## New rows

| ID | Decision | Why | Applies to | Scope | Status | Source |
|---|---|---|---|---|---|---|
| D-400 | The Admin sidebar has five section headings (Config, Organization, Resources, Automation, Compliance); every admin page keeps `/MasterListsPage/<editorKey>`; no bucket landing pages. IA v2.3 (11 buckets), the Phase 5 Finalization's 12 buckets and the `/admin/<bucket>/<page>` migration are withdrawn, with Finalization F1 to F4, F6, F8, F10, F11, F13 and F15 (F5, F7 in part, F9, F12 and F14 kept) | The approved navigation redesign and the log already chose this; the alternatives were never built; moving every URL breaks every manual page and bookmark | any admin page placement or route | GLOBAL | active | Casey 2026-10-02; Admin Redesign FRS v1.2 AF-1, AF-15 |
| D-401 | The admin home is generated from the same definition as the sidebar, with a search that also searches settings | A curated tile set drifted and misrouted | admin home | FEATURE | active | Admin Redesign FRS v1.2 AF-8 to AF-10 |
| D-402 | Admin breadcrumb: `Home / Admin Management / [group …] / Page`; groups without a route are plain text; section headings are never crumbs; "Admin" variants are defects. Amends D-013 | One shape instead of five | any admin breadcrumb | GLOBAL | active | Admin Redesign FRS v1.2 AF-11 to AF-14 |
| D-403 | Every admin page is one of six types (Settings surface, Record list, Record editor, Operations tool, Structure editor, Monitor) and follows that type's rules plus the shared rules. Replaces the Admin Pattern Library v1.0 and the August archetypes | New pages pick a type instead of inventing a layout | every admin page | GLOBAL | active | Admin Redesign FRS v1.2 §7 |
| D-404 | In admin, a distinct view is a sidebar child with its own route; the same list narrowed is an in-page filter; no Tabs, ContentSwitchers, internal rails or navigation accordions. Refines D-003 | One navigation device per job | any multi-view admin page | GLOBAL | active | Admin Redesign FRS v1.2 AS-4 to AS-6 |
| D-405 | Admin editing: an Edit button opens the row in place, one at a time; Add opens a new row at the top; records with five or more sections open in a routed record editor; no create or edit modals; modals only for destructive or irreversible confirmation, the unsaved guard and in-use deactivation. Amends D-005; makes D-111 active | 17 page specs edit inline and 10 in modals; the shipped reference pages (Locations & Organizations, Test Catalog) are inline or routed | any admin edit or create | GLOBAL | active | Admin Redesign FRS v1.2 AS-16 to AS-18, AS-28 |
| D-406 | Deactivated records are reached through a Status filter (Active, Inactive, All), default Active, kept in the URL. Refines D-002 | One concrete control, as the shipped reference list does | any admin list of deactivatable records | GLOBAL | active | Admin Redesign FRS v1.2 AS-10 |
| D-407 | Admin saving: Save and Cancel in the open row or section, sticky; unsaved-changes guard; value read back; entries kept on failure; no page-level dirty bars; no autosave; structure editors save after a summary | Unread-back saves hid silent failures; mixed save models confused | any admin save | GLOBAL | active | Admin Redesign FRS v1.2 AS-24 to AS-27 |
| D-408 | One danger marking: red stripe plus a plain sentence, only for changes that lose data, lock people out or cannot be undone; saving needs the item's name typed | A marking on everything means nothing; category words do not say what will happen | any admin setting or action | GLOBAL | active | Admin Redesign FRS v1.2 AS-29, AS-30 |
| D-409 | Configuration replaces the property tables, Site Information and Application Properties: Routine view by default with "n of N" and search across all; old pages merge one release later; server-file properties read-only until persisted; secrets never displayed | One place to find any setting, without claiming changes OpenELIS does not keep | settings, Configuration | FEATURE | active | Casey 2026-10-02; Admin Redesign FRS v1.2 §11 |
| D-410 | No Feature Flags page. Module switches are Configuration settings with a "Module switches only" filter; menu visibility stays in Menu Configuration. Supersedes D-020 | A second page for the same booleans recreates two doors | feature flags, Configuration | FEATURE | active | Casey 2026-10-02; Admin Redesign FRS v1.2 CF-14 |
| D-411 | Menu Configuration is one tree editor behind four sidebar children (Main, Billing, Non-Conform, Patient); Study Menu and MenuStatement are removed | Each scope is its own tree with its own save; one implementation instead of five | Menu Configuration | FEATURE | active | Casey 2026-10-02; Admin Redesign FRS v1.2 §12 |
| D-412 | Settings surfaces never page; record lists that can exceed 100 rows page on the server (25, 50, 100) and always say "n of N" | A page boundary hid a whole integration's switch; long catalogs still need paging | admin lists | GLOBAL | active | Admin Redesign FRS v1.2 AS-13 |
| D-413 | Lab-wide delivery settings stay on **Notifications › Delivery Settings** as built in OGC-439; Configuration finds them by search as pointer rows and does not edit them | Shipped and in use; moving them would create two editors for the same values | Configuration, Delivery Settings, report delivery | FEATURE | active | Supersedes D-241; amends D-232's "lab-wide delivery settings live in Configuration"; Casey 2026-11-30; Admin Redesign FRS v1.2 |
| D-414 | Result & Validation Configuration folds into Configuration's Results & validation area with its groups, names and descriptions; its lab-unit overrides become **Validation by Lab Unit**, a record list of their own | One place for settings; overrides are records, not settings | Configuration, Result & Validation Configuration, lab-unit validation overrides | FEATURE | active | Casey 2026-11-30; Admin Redesign FRS v1.2 |
| D-415 | Configuration areas are decided by product, not by a findability test: Language & display is renamed **Language & localization** and takes the address and geographic label block and the phone number format block from Patients; accession number prefix, banner heading, referral threshold, character rules, lab unit at login, training installation and translation override keep their draft areas. Areas move later if support tickets show people look elsewhere | Few administrators are available to test; areas are cheap to move because they are data (N-1) | Configuration areas | FEATURE | active | Casey 2026-11-30; closes Q-1; Admin Redesign FRS v1.2 |
| D-416 | Admin pages are calm by default (AS-39 to AS-50): common case first with counts of what is hidden, a description for every setting, disabled controls say why, nothing typed is lost, no false success, errors persist and say what to do | The 2026-10 audit found overwhelm and silent failure on most legacy pages | every admin page | GLOBAL | active | Casey 2026-11-30; Admin Redesign FRS v1.2 |

## Edits to existing rows

| ID | Edit |
|---|---|
| D-005 | Status: amended by D-405 (5+ section records use the routed record editor, not a modal; no create modals in admin) |
| D-013 | Status: amended by D-402 ("Admin Management" canonical; "Admin" variants are defects) |
| D-020 | Status: superseded by D-410 |
| D-111 | Status: provisional → active (D-405) |
| D-112 | Status: provisional → active (AS-32) |
| D-156 | Applies-to: placement is Config › Report Management, top level (Admin Redesign FRS §13); spec home moves to Admin Redesign FRS §13 |
| D-068 | Amended: the Compliance section holds the Sample Acceptance Checklist; the four non-conformity reporting switches (`NonConformityConfigurationMenu`) are Configuration settings, not a "Non-Conformity Reasons" page |
| D-104 | Narrowed for admin lists by D-111 and D-405: no row overflow menu on admin list rows |
| D-241 | Status: superseded by D-413 (Delivery Settings stays its own page as built) |
| D-232 | Amended by D-413: lab-wide delivery settings live on Notifications › Delivery Settings, not in Configuration |
| D-075 | Unchanged; the read-only lab time zone moves from Site Information to Configuration (CF-5a) |

## Spec registry row

| Feature | Entities | Routes / pages | Shared concepts | Upstream | Downstream | Status | Docs |
|---|---|---|---|---|---|---|---|
| Admin Redesign (standard, register, Configuration, Menu Configuration, Report Management) | `site_information` (all config domains), server properties, `clinlims.menu`, `reportconfiguration.Report`, audit trail | Admin sidebar and home `/MasterListsPage`; `/MasterListsPage/configuration`; `globalMenuManagement`, `billingMenuManagement`, `nonConformityMenuManagement`, `patientMenuManagement`; `/MasterListsPage/reportManagement`; every admin page via the register | Admin page types; admin list, edit, save and danger rules; settings metadata; History panel | OGC-1151 (role filtering); N-2 settings read; N-4 optional properties store; OGC-302; OGC-717/718 | Every admin page spec in the register; Navigation Redesign (admin half superseded); Patient Report FRS (Part B moved) | Draft v1.0, 2026-10-02 | none |

## Skill reference upkeep (flag for the skill owner, not done here)

- `references/admin-ia-inventory.md`: re-sync to Admin Redesign FRS §3.1 and §9 (Locations & Organizations routes, orphans added, Barcode Configuration redirect, Report Management, Configuration).
- `memory/design-addendum.md` (**required in the same pull request that logs D-405 and D-406**, or `/analyze` flags every conforming page): point the standing conventions at D-403 to D-408; replace MUST D's "explicit Show deactivated toggle" with the Status filter (D-406); replace "modals for destructive confirmations or forms with 5+ sections" with D-405's list.
- `references/carbon-anti-patterns.md`: add "Carbon Tabs in an admin page" and "edit or create in a Modal in admin" as findings (D-404, D-405).
