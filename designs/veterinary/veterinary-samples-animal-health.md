# Veterinary Samples and Animal Health: Functional Requirements Specification

**Version:** 0.3 draft for review
**Date:** 14 December 2026
**Status:** Draft. Not yet crosschecked by Casey; not registered in the spec registry; no Jira ticket.
**Author:** Casey Iiams-Hauser
**Related specs:** AMR Surveillance (sibling draft, 14 December 2026; shares the animal isolate fields in area F), Environmental and Vector Order Entry v4, Clinical Order Entry v4, Locations and Organizations, Referral redesign, Microbiology M-01, M-02, M-09, M-15 and M-16, Test Catalog Alerts and Test Notification, Analyzer bridge.

---

## Lab Context

### Current State

A national or regional veterinary laboratory tests samples from animals: blood from a cow suspected of brucellosis, a pooled set of swabs from twenty chickens on a poultry farm during a bird flu scare, a dead dog's brain for rabies, milk from a dairy herd, or a fish from a fish farm. The samples arrive from a field veterinarian, a private clinic, a farmer, an abattoir or a national disease control program. The submission form names the owner, the farm or holding (often called the premises), the species, sometimes the breed, age and sex, how many animals are sick or dead, and what the veterinarian suspects.

Most veterinary labs in the countries OpenELIS serves record this in a paper register, an Excel sheet or an older desktop database. Some use a dedicated veterinary system such as SILAB for Africa (used by about 45 labs in 18 African countries) or a national animal health information system that only tracks outbreaks, not lab work. When a result shows a disease that must be reported by law (a notifiable disease, for example rabies, anthrax, highly pathogenic avian influenza or foot and mouth disease), the lab head phones or emails the Chief Veterinary Officer, who later reports it to the World Organisation for Animal Health (WOAH) through its online system, WAHIS. When the disease can spread to people (a zoonosis), someone is supposed to tell the Ministry of Health too. Antimicrobial Susceptibility Testing (AST: testing which antibiotics still kill the bacteria found) is done in a spreadsheet, if at all.

### Pain

- A field veterinarian sends 40 blood tubes from one herd. A technician types the farm name, owner and species 40 times, or writes "same as above" in the register. When results come back, matching tubes to animals depends on ear tag numbers written on tubes by hand.
- A rabies positive on a Friday afternoon waits until someone remembers to phone the district veterinary office and the district health office. If a child was bitten by that dog, the delay matters: the child needs post-exposure treatment within days.
- The six-monthly WOAH report is assembled by hand from registers: counting positive results by disease, species and district. Numbers often disagree with what the outbreak team reported.
- Antibiotic resistance found in animals cannot be compared with resistance found in people, because the animal results are not in WHONET (the WHO software labs use to analyse resistance) and use no shared codes.
- When a sample must go to the human reference lab (for example a suspected zoonotic influenza), the request and the result travel by email and paper.
- Funders (for example the STRIDES project described in the appendix) now ask for "One Health" data: human, animal and environmental lab results that can be joined. Labs with no electronic system cannot take part.

### What Changes

Reception staff register each animal, or a whole herd or flock as one group, once. They pick the species from a list, scan or type the ear tag, and link the animal to its owner and premises, which are stored once and found by search the next time. A submission of 40 tubes from one herd is entered as one order with one premises and a samples table that fills the animal identifiers from the herd list.

Tests in the veterinary catalog know which species they apply to and which normal range to use for each species. When a validator releases a result that matches a notifiable or zoonotic disease rule, OpenELIS raises an alert at once, records who acknowledged it, and sends a structured notice to the veterinary authority and, for zoonoses, to the public health authority. Resistance results are exported to WHONET with animal species and origin, so animal and human resistance can be compared. Twice a year the lab runs a saved export that produces the counts WAHIS asks for. Samples that need the human reference lab are referred through the same electronic referral used for human samples.

---

## Overview

This FRS adds a **Veterinary** domain to OpenELIS Global so a veterinary laboratory, or a combined human and animal (One Health) laboratory, can run its full workflow in OpenELIS: register animals and groups, take orders, test, validate, report, raise notifiable and zoonotic alerts, export to national and international systems, and exchange samples and results with human health laboratories.

The design reuses existing OpenELIS mechanisms wherever it can: the domain switcher on Add Order, the environmental and vector order entry components, Organizations for owners' farms and submitting clinics, label and value identifiers, Test Catalog Alerts with Test Notification delivery, the Alerts page, Results Entry, Validation, the Microbiology reference data and WHONET export, Custom Data Export presets, FHIR referral, and the consolidated FHIR store.

The feature has eight capability areas:

| Area | What it does |
|---|---|
| A. Animal subjects | Individual animals and groups (herd, flock, pen, pond), with species, breed, sex, age, production type, identifiers, owner and premises |
| B. Veterinary order entry | A Veterinary domain on Add Order; submitter, premises, case history, samples table with pooled samples |
| C. Veterinary test catalog | Tests, panels and sample types in the Veterinary domain; species applicability; species-specific normal ranges; standard codes |
| D. Results, validation and report | Existing Results Entry and Validation; a veterinary report layout |
| E. Notifiable and zoonotic findings | Rules that flag a released result, alert the lab, and route a notice to the veterinary and public health authorities |
| F. Veterinary AMR | Veterinary breakpoints (CLSI VET01S) and animal fields in the WHONET and GLASS-ready exports |
| G. One Health exchange | Referral of samples between animal and human labs; a shared event reference; FHIR resources for consolidated One Health views |
| H. Reporting exports | WAHIS six-monthly summary and national system exports as Custom Data Export presets |

### Navigation and URL

Routes follow the closest existing neighbors and must be checked against the live test instance before build.

| Page | Main menu or Admin placement | Breadcrumb | Route |
|---|---|---|---|
| Veterinary order entry | Orders and Patients, Add Order, domain switcher option "Veterinary" (decision D-093 pattern) | Home / Orders and Patients / Add Order | `/order/veterinary/enter` |
| Veterinary sample check | Same flow: the existing Sample check stage, with a Veterinary acceptance checklist configured for the domain | Home / Orders and Patients / Add Order / Sample check | No new route; same stage as environmental and vector orders |
| Animals and groups (search, view, edit) | Orders and Patients, after Patients. One page: list with the record opening from it | Home / Orders and Patients / Animals and Herds | `/AnimalManagement` (list), `/AnimalManagement?id=<uuid>` (one animal or group) |
| Owners and premises | Admin, Locations and Organizations (premises are an organization type; decision D-106 pattern) | Home / Admin / Locations and Organizations | `/MasterListsPage/locations` with the type filter set to Premises |
| Species and breeds | Admin, the existing vector species editor (Vector Surveillance reference data), extended with breeds and codes so one species list serves both domains | As the existing species editor | Existing route of the vector species editor (verify on develop); no new editor |
| Disease list | Admin, Dictionary, as a dictionary category (the pattern vector pathogens use) | Home / Admin / Dictionary | Existing Dictionary route |
| Notifiable disease rules | Test Catalog, Alerts tab on each test (existing) | Home / Admin / Test Catalog | existing Test Catalog route |
| Notifiable and zoonotic alerts | Alerts (existing page) | Home / Alerts | `/Alerts` filtered to Notifiable |
| WAHIS and national exports | Reports, Custom Data Export presets | Home / Reports / Custom Data Export | existing Custom Data Export route |

---

## User Stories

1. As a **reception technician**, I want to register a herd once and enter 40 tubes from it as one order, so that I stop retyping the farm, owner and species for every tube.
2. As a **veterinary pathologist validating results**, I want OpenELIS to tell me at release that a result is notifiable or zoonotic and to send the notice for me, so that the authorities hear about it the same day and I have a record that they did.
3. As a **national veterinary epidemiologist**, I want a six-monthly export with counts by disease, species and administrative area, so that the WAHIS report matches what the lab found.
4. As an **AMR focal person**, I want animal resistance results in WHONET with species and origin, so that we can compare resistance in animals and people.
5. As a **human reference laboratory manager**, I want animal samples referred to my lab electronically, with the animal and premises details, so that I can test suspected zoonotic samples without a paper form.

---

## Functional Requirements

Each requirement is testable. "Lab" means the single laboratory running this OpenELIS instance (no multitenancy).

### A. Animal subjects, owners and premises

| ID | Requirement |
|---|---|
| FR-A1 | A user can create an **animal subject** of one of two kinds: **Individual animal** or **Group** (herd, flock, pen, pond, hive or other group, chosen from a list). |
| FR-A2 | Every animal subject has a species (required), chosen by searching the species list (ComboBox with typeahead; never a plain dropdown). |
| FR-A3 | An individual animal can also have breed (filtered to the chosen species), sex (male, female, castrated male, spayed female, unknown), date of birth or estimated age with unit (days, weeks, months, years), age group, production type (for example dairy, beef, layer, broiler, pet, working, wildlife) and a name. All are optional. |
| FR-A4 | A group has a species, an optional production type, an optional count of animals in the group and an optional count affected (sick or dead) at submission. Counts accept whole numbers from 0; affected cannot exceed the group count when both are given; the form shows an inline error otherwise. |
| FR-A5 | An animal subject has zero or more **identifiers**, each a free-text label and value (for example "Ear tag" and "UG-0451-7781", "Microchip" and "985112003456789"), with one marked as the display identifier. This reuses the identifier pattern of decision D-107. |
| FR-A6 | An individual animal can be linked to the group it belongs to. A group lists its member animals that have been registered. |
| FR-A7 | An animal subject is linked to one **premises** (the farm, holding, market, abattoir, zoo, clinic or wild location where it is kept or was found) and, optionally, to one **owner**. A premises is an Organization of type "Premises" with GPS coordinates, administrative area and its official premises identifier (decision D-106 and D-107 patterns). An owner is a person record with name and contact details. |
| FR-A8 | Searching animals finds them by any identifier, name, owner name, premises name or premises identifier, and returns results in under 2 seconds for 100,000 animal subjects. |
| FR-A9 | Before saving a new animal, OpenELIS checks for an existing animal of the same species with the same identifier value and offers to use it. The user can still create a new one after confirming. |
| FR-A10 | An animal subject can be marked **deceased** with a date. Deceased animals stay searchable and their history stays intact. |
| FR-A11 | Animal subjects, owners and premises are never hard-deleted. They can be deactivated and reactivated; lists hide deactivated records unless "Show deactivated" is on (decision D-002). |
| FR-A12 | Every change to an animal subject, owner or premises is recorded in the audit trail with who, when, the old value and the new value. |
| FR-A13 | When "Animals and Herds" has no records, the page shows an empty state that says no animals are registered yet and offers "Add animal" and "Add group". |

### B. Veterinary order entry

| ID | Requirement |
|---|---|
| FR-B1 | Add Order offers a **Veterinary** domain in the existing domain switcher whenever the catalog holds at least one active orderable test in the Veterinary domain (decision D-093). |
| FR-B2 | Veterinary order entry uses the same single working step as environmental and vector order entry (decision D-089): order header, samples table always shown, optional Sample check, and one all-or-nothing save (decision D-072). |
| FR-B3 | The order header holds: submitter (an Organization such as a clinic or district veterinary office, found by search), submitting veterinarian (a provider, found by search), premises (found by search), owner (filled from the premises or animal, editable), program (optional; for example a national brucellosis program) and an optional **event reference** (FR-G4). Reason for submission (diagnosis, surveillance, export or movement certification, outbreak investigation, research, proficiency testing), clinical history and suspected disease are questions in a **Veterinary program questionnaire**, built with the existing Programs and questionnaires feature, not new order fields. The lab can change these questions without code. |
| FR-B4 | Each row of the samples table has: animal subject (search, or "New animal" inline with the FR-A3 fields shown in a row expansion), sample type, collection date and time, collected by, number of animals pooled (1 by default), tests or panels, and a note. |
| FR-B5 | A user can add many rows at once from a group: choose the group, choose how many animals, and OpenELIS adds one row per animal with the group's species and premises filled in; the user types or scans each animal's identifier. |
| FR-B6 | A **pooled sample** (several animals in one tube, for example 10 tracheal swabs in one tube) is one sample linked to a group, or to several individual animals, with the pool count recorded. It reuses the vector pooling already on develop, including its "Pool of N" results display, and follows the labelled group numbering of decision D-088 (`{labNo}-P{nn}`). |
| FR-B7 | Sample numbers follow decision D-088: `{labNo}-{n}` for each container and `{labNo}-{n}.{m}` for children. |
| FR-B8 | Sample check uses the existing per-domain Sample Acceptance Checklist, non-conformity flow and arrival temperature. The lab configures the Veterinary checklist items (temperature, container intact, volume adequate, and for tissues whether the sample is autolysed, meaning decomposed). The only addition is that a failed item can add a report qualifier. |
| FR-B9 | An unsuitable sample holds only the affected tests (decision D-102), and going on with it records the submitter's instruction (decision D-100). |
| FR-B10 | The test chooser shows only tests in the Veterinary domain whose species applicability includes the animal's species, or that apply to all species. A user can choose "Show tests for other species" to see the rest, and the order records that the user overrode the filter. |
| FR-B11 | Saving fails with a clear message, and nothing is saved, if any row has no species, no sample type or no test. |
| FR-B12 | Labels print from the existing label presets; the veterinary default preset shows lab number, sample number, species, the animal's display identifier and the collection date. |

### C. Veterinary test catalog

| ID | Requirement |
|---|---|
| FR-C1 | Tests, panels and sample types can be assigned to the Veterinary domain in the Test Catalog, using the same domain field and guards as the other domains (decisions D-004, D-030 and D-094). |
| FR-C2 | A Veterinary test has a **species applicability** list: one or more species, or "All species". |
| FR-C3 | A numeric result's normal range (reference interval) can be set per species, and within a species by sex and age range, using the existing result limits mechanism extended with species. When no species-specific range exists, no normal range is shown and the result is not flagged high or low. |
| FR-C4 | Veterinary sample types include, at least: whole blood, serum, plasma, milk, faeces, urine, swab (with body site such as nasal, tracheal, cloacal, oropharyngeal), tissue (with organ), brain, carcass, aborted fetus, feed, water, environmental swab from a premises, and pooled swabs. They are seeded as editable reference data, not hard-coded. |
| FR-C5 | Tests, sample types and species can carry standard codes: SNOMED CT (including the veterinary extension) and LOINC, stored as identifiers so they reach FHIR and exports. |
| FR-C6 | A **disease** list holds diseases and pathogens as a Dictionary category with name and standard code, seeded from the current WOAH-listed diseases and editable by the lab. It reuses the pattern the vector pathogen list already uses. Whether a finding is notifiable or zoonotic is set on the alert rule (FR-E1), not on the disease, so no new disease table or editor is needed. |
| FR-C7 | A test can be linked to a disease in the test's existing Terminology section, so released results can be counted by disease. An alert rule names the disease it reports (FR-E1), so no separate per-value disease link is needed. |

### D. Results, validation and the veterinary report

| ID | Requirement |
|---|---|
| FR-D1 | Veterinary results are entered, reviewed and validated on the existing Results Entry and Validation pages. The row header shows the animal's display identifier, species and premises in place of patient name. |
| FR-D2 | Analyzer results for veterinary samples arrive through the existing analyzer bridge. When an analyzer sends a species code, OpenELIS maps it to the species list; a mismatch with the animal's species blocks automatic acceptance and shows a warning on the row. |
| FR-D3 | The veterinary report shows: lab name and accreditation statement, submitter and veterinarian, owner and premises with identifier, animal or group with species, breed, sex and age, samples with condition on receipt, each test with method, result, unit, normal range for the species, interpretation, and the validator. Pooled results state the number of animals pooled. |
| FR-D4 | Results outside a laboratory's accredited scope (ISO/IEC 17025, the standard for testing labs) are marked on the report when the test is flagged as not accredited. This reuses the report qualifier list from Environmental and Vector Order Entry v4. |
| FR-D5 | An amended report states that it replaces an earlier version and why, keeping the earlier version retrievable (existing amendment behavior). |
| FR-D6 | The report can be sent to the submitter by the existing delivery channels and printed. Owners do not receive reports directly unless they are also the submitter. |

### E. Notifiable and zoonotic findings

| ID | Requirement |
|---|---|
| FR-E1 | A rule on a test, authored in the existing Test Catalog Alerts tab, can mark a result as **Notifiable**, **Zoonotic**, or both, based on the result value, and names the disease it reports. This extends the existing alert rule (`TestAlertRule`) with a flag and a disease; it is not a new rule editor. |
| FR-E2 | When a validator releases a result that matches such a rule, OpenELIS raises an alert on the Alerts page within 1 minute, showing disease, species, premises, administrative area, lab number and the rule matched. The alert carries a "Notifiable" tag (red) or "Zoonotic" tag (purple), or both. |
| FR-E3 | A lab can choose, per rule, to hold a **presumptive positive** from release to the submitter until a named role confirms it. While held, the result shows a "Pending confirmation" tag and is not sent anywhere. |
| FR-E4 | Each rule has a recipient list of authorities. Each recipient is an Organization of type "Veterinary authority" or "Public health authority" with a delivery channel (email, SMS, or FHIR endpoint). This extends the alert rule's existing custom recipients and its SMS and email delivery with organization recipients and a FHIR channel. It does not add a third notification mechanism beside the alert rules and Test Notification. |
| FR-E5 | When a notifiable or zoonotic result is released, OpenELIS sends each recipient a notice within 1 hour: disease, species, number of animals tested and positive, premises with administrative area and coordinates if known, collection date, lab number and the lab's contact. Owner names and phone numbers are included only when the rule says so. |
| FR-E6 | Each notice records its delivery status (queued, sent, failed, acknowledged). Failed deliveries retry every 15 minutes for 24 hours and then show as failed on the alert. A user can resend. |
| FR-E7 | A user with the right to acknowledge records who in the lab acknowledged the alert and when; the alert then stops repeating (decision D-042 pattern). |
| FR-E8 | For a zoonotic result, the alert offers "Refer to human health lab" (area G) and shows any human sample already linked by event reference. |
| FR-E9 | OpenELIS does not submit anything to WAHIS or any national system on its own. Official notification stays with the veterinary authority (decision D-050: detection in the lab, national roll-up outside). |

### F. Veterinary antimicrobial susceptibility (AMR)

| ID | Requirement |
|---|---|
| FR-F1 | Veterinary bacteriology uses the Microbiology module (case, isolate, AST run) with the Veterinary domain. |
| FR-F2 | The breakpoint catalog accepts veterinary breakpoints by host species and body site, with standard and version (for example CLSI VET01S, 7th edition, 2024). Each AST result keeps the breakpoint standard and version used. |
| FR-F3 | Veterinary-domain tests use the animal-host and ECOFF rows of the WHONET breakpoint tables. The screens and reuse review found that develop's import may already keep these rows (`docs/configuration/microbiology-reference-packages.md`); if so, the work is only in the lookup (Dependency 8) and no import screen is needed. To be checked (Open question 7). |
| FR-F4 | When no veterinary breakpoint exists for the species, organism and drug, OpenELIS reports the raw value (MIC or zone diameter) and states why, rather than borrowing a human breakpoint silently. Where an epidemiological cut-off value (ECOFF) exists, the result also shows wild type or non-wild type, labelled as an epidemiological category and not as susceptible or resistant. A lab may allow human breakpoints as a fallback per test, and the report then says so. Each result records which of the three was used, so AMR surveillance reads the same basis (AMR Surveillance FR-26). |
| FR-F5 | The WHONET export includes animal species, production type, origin (farm, abattoir, retail food, clinic, wildlife) and premises administrative area, using WHONET's animal fields. |
| FR-F6 | Resistance results can be exported in a form that national AMR surveillance can combine with human data (WHONET files, and FHIR resources to the consolidated store). |
| FR-F7 | Every isolate from a Veterinary-domain sample carries the **isolate source fields** that AMR surveillance reads: host species (from the animal or group), sector, matrix, site and collection round. Sector is set from the sample, not typed: **animal** for a sample taken from an animal or group (farm, clinic, wildlife, or abattoir caecal or carcass samples), **food** for a sample of food taken at retail or processing. Matrix is the sample type (for example caecal content, retail chicken meat). Site is the premises or point of sale. Collection round is an optional label for a planned surveillance sampling round (for example "2027 round 1"), entered on the order. |
| FR-F8 | Animal and food isolates stay in the Veterinary domain. They never appear in human antibiograms, human AMR indicators or GLASS files, and are exported for AMR surveillance as their own sector, including an InFARM-shaped file (AMR Surveillance FR-27). Environmental-domain isolates keep the environmental sector. |

### G. One Health exchange

| ID | Requirement |
|---|---|
| FR-G1 | A veterinary sample can be referred to another lab, including a human health reference lab, through the existing FHIR referral, carrying species, animal identifier, premises area and suspected disease. Results come back into the original order. |
| FR-G2 | A human health lab running OpenELIS can receive a referred animal sample and see it as a Veterinary-domain sample when the Veterinary domain is turned on, or as a referred external sample otherwise. |
| FR-G3 | Released veterinary results can be sent to the consolidated FHIR store as Specimen, Observation and DiagnosticReport resources whose subject is the animal (FHIR Group for groups; Patient is not used for animals). |
| FR-G4 | An order can carry an **event reference** (for example an outbreak or investigation number given by the authorities) as a free-text label and value. The same reference on human and animal samples lets national systems join them. OpenELIS does not manage the event itself (decision D-091). |

### H. Reporting exports

| ID | Requirement |
|---|---|
| FR-H1 | A **WAHIS six-monthly summary** ships as a Custom Data Export preset (decision D-097): for a chosen six-month period, counts of animals and samples tested and positive by disease, species and first-level administrative area. |
| FR-H2 | A **line list of notifiable findings** ships as a preset: one row per notifiable or zoonotic result, with the fields of FR-E5 and the delivery status of each notice. |
| FR-H3 | National systems (for example DHIS2 animal health, ARIS-3, EMA-i+) are reached by configuring presets or FHIR, not by country-specific code. |
| FR-H4 | A **workload and turnaround** preset gives samples received, tests done and median time from receipt to release, by test and month. |
| FR-H5 | QC samples never appear in these exports (decision D-099). |

---

## Screens and reuse review

On 14 December 2026 each screen this spec needs was drafted (`designs/veterinary/veterinary-screens-reuse-review.md`, S1 to S21) and checked by an independent reviewer against what OpenELIS already has, using code search on develop and the Confluence manual. The review worked from search results, not full file reads, so verdicts marked medium or low should be confirmed before build.

| Screen | Verdict | Built on | Confidence |
|---|---|---|---|
| S1 and S2 Animals and Herds list and record (one page) | **New** | Nothing fits: Patient is built around a person. Identifiers reuse the patient identity type pattern | Medium |
| S3 Premises | Extend | Locations and Organizations: a Premises organization type, plus premises kind and official identifier | High |
| S4 Veterinary order entry | Extend | Domain switcher and the vector order entry lane, plus a Veterinary program questionnaire for reason, history and suspected disease | Medium |
| S5 Sample check | Configuration only | Per-domain Sample Acceptance Checklist, non-conformity flow, arrival temperature; report qualifier is a small addition | Medium to high |
| S6 Species and breeds | Extend | Vector species list and editor (`VectorSpecies`), which already holds some animals; add breeds and codes | Medium |
| S7 and S8 Species applicability and species ranges (one species facet) | Extend | Test Catalog editor and result limits (`ResultLimit`, range coverage check); add a species column | High |
| S9 and S10 Disease list and disease link | Configuration plus a small extension | Dictionary category, as vector pathogens use; disease named on the alert rule and in the Terminology section | Low to medium |
| S11 and S13 Notifiable rules and the held positive | Extend | Test Catalog Alerts (`TestAlertRule`, `AlertRuleModal`); add flag, disease, organization recipients, FHIR channel and a hold that Validation shows | High (rule), medium (hold) |
| S12 Notifiable alerts | Extend | Alerts page (`AlertsDashboard`): new alert types and a notice status column | High |
| S14 and S15 Animal block on results, validation and report | Extend | Results already render by domain; report is a layout on the patient report with site branding | High (results), low to medium (report) |
| S16, S17 and S18 Animal host in microbiology | Extend | Breakpoint catalog, isolate and case, WHONET export; the InFARM file format is the only new part | Medium |
| S19 Export presets | Configuration plus logic | Custom Data Export predefined reports; the WAHIS half-year totals need summary logic | Medium |
| S20 Refer to human health lab | Extend | FHIR referral; an entry point from the alert, not a new screen | Medium |
| S21 Veterinary label | Extend | Label presets; add species and display identifier field keys | High |

**What is truly new.** One page, Animals and Herds, with the animal subject behind it (individual animals and groups, identifiers, owner, premises, membership). Everything else is configuration or an added field, column, filter or domain value on an existing screen. The new pieces of logic are: the species facet on test applicability and ranges, the hold on a presumptive positive, organization and FHIR recipients on alert rules, the WAHIS half-year summary, the InFARM file layout, and the animal as a FHIR subject.

**Dropped as screens.** The separate Species and Breeds editor, the disease list editor, the per-value disease link, a separate sample check route, a separate presumptive confirmation screen, a breakpoint import screen and a separate referral screen.

---

## Information and Data

| Data | Exists today? | Source or note |
|---|---|---|
| Sample, sample item, analysis, result | Yes | Reused unchanged |
| Domain on Test | Yes, values CLINICAL, ENVIRONMENTAL, VECTOR | Needs a fourth value (Dependency 1) |
| Domain on Panel, Test Section, Sample Type | Not built (decision D-030) | Built by Clinical and Env/Vector v4 work; this FRS uses whatever lands |
| Organization with types, GPS, identifiers | Yes, extended by Locations and Organizations FRS | Premises, submitters and authorities are organization types |
| Person (for owners) | Yes (Person record behind patients) | Owner links a person record without making the owner a patient |
| Animal subject (individual or group) | **No** | New (Dependency 2) |
| Species and breed lists | Partial: `VectorSpecies` exists for vector work | Extend with breeds and codes (Dependency 3) |
| Species on result limits | **No** | New column (Dependency 4) |
| Species applicability on Test | **No** | New (Dependency 5) |
| Disease list | **No** | Dictionary category; notifiable and zoonotic flags sit on alert rules (Dependency 6) |
| Alert rules, Test Notification delivery, Alerts page | Yes | Recipient list of authorities is new (Dependency 7) |
| Microbiology cases, isolates, AST runs, breakpoint catalog | Built and on develop (`MicroCase`, `MicroIsolate`, `MicroBreakpointStandard`, `MicroWhonetBreakpoint` with `host`). The AMR Surveillance spec's code read found that a case joins human samples only and that only human breakpoints are read (`MicroWhonetBreakpointDAOImpl`) | Dependency 8 |
| WHONET export | Built on develop, with first-isolate de-duplication (`MicroWhonetDatasetService`) | Filling WHONET's animal fields is new (Dependency 8) |
| FHIR referral, consolidated FHIR store | Yes | Animal as FHIR subject is new (Dependency 9) |
| Custom Data Export presets | Specced in Env/Vector v4 | Dependency 10 |
| Pool labelled groups | Specced (decision D-088) | Reused |

---

## Access

### Who can do what

- **Reception technicians** can search, add and edit animals, groups, owners and premises, and enter veterinary orders. They cannot change species lists or rules.
- **Technicians and analysts** can enter veterinary results. They see notifiable and zoonotic tags but cannot acknowledge alerts or confirm held results.
- **Validators (veterinary pathologists, section heads)** can validate and release results, confirm presumptive positives, acknowledge notifiable and zoonotic alerts, resend notices and start a referral to a human health lab.
- **Epidemiologists and lab managers** can run the WAHIS, notifiable line list and workload exports. They can view alerts but not acknowledge them unless also validators.
- **Administrators** can manage species, breeds, the disease list, sample types, test species applicability, normal ranges and alert rules with recipients.
- A user without access does not see the Animals and Herds menu item, the Veterinary domain option, or the actions; deep links show the standard "no access" page.

### Nominated privileges

Codes follow the catalogue in PR #3443 (`specs/012-privilege-based-rbac`). Codes marked "verify" must be checked against #3443 before build.

| Capability | Privilege | Group | Default grant on upgrade |
|---|---|---|---|
| Search and view animals, groups, owners and premises | `animal:view` (NEW) | Orders samples and patients | Roles that already hold the patient view privilege |
| Add and edit animals, groups, owners and premises; deactivate and reactivate | `animal:manage` (NEW) | Orders samples and patients | Roles that already hold the patient edit privilege |
| Enter veterinary orders | Existing order entry privilege (verify code) | Orders samples and patients | As today |
| Enter results | `result:enter` (verify) | Results | As today |
| Validate and release results | `result:validate` | Results | As today |
| Confirm a held presumptive positive | `notifiable:confirm` (NEW) | Results | Roles that already hold `result:validate` |
| Acknowledge notifiable and zoonotic alerts; resend notices | `notifiable:acknowledge` (NEW) | Results | Roles that already hold `result:validate` |
| Refer a sample to another lab | Existing referral privilege (verify code) | Orders samples and patients | As today |
| Run WAHIS, line list and workload exports | `report:run` | Reports | As today |
| Manage species, breeds, disease list, species applicability and ranges | Existing test catalog privilege (verify code) | Test catalog and reference data | As today |
| Manage notifiable rules and authority recipients | `notifiable:configure` (NEW) | Test catalog and reference data | Roles that already hold the test catalog privilege |

NEW codes: `animal:view`, `animal:manage`, `notifiable:confirm`, `notifiable:acknowledge`, `notifiable:configure`. Until #3443 merges, these stand in for today's role checks as follows: animal privileges follow the patient entry role check; notifiable privileges follow the validation role check; configuration follows the admin role check.

---

## Localization

Strings reuse `common.*` keys where the English already exists (Constitution Principle VII). Every NEW key is translation work in about 20 locales.

| UI text | Key | Status |
|---|---|---|
| Species | `common.species` | REUSE |
| Sample Type | `common.sampleType` | REUSE |
| Lab Number | `common.labNumber` | REUSE |
| Collection Date | `common.collectionDate` | REUSE |
| Requester | `common.requester` | REUSE (used for "Submitter" field label only if Casey prefers the shared word; otherwise see below) |
| Status | `common.status` | REUSE |
| Program | `common.program` | REUSE |
| Location | `common.location` | REUSE |
| Notes | `common.notes` | REUSE |
| Reference Lab | `common.referenceLab` | REUSE |
| Search, Save, Cancel, Edit, Deactivate, Active, Inactive | `common.search`, `common.save`, `common.cancel`, `common.edit`, `common.deactivate`, `common.active`, `common.inactive` | REUSE |
| Code, Name, Type, Description | `common.code`, `common.name`, `common.type`, `common.description` | REUSE |
| Critical | `common.critical` | REUSE |
| Pending | `common.pending` | REUSE |
| Veterinary | `domain.veterinary` | NEW |
| Animals and Herds | `animal.menu.title` | NEW |
| Individual animal | `animal.kind.individual` | NEW |
| Group | `animal.kind.group` | NEW |
| Breed | `animal.field.breed` | NEW |
| Sex | `animal.field.sex` | PROMOTE if a patient sex key exists; otherwise NEW `common.sex` |
| Age | `animal.field.age` | PROMOTE if a patient age key exists |
| Production type | `animal.field.productionType` | NEW |
| Collection round | `veterinary.order.collectionRound` | NEW |
| Wild type | `microbiology.ast.wildType` | NEW |
| Non-wild type | `microbiology.ast.nonWildType` | NEW |
| Animals in group | `animal.field.groupCount` | NEW |
| Animals affected | `animal.field.affectedCount` | NEW |
| Identifiers | `animal.field.identifiers` | NEW (check Locations and Organizations FRS for a shared key; PROMOTE if so) |
| Deceased | `animal.field.deceased` | NEW |
| Owner | `animal.field.owner` | NEW |
| Premises | `animal.field.premises` | NEW |
| Submitter | `veterinary.order.submitter` | NEW (unless `common.requester` is used) |
| Submitting veterinarian | `veterinary.order.veterinarian` | NEW |
| Reason for submission, Clinical history, Suspected disease | Questionnaire item text (configured in the Veterinary program questionnaire) | Not keys |
| Event reference | `veterinary.order.eventReference` | NEW |
| Animals pooled | `veterinary.sample.poolCount` | NEW |
| Show tests for other species | `veterinary.order.showOtherSpecies` | NEW |
| Add animal | `animal.action.add` | NEW |
| Add group | `animal.action.addGroup` | NEW |
| No animals are registered yet. | `animal.empty.message` | NEW |
| An animal of this species with identifier {identifier} already exists. | `animal.duplicate.warning` | NEW |
| Notifiable | `notifiable.tag.notifiable` | NEW |
| Zoonotic | `notifiable.tag.zoonotic` | NEW |
| Pending confirmation | `notifiable.tag.pendingConfirmation` | NEW |
| Acknowledge | `notifiable.action.acknowledge` | NEW |
| Resend notice | `notifiable.action.resend` | NEW |
| Refer to human health lab | `notifiable.action.referHuman` | NEW |
| Breeds | `admin.species.breeds` | NEW (species editor title reuses the existing vector species key; verify on develop) |
| WAHIS six-monthly summary | `export.preset.wahisSixMonthly` | NEW |
| Notifiable findings line list | `export.preset.notifiableLineList` | NEW |
| Veterinary Laboratory Report | `report.veterinary.title` | NEW |

---

## Dependencies

1. **Fourth Domain value.** A Veterinary value on the Domain enum. Casey chose this on 14 December 2026. It amends decision D-004, which lists exactly three values; the proposed amendment is in "Proposal: amend D-004" below. The "no BOTH" rule stays.
2. **Animal subject entity** (new): kind, species, breed, sex, birth date or age, age group, production type, name, group link, counts, premises link, owner link, identifiers (label and value), deceased flag and date, active flag, audit. Plus a link from Sample to animal subject parallel to the existing sample to patient link.
3. **Species and breed reference data**: extend the vector species list and editor (`VectorSpecies`, already holding some animals such as rodents) with breeds, SNOMED CT and analyzer species codes. One species list serves both domains; no second species table.
4. **Species on result limits** (new column) and the range lookup that uses it.
5. **Species applicability on Test** (new link table).
6. **Disease list** as a Dictionary category, seeded from WOAH-listed diseases. Notifiable and zoonotic flags live on alert rules, so the Dictionary does not need to hold them.
7. **Authority recipients for alert rules**: extend `TestAlertRule`'s existing custom recipients with organization recipients and a FHIR channel (the same gap noted in M-16; develop's code notes referring-facility recipients as a follow-up), plus a hold flag shown in Validation, and organization types "Veterinary authority" and "Public health authority".
8. **Microbiology module** (OGC-782), which is on develop. Area F needs three changes to it: a case that can link to an animal subject, not only a human sample; the breakpoint lookup reading host-species rows; and the WHONET export filling WHONET's animal fields.
9. **FHIR animal subject**: FHIR Patient with the animal extension is deprecated in FHIR R5; use Group (and an IG choice for individuals). Needs a short technical decision.
10. **Custom Data Export presets** from Env/Vector v4 built.
11. **Environmental and Vector Order Entry v4** shared components (samples table, receipt condition, pools) built, since veterinary order entry reuses them.
12. **Locations and Organizations** FRS (OGC-1363) built for premises as organizations.
13. **Reversal of D-264 for veterinary breakpoint rows**, proposed in the AMR Surveillance spec. Area F (FR-F3, FR-F4) needs the veterinary and host breakpoint rows that D-264 keeps out. One reversal covers both specs.
14. **AMR Surveillance spec, part G**: it reads the isolate source fields in FR-F7 and must use the same field names and sector rule.
15. **Legacy Animal sample domain.** On develop, `TypeOfSampleDAO.SampleDomain.ANIMAL` maps to VECTOR, and liquibase `066-sample-type-domain-enum-migration.xml` folded the legacy "Animal" sample domain into VECTOR. Adding VETERINARY must decide whether those sample types move to it (see the Proposal section).
16. **Programs and questionnaires**: a Veterinary program questionnaire for reason for submission, clinical history and suspected disease (FR-B3).

---

## Out of Scope

- **Billing and fees** for submitters (invoices, price lists, accounts). Gold-standard systems such as VetView have them; OpenELIS has no billing module. A separate FRS if a funder needs it.
- **Outbreak and case management** (investigations, movement controls, vaccination campaigns). These belong to national animal health systems (DHIS2 animal health, ARIS-3, EMA-i+); OpenELIS feeds them.
- **Direct submission to WAHIS**. WOAH takes reports from national delegates only.
- **Online submitter portal** for clinics to place orders. Could reuse e-orders later.
- **Necropsy (post-mortem) workflow** with gross findings and tissue tracking. Candidate for a later FRS; pathology module work may cover it.
- **Herd health records** (treatments, vaccinations, production data).
- **Multi-lab national dashboards**. Analytics stay outside OpenELIS (decision D-050).

---

## Proposal: amend D-004 (fourth Domain value)

Casey decided on 14 December 2026 that veterinary samples get their own domain. This section is the proposed decision-log entry. It is not logged yet, and Confluence and Jira are unchanged.

**Proposed decision.** The Domain enum on Test, Panel, Test Section and Sample Type holds exactly four values: CLINICAL, ENVIRONMENTAL, VECTOR and VETERINARY. There is still no BOTH value. This supersedes the three-value wording of D-004; everything else in D-004 stands.

**What the Veterinary domain holds.** Samples taken from animals or groups of animals, and food samples taken for animal health or food safety surveillance (retail meat, eggs, milk at processing). Environmental samples (water, soil, farm surfaces sampled as environment) stay in the Environmental domain. Insects and other vectors stay in the Vector domain, even when taken on a farm.

**Why.** Veterinary work has its own subjects (animals and groups, not patients), species-specific tests and normal ranges, notifiable disease rules and export targets (WAHIS, InFARM). Putting it under Clinical with an "animal" subject kind would mix human and animal tests in one catalog, need species filters on every clinical screen, and risk animal isolates entering human antibiograms and GLASS files.

**What changes when it is logged.**

| Area | Change |
|---|---|
| Domain enum and guards | Add VETERINARY. The same guards as the other domains apply (D-030, D-094): a test's domain must match its sample type's domain. |
| Add Order | The domain switcher shows Veterinary only when at least one active orderable test is in that domain (D-093). Labs that do no animal work see no change. |
| Lists, Workplan, Validation, reports | Anything that filters or groups by domain gains a fourth value; nothing defaults to including Veterinary in clinical views. |
| AMR | Veterinary isolates form the animal and food sectors in AMR surveillance and never count in human indicators (D-123 rule extended). |
| Existing data | Develop maps the legacy "Animal" sample domain to VECTOR (`TypeOfSampleDAO.SampleDomain.ANIMAL`, liquibase `066-sample-type-domain-enum-migration.xml`). The decision must say whether sample types that came from "Animal" move to VETERINARY or stay in VECTOR. Labs with no such sample types have nothing to migrate. |

**Other specs to re-check.** Specs that list the three domain values by name: Environmental and Vector Order Entry v4, Clinical Order Entry v4, the domain switcher (D-093), Custom Data Export presets, and AMR Surveillance. Each needs the fourth value added where it lists domains.

**Who logs it.** It goes in the decision log as a new decision with its own ID, marking the three-value wording of D-004 as superseded.

---

## Open Questions for Casey

1. **Which STRIDES?** This spec assumes the USAID, now State Department, funded STRIDES project led by FHI 360 with PATH. NIH STRIDES, a cloud discount program, is not relevant to a veterinary module.
2. **Fourth domain: decided 14 December 2026.** Casey chose a separate Veterinary domain. The amendment to D-004 is proposed in the section above and still needs to be logged.
3. **Owners as persons**: is a light person record for owners acceptable, or should owners be organizations only (simpler, but smallholders are people)?
4. **Notifiable notices**: should OpenELIS send notices directly to authorities (as specified), or only alert the lab and let the lab head notify?
5. **First country**: which deployment would pilot (for example a national veterinary lab in a STRIDES country)? That decides which national system preset to build first.
6. **Necropsy**: in or out for the first funded phase?
7. **Veterinary breakpoint rows**: the screens and reuse review found that develop's WHONET breakpoint import may already keep host and ECOFF rows, while the AMR spec's code read found the lookup reads human rows only. If both are right, the D-264 reversal (Dependency 13) is a lookup change and no import work. Needs one full file read on develop.

---

## Appendix 1: Gold-standard comparison

Twelve veterinary laboratory systems and related tools were compared from public sources. Columns show where each is strongest; "Borrow" is what this FRS takes from it.

| System | Type and where used | Strengths | Borrow |
|---|---|---|---|
| SILAB for Africa | Free veterinary LIMS by IZSAM (Italy) with FAO; about 45 labs in 18 African countries; One Health module piloted in Ghana | Built for African vet labs; ISO/IEC 17025 support (Zambia); offline; multilingual | Premises and owner model, accreditation flags, offline expectation |
| VetView | University of Georgia; many US state diagnostic labs | Best submitter portal, billing, client accounts | Submitter and clinic model (billing left out of scope) |
| USALIMS | US reference build for the National Animal Health Laboratory Network (NAHLN) | Standard HL7 messaging to USDA on release; presumptive positives of foreign animal diseases held | FR-E3 hold, FR-E6 retry queue |
| Matrix Gemini (Instem) | Commercial, configurable; some national vet labs | Configurable workflows, ISO 17025 | Configured not coded exports |
| STARLIMS, Thermo Fisher SampleManager | Commercial enterprise LIMS (Oregon, Ireland) | Scale, audit, instrument integration | Analyzer species mapping |
| CoreOne for Labs | US state labs, linked to USAHERDS | Lab linked to state animal health records | Event reference join |
| Vetstar, VADDS | Older US systems | Long-running case workflows | None specific |
| FAO InFARM | Free FAO tool for AMR data in animals | Standard animal AMR data model | FR-F5 fields |
| WHONET | WHO, free | AMR analysis, animal fields, breakpoint tables incl. veterinary | FR-F2 to FR-F5 |
| DHIS2 animal health | Open source; Indonesia, Namibia and others | National surveillance and outbreaks | Target for FR-H3 |
| ARIS-3 (AU-IBAR), EMA-i+ (FAO) | Continental and field reporting | Outbreak reporting to WAHIS | Target for FR-H3 |
| WOAH WAHIS | International reporting | Immediate notifications, follow-ups, six-monthly reports | FR-H1 content |

Features most of the gold-standard systems share, and where this FRS stands:

| Feature | Common in gold standard | This FRS |
|---|---|---|
| Individual and group subjects with species | Yes | Area A |
| Owner, premises with official ID | Yes | FR-A7 |
| Pooled samples linked to animals | Yes | FR-B6 |
| Species-specific normal ranges | Yes | FR-C3 |
| SNOMED CT and LOINC coding | NAHLN labs | FR-C5 |
| Notifiable result messaging with hold and retry | NAHLN labs | Area E |
| Veterinary AST breakpoints and WHONET export | Some | Area F |
| WAHIS and national reporting | Through national systems | Area H |
| Submitter portal and billing | US labs | Out of scope |
| FHIR | None found | Area G: an OpenELIS advantage |
| One system for human, animal and environmental labs | None found (SILAB's One Health module is closest) | Whole FRS: the main OpenELIS advantage |

## Appendix 2: STRIDES and how this spec fits

**What STRIDES is.** The Strengthening Infectious Disease Detection Systems activity was awarded on 1 October 2024 by USAID to a consortium led by FHI 360 with core partners PATH and Black and Veatch. It is a five-year (2024 to 2029) program of about USD 245 million, working in up to 50 countries; FHI 360's project page now lists the U.S. Department of State as funder. Its objectives cover human **and animal** health laboratory networks and access to quality lab services, antimicrobial resistance, event-based and indicator-based surveillance, data collection, analysis and reporting, and outbreak response. PATH leads the integrated surveillance work; in Indonesia (PATH article, 3 November 2026) STRIDES connected the agriculture ministry's animal health system with the health ministry's early warning system and a One Health platform, and named shared data standards and two-way exchange as the hard part.

**How the spec fits.** STRIDES-style funders pay for things they can count. The spec is shaped so each area maps to a STRIDES objective:

| STRIDES objective | Spec areas |
|---|---|
| Laboratory capacity, human and veterinary; quality; specimen referral and traceability | A, B, C, D, G (FR-G1 referral), D4 accreditation flags |
| AMR across human, animal, food and environment; GLASS and WHONET reporting | F |
| Surveillance and data reporting from labs to clinicians and veterinary services | E, H, G3 |
| Outbreak response | E (alerts within 1 minute, notices within 1 hour), G4 event reference |


**Other funders that fit:** FAO (SILAB and InFARM programs), the UK Fleming Fund (AMR in animals), CDC Global Health Security and One Health cooperative agreements, WOAH laboratory twinning, and bilateral programs.

## Appendix 3: Suggested sequence (non-binding)

The developer slices the work; this is a suggestion only.

1. Animals, owners and premises, species list, Veterinary domain, order entry, results and report with species ranges (areas A to D). This is the "veterinary node".
2. Notifiable and zoonotic rules, alerts and notices (area E) with the line list export (FR-H2).
3. Referral to human health labs, event reference and FHIR (area G).
4. WAHIS and national exports (area H).
5. Veterinary AMR (area F), after the Microbiology module is on develop.

A Google Summer of Code sized first slice is drafted separately (Draft 13 in the GSoC 2027 drafts): the Animals and Herds page (the one truly new screen), breeds and codes on the existing species list, and a species column on test applicability and normal ranges, with order entry linking as a stretch goal (350 hours; 175-hour fallback without ranges).
