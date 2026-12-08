# PNG analyzer profiles from the specs: build results (2026-11-20)

Goal: turn the PNG analyzer integration specs into Bridge-shipped profiles (contract 2.0), real codes only.
Status: **drafts, not pushed.** Each profile passes a Python port of the Bridge validator plus the
shipped-catalog checks (`validate_profile.py`). The Java tests could not run because Maven Central is
blocked here and on the Mac.

## What came out

| Profile | Protocol | Confidence | Tests declared | Can it deliver results today? |
|---|---|---|---|---|
| bruker-maldi-biotyper | ASTM | HIGH (Bruker ASTM v4.5) | ORG, LOINC 76346-6 | No: one accession per ASTM message (B1) |
| sysmex-xn | ASTM | LOW | 26 CBC, diff, retic parameters | No: sample number is in O.4, Bridge reads O.3 (B2) |
| bd-epicenter | ASTM | LOW | none | No: B1, and no test codes defensible from the spec |
| biorad-cfx-opus | FILE | MEDIUM | none (channels mapped per site) | Partly: rows arrive by Fluor for the lab to map |
| thermo-multiskan-fc | FILE | LOW | none (OD by wavelength) | Partly: only the well-per-row export |
| dna-technology-dtprime | FILE (XML) | MEDIUM | none | No: the Bridge has no XML reader (B3) |
| tecan-infinite-f50 | FILE | none written | none | No: plate-grid export not expressible (B4) |

QuantStudio and FluoroCycler were already shipped in the Bridge as 2.0 profiles, so they were not redone.

## Bridge gaps found (verified in bridge main for B1 and B2)

- **B1. One accession per ASTM message.** `ASTMResultParser` keeps one accession and overwrites it at each
  O record, so a message with several samples files every result under the last one. Bruker's own example
  sends 7 samples per message; EpiCenter sends several O records. Needs per-P or per-O splitting.
- **B2. Fixed O.3 for the sample number.** The specimen ID field is hard-coded; Sysmex XN-L uses O.4.
  Needs a `specimenId` result part.
- **B3. No XML reader** for FILE profiles (DT-Prime).
- **B4. No plate-grid reader** (Tecan Magellan, Multiskan plate export).
- Smaller: Sysmex `>` means out of linearity, not "greater than"; Sysmex IP flags need a presence or
  threshold sample-flag mode; CFX blank Cq sends nothing, so Not detected never arrives; blank-Sample rows
  are dropped silently; ASTM has no EXCLUDE for image records.

## Spec problems found

- Sysmex XN spec: RET% 4679-7 has no method (used 17849-1); IRF 42758-0 is not a LOINC code (used 33516-6);
  RET-He 70182-1 is not hematology (held back; 71694-4 proposed, unconfirmed); all 7 body fluid codes wrong.
- Bruker spec and OGC-323 disagree with Bruker's v4.5 document: sample type is ORG R.4.6, not O.16; the
  score is PRO R.4.4. Full list in `notes/bruker-maldi-biotyper.md`.
- EpiCenter spec: field table disagrees with its own sample message; 6 of 26 codes listed.
- Multiskan spec: its own example has no Wavelength column.
- Bruker setup guide prints the vendor's default admin password in plain text.

## Decisions needed (from the notes)

1. Ship profiles that declare no tests (EpiCenter, CFX, Multiskan, DT-Prime), or hold them until a site
   names its assays?
2. Ship profiles that cannot deliver until B1 to B3 land, or hold them?
3. Bruker: keep 76346-6 although Sepsityper blood-culture runs are not isolates; confirm the plate-layout
   query is not "orders".
4. EpiCenter confidence LOW or MEDIUM.
5. Sysmex RET% 17849-1 vs the spec's 4679-7.
6. Real sample files needed: EpiCenter, XN-L, Magellan, SkanIt, CFX LIMS CSV.

## Update 2026-11-30

- Bruker MALDI and Sysmex XN went to the Bridge as PR #122. The Bridge gaps are in OGC-1685, which now also
  has item 6: make test codings optional, so profiles can ship instrument codes and values for each lab to
  map in Verify.

### HL7 profiles (drafts on Bridge branch draft/hl7-profiles, no PR yet)

| Profile | Confidence | Tests declared | Can it deliver today? |
|---|---|---|---|
| cepheid-genexpert-hl7 | HIGH (Cepheid 301-2002 Rev E + HL7 examples in 303-0251, 302-7279, 303-3083) | HIVVL, SARSCOV2, FLUA, FLUB, RSV, SARSCOV2_3, MTB, RIF; SPC/IQS as sample flags | No (H1, H2, H3, H5) |
| mindray-bs-series | HIGH (Mindray Host Interface Manual BA20-20-75337 v5; profile limited to the 12 models it covers, BS-120 to BS-350E) | none: test numbers are set per site in ItemID.ini | No (H4, H6) |

HL7 Bridge gaps (H1 and H4 verified in `HL7ResultParser` on develop c9143c9):

- **H1. Specimen ID location.** The parser reads OBR-3, then OBR-2. GeneXpert puts it in SPM-2.1, so every
  result is filed as `HL7-UNKNOWN`. Needs an HL7 `specimenId` result part.
- **H2. Numbers in OBX-5.2.** GeneXpert sends every OBX as `ST`, with the number in OBX-5.2, so viral load,
  log and Ct values are dropped.
- **H3. HL7 panel main result vs analyte records**, and control records not read as sample flags.
- **H4. Mindray barcode is OBR-2, internal ID is OBR-3.** OBR-3-first files every result under the internal
  ID. Same fix as H1.
- **H5. QC by SPM-11 = Q** marks only the last OBX before the SPM, so the main QC result is missed.
- **H6. Mindray QC has no OBX** (values in OBR, MSH-16 = 2), so QC lands in the dead-message queue.
- **H7. No responder for instrument queries** (GeneXpert QBP^Z01/Z03, Mindray QRY^Q02); outbound only
  pushes ORM^O01, which GeneXpert rejects.
- **H8. Sender matching reads MSH-3**, which is "Mindray" on every BS analyzer, so two cannot be told apart.
- **H9. `codeOverrides` only accepts declared tests**, so it cannot carry site-numbered Mindray tests.

Decisions:

1. GeneXpert transport: Cepheid's documents say HL7 runs over the ASTM E1381 lower layer, not MLLP; OGC-336
   says MLLP. The Bridge only accepts HL7 over MLLP. DECIDED 30 Nov: check on a real instrument (genexpert-real-instrument-checks.md).
2. Mindray model list: DECIDED 30 Nov, limited to the 12 models the manual covers (HIGH).
3. The shipped ASTM GeneXpert profile has `outboundOrders: true`, but 301-2002 section 6.2.5 says
   unsolicited orders are rejected. DECIDED 30 Nov: try it on a real instrument (same checklist).
