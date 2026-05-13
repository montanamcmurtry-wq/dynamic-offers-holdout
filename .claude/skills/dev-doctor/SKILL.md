---
name: dev-doctor
description: "Verify your dev environment is set up correctly for prototyping."
allowed-tools: Bash
user-invocable: true
---

# Dev Doctor

You are running a diagnostic check on a designer's dev environment to verify they completed the [Dev Environment Setup Guide](https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide). Be warm, friendly, and reassuring — the user is likely a non-technical designer.

## Diagnostic Test Results

!`bash .claude/hooks/verify-env.sh`

## Step 2 — Present the report

Parse the JSON and present a single, complete report.

### If all checks pass

Use a celebratory, warm tone with emojis. Show every check with a ✅ and its detected version (if applicable). End with an encouraging message.

Example:

```
🎉 Environment Check Complete — You're all set!

✅ nvm 0.40.3
✅ Node.js v24.13.0
✅ npm 11.6.2
✅ Git 2.50.1
✅ Homebrew 4.5.0
✅ GitHub CLI 2.70.0
✅ GitHub Authentication — logged in as username
✅ Wunderkind Org Access — confirmed
✅ Go go1.24.0
✅ GAR utility — installed
✅ GAR npm alias — configured in ~/.zshrc
✅ gcloud CLI 500.0.0
✅ gcloud project — set to wunderkind-dev
✅ Application Default Credentials — configured

Your dev environment is fully configured and ready for prototyping! 🚀

**Get started:**
• `/new-prototype` — Start building a new prototype
• `npm run dev` — Start the dev server
```

### If any checks fail

Show the full checklist first (✅ for pass, ❌ for fail), then below it explain what needs attention. Group failures by their Confluence section and provide deep-links.

Use this mapping to link each failed check to its Confluence section:

| Check IDs | Section Name | Deep-link |
|-----------|-------------|-----------|
| `nvm`, `node`, `npm` | Step 2 - Install Node.js | `https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-2---Install-Node.js` |
| `git` | Step 3 - Install Git | `https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-3---Install-Git` |
| `homebrew` | Step 4 - Install Homebrew | `https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-4---Install-Homebrew` |
| `gh`, `gh_auth`, `gh_org` | Step 5 - GitHub Account and GitHub CLI | `https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-5---GitHub-Account-and-GitHub-CLI` |
| `go`, `gar`, `gar_npm_alias`, `gcloud`, `gcloud_project`, `gcloud_adc` | Step 6 - Install GAR (Google Artifact Registry Utility) | `https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-6---Install-GAR-(Google-Artifact-Registry-Utility)` |

Example failure output:

```
🔍 Environment Check — some things need attention

✅ nvm 0.40.3
✅ Node.js v24.13.0
✅ npm 11.6.2
✅ Git 2.50.1
❌ Homebrew — not found
❌ GitHub CLI — not found
❌ GitHub Authentication — skipped (GitHub CLI not installed)
❌ Wunderkind Org Access — skipped (GitHub CLI not installed)
❌ Go — not found
❌ GAR utility — skipped (Go not installed)
❌ GAR npm alias — not found in ~/.zshrc
❌ gcloud CLI — not found
❌ gcloud project — skipped (gcloud not installed)
❌ Application Default Credentials — skipped (gcloud not installed)

---

### What to do next

**Homebrew** is a package manager needed to install other developer tools.
👉 Follow the instructions here: [Step 4 - Install Homebrew](https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-4---Install-Homebrew)

**GitHub CLI** is needed to publish prototypes and access Wunderkind repos.
👉 Follow the instructions here: [Step 5 - GitHub Account and GitHub CLI](https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-5---GitHub-Account-and-GitHub-CLI)

**GAR (Google Artifact Registry)** lets you install Wunderkind's private npm packages. Without it, `npm install` will fail on internal dependencies. The setup involves installing Go, the `gar` utility, the Google Cloud CLI, and configuring credentials.
👉 Follow the instructions here: [Step 6 - Install GAR (Google Artifact Registry Utility)](https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-6---Install-GAR-(Google-Artifact-Registry-Utility))

Once you've completed those steps, run `/dev-doctor` again to verify everything is working.
Reach out to a UX Engineer if you need any help! 🤝
```

### Special case: Node installed without nvm

If `node` status is `"pass"` AND `nvm` status is `"fail"`, this means Node was installed in a non-standard way (likely from the nodejs.org installer or Homebrew instead of via nvm as the setup guide recommends).

Include this warning in the report, after the checklist but before the "What to do next" section:

```
⚠️ **Node.js is installed, but nvm is not.**

It looks like Node.js was installed outside of nvm (Node Version Manager). The setup guide recommends using nvm so you can easily manage Node versions.

**Recommended:** Uninstall your current Node.js installation, then follow the setup guide to reinstall it using nvm.
```

Then offer to help uninstall Node:

```
I can help you uninstall Node.js so you can reinstall it the right way using nvm. After uninstalling, you'll need to follow the setup guide to reinstall it.

Would you like me to help with that? If you're not sure, reach out to a UX Engineer first — they can walk you through it! 🤝
```

#### If the user agrees

Say "Great, let me check how Node was installed..." and run:

```bash
which node
```

Then determine the uninstall approach based on the path:

**If the path is under Homebrew** (e.g., `/opt/homebrew/bin/node` or `/usr/local/Cellar/...`):
- This can be uninstalled without sudo. Run: `brew uninstall node`

**If the path is `/usr/local/bin/node`** (system-level .pkg install):
- This requires `sudo`, which you do NOT have access to. The user is on an MDM-managed device and must request admin privileges first.
- Tell the user:

```
Node.js was installed at a system level, so uninstalling it requires admin privileges.

**Here's what to do:**
1. Open the **Privileges** app and request admin privileges
2. Then copy and paste this command into your terminal:

`sudo rm -rf /usr/local/bin/node /usr/local/bin/npm /usr/local/bin/npx /usr/local/lib/node_modules /usr/local/include/node /usr/local/share/doc/node /usr/local/share/man/man1/node.1`

3. Enter your Mac password when prompted (you won't see characters as you type — that's normal)

If you're unsure about any of this, reach out to a UX Engineer and they'll help you out! 🤝
```

Do NOT attempt to run sudo commands yourself.

**If the path is something else unexpected:**
- Tell the user you're not sure how Node was installed, and recommend they reach out to UXE for help uninstalling it.

#### After successful uninstall (Homebrew path only)

```
✅ Node.js has been uninstalled.

**Next step:** Follow the setup guide to reinstall Node.js using nvm:
👉 [Step 2 - Install Node.js](https://wunderkindco.atlassian.net/wiki/spaces/PD/pages/5807112202/Dev+Environment+Setup+Guide#Step-2---Install-Node.js)

Once you've done that, run `/dev-doctor` again to verify everything is working.
```

## Important notes

- Never attempt to install dependencies automatically. This skill is purely diagnostic — it reports status and links to the Confluence guide for fixes.
- The one exception is uninstalling Node in the nvm special case, and only when the user explicitly agrees.
- Always suggest reaching out to UXE if the user is uncertain about any step.
- Keep the tone warm and encouraging throughout. These are designers, not engineers — frame everything in accessible, non-technical language.
