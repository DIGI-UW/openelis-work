# REGISTER: Catalyst in OpenELIS v2.0 and Custom Data Export v1.6

**Date:** 2026-10-20
**Jira:** OGC-70 (Catalyst epic); OGC-479, OGC-481, OGC-483 (Custom Data Export). No Jira changes made; see `catalyst-breakdown.md` section 4.
**Action:** register after Casey approves. Check `main` first (`git ls-remote`); the local checkout was behind `origin/main` on 2026-10-16.

## 1. Files

| Staged file | Destination on `main` | Notes |
|---|---|---|
| `upload/catalyst-v2/catalyst-frs.md` | `designs/reports/catalyst.md` | New. Supersedes `assets/requirements-docs/catalyst-functional-requirements.md` (v1.0, Nov 2025): add a one-line pointer at the top of that file, do not delete it |
| `upload/catalyst-v2/catalyst-preview.html` | `designs/reports/catalyst-preview.html` and `mockup-viewer/public/designs/reports/catalyst-preview.html` | New gallery entry "Catalyst in OpenELIS", jira OGC-70. JSX mockup deferred to handoff |
| `upload/catalyst-v2/catalyst-integration-gap-analysis.md` | `designs/reports/catalyst-integration-gap-analysis.md` | New |
| `upload/catalyst-v2/catalyst-breakdown.md` | `designs/reports/catalyst-breakdown.md` | New |
| `upload/catalyst-v2/catalyst-decision-log-additions.md` | held for the decision log and spec registry | Numbering note inside |
| `upload/custom-data-export-v1.6/custom-data-export.md` | `designs/reports/custom-data-export.md` | Replaces v1.5 candidate. Built from `origin/main` v1.5 with a Build reconciliation section added and em dashes replaced; no other wording changed. The HTML mock (`custom-data-export.html`) is **not** updated for v1.6 yet (B1, B2, C2, C6 change it) |

## 2. Gallery

- Replace the existing "Catalyst Lab Data Assistant" entry (Figma Make link, github-issue-handoff row 50) with the new preview, or mark the Figma one as superseded.
- Post the gallery permalink to OGC-70 after merge.

## 3. Follow-ups

- Update the Custom Data Export HTML mock for v1.6 (job list moves to the Report Print Queue, Date basis for Sample & Testing, time zone label, no Delete).
- Land the decision rows once numbering is settled.
