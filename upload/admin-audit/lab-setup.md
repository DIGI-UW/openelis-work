# Admin page audit: LAB SETUP group

Code: `develop` at df503f65 (2026-10-11), read-only at /home/claude/work/oeg2. Standard: admin FRS Part B (§7 page types, §8 AS-1 to AS-38), register rows C-14 to C-18, O-02, and Part A §4 (AF-8 to AF-10) for the admin home. Git history in the checkout is grafted at 6aa34756 (2026-04-30, a Transifex commit), so "before 2026-05-01" means the page has had no substantive change in the visible history and its real last change date is UNVERIFIED.

## Summary

| Page | Route | Last substantive change | Grade | Size | One-line why |
|---|---|---|---|---|---|
| Label Presets | `labelPresets` | 2026-10-06, #4600 (OGC-1218), with #4598 (OGC-1217), #4582 (OGC-1227), #4589 (OGC-1219) | RECENT | n/a | Reworked this month; remaining gaps are the edit modal and overflow menu already named in register C-15 |
| Lab Number Format | `labNumber` | before 2026-05-01 (2026-07-17 #3809 TS migration and 2026-10-02 #4479 lab-clock swap only) | NEEDS RETHINK | S/M | Numbering is split over four pages, the "Use prefix" switch is ignored by the generator, the preview is not the real next number, and nothing tells the admin what happens to issued numbers or how D-088 sample suffixes print |
| Calendar | `calendarManagement` | before 2026-05-01 (2026-09-29 #4474 OGC-1378 and #4479 are date/clock fixes) | CONSISTENCY PASS | n/a | Shape is right (inline add/edit rows already); fix hard delete (backend already has `isActive`), weekend autosave, CSV active column, header |
| Site Branding | `SiteBrandingMenu` | before 2026-05-01 (2026-07-17 #3809 TS migration only) | CONSISTENCY PASS | n/a | Single form that works; mixed save model, native confirm, wrong crumb, dead `colorMode` field |
| Languages | `languageManagement` | before 2026-05-01 (#3809 only) | CONSISTENCY PASS | n/a | Small list; hard delete (L-01), modal add/edit, "Admin" crumb, and it must say it drives the header language switcher and whether a UI bundle exists |
| Translations | `translationManagement` | before 2026-05-01 (#3809 only) | NEEDS RETHINK | M | Rows are identified by a numeric ID and a generic type ("panel name"); it edits only database metadata while D-160 makes the UI catalogue plus override files drive printed reports, which no admin page shows |
| Admin home (dashboard) | `/MasterListsPage` (exact) | 2026-10-01, #4500 (tile retarget); structure since 2026-06-02 #3681 | NEEDS RETHINK (already specified by AF-8 to AF-10) | S (M with AF-8 shared definition) | 14 hand-picked tiles, two misroutes (L-08), legacy and transitional pages promoted, half the admin missing, no search |

---

## 1. Label Presets (C-15)

1. **Route / label / files:** `/MasterListsPage/labelPresets` (Admin.jsx:108; `barcodeConfiguration` redirects here, Admin.jsx:117-120). Sidebar "Label Presets" (AdminSideNav.jsx:640-644, icon `QrCode`). `labelPresets/LabelPresetList.jsx` 312, `LabelPresetEditor.jsx` 472, `LabelPresetFieldsEditor.jsx` 216, `SiteWideBarcodeSettings.jsx` 286, `labelFieldCatalog.js` 130, `helpers.js` 80.
2. **Recency: RECENT.** dc7dd348 2026-10-06 (#4600, OGC-1218, per-preset content fields, Lab Number first); e75b0108 2026-10-06 (#4598, OGC-1217, site-wide pre-printed accession card); 1c9ee7f9 2026-10-06 (#4582, OGC-1227, edits save); ed6e8eee 2026-10-06 (#4589, OGC-1219, seed system presets). OGC-1169 (f4343a8f, #4602, 2026-10-07) changed the Print Barcode page, not this admin page. Built originally by OGC-285 (#3676, 2026-06-13).
3. **Holds:** `label_preset`, `label_preset_field`, `test_label_config`, `test_label_preset_link`, `order_label_request` (labelpreset/valueholder). REST `/api/labelPresets` (GET list, GET/PUT `/{id}`, PATCH `/{id}/activate`, POST `/{id}/duplicate`); site-wide card `GET/PUT /api/siteSettings/barcode` (`prePrintUseAltAccession`, `prePrintAltAccessionPrefix`).
4. **Who:** implementer at setup; admin occasionally when a printer or label stock changes.
5. **Remaining gaps (for the record, not for redesign):** editor is a `ComposedModal` (LabelPresetEditor.jsx:206; AS-16, AS-17, AS-28); row actions in an `OverflowMenu` (LabelPresetList.jsx:201; AS-11); no Status filter, inactive shown only as a tag (AS-10); search matches name only (LabelPresetList.jsx:164-167; AS-9); no History (AS-32). All already named in register C-15.
6. **Functional note:** the site-wide pre-printed series card (LabelPresetList.jsx:242) is a lab-number setting living on a label page. See Lab Number Format §6 below for why it belongs with the numbering decision, or at least shows read-only there (AS-20).
7. **Grade: RECENT.** Skip; apply the C-15 consistency items when the team next touches it.

---

## 2. Lab Number Format (C-14)

1. **Route / label / files:** `/MasterListsPage/labNumber` (Admin.jsx:107). Sidebar "Lab Number Management" (AdminSideNav.jsx:610-613, icon `CharacterWholeNumber`, shared with Dictionary, L-11). `labNumber/LabNumberManagement.tsx` 270 lines, `LabNumberFormValues.ts` 11. Backend `admin/controller/LabNumberManagementController.java` (`@PreAuthorize("hasRole('ADMIN')")` line 19), form `admin/form/LabNumberManagementForm.java`.
2. **Recency:** no substantive change in visible history. 68cd72a6 2026-07-17 (#3809) is the TS migration; 420f1a48 2026-10-02 (#4479) swapped the browser year for `labNow()` (LabNumberManagement.tsx:155). Not RECENT.
3. **What it holds:** three `site_information` rows in domain `labNumberManagement` (liquibase 2.8.x.x/lab_number_alphanum_update.xml): `acessionFormat` (sic), `alphanumAccessionPrefix` (max 5, `@Length`), `useAlphanumAccessionPrefix`. REST `GET/POST /rest/labnumbermanagement`; preview calls `GET /rest/SampleEntryGenerateScanProvider?noIncrement=true[&format=SITEYEARNUM]`. One Select ("Alpha Numeric" / "Legacy"), a prefix field and "Use prefix" checkbox (ALPHANUM only), two preview lines ("Current Format", "New Format"), one Submit. Save calls `ConfigurationProperties.loadDBValuesIntoConfiguration()`, which fires `refreshConfigurations()` (ConfigurationProperties.java:403-408), so `AccessionNumberValidatorFactory.refreshConfiguration()` drops its cached generator and the change applies to the next number issued, without restart.

   **Formats that exist.** `AccessionNumberValidatorFactory.AccessionFormat` has ten values: MAIN, GENERAL, SITEYEARNUM, PROGRAMNUM, YEARNUM_SIX, YEARNUM_DASH_SEVEN, YEARNUM_SEVEN, UNFORMATTED, ALT_YEAR, ALPHANUM. MAIN and GENERAL are aliases ("the configured one", "any active one"), ALT_YEAR is the pre-printed series, UNFORMATTED has no generator. Six can be the main generator (factory `getConfiguredMainGenerator`), but **the page offers only two**:
   - **SITEYEARNUM, shown as "Legacy"** (the shipped default, DefaultConfigurationProperties.java:274): `{site prefix}{YY}{13-digit counter}` (SiteYearAccessionValidator `incrementAccessionNumber`, `%013d`). The site prefix is `Accession number prefix` (ConfigurationProperties.java:160), which this page does **not** show: it is edited on Site Information and is planned for Configuration › Orders & samples as a marked setting (admin FRS Appendix B). With prefix `DEV01` a number is 20 characters, `DEV01260000000000001`; with no prefix, 15 digits.
   - **ALPHANUM, shown as "Alpha Numeric":** `{YY}{alphanum prefix, 0 to 5 chars}{6-char base-27 counter}` (AlphanumAccessionValidator.java `incrementAccessionNumber`; alphabet `0-9 C D F G H J K L M N P R T V W X Y`, IntegerUtil.java:8-9). Example `26CPHL0004C7`, displayed by the UI as `26-CPHL-000-4C7` (`convertAlphaNumLabNumForDisplay`, Utils.ts:821 onward, and AlphanumAccessionValidator `convertAlphaNumLabNumForDisplay`).
   - Not offered but selectable by editing the database: PROGRAMNUM, YEARNUM_SIX, YEARNUM_SEVEN, YEARNUM_DASH_SEVEN. If a site holds one, the Select has no matching option (behaviour on save UNVERIFIED).

   **What happens to existing numbers when it changes.** Nothing is renumbered: `sample.accession_number` is a stored string. What does change:
   - **Counters.** Each format keeps its own row in `accession_number_info` keyed by (prefix, type) (AccessionDAOImpl.java:23-60). SITEYEARNUM keys on `{site prefix}{YY}`; ALPHANUM keys on `{prefix}{YY}` with type **ALT_YEAR** (AlphanumAccessionValidator.java:204, 233). A new format or a new prefix starts a fresh counter at 1; switching back resumes the old counter; every year starts a new row. `getNextAvailableAccessionNumber` skips any number already used, so collisions are avoided.
   - **Display.** The UI formats lab numbers by the *current* setting, not by the number's own shape (`configurationProperties.AccessionFormat === "ALPHANUM"` in CustomLabNumberInput.jsx:17 and :27, Validation.jsx:473, ValidationReviewPanel.jsx:114, AnalyserResults.jsx:366, GenericSampleResults.jsx:304). After a switch away from ALPHANUM, old numbers lose their dashes; after a switch to ALPHANUM, numbers over 15 characters are left as-is (Utils.ts:827-833) but 13 to 15 character legacy numbers are run through the dash formatter (UNVERIFIED how they render).
   - **Validation.** Format checks use the new main generator plus program and alt-year validators only (`getAllActiveAccessionNumberValidators`, AccessionNumberUtil.java:144-158). With `validateAccessionNumber` on (Order Entry setting, default false, which Clinical Order Entry v4 FR-A14 restores), a typed or scanned old-format number, or a pre-printed label from old stock, fails format validation where entry validates it.
   - **Prefix length** is read live (`getSiteEndIndex`), so changing the ALPHANUM prefix length changes what length is "valid" for every later check.
   So "cannot be undone" in the register is not quite right: the switch is reversible, but numbers issued in between stay in the other format, printed label stock becomes unusable, and display and validation follow the current setting. The marking sentence (AS-29) should say that.

   **Relation to D-082 / D-088.** This page sets only the order-level lab number (`{labNo}`). D-082 (clinical) and D-088 (all domains, supersedes D-082's scope) fix the per-sample part: container `{labNo}-{n}`, child `{labNo}-{n}.{m}`, vector pools `{labNo}-P{nn}` / `-S{n}`, parent links from data, one shared formatter. That scheme is not configurable and is **not built on develop**: no shared formatter exists, and the code still mixes `.n` (SpecimenLabel.java:267 and :374, BarcodeLabelMaker.java:399, OrderLabel.jsx:321, :360, :437) with `-n` (SpecimenTransformServiceImpl.java:338 for FHIR, ConfirmationReport.java:238, SampleEditRestController.java:389, PrintBarcodeController.java:273, PrepareLabelsSection.jsx:289, SampleAcceptanceReview.jsx:159). Consequences for this page:
   - A format change here never re-derives sample numbers. Only "Change lab number" on a saved order does (Clinical Order Entry v4 FR-C4, FR-H3).
   - **ALPHANUM's display uses dashes as separators, and so does D-088's suffix.** `26-CPHL-000-4C7-1` cannot be read back unambiguously: `convertAlphaNumLabNumForDisplay` treats any dash in the stored value as an analysis suffix (Utils.ts:834-836), and CustomLabNumberInput strips or merges dashes as the user types (CustomLabNumberInput.jsx:44-60). The shared formatter has to decide how each base format is displayed before the suffix is added (for example, no display dashes in ALPHANUM once a suffix is present), and search and scan have to accept both forms (Order Entry v4 dependency 31).
   - Two other cases where a sample-number decision lives somewhere else: the pre-printed series (Label Presets) and the vector pool label (`VectorPoolLabelServiceImpl`).
4. **Who / how often:** implementer once at setup, then almost never (new site or a country-wide numbering change). A wrong change affects every order from then on.
5. **Gaps against the standard:**
   - AS-1: Carbon `Heading` in a `Section`, no one-line purpose sentence (LabNumberManagement.tsx:181-189). Page title "Lab Number Management" while the target sidebar label is "Lab Number Format" (AS-3 allows that, but the en.json title should then be the page title).
   - AS-29, AS-30: Submit saves at once with no marking or typed confirmation (handleSubmit, LabNumberManagement.tsx:124-134).
   - AS-24, AS-25: a lone "Submit" button (line 257; FR "Terminer", which means "Finish"), no Cancel, a generic "success.add.edited.msg" toast; the "Discard changes?" guard is missing.
   - AS-36: option labels "Alpha Numeric" and "Legacy" are hard-coded (lines 201-202).
   - AS-20: the SITEYEARNUM site prefix is edited on Site Information/Configuration, the pre-printed series on Label Presets, `validateAccessionNumber` on Order Entry. None is shown here.
   - AS-32: no History. AS-34: full-page `Loading` overlay instead of a skeleton (line 178).
   - Layout: `<br>` spacers between grid columns (lines 208, 245, 250, 255).
6. **Functional problems:**
   - **"Use prefix" is ignored by the generator (bug).** `useAlphanumAccessionPrefix` is stored (controller line 46) but read nowhere except the controller and `DisplayListController.java:356`; `AlphanumAccessionValidator.getPrefix()` (line 40) always returns `alphanumAccessionPrefix`. Unchecking "Use prefix" disables the field but still submits its value (LabNumberManagement.tsx:218, 235-239), so numbers keep the prefix while the page's preview shows none (line 157).
   - **Preview is not the next number.** For ALPHANUM, "New Format" is built in the browser as `YY + prefix + 000000` (lines 153-162); for SITEYEARNUM it asks the server. "Current Format" is the next number under the saved setting, not the last issued one. Neither says what changes for issued numbers.
   - **Counter bookkeeping is inconsistent inside ALPHANUM.** Normal issue uses key `{prefix}{YY}`, type ALT_YEAR (line 204); the override-start path reads and writes `{YY}{prefix}`, type ALPHANUM (lines 222-224). If the ALPHANUM prefix equals the pre-printed prefix, the main series and the pre-printed ALT_YEAR series share one counter row (AltYearAccessionValidator.java:82). Intent UNVERIFIED; harmless for uniqueness, confusing for anyone reading counters.
   - **Year source differs.** The generator takes the year from the JVM clock (`DateUtil.getTwoDigitYear`, DateUtil.java:344-348), the preview from the lab clock. Only matters around New Year.
   - **Prefix content is barely validated:** `@Length(max=5)` and `@SafeHtml` only. A prefix with a dash would break `normalizeAccessionString` (it strips dashes) and display formatting.
7. **Grade: NEEDS RETHINK.** A restyle would keep the real problem: the numbering decision is spread over four pages (this one, Site Information/Configuration, Label Presets, Order Entry), the page cannot show the format it is choosing (no real preview, no sample suffix), one control does nothing, and the consequences of a change are not stated. It should be one type C record "Lab numbers" that owns format, prefix (one field whatever the format), pre-printed series (or shows it read-only with a link, AS-20), entry validation, a server-computed next number, a read-only D-088 example (`…-1`, `…-1.1`, vector `…-P01`), and an honest AS-29 sentence ("Numbers already issued keep their format. Pre-printed labels in the old format will be refused.").
8. **Size: S/M.** One small page plus moving three settings into it. Backend: small (preview endpoint returning the real next number in a proposed format, fix or drop `useAlphanumAccessionPrefix`, optional read of the counter). No schema change. Pairs naturally with the D-088 shared formatter work (Order Entry v4 slice M11).

---

## 3. Calendar (C-16)

1. **Route / label / files:** `/MasterListsPage/calendarManagement` (Admin.jsx:79-80). Sidebar "Calendar Management" (AdminSideNav.jsx:987-988, `calendar.management.title`, icon `Calendar`). `calendarManagement/CalendarManagement.jsx` 644, `WeekendConfig.jsx` 107, `CsvImportPreview.jsx` 199. Backend `calendar/controller/rest/CalendarManagementRestController.java`.
2. **Recency:** no substantive UI change in visible history. b891bbbf 2026-09-29 (#4474, OGC-1378) saves picked dates on the day picked east of UTC; 420f1a48 (#4479) lab clock; 2472856e (#4039) a 9-line incidental edit. Not RECENT.
3. **Holds:** `public_holiday` (date, name, `isRecurring`, `isActive`) and `WeekendConfig` (weekday numbers 0 to 6). REST `GET /rest/calendar/holidays?year=&includeInactive=`, `POST /holidays`, `PUT /holidays/{id}`, `DELETE /holidays/{id}`, `POST /holidays/import` (CSV, 1 MB), `GET /holidays/export`, `GET/PUT /rest/calendar/weekends`. UI: title and description, Add holiday button, year Dropdown, Import CSV and Export CSV, weekend checkboxes, table (date and weekday, name, Annual or One-time tag, Active tag, Edit and Delete icons), inline add and edit rows, delete confirmation modal, count footer.
4. **Who / how often:** admin once a year (next year's one-time holidays such as Eid or Easter) and at setup (weekend days). The only consumer is the TAT working-time calculation (`TATCalculationServiceImpl.getExcludedDates`, lines 53-95).
5. **Gaps:**
   - AS-21 (L-12): Delete hard-deletes (`publicHolidayDAO.delete`, PublicHolidayServiceImpl.java:54-60; UI CalendarManagement.jsx:573-577, modal 616-626). The backend already accepts `isActive` on PUT (controller line 263-264) but the UI never sends it (handleSave, lines 129-134) and has no Active switch (AS-11).
   - AS-10: no Status filter; inactive rows are dimmed (line 505) and always loaded (`includeInactive=true`, line 97).
   - AS-27: weekend checkboxes save on every click (WeekendConfig.jsx:48-53) with a 3-second "saved" note.
   - AS-1, AS-8: hand-built header (`<h2>` and inline styles, lines 226-251), Add button in the page header instead of the table toolbar; year Dropdown and CSV buttons in a separate flex row.
   - AS-33: export writes `date,name,recurring,active` (controller line 164) but import ignores the active column (parse, lines 308-321); no template, mode or decision queue.
   - AS-32: no History. AS-36: a few hard-coded inline styles but strings are keyed.
6. **Functional problems:**
   - **Retroactive changes to past TAT.** A recurring holiday is matched on every year with no start year (`getHolidaysForYear` HQL `OR h.isRecurring = true`, PublicHolidayDAOImpl.java:28-29; TAT maps month and day into each year). Adding "Heroes' Day" in 2026 changes working-time TAT for 2020. Weekend changes are retroactive too. Deleting a holiday rewrites history. A "from year" on recurring holidays (and on the weekend setting) would fix this; small backend.
   - No support for movable holidays except one-time rows each year, which is how the gallery mockup handles Eid (other/calendar-management.jsx:52-53). Acceptable.
   - No per-lab-unit or working-hours notion; TAT working time is days only. Out of scope unless the TAT dashboard needs it.
   - Develop is close to the gallery mockup (`other/calendar-management.jsx`), which itself shows Delete.
7. **Grade: CONSISTENCY PASS.** The page is already a type B list with inline add and edit rows and does one clear job. Apply AS-21 with the existing `isActive` (Active switch instead of trash can), AS-10, AS-27 for the weekend tile (Save and Cancel), AS-33 symmetry for the active column, AS-1 header. Add a "from year" to recurring holidays as a named functional fix.

---

## 4. Site Branding (O-02)

1. **Route / label / files:** `/MasterListsPage/SiteBrandingMenu` (Admin.jsx:156). Sidebar "Site Branding", child of the "General Configurations" group (AdminSideNav.jsx:808-811). `generalConfig/siteBranding/SiteBrandingConfig.tsx` 708, `LogoUploadSection.tsx` 411, `ColorPickerSection.tsx` 147. Backend `sitebranding/` (controller `SiteBrandingRestController.java`, YAML loader `SiteBrandingConfigurationHandler`).
2. **Recency:** no substantive change in visible history (68cd72a6 2026-07-17 #3809 TS migration). Not RECENT.
3. **Holds:** one `SiteBranding` record: header logo, login logo (or "use header logo"), favicon, header colour, primary colour, secondary colour, `colorMode`. REST `GET/PUT /rest/site-branding`, `POST/GET/DELETE /rest/site-branding/logo/{type}`, `POST /rest/site-branding/reset` (BrandingUtils.ts:39-136). GET is open without login (SecurityConfig.java:111) so the login page can brand itself. Files PNG, SVG or JPEG up to 2 MB (LogoUploadSection.tsx:138-150). Can be preloaded from a distro YAML.
4. **Who / how often:** implementer once at setup; rarely after.
5. **Gaps:**
   - AF-11, L-04: crumb `Home / Admin Management / Site Information / Site Branding`, with hash links `/MasterListsPage#SiteInformationMenu` and `#SiteBrandingMenu` (SiteBrandingConfig.tsx:83-91).
   - AS-24, AS-27: mixed save model. Logo removal is saved at once (DELETE, see `onLogoRemoved` comments), uploads and colours wait for Save, and colours are applied live to the whole app while editing (lines 584, 604, 628). A red italic "unsaved changes" line is a page-level bar (lines 677-683). Discard uses the browser's `window.confirm` (line 389), not a Carbon guard.
   - AS-25: success toast does not say what was saved.
   - AS-36: `aria-label={"Color preview: …"}` hard-coded English (ColorPickerSection.tsx:98).
   - AS-38: no contrast check on colours that become `--cds-interactive-01` and the header background.
   - AS-32: no History of logo or colour changes (AS-23 requires image replacement to be recorded).
   - 15 `console.debug/warn` calls left in SiteBrandingConfig.tsx.
6. **Functional problems:**
   - `colorMode` is stored and sent (lines 43, 122, 163, 306) but no control edits it. Dead field.
   - Two logo systems: screen logos here, report logos (`headerLeftImage`, `headerRightImage`, `labDirectorSignature`) on Printed Report Configuration, moving to Report Management (admin FRS RM-7). An admin looking for "our logo" finds one of them. Each page should name and link the other (AS-20, CF-5).
   - SVG uploads are served from the app origin (controller lines 315-323, with `nosniff`). Only admins upload, but an SVG with script opened directly would run in the app's origin. UNVERIFIED whether the controller sanitises SVG; worth a check.
7. **Grade: CONSISTENCY PASS.** One clear form that works. Fix the crumb, make every change (including logo removal) wait for Save with a Carbon discard guard, drop the page-level bar, remove or expose `colorMode`, add a cross-link to Report Management logos and a History link.

---

## 5. Languages (C-17)

1. **Route / label / files:** `/MasterListsPage/languageManagement` (Admin.jsx:253-256). Sidebar Localization › "Language Management" (AdminSideNav.jsx:944-954, group icon `TableOfContents`, shared with Menu Configuration, L-11). `localizationManagement/LanguageManagement.tsx` 585. Backend `localization/controller/rest/SupportedLocaleRestController.java`, table `supported_locale` (locale_code, display_name, is_active, is_fallback, sort_order).
2. **Recency:** no substantive change in visible history (#3809 only). Not RECENT.
3. **Holds:** list of supported locales with code, display name, Active tag, sort order; Edit (modal), star to set fallback, trash to delete (modal). REST `GET /rest/supportedlocales`, `GET /active`, `GET /{id}`, `GET /fallback`, `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /{id}/setFallback`. Also seeded from a distro CSV (`SupportedLocaleConfigurationHandler`: `localeCode,displayName,isActive,isFallback,sortOrder`).

   **What it actually controls (the page says only "Manage supported languages for metadata translations", line 343):**
   - **The header language switcher.** Layout.jsx:171-176 loads `/rest/supportedlocales/active` and builds the language list from it (`buildLanguagesFromConfig`, languages/index.js:126 onward).
   - **Which languages get an input** on Translations and on per-record localization sections (Test Catalog `LocalizationSection.jsx:123`, `useActiveLocales.js`).
   - **The fallback for metadata** in the newer service path (`LocalizationValueServiceImpl.buildFallbackChain`, line 122), but **not** in `Localization.getLocalizedValue`, which hard-codes English (Localization.java:63 and :204) and uses only the language part of the locale, so a value stored as `fr-MG` is never found there.
   - **It does not add interface text.** UI strings come only from bundles compiled into the build (`import.meta.glob("./*.json")`, languages/index.js:9). Adding `pt` shows "Português" in the switcher and an all-English interface, because a code with no bundle falls back to its base language and then English (index.js:44-52 and 126-132). The page gives no sign of which codes have a shipped bundle (about 30 files: `fr`, `fr_MG`, `id`, `mg`, `en_PG`, `sw` and others).
4. **Who / how often:** implementer at setup; rarely after.
5. **Gaps:**
   - AS-21, L-01 (CRITICAL): trash-can hard delete (LanguageManagement.tsx:435, modal 549; controller lines 181-206). `localization_value.locale` is a plain string with no foreign key, so deleting a language leaves its stored translations orphaned rather than removing them.
   - AS-16, AS-17, AS-28: add and edit in a `Modal` (line 455).
   - AS-11: Active is a tag set inside the modal, not a row switch; the fallback star is a third icon action (line 423).
   - AF-11, L-02: crumb `Home / Admin / Language Management`, linking `/admin` (lines 320-322).
   - AS-1: hand-built header. AS-32: no History.
   - Validation regex `^[a-z]{2}(-[A-Z]{2})?$` (lines 96-101) rejects three-letter codes (Tok Pisin `tpi`) and script subtags, although `normalizeLocaleCode` and the backend fallback chain handle them.
   - Security: neither `SupportedLocaleRestController` nor `LocalizationRestController` carries `@PreAuthorize`, unlike `LabNumberManagementController`. Whether the URL-based `ModuleAuthenticationInterceptor` restricts these paths to admins is UNVERIFIED.
6. **Functional problems:** language settings are split. Which languages exist is here; the default language, "allow language change at login" and the override-files switch are on Site Information, planned for Configuration › Language & display (admin FRS Appendix B). CF-5 links Translations from that area but not Languages.
7. **Grade: CONSISTENCY PASS.** A short list that does its job once the delete becomes an Active switch. Apply AS-21 (deactivate; refuse to deactivate the fallback language), AS-16/AS-17 inline rows, AS-11, AF-11, AS-1. Add two read-only facts per row: whether the build ships an interface bundle for this code, and whether a deployment override file is present. Have the purpose sentence say it controls the language switcher. Fix the hard-coded English fallback in `Localization.java` as a backend defect.

---

## 6. Translations (C-18)

1. **Route / label / files:** `/MasterListsPage/translationManagement` (Admin.jsx:257-260). Sidebar Localization › "Translation Management". `localizationManagement/TranslationManagement.tsx` 561. Backend `LocalizationRestController.java`, tables `localization` (id, description) and `localization_value` (locale, value).
2. **Recency:** no substantive change in visible history (#3809 only). Backend touched by 368f188e (2026-09-25, #4420, test-catalog section saves) and 9141d9c3 (2026-10-09, OGC-1442), not the page. Not RECENT.
3. **Holds:** every database `localization` row with its translations. Progress tiles per active language from `GET /rest/localizations/stats`; a language Select that switches the list to "missing for this language" (`GET /missing/{locale}`) or all (`GET /rest/localizations`); client-side search over description, ID and any translation (lines 226-235); client-side Pagination (line 488); Edit in a `Modal` with one TextArea per active language (lines 504-556, `PUT /{id}/translations`); Export CSV (`GET /export/{locale}`). Saving a test-name row refreshes test-name caches (LocalizationRestController `refreshTestNamesIfTestLocalization`). Endpoints with no UI: `POST /{id}/translations/{locale}`, `POST /import`.
4. **Who / how often:** implementer while building the catalogue, then whenever tests, panels, sample types or dictionary entries are added: monthly during setup, rarely after.

   **How it relates to Transifex, overrides and the report catalogue.** OpenELIS has three separate text layers, and this page reaches only the third:
   - **Interface catalogue:** `frontend/src/languages/<lang>.json`. `en.json` is the source; Transifex (`.tx/config`, project `openmrs/openelis-1`, resource `enjson`, KEYVALUEJSON) supplies every other file; bundles are compiled into the build. Constitution: new keys go in `en.json` only. No admin page can view or edit these.
   - **Deployment overrides:** JSON files of the same names mounted at `/translation/` (`volume/translation` in development), layered over the bundles at runtime by `TranslationOverrideProvider` (Layout.jsx) when `overrideDefaultTranslation` is true (liquibase 3.5.x.x/083; switch on Site Information, planned for Configuration › Language & display as "Use translation files on the server"). A regional locale also picks up its base file (`overrideFilesFor`, translationOverride.js). Added 2026-08-17 (#4071) and 2026-09-02 (#4155). No admin page shows whether files are mounted or what they change.
   - **Metadata translations:** the database `localization` rows (test, panel, sample type, method, lab unit, dictionary and NCE names). This page and the per-record localization sections (Test Catalog `LocalizationSection.jsx`, Lab Units) edit them.
   - **The report catalogue (D-160, patient report FRS v2.3 FR-A53 to FR-A57, N16):** printed report labels are to resolve from the interface catalogue plus the deployment's override files (override, shipped language, base language, English); catalogue names (FR-A56) still come from the metadata layer. **Not built on develop:** no backend code reads `frontend/src/languages` or the override directory. Reports still use `src/main/resources/languages/message_en.properties` and `message_fr.properties` through `MessageUtil`, which are English and French only and are not in the Transifex config. Once N16 ships, a lab that wants to reword "Reference range" on its report edits an override file on the server. A lab that wants to translate a test name on its report uses this page. Today nothing in Admin explains that split.
5. **Gaps:**
   - AS-16, AS-28: edit in a `Modal` (line 504).
   - AS-2, raw keys: rows show the numeric localization ID and a generic `description` such as "panel name", "method name", "type of sample name" (set in PanelCreateRestController.java:198, MethodCreateRestController.java:154, SampleTypeCreateRestController.java:187 and others). The only way to know which record a row belongs to is the English text.
   - AS-36: column header "Fallback (English)" assumes English is the fallback (line 259), even though Languages lets you choose another.
   - AS-13: loads every row then pages in the browser. AS-9: search is fine but not kept in the URL. No filter by record type (AS-5).
   - AF-11, L-02: crumb `Home / Admin / Translation Management` linking `/admin` (lines 279-284).
   - AS-33: Export only; the import endpoint has no UI. AS-32: no History.
   - Progress tiles are hand-styled divs (inline `#e0e0e0` border) rather than Carbon tiles.
6. **Functional problems:**
   - **AS-20, two editors for one value:** a test name translation can be edited here and in the Test Catalog Localization section. That is defensible for a bulk workbench, but it should open the record or at least name it.
   - **Coverage misleads:** "Translation Progress" is metadata-only. A French lab at 100% here can still have untranslated interface or report text, and nothing tells it.
   - With D-160 the overrides become the way to fix report wording, so "where do I change this word" needs one answer in Admin.
7. **Grade: NEEDS RETHINK.** The page works mechanically but answers the wrong question. It lists anonymous rows, cannot say which record a row is, and shows a progress number that ignores the interface catalogue and override files that drive the screens (and, after D-160, the printed report). A redesign should name each row's record and type, with a type filter and a link to the record. It should open rows in place and show per-language coverage across all three layers. It should either show the active override files read-only (which keys they change) or link to clear instructions. Import should follow AS-33.
8. **Size: M.** Frontend list rework plus new backend: a record reference on `localization` rows (or a resolver from row to owning entity), server paging and type filter, a coverage endpoint that reads the shipped bundles and mounted override files. Likely sequenced after or with N16 (report reads the UI catalogue), which needs the same backend access to bundles and overrides.

---

## 7. Admin home / dashboard (Part A §4)

1. **Route / label / files:** `/MasterListsPage` exact (Admin.jsx:377-381), no sidebar entry. `AdminDashboard.jsx` 144 lines. Crumb `Home / Admin Management`; `<h2>` "Admin dashboard" (`admin.dashboard.title`), subtitle "Choose an administration area to configure OpenELIS."
2. **Recency:** created 2026-05-07 (60e602a4, #3567); tiles reworked 2026-06-02 (eee161bf, #3681); since then tiles added or retargeted only: be3cd7a0 2026-08-21 (Notification Triggers), 9d0d7740 2026-09-24 (Stuck analyzer events), 5a3551d3 2026-09-24 (Programs label), 313490dc 2026-10-01 (#4500, Organization Management to Locations). Not RECENT in structure.
3. **Holds:** a hard-coded array of 14 `ClickableTile`s (lines 23-94): User Management, Locations & Organizations, Test Management (legacy hub), Menu Configuration (global), Application Properties, External Connections, Dictionary Menu, "General Configurations", Programs, Reflex Rules, Lab Number Management, Barcode Configuration, Notification Triggers, Analyzer import issues. No REST calls.
4. **Who / how often:** every admin session lands here; weekly for a lab admin.
5. **Gaps against AF-8 to AF-10:**
   - AF-8: its own list, independent of the sidebar, so the two drift. Missing from the home: Label Presets, Calendar, Languages, Translations, Site Branding, Providers, Test Catalog, Microbiology Reference, Vector Surveillance, Sample Acceptance, Result Reporting, Test Notifications, Search Index, Logging and others.
   - AF-9, L-08: "General Configurations" (`admin.formEntryConfig`) opens Site Information (line 60-62); "Barcode Configuration" opens a redirect to Label Presets (line 80-82). "Test Management" opens the legacy hub (R-08, to be hidden) rather than Test Catalog. "Application Properties" (C-09, transitional, with the L-10 lost-on-restart defect) is promoted to the home.
   - AF-9: title is "Admin dashboard" as an `h2`, not "Admin Management" as the page `h1` (AS-1); no sections, no section descriptions, no per-tile description.
   - AF-10: no search, no "Search settings for …" into Configuration.
   - AF-4: Lab Number and Dictionary share `CharacterWholeNumber` here too (lines 57, 77).
6. **Functional problems:** the tile set reads as a UAT shortcut list (that is what #3681 was) rather than a map of Admin. A new admin cannot find Calendar, Label Presets or Localization from the home.
7. **Grade: NEEDS RETHINK**, with the design already done: admin FRS AF-8 to AF-10 specify the replacement (five sections, generated from the sidebar definition, tiles with descriptions, group tiles listing child links, search with fall-through to Configuration). No new design work is needed; this should not be restyled in place.
8. **Size: S** for the page alone if it reads a shared constant; **M** if that slice also moves AdminSideNav.jsx (1,002 lines, hard-coded) onto the AF-8 single definition, which is the point. No backend unless the team chooses the menu-table route (OGC-529).

---

## Cross-cutting findings for this group

- **Numbering lives in four places:** Lab Number Format (`acessionFormat`, ALPHANUM prefix), Site Information/Configuration (`Accession number prefix` for SITEYEARNUM), Label Presets (pre-printed series), Order Entry (`validateAccessionNumber`). The D-088 suffix scheme is fixed in code that does not exist yet. One page should own the decision.
- **Language lives in three places:** Languages (which languages exist), Site Information/Configuration (default language, allow change, override switch), and the server filesystem plus Transifex (interface text and overrides), with Translations covering only the database layer. D-160 makes the gap matter for printed reports.
- **Logos live in two places:** Site Branding (screen) and Report Management (paper). Cross-link both ways.
- **Hard deletes in this group:** Calendar holidays (L-12) and Languages (L-01). Calendar's backend already supports `isActive`; Languages needs a deactivate path and must keep orphaned `localization_value` rows meaningful.
- **Unverified items to check before slicing:** admin-only enforcement on `/rest/supportedlocales` and `/rest/localizations` writes; SVG sanitisation on Site Branding uploads; how the Lab Number Select behaves for a site on PROGRAMNUM or a YEARNUM format; how 13 to 15 character legacy numbers render under ALPHANUM display.
