# Reflex Rules and Calculated Values
## Functional Requirements Specification, v2.5

| | |
|---|---|
| **Status** | Draft for review |
| **Date** | 2026-12-16 |
| **Owner** | Casey Iiams-Hauser |
| **Change log** | v2.5 (2026-12-16): rules also read the sampling site of an environmental or vector order: its site questions, numbers in formulas and coded or yes/no answers in conditions, read as they stood on the collection date (TR-23a, TR-23b, N-18, D-437, Q-6). Needed for wastewater: loadings and normalization divide by flow and population served, which belong to the site, not the order. v2.4 (2026-12-09): rules read patient and order information as inputs: patient age and sex, and any answer to an Additional Information patient question, an order question or a program question, numbers in formulas and coded or yes/no answers in conditions; a rule that needs a question no test asks offers to add it to the test (TR-23a to TR-23d, D-436). Also: numeric formulas get a visual builder as the main editor, with typing as the quick path (CV-6, CV-6a to CV-6d, D-434); Try it for reflex rules (RX-13); a formula that reads a patient value the patient record lacks writes nothing, and age is taken at collection (CV-10a, CV-10b, D-435); a test whose triggering result is corrected is flagged (RX-14); the added test and its note name the rule and link to it, and rows show when the rule last ran (RX-11, TR-2a); rules that cannot add an inactive test say so (TR-31, RX-15); the save toast says a rule applies from now on (TR-17). Checked against `develop`: CV-5 is shipped (entered values are kept with an internal note), RX-3 now states what develop does with another sample type (Q-3, Q-4 closed). Long list sentences show three lines with Show all (TR-3). v2.3 (2026-12-09): custom text added in two places: an optional message to the technician on Add test (RX-4), and "Use different text for this rule" on Notify, as Result Delivery's alert rules have (RX-8a); D-433. v2.2 (2026-12-09): keeps the admin standard's Active switch so every admin list stays the same and no other page is reworked; the switch now shows its state in words beside it, and switching a rule off first explains what stops and what stays (TR-2, TR-8, TR-18, D-425 revised again; Q-6 closed). v2.1 (2026-12-09): activation labelled and explained as on Programs. Both pages are built on the Programs list and editor shell instead of new shared components (§1.2, D-432); Duplicate moves into the open row. v2.0 (2026-12-09): rebuilt from the Test Rules Authoring MVP FRS (2026-05-11) on the Admin standard and the current spec format. Two pages on one engine instead of one Test Rules page; rules edit in the list row; analyzer values are result components, not a QC-table link; coded calculated values group their outcomes in one rule; AMR hooks (AST agent input, Suggest) and a Notify action added; Delete, the overflow menu, client-side evaluation and the required cross-sample reason removed. What happened to each May requirement is in §17. |
| **Jira** | Epic **OGC-730** stays as the one ticket for this work; the developer slices it (D-431). |
| **Verified against** | `DIGI-UW/OpenELIS-Global-2` `develop` at `bd6c7194` (2026-12-09): `ReflexRule`, `ReflexRuleCondition`, `ReflexRuleAction`, `ReflexRuleOptions`, `ReflexRuleConfigurationHandler`, `ReflexTestManagement.jsx`, `ReflexRuleForm.jsx`, `Calculation`, `Operation`, `CalculationExpression`, `TestCalculationServiceImpl`, `CalculatedValueForm.tsx`, `ResultLimit`, `TestCalculatedUtil`, `TestReflexUtil`, `ReflexAction`, `frontend/src/languages/en.json` |
| **Builds on** | Additional Information (OGC-1144, patient screen and order questions), Test Catalog Order questions (SolAura workflow FRS W-24), Programs questionnaires (OGC-781), Admin Redesign FRS v1.1 (Part B, the admin standard; register rows R-06, R-07), Microbiology (AMR) v3.2 FRS (R-04 suggestion strip, R-05 reflex AST input), Result Delivery FRS v0.3 (outbox, Templates, Distribution Lists), Reference Data Config FRS (import impact check, §4.13), Test Catalog CSV import (OGC-1194) |
| **Governing decisions** | D-002, D-111, D-112, D-230, D-235, D-239, D-259, D-269, Admin Redesign D-193 to D-198 (cited by spec name because of the ID collision noted in that FRS), and new D-420 to D-437 (§15) |
| **Supersedes** | `test-rules-mvp-frs.md` and its four previews (§18) |

---

## Lab Context

### Current State

Two kinds of automation sit behind a lab's results. A **reflex rule** adds a follow-on test when a result meets a condition: a reactive HIV screen adds the confirmatory test, a TSH outside its normal range adds free T4, and a blood culture bottle that turns positive adds a Gram stain. A **calculated value** works a result out from other results: eGFR (estimated glomerular filtration rate, a kidney function estimate) from creatinine and the patient's age, LDL cholesterol from total cholesterol, HDL and triglycerides, or the interpretation of an Ebola PCR (polymerase chain reaction) test from its target call and its internal control.

An implementer sets these up when a lab goes live, and a lab administrator adjusts them afterwards, on two admin pages: Reflex Tests Management and Calculated Value Tests Management. The national public health laboratory in Papua New Guinea keeps 29 reflex rules. Rules can also be loaded from a spreadsheet through the catalog import, which shipped in December 2026. When a technician saves a result, OpenELIS checks the rules and adds the follow-on test or writes the calculated result.

### Pain

Both pages show every rule as a full, open form on one long page, with no list, no search and no summary. To find which rule adds the HIV confirmatory test, an administrator scrolls through 29 forms and opens each one. The condition builder asks for an "Over All Option" of Any or All, which few people read as "or" and "and". A formula is built one token at a time from four Add buttons, with no preview, so a missing bracket first shows up at result entry. Every failed reflex save says "Duplicate Calculation Name or Error while saving", whatever went wrong.

Some failures reach patients. Until November 2026 a calculated value rule could read its own result, so a urea of 5.5 entered by a technician was stored as 11 without any message. A coded interpretation, such as Positive, Negative or Invalid for the Ebola PCR, needs one rule per answer. When two of those rules both match, nothing decides which answer wins, and when none matches the interpretation is left blank with no sign that a rule was expected to fill it. There is no "critically high" condition, so administrators copy numbers from the test catalog into rules, and the rules go stale when the catalog changes. Microbiology cannot write a rule such as "if meropenem is resistant on *Pseudomonas*, add the carbapenemase test", which the AMR (antimicrobial resistance) module needs.

### What Changes

Each page opens on a searchable list that states every rule as a sentence: "When HIV 1/2 screen is Reactive, add HIV confirmatory test and show the technician a message." An administrator finds the rules for a test by typing its name, opens one in place, changes it with plain choices (is outside the normal range, is critically high, is any of) and sees the sentence update before saving. A calculated value is built from plain blocks (a test result, a number, "divide by", "smallest of", "if the patient is female"), or typed as a formula such as `142 * min(@Creatinine / 0.7, 1) ^ -0.241` by someone who prefers to, and tried out on sample numbers on the same screen before it is saved. Reflex rules can be tried the same way. A coded interpretation is one rule with its outcomes in order and an Otherwise line, so every result gets exactly one defined answer. Rules can also suggest a follow-on test on a microbiology isolate instead of adding it, and send an email to the infection control team once a resistant result is validated.

---

## 1. Overview

This FRS specifies the two admin pages that author OpenELIS's result automation, and the changes to the rule engine they need. The pages stay separate, because a lab thinks of "tests we add" and "results we work out" as different jobs and their editors differ, but they share one list pattern, one condition builder and one picker (D-420).

| | `develop` today | This FRS |
|---|---|---|
| Rule list | Every rule an open form on one page; no search | Admin record list (type B): search, filters, Status, one sentence per rule, Edit in the row |
| Conditions | Any / All over flat rows; equals, does not equal, numeric comparisons, between, inside or outside the normal range | All / any in plain words; above or below the normal range; critically high, low or either; is any of / is none of for coded answers; an antibiotic's interpretation on an isolate |
| Reflex actions | Add one test (any sample type) with internal and external notes and a technician message | Add a test or a panel; Suggest a test (on isolates); internal and external notes; Notify a distribution list |
| Calculated values, numbers | Token buttons, no preview, operators, normal range checks, patient age | Visual builder of plain blocks, or a typed formula for those who prefer it; min, max, power, if, patient sex; tried on sample values before saving |
| Calculated values, coded answers | One rule per answer; no precedence; blank when nothing matches | One rule per output, outcomes in order, first match wins, required Otherwise |
| Analyzer values (Ct, melting point, band calls) | Readable today as result components of a test | Same: picked as the test's component; no new catalog data (D-422) |
| Safety guards | Self-reference, cycles and two rules on one output refused (OGC-1587) | Kept, with messages naming the rules and tests |
| Delete and activation | Calculated values can be removed; a rule's on or off state is an unlabelled toggle | No delete. The Active switch shows "Active" or "Inactive" beside it; switching off explains what stops and what stays before it happens (D-002, D-425) |

### 1.1 Navigation and URL

| Page | Sidebar | Breadcrumb | Route |
|---|---|---|---|
| Reflex Rules | Admin › Resources › Test Catalog › Reflex Rules | `Home / Admin Management / Test Catalog / Reflex Rules` | `/MasterListsPage/reflex` (existing) |
| Calculated Values | Admin › Resources › Test Catalog › Calculated Values | `Home / Admin Management / Test Catalog / Calculated Values` | `/MasterListsPage/calculatedValue` (existing) |

- Query parameters (Admin Redesign AF-15): `?q=` search, `?status=active|inactive|all`, `?test=<testId>` rules that read or write a test (used by the Test Catalog editor's Reflex & Calc section), `?sampleType=<id>`, `?id=<ruleId>` opens that rule's row, and on Calculated Values `?output=number|answer`.
- The May route `/MasterListsPage/testRules` and `/admin/testRules` are not built.
- Both pages keep the Admin role gate until privilege-based access lands (§7).

### 1.2 Built on the Programs page

Programs (Admin › Resources › Programs, `ProgramManagement.jsx`, built in #3979) is already the same kind of page: a searchable list of records, each opened in its row into an editor with the builder on the left and a live example on the right, an Add that opens a new editor at the top, and a Deactivate confirmation that says what stops and what is kept. Both rule pages reuse that work instead of building the admin shared components from nothing (D-432):

| From Programs | Used here as |
|---|---|
| List shell: toolbar search, a filter, Add opening a new editor at the top, expandable rows with the editor inside, empty state | TR-2 to TR-13 |
| Deactivate confirmation body that names what stops, what is kept and that it can be reactivated, with a count when one is known and a version without it | TR-18, shown when the Active switch is turned off |
| Editor layout: builder column (9 of 16) and an example column (7 of 16) that updates as the user edits | TR-14; the example column holds the sentence and Try it (CV-9, CV-15) |
| Answer options shown as tags with add and remove | TR-27 value picker for "is any of" |

The shell is lifted out of `ProgramManagement.jsx` into a shared admin record list once, and Programs moves onto it in the same work. That gives Programs its admin register fixes at no extra cost (Admin Redesign R-12: the overflow menu becomes the standard Active switch, with Programs' confirmation kept for switching off; "Show deactivated" becomes the Status filter). Programs' Visual and JSON switch is not carried over: rule pages have one view (AS-4).

---

## 2. User Stories

1. **As a lab administrator,** I want to type a test's name and see every rule that reads it or adds it, written as a sentence, so that I can answer "what happens when this result comes in?" without opening each rule.
2. **As an implementer,** I want to build "when TSH is outside the normal range and free T4 is below 0.7, add the thyroid antibody panel" from plain choices, so that I can set up a lab's automation without learning a rule syntax.
3. **As a lab director signing off automation,** I want every rule to read as a sentence and show the catalog limits it depends on, so that I can check it against the lab's procedures and the accreditation assessor can read it too.
4. **As a chemistry supervisor,** I want to build the eGFR or creatinine clearance formula, using the patient's weight from the order, and try it on a few values before saving, so that a mistake shows here and not on a patient report.
5. **As a molecular technologist,** I want the PCR interpretation worked out from the target call, the internal control and the Ct value, with a defined answer for every combination, so that an invalid run never reports as Negative.
6. **As a microbiologist,** I want a rule to suggest the carbapenemase test on an isolate when meropenem is resistant, and the infection control team emailed once that result is validated, so that follow-up starts the same day.

---

## 3. Functional Requirements: Shared List and Builder

Requirement IDs: **TR** (shared to both pages), **RX** (Reflex Rules), **CV** (Calculated Values), **AM** (AMR hooks). They do not collide with other specs.

### 3.1 The list (type B record list, Admin Redesign §7 and §8)

| ID | Requirement |
|---|---|
| TR-1 | Each page opens with the shared admin page header (AS-1): breadcrumb, title, one sentence. Reflex Rules: "Rules that add follow-on tests, suggest them or send a message when a result meets a condition." Calculated Values: "Rules that work a result out from other results." |
| TR-2 | The list is a Carbon `DataTable`. **Reflex Rules columns:** Rule (name, then its sentence on a second line), Sample type (the sample types its conditions read, as tags), Active, Edit. **Calculated Values columns:** Rule (name, then its sentence), Writes (destination test and component), Output (Number or Answer tag), Active, Edit. **Active** is the admin standard's switch (AS-11) with its state in words beside it, "Active" or "Inactive" (Carbon `Toggle` labels from `common.active` and `common.inactive`), so a rule's state reads without knowing what the control does. |
| TR-2a | Under each rule's sentence, a small gray line says when the rule last ran: "Last ran 3 Dec 2026", or "Not run yet" (N-14). |
| TR-3 | The sentence (TR-20) is the whole rule in the user's language, with test names in bold and values with their units. In the list a sentence longer than three lines shows its first three with **Show all**; the open row always shows it whole. |
| TR-4 | The toolbar holds, left to right: search, a **Test** filter (searchable `ComboBox` over the test catalog, "Reads or writes"), a **Sample type** filter, on Calculated Values an **Output** filter (Number, Answer), the Status filter, and **Add rule** (AS-8). |
| TR-5 | Search matches the rule name and the name, code and LOINC (Logical Observation Identifiers Names and Codes) code of every test, component and answer the rule reads or writes, as the user types (300 ms debounce), kept in `?q=` (AS-9). |
| TR-6 | Status defaults to Active; Inactive rows show a gray Inactive tag (AS-10). Whenever a search or filter is active the list says "Showing {n} of {N}" with Clear filters (AS-14). |
| TR-7 | Default order is name A to Z; Rule and Writes are sortable. Over 100 rules the list pages on the server at 25, 50 or 100 (AS-13). |
| TR-8 | Each row shows its Active switch and **Edit** (AS-11; no overflow menu, D-111). The row itself is not clickable. **Duplicate** sits in the open row's footer: it opens a new editor at the top with the rule's content and the name "Copy of {name}", saved as Active. |
| TR-9 | Selecting rows shows the batch bar with **Deactivate**, **Reactivate** and **Export selected**, and the selected rules' names (AS-12). Batch Deactivate uses the TR-18 confirmation, listing every rule by name. |
| TR-10 | **Export** (batch or all, from the toolbar's Export button) downloads the rules in the import file format of the catalog import (§6.3), so a lab can move rules between servers (AS-33). Import is on Admin › Test Catalog › Import Catalog (CSV); the toolbar links there. |
| TR-11 | An empty list says "No reflex rules yet. Reflex rules add a follow-on test when a result meets a condition." (or the Calculated Values equivalent) with Add rule. A list emptied by a filter names the filter and offers Clear filters (AS-34). |
| TR-12 | The Test Catalog editor's Reflex & Calc section (built, OGC-764) links each of its "Manage" links to the right page with `?test=<id>`, so the list opens showing only that test's rules. |

### 3.2 Opening, saving, deactivating

| ID | Requirement |
|---|---|
| TR-13 | **Edit** opens the rule in its row (AS-16, D-421). One row is open at a time; opening another with unsaved changes asks "Discard changes?" (AS-24). **Add rule** inserts a new open row at the top with one empty condition and one empty action (AS-17). |
| TR-14 | The open row uses the Programs editor layout (§1.2). The builder column stacks, top to bottom: **Rule details** (name), **When**, **Then** (Reflex Rules) or **Result** (Calculated Values), and **What this rule reads** (TR-28). The example column holds the rule's sentence (TR-15) and, on Calculated Values, Try it. The footer holds Save and Cancel, sticky while the row is taller than the screen, then Duplicate and the History link (AS-24, AS-32). |
| TR-15 | The rule's sentence (TR-20) shows at the top of the example column and updates as the user edits. |
| TR-16 | **Save** checks the whole rule on the server. Errors show on the field they belong to when it loses focus and in a summary above the footer with links to each field (AS-19). Each refusal has its own message (§3.6); the generic "Duplicate Calculation Name or Error while saving" (`error.duplicate.calculationname`) is retired. |
| TR-17 | A successful save closes the row, shows the rule as stored (read back), and toasts "Saved rule {name}. It applies to results saved from now on." (AS-25). Results saved before are not checked again. A failed save keeps every entry and offers Retry; if someone else saved the rule meanwhile, the message names them and the time and offers Reload (AS-26). |
| TR-18 | **Turning the Active switch off** opens a confirmation, as Programs' Deactivate does (D-425; an active rule is in use, AS-22). The switch stays on until the user confirms. Title: "Deactivate this rule?" Body, Reflex Rules: "\"{name}\" will stop adding tests, notes and messages for new results. Tests it already added stay on their orders. You can reactivate it at any time from this list." Calculated Values: "\"{name}\" will stop writing {destination} for new results. Values it already wrote stay. You can reactivate it at any time from this list." When the rule's past activity can be counted ("It has added tests to 412 orders."), the count is added; when it cannot, the body is shown without it, as Programs does (N-14). Confirming turns the switch off, shows "Inactive" beside it and the toast "{name} deactivated." **Turning it on** happens at once with the toast "{name} reactivated. It runs on new results from now on." Rules are never deleted (AS-21, D-002). An inactive rule keeps its name, so a new rule cannot reuse it (the shipped `calculation.error.duplicateNameInactive` message). |
| TR-19 | **History** opens the rule's timeline from the audit trail: who, when, which part changed, old and new value, including deactivating and reactivating and changes made by an import. No reason is asked (D-112). |

### 3.3 The condition builder (both pages)

| ID | Requirement |
|---|---|
| TR-20 | **The sentence.** Every rule renders as one sentence built from whole-sentence translation templates (no words glued together): "When {conditions}, {actions}." Conditions join with "and" under All and "or" under Any. Examples: "When **TSH** is outside the normal range and **Free T4** is below 0.7 ng/dL, add **Thyroid antibody panel**." "When **Ebola PCR › Target call** is Detected and **Internal control** is IC present, write Positive." |
| TR-21 | **When.** A control reads "When **all** of these are true" or "When **any** of these is true" (stored as the existing ALL / ANY). Conditions are flat rows; groups inside groups are out of scope (§13). |
| TR-22 | **A condition row** has three parts, left to right: **Input**, **Question**, **Value**. Add condition adds a row; each row has Remove. |
| TR-23 | **Input** is one searchable picker (D-234) over test results. Typing matches test name, code, LOINC code and component name. A test with more than one result component lists each component under it (for example Ebola PCR › Target call, Internal control, Ct, Interpretation); picking the test alone means its primary result. A test that runs on more than one sample type asks which one, or "Any sample type". Analyzer values such as a Ct, a melting point or a band call are components of their test and are picked the same way (D-422). On Reflex Rules the picker also offers **Antibiotic on an isolate** (AM-1). |
| TR-23a | **Patient and order information** is a second group in the same picker, on both pages: **Patient age** and **Patient sex** (from the patient record), then every active question from Additional Information (patient screen questions, order questions, sampling site questions) and from program questionnaires, by its label with its kind shown ("Patient", "Order", "Sampling site", or the program's name) and its unit. Sampling site questions are offered only on rules whose tests can be ordered on an environmental or vector order, for example Population served, Design flow (MGD) or Sewershed area (km²). A formula slot offers the numeric questions (whole number, decimal, quantity), for example Weight (kg), Height (cm), Urine volume (mL), Gestational age (weeks). A condition offers those and the coded and yes/no questions too, for example Pregnant, Fasting, On ART (D-436). |
| TR-23b | A question is stored in the rule by its fixed code (OGC-1144 FR-28.7), so renaming it or changing its wording does not break the rule. A patient question is read from the patient record as it stood on the collection date; an order question from this order's answer; a program question from this order's program answers; a sampling site question from the order's sampling site as it stood on the collection date. An order with no sampling site has no site answers, and CV-10a applies. |
| TR-23c | **Is it asked?** When a rule reads an order or program question, What this rule reads (TR-28) says which of the rule's tests ask it: "Asked when Creatinine is ordered (required)". When none does, it says "No test asks this, so the rule will usually have nothing to work with" and offers **Ask it when {test} is ordered**, which opens that test's Order questions section in the Test Catalog in a new tab with the question picked (SolAura W-24). The rule saves either way. |
| TR-23d | A question that has since been deactivated shows on the rule's row as the TR-31 warning "Reads an inactive question". |
| TR-24 | **Question** lists what can be asked of the chosen input, in this order: |

| Input type | Questions |
|---|---|
| Number | is above the normal range · is below the normal range · is outside the normal range · is inside the normal range · is critically high · is critically low · is critical (high or low) · is greater than · is at least · is less than · is at most · is equal to · is not equal to · is between |
| Coded answer | is any of · is none of |
| Text | is equal to · is not equal to |
| Patient sex | is any of (Female, Male, Unknown) |
| Yes/no question | is Yes · is No · is not answered |
| Patient age, numeric question | as Number, without the range and critical questions |
| Antibiotic on an isolate | is any of (S, SDD, I, R, WT, NWT) · is none of · and every other antibiotic tested is R (AM-2) |

| ID | Requirement |
|---|---|
| TR-25 | **Range and critical questions read the test catalog when the rule runs**, using the limits that apply to the patient's age and sex (`ResultLimit` low and high normal, low and high critical). A rule stores the question, never a copy of the numbers, so a range changed in the catalog changes what the rule does from the next result, with no edit to the rule (D-430). |
| TR-26 | A question the input cannot answer stays in the list, disabled, with its reason after it: "is critically high (no critical limits in the test catalog)", "is above the normal range (no normal range in the test catalog)". A coded input shows only coded questions. |
| TR-27 | **Value** appears only when the question needs one: a number with the input's unit shown after it; two numbers joined by "and" for is between (inclusive at both ends, as today); for is any of / is none of, a multi-select of the input's own answers, showing each chosen answer's name (never a count alone); for an antibiotic, the S, SDD, I, R, WT, NWT set. |
| TR-28 | **What this rule reads.** Below the When block, one line per input test shows, read-only, what the catalog holds for it: unit, normal range (by sex and age band where they differ), critical limits, or its answers; "No critical limits set" where empty. Each line links "Open in Test Catalog" to that test's Ranges section in a new tab (AS-20). |

### 3.4 States

| ID | Requirement |
|---|---|
| TR-29 | Loading shows a skeleton of rows; a load error names what failed and offers Retry (AS-34). |
| TR-30 | While Save is in flight its label reads "Saving…", both footer buttons are disabled and Save carries `aria-busy`. The row stays visible. |
| TR-31 | A rule that names a test, component or answer that has since been deactivated in the catalog shows a warning tag on its row and, in the open row, the name with "(inactive)". The tag says which: "Reads an inactive test", or, for a reflex target, "Adds an inactive test" or "Adds a test whose lab unit is inactive" (develop skips such a reflex and only writes it to the server log, RX-15). It still saves. |

### 3.5 Accessibility

| ID | Requirement |
|---|---|
| TR-32 | Pages meet WCAG 2.1 AA (AS-38). Edit carries `aria-expanded`; focus moves to the name field when a row opens and back to Edit when it closes; Esc cancels through the guard. |
| TR-33 | Pickers are comboboxes with `role="listbox"` results, arrow-key movement, Enter to choose and Esc to close. A chosen value has a Clear button labelled "Clear {field}". Kind tags (Result, Component, Antibiotic, Panel) are text, never colour alone. |
| TR-34 | The live sentence (TR-15) and the Try it result (CV-9) update a polite live region. |

### 3.6 Refusals

Every refusal names what is wrong and what to do. Existing messages are reused (§10).

| ID | Refusal | Message |
|---|---|---|
| TR-35 | Name empty | "Give the rule a name." |
| TR-36 | Name already used (active rule) | `calculation.error.duplicateName` (reused on both pages) |
| TR-37 | Name used by an inactive rule | `calculation.error.duplicateNameInactive` |
| TR-38 | A condition row is incomplete | "Finish this condition: pick a {missing}." on the row |
| TR-39 | No action (Reflex) | "Add at least one thing for the rule to do." |
| TR-40 | A test named by the rule is not linked to the chosen sample type | "{test} is not run on {sample type}." (the check the shipped save and import already make) |

---

## 4. Functional Requirements: Reflex Rules

### 4.1 Then: what a reflex rule does

| ID | Requirement |
|---|---|
| RX-1 | Under **Then**, the rule holds one or more actions, in order. **Add action** adds a row; each row has Remove. Removing an action from a rule changes the rule only: notes a rule already added to results stay on those results, as notes are never removed in OpenELIS. |
| RX-2 | **Add test.** Picks a test or a panel with the searchable picker (D-234). The target runs on the condition's sample type by default; the picker lists tests on that sample type first and others after them under "On another sample type". A panel adds each of its active tests. |
| RX-3 | A target on another sample type shows, under the row, "Runs on {sample type}. If the order already has a {sample type} sample, the test goes on it; if not, a {sample type} sample is added to the order and the test waits until it is collected." This is what develop does (`ReflexAction.targetForGeneratedTest`). There is no required reason (D-426); the rule's sentence names the sample type. |
| RX-4 | **Show the technician a message when the test is added** is a switch on the Add test row, on by default (the shipped `addNotification` field). When it is on, an optional **Message to the technician** box (up to 250 characters) holds the rule's own text, for example "Collect a new EDTA tube from the patient" or "Phone the ward before running". The pop-up at result entry shows that text under the test it added; left blank, it shows today's fixed text (`label.results.reflexTriggered`, "Reflex/calculated tests added for:"). The message is translated as rule content: one box per active language, as for other per-language values (AS-37), falling back to the first filled language (D-433). |
| RX-5 | A rule adds a given test to a given sample at most once, however many times the result is saved or corrected. If the test is already on the order, it is not added again. |
| RX-6 | **Internal note** and **External note** add the typed text to the result that made the rule run: internal for laboratory staff, external on the report. They are the shipped `internal_note` and `external_note` fields, now their own action rows. |
| RX-7 | **Suggest test** is offered only when the rule has an antibiotic condition (AM-1). It puts the test on the isolate's suggestion strip instead of adding it (AM-3, D-428). |
| RX-8 | **Notify.** Sends a message through Result Delivery to one or more **distribution lists** (searchable multi-select of active lists, names shown). The message uses a new Templates payload type, Rule notification (N-9), whose default English and French text names the rule, the lab number, the test and the result. The row says "Sent once the results that made this rule run are validated." (D-427, following D-230). Sent messages show in Reports › Sent Messages with product Rule. |
| RX-8a | **Use different text for this rule** is a switch on the Notify row, off by default. When on, it shows the template's subject and body (email) and text (SMS), filled with the template's current wording, for the rule's own version; the same merge fields as the Templates page are offered. Off, the rule uses the Rule notification template, so a change on Templates reaches every rule that has not chosen its own text. This is the per-rule override Result Delivery specifies for test alert rules, with the same controls and keys (D-433). |
| RX-9 | A Notify action whose distribution lists are all inactive shows a warning on the rule's row and in the open row ("No active list will receive this"). The rule still saves. |

### 4.2 When reflex rules run

| ID | Requirement |
|---|---|
| RX-10 | A rule runs when a result it reads is saved, as today, and again when that result is corrected. All its conditions are checked against the results on the same order and sample; a condition on a result not yet entered is not met. |
| RX-11 | A test added by a rule says which rule added it. Today develop adds the internal note "Triggered by {test}" and does not name the rule. v2 writes "Added by rule {name}: {test} {question} {value}" (for example "Added by rule TSH abnormal: add free T4: TSH 6.2 mIU/L is outside the normal range"), and the added test's row in Results Entry and Validation shows "Added by rule {name}" as a link to `/MasterListsPage/reflex?id=<ruleId>` for users who can view rules. |
| RX-13 | **Try it.** The example column of a reflex rule has Try it: one control per input (a number with its unit, an answer, an antibiotic interpretation), plus Patient sex and Patient age when a range or critical question needs them. **Check** evaluates the rule on the server with the same engine as result entry (N-7) and shows either what would happen ("Adds Thyroid antibody panel and shows the technician a message") or why nothing would ("Nothing happens: TSH 3.1 mIU/L is inside the normal range, 0.4 to 4.0 mIU/L"). Nothing is saved or added to any order. |
| RX-14 | **The triggering result changes.** When a result that made a rule add a test is corrected so that the rule's conditions are no longer met, the added test is not removed. If it has no result yet, its row in Results Entry shows a warning tag "The result that added this test changed" with the rule's name, and the technician can cancel the test in the usual way. Notes the rule added stay. |
| RX-15 | When a rule cannot add its test because the test or its lab unit is inactive, the triggering result's history records "Rule {name} could not add {test}: the test is inactive" (or "its lab unit is inactive"), as well as the server log develop writes today. |
| RX-12 | Range and critical questions use the limits for the patient's age and sex at the time the rule runs (TR-25). A patient with no recorded sex uses the limits that apply to any sex; with no age, the limits with no age band. If no limits apply, the condition is not met and the result's history records "Rule {name} could not check {test}: no normal range applies." |

---

## 5. Functional Requirements: Calculated Values

### 5.1 Result: where the value goes

| ID | Requirement |
|---|---|
| CV-1 | **Writes to** picks the destination test and, when it has several, its component, with the searchable picker. The component's result type decides the editor (D-423): a numeric component gets the **formula** (§5.2); a coded component gets **outcomes** (§5.3). Changing the destination to the other type asks "Switch to {outcomes or formula}? The current {formula or outcomes} will be cleared." |
| CV-2 | **Sample type** names which sample type of the destination the value is written on, or "Any sample type". Each input in the formula or outcomes carries its own sample type (TR-23, the shipped `sample_type_id` on each operand). |
| CV-3 | One active rule writes each destination component on each sample type. A second one is refused with `calculation.error.duplicateDestination`, which names the other rule. The shipped guard (OGC-1587) still allows several active rules on one component when each writes a different answer; once coded outcomes are grouped (CV-16) that exception is removed. |
| CV-4 | A rule cannot read the result it writes (`calculation.error.selfReference`), and active rules cannot feed each other in a loop (`calculation.error.cycle`, naming the loop). Both are shipped (OGC-1587) and apply to formulas and outcomes alike. |
| CV-5 | **A calculated value never overwrites a value the technician typed** (shipped, `TestCalculatedUtil.enteredAtDestination`). When the destination already holds a value entered by hand and the rule's value differs, result entry keeps the entered value and adds the internal note "Calculation rule {name} gave {value}; the entered result {entered} was kept." No change in v2. |

### 5.2 Numeric results: the formula

| ID | Requirement |
|---|---|
| CV-6 | **Visual builder (the default).** A numeric formula is built from blocks, top to bottom, each in plain words. The Result block holds one slot. An empty slot shows **Choose…**, which offers: **Test result** (the picker in TR-23), **Patient age**, **Number**, **Calculation**: Subtract, Divide by and To the power of take two slots; Add together and Multiply together take two or more, with Add another, so a chain such as 142 × a × b × c stays one block instead of nesting, **Smallest of** and **Largest of** (two or more slots, with Add another), and **If** (one or more conditions from the builder in §3.3, which here also offers Patient sex and Patient age as inputs, then a Then slot and an Otherwise slot). Blocks nest, indented, so `142 × smallest of (Creatinine ÷ 0.7, 1)` reads as a block "Multiply" holding 142 and a block "Smallest of" holding "Divide Creatinine by 0.7" and 1. Each block has Remove, and **Wrap in…**, which puts the block inside a new Calculation, Smallest of, Largest of or If, so a formula grows without being rebuilt (D-434). |
| CV-6a | **Type it (the quick path).** A link above the builder, **Type the formula instead**, swaps the builder for one monospaced text field holding the same formula; **Use the builder** swaps back. Both edit one formula, and every formula the grammar allows can be shown in the builder, so switching never loses anything. The page remembers which one each user last used. This is one value with two editors, not two views of the page (AS-4). |
| CV-6b | In the text field, **@** opens a picker at the cursor over the same inputs as the builder (test results, components, Patient age, Patient sex); choosing one inserts it as a named token, shown with the test name and unit. `/` is division and never opens anything. |
| CV-6c | A typed formula with an error stays in the text field until it is fixed; **Use the builder** is disabled with the reason ("Fix the formula to see it in the builder"). |
| CV-6d | The builder and the text field are checked by the same server engine (D-424); the builder never produces a formula the engine refuses. |
| CV-7 | The formula (in either editor) offers: numbers; `+ - * /`; brackets; `^` (power); `min(a, b, …)`; `max(a, b, …)`; `if(condition, then, otherwise)`; comparisons `> >= < <= = !=`; `and`; `or`; and for a test input, `is inside normal range`, `is outside normal range`. **Patient age** (years, shipped), **Patient sex** (N-6) and every numeric patient, order and program question (TR-23a) are inputs. There is no rounding function: decimal places are set on the test and only change how the value displays (D-429). |
| CV-8 | Under the builder or the field, the formula reads back as a sentence with test names and units ("142 × min(Creatinine ÷ 0.7, 1) ^ −0.241 × …"). Unknown names and unbalanced brackets are underlined, and a message under the field says which and where ("Bracket opened at character 12 is never closed."). The check runs on the server (D-424). |
| CV-9 | **Try it.** Beside the formula, one number field per input (and Male, Female, Unknown for Patient sex) and a **Calculate** button send the formula and the sample values to the server, which evaluates them with the same engine that runs on results and returns the value with its unit and, where the destination has limits, its flag (for example "Low"). Nothing is saved or written to any result. |
| CV-10a | **Missing patient and order values.** A formula or outcome that reads Patient sex, Patient age or a question writes nothing when that value is not recorded, and the result's history says which: "Rule {name} could not calculate {test}: Weight was not answered" or "…: the patient's sex is not recorded". The exception is a formula whose own If tests that input for Unknown or "is not answered": it then decides for itself. A reflex condition on a missing value is not met. Patient age already works this way on develop (`usesAgeWithoutBirthDate`); v2 adds the history line. Order entry can now leave sex and age blank, so this case is common, not rare (D-435). |
| CV-10b | **Age at collection.** Patient age is the age on the sample's collection date (the received date when there is no collection date). Develop uses today's date, so a result entered days after collection, or recalculated later, can use a different age (D-435). |
| CV-10 | A formula that divides by zero, or produces a number too large to store, gives no result at result entry and records "Rule {name} could not calculate {test}: {reason}." in the result's history; Try it shows the same reason. |

### 5.3 Coded results: outcomes

| ID | Requirement |
|---|---|
| CV-11 | A coded destination shows its answers as tags at the top of the Result block ("Writes one of: Positive, Negative, Invalid"). |
| CV-12 | **Outcomes** is an ordered list. Each outcome is a condition block (the builder in §3.3, with its own All / Any) and **Then write** one answer from the destination's answers. **Add outcome** adds one at the end; each has Move up, Move down and Remove. |
| CV-13 | Outcomes are checked from the top; the first whose conditions are true writes its answer and the rest are not checked. The block says so: "Checked from the top. The first match writes its answer." |
| CV-14 | **Otherwise** closes the list and is required: an answer, or **Leave empty for the technician**. Save is refused until it is set ("Choose what to write when no outcome matches."). |
| CV-15 | **Try it** for outcomes shows one control per input (number, answer, or sex) and, on Check, the answer and which outcome matched ("Outcome 2: Negative" or "Otherwise: Invalid"), evaluated on the server (D-424). |
| CV-16 | **Moving existing rules.** On upgrade, active rules that each write one fixed answer into the same component and sample type become one rule: outcomes in the order of their creation, each keeping its condition and answer; Otherwise set to Leave empty for the technician; named after the oldest, with the others' names in its History. The rules merged in are deactivated with History "Merged into {name}". A lab whose merged rule could match two outcomes for one result sees an info notification on the page: "{n} coded rules were merged. Check the order of their outcomes." (N-5). |

---

## 6. Functional Requirements: AMR Hooks and Import

### 6.1 AMR hooks (from Microbiology v3.2 R-04 and R-05)

| ID | Requirement |
|---|---|
| AM-1 | **Antibiotic on an isolate** is a Reflex Rules input. It picks an antibiotic from the antibiotic list, and is scoped by **organism** (any organism level the AMR taxonomy offers, R-12 in the AMR FRS) and by **sample types** (multi-select, or Any). The rule reads that antibiotic's interpretation on matching isolates. |
| AM-2 | Its questions are "is any of" and "is none of" over S, SDD, I, R, WT and NWT (WT and NWT for epidemiological cut-off readings), and the micro-only question "and every other antibiotic tested is R". These are the same questions Cascade conditions use (AMR FR-R3.2), so both read alike. |
| AM-3 | A rule with an antibiotic condition can use **Add test** (the test is added to the isolate's sample, marked Added by rule, at most once, AMR FR-07.4) or **Suggest test** (the test goes on the isolate's suggestion strip, where a technician adds it with one click or dismisses it; AMR R-04). Antibiotics themselves are never targets: antibiotic follow-ons come from Cascade reporting rules (D-269). |
| AM-4 | Antibiotic conditions are checked when an AST (antimicrobial susceptibility testing) reading is saved on the isolate, and again when it is changed. |
| AM-5 | Example sentence: "When **Meropenem** on *Pseudomonas aeruginosa* (any sample type) is R, suggest **Carbapenem inactivation method** and add the external note "Refer to CPHL"." |

### 6.2 Notifications for microbiology

AMR v3's infection control alerts for resistant organisms are Notify actions (RX-8) on rules with antibiotic conditions. They follow D-230: sent once the AST result is validated.

### 6.3 Import and export

| ID | Requirement |
|---|---|
| IM-1 | The catalog import's `reflex-rules` file (OGC-1194) keeps its columns and meaning, so files already used by labs load unchanged. New columns carry what v2 adds: `actionType` (ADD, SUGGEST, NOTE_INTERNAL, NOTE_EXTERNAL, NOTIFY; blank means ADD as today), `reflexPanel`, `distributionLists`, `values` (answers separated by `|` for is any of / is none of), `astAntibiotic`, `astOrganism`, `astSampleTypes`, `conditionQuestion` and operand `question:<code>` for question inputs, `technicianMessage` (with `technicianMessage_fr` and other language suffixes), `notifySubject`, `notifyBody`, `notifySms`; and the new relation names (ABOVE_NORMAL_RANGE, BELOW_NORMAL_RANGE, CRITICAL_HIGH, CRITICAL_LOW, CRITICAL, IS_ANY_OF, IS_NONE_OF). |
| IM-2 | A new `calculated-values` file loads calculated value rules: rule name, destination test, component and sample type, active, then either the formula as typed (CV-6) or one row per outcome (order, condition columns as reflex rules, answer) plus an Otherwise row (Reference Data Config §4.13). |
| IM-3 | An import that changes a rule's conditions replaces them as part of the rule's definition and records the before and after in the rule's History, so the import's Undo restores them (Reference Data Config F-04, D-430). |
| IM-4 | Export (TR-10) writes exactly these formats, so an export imports back unchanged. |

---

## 7. Access

**Who, in user terms.** Today only the Admin role opens these pages, and that stays until privilege-based access (PR #3443) lands. After that, anyone who can configure the test catalog can add, change, deactivate, reactivate and duplicate rules, try formulas and choose a rule's distribution lists, as alert rule authoring works today (D-239). Users who can view the catalog but not configure it see both lists and open rows read-only: no Add rule, Edit, Duplicate, Deactivate, Reactivate or batch actions. Exporting rules and importing them follow the reference data codes the Reference Data Config FRS nominates.

| Capability | Privilege | Group | Default grant on upgrade |
|---|---|---|---|
| See both rule lists and read any rule, its sentence and History | `catalogue:view` (existing) | Basic access | As today |
| Add, change, duplicate, deactivate and reactivate reflex and calculated value rules; try formulas and outcomes; choose a rule's distribution lists | `test:configure` (existing) | Test catalog and reference data | As today |
| Export rules | `reference_data:export` (nominated by Reference Data Config) | Test catalog and reference data | Roles with `test:configure` |
| Import rules (on Import Catalog) | `reference_data:import` (nominated by Reference Data Config) | Test catalog and reference data | Roles with `test:configure` |

No new privilege codes. Every change is checked on the server, not only hidden in the page. Until #3443 merges, the Admin role (`SecureRoute role={Roles.GLOBAL_ADMIN}`) stands in for all four.

---

## 8. Information and Data

This FRS names the data each page needs and leaves storage and API shape to the engineer, except where an existing endpoint already does the job.

### 8.1 Reused (design-addendum MUST F)

| Need | Reused mechanism | Checked on `develop` `bd6c7194` |
|---|---|---|
| Reflex rules, conditions, actions | `reflex_rule` (name, overall ANY/ALL, active, toggled), `reflex_rule_condition` (test, sample type, component, relation, value, value2), `reflex_rule_action` (test, sample type, internal note, external note, add notification) | Yes |
| Reflex relations | `ReflexRuleOptions.NumericRelationOptions` (equals, not equals, inside / outside normal range, less / greater than (or equal), between) | Yes; extended by N-1 |
| Calculated values | `calculation` (name, test, component, sample, result answer, active) and `calculation_operation` (ordered operations: test result with component and sample type, operator, number, patient age, answer) | Yes |
| Formula grammar and safe evaluation | `CalculationExpression` (parses with Spring's parser only, no script engine; arithmetic, comparisons, and / or, normal range, coded answers) | Yes; extended by N-6 |
| Self-reference, cycle and duplicate output guards | `TestCalculationServiceImpl.validateRule` and messages `calculation.error.*` | Yes (OGC-1587) |
| Normal and critical limits by age and sex | `ResultLimit` (low and high normal, low and high critical, gender, min and max age) | Yes |
| Analyzer values | Result components of a test (`TestResultComponent`; conditions and operands carry `component_id`) | Yes (D-422) |
| Coded answers | Dictionary entries offered by each test or component (`resultList`) | Yes |
| Rule import | `ReflexRuleConfigurationHandler` (`reflex-rules` domain, load order 330, rebuilds a rule by name) | Yes; extended by IM-1 |
| Messages, recipients, sent log | Result Delivery outbox, Templates (`NotificationPayloadTemplate`), Distribution Lists, Sent Messages | Specified in Result Delivery v0.3, not yet on `develop` (N-9) |
| Isolate antibiotic interpretations, suggestion strip | AMR v3.2 (`MicroAstRunAntibiotic`, R-04 strip) | Specified, partly built |
| Change history | Generic audit trail (`auditTrailLog`) | Rules to confirm (N-8) |
| Test Catalog cross-links | Reflex & Calc section (OGC-764, OGC-998, OGC-999) | Yes |
| List, row editor, status and deactivate flow, example column | `ProgramManagement.jsx` (`StatusTag`, deactivate `Modal`, `TableExpandRow` editor, 9/7 editor grid) | Yes (§1.2) |

### 8.2 New data and engine changes (MUST A)

| # | Item | Kind | For |
|---|---|---|---|
| N-1 | Reflex relations ABOVE_NORMAL_RANGE, BELOW_NORMAL_RANGE, CRITICAL_HIGH, CRITICAL_LOW, CRITICAL, IS_ANY_OF, IS_NONE_OF, and a list of answers per condition for the last two | Engine and data | TR-24, TR-27 |
| N-2 | Antibiotic condition: antibiotic, interpretation set, "every other antibiotic is R" flag, organism scope, sample types | Engine and data | AM-1, AM-2 |
| N-3 | Action type per reflex action (ADD, SUGGEST, NOTE_INTERNAL, NOTE_EXTERNAL, NOTIFY), panel target, linked distribution lists, the technician message per language (RX-4), and for NOTIFY the optional own subject, body and SMS text (RX-8a). Existing actions migrate: the test becomes an ADD action; a non-empty internal or external note becomes its own note action | Data and migration | RX-1 to RX-8 |
| N-4 | Grouped coded calculated value: ordered outcomes, each with its own operations and answer, and an Otherwise (answer or empty) | Data | CV-12 to CV-14 |
| N-5 | Upgrade step merging per-answer coded rules (CV-16), recorded in History | Migration | CV-16 |
| N-6 | Formula additions: `^`, `min`, `max`, `if`, Patient sex as an input; the typed formula parsed into the stored operations (or stored as text and parsed on save; engineer's choice) | Engine | CV-6, CV-7 |
| N-7 | **Check without saving**: one endpoint that takes a rule (reflex conditions, formula or outcomes) and sample values, and returns errors with positions and the evaluated value or matched outcome, using the same engine as result entry. Replaces client-side `eval()` | Backend | CV-8, CV-9, CV-15, D-424 |
| N-8 | **History read** per rule from the audit trail, with imports and merges recorded (Admin Redesign N-14) | Backend | TR-19 |
| N-9 | Result Delivery payload type **Rule notification** (email subject and body; SMS text) with default English and French text, and product **Rule** in Sent Messages; delivery after validation of the triggering results | Depends on Result Delivery | RX-8 |
| N-10 | **Usage count** of inactive catalog items read by rules, for TR-31 | Backend | TR-31 |
| N-11 | `calculated-values` import domain and the new `reflex-rules` columns | Backend | IM-1, IM-2 |
| N-12 | Search over the tests, components and answers each rule reads or writes (for TR-5, TR-12) | Backend | TR-5 |
| N-13 | A version and last editor on each rule, for the conflict message in TR-17 | Backend | TR-17 |
| N-14 | **Rule activity**: the last time each rule ran and, optionally, how many orders a reflex rule has added tests to and how many results a calculated value has written. The rule's id recorded on what it adds (N-16) gives both | Backend | TR-2a, TR-18 |
| N-16 | The rule's id on each test a reflex rule adds and on each value a calculated value writes, for RX-11's link, RX-14's flag and N-14 | Data | RX-11, RX-14, N-14 |
| N-17 | Patient sex as a formula and condition input (CV-6, CV-10a), and age computed at the collection date (CV-10b) | Engine | CV-10a, CV-10b |
| N-18 | **Question inputs**: a condition or operand type that names a question by its fixed code and kind (patient, order, program, sampling site), read from the patient record as of the collection date, the order's answers, the order's program answers, or the order's sampling site as of the collection date; quantity answers carry their unit. Site answers need history (an effective-from date per answer) so a population update does not change past results | Engine and data | TR-23a, TR-23b |
| N-15 | Shared admin record list lifted out of `ProgramManagement.jsx` (list shell, Deactivate confirmation, editor and example columns), with Programs moved onto it | Frontend refactor | §1.2, D-432 |

---

## 9. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NF-1 | Each list opens in under one second with 500 rules on the reference server, and search results show within 300 ms after the debounce. |
| NF-2 | The input and target pickers return matches from a 500-test catalog in under 300 ms. |
| NF-3 | Check without saving (N-7) answers in under 500 ms for a formula of 50 tokens or 10 outcomes. |
| NF-4 | No rule is ever evaluated in the browser. The formula grammar keeps its limits (256 operations, 32 levels deep). |
| NF-5 | Rules fire on result save without adding more than 200 ms to the save on an order with 20 tests and 50 active rules. |

---

## 10. Localization

New keys go in `frontend/src/languages/en.json`; French is part of the Definition of Done (AS-36). Search with `npm run i18n:find -- "<text>"` before minting (Constitution VII). Shared builder keys sit under `admin.testRules.*`; page keys under `admin.reflexRules.*` and `admin.calculatedValues.*`. Sentence pieces are whole-sentence templates with ICU plurals; a test name is a parameter, never a word dropped into a sentence written for another language's word order.

### 10.1 Reused

| Key | English | Status |
|---|---|---|
| `breadcrums.admin.managment` | Admin Management | REUSE |
| `home.label` | Home | REUSE |
| `sidenav.label.admin.testmgt.reflex` | Reflex Rules | REUSE, value changes from "Reflex Tests  Management" (fixes L-15's double space) |
| `sidenav.label.admin.testmgt.calculated` | Calculated Values | REUSE, value changes from "Calculated Value Tests Management" |
| `common.deactivate` | Deactivate | REUSE |
| `common.save` · `common.cancel` · `common.edit` · `common.search` · `common.active` · `common.inactive` · `common.status` · `common.all` · `common.retry` · `common.discard` · `common.name` · `common.test` · `common.sampleType` · `common.none` | Save · Cancel · Edit · Search · Active · Inactive · Status · All · Retry · Discard · Name · Test · Sample Type · None | REUSE |
| `admin.common.showing` · `admin.common.clearFilters` · `admin.common.history` · `admin.common.discard.title` · `admin.common.discard.body` · `admin.common.undo` · `admin.common.conflict` · `admin.common.reload` · `admin.common.saveFailed` · `admin.common.loadFailed` · `admin.common.notFound` | as Admin Redesign §15.1 | REUSE (owner Admin Redesign) |
| `calculation.error.duplicateName` | A rule named "{name}" already exists. Choose another name. | REUSE, also on Reflex Rules |
| `calculation.error.duplicateNameInactive` | A rule named "{name}" already exists and is switched off. … | REUSE, also on Reflex Rules |
| `calculation.error.selfReference` | This rule reads {test}, the result it writes. A rule cannot use its own result. | REUSE |
| `calculation.error.duplicateDestination` | {test} already gets its value from the active rule "{other}". Switch that rule off first. | REUSE |
| `calculation.error.cycle` | These active rules would feed each other in a loop: {cycle}. | REUSE |
| `calculation.error.destinationNotComponent` · `calculation.error.destinationNotNumeric` · `calculation.error.notFound` | as shipped | REUSE |
| `label.testCatalog.reflexCalc.reflex.manage` · `label.testCatalog.reflexCalc.calc.manage` | Manage Reflex Rules · Manage Calculated Results | REUSE (links gain `?test=`, TR-12) |

### 10.2 Shared builder (`admin.testRules.*`)

| Key | English | Status |
|---|---|---|
| `admin.testRules.col.rule` | Rule | NEW |
| `admin.testRules.filter.test` | Reads or writes | NEW |
| `admin.testRules.filter.testPlaceholder` | Search tests | NEW |
| `admin.testRules.add` | Add rule | NEW |
| `admin.testRules.duplicate` | Duplicate | NEW |
| `admin.testRules.copyOf` | Copy of {name} | NEW |
| `admin.testRules.export` | Export | NEW |
| `admin.testRules.exportSelected` | Export selected | NEW |
| `common.reactivate` | Reactivate | NEW in `common.*` (ten pages mint their own today, from `admin.programs.action.reactivate` to `inventory.item.reactivate`; they can move to it) |
| `admin.testRules.deactivate.title` | Deactivate this rule? | NEW |
| `admin.testRules.deactivate.count` | {count, plural, one {It has added tests to # order.} other {It has added tests to # orders.}} | NEW (Reflex Rules; Calculated Values uses `admin.calculatedValues.deactivate.count`) |
| `admin.testRules.deactivated` | {name} deactivated. | NEW |
| `admin.testRules.reactivated` | {name} reactivated. It runs on new results from now on. | NEW |
| `admin.testRules.importLink` | Import rules from a file | NEW |
| `admin.testRules.section.details` | Rule details | NEW |
| `admin.testRules.section.when` | When | NEW |
| `admin.testRules.section.reads` | What this rule reads | NEW |
| `admin.testRules.ruleName` | Rule name | NEW (sentence case; `rulebuilder.label.ruleName` retires) |
| `admin.testRules.when.all` | When all of these are true | NEW |
| `admin.testRules.when.any` | When any of these is true | NEW |
| `admin.testRules.addCondition` | Add condition | NEW |
| `admin.testRules.remove` | Remove | NEW |
| `admin.testRules.input` | Input | NEW |
| `admin.testRules.question` | Question | NEW |
| `admin.testRules.value` | Value | NEW |
| `admin.testRules.input.placeholder` | Search tests, components or antibiotics | NEW |
| `admin.testRules.input.anySampleType` | Any sample type | NEW |
| `admin.testRules.kind.result` | Result | NEW |
| `admin.testRules.kind.component` | Component | NEW |
| `admin.testRules.kind.antibiotic` | Antibiotic | NEW |
| `admin.testRules.kind.panel` | Panel | NEW |
| `admin.testRules.q.aboveNormal` | is above the normal range | NEW |
| `admin.testRules.q.belowNormal` | is below the normal range | NEW |
| `admin.testRules.q.outsideNormal` | is outside the normal range | NEW |
| `admin.testRules.q.insideNormal` | is inside the normal range | NEW |
| `admin.testRules.q.criticalHigh` | is critically high | NEW |
| `admin.testRules.q.criticalLow` | is critically low | NEW |
| `admin.testRules.q.critical` | is critical (high or low) | NEW |
| `admin.testRules.q.gt` | is greater than | NEW |
| `admin.testRules.q.gte` | is at least | NEW |
| `admin.testRules.q.lt` | is less than | NEW |
| `admin.testRules.q.lte` | is at most | NEW |
| `admin.testRules.q.eq` | is equal to | NEW |
| `admin.testRules.q.ne` | is not equal to | NEW |
| `admin.testRules.q.between` | is between | NEW |
| `admin.testRules.q.anyOf` | is any of | NEW |
| `admin.testRules.q.noneOf` | is none of | NEW |
| `admin.testRules.q.allOthersR` | and every other antibiotic tested is R | NEW |
| `admin.testRules.q.unavailable.noRange` | {question} (no normal range in the test catalog) | NEW |
| `admin.testRules.q.unavailable.noCritical` | {question} (no critical limits in the test catalog) | NEW |
| `admin.testRules.value.and` | and | NEW (between two numbers only) |
| `admin.testRules.reads.unit` | Unit: {unit} | NEW |
| `admin.testRules.reads.normal` | Normal range: {range} | NEW |
| `admin.testRules.reads.critical` | Critical: below {low}, above {high} | NEW |
| `admin.testRules.reads.noCritical` | No critical limits set | NEW |
| `admin.testRules.reads.noRange` | No normal range set | NEW |
| `admin.testRules.reads.answers` | Answers: {answers} | NEW |
| `admin.testRules.reads.open` | Open in Test Catalog | NEW |
| `admin.testRules.sentence.rule` | When {conditions}, {actions}. | NEW (conditions joined by the "and" template) |
| `admin.testRules.sentence.join.and` | {a} and {b} | NEW |
| `admin.testRules.sentence.join.or` | {a} or {b} | NEW |
| `admin.testRules.sentence.condition` | {input} {question} {value} | NEW (per-locale order) |
| `admin.testRules.sentence.anyOf` | {input} is {answers} | NEW (answers joined by the "or" template; used in place of "is any of" in sentences) |
| `admin.testRules.sentence.noneOf` | {input} is not {answers} | NEW |
| `admin.testRules.saved` | Saved rule {name}. It applies to results saved from now on. | NEW |
| `admin.testRules.lastRan` | Last ran {date} | NEW |
| `admin.testRules.notRunYet` | Not run yet | NEW |
| `admin.testRules.showAll` | Show all | NEW |
| `admin.testRules.saving` | Saving… | NEW |
| `admin.testRules.inactiveTag` | Reads an inactive test | NEW |
| `admin.reflexRules.addsInactive` | Adds an inactive test | NEW |
| `admin.reflexRules.addsInactiveUnit` | Adds a test whose lab unit is inactive | NEW |
| `admin.testRules.inactiveName` | {name} (inactive) | NEW |
| `admin.testRules.error.name` | Give the rule a name. | NEW |
| `admin.testRules.error.incomplete` | Finish this condition: pick {missing, select, input {an input} question {a question} other {a value}}. | NEW |
| `admin.testRules.error.notOnSampleType` | {test} is not run on {sampleType}. | NEW |
| `admin.testRules.empty.filtered` | No rules match these filters. | NEW |

### 10.3 Reflex Rules (`admin.reflexRules.*`)

| Key | English | Status |
|---|---|---|
| `admin.reflexRules.title` | Reflex Rules | NEW |
| `admin.reflexRules.subtitle` | Rules that add follow-on tests, suggest them or send a message when a result meets a condition. | NEW |
| `admin.reflexRules.empty` | No reflex rules yet. Reflex rules add a follow-on test when a result meets a condition. | NEW |
| `admin.reflexRules.col.sampleTypes` | Sample type | NEW |
| `admin.reflexRules.section.then` | Then | NEW |
| `admin.reflexRules.addAction` | Add action | NEW (`rulebuilder.label.addAction` retires) |
| `admin.reflexRules.action.add` | Add test | NEW |
| `admin.reflexRules.action.suggest` | Suggest test | NEW |
| `admin.reflexRules.action.internalNote` | Internal note | NEW |
| `admin.reflexRules.action.externalNote` | External note | NEW |
| `admin.reflexRules.action.notify` | Notify | NEW |
| `admin.reflexRules.target.placeholder` | Search tests and panels | NEW |
| `admin.reflexRules.target.otherSampleType` | On another sample type | NEW |
| `admin.reflexRules.target.otherSampleTypeNote` | Runs on {sampleType}. If the order already has a {sampleType} sample, the test goes on it; if not, a {sampleType} sample is added to the order and the test waits until it is collected. | NEW |
| `admin.reflexRules.showMessage` | Show the technician a message when the test is added | NEW |
| `admin.reflexRules.message` | Message to the technician | NEW |
| `admin.reflexRules.message.helper` | Optional. Shown in the pop-up when the test is added. Leave blank to show the standard message. | NEW |
| `label.testCatalog.alerts.field.overrideText` | Use different text for this rule | REUSE (owner Result Delivery) |
| `label.testCatalog.alerts.field.overrideText.helper` | Replaces the Templates text for the recipients you pick, for this rule only. | REUSE (owner Result Delivery) |
| `admin.reflexRules.suggest.onlyAst` | Suggest is available for rules on an antibiotic. | NEW |
| `admin.reflexRules.notify.lists` | Distribution lists | NEW |
| `admin.reflexRules.notify.when` | Sent once the results that made this rule run are validated. | NEW |
| `admin.reflexRules.notify.noActiveList` | No active list will receive this. | NEW |
| `admin.reflexRules.error.noAction` | Add at least one thing for the rule to do. | NEW |
| `admin.reflexRules.deactivate.body` | "{name}" will stop adding tests, notes and messages for new results. Tests it already added stay on their orders. You can reactivate it at any time from this list. | NEW |
| `admin.reflexRules.ast.organism` | Organism | NEW |
| `admin.reflexRules.ast.sampleTypes` | Sample types | NEW |
| `admin.reflexRules.history.addedBy` | Added by rule {name} | NEW |
| `admin.reflexRules.history.addedByBecause` | Added by rule {name}: {condition} | NEW (internal note on the added test, RX-11) |
| `admin.reflexRules.history.cannotAdd` | Rule {name} could not add {test}: {reason, select, test {the test is inactive} other {its lab unit is inactive}} | NEW |
| `admin.reflexRules.triggerChanged` | The result that added this test changed | NEW (Results Entry tag, RX-14) |
| `admin.reflexRules.tryIt.adds` | {actions} | NEW (Try it outcome; actions as in the sentence) |
| `admin.reflexRules.tryIt.nothing` | Nothing happens: {reason} | NEW |
| `admin.testRules.check` | Check | NEW |
| `admin.testRules.tryIt` | Try it | NEW |
| `admin.reflexRules.history.noRange` | Rule {name} could not check {test}: no normal range applies. | NEW |
| `admin.reflexRules.sentence.add` | add {target} | NEW |
| `admin.reflexRules.sentence.addOther` | add {target} on a new {sampleType} sample | NEW |
| `admin.reflexRules.sentence.suggest` | suggest {target} | NEW |
| `admin.reflexRules.sentence.note` | add the {kind, select, internal {internal} other {external}} note "{text}" | NEW |
| `admin.reflexRules.sentence.notify` | notify {lists} once validated | NEW |
| `admin.reflexRules.sentence.message` | and show the technician a message | NEW |
| `admin.reflexRules.sentence.messageText` | and show the technician "{text}" | NEW |

### 10.4 Calculated Values (`admin.calculatedValues.*`)

| Key | English | Status |
|---|---|---|
| `admin.calculatedValues.title` | Calculated Values | NEW |
| `admin.calculatedValues.subtitle` | Rules that work a result out from other results. | NEW |
| `admin.calculatedValues.empty` | No calculated values yet. A calculated value works a result out from other results. | NEW |
| `admin.calculatedValues.col.writes` | Writes | NEW |
| `admin.calculatedValues.col.output` | Output | NEW |
| `admin.calculatedValues.output.number` | Number | NEW |
| `admin.calculatedValues.output.answer` | Answer | NEW |
| `admin.calculatedValues.section.result` | Result | NEW |
| `admin.calculatedValues.writesTo` | Writes to | NEW |
| `admin.calculatedValues.switchType` | Switch to {kind, select, outcomes {outcomes} other {a formula}}? The current {kind, select, outcomes {formula} other {outcomes}} will be cleared. | NEW |
| `admin.calculatedValues.formula` | Formula | NEW |
| `admin.calculatedValues.builder.choose` | Choose… | NEW |
| `admin.calculatedValues.builder.testResult` | Test result | NEW |
| `admin.calculatedValues.builder.number` | Number | NEW |
| `admin.calculatedValues.builder.calculation` | Calculation | NEW |
| `admin.calculatedValues.builder.add` | Add | NEW |
| `admin.calculatedValues.builder.subtract` | Subtract | NEW |
| `admin.calculatedValues.builder.multiply` | Multiply by | NEW |
| `admin.calculatedValues.builder.divide` | Divide by | NEW |
| `admin.calculatedValues.builder.power` | To the power of | NEW |
| `admin.calculatedValues.builder.smallest` | Smallest of | NEW |
| `admin.calculatedValues.builder.largest` | Largest of | NEW |
| `admin.calculatedValues.builder.addAnother` | Add another | NEW |
| `admin.calculatedValues.builder.if` | If | NEW |
| `admin.calculatedValues.builder.then` | Then | NEW |
| `admin.calculatedValues.builder.otherwise` | Otherwise | REUSE `admin.calculatedValues.otherwise` |
| `admin.calculatedValues.builder.wrap` | Wrap in… | NEW |
| `admin.calculatedValues.builder.typeInstead` | Type the formula instead | NEW |
| `admin.calculatedValues.builder.useBuilder` | Use the builder | NEW |
| `admin.calculatedValues.builder.fixFirst` | Fix the formula to see it in the builder. | NEW |
| `admin.calculatedValues.reason.noSex` | the patient's sex is not recorded | NEW |
| `admin.calculatedValues.reason.noAge` | the patient's age is not recorded | NEW |
| `admin.calculatedValues.reason.notAnswered` | {question} was not answered | NEW |
| `admin.testRules.group.patientOrder` | Patient and order information | NEW |
| `admin.testRules.kind.patient` | Patient | NEW |
| `admin.testRules.kind.order` | Order | NEW |
| `admin.testRules.q.yes` | is Yes | NEW |
| `admin.testRules.q.no` | is No | NEW |
| `admin.testRules.q.notAnswered` | is not answered | NEW |
| `admin.testRules.asked.by` | Asked when {tests} is ordered | NEW |
| `admin.testRules.asked.none` | No test asks this, so the rule will usually have nothing to work with. | NEW |
| `admin.testRules.asked.add` | Ask it when {test} is ordered | NEW |
| `admin.testRules.inactiveQuestion` | Reads an inactive question | NEW |
| `admin.calculatedValues.formula.help` | Type @ to insert a test, a component, Patient age or Patient sex. | NEW |
| `admin.calculatedValues.formula.readsAs` | Reads as | NEW |
| `admin.calculatedValues.formula.unknownName` | "{name}" is not a test, component or function. | NEW |
| `admin.calculatedValues.formula.unclosed` | Bracket opened at character {position} is never closed. | NEW |
| `admin.calculatedValues.patientAge` | Patient age (years) | NEW (`testcalculation.label.patientAttribute` retires) |
| `admin.calculatedValues.patientSex` | Patient sex | NEW |
| `admin.calculatedValues.tryIt` | Try it | NEW |
| `admin.calculatedValues.calculate` | Calculate | NEW |
| `admin.calculatedValues.check` | Check | NEW |
| `admin.calculatedValues.tryIt.note` | Nothing is saved or written to any result. | NEW |
| `admin.calculatedValues.tryIt.result` | Result: {value} {unit} | NEW |
| `admin.calculatedValues.cannotCalculate` | Rule {name} could not calculate {test}: {reason} | NEW |
| `admin.calculatedValues.reason.divideByZero` | it divides by zero | NEW |
| `admin.calculatedValues.reason.tooLarge` | the number is too large to store | NEW |
| `admin.calculatedValues.writesOneOf` | Writes one of: {answers} | NEW |
| `admin.calculatedValues.outcomes` | Outcomes | NEW |
| `admin.calculatedValues.outcomes.help` | Checked from the top. The first match writes its answer. | NEW |
| `admin.calculatedValues.outcome` | Outcome {n} | NEW |
| `admin.calculatedValues.thenWrite` | Then write | NEW |
| `admin.calculatedValues.addOutcome` | Add outcome | NEW |
| `admin.calculatedValues.moveUp` | Move up | NEW |
| `admin.calculatedValues.moveDown` | Move down | NEW |
| `admin.calculatedValues.otherwise` | Otherwise | NEW |
| `admin.calculatedValues.leaveEmpty` | Leave empty for the technician | NEW |
| `admin.calculatedValues.error.otherwise` | Choose what to write when no outcome matches. | NEW |
| `admin.calculatedValues.matched` | {outcome, select, otherwise {Otherwise: {answer}} other {Outcome {outcome}: {answer}}} | NEW |
| `admin.calculatedValues.merged` | {count, plural, one {# coded rule was merged.} other {# coded rules were merged.}} Check the order of their outcomes. | NEW |
| `admin.calculatedValues.mergedInto` | Merged into {name} | NEW |
| `admin.calculatedValues.deactivate.body` | "{name}" will stop writing {destination} for new results. Values it already wrote stay. You can reactivate it at any time from this list. | NEW |
| `admin.calculatedValues.deactivate.count` | {count, plural, one {It has written # result.} other {It has written # results.}} | NEW |
| `admin.calculatedValues.sentence.formula` | Write {destination} = {formula}. | NEW |
| `admin.calculatedValues.sentence.outcome` | when {conditions}, write {answer} | NEW |
| `admin.calculatedValues.sentence.otherwise` | otherwise {answer, select, empty {leave it for the technician} other {write {answer}}} | NEW |

### 10.5 Retired keys

Once both pages ship, these keys and the components that use them are removed (Constitution X, tier Remove): `rulebuilder.*` (25 keys, including the misspelt `rulebuilder.label.dictValue` "Dictionaly Value" and `rulebuilder.label.overallOptions` "Over All Option"), `testcalculation.label.*` (14 keys, including `testcalculation.label.mathFucntion`), and `error.duplicate.calculationname`. The import's error messages are unchanged.

---

## 11. Acceptance Criteria

### 11.1 List

- [ ] **AC-1** Reflex Rules opens at `/MasterListsPage/reflex` from Admin › Resources › Test Catalog › Reflex Rules with the breadcrumb `Home / Admin Management / Test Catalog / Reflex Rules`; Calculated Values likewise at `calculatedValue`. The sidebar labels read "Reflex Rules" and "Calculated Values" with single spaces.
- [ ] **AC-2** With the 29 CPHL rules loaded, typing "HIV" shows only rules that read or add an HIV test, each as a sentence, and the URL holds `?q=HIV`; reopening the URL restores the view.
- [ ] **AC-3** From the Test Catalog editor's Reflex & Calc section for TSH, Manage Reflex Rules opens the list filtered to TSH (`?test=`) and says "Showing {n} of 29".
- [ ] **AC-4** The list opens with the Status filter on Active; every row's switch shows "Active" or "Inactive" in words beside it; an inactive rule appears only under Inactive or All.
- [ ] **AC-5** Each row shows the Active switch with its state in words and Edit; no row has an overflow menu or a Delete action; no modal opens to add, edit or view a rule.

### 11.2 Editing

- [ ] **AC-6** Add rule opens a new row at the top with one empty condition and one empty action; Cancel removes it.
- [ ] **AC-7** Building "When all of these are true: TSH is outside the normal range; Free T4 is less than 0.7" with "Add test: Thyroid antibody panel" shows the sentence "When **TSH** is outside the normal range and **Free T4** is less than 0.7 ng/dL, add **Thyroid antibody panel**." before saving, and the list row shows the same sentence after.
- [ ] **AC-8** For a coded test, the Question list shows only "is any of" and "is none of"; for a numeric test with no critical limits, "is critically high (no critical limits in the test catalog)" is visible and cannot be chosen.
- [ ] **AC-9** Saving a rule with a name another active rule uses shows `calculation.error.duplicateName` on the name field; with an incomplete condition, the message names the missing part on that row. "Duplicate Calculation Name or Error while saving" never appears.
- [ ] **AC-10** Editing one row and pressing Edit on another asks "Discard changes?".
- [ ] **AC-11** Turning a reflex rule's switch off opens "Deactivate this rule?" saying it will stop adding tests, notes and messages for new results and that tests already added stay; Cancel leaves the switch on; confirming turns it off and shows "Inactive"; turning it on again is immediate; History shows both changes with user and time.
- [ ] **AC-12** Changing the TSH normal range in the Test Catalog changes whether the TSH rule runs on the next TSH result, with no edit to the rule.

### 11.3 Reflex behaviour

- [ ] **AC-13** A rule "When HIV 1/2 screen is any of Reactive, Weakly reactive, add HIV confirmatory test" adds the confirmatory test once to a sample whose screen is saved as Weakly reactive, and not again when the screen is corrected to Reactive.
- [ ] **AC-14** A rule whose target runs on another sample type shows the "Runs on {sample type}" note in the row and saves with no reason field; when it fires on an order with no sample of that type, a sample of that type is added to the order.
- [ ] **AC-15** A rule's internal and external notes appear on the triggering result; removing the note action from the rule later leaves those notes on the result.
- [ ] **AC-16a** A rule whose Add test action has the message "Collect a new EDTA tube from the patient" shows that text in the pop-up under the added test at result entry; the same rule with the box blank shows "Reflex/calculated tests added for:" as today; with the French box filled and the interface in French, the French text shows.
- [ ] **AC-16b** A Notify action with "Use different text for this rule" on sends its own subject and body; after the Rule notification template is changed on Templates, that rule still sends its own text and a rule with the switch off sends the new template text.
- [ ] **AC-16** A Notify action to the "Infection control" list sends one Rule notification after the triggering result is validated, not when it is saved, and it appears in Sent Messages with product Rule.

### 11.4 Calculated values

- [ ] **AC-17** Typing `@Creat` in the formula offers Creatinine; choosing it inserts a token showing "Creatinine (mg/dL)". Typing `/` inserts a division and opens nothing.
- [ ] **AC-18** The CKD-EPI 2021 eGFR formula, typed with `min`, `max`, `^`, `if` and Patient sex, calculates in Try it for creatinine 1.2 mg/dL, age 60, Female to 51.8 mL/min/1.73m² (shown to one decimal place; the stored value is not rounded), and nothing is written to any result.
- [ ] **AC-19** A formula with an unclosed bracket shows the bracket's position under the field and cannot be saved. The browser's network log shows the check went to the server; the page source contains no `eval(`.
- [ ] **AC-20** A rule that reads Urea and writes Urea is refused with `calculation.error.selfReference`; two rules feeding each other are refused with `calculation.error.cycle` naming both.
- [ ] **AC-21** The Ebola PCR interpretation is one rule with outcomes (Target call is Detected and Internal control is IC present → Positive; Target call is Not detected and Internal control is IC present → Negative) and Otherwise → Invalid. Try it with Internal control IC absent shows "Otherwise: Invalid".
- [ ] **AC-22** Saving outcomes with no Otherwise is refused with "Choose what to write when no outcome matches."
- [ ] **AC-23** After upgrade, a lab that had separate Positive and Negative rules for one interpretation sees one rule with two outcomes in creation order and Otherwise "Leave empty for the technician", the old rules inactive with History "Merged into {name}", and the merge notification on the page.
- [ ] **AC-24** With a calculated value rule on a destination, a technician who types a value different from the calculated one keeps the typed value, and the analysis gets the internal note naming the rule and its value (unchanged from develop).
- [ ] **AC-24a** Building the CKD-EPI 2021 eGFR formula in the visual builder only, without typing, produces the same formula as typing it; switching to Type the formula instead shows it as text, and switching back shows the same blocks.
- [ ] **AC-24b** For a patient with no recorded sex, the eGFR rule writes nothing and the result's history says the patient's sex is not recorded; a formula with an If on "Patient sex is Unknown" writes its own value instead.
- [ ] **AC-24c** A creatinine collected on 1 March for a patient born on 3 March 1966 and entered on 5 March uses age 59 in the eGFR rule.
- [ ] **AC-24d** Try it on the rule "TSH abnormal: add free T4" with TSH 6.2 shows "Adds Free T4"; with TSH 3.1 it shows "Nothing happens" and the normal range.
- [ ] **AC-24f** A Cockcroft-Gault creatinine clearance built from Patient age, the order question Weight (kg), Creatinine and Patient sex calculates in Try it; on an order where Weight was not answered it writes nothing and the history says Weight was not answered; when no test asks Weight, the rule shows the "No test asks this" line, and Ask it when Creatinine clearance is ordered opens the test's Order questions with Weight picked.
- [ ] **AC-24e** A Free T4 added by a rule shows "Added by rule TSH abnormal: add free T4" linking to the rule; after the TSH is corrected to 3.1, the Free T4, still unresulted, shows "The result that added this test changed".

### 11.5 AMR, import and access

- [ ] **AC-25** A rule "When Meropenem on *Pseudomonas aeruginosa* is R, suggest Carbapenem inactivation method" puts the test on the isolate's suggestion strip when an R reading is saved, and does not add it.
- [ ] **AC-26** Suggest test is not offered on a rule with no antibiotic condition.
- [ ] **AC-27** A `reflex-rules` file used with OGC-1194 imports unchanged after v2 ships; a file using `actionType` NOTIFY and IS_ANY_OF imports and shows the right sentences; exporting all rules and importing the export into an empty server reproduces every rule.
- [ ] **AC-28** A `calculated-values` file with one formula rule and one outcomes rule imports, and both show in the list with their sentences.
- [ ] **AC-29** A user who can view but not configure the catalog (once #3443 lands) sees both lists and open rows with no Add rule, Edit, Duplicate, Deactivate, Reactivate or batch bar; posting a change to the rules API as that user is refused.
- [ ] **AC-31** Programs, after moving onto the shared record list, shows the Active switch with its state in words instead of an overflow menu and a Status filter instead of "Show deactivated", and its editor, example column and deactivate confirmation behave as before.
- [ ] **AC-30** With the keyboard only, a user can search, open a rule, pick an input, a question and a value, add an action, save and reach History; switching the interface to French shows no English on either page.

---

## 12. Docs Impact

Shipping this changes two published manual pages: Reflex testing (reviewed under OGC-1109) and Admin: Define calculated value tests (rewritten for 3.4.0, review OGC-1661), and the Test Catalog page's Reflex & Calc section (links gain the test filter). The epic's Feature Doc re-captures all three at Acceptance from the live screens and bumps their `capturedVersion` in `docs-manual/contracts.json`; it also adds the new import columns to the catalog import page. Training material that shows the old rule forms needs new screenshots.

---

## 13. Out of Scope

- Groups inside groups in a condition, such as `(A and B) or (C and D)`. The engine is flat; write two rules.
- Delta checks ("changed significantly from the previous result"): the catalog holds no delta limits.
- Multi-step calculations with named intermediate values (MELD-Na and similar): write the intermediate as its own calculated value on a component.
- A simulator over historical results, saved validation tests per rule, a templates library, conflict detection between rules, per-rule firing statistics, export to DMN or CQL, and the algorithm canvas preview. These were §10 of the May FRS; each needs its own spec.
- Suggest on rules without an antibiotic condition (§14 Q-2).
- Changing how result entry shows reflex additions, beyond RX-11 and RX-14.
- Later, not in this epic: a starter pack of common rules as a reference data CSV pack (eGFR CKD-EPI 2021 in mg/dL and µmol/L versions, LDL, anion gap, corrected calcium, A/G ratio), and a warning on save when another active rule already adds the same test on an overlapping condition.

---

## 14. Open Questions

| # | Question | Recommendation |
|---|---|---|
| Q-1 | Should a Notify action go out when the triggering result is saved, for infection control speed, rather than after validation? | Keep D-230 (after validation). A resistant result that turns out to be a typing error is worse than a short delay; labs that need speed validate quickly. |
| Q-2 | Should Suggest test be available on ordinary rules, showing the suggestion on Results Entry (the legacy user-choice reflex)? | Not in this version. Results Entry has no suggestion strip; design it with Results Entry v4 if labs ask. |
| Q-3 | ~~Did OGC-1587 ship "never overwrite a typed value"?~~ | **Closed.** Yes: entered values are kept with an internal note (`TestCalculatedUtil`, `bd6c7194`). CV-5 states it. |
| Q-4 | ~~What does the engine do when a reflex target is on another sample type?~~ | **Closed.** It uses the order's sample of that type, or adds one to the order (`ReflexAction.targetForGeneratedTest`). RX-3 states it. |
| Q-5 | Should a merged coded rule whose old rules could both match one result (CV-16) be deactivated until someone checks it? | No. Deactivating it would leave interpretations blank; the notification and the outcome order (oldest first, as the old rules effectively ran) are enough. |
| Q-6 | Where do sampling site questions live: a fifth Additional Information screen beside patient, clinical order, environmental order and vector order (OGC-1144), or fields on the sampling site registry (Locations & Organizations, OGC-1363)? | A fifth Additional Information screen. It reuses the question builder, fixed codes and FHIR Questionnaire storage, and keeps one way to add a question. The site editor in Locations & Organizations shows those questions. |

---

## 15. Decisions

New decisions take **D-420 to D-437** (highest on `main` was D-419, 2026-12-08; D-437 added 2026-12-16).

| ID | Decision | Why | Scope | Changes |
|---|---|---|---|---|
| D-420 | Reflex Rules and Calculated Values stay **two admin pages on one engine**, keeping their routes `reflex` and `calculatedValue` and sidebar entries; they share the list pattern, condition builder and picker | Labs treat adding tests and working out results as different jobs; the editors differ; the admin register already lists two entries | FEATURE | Supersedes May FR-1 (one Test Rules page) |
| D-421 | A rule is edited **in its list row** (type B); there is no rule editor route | The rule fits in a row with four blocks; matches the admin standard | FEATURE | Keeps May §3.1 inline expansion |
| D-422 | **Analyzer values are result components** of the test (Ct, melting point, band call), picked like any component | Components already exist and analyzer import and rules already read them; no second catalog list | FEATURE | Withdraws May FR-26f to FR-26j and §4.6a (QC-table linkage) |
| D-423 | A coded calculated value is **one rule per output** with ordered outcomes, first match wins, and a required Otherwise; existing per-answer rules merge on upgrade | Several rules writing one answer each had no precedence and left blanks | FEATURE | Replaces May FR-26c to FR-26e's separate decision-table editor |
| D-424 | **No rule is evaluated in the browser**; checking and trying a rule goes to the server engine | The legacy page used `eval()`; the result must match what result entry does | GLOBAL (rule authoring) | |
| D-425 | **Keep the admin standard's Active switch, labelled and explained**: the switch shows "Active" or "Inactive" in words beside it, and turning it off first opens a confirmation, worded as Programs' Deactivate, saying what stops and what stays; turning it on is immediate. Other admin lists are not reworked | An unlabelled switch does not say what it does to someone who does not already know; one consistent control across admin is acceptable and avoids reworking shipped pages (Casey, 2026-12-09) | FEATURE | Supersedes May FR-34 and FR-40; within Admin Redesign AS-11 and AS-22. The state words can reach other lists through the shared record list (N-15) when they next move onto it |
| D-426 | **A target on another sample type is allowed with a note**; no required reason | OpenELIS guides rather than blocks | FEATURE | Supersedes May FR-29 |
| D-427 | A **Notify** action sends through Result Delivery's outbox, Templates and Distribution Lists, after the triggering results are validated | Reuse the delivery mechanism; follows D-230 | FEATURE | |
| D-428 | **Suggest test** is offered only on rules with an antibiotic condition, using the AMR isolate suggestion strip | The strip exists only on isolates | FEATURE | Narrows AMR FR-R5.3 for now (Q-2) |
| D-429 | Formulas have **no rounding function**; decimal places are a display setting on the test | Follows the numeric results decision (OGC-1574): flags and rules judge the unrounded value | FEATURE | |
| D-430 | Range and critical questions **read the catalog when the rule runs**; an import replaces a rule's conditions as part of its definition, kept in History and Undo | A rule never holds a stale copy of a range; answers Reference Data Config F-04 | FEATURE | Keeps May FR-31; drops May FR-32's 30-day filter |
| D-434 | **Numeric formulas are built with a visual builder by default; typing is the quick path.** Plain blocks (test result, number, calculation, smallest of, largest of, if) nest; Type the formula instead edits the same formula as text; switching never loses anything | Most lab managers do not write code; people who do, or who paste a published formula, want to type it (Casey, 2026-12-09) | FEATURE | Programs' Visual and JSON editors are the precedent for one value with two editors |
| D-436 | **Rules read patient and order information**: patient age and sex and any Additional Information or program question, by its fixed code; numbers in formulas, coded and yes/no answers in conditions; a rule needing a question no test asks offers to add it to the test's Order questions | Formulas such as creatinine clearance need weight; patients have no weight field, and questions already hold this information with units; asking it through the test keeps reception's form short (Casey, 2026-12-09) | FEATURE | Reuses OGC-1144 and SolAura W-24; supersedes the v2.0 exclusion of patient attributes from reflex conditions |
| D-437 | **Rules read the sampling site too**: an environmental or vector order's sampling site questions are rule inputs, read as they stood on the collection date | Wastewater loadings (lb/day) and normalization (copies per person per day) divide by flow and population served, which describe the site, not one order; asking them on every order invites typing errors | FEATURE | Extends D-436; needs a sampling site question screen in Additional Information (OGC-1144) |
| D-435 | **A formula that reads a patient value the record lacks writes nothing**, unless it handles Unknown itself; **age is taken at collection** | A silent default (male for unknown sex) gives a wrong eGFR; order entry now allows sex and age to be blank; a recalculation days later must not change the age | FEATURE | Extends develop's age handling to sex |
| D-433 | **Rules can carry their own text**: an optional per-language message to the technician on Add test (blank keeps the standard pop-up), and Result Delivery's per-rule template override on Notify | Labs need rule-specific instructions ("collect a new tube"); reuse the alert-rule override rather than a second mechanism | FEATURE | Extends the shipped Add Pop Up yes/no setting |
| D-432 | **Both rule pages are built on the Programs list and editor shell**, lifted into a shared admin record list that Programs also moves onto | The surface is the same; one shell instead of three; Programs gets its register fixes in the same work | FEATURE | Narrows Admin Redesign N-5 to a refactor of a built page |
| D-431 | **One epic (OGC-730), sliced by the developer**; the May child stories OGC-731 to OGC-735 close as "[Won't do]" when the epic is rewritten | Current handoff model | FEATURE | |

---

## 16. Dependencies on Other Work

| Depends on | For | State |
|---|---|---|
| Programs list and editor shell (`ProgramManagement.jsx`) | TR-1 to TR-19 | Built (#3979); lifted into a shared admin record list (N-15). The admin page header and History panel (Admin Redesign N-5) are still to build and are added to the shared list when they land |
| Result Delivery outbox, Templates, Distribution Lists, Sent Messages | RX-8, AC-16 | Specified (v0.3), not built; the Notify action ships after it |
| AMR v3.2 isolate interpretations and suggestion strip | AM-1 to AM-5 | Specified, partly built; AMR v3 is blocked on this FRS (D-259) |
| Privilege-based access (PR #3443) | §7 | Open; the Admin role stands in |
| Reference Data Config import framework | IM-3 | Specified |
| Additional Information patient and order questions (OGC-1144) and Test Catalog Order questions (SolAura W-24) | TR-23a to TR-23c | Specified, not built (OGC-1144 in Backlog). Until they land, the picker offers Patient age, Patient sex and program questionnaire questions, which are built (OGC-781) |
| Sampling site questions in Additional Information (OGC-1144, Q-6) with an effective-from date per answer | TR-23a, TR-23b, D-437 | Not specified. Add to OGC-1144 as a fifth screen; until it lands, a rule reads flow or population only as an environmental order question |

Downstream: AMR v3 R-03 to R-06 (blocked on this, D-259), Reference Data Config §4.12 impact check (lists reflex rules and calculated values that read a test), the Test Catalog Reflex & Calc section (links), Results Entry (CV-5).

---

## 17. Crosswalk from the May FRS

| May (2026-05-11) | v2 | What happened |
|---|---|---|
| FR-1 one Test Rules page, legacy routes redirect | §1.1, D-420 | Two pages, existing routes kept |
| FR-2 plain-language summary | TR-3, TR-20 | Kept, as whole-sentence templates |
| FR-3 to FR-8 list columns, filters, sort, search | TR-2 to TR-7 | Rebased on AS-8 to AS-15 |
| FR-9 name, status, trigger sample | TR-14, CV-2, TR-23 | Status is the Active switch with its state in words; sample type per input |
| FR-10 calc "applies to" sample types | CV-2 | Per destination and per input, as the engine stores it |
| FR-11 AND / OR | TR-21 | Kept, in plain words; parentheses only inside formulas |
| FR-12 multiple actions | RX-1 | Kept |
| FR-13 to FR-17 compose mode, predicates, disabled with reason, value inputs | TR-22 to TR-27 | Kept; predicates limited to data the catalog holds (delta check dropped) |
| FR-18 rule reads as | TR-15, TR-20 | Kept |
| FR-19, FR-20 actions (order test or panel with priority and reason; notes; Send Alert later) | RX-2 to RX-8 | Priority dropped (not stored by the engine); notes kept; Notify replaces Send Alert; Suggest added |
| FR-21 to FR-26 formula bar, tabbed variable panel, `@`, math view, live preview, `if()` | CV-6 to CV-10b | The formula bar becomes the quick path beside a visual builder (D-434); no tabbed panel (AS-4); preview runs on the server (D-424); `round` dropped (D-429) |
| FR-26a to FR-26e coded output decision table | CV-11 to CV-16, D-423 | Outcomes in one rule; no separate editor; migration added |
| FR-26f to FR-26j analyzer parameters via QC table | TR-23, D-422 | Result components instead |
| FR-27 to FR-29 picker, sample-type filter, required cross-sample reason | TR-23, RX-2, RX-3, D-426 | Picker kept; reason no longer required |
| FR-30 catalog reference card | TR-28 | Kept as "What this rule reads" |
| FR-30a to FR-30c unified picker | TR-23, TR-33 | Kept |
| FR-31 symbolic catalog references | TR-25, D-430 | Kept |
| FR-32 catalog change audit filter | dropped | The catalog's own History records range changes; the Test Catalog section lists the rules |
| FR-33 save validation | TR-16, §3.6 | Specific messages, reusing shipped ones |
| FR-34 status toggle with danger modal | TR-18, D-425 | Active switch with its state in words; a plain confirmation before switching off, as on Programs |
| FR-35 audit metadata | TR-19, N-8, N-13 | History link |
| FR-36 to FR-39 states | TR-11, TR-29, TR-30, TR-16 | Kept |
| FR-40 to FR-43 Delete, batch Delete, typed DELETE | TR-9, TR-18 | Removed (D-002, AS-21) |
| §7 permissions OQ-1 | §7 | Nominated privileges, no new codes |
| §10 Phase 2 and 3 | §13 | Still out of scope, except Send Alert (now Notify) and AST conditions |
| OQ-3, OQ-4, OQ-9, OQ-10, OQ-11 | D-422, RX-2, D-423 | Answered: no catalog schema gaps for components; panels as targets; analyzer values are components; coded output writes the destination component |

---

## 18. What This Supersedes

| Document | Where | Now |
|---|---|---|
| Test Rules Authoring MVP FRS (2026-05-11) | `designs/admin-config/test-rules-mvp-frs.md` | Archived; replaced by this FRS |
| Test Rules list view preview | `designs/admin-config/test-rules-list-view-preview.html` | Archived; replaced by `reflex-rules-preview.html` |
| Reflex compose editor preview | `designs/admin-config/reflex-tests-redesign-preview.html` | Archived; replaced by `reflex-rules-preview.html` |
| Calculated values formula bar preview v2 | `designs/admin-config/calculated-values-redesign-v2-preview.html` | Archived; replaced by `calculated-values-preview.html` |
| Coded calculated value decision table preview | `designs/admin-config/calc-decision-table-preview.html` | Archived; replaced by `calculated-values-preview.html` |
| Algorithm-as-graph preview (no FRS) | `designs/admin-config/algorithm-as-graph-preview.html` | Archived; out of scope (§13) |
| Admin Redesign register R-06, R-07 | `admin-redesign-frs.md` §9.1 | Both now governed by this FRS (Redesign, conformed) |
| Handoff `2026-05-29-test-rules-post-mvp-spec.md` | `workbench/handoffs/` | Closed: post-MVP items are in §13 or folded in |
