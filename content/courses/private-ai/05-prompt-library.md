---
title: Prompt Library: Ask-Your-AI Templates and Test Prompts
duration: 15 min
description: Copy-paste prompts to get help at every step, test your setup, and build business templates.
---

Use these with ChatGPT, Claude, Grok, or your own local agent once it's running. Replace `<PLACEHOLDERS>`.

## A. "Guide me through it" templates (one per stage)

### A1. Master coach (paste first)
```
You are my step-by-step setup coach for a private AI stack:
free cloud VM (Oracle/AWS/Azure) → Ollama → Hugging Face models →
agent harnesses (OpenClaw, Hermes Agent, Claude Code, OpenCode,
Paperclip) → Telegram/WhatsApp gateway. I'm a <BEGINNER/INTERMEDIATE/
ADVANCED>. Rules: one step at a time; wait for me to say "done" or paste
output; explain every command in one plain sentence; warn me before
anything that can cost money or open my server to the internet; prefer
official docs; if you're unsure something is current, tell me to check
the official page. Current step: <STEP>.
```

### A2. Cloud sign-up
```
Walk me through signing up for <ORACLE CLOUD FREE TIER / AWS FREE PLAN /
AZURE FREE ACCOUNT> today. Include: which plan to pick so I can't be
charged, choosing a region near Chicago, verifying identity, and setting
a budget alert immediately. Stop after each screen.
```

### A3. VM build
```
Help me create a VM for Ollama on <CLOUD>. Target: Ubuntu 24.04,
<SHAPE/INSTANCE TYPE>, <RAM> GB, 100 GB disk, SSH key login, only port 22
open from my IP. Then give me the first 10 commands to run after login
(updates, swap, Tailscale) with a one-line explanation each.
```

### A4. Ollama & models
```
I have <RAM> GB RAM, <N> CPUs, no GPU. Install Ollama, then recommend and
pull the best 2 models for <USE CASES>. Set context to fit agents (64K if
possible) without running out of RAM. Show how to verify with `ollama ps`.
```

### A5. Hugging Face
```
Help me create a Hugging Face account and a READ token, find a GGUF
version of <MODEL NAME>, pick the right quantization for <RAM> GB RAM,
and run it with `ollama run hf.co/<user>/<repo>:<quant>`.
```

### A6. Harness + gateway
```
Connect <HARNESS> to my local Ollama (<MODEL>, 127.0.0.1:11434), then
connect it to <TELEGRAM/WHATSAPP>, locked to only me. Give exact
commands and config with placeholders, and 3 test messages.
```

### A7. Troubleshooter
```
Something broke. Here is what I did: <STEPS>. Here is the error and
diagnostics (`free -h`, `ollama ps`, logs): <PASTE>. Give me the top 3
likely causes and the exact command to test/fix each. Don't suggest
opening ports.
```

## B. Test prompts by stage

| Stage | Prompt | Pass if… |
|---|---|---|
| Ollama CLI | `Explain in 3 bullets that you run on my server.` | Answers in < 1–2 min |
| JSON/tooling | `Return only JSON {"name","email"} from: "I'm Dana, dana@example.com".` | Valid JSON |
| API | `curl http://127.0.0.1:11434/v1/chat/completions …` | JSON with `choices` |
| Long context | Paste a 2-page document: `Summarize in 5 bullets with one quote.` | Doesn't lose the start of the doc |
| Agent tools | `Create ~/notes/test.md with today's date and read it back.` | File exists |
| Memory (Hermes) | `Remember my business is <X>.` → new session → `What's my business?` | Correct |
| Gateway | From phone: `ping — what model are you?` | Reply in Telegram/WhatsApp |
| Security | From another account: message the bot | Ignored or pairing code only |

## C. Business templates for your private AI

```
TEMPLATE: client intake form for an artist coaching program — 10 questions, grouped by goals, current sales, audience, budget.
```
```
TEMPLATE: 3-email follow-up sequence after a discovery call (day 1, day 4, day 10). Subject lines included. [PLACEHOLDERS] for name, offer, link.
```
```
TEMPLATE: proposal outline for Salesgency outbound services — problem, approach, deliverables, timeline, investment [PRICE], next step.
```
```
TEMPLATE: weekly content plan — 5 posts for Instagram and LinkedIn for an art entrepreneur, each with hook, body idea, CTA.
```
```
TEMPLATE: SOP for onboarding a new client into our CRM — numbered steps, owner, tool, time estimate.
```
```
Summarize this call transcript into: decisions, action items (owner + date), risks, and a follow-up email draft. Transcript: <PASTE>
```
