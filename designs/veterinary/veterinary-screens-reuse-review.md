# Veterinary module: additional screens (draft for review)

**Source:** Veterinary Samples and Animal Health FRS (`designs/veterinary/veterinary-samples-animal-health.md`), 14 December 2026
**Author:** Casey Iiams-Hauser
**Status:** Draft. Each screen below is a candidate. A reviewer decides per screen whether it is a new screen, configuration of something that exists, or an extension of an existing screen.
**Conventions:** Carbon for React. Admin editors use `/MasterListsPage/<editorKey>`. Edit forms use inline row expansion. No hard delete (D-002). Searches over site data use ComboBox or search, never a plain dropdown (D-007, D-234). Strings reuse `common.*` keys where they exist.

---

## S1. Animals and Herds list

- **Purpose:** Find any registered animal or group by identifier, name, owner or premises, and open it.
- **Menu:** Orders and Patients, after Patients. Breadcrumb: Home / Orders and Patients / Animals and Herds. Route: `/AnimalManagement`.
- **Fields shown (DataTable):** Display identifier, Kind (Individual or Group), Species (`common.species`), Breed, Sex, Age, Premises, Owner, Status (Active, Deceased, Inactive) (`common.status`).
- **Filters:** Search box (identifier, name, owner, premises name or premises identifier), Species, Kind, Premises, "Show deactivated" toggle.
- **Actions:** Add animal, Add group, open a row, Deactivate or Reactivate (`common.deactivate`).
- **Empty state:** "No animals are registered yet" with Add animal and Add group.
- **FRs:** A1, A8, A11, A13.

## S2. Animal or group record

- **Purpose:** Create, view and edit one animal or group, with its identifiers, membership, owner, premises and history.
- **Menu:** Opened from S1. Route: `/AnimalManagement?id=<uuid>`.
- **Sections:**
  1. Details. Individual: species (ComboBox, required), breed (filtered to species), sex, date of birth or estimated age with unit, age group, production type, name. Group: group type (herd, flock, pen, pond, hive, other), species, production type, count in group, count affected.
  2. Identifiers. Repeating rows of label and value (ear tag, microchip, passport), one marked as display identifier.
  3. Premises and owner. Premises search; owner search or "New owner" (name, phone, email).
  4. Group membership. For an individual: the group it belongs to. For a group: its registered members.
  5. Samples and results. Orders and samples linked to this animal or group, newest first.
  6. Audit Trail (`common.auditTrail`).
- **Actions:** Save (`common.save`), Cancel, Mark deceased (with date), Deactivate, Reactivate.
- **Rules:** Duplicate check on save (same species and identifier value) offers the existing record. Affected count cannot exceed group count.
- **FRs:** A1 to A7, A9, A10, A12.

## S3. Premises

- **Purpose:** Keep the farms, markets, abattoirs, zoos, clinics and wild locations that animals belong to.
- **Menu:** Admin, Locations and Organizations, with type set to Premises. Route: `/MasterListsPage/locations`.
- **Fields:** Name, Organization type = Premises, premises kind (farm, holding, market, abattoir, zoo, clinic, wild location), official premises identifier, GPS coordinates, administrative area levels, address, phone.
- **Actions:** Add, Edit (row expansion), Deactivate or Reactivate, Show deactivated.
- **FRs:** A7, A11.

## S4. Veterinary order entry

- **Purpose:** Register a submission of animal samples in one working step.
- **Menu:** Orders and Patients, Add Order, domain switcher option "Veterinary". Breadcrumb: Home / Orders and Patients / Add Order. Route: `/order/veterinary/enter`.
- **Order header:** Submitter (Organization search), submitting veterinarian (`common.provider` search), premises (search), owner (filled from premises or animal, editable), program (`common.program`, optional), reason for submission (diagnosis, surveillance, export or movement certification, outbreak investigation, research, proficiency testing), clinical history, suspected disease (from disease list), event reference (label and value), collection round (optional).
- **Samples table:** Animal or group (search, or "New animal" in a row expansion with the S2 Details fields), sample type (`common.sampleType`), collection date and time (`common.collectionDate`), collected by, animals pooled (default 1), tests or panels (`common.addTests`), note.
- **Actions:** Add row, "Add rows from group" (choose group and number of animals; one row per animal with species and premises filled), "Show tests for other species" (records the override), Print Label (`common.printLabel`), Save (all or nothing).
- **Rules:** Test chooser filtered by the animal's species. Save blocked if any row lacks species, sample type or test. Pool numbering `{labNo}-P{nn}`.
- **FRs:** B1 to B7, B10 to B12, F7 (collection round), G4.

## S5. Veterinary sample check

- **Purpose:** Record the condition of each animal sample on receipt.
- **Menu:** Optional step in S4. Breadcrumb: Home / Orders and Patients / Add Order / Sample check. Route: `/order/veterinary/qa`.
- **Fields per sample:** Temperature on receipt, container intact, volume adequate, autolysed (tissues), comment.
- **Actions:** Accept (`common.accept`), Hold affected tests, record submitter's instruction to proceed, Save.
- **Rules:** Out-of-range value raises a non-conformity and a report qualifier.
- **FRs:** B8, B9.

## S6. Species and Breeds

- **Purpose:** Maintain the species list and the breeds under each species.
- **Menu:** Admin, Resources, beside Vector Surveillance. Breadcrumb: Home / Admin / Species and Breeds. Route: `/MasterListsPage/animalSpecies`.
- **Fields (species):** Common name, scientific name, standard code (SNOMED CT veterinary extension), analyzer species code, active.
- **Fields (breed, nested under species):** Name, code, active.
- **Actions:** Add species, Add breed, Edit (row expansion), Deactivate or Reactivate, Show deactivated.
- **FRs:** A2, A3, C5, D2.

## S7. Test species applicability

- **Purpose:** Say which species a Veterinary test applies to.
- **Menu:** Admin, Test Catalog, on the test's edit page. Existing Test Catalog route.
- **Fields:** Species (MultiSelect with search) or "All species".
- **FRs:** C2, B10.

## S8. Species normal ranges

- **Purpose:** Set a numeric test's normal range per species, and within a species by sex and age.
- **Menu:** Admin, Test Catalog, on the test's result limits (Normal Range, `common.normalRange`) section.
- **Fields per row:** Species, sex, age from, age to, age unit, low normal, high normal, low critical, high critical, unit.
- **Actions:** Add row, Edit, Remove row.
- **Rules:** No species row means no range shown and no high or low flag.
- **FRs:** C3.

## S9. Disease list

- **Purpose:** Keep the diseases and pathogens that results can be counted and flagged by.
- **Menu:** Admin, Test catalog and reference data group. Proposed route: `/MasterListsPage/diseases`.
- **Fields:** Name, standard code, WOAH-listed, nationally notifiable, zoonotic, species affected (MultiSelect), active.
- **Actions:** Add, Edit (row expansion), Deactivate or Reactivate, Show deactivated, Import WOAH seed list.
- **FRs:** C6.

## S10. Link a test or result value to a disease

- **Purpose:** Tie a test, or one dictionary result of a test (for example "Positive" on rabies FAT), to a disease.
- **Menu:** Admin, Test Catalog, on the test's edit page, beside result values.
- **Fields:** Disease (search) on the test; disease (search) per dictionary result value.
- **FRs:** C7.

## S11. Notifiable and zoonotic rules with authority recipients

- **Purpose:** Flag a released result as notifiable, zoonotic or both, and say who gets the notice.
- **Menu:** Admin, Test Catalog, Alerts tab on each test (existing tab).
- **Fields:** Condition (result value, or linked disease), flag (Notifiable, Zoonotic), hold presumptive positive until confirmed (yes or no) and confirming role, include owner contact in notice (yes or no), recipients (Organization search, type Veterinary authority or Public health authority), delivery channel per recipient (email, SMS, FHIR endpoint).
- **Actions:** Add rule, Edit, Deactivate.
- **FRs:** E1, E3, E4, E5 (owner contact option).

## S12. Notifiable and zoonotic alerts

- **Purpose:** Let the lab see each notifiable or zoonotic finding, its notices and their delivery, and act on it.
- **Menu:** Alerts (existing page), filtered to Notifiable. Route: `/Alerts`.
- **Columns:** Tag (Notifiable red, Zoonotic purple), disease, species, premises, administrative area, Lab Number (`common.labNumber`), rule matched, raised at, notice status per recipient (queued, sent, failed, acknowledged).
- **Actions:** Acknowledge, Resend notice, "Refer to human health lab", open linked human samples by event reference.
- **FRs:** E2, E6, E7, E8.

## S13. Confirm a held presumptive positive

- **Purpose:** Release or reject a result that a rule held as presumptive positive.
- **Menu:** Validation page (existing), shown on the held row; also from S12.
- **Fields:** "Pending confirmation" tag, confirming user, date, comment.
- **Actions:** Confirm and release, Reject (`common.reject`).
- **FRs:** E3.

## S14. Animal row header in Results Entry and Validation

- **Purpose:** Show which animal a result belongs to where a patient name would appear.
- **Menu:** Existing Results Entry and Validation pages.
- **Fields:** Display identifier, species, premises; species range shown in the Normal Range column; analyzer species mismatch warning.
- **FRs:** D1, D2.

## S15. Veterinary report

- **Purpose:** The printed and delivered report for a veterinary order.
- **Menu:** Generated from Validation and Reports; report layout chosen by domain.
- **Content:** Lab name and accreditation statement, submitter and veterinarian, owner and premises with identifier, animal or group with species, breed, sex and age, samples with condition on receipt, each test with method, result, unit, species normal range, interpretation, validator, pool count, not-accredited marker, amendment statement.
- **FRs:** D3 to D6.

## S16. Veterinary breakpoints

- **Purpose:** Hold and import veterinary breakpoints by host species and body site, and set a per-test human fallback.
- **Menu:** Admin, Microbiology breakpoint catalog (existing).
- **Fields:** Standard and version (for example CLSI VET01S 7th edition), host species, body site, organism, drug, breakpoints, ECOFF; per-test "allow human breakpoint fallback".
- **Actions:** Import animal-host rows from WHONET tables, Edit, Deactivate.
- **FRs:** F2, F3, F4.

## S17. Isolate source fields

- **Purpose:** Show and keep the fields AMR surveillance reads for an animal or food isolate.
- **Menu:** Microbiology case and isolate view (existing).
- **Fields:** Host species, sector (animal or food, set from the sample), matrix (sample type), site (premises or point of sale), collection round.
- **FRs:** F7, F8.

## S18. WHONET and InFARM export with animal fields

- **Purpose:** Export animal isolates with WHONET's animal fields, and an InFARM-shaped file.
- **Menu:** Microbiology WHONET export page (existing).
- **Fields:** Animal species, production type, origin, administrative area; sector filter (human, animal, food, environmental); InFARM format option.
- **FRs:** F5, F6, F8.

## S19. Veterinary export presets

- **Purpose:** Run the WAHIS six-monthly summary, the notifiable findings line list and the workload report.
- **Menu:** Reports, Custom Data Export, presets.
- **Fields:** Period (six-month half-year for WAHIS; Date Range otherwise), disease, species, administrative area level.
- **Actions:** Generate Report (`common.generateReport`), download CSV.
- **FRs:** H1 to H5.

## S20. Refer to a human health lab

- **Purpose:** Send a zoonotic animal sample to a human health reference lab and get the result back on the original order.
- **Menu:** Existing referral flow; started from S12 or the order.
- **Fields:** Reference Lab (`common.referenceLab`), tests, reason; carried: species, animal identifier, premises area, suspected disease, event reference.
- **FRs:** G1, G2, E8.

## S21. Veterinary label

- **Purpose:** Print tube labels for animal samples.
- **Menu:** Existing label presets (Admin, Print Layout or label settings).
- **Fields:** Lab Number, sample number, species, display identifier, collection date.
- **FRs:** B12.

---

## Review verdicts (14 December 2026)

An independent reviewer checked each screen against develop (code search) and the Confluence manual. Totals: 2 new (S1, S2, now one page), 1 configuration only (S5), 18 extend an existing screen. The full verdict table and what is truly new are in the FRS v0.3 section "Screens and reuse review". Screens to merge: S1 with S2; S7 with S8; S9, S10 and S11; S11 with S13; S12 with S20; S16, S17 and S18; S4 with S5; S14 with S15.
