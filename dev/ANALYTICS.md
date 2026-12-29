# Analytics event dictionary

Heimdall sends anonymous usage events to Google Analytics 4. The servers and CLI commands use the Measurement Protocol (`src/telemetry.ts`); the browser setup page uses gtag (`src/setup-page.ts`). What users are told is in [docs/PRIVACY.md](../docs/PRIVACY.md); keep the two in step.

## Rules

- Event and parameter names: snake_case, at most 40 characters, no dots.
- Values are fixed sets or buckets. Never free text, file paths, project or app names, prompt content, store IDs, e-mail or any personal data. Parameters: at most 25 per event, values at most 100 characters. User properties: values at most 36 characters.
- Every event carries `app_version` and `release_channel` (`stable` | `beta`; Heimdall has no `testflight` or `internal` build). The Measurement Protocol events also carry `session_id` (one per process), `engagement_time_msec: 1`, `platform` (`darwin` | `linux` | `win32` …) and `os_major`.
- Off when the user opts out (`HEIMDALL_TELEMETRY=0`, `DO_NOT_TRACK=1`), in CI (`CI` set), under vitest, and when the package runs from a git checkout. On by default otherwise.
- `HEIMDALL_TELEMETRY_DEBUG=1` posts to `/debug/mp/collect` (records nothing) and prints Google's `validationMessages` to stderr. Debug mode also runs in a checkout, in CI and under vitest; the explicit opt-outs still win.
- Sending never throws, never delays a tool answer, and times out after 1.5 s. CLI commands wait at most 1.5 s for their pending event before exit.
- Measurement ID and API secret are the two constants at the top of `src/telemetry.ts` (`GA4_MEASUREMENT_ID`, `GA4_API_SECRET`). The setup page gets the same ID from the server.
- One user across page and server: the page's gtag config takes the server's `client_id` (a UUID in `telemetry.json` in the state directory).
- The setup page's one-time token (`?t=`) never reaches Google: gtag starts only after `history.replaceState` has removed it, `send_page_view` is off and `page_location` is set by hand without the query string. `tests/telemetry.test.ts` checks this. A dry run (`setup --web --dry-run`) loads no gtag.

## Events

### `server_started` (MP, `src/server.ts` `announceStart`)

Once per server process, on the first `tools/list` or `tools/call`, when the client's name is known.

| Parameter | Values |
|---|---|
| `profile` | a profile name: `core`, `general`, `distribution`, `monetization`, `marketing`, `testflight`, `access`, `analytics` and the other profiles in `src/profiles.ts` |
| `install_channel` | `latest` \| `beta` \| `pinned` (a plug-in that updates itself) |
| `mcp_client` | `claude_code` \| `claude_desktop` \| `codex` \| `cursor` \| `vscode` \| `windsurf` \| `antigravity` \| `other` |
| `client_version` | the client's `major.minor`, or `unknown` |

Serves: installs that actually start, by profile, client and version. Funnel step 4.

### `tool_called` (MP, `src/server.ts` `measured`)

Every `tools/call` that ran, succeeded or failed. A call that is only asking the user to confirm a write is not counted; the run after the answer is. For `asc__call` the tool is the Apple tool behind it.

| Parameter | Values |
|---|---|
| `tool` | the catalog tool name (`pricing__set_iap_price`, `asc__search_tools` …), or `unknown` for a name the server does not serve. Never arguments, ASC IDs, app names or error messages |
| `profile` | as above |
| `ok` | `true` \| `false` |
| `duration_bucket` | `<1s` \| `1-3s` \| `3-10s` \| `10-30s` \| `>30s`; for a write, counted from after the confirmation |
| `error_type` | only when `ok` is `false`: `auth` (401) \| `forbidden` (403) \| `agreement` (403, unsigned agreement) \| `rate_limit` (429) \| `conflict` (409) \| `other` |

Serves: which tools are used and how much; which errors come out; by profile, client and version. Funnel step 5 (the first `tool_called` with `ok=true`). Report: tool × error_type × profile × `mcp_client` × `app_version`.

### `write_performed` (MP, `src/server.ts` `reportCall`)

After a `tool_called` with `ok=true` for a tool that changes data.

| Parameter | Values |
|---|---|
| `tool` | as in `tool_called` |
| `dry_run` | `true` (a rehearsal, nothing reached Apple) \| `false` |

Serves: how much real change goes through Heimdall, and how many people only rehearse.

### `milestone_reached` (MP, `src/core/support.ts` `record`)

When the counters behind the thank-you alerts reach a moment, whether or not the alert is shown (it is not on a non-macOS machine, in the first day or inside a week of the last one). Counted wherever telemetry is on.

| Parameter | Values |
|---|---|
| `name` | `release-1` \| `release-5` \| `release-10` \| `product-1` \| `product-10` \| `cpp-1` \| `cpp-5` \| `cpp-10` \| `campaign-1` \| `campaign-5` \| `campaign-10` \| `price-1` \| `i18n-1` \| `upload-1` \| `testflight-1` \| `reply-1` \| `developer-1` \| `diagnose-1` \| `preflight-10` \| `write-50` \| `write-100` \| `week` \| `month` |

Serves: whether people get to real work. Funnel step 6 (`release-1`). With `ASC_NO_FUNDING=1` and telemetry on, the counters still run but no alert shows.

### `support_alert_shown` (MP, `src/core/support.ts` `wait`)

Just before the macOS alert asking for support opens.

| Parameter | Values |
|---|---|
| `name` | as in `milestone_reached` |

Serves: how often the alert appears, how many people see it, and at which moment.

### `support_alert_answered` (MP, `src/core/support.ts` `wait`)

When the alert closes. A server that stops while the alert is open sends no answer.

| Parameter | Values |
|---|---|
| `name` | as in `milestone_reached` |
| `result` | `support` (opened the support page) \| `later` ("Not now") \| `off` ("Not now" with "Don't show this again" ticked) \| `unavailable` (macOS could not show the alert, so take these off `support_alert_shown`) |

Serves: how many people choose to support, wait or never see it again. Whether they then paid is not known here.

### `cli_command` (MP, `src/index.ts`)

| Parameter | Values |
|---|---|
| `command` | `setup` \| `register` \| `audit` \| `doctor` |

Serves: how installs happen (an agent runs `register`; a person runs `setup`) and how often `doctor` is needed.

### `setup_step_viewed` (gtag, `src/setup-page.ts` `go`)

The browser setup shows a step. `s1` is sent when the page has loaded its state.

| Parameter | Values |
|---|---|
| `step` | `s1` where to install · `s2` what to pick · `s3` the key · `s4` apps and plan · `s5` done |

Serves: where people stop in setup. Funnel step 1 (`s1`).

### `key_verified` (gtag, `src/setup-page.ts` `verifyKey`)

The user pressed "check the key".

| Parameter | Values |
|---|---|
| `result` | `ok` \| `invalid` (Apple refused) \| `unreachable` (offline) \| `skipped` (dry run) \| `bad_input` (a field was malformed) \| `other` |

Serves: how often key checking fails and why. Funnel step 2 (`result=ok`).

### `setup_completed` (gtag, `src/setup-page.ts` `apply`; MP, `src/setup.ts` `reconcileRegistration` for the terminal setup)

Setup applied its plan.

| Parameter | Values |
|---|---|
| `scope` | `user` (every project) \| `project` |
| `profiles_count` | a number: how many profiles or sub-profiles were picked |
| `clients` | the app ids that got Heimdall, sorted and comma-joined, from `claude`, `codex`, `antigravity`, `vscode`, `cursor`, `windsurf`, `other` |

Serves: finished installs, and where they go. Funnel step 3.

### `setup_abandoned` (gtag, `src/setup-page.ts`; MP, `src/setup-web.ts` and `src/setup.ts`)

| Parameter | Values |
|---|---|
| `reason` | `cancel` (the Cancel button) \| `admin_help` (the key's role is too low and the user asked for the message to the admin) \| `timeout` (30 minutes unused) \| `declined` (the terminal setup's plan was refused) |
| `step` | only from the page: `s1` … `s5` |

Serves: why setup does not finish. Not sent when the browser tab is simply closed; the 30-minute `timeout` covers that.

## User properties

Set on every Measurement Protocol event, so reports can break down by them.

| Property | Values | Set in |
|---|---|---|
| `os` | the Node platform: `darwin` \| `linux` \| `win32` … | `src/telemetry.ts` |
| `node_major` | the Node major version, e.g. `22` | `src/telemetry.ts` |
| `install_channel` | `latest` \| `beta` \| `pinned` | `src/telemetry.ts` |
| `profile` | as in `server_started` | `src/server.ts` |
| `write_mode` | `read_only` \| `confirm_all` \| `confirm_risky` \| `no_confirm` | `src/server.ts` |
| `has_vendor_number` | `true` \| `false`; never the number | `src/server.ts` |
| `mcp_client` | as in `server_started` | `src/server.ts` (once the client is known) |

## The funnel

`setup_step_viewed` (`step=s1`) → `key_verified` (`result=ok`) → `setup_completed` → `server_started` → the first `tool_called` with `ok=true` → `milestone_reached` (`name=release-1`).

Page events come from gtag and server events from the Measurement Protocol, joined by the same `client_id`. In GA4, register `tool`, `profile`, `ok`, `error_type`, `duration_bucket`, `mcp_client`, `step`, `result`, `name`, `command`, `reason`, `scope`, `profiles_count`, `clients`, `client_version` and `dry_run` as event-scoped custom dimensions, and the user properties above as user-scoped ones.

## Known gaps

- A person with an ad blocker loses the page events (`setup_step_viewed`, `key_verified`, `setup_completed`, and the page's `setup_abandoned`); server events still arrive. Only `setup_abandoned` with `timeout` and the terminal setup's events come from the server.
- A setup that reuses a saved key without checking it again sends no `key_verified`.
- With telemetry on, a `--dry-run` setup sends nothing from the page, by design.
- `server_started` is sent on the first request, not at process start, because the client's name is only known then. A client that never lists or calls a tool sends none.
