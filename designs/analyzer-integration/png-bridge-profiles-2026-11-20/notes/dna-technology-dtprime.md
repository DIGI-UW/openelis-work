# dna-technology-dtprime, revision 1: evidence

`src/main/resources/analyzer-profiles/dna-technology-dtprime.json` (contract 2.0), the first
baseline revision of this profile. It replaces the PNG distro's pre-baseline `dtprime` profile
(`configs/analyzer-profiles/file/dtprime.json`, version 1.0.0), and is not a later revision of it
(rule 6). The pre-baseline file was read for layout only; it is not a source, and its column names
(`SampleID`, `WellPosition`, `Result`, `Interpretation`) are not in the export.

The DNA Technology DT-Prime sends no ASTM or HL7. The operator exports a run from DT-Master
(Archive, Data Analysis tab, "Exporting results as XML") and the file is dropped in a folder (spec
1.1). It does not take orders from the LIS (spec 9), so `outboundOrders` is false. **The Bridge cannot read this file yet**: it has no XML reader (see "Does not fit the profile
model"). The profile records the export's layout so that a reader has one place to take it from.

## Documents

| Short name   | Document                                                                                          | Where                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| DT-Prime spec | DNA Technology DT-Prime Field Mapping & Integration Specification v0.2, 2026-03-06               | `openelis-work/designs/analyzer-integration/dna-technology-dtprime-field-mapping-v0.2.md` |
| Manual       | DNA Technology DT-Prime Operation Manual II, sections 5.3.3 and 5.3.4 (export and protocol files) | cited by the spec; not filed in openelis-work                                              |
| Exports      | `Resultat DT-Prime-b63fc742.xml` (plate layout) and `0-1c058892.xml` (results)                     | traced in the spec; captures, so they check a site's setup and are not sources            |

Confidence is MEDIUM: our spec, built on the operation manual and two real exports, not a DNA
Technology LIS document. The spec confirms the single-target qualitative layout and lists multi-target,
quantitative and error-state files as unconfirmed.

## The export

One XML file per run, encoded windows-1251 (spec 1.1, 2.1):

```xml
<package>
  <RealTime_PCR ProtocolPath="C:\...\[ASSAY] 06 03 2026 SERIE01.r96"/>
  <data>
    <plate id="0">
      <cell x="6" y="2" name="tst0305002A" state="complete">
        <test id="[ASSAY_ID]" value="+">
          <result name="qualitative" value="+"/>
        </test>
      </cell>
    </plate>
  </data>
</package>
```

`column_mapping` names the spec's XPaths, relative to `<cell>`, because the file has no columns:

| XPath         | Read as        | Example        | Spec     |
| ------------- | -------------- | -------------- | -------- |
| `@name`       | sample ID      | `tst0305002A`, `C-` | 2.3, 3.1 |
| `test/@id`    | test code      | the kit's assay identifier | 2.4, 4.1, 9 |
| `test/@value` | interpretation | `+`, `-`       | 2.4, 4.3 |

Not mapped: `@x` and `@y` (column and row; the profile has one position field), `@state`
(`complete` is the only value seen), `test/result/@value` (the same call as `test/@value` on a
qualitative assay, 2.4) and `RealTime_PCR/@ProtocolPath` (run metadata, 2.2). `configDefaults`
carries `encoding` windows-1251 (spec 1.1, 2.1). `filePattern` is `*.{xml,XML}`: the spec's
`Resultat DT-Prime*.xml` (6) does not match the results file it was validated on (`0-1c058892.xml`).

## Record kinds

What the export carries, by kind (OpenELIS analyzer spec, rule 11), and the section that declares it:

| Kind                        | Records                                                             | Declared in                |
| --------------------------- | ------------------------------------------------------------------- | -------------------------- |
| result for an ordered test  | each patient `<cell>`'s `<test>` call, under its `test/@id`         | nothing: mapped per analyzer |
| value on a control material | a `<cell>` named `C-` or `C+`                                       | `controlResultRecognition` |
| warning about the sample    | none seen; an internal-control channel is unconfirmed (spec 2.4)    | none                       |
| not received                | none                                                                |                            |

## Tests

None. `default_test_mappings` is empty, which the contract allows for a FILE profile.

| Not declared                      | Why                                                                                                                                                                 | Spec     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| the assay `test/@id`              | kit-specific; the spec gives only the placeholder `[ASSAY_ID]` and says each deployment fills it in                                                                  | 4.2, 6   |
| its LOINC code                    | "[TBD per assay]", "assign per kit insert"                                                                                                                          | 4.2, 10  |
| values `+` and `-`                | confirmed (spec 2.4, 4.3) but a value belongs to a test. Once a kit is named, `+` would carry LOINC LA11882-0 (Detected) and `-` LA11883-8 (Not detected), as `kh-medical-radione-rp033` does | 4.3      |

`Indeterminate` and `Invalid` (spec 4.3, 5 step 4) are produced by the LIS after replicate and
control checks; the instrument does not send them, so they are not values.

## Control recognition

| Rule                                     | Defined in       |
| ---------------------------------------- | ---------------- |
| sample name exactly `C-` is a control    | spec 3.1 and 3.3 |
| sample name exactly `C+` is a control    | spec 3.1 and 3.3 |

The match is whole and ignores case, so an accession that starts with `C` stays a patient result.

## Does not fit the profile model

- **No XML reader.** The Bridge reads CSV, TSV, XLS, XLSX, ODS and ZIP exports
  (`FileResultRenderer`); an `.xml` file fails with "Unsupported retained FILE extension". The
  contract already accepts `format` XML. The Bridge needs an XML reader that takes each `<cell>`'s
  `<test>` as a row and reads the fields this profile's `column_mapping` names, in windows-1251.
  Until it has one, a connection on this profile receives nothing.
- **Replicates.** A sample run in duplicate is named with an `A` or `B` suffix (`tst0305002A`), and
  the spec holds a discordant pair for review (3.2, 5 step 3). The Bridge would send each well under
  its own name, which matches no accession. It needs a sample-name rule that strips the suffix, and
  OpenELIS needs a replicate concordance check.
- **Run validity.** The spec holds every patient result when `C-` is not `-` or `C+` is not `+`
  (3.3, 5 step 1). The Bridge marks controls; OpenELIS would need a run-level control check.
- **Cell state.** A `<cell>` whose `state` is not `complete` is not to be imported (spec 7). The
  file reader has no row filter by field value.
- **Run metadata.** The assay name, raw date and series from `ProtocolPath` (spec 2.2, 9) have no
  place in a tabular row.

## Not verified

- A test for any assay (see "Tests"); no LOINC code is proposed because the spec names no kit.
- `state` values other than `complete` (spec 2.3).
- Multi-target and internal-control files: several `<test>` per `<cell>`, or several `<result>`
  per `<test>` (spec 2.4).
- Quantitative assays: whether they add a `<result name="ct">` (spec 2.4).
- Whether the instrument ever writes `Invalid` or `Undetermined` in `test/@value` (spec 4.3).
- Operator, timestamp and serial number: none seen (spec 2.2).
- Control names other than `C-` and `C+` (spec 3.3).
- Whether the file name is configurable (spec 1.3).
- The Excel export DT-Master also offers (spec 1.1): its columns are not described, so it is not
  modelled, though the Bridge could read it.
