# tecan-infinite-f50: evidence, no profile shipped

No profile is shipped for the Tecan Infinite F50 in this round. This note records why, so the PNG
distro's pre-baseline `tecan-f50` profile is not carried into the Bridge's shipped set as it
stands. The id `tecan-infinite-f50` is kept for the first revision, once the file can be read.

The Infinite F50 is a filter absorbance reader (ELISA). It sends no ASTM or HL7: Magellan, on the
PC the reader is connected to by USB, exports each plate to an ASCII or Excel file (spec 1.2, 2.1).

## Documents

| Short name | Document                                                                                        | Where                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| F50 spec   | Analyzer Connection Specification: Tecan Infinite F50 ELISA Reader, v1.0 (Draft), 2026-03-05    | `openelis-work/designs/analyzer-integration/tecan-infinite-f50-analyzer-connection-spec.md` |
| 30186912   | Infinite F50 Plus IFU, Doc #30186912, which the spec cites                                       | not read for this note                                                                 |
| 30143531   | Magellan IFU, Doc #30143531, which the spec cites                                                | not read for this note                                                                 |

The spec's status is "Draft, requires sample export files for verification", and it calls the
export structure "representative based on documentation and community references" (3.2).

## The export the spec describes

Magellan's ASCII export (spec 3.2, 3.5) is metadata rows, then one plate grid:

```
Application:	Magellan
Instrument:	Infinite F50
Method:	HIV_ELISA_450
...
Wavelength:	450 nm

<>	1	2	3	...	12
A	2.345	2.401	1.234	...	0.321
...
H	0.048	0.051	0.789	...	1.098
```

The Excel export has the same layout on a worksheet, with a second wavelength as a second grid or
sheet (spec 3.3). Sample IDs come from a plate layout or an imported sample ID list; where they
appear in the export is an open question (spec 2.6, 8.2). The spec describes no export with one
row per well.

## Record kinds

| Kind                        | Records                                                                 | Declared in |
| --------------------------- | ----------------------------------------------------------------------- | ----------- |
| result for an ordered test  | each patient well's OD (spec 3.4, 3.5)                                  | nothing: the grid cannot be read |
| value on a control material | the kit's control and calibrator wells, by plate position (spec 3.5)    | nothing: the position is kit-specific and not in a column |
| warning about the sample    | none                                                                    |             |
| not received                | the wavelength's reference grid, if exported (spec 8.5)                 |             |

## Tests

None could be declared even with a readable file. The spec says the reader reports OD, that raw OD
is imported (5.1), and that the mapping from Magellan method and wavelength to an OpenELIS test is
"deployment-specific" (4.6); its test names are examples. An OD has no LOINC code of its own, and
the schema needs a coding for every test. The pre-baseline profile's `HIV ELISA` (LOINC 68961-2,
unit `S/CO`) is not in the spec, and S/CO is a calculation the spec leaves out of scope (5.2).

## Control recognition

Not declarable. The spec's control wells are plate positions (A1 to H2 in its HIV example) that
"vary by ELISA kit manufacturer" (3.5); the export carries no column naming them.

## Not verified

- Any real Magellan export: the header rows, the delimiter (tab by default, comma or semicolon
  configurable, spec 2.5), the `<>` corner cell, and where sample IDs appear (spec 8.1, 8.2, 8.6).
- Whether Magellan offers a table (well-per-row) export. If it does, with the well, the sample ID
  and the OD as columns, a profile like `thermo-multiskan-fc` fits and can be written from a sample
  file and the Magellan IFU section that defines it.
- The pre-baseline profile's `well_per_row` layout (`WellPosition`, `SampleID`, `OD_450`, `OD_620`,
  `CorrectedOD`, `Interpretation`). It calls itself a "custom site template"; the spec does not
  describe it, and two of its targets (`referenceOD`, `correctedOD`) are not in the contract.
- The pre-baseline profile's `locale_support` (French CSV with `;` and `,`). The 2.0 contract keeps
  only the decimal separator (`numberFormat`, which a connection may set) and the delimiter as a
  connection value; the spec documents neither locale.

## Does not fit the profile model

1. **The plate grid.** The Bridge FILE reader reads one result per row, with the sample ID and the
   test code in columns of that row. A Magellan grid has the well split between a row label and a
   column header, twelve results per row and no sample ID. `layouts.plate_grid` in the pre-baseline
   profile is not in the contract, and nothing in `column_mapping`, `sheet_detection` or
   `test_code_values` expresses it. Needed: a plate-grid layout in the FILE reader (well from row
   label and column number, one result per cell) and a way to join wells to sample IDs, from the
   export itself or a plate-map file the lab saves beside it.
2. **The wavelength and method as the test code.** They sit in metadata rows above the grid
   (`Method:`, `Wavelength:`), which the FILE reader skips. Needed: a header-value part for FILE
   profiles, so a test code can come from a labelled metadata row.
3. **Control wells by position.** Control recognition reads the sample ID or a column value, not a
   well position. Needed: a position rule, or the plate map in item 1 naming controls.
4. **A test the profile does not declare.** As for `thermo-multiskan-fc`: a connection can name its
   file-wide test only among the profile's tests, and an ELISA reader's profile declares none.
