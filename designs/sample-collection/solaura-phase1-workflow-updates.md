# SolAura Order Entry and Patient Workflow Updates: Functional Requirements Specification

| | |
|---|---|
| **Version** | v0.21 (2026-12-18): result entry by analyzer narrowed to an Analyzer filter and batch save or accept, with no column changes (open question 22, OGC-1792); DxC 700 AU interface is ASTM E1394 records over TCP/IP (open question 16, OGC-1811). v0.20 (2026-12-11): SolAura's review of the Phase 1 mockup. Date of death off SolAura's layout (W-12); patient address order Street, City, State, ZIP (FR-22.3); CLIA dropped from organization identifiers and every organization field optional except name and type (FR-02.1, FR-02.4); organization email delivery confirmed as new build (FR-RD.10); W-07 reframed as a check-and-fix pass; result entry by analyzer added as open question 22. v0.19 (2026-12-08): FR-RD.9 report PDF attached to email and fax (OGC-1768); remaining SOP and gap-analysis items given a home (OGC-1684 comments, OGC-1776 analyzers, OGC-1777 US terminology, OGC-1623 CalREDIE, OGC-1217 downtime prefix); open questions 20 and 21. Earlier: v0.1 to v0.18 (2026-11-30 to 2026-12-07). |
| **Author** | Casey Iiams-Hauser (Director of Product), drafted with Claude |
| **Status** | Draft for Piotr's technical design (Phase 1 task T6.1) and the Configuration Spec sign-off (T1.7, 15 Dec) |
| **First deployment** | SolAura Clinical Laboratory (Fresno, California). Nothing here changes how OpenELIS works for other labs unless they turn it on: see Where each item lives |
| **Basis of need** | SolAura SOP LIS-001 v1.0 draft, "OpenELIS LIS Workflow: Pre-Analytical, Analytical and Post-Analytical" (Ko Yang, 2026-12-02; project doc `solaura/solaura-lis-sop-lis-001-v1.0.md`). An item is in scope because an SOP step needs it. Cross-checked with SolAura's gap analysis of the SOP against OpenELIS 3.3.0 (Jerry Xu, 2026-12-04; `solaura/solaura-sop-gap-analysis-3.3.0.md`) |
| **Sources** | SolAura LabDAQ screenshots (39, 20 Nov); LabDAQ gap analysis, checked against `develop` 2026-11-24 (https://claude.ai/artifact/ALK7VCmRSgYWnjYAMJjJPQ); Phase 1 plan v3 (23 Nov) deliverable D6; current layouts from `CreatePatientForm.tsx` and `ClinicalOrderEnter.jsx` on `develop` |
| **Builds on** | Clinical Order Entry v4 (OGC-1266), Locations & Organizations (OGC-1363), Result Delivery (OGC-439), Billing FRS (OGC-1621), State ELR FRS (OGC-1623), Configurable Patient/Order Additional Information (OGC-1144), Programs questionnaires (OGC-781), module system (OGC-1577), multi-level validation (OGC-1364) |
| **Jira** | Epic linked to OGC-1683 (SolAura Phase 1 Build) |

---

## Scope

Two groups, both in this spec. Group A is in the signed Phase 1 plan (D6, 58 hours). Group B came out of the LabDAQ gap analysis and is a **change request**: each item needs SolAura's approval and an hours estimate through change control before build (Phase 1 plan, "Change control").

| ID | Item | Group | Lives in | Size |
|---|---|---|---|---|
| W-01 | Insurance on the patient: up to three coverages, optional card front and back | A (D6) | Insurance module (any country, off by default) | Medium |
| W-02 | Organization identifiers (group NPI, Tax ID, client account) and billing contact | A (D6) | Identifier labels in distro; billing contact in the Insurance module | Small |
| W-03 | Coded diagnoses on the order, search first, replacing free text (ICD-10-CM for SolAura) | A (D6) | Core field and switches; code list and settings in distro | Medium |
| W-04 | Provider national ID (NPI in the US) on the provider, in Provider Management and at order entry | A (D6) | Core; US label by localization | Small |
| W-05 | Copy-to (CC) providers on the order | A (D6) | Core | Small |
| W-06 | Payment waiver on the order ("ABN" in US English) | A (D6) | Insurance module; US label in `en_US` | Small |
| W-07 | Keyboard-only entry in Enter Order. Section reorder and auto-advance dropped | A (D6) | Core, always on | Small |
| W-08 | Prior result and delta check per result part, at result entry and validation | B | Core; delta rules in distro | Medium |
| W-09 | Guarantor on the patient | B | Additional Information (OGC-1144) question group, shown in the Insurance accordion, loaded by the distro | Configuration once OGC-1144 is built |
| W-10 | Race and ethnicity: one combined, select-all-that-apply question | B | Additional Information (OGC-1144) built-in field; code set in distro | Small |
| W-11 | SSN | B | No build: National ID field, labelled "SSN" in `en_US` (done in Transifex 2026-12-01) | Configuration |
| W-12 | Date of death field on the patient form (no Deceased tag). **Not on SolAura's layout** (SolAura, 2026-12-11); stays a core OGC-1144 item other labs can turn on | Dropped for SolAura | Additional Information (OGC-1144) built-in item | None for SolAura |
| W-13 to W-18 | Dropped (not in the SOP): alert banner, favorites and order sets, printable requisition, standing orders, timed draws, manual differential | | Jira: Won't do | |
| W-19 | CPT code on each test (SOP 0.9) | B (SOP) | Core: existing test code table given a Test Catalog field; codes in distro catalog | Small |
| W-20 | Report disclaimer per test or panel, for laboratory-developed tests (SOP 11.1) | B (SOP) | Core: Test Catalog text, printed by the patient report (OGC-1111) | Small to medium |
| W-21 | Critical result: no release until the call is logged with read-back (SOP 10.2 step 4) | B (SOP) | Core setting, off by default; wording in distro | Small |
| W-22 | Patient form: middle name, client chart number, state and ZIP; search by chart number (SOP 1A) | B (SOP) | Additional Information (OGC-1144) built-in items; search core | Small |
| W-23 | Client (external) order number on the new order screen (SOP 1B step 3) | B (SOP) | Core | Small |
| W-24 | Fasting and Pregnant asked automatically when certain tests are ordered (SOP 1B step 3) | B (SOP) | Test Catalog: Order questions section linking tests to OGC-1144 order questions; links in the distro catalog | Small to medium |
| W-25 | Orders missing required data saved as Needs information; report release waits (SOP 1B step 1) | B (SOP) | Core: required-to-complete fields, dashboard filter | Small to medium |

"Core" means it is built into OpenELIS Global for every lab, behind a setting that is off by default where it changes an existing screen. "Insurance module" means a module on the module system (OGC-1577) that ships with OpenELIS and any lab can turn on: national health insurance, private medical aid and US payers all use it. "Distro" means configuration files in the SolAura distro, loaded by the configuration loader; no code. There is no US-only module: US wording is the `en_US` language overlay.

**Already in OpenELIS, no build (configuration only):** order attachments; internal and external order notes; priority and STAT; order questionnaires (use for fasting, pregnancy, remote draw); critical call record; home, work and cell phone; provider fax and email; calculated values; reflex rules; referral and sample shipment; attach file to result (reference lab PDFs); patient results viewer with trend lines.

**Already search first, no change:** patient search in Enter Order. `PatientSearchSection` runs the possible-match check (`usePossibleMatchCheck`, Clinical Order Entry v4) before a new patient is created. W-03 follows the same pattern for diagnoses.

**Out of scope:** fax delivery (SolAura keeps its e-fax service); electronic interfaces to Epic, Office Ally, CalREDIE, LabCorp, Quest and Arkstone (Phase 2); claims; species and veterinary fields.

---

## The need: SolAura SOP LIS-001

SolAura's own SOP for running OpenELIS (LIS-001 v1.0, 2026-12-02) is the basis of need for this spec. Every step was checked against this FRS, the specs it builds on, and SolAura's gap analysis against OpenELIS 3.3.0. Steps that OpenELIS already does with configuration are listed in the gap analysis and are not repeated here.

| SOP step | Need | Where it is covered |
|---|---|---|
| 0.1 | Lab name, address, phone, fax, CLIA number, director and logo on every report header | Configuration: site information and the report header (OGC-1111 FR-A10). No build |
| 0.3, 1A step 3, 1B step 3 | Provider list with NPI; never a free-text doctor | W-04; free text off with the existing `restrictFreeTextProviderEntry` |
| 0.4, 11 | One default delivery channel per client account (email, fax or portal) | FR-RD.7: per-organization **Deliver by** over the lab-wide default (decision 2026-12-07) |
| 0.5, 1A step 4 | Payer pick list; Primary, Secondary, Tertiary; policy, group, subscriber, relationship, effective date; card front and back; Self-pay or Client bill | W-01 (payers are Organizations of type Payer) |
| 0.6 | Race and ethnicity with Declined; Fasting and Pregnant pick lists | W-10; W-24 |
| 0.9 | CPT code per test | **W-19 (new)** |
| 0.11 | Reflex rules (HPV genotyping, UTI resistance genes and Arkstone report) | Built (reflex rules). Director approval stays on paper |
| 1A step 1 | Search first; search again by MRN or client chart number | Patient search (built); chart number: **W-22 (new)**. Search by phone: not needed (SolAura, gap analysis) |
| 1A step 2 | Middle name, state and ZIP on the form | **W-22 (new)** |
| 1A step 5 | Guarantor required when the patient is a minor or not the policy holder | W-09, with the condition added (FR-09.3) |
| 1B step 1 | Missing requisition data: put on hold, call the client, log the call | **W-25 (new)**: Needs information state, no checkbox |
| 1B step 3 | Client order number from an EMR | **W-23 (new)** |
| 1B step 3 | Fasting and Pregnant required for lipids, glucose, HPV and prenatal tests | **W-24 (new)** |
| 1B step 3 | At least one ICD-10 code, copied as written, never chosen by the lab | W-03 with Allow new diagnoses off. Required to save stays off; diagnosis is required to complete, so an order missing a code saves as Needs information (W-25) |
| 1B step 3 | Copy-to providers CC1 to CC3, on the report | W-05 (FR-05.3 prints "Copies to") |
| 1B step 5 | Medicare medical necessity check; signed ABN attached | W-06 records Signed or Refused and holds the scan. The coverage check stays a manual step (no medical necessity logic in OpenELIS, US billing handoff decision) |
| 10.1 step 2 | XN-1000 and DxC 700 results checked against the printout | Not in this spec: analyzer profiles are separate work (DxC 700 AU: OGC-1811, ASTM records over TCP/IP). Open question 16 |
| 10.1 step 3, 10.2 step 2 | Check delta against the patient's history at entry and approval | W-08 |
| 10.1 steps 4 and 5 | Standard comment text ("Specimen recollection recommended", "Hemolyzed: potassium may be falsely elevated") | Phrase library extension FRS (result and validation note categories). SolAura's comments load in the distro. No item here |
| 10.1 step 6, 10.2 step 1 | Approval within competency; approver differs from the person who entered? | Validation role per lab unit (built). Self-approval: open question 17 |
| 10.2 step 4 | Critical result is a hard stop until the call is logged with read-back, in the SOP's wording | **W-21 (new)** |
| 10.2 step 5 | CalREDIE reporting | State ELR (OGC-1623) |
| 11.1 | Report status Preliminary, Final, Corrected | Built ("Partial" today). "Preliminary" in `en_US` (see Localization). No build |
| 11.1 | LDT disclaimer per panel | **W-20 (new)** |
| 11.1 | NPI of the ordering provider | FR-04.5 (added) |
| 11.2 | Record each delivery: channel, destination, time, who | Result Delivery outbox and Sent Messages (OGC-439, built) |
| 11.3 | Encrypted email with the PDF through SolAura's HIPAA email service; no patient name in the subject | Result Delivery email channel through SolAura's mail relay; to confirm against the Result Delivery FRS (open question 13) |
| 11.3 | Fax through an e-fax service | FR-RD.8: Fax channel sent as email to SolAura's e-fax gateway; no fax engine in OpenELIS |
| 11.3 | Provider portal | Provider Portal FRS |
| 12 | Corrected report sent to every original recipient | FR-RD.6 (added) |
| 12 | Downtime: back-enter orders under pre-printed accession numbers | Go-live test (open question 18) |
| 13 | Named logins, screen lock, Reception cannot enter or approve results, audit trail | Built; configuration |

**Not in the SOP, dropped (2026-12-07):** W-07 section reorder and auto-advance (W-07 is in the signed D6 scope; its spare hours can go to an SOP item such as W-21), the W-12 Deceased tag, W-13 alert banner, W-14 favorites and order sets, W-15 printable requisition, W-16 standing orders, W-17 timed draws, W-18 manual differential. **Kept although the SOP is silent:** add-new diagnoses with review (useful for insurance later), inline NPI at order entry and inline provider add (no stop for an admin), SSN (existing field), organization billing contact (cheap). The date of death field was kept on 2026-12-07 and then left off SolAura's layout at SolAura's request (2026-12-11).

## Where each item lives

1. **No change for other labs.** With the SolAura distro absent and the Insurance module off, a lab upgrading OpenELIS sees no new fields, steps or flags except the keyboard fix in W-07, which is a general accessibility correction.
2. **Insurance module.** Coverages (W-01), organization billing details (W-02) and the payment waiver (W-06) are not US concepts: any lab that bills an insurer or scheme needs them. They ship as one module that any lab can turn on. Field names and payer types follow the Billing FRS (OGC-1621) so the module feeds Billing and Phase 2 claims. US-specific parts are labels and identifier types, set by `en_US` and the distro (for example "ABN", "Payer ID", "NPI").
3. **Configurable patient form.** The whole patient form (Identity grid, Emergency contact, Additional information, Identification documents and, with the Insurance module, Insurance) is laid out in the Additional Information Patient screen view (OGC-1144 v7, FR-28). Race and ethnicity, date of death and guarantor are items there; the lab shows, orders and requires them, chooses which also appear at order entry, and the distro loads the layout. No per-field setting is added, and today's scattered patient settings migrate into the layout.
4. **Localized core fields.** SSN (W-11) is the existing National ID field; `en_US` labels it "SSN" and the US profile sets its format hint. Provider national ID (W-04) is labelled "NPI" in `en_US` and with the national term elsewhere (for example a medical council number).
5. **Distro configuration (SolAura).** The SolAura distro sets `en_US` as its language, turns on the settings below and the Insurance module, and loads: the ICD-10-CM list, the race and ethnicity code set, its patient screen layout and guarantor questions (OGC-1144), payers as organizations, delta rules for its result parts, report disclaimers and CPT codes in its catalog, its order questions (Fasting, Pregnant), and its organizations' Deliver by channels.

## Placement

Every new field sits in today's layouts; previews show them in place with existing fields dimmed (https://claude.ai/artifact/NU5r8SftM9U5yVb8SM6gYg, first two screens).

**Add/Modify Patient** (`CreatePatientForm.tsx`: top grid, then the Emergency contact, Additional information and Identification documents accordions):

| New item | Where | Why |
|---|---|---|
| Race and ethnicity (W-10) | Top grid, after sex, date of birth and age | Core demographics that state reporting needs, not an optional extra |
| Insurance (W-01) | New **Insurance** accordion after Additional information, before Identification documents | Its own subject; shown only when the Insurance module is on |
| Guarantor (W-09) | Inside the Insurance accordion, under the coverages | Both answer "who pays" |
| Insurance card images (W-01) | On each coverage row in the Insurance accordion | Stored as identity documents, but read with the coverage |
| Hidden for SolAura | Health region and district, GPS, education, marital status, target disease programme (Additional information) | Not used in a US clinical lab; hidden through the OGC-1144 layout |

**Enter Order step 1** (`ClinicalOrderEnter.jsx`: Patient, Requester, Program, Clinical information, Samples and tests, Attachments):

| New item | Where | Why |
|---|---|---|
| Race and ethnicity (W-10) | Patient section, under the patient summary, when the item's **Show at order entry** is on in the Patient screen layout | Lets reception confirm or fill it while the patient is at the desk; most labs do not need it per order |
| NPI (W-04) | Requester, beside the provider | Shown from the provider record; added there if missing |
| Copy to (W-05) | Requester, under the provider | Recipients are providers |
| Diagnoses (W-03) | Clinical information, in place of Provisional diagnosis | Same slot, coded |
| Billing (W-01, W-06) | New **Billing** section after Clinical information, holding Bill to, the coverage choice, the payment waiver and the existing Payment status and Billing reference | Shown only with the Insurance module on; without it Payment status and Billing reference stay in Clinical information as today |

## Settings

Each setting sits with the screen it changes, in Admin › Configuration (Admin Redesign): **Order Entry configuration** or **Result Entry configuration**. Settings that only matter when another is on are nested under it. Every setting can also be set by the distro through the configuration loader, so a distro arrives configured and an admin can still change it afterwards.

| Setting | Admin group | Nested under | Configuration key | Default | SolAura distro | Controls |
|---|---|---|---|---|---|---|
| Insurance module | Order Entry | | `module.insurance.enabled` | Off | On | W-01, W-02, W-06 |
| Payment waiver on orders | Order Entry | Insurance module | `order.paymentWaiver.enabled` | Off | On | W-06 |
| Coded diagnoses on orders | Order Entry | | `order.diagnosis.coded` | Off | On | W-03 |
| Diagnosis code system | Order Entry | Coded diagnoses | `order.diagnosis.codeSystem` | (none) | ICD-10-CM | W-03 |
| Maximum diagnoses per order | Order Entry | Coded diagnoses | `order.diagnosis.max` | 12 | 12 | W-03 |
| Allow new diagnoses | Order Entry | Coded diagnoses | `order.diagnosis.allowNew` | Off | Off | W-03 |
| Diagnoses required to save | Order Entry | Coded diagnoses | `order.diagnosis.required` | Off | Off | W-03 |
| Keep free-text provisional diagnosis | Order Entry | Coded diagnoses | `order.diagnosis.freeText` | On | Off | W-03 |
| Copy-to providers on orders | Order Entry | | `order.copyTo.enabled` | Off | On | W-05 |
| Delta checks | Result Entry | | `result.delta.enabled` | Off | On | W-08 |
| Require a logged call before a critical result is released | Validation | | `validation.critical.callRequired` | Off | On | W-21 |
| Deliver released reports by | Notifications (Result Delivery) | | `delivery.channels` | Print queue | Provider portal, Email | FR-RD.1 |
| Fax gateway address | Notifications (Result Delivery) | | `delivery.fax.gatewayAddress` | (none) | SolAura's e-fax email-to-fax format | FR-RD.8 |

Delta rules themselves are set on each result part in the test catalog; the Result Entry setting only turns the feature on. W-09, W-10 (on the patient form) and W-12 have no setting of their own: they are switched on in the patient screen of Additional Information (OGC-1144). Key names are proposals for Piotr's technical design; they must use the existing site information or configuration-loader property mechanism, not a new settings store (design addendum MUST F).

---

## Functional requirements

### W-01 Insurance on the patient (Insurance module)

| ID | Requirement |
|---|---|
| FR-01.1 | With the Insurance module on, the patient record gains an **Insurance** accordion (see Placement) listing coverages, each with: priority (Primary, Secondary, Tertiary), payer (typeahead over Organizations of type Payer, D-007), member ID, group number, plan name, subscriber name, subscriber date of birth, relationship to patient (Self, Spouse, Child, Other), effective date, end date. Labels are localized (for example "Medical aid number" for member ID). |
| FR-01.2 | At most one active coverage per priority. Adding a second Primary asks to replace the current one; the old one is ended, never deleted (D-002). |
| FR-01.3 | Enter Order's **Billing** section shows the patient's active coverages and lets reception choose which apply to this order (default: all active, in priority order) or mark the order **Self-pay** or **Client bill** (bill the ordering organization). The choice is stored on the order. |
| FR-01.4 | Coverage changes after an order is saved do not change that order's stored coverage. |
| FR-01.5 | Payers are Organizations with type Payer and a payer identifier (Locations & Organizations identifiers table; "Payer ID" in `en_US`); no separate payer list. |
| FR-01.6 | The existing patient ID document of type Insurance stays readable; on upgrade, an existing insurance number becomes a Primary coverage with no payer, flagged "Payer not set". |
| FR-01.7 | Turning the module off hides the Insurance accordion, the Billing section's coverage choice and the payment waiver; stored data is kept and returns when it is turned on again. |
| FR-01.8 | **Card front and back (optional).** Each coverage has two image slots, filled by upload or the camera and stored as patient identity documents of category Insurance card linked to the coverage (`IdentificationDocuments.tsx`; no new file store). Thumbnails show on the coverage row and next to the chosen coverage in Enter Order. Never required; not sent on claims; kept when a coverage ends. |

### W-02 Organization billing details (Insurance module)

| ID | Requirement |
|---|---|
| FR-02.1 | **Identifiers, not new fields.** Group NPI, Tax ID and client account number are rows in the organization's existing **Identifiers** section (Locations & Organizations section I), which already holds labelled codes per organization with a uniqueness check per label. The SolAura distro loads the three identifier labels; no code change. CLIA is not an identifier for SolAura's client organizations (SolAura, 2026-12-11); the lab's own CLIA number stays in the report header (SOP 0.1). Billing (Phase 2) reads them by label. |
| FR-02.2 | **Billing section (Insurance module).** With the Insurance module on, organizations of type Referring clinic and Payer show a short **Billing** section: billing contact and billing address (default: same as the location address). This is the Billing FRS organization billing section (OGC-1621 FR-B1), trimmed to what identifiers cannot hold; final field list fixed at discovery session 1 (T1.4). |
| FR-02.3 | **Delivery is not a billing detail.** How results reach a client is set in a new Result delivery section on the organization (report email addresses and **Deliver by**, FR-RD.7, FR-RD.10), not in the Billing section. Checked in `develop` 2026-12-11: the organization record has no result delivery section today. |
| FR-02.4 | **All optional (SolAura, 2026-12-11).** Every organization field SolAura uses is optional: identifiers, location, contact, result delivery and billing. Only what OpenELIS already requires stays required: **Name**, and **Organization type** for a facility (checked in `develop` `RecordForm.jsx`: name, and type when the record is a facility), because the organization must be listed and offered in the right pickers. Nothing in this spec adds a required organization field. |

### W-03 Coded diagnoses, search first

**Lab context.** Reception types the diagnosis from the paper requisition today into a free-text box, so the same condition arrives spelled ten ways and nothing can be billed, exported or sent on an HL7 DG1 segment. Payers reject claims without valid ICD-10-CM codes. The coded field makes reception find the code first, the same way patient search finds the patient before anyone creates one.

**Design brief.**
- Purpose: capture diagnoses as codes from a controlled list, with an optional, controlled way to add a missing one.
- Primary action: type part of a code or a word, pick the match.
- Layout: in Enter Order's Clinical information section, in place of Provisional diagnosis, as a search box with picked codes listed below it as removable, reorderable rows.
- Carbon components: Search (combobox typeahead), Tag or StructuredList rows for picked codes, InlineNotification for "no match", Modal for "Add new diagnosis", Toggle and NumberInput in Admin › Configuration.
- Scope boundary: no medical necessity check, no code-to-test rules, no claim scrubbing (US billing handoff decision).
- IA placement: field in Enter Order, Clinical information (`/SamplePatientEntry` route unchanged). Settings in Admin › Configuration › Order Entry (Admin Redesign); breadcrumb `Home / Admin / Configuration / Order Entry`. Review of locally added diagnoses: Admin › Configuration › Diagnosis codes, a list page reached from the same group; route proposed `/MasterListsPage/diagnosisCodes`, to verify against the admin IA inventory before build.
- Reuse inventory: code list loaded by the catalog CSV loader (OGC-1194) as reference data, alongside terminology; search behaviour follows D-007/D-234 (search, not select, for large lists); the add-after-search pattern follows the patient possible-match check (`usePossibleMatchCheck`); settings through the existing configuration property mechanism; history through the existing audit trail. Storage for about 74,000 ICD-10-CM codes: Piotr to choose between Dictionary (with a category per code system) and a dedicated code table; Dictionary is the default unless search at that size fails the target below.

| ID | Requirement |
|---|---|
| FR-03.1 | With **Coded diagnoses on orders** on, Enter Order shows **Diagnoses**: a search box that matches code (starts with, punctuation ignored, so "E119" finds E11.9) or words in the description (all typed words, any order) after 2 characters, listing up to 20 matches as "code, description" in under 1 second on a list of 75,000 codes. There is no dropdown of the whole list (D-007). |
| FR-03.2 | Picking a match adds it below the box as a numbered row with code, description and a remove control. The first row is the primary diagnosis; rows can be reordered by keyboard and drag. Up to **Maximum diagnoses per order** (default 12, the claim form and 837P limit; claim lines point to up to 4 of them, chosen by Billing). At the limit the box is disabled with the reason shown. The same code cannot be added twice. |
| FR-03.3 | **Search before add.** No "Add" action is offered until a search has run and its results are shown. If nothing matches, the list shows "No matching diagnosis code for '{text}'". |
| FR-03.4 | **Allow new diagnoses off** (SolAura): nothing can be added that is not in the list. The no-match message adds "Check the spelling or search by code". |
| FR-03.5 | **Allow new diagnoses on**: the no-match row, and the end of any result list, offer **Add "{text}" as a new diagnosis**, for users with the privilege `order.diagnosis.add`. The modal asks for a description (prefilled with the search text) and an optional code, and shows the 5 closest existing matches once more so the user can pick one instead. A saved new diagnosis is added to the list marked **Local, not reviewed**, is on the order at once, and can be found by every later search. |
| FR-03.6 | **Review of local diagnoses.** Admin › Configuration › Diagnosis codes lists Local entries with who added them, when, and how many orders use them. A reviewer can mark one reviewed, edit its text, or merge it into a listed code (orders keep their history and now show the listed code). Entries are deactivated, never deleted (D-002). |
| FR-03.7 | **Code list.** The list is reference data loaded with the catalog CSV loader for the configured **Diagnosis code system**, refreshed yearly (ICD-10-CM October release). A code past its end date no longer appears in search but stays on old orders, shown with "Inactive since {date}". A lab with no code system can still turn the field on with **Allow new diagnoses** on, building its own local list in place of free text. |
| FR-03.8 | **Free text.** With **Keep free-text provisional diagnosis** off, the Provisional diagnosis box is hidden on new orders. Orders that already have text in it show it read-only labelled "Provisional diagnosis (free text, before coded diagnoses)". With coded diagnoses off, Enter Order is unchanged from `develop`. |
| FR-03.9 | **Required.** With **Diagnoses required to save** on, saving an order with no diagnosis shows "Add at least one diagnosis" on the field. Default off: billing data never blocks an order by default (D-211). |
| FR-03.10 | **Editing after save.** Diagnoses can be added, removed or reordered on a saved order by users who can edit the order; each change is recorded in the order history with who and when. |
| FR-03.11 | **Downstream.** Diagnoses, in order, are columns in Custom Data Export (code and description, primary first), and are available to Phase 2 interfaces (HL7 DG1) and to Billing (Billing FRS order diagnosis codes). |
| FR-03.12 | **Distro configuration.** Every W-03 setting can be set by configuration file (Settings table keys), and the code list ships as a configuration-loader CSV, so the SolAura distro arrives with coded diagnoses on, ICD-10-CM loaded, new diagnoses off and free text hidden, with no admin steps. |

**Access.**

| Who | Can |
|---|---|
| Receptionist (order entry) | Search and pick diagnoses on orders they can create or edit |
| User with `order.diagnosis.add` | Add a new diagnosis when the switch is on; others see no Add action |
| Lab administrator | Change the W-03 settings; review, edit, merge and deactivate local diagnoses |

| Privilege code | Display group | Default grant on upgrade |
|---|---|---|
| `order.diagnosis.add` | Order entry | No one (granted by the lab when it turns Allow new diagnoses on) |
| `admin.diagnosisCodes.manage` | Administration › Configuration | Roles that hold the existing configuration administration privilege |

Search and pick reuse the existing order create and edit privileges.

**Acceptance (W-03).**
1. With coded diagnoses off, Enter Order shows the free-text Provisional diagnosis exactly as on `develop`.
2. With the SolAura configuration, typing "type 2 diab" lists E11.x codes; typing "e119" lists E11.9; no free-text box is shown; a no-match search offers no Add action.
3. With Allow new diagnoses on and the privilege granted, a no-match search offers Add; the modal shows close matches; the saved entry is on the order and appears in the next user's search marked Local.
4. A user without the privilege sees the no-match message and no Add action, even with the switch on.
5. Merging a local entry into a listed code changes the code shown on its orders and records the merge in history.
6. An order with 3 codes exports them primary first.

### W-04 Provider national ID

| ID | Requirement |
|---|---|
| FR-04.1 | The provider record has one **national ID** (stored in `Provider.npi`), labelled by localization: "NPI" in `en_US`, the national term in other locales. |
| FR-04.2 | **Provider Management** (`ProviderMenu.tsx`) gains the national ID as a list column and an edit field; today no screen shows `Provider.npi`. Missing values show a "Missing" tag. |
| FR-04.3 | Enter Order's Requester section shows the selected provider's national ID beside the provider. When missing, a permitted user can add it there and it is **saved on the Provider**, so it is never typed again on the next order. Order entry never stores its own copy. |
| FR-04.4 | Format check is set by the locale profile: US is 10 digits with the Luhn check digit. A failed check warns but does not block. |
| FR-04.5 | **On the report.** The patient report prints the ordering provider's national ID after the provider's name ("NPI 1265482937" in `en_US`) when it is set (extends OGC-1111 FR-A16). |

### W-05 Copy-to providers

| ID | Requirement |
|---|---|
| FR-05.1 | Enter Order's Requester section gains **Copy to**, under the provider: up to 3 providers (typeahead over Providers, or add new as today). |
| FR-05.2 | Each copy-to provider receives the report through Result Delivery on the same channels as the ordering provider (see Result delivery below); print copies are listed in the Report Print Queue for that order. |
| FR-05.3 | Copy-to recipients show on the order summary and the printed report ("Copies to: ..."). |

### Result delivery: lab-wide channels, per-test override

**Decisions.** 2026-12-02: when a report is released, every channel turned on lab-wide fires, unless the test carries its own delivery setting; nothing is chosen per provider. 2026-12-07 (SOP 0.4 and 11): an **organization can override** the lab-wide channels, because SolAura gives each client account one default channel (secure email, fax or portal). There is still no per-provider setting.

| ID | Requirement |
|---|---|
| FR-RD.1 | **Lab-wide channels.** Configuration › Notifications (Result Delivery, D-241) gains **Deliver released reports by**: Provider portal, Email, Print queue (multi-select). Each ticked channel fires for every recipient on the order (requesting facility, ordering provider, copy-to providers) that has an address for it. A recipient with no email gets no email; nothing is chosen per recipient. |
| FR-RD.2 | **Per-test override.** A test (Test Catalog) can set **Delivery**: Lab default (default), or its own channel list, or Do not deliver automatically (for example tests that need a phone call or a counselling visit first). A report holding tests with different settings follows the most restrictive: if any test says Do not deliver automatically, the report waits in the Report Print Queue for a person. |
| FR-RD.3 | Manual Send from the Report Print Queue is unchanged and can always reach any recipient. |
| FR-RD.4 | Both settings load from the distro (SolAura: portal and email lab-wide). |
| FR-RD.7 | **Per-organization override (decision 2026-12-07).** Locations & Organizations, Result delivery section, gains **Deliver by**: Lab default (default) or its own channel list (Provider portal, Email, Fax, Print queue). It applies to every recipient on orders whose requesting organization it is: the organization, the ordering provider and copy-to providers. Precedence: a test's Do not deliver automatically wins; then the organization's list; then the test's own channel list; then the lab default. Loadable from the distro with the organizations. |
| FR-RD.8 | **Fax through the lab's e-fax service.** OpenELIS has no fax engine. With a lab-wide **Fax gateway address** set (for example `{fax}@fax.example-provider.com`, the format the lab's HIPAA e-fax service gives), the Fax channel sends the report PDF by email to that address built from the recipient's fax number (organization fax, or provider fax). The e-fax service adds the cover sheet and sends the fax; its confirmation goes back to the lab's mailbox. The send is listed in Sent Messages like any email. No gateway set: the Fax channel is not offered. |
| FR-RD.9 | **Report PDF attached (decision 2026-12-08).** The Email and Fax channels send the released report version's PDF from the Report Print Queue archive as an attachment, with the lab-edited subject and body template (Result Delivery FRS report delivery, epic OGC-1506). The patient name never goes in the subject. Today `EmailDeliverySender` sends text only; this is new build in OGC-1768. |
| FR-RD.6 | **Corrected reports (SOP 12).** An amended report version goes automatically to every recipient who received an earlier version of that report, on the channel they received it by, and is listed in Sent Messages. Confirm against the Result Delivery FRS; add it there if missing. |
| FR-RD.10 | **What exists and what is new (checked in `develop` 2026-12-11, for SolAura's question).** Exists: the delivery outbox, retries and Sent Messages; an email channel that sends through the lab's SMTP relay with STARTTLS or SSL and a lab-edited subject; the organization as a recipient type (`FACILITY`). New build: the organization's report email address and Deliver by (no result delivery section on the organization today); sending the released report automatically to the organization (the facility recipient is not offered to any trigger today); the report PDF as an attachment (`EmailDeliverySender` sends text only); corrected reports to earlier recipients. **Estimate for email to client organizations only (no fax, no portal):** about 32 to 48 developer hours at the team's measured pace, including acceptance follow-ups; excludes QA and project management. Fax through the e-fax gateway adds about 8 hours. |
| FR-RD.5 | **Change to sibling specs.** Result Delivery (OGC-439): add the lab-wide channel list and the per-test Delivery setting beside the existing per-test Patient messages setting; drop any per-recipient automatic or manual preference. Locations & Organizations: **Deliver by** in the Result delivery section (FR-RD.7). Provider Portal FRS: the portal is one channel in this list. |

### W-06 Payment waiver ("ABN" in US English)

**Why a status, not a reference number.** The form the patient signs to accept paying if their insurer refuses (the Medicare Advance Beneficiary Notice in the US; private medical aid and scheme equivalents elsewhere) matters by its outcome, not a number: the claim carries a different modifier when it was signed (GA), refused (GZ) or not needed. A free reference-number field could not drive that.

| ID | Requirement |
|---|---|
| FR-06.1 | With the Insurance module and **Payment waiver on orders** on, Enter Order's Billing section gains **Payment waiver**: Not required (default), Signed, Refused. When Signed or Refused, an order attachment slot (existing order attachments) holds the scanned form; missing scan warns, never blocks. |
| FR-06.2 | Labels come from localization: `en_US` reads "ABN" and "ABN signed" or "ABN refused"; other locales use their own term or the generic "Payment waiver". |
| FR-06.3 | The status is stored on the order, shown on the order summary, exported in Custom Data Export, and read by Billing for claims (GA or GZ modifier, Phase 2). No medical necessity checking in OpenELIS (US billing handoff decision). |

### W-07 Keyboard-only entry

| ID | Requirement |
|---|---|
| FR-07.0 | **What this item is now (2026-12-11).** Enter Order is built from Carbon components, which are keyboard-operable by design; a code search of `develop` (2026-12-11) found no mouse-only controls in Enter Order. So W-07 is a **check-and-fix pass**, not a feature: a tester completes orders with the keyboard only and the developer fixes whatever fails, chiefly on the Phase 1 additions (diagnosis search, copy-to, coverage choice). It has not yet been run on a live instance. Proposed: fold the check into the acceptance of OGC-1692, OGC-1693 and OGC-1688, close OGC-1695, and move its D6 hours to W-21 (critical call before release). |
| FR-07.3 | Keyboard only: every field in Enter Order is reachable and usable without a mouse, including typeaheads, date pickers, the test picker and the copy-to and diagnosis searches. Tab order follows the visual order; a scanned barcode lands in the focused field. Section reorder (FR-07.1) and auto-advance (FR-07.2) were dropped 2026-12-07. |

### W-08 Prior result and delta check

**Why labs use it.** A delta check catches a specimen problem before a result goes out: wrong blood in the tube (mislabelled or swapped sample), a draw above an IV line, a contaminated or aged sample. A large change against the patient's own last result is often the only sign. It also points the validator to a real clinical change worth a call. Analyzer faults are caught by QC, not by delta checks. So the flag belongs at the two steps before release, result entry and validation, and never on the report.

| ID | Requirement |
|---|---|
| FR-08.1 | **Per result part.** A delta rule belongs to a result part: each numeric or coded result component of a test or panel (for example Creatinine in a basic metabolic panel, or E. coli in the UTI panel) has its own rule, set in the test catalog. |
| FR-08.2 | **Rule types.** Absolute change, percent change, or coded change (from and to values, for example Not detected to Detected), within a window in days, with direction Either, Rise only or Fall only. Rules can ship in the distro catalog CSV. |
| FR-08.3 | **Previous column.** Result entry and validation show, for each result part with a rule, the patient's last **released** result for that part (value, unit, flag, date), linked to the patient results trend. "None in window" when there is none. |
| FR-08.4 | **Result entry flag.** A value that breaks its rule shows a **Delta** tag as soon as it is typed or imported, with the change and the rule on hover or focus (for example "Rose 118% in 17 days; rule: more than 50% in 30 days"). The bench can rerun or check the specimen before saving. The flag never blocks saving. |
| FR-08.5 | **Out of the all-clear lane.** A result part with a Delta flag is never in the all-clear group that can be accepted together in validation; it goes to **Needs review** with the reason shown, even when it is in the normal range. It is accepted, retested or rejected one by one. The same applies to analyzer results waiting for review: a Delta-flagged result is not accepted in bulk. |
| FR-08.6 | **Record.** The flag, the previous value compared and who accepted the result are kept in the result history. Accepting needs no comment. |
| FR-08.7 | **Not reported.** The Previous value and the Delta flag are not printed on the patient report and not shown in the provider portal. |
| FR-08.8 | **Future automatic release.** If OpenELIS later releases normal results automatically, a Delta flag stops automatic release for that result part. |

**Access.** Delta flags are visible to anyone who can enter or validate results. Setting rules uses the existing test catalog administration privilege. No new privileges.

**Acceptance (W-08).**
1. Creatinine 2.4 mg/dL after 1.1 mg/dL 17 days earlier, with a rule of more than 50% in 30 days, shows Delta at result entry and is in Needs review, not All clear, in validation.
2. A Hemoglobin result in the normal range that jumped 51% against a 50% rule is in Needs review.
3. E. coli Detected after Not detected 3 days earlier, with a coded rule, shows Delta.
4. Accept all in the all-clear lane never accepts a Delta-flagged result.
5. The printed report and the provider portal show neither the Previous value nor the flag.

### W-09 Guarantor (Additional Information)

| ID | Requirement |
|---|---|
| FR-09.1 | Guarantor is an admin-written question group from Additional Information (OGC-1144): Self (default) or a person with name, relationship, address, phone, date of birth. The SolAura distro loads it. It is shown inside the patient form's Insurance accordion, under the coverages. |
| FR-09.2 | Answers are patient-level (asked once, not per visit), exported through the questionnaire's FHIR export, and read by Billing for Phase 2 claims (GT1). |
| FR-09.3 | **When it is needed (SOP 1A step 5).** Guarantor is required when the patient is under 18 or when any active coverage's relationship to patient is not Self. Then the group shows the required marker and saving without it shows "Guarantor needed: patient is a minor or not the policy holder" as a warning. It does not block saving (billing data never blocks, D-211) unless the lab makes it blocking (open question 14). This needs a conditional Required on OGC-1144 questions. |

### W-10 Race and ethnicity (Additional Information)

**One question, not two.** The 2024 revision of OMB Statistical Policy Directive 15 replaced the separate Hispanic or Latino question and race question with one combined question that allows several answers, and added Middle Eastern or North African as a minimum category. Labs elsewhere can load their own list into the same field.

**California reporting (checked 2026-12-02).** CDPH's CalREDIE HL7 quick guide says laboratories must report patients' race and ethnicity for all test results, with "U" when unknown. The CDPH ELR HL7 specifications guide accepts several race codes in PID-10, separated by `~`, takes detailed Asian and Pacific Islander codes (for example Chinese 2034-7, Filipino 2036-2) if the lab has capacity, and takes one ethnicity in PID-22: H, N or U. It does not address "Declined to answer"; that is sent as U. Open questions go to CalREDIEELR@cdph.ca.gov.

| ID | Requirement |
|---|---|
| FR-10.1 | **Race and ethnicity** is one built-in, select-all-that-apply field in the Additional Information patient screen (OGC-1144 v6.1, G9), placed in the patient form's top grid after sex, date of birth and age. It is switched on, ordered and made required there like any question. |
| FR-10.2 | Values come from a Dictionary category with co-equal options. The SolAura distro seeds the SPD 15 minimum categories: American Indian or Alaska Native, Asian, Black or African American, Hispanic or Latino, Middle Eastern or North African, Native Hawaiian or Pacific Islander, White, plus Unknown and Declined to answer, and the detailed Asian and Pacific Islander options from the CalREDIE race code list, shown under their parent so reception can pick either level. Each option carries its CDC race code for reporting; Middle Eastern or North African maps to its CDC code (2118-2, listed under White in the current CDC code set). |
| FR-10.3 | **Storage unchanged.** Answers save to the existing `race` and `ethnicity` columns: Hispanic or Latino sets ethnicity H; otherwise ethnicity is N when any race is chosen, U when only Unknown or Declined is chosen. Every other choice is a race, and several are kept. State ELR (FR-E5) sends all races in PID-10 separated by `~` and one ethnicity in PID-22; an empty or declined answer is sent as U. |
| FR-10.4 | Unknown and Declined to answer cannot be combined with other choices. Never required to save: a missing answer is sent as U rather than blocking an order. |
| FR-10.5 | **At order entry.** With the item's **Show at order entry** on in the Patient screen layout (OGC-1144 v7 FR-28.3; off by default for new items), Enter Order's Patient section shows the same field under the patient summary, prefilled from the patient record. Changes save to the patient record, not the order. With the setting on and the field empty, a gray hint reads "Race and ethnicity are reported to public health with reportable results". The SolAura distro turns it on because California requires race and ethnicity on every reported result. |

### W-11 SSN (configuration only)

| ID | Requirement |
|---|---|
| FR-11.1 | No build. SSN uses the existing National ID field. `en_US` labels it "SSN" (done in Transifex 2026-12-01); the SolAura distro turns the field on and sets its format hint (9 digits). |

### W-12 Date of death (field only)

| ID | Requirement |
|---|---|
| FR-12.1 | Date of death is a built-in item in the Additional Information Patient screen view (OGC-1144 G11), placed beside date of birth in the Identity section, saved to the existing `deathDate` column. Configuration only; no Deceased tag or other screen change (dropped 2026-12-07). **SolAura's layout leaves it off** (SolAura, 2026-12-11), so there is no SolAura story; the item stays available in OGC-1144. |

### Dropped items (W-13 to W-18)

Not in SolAura's SOP; dropped 2026-12-07 and marked Won't do in Jira: W-13 patient alert banner (OGC-1767), W-14 favorites and order sets (OGC-1706; panels cover it), W-15 printable requisition (OGC-1707), W-16 standing orders (OGC-1708), W-17 timed draws and 24-hour urine (OGC-1709), W-18 manual differential (OGC-1710).

### W-19 CPT code on each test (SOP 0.9)

| ID | Requirement |
|---|---|
| FR-19.1 | The Test Catalog test editor shows **Billing code** in the Terminology section, with its code system (CPT for SolAura, set by the distro). It is stored in the existing test code table (`testcodes` package, no screen today); no new store. Panels get the same field. |
| FR-19.2 | The code loads with the distro catalog CSV and exports with it. It is exported in Custom Data Export, and is the "test's own code" that Billing uses when a price list has no payer code (Billing FRS FR-A4). |

### W-20 Report disclaimer per test or panel (SOP 11.1)

| ID | Requirement |
|---|---|
| FR-20.1 | A test or panel can carry a **Report disclaimer**: free text up to 600 characters, translatable per language, set in the Test Catalog and loadable from the distro catalog. SolAura uses it for its laboratory-developed tests ("This panel was developed and its performance characteristics were determined by SolAura Clinical Laboratory..."). |
| FR-20.2 | The patient report prints each disclaimer once, in small type at the end of the section holding that test or panel. The same text on several tests in a report prints once. Tests without one print nothing. Extends the patient report (OGC-1111); no site-wide footer. |

### W-21 Critical result: no release without a logged call (SOP 10.2 step 4)

| ID | Requirement |
|---|---|
| FR-21.1 | Setting **Require a logged call before a critical result is released** (Validation configuration, off by default; SolAura on). With it on, accepting a result past a critical limit opens the existing callback dialog (`CriticalCallbackModal`, `critical_callback`, OGC-714). The result is not released until a call with outcome **Read back confirmed** is logged. |
| FR-21.2 | A call logged as Reached, no read-back or Unable to reach keeps the result held, listed in validation as "Critical: call not completed" with the attempts so far. Each attempt is kept (OGC-1111 FR-A34 prints them). |
| FR-21.3 | A critical result is never accepted in bulk (the all-clear lane already excludes it). |
| FR-21.4 | **Wording.** The callback line on the report and the note on the result use one translatable template with the call's fields: recipient, date, time, outcome, caller. SolAura's distro overrides it to the SOP sentence: "Critical result verbally given to {recipient} on {date} at {time}. Result read back." (deployment translation override, not a code change). |

### W-22 Patient form: middle name, chart number, state and ZIP (SOP 1A)

| ID | Requirement |
|---|---|
| FR-22.1 | Three more built-in items in the OGC-1144 Patient screen view, saving to existing columns: **Middle name** (`Person.middleName`, Identity section), **Client chart number** (`Patient.chartNumber`, Identity section) and, inside G12 Address lines, **State** and **ZIP code** (`Person` state and postal code) when the address hierarchy is off. Default off; the SolAura distro turns them on. |
| FR-22.3 | **Address order (SolAura, 2026-12-11).** The patient address reads **Street, City, State, ZIP code**, in that order, on the patient form and wherever Enter Order shows or creates a patient (Enter Order uses the same patient form). Today the form shows Town before Street; the order is set in the OGC-1144 Patient screen layout, not in code. `en_US` labels Town as **City** (`patient.address.town`). |
| FR-22.2 | Patient search accepts the client chart number as a search key alongside patient ID. Search by phone is not added (SolAura: not needed). |

### W-23 Client order number on the new order screen (SOP 1B step 3)

| ID | Requirement |
|---|---|
| FR-23.1 | Enter Order's Requester section shows **Client order number** (the external order number the older Add Order screen already stores), optional, searchable in the order dashboard, printed on the report as the requester's order number (OGC-1111 already prints it when present). Orders from an EHR fill it automatically (EHR Lab Interface, placer order number). |

### W-24 Order questions asked by test (SOP 1B step 3)

The link between a test and the questions it needs lives **on the test**, in the Test Catalog, because that is where the lab decides what a test needs and where the distro catalog CSV already describes each test. The questions themselves stay in Additional Information (OGC-1144 Clinical order view), written once and reused by many tests.

| ID | Requirement |
|---|---|
| FR-24.1 | **Test Catalog: Order questions.** The test editor (and the panel editor) gains an **Order questions** section: a search over order-level questions from Additional Information, each picked question shown as a row with **Required for this test** (on or off). The same question can be linked to many tests, required for some and optional for others (for example Fasting required for a lipid panel, optional for a basic metabolic panel). |
| FR-24.2 | **At order entry.** Picking a test or panel in Samples and tests adds its linked questions to the order, once each even when several tests share one. A question is required on the order if any picked test requires it. Removing the tests removes the question while it is unanswered; an answered question stays and shows which tests asked for it. |
| FR-24.3 | **Seen from the question.** In Additional Information, a question linked to tests shows "Asked for: Lipid panel, Glucose, +3" (read-only, links to each test). It is not edited there, so the link is set in one place. |
| FR-24.4 | **Distro catalog.** The catalog CSV gains an order-questions column per test (question code and required flag), using the question's fixed code (OGC-1144 FR-28.7). SolAura's distro loads Fasting (Yes, No, N/A) on its lipid and glucose tests and Pregnant (Yes, No, Unknown) on its HPV and prenatal tests, both required. |
| FR-24.5 | Answers are stored with the order, shown in result entry and validation beside the tests that asked for them, and exported. |

**Reuse.** Questions are OGC-1144 order-level questions; no new question store. The link is a new test-to-question table with the required flag; Programs questionnaires (OGC-781) keep working for program-wide questions.

### W-25 Orders that need information (SOP 1B step 1)

No hold checkbox: an order missing data the lab needs is simply not complete. Reuses the "required only to complete" idea from environmental order entry v4 and the "Needs attention" dashboard pattern from the EHR Lab Interface FRS.

| ID | Requirement |
|---|---|
| FR-25.1 | **Required to complete.** Order entry configuration lets a lab mark order fields as required to complete (not to save): ordering provider, at least one diagnosis, collection date and time, specimen source. SolAura's distro marks all four (SOP 1B step 1). Patient identifiers and tests stay required to save, as today. |
| FR-25.2 | **Needs information.** Saving an order with a required-to-complete field empty saves it and tags it **Needs information**, listing what is missing on the order and in the order summary. Filling the missing data clears the tag automatically; nothing is set or cleared by hand. |
| FR-25.3 | **Testing goes on, release waits.** The samples can be received and tested as usual (specimen stability is not put at risk for a billing code), but no report for the order is released until the tag clears; validation shows "Needs information: diagnosis" on its results. Missing or mismatched patient identifiers remain a rejection reason in sample acceptance, not this tag. |
| FR-25.4 | **Order dashboard.** A **Needs information** quick filter with a count lists these orders with what is missing and how long they have waited. The call to the client is recorded as an order note (existing). |

---

## Dependencies

| What | Needed by | State |
|---|---|---|
| Configurable Additional Information (OGC-1144): built-in patient fields, distro-loadable layout, and v7 whole-form layout (Identity and component sections, Show at order entry, settings migration, label overrides, stable question codes) | W-01 placement, W-09, W-10, W-12, W-22 | FRS v7.1 merged (PR #400, 2026-12-07; Identity locked, sections hideable); Herbert expects the build by the end of the week of 2026-12-07, four-step rollout (FR-28.9) |
| Module system | W-01, W-02, W-06 | Merged (OGC-1577, 2026-11-05) |
| Patient identity documents with Insurance card category and camera | W-01 card images | Built (`IdentificationDocuments.tsx`) |
| Validation all-clear and needs-review grouping | W-08 | Confirm against the multi-level validation build (OGC-1364) |
| `en_US` language bundle with fallback to English | W-04, W-06, W-11 | Built (`frontend/src/languages/en_US.json`, layered over `en.json`); trim to overrides only (see Localization) |

---

## Acceptance criteria (summary)

1. With all settings off and the Insurance module off, Enter Order, the patient form and result entry look and behave as on `develop` today.
2. A patient with Primary and Secondary coverage gets an order that stores both; changing the patient's coverage later does not change the order.
3. An order with 3 ICD-10-CM codes and 2 copy-to providers saves and delivers the report to both copy-to providers.
4. A Delta-flagged result shows the flag at result entry and is in Needs review in validation; the report does not show it.
6. In `en_US` the National ID field reads "SSN" and the payment waiver reads "ABN"; in English (`en`) and French they read as before. A provider NPI typed on one order is shown, not asked for, on the next order for that provider.
7. A receptionist completes an order for an existing patient with a scanned barcode using only the keyboard.
8. With the interface in French, no English text remains in the new fields.
9. With the Insurance module off, no insurance, payment waiver or organization billing fields appear anywhere; with it on in a French-language lab, they appear with French labels.
10. A fresh SolAura distro install shows `en_US` labels, coded diagnoses, ICD-10-CM search, the ABN field, combined race and ethnicity and the Insurance accordion with guarantor on the patient form, and no free-text diagnosis box, without any admin step.
11. A patient marked Hispanic or Latino, White and Filipino is stored with ethnicity H and races White and Filipino; a CalREDIE message carries PID-10 `2106-3^White~2036-2^Filipino` and PID-22 H. A patient with no answer is sent as U in both.
12. With the item's Show at order entry off, Enter Order has no race or ethnicity field; with it on, the field appears in the Patient section and edits the patient record.
14. A test with a report disclaimer prints it once at the end of its section; a report with no such test prints none.
15. With the critical-call setting on, a critical potassium cannot be released until a call with read-back is logged; the report shows SolAura's sentence.
16. A lipid panel with Fasting linked as required adds a required Fasting question to the order; removing the panel removes it while unanswered; the Fasting question in Additional Information lists Lipid panel under Asked for.
17. A patient under 18 with no guarantor shows the guarantor warning on save.
18. The ordering provider's NPI and the client order number print on the report when present.
20. An order saved with no diagnosis shows Needs information, its results can be entered, its report cannot be released, and adding a diagnosis clears the tag.
19. A fax-only client set to Deliver by: Fax gets the released report at its fax number through the e-fax gateway, and no email; a portal client set to Provider portal gets no email.
13. With portal and email on lab-wide, a released report reaches the ordering provider and both copy-to providers in the portal and by email (where they have an email); a test set to Do not deliver automatically holds its report in the Report Print Queue.

---

## Localization

New keys follow `[category].[feature].[identifier]` and reuse existing `common.*` labels where the meaning is identical (openelis-ui-vocabulary).

### US English terminology (`en_US`)

US terms are not code and not a module: they are overrides in the `en_US` Transifex language. The frontend layers `en_US` over `en`, so any key `en_US` does not override falls back to English. Casey maintains the overrides; US distros set `en_US` as their language.

| Concept | `en` label | `en_US` label | State |
|---|---|---|---|
| National ID | National ID | SSN | Done in Transifex 2026-12-01 (8 strings) |
| Provider national ID | (national term) | NPI | When the key exists (W-04) |
| Payment waiver | Payment waiver | ABN | When the keys exist (W-06) |
| Payer identifier | Payer ID | Payer ID | |
| Member ID | Member ID | Member ID | |
| Postal code | Postal code | ZIP code | Done (`label.locations.field.zipCode`) |
| Province (patient address) | Province | State | Done (`patient.address.province`) |
| Partial report status | Partial | Preliminary | To do in Transifex: OGC-1777 (SOP 11.1; key used by OGC-1111 FR-A11) |
| Postal code (patient address) | Postal code | ZIP code | When W-22 shows the field |
| Town (patient address) | Town | City | To do in Transifex: OGC-1777 (FR-22.3; `patient.address.town`) |

`frontend/src/languages/en_US.json` holds 15,485 keys against 15,492 in `en.json`, with only 7 differing: it is a full copy rather than overrides. A full copy hides later English fixes from US labs; it should be trimmed to the overriding keys only (open question 8).

### W-03 keys

| Key | English | Where | State |
|---|---|---|---|
| `order.diagnosis.title` | Diagnoses | Enter Order field label | NEW |
| `order.diagnosis.search.placeholder` | Search by code or description | Search box | NEW |
| `order.diagnosis.primary` | Primary | First row tag | NEW |
| `order.diagnosis.noMatch` | No matching diagnosis code for "{text}" | Empty result | NEW |
| `order.diagnosis.noMatch.hint` | Check the spelling or search by code | Empty result, Allow new off | NEW |
| `order.diagnosis.addNew` | Add "{text}" as a new diagnosis | Result list action | NEW |
| `order.diagnosis.addNew.title` | Add a new diagnosis | Modal title | NEW |
| `order.diagnosis.addNew.closeMatches` | Did you mean one of these? | Modal | NEW |
| `order.diagnosis.local` | Local, not reviewed | Tag | NEW |
| `order.diagnosis.inactiveSince` | Inactive since {date} | Tag on old orders | NEW |
| `order.diagnosis.limitReached` | Maximum of {max} diagnoses reached | Disabled box | NEW |
| `order.diagnosis.required` | Add at least one diagnosis | Validation | NEW |
| `order.diagnosis.freeTextLegacy` | Provisional diagnosis (free text, before coded diagnoses) | Read-only old value | NEW |
| `order.provisionalDiagnosis` | Provisional diagnosis | Existing free-text field | EXISTING |
| `admin.config.diagnosis.coded` | Coded diagnoses on orders | Setting | NEW |
| `admin.config.diagnosis.allowNew` | Allow new diagnoses | Setting | NEW |
| `admin.config.diagnosis.freeText` | Keep free-text provisional diagnosis | Setting | NEW |
| `admin.diagnosisCodes.title` | Diagnosis codes | Admin page | NEW |
| `admin.diagnosisCodes.merge` | Merge into a listed code | Admin action | NEW |
| `common.remove`, `common.save`, `common.cancel` | Remove, Save, Cancel | Buttons | EXISTING |

### W-06 keys

| Key | `en` | `en_US` | State |
|---|---|---|---|
| `order.paymentWaiver.title` | Payment waiver | ABN | NEW |
| `order.paymentWaiver.notRequired` | Not required | Not required | NEW |
| `order.paymentWaiver.signed` | Signed | ABN signed | NEW |
| `order.paymentWaiver.refused` | Refused | ABN refused | NEW |
| `order.paymentWaiver.scanMissing` | No signed form attached | No signed ABN attached | NEW |

### W-08 keys

| Key | English | Where | State |
|---|---|---|---|
| `result.delta.previous` | Previous | Column | NEW |
| `result.delta.noneInWindow` | None in window | Previous cell | NEW |
| `result.delta.tag` | Delta {change} | Tag | NEW |
| `result.delta.tag.coded` | Delta: changed | Tag | NEW |
| `result.delta.detail` | {direction} {change} in {days} days; rule: {rule} | Hover text | NEW |
| `validation.lane.needsReview` | Needs review | Validation group | Confirm against OGC-1364 |
| `validation.lane.allClear` | All clear | Validation group | Confirm against OGC-1364 |
| `admin.testCatalog.delta.title` | Delta check | Test catalog section | NEW |

### W-10 keys

| Key | English | Where | State |
|---|---|---|---|
| `patient.raceEthnicity` | Race and ethnicity | Field label | NEW |
| `patient.raceEthnicity.helper` | Select all that apply | Helper | NEW |
| `patient.order.billing` | Billing | Enter Order section title | NEW |
| `patient.insurance.title` | Insurance | Patient form accordion | NEW |
| `order.patient.raceEthnicity.hint` | Race and ethnicity are reported to public health with reportable results | Hint | NEW |

---

## Open questions

1. Final field lists for W-01 and W-02: discovery session 1 (1 Dec).
2. Which items in Group B does SolAura approve for Phase 1 through change control? Core items in Group B may still be worth building for the product even if SolAura does not pay for them.
3. W-08: which result parts get delta rules first, and what windows? What do SolAura's staff do today when LabDAQ flags a delta?
6. W-03: Dictionary or a dedicated code table for 74,000 ICD-10-CM codes (Piotr, technical design).
7. OGC-1144 timing: Herbert expects it by the end of the week of 2026-12-07. If it is still not built by February, W-09, W-10 and W-12 wait for it; no interim per-field build.
8. `en_US.json`: trim it to overrides (a small developer task, not SolAura hours).
9. W-01: do SolAura's reference labs want insurance card copies with send-outs?
10. W-10: CDPH takes detailed Asian and Pacific Islander codes optionally. Does SolAura want them shown (proposed) and any other detailed groups? Confirm with CalREDIEELR@cdph.ca.gov whether a Middle Eastern or North African answer should be sent as 2118-2.
12. ~~Delivery channel per client.~~ Decided 2026-12-07: per-organization Deliver by (FR-RD.7) and Fax through the e-fax gateway (FR-RD.8). Still to get from SolAura: their e-fax service's email-to-fax address format, and that it is covered by their BAA.
13. Secure email (SOP 11.3). Checked in `develop` 2026-12-07: the email channel (`EmailDeliverySender`) sends through any SMTP relay with STARTTLS or SSL and a login, and the subject is a lab-edited template, so SolAura's relay and a subject without the patient name work today. It sends text only, with no PDF attachment, which both the email channel and the Fax channel (FR-RD.8) need: added as FR-RD.9 in OGC-1768 (2026-12-08). Still to confirm: does the relay meet SolAura's encryption rule?
14. Guarantor (SOP 1A step 5): warning, as proposed, or a hard block on saving the patient?
15. ~~Requisition hold.~~ Decided 2026-12-07: no checkbox; derived Needs information state; testing continues, report release waits (W-25). Casey confirmed 2026-12-07: hold the report, never block testing.
16. Analyzers (SOP 10.1): a Sysmex XN profile (ASTM) exists in the Madagascar distro and must be checked against the XN-1000. The DxC 700 AU has no profile; its TCP/IP interface (DxC 700 AU Host Manual C01933AC, chapter 2) sends ASTM E1394 records (H, P, O, R, L) and needs Beckman's MSA acknowledgment message back for each, with OpenELIS listening as the server; the fixed-width AU format is its serial link only. Spec: OGC-1811 (`solaura/dxc-700-au-integration-spec.md` v0.4 in the project). Tracked in OGC-1776. Which must be interfaced at go-live, and are they in Phase 1? Analyzer specs are separate from this FRS.
17. Self-approval (SOP 10.2): built (checked in `develop` 2026-12-07). Validation policy setting "Require a different user to validate an entered result" (`blockSelfValidation`, `ResultSelfValidationPolicy`). Does the director want it on?
18. Downtime (SOP 12): checked in `develop` 2026-12-07. Enter Order's lab number field (`LabNumberField.jsx`) takes a typed number, validated for format and reuse, so pre-printed numbers work. Label Presets has a site-wide setting (OGC-1217, Done) that gives pre-printed labels their own 4-character prefix, so downtime numbers never collide with generated ones. Still to get: SolAura's prefix. Confirm at go-live testing.
19. Middle name (SOP 1A table) is marked mandatory, but many patients have none. Proposed: shown, not required. Confirm with Ko.
20. Hosting (gap analysis question 6): the analyzer Bridge, FHIR output and the provider portal need the full install, not light mode. Is the full install on AWS the plan?
21. Comment signatures (SOP 10.2 step 4): result notes carry the user and time in the audit trail but no separate e-signature. Is that enough for SolAura?
22. **Result entry by analyzer (SolAura, 2026-12-11, call to schedule).** SolAura's staff work by analyzer and ask for a filter by analyzer and batch save or accept of selected results. **Decided 2026-12-18 (Casey): no new or reordered columns.** Today's result entry already shows an Analyzer column; the worklist gains an Analyzer filter (kept in the URL), and that covers working by analyzer. Their requested column order (Test, Analyzer, Patient name, Sample) is not adopted. Still proposed: select rows to save or accept together, with delta-flagged and critical results never in a batch accept. Checked in `develop` 2026-12-11: result entry records the analyzer per result and can batch pending results into a run (OGC-1200); the Analyzer Results page has Accept all. Not in Phase 1 as signed: to size after the call, as a change request (OGC-1792).
