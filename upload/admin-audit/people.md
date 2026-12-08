# Admin audit: PEOPLE group

Code: `develop` at df503f65 (2026-10-11). Standard: admin FRS Part B (§7, §8) and register rows O-03, O-04, O-09, O-10, O-11.
Paths below are relative to `/home/claude/work/oeg2` unless stated.

## Summary

| Page | Route | Last substantive change | Grade | Size | One-line why |
|---|---|---|---|---|---|
| Users (list) | `userManagement` | 2026-09-08, #4213 (query-cache refetch); 2026-09-24 #4405 paging tweak | NEEDS RETHINK | L | Legacy radio-select action bar; "Deactivate" hard-deletes the login and all role grants with no confirmation; filters run after paging; roles invisible in the list |
| Users (editor) | `userEdit` | 2026-09-22, #4378 (OGC-1231 lab-unit grants); 2026-10-06 #4582 save fixes | NEEDS RETHINK (with list) | (in L above) | 1,602-line separate page mixing account, password and two role models; magic role IDs, English literals, French names rejected, server errors swallowed |
| Providers | `providerMenu` | 2026-09-18, #4339 (OGC-1223 title field) | CONSISTENCY PASS (+ named fixes) | M if done | Simple record list on the legacy action bar with create/edit modals; validation blocks accented and hyphenated names; no merge for free-text duplicates |
| Provider Titles | `providerTitleMenu` | 2026-09-18, #4339 (new page) | RECENT | n/a | Built Sept 2026; remaining gaps already listed in register O-10 |
| Notify Users | `NotifyUser` | 2026-04-30 (Transifex only); a11y touch 2026-10-09 #4665 | NEEDS RETHINK | S | One-recipient push form with an English "Submit", a free-text bug, no history, and an unauthenticated-by-design backend; register's "Conforms" is wrong |
| Roles (planned O-11) | none on `develop` | PR #3443 open, dirty, last updated 2026-10-09 | (Planned) | L | No role UI exists today; #3443 carries a 388-line RoleManagement page that breaks AS-17/AS-21/AS-36 |

---

## O-03 Users: `userManagement` (list) and `userEdit` (editor)

### 1. Route, label, files
- Routes: `/MasterListsPage/userManagement` (frontend/src/components/admin/Admin.jsx:142), `/MasterListsPage/userEdit?ID=<sysUserId-loginUserId>` (Admin.jsx:147).
- Sidebar: "User Management" (`unifiedSystemUser.browser.title`, AdminSideNav.jsx:723-727), top level, icon `User`.
- Files: `frontend/src/components/admin/userManagement/UserManagement.jsx` (641 lines), `UserAddModify.jsx` (1,602 lines), tests `UserManagement.test.jsx` (190), `__tests__/UserAddModify.test.jsx`. Shared legacy bar `frontend/src/components/common/ActionPaginationButtonType.jsx` (209).
- Backend: `src/main/java/org/openelisglobal/systemuser/controller/rest/UnifiedSystemUserMenuRestController.java` (355), `UnifiedSystemUserRestController.java` (774), `service/UnifiedSystemUserServiceImpl.java` (38). Legacy JSP twins still mapped: `systemuser/controller/UnifiedSystemUserController.java:119,404`, `UnifiedSystemUserMenuController.java:67,247`.

### 2. Recency
Not RECENT in the sense of a rework. Since 2026-08-01 the changes are fixes inside the old structure: #4213 (2026-09-08, refetch via query cache instead of page reload), #4378 (2026-09-22, OGC-1231: Modify User shows the right lab unit and refuses "All Lab Units" next to scoped grants), #4405 (2026-09-24, server paging arrows), #4582 (2026-10-06, save confirmation and partial-update fixes), #4665 (2026-10-09, required-field announcement). Layout and interaction model are unchanged.

### 3. What it holds
- Entities/tables: `system_user` (first/last name, login name, is_active), `login_user` (password hash, password expiry, account locked, account disabled, session timeout, `is_admin`), `system_user_role` (global role grants), `user_lab_unit_roles` + `lab_unit_role_map` (per lab unit role grants, or the pseudo-unit `AllLabUnits`), `system_role` (role catalogue, seeded only by Liquibase).
- Endpoints: `GET /rest/UnifiedSystemUserMenu|SearchUnifiedSystemUserMenu?startingRecNo&searchString&filter=isActive,isAdmin&roleFilter=<labUnitId>` (list); `POST /rest/DeleteUnifiedSystemUser` ("Deactivate"); `GET /rest/UnifiedSystemUser?ID=` and `POST /rest/UnifiedSystemUser` (editor); `GET /rest/users` (copy-permissions picker).
- List columns: select, First Name, Last Name, Login Name, Password Expiration Date, Locked, Disabled, Active, Timeout (UserManagement.jsx:480-535). Filters: search, a lab-unit select, "Only Active", "Only Administrator".
- Editor fields: login name, password + repeat, first/last name, password expiry date (required, no past dates), timeout, Locked Y/N, Disabled Y/N, Active Y/N, Copy permissions from user (+ Apply), Global roles checkboxes, Lab unit rows (unit select, "All Permissions", role checkboxes, Remove), Add new permission, Save, Exit.

### 4. Who and how often
Lab admin, weekly to monthly: staff turnover, unlocking accounts after failed logins, extending expired passwords, changing a person's lab units. Heavier at go-live (bulk creation). This is one of the most-used admin pages and the only place security is administered.

### 5. Gaps against the standard
- AS-11, AS-16, AS-17: legacy Modify / Deactivate / Add bar over checkbox rows (UserManagement.jsx:366-379; checkbox cell 284-305; whole-row click toggles selection 561-577). Modify and Add go to a separate page (`modifyButtonRedirectLink` / `addButtonRedirectLink`, 376-377).
- AS-21, AS-22, AS-28: "Deactivate" fires immediately with no confirmation (ActionPaginationButtonType.jsx:102 `onClick={deleteDeactivate}`). Backend soft-deactivates `system_user` but hard-deletes `login_user` and every `system_user_role` row (UnifiedSystemUserServiceImpl.java:27-36; SystemUserServiceImpl.java:33-38 sets is_active N; AuditableBaseObjectServiceImpl.java:142-151 is a real delete, audited). Lab-unit grants are left behind. See §6.
- AS-10: no Status filter; an "Only Active" checkbox defaults off, so inactive users show by default (UserManagement.jsx:442-455). Rows carry no Inactive tag; status is a raw `Y`/`N` cell.
- AS-9, AS-35: search not in the URL, no debounce (every keystroke refetches, 311-317, 167-173); filters not in the URL.
- AS-13, AS-14: page size fixed by the server property, `pageSizeInputDisabled` (588-593) plus a second pager (`ServerPageArrows`, 477); no "Showing n of N" when filtered; and the counts are wrong when filtered (§6).
- AS-1, AS-2, AS-3: no one-sentence purpose; instead a long instruction heading in four nested Sections (351-361, key `user.select.instruction`, "Select a User to Modify or to Deactivate . You can set a Filter ,Search..."). Editor title switches between "Add User" and "Edit User" (UserAddModify.jsx:857-862) and the breadcrumb leaf is "User Management", not the page title (41-48).
- AS-19: validation is reported by toasts on every keystroke (UserAddModify.jsx:413-584), several inputs have `invalidText` commented out (966, 1009, 1046, 1082); Save stays disabled until every flag is true (1572-1574) with no summary of what is missing.
- AS-24, AS-26: Save + tertiary "Exit" at the bottom of a very long form, not sticky (1569-1592); no unsaved-changes guard; failed saves show only `server.error.msg` (398-410) because the server answers 200 with a forward name and drops the reason (UnifiedSystemUserRestController.java:449-458, 497-500). Duplicate login name, password policy failure and timeout out of range (1 to 600, 629-636) are all indistinguishable to the user.
- AS-31: the editor always shows password and repeat-password inputs pre-filled with a 9-character proxy (`*********`, UnifiedSystemUserRestController.java:367-373, 400-405). The secret is not sent (good), but the shape is "edit a fake password" rather than Set / Replace.
- AS-32: no History anywhere, though audit rows are written.
- AS-36: English literals: "All Lab Units" (UserAddModify.jsx:287), "All Permissions" (1421), `alert(\`Section ${selectedValue} is already selected.\`)` (755), radio labels "Y"/"N" (1161-1240); list cells show raw `Y`/`N` (UserManagement.jsx:307). The 6 `systemuserrole.allLabUnits.*` keys added for OGC-1231 have no French (identical to English in fr.json).
- AS-34: plain `<Loading/>` spinner (UserManagement.jsx:330-336; UserAddModify.jsx:840-846), no skeleton; empty list state absent.
- AS-6/AS-7: the editor is several screens tall (password rules list 914-938, five role instruction paragraphs 1259-1276) with no jump links.

### 6. Functional and workflow problems
1. **Two different "deactivates".** The list's Deactivate destroys the login and all global roles (above), and silently skips the reserved `admin` account (UnifiedSystemUserMenuRestController.java:281-284) while still reporting success. The editor's Active = N only flips `system_user.is_active` and keeps the login and roles. Reactivating a list-deactivated user means re-entering a password and rebuilding roles from memory. CRITICAL against D-002.
2. **Filters applied after paging.** The server reads one page of users, then filters it in memory by active, admin and lab unit (UnifiedSystemUserMenuRestController.java:110-139), and reports the unfiltered total (161). "Only Active" on page 1 shows only the active users among the first page; matching users on later pages appear on whatever page they fall on.
3. **"Only Administrator" is not what it says.** It matches `login_user.is_admin = 'Y'` (166-177), which is set only for the reserved login name `admin` (UnifiedSystemUserRestController.java:659-663). Users who hold the Global Administrator role are not matched.
4. **"Role" filter is a lab-unit filter.** Labelled "By Lab Unit Roles" but its options are lab units (`testSections`, UserManagement.jsx:411-440) and it returns users with any grant in that unit (UnifiedSystemUserMenuRestController.java:179-199). There is no way to list who holds a given role (for example every Validation user), and the list has no Roles column.
5. **French and other non-ASCII names are refused.** `nameRegex = /^(?=.*[a-zA-Z])[a-zA-Z .'_@-]*$/` (UserAddModify.jsx:56) rejects é, è, ô, ç, ï. Login names allow them (55), first and last names do not. Real impact for Côte d'Ivoire, Madagascar, Haiti, DRC.
6. **Hard-coded role logic.** "All Permissions" ticks role IDs `"4","5","7","10"` (1422, 1428), which depend on seed order and ignore later lab-unit roles such as the Result Modifier role (liquibase/2.7.x.x/activate_result_modifer_role.xml). Global Administrator is detected by English role name (672, 677).
7. **Copy permissions saves the whole user.** "Apply" calls the save endpoint immediately (664-668), using a separate server path that copies roles from the source user (UnifiedSystemUserRestController.java:536-554). It is not a "fill the form" action; on a new user it fails unless every other field is already valid.
8. **Password policy split.** UI hard-codes one regex (50) while the server picks MINN, HAITI or CDI rules from a property (common/provider/validation/PasswordValidationFactory.java:26-41); an installation on a stricter policy gets a generic error. No "reset password" or "force change at next login" action; expiry date is the only lever.
9. **Server odd spots.** `private static String ID` written per request (UnifiedSystemUserRestController.java:104, 556) is shared across threads. `UnifiedSystemUserRestController` carries no `@PreAuthorize` (the menu controller does, UnifiedSystemUserMenuRestController.java:47); protection of `POST /rest/UnifiedSystemUser` relies on a `system_module_url` row, and `ModuleAuthenticationInterceptor.java:101-107` auto-allows any `/rest` path that has none. UNVERIFIED whether the seeded base data maps this path; worth a security check.
10. **Dead duplicates.** Legacy JSP controllers for the same screens are still mapped (UnifiedSystemUserController.java, UnifiedSystemUserMenuController.java).
11. **Spec distance.** Gallery spec `designs/admin-config/user-management.md` v1.0 (2026-04-23) wants an inline expanding row, Roles tag column, role-assignment cards with scope (Global / lab unit), provider metadata for Test Requester users, Reset Password, deactivate with session count. `develop` has none of it. The spec itself needs conforming (register O-03): row-click open (AS-11), add-role modal (AS-17/AS-28), yellow unsaved bar (AS-27), "no audit in UI" FR-UM-38 (AS-32), `admin:user_management` key (D-006).

### 7. Grade: NEEDS RETHINK
The data operations are wrong, not just the look: the list's deactivate destroys credentials and grants without a prompt, filters and counts lie, and an admin cannot see or filter by role. The editor is a single 1,600-line form that mixes account, password, global roles and per-lab-unit grants with hard-coded IDs. A restyle on top would keep every one of these defects.

### 8. Size: L, backend work likely
New list endpoint that filters before paging and returns roles per user; a deactivate that keeps login and grants; structured save errors; a role-assignment model that the planned Roles page (O-11) also uses. Sequencing depends on whether PR #3443 (privileges) lands first.

---

## Roles and permissions today (register O-11)

### What exists on `develop`
- **No role administration UI.** No route, component or REST controller for roles (`src/main/java/org/openelisglobal/role/` has only valueholder, DAO, service; no `controller`). The only role endpoint is a read-only picker for test alert recipients, `GET /rest/test-catalog/.../roles` in `testalertrule/controller/rest/TestAlertRuleRestController.java:182-186`.
- Legacy JSP role pages are switched off: `DefaultAdminFormFields.java:49,71,72` sets `RoleMenu`, `UserRoleMenu`, `SystemModuleMenu` to false, so "Legacy Admin" (AdminSideNav.jsx:992-998) does not offer them either.
- Roles live in `system_role`, grouped under two container rows "Global Roles" and "Lab Unit Roles" (liquibase/2.6.x.x/update_roles.xml and later QA, pathology, cytology, analyser changesets). What a role may open is `system_role_module` to `system_module` to `system_module_url`, all seeded by Liquibase. QA's `qa.*` permission keys are derived at login from the same mapping (login/controller/LoginPageController.java:163-167).
- Gates: the whole Admin area is `SecureRoute role={Roles.GLOBAL_ADMIN}` (frontend/src/App.jsx:498-507); admin REST controllers use `@PreAuthorize("hasRole('ADMIN')")`; frontend role names are an English constant (frontend/src/components/utils/Utils.ts:958-969). "User Account Administrator" maps to `ROLE_USER_ACCOUNT_ADMIN` (security/login/CustomUserDetailsService.java:115-116) but cannot reach User Management, because the Admin route requires Global Administrator.

### What an admin can do about roles today
- Tick global roles on a user (Global Administrator ticks all of them, UserAddModify.jsx:670-707).
- Grant lab-unit roles per lab unit, or once for "All Lab Units" (exclusive since OGC-1231, server check UnifiedSystemUserRestController.java:466-468, 484-491).
- Copy all grants from another user.
- Filter the user list by lab unit.

### What an admin cannot do
- See, create, rename, describe, deactivate or reorder a role.
- Change what a role permits, or see what it permits.
- See a user's roles in the list, or list everyone who holds a role.
- Give a lab unit scope to a global role, or a time limit to any grant.
- Let anyone but a Global Administrator manage users.
Every one of these needs a developer and a Liquibase changeset today.

### Half-built work: OGC-384 / PR #3443
- PR #3443 "feat(OGC-384): Implement privilege-based RBAC with fine-grained service authorization", author reagan-meant, branch `OGC-384`; **open, not merged, label "merge conflict", mergeable_state dirty**, 846 files, +20,933 / -2,629, 107 commits, last updated 2026-10-09 (GitHub API). Reviewer requested: pmanko.
- Backend: `system_privilege` and `system_role_privilege` tables, privilege catalogue in 40+ categories, role inheritance, `PRIV_*` authorities at login, `hasAuthority` on about 60 REST controllers and all service interfaces, closes the interceptor's REST auto-allow gap.
- Frontend in the PR: `frontend/src/components/admin/roleManagement/RoleManagement.jsx` (388 lines, new route `roleManagement`, sidebar "Role Management" with `UserRole` icon); `userManagement/RolePrivilegesPanel.jsx` (108 lines, read-only accordion of a user's effective privileges); `Roles.GLOBAL_ADMIN` replaces the literal in UserAddModify.
- Against the standard, the PR's Role Management page: role chosen from a `Select` then a long checkbox list per category with one Save (AS-8, AS-11); create in a `Modal` (AS-17, AS-28); no deactivate or edit of name/description (AS-21 satisfied only by omission); container list hard-coded to the English names "Global Roles" / "Lab Unit Roles"; category headings and privilege labels are raw keys such as `patient:view` (AS-36); InlineNotification instead of toast (AS-25); no History (AS-32). RolePrivilegesPanel uses an `Accordion` to show data (AS-6 is about forms; acceptable) with raw privilege names.
- Nothing from #3443 is on `develop`. The only traces are decision notes saying not to depend on it (specs/OGC-949-unified-test-catalog/spec.md:135-146, quickstart.md:58).
- Gallery: `designs/rbac/rbac-revamp-prd.md` (2026-03-04) and `rbac/rbac-ui-mockup.html`. The PRD deletes custom roles (R2, lines 286-298) and adds `admin:roles` / `admin:role_management` keys; register O-11 already voids both (AS-21, D-006).

Recommendation: design Users (O-03) and Roles (O-11) as one effort. The role-assignment shape on the user (global vs lab-unit scope, "All Lab Units") and the role catalogue are the same model, and #3443 changes what a role is. Redesigning Users without deciding #3443's fate would mean doing the role panel twice.

---

## O-09 Providers: `providerMenu`

### 1. Route, label, files
- Route `/MasterListsPage/providerMenu` (Admin.jsx:113). Sidebar: group "Provider Management" (icon `CicsSystemGroup`) whose first child is also "Provider Management" (`provider.browse.title`), second child "Provider Titles" (AdminSideNav.jsx:622-638). Target sidebar names them Providers › Providers · Provider Titles.
- `frontend/src/components/admin/ProviderMenu/ProviderMenu.tsx` (905 lines), test `__tests__/ProviderMenu.test.jsx`.
- Backend: `provider/controller/rest/ProviderMenuRestController.java` (253), `ProviderRestController.java` (148); legacy JSP twin `provider/controller/ProviderMenuController.java:45,142` still mapped.

### 2. Recency
#4339 (2026-09-18, OGC-1223) added the Title field, title filter and "title typed into the name" warning; #4405 (2026-09-24) paging arrows; #4213 (2026-09-08) query cache. The page shape (legacy bar plus two modals) dates from the TS migration #3809 (2026-07-17) and earlier. Not RECENT as a rework.

### 3. What it holds
- `provider` + `person` (title code, last name, first name, work phone, fax, email), `active`, `fhir_uuid` (FHIR Practitioner identity).
- `GET /rest/ProviderMenu?startingRecNo&titleCode`, `GET /rest/SearchProviderMenu?search=Y&searchString&titleCode`; `POST /rest/Provider/FhirUuid?fhirUuid=` (create when blank, else update; ProviderRestController.java:56-69); `POST /rest/DeleteProvider?ID=` (soft deactivate, ProviderMenuRestController.java:182-208); titles from `GET /rest/dictionary/categories/providerTitle/entries`; phone check `GET /rest/PhoneNumberValidationProvider?fieldId=patientPhone`.
- Columns: select, Title, Last name, First name, Active, Phone, Fax, Email (ProviderMenu.tsx:760-810).

### 4. Who and how often
Admin, occasionally (monthly or less) to fix or add a clinician. Most providers are created implicitly by order entry, NCE and TB entry when free-text requesters are allowed (`restrictFreeTextProviderEntry` defaults false, DefaultConfigurationProperties.java:257; inserts in SamplePatientEntryServiceImpl.java:450, SampleEditServiceImpl.java:637, NonConformityUpdateWorker.java:502, TbSampleServiceImpl.java:263-266).

### 5. Gaps against the standard (register O-09 lists AS-10, AS-11, AS-16, AS-17; confirmed plus more)
- AS-11, AS-16, AS-17, AS-28: legacy bar `type1` (ProviderMenu.tsx:524-535), checkbox rows plus row-click selection (451-469, 829-842), create and edit in Carbon `Modal`s (537-633, 635-729).
- AS-10: no Status filter; active and inactive mixed; Active cell prints raw `true`/`false` (470-471); Active is a Yes/No `Dropdown` with English "Yes"/"No" (187-190, 615-626) inside the modal.
- AS-22: Deactivate has no confirmation (ActionPaginationButtonType.jsx:71) and does not say how many orders use the provider.
- AS-26: both modals close before the response returns (376, 398), so a failed save loses the input; errors show only `server.error.msg` (279-285).
- AS-19: required last/first name have no error state and Add is never disabled; fax has no validation (the `handleFaxChange` validator is unused, 443-449).
- AS-36: raw title code in the Title column (`titleCode`, 223, 768-772) rather than the label; Yes/No literals.
- AS-1, AS-34, AS-14, AS-35: no purpose line, spinner not skeleton (477-483, inverted `!loading` check), no "Showing n of N", search and filter not in URL, search lowercased client side (319).
- AS-38: both modals are always mounted with duplicate DOM ids (`lastName`, `firstName`, `telephone`, `fax`, `isActive` in both).
- AF-3/AF-4 sidebar: group and first child share one label.

### 6. Functional problems
1. **Names with accents, apostrophes or hyphens cannot be typed.** `/^[A-Za-z\s]+$/` silently drops the keystroke (401-413): Hélène, N'Guessan, Jean-Pierre are impossible. Meanwhile order entry can create such providers freely, so the admin page cannot edit records the system already holds.
2. **No merge or duplicate handling.** Free-text requesters accumulate as near-duplicates ("Dr Kouassi", "KOUASSI A."); the page can only deactivate one copy, not merge orders onto the survivor.
3. **Deactivate URL bug.** `` `/rest/DeleteProvider?ID=${ids}&${startingRecNo}=1` `` (293) builds a parameter named after the record number, and posts the whole visible list as the body (294). Harmless today because the server reads only `ID`, but it shows the code was never reviewed.
4. **No link to the rest of the model.** A provider has no facility/organization, no identifier (licence, national ID), no link to a user account; the user-management spec's "Provider metadata for Test Requester users" (FR-UM-23 to 25) assumes the opposite. Decide where requester identity lives before redesigning either page.
5. **Server.** `POST /rest/Provider/FhirUuid` binds the `Provider` entity directly and returns 500 with a generic body on any error; no server-side required-field check. Neither provider REST controller has `@PreAuthorize`; order entry also calls these endpoints, so a blanket admin gate would break it (UNVERIFIED which ones order entry uses).
6. Phone validation reuses the patient phone rule (`fieldId=patientPhone`, 422).

### 7. Grade: CONSISTENCY PASS (with the named fixes)
The page is a plain type B list of a small record and the register's rules are the right fix: Status filter, Active switch, Edit opening the row in place, Add as an open row, toast and History. Provider Titles (same folder, Sept 2026) is the template. The name validation, modal-closes-before-save and raw-value bugs should be fixed in the same pass. Duplicate merge and the requester-identity question (fact 4) are new capability and should be decided separately, not smuggled into the pass.

### 8. Size if done: M
Frontend rewrite to the Provider Titles pattern; small backend: a list endpoint with status filter and "in use by n orders" count, structured errors. Merge would be an additional M with backend work.

---

## O-10 Provider Titles: `providerTitleMenu` (RECENT)

- Route `/MasterListsPage/providerTitleMenu` (Admin.jsx:114); sidebar child "Provider Titles" under Provider Management (AdminSideNav.jsx:633-637).
- `frontend/src/components/admin/providerTitle/ProviderTitleMenu.jsx` (454 lines) + test (274); backend `provider/controller/rest/ProviderTitleAdminRestController.java` (163, `/rest/admin/provider-titles`, `@PreAuthorize("hasRole('ADMIN')")`), stored as `dictionary` rows in category `providerTitle` (liquibase/3.6.x.x/003-provider-title.xml).
- Created 2026-09-18 in #4339 (OGC-1223). RECENT.
- Remaining gaps, all already in register O-10 or minor: Edit/Activate buttons instead of an Active switch (ProviderTitleMenu.jsx:313-336, AS-11); create/edit in a `Modal` (348-413, AS-16/AS-17); activate and deactivate both open a modal even when the title is unused (417-447, AS-22 asks for immediate switch with Undo when unused); breadcrumb lacks the Providers group crumb (198-205, AF-12); status tags reuse Test Catalog keys `label.testCatalog.basicInfo.active` / `label.testCatalog.list.filter.inactive` (303-310, AS-36). 13 of 20 `providerTitle.*` keys and 5 of 6 `provider.title*` keys are untranslated in fr.json.
- One structural point: titles are Dictionary entries, so they are probably also editable on the Dictionary page (R-13), which would give the value two editors (AS-20). No exclusion of the `providerTitle` category was found in the Dictionary code. UNVERIFIED in a running instance.

---

## O-04 Notify Users: `NotifyUser`

### 1. Route, label, files
- Route `/MasterListsPage/NotifyUser` (Admin.jsx:116). Sidebar "Notify User" (`notify.main.title`, icon `Bullhorn`, AdminSideNav.jsx:913-919).
- `frontend/src/components/notifications/PushNotificationPage.jsx` (161 lines). Backend `notifications/rest/NotificationRestController.java`.

### 2. Recency
Last substantive change predates 2026-05-01 (only Transifex #3526 and a 3-line a11y change in #4665 since).

### 3. What it holds
A message text area and a single-user autocomplete; Submit posts `POST /rest/notification/{userId}` with `{message}`. Server saves a `notifications` row for that user (shown in the bell slide-over) and, if the user has a `notification_subscriptions` row, sends a Web Push (NotificationRestController.java:62-129). User list from `GET /rest/systemusers` (all `SystemUser` entities, including inactive, NotificationDAOImpl.java:65-68).

### 4. Who and how often
Admin, rarely: announcing downtime or asking one person to act. The realistic need ("tell everyone in Microbiology the analyser is down") is not supported.

### 5. Gaps against the standard (register says "Conforms, check AS-1"; it does not conform)
- AS-1 / type D: no sentence saying what it does, who receives it, or that it goes to the bell and to browser push.
- AS-36: button text is the literal "Submit" (PushNotificationPage.jsx:156); push title "OpenELIS Global Notification" is an English server literal (NotificationRestController.java:103).
- AS-25, AS-26: success toast shown whatever the response (35-52 ignores status); a user without a push subscription returns 404 after the in-app message was saved, and the admin still sees "sent successfully".
- AS-19: error is a red `div` with hard-coded `#c62828` (148-150); inline styles with `#ccc` borders on the TextArea (115-121) break the Carbon theme and dark mode.
- AF-11: breadcrumb leaf links to `/MasterListsPage#NotifyUser` (91), a hash that does not route.
- AS-19 picker: typing a name without choosing a suggestion sets `userId` to the typed text (72-75), so the POST goes to `/rest/notification/<text>` and fails on the server.

### 6. Functional problems
1. One recipient per send; no all users, role or lab-unit audience; no scheduling; no list of what was sent or who read it (the `read_at` column exists).
2. Push click target is hard-coded `http://localhost` and the VAPID subject is `mailto:your-email@example.com` (NotificationRestController.java:100, 104).
3. No `@PreAuthorize` on the controller: any signed-in user can post to any user, `GET /rest/notifications/all` returns every user's notifications, `PUT /rest/notification/markasread/{id}` does not check ownership, and `GET /rest/systemusers` returns whole `SystemUser` entities. Protection depends on `system_module_url` rows; the interceptor auto-allows unmapped `/rest` paths (ModuleAuthenticationInterceptor.java:101-107). UNVERIFIED in a running instance; flag to engineering as a security item regardless of the redesign.
4. Not the same thing as Automation › Notification Triggers (A-05), which sends email/WhatsApp to external recipients; this is staff in-app/push. They should not be merged, but they should share a vocabulary.

### 7. Grade: NEEDS RETHINK
It is small, but what it does is too narrow to be useful (one named user at a time) and it reports success when it failed. A consistency pass would polish a form most labs cannot use for its real job, which is a broadcast to a group. It should become a proper type D tool: audience (everyone, a role, a lab unit, named users), message, send, and a sent log with read counts; or become a "Message" action on the Users list for the one-person case.

### 8. Size: S, small backend work
A broadcast endpoint that resolves an audience to users, a sent-messages read endpoint, `@PreAuthorize`, and a configurable push link. UI is one form plus a short list.

---

## Notes for the product owner
- Register O-04 ("Conforms") should change to Redesign; O-03 should note the list-deactivate data loss as a defect alongside L-01 (CRITICAL, D-002).
- Users and Roles are one design problem; schedule them together and decide PR #3443 first.
- Name validation that rejects accented letters exists on both Users (first/last name) and Providers; it is a bug fix that does not need to wait for any redesign.
