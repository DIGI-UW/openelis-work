# Admin Redesign: Suggested Slicing Guide (v1.2)

**FRS:** `admin-redesign-frs.md` v1.3 (2026-12-01, verified on `develop` `92970fcc`)
**Preview:** `admin-redesign-preview.html` v1.3 (admin home, Configuration as area pages under a sidebar group with every setting's description, Feature switches, Validation by Lab Unit, Menu Configuration, Report Management, Provider Titles as the reference list, and the register entry for every other page)
**Mockup:** `admin-redesign-mockup.jsx`, built at handoff from the preview
**Jira:** one Epic for this guide's slices 1 to 9. Report Management is delivered by slices 5 to 8 of the existing Epic **OGC-1111**; this Epic links to it.

This is a suggestion, not a contract; the developer slices the work. Each slice is one branch and one pull request a reviewer can read in one sitting, shippable on its own, in dependency order. Localization (Reuse/New keys, §15) and the Admin-role gate sit inside each slice. Acceptance criteria are in FRS §19. **Every slice also passes AS-AC-9 (the calm check, FRS §8.11) on each page it touches.**

**What changed in v1.2 (FRS v1.3):** slice 5 builds Configuration as one page per area under a Configuration sidebar group, routine settings first and a Setup settings section below, with search on every area covering all settings; the Areas column and Routine / Setup / All control are gone (D-418). Slice 6 builds Feature switches as a sidebar entry and renames the tag (D-417). Slice 7 keeps Validation by Lab Unit in the sidebar with an off-state and adds the not-enough-signers warning (CF-45, CF-46, D-419), +1 point. **What changed since v1.0:** slice 1 places the pages that shipped since October (Container Types, Macro Library, Modules, Delivery Settings) and the new Validation by Lab Unit entry; the Notifications sub-routes already exist, so slice 4 only removes the tab bar; the findability test is no longer a gate (D-415) and the settings metadata content is written (FRS Appendix B); slice 5 reuses the built Result & Validation components and the 409 stale-save check; slice 7 moves the lab-unit overrides to their own page.

---

## File now, ahead of any slice

These are live defects, not design work. Each needs a filing card first (`qa-file-bug`).

| Defect | Page | Why now |
|---|---|---|
| L-18 CRITICAL | Users | Deactivate hard-deletes the login and every role grant with no confirmation |
| L-01 CRITICAL | Languages | Trash-can hard delete of a language |
| L-19 HIGH | Users, Providers | Accented, apostrophe and hyphenated names rejected |
| L-20 HIGH | Sample Acceptance Checklist | Adding one domain item drops the lab-wide items for that domain |
| L-21 MEDIUM | Notify Users | Success shown on failure; link to `http://localhost` |
| L-22 MEDIUM | Lab Number Format | "Use prefix" switch ignored by the generator |

---

## Handoff ticket

- **Title:** Admin redesign: one sidebar, one calm page standard, and Configuration
- **Type:** Epic (many screens, new settings metadata)
- **Summary:** Group the Admin sidebar under five sections, make every admin page follow one standard that never hides, loses or misreports anything, and put every setting, each with a plain description, on one searchable Configuration page; Menu Configuration becomes one tree editor.
- **Linked:** OGC-1111 (Report Management); OGC-1364 (Result & Validation Configuration, folded in); OGC-439 (Notifications, Delivery Settings); OGC-529 (closed PR #3546, data-driven admin sidebar; not required); OGC-1151 (menu role filtering).
- **Labels:** `global`, `admin`, `ux-consistency`, `iso-15189` (audit history, no hard delete)

---

## v1: The frame and the standard (4 PRs)

| # | Slice (what a user can do after it merges) | FRS | Closes | Pts |
|---|---|---|---|---|
| 1 | **An administrator finds every admin page under five headings, from the sidebar or the admin home.** Admin sidebar regrouped per §3.1 from one definition that also renders the admin home, including the pages that shipped since October (Container Types under Test Catalog, Macro Library, Modules, the Notifications group with Delivery Settings) and Environmental Compliance Standards; Validation by Lab Unit added once slice 7 gives it a route; unique icons (six shared pairs today, L-11); "Merging" tags on transitional entries; generated admin home with page search and "Search settings for" (hidden until slice 5); breadcrumb fixes on Language, Translation, Site Branding, Sample Acceptance, the vector pages, Environmental Compliance Standards, Programs and Provider Titles; dashboard misroutes gone; "Reflex Tests  Management" double space. No existing route changes. | AF-1 to AF-19 | AF-AC-2 to AF-AC-4, AF-AC-6 | 8 |
| 2 | **Every list starts to behave the same way, beginning with Provider Titles and Providers.** Shared admin components (N-5) built to the calm rules (AS-39 to AS-54): page header, list toolbar with search, Status filter and Add (disabled while a row is open, AS-24), row Active switch and Edit, open-row footer with sticky Save and Cancel, unsaved guard, read-back toast, errors that stay until dismissed, conflict message reusing the built 409 check (N-19), in-use deactivation confirmation, Undo toast, History panel, a field-description slot every control uses, a disabled-reason slot. Applied to Provider Titles and Providers. | AS-1 to AS-54, O-09, O-10 | AS-AC-1 to AS-AC-7, AS-AC-9 | 8 |
| 3 | **Nothing in Admin can be deleted any more.** Language Management, Calendar holidays, Environmental Compliance parameter groups and thresholds, Test Catalog alert rules and accreditation enrollments switch off instead of deleting, using the slice 2 components; deactivated rows behind the Status filter. (Users' hard delete, L-18, is fixed as a bug now and by the Users and Roles redesign.) | AS-21, AS-22, C-16, C-17, R-01, R-11 | L-01, L-12 | 5 |
| 4 | **Every view inside a page has its own sidebar entry; no tabs.** Microbiology Reference tabs removed (seven sidebar children); Environmental Compliance Standards views move to sub-routes and sidebar children; the Notifications tab bar is removed (its sub-routes already exist) and Templates' nested tabs become a Type filter; vector pages get the shared header; Programs' Visual / JSON switch resolved. | AS-4, R-09, R-10, R-11, R-12, A-05, N-7 | AS-AC-8, L-03, L-06, AF-AC-1 (with slice 7) | 5 |

**Order.** 1 first. 2 before 3 (3 reuses its components). 4 any time after 1.

### Good intern tickets inside v1

Each is one page or one file, copies a reference page, and has its own acceptance check. They need slice 2's components except where marked.

| Ticket | Reference to copy | Needs slice 2 |
|---|---|---|
| One breadcrumb fix per page (eight pages, AF-14) | Locations & Organizations | No |
| Replace the six shared sidebar icons (AF-4) | §3.1 | No |
| "Reflex Tests  Management" double space; dashboard misroutes | | No |
| One no-delete conversion per page (five tickets, slice 3) | Provider Titles after slice 2 | Yes |
| One modal-to-open-row conversion per page: Container Types, Macro Library, Languages, Label Presets (L-23) | Provider Titles | Yes |
| French strings for each slice's new keys (AS-36) | §15 | No |
| Playwright test per AS-AC criterion, run against Provider Titles | §19.2 | Yes |
| Calm check (AS-AC-9) on one consistency-pass page each, filed as findings | §8.11 | No |

---

## v2: Configuration (3 PRs this release, 1 next release)

**Before slice 5:** load the settings metadata N-1 from FRS Appendix B (area, lifecycle, block and order, block switch, marking, feature switch, control type, description). The content is written; this is data entry and a review by Casey of any label that reads oddly in the running page. Reuse `siteInformation.name.*` and `siteInformation.description.*` keys where they exist; add the rest in the same namespace.

| # | Slice | FRS | Closes | Pts |
|---|---|---|---|---|
| 5 | **An administrator finds and changes any setting from one page, and every setting says what it does.** `/MasterListsPage/configuration/<area>`: the Configuration sidebar group with one page per area (N-2 read of the 175 settings, including the validation policy), each area's count line, routine settings first and the Setup settings section below (open when the area has no routine settings), bare `configuration` links resolved to the setting's area, search on every area over label, description and key across all areas with results grouped by area, pointer rows for settings owned by Delivery Settings, Report Management and Channels (CF-44), typed inline editing with read-back, the 409 stale-save check, default shown beside a changed value, "Was on", History, deep links, secrets write-only, server-file properties read-only with Copy key, area link rows with their descriptions. Admin home's "Search settings for" switched on. | CF-1 to CF-13, CF-19, CF-21 to CF-27, CF-31 to CF-35, CF-38, CF-41, CF-42, CF-44 | CF-AC-1, CF-AC-2, CF-AC-4, CF-AC-5, CF-AC-7 to CF-AC-10, CF-AC-14, CF-AC-16 | 13 |
| 6 | **Settings that belong together, and settings that are dangerous, say so.** Blocks with block switches that disable their members and say why, "Saved n of N"; the Validation policy block built from the shipped `ValidationPolicyEditor` and `EffectivePolicy` (CF-43); the danger marking and typed confirmation; Feature switches as the first child of the Configuration group, and the Feature switch tag (D-417), plus the Modules page description pointing to it; Setup "Default" tags; guidance prose where written and the internal completeness report. French for every marking sentence. | CF-14 to CF-18, CF-20, CF-28 to CF-30, CF-36, CF-37, CF-43, A-10 | CF-AC-3, CF-AC-6, CF-AC-11, CF-AC-12, CF-AC-15 | 8 |
| 7 | **Administrators on the old pages are pointed to Configuration, and lab-unit review rules get their own page.** Cross-link notification on the six Workflow Settings pages (including Result & Validation Configuration), Application Properties and Site Information; Validation by Lab Unit moves to `labUnitValidation` with the Status filter and shared header (C-19), stays in the sidebar with its policy-off state, and warns when a rule needs more signers than the unit has (needs a per-role user count on `/rest/validation-policy/lab-units`). | CF-39, C-19, CF-45, CF-46 | CF-AC-13 (first half), CF-AC-17, CF-AC-18 | 4 |
| 8 | **(Next release) The old settings pages are gone.** Routes redirect to `configuration?was=<editorKey>`; the Result & Validation route also links Validation by Lab Unit; Workflow Settings group removed; page code and keys deleted where nothing else uses them. Gate: an automated check that every setting each old page edits appears in Configuration and saves. | CF-40, AF-16, X-08 | CF-AC-13 (second half), AF-AC-5 for X-08 | 3 |

---

## v3: Menu Configuration (1 PR)

| # | Slice | FRS | Closes | Pts |
|---|---|---|---|---|
| 9 | **An administrator switches menu entries on and off safely.** One tree editor for Main, Non-Conform and Patient Menu; Billing Menu as a form; Study Menu and MenuStatement removed with redirects; Admin and Home entries locked on with the reason shown. | MC-1 to MC-12, X-02, X-03 | MC-AC-1 to MC-AC-6, AF-AC-5 for X-02 and X-03 | 8 |

---

## Report Management (delivered under OGC-1111)

Specified in FRS §13 and built by slices 5 to 8 of `patient-report-and-report-management-breakdown.md`. `reportPaperSize` already exists on `develop` (RM-2 edits it). Coordinate slice 1 here with OGC-1111 slice 5 so the Report Management entry lands in its final place once.

---

## Not in this programme (own specs)

Users and Roles (`users-and-roles-frs.md`), Notify Users, Dictionary, Test Rules (Reflex Rules with Calculated Values), Connections (External Connections with Result Reporting), Test Management hub retirement (R-08 homes). Each must meet Part B and §8.11 when designed.

## Consistency passes (when each page is next touched)

Each row of FRS §9 marked *Consistency pass* lists its gaps; a developer working on that page applies them with the slice 2 components in the same PR. These also make good intern tickets once slice 2 has merged.

---

## Coverage check

- Every FRS requirement is in a slice: AF-1 to AF-19 (1, 8); AS-1 to AS-54 (2, applied in 3 and 4 and checked on every slice by AS-AC-9); CF-1 to CF-46 (5 to 8); C-19 (7); MC-1 to MC-12 (9); RM-1 to RM-21 (OGC-1111). Yes.
- Every element in the preview is built by a slice: admin home and sidebar (1), Provider Titles (2), Configuration with descriptions, pointer rows and link rows (5), blocks and the Validation policy block (6), the cross-link notice (7), Menu Configuration and Billing (9), Report Management (OGC-1111). Yes.
- Every slice is titled around what a user can do: yes.
