# thermo-multiskan-fc, revision 1: evidence

`src/main/resources/analyzer-profiles/thermo-multiskan-fc.json` (contract 2.0), the first baseline
revision of this profile. It replaces the PNG distro's pre-baseline `multiskan-fc` profile, which
the Bridge does not ship, and is not a later revision of it (rule 6).

The Multiskan FC is a filter photometer (ELISA reader). It sends no ASTM or HL7: SkanIt, on the PC
the reader is connected to by USB, exports each run to a file that the lab saves in the
connection's directory. This profile reads SkanIt's well-per-row export and declares no test,
because the spec names no assay with a defensible coding. It is a layout for a site or distro to
build on, not a profile that maps results by itself (see "Tests").

## Documents

| Short name     | Document                                                                                        | Where                                                                                  |
| -------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Multiskan spec | Analyzer Connection Specification: Thermo Scientific Multiskan FC ELISA Reader, v1.0 (Draft), 2026-03-05 | `openelis-work/designs/analyzer-integration/thermo-multiskan-fc-analyzer-connection-spec.md` |
| N07710         | Multiskan FC User Manual, Cat. No. N07710 Rev. 2.4, which the spec cites                        | not read for this profile                                                              |

No Thermo document defines the export file. The spec's status is "Draft, requires sample export
files for verification", and it calls its layouts "representative based on documentation" (3.4).
Confidence is LOW for that reason.

## Record kinds

| Kind                        | Records                                                                                     | Declared in                |
| --------------------------- | ------------------------------------------------------------------------------------------- | -------------------------- |
| result for an ordered test  | each well row with a Sample ID and an absorbance, under its wavelength as the test code      | `column_mapping`; no test declared |
| value on a control material | a row whose `Content` names a standard, control, blank or calibrator                         | `controlResultRecognition` |
| warning about the sample    | none                                                                                        |                            |
| not received                | rows with no Sample ID (the spec's control wells have none) or no absorbance                 | (nothing to read)          |

## The export

The well-per-row export, one row per well (spec 2.5 recommends it; 3.2 defines it; 3.4 gives an
example):

| Column                | Read as   | Defined in | Example                                    |
| --------------------- | --------- | ---------- | ------------------------------------------ |
| `Well`                | position  | 3.2, 3.4   | `A1`, `B03`, `H12`                         |
| `Sample ID`           | sample ID | 3.2, 3.4   | `24-00001234`                              |
| `Absorbance`          | result    | 3.2        | `1.234`                                    |
| `Absorbance (450 nm)` | result    | 3.4        | the same column as the example names it   |
| `Wavelength`          | test code | 3.2, 4.6   | `450`                                      |
| `Content`             | QC task   | 3.2, 3.4   | `Unknown`, `Standard`, `Control`, `Blank`  |
| `Concentration`       | not read  | 3.2        | `2.5`, only with a standard curve          |

The header row is found by its first cell, `Well`, in the first 50 rows of the first 5 sheets, so
metadata rows above it are skipped. The spec recommends `.xlsx`; `.csv` and `.txt` are its
alternative (2.2). A CSV is read comma-delimited (3.4); a tab-delimited export needs the
connection's delimiter set to a tab. The number format defaults to `.` as in 3.4; a connection may
set `,`.

`Concentration` is not read as the result: it is present only when SkanIt applies a standard
curve, and a test that is an absorbance in one file and a concentration in the next is two tests.

## Tests

None. The spec says the reader reports optical density, that the plugin should import raw OD
(5.1), and that the mapping from protocol and wavelength to an OpenELIS test is
"deployment-specific" (4.6). Its test names (`HIV ELISA OD`, `HBsAg ELISA OD`, `Malaria Ag ELISA OD`,
`Reference OD 620`) are examples. An optical density at 450 nm of one kit's well has no LOINC code
of its own, and the schema needs a coding for every declared test, so none is declared.

Each row goes to OpenELIS under the value of its `Wavelength` column, which the spec names as the
key for test mapping (3.2, 4.6), for example `450`. That code is not a declared test, so OpenELIS
holds the results until the lab maps `450` to its own test on the analyzer. A site that wants
codings shipped declares its assays in a distro or `site.` profile copied from this one, with its
own catalog's codes (profile-authoring, "A distro's own profile may also cite its catalog's system").

The pre-baseline profile declared `HIV ELISA` (LOINC 68961-2, unit `S/CO`), `Dengue IgG` (7854-3)
and `Dengue IgM` (7852-7). None is in the spec, the S/CO unit is a calculation the spec leaves
out of scope (5.1, 5.2), and an OD is not the presence result those Dengue codes name. They are
not carried forward.

## Control recognition

| Rule                                                    | Defined in |
| ------------------------------------------------------- | ---------- |
| `Content` is `Standard`, `Control` or `Blank`           | 3.2        |
| `Content` is `Positive Control`, `Negative Control` or `Cutoff Calibrator` | 3.4 example |

The spec's plugin logic skips every row whose `Content` is not `Unknown` (4.5); the Bridge instead
marks those rows as controls. In the 3.4 example the control wells have no Sample ID, so they are
not read at all.

## Not verified

- Any real SkanIt export: column names, the header row, and whether the `Wavelength` column is
  present. The 3.4 example has no `Wavelength` column and names the wavelength in the absorbance
  header, so a file shaped exactly like it delivers nothing until a wavelength column or a
  declared test exists (see "Does not fit").
- Other absorbance headers (`Absorbance (405 nm)`, `Absorbance (620 nm)` and so on). Only the two
  spellings the spec shows are mapped; a site adds others.
- The SkanIt version and its export options (8.1, 8.2), and the standalone USB export (8.3).
- Dual-wavelength reads: whether SkanIt exports the reference reading as its own rows or the
  difference (8.7).
- The `Content` spellings beyond those the spec shows, and their case.
- The pre-baseline profile's French-locale CSV (semicolon delimiter, comma decimal) and its dual
  grid with `Abs` and `Echantillon` blocks. The spec does not describe either; they came from a
  tracker page, not a source.

## Does not fit the profile model

1. **The plate-grid export** (spec 3.3): metadata rows, then an 8 x 12 grid of ODs with row labels
   A to H and column numbers 1 to 12, and sample IDs held in a separate plate map. The Bridge FILE
   reader reads one result per row, with the sample ID in a column of that row. It cannot turn a
   grid cell into a well position or join a plate map to it. Needed: a plate-grid layout in the
   FILE reader (well from row label and column header) and a way to supply the well-to-sample map,
   such as a second grid (`Echantillon`) or a plate-map file. A site with only the grid export
   cannot use this profile.
2. **A file-wide test that the profile does not declare.** A FILE connection may name the test
   every row takes (`fileTestCode`), but only one the profile declares. This profile can declare
   none, so a file with no `Wavelength` column has no test code and no row is read. Needed: a
   connection-level test code that OpenELIS maps like any undeclared code, or the site profile
   route above.
3. **One wavelength, several assays.** A lab that runs HIV and HBsAg plates at 450 nm sends both
   under `450`. One connection maps `450` to one test. Needed: the SkanIt protocol name as part of
   the test code (it sits in the metadata rows, which the FILE reader does not read), or one
   connection and export folder per assay.
4. **Interpretation.** S/CO ratios and reactive or non-reactive calls (spec 5.2) are calculated from
   the plate's controls with kit-specific factors. The profile does not compute them, and the
   Bridge has no place to.
