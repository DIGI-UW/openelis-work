# EHR Lab Interface and State ELR: Gap Review (2026-11-05)

**Reviewed:** `ehr-lab-interface-frs.md` v0.1 and `state-elr-frs.md` v0.1 (2026-11-04), with their previews.
**Result:** both specs moved to v0.2 with every finding below applied. Four product calls were made by Casey on 2026-11-05 (marked "Casey").
**Checked against:** decision ledger on `main` (ends D-374), the project's other in-flight specs (AMR Surveillance v0.1, Accreditation Readiness clarify brief, Result Delivery v0.3, Users and Roles v0.1, Admin Redesign v1.1, Clinical Order Entry v4 v0.20), and `develop` at `aabc579` (module system OGC-1577 merged on 2026-11-05).

## Findings that would have broken the build or the ledger

| # | Finding | Severity | Fix in v0.2 |
|---|---|---|---|
| 1 | **Decision ID collision.** AMR Surveillance FRS v0.1 (2026-11-05) took D-375 to D-383, the same IDs the two specs used | HIGH | EHR: D-384 to D-389, D-395 to D-397. ELR: D-390 to D-394, D-398 |
| 2 | **Nothing would send without a print.** Report versions are issued by print, Send or automatic delivery. An interface order whose facility has no automatic delivery would never issue a version, so no result message and no ELR | HIGH | EHR FR-G1: release issues the version after the lab-wide wait, as automatic delivery does. ELR FR-F1: sends on release, never waits for a report |
| 3 | **Invented privilege.** ELR FR-H3 named a "sensitive-results access" that no spec defines | HIGH | NEW `delivery:view_sensitive`; depends on Result Delivery's proposed sensitive test list |
| 4 | **Duplicate or missing state reports for referred tests.** Referred-out and tested-elsewhere results had no rule | HIGH | ELR FR-B6, FR-B7, D-398: per referral lab "Reports to public health in" (Casey) |
| 5 | **Privilege category in two display groups.** `interface:view` (Orders) and `interface:manage` (Administration) shared a category, which Users and Roles maps to one group | MEDIUM | Renamed to `eorder:view_message`; new categories listed for Appendix A |

## Gaps in what the lab actually does

| # | Gap | Fix in v0.2 |
|---|---|---|
| 6 | **Reflex and lab-added tests** had no way back to the EHR | EHR FR-G11, D-395: child orders in the original requisition (OBR-11 G, OBR-26, OBR-29) (Casey) |
| 7 | **Downtime.** A paper requisition typed during an outage and the late electronic order would become two orders, and results would not file in the EHR | EHR FR-F10, FR-F11, D-396: requisition number on Enter Order, automatic joining, differences as Needs attention (Casey) |
| 8 | **CLIA 42 CFR 493.1291(a).** No record that results show correctly in the EHR | EHR section L, D-397: verification records with evidence, due after changes and yearly, fed to Accreditation Readiness (Casey) |
| 9 | **EHR tube labels.** Clinics often label tubes with the EHR's specimen ID; reception could not scan them | EHR FR-C4, FR-F4 |
| 10 | **Critical results** went back with no record of the call | EHR FR-G13: callback record as NTE |
| 11 | **Pathology, cytology and long text** had no formatting rule | EHR FR-G14, FR-G2 escaping |
| 12 | **"In process" status** for clinicians | EHR FR-C7 option |
| 13 | **Grouping.** Epic and athenahealth send one message per test; nothing said they become one lab order | EHR FR-C3 |
| 14 | **Silent interfaces** (the most common failure) and **unacknowledged results** | EHR FR-H4, FR-H5; ELR FR-H6 |
| 15 | **SSN** stored by default (eClinicalWorks sends it) | EHR FR-C4a |
| 16 | **Standing and future orders, substituted tests, domain** | EHR FR-C8, FR-G12, FR-C9; ELR FR-B6 (clinical only) |
| 17 | **Compendium updates** to clients | EHR FR-J3 |
| 18 | **Go-live** lacked LOINC coverage and the trading-partner agreement | EHR FR-I3 |
| 19 | **Carbapenemase-producing organisms** are defined by resistance, not a result value | ELR FR-B8 |
| 20 | **Timeliness and proof of reporting** for inspectors | ELR FR-H5, FR-H7 |
| 21 | **Code lists go stale** | ELR FR-B9 |
| 22 | **Patients outside the US or with no fixed address** | ELR FR-C2 |
| 23 | **No non-functional requirements** (volume, latency, retention, audit of message views) | EHR section M, ELR section J |
| 24 | **Admin Redesign register** had no rows for the new pages | EHR "Register update": A-10 to A-12 |
| 25 | **Profiles as code?** With the module system now merged, profiles could drift into modules | EHR FR-A2: profiles ship as a reference data pack (D-296); the engine stays in core |

## Still open (in the specs' Open Questions)

- EHR: order response messages; Epic Aura; guarantor in Billing; ABN; copies to; confidentiality marker for minors' results; the first client's EHR, version and build team.
- ELR: LA County routing (does CalREDIE forward?); CalREDIE direct vs APHL AIMS; CDPH non-positive result letters vs the code list; out-of-state volume; WGS; blood lead; cancer pathology to the California Cancer Registry.

## Not done yet

- `/breakdown` for each spec (slicing guide and one Epic each).
- JSX mockups (built at handoff).
- Registry upkeep: spec-registry rows and decision-log rows, once Casey approves.
