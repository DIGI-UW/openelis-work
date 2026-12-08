# bd-epicenter, revision 1: evidence

`src/main/resources/analyzer-profiles/bd-epicenter.json` (contract 2.0), the first baseline revision
of this profile. No earlier Bridge or PNG distro profile exists for this instrument. A profile built
by hand on the PNG training server used generic LOINC placeholders for the antibiotic codes; this
profile does not take anything from it.

EpiCenter is BD's data manager. It collects results from the BD BACTEC MGIT 960, the BD Phoenix
100 and M50, and the BD BACTEC FX and 9000, and sends them to the LIS over one ASTM connection.

The profile declares the connection, where each part of a result sits, and how control results
are recognised. It declares no tests: no code the spec gives has exact raw values and a defensible
standard code (see "Not verified"). Every R record still reaches OpenELIS under the code
EpiCenter sends (`resultRecordSelection` ALL), and OpenELIS holds it until the lab maps it.

## Documents

| Short name   | Document                                                                                                          | Where                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| EpiCenter spec | BD EpiCenter Microbiology / AMR Data Manager Integration Spec v1.0, 2026-06-08 (Jira OGC-434)                   | `openelis-work/designs/analyzer-integration/bd-epicenter-integration-spec-v1.0.md` |
| BD Rev 22    | BD LIS Vendor Interface Document Rev 22 (2019-06), L-005933(22)                                                   | not in hand; the EpiCenter spec says it is built from it                          |

Sections below are the EpiCenter spec's. The spec's sample message (section 10) is its only
example; there is no vendor example message to replay.

## Confidence: LOW

The spec rates itself MEDIUM-HIGH, built on BD Rev 22 and not validated in production. The profile
is LOW because the spec itself asks for every field position to be checked against Rev 22 before
build (section 3, footnote; open items), gives a "representative set" of 6 of 26 test codes
(section 4), and its field table disagrees with its own sample message (see "Discrepancies").
Raise it to MEDIUM once Rev 22 is in hand and the positions are reconciled.

## Record kinds

What EpiCenter sends, by kind (OpenELIS analyzer spec, rule 11), and the section that declares it:

| Kind                        | Records                                                                                       | Declared in                                                       |
| --------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| result for an ordered test  | growth and detection, organism identification, and AST records (section 4)                    | none declared; read by `resultParts`, `resultRecordSelection` ALL |
| value on a control material | an order whose action code O.12 is `Q` (section 5)                                            | `controlResultRecognition`                                        |
| warning about the sample    | none documented                                                                               |                                                                   |
| not received                | none                                                                                          |                                                                   |
| query from the instrument   | Q record asking for demographics by accession (section 2, 9)                                  | not a result; the Bridge answers "no information"                 |

## Tests

None declared. See "Not verified" for each code the spec names and why it is left out.

## Where each part sits

Positions follow the spec's sample message (section 10), counted the Bridge's way (R.1 is the
record type). The spec's field table (section 3) counts the R record one lower for R.2 to R.6;
see "Discrepancies".

| Part                | Field | Defined as                                                                                     |
| ------------------- | ----- | ---------------------------------------------------------------------------------------------- |
| test code           | R.3.4 | `^^^CODE` (section 3 "strip `^^^`", section 10)                                                |
| call                | R.4   | the result value: organism, S/I/R interpretation, MIC or growth flag (section 3, section 10). Read whole, as sent |
| unit                | R.5   | `µg/mL` for MIC, blank otherwise (section 3, 10)                                               |
| range               | R.6   | breakpoint band, `S<=8 / R>=32` (section 3, 10)                                                |
| flag                | R.7   | `S`, `I`, `R`, `N`, `X`, `H`, `L`, `*` (section 6, section 10)                                 |
| status              | R.8   | AST tier `I` interpreted, `X` expert, `F` final (section 3, section 4, section 10)              |
| note                | C.4   | comment text (section 3)                                                                       |
| specimen descriptor | O.16  | specimen source, `BLOOD` (section 3, 10)                                                       |

`call` is read as the whole field R.4 because the spec does not say R.4 has components. A MIC
therefore reaches OpenELIS as text, not as a number. No `number` part is declared: the spec puts
the MIC and the interpretation in the same field, and its sample sends the interpretation there
with no MIC (see "Discrepancies").

Patient identifier and name are not read; the table and the sample disagree on both (see
"Discrepancies").

## Control recognition

| Rule                                         | Defined in                                                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| O.12 `Q` is a control (`astm-order-action-control`) | spec section 5 (primary rule) and section 8; Jira OGC-434. O.12 is also the E1394-97 action code, whose `Q` means a QC specimen |

Left out of the profile:

- `QC-` and `CTRL-` accession prefixes and the regex `^(QC|CTRL|ATCC).*`. The spec calls these the
  CPHL accession convention (section 5). They are site rules; a lab adds them to its connection.
- Phoenix QC panel codes. The spec names the rule but not the codes (section 5, open items).

## Site-specific, not in the profile

- The TCP port. The spec gives `14567` as a default (section 1), but OpenELIS listens and
  EpiCenter is pointed at whatever port the site opens, so the port is set on the connection.
- The full 26-code list and the Phoenix panel product codes, to be exported from the live
  EpiCenter (section 9).

## Aggregation

`BY_SPECIMEN` with a 15 second window, as section 7 asks (10 to 15 seconds, "panels emit many R
records in a burst"). The current Bridge does not act on `aggregationMode`; every ASTM message is
read as one delivery.

## Discrepancies in the spec

- R record: the table (section 3) puts the test code at R.2, value R.3, units R.4, range R.5 and
  flag R.6. The sample (section 10) puts them one field later (R.3 to R.7), which is also where
  E1394-97 puts them. The table and the sample both put the AST tier (`F`) at R.8. The profile
  follows the sample.
- P record: the table puts the patient ID at P.3 and the name at P.5; the sample puts them at P.4
  and P.6. Birth date (P.8) and sex (P.9) agree. The profile reads no patient part.
- O record: the table gives O.11 as the action code and O.12 as a BD-specific QC flag. The sample
  sends the action code `A` at O.12, the E1394-97 action-code field. The profile reads O.12 for `Q`.
- Isolate marker: the table says O.5.4 carries `ISOLATE RESULT`. In the sample
  `^^^NMIC/ID-x^ISOLATE RESULT`, component 4 is the panel code and `ISOLATE RESULT` is component 5.
- AST value: the table says R.3 (R.4 here) holds the MIC or the interpretation. The sample sends
  `R`, `S`, `I` there with unit `µg/mL` and no MIC value. Whether EpiCenter sends raw MICs is an
  open item in the spec.
- Section 4 says 26 codes; it lists 6. `ORGANISM`, `AMP`, `CIP` and `GEN` appear only in the sample.

## Not verified, and not in the profile

| Code                       | Why left out                                                                                                                                       | Code proposed, if any                                                                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MGIT_960_GND`             | Raw values not given: "CODED (Detected/Not Detected)" is a description; only `DETECTED` appears as an example. MGIT flags growth in the tube, which is not yet a Mycobacterium identification. | LOINC 50941-4 "Mycobacterium sp [Presence] in Specimen by Organism specific culture". Held back: its component is Mycobacterium presence, the instrument reports growth of any organism in the tube. |
| `PLUSAEF`, `STDAEF`, other BACTEC bottle codes | Raw values not given ("Positive/Negative growth" is a description). The "etc." codes are not listed.                                       | None. A bottle signal is growth of any microorganism; no LOINC with that exact component and method was confirmed.                                                                                 |
| `MGIT_960_AST`             | One code for first- and second-line DST "per drug"; the spec does not say where the drug is named in the record. Raw values not given.            | None. Per-drug MGIT DST LOINC codes exist, but the drug is not identifiable from the spec.                                                                                                         |
| `NMIC/ID-x`, `PMIC/ID-x`   | Panel codes on the O record (O.5), not R record codes. The R records under them are `ORGANISM` and one per antibiotic.                            | None at panel level.                                                                                                                                                                                |
| `ORGANISM`                 | Appears only in the sample. Identification method (Phoenix biochemical panel) has no confirmed LOINC; result is per isolate (see below).          | None.                                                                                                                                                                                               |
| antibiotic codes (`AMP`, `CIP`, `GEN`, ...) | Not enumerated by the spec; three appear only in the sample. Method (MIC vs interpretation only) is an open item.                  | None. Per-drug LOINC codes by MIC exist, but choosing them needs the code list and the method. Generic placeholders are not used.                                                                  |
| Phoenix QC panel codes     | Not listed (section 5).                                                                                                                            |                                                                                                                                                                                                     |
| AST flag `*`, `H`, `L`     | Listed in section 6 with no definition of when EpiCenter sends them.                                                                               | Flags pass through as sent.                                                                                                                                                                         |

## Does not fit the profile model

- **Organism identification per isolate.** An `ORGANISM` record belongs to an isolate of the
  culture, not to the sample (section 2, 8). One accession can carry several isolates. The Bridge
  has no part for an isolate key (the O.5 isolate marker is not a result part; only O.16 is read
  from the O record), so two isolates of one accession arrive as two `ORGANISM` results with
  nothing to tell them apart. Needed: a Bridge isolate identity read from the O record, and the
  OpenELIS AMR isolate and Organism Master model (OGC-782) to receive it.
- **AST panels.** Each antibiotic is one R record under an isolate, dozens per panel, with a MIC,
  an interpretation and a breakpoint band. The Bridge emits one Observation per record and cannot
  group them under their isolate and organism. Needed: the same isolate identity, plus an OpenELIS
  AST result model with breakpoint context.
- **AST result tiers.** EpiCenter can send the same drug at tiers `I`, `X` and `F`; OpenELIS
  should release the highest and keep the others as history (section 4). The Bridge reads the
  tier as the status and delivers every record. Needed: tier-aware supersession in OpenELIS.
- **Several orders in one message.** One P may carry several O records, one per isolate or bottle
  (section 2). The Bridge reads one ASTM message as one sample, under the accession of its last O
  record. The HL7 path splits a message by PID; the ASTM path does not split. Needed: split an
  ASTM message per O (or per P) before parsing.
- **Demographic host query.** EpiCenter asks for demographics by accession (section 2, 9). The
  Bridge holds no orders or patients and answers every query with "no information"
  (`AstmHostQuery`). This is not an order download, so `outboundOrders` is false. Needed: an
  OpenELIS patient lookup reachable from the Bridge's query reply.
- **MIC to S/I/R classification** (`THRESHOLD_CLASSIFY`, section 4) needs OpenELIS breakpoint
  tables. It is not a profile concern.
