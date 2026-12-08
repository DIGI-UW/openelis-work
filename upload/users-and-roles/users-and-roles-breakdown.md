# Users and Roles: Suggested Slicing Guide (v0.1)

**FRS:** `users-and-roles-frs.md` v0.1
**Preview:** `users-and-roles-preview.html` (Users and Roles pages; switch "Preview signed in as" to see the User Account Administrator view)
**Mockup:** `users-and-roles-mockup.jsx`, built at handoff after the FRS and preview are approved
**Jira:** one Epic for this guide (D-173). Links: OGC-384 / PR #3443 (privilege model, "is blocked by" for slices 5 to 7), OGC-1231 (All lab units rule).

This is a suggestion, not a contract; the developer slices the work. Each slice is one branch and one pull request, shippable on its own, in dependency order. Localization (French included) and the access gate sit inside each slice. Acceptance criteria are in the FRS Acceptance Criteria section.

---

## Handoff ticket

- **Title:** Users and Roles: safe user management and role administration
- **Type:** Epic
- **Summary:** Replace User Management with a Users list that filters correctly, never destroys an account, and shows roles on every row; add a Roles page on top of the privilege model in PR #3443.
- **Labels:** `global`, `admin`, `security`, `iso-15189`, `ux-consistency`

---

## v1: Users on `develop` (no dependency on #3443)

| # | Slice (what a user can do after it merges) | FRS | Closes | Pts |
|---|---|---|---|---|
| 1 | **Deactivating a user never loses anything.** Server first: deactivate changes only `is_active` (N-UR-2) and refuses self and anything that breaks UR-F3; the existing list Deactivate gets a confirmation and calls it; `POST /rest/DeleteUnifiedSystemUser` retired; accented names accepted (client regex and server); shared static `ID` field fixed; method-level admin check on `UnifiedSystemUserRestController` if #3443 has not merged. The new row switch and toasts come with slices 2 and 3. | UR-B6, UR-E2 (text), UR-E3, UR-E5, UR-F1, UR-F3 (server) | UR-X2 (CRITICAL), UR-X6, UR-X13, UR-X14 | 5 |
| 2 | **The list tells the truth and shows roles.** New list endpoint filtering before paging (N-UR-1); Roles column with translated shipped role names (role keys from N-UR-6, `display_key` is on `develop`); Role, Lab unit, Sign-in and Status filters in the URL; one pager; Showing n of N; Active switch with confirmation and toasts; Export; batch Deactivate, Reactivate, Set password expiry, Export selected; shared admin list components from Admin Redesign slice 2. Sidebar entry stays the single item **Users**. | UR-A1 to UR-A16, UR-E1, UR-E2, UR-E4, UR-F2, UR-F3, UR-F6 | UR-X1, UR-X3, UR-X4, UR-X5 | 8 |
| 3 | **A user is edited in place, and errors say what is wrong.** Open row with Account, Sign-in, Roles; Add as an open top row; `userEdit` redirects; field errors, version conflict and login check (N-UR-3); password rule definitions from the server checked in the browser (N-UR-4); Set / Replace password; past expiry allowed within UR-F6; Sign-in blocked with Allow sign-in; lab unit grid with All per row generated from the role list; Copy roles from fills the form; History (N-UR-9 for users); legacy JSP controllers unmapped; old keys retired. | UR-B1 to UR-B12, UR-C1, UR-C2, UR-C4 to UR-C6, UR-D1 to UR-D8, UR-D10, UR-F4, UR-J1, UR-K1, UR-K3 to UR-K5 | UR-X7 to UR-X12, UR-X15, UR-X16 | 8 |
| 4 | **New users choose their own password at first sign-in.** Must-change flag and sign-in redirect (N-UR-5). | UR-C3 | | 3 |

**Order.** 1 first (it is the data-loss fix). 2 and 3 in either order after 1. 4 any time after 3. UR-C7 (single sign-on) rides on 3 once Q-4 is answered.

---

## v2: Roles (after PR #3443 merges)

| # | Slice | FRS | Closes | Pts |
|---|---|---|---|---|
| 5 | **Anyone managing users can see what roles allow, in plain words.** Privilege labels and display groups (N-UR-6); "What these roles allow" on the user; #3443's `RolePrivilegesPanel` removed. **Merge gate:** the server half of UR-F5 and the removal of `role:manage` from User Account Administrator (N-UR-11) merge with #3443 or before it, because #3443 alone lets a User Account Administrator save Global Administrator onto any account. | UR-D9, UR-K2, Appendix A, UR-F5 (server) | | 5 |
| 6 | **A Global Administrator can see every role and create the ones the lab needs.** Roles list and open row (§G, §H); shipped roles read-only with Based on and Duplicate; Basic access on every role; uniqueness, Based on and version rules (N-UR-8); Add role, Duplicate, summary and removal confirmation, switch off with holders (N-UR-7); role History; sidebar group Users and Roles › Users · Roles; #3443's `RoleManagement.jsx` and its top-level sidebar entry replaced. | UR-G1 to UR-G6, UR-H1 to UR-H9, UR-I1 to UR-I8, UR-J2 | | 8 |
| 7 | **User Account Administrators manage accounts without being Global Administrators.** Access gate by privilege for the Users route and sidebar; UR-F5 read-only controls in the open row and batch skips. | UR-F5 (screen), Access | UR-X17 | 3 |

**Order.** 5 before 6 (6 reuses its labels). 7 after 6.

---

## Coverage check

- Every requirement is in a slice: UR-A (2), UR-B (1, 3), UR-C (3, 4), UR-D (3, 5), UR-E (1, 2), UR-F1 to F3 and F6 (1, 2), UR-F4 (3), UR-F5 (5 server, 7 screen), UR-G to UR-I (6), UR-J (3, 6), UR-K (3, 5). Yes.
- Every defect UR-X1 to UR-X17 is closed by a named slice. Yes.
- Every element in the preview is built by a slice. Yes.
- Slices 1 to 4 do not need #3443; slices 5 to 7 do.
