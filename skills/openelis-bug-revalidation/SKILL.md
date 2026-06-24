---
name: openelis-bug-revalidation
description: >
  Multi-session bug revalidation protocol for OpenELIS Global QA. Use this skill whenever a QA test run produces a new FAIL result and you need to decide whether to file a Jira ticket. Requires confirming the failure in at least 2 of 3 independent methods: fresh browser tab, full logout/re-login, and 3× API repeat. Prevents false-positive Jira tickets from transient network errors, data resets, and React hydration races.
---

# OpenELIS Bug Revalidation Protocol

Use this skill after any QA test run that produces **new FAIL results** to confirm
whether each failure is a real reproducible bug before filing a Jira ticket.

---

## When to Invoke

- A QA run marks a test case `FAIL` that was previously `PASS` or `GAP`
- You are deciding whether to create a new Jira bug ticket
- You want to confirm whether a previously filed bug is still reproducible
- A result seems inconsistent with known application behavior

---

## Why Revalidation Is Required

OpenELIS test instances experience:
- Transient network timeouts (baseline RTT ~365ms to remote host)
- Periodic data resets (NOTE-14) that invalidate fixture-dependent assertions
- React hydration races causing one-off UI failures
- Session cookie expiry that mimics auth failures

A single FAIL observation can be any of these — not a real bug. Two independent
confirmations make the case conclusive.

---

## Method A — Fresh Tab (mandatory for ALL new FAILs)

1. Open a **new browser tab** — do not reuse the existing session
2. Navigate to `BASE_URL` and confirm the dashboard loads
3. If redirected to login: enter `admin` / `adminADMIN!`, verify dashboard appears
4. Repeat the **exact failing steps** from the original FAIL, in the same order
5. Record: `REVALIDATION-A: CONFIRMED` or `REVALIDATION-A: NOT REPRODUCED`

---

## Method B — Full Logout / Re-Login (mandatory for auth-related and POST failures)

1. Navigate to `BASE_URL/logout` (or use the sidebar logout button)
2. Wait for the login page — confirm session is fully cleared
3. Log in fresh: `admin` / `adminADMIN!`
4. Navigate to the feature area via **sidebar menu** (not direct URL) to rebuild state exactly as a real user would
5. Repeat the **exact failing steps**
6. Record: `REVALIDATION-B: CONFIRMED` or `REVALIDATION-B: NOT REPRODUCED`

---

## Method C — API-Level Repeat (required when the FAIL is an HTTP status code)

For failures observed via `page.evaluate(fetch(...))`:

1. Repeat the `fetch()` call **3 times** with 2-second gaps
2. Record each status: `[attempt1, attempt2, attempt3]`
3. If **≥2** return the same failure status → `REVALIDATION-C: CONFIRMED`
4. If only 1 of 3 fails → `REVALIDATION-C: NOT REPRODUCED (transient)`

```typescript
// Paste this block after any API FAIL to run Method C
const statuses: number[] = [];
const failingEndpoint = '/api/OpenELIS-Global/rest/<your-endpoint-here>';
for (let i = 0; i < 3; i++) {
  const s = await page.evaluate(async (url: string) => {
    const csrf = localStorage.getItem('CSRF') || '';
    const res = await fetch(url, { headers: { 'X-CSRF-Token': csrf } });
    return res.status;
  }, failingEndpoint);
  statuses.push(s);
  await page.waitForTimeout(2000);
}
const confirmed = statuses.filter(s => s >= 500 || s === 404).length >= 2;
console.log(`REVALIDATION-C: ${confirmed ? 'CONFIRMED' : 'NOT REPRODUCED'} — [${statuses.join(', ')}]`);
```

---

## Decision Matrix

| Method A | Method B / C | Decision |
|----------|--------------|----------|
| CONFIRMED | CONFIRMED | ✅ **FILE JIRA TICKET** |
| CONFIRMED | NOT REPRODUCED | ⚠️ **FLAKY** — log in report, re-test next run |
| NOT REPRODUCED | CONFIRMED | ⚠️ **FLAKY** — log in report, re-test next run |
| NOT REPRODUCED | NOT REPRODUCED | ❌ **TRANSIENT** — NOTE only, no ticket |

---

## Required Jira Ticket Content

```
Environment: <BASE_URL> (OpenELIS Global v3.2.1.x)
TC ID: TC-XXX
Step failed: <exact step number and action>
Expected: <what should happen>
Actual: <HTTP status / error text / screenshot reference>

Revalidation:
  Method A (fresh tab):  CONFIRMED / NOT REPRODUCED — <note>
  Method B (re-login):   CONFIRMED / NOT REPRODUCED — <note>
  Method C (API ×3):     statuses=[<s1>, <s2>, <s3>] — CONFIRMED / NOT REPRODUCED

Severity: <Critical / High / Medium / Low>
Severity justification: <why>
```

**Workflow for the filed bug (OGC Lean, live 2026-06).** A confirmed new Bug starts in
**Backlog** and rides the lean workflow (Backlog → Ready → In Progress → In Review → Acceptance
→ Done). Bugs **pass through Acceptance** — the fix is verified on `testing.openelis-global.org`
before close; don't move a fixed Bug straight to Done. Set the single-select **Contract** field
(SILNAS Indonesia / CPHL PNG / DIGI-UW · I-TECH / Madagascar e-SIL / Haiti) instead of `contract:*`
labels. Bugs never get documentation items (docs are per-Epic). Filing format + gates:
`openelis-test-catalog-qa/references/bug-triage.md`; full workflow: `openelis-design/references/ogc-workflow.md`.

---

## Exceptions — Abbreviated Revalidation (Method A only)

- Typos / display text errors (text is static, not transient)
- Broken sidebar links (`href=""` or `href="null"`)
- Missing i18n keys (raw key rendered instead of translated string)
- Already-documented bugs (BUG-1 through BUG-22) confirmed in a new area

**Critical severity bugs** (patient safety, data loss, auth bypass) always require
all three methods regardless of the exception list above.

---

## Workflow

```
1. Run QA suite → collect FAILs
2. For each new FAIL not in the known bug list:
   a. Run Method A (fresh tab) immediately
   b. If CONFIRMED → run Method B (or C for API failures)
   c. Apply decision matrix
   d. CONFIRMED × 2 → file Jira ticket with full revalidation block
   e. FLAKY → add to report, schedule re-test next run
   f. TRANSIENT → NOTE in report, no ticket
3. Update QA report with all revalidation outcomes
```

---

## Reference

OpenELIS QA repo: https://github.com/DIGI-UW/OpenELIS-QA

Known bugs already validated (do not re-file):
BUG-1 through BUG-22 and NOTE-1 through NOTE-28 are documented in
`openelis-test-catalog-qa` SKILL.md Section 8.
