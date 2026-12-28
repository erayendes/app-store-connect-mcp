# Setup

🇬🇧 English · 🇹🇷 [Türkçe](SETUP_tr.md)

Without a profile argument, Heimdall starts **ASC-Default**: `core` + `general` + `analytics` in one process, forced read-only. No write tools are listed, even with `ASC_READ_ONLY=false`. Tools can be listed without credentials; live account reads need credentials. For full use, run `npx -y @erayendes/asc-mcp@beta setup` in a terminal and pick profiles. An unknown or retired profile name still gives only the `asc__profile_unknown` notice.

Heimdall runs anywhere Node.js **20.19+** runs: macOS, Linux and Windows. One feature is macOS-only: keeping the `.p8` key in the **macOS Keychain**. On Linux and Windows, setup saves the path to the key file instead. One more difference: automatic registration with the Claude desktop app currently works on macOS only.

## Create an API key
In App Store Connect, go to [Users and Access → Integrations → Keys](https://appstoreconnect.apple.com/access/integrations/api), create a key and download the `.p8` file. Note down the `Key ID` and `Issuer ID` shown on the same page.
If this is the first API key on the account, the Account Holder has to enable API access first. Team keys can only be created by the Account Holder or an Admin.

> [!WARNING]
> You can download the `.p8` file only once. Keep it somewhere safe until you've run `setup`.
> The role you give the key decides what the AI is allowed to do. [Pick the narrowest role](ROLES_en.md) that covers what you need.

## Run setup

**Get ready for an MCP setup unlike any you've seen.**

Open a terminal:
```bash
npx -y @erayendes/asc-mcp@beta setup
```

**Do it in your browser.** Setup first asks whether to continue in the browser or the terminal; pick the browser. A page opens on your own computer and walks you through the four steps below.

<img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/setup-web.gif" alt="The browser setup from start to finish: two profiles picked, a key added, three AI apps found, and the summary with three ready prompts" width="720">

### Save your credentials once — the setup wizard

The browser wizard has four steps, followed by a done screen:

1. **Where should Heimdall go?** Choose **All projects** to use each AI app's global settings, or **Chosen projects** to install it in particular project folders. Chosen projects shows the projects your AI apps have opened in one list; tick the ones you want.

   <!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
   <img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/setup-web-step1.png" alt="The browser setup, step 1: each profile with its tool count and token cost; Monetization is open, with two of its sub-profiles ticked" width="560">

2. **What should Heimdall help with?** Each row in the [profile](PROFILES_en.md) picker shows how many tools it has and roughly how many tokens it costs; `[Admin key]` and `[vendor no.]` mark the rows that need one. The total is shown as you go. With several chosen projects, each has its own tab and can have its own profiles. **Apply to all projects** copies the current tab's picks to every chosen project. A project that already has Heimdall starts with its existing profiles; a new one starts with the first project's picks.

   <!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
   <img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/setup-web-step2.png" alt="Step 2: the page says which key role to create for what you picked, how to create it, and takes the .p8 file by drag and drop" width="560">

3. **Your App Store Connect key.** From everything picked across the projects, it tells you the narrowest key [role](ROLES_en.md) that covers it. A saved key is offered first, with whether it is an Admin key. For a new one it takes the `Key ID` and `Issuer ID`, takes the `.p8` path (drag and drop works) and checks everything with Apple; if Apple rejects it, you enter it again. The `Vendor number` is asked only if you picked sales and finance reports.

   <!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
   <img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/setup-web-step3.png" alt="Step 3: the AI apps found on this computer, each ticked" width="560">

4. **Check before installing.** For each project, the plan shows which AI apps get Heimdall (**+**), keep it, or lose it (**−**), and one list of profile changes, including sub-profiles added or removed. Under **Which AI apps should get Heimdall?**, choose the apps once for every chosen project. Then **How careful should Heimdall be with changes?** lets you choose: ask before risky changes (the default), ask before every change, or read-only. Review the plan and click **Install**.

   <!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
   <img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/setup-web-step4.png" alt="Step 4: what will be added to each app, with Apply and Cancel" width="560">

In the browser, nothing is written before **Install**. Setup checks your credentials with Apple before saving them. A key Apple rejects is not saved; if Apple cannot be reached, setup says so and saves it anyway when you install.

Settings files it edits directly are backed up first. Claude Desktop writes its own settings back while it is open, so setup asks you to quit it first. If setup itself runs inside Claude Desktop, quit Desktop and run setup from Terminal to include it.

The done screen explains what to do next: restart your app and say *"Check my App Store Connect connection."* It has copy buttons for the prompts, including three examples chosen for the profiles you registered. A successful `asc__status` connection check also returns three examples. For example, the monetization profile suggests reading subscription prices and checking the subscription catalog.

It also offers a few tips: ask in plain words; risky changes wait for your OK; if a tool is missing, ask which profile has it and run setup again; run `doctor` when something is wrong.

### If you do not have an API key

After choosing your profiles, select **I don’t have an API key / I am not an Admin**. In the terminal, type **h** at the key question. Setup prints a message you can send to your App Store Connect Account Holder or Admin, with the role your selections need and the [API keys page](https://appstoreconnect.apple.com/access/integrations/api). Setup then exits without saving credentials or changing registrations.

The message asks the administrator to create a team API key and arrange a secure handover of its `.p8` file. Send the message yourself. Run setup again in your own terminal when the key is ready; keep the private key out of AI chats.

> - The key is stored in the **macOS Keychain**. Elsewhere, setup saves the path to the key file.
> - **Everything that isn't secret** goes into `~/.config/asc-mcp/config.json`. Every profile reads this shared file.
> - **If you've run setup before**, it finds your saved Key ID and Issuer ID and offers to reuse them, so you only pick profiles again.
> - **Xcode 27** installs plug-ins from a Git URL and has no settings file to write, so the wizard can't set it up. It has [its own section](#using-heimdall-in-xcode-27).
> - **Having your AI install Heimdall?** It can register profiles with `register`; it never removes a profile you use, though it clears entries left over from 2.x. You run `setup` yourself for the key, and the key is never shown to the AI during setup. The rules are in [AGENTS.md](../AGENTS.md).

### ASC-Core comes along

Finding your apps, searching every tool, and the screenshot and video tools live in one server, **ASC-Core**, not inside each profile. Setup and `register` add it next to your profiles in every app; you don't pick it.

- If any Heimdall server in an app is read-only, ASC-Core is added read-only too.
- ASC-Core isn't added to an AI app where it can't be shown to use the same account as your servers there: when they use different App Store Connect accounts, when they carry credentials of their own in their `env`, or when the settings file, or one of its entries, can't be read in full (an entry that loads an `envFile` counts). The plan says so and why.
- When the last profile leaves an app, ASC-Core goes with it.

### Where it registers

No two AI apps share a settings file. Setup registers your profiles, with ASC-Core, in every app you choose, so you don't have to repeat the same step in each one.

| App | Where | How it's written |
|:--|:--|:--|
| Claude Code | `~/.claude.json` | `claude mcp add` |
| Claude Desktop | `~/Library/Application Support/Claude/claude_desktop_config.json` | edited directly |
| Codex | `~/.codex/config.toml` | `codex mcp add` |
| Antigravity | `~/.gemini/config/mcp_config.json` | edited directly |
| Cursor | `~/.cursor/mcp.json` | edited directly |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` | edited directly |
| VS Code | your user MCP settings | `code --add-mcp` |

### Only in one project

To use Heimdall in particular projects, pick **Chosen projects** at the start of setup in the browser. The projects your AI apps have opened appear in one list. Each row shows the project name, **Heimdall installed** when it already has it, its path and the Apple platforms it builds: iOS, macOS, tvOS, watchOS or visionOS, read from its Xcode project or `Package.swift`. Filter by text and platform, then tick your projects. **+ Add project** opens the macOS folder picker to add another folder.

Choose profiles for each project in step 2; **Apply to all projects** copies the current tab's picks to every chosen project. The AI apps are chosen once in step 4 and apply to every chosen project. Unticking a project that already has Heimdall removes Heimdall from it; that removal appears in the step 4 plan before you click **Install**.

To register profiles from the terminal, or from your AI app, run this command in the project:

```bash
npx -y @erayendes/asc-mcp@beta register analytics --scope=project
```

It writes the project's own files at the repository root: `.mcp.json` (Claude Code, which asks once before starting them; a profile also registered for all projects keeps that entry), `.codex/config.toml` (Codex, which reads it only in a project you trust), `.agents/mcp_config.json` (Antigravity), `.cursor/mcp.json` and `.vscode/mcp.json`. Claude Desktop and Windsurf have no project file. Commit them and every worktree has the same servers. They hold no key: a teammate who opens the project without one sees a single tool that says to run `setup` or turn the server off. Your key still comes from `setup`, once per computer.

### In the browser or the terminal

`setup` first asks whether to continue in your browser or the terminal. We recommend the browser.

In the browser, you choose where Heimdall goes and what each project needs, the page tells you which key to create, you drag the `.p8` file onto it, and you choose your AI apps and review the changes before **Install** saves anything.

Only the terminal setup asks how review replies should sound when you pick review replies: brand voice, phrases a reply must never use and the support URL. The browser leaves these out; tell your AI app how replies should sound instead.

- The page opens only on your own computer (`127.0.0.1`), behind a one-time link. It closes itself when you're done, or after 30 minutes without use.
- Your key is stored the same way as in the terminal. The details are in [Security](../.github/SECURITY.md).
- To skip the question: `setup --web` or `setup --terminal`.

## Adding and removing profiles

You don't have to install everything up front. Start with the few profiles you need and add more as your project grows.

- **Run setup again**: `npx -y @erayendes/asc-mcp@beta setup`.
- It reuses your credentials and shows the pickers again.
- Apps and profiles come pre-ticked the way they are now. Tick or untick; setup adds and removes them in every app you selected. An app you untick loses Heimdall.
- Coming from 2.x? Profile names changed in 3.0: `app-info` is now `general`, and most sub-profiles were cut again. Setup doesn't translate the old names. It removes the entries whose profile no longer exists, when they are Heimdall's own and carry no credentials or `envFile` of their own; any others it lists and leaves alone. Then you pick your profiles again. Until you do, a server with an old name shows a single tool that says so. A 2.x entry that ran without a profile is left alone and now starts ASC-Default, the read-only starter set. After setup, you can remove that entry from your app’s MCP settings to avoid duplicate read tools.

## When you need a tool you haven't installed

Ask the AI. Heimdall finds the tool and, if needed, tells you how to add it. So don't hesitate to start with just a few profiles; you'll be told when something is missing.

## Using Heimdall in Xcode 27

1. If you haven't yet, run `npx -y @erayendes/asc-mcp@beta setup` once. Your key goes into the Keychain.
2. Xcode → Settings → Intelligence → Plug-ins → **Add Plug-in…**
3. Choose **Add from URL** and paste `https://github.com/erayendes/app-store-connect-mcp`.

   <!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
   <img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/xcode-add-from-url.png" alt="Xcode's Add Plug-in screen with the repository URL entered" width="560">

4. Xcode shows a "Choose Plug-ins" screen with a checkbox for each plug-in. Select **heimdall** (the skill) and the `asc-*` areas you need. Xcode runs each plug-in on its own, so every one carries the ASC-Core tools itself; there is no separate core plug-in.

   <!-- Absolute URL on purpose: npm does not rewrite relative image paths. -->
   <img src="https://raw.githubusercontent.com/erayendes/app-store-connect-mcp/main/assets/xcode-choose-plugins.png" alt="Xcode's Choose Plug-ins screen: Heimdall profiles, each with a checkbox" width="560">

5. The first App Store Connect call asks for permission, like any tool the AI uses.
6. **From here on, it's the Heimdall you know.**
7. To add another area later, start again from step 2.

> [!NOTE]
> Plug-ins go to agents, not to Xcode's own chat. In Xcode's model menu, pick an **agent** rather than a built-in model: Claude Agent, Codex or Gemini. The agent you pick starts Heimdall.

## Advanced settings

Read-only mode, trying changes without making them, a second App Store Connect account, running without setup: all in [Configuration](CONFIGURATION_en.md).

## Troubleshooting

Start with the local report:

```bash
npx -y @erayendes/asc-mcp@beta doctor
```

`doctor` reports your Node and package versions, stable or beta release channel, each MCP client found, and its Heimdall entries and profile selections, then the projects whose own files (such as `.mcp.json`) hold Heimdall entries. It checks ASC-Core separately for each settings file and reports credential availability from the environment or shared config: whether a Keychain item is present or a key file is readable. It reports a next step for each problem.

The command reads local settings and checks key references. It leaves files unchanged, makes no network calls and never reads key file contents or retrieves the Keychain password. Client environment overrides that cannot be inspected are reported as unknown. It does not start client CLIs. Restart your MCP client after registration changes, then ask it to call `asc__status` to verify the connection with Apple. If credentials are missing, run `setup` yourself in a real terminal.

| Symptom | What's going on | Fix |
|:--|:--|:--|
| **Installed, but it doesn't show up in Claude** | Claude only loads profiles at startup. Setup writes to both Claude apps through the **Claude (Code & Desktop)** option and says in its summary if one of them failed. | Quit Claude completely and reopen it. If the summary showed an error, run `setup` again. On Windows and Linux, automatic registration with the Claude desktop app isn't available yet. |
| **`401 Unauthorized`** | The Key ID, Issuer ID and `.p8` file don't belong to the same key, or the key was revoked. | Run `setup` again and answer **n** when it asks whether to reuse your saved credentials. Enter the key again; setup checks it with Apple before saving. |
| **`403 Forbidden`** | The key's role isn't enough for that action, or an App Store Connect agreement is unsigned or expired. | Ask the AI: *"Check my key's permissions."* Which role you need is in [Roles](ROLES_en.md). Only the Account Holder can accept an agreement, in App Store Connect; no key fixes it. |
| **`409 Conflict` when updating a version** | App Store Connect only allows edits in certain version states. | A version that's in review or already released is locked. |
| **A tool I need isn't there** | It's in another profile. | Ask the AI: *"Is there a tool for X?"* It names the profile; add it with `setup`, or let the AI run `register`, then restart the app. |
| **A server has one tool that says its profile doesn't exist** | Its settings name a profile from an earlier version, such as `app-info`. | Run `setup` again and pick your profiles; it removes the old entry (`app-info` is now `general`). |
| **No app lookup, tool search or screenshot tools** | ASC-Core isn't registered in this app. Setup leaves it out when the app's servers use different accounts, carry credentials of their own in `env`, or sit in a settings file it can't read in full. | Run `setup` again and read the plan; it says why ASC-Core was left out. |
| **`429 Too Many Requests`** | Apple applies an hourly request limit per key (currently 3,600), and it has been reached. | Heimdall waits a moment and retries on its own. If you see this often, another tool is using the same key (Fastlane in CI, for example); give it a key of its own. |
| **Can't create a new app** | Apple's API doesn't allow creating new apps. | Create the app once on the App Store Connect website; from then on you can manage it with Heimdall. |

## Uninstall

Run `setup` again and untick the apps you want Heimdall gone from; it removes Heimdall from them. Setup lists the removal before it writes anything.

Two exceptions: VS Code has no remove command, so delete the Heimdall entries from VS Code's MCP settings by hand. Remove Xcode plug-ins under Xcode → Settings → Intelligence → Plug-ins with **Delete Plug-in**.

Then:

```bash
# The shared settings
rm -rf ~/.config/asc-mcp

# The key in the macOS Keychain, if you used it
security delete-generic-password -s asc-mcp -a AuthKey_XXXXXXXXXX

# The In-App Purchase key, if you added one
security delete-generic-password -s asc-mcp -a SubscriptionKey_XXXXXXXXXX

# The package, only if you installed it globally
npm uninstall -g @erayendes/asc-mcp
```

> [!WARNING]
> Deleting your local copy doesn't revoke the API key. Revoke the key itself in App Store Connect.
