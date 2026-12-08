# REGISTER: Reference Data as Configuration, and Import Review

**Date:** 2026-10-20
**Jira:** two Epics, both assigned to Piotr Mankowski, created 2026-10-20:
- [OGC-1530](https://uwdigi.atlassian.net/browse/OGC-1530) Reference data imports: complete the engine (P0 and P1a). Gallery entry: "Reference Data as Configuration".
- [OGC-1531](https://uwdigi.atlassian.net/browse/OGC-1531) Import Review (P1b), blocked by OGC-1530. Gallery entry: "Import Review".

Related: OGC-1194 (catalog CSV and Import page), OGC-1363 (Locations & Organizations), OGC-1420 and OGC-1466 (QA), OGC-1507, OGC-1509 to OGC-1512, OGC-1044.
**Action:** register two **new** gallery entries. Nothing here replaces an existing file.

## 1. Files in `upload/reference-data-config/` and where they go

Suggested category: `admin-config`, the same as Locations & Organizations. Use another category if the gallery already has a better home for import or catalog work.

| Upload file | Repo path | What it is |
|---|---|---|
| `reference-data-config-frs.md` | `designs/admin-config/reference-data-config-frs.md` | Architecture and roadmap v0.7: coverage audit, packs and layers, import rules R-1 to R-11, sense checks, guarded fields, roadmap P0 to P5, decisions RD-1 to RD-27 |
| `reference-data-config-analyze.md` | `designs/admin-config/reference-data-config-analyze.md` | `/analyze` round 1 and pre-mortem (findings marked applied) |
| `reference-data-config-analyze-2.md` | `designs/admin-config/reference-data-config-analyze-2.md` | `/analyze` round 2 and fury pass (findings marked applied) |
| `reference-data-config-breakdown.md` | `designs/admin-config/reference-data-config-breakdown.md` | Slicing guide for the whole roadmap: 19 PR-sized slices for P0 to P1b, later phases outlined; linked from both proposed Epics |
| `import-review-frs.md` | `designs/admin-config/import-review-frs.md` | Import Review FRS v0.5 (first slice FRS, P1b) |
| `import-review-preview.html` | `designs/admin-config/import-review-preview.html` and `mockup-viewer/public/designs/admin-config/import-review-preview.html` | Review preview v0.4 with six scenarios (Ministry update, Replace, Empty system, Too many questions, French Excel file, Catalog) |
| `import-review-mockup.jsx` | `designs/admin-config/import-review-mockup.jsx` | Developer handoff mockup in `@carbon/react` 1.118; bundled with esbuild and rendered in Chromium with no errors or React warnings |
| `import-review-critique.md` | `designs/admin-config/import-review-critique.md` | Design critique and rage pass 3 (Z-1 to Z-16), with what was applied |

**Gallery entries:**

- **"Reference Data as Configuration"**: a spec-only entry. Use the architecture FRS as the main document, with the two analyses and the breakdown as companions.
- **"Import Review"**: the FRS, the preview as the prototype, the mockup as the component, and the critique as a companion.
- Cross-link the two entries.
- Set `jira: OGC-1530` on "Reference Data as Configuration" and `jira: OGC-1531` on "Import Review" (App.jsx and MANIFEST).
- Both Epic descriptions already link to `designs/admin-config/...` on main. If you choose another category, update those links in both Epics.

## 2. Notes on existing entries

- **Locations & Organizations** (OGC-1363) gets an "amended by Import Review" note. Import Review replaces L&O FR-F6 and FR-F9, changes FR-F3, F8, F10, F12 and G1, and adds the Export panel and the Registry toggletip. The L&O FRS v0.7 edits are not in this set; they will follow in a separate upload. The L&O breakdown's slices 9 and 10 are superseded by slices 9 to 15 of `reference-data-config-breakdown.md`.
- **Test catalog / Import Catalog (CSV)** entries (OGC-1194, if present): add an "adopts Import Review, section O" note.

## 3. Held

- **`reference-data-config-decision-log-additions.md`**: decision rows D-296 to D-313 (provisional) and two spec-registry rows.
  - Main stops at D-249. The AMR v3 set holds D-250 to D-295.
  - Append these rows only after the AMR v3 rows land, or renumber them from main's next free ID.
  - If you renumber, update in the same PR: the "Ledger mapping" paragraph in architecture section 15, and the Coordination section of the Import Review FRS.

## 4. After merge

- Post each entry's gallery permalink as a comment on its Epic: "Reference Data as Configuration" on OGC-1530, and "Import Review" on OGC-1531, with the preview, FRS, mockup and breakdown links. Check that the links render as anchors.
- Fill the Jira column of the two spec-registry rows in `reference-data-config-decision-log-additions.md` (OGC-1530, OGC-1531) and set Docs to `pending` when you append them.
- Drain the sources to `processed/reference-data-config-2026-10-20/`.
