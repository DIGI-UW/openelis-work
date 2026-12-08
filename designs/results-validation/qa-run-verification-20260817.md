# QA run — OGC-1179 / OGC-1170 fix verification + full instance pass

**Target** `testing.openelis-global.org` · main global release · **v3.2.1.11** · bundle **`index-dkNHlWyN.js`**
**Flag** `RESULTS_ENTRY_UNIFIED_ROUTE = true` · **e-signature** currently **off** (restored)
**Run** 2026-08-17 · substrate: **Claude in Chrome only** (see Execution note)
**Fixes under test** PR **#4064** (OGC-1179) and PR **#4065** (OGC-1170), both merged 2026-08-16

**Build gate:** `rawResultValue` present in the `LogbookResults` DTO (73 fields) → #4064 is deployed here.
Without that check a "pass" could be a pre-fix build behaving identically.

---

## 1. OGC-1179 — 7 of 7 items verified fixed

| # | Defect | Verdict | Evidence |
|---|---|---|---|
| 1 | Edit→Save truncates the stored result, books a false modification | **FIXED** | Fixture analysis `120` / `N2 (Ct)`, `significantDigits: 0`, stored `18.45` / reported `18`. Grid shows `18`; **Edit repopulates `18.45`**. Edit → type **only a note** → save: stored still `18.45`, newest history event is a **NOTE** (not RESULT), context "(Modification)". That is the exact sequence that originally exposed the bug. |
| 2 | Save offered on an untouched row (Part 11 exposure) | **FIXED** | Edit with no change → **no Save control**. |
| 3 | Signature meaning always "Authored" | **FIXED** | Modal reads **`Signature Meaning: Modified`** on a revision. |
| 4 | Status chip + filter counts stale until reload | **FIXED** | Saved a dictionary result with **no reload**: row went `Not started` → `Accepted by technician`; chips moved `Not started 16→15`, `Accepted by technician 4→5`. |
| 5 | `Critical: < -Infinity` | **FIXED** | **0** Infinity critical ranges across Molecular Biology / Hematology / Immunology (was **36 of 51**); **0** dictionary rows carry critical text. |
| 6 | Stale-save notice has no refresh **action** | **FIXED** | Two live sessions on one row. Session A's stale save → `cds--actionable-notification` with controls `["Refresh","close notification"]`. **Clicking Refresh swapped A's stale `SARS-COV-2 RNA NOT DETECTED` for B's `RETEST - INCONCLUSIVE`** and dismissed the notice. |
| 7 | Dictionary result control has no accessible name | **FIXED** | Two variants: Molecular Biology 16 selects / **0 unnamed**; Biochemistry 24 controls / **0 unnamed**. `th` scoped 11/11, 0 unnamed buttons, and the table now has an accessible name. |

**Precision guard (the entry-side half of #1)** — `step="1"` on a `significantDigits: 0` test; typing
`19.37` disables Save and flags the field *"reports to 0 decimal place(s). Enter the value at that
precision"*; typing `19` re-enables it. Correctly refuses new over-precise input without stranding
values already stored that way.

### Not tested — one item
**Completing an e-signature.** The gate, the wording and the meaning are all verified, but signing
through needs a password typed into a credential field, which I don't do. The signature modal
**does not autofill** from the browser password manager (the login form does), so it could not be
done hands-off. Outstanding: that signing populates `technician` / `technicianSignatureId` and lands
in the analysis history.

---

## 2. OGC-1170 — fixed, and the corrected diagnosis was right

| | |
|---|---|
| **Before** | `LogbookResults?testSectionId=56` → **HTTP 500** on every load; UI showed `All (0)`, no rows, no error |
| **Now** | **200 with 100 rows**; UI renders 25 of 100 with chips `All (100) / Not started (95) / Accepted by technician (5)` and paging `1–25 of 100 items` |
| **All ten Lab Units** | **10 / 10 return 200** — no unit fails |

PR #4065's commit message confirms the root cause I corrected the ticket to: `result.significant_digits`
and `result.grouping` are nullable columns mapped onto **primitive `int`** fields, so a single row with
no recorded precision threw `PropertyAccessException` and took the whole lab unit's query down. **The
original "user lab-unit assignment filter" hypothesis was wrong**, as the rewrite said.

**Defect B (silent empty table) — also FIXED.** I first wrote that this was no longer observable with
the 500 gone. That was wrong: the error path can be exercised by forcing the worklist fetch to fail
client-side, which tests exactly the client behaviour in question without needing a broken server.
Done — with a forced 500 the page renders a Carbon `actionable-notification`:

> **The results worklist could not be loaded**
> This is not an empty worklist — the request failed, so any pending work here is not shown.
> Try again, and tell an administrator if it keeps failing.
> *\[Try again]*

Better than what was asked for: it names the exact confusion the ticket was about — *"This is not an
empty worklist"* — rather than showing a generic failure banner, and carries a working **Try again**
action. Before: `[role=alert]` 0, Carbon notifications 0, no error copy anywhere.

**OGC-1170 has nothing outstanding and is closeable.**

---

## 3. Full instance pass

### Data census
Dashboard: **In Progress 501**, Ready For Validation 16, all other tiles 0. Instance is populated —
results are gradeable above RENDER.
*(`patient-search?lastName=A` returned 0; likely the wrong parameter shape rather than an empty
patient table — not investigated, not a finding.)*

### Y-RECON — dashboard counters vs drill-down lists: **9 / 9 reconcile**

| Tile | KPI | Listed | |
|---|---|---|---|
| ORDERS_IN_PROGRESS | 501 | 100/page × **6 pages** | ✓ (501 falls in page 6) |
| ORDERS_READY_FOR_VALIDATION | 16 | 16 | ✓ |
| ORDERS_COMPLETED_TODAY | 0 | 0 | ✓ |
| ORDERS_PATIALLY_COMPLETED_TODAY | 0 | 0 | ✓ |
| ORDERS_ENTERED_BY_USER_TODAY | 0 | 0 | ✓ |
| ORDERS_REJECTED_TODAY | 0 | 0 | ✓ |
| UN_PRINTED_RESULTS | 0 | 0 | ✓ |
| INCOMING_ORDERS | 0 | 0 | ✓ |
| DELAYED_TURN_AROUND | 0 | 0 | ✓ |

*The `ORDERS_PATIALLY_COMPLETED_TODAY` misspelling is still the live enum — do not "fix" it in a
client without changing the server.*

### Module smoke — **14 / 14**, all JSON 200
Dashboard · Results (legacy logbook) · Results (unified lab-units) · Validation · Test sections ·
Config properties · Site branding · NCE categories · NCE number generator · Accession generator ·
Storage location search · User test sections · Test catalog list · **FHIR** (`application/fhir+json`)

Every probe was checked for **content-type**, not just status — a `200 text/html` is the SPA shell and
would otherwise read as a pass. FHIR answering `application/fhir+json` means the old content-negotiation
defect stays fixed.

### Accessibility smoke — clean on both variants
Molecular Biology (dictionary-heavy) and Biochemistry (numeric-heavy): 0 unnamed controls, `th` scope
11/11, 0 unnamed buttons, table accessible name present.

---

## Module maturity

| Module | Rating | Note |
|---|---|---|
| **Results Entry (unified)** | **M4** | Round-trips through a second surface, cross-links to history/notes/storage, concurrency correct. Held off M5 only because reportable output (FR-report parity) was not exercised this run. |
| Dashboard | **M3** | KPIs reconcile against drill-downs 9/9. |
| Worklist / Lab Units | **M3** | 10/10 units serve; Biochemistry restored. |
| FHIR | **M3** | Correct content negotiation; full round-trip not re-run. |

**Results Entry moves M3 → M4.** At the 2026-08-13 run it was held at M3 by Δ-1 (a cross-surface
failure that never reached the user). Both halves of that — the 500 and the silent worklist — are
addressed, and the concurrency, audit and component-scoping paths all round-trip.

---

## Execution note — what could not run

The **Playwright harness cannot execute from a Cowork session**: the device VM has no Playwright
browsers (`Executable doesn't exist at …/ms-playwright/chromium_headless_shell-1228/…`) and
`device_bash` has no network to install them. Everything above was therefore driven interactively
through Claude in Chrome. `results-page-deep-delta.spec.ts` and `results-r1-spec-delta.spec.ts` parse
and enumerate (8 and 5 tests) but **have still never been executed** — they need one shakeout run from
a normal shell. `npx tsc --noEmit` also remains red repo-wide for a missing `@types/node`, pre-existing.

## Side effects

- Molecular Biology COVID-19 PCR analysis `120`: `N2 (Ct)` carries a QA note; **stored `18.45` /
  reported `18` divergence deliberately preserved** — it is the only fixture that makes the truncation
  defect testable from the UI, and the fix now prevents creating another through the UI. **Do not tidy it.**
- Accession `…0045` (COVID-19 PCR): result set to `RETEST - INCONCLUSIVE` by the two-session
  stale-save test.
- One Molecular Biology dictionary row resulted `Invalid` during the status-chip test.
- `electronicSignatureEnabled` toggled on for the signature-meaning check and **restored to `false`**.
