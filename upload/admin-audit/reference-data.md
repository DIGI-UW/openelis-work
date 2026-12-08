# Admin audit: REFERENCE DATA group

Code: `develop` at df503f65 (2026-10-11). Standard: `admin-redesign-frs.md` §7, §8 (AS-1 to AS-38), §5 (AF-11 to AF-16), register §9. All paths below are relative to `frontend/src/components/admin/` unless they start with `src/` (backend) or `designs/` (gallery).

## Summary

| Page | Route | Last substantive change | Grade | Size | One-line why |
|---|---|---|---|---|---|
| Dictionary | `DictionaryMenu` | 2026-09-24, #4405 (server paging); 2026-10-09 #4653 added one field | NEEDS RETHINK | M | Legacy Add/Modify/Deactivate bar over a 700+ row store that many features now lean on, with no category filter, no per-language names, a broken save-error path and the frozen-record check skipped |
| Microbiology Reference (Organisms, Antibiotics, AST Panels, Breakpoint Standards, Patient Origins) | `MicrobiologyReference/<section>` | 2026-10-09, #4646 (OGC-1383, Culture Setups section retired); built 2026-09-10 #3984/#4124 (OGC-782) | RECENT | | Built and reworked in the last five weeks and still moving under the Microbiology V2 roadmap |
| Sample Acceptance Checklist (All domains, Clinical, Environmental, Vector) | `SampleAcceptanceChecklist/<domain>` | 2026-08-21, #3946 (created in the silnas demo sync) | CONSISTENCY PASS | | Structure is right (one list per domain, inline edit, reorder, soft deactivate); fix table, Active switch, add-row position, enforcement double editor and English-only labels |
| Reflex Rules | `reflex` | 2026-08-14, #4057 (component and sample-type aware rules) | NEEDS RETHINK | L | Every rule renders as a full open form on one page; no list, search or summary; the gallery `test-rules-mvp-frs.md` already redesigns it with a new rule model |
| Calculated Values | `calculatedValue` | 2026-08-14, #4057 | NEEDS RETHINK (with Reflex) | L shared with Reflex (M alone) | Same card-of-forms architecture as Reflex, `eval()` validation, hard-coded strings; the register's consistency pass cannot fix the shape, and the test-rules spec merges it with Reflex |
| Test Management (legacy hub) | `testManagementConfigMenu` | 2026-10-06, #4578 (tiles cut to what still has no replacement) | RETIRE/MERGE | | 13 catalog tiles: 6 are the new Test Catalog, 7 are leftovers that each need a home (table below) |

### Test Management children: is the new Test Catalog a home yet?

| Child (tile label) | Route | Component (lines) | Covered by Test Catalog? | Proposed home | Grade |
|---|---|---|---|---|---|
| Tests | `TestCatalogList` | new catalog | Yes (it is the catalog) | Test Catalog › Tests | out of scope |
| Panels | `TestCatalogList?entity=panels` | new catalog | Yes | Test Catalog › Panels | out of scope |
| Sample Types | `SampleTypeEditor` | new catalog | Yes, incl. order and test assign (old `SampleTypeOrder`, `SampleTypeTestAssign` redirect, Admin.jsx:205-214) | | out of scope |
| Lab Units | `LabUnitManagement` | new catalog | Yes, incl. assigned tests and display order (old `TestSection*` redirect, Admin.jsx:219-229) | | out of scope |
| Import Catalog (CSV) | `CatalogImport` | new catalog | Yes | | out of scope |
| View Test Catalog | `TestCatalog` | `testManagement/ViewTestCatalog.jsx` (490) | Mostly. Browsing, status and lab-unit filtering are in `TestCatalogList`. Missing: a whole-catalog export / printable review | Export on Import Catalog (AS-33 "export in the same format as import") | RETIRE |
| Test Activation | `TestActivation` | `testManagementConfigMenu/TestActivation.jsx` (1481) | Per test only: Active switch in Basic Info (`testCatalog/sections/BasicInfoSection.jsx:891-903`); sample type active in `SampleTypeEditor`. No batch activate/deactivate in the list | Batch bar Deactivate / Reactivate on `TestCatalogList` (AS-12); the list already has a batch bar (`TestCatalogList.jsx:494`) | MERGE |
| Test Orderability | `TestOrderability` | `testManagementConfigMenu/TestOrderability.jsx` (577) | Per test only: Orderable switch (`BasicInfoSection.jsx:949-956`). No batch | Batch action "Orderable / Not orderable" on `TestCatalogList` | MERGE |
| Set Panel Order | `PanelOrder` | `testManagementConfigMenu/PanelOrder.jsx` (324) | No. Panel editor sections are basic-info, tests, terminology, localization (`testCatalog/panelSectionConfig.js:12-17`); no display order | A "Display order" section in the Panel editor, as Sample Types and Lab Units have; backend `/rest/PanelOrder` exists | MERGE |
| Manage Methods | `MethodManagement` | `testManagement/ManageMethod.jsx` (332) | Partly: the test editor links methods and creates one inline (`sections/MethodsSection.jsx:57-61`). The master list and rename live only here | Test Catalog › Methods sidebar child | RECENT (rebuilt 2026-10-06 #4578); move, then consistency pass |
| Units of Measure | `UnitsOfMeasure` | `testManagement/UnitsOfMeasure.jsx` (315) | Partly: the test editor creates a unit inline (`sections/SampleResultsSection.jsx:265-282`). Edit and list only here | Test Catalog › Units of Measure sidebar child | RECENT (built 2026-10-06 #4578); move, then consistency pass |
| Add result select list | `ResultSelectListAdd` | `testManagementConfigMenu/ResultSelectListAdd.jsx` (512) | Per test only: options are picked from the dictionary or typed free (`SampleResultsSection.jsx:490-552`). The bulk "create one option and add it to N tests" has no home | Dictionary row action "Add to tests…", or drop the bulk need | MERGE (needs a product decision) |
| Rename existing result list options | `SelectListRenameEntry` | `testManagementConfigMenu/SelectListRenameEntry.jsx` (378) | No. It edits the English and French names of select-list dictionary entries via `/rest/EntityNamesProvider`; the Dictionary page cannot edit per-language names | Dictionary, with one input per language (AS-37) | MERGE |

Hub tiles that are not catalog children: Reflex, Calculated Values, Programs, Environmental Compliance Standards (`TestManagementConfigMenu.jsx:111-134`). Reflex and Calculated already have sidebar entries; Programs has one; Environmental Compliance Standards is reachable only from this hub (L-07), so it must get its sidebar entry (AF-5) before the hub goes.

Already gone (routes redirect, Admin.jsx:178-248): `TestAdd`, `TestModifyEntry`, `TestRenameEntry`, `UomManagement`, `UomCreate`, `UomRenameEntry`, `PanelManagement`, `PanelCreate`, `PanelTestAssign`, `PanelRenameEntry`, `SampleTypeManagement`, `SampleTypeCreate`, `SampleTypeOrder`, `SampleTypeTestAssign`, `SampleTypeRenameEntry`, `TestSectionManagement`, `TestSectionCreate`, `TestSectionOrder`, `TestSectionTestAssign`, `TestSectionEdit`, `TestSectionRenameEntry`, `MethodCreate`, `MethodRenameEntry`. Deleted 2026-10-03 (#4528); six of them restored 2026-10-06 (#4578) because they had no replacement.

---

## 1. Dictionary

1. **Route, label, files.** `/MasterListsPage/DictionaryMenu` (Admin.jsx:354). Sidebar "Dictionary Menu" (`dictionary.label.modify`, AdminSideNav.jsx:906-912), icon `CharacterWholeNumber` shared with Lab Number (L-11). Component `menu/DictionaryManagement.jsx` (843 lines). Backend `src/main/java/org/openelisglobal/dictionary/controller/rest/DictionaryMenuRestController.java` (180), `DictionaryRestController.java` (357).
2. **Recency.** Last substantive UI change 2026-09-24, #4405 (Carbon server paging, 65+/113-). 2026-10-09 #4653 added the Sample Container "population" dropdown (DictionaryManagement.jsx:587-608). 2026-09-08 #4213 query-cache refetch. Structure (legacy action bar plus modal) is unchanged from before May. Not RECENT.
3. **What it holds.** `clinlims.dictionary` rows (`Dictionary` valueholder): category (`dictionary_category`), entry text (`dictEntry`), local abbreviation, active Y/N, LOINC code, container population (Sample Container category only). Endpoints: `GET /rest/DictionaryMenu?startingRecNo=`, `GET /rest/SearchDictionaryMenu?search=Y&searchString=`, `GET /rest/dictionary-categories`, `GET/POST /rest/Dictionary[?ID=]`, `POST /rest/DeleteDictionary?ID=a,b` (soft: sets `is_active=N`, `DictionaryServiceImpl.java:81-87`). Actions: Add, Modify (one selected row), Deactivate (one or more selected rows), search by entry text, page.
   The dictionary is now the store behind result select-list options, Sample Acceptance Checklist items (`SampleAcceptanceChecklistServiceImpl.java:130-147`), sample container types with population (planned to become Container Types, R-14), rejection reasons and pathology/cytology code lists.
4. **Users.** Implementer at setup (load coded lists); lab admin occasionally (add a rejection reason, fix a typo). A few times a month at most after go-live.
5. **Gaps against the standard.**
   - AS-11, AS-16: legacy Add / Modify / Deactivate button bar (`DictionaryManagement.jsx:510-674`) over checkbox-selected rows (`TableSelectRow name="selectRowRadio"`, 349-364). Modify works only with exactly one row selected (115-119).
   - AS-17, AS-28: create and edit in a Carbon `Modal` (529-665).
   - AS-10, AS-11: Active is a raw "Y"/"N" column and a Y/N `Dropdown` in the modal (620-637, `itemToString` returns `item.id`). No Status filter; inactive rows mix with active ones. Reactivation only by editing the row and choosing "Y".
   - AS-22: Deactivate runs immediately with no confirmation and no in-use warning (427-436), though entries are referenced by results and test options.
   - AS-5, AS-9: no Category filter; search matches only the entry text (`getPagesOfSearchedDictionaries` uses `dictEntry`, `DictionaryServiceImpl.java:119-124`), not abbreviation or LOINC. Search text is not URL-encoded (`searchString=${panelSearchTerm}`, line 99) and not kept in the URL.
   - AS-13, AS-14: two pagers at once (`ServerPageArrows` at 725 and Carbon `Pagination` at 795); page size fixed; "Showing a - b of N" is a hand-built `h4` (689-699).
   - AS-36: hard-coded "not available" for a missing category (184, 228); `alt="Config Image"` (375, dead branch: no `value` column exists).
   - AS-37: entries have localization rows (`Localization` created on insert, `DictionaryServiceImpl.java:62`) but the page edits one language only; per-language names are edited on a different page (`SelectListRenameEntry`).
   - AS-19: LOINC validation is commented out (657-660) while `ResultSelectListAdd.jsx:88-93` validates the same field.
   - AS-1: no description line; AS-32 no History; AS-34 no empty or error state; AF-11 crumb is fine (`Home / Admin Management / Dictionary Menu`, 469-478), but the label should be "Dictionary".
6. **Functional problems.**
   - Save errors cannot reach the user: the error branch returns `(ResponseEntity<?>) ResponseEntity.badRequest()` (`DictionaryRestController.java:237`), a cast of a `BodyBuilder` that will throw at runtime, so a duplicate or frozen entry likely surfaces as a generic 500 and the page shows "error.add.edited.msg" (code reading; runtime UNVERIFIED).
   - The frozen-record check is computed and ignored: `checkForDictionaryFrozenCheck(form)` is assigned to a local that is never used and `update(dictionary)` is called without it (`DictionaryRestController.java:201-202`), so an entry already used by stored results can be renamed, changing what historical results display (code reading).
   - Dirty-field tracking is dead: `componentMounted.current[dictionaryEntry]` indexes a boolean (DictionaryManagement.jsx:311-321), so every update sends all three fields as dirty.
   - No category management (categories are seeded only); the gallery `designs/admin-config/data-dictionary.md` (2026-03) asks for category CRUD, usage counts, import/export and duplicate detection, none built.
   - Duplicates the editing of entries owned by feature pages: Sample Acceptance items and select-list options can be renamed or deactivated here as well as on their own pages (AS-20).
   - Gallery spec distance: far. Spec has a category rail (register says: becomes a Category filter, AS-5), usage tracking, import/export, hierarchy; develop has none.
7. **Grade: NEEDS RETHINK.** The register's consistency pass (AS-11, AS-16, AS-17) would restyle a page whose real problems are model and workflow: no category view over a large shared store, names in one language with the translations edited elsewhere, no usage shown before deactivating, and a save path that cannot report errors. The page should also absorb "Rename existing result list options" and decide where the bulk "add option to tests" goes. It is the natural home for two of the hub's orphans.
8. **Size: M.** One type B list with Category and Status filters, in-place edit with per-language inputs, usage count on deactivate. Backend likely: category filter and wider search on the list endpoint, a usage-count query, fixing the error path and frozen check; Import/Export (AS-33) would add more.

## 2. Microbiology Reference

1. **Route, label, files.** `/MasterListsPage/MicrobiologyReference/:section/:detailId?` (Admin.jsx:74-77). Sidebar group "Microbiology reference data" with five children from `microbiologyReference/sectionConfig.js:4-25` (Organisms, Antibiotics, AST Panels, Breakpoint Standards, Patient Origins). Files: `MicrobiologyReferenceAdmin.jsx` (142), `ReferenceDataPage.jsx` (441), `AstPanelPage.jsx` (627), `BreakpointPage.jsx` (972), `BreakpointRuleModal.jsx` (270), `ReferenceEditModal.jsx` (209), plus helpers (~500).
2. **Recency: RECENT.** Built 2026-09-10 (OGC-782, #3984 and #4124); 2026-10-09 #4646 (OGC-1383, Microbiology V2 baseline) removed the Culture Setups section and the workflow column. The register row R-09 still lists six sections including "Culture Methods"; there are now five.
3. **What it holds (brief).** Organisms, antibiotics and patient origins via `/rest/microbiology/admin/reference/{resource}` (GET, POST/PUT, `PATCH …/active`); versioned AST panels (`…/ast-panels/{id}/versions`); breakpoint standards with rules, activation by effective date, archive, and an import preview/apply (`/rest/microbiology/admin/breakpoints/...`, `api.js:79-132`).
5. **Gaps to carry into a later pass (not graded now).** AS-4 / L-06: Carbon `Tabs` repeat the sidebar children (`MicrobiologyReferenceAdmin.jsx:109-135`). AS-16, AS-17: add and edit in `ComposedModal` (`ReferenceDataPage.jsx:403-436`, `AstPanelPage.jsx:382`). AS-11: row `OverflowMenu` (`ReferenceDataPage.jsx:316-363`, `AstPanelPage.jsx:337-360`). AF-11: Home crumb links to `/Dashboard` (line 56). Fix R-09's section list in the register.
7. **Grade: RECENT.** Reworked within the window and still changing under the V2 roadmap (plating templates, D-165, are still to join).

## 3. Sample Acceptance Checklist

1. **Route, label, files.** `/MasterListsPage/SampleAcceptanceChecklist/{all|clinical|environmental|vector}` (Admin.jsx:373-376; sub-router `sampleAcceptance/SampleAcceptanceChecklistSetup.jsx`, 41 lines). Sidebar group "Sample Acceptance Checklist" with four children (AdminSideNav.jsx:845-888). Page `sampleAcceptance/SampleAcceptanceChecklistDomain.jsx` (585). Backend `src/main/java/org/openelisglobal/sampleacceptance/controller/rest/SampleAcceptanceRestController.java`.
2. **Recency.** Created 2026-08-21 in #3946 "Sync/demo silnas into develop" (S-09, OGC-580); no UI change since. By date this falls inside the RECENT window, but it arrived in a bulk demo-branch sync, not a reviewed admin build, and does not follow the standard, so it is graded below. Product owner may override to RECENT.
3. **What it holds.** Checklist items stored as `dictionary` rows in per-domain categories (lab-wide plus Clinical, Environmental, Vector), each with label, active, display order; per-domain enforcement MANDATORY / OPTIONAL / OFF stored in `site_information` rows `sampleAcceptCheck.clinical|environmental|vector` (domain `sampleEntryConfig`, `liquibase/3.5.x.x/047-sample-acceptance-checklist.xml:55-93`). Endpoints: `GET /rest/sample-acceptance-checklist/admin?domain=`, `POST …/admin/items`, `PUT …/admin/items/{id}` (label, active), `POST …/admin/items/reorder`, `PUT …/admin/enforcement/{domain}`. Actions: add item, edit label and active in place, move up/down, set enforcement; domain pages show lab-wide items as inherited or superseded.
4. **Users.** Lab admin or quality manager at setup and before an accreditation visit (switch Optional to Mandatory); rarely otherwise.
5. **Gaps against the standard.**
   - AS-8: a raw HTML `<table>` with inline styles and hard-coded hex colours (`#f4f4f4`, `#525252`, `#a8a8a8`), not a Carbon `DataTable` (SampleAcceptanceChecklistDomain.jsx:44-55, 285-501, 527-575). Will not follow the Carbon theme.
   - AS-10, AS-11: Active is a `Select` inside the open row (335-360) and a read-only tag in the closed row (414-428), not an Active switch; no Status filter.
   - AS-17: Add opens its row at the bottom of the table (454-499) and the Add button sits below the table (503-510), not in a toolbar.
   - AS-20, AS-27: the enforcement `Select` saves on change with no Save (177-194) and the same three values are listed as settings in Configuration (FRS Appendix B, `sampleAcceptCheck.*`) and, as `text` rows in the `sampleEntryConfig` domain, probably also show as free-text fields on the legacy Order Entry Configuration page (UNVERIFIED). One value, up to three editors.
   - AS-29, AS-30: switching a domain to MANDATORY blocks reception for incomplete checklists, yet it saves instantly with only a toast.
   - AS-36: server error messages are English literals shown verbatim (`notify(…, json.error)` at 146, 168, 184; strings at `SampleAcceptanceRestController.java:377-378`). French for `sampleAcceptance.title` reads "Exemple de liste de contrôle…" ("Example of…"), a mistranslation.
   - AS-37: items are stored with an English localization only (`SampleAcceptanceChecklistServiceImpl.java:137-141`); the S-09 spec (`designs/sample-collection/pre-analytical-eligibility-gate.md` FR-01) asks for an i18n label. A French-speaking receptionist sees English items.
   - AF-11 / L-05: crumb parented under Order Entry Configuration (196-207). AS-1: no description line. AS-32: no History. AS-34: loading is an `InlineLoading`, no error state (229-231).
   - AS-4 / AS-5: the four sidebar children are defensible (each domain has its own list and its own enforcement value, so the user goes *to* it), but the title changes per child (the title gets a dash and the domain name appended, 217-225, against AS-2), and "All domains" is the lab-wide fallback list, not a union of the domains; label it "Lab-wide".
6. **Functional problems.**
   - Override is all or nothing by design (`listForDomain`, `SampleAcceptanceChecklistServiceImpl.java:62-75`): adding a single Clinical item silently drops every lab-wide item for Clinical. The page only reveals this after the fact ("superseded", 512-525). A warning on the first domain item is needed.
   - Each move up/down is one POST (156-175); no drag and no keyboard reorder beyond the chevrons.
   - The items are also editable on the Dictionary page (see Dictionary §6).
   - Past acceptance records snapshot the label (`SampleAcceptanceRecord.java:168-171`), so renaming is safe for history.
7. **Grade: CONSISTENCY PASS.** The model and page shape match S-09 and the standard's type B with domain children; what is wrong is surface: non-Carbon table, Active as a select, add row placement, autosaved high-impact enforcement, English-only labels. Apply AS-8, AS-10, AS-11, AS-17, AS-29/30 for MANDATORY, AS-36, AS-37, AF-11, and resolve AS-20 by making enforcement either here or in Configuration (one editor, the other read-only with a link).

## 4. Reflex Rules

1. **Route, label, files.** `/MasterListsPage/reflex` (Admin.jsx:82). Sidebar group "Reflex Tests Configuration" › "Reflex Tests  Management" (double space, L-15), placed first in the sidebar (AdminSideNav.jsx:313-327). Files `reflexTests/ReflexTestManagement.jsx` (37), `reflexTests/ReflexRuleForm.jsx` (1430), shared `ruleBuilderAccordion.css`. Backend `src/main/java/org/openelisglobal/testreflex/controller/rest/TestReflexRuleRestController.java`.
2. **Recency.** Last substantive change 2026-08-14, #4057 (alert, calculated and reflex rules made component and sample-type aware); 2026-08-16 #4065 fixes; 2026-10-03 #4528 prop-warning fixes only. Card-of-forms layout unchanged since before May. Not RECENT (the August change was model plumbing, not page structure).
3. **What it holds.** Tables `reflex_rule`, `reflex_rule_condition`, `reflex_rule_action` (plus legacy `TEST_REFLEX` rows read by `ReflexCalcViewServiceImpl`). Per rule: name, overall ANY/ALL, conditions (sample type, test, component, relation, value or normal-range relation), actions (add test on sample type, notification), active. Endpoints `GET /rest/reflexrules[?id=]`, `GET /rest/reflexrule-options`, `POST /rest/reflexrule`, `POST /rest/activate-reflexrule/{id}`, `POST /rest/deactivate-reflexrule/{id}`, plus `/rest/test-display-beans[-map]`. No delete (good, AS-21).
4. **Users.** Implementer at setup; lab admin rarely (new algorithm, guideline change).
5. **Gaps against the standard.**
   - AS-8, AS-9, AS-13: there is no list. Every rule loads and renders as a full form with its own name field, toggle and Accordion (ReflexRuleForm.jsx:600-1424); no search, no filter by test, no paging. With dozens of rules this is one very long page.
   - AS-6: an `Accordion` per rule is used to open the record (657-665).
   - AS-11: active shown three ways: a Toggle (628-637) that saves immediately, a disabled Checkbox labelled with the raw string `"Active: " + rule.active` (643-650), and the record state.
   - AS-17: "Add rule" appears only under the last rule (1411-1421) and appends a blank form at the bottom.
   - AS-25, AS-26: every failed save shows `error.duplicate.calculationname` ("Duplicate Calculation Name or Error while saving", 477); after success the Save button is disabled by `document.getElementById` (466-467).
   - AS-36: "Invaid Numeric Value" hard-coded with a typo (581); `aria-label="toggle button"` (630).
   - AS-19: numeric check rejects negative decimals and values like ".5" (`/^\d+\.\d+$/`, 561, 576).
   - AS-1: no description; AS-32 no History; AS-35 a deep link `?id=` from the Test Catalog shows that rule alone with no way back to the list (102-110).
   - AF-1, AF-11: sits in its own sidebar group instead of under Test Catalog (§3.1 target).
6. **Functional problems.**
   - Spinner can stay forever when rules exist but none has a condition with a sample type (`setLoading(false)` only if `processedAny`, 181-185; code reading, UNVERIFIED at runtime).
   - `console.debug` of every saved rule and options payload (509, 538).
   - A lab manager cannot see what a rule does without opening it; ANY/ALL is jargon; test picker is a flat dropdown per sample type. These are the problems listed in `designs/admin-config/test-rules-mvp-frs.md` §1.1 (draft, 2026-05-11, unbuilt).
   - Read-only summary already exists in the test editor (`testCatalog/sections/ReflexCalcSection.jsx`), which deep-links here.
7. **Grade: NEEDS RETHINK.** A consistency pass cannot turn "all records as open forms" into a list with in-place edit; the page needs a list with a one-line rule summary, search by test, and an editor. The gallery already has the target (Test Rules MVP), which merges Reflex and Calculated Values into one page; the register's R-06 agrees (Redesign to that spec, conformed: deactivate not delete, no overflow, route `reflex` not `/admin/testRules`).
8. **Size: L.** The spec introduces a typed condition AST, semantic predicates, analyzer parameters and a migration of existing rules (spec OQ-2, OQ-3): substantial new backend. A smaller M option exists: a type B list plus the existing form as the open row, reusing current endpoints.

## 5. Calculated Values

1. **Route, label, files.** `/MasterListsPage/calculatedValue` (Admin.jsx:83). Sidebar "Calculated Value Tests Management" under "Reflex Tests Configuration" (AdminSideNav.jsx:321-326). File `calculatedValue/CalculatedValueForm.tsx` (1253). Backend `src/main/java/org/openelisglobal/testcalculated/controller/rest/CalculatedValueRestController.java`.
2. **Recency.** Last substantive change 2026-08-14, #4057 (component-aware operands and result); 2026-05-15 #3604 persisted the toggle. Not RECENT.
3. **What it holds.** Tables `calculation`, `calculation_operation`, `result_calculation`. Per calculation: name, ordered operations (test result with sample type, test and component; math function; number; patient age or weight), target sample type/test/component, result value for coded or text targets, note, active. Endpoints `GET /rest/test-calculations[?id=]`, `GET /rest/math-functions`, `POST /rest/test-calculation`, `POST /rest/activate-test-calculation/{id}`, `POST /rest/deactivate-test-calculation/{id}`. No delete.
4. **Users.** Implementer at setup (eGFR, LDL, ratios); rarely after.
5. **Gaps against the standard.** Same shape as Reflex: all calculations render as open forms (818-1240), Accordion per record (864-872, AS-6), Toggle plus `"Active: " + calculation.active` Checkbox (841-860, AS-11, AS-36), Add only under the last card (1237). AS-36: "Invalid Calculation Logic : " (533), "Patient Age(Years)", "Patient Weight(Kg)" (691-692) hard-coded. Layout computed from `window.innerWidth` at render (877-893). AS-1, AS-9, AS-13, AS-32 as Reflex.
6. **Functional problems.** Formula validity is checked by client-side `eval()` after string substitution (476-496): admin-only, but any expression the substitution misses either passes or throws a browser error message straight into the toast. Two `console.log` of operations (236, 255). No preview of the formula or a test value (spec §3.4). Coded-output calculations need a decision table the page cannot express (spec §3.4a, §4.2b).
7. **Grade: NEEDS RETHINK, together with Reflex.** The register says consistency pass (AS-1, AS-11), but the card-of-forms layout is the defect and the gallery spec folds this page into Test Rules. Restyling it alone would be thrown away by the Test Rules build.
8. **Size:** part of the Test Rules L; M if done alone as a list plus formula-bar editor on current endpoints.

## 6. Test Management (legacy hub)

1. **Route, label, files.** `/MasterListsPage/testManagementConfigMenu` (Admin.jsx:170-173). Sidebar "Test Management" (AdminSideNav.jsx:736-742, icon `ResultNew`). File `testManagementConfigMenu/TestManagementConfigMenu.jsx` (228): two headed groups of `ClickableTile`s, 13 catalog tiles (30-109) and 4 rule tiles (111-134).
2. **Recency.** 2026-10-03 #4528 cut it to the new editors; 2026-10-06 #4578 restored six orphan pages and their tiles. The hub itself is a tile list; the content is the children.
3. **What it holds.** Links only. Child pages and their data are in the table at the top.
4. **Users.** Implementer at setup; admin occasionally when they need one of the orphan tools.
5. **Gaps.** AF-3: duplicates sidebar entries (Tests, Panels, Sample Types, Lab Units, Import, Reflex, Calculated, Programs). AF-11: every child's crumb is parented under "Test Management" (`ManageMethod.jsx:36-47`, `UnitsOfMeasure.jsx:36-44`, `PanelOrder.jsx:26-40`, `TestActivation.jsx:81-90`); `PanelOrder`'s crumb links to `PanelManagement`, which now redirects to the Panels list (PanelOrder.jsx:33-36). L-11: icon shared with Legacy Admin.
   Child-page gaps (for whoever gives them a home):
   - Test Activation (1481 lines), Test Orderability (577), Panel Order (324), Add result select list (512), Rename options (378): pre-Carbon-standard pages with nested `Section`/`Heading` stacks, checkbox grids, Submit and confirm `Modal` (AS-24, AS-28), hard-coded "Inactive Sample Types" with a TODO (`TestActivation.jsx:1113-1114`), French-name TODO (`ResultSelectListAdd.jsx:437`), rename in a modal (`SelectListRenameEntry.jsx:249-365`).
   - Manage Methods and Units of Measure (built 2026-10-06): proper DataTable with search, but add and edit in a `Modal` (AS-16, AS-17: `ManageMethod.jsx:300-326`, `UnitsOfMeasure.jsx:282-309`); no Status filter (AS-10); methods cannot be deactivated from the page (status is read-only and set by use, `ManageMethod.jsx:51-53`); units have no active flag in the model at all (`UnitOfMeasureRestController` has GET/POST/PUT only), so AS-21/AS-22 needs a schema change. French name is required for methods regardless of the lab's languages (`ManageMethod.jsx:155-161`, AS-37 asks for one input per active language).
6. **Functional problems.** The hub is the only way to reach Methods, Units of Measure, Panel Order, Test Activation, Test Orderability, the two select-list pages, View Test Catalog and Environmental Compliance Standards. Methods has a much larger gallery spec (`designs/admin-config/methods.md`, OGC-214: documents, instruments, reagents, deactivation with reassignment) that develop does not attempt. No catalog export exists anywhere (View Test Catalog was the read-only substitute).
7. **Grade: RETIRE/MERGE.** Per FRS Q-6, it hides once its orphans have homes. Concretely: Methods and Units of Measure become Test Catalog sidebar children; Test Activation and Test Orderability become batch actions on the Tests list; Panel Order becomes a Panel editor section; Rename options folds into Dictionary; Add result select list needs a decision (Dictionary row action or drop); View Test Catalog retires once Import Catalog offers export; Environmental Compliance Standards gets its sidebar entry (AF-5).
8. **Size of the merge work: S to M overall**, mostly frontend. Backend: batch activate/orderable can reuse `/rest/TestActivation` and `/rest/TestOrderability`; panel order reuses `/rest/PanelOrder`; catalog export and unit deactivation are new backend.

---

### Notes and unverified items

- Dictionary save error path and skipped frozen check are from code reading of `DictionaryRestController.java:196-238`; not exercised at runtime (UNVERIFIED).
- Whether `sampleAcceptCheck.*` rows render on the legacy Order Entry Configuration page depends on `ConfigMenuDisplay` listing every row in `sampleEntryConfig` (UNVERIFIED).
- Reflex infinite-spinner case is from code reading (UNVERIFIED).
- Register R-09 is stale: Culture Methods is gone (OGC-1383, 2026-10-09). Register R-07 (Calculated Values: consistency pass) and R-13 (Dictionary: consistency pass) are graded harder here; reasons are in the entries.
