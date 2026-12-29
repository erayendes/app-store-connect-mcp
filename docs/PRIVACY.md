# Privacy policy

Heimdall (`@erayendes/asc-mcp`) is an open-source MCP server that runs on your own computer. This page says what it reads, what it keeps, and where data goes. It applies to the npm package and to every Heimdall plug-in, which run the same package.

_Last updated: 2026-12-10._

## Who runs it

Heimdall has no hosted service. It runs as a local process started by your AI app (Claude, Cursor, Codex, Xcode and others) and talks to Apple on your behalf. The maintainer, Milowda, never receives your App Store Connect data, your key or anything you ask. The only thing sent to the maintainer is the anonymous usage data described under "Telemetry."

## What it reads

When your AI app calls a tool, Heimdall reads from Apple's App Store Connect API and App Store Server API with your own API key: apps, builds, prices, reports, customer reviews, StoreKit transactions, team members and similar records in your account. Some of these can include personal data, such as a reviewer's nickname, a team member's name and email, or a customer's transaction details. Heimdall passes these results to your AI app, which is how the app answers your question.

## Where data goes

- **To Apple:** the requests your AI app asks for, signed with your key, sent to Apple's servers over HTTPS.
- **To your AI app:** the results of those requests, over the local connection the app started.
- **To npm, once a day:** a request for the latest version number of `@erayendes/asc-mcp`, so Heimdall can tell you when an update is out. It carries nothing about you or your account; like any web request it shows npm your IP address. `ASC_NO_UPDATE_CHECK=1` turns it off.
- **To Google Analytics:** the anonymous usage data described under "Telemetry." `HEIMDALL_TELEMETRY=0` turns it off.
- **Nowhere else.** Heimdall sends nothing else to the maintainer or any third party, and it has no crash reporting.

What your AI app does with the results is governed by that app's own privacy policy.

## Telemetry

Heimdall collects anonymous usage data so the maintainer can see which tools matter and which errors happen. It uses the Google Analytics 4 Measurement Protocol. Google receives the request, so it sees your IP address like any web server; Heimdall does not store or send your IP address.

**What is sent.** Every event includes the Heimdall version, the release channel (`stable` or `beta`), your platform and operating system major version, and a random ID created on first run (see below). The events are:

- `server_started`: the profile, how Heimdall was installed (`latest`, `beta` or `pinned`), your AI app's name (from a fixed list or `other`) and its major and minor version.
- `tool_called`: the name of the tool, the profile, whether it worked, how long it took (grouped into `<1s`, `1-3s`, `3-10s`, `10-30s` or `>30s`), and, when it failed, the kind of error: `auth`, `forbidden`, `agreement`, `rate_limit`, `conflict` or `other`.
- `write_performed`: the tool name, and whether it was a dry run.
- `milestone_reached`: the name of a thank-you milestone, such as `release-1` or `week`.
- `support_alert_shown`, `support_alert_answered`: which milestone the alert asking for support appeared at, and which button you chose: `support` ("Support"), `later` ("Not now") or `off` ("Don't show this again"). If macOS could not show the alert, the answer is `unavailable`.
- `cli_command`: which of `setup`, `register`, `audit` or `doctor` ran.
- `setup_step_viewed`, `key_verified`, `setup_completed`, `setup_abandoned`: where you are in setup, whether Apple accepted the key (`ok`, `invalid`, `unreachable` and so on), how many profiles were picked and which AI apps they were added to.

These events also include a few install settings: the profile, the write mode (`read_only`, `confirm_all`, `confirm_risky` or `no_confirm`), whether a vendor number is set (yes or no, never the number), your AI app, operating system and Node major version.

**What is never sent.** Tool arguments, what you asked, results, file paths, app/project/team names, bundle IDs, Apple IDs or other store IDs, key or issuer IDs, email addresses, Apple's error messages, or anything else you typed. The full list of events and values is in [`dev/ANALYTICS.md`](../dev/ANALYTICS.md) in the repository.

**The setup page.** `setup --web` opens a local page on your computer. The page loads no code from outside, Google's included. It hands the setup events above to Heimdall on your computer, and Heimdall sends them the same way as every other event, with the same random ID. The one-time code in the page address is never part of an event. In a dry run, or with telemetry off, nothing is sent.

**The random ID.** A UUID in `telemetry.json` (see below). It is not derived from your name, key, computer or account, and deleting the file creates a new one.

**Turning it off.** Telemetry is on by default and sends nothing when `HEIMDALL_TELEMETRY=0` or `DO_NOT_TRACK=1` is set in the process environment (for an AI app, in the `env` block of its Heimdall entry). It is also off in CI (when `CI` is set), in tests, and when Heimdall runs from a git checkout (development). Sending telemetry never blocks a tool: events go out in the background and are dropped after 1.5 seconds. `HEIMDALL_TELEMETRY_DEBUG=1` sends events to Google's validation endpoint instead (which records nothing) and prints Google's response for each event.

## What it keeps on your computer

All of it stays on your machine, in `~/.config/asc-mcp` (or the folder `ASC_CONFIG_DIR` / `ASC_STATE_DIR` names), created readable by your user only:

- **Credentials:** your Key ID and Issuer ID in `config.json`. On macOS the private key is stored in the Keychain; elsewhere the config points to the `.p8` file you chose. Heimdall never copies the key anywhere else.
- **Audit log (`audit.jsonl`):** every write Heimdall was asked to make, how it was confirmed and Apple's answer. Arguments are recorded with secrets masked and request bodies reduced to the fields they set. `npx -y @erayendes/asc-mcp audit` turns it into a page (`audit.html`, next to it) and opens it from disk; nothing is sent anywhere.
- **Failure log (`failures.jsonl`):** calls Apple refused, with Apple's request id, for support.
- **Report cache:** sales and finance reports for periods that have closed, so they are not downloaded twice.
- **Update check (`update-check.json`):** the latest version numbers npm reported, when it was asked, and the day the update note was last shown.
- **Support alert (`support.json`):** how many releases, uploads and other changes went through, which thank-you alerts were already shown, and when. It holds no app names and no account data. `ASC_NO_FUNDING=1` turns the alert off.

- **Telemetry (`telemetry.json`):** the random ID. Nothing else.

You can delete these files at any time; Heimdall recreates what it needs. Uninstalling the package and removing the folder removes everything Heimdall stored.

## Children

Heimdall is a developer tool for App Store Connect account holders and is not intended for anyone under 18.

## Changes and contact

Changes to this policy are made in this file, and its history is in the repository. Questions: open an issue at <https://github.com/erayendes/app-store-connect-mcp/issues> or write to hi@milowda.com.
