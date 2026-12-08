# Admin audit: Integrations, Notifications and System

Code: `develop` at df503f65 (2026-10-11). Standard: `admin-redesign-frs.md` Part B (§7, §8) and register rows A-01 to A-09, X-07. Paths below are relative to `frontend/src/components/admin/` for React files and `src/main/java/org/openelisglobal/` for Java unless written in full. Nothing was run against a live instance; behaviour is read from code, and anything not traced end to end is marked UNVERIFIED.

## Summary

| Page | Route | Last substantive change | Grade | Size | One-line why |
|---|---|---|---|---|---|
| External Connections | `externalConnections`, `externalConnectionEdit` | None in history (since 2026-05-01); infra only (9332478d 2026-10-09, 9d0d7740 2026-09-24) | NEEDS RETHINK | M | Is really the channel and endpoint registry for email, SMS, WhatsApp; the list lets you add many rows per type, but the code uses whichever one row it finds. Also sends stored passwords to the browser and always reports success |
| FHIR Data Export Status | `dataExportStatus` | af845668 2026-05-12 (#3589, created) | CONSISTENCY PASS | | A sound type F monitor. Raw status enums are shown untranslated, Retry fails silently, and the empty state sends the admin to `common.properties` |
| Result Reporting | `resultReportingConfiguration` | None in history; infra only (19676b1b 2026-09-08) | RETIRE/MERGE | M (if merged) | Three fixed outbound feeds (results, malaria case, malaria surveillance) duplicate the "outbound endpoint" concept of External Connections. URL validation rejects the page's own example, and the feed titles are untranslated |
| Test Notifications | `testNotificationConfigMenu`, `testNotificationConfig` | 51e711b8 2026-05-11 (#3582); filters ae449d25 2026-05-04 | NEEDS RETHINK | L (with Notification Triggers) | A second, older notification engine (result-ready, Email/SMS) next to Notification Triggers: separate templates, no send log, a "someAddress" placeholder, and global templates edited from a per-test page |
| Notification Triggers (Triggers, Templates, Sent) | `notificationTriggerConfig` | be3cd7a0 2026-08-21 (#3946, arrived in a SILNAS demo sync) | NEEDS RETHINK (formally RECENT by date) | L (with Test Notifications) | Not in the sidebar, three Tabs plus nested Tabs. Only 2 of 5 event templates are editable, 3 events show raw codes, the per-lab-unit override is a "coming soon" stub, and its help text is wrong about channel templates |
| Batch Test Reassignment | `batchTestReassignment` | 21217208 2026-09-14 (OGC-1187 null-id fix, not a rework) | CONSISTENCY PASS | | Works as a type D tool. Hard-coded English strings; success says "User Information Added Succesfully."; bulk cancel of analyses is neither marked nor typed-confirmed |
| Search Index | `SearchIndexManagement` | None (68cd72a6 2026-07-17 is TS migration only) | CONSISTENCY PASS | | One button. Runs a blocking GET that rebuilds the whole index; no duration, last run or progress |
| Logging | `loggingManagement` | 688b488e 2026-05-21 (#3631, live log stream) | CONSISTENCY PASS | | Useful. Shows a success toast whatever happens, does not read back the current level, and the French "On" label is "Le" |
| Database Cleaning | `DatabaseCleaning` | 2472856e 2026-08-12 (breadcrumb only, 9 lines) | CONSISTENCY PASS | | Correctly gated to training installations; needs AS-29/AS-30 typed confirmation |
| Stuck analyzer events | `stuckAnalyzerEvents` | 9d0d7740 2026-09-24 (created; panel 5572716e 2026-10-06) | RETIRE/MERGE (formally RECENT) | | Same `ImportIssuesPanel` as `/AnalyzerResults?view=import-issues`. The X-07 premise is false: the main menu has **no** Import Issues entry on develop, so one must be added before this admin entry goes |
| Legacy Admin link | `/api/OpenELIS-Global/MasterListsPage` (JSP) | No change to the menu content since 2026-05-01 | RETIRE/MERGE | S | Every entry it lists on a standard install has a React page; four entries are dead; the JSP pages are a second write path that bypasses the React rules |

---

## Cross-cutting finding 1: notifications are four pages and two engines

What a lab admin must touch today to make "email the requesting doctor when a result is validated" or "email the CoC contact when a sample is subcontracted" work:

| Concern | Where it lives on develop | Evidence |
|---|---|---|
| SMTP host, port, username, password | External Connections, row with Programmed Connection `SMTP_SERVER` | `notification/service/sender/EmailNotificationSender.java:51-52` reads it live via `getMatch("programmedConnection", SMTP_SERVER)` |
| Sender and BCC address | Application Properties, server file (`org.openelisglobal.mail.from`, `.mail.bcc`); read-only in Configuration until CF-33 | `EmailNotificationSender.java:27-28,69-70`; `volume/properties/common.properties:120-121` |
| SMS gateway | External Connections (`BMP_SMS_SERVER` or `SMPP_SERVER`) plus Application Properties `org.openelisglobal.notification.bmp.provider` and `...twilio.from` | `common/util/DefaultConfigurationProperties.java:448-453`; `notification/service/sender/BMPSMSNotificationSender.java:34`; `common.properties:138,141` |
| WhatsApp gateway | External Connections (`WHATSAPP_SERVER`) | `notification/valueholder/NotificationChannel.java:12`; `DefaultConfigurationProperties.java:454-455` |
| Result-ready notifications (per test, Patient/Provider x Email/SMS) and their three template tiers | Test Notifications | tables `test_notification_config`, `notification_config_option`, `notification_payload_template` (type `TEST_RESULT`) |
| Event notifications (Referral out, Subcontract dispatched, Referral rejected, Referral nudge, Sample resampled; Email/WhatsApp; Ordering provider / Submitting user / CoC contact) | Notification Triggers › Triggers | tables `notification_trigger_config`, `notification_trigger_channel`, `notification_trigger_recipient`; seeded by `liquibase/3.5.x.x/043, 044, 050, 056, 058` |
| Event templates | Notification Triggers › Templates (2 of 5 only) | `notification/service/DefaultPayloadTemplates.java` `DEFAULTS` holds REFERRAL_OUT and SUBCONTRACT_DISPATCHED; `controller/rest/NotificationTriggerConfigRestController.java:182-190` lists only types with a default, `:91-93` refuses the rest |
| What was sent, resend | Notification Triggers › Sent Messages, **trigger dispatches only** | `notification_log` is written by `NotificationLogEventListener` from `NotificationFiredEvent`, which only `NotificationTriggerDispatcher` publishes; `TestNotificationServiceImpl` never logs (its failures go to the server log only, `:209-213`, `:231-235`) |

The two engines were kept apart on purpose (`NotificationChannel.java` javadoc: "Intentionally separate from NotificationMethod (EMAIL/SMS) so the per-test results path and the trigger-config path can evolve independently"). As a result the per-test path has SMS but no WhatsApp, the trigger path has WhatsApp but no SMS, and only one of them has a log.

The gallery adds a third and a fourth model, neither built:
- `designs/notifications/notification-admin.jsx` with `email-notification-integration.md` v1.2 and `textit-sms-integration.md` v1.2 (OGC-435/436/437/439): an "Administration › Notifications" group with SMS Connection, Email Connection, combined Test Triggers (value-conditioned rules per test and channel), Message Templates per recipient type, Retry Policy and Delivery Log per channel. There is no TextIt sender on develop (`notification/service/sender/` has BMP, SMPP, Email, WhatsApp, Client). Its per-test rule model is a richer version of **Test Notifications**, not of Notification Triggers. The register row A-05 names `notifications/notification-admin.jsx` as the governing spec for Notification Triggers, which looks like the wrong spec; it fits A-04 better.
- `designs/notifications/referral-out-notification.md` (X-01) describes the "Combined Triggers Page" that develop has, but with an `LH_COMPLETED` row that does not exist on develop and a per-lab-unit override (FR-06) that develop only stubs (`notificationTriggerConfig/tabs/TriggersTab.jsx:398-418`).
- `designs/admin-config/test-notification.html` (admin MVP B-3): an inline matrix with batch apply, a system-default template banner, inline per-test expansion with per-channel override tiles and a BCC field. Develop has none of the inline parts, and the `additionalContacts` (BCC) column exists in the model but has no field (`notification/valueholder/NotificationConfigOption.java:80-82`).

**Recommendation.** Treat Test Notifications and Notification Triggers as one redesign, "Notifications", under Automation, with sidebar children:
1. **Channels** (type C or B): Email, SMS, WhatsApp, each with the connection (moved out of External Connections), the sender address (moved out of Application Properties), secrets per AS-31 and a "Send test message" action.
2. **Rules** (type B): one list of every event, with "Result validated" (today's Test Notifications) as one event whose row opens a per-test matrix, and the five trigger events as other rows. Each row has channels, recipients and Active.
3. **Templates** (type B): every event type, including the three TEST_RESULT tiers, with the merge-field toolbar and preview the Templates tab already has.
4. **Sent Messages** (type F): one log for both paths, with Resend.

This needs backend work: the per-test path must write `notification_log`, the three missing trigger templates need defaults or editability, and the channel enums have to be unified or at least shown together. Size **L**.

## Cross-cutting finding 2: outbound endpoints and FHIR are spread over four places

| Concern | Where | Editable in UI? |
|---|---|---|
| SMTP, SMS, WhatsApp, InfoHighway endpoints and credentials | External Connections (`external_connection`, `basic_authentication_data`) | Yes |
| Legacy result feed URLs (results, malaria case, malaria surveillance) with queue size | Result Reporting (`site_information` rows `resultReporting*`, `malaria*`, plus `cron_scheduler`) | Yes, URL and enabled only |
| FHIR store, FHIR subscriber (the remote server that receives pushes), subscriber resources, facility and provider registries, remote order source, Odoo | Application Properties, server file; Configuration Appendix B "Integrations & exchange" marks them all read-only (CF-33) | No (L-10: saves are lost at restart) |
| Health of FHIR pushes | FHIR Data Export Status (monitor over `DataExportTask`) | Monitor only; the empty state tells the admin to edit `org.openelisglobal.fhir.subscriber` in `common.properties` and restart (`en.json:2795`) |
| Replaying chosen samples through FHIR | `POST /rest/fhir/replay` (`dataexchange/fhir/controller/FhirReplayRestController.java:37`, OGC-479, 270e2042 2026-09-23) | No UI anywhere |

Gallery intent: `designs/system/fhir-outbound-push.md` v1.1 puts a "FHIR Outbound Hub" under "Administration › Integrations" with Connection (URL, auth incl. Private Key JWT, Test Connection), Delivery Log and Retry Policy; `designs/system/fhir-publication-settings.jsx` adds per-resource toggles and a DHIS2 URL. **`fhir-publication-settings.jsx` and `fhir-outbound-push.jsx` are byte-identical files** (`cmp` reports no difference), so the manifest's two entries point at one mockup. None of it is built. FHIR Data Export Status covers part of the "Delivery Log" idea per subscriber task, not per resource.

**Recommendation.** One "Integrations" area: **Connections** (type B, one row per endpoint with a type-specific form: FHIR subscriber, legacy result feed, client registry, facility registry, plus the notification channels if they do not move to Notifications), each with "Test connection" and masked secrets; and **Export Status** (type F, today's page plus the replay action). Result Reporting's three feeds become connection rows (this is open question Q-2; the FRS defers it). The blocker is backend: server-file properties cannot be edited until Q-3/N-4 is settled, so this is sequenced after Configuration's persistence work.

---

## A-01 External Connections

1. **Route / label / files.** `/MasterListsPage/externalConnections` and `/MasterListsPage/externalConnectionEdit?ID=` (`Admin.jsx:360-367`). Sidebar "External Connections" (`AdminSideNav.jsx:964-970`, icon `ConnectionSignal` shared with FHIR Data Export Status at `:973`, L-11). Also a dashboard tile (`AdminDashboard.jsx:50-51`). `externalConnections/ExternalConnectionMenu.jsx` 390 lines, `ExternalConnectionAddModify.jsx` 442 lines.
2. **Recency.** No substantive UI change in available history. Infra commits: 19676b1b 2026-09-08 (query cache), 9d0d7740 2026-09-24 (server paging), 9332478d 2026-10-09 (required-field markers).
3. **Holds.** `external_connection` (name and description as `Localization`, `programmedConnection` enum SMPP_SERVER / BMP_SMS_SERVER / INFO_HIGHWAY / SMTP_SERVER / WHATSAPP_SERVER, `activeAuthenticationType` CERTIFICATE / BASIC / NONE, `uri`, `active`) plus `basic_authentication_data` (username, password) and unused `external_connection_contact`, `certificate_authentication_data` (`externalconnections/valueholder/ExternalConnection.java:27-56`). Endpoints: `GET /rest/ExternalConnectionMenu`, `GET /rest/SearchExternalConnectionMenu`, `POST /rest/DeactivateExternalConnection?ID=a,b`, `GET/POST /rest/ExternalConnection`. Actions: list, search, Add, Modify, Deactivate (bulk).
4. **Users.** Implementer at setup (SMTP, SMS, WhatsApp gateway); admin rarely, when a password rotates.
5. **Gaps.**
   - AS-11, AS-16, AS-17: legacy Modify/Deactivate/Add bar (`ExternalConnectionMenu.jsx:218-231`, `ActionPaginationButtonType`) over checkbox-selected rows with whole-row click toggling selection (`:180-201`, `:313-328`); edit and create are a separate page (`ExternalConnectionAddModify.jsx`).
   - AS-2: the title switches between "Add" and "Edit" (`ExternalConnectionAddModify.jsx:223-229`); AF-13: the edit page breadcrumb has no leaf for the record (`:31-38`).
   - AS-10: no Status filter; Active shows as the string "true"/"false" (`ExternalConnectionMenu.jsx:142`).
   - AS-31: the stored password is returned by `GET /rest/ExternalConnection` (no `@JsonIgnore` on `BasicAuthenticationData.password`, `externalconnections/valueholder/BasicAuthenticationData.java:22,48`) and loaded into the `PasswordInput` (`ExternalConnectionAddModify.jsx:137-139,357-362`). No encryption at rest found in the valueholder (UNVERIFIED at DB level).
   - AS-36: raw enum names shown in the list (`ExternalConnectionMenu.jsx:139-141`) and in both selects (`ExternalConnectionAddModify.jsx:280-282,323-325`) although each enum carries a message key (`ExternalConnection.java:28-31,51-56`).
   - AS-9, AS-35: search is not in the URL (`ExternalConnectionMenu.jsx:237-248`). The page renders both `ServerPageArrows` and a Carbon `Pagination` (`:255`, `:338-381`) for a list that rarely exceeds five rows (AS-13).
   - AS-26: `submitCallback` always shows "saved" and navigates away, whatever the server answered (`ExternalConnectionAddModify.jsx:192-205`); the loading flag is inverted (`:207-213` renders the spinner when `loading` is false).
   - AS-1: no description sentence. AS-32: no History.
6. **Functional problems.**
   - The runtime treats each Programmed Connection as a singleton: `getMatch("programmedConnection", ...)` picks one row (`common/util/DefaultConfigurationProperties.java:414-415`, `EmailNotificationSender.java:51-52`), but the UI lets an admin create several SMTP rows and gives no hint which one is used. A second, inactive SMTP row can silently disable email (UNVERIFIED which row `getMatch` returns).
   - Choosing CERTIFICATE auth saves a connection with no certificate: the form only renders fields for BASIC (`ExternalConnectionAddModify.jsx:330`) and never sends certificate data.
   - The SMTP connection is consumed only if Basic auth exists (`DefaultConfigurationProperties.java:419-430`), so an unauthenticated relay never sets `PATIENT_RESULTS_SMTP_ENABLED` for the per-test path (UNVERIFIED end to end).
   - No "Test connection" action; the email and FHIR specs both require one.
   - Contacts exist in the model but the form always sends `[]` (`:182`).
   - The legacy JSP twin `/ExternalConnectionsMenu` still writes the same table (see Legacy Admin).
7. **Grade: NEEDS RETHINK.** The register's consistency pass (AS-11, AS-16) would restyle a page whose model does not match how the code consumes it, and which is the hidden half of every notification channel. It should become either the "Channels" child of Notifications plus an Integrations "Connections" list, or one Connections list with one row per type, a type-specific form, masked secrets and a test action.
8. **Size: M.** Backend work is likely: secret masking, one-per-type enforcement or explicit selection, certificate fields, and a test-connection endpoint.

## A-02 FHIR Data Export Status

1. **Route / label / files.** `/MasterListsPage/dataExportStatus` (`Admin.jsx:115`). Sidebar "FHIR Data Export Status" (`AdminSideNav.jsx:971-977`, shared icon L-11). `DataExportStatus/DataExportStatus.jsx` 414 lines.
2. **Recency.** af845668 2026-05-12 (#3589), created; no change since.
3. **Holds.** Read-only rows per `DataExportTask` (from the `org.itech.fhir.dataexport` library), with endpoint, last status, last success, last attempt, failed/total in the last 24 h and interval, plus an expandable list of the last 20 attempts. Endpoints: `GET /rest/DataExportStatus`, `GET /rest/DataExportStatus/{taskId}/attempts?limit=20`, `POST /rest/DataExportStatus/{taskId}/trigger` (`dataexport/controller/rest/*`, ADMIN). Auto-refresh every 30 s (`:39`, `:208`), manual Refresh and "last refreshed" time (`:395-405`).
4. **Users.** Implementer or support engineer when results are not reaching the national server; occasional.
5. **Gaps.**
   - AS-36: status values are raw enums (`SUCCEEDED`, `FAILED`, `INCOMPLETE`) in the row tag and attempt list (`:246-248`, `:330-337`, `:165`).
   - AS-26 / AS-34: Retry failure is silent; only success refetches (`:191-205`).
   - AS-34: the empty state names a properties key and a restart (`en.json:2795`), which a lab admin cannot do; after CF-33 it should link to the Configuration block.
   - AS-1: no description sentence.
6. **Functional problems.** The subscriber it monitors is configured only in the server file, so the page can show a problem the admin cannot fix in the UI. There is no UI for the FHIR replay endpoint (`POST /rest/fhir/replay`, OGC-479), which belongs here as a type D action. There is no per-resource view, which the gallery `fhir-outbound-push.md` delivery log expects.
7. **Grade: CONSISTENCY PASS** (the register says Conforms; it nearly does). Apply AS-36 to statuses, AS-34 to the empty state, AS-26 to Retry and AS-1. Adding Replay is a small feature on top.

## A-03 Result Reporting

1. **Route / label / files.** `/MasterListsPage/resultReportingConfiguration` (`Admin.jsx:138-141`). Sidebar "Result Reporting Configuration" (`AdminSideNav.jsx:715-721`). `ResultReportingConfiguration/ResultReportingConfiguration.jsx` 270 lines.
2. **Recency.** No substantive UI change in history; 19676b1b 2026-09-08 moved it to the query cache.
3. **Holds.** One block per `ExchangeType` in `common/services/ExchangeConfigurationService.java:57-60`: "Result Reporting", "Malaria Surveillance", "Malaria Case Report". Each has Enabled/Disabled, URL, and queue size (backlog of `report_queue`). Data: `site_information` rows (domain REPORT) and `cron_scheduler` for the scheduled feed. Endpoints: `GET/POST /rest/ResultReportingConfiguration` (ADMIN).
4. **Users.** Implementer once at setup (mostly Haiti and Côte d'Ivoire era deployments); support engineer when the queue grows.
5. **Gaps.**
   - AS-36: "Enabled"/"Disabled" are hard-coded (`:194`, `:201`); feed titles are English strings from Java used as message ids (`:184` with `ExchangeConfigurationService.java:57-60`), so they never translate; the URL warning reuses the organization key `notification.organization.post.internetAddress` "Enter a valid Organization Url." (`:137`); the queue explanation reuses `testnotification.patiententry.info` (`:230`).
   - AS-19: URL validation fires a page notification on every keystroke instead of an inline field error (`:124-151`).
   - AS-24, AS-25: one page-level Save for all three blocks; Cancel only resets local state.
   - AS-1, AS-32: no description, no History.
6. **Functional problems.**
   - The URL pattern `^(https?://)?(www\.)?[\w-]+\.[a-z]{2,}(\.[a-z]{2,})?$` (`:126-127`) rejects ports, paths and IP addresses, including the page's own example `http://192.168.56.101/someSite` (`en.json:5844`). It only warns, so the save still goes through.
   - The schedule hour and minute lists are loaded but never rendered (`:55-60`, `:49-50`), so the malaria surveillance schedule cannot be changed in React. The bean supports username and password (`dataexchange/resultreporting/beans/ReportingConfiguration.java:40-50`) but the React page never shows them. The legacy JSP's connection test (`connectionTestIdentifier`) was not carried over.
   - It is a second outbound-endpoint registry next to External Connections (cross-cutting finding 2).
7. **Grade: RETIRE/MERGE** into an Integrations "Connections" list (each feed becomes a connection row with URL, credentials, schedule, queue size and test). If the product owner keeps Q-2 out of this programme, the fallback is a CONSISTENCY PASS on AS-36, AS-19, AS-24/25 and a fix to the URL rule.
8. **Size if merged: M.** Backend work is needed to expose the feeds as connection records and to add a test action.

## A-04 Test Notifications

1. **Route / label / files.** `/MasterListsPage/testNotificationConfigMenu` and `/MasterListsPage/testNotificationConfig?testId=` (`Admin.jsx:342-349`). Sidebar "Test Notification Configuration" (`AdminSideNav.jsx:900-905`). `testNotificationConfigMenu/TestNotificationConfigMenu.jsx` 579 lines, `TestNotificationConfigEdit.jsx` 772 lines.
2. **Recency.** 51e711b8 2026-05-11 (#3582, edit page fixes); ae449d25 2026-05-04 (#3547, search and sample-type filter). 19676b1b and c6c6d612 are infra or dead-code removal.
3. **Holds.** For every test: four switches, Patient Email, Patient SMS, Provider Email, Provider SMS (`notification_config_option.active`), a test default template, four per-channel templates, and the global "system default" TEST_RESULT template (`notification_payload_template`). Endpoints: `GET/POST /rest/TestNotificationConfigMenu` (posts the whole list), `GET/POST /rest/TestNotificationConfig`, `GET /rest/test-list`, `GET /rest/user-sample-types`, `GET /rest/sample-type-tests`.
4. **Users.** Implementer at setup; admin occasionally when a programme starts or stops notifying patients.
5. **Gaps.**
   - AS-16: the gear button opens a separate edit page (`TestNotificationConfigMenu.jsx:161-163,284-296`).
   - AS-24: two Save/Exit pairs on the list, top and bottom (`:324-337`, `:557-570`); AS-27: the list collects checkbox changes across pages and saves them all at once (`:176-185`).
   - AS-36: the Test ID column shows the database id (`:425-428`); the Edit column header borrows `banner.menu.patientEdit` (`:463`). Every save toast in this page (and in Notification Triggers and Batch Test Reassignment) uses `notification.user.post.save.success`, "User Information Added Succesfully." (`en.json:4969`; `TestNotificationConfigMenu.jsx:194`, `TestNotificationConfigEdit.jsx:243`). On the edit page "Edit" is hard-coded (`TestNotificationConfigEdit.jsx:423`), and the heading passes the test name as a message id (`:282`), so the name renders through the missing-key fallback.
   - AS-4: four tertiary buttons switch which channel template is shown (`TestNotificationConfigEdit.jsx:583-625`).
   - AS-20: the system default template, which applies to every test, is edited on each test's page behind an "Edit" toggle (`:405-480`).
   - AS-9 / AS-35: search and filter are not in the URL (`TestNotificationConfigMenu.jsx:71-73`). AS-1, AS-32 missing.
6. **Functional problems.**
   - The result link in every per-test notification is the literal `"someAddress"` (`notification/service/TestNotificationServiceImpl.java:203-206`, `:225-228`, both with `// TODO figure out where to store address`); multi-select results send an empty result (`:129-130`).
   - Sends are not logged and not retried (`:209-213`, `:231-235`), so Sent Messages never shows them.
   - Ticking Patient SMS when no SMS connection exists gives no warning (channel readiness lives on External Connections).
   - `additionalContacts` (BCC) is in the model (`NotificationConfigOption.java:80-82`) but has no field; the gallery B-3 mockup has one.
   - The gallery B-3 design (inline matrix, batch apply, templates banner, inline override tiles) is not built.
   - The legacy JSP twin `/TestNotificationConfigMenu` still writes the same tables.
7. **Grade: NEEDS RETHINK**, together with Notification Triggers (cross-cutting finding 1). A consistency pass that only turns the edit page into an open row would keep two notification engines, two template editors and no log.
8. **Size: L** for the combined Notifications redesign; backend work is certain (logging, address, unified templates).

## A-05 Notification Triggers (Triggers, Templates, Sent Messages)

1. **Route / label / files.** `/MasterListsPage/notificationTriggerConfig` (`Admin.jsx:350-353`). **No sidebar entry** (L-07); reachable only from the dashboard tile (`AdminDashboard.jsx:85-86`). `notificationTriggerConfig/NotificationTriggerConfig.jsx` 78, `tabs/TriggersTab.jsx` 460, `tabs/TemplatesTab.jsx` 458, `tabs/SentMessagesTab.jsx` 676, `descriptors.js` 20 lines.
2. **Recency.** All five files were added in be3cd7a0 2026-08-21 (#3946, "Sync/demo silnas into develop"); i18n fix ef0b2ef5 2026-07-15 predates it on another branch. By date this is RECENT, but it arrived as a bulk demo import and was never specified against Part B, so it is graded below.
3. **Holds.** Triggers: one row per `event_code` (5 seeded: REFERRAL_OUT, SUBCONTRACT_DISPATCHED, REFERRAL_REJECTED_NEEDS_RECOLLECTION, REFERRAL_NUDGE, SAMPLE_RESAMPLED) with Enabled, channels (EMAIL, WHATSAPP) and recipients (ORDERING_PROVIDER, SUBMITTING_USER, COC_CONTACT). Templates: subject and message per event, with merge-field insert, preview and Reset to default. Sent Messages: paged `notification_log` with event and status filters, a view modal and Resend. Endpoints: `GET/POST /rest/NotificationTriggerConfig`, `GET /rest/NotificationTriggerConfig/templates`, `PUT .../templates/{type}`, `GET .../sent-messages`, `GET .../sent-messages/{id}`, `POST .../sent-messages/{id}/resend` (ADMIN).
4. **Users.** Implementer at setup (Bogor/SILNAS ENV and vector labs); quality or lab manager checking Sent Messages weekly.
5. **Gaps.**
   - AF-5: not in the sidebar.
   - AS-4: three Carbon `Tabs` (`NotificationTriggerConfig.jsx:44-73`), a second `Tabs` per event inside Templates (`TemplatesTab.jsx:213-454`), and a `ContentSwitcher` for Email/WhatsApp (`:266-288`).
   - AS-1: a hand-built `h2` and grey `p` with inline styles (`NotificationTriggerConfig.jsx:34-40`) instead of the shared header.
   - AS-24, AS-27: Triggers collects every row and saves with one "Save Configuration" (`TriggersTab.jsx:141-167,447-456`).
   - AS-28: Sent Messages opens a `ComposedModal` to view a log entry (`SentMessagesTab.jsx:44-206`).
   - AS-36: the raw event code is a column (`TriggersTab.jsx:307`), and three of the five events have no name key, so their raw code is the label (`descriptors.js` covers 2; no `notificationtrigger.referralrejected*`, `...nudge*`, `...resample*` keys in `en.json`). "Resending..." (`SentMessagesTab.jsx:196`) and the tab-list aria-label (`TemplatesTab.jsx:220`) are hard-coded. The success toast is "User Information Added Succesfully." (`TriggersTab.jsx:155`, `TemplatesTab.jsx:125`).
   - AS-32: no History of trigger or template changes.
6. **Functional problems.**
   - Only REFERRAL_OUT and SUBCONTRACT_DISPATCHED templates are editable: the others have no entry in `DefaultPayloadTemplates.DEFAULTS`, so they are not listed and `PUT` refuses them (`NotificationTriggerConfigRestController.java:91-93,182-190`). Three active triggers send text nobody can change in the UI.
   - The channel help says "Each channel has its own template fields. Switch channels to edit separately." (`en.json:1939`), but both channels save the same `subjectTemplate`/`messageTemplate` (`TemplatesTab.jsx:106-114`); editing the WhatsApp body changes the email body. WhatsApp usually needs a provider-approved template, and `templateExternalId` exists on the entity (`NotificationPayloadTemplate.java:39-42`) but has no field.
   - "Per-lab-unit override › Configure" is a stub that toasts "not available yet" (`TriggersTab.jsx:398-418`); X-01 FR-06 requires it.
   - The "fires once per saved referral" note is REFERRAL_OUT-specific but is shown under all triggers (`TriggersTab.jsx:432-441`), and the "Defaults OFF" hint reuses the referral-out key for every described trigger (`:338-343`).
   - Enabling the WhatsApp channel does not check that a WHATSAPP_SERVER connection exists; the dispatcher just skips (`notification/service/NotificationTriggerDispatcher.java:97-104`).
   - Sent Messages covers trigger dispatches only, never result notifications (cross-cutting finding 1).
7. **Grade: NEEDS RETHINK** (merge with Test Notifications into one Notifications area; Sent Messages is the seed of the shared log). Restyling it alone (the register's consistency pass: sidebar entry and Tabs to children) leaves the editability gap, the wrong help text and the stub.
8. **Size: L** combined with A-04. Backend: defaults or editability for all event templates, separate per-channel bodies if kept, override model if FR-06 stays in scope.

## A-06 Batch Test Reassignment

1. **Route / label / files.** `/MasterListsPage/batchTestReassignment` (`Admin.jsx:143-146`). Sidebar label key `configuration.batch.test.reassignment` "Batch test reassignment and cancelation" (`AdminSideNav.jsx:729-735`). `BatchTestReassignmentAndCancellation/BatchTestReassignmentAndCancelation.jsx` 1029 lines.
2. **Recency.** 21217208 2026-09-14 (OGC-1187, stop requesting `null` ids; 10 lines in the page). No rework.
3. **Holds.** Pick a sample type and a current test; see pending analyses in four groups (not started, technician rejected, biologist rejected, not validated) with per-row and select-all checkboxes; pick a replacement test (or none, which cancels); OK shows a summary; Accept posts. Endpoints: `GET/POST /rest/BatchTestReassignment`, `GET /rest/AllTestsForSampleTypeProvider`, `GET /rest/getPendingAnalysisForTestProvider`. Writes `analysis` (cancel and create).
4. **Users.** Lab admin rarely: a test retired mid-run, a reagent stock-out, a wrong test ordered in bulk.
5. **Gaps.**
   - AS-36: hard-coded "Select Current Test", "Select Multi Tests", "Select SampleType", "No options available" (`:138`, `:147`, `:228`, `:476`, `:522`, `:581`); Accept and Reject reuse table-column keys (`:1008`, `:1015`); the success toast is "User Information Added Succesfully." (`:253`).
   - AS-29, AS-30: cancelling analyses in bulk cannot be undone but is neither marked nor confirmed by typing; the summary-then-Accept step is the only guard (`:790-830`, `:990-1004`).
   - Type D (§7): no statement of what the action does, whether it is safe to repeat or how long it takes. AS-1 missing.
   - Sidebar label shortening is already in the register.
6. **Functional problems.** Accept calls `setBatchTestPost(...)` and then posts immediately (`:993-999`), so it relies on the OK step having set the same payload first (`:793-797`); a change made after OK would be lost (UNVERIFIED in practice). The result does not say how many analyses were changed. A legacy JSP twin `/BatchTestReassignment` still works.
7. **Grade: CONSISTENCY PASS.** The workflow is sound for a rare tool. Apply AS-36, AS-29/30 for the cancel path, the type D explanation, and a result summary.

## A-07 Search Index

1. **Route / label / files.** `/MasterListsPage/SearchIndexManagement` (`Admin.jsx:355-358`). Sidebar "Search Index Management" (`AdminSideNav.jsx:920-925`). `searchIndexManagement/SearchIndexManagement.tsx` 106 lines.
2. **Recency.** None substantive; 68cd72a6 2026-07-17 TS migration.
3. **Holds.** One action, "Start Reindexing": `GET /rest/reindex` (`hibernate/search/massindexer/MassIndexerRestController.java:19`, ADMIN), which runs `MassIndexer...startAndWait()` with 6 loader threads (`MassIndexerService.java:22-29`) and returns true/false.
4. **Users.** Support engineer after a restore or a search bug; rare.
5. **Gaps.** Type D: the description says "This may take some time" but not how long, whether search works meanwhile, or that it is safe to repeat (`en.json:6147`). AS-34: a full-screen `Loading` with no progress. AS-1: description is in a body section, not the header.
6. **Functional problems.** A state-changing GET that blocks one HTTP request for the whole rebuild; on a large database a proxy timeout would report failure while indexing continues (UNVERIFIED). No "last rebuilt" time, no record of who ran it.
7. **Grade: CONSISTENCY PASS** (type D text, last-run time). Making the rebuild asynchronous with a status poll is a small backend change worth bundling.

## A-08 Logging

1. **Route / label / files.** `/MasterListsPage/loggingManagement` (`Admin.jsx:359`). Sidebar "Logging Configuration" (`AdminSideNav.jsx:926-931`, icon `Settings` shared with Application Properties, L-11). `loggingManagement/LoggingManagement.jsx` 246 lines.
2. **Recency.** 688b488e 2026-05-21 (#3631), live log stream added.
3. **Holds.** Set a log level for a named logger: `GET /logging?logLevel=&logger=` (`logging/controller/LoggingController.java:47`). Live tail of the last 500 lines over SSE: `GET /logging/stream` (`:88`), with a stream toggle and Clear. Runtime only; nothing is stored.
4. **Users.** Support engineer during an incident; rare.
5. **Gaps.**
   - AS-25 / AS-26: the success toast is shown on any callback, because the endpoint returns `void` and the callback ignores the result (`LoggingManagement.jsx:94-110`).
   - AS-25: the current level is never read back; the select starts at INFO (`:42`) whatever the server has.
   - AS-36: `fr.json:9486` translates `logging.management.tail.on` "On" as "Le".
   - Type D: does not say that the change is lost at restart.
6. **Functional problems.** A state-changing GET; a leftover `GET /logging/test` endpoint (`LoggingController.java:124`). The live stream shows whatever the application logs, which can include patient identifiers, to any Admin; that is worth a sentence on the page (UNVERIFIED what is logged at DEBUG).
7. **Grade: CONSISTENCY PASS** (read back the level, real success and failure, restart note, French fix).

## A-09 Database Cleaning

1. **Route / label / files.** `/MasterListsPage/DatabaseCleaning` (`Admin.jsx:368`). Sidebar entry shown only when `isTrainingInstallation` (`AdminSideNav.jsx:932-939`). `databaseCleaning/DatabaseCleaning.jsx` 138 lines.
2. **Recency.** 2472856e 2026-08-12 added the breadcrumb (9 lines); no rework.
3. **Holds.** `GET /rest/database-cleaning/status` and `POST /rest/database-cleaning` (`common/controller/DatabaseCleaningRestController.java:34,43`; POST requires `GLOBAL_ADMIN` and re-checks `TrainingInstallation`). Deletes all patient, sample and result data.
4. **Users.** Trainer between training cohorts; occasional, training servers only.
5. **Gaps.** AS-29, AS-30: a danger `Modal` with only Confirm/Cancel (`:115-133`); no typed confirmation. AS-1: a bare `h2` (`:83`). Type D: does not say how long it takes.
6. **Functional problems.** None found; gating is correct on both client and server.
7. **Grade: CONSISTENCY PASS** (AS-29/AS-30, AS-1). Matches the register.

## X-07 Stuck analyzer events

1. **Route / label / files.** `/MasterListsPage/stuckAnalyzerEvents` (`Admin.jsx:87-90`). Sidebar "Stuck analyzer events" (`AdminSideNav.jsx:978-984`); also a dashboard tile (`AdminDashboard.jsx:90-91`). `StuckAnalyzerEvents.jsx` 27 lines wrapping `analyserResults/ImportIssuesPanel.jsx` (225 lines).
2. **Recency.** The wrapper was created in 9d0d7740 2026-09-24; the panel was last changed in 5572716e 2026-10-06. Formally RECENT.
3. **Holds.** A read-only table of stuck analyzer import events (event, source, target, reason, received) with a link per row: `GET /rest/analyzer/import-issues` (`analyzer/controller/ImportIssuesRestController.java:37`).
4. **Users.** Analyzer bench lead or support engineer when results do not arrive; weekly or less.
5. **Is it the page the main menu reaches as Analyzers › Import Issues?** It is the **same component**: `/AnalyzerResults?view=import-issues` renders `<ImportIssuesPanel />` (`analyserResults/Index.jsx:269-275`), and the wrapper's comment says so (`StuckAnalyzerEvents.jsx:5-10`). But on develop the **main menu has no Import Issues entry**. The only analyzer error entry, `menu_analyzers_errors` (pointing at `/analyzers/errors`), was deleted by `liquibase/3.5.x.x/116-remove-pre-bridge-analyzer-storage.xml:99` (3711c6f9, #4511, 2026-10-02). Outside Admin, the panel is reached only from a warning banner on the Analyzers list that appears when undelivered results exist (`analyzers/AnalyzersList/AnalyzersList.tsx:513-534`). Titles also differ: "Stuck analyzer events" in Admin vs "Analyzer import issues" in the Analyzers area (`en.json:601,617`).
6. **Functional problems.** Removing the admin entry today would leave no permanent navigation to the page.
7. **Grade: RETIRE/MERGE**, with a precondition: add a main-menu child Analyzers › Import Issues (`/AnalyzerResults?view=import-issues`), then remove the admin entry and redirect `stuckAnalyzerEvents` to it (X-07). Q-4 should be answered "same page, but the menu entry must be created first".

## Legacy Admin link (JSP `/MasterListsPage`)

1. **Route / label / files.** Sidebar "Legacy Admin" opens `config.serverBaseUrl + "/MasterListsPage"` = `/api/OpenELIS-Global/MasterListsPage` in a new tab (`AdminSideNav.jsx:992-999`, icon `Catalog` shared with Test Catalog, L-11). Served by `menu/controller/MasterListsPageController.java:28` (tiles `masterListsPageDefinition`), which lists `AdminMenuItemServiceImpl.getActiveItemsSorted()` through `webapp/pages/menu/masterListsTab/masterListsPageLeft.jsp`. 165 JSP files remain under `src/main/webapp/pages`.
2. **Recency.** The menu builder was touched only for analyzer changes (80048353, f5632054, 2026-09-08); no content change.
3. **Holds.** The entries below, built in `menu/service/AdminMenuItemServiceImpl.java:30-180`, filtered by `AdminFormFields` flags (defaults in `common/formfields/DefaultAdminFormFields.java`, overridden per Haiti/CI field set). Every controller below was found and its tiles definition exists, except where marked.

| Legacy entry (JSP path) | Shown on a default install? | Backend controller | React replacement |
|---|---|---|---|
| `/DatabaseCleaningRequest` | Training only | `common/controller/DeletePatientTestDataController.java` | `DatabaseCleaning` |
| `/DictionaryMenu` | No (CI field sets: yes) | `dictionary/controller/DictionaryMenuController.java` | `DictionaryMenu` |
| `/OrganizationMenu` | No (Haiti, CI: yes) | `organization/controller/OrganizationMenuController.java` | `locations` (OGC-1363) |
| `/PatientTypeMenu` | No (flag off everywhere) | **None found** | None (dead entry) |
| `/SiteInformationMenu` | No (Haiti, CI: yes) | `siteinformation/controller/SiteInformationMenuController.java` | `SiteInformationMenu` |
| `/SampleEntryConfigMenu` | Yes | same controller | `SampleEntryConfigurationMenu` |
| `/TestManagementConfigMenu` and its 31 JSP routes (`/TestAdd`, `/PanelCreate`, `/UomManagement`, `/MethodManagement`, `/ResultSelectListAdd`, `/TestSectionOrder`...) | Yes | `common/management/controller/*`, `testconfiguration/controller/*` | Test Catalog editors; React `Admin.jsx:174` onward redirects the old React addresses, but the JSP pages themselves still run |
| `/BatchTestReassignment` | Yes | `test/controller/BatchTestReassignmentController.java` | `batchTestReassignment` |
| `/MenuStatementConfigMenu` | Yes | `SiteInformationMenuController` | `MenuStatementConfigMenu` (itself X-03 Remove) |
| `/PatientConfigurationMenu` | Yes | same | `PatientConfigurationMenu` |
| `/ResultConfigurationMenu` | No (Haiti, CI: yes) | same | `ResultConfigurationMenu` |
| `/NonConformityConfigurationMenu`, `/ReportConfiguration` | No (inside `if (false)`, `:96-107`) | `/ReportConfiguration` still has `reportconfiguration/controller/ReportConfigurationController.java:37`, reachable by URL | Non-Conformity: React page; ReportConfiguration: none until Report Management (C-02) |
| `/PrintedReportsConfigurationMenu` | Yes | `SiteInformationMenuController` | `PrintedReportsConfigurationMenu` (X-01 → Report Management) |
| `/WorkplanConfigurationMenu` | Yes | same | `WorkPlanConfigurationMenu` |
| `/TypeOfSamplePanelMenu`, `/TypeOfSampleTestMenu` | No (flag off everywhere) | **None found** | None (dead entries) |
| `/TestUsageConfiguration` | No; **yes on Haiti field set** (`HT_AdminFormFields.java:29`) | **None found**, so the link is broken where it shows (UNVERIFIED at runtime) | None |
| `/ResultReportingConfiguration` | Yes | `resultreporting/controller/ResultReportingConfigurationController.java` | `resultReportingConfiguration` |
| `/BarcodeConfiguration` | Yes | `barcode/controller/BarcodeConfigurationController.java` (still saves, `:177-193`) | React redirects to `labelPresets` |
| `/ValidationConfigurationMenu` | Yes | `SiteInformationMenuController` | `ValidationConfigurationMenu` |
| `/ExternalConnectionsMenu` | Yes | `externalconnections/controller/ExternalConnectionMenuController.java` | `externalConnections` |
| `/UnifiedSystemUserMenu` | If `permissions.agent=ROLE` | `systemuser/controller/UnifiedSystemUserMenuController.java` | `userManagement` |
| `/TestNotificationConfigMenu` | Yes | `notification/controller/TestNotificationConfigMenuController.java` | `testNotificationConfigMenu` |
| `/ProviderMenu` | Yes | `provider/controller/ProviderMenuController.java` | `providerMenu` |

   JSP files with no controller found that forwards to them (unreachable, UNVERIFIED): `patienttype/*`, `role/roleMenu.jsp`, `userrole/*`, `resultLimits/resultLimitsMenu.jsp`, `test/testMenu.jsp` (not even in tiles), `test/testSectionMenu.jsp`.

4. **Users.** Long-time implementers by habit; nobody needs it for a capability the React admin lacks on a standard install.
5. **Gaps.** The whole JSP UI predates Part B; AF-2 keeps the link only "as today".
6. **Functional problems.**
   - **Second write path.** The JSP pages write the same tables as their React replacements but skip the React validation and rules. For example, legacy `/BarcodeConfiguration` still saves the old barcode settings that the React admin no longer shows (it redirects to Label Presets), and legacy Organization and Test Management pages edit records the new editors govern.
   - Four dead or broken entries (PatientType, TypeOfSamplePanel, TypeOfSampleTest, and TestUsageConfiguration on Haiti).
   - It opens in a new tab on the `/api/...` origin path, outside the React shell.
   - Only capabilities with no React home: `/ReportConfiguration` (not linked; waits for Report Management) and, for Haiti, test usage aggregation (already broken).
7. **Grade: RETIRE/MERGE.** Remove the Legacy Admin link (amend AF-2), redirect `/MasterListsPage` on the backend to the React admin home, and disable the JSP admin controllers in the list above, keeping only what Report Management still needs until C-02 ships.
8. **Size: S** on the UI side. Backend removal of the controllers, JSPs and tiles is a mechanical clean-up, best done after Configuration (CF-40) so the legacy property tables are retired together.

---

## Corrections to the admin FRS register suggested by this audit

- **A-01, A-04, A-05**: consistency pass is not enough; see the grades above.
- **A-02** "Conforms": statuses are untranslated (AS-36) and Retry fails silently (AS-26).
- **A-05** governing spec: `notifications/notification-admin.jsx` is the OGC-437/439 per-test SMS and Email rules design, which matches A-04, not the event-trigger page. The page's real spec is `notifications/referral-out-notification.md` (X-01), plus whatever S-06b is (referenced but not in the gallery; UNVERIFIED).
- **A-08** "Conforms": success is not checked, the level is not read back, and the French label is wrong.
- **X-07 / Q-4**: same component, but the main-menu entry it would merge into does not exist on develop after #4511.
- **Gallery**: `system/fhir-publication-settings.jsx` and `system/fhir-outbound-push.jsx` are the same file.
- **Strings**: `notification.user.post.save.success` ("User Information Added Succesfully.") is reused as the generic save toast on at least five admin surfaces in this group; it needs a page-specific key per AS-25/AS-36.
