# REGISTER: QMS, Document Library and Accreditation Readiness v0.3

**Date:** 2026-11-05
**Jira:** Epic [OGC-1612](https://uwdigi.atlassian.net/browse/OGC-1612) (created 2026-11-05). Its links point at the `designs/quality/` destinations below and the gallery route `#/quality/qms`; register under exactly those paths, or update the Epic's links if the gallery slug differs.
**Action:** register after Casey approves. Check `main` first (`git ls-remote`); the local checkout has been behind `origin/main` before.

## 1. Files

| Staged file | Destination on `main` | Notes |
|---|---|---|
| `upload/qms-v0.3/qms-frs.md` | `designs/quality/qms.md` | New. Supersedes `Claude outputs/document-library/document-library-frs.md` (v0.1, never on `main`) and `designs/quality/accreditation-status-outline.md` (v0.2 outline): add a one-line pointer at the top of the outline, do not delete it |
| `upload/qms-v0.3/qms-preview.html` | `designs/quality/qms-preview.html` and `mockup-viewer/public/designs/quality/qms-preview.html` | New gallery entry "QMS: Document Library and Accreditation Readiness" |
| `upload/qms-v0.3/qms-readiness-mockup.jsx` | `designs/quality/qms-readiness-mockup.jsx` | New. Part B. Babel-verified; 189 i18n keys, all in the FRS tables or `en.json` |
| `upload/qms-v0.3/qms-document-library-mockup.jsx` | `designs/quality/qms-document-library-mockup.jsx` | New. Part A, from the v0.1 mockup with edit access switched to `qa.manage.documents`. Babel-verified |
| `upload/qms-v0.3/qms-breakdown.md` | `designs/quality/qms-breakdown.md` | New slicing guide (13 slices) |
| `upload/qms-v0.3/qms-analyze.md` | `designs/quality/qms-analyze.md` | New |
| `upload/qms-v0.3/qms-decision-log-additions.md` | held for the decision log, spec registry and current-state notes | Numbering note inside |

## 2. Gallery

- New entry under Quality. Post the gallery permalink to the Epic after merge.
- Add a superseded note to the existing "Accreditation Status" or "QA menu v2" thumbnails if they show the v0.2 outline.

## 3. Follow-ups

- `designs/quality/qms-pillar-expert-review.md` §C: add a line pointing to this FRS (clause mapping now paid per profile, not per lab).
- SLIPTA V3 text: Casey is in contact with ASLM; record the agreement in the profile's licence field before content slice C1 merges.
- Land the decision rows once numbering is settled.
