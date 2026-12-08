# Phrase Library: Extension to Results, Validation, Pathology and Other Free-Text Fields (FRS)

**Version:** 0.1 (draft)
**Date:** 2026-11-19
**Extends:** M-08 Macro Library v2.0 (shipped)
**Owner:** Casey (Product)
**Status:** Draft for review

---

## 1. Lab context

M-08 shipped the Macro Library for microbiology: a user types `.code` in a field and gets a standard phrase. Outside microbiology, technicians, validators and pathologists still retype the same sentences many times a day: "Repeated and confirmed", "Haemolysed sample, interpret with caution", gross descriptions of routine specimens, "Deeper sections requested".

Justification and reason fields are the same. People must type a reason, so they write "ok" or skip the step where they can. A phrase that takes one keystroke makes a real reason the easy option. The field stays required and the person can still edit what is inserted.

Clinical history at order entry is the other gap. It is free text, so it cannot be counted, reported to surveillance or sent to an EHR as a code.

## 2. What changes

1. **Renamed in the UI to Phrase library.** "Macro" is a developer word. Screens, the admin page and the help text say "phrase" and "Phrase library". Code, tables and i18n key names keep `macro` (no rename churn).
2. **Phrases work everywhere there is narrative text.** New categories cover results, validation, pathology, cytology, IHC, justifications, sample quality, the test catalog, NCE, referrals, field notes and report comments (section 4).
3. **A field can use more than one category.** For example, an AST override reason offers both `ast` and `justification` phrases.
4. **The same code can mean different text in different categories.** `.neg` can be one sentence in result notes and another in cytology.
5. **Rich-text fields support phrases.** A new rich-text phrase component for the pathology narrative fields.
6. **The `clinical` category is shared by every order type**, not only microbiology.
7. **Coded clinical findings at order entry.** A new coded picker (SNOMED CT) beside the clinical history text box (section 8).
8. **Module-neutral permissions** (section 10).

Out of scope: phrases with variables or placeholders, personal (per-user) phrases, phrases that carry a code (deferred; see Open questions), and phrases in identifier or structured fields.

## 3. Rules for which fields get phrases

A field gets phrases when people type **narrative or reason text**. That includes justifications, override reasons and reasons for releasing a hold: the field stays required, and a phrase only makes the required text quick to enter.

A field does **not** get phrases when it holds:
- identifiers or structured values (names, addresses, GPS, external IDs, accession numbers, analyzer names, parts replaced)
- admin descriptions of configuration items (panel, dictionary category or result option descriptions)

## 4. Categories

Categories stay a fixed list (M-08 rule: fields bind to categories, so the list cannot be extended by users). This FRS adds the categories below to the eight existing microbiology categories.

| Category | Label | Helper text (shown in the editor and as the dropdown header) | Fields |
|---|---|---|---|
| `clinical` (existing, now shared) | Clinical history | Patient history, symptoms and conditions | Clinical history at order entry for every order type; patient history fields |
| `resultNotes` | Result notes | Notes written while entering results | Results Entry: note body (In Lab Only and Send with Result), retest note, free-text result comments |
| `validationNotes` | Validation notes | Notes written while validating or returning results | Validation: note body (both types), return-for-retest note, modify-released-result note |
| `justification` | Reasons and justifications | Reasons for overrides, holds and changes | AST override justification (with `ast`), blood bank compatibility override and clinical reason, QC override, releasing a hold, expert review justification |
| `sampleQuality` | Sample quality | Reasons a sample was rejected or is of poor quality | Sample rejection note, specimen quality (HIL) note |
| `pathGross` | Gross description | Macroscopic descriptions of specimens | Pathology: gross description, gross exam findings |
| `pathMicro` | Microscopy findings | Microscopic observations | Pathology: microscopy exam findings |
| `pathConclusion` | Conclusion | Diagnostic conclusions and comments | Pathology: text conclusion, diagnosis comment; IHC: histological diagnosis, comments (with `ihc`) |
| `pathWorkflow` | Pathology requests and notes | Instructions and internal notes in the pathology workflow | Pathology: grossing notes, recut and additional slide requests, slide label notes, scan notes |
| `ihc` | IHC | Immunohistochemistry interpretation phrases | IHC: marker interpretation comments, histological diagnosis |
| `cytology` | Cytology | Cervical cytology report phrases | Cytology: specimen adequacy free text, Other finding, additional comments. **Not** the recommendation field (section 6.3) |
| `catalogInterpretation` | Test interpretation | Interpretation text printed with results | Test catalog: interpretation text |
| `nce` | Nonconforming events | Descriptions and actions for nonconforming events | NCE: description, immediate action, suspected causes, proposed action, CAPA resolution notes, effectiveness evidence and notes |
| `referral` | Referrals and transfers | Handoff notes for referred and transferred samples | Referral, subcontract and inter-lab transfer notes |
| `fieldNotes` | Field notes | Notes from sample collection in the field | Environmental and vector: field notes, collection context notes |
| `reporting` (existing, now shared) | Report comments | Report conclusions and recommendations | Patient report comments, amendment description, plus the existing microbiology report fields |

`organisms` (existing) stays available to any text field where organism names are typed; pathology, IHC and result-note fields include it.

The pathology fields above follow the field names in the v1 Pathology Case View. **The redesign in flight decides the final field list; each of its narrative fields must map to one of `pathGross`, `pathMicro`, `pathConclusion` or `pathWorkflow`.**

## 5. Data model changes

| Change | Detail |
|---|---|
| `macro.category` | Enum gains the 14 new values in section 4. |
| Unique key | Was `trigger_code` alone. Becomes (`trigger_code`, `category`). |
| Field binding | `macroCategory` (single string) becomes `macroCategories` (ordered array). The single-string prop stays accepted for existing microbiology fields. |
| Migration | Existing rows keep their category. Permissions migrate as in section 10. No data loss. |

## 6. Behavior

### 6.1 Dropdown and auto-expand (changes to M-08 §7)

- Typing `.` opens the dropdown with phrases from **all** the field's categories, grouped under a heading per category. The heading shows the category label and its helper text as a line of text. (Replaces M-08's category chip and tooltip; no tooltips.)
- Auto-expand (`.code` + space or tab): if the code exists in only one of the field's categories, it expands. If it exists in more than one, nothing expands and the dropdown opens filtered to that code, so the user picks.
- The help line under the field reads "Type . for phrases".
- What is saved is the text, as if typed. The code is not kept (M-08 rule, unchanged).

### 6.2 Rich-text fields

New component `MacroRichText` wraps the rich-text editor used in pathology. Same trigger and dropdown behavior as `MacroTextarea`. The expansion is inserted at the cursor as plain text; line breaks in the expansion become paragraph breaks. The inserted text takes the formatting at the cursor. Phrases themselves carry no formatting.

### 6.3 Cytology recommendation stays phrase-free

The cytology recommendation field is typed *before* the ASCCP suggestion can be opened, so the cytopathologist's own judgment is recorded first. Phrases there would bring back the anchoring the design removes, so this field does not get phrases.

### 6.4 Required and justification fields

Phrases do not change any validation. A required field is satisfied by inserted text exactly as by typed text. Minimum lengths (for example the blood bank clinical reason's 10 characters) apply to the final text.

## 7. Admin: Phrase library page

The M-08 admin page, renamed **Phrase library**, under Admin in the results area of the admin redesign. Changes:

- Category filter lists all categories, grouped: Microbiology, Results and validation, Pathology, Quality, Order entry and reports.
- The editor's Category field shows the helper text under the dropdown (as in M-08).
- When a code is saved that already exists in another category, the editor shows: "{code} is also used in {category}. In fields that offer both, the user picks which one." This is a warning, not a block.
- Import Defaults, Export and Bulk Edit work across all categories (M-08 §9, unchanged).

## 8. Coded clinical findings at order entry

### 8.1 Field

Order entry (clinical, all order types) gains **Clinical findings**: a coded multi-select next to **Clinical history**, which stays as free text with `clinical` phrases.

- Uses the shared reference search component (D-320): type-ahead against the server, plus a search dialog with filters.
- Searches a lab-configured list of SNOMED CT concepts (finding, disorder and situation concepts relevant to the lab's testing), by term, synonym or code. Ranked by the lab's own use.
- Each selected finding shows its term; the SNOMED code shows in the search dialog and on the order detail.
- Optional by default. A lab can make it required per program or per test (later; see Open questions).

### 8.2 Where the list comes from

A dictionary category of clinical findings, each entry with a SNOMED CT code, loaded and maintained through the CSV catalog loader like other reference data. OpenELIS ships a starter list; labs add or deactivate entries. Translations use the dictionary's localization columns.

### 8.3 Storage and exchange

- Stored per order as coded entries (concept code, code system, display text at the time of selection).
- FHIR: `ServiceRequest.reasonCode` (and `ServiceRequest.supportingInfo` Observations where an interface needs them).
- HL7 v2 (EHR and ELR interfaces): `OBR-31` Reason for Study, and inbound orders that carry coded reasons populate the field.
- Custom Data Export gains a Clinical findings variable (codes and terms, `; ` separated).

## 9. Starter phrases

Each new category ships with a seeded starter set (`seeded = true`), editable and deactivatable by the lab. Examples:

| Category | Code | Expansion |
|---|---|---|
| `resultNotes` | `.rpt` | Repeated and confirmed. |
| `resultNotes` | `.hem` | Sample haemolysed; interpret with caution. |
| `validationNotes` | `.dlt` | Result checked against previous result; change consistent with clinical history. |
| `justification` | `.urg` | Clinically urgent; treating clinician informed and agrees. |
| `justification` | `.qcrev` | QC failure reviewed; patient results unaffected because ... |
| `sampleQuality` | `.unl` | Sample received unlabelled. |
| `sampleQuality` | `.qns` | Insufficient volume for testing. |
| `pathGross` | `.skin` | Received in formalin, an ellipse of skin measuring ... |
| `pathWorkflow` | `.deep` | Deeper sections requested. |
| `nce` | `.mislab` | Sample label did not match request form. |

The full starter sets are written with the lab advisers per area before build.

## 10. Permissions (RBAC)

| Action | Permission |
|---|---|
| View the Phrase library | `phrase.view` |
| Add, edit, deactivate phrases; Import Defaults; Export; Bulk Edit | `phrase.manage` |
| Use phrases in a field | No separate permission; follows the field |
| Manage the clinical findings list | `catalog.manage` (existing reference data permission) |
| Pick clinical findings at order entry | Follows order entry |

Migration: holders of `micro.macro.view` and `micro.macro.manage` get `phrase.view` and `phrase.manage`. Proposed default roles: Lab Manager and Pathologist get `phrase.manage`; all lab roles get `phrase.view`.

## 11. Strings

Existing M-08 keys keep their names; their English values change from "macro" to "phrase". New keys:

| Key | English |
|---|---|
| `admin.macro.title` (value change) | Phrase library |
| `macro.field.helper` (value change) | Type . for phrases |
| `macro.dropdown.ambiguous` | {code} is in more than one list. Choose one. |
| `admin.macro.field.code.warning.otherCategory` | {code} is also used in {category}. In fields that offer both, the user picks which one. |
| `admin.macro.category.group.micro` / `.results` / `.pathology` / `.quality` / `.orderReports` | Microbiology / Results and validation / Pathology / Quality / Order entry and reports |
| `admin.macro.category.<category>.label` and `.helper` | Per section 4 (one pair per new category) |
| `order.clinicalFindings.label` | Clinical findings |
| `order.clinicalFindings.placeholder` | Search findings |
| `export.variable.clinicalFindings` | Clinical findings |

Before adding keys, check `common.*` and existing keys for reuse (OpenELIS UI vocabulary).

## 12. Acceptance criteria

- **AC-01** Every field listed in section 4 shows "Type . for phrases" and opens the dropdown on `.`.
- **AC-02** A field with two categories lists both, grouped under headings with their helper text; no tooltip anywhere.
- **AC-03** A code that exists in two of a field's categories does not auto-expand; the dropdown opens filtered to it.
- **AC-04** The same code saved in two categories is accepted with the warning in section 7.
- **AC-05** In a pathology rich-text field, a phrase inserts at the cursor, keeps line breaks as paragraphs and takes the cursor's formatting.
- **AC-06** The cytology recommendation field does not respond to `.`.
- **AC-07** A required justification field is satisfied by an inserted phrase; minimum lengths apply to the final text.
- **AC-08** Saved values contain the text, not the code, in every field.
- **AC-09** Users who held `micro.macro.*` before upgrade hold `phrase.*` after it, and microbiology phrases still work in every M-08 field.
- **AC-10** Clinical findings search returns matches by term, synonym or SNOMED code; selected findings save with code, system and display text.
- **AC-11** An order with clinical findings sends them in `ServiceRequest.reasonCode` (FHIR) and `OBR-31` (HL7 v2), and an inbound order with coded reasons shows them in the field.
- **AC-12** All new labels show in French when the user's locale is French.

## 13. Decisions

| ID | Decision |
|---|---|
| P-01 | Extend the shipped M-08 Macro Library; no new mechanism (Casey, 2026-11-19). |
| P-02 | Called "Phrase library" and "phrases" in the UI; code and key names keep `macro` (Casey, 2026-11-19). |
| P-03 | Justification, override and hold-release reasons get phrases: the field stays required, and phrases make a real reason easy to enter (Casey, 2026-11-19). |
| P-04 | The `clinical` category is shared by all order types (Casey, 2026-11-19). |
| P-05 | Coded clinical history is a separate SNOMED CT picker beside the free-text clinical history (option B), not codes attached to phrases (Casey, 2026-11-19). |
| P-06 | This round covers results, validation, pathology, cytology, IHC, justifications, NCE, referrals, environmental and vector field notes, and patient report comments (Casey, 2026-11-19). |

## 14. Open questions

1. **Formatting in phrases:** plain text only (this draft), or should pathology phrases keep bold and lists?
2. **Pathology redesign field list:** where is the current version (ticket, branch or doc), so section 4 can name its fields exactly?
3. **SNOMED starter list:** which value set do we ship (for example a lab-relevant subset of findings and disorders), and does the SNOMED CT licence in each deployment country allow shipping it? Some countries are not SNOMED members.
4. **Required clinical findings:** should a lab be able to require clinical findings per program or per test in this round, or later?
5. **Phrases that carry a code (option A):** deferred. Revisit once clinical findings is in use?
6. **Per-area management:** one `phrase.manage`, or should pathology manage its own categories separately?
