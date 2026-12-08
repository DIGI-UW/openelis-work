# Staged additions: In-App Help Viewer (OGC-737)

**Status:** held for the decision log. Main carries D-001 to D-221 (#362). The Result Delivery
provisional rows were drafted as D-220 to D-233 in the retired `openelis-design-skill-src/references/`
folder and collide with main's D-220 and D-221, so they get renumbered when committed. Land those
first, then give these rows the **next free IDs after them**. Handoff: `REGISTER-in-app-help.md`.

Source: FRS `designs/system/help-menu.md` v1.3 (sections 1, 5.0, 7.0, 12, 13).

## Decision-log rows (append with the next free IDs)

| ID | Decision | Why | Applies to | Scope | Status | Source |
|---|---|---|---|---|---|---|
| D-xxx | In-app help is a **release-pinned bundle** exported from Confluence at build time, shown offline, with a "View the latest version online" link on every page; no runtime calls to Atlassian | labs on poor or no internet; help must match the release the lab runs; Confluence stays the authoring tool | any feature that shows documentation in the app | FEATURE | active | OGC-737 FRS v1.3 |
| D-xxx | Help content is refreshed **by hand at release cut** (one command, reviewed as a PR, one release-checklist item); automated refresh deferred | the docs team is one person; a release-time diff is reviewable; avoids a shared Confluence service account | help-content refresh, release process | FEATURE | active | OGC-737 FRS v1.3 section 13 |
| D-xxx | `/help` renders in a **standalone Layout mode** (no OpenELIS Header, side nav or Footer), opened in its own tab with `window.open("/help", "_blank")` | help sits beside the working screen; `noreferrer` would null `window.opener` and break Return to OpenELIS | Layout.jsx, HelpMenu.jsx, any future standalone route | FEATURE | active | OGC-737 FR-I-02, FR-I-06 |
| D-xxx | Manual pages carry **`applies-vX-Y` version labels** and **`helpkey-<screen>` labels**; the help export selects pages by version label, falling back to the "(before X.Y.Z)" title rule | release pinning without duplicate-page sprawl; sets up context-sensitive help with no content rework | user manual authoring, help export, future help-for-this-screen | GLOBAL | active | user manual style guide 5.1 (Confluence 1529872422), adopted 2026-10-15 |

## Spec-registry row (append to `skills/openelis-design/references/spec-registry.md`)

| Feature | Entities touched | Routes / pages | Shared concepts | Upstream deps (→) | Downstream deps (←) | Jira | Docs | Status |
|---|---|---|---|---|---|---|---|---|
| **In-App Help Viewer (user + administrator guides, en/fr)** | none in OpenELIS data; reads `SiteBranding` (via `GET /rest/site-branding`), `BANNER_TEXT` (configuration properties), `org.openelisglobal.help.manual.url` + new `org.openelisglobal.help.manual.useInApp` (`GET /rest/properties`); bundled static `help-content/` from Confluence | `/help`, `/help/<slug>` (standalone, no SideNav entry); header **? → User Manual** (`HelpMenu.jsx`); `Layout.jsx` standalone mode | release-pinned help bundle + latest-online link; standalone route layout; Site Branding consumer (`loadAndApplyBranding`); version/helpkey manual labels; react-intl `help.viewer.*` keys | → Site Branding (built), header Help menu (built), Confluence topic-folder manual + Lango French mirror (built, Lango source-page field to verify) | ← Document Library stage 1 (future "Lab SOPs" Help menu entry); future help-for-this-screen (`helpkey`); `openelis-user-manual` skill (authoring must follow style guide section 8); published page PART 12: HELP (283967514) drifts | OGC-737 (Story) | pending (PART 12: HELP to update; new viewer how-to owed) | specced + preview + mockup (FRS v1.3, 2026-10-15) |
