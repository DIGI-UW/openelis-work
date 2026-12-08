# REGISTER: In-App Help Viewer v1.3 (OGC-737)

**Date:** 2026-10-15
**Jira:** Story OGC-737 (parent OGC-305), assigned to Herbert Yiga, status In Progress
**Action:** NONE for the gallery files. They are already registered and merged on `main`. Only the held decision-log and spec-registry rows remain (section 3).

## 1. Already on main (verified 2026-10-15, blob SHAs match)

| Repo path | Version | Blob | Source copy |
|---|---|---|---|
| `designs/system/help-menu.md` | FRS v1.3 | `53c816cc` | `processed/in-app-help-v1-3-2026-10-15/help-menu.md` |
| `designs/system/help-menu.jsx` | mockup v1.3 | `c45eedf4` | `processed/in-app-help-v1-3-2026-10-15/help-menu.jsx` |
| `designs/system/in-app-help-preview.html` | preview v1.3 | `6203463d` | `processed/in-app-help-v1-3-2026-10-15/in-app-help-preview.html` |
| `mockup-viewer/public/designs/system/in-app-help-preview.html` | preview v1.3 | `6203463d` | same as above |
| `designs/system/in-app-help-checklist.md` | v1.2 checklist | `62fcafcf` | `processed/in-app-help-v1-2-2026-10-15/` |
| `mockup-viewer/src/App.jsx`, `MANIFEST.yaml` | entry "In-App Help System", jira OGC-737, updated 2026-10-15 | | |

Merged PRs: #358, #359, #360, #361, #363 (see `PENDING-PRS.md`).

## 2. Do not copy from the local working tree

The local checkout is on `qa/ogc-782-amr-uat-findings`, behind main. Its `designs/system/help-menu.*` and `in-app-help-preview.html` are older versions (local blobs `2b164221`, `e341384c`, `abf1f861`). Never copy them over main. Use the `processed/in-app-help-v1-3-2026-10-15/` copies or main itself.

`designs/system/in-app-help-dev-bundle.zip` (May 2026) is kept as historical fixtures. FRS v1.3 section 14 slice 1 replaces its fixtures with ones pulled from the new manual folders (AC-2). Leave it in place; do not treat it as current.

## 3. Still to land (held)

- `in-app-help-decision-log-additions.md` (this folder): 4 decision rows plus 1 spec-registry row.
- **Precondition:** the Result Delivery provisional rows land first. Note that they were drafted as D-220 to D-233, which collides with main's D-220 and D-221 (from #362). They need renumbering when committed, so the help rows take the **next free IDs after Result Delivery lands**, not a fixed D-234.
- After appending: replace "staged in `upload/in-app-help-decision-log-additions.md`" in FRS section 12 decision 13 with the assigned IDs, and move the additions file to `processed/`.

## 4. After merge

- Gallery permalink is already on OGC-737. Nothing to post.
