# Users and Roles: Functional Requirements Specification

**Version:** 0.1 (draft for review; adversarial review of 2026-10-12 applied)
**Date:** 2026-10-12
**Author:** Casey Iiams-Hauser, Director of Product
**Status:** Draft, awaiting review
**Change log:** 2026-10-15: Appendix A aligned with Result Delivery v0.2 (category `delivery` added to Reports, `distribution_list` to Quality, singular `order` to Orders, samples and patients). D-203 to D-206 collide with shared decision-log IDs and will be renumbered in a later pass.
**Supersedes:** `designs/admin-config/user-management.md` v1.0 (2026-04-23); the user interface parts of `designs/rbac/rbac-revamp-prd.md` (2026-03-04) and `designs/rbac/rbac-ui-mockup.html`; the two screens in PR #3443 (`RoleManagement.jsx`, `RolePrivilegesPanel.jsx`)
**Built on:** PR #3443 / OGC-384, privilege-based access (assumed merged; see Overview, "What this design assumes")
**Governed by:** Admin Redesign FRS v1.0, Part B (the admin standard, AS-1 to AS-38) and register rows O-03 and O-11
**Evidence:** `admin-audit/people.md` (file and line references for every defect below), `develop` at `df503f65` (2026-10-11), PR #3443 at `550cef1c` (committed 2026-09-29; PR last updated 2026-10-09)
**Decisions:** D-203 to D-206 (proposed, see Decisions)
**Preview:** `users-and-roles-preview.html`

---

## Lab Context

### Current State

Everyone who uses OpenELIS signs in with their own account. A lab administrator creates the account when someone joins (a receptionist, a bench technician, a section supervisor, the quality manager), and gives it roles. A role decides what the person may do: register samples (Reception), enter results (Results), approve results for release (Validation), run reports, sign pathology cases, and so on. Most of these roles are given per **lab unit**, the lab's sections such as Hematology, Chemistry or Microbiology: a technician might enter results in Hematology and Chemistry but validate only in Hematology. A few roles, such as Global Administrator or Audit Trail, apply to the whole lab.

The administrator does this on **Admin › User Management**. The list shows names, login names, password expiry, and Y/N columns for Locked, Disabled and Active. To change a user, the admin ticks the user's row, presses **Modify** and goes to a separate 1,600-line form that holds the account, the password, the whole-lab roles and a grid of lab units with role checkboxes. To remove someone, the admin ticks the row and presses **Deactivate**.

Nobody can see or change what a role allows. The list of roles, and what each role may open, is written into the database by OpenELIS releases. If a lab wants a "Senior receptionist" who can also correct patient details after validation, a developer has to write a database change.

### Pain

- **Deactivating a user destroys their account.** Pressing Deactivate on the list asks nothing, deletes the person's sign-in and every whole-lab role they held, and leaves their lab-unit roles behind. If they come back from leave, the admin must invent a new password and rebuild their roles from memory. (The Active switch inside the form does the right thing; the button on the list does not.)
- **The list lies when filtered.** "Only Active" and the lab unit filter run after the server has read one page, so page 1 shows only the matching users among the first 25, and the total still counts everybody. "Only Administrator" finds only the built-in `admin` account, not the people who hold the Global Administrator role.
- **Nobody can answer "who can validate in Microbiology?"** The list has no roles column and no role filter; the admin opens each user in turn.
- **Francophone names cannot be saved.** First and last names reject é, è, ô, ç and ï, so Côte d'Ivoire, Haiti, Madagascar and DRC deployments misspell their own staff.
- **Saves fail without saying why.** A duplicate login name, a password that breaks the site's password rules and a timeout out of range all show the same "server error". The form hard-codes one password rule while the server applies another.
- **"Copy permissions" saves the whole user at once.** On a new user it fails unless every other field is already valid; on an existing user it overwrites roles without a chance to review.
- **Roles are a black box.** An assessor asks "what can someone with Reception do?" and there is no screen that says. The lab cannot create a role, cannot see which roles exist beyond the checkboxes, and cannot let anyone but a Global Administrator manage accounts, although a "User Account Administrator" role exists for exactly that.

### What Changes

The admin opens **Users and Roles › Users**, types "micro" in the lab unit filter and picks Validation in the role filter: four people, with their roles shown on each row. Marie Kouassi is back from leave; her row is under Status: Inactive, the admin switches her on, and she signs in with her old password and her old roles. A new technician is added from an open row at the top of the list: name, login, a temporary password checked against the site's real rules as it is typed, and roles ticked in a grid of lab units. "Copy roles from" fills the grid from a colleague's account and the admin adjusts it before saving. When something is wrong, the field says what.

**Users and Roles › Roles** lists every role, what it applies to, how many people hold it and what it allows, in plain words ("Enter test results", not `result:enter`). Roles that come with OpenELIS stay as shipped, so updates keep improving them. When the lab needs something different, the admin creates a role **based on** a shipped one: "Senior Reception" is Reception plus "Edit patient details", and it keeps receiving whatever OpenELIS adds to Reception in later releases. Before saving a change to a role that 14 people hold, the admin sees exactly what is being added and removed.

The quality manager exports the list of users and their roles for the annual access review, and every change to a user or a role has a History showing who changed what, and when.

---

## Overview

Users and Roles replaces User Management and adds the role administration that OpenELIS has never had. It is two admin pages under one sidebar group:

1. **Users**, a type B record list (admin standard §7): one row per person, filters that work on the server, roles visible on every row, and the user opened in place with three sections (Account, Sign-in, Roles).
2. **Roles**, a type B record list: one row per role, opened in place with its details, the privileges it grants, and the people who hold it.

### What this design assumes

PR #3443 (OGC-384, "privilege-based RBAC") is open, has merge conflicts and is not on `develop`. Casey's direction (2026-10-12) is to design around it: this FRS assumes its model lands and defines the screens on top of it. The model, as it stands at commit `550cef1c`:

- A **privilege** is one thing a person may do (`result:enter`, "Enter test results"). OpenELIS ships the catalogue of privileges (75 in the seed, more added by later changesets); labs do not create privileges. Each has a name, a description and a category.
- A **role** is a named set of privileges. A role either **applies to the whole lab** or **is given per lab unit** (today's "Global Roles" and "Lab Unit Roles" containers, stored as the role's grouping parent).
- A role may be **based on** one other role (`parent_role_id`) and then also grants everything that role grants, now and after future updates. Shipped roles are not based on each other.
- **Global Administrator** holds every privilege, including ones added later, and its privileges cannot be edited.
- Privileges are worked out when a person signs in. A change to a role reaches its holders at their next sign-in.

The **Users** page does not depend on #3443: slices 1 to 4 of the breakdown can ship on `develop` today (until slice 6 creates the group, the sidebar entry is the single item **Users** in the same slot, with breadcrumb `Home / Admin Management / Users`), and "What these roles allow" (UR-D9) appears once #3443 lands. The **Roles** page needs #3443 and stays out of the sidebar until it merges.

### Navigation & URL

- **SideNav placement:** `Admin › Organization › Users and Roles`, a group with two children, **Users** and **Roles**, in the slot User Management occupies today (Admin Redesign FRS §3.1, register O-03 and O-11). Group icon `UserMultiple`, unique in the sidebar (AF-5).
- **Breadcrumb:** `Home / Admin Management / Users and Roles / Users` and `… / Users and Roles / Roles`. "Users and Roles" is plain text: the group has no page of its own (D-192).
- **Page titles:** "Users" and "Roles". The sidebar label and the page title are the same, so AS-3 needs nothing extra.
- **Routes:**

| View | Route |
|---|---|
| Users | `/MasterListsPage/userManagement` (unchanged) |
| Roles | `/MasterListsPage/roleManagement` (the route PR #3443 introduces) |

- **Deep links (AS-35):** Users: `?q=<text>&role=<roleId>&unit=<labUnitId|all>&signin=expired|expiring|blocked&status=active|inactive|all&page=<n>&size=25|50|100`, an open user `&id=<systemUserId>`, Add `&id=new`. Roles: `?q=<text>&scope=lab|unit&source=shipped|custom&status=…`, an open role `&id=<roleId>`.
- **Redirects:**

| Old route | New route |
|---|---|
| `/MasterListsPage/userEdit?ID=<systemUserId>-<loginUserId>` | `/MasterListsPage/userManagement?id=<systemUserId>` |
| `/MasterListsPage/userEdit?ID=0` (Add) | `/MasterListsPage/userManagement?id=new` |
| JSP `UnifiedSystemUser`, `UnifiedSystemUserMenu` (Legacy Admin) | removed with the legacy controllers (UR-X15) |

---

## User Stories

1. As a **lab administrator**, I want to find every person who can validate in Microbiology in one filtered list, so that I can answer the assessor and the section head without opening each account.
2. As a **lab administrator**, I want switching a person off to keep their sign-in and roles, so that someone back from leave is working again with one switch.
3. As a **lab administrator** setting up a new technician, I want to copy a colleague's roles into the form and adjust them before saving, and to see straight away why a password or login name is not accepted.
4. As a **User Account Administrator**, I want to manage staff accounts without being a Global Administrator, so that account work does not need the person who can change every setting.
5. As a **lab administrator**, I want to see in plain words what each role allows, and to create a role based on a shipped one with one extra privilege, so that our local job descriptions fit without a developer.
6. As a **quality manager**, I want to export who holds which role where, and see the history of every change to an account or a role, so that the annual access review and an ISO 15189 assessment have evidence.

---
## Functional Requirements

Requirements are numbered by section (UR-A1, UR-B1 and so on). Each page also meets every shared rule of the admin standard (AS-1 to AS-38); the requirements below say only what is particular to these pages, and name the AS rule where they apply one.

### A. Users list

| ID | Requirement | Notes |
|---|---|---|
| UR-A1 | The page header (AS-1) shows the title **Users** and the sentence "Everyone who can sign in to OpenELIS, and the roles that decide what they can do." | `admin.users.page.description` |
| UR-A2 | The list is a Carbon `DataTable` with the columns **Name** (last name, first name), **Login name**, **Roles**, **Password expires**, and **Active**. Each row ends with its Active switch and an **Edit** button (AS-11). No row is selected by clicking it. | Replaces the radio-select row and the Modify / Deactivate / Add bar (UR-X1) |
| UR-A3 | **Roles** shows each role the user holds as a tag: a whole-lab role as its name ("Audit Trail"); a lab-unit role as the role and where ("Validation · Hematology", "Validation · 3 lab units", "Results · All lab units"). A tag for several lab units lists them in its tooltip. More than three tags collapse to "+{n}" with the rest in a tooltip. A role that is switched off shows as "{role} (off)" in gray. | The tag text never relies on colour (AS-38) |
| UR-A4 | **Password expires** shows the date in the user's date format. A date in the past adds a red **Expired** tag; a date within 30 days adds a yellow **Expires in {n} days** tag. | |
| UR-A5 | The toolbar holds, left to right (AS-8): search; **Role** filter; **Lab unit** filter; **Sign-in** filter; **Status** filter; **Export** (secondary); and the primary **Add user** button. | Export in the toolbar is a deliberate addition to AS-8: Users has no import, so an Import / Export child (AS-33) would hold one button |
| UR-A6 | Search matches first name, last name and login name, accent-insensitive ("Helene" finds "Hélène"), 300 ms after typing stops (AS-9). | |
| UR-A7 | **Role** lists every role, whole-lab roles first, then lab-unit roles, each group A to Z; roles that are off are listed last with "(off)". Choosing one lists the users who hold it anywhere. | Fixes UR-X5: today's "By Lab Unit Roles" filter lists lab units, not roles |
| UR-A8 | **Lab unit** lists the active lab units plus **All lab units**. Choosing a unit lists users who hold any lab-unit role in that unit, including through "All lab units". With a Role chosen as well, it lists users who hold that role in that unit. | |
| UR-A9 | **Sign-in** offers Any (default), **Password expired**, **Expires within 30 days** and **Sign-in blocked** (UR-C6). | Replaces "Only Administrator" (UR-X4); to find administrators, filter Role = Global Administrator |
| UR-A10 | **Status** is Active (default), Inactive, All (AS-10). | Fixes UR-X3: inactive users show by default today |
| UR-A11 | Every filter, the search, the page and the page size are applied on the server **before** paging, and the totals count the filtered set (AS-13, AS-14). "Showing {n} of {N}" with **Clear filters** appears whenever a filter or search is active; {N} is the number of users in the chosen Status (all users when Status is All). | Fixes UR-X3 (filters run after paging; totals wrong). Needs N-UR-1 |
| UR-A12 | The list pages on the server at 25, 50 or 100 rows, default 25, with "1 to 25 of 312" (AS-13). One pager only. | Today there are two (Carbon pager plus `ServerPageArrows`) |
| UR-A13 | Default order is last name, then first name, A to Z. Name, Login name and Password expires are sortable. | AS-15 |
| UR-A14 | Selecting rows with their checkboxes opens the batch bar (AS-12) with **Deactivate**, **Reactivate**, **Set password expiry** and **Export selected**. Deactivate opens one confirmation for the whole selection (UR-E2) and skips, and names, any user it may not switch off (UR-F1 to UR-F3, UR-F5). Set password expiry skips the same way (UR-F3, UR-F6). Set password expiry asks for one date and applies it to every selected user. | For go-live and turnover; the only batch work this list has |
| UR-A15 | **Export** downloads the current filtered list (or the selection) as a CSV file named `users-{yyyy-mm-dd}-{hhmm}.csv`, one row per user and no preamble line, with: last name, first name, login name, status, password expires, whole-lab roles, and one column per lab unit listing the roles held there. The header row uses the interface language. A cell that would start with = + - or @ is prefixed with an apostrophe so spreadsheets do not run it as a formula. | For the access review (story 6). No import in this release (see Deferred) |
| UR-A16 | Loading shows a table skeleton (AS-34). An empty result names what is filtering ("No users match: Role Validation, Lab unit Microbiology, Status Active.") with **Clear filters**. A list with no users at all cannot occur (the `admin` account always exists). A load error names what failed and offers **Retry**. | |

### B. Opening and adding a user

| ID | Requirement | Notes |
|---|---|---|
| UR-B1 | **Edit** opens the user's row in place (AS-16), one at a time. The open row has three sections in this order, with jump links at the top: **Account**, **Sign-in**, **Roles**. **Save** and **Cancel** sit at the bottom and stick to the bottom of the screen while the row is taller than the screen (AS-24). **History** is at the bottom of the row (AS-32). | Three sections, so the row stays inline rather than becoming a routed editor (D-195) |
| UR-B2 | **Add user** inserts a new open row at the top (AS-17) with the same sections, empty, except: Session timeout 480 minutes; Password expires one year from today (Q-3); no roles. Cancel removes the row. | No separate Add page; `userEdit` redirects (Navigation) |
| UR-B3 | The page title stays "Users" while a row is open (AS-2). The open row's first line shows the person's name, or "New user". | |
| UR-B4 | Opening another row, choosing another sidebar entry or leaving the page with unsaved changes opens the unsaved-changes guard (AS-16, AS-28). | |
| UR-B5 | **Account** holds **First name** and **Last name** (required, up to 30 characters each) and **Login name** (required, unique, up to 20 characters). | Lengths are today's `system_user` limits; engineering confirms (N-UR-3) |
| UR-B6 | First and last names accept letters in any script, including accented letters, plus space, apostrophe, hyphen and full stop. "Hélène", "N'Guessan", "Jean-Pierre", "Ç. Öztürk" are all valid. | Fixes UR-X6 |
| UR-B7 | Login name accepts letters (including accented), digits, full stop, underscore, hyphen and @. Uniqueness is checked when the field loses focus ("This login name is already used by Joseph Wanpis."). Changing an existing user's login name is allowed; the field help says "They sign in with the new name from their next sign-in." | |
| UR-B8 | The built-in `admin` account's login name cannot be changed; the field is read-only with "This is the built-in administrator account." | The server already treats this login specially |
| UR-B9 | Errors follow AS-19: shown on the field when it loses focus, and on Save a summary notification lists every error with a link to its field. Save is never silently disabled. | Fixes UR-X9 (toasts on every keystroke, Save disabled with no reason) |
| UR-B10 | A failed save keeps every entry, shows the server's reason on the field it concerns (duplicate login name, password rule, timeout range) and offers **Retry** (AS-26). If someone else saved the user since the row was opened, the message names who and when and offers **Reload** instead of overwriting. | Fixes UR-X8; needs N-UR-3 |
| UR-B11 | A successful save closes the row, re-reads the user from the server and shows "Saved user {first name} {last name}." (AS-25). | |
| UR-B12 | A link with `?id=` for a user that does not exist opens the list with "That user wasn't found." (AS-35). A User Account Administrator following a link to a user they may not change gets the row open read-only (UR-F5). | |

### C. Sign-in section

| ID | Requirement | Notes |
|---|---|---|
| UR-C1 | On a **new** user, Sign-in shows **Temporary password** and **Repeat password** (`PasswordInput`, required). Beside them, the site's password rules are listed as a checklist that ticks each rule as it is met, all rules at once. | The rule definitions come from the server (N-UR-4) and are checked in the browser; the password itself travels only in the Save request, and the server checks it again there (UR-X10) |
| UR-C2 | On an **existing** user, Password reads **Set** with a **Replace** button (AS-31). Replace opens the same two inputs and checklist in place, and **Keep current password** closes them. No password, real or placeholder, is ever sent to the browser or shown. | Today the form shows a nine-asterisk stand-in as if it were the password |
| UR-C3 | When a password is set or replaced, the user must choose their own password at their next sign-in. The section says so: "{first name} will be asked to choose a new password the first time they sign in." | Needs N-UR-5. Until it exists, the sentence is not shown and the temporary password stays in use |
| UR-C4 | **Password expires** is a date picker, required. Setting or replacing a password moves it to one year from today unless the admin has changed the date in the same edit. A past date is allowed (it blocks sign-in until a new password is set) and shows "{first name} can't sign in after this date until a new password is set." Limits in UR-F6. | Today a past date is refused, so an admin cannot expire a password on purpose |
| UR-C5 | **Session timeout** is a number of minutes, 1 to 600, default 480, with the help text "Signed out after this many minutes without activity." | Fixes UR-X11 (placeholder says "Enter in ms") |
| UR-C6 | When an earlier version left the account **locked** or **disabled**, Sign-in shows "Sign-in is blocked for this account (set in an earlier version of OpenELIS)." with **Allow sign-in**, which clears both flags on Save. The row shows a **Sign-in blocked** tag. New edits never set these flags: switching the user off (section E) is the one way to stop someone signing in. | D-205. Today Active, Locked and Disabled are three manual switches with one effect |
| UR-C7 | When single sign-on is switched on for the site (`org.itech.login.saml` or the OAuth equivalent), Sign-in shows "{first name} signs in through {identity provider}." and hides the password fields. Password expires and Session timeout stay. | Q-4 |

### D. Roles on a user

| ID | Requirement | Notes |
|---|---|---|
| UR-D1 | **Roles** has two parts: **Whole-lab roles** and **Lab unit roles**, each with one sentence saying what it means ("Apply everywhere in the lab." / "Apply only in the lab units you choose."). | Replaces the five instruction paragraphs (`systemuserrole.instruction.1` to `.5`) |
| UR-D2 | **Whole-lab roles** is a checkbox list of the active roles that apply to the whole lab, A to Z, each with its one-line description. Ticking Global Administrator ticks nothing else; its description says "Can do everything, including future additions." | Today ticking it ticks every global role, and it is detected by its English name (UR-X7) |
| UR-D3 | **Lab unit roles** is a grid: one row per lab unit the user has roles in, one column per active lab-unit role, a checkbox in each cell. Column headers carry the role's description in a tooltip. Each row has an **All** checkbox that ticks every role in that row, and **Remove** (an allowed removal, AS-23). | "All" is generated from the role list, never from fixed role IDs (UR-X7) |
| UR-D4 | **Add lab unit** adds a row whose first cell is a lab unit picker listing **All lab units** and the active lab units the grid does not already have. | |
| UR-D5 | "All lab units" and individual lab units do not mix on one user (the rule shipped in OGC-1231). Choosing All lab units while unit rows exist opens the existing confirmation ("Replace lab unit permissions?") listing the rows it replaces; choosing a unit while an All lab units row exists says "Remove All lab units first to choose single lab units." | Reuses the six `systemuserrole.allLabUnits.*` keys; Q-6 asks whether #3443 lifts the rule |
| UR-D6 | A role that is switched off but still held shows in its section with "(off)", its checkbox ticked and enabled, so the admin can remove it. It gives nothing while it is off (UR-H6). | |
| UR-D7 | **Copy roles from** (a combo box of active users, searchable by name and login) replaces both role parts in the open form with that user's roles and shows "Copied roles from {name}. Review them, then Save." Nothing is saved until Save. On a new user it works before any other field is filled. Roles that are switched off are not copied, and the note says which were left out. A User Account Administrator copies only roles they may give (UR-F5). | Fixes UR-X12: "Apply" saves the user today |
| UR-D8 | Role changes are part of the user's one Save (AS-24); there is no per-role save or add-role modal. | |
| UR-D9 | **What these roles allow** (an `Accordion`, closed by default, AS-6) lists the privileges the roles in the form add up to, in plain words, grouped as in Appendix A: first "Everywhere", then one block per lab unit. It reflects unsaved changes in the form. A user with Global Administrator shows "Everything." | Needs #3443 (per-role privilege read); replaces `RolePrivilegesPanel` |
| UR-D10 | Role changes take effect at the user's next sign-in. When roles changed, the save toast adds "{first name} gets these changes the next time they sign in." | Privileges are worked out at sign-in (#3443) |

### E. Switching a user off and on

| ID | Requirement | Notes |
|---|---|---|
| UR-E1 | The row's **Active** switch is the only way to deactivate or reactivate a user. There is no Delete (AS-21). | |
| UR-E2 | Switching a user off opens a confirmation (AS-22): "Switch off {name}? They can no longer sign in. Their roles, password and history are kept, and switching them on again restores everything." **Switch off** confirms. | Every user holds a sign-in, so every switch-off is "in use" |
| UR-E3 | Switching off sets the user inactive and nothing else. The sign-in record, every whole-lab and lab-unit role, and the password stay as they were. | Fixes UR-X2 (CRITICAL): the list's Deactivate deletes the sign-in and whole-lab roles today. D-205 |
| UR-E4 | Switching a user on happens at once with "{name} switched on." If their password has expired, the toast adds "Their password expired on {date}; set a new one before they can sign in." with **Edit**, which opens the row at Sign-in. | |
| UR-E5 | An inactive user is not offered in any picker (Copy roles from, Notify Users, assignment lists) and cannot sign in. Their name still shows on everything they did. | Already true of `system_user.is_active`; listed so slices keep it |

### F. Safety rules for user accounts

| ID | Requirement | Notes |
|---|---|---|
| UR-F1 | An admin cannot switch off their own account. Their switch is disabled with the tooltip "You can't switch off your own account." | |
| UR-F2 | The built-in `admin` account always keeps Global Administrator (its checkbox is disabled with "This is the built-in administrator account."). It can be switched off, with the usual confirmation, only while at least one other Global Administrator can sign in (UR-F3); otherwise its switch is disabled with the UR-F3 message. | Today Deactivate silently skips it and still reports success (UR-X2). Labs should be able to retire a well-known login; N-UR-2 confirms nothing re-creates or re-enables it at startup |
| UR-F3 | At least one Global Administrator must always be able to sign in: active, password not expired, sign-in not blocked. A change that would leave none (removing the role, switching off, a past expiry date, a batch action) is refused, the control is disabled where it can be, and the message is "At least one Global Administrator must be able to sign in." | Counts holders of Global Administrator only, not roles based on it (N-UR-8 refuses those) |
| UR-F4 | A change to **your own** roles that would remove your own access to Users is a marked change (AS-29): the Roles section shows a red stripe and "You will lose access to Users when you save." Saving it opens the danger confirmation (AS-30) and asks for your login name. A change to your own roles that keeps that access is not marked. | D-198. Worked out from the effective privileges of the roles in the form |
| UR-F5 | A **User Account Administrator** who is not a Global Administrator can do everything on Users except: give or remove any role whose privileges include anything in the **Administration** group (Appendix A), which covers Global Administrator, User Account Administrator and any custom role with such privileges; and edit, switch off or replace the password of anyone who holds such a role. Those controls are read-only for them with "Only a Global Administrator can change this." The server enforces the same rule (N-UR-11). | D-204, Q-2. Stops a user administrator giving themselves, or anyone, administrator power |
| UR-F6 | You cannot set a past password expiry on your own account, alone or in a batch; the batch skips you and names you. | Pairs with UR-F3 |

### G. Roles list

| ID | Requirement | Notes |
|---|---|---|
| UR-G1 | The page header shows the title **Roles** and the sentence "A role is a set of things a person may do. Give roles to people on the Users page." with "Users page" linking to Users. | `admin.roles.page.description` |
| UR-G2 | Columns: **Role** (name, with its description below in secondary text), **Applies to** ("Whole lab" or "Per lab unit"), **Based on** (the role it builds on, or blank), **People** (number of active users who hold it, linking to Users filtered by this role), **Source** (a **Shipped** or **Custom** tag), and **Active**. Each row ends with its Active switch, **Edit** and **Duplicate** (the one extra row action AS-11 allows). | |
| UR-G3 | Toolbar: search (name and description), **Applies to** filter (All, Whole lab, Per lab unit), **Source** filter (All, Shipped, Custom), **Status** filter (Active default), and the primary **Add role** button. | The list is short (about 20 rows), so no paging (AS-13) |
| UR-G4 | Default order: Global Administrator first, then whole-lab roles A to Z, then lab-unit roles A to Z. | Global Administrator is the role every other one is read against |
| UR-G5 | Shipped role names and descriptions show in the interface language (UR-K2). Custom role names and descriptions show as the admin typed them, in every language. | Q-7 |
| UR-G6 | Loading shows a table skeleton; a load error names what failed and offers **Retry**; a filtered empty result names the filters with **Clear filters**; `?id=` for a role that does not exist says "That role wasn't found." (AS-34, AS-35). | |

### H. A role, opened

| ID | Requirement | Notes |
|---|---|---|
| UR-H1 | **Edit** opens the role in place (AS-16) with three sections: **Details**, **Privileges**, **People with this role**, and jump links to them at the top (AS-7; the privilege list is long). Save, Cancel and History as on Users (UR-B1). | |
| UR-H2 | **Details** holds **Name** (required, up to 30 characters, unique ignoring case and accents), **Description** (up to 80 characters), **Applies to** (Whole lab or Per lab unit) and **Based on** (optional; a picker of active roles that apply to the same scope, excluding Global Administrator, this role and any role based on it). | Limits are the `system_role` column sizes, already checked by #3443; uniqueness ignoring case and accents and the Global Administrator exclusion are server rules in N-UR-8 |
| UR-H3 | **Applies to** can be changed only while nobody holds the role. Once anyone does, it is read-only with "Held by {n} people. Remove it from them to change where it applies." | Changing it would strand every grant |
| UR-H4 | **Privileges** lists the whole catalogue as checkboxes in the display groups of Appendix A. Each privilege shows its plain-language label, and its code (`result:enter`) in small monospace text after it. A group heading shows "{granted} of {total}". The section has a search over labels and codes, and a **Show** filter: All, Granted only. | Plain labels need N-UR-6 (translated privilege labels) |
| UR-H5 | Privileges the role gets from its **Based on** role are ticked, disabled and tagged "from {role}". The section's first line sums up: "{n} privileges: {own} added here, {inherited} from {role}." Changing Based on updates the inherited ticks at once in the form. | Inheritance walks the whole chain (#3443) |
| UR-H6 | A role that is switched off grants nothing to anyone while it is off, and cannot be given to anyone. Users who hold it keep the assignment, and get its privileges back at their next sign-in after it is switched on again. | Engineering confirms #3443 skips inactive roles at sign-in (N-UR-7) |
| UR-H7 | **People with this role** lists up to 10 active holders (name, and where for a lab-unit role), then "See all {n} in Users", which opens Users filtered by this role. | Read-only. Roles are given on Users (D-203) |
| UR-H8 | When the role is held by anyone and its privileges or Based on changed, a summary sits above Save: the privileges added and removed (each as its plain label) and "{n} people get these changes the next time they sign in." If any privilege is **removed**, Save opens a confirmation repeating that list ("Save changes to {role}?", **Save changes**), because removing a privilege can stop people doing their work (AS-28, "locks people out"). Additions only, or no holders, save directly. | |
| UR-H9 | A successful save re-reads the role and shows "Saved role {name}." (AS-25). A failed save keeps the edits and offers Retry; if someone else saved the role since it was opened, the message names who and when and offers **Reload** (AS-26). | Needs the version check in N-UR-8 |

### I. Shipped, custom and Global Administrator roles

| ID | Requirement | Notes |
|---|---|---|
| UR-I1 | A **shipped** role (one that comes with OpenELIS) is read-only apart from its Active switch: Details and Privileges show as text, with the note "Shipped roles are kept up to date by OpenELIS updates. To change what this role allows, duplicate it, or add a role based on it." with **Duplicate** and **Add role based on {name}** buttons. | D-203. Needs N-UR-8 (the server refuses edits to shipped roles) |
| UR-I2 | **Global Administrator** cannot be edited or switched off. Its Privileges section says "Global Administrator can do everything in OpenELIS, including anything added by future updates." Its Active switch is disabled. Duplicate is not offered. | #3443 already refuses edits to its privileges |
| UR-I3 | A **custom** role (one an admin created) is fully editable within UR-H2 to UR-H8. | |
| UR-I4 | **Add role** inserts an open row at the top (AS-17): Name empty, Applies to **Per lab unit**, Based on empty. The **Basic access** group (Appendix A) is ticked and disabled on every role, with "Every role has these; without them OpenELIS cannot show its menus." | #3443 grants `user_role:view` role by role because without it the menu request is refused; N-UR-8 makes the server add Basic access to every role |
| UR-I5 | **Add role based on {name}** (from a shipped role, UR-I1) opens the same new row with Based on and Applies to set from that role. | The recommended way to adapt a shipped role: it keeps receiving the shipped role's updates |
| UR-I6 | **Duplicate** opens a new open row with Name "Copy of {name}" (shortened to 30 characters), the same Applies to and Description, Based on empty, and the source role's **full** privilege set (its own plus inherited) ticked as its own. The note under Based on says "A copy does not change when {name} is updated by OpenELIS. Use Based on to keep in step." | For removing privileges, which Based on cannot do |
| UR-I7 | Switching off a role that people hold opens a confirmation (AS-22): "Switch off {role}? {n} people hold it. While it is off it gives them nothing and can't be given to anyone. Their assignments are kept." When other active roles are based on it, it adds "{k} roles are based on it and lose what they get from it: {names}." | |
| UR-I8 | Switching off a role nobody holds happens at once with **Undo** (AS-22). | |

### J. History, access review and safety

| ID | Requirement | Notes |
|---|---|---|
| UR-J1 | A user's **History** (AS-32) lists, newest first, who changed what and when: name and login name changes; "replaced the password" (never a value); password expiry and timeout changes; each role added or removed, with where; Allow sign-in; switched off and on. | From the audit trail (N-UR-9) |
| UR-J2 | A role's **History** lists name, description, Applies to and Based on changes; each privilege added or removed; switched off and on; and, for shipped roles, "updated by OpenELIS {version}" when a release changed its privileges. | |
| UR-J3 | The user list's Export (UR-A15) is the access-review report. Its first line states the date and time it was produced and the filters used. | |
| UR-J4 | Nothing on either page shows or sends a password, a hash or a session token (AS-31). | |

### K. Language, loading and accessibility

| ID | Requirement | Notes |
|---|---|---|
| UR-K1 | Every visible string comes from a translation key (AS-36), listed under Localization, with French in the definition of done. No English literals in code ("All Lab Units", "All Permissions", "Y"/"N", the `alert()` for a repeated lab unit). | Fixes UR-X16 |
| UR-K2 | Shipped role names and descriptions, privilege labels and display group names are translation keys (`admin.role.{displayKey}.*`, `admin.privilege.{code}.*`, `admin.privilegeGroup.*`). A privilege without a key shows its catalogue description, then its code. | N-UR-6. #3443 shows raw codes and English container names |
| UR-K3 | Status, Applies to and Source are always text, never colour alone (AS-38). | |
| UR-K4 | The lab unit grid is a real table: row headers are the lab units, column headers the roles; each checkbox's accessible name is "{role} in {lab unit}". The privilege checklist's groups are fieldsets with the group name as legend. | |
| UR-K5 | Edit buttons carry `aria-expanded`; focus moves to First name (or Name) when a row opens and back to its Edit button when it closes; Esc runs Cancel (AS-38). | |

---

## Defects this redesign closes

Folded in at Casey's direction (2026-10-12) rather than filed separately. Evidence for each is in `admin-audit/people.md` §5 and §6. CRITICAL and HIGH items are in breakdown slice 1 so they ship first.

| ID | Severity | Defect on `develop` | Closed by |
|---|---|---|---|
| UR-X1 | MEDIUM | Legacy select-a-row bar (Modify / Deactivate / Add) over checkbox rows; whole-row click toggles selection; Modify and Add go to a separate page (`UserManagement.jsx:366-379`, `561-577`) | UR-A2, UR-B1, UR-B2 |
| UR-X2 | **CRITICAL** | The list's **Deactivate** has no confirmation, soft-deactivates `system_user` but hard-deletes the `login_user` row and every `system_user_role` row, and leaves lab-unit grants behind (`UnifiedSystemUserServiceImpl.java:27-36`). It silently skips the built-in `admin` account and still reports success (`UnifiedSystemUserMenuRestController.java:281-284`) | UR-E2, UR-E3, UR-F2, N-UR-2 |
| UR-X3 | HIGH | Active, administrator and lab-unit filters run in memory after one page is read; the total is unfiltered (`UnifiedSystemUserMenuRestController.java:110-161`). Inactive users show by default | UR-A10, UR-A11, N-UR-1 |
| UR-X4 | MEDIUM | "Only Administrator" matches `login_user.is_admin`, set only for the reserved `admin` login; holders of Global Administrator are not found | UR-A7, UR-A9 |
| UR-X5 | MEDIUM | "By Lab Unit Roles" lists lab units, not roles; the list has no roles column; nobody can list who holds a role | UR-A3, UR-A7, UR-A8 |
| UR-X6 | HIGH | First and last names reject é, è, ô, ç, ï (`nameRegex`, `UserAddModify.jsx:56`) | UR-B6 |
| UR-X7 | MEDIUM | "All Permissions" ticks role IDs 4, 5, 7, 10, which depend on seed order and miss later roles such as Result Modifier; Global Administrator is detected by its English name (`UserAddModify.jsx:672-677`, `1422-1428`) | UR-D2, UR-D3 |
| UR-X8 | HIGH | The server answers a failed save with 200 and a forward name, dropping the reason; the user sees "server error" for a duplicate login, a password rule and a timeout range alike (`UnifiedSystemUserRestController.java:449-458`, `497-500`) | UR-B10, N-UR-3 |
| UR-X9 | MEDIUM | Validation shown as toasts on every keystroke; several `invalidText` props commented out; Save disabled with no summary of what is missing | UR-B9 |
| UR-X10 | MEDIUM | The form hard-codes one password rule while the server applies the MINN, HAITI or CDI policy from a property (`PasswordValidationFactory.java:26-41`) | UR-C1, N-UR-4 |
| UR-X11 | LOW | Session timeout placeholder reads "Enter in ms" (`login.timeout.placeholder`); the field is minutes | UR-C5 |
| UR-X12 | MEDIUM | "Copy permissions" Apply saves the whole user immediately through a separate server path (`UserAddModify.jsx:664-668`, `UnifiedSystemUserRestController.java:536-554`) | UR-D7 |
| UR-X13 | MEDIUM | `private static String ID` written per request in `UnifiedSystemUserRestController` (`:104`, `:556`) is shared across threads, so two admins saving at once can write to each other's user | N-UR-2 (engineering fix, no UI) |
| UR-X14 | HIGH, unverified | `UnifiedSystemUserRestController` has no method-level admin check; protection of `POST /rest/UnifiedSystemUser` depends on a `system_module_url` row, and `ModuleAuthenticationInterceptor.java:101-107` lets any unmapped `/rest` path through | #3443 FR-008 closes the auto-allow; N-UR-11 states the gate. If Users ships before #3443, slice 1 adds the check |
| UR-X15 | LOW | Legacy JSP controllers for the same screens are still mapped (`UnifiedSystemUserController.java`, `UnifiedSystemUserMenuController.java`), a second write path that bypasses the React validation | N-UR-12 |
| UR-X16 | MEDIUM | English literals ("All Lab Units", "All Permissions", Y/N radio labels, `alert()` text); raw Y/N cells; the six `systemuserrole.allLabUnits.*` keys from OGC-1231 have no French | UR-K1, Localization |
| UR-X17 | MEDIUM | "User Account Administrator" exists (`ROLE_USER_ACCOUNT_ADMIN`) but cannot reach User Management, because the whole Admin area requires Global Administrator | UR-F5, D-204, N-UR-11 |

## What changes in PR #3443

The backend of #3443 is the foundation of this design and is kept, with one exception: changeset `012-004g-grant-role-administration` gives `role:manage` to User Account Administrator. Its own comment calls this a "deliberate escalation surface": a holder can create a role with every privilege and give it to themselves, which makes User Account Administrator a full administrator. This FRS keeps role administration with Global Administrator (D-204, Q-2), so N-UR-11 removes that grant and keeps `role:view`, which the role pickers need. Its two screens are replaced:

| In #3443 | Against the admin standard | In this FRS |
|---|---|---|
| `RoleManagement.jsx`: pick a role from a `Select`, then one long checkbox list and one Save | AS-8, AS-11: not a list; one role visible at a time | Roles list with an open row per role (§G, §H) |
| Create role in a `Modal` | AS-17, AS-28 | Add role as an open row (UR-I4 to UR-I6) |
| No rename, description edit, switch-off or History | AS-21, AS-32 | UR-H2, UR-I7, UR-J2 |
| Containers hard-coded as the English names "Global Roles" / "Lab Unit Roles"; category headings and privilege labels are raw keys such as `patient:view` | AS-36 | "Applies to", display groups and translated labels (UR-K2, Appendix A) |
| `InlineNotification` for save results | AS-25 | Toast with read-back |
| Edits allowed on every role except Global Administrator, including shipped ones | (decision, not a rule) | Shipped roles read-only; custom roles via Based on or Duplicate (D-203) |
| `RolePrivilegesPanel.jsx`: accordion of a user's effective privileges by raw name | AS-36 | "What these roles allow" (UR-D9) |
| Sidebar entry "Role Management", top level | AF-1 | Users and Roles › Roles |
| `role:manage` granted to User Account Administrator (012-004g) | (decision) | Global Administrator only; UR-F5 limits user administrators by privilege (D-204) |
| User save gated only on `user:manage`; Global Administrator hidden from the picker but not refused on save | (security) | UR-F5 enforced on the server before or with the #3443 merge (N-UR-11) |

Backend additions this FRS asks of #3443 or a follow-up are N-UR-6 to N-UR-8 and N-UR-11.

---

## Information & Data

**User** (existing `system_user` with its `login_user`): first name, last name, login name, active; password (stored hashed, never read by this page), password expiry date, session timeout in minutes, account locked and account disabled flags (legacy, UR-C6), the built-in administrator marker (`is_admin`, set only for the `admin` login). Lifecycle: created, active, switched off, switched on. Never deleted.

**Whole-lab role grant** (existing `system_user_role`): user, role.

**Lab-unit role grant** (existing `user_lab_unit_roles` with `lab_unit_role_map`): user, lab unit or the pseudo-unit "All lab units", roles. A user's lab-unit grants are either all "All lab units" or all individual units (OGC-1231).

**Lab unit** (existing test section): name, active.

**Role** (existing `system_role`, extended by #3443): name (30), description (80), display key, active, editable, grouping role flag, grouping parent ("Global Roles" or "Lab Unit Roles", shown as Applies to), parent role (Based on). Shipped or custom is the `editable` flag (N-UR-8).

**Privilege** (new in #3443, `system_privilege`): code (`domain:action`), description, category, active. Read-only catalogue.

**Role privilege** (new in #3443, `system_role_privilege`): role, privilege. Direct grants only; inherited ones are worked out.

**Derived, not stored:** a role's people count (active users holding it anywhere); a role's effective privileges (own plus the Based on chain; Global Administrator is everything); a user's sign-in state (expired, expiring within 30 days, blocked).

Uniqueness: login name unique; role name unique ignoring case and accents.

---

## API & Data Reuse

| Method and path | On `develop` or #3443 | Use here |
|---|---|---|
| `GET /rest/UnifiedSystemUserMenu`, `GET /rest/SearchUnifiedSystemUserMenu` | develop | **Replaced** by N-UR-1 (filters before paging, roles per row) |
| `POST /rest/DeleteUnifiedSystemUser` | develop | **Retired** (UR-X2). Switching off uses N-UR-2 |
| `GET /rest/UnifiedSystemUser?ID=` | develop | **Reuse** to read an open user, plus the copy source in UR-D7. Lab units and role lists already come with it (`testSections`, `globalRoles`, `labUnitRoles`) |
| `POST /rest/UnifiedSystemUser` | develop | **Reuse** for Save, changed to return field errors and a version conflict (N-UR-3) and to drop the copy-from-user path (UR-X12) |
| `GET /rest/users` | develop | **Reuse** for the Copy roles from picker, filtered to active users |
| `GET /rest/roles` | #3443 | **Reuse** for role pickers; extended for the Roles list (N-UR-8) |
| `GET /rest/roles/privileges` | #3443 | **Reuse** for the privilege catalogue |
| `GET /rest/roles/{id}/privileges`, `GET /rest/roles/{id}/privileges/direct` | #3443 | **Reuse** for UR-D9 and UR-H5 |
| `PUT /rest/roles/{id}/privileges` | #3443 | **Reuse** for privilege saves; must refuse shipped roles (N-UR-8) |
| `POST /rest/roles` | #3443 | **Reuse** for Add role and Duplicate |
| Audit trail read used by the History panel (Admin Redesign N-14) | develop | **Reuse** for UR-J1, UR-J2 |

New endpoints are listed under Dependencies.

---

## Access

- **Users:** Global Administrators and User Account Administrators. A User Account Administrator sees, in the Admin sidebar, only Users and Roles › Users, and works within UR-F5. Everyone else does not see the Admin menu entry for it, and the route sends them to the home page.
- **Roles:** Global Administrators only. User Account Administrators do not see it.
- **Who can do what:**

| Action | Global Administrator | User Account Administrator |
|---|---|---|
| View, search, filter and export users | Yes | Yes |
| Add a user; edit account, sign-in and lab-unit or whole-lab roles | Yes | Yes, except roles with Administration privileges, and except users who hold one (UR-F5) |
| Switch users off and on | Yes (not themselves; never leaving no Global Administrator able to sign in) | Yes, except users who hold a role with Administration privileges |
| View, add, edit, duplicate, switch off roles | Yes (shipped roles read-only) | No |

- This changes AF-17 for these two pages only (D-204): every other admin page stays Global Administrator only.

---
## Localization

Shared admin keys from the Admin Redesign FRS (`admin.common.*`: Status filter, Showing n of N, Clear filters, History, saved, save failed, conflict, discard guard, in-use, Undo, type to confirm, secret Set / Replace) are reused and not repeated here. Plurals use ICU syntax (AS-36). French is part of the definition of done for every NEW key and for the six OGC-1231 keys.

| Key | English | Reuse / New | Context |
|---|---|---|---|
| `sidenav.label.admin.usersAndRoles` | Users and Roles | New | Sidebar group, breadcrumb |
| `sidenav.label.admin.users` | Users | New | Sidebar child, page title |
| `sidenav.label.admin.roles` | Roles | New | Sidebar child, page title |
| `admin.users.page.description` | Everyone who can sign in to OpenELIS, and the roles that decide what they can do. | New | UR-A1 |
| `common.firstName`, `common.lastName` | First Name, Last Name | Reuse | Account fields |
| `login.login.name` | Login Name | Reuse | Column, field |
| `admin.users.column.name` | Name | New (no `common.name` case match) | Column; reuse `common.name` if casing agreed |
| `admin.users.column.roles` | Roles | New | Column |
| `login.password.expired.date` | Password Expiration Date | Reuse | Field label; column header uses `admin.users.column.passwordExpires` |
| `admin.users.column.passwordExpires` | Password expires | New | Column |
| `admin.users.tag.expired` | Expired | Reuse `common.expired` | UR-A4 |
| `admin.users.tag.expiresIn` | {n, plural, one {Expires in # day} other {Expires in # days}} | New | UR-A4 |
| `admin.users.tag.signInBlocked` | Sign-in blocked | New | UR-C6 |
| `admin.users.roleTag.units` | {role} · {n, plural, one {# lab unit} other {# lab units}} | New | UR-A3 |
| `admin.users.roleTag.unit` | {role} · {unit} | New | UR-A3 |
| `admin.users.roleTag.off` | {role} (off) | New | UR-A3, UR-D6 |
| `admin.users.roleTag.more` | +{n} | New | UR-A3 |
| `admin.users.search.placeholder` | Search by name or login | New | Replaces `unifiedSystemUser.browser.search.placeholder` |
| `admin.users.filter.role` | Role | New | Toolbar |
| `admin.users.filter.labUnit` | Lab unit | New | Toolbar |
| `admin.users.filter.signIn` | Sign-in | New | Toolbar |
| `admin.users.filter.signIn.any` | Any | New | |
| `admin.users.filter.signIn.expired` | Password expired | New | |
| `admin.users.filter.signIn.expiring` | Expires within 30 days | New | |
| `admin.users.filter.signIn.blocked` | Sign-in blocked | New | |
| `admin.users.export` | Export | New | Toolbar, batch bar |
| `admin.users.export.selected` | Export selected | New | Batch bar |
| `admin.users.add` | Add user | New | Primary button (`admin.common.add` with "user" is avoided: word order differs in French) |
| `admin.users.new` | New user | New | UR-B3 |
| `admin.users.empty` | No users match: {filters}. | New | UR-A16; also used by Roles (UR-G6) with `admin.roles.empty` |
| `admin.roles.empty` | No roles match: {filters}. | New | UR-G6 |
| `admin.common.notFound` | That item wasn't found. | Reuse (Admin Redesign) | UR-B12, UR-G6 |
| `admin.users.batch.setExpiry` | Set password expiry | New | UR-A14 |
| `admin.users.batch.skipped` | {n, plural, one {# user was not changed} other {# users were not changed}}: {names}. | New | UR-A14 |
| `admin.users.section.account` | Account | New | Section heading, jump link |
| `admin.users.section.signIn` | Sign-in | New | |
| `admin.users.section.roles` | Roles | New | |
| `admin.users.loginName.taken` | This login name is already used by {name}. | New | UR-B7 |
| `admin.users.loginName.help` | They sign in with the new name from their next sign-in. | New | UR-B7 |
| `admin.users.builtInAdmin` | This is the built-in administrator account. | New | UR-B8, UR-F2 |
| `admin.users.name.invalid` | Use letters, spaces, apostrophes, hyphens and full stops only. | New | UR-B6 |
| `admin.users.loginName.invalid` | Use letters, digits and . _ - @ only. | New | UR-B7 |
| `admin.users.saved` | Saved user {name}. | New | UR-B11 |
| `admin.users.saved.rolesNextSignIn` | {firstName} gets these changes the next time they sign in. | New | UR-D10 |
| `admin.users.password.temporary` | Temporary password | New | UR-C1 |
| `login.login.repeat.password` | Repeat Password | Reuse | UR-C1 |
| `admin.users.password.rules` | Password rules | New | Checklist heading; the rule texts come from the server (N-UR-4) |
| `admin.users.password.keep` | Keep current password | New | UR-C2 |
| `admin.users.password.mustChange` | {firstName} will be asked to choose a new password the first time they sign in. | New | UR-C3 |
| `admin.users.expiry.pastWarning` | {firstName} can't sign in after this date until a new password is set. | New | UR-C4 |
| `login.timeout` | User Time Out (minutes) | Reuse | Field label |
| `admin.users.timeout.help` | Signed out after this many minutes without activity. | New | UR-C5; replaces `login.timeout.placeholder` |
| `admin.users.signInBlocked.body` | Sign-in is blocked for this account (set in an earlier version of OpenELIS). | New | UR-C6 |
| `admin.users.signInBlocked.allow` | Allow sign-in | New | UR-C6 |
| `admin.users.sso` | {firstName} signs in through {provider}. | New | UR-C7 |
| `admin.users.roles.wholeLab` | Whole-lab roles | New | UR-D1; replaces `systemuserrole.roles.global` here |
| `admin.users.roles.wholeLab.help` | Apply everywhere in the lab. | New | |
| `admin.users.roles.labUnit` | Lab unit roles | Reuse `systemuserrole.roles.labunit` | UR-D1 |
| `admin.users.roles.labUnit.help` | Apply only in the lab units you choose. | New | |
| `admin.users.roles.addUnit` | Add lab unit | New | UR-D4; replaces `systemuserrole.newpermissions` |
| `admin.users.roles.allInRow` | All | Reuse `common.all` | UR-D3 |
| `common.remove` | Remove | Reuse | UR-D3 |
| `admin.users.roles.allLabUnits` | All lab units | New | Picker option; replaces the literal "All Lab Units" |
| `systemuserrole.allLabUnits.confirm.title`, `.confirm.body`, `.confirm.primary`, `.confirm.noPermissions`, `.exclusive.error`, `.exclusive.info` | (as shipped in OGC-1231) | Reuse; add French | UR-D5 |
| `admin.users.roles.removeAllFirst` | Remove All lab units first to choose single lab units. | New | UR-D5 |
| `admin.users.roles.cellLabel` | {role} in {unit} | New | UR-K4 accessible name |
| `admin.users.copyFrom` | Copy roles from | New | UR-D7; replaces `systemuserrole.copypermissions` (misspelt "Permisions") |
| `admin.users.copied` | Copied roles from {name}. Review them, then Save. | New | UR-D7 |
| `admin.users.copied.skipped` | Not copied: {roles}. | New | UR-D7 (switched-off roles, or roles you may not give) |
| `admin.users.allows` | What these roles allow | New | UR-D9 |
| `admin.users.allows.everywhere` | Everywhere | New | UR-D9 |
| `admin.users.allows.everything` | Everything. | New | UR-D9 |
| `admin.users.globalAdmin.help` | Can do everything, including future additions. | New | UR-D2 |
| `admin.users.off.title` | Switch off {name}? | New | UR-E2 |
| `admin.users.off.body` | They can no longer sign in. Their roles, password and history are kept, and switching them on again restores everything. | New | UR-E2 |
| `admin.users.off.confirm` | Switch off | New | UR-E2 |
| `admin.users.on.toast` | {name} switched on. | New | UR-E4 |
| `admin.users.on.expired` | Their password expired on {date}; set a new one before they can sign in. | New | UR-E4 |
| `admin.users.self.off` | You can't switch off your own account. | New | UR-F1 |
| `admin.users.lastAdmin` | At least one Global Administrator must be able to sign in. | New | UR-F3 |
| `admin.users.selfExpiry` | You can't set a past expiry date on your own account. | New | UR-F6 |
| `admin.users.selfDemote` | You will lose access to Users when you save. | New | UR-F4 marking sentence |
| `admin.users.onlyGlobalAdmin` | Only a Global Administrator can change this. | New | UR-F5 |
| `admin.roles.page.description` | A role is a set of things a person may do. Give roles to people on the {link}. | New | UR-G1; `{link}` is `admin.roles.page.usersLink` |
| `admin.roles.page.usersLink` | Users page | New | |
| `admin.roles.column.role` | Role | New | |
| `admin.roles.column.appliesTo` | Applies to | New | Column, field, filter |
| `admin.roles.appliesTo.lab` | Whole lab | New | |
| `admin.roles.appliesTo.unit` | Per lab unit | New | |
| `admin.roles.column.basedOn` | Based on | New | Column, field |
| `admin.roles.column.people` | People | New | |
| `admin.roles.column.source` | Source | New | |
| `admin.roles.source.shipped` | Shipped | New | |
| `admin.roles.source.custom` | Custom | New | |
| `admin.roles.add` | Add role | New | |
| `admin.roles.addBasedOn` | Add role based on {role} | New | UR-I1, UR-I5 |
| `admin.roles.duplicate` | Duplicate | New | UR-G2 |
| `admin.roles.copyOf` | Copy of {role} | New | UR-I6 |
| `admin.roles.copyNote` | A copy does not change when {role} is updated by OpenELIS. Use Based on to keep in step. | New | UR-I6 |
| `common.description` | Description | Reuse; add French | |
| `admin.roles.section.details` | Details | New | |
| `admin.roles.section.privileges` | Privileges | New | |
| `admin.roles.section.people` | People with this role | New | |
| `admin.roles.appliesTo.locked` | {n, plural, one {Held by # person} other {Held by # people}}. Remove it from them to change where it applies. | New | UR-H3 |
| `admin.roles.privileges.search` | Search privileges | New | UR-H4 |
| `admin.roles.privileges.show` | Show | New | |
| `admin.roles.privileges.grantedOnly` | Granted only | New | |
| `admin.roles.privileges.groupCount` | {granted} of {total} | New | |
| `admin.roles.privileges.from` | from {role} | New | UR-H5 |
| `admin.roles.privileges.summary` | {n} privileges: {own} added here, {inherited} from {role}. | New | UR-H5 (plural forms in French) |
| `admin.roles.people.seeAll` | See all {n} in Users | New | UR-H7 |
| `admin.roles.review.title` | Save changes to {role}? | New | UR-H8 |
| `admin.roles.review.added` | Added | New | |
| `admin.roles.review.removed` | Removed | New | |
| `admin.roles.review.reach` | {n, plural, one {# person gets} other {# people get}} these changes the next time they sign in. | New | UR-H8 |
| `admin.roles.review.confirm` | Save changes | New | |
| `admin.roles.basic.note` | Every role has these; without them OpenELIS cannot show its menus. | New | UR-I4 |
| `admin.roles.saved` | Saved role {name}. | New | UR-H9 |
| `admin.roles.shipped.note` | Shipped roles are kept up to date by OpenELIS updates. To change what this role allows, duplicate it, or add a role based on it. | New | UR-I1 |
| `admin.roles.globalAdmin.note` | Global Administrator can do everything in OpenELIS, including anything added by future updates. | New | UR-I2 |
| `admin.roles.off.title` | Switch off {role}? | New | UR-I7 |
| `admin.roles.off.body` | {n, plural, one {# person holds it} other {# people hold it}}. While it is off it gives them nothing and can't be given to anyone. Their assignments are kept. | New | UR-I7 |
| `admin.roles.off.children` | {k, plural, one {# role is based on it and loses} other {# roles are based on it and lose}} what they get from it: {names}. | New | UR-I7 |
| `admin.role.{displayKey}.name`, `admin.role.{displayKey}.description` | One pair per shipped role | New | UR-K2, N-UR-6 |
| `admin.privilege.{code}` | One per privilege (the catalogue's descriptions, edited to plain language, for example `result:enter` "Enter test results") | New | UR-K2, N-UR-6 |
| `admin.privilegeGroup.{id}` | Basic access; Orders, samples and patients; Results; Quality; Reports; Storage and inventory; Test catalog and reference data; Administration; Other | New | Appendix A |

Retired with the old page (after checking nothing else uses them, Constitution X): `user.select.instruction`, `systemuserrole.instruction.1` to `.5`, `systemuserrole.copypermissions`, `systemuserrole.copypermissions.placeholder`, `systemuserrole.newpermissions`, `systemuserrole.rmpermissions`, `systemuserrole.apply`, `unifiedSystemUser.browser.*`, `unifiedSystemUser.add.user`, `unifiedSystemUser.edit.user`, `unifiedSystemUser.select`, `login.timeout.placeholder`.

---

## Dependencies

| ID | What | Needed by |
|---|---|---|
| N-UR-1 | **Users list endpoint** that applies search (accent-insensitive), role, lab unit, sign-in state and status on the server before paging, sorts, returns the filtered total and, per user, their roles with where. Also serves Export (all matching rows) | UR-A3, UR-A6 to UR-A15 |
| N-UR-2 | **Switch off / on endpoints** (single and batch) that change only `system_user.is_active`, refuse self and anything that breaks UR-F3, and return per-user results; confirm nothing re-creates or re-enables `admin` at startup (`CreateAdminUserTask`); **set password expiry** batch with the UR-F3 and UR-F6 limits. Retire `POST /rest/DeleteUnifiedSystemUser`. Fix the shared static `ID` field (UR-X13) | UR-A14, §E, §F |
| N-UR-3 | **Field errors** from `POST /rest/UnifiedSystemUser`: a non-2xx status with a list of `{field, messageKey, args}`; a **login name check** (`GET` returning whether a name is free and, if not, who holds it); a version check on save returning a conflict with who and when (AS-26); the UR-F3 and UR-F6 limits on expiry; confirm the length limits for names and login | UR-B5 to UR-B10 |
| N-UR-4 | **Password rules read**: the active policy's rules from `PasswordValidationFactory` as translation keys plus machine-checkable definitions (length, character classes), so the browser checks them. No endpoint receives a candidate password except the Save request, which validates again | UR-C1, UR-C2 |
| N-UR-5 | **Must change at next sign-in**: a flag on the sign-in record, set when an admin sets or replaces a password, and a sign-in flow that sends the person to the existing change-password page before anything else | UR-C3 |
| N-UR-6 | **Translated role and privilege labels**: a key per shipped role (`system_role.display_key` already exists on `develop`; role-name keys ship with slice 2) and per privilege, the display-group mapping of Appendix A in code, and a test that fails when a catalogue category has no group | UR-H4, UR-K2, Appendix A |
| N-UR-7 | **Switched-off roles grant nothing**: confirm, or make, #3443's sign-in resolution skip inactive roles and inactive parents; a user save refuses only **newly added** inactive roles and keeps ones already held | UR-H6, UR-I7 |
| N-UR-8 | **Role administration endpoints** beyond #3443: list with people count, source and Based on; `PUT /rest/roles/{id}` for name, description, Applies to (only with no holders) and Based on (no cycles, same scope); switch off and on; holders read; refusal of every edit to a role whose `editable` is false (seed every shipped role `editable = false`); role names unique ignoring case and accents; Global Administrator refused as a Based on parent (its "everything" would pass down); Basic access added to every role; a version check on save (AS-26) | §G, §H, §I |
| N-UR-9 | **History coverage**: audit rows for `system_user`, `login_user` (without the password), `system_user_role`, `user_lab_unit_roles`, `system_role` and `system_role_privilege`, readable by the shared History panel; release changesets that change shipped roles' privileges record the release as the actor | UR-J1, UR-J2 |
| N-UR-10 | **Export**: produced by the server from N-UR-1, or by the client paging through it; engineering's choice, but the file matches UR-A15 | UR-A15 |
| N-UR-11 | **Access gate**: the Users route, its sidebar entry and its endpoints open to holders of the user-management privilege (User Account Administrator) as well as Global Administrator; Roles to Global Administrator only, so `role:manage` is removed from User Account Administrator (reverting #3443 changeset 012-004g, keeping `role:view`); UR-F5's limits enforced on the server. Because #3443 alone lets a User Account Administrator save Global Administrator onto any account, the server half of UR-F5 must merge with #3443 or before it | Access, UR-F5 |
| N-UR-12 | **Legacy removal**: unmap the JSP `UnifiedSystemUser*` controllers and their Legacy Admin entries | UR-X15 |

---

## Decisions

Proposed for the decision log (ledger on `skill/consolidation-2026-10`; numbering follows the Admin Redesign block D-190 to D-202).

| ID | Decision | Why | Applies to | Scope |
|---|---|---|---|---|
| D-203 | People and roles are managed in **Users and Roles** (Users · Roles). Roles are given to people only on Users. Shipped roles are read-only; labs adapt them by adding a role **based on** one (inherits its future updates) or a **duplicate** (a frozen copy). Once #3443 lands, D-006 is amended: a role is a set of privileges from the shipped catalogue; specs still never invent privilege names | Upgrades keep fixing shipped roles (several #3443 review commits changed their privileges); an edited shipped role would silently stop receiving them | users, roles, any feature that adds privileges | GLOBAL |
| D-204 | **User Account Administrator** can open Users and manage accounts, but cannot give or remove any role with Administration privileges, or change anyone who holds one. Roles is Global Administrator only (reverses #3443 changeset 012-004g). Amends AF-17 for these two pages | The role exists for this and cannot reach the page; #3443 as written makes it a full administrator through role authoring | Users and Roles | FEATURE |
| D-205 | Switching a user off changes one state and keeps their sign-in, password and roles; admins no longer set Locked or Disabled, and accounts left with them show **Sign-in blocked** with **Allow sign-in** | Three manual switches had one effect, and the list's Deactivate destroyed data (D-002) | Users | FEATURE |
| D-206 | Privileges are shown by plain-language translated labels in a fixed set of display groups, with the code as secondary text | Raw `patient:view` codes and 40 storage categories are unreadable to a lab administrator and untranslatable | any screen that shows privileges | GLOBAL |

---
## Open Questions

Each has a working answer that this FRS and the preview already use, so review can proceed; a different answer changes the named requirements only.

| # | Question | Working answer | Changes |
|---|---|---|---|
| Q-1 | Should shipped roles be read-only? | Yes (D-203). #3443 as it stands lets an admin edit any role but Global Administrator | UR-I1, N-UR-8 |
| Q-2 | Who may author roles? #3443 (changeset 012-004g) deliberately gives `role:manage` to User Account Administrator, which makes it a full administrator. | Global Administrator only, and User Account Administrators limited by UR-F5. Needs agreement with the #3443 author before merge | UR-F5, Access, D-204, N-UR-11 |
| Q-3 | What should a new password's expiry default to? | One year from today. Alternative: a Configuration setting `passwordExpiryDays` (Admin Redesign §11) | UR-B2, UR-C4 |
| Q-4 | With single sign-on on, are OpenELIS passwords unused for everyone, or can local and single sign-on accounts mix? | Unused for everyone: hide password fields (UR-C7). Engineering to confirm how SAML and OAuth sign-ins map to `login_user` | UR-C7 |
| Q-5 | Should the server grant **Basic access** to every signed-in user instead of to every role? | Closed in review: every role carries it, ticked and disabled (UR-I4, N-UR-8). If #3443 later grants it to everyone, the group can be hidden from the editor | UR-I4, Appendix A |
| Q-6 | #3443's spec says "All lab units" and single lab units add together; OGC-1231 (on `develop`) refuses mixing them. Which wins once #3443 lands? | OGC-1231's rule stays until #3443's resolution is confirmed to handle the mix | UR-D5 |
| Q-7 | Do custom role names need a translation per language? | No: shown as typed. Admins naming roles for a bilingual lab can write both ("Réception senior / Senior Reception") | UR-G5 |
| Q-8 | Should a user who orders tests (a clinician with an account) be linked to their Provider record, as `user-management.md` v1.0 FR-UM-23 to 25 proposed? | Not here. The Providers audit (O-09, fact 4) found no link between providers, users and organizations; decide that model once, then add a section | Deferred |

---

## Acceptance Criteria

1. The sidebar shows **Users and Roles** with **Users** and **Roles** under Organization; the breadcrumbs read `Home / Admin Management / Users and Roles / Users` (and `/ Roles`); `userEdit?ID=12-14` opens Users with user 12 open, and `userEdit?ID=0` opens Add user.
2. With 60 users of whom 40 are active, Status = Active shows "1 to 25 of 40" and page 2 shows the remaining 15 active users; no inactive user appears on any page.
3. Role = Validation with Lab unit = Microbiology lists exactly the active users who hold Validation in Microbiology or in All lab units, and the count says "Showing {n} of 40".
4. Every row shows its roles as tags; a user with Validation in Hematology, Chemistry and Microbiology shows "Validation · 3 lab units" with the three units in the tooltip.
5. Switching Marie Kouassi off asks first; afterwards her sign-in record, password, whole-lab roles and lab-unit roles are byte-for-byte unchanged in the database, she cannot sign in, and switching her on lets her sign in with her old password and the same roles.
6. The signed-in admin's own switch is disabled. With `admin` and one other Global Administrator who can sign in, `admin` can be switched off; once it is, the other's switch and Global Administrator checkbox are disabled, and setting their password expiry to yesterday is refused.
7. Saving first name "Hélène", last name "N'Guessan-Kouamé" succeeds and reads back unchanged.
8. Saving a login name already in use shows "This login name is already used by {name}." on the Login name field and keeps every other entry; the same for a password that breaks the site's policy (each unmet rule ticked off in the checklist) and a timeout of 900.
9. On an existing user, no response from any endpoint this page calls contains a password, a hash, or a placeholder for one.
10. "Copy roles from" Joseph Wanpis on a new, otherwise empty user fills the role grid and saves nothing; editing a cell and then saving with the other fields filled creates the user with the edited roles.
11. Ticking **All** in a lab unit row ticks every lab-unit role column, including a custom lab-unit role created on Roles that day.
12. A User Account Administrator sees only Users under Admin; cannot tick Global Administrator, User Account Administrator or a custom role with any Administration privilege; sees the row of anyone holding such a role read-only; and gets a refusal from the server when saving any of these directly. `POST /rest/roles` as a User Account Administrator is refused.
13. A Global Administrator who holds no other administration role removing Global Administrator from themselves sees the red marking and saves only after typing their login name; one who also holds User Account Administrator sees no marking.
14. The Roles list shows every active role with Applies to, Based on, People and Source; People for Reception matches Users filtered by Role = Reception.
15. Opening Reception shows its privileges read-only in plain language with codes, the shipped note, and no editable field; `PUT /rest/roles/{Reception}/privileges` is refused by the server.
16. **Add role based on Reception**, named "Senior Reception", with "Edit patient details" added, saves; its summary reads "{n} privileges: 1 added here, {n-1} from Reception"; after a release adds a privilege to Reception, Senior Reception shows it as "from Reception" without anyone editing it.
17. **Duplicate** Reception creates "Copy of Reception" with all of Reception's privileges as its own and no Based on; removing one privilege and saving works.
18. On a custom role held by 14 people, adding a privilege shows the summary above Save and saves without a dialog; removing one opens the confirmation listing it and "14 people get these changes the next time they sign in", and Cancel leaves the role unchanged.
19. Switching off Senior Reception, held by 3 people, asks first; a holder signing in afterwards does not have its privileges and still shows "Senior Reception (off)" on their row; switching it back on restores them at their next sign-in.
20. Global Administrator's row has no Duplicate, its switch is disabled, and its Privileges section shows the "everything" sentence.
21. A user's History lists a role added in Hematology, the password replaced (with no value), and a switch-off, each with who and when; a role's History lists each privilege added or removed.
22. Export with Role = Validation downloads a CSV whose rows match the filtered list and whose first line gives the date, time and filters.
23. With the interface in French, no English text remains on either page, including the six OGC-1231 messages and the privilege labels.
24. Every requirement in the admin standard that applies to a type B list holds on both pages (Admin Redesign AS-AC-1 to AS-AC-7).

---

## Out of Scope

- Creating, renaming or removing privileges. The catalogue ships with OpenELIS (#3443).
- Configuring the site's password policy, account lockout after failed sign-ins, or single sign-on itself.
- Who is signed in now, signing a person out remotely, and sign-in history.
- Roles that expire on a date, or roles given for a time window.
- Giving a whole-lab role to a single lab unit.

## Deferred

| Item | Why it waits |
|---|---|
| **Import users from a file** (go-live bulk creation, following the Locations & Organizations import pattern, AS-33) | Valuable at go-live but needs password delivery decided (temporary passwords in a file are a risk). Copy roles from plus batch actions cover the next release |
| **Provider link for ordering clinicians** (Q-8) | Depends on the provider, user and organization model decision from the Providers audit |
| **"Last signed in" column** and a "not signed in for 90 days" filter | Needs sign-in times stored per user; useful for access review |
| **Email address on a user** and password reset by email | No email on `system_user` today; needs the notification channels from the Notifications redesign |
| **Message a user** from their row | Belongs with the Notify Users redesign (register O-04) |

---

## Register update (Admin Redesign FRS §9)

| Row | Change |
|---|---|
| O-03 | Organization › Users and Roles › Users · `userManagement` · B · Redesign · **this FRS** (supersedes `user-management.md` v1.0) · §10 adds UR-X2 as CRITICAL beside L-01 |
| O-11 | Organization › Users and Roles › Roles · `roleManagement` · B · Planned (needs PR #3443) · **this FRS** (supersedes the UI of `rbac-revamp-prd.md` and the two #3443 screens) |
| §3.1 | The Organization section lists Users and Roles as a group with two children in the slot of Users |

---

## Appendix A: Privilege display groups

The Roles editor and "What these roles allow" show privileges in these groups, in this order. #3443 stores about 40 categories (including `microbiology`, seeded by SQL); the mapping below covers every category in its seed. A category not in this table shows under **Other**, and N-UR-6's test fails so it gets a home.

| Group (`admin.privilegeGroup.*`) | Privileges or #3443 categories |
|---|---|
| **Basic access** (`basic`): "Needed to sign in and use any screen" (always granted, UR-I4) | the privileges `role:view`, `system_user:view`, `user_role:view`, `site_info:view` / `siteinfo:view`, `catalogue:view`, `sample_status:view` (assigned by privilege, ahead of their categories) |
| **Orders, samples and patients** (`orders`) | `orders`, `order`, `patients`, `sample_requester`, `referral`, `shipment`, `notebook` |
| **Results** (`results`) | `results` (including pathology sign-off), `analyzer`, `testcalc`, `microbiology`, and the privilege `esig:use` |
| **Quality** (`quality`) | `nce`, `eqa`, `alert`, `audit`, `distribution_list` |
| **Reports** (`reports`) | `reports`, `report`, `delivery` |
| **Storage and inventory** (`storage`) | `storage`, `coldstorage`, `inventory` |
| **Test catalog and reference data** (`catalog`) | `test`, `panel`, `analyte`, `method`, `sample_type`, `dictionary`, `program`, `provider`, `organization`, `calendar` |
| **Administration** (`admin`) | `user`, `role`, `system_user`, `user_role` (their manage privileges; the view ones are Basic access), `system`, `branding`, `localization`, `notification`, `extconnection`, `barcode`. UR-F5 treats any privilege in this group as administrator power |
| **Other** (`other`) | anything unmapped |

Within a group, privileges are ordered view before change ("View orders", "Create orders", "Edit orders").

Categories added by Result Delivery v0.2 (not in the #3443 seed): `delivery` (`delivery:view`, `delivery:resend`, `delivery:view_password`) shows under Reports; `distribution_list` (`distribution_list:manage`) shows under Quality; the singular `order` (`order:notify_result`) shows under Orders, samples and patients beside `orders`. `report:send` already falls under Reports through `report`. N-UR-6's test covers these categories too.
