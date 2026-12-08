# Admin Page Audit: Ranked List

**Date:** 2026-10-12
**Checked against:** `DIGI-UW/OpenELIS-Global-2` `develop` at `df503f65` (2026-10-11), code only (no running instance), measured against the Admin Redesign FRS v1.0 standard (Part B) and register (§9).
**Scope:** every admin page except the reference implementations (Locations & Organizations, Test Catalog), pages already specified in the admin FRS (Configuration, Menu Configuration, Report Management), and the settings pages that merge into Configuration.
**Detail:** `admin-audit/people.md`, `admin-audit/reference-data.md`, `admin-audit/lab-setup.md`, `admin-audit/integrations.md` (file:line evidence for every claim).

Grades: **Needs rethink** (what the page does or how it works should be redesigned), **Consistency pass** (keep it, apply named admin-standard rules), **Retire / merge**, **Recent** (reworked since August; skip).

## 1. Needs rethink, ranked

Ranked by harm today (data loss, wrong results, security) times how often admins use it.

| # | Page(s) | Size | Why it ranks here |
|---|---|---|---|
| 1 | **Users and Roles** (`userManagement`, `userEdit`; Roles planned) | L, backend | Deactivate on the list has no confirmation and hard-deletes the login and every role grant (only the `system_user` row is soft-deactivated). Filters run after the page is read, so filtered lists and counts are wrong; "Only Administrator" matches only the reserved `admin` login. The 1,602-line editor hard-codes role IDs, rejects accented names (é, ç) and hides the server's error reasons. No role administration exists; PR #3443 (OGC-384) adds one but is unmerged, conflicted and breaks the admin standard. Weekly use. **Decide #3443's fate before designing.** |
| 2 | **Notifications** (Test Notifications + Notification Triggers, plus the email / SMS / WhatsApp channels now in External Connections and the sender in Application Properties) | L, backend | Two separate engines. Every Test Notifications message carries a literal "someAddress" where the result link should be, and nothing is logged. Notification Triggers has no sidebar entry, tabs inside tabs, only 2 of 5 event templates editable, raw event codes as names, a "coming soon" per-lab-unit stub, and help text that is wrong about templates. Setup is spread over four pages. Proposal: one Notifications area with Channels, Rules, Templates and Sent Messages. |
| 3 | **Connections** (External Connections + Result Reporting) | M | External Connections is in practice the registry of outbound endpoints and channels, but the code uses only the first row of a type although the UI lets you add several; stored passwords are sent to the browser; Certificate auth saves without a certificate; Save always reports success. Result Reporting is a second, hard-coded registry of three outbound feeds whose URL check rejects its own example. Proposal: one Connections list (type B), Result Reporting folded in. Sequence with #2 (channels). |
| 4 | **Dictionary** | M | Now the shared store behind select-list options, acceptance checklist items and container types, but still the legacy Add / Modify / Deactivate bar over checkbox rows, modal edit, raw Y/N, no category or Status filter, no per-language names, no in-use warning, and an error path that likely returns a generic 500. Should absorb "Rename existing result list options" from the legacy hub. |
| 5 | **Test Rules** (Reflex Rules + Calculated Values) | L, backend | Every rule renders as a full open form on one long page: no list, search or summary. Every failed reflex save says "Duplicate Calculation Name or Error while saving"; Calculated Values validates formulas with client-side `eval()`. The gallery already has `test-rules-mvp-frs.md` merging both; it needs re-basing on develop and the standard, not a new design. |
| 6 | **Test Management legacy hub retirement** | M | 6 of its 13 tiles are the new Test Catalog. The other 7 need homes: Methods and Units of Measure as Test Catalog children (Units of Measure has no active flag: schema change); Test Activation and Orderability as batch actions on the Tests list; panel display order as a Panel editor section; result list option renames into Dictionary; "add one option to many tests" needs a decision; View Test Catalog retires once Import Catalog exports. Environmental Compliance Standards needs its sidebar entry before the hub goes. |
| 7 | **Lab Number Format** | S/M | Lab numbering is set on four pages (this, Site Information / Configuration, Label Presets, Order Entry). The "Use prefix" switch is stored but ignored by the generator; the preview is not the real next number. A format change is reversible (each format keeps its own counter) but makes old numbers and pre-printed labels fail validation, which the page never says. The D-082 / D-088 `{labNo}-{n}` formatter does not exist on develop yet. |
| 8 | **Translations** (with Languages) | M | OpenELIS has three text layers: interface files (Transifex), deployment override files, and database names. The Translations page edits only the last, and its rows show a numeric ID and "panel name" instead of which test or panel. Adding a language on Languages adds no interface text unless a bundle ships, and the page doesn't say so. When D-160 (report text from the interface catalogue) lands, admins still have no view of override files. |
| 9 | **Notify Users** | S | Sends to one user at a time, says "Submit", reports success when the send failed, sends typed text as a user ID if no suggestion is picked, links to `http://localhost`. The register says "Conforms"; it doesn't. |
| 10 | **Admin home** | S | Already specified (AF-8 to AF-10); listed so it isn't forgotten. |

## 2. Consistency pass (keep the page, apply the standard)

| Page | Main gaps |
|---|---|
| Providers | Legacy action bar and modals (modal closes before save returns, losing input on failure); accented, apostrophe and hyphenated names rejected; raw true/false and title codes in the list. Merging duplicate free-text providers is a separate decision. |
| Sample Acceptance Checklist | Raw HTML table with hard-coded colours; Active as a Select; add row at the bottom; the enforcement level autosaves to MANDATORY (which blocks reception) with no confirmation and has a second editor in Configuration; labels English-only; adding one domain item silently drops the lab-wide items for that domain (bug). Arrived in the SILNAS sync, never reviewed against the standard. |
| Calendar | Holidays hard-deleted although the backend has an active flag; weekend changes autosave; recurring holidays and weekend edits rewrite past turnaround figures. |
| Site Branding | Mixed save model, native browser confirm, wrong breadcrumb parent, dead `colorMode` field. |
| Languages | Trash-can hard delete (L-01, CRITICAL), modal add / edit, "Admin" crumb; must explain it drives the header language switcher. Do with Translations if #8 is picked. |
| FHIR Data Export Status | Raw untranslated status values; Retry fails silently; empty state tells admins to edit `common.properties`. |
| Batch Test Reassignment | Hard-coded English; success toast is "User Information Added Succesfully." |
| Search Index | Blocking rebuild with no duration, last run or progress. |
| Logging | Success toast whatever happens; level not read back; French "On" label is "Le". |
| Database Cleaning | Needs the danger marking and typed confirmation (AS-29, AS-30). |

## 3. Retire or merge

| Page | Into | Blocker |
|---|---|---|
| Test Management (legacy hub) | Test Catalog, Dictionary, batch actions (#6 above) | Homes for 7 leftovers |
| Result Reporting | Connections (#3) | Connections design |
| Stuck analyzer events | Main menu Analyzers › Import Issues (same component) | That main-menu entry was deleted by Liquibase in #4511 (2026-10-02); add it back first |
| Legacy Admin link (JSP) | Nothing: every entry on a standard install has a React page | Four entries are dead links (one live on Haiti installs); the JSP pages are a second write path that bypasses React validation |

## 4. Recent, skipped

Provider Titles (Sept 18), Label Presets (Oct 6), Microbiology Reference (Sept 10, Culture Setups retired Oct 9), Programs, Vector Surveillance, Environmental Compliance Standards.

## 5. Bugs worth filing now, ahead of any redesign

| Severity | Page | Bug |
|---|---|---|
| CRITICAL | Users | List Deactivate hard-deletes the login and all role grants, no confirmation (D-002) |
| CRITICAL | Languages | Trash-can hard delete of a language (L-01) |
| HIGH | Test Notifications | Every message carries "someAddress" instead of the result link |
| HIGH | External Connections | Stored passwords sent to the browser; Save always reports success |
| HIGH | Users, Providers | Accented, apostrophe and hyphenated names rejected (francophone deployments) |
| HIGH | Sample Acceptance Checklist | Adding one domain item drops the lab-wide items for that domain |
| MEDIUM | Lab Number Format | "Use prefix" switch ignored by the generator |
| MEDIUM | Notify Users | Link hard-coded to `http://localhost`; success shown on failure |
| UNVERIFIED | Users, Notify Users, Languages / Translations endpoints | No method-level admin check (`@PreAuthorize`) on `POST /rest/UnifiedSystemUser`, the notification endpoints, `/rest/supportedlocales`, `/rest/localizations`; `ModuleAuthenticationInterceptor` lets unmapped `/rest` paths through. Engineering to confirm |

## 6. Corrections to the admin FRS register (fold in before the gallery PR)

- **O-03 Users:** Redesign, now with Roles (O-11); add the Deactivate data loss to §10 as CRITICAL.
- **O-04 Notify Users:** "Conforms" → Needs rethink.
- **R-06 / R-07:** Calculated Values joins Reflex Rules in the Test Rules redesign (not a consistency pass).
- **R-08:** list the seven leftover children and their homes.
- **R-09 Microbiology Reference:** five sections now (Culture Setups retired by #4646).
- **R-13 Dictionary:** Consistency pass → Needs rethink.
- **C-14 Lab Number Format:** a format change is reversible; the marking sentence should say old numbers and pre-printed labels stop validating, not "cannot be undone".
- **A-01, A-03, A-04, A-05:** become the Connections and Notifications redesigns; A-05's spec is `notifications/referral-out-notification.md`, and `notification-admin.jsx` belongs to A-04.
- **A-02, A-08:** "Conforms" → Consistency pass.
- **X-07:** the Import Issues main-menu entry does not exist on develop; restore it before retiring the admin entry.
- **P-01:** add the domain-item bug, the autosaved enforcement level and its second editor.
- **Gallery:** `system/fhir-publication-settings.jsx` and `system/fhir-outbound-push.jsx` are byte-identical.
- **Strings:** `notification.user.post.save.success` is reused as the save toast on five pages; each needs its own key.
