# Spec Analysis: M-16 Cluster Detection & Outbreak Signals

**Date:** 2026-09-04 · **Artifacts:** `m-16-cluster-detection-frs.md`,
`m-16-cluster-detection-preview.html`, `m-16-cluster-detection-crosscheck-and-brief.md`
**No JSX mockup yet** — deferred to `/breakdown` per the skill's Stage 3.

## Summary

Two CRITICAL findings, both invented data, both now fixed. The serious one was an environmental
sampling-point identifier that does not exist in OpenELIS — `VectorSamplingSite` is vector-only and
there is no environmental equivalent, so the line list was built on a record a developer could not
query. The second was a standing infection-prevention recipient list, assumed rather than declared;
the notification system addresses patients and providers only. One HIGH (hand-rolled charts where
`@carbon/charts-react` is already a dependency) and one HIGH (incomplete localization table) also
fixed. The preview was re-rendered headlessly after each fix and runs clean.

Structurally the spec is in good shape: Lab Context is present and jargon-free, access is expressed
against existing role bundles with no invented keys, no hard delete appears anywhere, and every
surface in the preview is fully populated.

## Findings

| ID | Pass | Location | Issue | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F-01 | G Invented Data | preview, environmental line list | Named sampling point `WP-Kawempe-04`. No environmental sampling-site entity exists — `VectorSamplingSite` is vector-only | **CRITICAL** | Identify environmental events by lab number + coordinates; grid-cell proximity, not a site id, recognises a resampled point. FRS §5.4 now states this explicitly and rules a site register out of scope | **Fixed** |
| F-02 | G Invented Data | FRS FR-60 | Standing IPC recipient list assumed against a notification system that only addresses patients and providers on 4 channels | **CRITICAL** | Declared as new information in Dependencies (5a). Delivery still reuses channels/templates unchanged | **Fixed** |
| F-03 | B Carbon Fidelity | preview epidemic curve, location breakdown | Hand-rolled `div` bar charts while `@carbon/charts` ^1.27.2 and `@carbon/charts-react` ^1.27.3 are already in `frontend/package.json` | HIGH | FR-40/FR-41 now name `@carbon/charts-react`; preview labels its bars as a CDN-free approximation | **Fixed** |
| F-04 | A i18n / E Coverage | FRS Localization | ~40 strings visible in the preview absent from the table — line-list columns, curve legend and axes, location columns, queue footers, run-history columns, config actions | HIGH | Keys added under `surveillance.cluster.*` | **Fixed** |
| F-05 | F Cross-Module | FRS §5.4 | "Repeat sampling of the same point" asserted a point identity only vector has | MEDIUM | Reworded alongside F-01 | **Fixed** |
| F-06 | M Cross-Feature | spec registry | No rows exist for M-00→M-15, so `/crosscheck` matched nothing. All overlaps were found by reading specs directly | MEDIUM | Registry upkeep listed in the crosscheck; cannot be applied from this session — the skill's `references/` is a read-only synced cache | **Open — needs Casey** |
| F-07 | N Docs Impact | — | New feature, no shipped manual page affected. Feature Doc owed when the Epic reaches In Review | LOW | Note carried to `/breakdown` | Noted |
| F-08 | B / MUST C | FRS §2.3 | `/surveillance/*` routes cannot be verified against the live app because the micro module is not on `develop` | LOW | Flagged in the FRS as provisional pending confirmation against `amr.openelis-global.org`, rather than asserted | Accepted |

## Constitution Violations

None outstanding. F-01 and F-02 violated design-addendum **MUST A** (reuse existing data; declare
genuinely-new data) and are fixed. Checked clean:

- **MUST B / D-001 no multitenancy** — no site, lab or tenant selector; confirmed clusters push
  outward, never aggregate in-app.
- **MUST D / D-002 no hard delete** — no delete action anywhere; watchlist entries deactivate and
  reactivate behind a "Show deactivated" toggle; signals close but persist.
- **MUST E / D-007 large catalogs** — organism, antibiotic and test pickers are search-based; no
  inline heavy-entity creation.
- **D-003 submenus not tabs** — Cluster Detection uses SideNav submenus.
- **D-005 inline not modal** — one modal only, on the outbound send.
- **D-006 no per-action keys** — access expressed against existing role bundles.
- **D-004 domain enum** — extended into the analytical layer: domains scan as separate populations.
- **D-013 breadcrumb drift** — `Admin` → `Admin Management` preserved.
- **Selection labels not counts** — filter chips render labels with the count alongside.
- **D-024 no emoji** — none in any artifact.

## Verification performed

Preview rendered headlessly in Chromium (React 18 + Babel vendored locally, since the container blocks
the CDNs the file uses). Checked: all three views render; 5 signal rows; row selection swaps the
investigation panel; epidemic curve, grid map, AST matrix and line list populate per signal; watchlist
"Show deactivated" changes the row count; the tuning projection recomputes live when a threshold
changes; outbound buttons stay disabled until disposition is Confirmed outbreak, then open the confirm
modal. Re-run after the CRITICAL fixes: no console errors, no page errors, invented identifier gone,
coordinates rendering, both corrective notes present.

## Recommended fix order

1. CRITICAL — F-01, F-02. **Done.**
2. HIGH — F-03, F-04. **Done.**
3. MEDIUM — F-05 done; **F-06 needs Casey** (spec-registry rows for the micro bundle, plus the three
   proposed decisions D-049/047/048 in the crosscheck).
4. LOW — F-07 carried to `/breakdown`; F-08 accepted and flagged.

## Ready for

`/checklist` (optional) and `/breakdown` — which builds the JSX mockup, writes the slicing guide, and
creates the single handoff ticket. Note that `/breakdown` should record the OGC-782 merge as a
sequencing precondition.
