# Changelog / Değişiklik Günlüğü

🇬🇧 [English](#english) · 🇹🇷 [Türkçe](#türkçe)

What changed in each release, newest first. Version numbers follow [Semantic Versioning](https://semver.org/): when the first number changes, something may need your attention after you update.

Her sürümde neyin değiştiği, en yenisi en üstte. Sürüm numaraları [Semantic Versioning](https://semver.org/) kuralına uyar: ilk sayı değiştiyse, güncelledikten sonra bir şeye bakmanız gerekebilir.

## English

### [Unreleased]

### [3.7.0] — 2026-12-29

- **Why testers can't see a build.** `testflight__build_status` checks processing, expiry, export compliance, beta review and groups in one call. It lists everything that keeps the build from testers, each with what to do, separately for internal and external testers.
- **See where a submission stands.** `release__submission_status` shows each submission in App Review, how long ago you submitted it, and whether the next step is yours or Apple's. If a version hasn't been submitted yet, it lists what is missing.
- **Withdraw a submission.** `release__cancel_submission` withdraws a submission that is waiting for review or in review. It always asks you first, then lets you know when you can submit again.
- **Install a build on test devices without TestFlight.** `ad_hoc__register_devices` registers iPhones, iPads and Apple TVs by UDID and skips the ones already registered. `ad_hoc__make_profile` then makes your app's ad hoc profile with every enabled iPhone and iPad in it, or every enabled Apple TV for a tvOS app. If a device is missing, or the profile has expired or is about to, it asks you, then replaces the old profile with a new one. Then you export the app again in Xcode with the new profile.
- **Check whether a device is missing from a build.** `ad_hoc__check_devices` reads an IPA or a profile, lists your enabled devices that aren't in it, and says whether the profile has expired.
- **Notarize Mac apps you sell outside the App Store.** `notary__submit` sends your signed zip, dmg or pkg to Apple, using the App Store Connect API key Heimdall already has. `notary__status` shows the result. If Apple finds problems, `notary__status` lists each one, with the file it's in and how to fix it. `notary__history` lists your recent notarizations.
- **Sign subscription offers.** `storekit__sign_promotional_offer` creates the signature your app needs for a promotional offer, in the new JWS format or the older one. `storekit__sign_introductory_offer` creates the one that says whether a customer is eligible for an introductory offer. Both need an In-App Purchase key, which is separate from your App Store Connect API key. `setup` now lets you add this key when you pick StoreKit transactions.
- **Clearer errors when Apple won't accept a submission.** Apple often says only that an item "is not in valid state". Heimdall now shows the reasons Apple sends along with that error, such as an unanswered age rating question, and says how to fix each one.
- **Deleting a subscription group that still has subscriptions.** Apple's error now comes with the way out: delete the subscriptions in the group first, then the group. When Apple refuses an edit because of an item's current state, such as being in review, the error now says to check that state instead of telling you to change a value.
- **Setup offers Mogut again when no AI app has it.** Mogut is my App Store growth tool. A `~/.mogut` folder left from an earlier install used to count as Mogut being installed: setup stopped offering it, and Heimdall's tips named Mogut tools the AI app could not call. Now Mogut counts only when an MCP config has it: your AI apps' own settings, or the open project's files such as `.mcp.json`.
- **`media__upload` no longer reads folders that hold keys and passwords.** It refuses files from folders such as `~/.ssh` and `~/.aws`, and from Heimdall's own settings folder. It also never uploads the App Store Connect key Heimdall uses. Other folders still work as before; to limit uploads to certain folders, list them in the new [`ASC_UPLOAD_DIR`](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_en.md) setting.
- **Stricter checks on translation files.** `metadata_ai__apply_localizations` now reads only `.csv` and `.json` files up to 1 MB, and needs the full path. When a file cannot be read, the error says why without showing what is in the file.
- **A wrong ID can no longer reach another part of Apple's API.** An ID that is just `.` or `..`, or an address with `/../` in it, could change where a request went. Heimdall now refuses both. IDs with dots inside, such as `com.example.app`, still work.
- **Less waiting.** Some tools now send Apple several requests at once instead of one by one. This covers analytics reports, TestFlight feedback, pre-release checks, Xcode Cloud build diagnosis, and page images and videos. Price lookups stop as soon as they find the price. Heimdall itself also starts faster.
- **The setup page and the write log page are easier to use.** Text and borders have more contrast, it is easy to see which button you are on when you use the keyboard, and both pages fit narrow windows. In setup, small buttons are easier to click. Screen readers can read the choices and fields, and they announce when a new step opens or an error appears.
- **Usage data now covers the support alert.** On a Mac, Heimdall sometimes shows an alert asking for your support after something goes well, such as submitting your first release. The anonymous usage data now includes what the alert appeared after and which button you chose. In the server's `env`, `ASC_NO_FUNDING=1` turns the alert off, and `HEIMDALL_TELEMETRY=0` turns the usage data off. [Privacy](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md#telemetry) lists everything that is sent.
- **Eleven new tools.** Heimdall now has 801 tools.

### [3.7.0-beta.2] — 2026-12-28

- **See where a submission stands.** `release__submission_status` shows each submission in App Review, how long ago you submitted it, and whether the next step is yours or Apple's. If a version hasn't been submitted yet, it lists what is missing.
- **Withdraw a submission.** `release__cancel_submission` withdraws a submission that is waiting for review or in review. It always asks you first, then lets you know when you can submit again.
- **Clearer errors when Apple won't accept a submission.** Apple often says only that an item "is not in valid state". Heimdall now shows the reasons Apple sends along with that error, such as an unanswered age rating question, and says how to fix each one.
- **Notarize Mac apps you sell outside the App Store.** `notary__submit` sends your signed zip, dmg or pkg to Apple, using the key Heimdall already has. `notary__status` shows the result. If Apple finds problems, `notary__status` lists each one, with the file it's in and how to fix it. `notary__history` lists your recent notarizations.
- **Sign subscription offers for testing.** `storekit__sign_promotional_offer` creates the signature your app needs for a promotional offer, in the new JWS format or the older one. `storekit__sign_introductory_offer` creates the one that says whether a customer is eligible for an introductory offer. Both need an In-App Purchase key, which is separate from your App Store Connect API key. `setup` now lets you add this key when you pick StoreKit transactions.
- **Seven new tools.** Heimdall now has 798 tools.

### [3.7.0-beta.1] — 2026-12-28

- **Why testers can't see a build.** `testflight__build_status` checks processing, expiry, export compliance, beta review and groups in one call. It lists everything that keeps the build from testers, each with what to do, separately for internal and external testers. Heimdall now has 791 tools.
- **Deleting a subscription group that still has subscriptions.** Apple's error now comes with the way out: delete the subscriptions in the group first, then the group. When Apple refuses an edit because of an item's current state, such as being in review, the error now says to check that state instead of telling you to change a value.
- **Setup offers Mogut again when no AI app has it.** A `~/.mogut` folder left from an earlier install used to count as Mogut being installed: setup stopped offering it, and Heimdall's tips named Mogut tools the AI app could not call. Now Mogut counts only when an MCP config has it: your AI apps' own settings, or the open project's files such as `.mcp.json`.
- **`media__upload` no longer reads folders that hold keys and passwords.** It refuses files from folders such as `~/.ssh` and `~/.aws`, and from Heimdall's own settings folder. It also never uploads the App Store Connect key Heimdall uses. Other folders still work as before; to limit uploads to certain folders, list them in the new [`ASC_UPLOAD_DIR`](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_en.md) setting.
- **Stricter checks on translation files.** `metadata_ai__apply_localizations` now reads only `.csv` and `.json` files up to 1 MB, and needs the full path. When a file cannot be read, the error says why without showing what is in the file.
- **A wrong ID can no longer reach another part of Apple's API.** An ID that is just `.` or `..`, or an address with `/../` in it, could change where a request went. Heimdall now refuses both. IDs with dots inside, such as `com.example.app`, still work.
- **Less waiting.** Some tools now send Apple several requests at once instead of one by one. This covers analytics reports, TestFlight feedback, pre-release checks, Xcode Cloud build diagnosis, and page images and videos. Price lookups stop as soon as they find the price. Heimdall itself also starts faster.
- **The setup page and the write log page are easier to use.** Text and borders have more contrast, it is easy to see which button you are on when you use the keyboard, and both pages fit narrow windows. In setup, small buttons are easier to click. Screen readers can read the choices and fields, and they announce when a new step opens or an error appears.

### [3.6.3] — 2026-12-15

- 🛡️ **Security fixes, with thanks to [anciltech](https://github.com/anciltech).** anciltech went through Heimdall's code with great care and reported four security issues to us privately, before telling anyone else. Each report came with clear steps to check it. We looked into all four and fixed them in this release. The details are in the [security advisory](https://github.com/erayendes/app-store-connect-mcp/security/advisories/GHSA-q25q-36fg-xc3v). Please update.

### [3.6.2] — 2026-12-15

- No telemetry notice on first run. The README explains what is collected and how to turn it off.

### [3.6.1] — 2026-12-11

- **Heimdall now collects anonymous usage data.** It records which tools are called, whether they worked, how long they took (in ranges), the kind of error (auth, forbidden, agreement, rate limit, conflict or other), and a few settings such as the profile and your AI app's name. It never records what you asked, tool arguments, paths, app or project names, IDs or keys. The first run prints a one-line notice. To turn it off, set `HEIMDALL_TELEMETRY=0` or `DO_NOT_TRACK=1`; it is also off in CI and when Heimdall runs from a git checkout. The browser setup loads Google's script only when telemetry is on, and never sends Google the page's link code. [Privacy](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md) has the full list.
- **Setup no longer picks where Heimdall goes.** The browser setup used to start with "All projects" ticked. Now you choose where to install Heimdall before you continue.
- **The Claude Desktop warning shows only when it matters.** The page asks you to quit Claude Desktop only when you pick "All projects", because only that choice changes Claude Desktop's settings. The terminal setup asks you to quit it only when you pick Claude in the app list.

### [3.6.0] — 2026-12-10

- **Heimdall points to Mogut.** Mogut is my App Store growth tool, and it uses Heimdall's key. Some replies now end with one line about Mogut. It comes after review triage, a price change, an analytics report, or a search for something Heimdall does not do, such as competitors, keyword research or Apple Ads. Each topic gets the line once per session. If Mogut is not installed, the line says how to set it up; if it is, the line names the Mogut tool to use. `doctor` and `register` also mention it, and `setup` has a box to set up Mogut along with Heimdall.
- **Setup uses the key Mogut already has.** If Mogut is set up and Heimdall is not, `setup` offers Mogut's key instead of asking for the `.p8` again, checks it with Apple and says whether its role fits the profiles you picked. Mogut then reads the key from Heimdall's config, so both use one key.
- **One yes for a run of screenshot changes.** The media tools now offer "Don't ask again for this kind of change for 10 minutes" too, so taking the old screenshots off fifty languages and uploading the new ones no longer means hundreds of dialogs. The box covers one action of one tool.
- **Up to ten screenshots in one upload.** `media__upload` takes `file_paths`: up to ten files for the library or a page, checked first, then uploaded and placed in that order under one confirmation.
- **`doctor` sees Heimdall set up per project.** It now lists projects that have Heimdall in their own files under "Projects:", with the same checks as the global settings.

### [3.6.0-beta.2] — 2026-12-09

- **Heimdall points to Mogut.** Mogut is my App Store growth tool, and it uses Heimdall's key. Some replies now end with one line about Mogut. It comes after review triage, a price change, an analytics report, or a search for something Heimdall does not do, such as competitors, keyword research or Apple Ads. Each topic gets the line once per session. If Mogut is not installed, the line says how to set it up; if it is, the line names the Mogut tool to use. `doctor` and `register` also mention it, and `setup` has a box to set up Mogut along with Heimdall.
- **Setup uses the key Mogut already has.** If Mogut is set up and Heimdall is not, `setup` offers Mogut's key instead of asking for the `.p8` again, checks it with Apple and says whether its role fits the profiles you picked. Mogut then reads the key from Heimdall's config, so both use one key. Mogut only reads, so its key may have a limited role. If the key cannot make changes, set Heimdall to read-only or create a new key.
- **Review triage and the daily briefing point to replies.** Both now say they help you decide which reviews to answer first, and point to Mogut, when it is installed, for review trends over weeks and competitor comparison.
- **`doctor` sees Heimdall set up per project.** If you added Heimdall to each project's own files (`.mcp.json`, `.codex/config.toml` and the like), `doctor` said "No Heimdall entries, run setup" for every app. It now lists those projects under "Projects:" with the same checks as the global settings, and an app with only project entries no longer tells you to run setup.
- **No false "Config could not be read in full" for Codex.** A Codex config that only held other MCP servers was reported as unreadable. `doctor` now says that only when the file looks like it holds a Heimdall entry it cannot read.

### [3.6.0-beta.1] — 2026-12-06

- **One yes for a run of screenshot changes.** The media tools now offer "Don't ask again for this kind of change for 10 minutes" too, so taking the old screenshots off fifty languages and uploading the new ones no longer means hundreds of dialogs. The box covers one action of one tool: a yes to removing screenshots from pages does not cover deleting files from the library, archiving them or a `replace: true` upload, which are asked on their own.
- **Up to ten screenshots in one upload.** `media__upload` takes `file_paths`: up to ten files for the library or a page, checked first, then uploaded and placed in that order under one confirmation. If one does not finish, the upload stops there and names the files still to go, so a retry uploads nothing twice.

### [3.5.0] — 2026-12-04

> ⚠️ **474 tool names changed.** Antigravity and Cursor put the server's name in front of each tool name and silently turned off any tool whose full name came to more than 64 characters. Heimdall's tool names are now short enough for every app (`app_store_version` became `asv`, `localization` became `loc`, `game_center` became `gc`). If you allow Heimdall tools by name in an app's permission settings, or name them in your own prompts or scripts, update those names. The old names still work in `asc__call` and `asc__describe`, and `asc__search_tools` finds the new ones. Thanks to [@jihongboo](https://github.com/jihongboo) for reporting it (#241).

- **Heimdall only in the projects you pick.** Setup first asks where Heimdall goes: in every project, as before, or in chosen projects. For chosen projects the browser setup lists your projects, lets you pick profiles for each one and writes Heimdall into each project's own folder, so it shows up only there. Unticking a project that has Heimdall takes it out; the plan shows this before Install. `register --scope=project` does the same from the command line.
- **A server without a key says how to set one up.** A profile started on a computer with no App Store Connect key used to fail to connect, with the reason only in a log. It now starts with one tool, `asc__setup_needed`, that tells the AI to have you run `setup`, or to turn the server off if it came with a shared project you don't use it in.
- **Copy a prompt and get started.** The setup's done screen has prompts to copy and tips for asking in plain words, approving risky changes and finding a missing tool.

### [3.5.0-beta.2] — 2026-11-30

- **Each project gets its own profiles.** The browser setup now has four steps: choose projects, pick profiles for each, add your key, then review the plan and choose AI apps and change safety. Apps are chosen once for every selected project; nothing is written before Install.
- **Copy a prompt and get started.** The done screen has copy buttons for prompts and tips on asking in plain words, approving risky changes, finding a missing tool's profile and running setup again, and using `doctor` when something is wrong.
- **Untick a project to take Heimdall out of it.** A project that has Heimdall and is left unticked loses it; the plan shows this before Install. The review reply voice, banned phrases and support URL are now asked only by the terminal setup.

### [3.5.0-beta.1] — 2026-11-30

- 🐞 **Bug in Antigravity and Cursor:** These two apps put the server's name in front of each tool name, and silently turned off any tool whose name came to more than 64 characters. We shortened 474 tool names so this no longer happens. The old names still work in `asc__call` and `asc__describe`, and `asc__search_tools` finds the new ones. If you allow Heimdall tools by name in an app's permission settings, update those names. Thanks to [@jihongboo](https://github.com/jihongboo) for reporting it (#241).
- **Heimdall only in the projects you pick.** Setup now asks first where to install Heimdall. "In every project" adds it to each app's global settings, as before. "In chosen projects" lists your projects; for each one you tick the apps you use it in (Claude Code, Codex, Antigravity…). Heimdall is written into that project's folder and shows up only there.
- **A server without a key says how to set one up.** A profile started on a computer with no App Store Connect key used to fail to connect, with the reason only in a log. It now starts with one tool, `asc__setup_needed`, that tells the AI to have you run `setup`, or to turn the server off if it came with a shared project you don't use it in.

### [3.4.0] — 2026-11-26

- **The confirmation dialog no longer approves on Return.** It comes to the front, so a Return or a Space typed for another window could approve a change unseen. Now only a click on its button approves; Escape still cancels, and keyboard focus starts on Cancel.
- **Sending a TestFlight build out takes fewer calls and survives a dropped one.** `testflight__assign_build_to_groups` also sets the build's What to Test text per language and submits it for beta app review when asked, under the one confirmation it already had. Each step checks what is already done, so calling it again after a dropped call finishes the rest instead of repeating it, and the answer reports every step.
- **A build is not uploaded twice.** `media__upload` checks whether Apple already has an upload of the same version and build number. If it does, nothing is uploaded and the answer says where the earlier one stands: still processing, done, or started and never finished, with the ID to finish or delete it. After a dropped upload call there is no more guessing whether it landed.
- **See what Heimdall changed.** `npx -y @erayendes/asc-mcp audit` opens the write log as a page in your browser: one row per write with when, what in plain words, the change, how it was confirmed and Apple's answer, filtered by app, day and result, with failed writes standing out. It is built from the local log and opened from disk; nothing is sent anywhere.
- **Apple's specification 4.6.1.** Four new subscription pricing tools in `monetization:subscription`: a preview of what a planned price change does in each country (whether existing subscribers can keep their price), quantity price tiers and their worldwide equalization, and the tiers of one subscription price. The preview and the equalization only calculate, so they do not ask for confirmation. Heimdall now has 790 tools.
- **Errors say the next step.** Some Apple errors say what went wrong but not what to do: a localization that already exists, an introductory offer without a country, a second build sent to beta review. For the ones seen on live accounts, the error Heimdall returns now names the fix, so the AI changes the call instead of repeating it. More are added as they turn up.

### [3.3.0] — 2026-11-24

- **Setup asks how careful Heimdall should be with changes.** Ask before risky changes (the default), before every change, or read-only. The answer is saved next to your key, so every profile follows it and no app config is touched; a re-run keeps it. `register --read-only` (or `--confirm`, `--confirm-risky`) sets it without the key, so your AI app can do it for you, and `asc__status` shows the mode in effect. Read-only mode used to mean adding a flag to every Heimdall entry by hand.
- **Setup asks how review replies should sound.** When you pick review replies, it asks for a brand voice, phrases a reply must never use and a support URL, all optional. They used to be environment variables only, and re-running setup dropped them. The variables still work and still win.
- **Pricing a subscription in every country finishes.** `pricing__equalize_price` writes a subscription's price one country at a time, about 175 writes, and an AI app gives up on a tool call after about a minute. Each call used to start again from the first country, so a repeat rewrote the same countries until it was cut off again and never reached the rest. Now a call stops before that limit and says how many countries remain, and calling it again skips the countries that already carry the price.
- **One confirmation for the whole change.** When an approved write stops part-way, before the client's timeout or at a failure, calling it again with the same arguments within ten minutes is not asked again: you approved every country, not the first forty. Different arguments, release submissions and media writes are still asked each time. The audit log records these calls as `continued`.
- **"Don't ask again for this kind of change for 10 minutes."** The confirmation, in the form and in the macOS dialog, has a box for a series of the same write done one at a time, such as deleting screenshots one by one. Ticked, that kind of change runs without asking for ten minutes. It starts unticked, and release submissions and media writes do not offer it.

### [3.2.0] — 2026-11-19

- **Heimdall tells you when an update is out.** Once a day it asks npm, in the background, for the newest version on your channel (stable or beta). When there is one, the first answer of the day carries a note for your AI app to pass on: restart the app and the new version starts on its own, since npx always runs the newest one. `asc__status` and `doctor` show it too. `ASC_NO_UPDATE_CHECK=1` turns the check off; [Privacy](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md) lists it.
- **Heimdall starts without a network.** npx used to ask npm for the newest version on every start, and with no network it waited a minute or more, longer than any AI app waits, so Heimdall showed as failed until the app was restarted. Entries now start with `--prefer-offline --no-audit` and open from the local copy in about a second. New releases still arrive: Heimdall downloads each one into that copy in the background, and the update note above appears only once it is there. Run `setup` or `register` once to move existing entries; `doctor` points out the ones that still start through npm.
- **Setup remembers your vendor number.** Run in the browser again, it opens with the saved number filled in.
- **Two-letter country codes work.** Say `TR`, `us` or `tur` and Heimdall sends `TUR` and `USA`: Apple wants the three-letter ISO code and answers two letters with an empty list instead of an error, so a subscription priced in the US used to read as "no price". The conversion covers all 175 App Store countries and every tool, including country filters on the raw tools, StoreKit storefront codes and countries inside a request body, and it happens before the confirmation, so the dialog shows the code that will be sent.
- **What Apple's API doesn't tell you.** A new page, [docs/PITFALLS_en.md](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PITFALLS_en.md), collects the traps we hit on live accounts — answers that look right and are not, error codes that point the wrong way, ordering rules, and what only the website can do — with what Heimdall does about each.

### [3.1.1] — 2026-11-16

No code changes in this release; it brings the npm page up to date with the repository.

- **A new README.** Shorter and back in my own words, with current numbers and every badge, including the one-click Cursor and VS Code installs, in one row.
- **Detail moved to its own page.** How the 786 tools are counted and what the media tools handle now live in [Profiles](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PROFILES_en.md); the confirmation levels are in [Configuration](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_en.md).
- **Privacy policy.** [docs/PRIVACY.md](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md) says what Heimdall reads, what it keeps on your computer and where data goes.
- **Plug-ins:** every plug-in ships the Heimdall icon, a display name such as "Heimdall · General", and a link to the privacy policy.

### [3.1.0] — 2026-11-13

Hi,

3.0 rebuilt how tools and profiles fit together. 3.1 focuses on the first ten minutes after someone finds Heimdall — getting started without a profile or a key yet, checking a broken setup, and pinning plug-ins to the release.

#### Read-only start without a profile: `ASC-Default`

Starting Heimdall without a profile argument now opens **ASC-Default**: `core`, `general` and `analytics` in one process, forced read-only even if `ASC_READ_ONLY=false` is set.

Tools can be listed without credentials; reading live account data still needs an API key. Server instructions and `asc__status` explain the default set and point to `npx -y @erayendes/asc-mcp setup` in a terminal for full use. Unknown or retired profile names (such as `app-info`) still serve only `asc__profile_unknown`.

#### Check your setup locally with `doctor`

Added `npx -y @erayendes/asc-mcp doctor`, a read-only local report of:

- Node and `@erayendes/asc-mcp` versions, plus stable or beta release channel,
- each MCP client found on your machine, its Heimdall entries and selected profiles,
- whether `ASC-Core` is registered (or included with `--with-core`) for each client config,
- credential availability from environment variables or shared config — whether a Keychain item is present or a key file is readable — with a concrete next step for anything missing.

`doctor` leaves files unchanged, runs no client CLIs, never reads private key contents and makes no network calls. `asc__status` remains the live connection check with Apple.

#### Ready prompts and an "I don't have an API key" path

- **Three example prompts after setup:** both `setup` and a healthy `asc__status` reply now print three copyable read-only prompts chosen for the profiles you picked.
- **No API key yet:** in `setup`, after choosing profiles, select **I don't have an API key / I am not an Admin** (or type **h** in the terminal). It prints a copyable message for your Account Holder or Admin — including the exact role your profiles need and Apple's API keys link — and exits without changing credentials or client configs.

#### First-screen docs, one-click install and plug-ins

- **One-click install and refreshed README:** `README.md` and `docs/README_tr.md` now open with one-click Cursor and VS Code install buttons (adding the read-only ASC-Default, which starts without a key).
- **Plug-ins pinned to the release:** the plug-in generator now pins every `.mcp.json` to `@erayendes/asc-mcp@<version>`, generates a `README.md` for each profile plug-in explaining what runs and how the key is handled, and moves the skill plug-in into its own `plugins/skill/` bundle.
- **New plug-in names in Xcode:** plug-ins are now named `heimdall` and `asc-<area>` (for example `asc-testflight`) instead of "Heimdall | ASC …", because the Claude plug-in directory only accepts lowercase names. If you added Heimdall to Xcode before, the plug-ins show up under the new names after the update; remove the old ones once the new ones are selected.

#### Fixes

- **Confirmation on a Mac is a real macOS alert.** The custom floating panel is gone; the question now comes as a standard alert with the Heimdall icon, the system's own buttons and placement.
- **Preflight blocks screenshots that are still processing**, so a version is not sent to review with images Apple has not finished.
- **Submitting items no longer asks Apple for both experiment relationships at once**, which Apple rejected.
- **The browser setup's dry-run summary** keeps each app's plan in one block instead of spreading every line a paragraph apart.

---

If you run into anything odd, please open an issue.

### [3.0.0] — 2026-11-08

Hi,

3.0 is the biggest change I have made since I started building Heimdall.

Through 2.x, as the tool count grew, we had to pile everything together.
To keep every tool usable, the same ones were repeated on every server.
And putting a single screenshot in place took five steps.

In 3.0 I rebuilt all of this from scratch. **More done with fewer tools, safer changes in fewer steps.**

#### Profiles and sub-profiles

There are now 13 profiles and **51** sub-profiles: `general`, `distribution`, `marketing`, `monetization`, `testflight`, `access` and more.

Big profiles have more sub-profiles, so you can pick fewer tools. For example, `monetization:subscription` and `monetization:subscription-offers` are **65** tools, where all of `monetization` is **186**.

> Every profile and sub-profile, with every tool in it, is on the [Profiles](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PROFILES_en.md) page.

#### Shared tools in one place: `ASC-Core`

Some tools Heimdall can't work without, such as finding your apps and searching the tools.

They used to be installed again under every profile.

Now they live in one server, `ASC-Core`, which comes with the install: setup adds `ASC-Core` next to your profiles on its own.

So even with every profile installed, the tool descriptions the AI reads take **nearly a fifth** less space.

> `general` replaces `app-info`, as in App Store Connect.

#### Four tools for images, videos and files

App Store Connect's latest update added the Assets Library to its menu.

Now `media__list`, `media__upload`, `media__arrange` and `media__delete` manage every image, video and file in App Store Connect: *product page, custom product page, product page optimization, in-app events, Game Center, App Clip, subscription and in-app purchase images, retention messages, review attachments, background assets, build files…* **Everything!**

That retires 73 raw tools and the old `listing__*` tools. *A huge gain in efficiency.*

#### Retention messages

Apple opened retention messages to the App Store Connect API. The message a subscriber sees when they start to cancel can now be set up end to end: the message, its versions, its text in each language, the offers shown with it, and which subscription it belongs to. It's all in `monetization:subscription-retention`.

`pricing__make_offer` makes a retention offer too, priced in every country from one anchor price.

#### New jobs in one call

- `pricing__setup_subscription` sets up a subscription with its group, languages, countries and price under one confirmation.
- `build__wait_for_processing` waits until an uploaded build finishes processing.
- `testflight__feedback_digest` brings testers' screenshots too.

#### Nine new StoreKit tools

- After an outage, push every subscriber's renewal date forward in one go,
- send consumption information for a refund request,
- set up the message a customer about to cancel sees.

> Every tool that touches purchases or billing asks for CONFIRM.

Transactions, subscription statuses and the entitlement check now come with Apple's signature verified; nothing to set up.

#### Clearer confirmations

In apps that can't show the confirmation form (like the Code tab in Claude Desktop), Heimdall opens its own window on a Mac. **The AI can neither see that window nor press it.**

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-dialog.png" alt="Heimdall's confirmation dialog on a Mac: Remove a screenshot from the App Store page? Milowda Test App, iOS 1.0, Turkish; shot2.png will be taken off this page and stays in the media library. Buttons: Cancel and Remove." width="394">

The window asks what will happen in one sentence: *"Remove a screenshot from the App Store page?"* Below it are the app, the page and the files by name, with no IDs. And the button says what it does: **Remove**, **Delete**, **Upload**.

#### What changed, and who did it

- Every write Heimdall makes, or that you refuse, lands in `audit.jsonl` on your computer.
- The ones Apple rejects stay in `failures.jsonl` with the request ID support will ask for.
- Text, URLs and request bodies are not recorded; keys are masked.

#### Subscriptions and in-app purchases use Apple's new (v2) tools

The 185 old operations Apple has deprecated are no longer in the package, and `--include-deprecated` is gone.

> Apple stopped producing the `INSTALLS` sales report on November 4. Earlier days still download.

#### Send everything to review in one call

With `release__submit_items`, send in-app purchases, subscriptions, in-app events, custom product pages, product page tests, Game Center items, background assets and retention messages in one go.

*Don't worry: it lists every item before it sends.*

#### What to do when you switch

Run `npx -y @erayendes/asc-mcp setup` once and pick your profiles again.

- Setup clears out the entries whose profile no longer exists and adds `ASC-Core`.
- Heimdall now always runs with a profile. If you have an old entry added without one, delete it from your AI app's settings; setup leaves it alone.
- If your AI app has rules that allow Heimdall tools by server name (such as `mcp__ASC-AppInfo__*`), update them to the new names. Until you do, those tools ask for approval again. *Not a big deal :)*
- `asc__load` is gone. For a missing tool, the AI suggests the `register` command to you.

> To go back to 2.x, `npx -y @erayendes/asc-mcp@2.8.0 setup` is all it takes.

#### If you were on the beta

Nothing to do: entries that run `@beta` get 3.0.0 on their next start.

---

Heimdall now has **786 tools**. If you see anything odd, I'd love to hear about it :)

### [3.0.0-beta.3] — 2026-11-05

Hi,

Apple opened retention messages to the App Store Connect API this week, so this beta is mostly about them.

**Retention messages, in a sub-profile of their own**
The message a subscriber sees when they start to cancel can now be set up end to end: the message, its versions, its text in each language, the offers shown with it, and which subscription it belongs to. It's all in `monetization:subscription-retention`. `release__submit_items` sends a message version to review as well, on its own: Apple needs no app version with it, not even the first time.

The image above the message goes on with the media tools: `media__arrange` with the new `retention` target places a library image on a message version. A library that already has an image on a retention message lists and deletes as before.

`pricing__make_offer` makes a retention offer too, priced in every country from one anchor price. A Marketing key is enough for all of it, as Apple allows.

There are now 13 profiles and 51 sub-profiles.

**StoreKit catches up**
`storekit__manage_retention_messaging` takes Apple's new universal asset image size (5244 × 2950). Transactions and renewal info now show whether a subscription is a monthly plan with a 12-month commitment, and how a refund was given (`revocationType`, `revocationPercentage`).

**Sales reports**
Apple stopped producing the `INSTALLS` sales report on November 4. Earlier days still download.

Heimdall now has 786 tools. Tell me about anything odd you run into :)

### [3.0.0-beta.2] — 2026-10-28

Hi,

The second beta, a day after the first. This time it's about StoreKit, keeping a record and the confirmations.

**Nine new StoreKit tools**
Push back the renewal date for every subscriber at once after an outage, send Apple the usage details for a refund request, set the message customers see when they're about to cancel. Every tool that touches a purchase or billing asks for CONFIRM.

Transactions, subscription statuses and the entitlement check now arrive with Apple's signature verified, with nothing to set up.

**What changed, and who did it**
Every write Heimdall makes, or that you turn down, goes into `audit.jsonl` on your machine.

Each line says which tool ran, how it was confirmed and what Apple answered.

Calls Apple refuses go into `failures.jsonl`, with the request ID Apple support asks for.

Text, URLs and request bodies aren't recorded, and keys are masked.

**New one-call jobs**
`pricing__setup_subscription` sets up a subscription with its group, languages, countries and price under one confirmation. `build__wait_for_processing` waits until an uploaded build is processed, in both `testflight` and `distribution`. `testflight__feedback_digest` brings back testers' screenshots as well.

**Confirmations you can read**
The confirmation window on a Mac was rebuilt; the old one was hard to read. The question is in bold, the details line up, and what the change does sits right above the buttons. No IDs, no codes like `ONE_MONTH` or `TUR`: countries, periods and names are written out.

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-panel.png" alt="Heimdall's confirmation on a Mac: Remove a screenshot from the App Store page? Milowda Test App, iOS 1.0, Turkish; shot2.png will be taken off this page; the file stays in the media library. Buttons: Cancel and Remove." width="552">

Replying to a customer review now asks for your confirmation before the reply goes out.

Heimdall now has 762 tools. Tell me about anything odd you run into :)

### [3.0.0-beta.1] — 2026-10-27

Hi,

3.0 is the biggest change I have made since I started building Heimdall. Through 2.x, as the tool count grew, we had to pile everything together. To keep tools reachable, the same ones were repeated on every server. And putting a single screenshot in place took five steps. In 3.0 I rebuilt all of this from scratch. More done with fewer tools, safer changes in fewer steps.

**Profiles and sub-profiles**
There are now 13 profiles and 50 sub-profiles: `general`, `distribution`, `marketing`, `monetization`, `testflight`, `access` and more.

`general` replaces `app-info`, as in App Store Connect.

Big profiles have more sub-profiles, so you can pick fewer tools. For example, `monetization:subscription` and `monetization:subscription-offers` are 64 tools, where all of `monetization` is 152.

Every profile and sub-profile, with every tool in it, is on the [Profiles](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PROFILES_en.md) page.

**Shared tools in one place: `ASC-Core`**
Some tools Heimdall can't work without, such as finding your apps and searching the tools.

They used to be installed again under every profile.

Now they live in one server, `ASC-Core`, which comes with the install: setup adds `ASC-Core` next to your profiles on its own.

So even with every profile installed, the tool descriptions the AI reads take nearly a fifth less space.

**Four tools for images, videos and files**
App Store Connect's latest update added the Assets Library to its menu.

Now `media__list`, `media__upload`, `media__arrange` and `media__delete` manage every image, video and file in App Store Connect: product page, custom product page, product page optimization, in-app events, Game Center, App Clip, subscription and in-app purchase images, review attachments, background assets, build files… Everything!

That retires 73 raw tools and the old `listing__*` tools. A huge gain in efficiency.

**Send everything to review in one call**
With `release__submit_items`, send in-app purchases, subscriptions, in-app events, custom product pages, product page tests, Game Center items and background assets in one go.

Don't worry: it lists every item before it sends.

**Clearer confirmations**
In apps that can't show the confirmation form (like the Code tab in Claude Desktop), Heimdall opens its own window on a Mac. The AI can neither see that window nor press it.

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-dialog.png" alt="Heimdall's confirmation dialog on a Mac: Remove a screenshot from the App Store page? Milowda Test App, iOS 1.0, Turkish; shot2.png will be taken off this page and stays in the media library. Buttons: Cancel and Remove." width="394">

The window asks what will happen in one sentence: "Remove a screenshot from the App Store page?" Below it are the app, the page and the files by name, with no IDs. And the button says what it does: Remove, Delete, Upload.

**Subscriptions and in-app purchases use Apple's new (v2) tools**
The 185 old operations Apple has deprecated are no longer in the package, and `--include-deprecated` is gone.

**What to do when you switch**
Run `npx -y @erayendes/asc-mcp setup` once and pick your profiles again.

Setup clears out the entries whose profile no longer exists and adds `ASC-Core`.

Heimdall now always runs with a profile. If you have an old entry added without one, delete it from your AI app's settings; setup leaves it alone.

If your AI app has rules that allow Heimdall tools by server name (such as `mcp__ASC-AppInfo__*`), update them to the new names. Until you do, those tools ask for approval again. Not a big deal :)

`asc__load` is gone. For a missing tool, the AI suggests the `register` command to you.

To go back to 2.x, `npx -y @erayendes/asc-mcp@2.8.0 setup` is all it takes.

Heimdall now has 751 tools. If you see anything odd during the beta, I'd love to hear about it.

### [2.8.0] — 2026-10-26

Hi,

The 3.x I'm working on now is the biggest change to Heimdall since I started building it. It will ship as a beta for a while, then replace 2.x. Profiles are reorganised around the work you do, the shared tools every server used to carry move into one server, and multi-step jobs become single-call macros. Moving to 3.x takes one more run of `setup`.

During the beta and for a while after, I'll keep 2.x alive with maintenance fixes. My advice is still to move to 3.x. If you'd rather stay on 2.x no matter what, forking it is in your hands :)

Here's what's in 2.8, the last big 2.x release:

- **Asset Library**
  - An image and video library for your app: upload once, use it on any page. 24 tools in `marketing:asset-library`.
  - Delete several library files with one confirmation (`listing__delete_assets`). The window for deleting a single file also shows which app it belongs to.
- **Subscription offers**
  - `pricing__make_offer` sets up an offer in every country in one go.
  - Introductory offers go country by country; if one stops halfway it picks up where it left off, and `undo` takes it back.
  - Creating a win-back offer with the raw tool works now.
- **Clearer confirmations**
  - Sending a version to review names the app and the platform. If more than one platform is in play, it asks instead of guessing.
  - Deleting a screenshot says which app, version, language and device it is.
  - Changing the name, description or image of a subscription or in-app purchase no longer asks.
  - Some actions now ask first: making the app available or unavailable in a country, ending a pre-order, a product page test, changing a Game Center set, posting a score or achievement for a player. Ending a pre-order and expiring a build can't be undone, so for those you type CONFIRM.
- **Setup**
  - It leaves entries you added yourself alone and only tells you they're there. When it updates its own entries it keeps your settings, such as read-only.
  - The setup page shows Milowda's other projects.
- **Tool count:** Heimdall 2.8 has 929 tools.

### [2.7.1] — 2026-10-16

Unticking an app in setup now removes Heimdall from it. Before, it was left as it was, without a word. The list of changes shows the removal before you press Apply ([#165](https://github.com/erayendes/app-store-connect-mcp/pull/165)).

The browser setup no longer says "Load failed" after it finishes. Nothing had failed; the page asked one more question after setup had already closed ([#165](https://github.com/erayendes/app-store-connect-mcp/pull/165)).

When the AI loads more tools in the middle of a conversation and your app doesn't show them (Claude Desktop's Code tab doesn't), Heimdall no longer tells it to wait for the next turn. Waiting never helped. Reads work right away, and the AI gets the command that adds the tools for good, which it runs once you say yes ([#163](https://github.com/erayendes/app-store-connect-mcp/pull/163)).

### [2.7.0] — 2026-10-14

The nicest improvement you can actually see that I've made so far arrives in this version. Setup can now happen in your browser too, and I recommend you use it.

I changed the setup flow too. You first pick what you need, and Heimdall tells you which key to create for it. For terminal lovers, the flow now works the same way.

We moved to version 2.0 of the MCP library. In practice, not much changes in your life. Heimdall was always good anyway 🙂

Heimdall already asked for your confirmation on some requests. With this version we ask a little more often: steps that release your app, such as sending a version to review or releasing it on the App Store, now ask too.

If your app can't show the confirmation (like the Code tab in Claude Desktop), on a Mac Heimdall asks you in a window of its own. Allow it and it goes ahead; don't, and nothing changes. The window is only for you: the AI can't see it or press it.

For lucky new users, the first run downloads half as many packages, so a faster install awaits them.

When you choose StoreKit 2, you no longer need to enter a bundle ID. Name the app and Heimdall will find it.
When no environment is set, the StoreKit tools now look at Production. Set `ASC_ENVIRONMENT=Sandbox` for the sandbox.

Other than that, it's the Heimdall you know and love.

### [2.6.0] — 2026-10-11

Six new tools, each doing in one step what used to take several. 902 tools in total.

**Change one in-app purchase price.** Pick a country and a new price, and every other price stays as it was. If Heimdall can't read the current prices in full, it changes nothing. It asks you before it runs. (`pricing__set_iap_price`)

**See in-app purchase and app prices by country.** What customers pay and what you receive, today and for any change already scheduled. (`pricing__get_iap_price`, `pricing__get_app_price`)

**Check a subscription before review.** It lists what's missing and the tool that fixes each gap. (`preflight__check_subscription`)

**Send a build to beta groups.** Name the build and the groups. Only builds that are ready go out, and groups that already have it are skipped. (`testflight__assign_build_to_groups`)

**See what testers are saying.** Crashes, feedback and comments from the last two weeks, grouped by build. (`testflight__feedback_digest`)

**Find out why an Xcode Cloud build failed.** The failing steps and tests from the latest failed run. (`ci__diagnose_run`)

**Fixes.** Finding an app by name now works in accounts with more than 200 apps. A package Heimdall depends on (`proxy-addr`) had a security issue; Heimdall never used the affected part, but the fixed version is in.

**Docs.** Setup, profiles, roles and settings each have their own page now, in English and Turkish. The new [Configuration](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_en.md) page lists every setting, such as read-only mode.

### [2.5.0] — 2026-10-01

**The servers have new names.** They now show up as `ASC-Marketing`, `ASC-AppInfo` and so on, instead of `asc-marketing`. Run `setup` again after you update so your app picks up the new names.

### [2.4.2] — 2026-09-29

**Five new tools from Apple's latest API (v4.5).** App performance overviews join `analytics`. In Game Center you can now list, block and unblock players and scores. Blocking hides a player or a score from everyone else, so Heimdall treats it as a public change ([#111](https://github.com/erayendes/app-store-connect-mcp/pull/111)).

**Safer requests and a safer setup.** A path like `.` or `..` can no longer send a request to a different place than intended. Your app's config files, such as `~/.claude.json`, are now written in one go, so an interrupted `setup` can't leave one half-written. Symlinks and file permissions are kept as they were ([#120](https://github.com/erayendes/app-store-connect-mcp/pull/120)).

**One-click Cursor install** links in the README for `analytics`, `marketing` and `app-info` ([#119](https://github.com/erayendes/app-store-connect-mcp/pull/119)). The MCP SDK is updated to 1.30.1.

### [2.4.1] — 2026-09-23

**Performance metrics and diagnostic logs work again.** Three of these tools always failed with error 406. [@roidayan1](https://github.com/roidayan1) found the problem and fixed it. Thank you! ([#106](https://github.com/erayendes/app-store-connect-mcp/pull/106))

### [2.4.0] — 2026-09-18

**Use Heimdall in Xcode 27.** In Xcode, go to Settings → Intelligence → Plug-ins → Add from URL and paste this repository's address. Every profile is its own plug-in, so you choose what you need in Xcode the same way you do in `setup`. Run `setup` first: Xcode has no config file for it to write, and your key stays in the Keychain ([#101](https://github.com/erayendes/app-store-connect-mcp/issues/101)).

### [2.3.0] — 2026-08-25

Three things: submitting a version gets easier, store text in many languages gets a safe workflow, and you can see what your API key is actually allowed to do.

**Submitting a version is one step now.** It used to take three separate calls in a specific order, and if you stopped after the first one, nothing was submitted even though it looked like it had been. `release__submit` does all three in order and tells you which step actually reached Apple.

Before you submit, ask *"Is this version ready?"* `preflight__check_version` checks whether the build is processed, export compliance is answered, the demo account is filled in, and which language is missing a description. Each gap comes with the tool that fixes it. `release__submit` runs this check on its own and won't submit while something is missing.

**Three tools for store text across languages:** an audit, a draft translation and a bulk update. None of them writes anything on its own judgement. The audit reports gaps and stops, the draft covers only the languages you name, and the update reads from a CSV or JSON file you prepared. Keywords especially: good Turkish keywords aren't a translation of the English ones, they're what people in Turkey search for. That call stays yours.

**Ask what your key can reach.** Apple never tells you an API key's role, so you usually found out your key was too narrow from an error halfway through a task. Add `check_capabilities: true` to `asc__status` and it tries five areas and tells you which ones answer.

The guide also gained a "which role do you actually need" section. App Manager covers day-to-day work. Admin is only needed for managing users and for the first analytics report. No API key can reach the agreements, tax and banking page.

An unsigned agreement is now told apart from a narrow key. Both used to return the same error, but one is fixed with a new key and the other only by the account holder signing the agreement.

**Three workflows as commands.** Type `/` in your app and you'll see `release-readiness` (check the version, compare the store text, end with GO or NO-GO), `review-triage` (a briefing, sorted reviews and a draft reply for each) and `price-check` (prices worldwide, then the ones that look like mistakes). Each stops before changing anything: submitting, replying and changing prices are your call. A command only appears when every tool it needs is installed.

**Two more questions answered in one call.** `asc__account_status` answers *"What's waiting on me?"* across all your apps. `listing__diff_metadata` shows what changed in the store text between the live version and the one you're preparing, language by language.

**Smaller things.** Tool search got noticeably better: 54% of real requests now find the right tool in the top three, up from 31%. The approval prompt names the app it's about to change instead of showing an ID. You can refer to apps by name or bundle ID, not only by number. And there's a `.mcpb` bundle for installing from Claude's Connectors menu.

### [2.2.0] — 2026-08-18

Mostly about telling you the truth: about errors, about sizes, and about what a tool actually returns.

**Risky changes ask first again.** Changing a price, giving someone Admin access, deleting a certificate or taking an app off sale now asks for your approval before it runs. Everything else goes through your app's own approval. This had been switched off since 2.0.1 because it misfired in apps that can't show a confirmation; now it only guards these four kinds of change. `--confirm` asks about every change, `--no-confirm` about none.

**Big answers are no longer lost.** Large lists used to be cut short with a note telling you to ask for less, and the rest was simply gone. Getting it meant paying for the whole thing twice. Now the full answer is kept and the reply links to it, so your app can read the rest without any of it passing through the AI. The same goes for the compressed sales and finance reports, which used to come back unusable when cut.

**Errors tell your AI what to do next.** When Apple rejects a request, the error now says whether it's worth retrying, what to try instead, and which field Apple didn't accept.

**The approval prompt uses names.** It used to show raw JSON full of IDs. Now you read the subscription's name instead of `6740…`.

**Read StoreKit transactions as plain data.** Set `ASC_APPLE_ROOT_CERTS` to Apple's root certificates, and the transaction, history and refund tools check each record's signature and return its contents. Without it, you get the signed records as before. Nothing is opened without being checked first. No certificates ship with Heimdall, because an outdated one would quietly make every check fail.

**Fixed:** the startup message now counts the tools your app actually receives. `--include-deprecated` now works with profiles; it silently did nothing before. The description of `subscriptions.prices.list` no longer promises prices it doesn't return, and points to the one-call alternative.

**Apple quietly changed its API.** Sixteen things changed under the same version number (4.4.1). Six of them narrow what Apple accepts, for example `SERVICES` is no longer a bundle ID platform. No tool was added, removed or renamed.

### [2.1.1] — 2026-08-14

**2.1.0 shipped without any of this.** The release was cut two changes behind, so everything below had been waiting since 10 August. Two of these are security fixes, so update instead of staying on 2.1.0.

**Screenshot upload would send any file it could read.** The file path came from the AI, so anything it pointed at, such as a private key, an SSH key or a config file, was read and sent to Apple before anyone noticed it wasn't an image. Heimdall now checks that the file really is a PNG or JPEG, up to 50 MB, before anything leaves your machine.

**The download size limit was checked too late,** after the whole file was already in memory. Oversized downloads are now refused up front and stopped at the limit.

**Six tools returned the first page as if it were everything.** Analytics reports, subscription groups and both StoreKit histories stopped at page one without saying so. A report on page two came back as "no report found", and a subscription past the first 50 groups came back as "not found", which is exactly the message that makes someone create a duplicate.

**Fixed:** a subscription name that matches more than one subscription no longer quietly picks the first. Price reads show the price that's actually in effect, not whichever row Apple sent first. `max_rows` no longer drops rows when given a negative number. A failed registration in one app can no longer remove a working one.

**Security:** results that contain text written by other people (reviews, tester feedback) are now marked as data, not instructions. `ASC_REDACT_PII=1` hides tester names and email addresses; it's off by default. The Docker image no longer runs as root.

### [2.1.0] — 2026-08-10

**Risky tools are labeled.** About 120 tools that move money, ship a release, change who has access or can break code signing looked just like harmless ones in a tool list. Their descriptions now say how risky they are. Apps that ask before risky actions will ask for more tools than before.

**Set one price, and Apple works out the rest.** Give `pricing__equalize_price` one country and one price, and Apple's own exchange rates and tax rules set every other market, for an app, an in-app purchase or a subscription. Try it with `--dry-run` first: you get the full table of prices before anything is sent.

**A subscription's price in every country, in one call.** `pricing__get_subscription_price` used to need a country, so it could only answer for one. Leave the country out and you get every country, grouped by price. In a real account, 175 countries came down to 45 distinct prices in about 1,300 tokens. Country names are included, which Apple doesn't provide anywhere.

**Two things the raw tools couldn't do at all.** `listing__upload_screenshot` uploads a screenshot from start to finish; the raw tool only reserved a slot and never sent the image. `analytics__get_report` downloads the report; the raw tools stopped at a link.

**Fixed:** `listing__get_screenshots` shipped in 2.0.0 but no profile included it. `review_submissions__create` was described as submitting a version. It doesn't: it only opens an empty submission, and an AI that stopped there reported a release that never happened. The tool count shown in four places had drifted to three different numbers.

**Added:** a `heimdall` skill, installed by `register`, for apps that read skill files.

### [2.0.1] — 2026-08-09

**Asking before changes is now opt-in.** Turn it on with `--confirm` or `ASC_CONFIRM_WRITES=1`.

It only works if your app can show a confirmation. An app that says it can, but then can't, answers "declined", which looks exactly like you saying no. So the check was blocking changes that should have worked, and sending people to their app's permissions instead of the real cause. Whether the confirmation appears depends on the app, so the choice belongs to whoever sets up the server.

Nothing is lost while it's off: `--dry-run` still shows what would change, and `--read-only` still removes every tool that can change something.

### [2.0.0] — 2026-08-05

**Every profile changed. Check your setup.** Which tool belonged to which profile used to be guessed from the API address, so eight of the eleven profiles couldn't reach their own data from an app. Each profile's tools are now chosen by hand.

- **13 profiles**, up from 11. New: `access`, `app-clips` and `testflight`.
- **`user-management` is gone**, split into four. A setup that still names it keeps working and explains where its tools went.
- **Every profile changed size.** `app-info` went from 112 tools to 57, so the tool you want may live somewhere else now.

**Sub-profiles.** Narrow a profile with a colon: `monetization` has 204 tools, `monetization:subscription-pricing` has 24. Some tools belong to more than one, so you no longer have to load a whole profile to reach one tool.

**Any tool in your profile, in any app.** `asc__describe` and `asc__call` are there from the start, so nothing depends on your app refreshing its tool list in the middle of a session.

**Setup installs into every app you have.** It finds Claude Code, Claude Desktop, Codex, Antigravity, Cursor, Windsurf and VS Code, and asks which ones to install into. `register` does the same without a terminal, so your AI can install it for you.

**Fixed:** a misspelled filter used to be dropped without a word, and the account's first app came back instead, so changes could land on the wrong app. Tool search returned nothing for questions not written in English, without saying why, and suggested tools the server wouldn't load.

### [1.3.0] — 2026-07-28

A safety release. Every change is now checked on your machine, shown to you before you approve it, and never sent twice by accident.

- **Changes are never retried into duplicates.** If a change gets no answer from Apple, Heimdall tells you the outcome is unknown instead of sending it again.
- **Mistakes are caught before they reach Apple.** All 355 tools that send data check it locally first, so a typo or a wrong value fails with the exact field name.
- **The approval prompt shows what will happen:** the action, what it applies to, the account, a summary of the changes and whether it can be undone. Changes to revenue, deletions, infrastructure and access require typing CONFIRM.
- **`--dry-run`** shows what would be sent, without touching Apple.
- **Safer review tools:** reviews reach the AI as data, not instructions; the numbers are calculated in code, not by the AI; cut-off results say so; and your brand voice comes from the `ASC_REVIEWS_*` settings.
- `asc__status` can list certificates and profiles that expire within 30 days (`check_expirations`).

### [1.2.0] — 2026-07-26

- **Heimdall asks before it changes anything,** so a vague or misread request can't run unchecked. On by default; `ASC_CONFIRM_WRITES=0` turns it off.

### [1.1.4] — 2026-07-25

- The 1.1.3 fix, now on npm: Heimdall starts even before your key is set up. Nothing else changed.

### [1.1.3] — 2026-07-23

- **Heimdall starts without a working key.** The key is read on the first request instead of at startup, so you can browse the tools before setup.

### [1.1.2] — 2026-07-22

- Heimdall can now be listed in the official MCP Registry. Nothing else changed.

### [1.1.1] — 2026-07-22

- **Messages show a command that works without installing anything first:** `npx -y @erayendes/asc-mcp setup` instead of `asc-mcp setup`.

### [1.1.0] — 2026-07-22

- **The project is now called Heimdall.** The npm package and the command stay the same.
- **Docs reorganized:** community files moved to `.github/`, the guide and this changelog to `docs/`. The operation counts were corrected.
- Setup checks your key with Apple before saving it, and reuses a key you've already saved.
- **`account-management` is now `provisioning`**, a name that matches what it does. The old name doesn't work anymore; if you used it, register again.

### [1.0.4] — 2026-07-22

- Fixed: setup no longer quits at the bundle ID question after you pick your profiles.

### [1.0.3] — 2026-07-21

- A profile picker that shows how many tools each profile has and roughly how many tokens it costs.
- Setup now installs the profiles you pick, instead of only printing instructions.
- You can drag the `.p8` file into the terminal instead of typing its path. The config uses `npx`, and the examples no longer contain a real-looking key.

### [1.0.2] — 2026-07-21

- **Profiles:** Heimdall now runs as 11 smaller servers, one per area, all sharing the same key.
- **One shared settings file** at `~/.config/asc-mcp/config.json`.
- 281 duplicate tools removed, down from 1,263 to 982.
- Fixed the sales and finance reports.
- Your private key can live in the **macOS Keychain**, and the docs are now in **English and Turkish**.

### [1.0.1] — 2026-07-19

- The API key table shows the risk of each role.
- The npm package is now `@erayendes/asc-mcp`.

### [1.0.0] — 2026-07-19

- First release: an MCP server for the App Store Connect API, with tools generated from Apple's official OpenAPI specification.
- Review tools that use your AI to read and answer customer reviews.

## Türkçe

### [Yayımlanmamış]

### [3.7.0] — 2026-12-29

- **Test edenler build'i neden göremiyor?** `testflight__build_status` işlenme durumunu, geçerlilik süresini, ihracat uyumluluğunu, beta incelemesini ve test gruplarını tek çağrıda kontrol ediyor. Build'in test edenlere ulaşmasını engelleyen her şeyi, ne yapılacağıyla birlikte, iç ve dış test edenler için ayrı ayrı söylüyor.
- **Gönderiminiz ne durumda?** `release__submission_status` App Review'daki her gönderimi, ne kadar önce gönderdiğinizi ve sıradaki adımın sizde mi Apple'da mı olduğunu gösteriyor. Sürüm henüz gönderilmediyse neyin eksik olduğunu listeliyor.
- **Gönderimi geri çekme.** `release__cancel_submission` inceleme bekleyen ya da incelenmekte olan bir gönderimi geri çekiyor. Önce mutlaka size soruyor, sonra ne zaman yeniden gönderebileceğinizi söylüyor.
- **Build'i TestFlight olmadan test cihazlarına yükleyin.** `ad_hoc__register_devices`, iPhone, iPad ve Apple TV'leri UDID ile kaydediyor, zaten kayıtlı olanları atlıyor. Ardından `ad_hoc__make_profile`, uygulamanızın ad hoc profilini etkin tüm iPhone ve iPad'lerle, tvOS uygulamasında ise etkin tüm Apple TV'lerle oluşturuyor. Eksik cihaz varsa ya da profilin süresi dolduysa veya dolmak üzereyse size sorup eski profilin yerine yenisini oluşturuyor. Sonra uygulamayı Xcode'dan bu profille tekrar dışa aktarırsınız.
- **Build'de eksik cihaz var mı?** `ad_hoc__check_devices`, bir IPA'yı ya da profili okuyor, içinde olmayan etkin cihazları listeliyor ve profilin süresinin dolup dolmadığını söylüyor.
- **App Store dışında satılan Mac uygulamaları için notarization.** `notary__submit` imzaladığınız zip, dmg ya da pkg dosyasını Heimdall'daki App Store Connect API anahtarıyla Apple'a gönderiyor. `notary__status` sonucu gösteriyor. Apple sorun bulursa her sorunun hangi dosyada olduğunu ve nasıl düzeltileceğini de yazıyor. `notary__history` son notarization işlemlerinizi listeliyor.
- **Abonelik tekliflerini imzalama.** `storekit__sign_promotional_offer`, promosyon teklifi için uygulamanıza gereken imzayı yeni JWS biçiminde ya da eski biçimde oluşturuyor. `storekit__sign_introductory_offer` ise müşterinin tanıtım teklifinden yararlanıp yararlanamayacağını belirten imzayı oluşturuyor. İkisi için de App Store Connect API anahtarından ayrı bir In-App Purchase anahtarı gerekiyor. `setup` sırasında StoreKit işlemlerini seçerseniz bu anahtarı da artık orada ekleyebilirsiniz.
- **Apple gönderimi kabul etmediğinde hata mesajları daha açık.** Apple çoğu zaman yalnızca öğenin durumunun uygun olmadığını ("is not in valid state") söylüyor. Heimdall artık Apple'ın bu hatayla birlikte gönderdiği nedenleri de (örneğin yanıtlanmamış bir yaş sınırı sorusu) gösteriyor ve her birini nasıl düzelteceğinizi söylüyor.
- **İçinde abonelik olan abonelik grubunu silmek.** Apple'ın hatasına artık ne yapılacağı ekleniyor: önce gruptaki abonelikleri, sonra grubu silin. Apple bir düzenlemeyi öğenin o anki durumu (örneğin incelemede olması) yüzünden reddettiğinde de hata artık bir değeri değiştirmenizi değil, o durumu kontrol etmenizi söylüyor.
- **Hiçbir yapay zeka uygulamasında Mogut yoksa setup onu yine öneriyor.** Mogut, App Store büyüme aracım. Eski bir kurulumdan kalan `~/.mogut` klasörü yüzünden Mogut kurulu sayılıyordu: setup Mogut'u önermeyi bırakıyor, Heimdall'ın ipuçları da uygulamanın çağıramadığı Mogut araçlarını öneriyordu. Artık Mogut yalnızca bir MCP ayarında kayıtlıysa kurulu sayılıyor: yapay zeka uygulamalarınızın kendi ayarlarında ya da açık projenin `.mcp.json` gibi dosyalarında.
- **`media__upload` anahtar ve şifre tutulan klasörleri artık okumuyor.** `~/.ssh` ve `~/.aws` gibi klasörlerdeki ve Heimdall'ın kendi ayar klasöründeki dosyaları reddediyor. Heimdall'ın kullandığı App Store Connect anahtarını da hiçbir zaman yüklemiyor. Diğer klasörler eskisi gibi çalışıyor; yüklemeyi belirli klasörlerle sınırlamak isterseniz o klasörleri yeni [`ASC_UPLOAD_DIR`](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_tr.md) ayarına yazın.
- **Çeviri dosyaları daha sıkı kontrol ediliyor.** `metadata_ai__apply_localizations` artık yalnızca 1 MB'a kadar olan `.csv` ve `.json` dosyalarını okuyor ve dosyanın tam yolunu istiyor. Dosya okunamazsa hata mesajı bunun nedenini söylüyor, ama dosyanın içeriğini göstermiyor.
- **İstekler hatalı bir ID yüzünden artık yanlış yere gitmiyor.** ID yerine yalnızca `.` ya da `..` yazılırsa veya adreste `/../` geçerse istek Apple API'sinin başka bir bölümüne gidebiliyordu. Heimdall artık ikisini de reddediyor. `com.example.app` gibi içinde nokta olan ID'ler çalışmaya devam ediyor.
- **Daha az bekleme.** Bazı araçlar artık Apple'a istekleri tek tek göndermek yerine aynı anda birkaç istek gönderiyor. Bu; analiz raporları, TestFlight geri bildirimleri, yayın öncesi kontroller, Xcode Cloud build'lerinde sorun bulma ile sayfa görselleri ve videoları için geçerli. Fiyat araması, fiyatı bulduğu anda duruyor. Heimdall'ın kendisi de daha hızlı açılıyor.
- **Kurulum sayfasını ve yazma kaydı sayfasını kullanmak kolaylaştı.** Yazıların ve kenarlıkların kontrastı arttı, klavyeyle gezinirken hangi düğmede olduğunuz açıkça görülüyor ve iki sayfa da dar pencerelere sığıyor. Kurulumdaki küçük düğmelere tıklamak artık daha kolay. Ekran okuyucular seçenekleri ve alanları okuyabiliyor; yeni bir adım açıldığında ya da hata çıktığında da haber veriyor.
- **Kullanım verilerine destek penceresi de eklendi.** Heimdall, Mac'te ilk sürümünüzü incelemeye göndermek gibi güzel bir işten sonra ara sıra destek isteyen bir pencere gösteriyor. Anonim kullanım verileri artık bu pencerenin hangi işten sonra çıktığını ve hangi düğmeyi seçtiğinizi de içeriyor. Sunucunun `env` ayarında `ASC_NO_FUNDING=1` pencereyi, `HEIMDALL_TELEMETRY=0` kullanım verilerini kapatır. Gönderilen her şey [gizlilik belgesinde](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md#telemetry) yazıyor.
- **On bir yeni araç.** Heimdall artık 801 araç içeriyor.

### [3.7.0-beta.2] — 2026-12-28

- **Gönderiminiz ne durumda?** `release__submission_status` App Review'daki her gönderimi, ne kadar önce gönderdiğinizi ve sıradaki adımın sizde mi Apple'da mı olduğunu gösteriyor. Sürüm henüz gönderilmediyse neyin eksik olduğunu listeliyor.
- **Gönderimi geri çekme.** `release__cancel_submission` inceleme bekleyen ya da incelenmekte olan bir gönderimi geri çekiyor. Önce mutlaka size soruyor, sonra ne zaman yeniden gönderebileceğinizi söylüyor.
- **Apple gönderimi kabul etmediğinde hata mesajları daha açık.** Apple çoğu zaman yalnızca öğenin durumunun uygun olmadığını ("is not in valid state") söylüyor. Heimdall artık Apple'ın bu hatayla birlikte gönderdiği nedenleri de (örneğin yanıtlanmamış bir yaş sınırı sorusu) gösteriyor ve her birini nasıl düzelteceğinizi söylüyor.
- **App Store dışında satılan Mac uygulamaları için notarization.** `notary__submit` imzaladığınız zip, dmg ya da pkg dosyasını Heimdall'daki anahtarla Apple'a gönderiyor. `notary__status` sonucu gösteriyor. Apple sorun bulursa araç, her sorunun hangi dosyada olduğunu ve nasıl düzeltileceğini de yazıyor. `notary__history` son gönderimlerinizi listeliyor.
- **Abonelik tekliflerini test etmek için imza.** `storekit__sign_promotional_offer`, uygulamanızın promosyon teklifini gösterebilmesi için gereken imzayı yeni JWS biçiminde ya da eski biçimde oluşturuyor. `storekit__sign_introductory_offer` ise müşterinin tanıtım teklifinden yararlanıp yararlanamayacağını belirten imzayı oluşturuyor. İkisi için de App Store Connect API anahtarından ayrı bir In-App Purchase anahtarı gerekiyor. `setup` sırasında StoreKit işlemlerini seçerseniz bu anahtarı da artık orada ekleyebilirsiniz.
- **Yedi yeni araç.** Heimdall artık 798 araç içeriyor.

### [3.7.0-beta.1] — 2026-12-28

- **Test edenler build'i neden göremiyor?** `testflight__build_status` işlenme durumunu, geçerlilik süresini, ihracat uyumluluğunu, beta incelemesini ve test gruplarını tek çağrıda kontrol ediyor. Build'in test edenlere ulaşmasını engelleyen her şeyi, ne yapılacağıyla birlikte, iç ve dış test edenler için ayrı ayrı söylüyor. Heimdall artık 791 araç içeriyor.
- **İçinde abonelik olan abonelik grubunu silmek.** Apple'ın hatasına artık ne yapılacağı ekleniyor: önce gruptaki abonelikleri, sonra grubu silin. Apple bir düzenlemeyi öğenin o anki durumu (örneğin incelemede olması) yüzünden reddettiğinde de hata artık bir değeri değiştirmenizi değil, o durumu kontrol etmenizi söylüyor.
- **Hiçbir yapay zeka uygulamasında Mogut yoksa setup onu yine öneriyor.** Eski bir kurulumdan kalan `~/.mogut` klasörü Mogut kurulu sayılıyordu: setup Mogut'u önermeyi bırakıyor, Heimdall'ın ipuçları da uygulamanın çağıramadığı Mogut araçlarını söylüyordu. Artık Mogut yalnızca bir MCP ayarında kayıtlıysa kurulu sayılıyor: yapay zeka uygulamalarınızın kendi ayarlarında ya da açık projenin `.mcp.json` gibi dosyalarında.
- **`media__upload` anahtar ve şifre tutulan klasörleri artık okumuyor.** `~/.ssh` ve `~/.aws` gibi klasörlerdeki ve Heimdall'ın kendi ayar klasöründeki dosyaları reddediyor. Heimdall'ın kullandığı App Store Connect anahtarını da hiçbir zaman yüklemiyor. Diğer klasörler eskisi gibi çalışıyor; yüklemeyi belirli klasörlerle sınırlamak isterseniz o klasörleri yeni [`ASC_UPLOAD_DIR`](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_tr.md) ayarına yazın.
- **Çeviri dosyaları daha sıkı kontrol ediliyor.** `metadata_ai__apply_localizations` artık yalnızca 1 MB'a kadar olan `.csv` ve `.json` dosyalarını okuyor ve dosyanın tam yolunu istiyor. Dosya okunamazsa hata mesajı bunun nedenini söylüyor, ama dosyanın içeriğini göstermiyor.
- **İstekler hatalı bir ID yüzünden artık yanlış yere gitmiyor.** ID yerine yalnızca `.` ya da `..` yazılırsa veya adreste `/../` geçerse istek Apple API'sinin başka bir bölümüne gidebiliyordu. Heimdall artık ikisini de reddediyor. `com.example.app` gibi içinde nokta olan ID'ler çalışmaya devam ediyor.
- **Daha az bekleme.** Bazı araçlar artık Apple'a istekleri tek tek göndermek yerine aynı anda birkaç istek gönderiyor. Bu; analiz raporları, TestFlight geri bildirimleri, yayın öncesi kontroller, Xcode Cloud derleme sorunları ile sayfa görselleri ve videoları için geçerli. Fiyat araması, fiyatı bulduğu anda duruyor. Heimdall'ın kendisi de daha hızlı açılıyor.
- **Kurulum sayfasını ve yazma kaydı sayfasını kullanmak kolaylaştı.** Yazıların ve kenarlıkların kontrastı arttı, klavyeyle gezinirken hangi düğmede olduğunuz açıkça görülüyor ve iki sayfa da dar pencerelere sığıyor. Kurulumdaki küçük düğmelere tıklamak artık daha kolay. Ekran okuyucular seçenekleri ve alanları okuyabiliyor; yeni bir adım açıldığında ya da hata çıktığında da haber veriyor.

### [3.6.3] — 2026-12-15

- 🛡️ **Güvenlik düzeltmeleri: [anciltech](https://github.com/anciltech)'e teşekkürler.** anciltech, Heimdall'ın kodunu büyük bir özenle inceledi ve bulduğu dört güvenlik sorununu herkese duyurmadan önce bize özel olarak bildirdi. Her birinin nasıl doğrulanacağını da açıkça anlattı. Dördünü de inceledik ve bu sürümde düzelttik. Ayrıntılar [güvenlik bildiriminde](https://github.com/erayendes/app-store-connect-mcp/security/advisories/GHSA-q25q-36fg-xc3v). Güncellemenizi öneririz.

### [3.6.2] — 2026-12-15

- İlk çalıştırmadaki telemetri bilgisi kaldırıldı. Ne toplandığı ve nasıl kapatılacağı README'de anlatılıyor.

### [3.6.1] — 2026-12-11

- **Heimdall artık anonim kullanım istatistikleri topluyor.** Hangi araçların çağrıldığını, başarılı olup olmadığını, ne kadar sürdüğünü (süre aralıkları halinde), hata türünü (auth, forbidden, agreement, rate limit, conflict ya da other) ve profil ile yapay zekâ uygulamanızın adı gibi birkaç ayarı kaydeder. Ne sorduğunuzu, araç argümanlarını, dosya yollarını, adları, kimlikleri ve anahtarları hiç kaydetmez. İlk çalıştırmada bununla ilgili tek satırlık bir bilgi yazdırılır. Kapatmak için `HEIMDALL_TELEMETRY=0` ya da `DO_NOT_TRACK=1` tanımlayın; CI'da ve Heimdall bir git deposundan çalışırken de kapalıdır. Tarayıcıdaki kurulum sayfası, Google Analytics betiğini yalnızca telemetri açıkken yükler ve sayfanın tek kullanımlık bağlantı kodunu Google'a hiç göndermez. Ayrıntılar [Gizlilik](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md) sayfasında yer alıyor.
- **Kurulum yeri artık sizin seçiminiz.** Tarayıcıdaki kurulum "All projects" işaretli başlıyordu. Artık devam etmeden önce Heimdall'ın nereye kurulacağını siz seçersiniz.
- **Claude Desktop uyarısı yalnızca gerektiğinde çıkıyor.** Sayfa, Claude Desktop'tan çıkmanızı yalnızca "All projects" seçtiğinizde istiyor, çünkü Claude Desktop'un ayarları yalnızca bu seçenekte değişiyor. Terminaldeki kurulum da çıkmanızı yalnızca uygulama listesinde Claude'u seçtiğinizde istiyor.

### [3.6.0] — 2026-12-10

- **Heimdall, Mogut'u öneriyor.** Mogut, App Store büyüme aracım; Heimdall'ın anahtarını kullanıyor. Bazı yanıtların sonunda artık Mogut hakkında bir satır var. Bu satır yorumları ayıkladıktan, bir fiyatı değiştirdikten ya da bir analiz raporu okuduktan sonra çıkıyor; Heimdall'ın yapmadığı bir işi (rakipler, anahtar kelime araştırması, Apple Ads) aradığınızda da. Her konu için oturumda bir kez gösteriliyor. Mogut kurulu değilse satır nasıl kurulacağını, kuruluysa hangi Mogut aracının kullanılacağını söylüyor. `doctor` ve `register` da Mogut'tan söz ediyor; `setup`'ta Heimdall ile birlikte Mogut'u da kurmak için bir kutu var.
- **Setup, Mogut'taki anahtarı kullanıyor.** Mogut kuruluysa ve Heimdall kurulu değilse `setup`, `.p8` dosyasını yeniden istemek yerine Mogut'un anahtarını öneriyor, Apple'da deniyor ve rolünün seçtiğiniz profillere yetip yetmediğini söylüyor. Ardından Mogut anahtarı Heimdall'ın ayarlarından okuyor; iki araç tek anahtarla çalışıyor.
- **Art arda ekran görüntüsü değişikliklerine tek onay.** Medya araçları da artık "Bu tür değişiklik için 10 dakika tekrar sorma" kutusunu gösteriyor; elli dilde eski ekran görüntülerini kaldırıp yenilerini yüklemek artık yüzlerce pencere demek değil. Kutu bir aracın tek bir eylemini kapsar.
- **Tek yüklemede on ekran görüntüsüne kadar.** `media__upload` artık `file_paths` alıyor: kütüphaneye ya da bir sayfaya en fazla on dosya önce denetlenir, sonra tek onayla bu sırayla yüklenip yerleştirilir.
- **`doctor` proje bazında kurulan Heimdall'ı görüyor.** Kendi dosyalarında Heimdall bulunan projeleri artık "Projects:" başlığı altında, genel ayarlardaki denetimlerle birlikte listeliyor.

### [3.6.0-beta.2] — 2026-12-09

- **Heimdall, Mogut'u öneriyor.** Mogut, App Store büyüme aracım; Heimdall'ın anahtarını kullanıyor. Bazı yanıtların sonunda artık Mogut hakkında bir satır var. Bu satır yorumları ayıkladıktan, bir fiyatı değiştirdikten ya da bir analiz raporu okuduktan sonra çıkıyor; Heimdall'ın yapmadığı bir işi (rakipler, anahtar kelime araştırması, Apple Ads) aradığınızda da. Her konu için oturumda bir kez gösteriliyor. Mogut kurulu değilse satır nasıl kurulacağını, kuruluysa hangi Mogut aracının kullanılacağını söylüyor. `doctor` ve `register` da Mogut'tan söz ediyor; `setup`'ta Heimdall ile birlikte Mogut'u da kurmak için bir kutu var.
- **Setup, Mogut'taki anahtarı kullanıyor.** Mogut kuruluysa ve Heimdall kurulu değilse `setup`, `.p8` dosyasını yeniden istemek yerine Mogut'un anahtarını öneriyor, Apple'da deniyor ve rolünün seçtiğiniz profillere yetip yetmediğini söylüyor. Ardından Mogut anahtarı Heimdall'ın ayarlarından okuyor; iki araç tek anahtarla çalışıyor. Mogut yalnızca okuma yaptığı için anahtarının rolü sınırlı olabilir. Bu anahtarla değişiklik yapılamıyorsa Heimdall'ı salt okunur kurun ya da yeni bir anahtar oluşturun.
- **Yorum sıralaması ve günlük özet yanıtlara odaklanıyor.** İkisi de artık hangi yorumu önce yanıtlayacağınızı seçmenize yardım ediyor. Haftalar boyunca yorum trendleri ve rakip karşılaştırması için, kuruluysa Mogut'u öneriyor.
- **`doctor` proje bazında kurulan Heimdall'ı görüyor.** Heimdall'ı her projenin kendi dosyalarına (`.mcp.json`, `.codex/config.toml` gibi) eklediyseniz `doctor` her uygulama için "Heimdall kaydı yok, setup çalıştırın" diyordu. Artık bu projeleri "Projects:" başlığı altında, genel ayarlardaki denetimlerle birlikte listeliyor. Yalnızca proje kaydı olan bir uygulama için de artık setup çalıştırmanızı istemiyor.
- **Codex için yersiz "Config could not be read in full" uyarısı kalktı.** Yalnızca başka MCP sunucuları bulunan bir Codex ayar dosyası okunamıyor diye gösteriliyordu. `doctor` bu uyarıyı artık yalnızca dosyada okuyamadığı bir Heimdall kaydı varmış gibi göründüğünde veriyor.

### [3.6.0-beta.1] — 2026-12-06

- **Art arda ekran görüntüsü değişikliklerine tek onay.** Medya araçları da artık "Bu tür değişiklik için 10 dakika tekrar sorma" kutusunu gösteriyor; elli dilde eski ekran görüntülerini kaldırıp yenilerini yüklemek artık yüzlerce pencere demek değil. Kutu bir aracın tek bir eylemini kapsar: sayfalardan ekran görüntüsü kaldırmaya verilen izin, kütüphaneden dosya silmeyi, arşivlemeyi ya da `replace: true` ile yüklemeyi kapsamaz; onlar ayrıca sorulur.
- **Tek yüklemede on ekran görüntüsüne kadar.** `media__upload` artık `file_paths` alıyor: kütüphaneye ya da bir sayfaya en fazla on dosya önce denetlenir, sonra tek onayla bu sırayla yüklenip yerleştirilir. Biri tamamlanmazsa yükleme orada durur ve kalan dosyaları söyler; böylece yeniden denemede hiçbir dosya iki kez yüklenmez.

### [3.5.0] — 2026-12-04

> ⚠️ **474 aracın adı değişti.** Antigravity ve Cursor araç adının önüne sunucunun adını ekliyor, tam adı 64 karakteri aşan aracı da habersizce kapatıyordu. Heimdall'ın araç adları artık her uygulamaya sığacak kadar kısa (`app_store_version` → `asv`, `localization` → `loc`, `game_center` → `gc`). Bir uygulamanın izin ayarlarında Heimdall araçlarına adıyla izin verdiyseniz ya da kendi istemlerinizde, betiklerinizde araç adı geçiyorsa o adları güncelleyin. Eski adlar `asc__call` ve `asc__describe` ile çalışmaya devam ediyor; `asc__search_tools` yeni adları buluyor. Sorunu bildiren [@jihongboo](https://github.com/jihongboo)'ya teşekkürler (#241).

- **Heimdall yalnızca seçtiğiniz projelerde.** Kurulum önce Heimdall'ın nereye kurulacağını soruyor: eskisi gibi her projede ya da seçilen projelerde. Seçilen projelerde tarayıcı kurulumu projelerinizi listeliyor, her proje için ayrı profil seçtiriyor ve Heimdall'ı o projenin kendi klasörüne yazıyor; Heimdall yalnızca orada görünüyor. Heimdall kurulu bir projenin işaretini kaldırırsanız Heimdall oradan çıkarılıyor; plan bunu Install'dan önce gösteriyor. Aynısını komut satırında `register --scope=project` yapıyor.
- **Anahtarı olmayan sunucu, nasıl kurulacağını söylüyor.** App Store Connect anahtarı olmayan bir bilgisayarda başlayan profil önceden bağlanamıyordu; nedeni yalnızca bir log'da kalıyordu. Artık tek araçla, `asc__setup_needed` ile başlıyor: yapay zekâya sizden `setup`'ı çalıştırmanızı istemesini ya da sunucu, kullanmadığınız ortak bir projeyle geldiyse onu kapatmasını söylüyor.
- **Bir istemi kopyalayıp başlayın.** Kurulumun tamamlanma ekranında kopyalanacak istemler ve ipuçları var: günlük dille istekte bulunma, riskli değişiklikleri onaylama, eksik bir aracı bulma.

### [3.5.0-beta.2] — 2026-11-30

- **Her projenin kendi profilleri var.** Tarayıcı kurulumu artık dört adım: projeleri seçin, her birinin profillerini belirleyin, anahtarınızı ekleyin, ardından planı gözden geçirip yapay zekâ uygulamalarını ve değişikliklerde onay ayarını seçin. Uygulamalar seçili tüm projeler için bir kez seçilir; Install'dan önce hiçbir şey yazılmaz.
- **Bir istemi kopyalayıp başlayın.** Tamamlanma ekranında istemler için kopyalama düğmeleri ve ipuçları var: günlük dille istekte bulunma, riskli değişiklikleri onaylama, eksik aracın profilini bulup setup'ı yeniden çalıştırma ve bir sorun olduğunda `doctor` kullanma.
- **Heimdall'ı bir projeden çıkarmak için işaretini kaldırın.** Heimdall kurulu bir projenin işareti kaldırılırsa Heimdall oradan çıkarılır; plan bunu Install'dan önce gösterir. Yorum yanıtlarının üslubu, yasaklı ifadeler ve destek adresi artık yalnızca terminaldeki kurulumda soruluyor.

### [3.5.0-beta.1] — 2026-11-30

- 🐞 **Antigravity'de ve Cursor'da bug:** Bu iki uygulama araç adının önüne sunucunun adını ekliyor. Adı 64 karakteri aşan aracı da habersizce kapatıyordu. 474 aracın adını kısaltarak bu sorunun önüne geçtik. Eski adlar `asc__call` ve `asc__describe` ile çalışmaya devam ediyor; `asc__search_tools` yeni adları da buluyor. Bir uygulamanın izin ayarlarında Heimdall araçlarına adıyla izin verdiyseniz o adları güncelleyin. Sorunu bildiren [@jihongboo](https://github.com/jihongboo)'ya teşekkürler (#241).
- **Heimdall yalnızca seçtiğiniz projelerde.** Kurulum artık ilk adımda Heimdall'ın nereye kurulacağını soruyor. "Her projede" seçeneği eskisi gibi Heimdall'ı uygulamaların genel ayarlarına ekler. "Seçilen projelerde" seçeneği projelerinizi listeler; her proje için Heimdall'ı hangi uygulamada (Claude Code, Codex, Antigravity…) kullanacağınızı işaretlersiniz. Heimdall o projenin klasörüne yazılır ve yalnızca orada görünür.
- **Anahtarı olmayan sunucu, nasıl kurulacağını söyler.** App Store Connect anahtarı olmayan bir bilgisayarda başlayan profil önceden bağlanamıyordu; nedeni yalnızca bir log'da kalıyordu. Artık tek araçla, `asc__setup_needed` ile başlıyor: yapay zekâya sizden `setup`'ı çalıştırmanızı istemesini ya da sunucu, kullanmadığınız ortak bir projeyle geldiyse onu kapatmasını söylüyor.

### [3.4.0] — 2026-11-26

- **Onay penceresi Enter ile onaylamıyor.** Pencere öne geldiği için başka bir pencereye yazarken basılan Enter ya da Boşluk, bir değişikliği görülmeden onaylayabiliyordu. Artık yalnızca düğmeye tıklamak onaylıyor; Esc yine iptal ediyor ve klavye odağı İptal'de başlıyor.
- **TestFlight build'ini göndermek daha az çağrı sürüyor ve yarıda kalan bir çağrıdan sonra da tamamlanıyor.** `testflight__assign_build_to_groups`, istenirse build'in What to Test metnini dil dil yazıyor ve build'i beta app review'a gönderiyor; hepsi zaten sorduğu tek onayla. Her adım önce neyin yapıldığına bakıyor: yarıda kalan bir çağrıdan sonra yeniden çağırmak, yapılanları tekrarlamadan kalanı bitiriyor ve yanıt her adımı tek tek bildiriyor.
- **Bir build iki kez yüklenmiyor.** `media__upload`, Apple'da aynı sürüm ve build numarasıyla bir yükleme olup olmadığına bakıyor. Varsa hiçbir şey yüklemiyor ve öncekinin durumunu söylüyor: hâlâ işleniyor, bitti ya da başlayıp hiç tamamlanmadı; tamamlamak ya da silmek için kimliğiyle birlikte. Yarıda kalan bir yükleme çağrısından sonra "yüklendi mi?" diye tahmin etmek gerekmiyor.
- **Heimdall'ın neyi değiştirdiğini görün.** `npx -y @erayendes/asc-mcp audit`, yazma kaydını tarayıcınızda bir sayfa olarak açar: her yazma için bir satır; ne zaman, ne yapıldığı, değişiklik, nasıl onaylandığı ve Apple'ın cevabı. Uygulamaya, güne ve sonuca göre süzülebilir, başarısız yazmalar öne çıkar. Sayfa bilgisayardaki kayıttan üretilip diskten açılır; hiçbir yere bir şey gönderilmez.
- **Apple'ın spesifikasyonu 4.6.1.** `monetization:subscription`'a dört yeni abonelik fiyatı aracı geldi: planlanan bir fiyat değişikliğinin her ülkede ne yapacağını (mevcut abonelerin eski fiyatı koruyup korumayacağını) gösteren önizleme, adede göre fiyat kademeleri ve bunların dünya geneli eşitlemesi, bir abonelik fiyatının kademeleri. Önizleme ve eşitleme yalnızca hesap yapar, bu yüzden onay istemez. Heimdall artık 790 araç içeriyor.
- **Hatalar bir sonraki adımı söylüyor.** Apple'ın bazı hataları neyin yanlış gittiğini söylüyor ama ne yapılacağını söylemiyor: zaten var olan bir dil çevirisi, ülkesi verilmemiş bir tanıtım teklifi, beta incelemeye gönderilen ikinci bir build. Canlı hesaplarda görülenler için Heimdall'ın döndürdüğü hata artık çözümü de söylüyor; böylece yapay zekâ aynı çağrıyı tekrarlamak yerine çağrıyı düzeltiyor. Yenileri karşılaştıkça ekleniyor.

### [3.3.0] — 2026-11-24

- **Setup, Heimdall'ın değişikliklerde ne kadar dikkatli olacağını soruyor.** Riskli değişikliklerden önce sorsun (varsayılan), her değişiklikten önce sorsun ya da salt okunur olsun. Cevap anahtarınızın yanına kaydedilir; böylece her profil ona uyar ve hiçbir uygulamanın ayarına dokunulmaz, setup yeniden çalışınca da korunur. `register --read-only` (ya da `--confirm`, `--confirm-risky`) aynı ayarı anahtar olmadan yapar; yapay zekâ uygulamanız bunu sizin için yapabilir. Geçerli modu `asc__status` gösterir. Salt okunur mod eskiden her Heimdall kaydına elle bayrak eklemek demekti.
- **Setup, yorum yanıtlarının üslubunu soruyor.** Yorum yanıtlarını seçtiğinizde marka sesini, yanıtta asla geçmemesi gereken ifadeleri ve destek adresini sorar; hepsi isteğe bağlı. Bunlar eskiden yalnızca ortam değişkeniydi ve setup yeniden çalışınca kayboluyordu. Değişkenler hâlâ çalışıyor ve önceliklidir.
- **Aboneliğin bütün ülkelerde fiyatlanması tamamlanıyor.** `pricing__equalize_price` aboneliğin fiyatını ülke ülke, yaklaşık 175 yazmayla kuruyor; yapay zekâ uygulamaları ise bir araç çağrısını yaklaşık bir dakikada bırakıyor. Her çağrı ilk ülkeden yeniden başladığı için tekrar çağırmak aynı ülkeleri yeniden yazıyor, süre yine doluyor ve kalan ülkelere hiç ulaşılamıyordu. Artık çağrı bu sınırdan önce durup kaç ülke kaldığını söylüyor; yeniden çağrıldığında fiyatı zaten doğru olan ülkeleri atlıyor.
- **Bütün değişiklik için tek onay.** Onaylanmış bir yazma, istemcinin zaman aşımından önce ya da bir hatada yarıda kalırsa, aynı argümanlarla on dakika içinde yeniden çağrıldığında onay tekrar sorulmuyor: onay ilk kırk ülke için değil, bütün ülkeler için verildi. Argümanlar değişirse, sürüm gönderimlerinde ve medya yazmalarında onay yine her seferinde soruluyor. Denetim kaydı bu çağrıları `continued` olarak yazıyor.
- **"Bu tür değişiklik için 10 dakika tekrar sorma."** Onay formunda ve macOS penceresinde, aynı yazmanın tek tek yapıldığı seriler için bir kutu var; örneğin ekran görüntülerini birer birer silmek. İşaretlenirse bu tür değişiklik on dakika boyunca sorulmadan yapılır. Kutu işaretsiz gelir; sürüm gönderimleri ve medya yazmaları bu kutuyu göstermez.

### [3.2.0] — 2026-11-19

- **Heimdall güncelleme çıktığında söylüyor.** Günde bir kez arka planda npm'e kanalınızdaki (stable ya da beta) en yeni sürümü sorar. Yeni bir sürüm varsa günün ilk cevabına yapay zekânızın size iletmesi için bir not ekler: uygulamanızı yeniden başlatın, yeni sürüm kendiliğinden açılır; npx her zaman en yenisini çalıştırır. `asc__status` ve `doctor` da gösterir. `ASC_NO_UPDATE_CHECK=1` kontrolü kapatır; [Gizlilik](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md) sayfasında yazıyor.
- **Heimdall internet olmadan açılıyor.** npx her açılışta npm'e en yeni sürümü soruyordu; internet yokken bir dakikadan fazla bekliyordu. Bu, yapay zekâ uygulamalarının bekleme süresinden uzun olduğu için Heimdall uygulama yeniden başlatılana kadar başarısız görünüyordu. Girişler artık `--prefer-offline --no-audit` ile başlıyor ve bilgisayardaki kopyadan yaklaşık bir saniyede açılıyor. Yeni sürümler yine geliyor: Heimdall her yeni sürümü arka planda bu kopyaya indiriyor, güncelleme notu da ancak indirme bitince çıkıyor. Mevcut girişleri taşımak için `setup` ya da `register`'ı bir kez çalıştırın; `doctor` hâlâ npm üzerinden açılan girişleri gösterir.
- **Setup vendor numaranızı hatırlıyor.** Tarayıcıda yeniden açtığınızda kayıtlı numara dolu gelir.
- **İki harfli ülke kodları çalışıyor.** `TR`, `us` ya da `tur` yazdığınızda Heimdall Apple'a `TUR` ve `USA` gönderir. Apple üç harfli ISO kodunu ister ve iki harfliye hata yerine boş liste döndürür; bu yüzden ABD'de fiyatı olan bir abonelik "fiyat yok" diye okunabiliyordu. Çeviri App Store'un 175 ülkesinin hepsini ve bütün araçları kapsar: ham araçların ülke filtreleri, StoreKit'in mağaza kodları ve istek gövdesindeki ülkeler de dahil. Onaydan önce yapılır; onay penceresinde gönderilecek kodu görürsünüz.
- **Apple API'sinin söylemedikleri.** Yeni bir sayfa, [docs/PITFALLS_tr.md](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PITFALLS_tr.md), canlı hesaplarda karşılaştığımız tuzakları topluyor: doğru görünüp yanlış olan cevaplar, yanlış yöne gönderen hata kodları, sıra kuralları ve yalnızca web sitesinden yapılabilenler. Her birinin altında Heimdall'ın ne yaptığı yazıyor.

### [3.1.1] — 2026-11-16

Bu sürümde kod değişikliği yok; npm sayfasını depoyla aynı hale getiriyor.

- **Yeni README.** Daha kısa ve yeniden benim kelimelerimle; güncel rakamlar ve tek tık Cursor ve VS Code kurulumu dahil bütün rozetler tek satırda.
- **Ayrıntılar kendi sayfasında.** 786 aracın nasıl sayıldığı ve medya araçlarının neleri yönettiği artık [Profiller](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PROFILES_tr.md) sayfasında; onay basamakları [Yapılandırma](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_tr.md) sayfasında.
- **Gizlilik politikası.** [docs/PRIVACY.md](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PRIVACY.md) Heimdall'ın neyi okuduğunu, bilgisayarınızda neyi sakladığını ve verinin nereye gittiğini anlatıyor.
- **Eklentiler:** her eklenti Heimdall simgesini, "Heimdall · General" gibi bir görünen adı ve gizlilik politikası bağlantısını taşıyor.

### [3.1.0] — 2026-11-13

Selam,

3.0'da araçların ve profillerin yapısını baştan kurmuştuk. 3.1 ise birinin Heimdall'ı ilk gördüğü andaki ilk on dakikaya odaklanıyor: henüz profil ya da anahtar yokken başlayabilmek, kurulumdaki bir sorunu yerelde kontrol edebilmek ve eklentileri sürüme sabitlemek.

#### Profilsiz salt okunur başlangıç: `ASC-Default`

Heimdall'ı bir profil vermeden başlattığınızda artık **ASC-Default** açılıyor: `core`, `general` ve `analytics` tek süreçte, `ASC_READ_ONLY=false` ayarlansa bile zorunlu salt okunur olarak çalışıyor.

Kimlik bilgileri olmadan araçları listeleyebilirsiniz; hesabınızdaki canlı verileri okumak için yine bir API anahtarı gerekiyor. Sunucu talimatları ve `asc__status`, varsayılan kümeyi açıklıyor ve tam kullanım için terminalde `npx -y @erayendes/asc-mcp setup` çalıştırmanızı öneriyor. Bilinmeyen veya kaldırılmış profil adları (`app-info` gibi) hâlâ yalnızca `asc__profile_unknown` sunuyor.

#### Kurulumu yerelde kontrol edin: `doctor`

`npx -y @erayendes/asc-mcp doctor` eklendi. Makinenizdeki durumu özetleyen salt okunur bir yerel rapor veriyor:

- Node ve `@erayendes/asc-mcp` sürümleri ile `stable` / `beta` yayın kanalı,
- bulunan her MCP istemcisi, içindeki Heimdall kayıtları ve seçili profiller,
- her istemci ayarında `ASC-Core`'un kayıtlı olup olmadığı (ya da `--with-core` ile dahil edilip edilmediği),
- ortam değişkenlerinden veya ortak yapılandırmadan kimlik bilgilerinin bulunabilirliği (Keychain öğesinin varlığı veya anahtar dosyasının okunabilirliği) ve eksik olan her şey için bir sonraki adım.

`doctor` dosyaları değiştirmez, istemci CLI'larını çalıştırmaz, özel anahtarın içeriğini hiç okumaz ve ağ isteği yapmaz. Apple ile canlı bağlantı kontrolü yine `asc__status` ile yapılır.

#### Hazır istemler ve "API anahtarım yok" yolu

- **Kurulumdan sonra üç örnek istem:** hem `setup` sonunda hem de başarılı bir `asc__status` yanıtında, seçtiğiniz profillere göre kopyalanabilir üç salt okunur istem gösteriliyor.
- **Henüz anahtarınız yoksa:** `setup` içinde profilleri seçtikten sonra **I don't have an API key / I am not an Admin** seçeneğini kullanın (terminalde **h** yazın). Seçtiğiniz profillerin gerektirdiği rolü ve Apple'ın API anahtarları bağlantısını içeren, Account Holder veya Admin'inize gönderebileceğiniz bir mesaj hazırlar; kimlik bilgilerini ve istemci ayarlarını değiştirmeden kapanır.

#### İlk ekran, tek tıkla kurulum ve eklentiler

- **Tek tıkla kurulum ve yenilenen README:** `README.md` ve `docs/README_tr.md` artık ilk ekranda anahtar olmadan açılan salt okunur ASC-Default'u ekleyen tek tıkla Cursor ve VS Code kurulum düğmelerini gösteriyor.
- **Sürüme sabitlenmiş eklentiler:** eklenti üreticisi artık her `.mcp.json` dosyasını `@erayendes/asc-mcp@<version>` sürümüne sabitliyor, her profil eklentisi için ne çalıştığını ve anahtarın nasıl tutulduğunu anlatan bir `README.md` üretiyor ve beceri eklentisini kendi `plugins/skill/` paketine taşıyor.
- **Xcode'da yeni eklenti adları:** eklentilerin adı artık "Heimdall | ASC …" yerine `heimdall` ve `asc-<alan>` (örneğin `asc-testflight`), çünkü Claude eklenti dizini yalnızca küçük harfli adları kabul ediyor. Heimdall'ı Xcode'a daha önce eklediyseniz güncellemeden sonra eklentiler yeni adlarıyla görünür; yenilerini seçtikten sonra eskilerini kaldırın.

#### Düzeltmeler

- **Mac'teki onay artık gerçek bir macOS uyarısı.** Özel yüzen panel kaldırıldı; soru, Heimdall simgesiyle ve sistemin kendi düğmeleri ve yerleşimiyle standart bir uyarı olarak geliyor.
- **Preflight, hâlâ işlenen ekran görüntülerini engelliyor.** Böylece Apple'ın işlemeyi bitirmediği görsellerle bir sürüm incelemeye gönderilmiyor.
- **Öğeleri incelemeye gönderirken Apple'dan iki deney ilişkisi birden istenmiyor;** Apple bu isteği reddediyordu.
- **Tarayıcıdaki kurulumun dry-run özeti** her uygulamanın planını tek blokta gösteriyor; satırlar artık paragraf paragraf dağılmıyor.

---

Gördüğünüz bir tuhaflık olursa yazın.

### [3.0.0] — 2026-11-08

Selam,

3.0, Heimdall'ı geliştirmeye başladığımdan beri yaptığım en büyük değişiklik.

2.x sürümleri boyunca araç sayısı arttıkça her şeyi bir araya yığmak zorunda kalmıştık.
Tam araçları kullanabilmek için aynı araçlar her sunucuda tekrar ediyordu.
Ya da bir ekran görüntüsünü yerine koymak bile beş adım sürüyordu.

3.0'da bunları baştan kurdum. **Daha az araçla daha çok iş, daha az adımla daha güvenli değişiklik.**

#### Profiller ve Alt profiller

Artık 13 profil ve **51** alt profil var: `general`, `distribution`, `marketing`, `monetization`, `testflight`, `access` ve diğerleri.

Büyük profillerin alt profil sayısı arttı. Böylece daha az araç seçebilirsiniz. Örneğin `monetization:subscription` ve `monetization:subscription-offers` **65** araç, `monetization`'ın tamamı ise **186**.

> Her profil ve alt profil, içindeki bütün araçlarla [Profiller](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PROFILES_tr.md) sayfasında.

#### Ortak araçlar tek yerde: `ASC-Core`

Heimdall'ın çalışması için gereken uygulama bulma, araç arama gibi bazı olmazsa olmaz araçlar var.

Önceden bu araçlar her bir profilin altında defalarca kuruluyordu.

Bunlar tek bir sunucuda `ASC-Core` altında toplandı ve kurulumda varsayılan olarak geliyor. Yani Setup, `ASC-Core`'u profillerinizin yanına kendiliğinden ekliyor.

Böylece, bütün profiller kurulu olsa bile yapay zekânın okuduğu araç açıklamaları **beşte bire yakın** daha az yer tutuyor.

> `app-info`'nun yerini App Store Connect'teki gibi `general` aldı.

#### Görseller, videolar ve dosyalar için dört araç

Yeni App Store Connect güncellemesiyle menüye Assets Library eklendi.

Artık `media__list`, `media__upload`, `media__arrange` ve `media__delete`, App Store Connect'teki her görseli, videoyu ve dosyayı yönetiyor. *product page, custom product page, product page optimization, in-app events, Game Center, App Clip, abonelik ve satın alma görselleri, elde tutma mesajları, inceleme ekleri, background asset'ler, build dosyaları…* **Her şey!**

Böylece 73 ham araç ve eski `listing__*` araçları kalktı. *Muazzam bir verimlilik.*

#### Elde tutma mesajları

Apple elde tutma mesajlarını App Store Connect API'ye açtı. Abone iptal etmeye başladığında gördüğü mesajı artık baştan sona kurabilirsiniz: mesajın kendisi, sürümleri, her dildeki metni, yanında gösterilen teklifler ve hangi aboneliğe ait olduğu. Hepsi `monetization:subscription-retention` içinde.

`pricing__make_offer` elde tutma teklifini de kuruyor; tek çapa fiyattan her ülkenin fiyatı çıkıyor.

#### Tek çağrıda yeni işler

- `pricing__setup_subscription` bir aboneliği grubu, dilleri, ülkeleri ve fiyatıyla tek onayla kuruyor.
- `build__wait_for_processing` yüklenen build işlenene kadar bekliyor.
- `testflight__feedback_digest` testçilerin ekran görüntülerini de getiriyor.

#### StoreKit'e dokuz yeni araç

- Bir kesintiden sonra bütün abonelerin yenileme tarihini tek seferde ileri alın,
- bir iade talebine kullanım bilgisini gönderin,
- iptal etmek üzere olan müşteriye gösterilecek mesajı kurun.

> Satın almaya ve faturalamaya dokunan her araç CONFIRM istiyor.

İşlemler, abonelik durumları ve kullanım hakkı kontrolü artık Apple'ın imzası doğrulanmış olarak geliyor; ayar gerekmiyor.

#### Onaylar daha anlaşılır

Onay formu gösteremeyen uygulamalarda (Claude Desktop'taki Code sekmesi gibi) Heimdall, Mac'te kendi penceresini açıyor. **Yapay zekâ bu pencereyi ne görebiliyor ne de basabiliyor.**

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-dialog.png" alt="Heimdall'ın Mac'teki onay penceresi: Remove a screenshot from the App Store page? Milowda Test App, iOS 1.0, Turkish; shot2.png sayfadan kaldırılacak ve medya kütüphanesinde kalacak. Düğmeler: Cancel ve Remove." width="394">

Pencere ne olacağını tek cümleyle soruyor: *"Remove a screenshot from the App Store page?"* Altında uygulama, sayfa ve dosyalar adlarıyla yazıyor; ID yok. Düğme de ne yapacağını söylüyor: **Remove**, **Delete**, **Upload**.

#### Ne değişti, kim yaptı

- Heimdall'ın yaptığı ya da sizin reddettiğiniz her yazma bilgisayarınızda `audit.jsonl`'a düşüyor.
- Apple'ın reddettikleri, destekten isteyeceğiniz request ID ile `failures.jsonl`'da duruyor.
- Metin, URL ve istek gövdesi kaydedilmiyor; anahtarlar maskeleniyor.

#### Abonelikler ve satın almalar Apple'ın yeni (v2) araçlarıyla

Apple'ın kullanımdan kaldırdığı 185 eski işlem artık pakette yok; `--include-deprecated` de kalktı.

> Apple 4 Kasım'dan beri `INSTALLS` satış raporunu üretmiyor. Önceki günler hâlâ indirilebiliyor.

#### Her şeyi tek çağrıyla incelemeye gönderin

`release__submit_items` ile uygulama içi satın almaları, abonelikleri, etkinlikleri, özel ürün sayfalarını, ürün sayfası testlerini, Game Center öğelerini, background asset'leri ve elde tutma mesajlarını tek seferde gönderin.

*Merak etmeyin, göndermeden önce hepsini tek tek listeliyor.*

#### Geçerken yapmanız gerekenler

`npx -y @erayendes/asc-mcp setup` komutunu bir kez çalıştırıp profillerinizi yeniden seçin.

- Setup, artık var olmayan profillerin kayıtlarını temizliyor ve `ASC-Core`'u ekliyor.
- Heimdall artık her zaman bir profille çalışıyor. Profil vermeden eklenmiş eski bir kaydınız varsa onu yapay zekâ uygulamanızın ayarlarından silin; setup ona dokunmuyor.
- Yapay zekâ uygulamanızda Heimdall araçlarına sunucu adıyla izin veren kurallar varsa (`mcp__ASC-AppInfo__*` gibi), yeni adlara göre güncelleyin. Güncellemezseniz bu araçlar için yeniden onay istenir. *Çok da konu değil :)*
- `asc__load` kalktı. Eksik araçlar için yapay zekâ size `register` komutunu öneriyor.

> 2.x'e dönmek isterseniz `npx -y @erayendes/asc-mcp@2.8.0 setup` yeterli.

#### Beta'yı kullananlar için

Bir şey yapmanıza gerek yok: `@beta` ile çalışan kayıtlar bir sonraki açılışta 3.0.0'ı alıyor.

---

Heimdall artık **786 araç** içeriyor. Gördüğünüz her tuhaflığı yazarsanız çok sevinirim :)

### [3.0.0-beta.3] — 2026-11-05

Selam,

Apple bu hafta elde tutma mesajlarını App Store Connect API'ye açtı; bu beta çoğunlukla onlarla ilgili.

**Elde tutma mesajları kendi alt profilinde**
Abone iptal etmeye başladığında gördüğü mesajı artık baştan sona kurabilirsiniz: mesajın kendisi, sürümleri, her dildeki metni, yanında gösterilen teklifler ve hangi aboneliğe ait olduğu. Hepsi `monetization:subscription-retention` içinde. `release__submit_items` mesaj sürümünü de incelemeye gönderiyor; Apple yanında uygulama sürümü istemediği için ilk mesaj da tek başına gidiyor.

Mesajın üstündeki görsel medya araçlarıyla ekleniyor: yeni `retention` hedefiyle `media__arrange`, kütüphanedeki bir görseli mesaj sürümüne yerleştiriyor. Bir elde tutma mesajında görseli olan kütüphane de eskisi gibi listeleniyor ve siliniyor.

`pricing__make_offer` elde tutma teklifini de kuruyor; tek çapa fiyattan her ülkenin fiyatı çıkıyor. Apple'ın izin verdiği gibi bunların hepsi için Marketing rolündeki bir anahtar yeterli.

Artık 13 profil ve 51 alt profil var.

**StoreKit güncel**
`storekit__manage_retention_messaging` Apple'ın yeni universal asset görsel boyutunu (5244 × 2950) kabul ediyor. İşlemler ve yenileme bilgisi artık aboneliğin 12 ay taahhütlü aylık plan olup olmadığını ve iadenin nasıl yapıldığını (`revocationType`, `revocationPercentage`) da gösteriyor.

**Satış raporları**
Apple 4 Kasım'dan beri `INSTALLS` satış raporunu üretmiyor. Önceki günler hâlâ indirilebiliyor.

Heimdall artık 786 araç içeriyor. Gördüğünüz her tuhaflığı yazarsanız çok sevinirim :)

### [3.0.0-beta.2] — 2026-10-28

Selam,

Beta.1'den bir gün sonra ikinci beta. Bu sefer odakta StoreKit, kayıtlar ve onaylar var.

**StoreKit'e dokuz yeni araç**
Bir kesintiden sonra bütün abonelerin yenileme tarihini tek seferde ileri alın, bir iade talebine kullanım bilgisini gönderin, iptal etmek üzere olan müşteriye gösterilecek mesajı kurun. Satın almaya ve faturalamaya dokunan her araç CONFIRM istiyor.

İşlemler, abonelik durumları ve kullanım hakkı kontrolü artık Apple'ın imzası doğrulanmış olarak geliyor; ayar gerekmiyor.

**Ne değişti, kim yaptı**
Heimdall'ın yaptığı ya da sizin reddettiğiniz her yazma bilgisayarınızda `audit.jsonl`'a düşüyor.

Her satırda hangi aracın çalıştığı, nasıl onaylandığı ve Apple'ın ne dediği yazıyor.

Apple'ın reddettikleri, destekten isteyeceğiniz request ID ile `failures.jsonl`'da duruyor.

Metin, URL ve istek gövdesi kaydedilmiyor; anahtarlar maskeleniyor.

**Tek çağrıda yeni işler**
`pricing__setup_subscription` bir aboneliği grubu, dilleri, ülkeleri ve fiyatıyla tek onayla kuruyor. `build__wait_for_processing` yüklenen build işlenene kadar bekliyor; hem `testflight`'ta hem `distribution`'da var. `testflight__feedback_digest` testçilerin ekran görüntülerini de getiriyor.

**Onaylar artık okunuyor**
Mac'teki onay penceresi baştan yapıldı. Öncekini okumak zordu. Soru kalın, bilgiler hizalı, değişikliğin ne yapacağı düğmelerin hemen üstünde. ID ya da `ONE_MONTH`, `TUR` gibi kodlar yok; ülkeler, süreler ve adlar düz yazıyla.

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-panel.png" alt="Heimdall'ın Mac'teki onay penceresi: Remove a screenshot from the App Store page? Milowda Test App, iOS 1.0, Turkish; shot2.png sayfadan kaldırılacak, dosya medya kütüphanesinde kalacak. Düğmeler: Cancel ve Remove." width="552">

Artık müşteri yorumlarına verdiğiniz yanıtı göndermeden önce onay istiyor.

Heimdall artık 762 araç içeriyor. Gördüğünüz her tuhaflığı yazarsanız çok sevinirim :)

### [3.0.0-beta.1] — 2026-10-27

Selam,

3.0, Heimdall'ı geliştirmeye başladığımdan beri yaptığım en büyük değişiklik. 2.x boyunca araç sayısı arttıkça her şeyi bir araya yığmak zorunda kalmıştık. Erişebilirliği artırmak için aynı araçlar her sunucuda tekrar ediyordu. Ya da bir ekran görüntüsünü yerine koymak bile beş adım sürüyordu. 3.0'da bunları baştan kurdum. Daha az araçla daha çok iş, daha az adımla daha güvenli değişiklik.

**Profiller ve Alt profiller**
Artık 13 profil ve 50 alt profil var: `general`, `distribution`, `marketing`, `monetization`, `testflight`, `access` ve diğerleri.

`app-info`'nun yerini App Store Connect'teki gibi `general` aldı.

Büyük profillerin alt profil sayısı arttı. Böylece daha az araç seçebilirsiniz. Örneğin `monetization:subscription` ve `monetization:subscription-offers` 64 araç, `monetization`'ın tamamı ise 152.

Her profil ve alt profil, içindeki bütün araçlarla [Profiller](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/PROFILES_tr.md) sayfasında.

**Ortak araçlar tek yerde: `ASC-Core`**
Heimdall'ın çalışması için gereken uygulama bulma, araç arama gibi bazı olmazsa olmaz araçlar var.

Önceden bu araçlar her bir profilin altında defalarca kuruluyordu.

Bunlar tek bir sunucuda `ASC-Core` altında toplandı ve kurulumda varsayılan olarak geliyor. Yani Setup, `ASC-Core`'u profillerinizin yanına kendiliğinden ekliyor.

Böylece, bütün profiller kurulu olsa bile yapay zekânın okuduğu araç açıklamaları beşte bire yakın daha az yer tutuyor.

**Görseller, videolar ve dosyalar için dört araç**
Yeni App Store Connect güncellemesiyle menüye Assets Library eklendi.

Artık `media__list`, `media__upload`, `media__arrange` ve `media__delete`, App Store Connect'teki her görseli, videoyu ve dosyayı yönetiyor. product page, custom product page, product page optimization, in-app events, Game Center, App Clip, abonelik ve satın alma görselleri, inceleme ekleri, background asset'ler, build dosyaları… Her şey!

Böylece 73 ham araç ve eski `listing__*` araçları kalktı. Muazzam bir verimlilik.

**Her şeyi tek çağrıyla incelemeye gönderin**
`release__submit_items` ile uygulama içi satın almaları, abonelikleri, etkinlikleri, özel ürün sayfalarını, ürün sayfası testlerini, Game Center öğelerini ve background asset'leri tek seferde gönderin.

Merak etmeyin, göndermeden önce hepsini tek tek listeliyor.

**Onaylar daha anlaşılır**
Onay formu gösteremeyen uygulamalarda (Claude Desktop'taki Code sekmesi gibi) Heimdall, Mac'te kendi penceresini açıyor. Yapay zekâ bu pencereyi ne görebiliyor ne de basabiliyor.

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/confirm-dialog.png" alt="Heimdall'ın Mac'teki onay penceresi: Remove a screenshot from the App Store page? Milowda Test App, iOS 1.0, Turkish; shot2.png sayfadan kaldırılacak ve medya kütüphanesinde kalacak. Düğmeler: Cancel ve Remove." width="394">

Pencere ne olacağını tek cümleyle soruyor: "Remove a screenshot from the App Store page?" Altında uygulama, sayfa ve dosyalar adlarıyla yazıyor; ID yok. Düğme de ne yapacağını söylüyor: Remove, Delete, Upload.

**Abonelikler ve satın almalar Apple'ın yeni (v2) araçlarıyla**
Apple'ın kullanımdan kaldırdığı 185 eski işlem artık pakette yok; `--include-deprecated` de kalktı.

**Geçerken yapmanız gerekenler**
`npx -y @erayendes/asc-mcp setup` komutunu bir kez çalıştırıp profillerinizi yeniden seçin.

Setup, artık var olmayan profillerin kayıtlarını temizliyor ve `ASC-Core`'u ekliyor.

Heimdall artık her zaman bir profille çalışıyor. Profil vermeden eklenmiş eski bir kaydınız varsa onu yapay zekâ uygulamanızın ayarlarından silin; setup ona dokunmuyor.

Yapay zekâ uygulamanızda Heimdall araçlarına sunucu adıyla izin veren kurallar varsa (`mcp__ASC-AppInfo__*` gibi), yeni adlara göre güncelleyin. Güncellemezseniz bu araçlar için yeniden onay istenir. Çok da konu değil :)

`asc__load` kalktı. Eksik araçlar için yapay zekâ size `register` komutunu öneriyor.

2.x'e dönmek isterseniz `npx -y @erayendes/asc-mcp@2.8.0 setup` yeterli.

Heimdall artık 751 araç içeriyor. Beta sürecinde gördüğünüz her tuhaflığı yazarsanız çok sevinirim.

### [2.8.0] — 2026-10-26

Selam,

Şu an üzerinde çalıştığım 3.x, Heimdall'ı geliştirmeye başladığımdan bu yana gelen en büyük değişiklik. Bir süre beta olarak yayınlanacak, sonra 2.x'in yerini alacak. Profiller işinize göre yeniden düzenleniyor; her sunucunun taşıdığı ortak araçlar tek bir sunucuda toplanıyor; çok adımlı işler tek çağrılık makrolara dönüşüyor. 3.x'e geçerken `setup`'ı bir kez yeniden çalıştırmanız yetecek.

Beta süresince ve sonrasında 2.x'i bir süre daha bakım kapsamında ayakta tutacağım. Ama önerim 3.x'e geçmeniz. Yok, illa 2.x ile devam edeceğim diyorsanız, forklamak sizin elinizde :)

Son büyük 2.x sürümü olan 2.8'de neler var:

- **Asset Library**
  - Uygulamanız için bir görsel ve video kütüphanesi: bir kez yükleyip istediğiniz sayfada kullanıyorsunuz. `marketing:asset-library`'de 24 araç var.
  - Kütüphaneden birden çok dosyayı tek onayla silebilirsiniz (`listing__delete_assets`). Tek dosya silerken açılan pencere dosyanın hangi uygulamaya ait olduğunu da gösteriyor.
- **Abonelik teklifleri**
  - `pricing__make_offer` bir teklifi tüm ülkelerde tek seferde kuruyor.
  - Tanıtım teklifleri ülke ülke kuruluyor. Yarıda kalırsa kaldığı yerden devam ediyor, `undo` ile geri alınabiliyor.
  - Ham araçla win-back teklifi kurmak artık çalışıyor.
- **Daha net onay pencereleri**
  - İncelemeye gönderirken pencere uygulamanın adını ve platformu gösteriyor. Birden çok platform varsa tahmin etmek yerine soruyor.
  - Ekran görüntüsü silerken hangi uygulama, sürüm, dil ve cihaz olduğu yazıyor.
  - Abonelik ve uygulama içi satın alımın adını, açıklamasını ya da görselini değiştirirken artık onay sorulmuyor.
  - Bazı işlemler artık önce soruyor: uygulamayı bir ülkede satışa açmak ya da kapatmak, ön siparişi bitirmek, ürün sayfası testi, Game Center setini değiştirmek, oyuncu adına skor ya da başarım göndermek. Ön siparişi bitirmek ve bir build'in süresini doldurmak geri alınamadığı için CONFIRM yazmanız gerekiyor.
- **Kurulum**
  - Kendi elinizle eklediğiniz girdilere dokunmuyor; yalnızca orada olduklarını söylüyor. Kendi eklediği girdileri güncellerken salt okunur gibi ayarlarınızı koruyor.
  - Kurulum sayfasında Milowda'nın diğer projeleri var.
- **Araç sayısı:** Heimdall 2.8 ile 929 araç içeriyor.

### [2.7.1] — 2026-10-16

Kurulumda bir uygulamanın işaretini kaldırırsanız Heimdall artık o uygulamadan siliniyor. Önceden hiçbir şey söylemeden olduğu gibi bırakılıyordu. Apply'a basmadan önce değişiklik listesinde neyin silineceğini görüyorsunuz ([#165](https://github.com/erayendes/app-store-connect-mcp/pull/165)).

Tarayıcıdaki kurulum bittikten sonra artık "Load failed" demiyor. Aslında hiçbir şey başarısız olmamıştı; kurulum kapandıktan sonra sayfa bir soru daha sormuştu ([#165](https://github.com/erayendes/app-store-connect-mcp/pull/165)).

Yapay zekâ konuşmanın ortasında yeni araçlar yüklediğinde uygulamanız bunları göstermiyorsa (Claude Desktop'ın Code sekmesi göstermiyor), Heimdall artık ona bir sonraki turu beklemesini söylemiyor. Beklemek zaten işe yaramıyordu. Okuma işlemleri hemen çalışıyor; araçları kalıcı olarak ekleyen komutu da yapay zekâ sizin onayınızla çalıştırıyor ([#163](https://github.com/erayendes/app-store-connect-mcp/pull/163)).

### [2.7.0] — 2026-10-14

Bugüne kadar yaptığım gözle görülür en güzel iyileştirme bu sürümde geliyor. Kurulum artık tarayıcıda da yapılabiliyor, hatta bu yöntemi kullanmanızı tavsiye ederim.

Kurulum akışını da değiştirdim. Önce neye ihtiyacınız olduğunu seçiyorsunuz, Heimdall buna göre hangi anahtarı oluşturmanız gerektiğini söylüyor. Terminal severler için akışı bu hale getirdim.

MCP kütüphanesinin 2.0 sürümüne geçtik. Pratikte hayatınızda çok fazla şey değişmedi. Zaten Heimdall hep iyiydi 🙂

Bazı isteklerinizde Heimdall onayınızı istiyordu. Yeni sürümle bunu biraz artırdık: sürümü incelemeye göndermek ya da App Store'da yayınlamak gibi yayına çıkaran adımlar da artık onay istiyor.

Kullandığınız uygulama onay sorusunu gösteremiyorsa (Claude Desktop'taki Code sekmesi gibi), Mac'te Heimdall size kendi penceresinde soruyor. İzin verirseniz devam ediyor, vermezseniz hiçbir şey değişmiyor. Bu pencere sadece sizin için, yapay zekâ bu pencereyi göremiyor, basamıyor.

Yeni şanslı kullanıcılar için ilk çalıştırmada indirilen paket sayısı yarıya indi. Artık onları daha hızlı bir kurulum bekliyor.

StoreKit 2 seçtiğinizde artık bundle ID girmeniz gerekmiyor. Uygulamanın adını söylerseniz Heimdall bulacak.
Ortam belirtilmediğinde StoreKit araçları artık Production'a bakıyor. Sandbox için `ASC_ENVIRONMENT=Sandbox` ayarlayın.

Bunun dışında bildiğiniz ve sevdiğiniz Heimdall.

### [2.6.0] — 2026-10-11

Eskiden birkaç adım süren işleri tek adımda yapan altı yeni araç. Toplam 902 araç.

**Bir uygulama içi satın almanın fiyatını değiştirin.** Bir ülke ve yeni bir fiyat seçin; diğer bütün fiyatlar olduğu gibi kalır. Heimdall mevcut fiyatları eksiksiz okuyamazsa hiçbir şeyi değiştirmez. Çalışmadan önce size sorar. (`pricing__set_iap_price`)

**Uygulama içi satın alma ve uygulama fiyatlarını ülke ülke görün.** Müşterinin ne ödediği ve size ne kaldığı; bugün ve planlanmış değişikliklerde. (`pricing__get_iap_price`, `pricing__get_app_price`)

**Aboneliği incelemeye göndermeden önce kontrol edin.** Neyin eksik olduğunu ve her eksiği hangi aracın düzelttiğini söyler. (`preflight__check_subscription`)

**Build'i beta gruplarına gönderin.** Build'i ve grupları söyleyin. Yalnızca hazır build'ler gönderilir, build'i zaten alan gruplar atlanır. (`testflight__assign_build_to_groups`)

**Testçilerin ne dediğini görün.** Son iki haftanın kilitlenmeleri, geri bildirimleri ve yorumları, build'e göre gruplanmış. (`testflight__feedback_digest`)

**Xcode Cloud build'inin neden başarısız olduğunu öğrenin.** Son başarısız koşunun hatalı adımları ve geçmeyen testleri. (`ci__diagnose_run`)

**Düzeltmeler.** Uygulamayı adıyla bulmak artık 200'den fazla uygulaması olan hesaplarda da çalışıyor. Heimdall'ın kullandığı bir pakette (`proxy-addr`) güvenlik açığı vardı; Heimdall o kısmı hiç kullanmıyordu, yine de düzeltilmiş sürüm eklendi.

**Dokümanlar.** Kurulum, profiller, roller ve ayarların her birinin artık kendi sayfası var, İngilizce ve Türkçe. Yeni [Yapılandırma](https://github.com/erayendes/app-store-connect-mcp/blob/main/docs/CONFIGURATION_tr.md) sayfası, salt okunur mod gibi bütün ayarları listeliyor.

### [2.5.0] — 2026-10-01

**Sunucuların adları değişti.** Artık `asc-marketing` yerine `ASC-Marketing`, `ASC-AppInfo` gibi görünüyorlar. Güncelledikten sonra `setup`'ı yeniden çalıştırın; kullandığınız uygulama yeni adları ancak böyle görür.

### [2.4.2] — 2026-09-29

**Apple'ın son API sürümünden (v4.5) beş yeni araç.** Uygulama performans özetleri `analytics`'e eklendi. Game Center'da artık oyuncuları ve skorları listeleyebilir, engelleyebilir ve engeli kaldırabilirsiniz. Engellemek bir oyuncuyu ya da skoru herkesten gizlediği için Heimdall bunu herkese açık bir değişiklik sayar ([#111](https://github.com/erayendes/app-store-connect-mcp/pull/111)).

**Daha güvenli istekler, daha güvenli kurulum.** `.` ya da `..` gibi bir yol, isteği artık amaçlanandan başka bir yere gönderemez. Kullandığınız uygulamanın `~/.claude.json` gibi ayar dosyaları artık tek seferde yazılıyor; yarıda kesilen bir `setup` dosyayı yarım bırakamaz. Kısayollar (symlink) ve dosya izinleri olduğu gibi kalır ([#120](https://github.com/erayendes/app-store-connect-mcp/pull/120)).

README'de `analytics`, `marketing` ve `app-info` için **tek tıkla Cursor kurulumu** bağlantıları ([#119](https://github.com/erayendes/app-store-connect-mcp/pull/119)). MCP SDK 1.30.1'e güncellendi.

### [2.4.1] — 2026-09-23

**Performans metrikleri ve tanılama logları yeniden çalışıyor.** Bu araçlardan üçü her seferinde 406 hatası veriyordu. [@roidayan1](https://github.com/roidayan1) sorunu bulup düzeltti. Teşekkürler! ([#106](https://github.com/erayendes/app-store-connect-mcp/pull/106))

### [2.4.0] — 2026-09-18

**Heimdall'ı Xcode 27'de kullanın.** Xcode'da Settings → Intelligence → Plug-ins → Add from URL yolunu izleyip bu deponun adresini yapıştırın. Her profil ayrı bir eklenti; Xcode'da da `setup`'ta olduğu gibi ihtiyacınız olanları seçersiniz. Önce `setup`'ı çalıştırın: Xcode'da Heimdall'ın yazabileceği bir ayar dosyası yok, anahtarınız da Keychain'de kalır ([#101](https://github.com/erayendes/app-store-connect-mcp/issues/101)).

### [2.3.0] — 2026-08-25

Üç şey: sürüm göndermek kolaylaştı, çok dilli mağaza metinleri için güvenli bir akış geldi ve API anahtarınızın neye yetkisi olduğunu artık görebiliyorsunuz.

**Sürüm göndermek artık tek adım.** Eskiden belirli bir sırayla üç ayrı çağrı gerekiyordu; ilkinden sonra durursanız hiçbir şey gönderilmemiş oluyordu ama gönderilmiş gibi görünüyordu. `release__submit` üçünü sırayla yapıyor ve hangi adımın gerçekten Apple'a ulaştığını söylüyor.

Göndermeden önce *"Bu sürüm hazır mı?"* diye sorun. `preflight__check_version` build işlenmiş mi, ihracat uyumluluğu cevaplanmış mı, demo hesap doldurulmuş mu, hangi dilde açıklama eksik, hepsine bakıyor ve her eksiğin yanına onu düzelten aracı yazıyor. `release__submit` bu kontrolü kendisi de yapıyor ve eksik varsa göndermiyor.

**Mağaza metinleri için üç araç:** dil denetimi, çeviri taslağı ve toplu güncelleme. Hiçbiri kendi kararıyla bir şey yazmıyor. Denetim eksikleri bildirip duruyor, taslak yalnızca adını verdiğiniz diller için hazırlanıyor, güncelleme ise sizin hazırladığınız CSV ya da JSON dosyasından okuyor. Anahtar kelimelerde özellikle böyle: iyi Türkçe anahtar kelimeler İngilizcelerin çevirisi değil, Türkiye'deki insanların aradığı kelimelerdir. Bu karar sizde kalıyor.

**Anahtarınızın neye erişebildiğini sorun.** Apple bir API anahtarının rolünü hiçbir yerde söylemiyor; anahtarınızın yetkisinin dar olduğunu genelde işin ortasında gelen bir hatayla öğreniyordunuz. `asc__status`'a `check_capabilities: true` ekleyin; beş alanı deneyip hangilerinin cevap verdiğini söylesin.

Rehbere bir de "gerçekten hangi role ihtiyacınız var" bölümü eklendi. Günlük işler için App Manager yeterli. Admin yalnızca kullanıcı yönetimi ve ilk analytics raporu için gerekiyor. Sözleşme, vergi ve banka sayfasına hiçbir API anahtarı ulaşamıyor.

İmzalanmamış bir sözleşme artık dar yetkili anahtardan ayırt ediliyor. İkisi de aynı hatayı veriyordu; ama biri yeni bir anahtarla çözülür, diğeri yalnızca hesap sahibi sözleşmeyi imzalayınca.

**Komut olarak üç iş akışı.** Kullandığınız uygulamada `/` yazın: `release-readiness` (sürümü kontrol eder, mağaza metinlerini karşılaştırır, GO ya da NO-GO ile biter), `review-triage` (özet, gruplanmış yorumlar ve her yoruma bir cevap taslağı) ve `price-check` (dünya genelinde fiyatlar, ardından hata gibi görünenler). Hepsi bir şeyi değiştirmeden önce durur: göndermek, cevaplamak ve fiyat değiştirmek sizin kararınız. Bir komut yalnızca ihtiyaç duyduğu bütün araçlar kuruluysa görünür.

**İki soru daha, tek çağrıda.** `asc__account_status`, *"Beni ne bekliyor?"* sorusunu bütün uygulamalarınız için cevaplıyor. `listing__diff_metadata`, yayındaki sürümle hazırladığınız sürüm arasında mağaza metinlerinde neyin değiştiğini dil dil gösteriyor.

**Küçük şeyler.** Araç arama belirgin biçimde iyileşti: gerçek isteklerin %54'ü doğru aracı ilk üçte buluyor, önce %31'di. Onay ekranı, değiştireceği uygulamayı kimlik numarasıyla değil adıyla yazıyor. Uygulamaları yalnızca numarayla değil, adıyla ya da bundle ID'siyle de söyleyebilirsiniz. Claude'un Connectors menüsünden kurmak için bir `.mcpb` paketi de var.

### [2.2.0] — 2026-08-18

Bu sürüm çoğunlukla size doğruyu söylemekle ilgili: hatalar, boyutlar ve bir aracın gerçekte ne döndürdüğü hakkında.

**Riskli değişiklikler yine önce soruyor.** Fiyat değiştirmek, birine Admin yetkisi vermek, sertifika silmek ya da bir uygulamayı satıştan kaldırmak artık çalışmadan önce onayınızı istiyor. Geri kalan her şey kullandığınız uygulamanın kendi onayından geçiyor. Bu özellik 2.0.1'den beri kapalıydı, çünkü onay penceresi gösteremeyen uygulamalarda yanlış çalışıyordu; artık yalnızca bu dört tür değişikliği koruyor. `--confirm` her değişiklikte sorar, `--no-confirm` hiçbirinde.

**Büyük cevaplar artık kaybolmuyor.** Uzun listeler "daha azını isteyin" notuyla kesiliyor, geri kalanı yok oluyordu; ona ulaşmak aynı bedeli iki kez ödemek demekti. Artık cevabın tamamı saklanıyor ve yanıt ona bağlantı veriyor; kullandığınız uygulama geri kalanını yapay zekâdan hiç geçirmeden okuyabiliyor. Kesildiğinde kullanılamaz hâle gelen sıkıştırılmış satış ve finans raporları için de aynısı geçerli.

**Hatalar, yapay zekâya ne yapacağını söylüyor.** Apple bir isteği reddettiğinde hata artık yeniden denemeye değip değmediğini, bunun yerine ne denenebileceğini ve Apple'ın hangi alanı kabul etmediğini söylüyor.

**Onay ekranı adları yazıyor.** Eskiden kimlik numaralarıyla dolu ham JSON gösteriyordu. Artık `6740…` yerine aboneliğin adını okuyorsunuz.

**StoreKit işlemlerini düz veri olarak okuyun.** `ASC_APPLE_ROOT_CERTS`'i Apple'ın kök sertifikalarına ayarlarsanız işlem, geçmiş ve iade araçları her kaydın imzasını kontrol edip içeriğini döndürüyor. Ayarlamazsanız imzalı kayıtları eskisi gibi alıyorsunuz. Hiçbir kayıt kontrol edilmeden açılmıyor. Heimdall'la birlikte sertifika gelmiyor, çünkü eskimiş bir sertifika her kontrolü sessizce başarısız kılardı.

**Düzeltmeler:** açılış mesajı artık kullandığınız uygulamanın gerçekten aldığı araçları sayıyor. `--include-deprecated` artık profillerle de çalışıyor; önceden sessizce hiçbir şey yapmıyordu. `subscriptions.prices.list` açıklaması artık döndürmediği fiyatları vaat etmiyor ve tek çağrılık alternatifi gösteriyor.

**Apple API'sini sessizce değiştirdi.** Aynı sürüm numarası (4.4.1) altında on altı şey değişti. Altısı Apple'ın kabul ettiklerini daraltıyor; örneğin `SERVICES` artık bir bundle ID platformu değil. Hiçbir araç eklenmedi, silinmedi ya da adı değişmedi.

### [2.1.1] — 2026-08-14

**2.1.0 bunların hiçbirini içermiyordu.** Sürüm iki değişiklik geriden çıkarılmıştı; aşağıdakilerin hepsi 10 Ağustos'tan beri bekliyordu. İkisi güvenlik düzeltmesi, o yüzden 2.1.0'da kalmak yerine güncelleyin.

**Ekran görüntüsü yükleme, okuyabildiği her dosyayı gönderiyordu.** Dosya yolu yapay zekâdan geliyordu; gösterdiği her şey, özel anahtar, SSH anahtarı ya da bir ayar dosyası, resim olmadığı anlaşılmadan okunup Apple'a gönderiliyordu. Heimdall artık bir şey makinenizden çıkmadan önce dosyanın gerçekten en fazla 50 MB'lık bir PNG ya da JPEG olduğunu kontrol ediyor.

**İndirme boyut sınırı çok geç kontrol ediliyordu,** dosyanın tamamı belleğe alındıktan sonra. Fazla büyük indirmeler artık baştan reddediliyor ve sınıra gelince kesiliyor.

**Altı araç ilk sayfayı her şeymiş gibi döndürüyordu.** Analytics raporları, abonelik grupları ve iki StoreKit geçmişi birinci sayfada durup bunu söylemiyordu. İkinci sayfadaki bir rapor "rapor bulunamadı", ilk 50 grubun ötesindeki bir abonelik "bulunamadı" diye dönüyordu; insana kopyasını oluşturtan mesaj da tam olarak budur.

**Düzeltmeler:** birden fazla aboneliğe uyan bir ad artık sessizce ilkini seçmiyor. Fiyat okumaları, Apple'ın ilk gönderdiği satırı değil, gerçekten geçerli olan fiyatı gösteriyor. `max_rows` negatif bir sayı verildiğinde artık satır düşürmüyor. Bir uygulamadaki başarısız kayıt, çalışan bir kaydı artık silemiyor.

**Güvenlik:** başkalarının yazdığı metni içeren sonuçlar (yorumlar, testçi geri bildirimleri) artık talimat değil veri olarak işaretleniyor. `ASC_REDACT_PII=1` testçi adlarını ve e-posta adreslerini gizliyor; varsayılan olarak kapalı. Docker imajı artık root olarak çalışmıyor.

### [2.1.0] — 2026-08-10

**Riskli araçlar etiketli.** Para hareket ettiren, sürüm yayınlayan, erişimi değiştiren ya da kod imzalamayı bozabilecek yaklaşık 120 araç, bir araç listesinde zararsız olanlardan ayırt edilemiyordu. Açıklamaları artık ne kadar riskli olduklarını söylüyor. Riskli işlemlerden önce soran uygulamalar artık daha fazla araç için soracak.

**Tek fiyat girin, gerisini Apple hesaplasın.** `pricing__equalize_price`'a bir ülke ve bir fiyat verin; diğer bütün pazarları Apple kendi döviz kurları ve vergi kurallarıyla belirlesin. Uygulama, uygulama içi satın alma ya da abonelik için çalışır. Önce `--dry-run` ile deneyin: hiçbir şey gönderilmeden fiyat tablosunun tamamını görürsünüz.

**Bir aboneliğin her ülkedeki fiyatı, tek çağrıda.** `pricing__get_subscription_price` eskiden ülke istiyordu, yani yalnızca tek ülke için cevap verebiliyordu. Ülkeyi boş bırakın, fiyata göre gruplanmış bütün ülkeleri alın. Gerçek bir hesapta 175 ülke 45 farklı fiyata indi, yaklaşık 1.300 token tuttu. Ülke adları da geliyor; Apple bunları hiçbir yerde vermiyor.

**Ham araçların hiç yapamadığı iki şey.** `listing__upload_screenshot` bir ekran görüntüsünü baştan sona yüklüyor; ham araç yalnızca yer ayırıyor, görüntüyü hiç göndermiyordu. `analytics__get_report` raporu indiriyor; ham araçlar bir bağlantıda kalıyordu.

**Düzeltmeler:** `listing__get_screenshots` 2.0.0'da çıktı ama hiçbir profilde yoktu. `review_submissions__create` sürüm gönderiyor diye anlatılıyordu. Göndermiyor, yalnızca boş bir başvuru açıyor; orada duran bir yapay zekâ, hiç gerçekleşmemiş bir yayını bildiriyordu. Dört yerde gösterilen araç sayısı üç farklı sayıya kaymıştı.

**Eklendi:** skill dosyası okuyan uygulamalar için `register` ile kurulan bir `heimdall` skill'i.

### [2.0.1] — 2026-08-09

**Değişiklikten önce sormak artık isteğe bağlı.** `--confirm` ya da `ASC_CONFIRM_WRITES=1` ile açılır.

Yalnızca kullandığınız uygulama bir onay penceresi gösterebiliyorsa çalışır. Gösterebildiğini söyleyip gösteremeyen bir uygulama "reddedildi" cevabı verir; bu da tıpkı sizin hayır demeniz gibi görünür. Yani kontrol, çalışması gereken değişiklikleri engelliyor ve insanları asıl sebep yerine uygulamalarının izinlerine yönlendiriyordu. Onay penceresinin görünüp görünmemesi uygulamaya bağlı olduğu için karar sunucuyu kuran kişide.

Kapalıyken hiçbir şey kaybolmaz: `--dry-run` neyin değişeceğini hâlâ gösterir, `--read-only` bir şeyi değiştirebilen bütün araçları hâlâ kaldırır.

### [2.0.0] — 2026-08-05

**Bütün profiller değişti. Kurulumunuzu kontrol edin.** Hangi aracın hangi profile ait olduğu API adresinden tahmin ediliyordu; bu yüzden on bir profilin sekizi kendi verisine bir uygulamadan ulaşamıyordu. Her profilin araçları artık elle seçiliyor.

- **13 profil**, önce 11'di. Yeni: `access`, `app-clips` ve `testflight`.
- **`user-management` kalktı**, dörde bölündü. Hâlâ onu kullanan bir kurulum çalışmaya devam eder ve araçların nereye gittiğini anlatır.
- **Her profilin boyutu değişti.** `app-info` 112 araçtan 57'ye indi; aradığınız araç artık başka bir profilde olabilir.

**Alt profiller.** Bir profili iki nokta üst üsteyle daraltın: `monetization` 204 araç, `monetization:subscription-pricing` 24 araç. Bazı araçlar birden fazla alt profilde var; tek bir araca ulaşmak için artık koca bir profili yüklemeniz gerekmiyor.

**Profildeki her araç, her uygulamada.** `asc__describe` ve `asc__call` baştan beri orada; hiçbir şey kullandığınız uygulamanın araç listesini oturum ortasında yenilemesine bağlı değil.

**Setup, sahip olduğunuz her uygulamaya kuruyor.** Claude Code, Claude Desktop, Codex, Antigravity, Cursor, Windsurf ve VS Code'u bulup hangilerine kurulacağını soruyor. `register` aynı işi terminal olmadan yapıyor; böylece yapay zekâ sizin yerinize kurabiliyor.

**Düzeltmeler:** yanlış yazılmış bir filtre tek kelime edilmeden yok sayılıyor ve hesabın ilk uygulaması dönüyordu; yani değişiklikler yanlış uygulamaya gidebiliyordu. Araç arama, İngilizce yazılmamış sorularda sebebini söylemeden boş dönüyor ve sunucunun yüklemeyeceği araçları öneriyordu.

### [1.3.0] — 2026-07-28

Bir güvenlik sürümü. Her değişiklik artık makinenizde kontrol ediliyor, onaylamadan önce size gösteriliyor ve asla yanlışlıkla iki kez gönderilmiyor.

- **Değişiklikler kopyaya dönüşecek şekilde yeniden denenmiyor.** Apple bir değişikliğe cevap vermezse Heimdall onu tekrar göndermek yerine sonucun belirsiz olduğunu söylüyor.
- **Hatalar Apple'a ulaşmadan yakalanıyor.** Veri gönderen 355 aracın hepsi önce veriyi yerelde kontrol ediyor; bir yazım hatası ya da yanlış değer, alanın adıyla birlikte duruyor.
- **Onay ekranı ne olacağını gösteriyor:** işlem, neye uygulanacağı, hesap, değişikliklerin özeti ve geri alınıp alınamayacağı. Gelir, silme, altyapı ve erişim değişiklikleri için CONFIRM yazmanız gerekiyor.
- **`--dry-run`**, Apple'a dokunmadan neyin gönderileceğini gösteriyor.
- **Daha güvenli yorum araçları:** yorumlar yapay zekâya talimat değil veri olarak ulaşıyor, sayılar yapay zekâ değil kod tarafından hesaplanıyor, kesilen sonuçlar bunu söylüyor ve marka diliniz `ASC_REVIEWS_*` ayarlarından geliyor.
- `asc__status`, 30 gün içinde süresi dolacak sertifikaları ve profilleri listeleyebiliyor (`check_expirations`).

### [1.2.0] — 2026-07-26

- **Heimdall bir şeyi değiştirmeden önce soruyor;** belirsiz ya da yanlış anlaşılmış bir istek kontrolsüz çalışamıyor. Varsayılan olarak açık; `ASC_CONFIRM_WRITES=0` kapatır.

### [1.1.4] — 2026-07-25

- 1.1.3'teki düzeltme artık npm'de: Heimdall, anahtarınız ayarlanmadan da açılıyor. Başka bir şey değişmedi.

### [1.1.3] — 2026-07-23

- **Heimdall çalışan bir anahtar olmadan da başlıyor.** Anahtar açılışta değil ilk istekte okunuyor; kurulumdan önce de araçlara göz atabilirsiniz.

### [1.1.2] — 2026-07-22

- Heimdall artık resmî MCP Registry'de listelenebiliyor. Başka bir şey değişmedi.

### [1.1.1] — 2026-07-22

- **Mesajlar, önce bir şey kurmadan çalışan komutu gösteriyor:** `asc-mcp setup` yerine `npx -y @erayendes/asc-mcp setup`.

### [1.1.0] — 2026-07-22

- **Projenin adı artık Heimdall.** npm paketi ve komut aynı kaldı.
- **Dokümanlar yeniden düzenlendi:** topluluk dosyaları `.github/`'a, rehber ve bu değişiklik günlüğü `docs/`'a taşındı. İşlem sayıları düzeltildi.
- Setup, anahtarınızı kaydetmeden önce Apple'la kontrol ediyor ve daha önce kaydettiğiniz anahtarı yeniden kullanıyor.
- **`account-management` artık `provisioning`**; yaptığı işe uyan bir ad. Eski ad artık çalışmıyor; kullandıysanız yeniden kaydedin.

### [1.0.4] — 2026-07-22

- Düzeltme: setup, profillerinizi seçtikten sonra bundle ID sorusunda artık kapanmıyor.

### [1.0.3] — 2026-07-21

- Her profilde kaç araç olduğunu ve yaklaşık kaç token tuttuğunu gösteren bir profil seçici.
- Setup, seçtiğiniz profilleri yalnızca talimat yazdırmak yerine doğrudan kuruyor.
- `.p8` dosyasının yolunu yazmak yerine dosyayı terminale sürükleyebilirsiniz. Ayarlar `npx` kullanıyor, örneklerde de artık gerçek gibi görünen bir anahtar yok.

### [1.0.2] — 2026-07-21

- **Profiller:** Heimdall artık her alan için bir tane olmak üzere aynı anahtarı paylaşan 11 küçük sunucu olarak çalışıyor.
- `~/.config/asc-mcp/config.json` adresinde **tek, ortak bir ayar dosyası.**
- 281 tekrar eden araç kaldırıldı; 1.263'ten 982'ye indi.
- Satış ve finans raporları düzeltildi.
- Özel anahtarınız **macOS Keychain**'de durabiliyor; dokümanlar artık **İngilizce ve Türkçe**.

### [1.0.1] — 2026-07-19

- API anahtarı tablosu her rolün riskini gösteriyor.
- npm paketinin adı artık `@erayendes/asc-mcp`.

### [1.0.0] — 2026-07-19

- İlk sürüm: Apple'ın resmî OpenAPI spesifikasyonundan üretilen araçlarla App Store Connect API için bir MCP sunucusu.
- Müşteri yorumlarını yapay zekânızla okuyup cevaplayan yorum araçları.
