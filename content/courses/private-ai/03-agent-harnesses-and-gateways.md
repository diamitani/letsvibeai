---
title: Agent Harnesses, Connecting Models, and WhatsApp/Telegram Gateways
duration: 1.5-3 hours
description: Install OpenClaw, Hermes, Claude Code, OpenCode, Paperclip and Buzz, point them at your models and chat from your phone.
---

**Goal:** install the agent harnesses (OpenClaw, Hermes Agent, Claude Code, OpenCode, Paperclip, Buzz), point them at your Ollama models (or Hugging Face), and chat with your AI from Telegram and WhatsApp.
**Time:** 1.5–3 hours · **Cost:** $0 with local models; optional pay-per-use if you choose cloud models.

> ⚠️ **Do Part 2's context-length step first.** OpenClaw, Claude Code and OpenCode recommend **64K+** context with local models; **Hermes rejects models below 64K**. On a 12 GB free VM use a small model such as `qwen3:4b-instruct` and expect slow replies.

---

## Lesson 3.1 — What a harness is, and which to use

A **harness** wraps a model with tools (files, shell, web, memory, skills) and a loop, so it can *do* things, not just chat. A **gateway** is the part of a harness that connects it to WhatsApp, Telegram, Slack, etc.

| Harness | What it is | Best for | Messaging gateway | Connects to Ollama by |
|---|---|---|---|---|
| **OpenClaw** | Personal AI assistant; bridges messaging apps to agents through one gateway | Your always-on assistant on WhatsApp/Telegram | ✅ Built in (WhatsApp, Telegram, Slack, Discord, iMessage…) | `ollama launch openclaw` |
| **Hermes Agent** (Nous Research) | Self-improving agent with skill creation, cross-session memory, 70+ built-in skills | A learning assistant; scheduled tasks | ✅ Built in (Telegram, WhatsApp, Discord, Slack, Signal, Email…) | `ollama launch hermes` or custom endpoint `http://127.0.0.1:11434/v1` |
| **Claude Code** | Anthropic's terminal coding agent (proprietary CLI) | Coding/editing files on the server | Telegram via official plugin | Ollama's Anthropic-compatible API: `ollama launch claude` |
| **OpenCode** *(our reading of "Open Load")* | Open-source terminal coding agent | Coding; the engine behind Paperclip agents | ❌ | `ollama launch opencode` or `opencode.json` |
| **Paperclip** | Open-source "company of agents" orchestrator (Node server + React UI) | Running several agents with goals, tasks, budgets, approvals | Via the agents it manages (e.g. OpenClaw/Hermes) | Through an adapter (OpenCode → Ollama) |
| **Buzz** (Block) | Self-hosted workspace where humans and agents share channels (Nostr relay) | Team chat + agents with their own identity | Its own app (desktop/mobile), not WhatsApp/Telegram | `buzz-acp` runs Goose, which uses Ollama |

**Beginner path:** do 3.2 (OpenClaw) **or** 3.3 (Hermes), then 3.8 (Telegram). Everything else is optional.

---

## Lesson 3.2 — OpenClaw + Ollama

**Easiest (Ollama does everything):**
```
ollama launch openclaw --model qwen3:4b-instruct
```
Ollama installs OpenClaw via npm if missing, shows a **security notice** about tool access (read it), configures Ollama as the provider, sets your model as primary, installs the **gateway daemon**, enables Ollama web search, and opens the OpenClaw TUI.

**Alternative (OpenClaw's own installer, then onboarding):**
```
curl -fsSL https://openclaw.ai/install.sh | bash
```
(It installs Node 24 LTS on Linux if missing, then runs onboarding where you pick Ollama.)

Useful commands:
```
openclaw --version
openclaw doctor
openclaw gateway status
openclaw gateway stop
ollama launch openclaw --config      # change model without launching
```

### ✅ Test prompts (in the OpenClaw TUI)
1. `Who are you, which model are you running on, and where is that model hosted?`
2. `Create a file ~/notes/welcome.md with a 5-line checklist for onboarding a new art client. Then show me its contents.`
3. `Draft 3 Instagram captions for a gallery opening on <DATE>. Keep each under 150 characters.`

> 🟡 **Intermediate:** OpenClaw requires Node 24.16+ (or 26.1+). Building from source needs a > 4 GB Node heap, so on small VMs use the npm installer, not a git build.
>
> 🔴 **Advanced:** Headless/scripted: `ollama launch openclaw --model <MODEL> --yes`. Mix local + cloud: keep a local model as primary for private chats, and switch to a `:cloud` model (pay-per-use) for heavy jobs with `ollama launch openclaw --model <MODEL>:cloud`.

---

## Lesson 3.3 — Hermes Agent + Ollama (or Hugging Face)

**Easiest:**
```
ollama launch hermes --model qwen3:4b-instruct
```
Ollama installs Hermes if needed, points it at `http://127.0.0.1:11434/v1`, sets your model, and optionally connects a messaging platform.

**Manual install + wizard:**
```
curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
source ~/.bashrc
```
In the wizard: **Quick setup → More providers… → Custom endpoint** → API base URL `http://127.0.0.1:11434/v1` → leave API key blank → confirm the detected model → leave context length blank (auto-detect).

**Using Hugging Face instead:** run `hermes model`, choose **Hugging Face**, and set `HF_TOKEN` (paid HF credits or PRO required, see Part 2).

Commands:
```
hermes            # chat
hermes model      # switch provider/model
hermes doctor     # diagnose
hermes gateway setup
hermes gateway status
```

### ✅ Test prompts
1. `Remember: my business is Artispreneur, I coach artists on sales. Confirm what you'll remember.` → then start a new session and ask `What's my business?`
2. `Create a reusable skill that turns a client call summary into a follow-up email template.`
3. `Every weekday at 8am, send me a 3-line motivation + one sales tip.` (tests scheduling; needs the gateway running)

> 🟡 **Intermediate:** Hermes also has a "Free, start now" `nous/welcome` model and Nous Portal subscription. Those are hosted, not private; use Ollama for private work.

---

## Lesson 3.4 — Claude Code + Ollama

Claude Code talks to Ollama through Ollama's **Anthropic-compatible API**. No Anthropic API key is needed for local models.

**Easiest:**
```
ollama launch claude --model qwen3:4b-instruct
```
**Manual:**
```
curl -fsSL https://claude.ai/install.sh | bash
export ANTHROPIC_AUTH_TOKEN=ollama
export ANTHROPIC_API_KEY=""
export ANTHROPIC_BASE_URL=http://localhost:11434
claude --model qwen3:4b-instruct
```
Inside Claude Code, run `/status` to confirm the base URL. Choose a model that supports **tool calling**. Hosted web search and some advanced tool controls aren't fully supported through Ollama.

**Telegram (optional):** create a bot with @BotFather (Lesson 3.8), install the official Telegram plugin, then:
```
ollama launch claude -- --channels plugin:telegram@claude-plugins-official
```

### ✅ Test prompts
1. `Create a folder templates/ with three markdown templates: client-intake.md, proposal.md, invoice-reminder.md. Use [PLACEHOLDERS].`
2. `Write a bash script that prints free RAM and the models Ollama has loaded. Run it.`

> 🔴 **Advanced:** `ollama launch claude --model <MODEL> --yes -- -p "how does this repository work?"` runs non-interactively. Never use `--dangerously-skip-permissions` outside an isolated VM.

---

## Lesson 3.5 — OpenCode + Ollama ("Open Load" — assumed)

> **Assumption:** your notes say "open load". No agent harness by that name exists; the closest match supported by both Ollama and Paperclip is **OpenCode**. (There is an unrelated "OpenLoad" AI document workspace at openload.app.) If you meant **Open WebUI** (a ChatGPT-style web UI for Ollama, https://github.com/open-webui/open-webui), tell me and I'll add a lesson.

**Easiest:**
```
ollama launch opencode --model qwen3:4b-instruct
```
**Manual:**
```
curl -fsSL https://opencode.ai/install | bash
mkdir -p ~/.config/opencode
nano ~/.config/opencode/opencode.json
```
Paste (timeouts help on slow CPU VMs):
```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "ollama": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Ollama (private server)",
      "options": {
        "baseURL": "http://127.0.0.1:11434/v1",
        "timeout": 1800000,
        "headerTimeout": 1800000
      },
      "models": {
        "qwen3:4b-instruct": { "name": "Qwen3 4B Instruct (local)" }
      }
    }
  }
}
```
Check and run:
```
opencode models | grep ollama
opencode
```
Expected: `ollama/qwen3:4b-instruct`. OpenCode requires **64K+** context.

---

## Lesson 3.6 — Paperclip (your "company of agents")

**What it is:** "If OpenClaw is an employee, Paperclip is the company." You define a goal, hire agents (CEO, workers), and track tasks, budgets, approvals and history in a dashboard. MIT-licensed, self-hosted, no Paperclip account needed.

**Requirements:** Node.js **24.11+**; run as a normal user (not root/sudo — the embedded PostgreSQL refuses root).
```
node --version
npx paperclipai onboard --yes
```
This creates `~/.paperclip/`, an embedded database, and starts the server at `http://localhost:3100` (bound to 127.0.0.1). Restart later with `npx paperclipai run`. For a permanent install: `npx paperclipai install`.

**Open the dashboard from your laptop** (never open port 3100 publicly):
```
ssh -N -L 3100:127.0.0.1:3100 ubuntu@<PUBLIC_IP>
```
then browse to `http://localhost:3100`.

**Hire an agent that uses your local model**
1. Make sure OpenCode is set up with Ollama (Lesson 3.5) and `opencode models` lists `ollama/qwen3:4b-instruct`.
2. In Paperclip create your company (goal: e.g. "Produce weekly client templates for Artispreneur").
3. **Agents → New Agent** → name `CEO` → **Choose adapter** → **OpenCode** → Model `ollama/qwen3:4b-instruct` → **Run test** → **Finish setup**.
4. Give it a small first task: "Write a one-page onboarding checklist for a new art client and save it as onboarding.md."
5. Keep the heartbeat timer **off** at first (it's off by default); run the agent manually with **Run now**.

> ⚠️ Paperclip's docs assume paid model APIs and warn that heartbeats cost money. With Ollama the cost is $0, but each run is slow on CPU: one community test took ~6 minutes for OpenCode to write a one-line file on CPU. Set a long run timeout.
>
> 🟡 **Intermediate:** Other adapters: Claude Code, Codex, Pi, Gemini CLI, Cursor, **OpenClaw Gateway** (connects to an OpenClaw instance over its gateway WebSocket), HTTP webhook, and Process. On **Linux ARM64 (Oracle)**, OpenCode agents use the "Legacy" runner, which is fine.
>
> 🔴 **Advanced:** Team access: deployment mode `authenticated` + `private` over Tailscale (`PAPERCLIP_BIND=tailnet`). Internet-facing: `authenticated` + `public` behind Nginx/TLS only.

---

## Lesson 3.7 — Buzz (Block) — Advanced / optional

**What it is:** an Apache-2.0, self-hostable workspace (announced by Block in July 2026) where people and AI agents share channels, threads, canvases, git repos and workflows. Every message is a signed event on a **Nostr relay** you own. Agents get their own keypair and join channels like teammates.

**Honest fit for a free VM:** the production relay uses Docker + Postgres + Redis + MinIO, and the agent bridge (`buzz-acp`) is built from Rust source. That's heavy next to Ollama on a 12 GB VM. Run it on a separate VM (AWS/Azure credits) or use a hosted relay (one-click Railway deploy, paid).

**Path**
1. Relay: either the hosted Railway template linked in the Buzz README, or self-host:
   ```
   git clone https://github.com/block/buzz.git && cd buzz
   . ./bin/activate-hermit
   just setup && just build
   just relay
   ```
   (relay at `ws://localhost:3000`; for a VPS use the bundle in `deploy/compose/`.)
2. App: install the desktop app from https://github.com/block/buzz-app and connect it to your relay.
3. Agent identity: `cargo run -p buzz-admin -- generate-key` (save the secret key — it can't be recovered), then add it as a member with `buzz-admin add-member` (needs `BUZZ_RELAY_PRIVATE_KEY` set on the relay).
4. Point **Goose** at Ollama: run `goose configure` → Configure Providers → **Ollama** → model `qwen3:4b-instruct` (install Goose from https://goose-docs.ai).
5. Build and run the bridge:
   ```
   cargo build --release -p buzz-acp
   export PATH="$PWD/target/release:$PATH"
   export BUZZ_PRIVATE_KEY="<AGENT_NSEC>"
   export BUZZ_RELAY_URL="ws://localhost:3000"
   export GOOSE_MODE=auto
   buzz-acp
   ```
6. In a Buzz channel, @mention the agent. By default it only answers its owner (`BUZZ_ACP_RESPOND_TO=owner-only`).

> Buzz can also run Claude Code (via `claude-agent-acp`) or Codex (via `codex-acp`), but those adapters as documented use Anthropic/OpenAI API keys, not Ollama.

---

## Lesson 3.8 — Telegram gateway (start here; it's the easiest)

**Create the bot (everyone)**
1. In Telegram, open **@BotFather** (check the handle is exactly `@BotFather`, or use https://t.me/BotFather).
2. Send `/newbot` → display name (e.g. "Patrick Private AI") → username ending in `bot` (e.g. `patrick_private_ai_bot`).
3. Copy the token (looks like `123456789:ABC…`). Treat it like a password; if it leaks, send `/revoke` to BotFather.
4. Get your numeric user ID: message **@userinfobot**.

**OpenClaw**
```
openclaw channels add --channel telegram --token <BOT_TOKEN>
openclaw channels status --probe
```
Send any message to your bot, then approve yourself (pairing codes expire after 1 hour):
```
openclaw pairing list telegram
openclaw pairing approve telegram <CODE>
```
Groups: add the bot, then allow the group in config; `/setprivacy` in BotFather controls whether it sees all group messages.

**Hermes**
```
hermes gateway setup
```
Choose Telegram, paste the token and your user ID. Or set in `~/.hermes/.env`:
```
TELEGRAM_BOT_TOKEN=<BOT_TOKEN>
TELEGRAM_ALLOWED_USERS=<YOUR_NUMERIC_ID>
```
then `hermes gateway`. Without `TELEGRAM_ALLOWED_USERS`, Hermes denies everyone (safe default).

### ✅ Test from your phone
1. `hi — what model are you and where are you running?`
2. `Give me a 3-step follow-up plan for a lead who went quiet after a proposal.`
3. Send a voice note (Hermes auto-transcribes voice memos).

---

## Lesson 3.9 — WhatsApp gateway

Both OpenClaw and Hermes connect through **WhatsApp Web (Baileys)**, linking like a second device via QR code. This is **not** the official WhatsApp Business API: there's a small risk of account restrictions. Use a **dedicated phone number**, keep it conversational, never bulk-message.

**OpenClaw**
```
openclaw plugins install @openclaw/whatsapp
openclaw channels login --channel whatsapp
openclaw gateway
```
Scan the QR in WhatsApp → **Linked devices**. Restrict who can talk to it in `~/.openclaw/openclaw.json`:
```json5
{
  channels: {
    whatsapp: {
      dmPolicy: "allowlist",
      allowFrom: ["+1<YOUR_NUMBER>"],
    },
  },
}
```
Approve first DMs with `openclaw pairing list whatsapp` / `openclaw pairing approve whatsapp <CODE>`.

**Hermes**
```
hermes whatsapp
```
Pick **bot** mode (dedicated number) or **self-chat** (message yourself), scan the QR (it refreshes every ~20 s), then set `WHATSAPP_ALLOWED_USERS` (country code, no `+`) in `~/.hermes/.env` and restart with `hermes gateway restart`. Protect `~/.hermes/platforms/whatsapp/session` like a password: `chmod 700 ~/.hermes/platforms/whatsapp/session`.

> 🟡 **Intermediate:** On a headless VM the QR shows in the terminal; widen your SSH window and scan quickly. Hermes also supports the official **WhatsApp Business Cloud API** (needs a Meta Business account and a public webhook) for a business-grade bot.

---

## Lesson 3.10 — Keep it running 24/7

- OpenClaw: `openclaw onboard --install-daemon` (or `openclaw gateway install`) installs a **systemd user service** on Linux.
- Hermes: `hermes gateway install` installs the gateway as a service.
- If services stop when you log out of SSH, enable lingering for your user: `sudo loginctl enable-linger $USER`.
- Ollama already runs as a system service.
- After a reboot, check: `systemctl status ollama`, `openclaw gateway status`, `hermes gateway status`.

## ✅ Part 3 checkpoint

From your phone, message your Telegram bot and get an answer generated by your own VM. Then confirm on the server:
```
ollama ps
```
shows your model loaded.

## 🤖 Ask-your-AI templates

**Harness install coach**
```
I have Ollama running on an Ubuntu 24.04 <ARM/x86> VM with <RAM> GB RAM,
model <MODEL> at <CONTEXT> context, bound to 127.0.0.1:11434. Walk me
through installing <OPENCLAW / HERMES / CLAUDE CODE / OPENCODE / PAPERCLIP>
and connecting it to Ollama, one step at a time, waiting for my "done".
Use the official docs (docs.ollama.com/integrations, the harness's docs).
Flag anything that needs a port opened (I don't want any) or costs money.
```

**Gateway coach**
```
Help me connect my <OPENCLAW / HERMES> agent to <TELEGRAM / WHATSAPP>.
I've never used BotFather. Give me exact steps, the config lines with
<PLACEHOLDERS>, how to restrict it so only I can use it, and 3 test
messages to verify it works. Remind me what to never share publicly.
```

**Paperclip company designer**
```
Design a small Paperclip "company" for <BUSINESS>. Goal: <GOAL>.
Propose a CEO + 2 worker agents, each with: role, one-paragraph
instructions, adapter (OpenCode with ollama/<MODEL>), heartbeat (off or
interval), and the first 3 tasks. Keep tasks small enough for a 4B
model on a CPU VM.
```

**Agent persona (paste as the system prompt/instructions)**
```
You are <NAME>, the private AI assistant for Patrick Diamitani
(Artispreneur, Salesgency, Diamitani Industries). You run on Patrick's
own server. Priorities: (1) protect client data — never send it to
outside services unless asked; (2) be brief on mobile: max 6 lines unless
asked for more; (3) for templates, use [PLACEHOLDERS]; (4) if a task is
too heavy for a small local model, say so and suggest a lighter version.
```
