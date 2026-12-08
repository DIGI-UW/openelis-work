# biorad-cfx-opus, revision 1: evidence

`src/main/resources/analyzer-profiles/biorad-cfx-opus.json` (contract 2.0), the first revision of
this profile. The Bio-Rad CFX Opus sends no ASTM or HL7. CFX Maestro Software, on the computer the
instrument is attached to, exports each run to a shared folder the Bridge watches (spec 2.1, 2.4,
6.1). The PNG distro has no earlier profile for this instrument. Jira OGC-416.

The profile reads the export's layout and recognises its controls. It declares no test: the test
each detection channel carries is set by the assay kit a site runs, not by the instrument (spec
4.6, 8 item 4), so every row reaches OpenELIS under its channel name and the lab maps it.

## Documents

| Short name       | Document                                                                                                                                             | Where                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| CFX spec         | Analyzer Connection Specification: BioRad CFX Opus Real-Time PCR System v1.2, 2026-06-18 (v1.1 verified connectivity against the Instrument Guide) | `openelis-work/designs/analyzer-integration/biorad-cfx-opus-analyzer-connection-spec.md` |
| Instrument Guide | Bio-Rad CFX Opus Instrument Guide, document 10000119983, 2021                                                                                        | https://www.bio-rad.com/sites/default/files/webroot/web/pdf/lsr/literature/10000119983.pdf |
| Export           | `sample export CFX OPUS.xlsx`, CFX Maestro 5.2.008.0222, Indonesia (DIY), 2026-06-18, a 4-plex SARS-CoV-2 and influenza A/B run                      | traced in spec 1, 3.1 to 3.9; a capture, so it checks a site's setup and is not a source |

The Instrument Guide covers connectivity, storage and transfer, not the export's columns. No Bio-Rad
LIS document for the CFX Maestro export is filed in openelis-work; the spec lists the CFX Maestro
LIMS Integration User Guide as a reference (section 9) but does not cite a section of it.

Confidence is MEDIUM: the profile comes from our spec, which rests on the Bio-Rad Instrument Guide
and a real CFX Maestro export, not on a Bio-Rad LIS document. The XLSX column set is confirmed; the
LIMS CSV, the default format, has not been seen (see "Not verified").

## The export

CFX Maestro writes either file (spec 2.1, 3.2, 3.3, 6.1 step 4):

| File                                  | Spec                    | Read as                                                          |
| ------------------------------------- | ----------------------- | ---------------------------------------------------------------- |
| LIMS CSV, one sheet, comma, header row | 3.3; preferred in 6.1   | `fileFormat` CSV, the default                                     |
| "Export All Data Sheets" XLSX          | 3.2, 3.5; observed      | `.xlsx`, results sheet `0`, header row 1; `Run Information` not read |

The Bridge picks its reader by the file's extension, so one connection reads both.

| Column    | Read as         | Example                       | Spec     |
| --------- | --------------- | ----------------------------- | -------- |
| (blank A) | not read        |                               | 3.2      |
| `Well`    | position        | `A04`                         | 3.2, 3.8 |
| `Fluor`   | test code       | `FAM`, `Cy5`, `Texas Red`, `VIC` | 3.2, 4.6 |
| `Target`  | not read        | blank in the export           | 3.2, 4.6 |
| `Content` | QC task         | `Unkn`, `Neg Ctrl`, `Pos Ctrl` | 3.2, 5.3 |
| `Sample`  | sample ID       | the OpenELIS lab number        | 3.6      |
| `Cq`      | Ct value        | `24.3148953876866`, blank      | 3.4      |
| `SQ`      | result          | blank on a qualitative run     | 3.2, 5.2 |

`result_value_order` is `result`, then `ctValue`: a quantitative assay's starting quantity is the
result, and otherwise the Cq is (spec 4.5 steps 4 and 5). Numbers use `.` (spec 3.1, 3.7).

`Fluor` is the test code and `Target` is not read. The spec wants `Target` when a site fills it and
`Fluor` when it does not (4.5 step 3). Mapping both columns to `testCode` would not do that: the
Bridge keeps the column mapping in an unordered map (`FileReceiptContext` copies it with
`Map.copyOf`), so when both are filled either may win. `Fluor` is always filled; `Target` was blank
in the only export seen.

## Record kinds

What the export carries, by kind (OpenELIS analyzer spec, rule 11), and the section that declares it:

| Kind                        | Records                                                                     | Declared in                |
| --------------------------- | --------------------------------------------------------------------------- | -------------------------- |
| result for an ordered test  | each `Unkn` row, one per well and channel, under its `Fluor` name            | nothing: mapped per analyzer |
| value on a control material | a row whose `Content` is `Pos Ctrl`, `Neg Ctrl`, `NTC` or `Std`              | `controlResultRecognition` |
| warning about the sample    | none declared: which channel is the internal control depends on the kit     | none                       |
| not received                | rows with a blank `Sample`; rows with blank `SQ` and `Cq`                     | (the Bridge skips them)    |

## Tests

None. The profile's `default_test_mappings` is empty, which the contract allows for a FILE profile.

| Code the export carries | Why it is not a profile test                                                                                                               | Spec      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| `FAM`                   | "e.g. SARS-CoV-2" on the export's kit; the channel-to-target assignment is kit-specific and must be confirmed from the kit insert            | 4.6; 8 item 4 |
| `Texas Red`             | "e.g. Influenza A", same reason                                                                                                            | 4.6       |
| `VIC`                   | "e.g. Influenza B", same reason                                                                                                            | 4.6       |
| `Cy5`                   | "e.g. RNase P (IC)", "likely internal control, confirm"                                                                                    | 4.6       |

A channel name is not a test, so it has no LOINC code. For the export's own kit, a SARS-CoV-2,
influenza A and influenza B multiplex, the codes would be the kit's LIVD codes; the kit is not named
in the spec, so none is proposed. The call (Detected, Not detected, Invalid) is derived from the Cq
and a cut-off the site sets (spec 5.1, 8 item 5); the export carries no call column (3.2), so the
profile declares no values.

## Control recognition

| Rule                                   | Defined in                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `Content` `Pos Ctrl` is a control      | spec 3.2 and 5.3; seen in the export (well C11)                               |
| `Content` `Neg Ctrl` is a control      | spec 3.2 and 5.3; seen in the export (well A01)                               |
| `Content` `NTC` is a control           | spec 5.3 ("where used"); not seen in the export                               |
| `Content` `Std` is a control           | spec 5.3 ("where used"); not seen in the export                               |

The match is whole and ignores case. `Unkn` rows are patient results.

## Does not fit the profile model

- A negative channel sends nothing. CFX Maestro writes no amplification as a blank `Cq` (spec 3.4),
  and the Bridge skips a row with no value. The spec reads blank as "Not detected" for that channel
  (3.4, 4.5 step 4). The Bridge would need a profile setting for the call a blank value stands for,
  or OpenELIS would need to read a missing channel as not detected.
- The call from a Cq cut-off (spec 5.1) and run validity from the controls (spec 5.3) are
  calculations. The Bridge sends the Cq; OpenELIS would need a per-test Cq cut-off and a run-level
  control check to make them.
- A blank `Sample` is skipped without a word. The spec says such a row must go to review, not be
  dropped silently (3.6, 4.5 step 2). The Bridge would need to hold a file with unnamed rows in the
  dead-message queue, as it does for a RADIONE export whose parts disagree.
- The `Run Information` sheet (spec 3.5) is not read: `Base Serial Number`, `Run Started` and the
  protocol file name do not reach OpenELIS. The Bridge reads one sheet per workbook; it would need a
  key/value run sheet, like the RADIONE `archive.name_cells`, to carry them.
- Grouping a well's channels into one multiplex result (spec 3.8, 4.5 step 6) is done by OpenELIS
  from the sample's results; the Bridge sends one result per row.

## Not verified

- A test for any channel (see "Tests"). No LOINC code is proposed: the channel's target depends on
  the kit, and the spec names no kit.
- A LIMS CSV export. Only an XLSX export has been seen; the spec says the CSV header set "can differ
  slightly by CFX Maestro configuration" (3.3, 8 item 1). If the CSV keeps the blank first column
  the XLSX has, the Bridge's CSV reader (Commons CSV, default format) refuses a blank header name and
  the file fails to parse. One real LIMS CSV settles both.
- That the results sheet `0` is the workbook's first sheet. The profile has no `sheet_detection`:
  the Bridge finds a header only in column A, which is blank here, so it reads the first sheet's
  first row. The spec lists `0` before `Run Information` (3.1) but does not state the order.
- The CSV delimiter and decimal separator under an Indonesian or European Windows locale (spec 3.7):
  possibly `;` and `,`. A connection can set `numberFormat`; the profile offers no delimiter field.
- The `Content` strings `NTC` and `Std`, and whether control wells carry a `Sample` name. A control
  row with a blank `Sample` is skipped before it is recognised.
- Which `Fluor` names other kits use, and how `Target` reads when filled (spec 8 item 4).
- Export stability across CFX Maestro versions (spec 8 item 15) and BR.io Cloud exports (8 item 7).
- Orders to the instrument: CFX Maestro accepts a `.plrn` plate-setup file (spec 2.6), out of scope,
  so `outboundOrders` is false.
