---
title: Costs, Troubleshooting & Security Checklist
duration: 15 min
description: What this really costs, how to fix the common problems, and the checklist that keeps your server private.
---

## Cost summary (checked Dec 3, 2026)

| Item | Free? | Real cost if you go beyond free |
|---|---|---|
| Oracle Always Free A1 VM (2 OCPU / 12 GB) | ✅ Free, no end date (home region) | PAYG pricing above Always Free limits |
| Oracle block storage (200 GB total) | ✅ Free | Paid above 200 GB |
| AWS Free plan EC2 (`m7i-flex.large` etc.) | ⏳ Uses the $100–$200 credits; plan ends after 6 months or when credits run out | ≈ $0.096/hour for `m7i-flex.large` in us-east-1 (≈ $70/month 24/7, estimate) after upgrading to Paid |
| Azure free account | ⏳ $200 credit for 30 days; 12 months of 750 h/month B2pts v2/B2ats v2 (1 GiB RAM) | e.g. B4ps v2 ≈ $0.134/hour East US (third-party price list, estimate) |
| Ollama (software + local models) | ✅ Free, unlimited local use | — |
| Ollama cloud models (`:cloud`) | ❌ Pay-as-you-go per token (or Pro/Max plans) | e.g. `gpt-oss:20b` $0.07 input / $0.30 output per million tokens |
| Hugging Face account, model downloads, GGUF in Ollama | ✅ Free | — |
| Hugging Face Inference Providers | ❌ Free users get no monthly credits; PRO gets $2/month | Provider rates, no HF markup |
| OpenClaw, Hermes Agent, OpenCode, Paperclip, Buzz, Goose | ✅ Free/open-source software | Only the models/APIs you choose |
| Claude Code CLI with local Ollama models | ✅ No Anthropic charge when pointed at Ollama | Anthropic pricing if you use Anthropic models |
| Tailscale | ✅ Free personal plan (check current limits on tailscale.com/pricing) | — |
| Telegram bot | ✅ Free | — |
| WhatsApp (Baileys bridge) | ✅ Free, but needs a phone number; unofficial | Official WhatsApp Business Cloud API has Meta's pricing |
| A second phone number for WhatsApp | Depends | Prepaid SIM / virtual number cost |

**Bottom line:** on Oracle Always Free with local models, your recurring cost can be **$0**. Realistic "paid" budget if you outgrow it: a 16–24 GB VM (~$50–$100/month on credits or PAYG) plus optional pay-per-token cloud models for heavy jobs.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Oracle: "Out of host capacity" | No free ARM capacity in that availability domain | Try another AD, retry later |
| `ssh: Permission denied (publickey)` | Wrong user or key | Oracle/AWS Ubuntu user is `ubuntu`, Azure is what you set (default `azureuser`); use `ssh -i <KEY>`; `chmod 400` the key |
| `ssh: Connection timed out` | Firewall / wrong IP | Security list / SG / NSG must allow 22 from your IP; check public IP |
| `ollama: command not found` | Install failed or PATH | Re-run install script; `which ollama` |
| Model very slow | CPU only, thinking model, big context | Use `qwen3:4b-instruct` or a 1–3B model; lower context; check `ollama ps` |
| Server freezes / OOM | Model + context > RAM | Smaller model, `OLLAMA_CONTEXT_LENGTH=32768`, `OLLAMA_KV_CACHE_TYPE=q8_0`, add swap |
| Agent forgets instructions / truncated | 4K default context | Set `OLLAMA_CONTEXT_LENGTH` (Part 2) |
| Hermes refuses the model | Context < 64K | Set 65536 context |
| Harness can't see model | Wrong base URL | OpenAI-style: `http://127.0.0.1:11434/v1`; Claude Code: `http://localhost:11434`; run `curl http://127.0.0.1:11434/v1/models` |
| Paperclip won't start | Ran as root or Node < 24.11 | Run as normal user; upgrade Node |
| Paperclip agent fails model check | Model not in `opencode models` | Add it to `~/.config/opencode/opencode.json` |
| Telegram bot silent | Not paired / not allowlisted / gateway down | `openclaw pairing list telegram`; Hermes `TELEGRAM_ALLOWED_USERS`; `gateway status` |
| Telegram "unauthorized token" | Typo or revoked token | New token from BotFather |
| WhatsApp 405 loop / logged out | WhatsApp Web build rejected / long inactivity | Update the harness (`hermes update` / `openclaw update`), re-pair |
| Gateway stops when SSH closes | systemd user service without linger | `sudo loginctl enable-linger $USER` |
| Surprise bill email | Resource outside free tier | Stop/delete it now; check Budgets; contact support |

**Diagnostics to paste into your AI helper:** `free -h`, `df -h`, `ollama ps`, `journalctl -u ollama -n 50`, `openclaw doctor`, `hermes doctor`.

## Security checklist

- [ ] Budget alert set on every cloud account (AWS zero-spend, Azure budget, Oracle budget).
- [ ] Only port 22 open publicly (or none, with Tailscale SSH); 11434 / 3100 / 3000 closed.
- [ ] SSH keys only (no password login); private key never shared.
- [ ] Ollama bound to 127.0.0.1 (default); never `OLLAMA_HOST=0.0.0.0` on a public VM.
- [ ] Access from devices via Tailscale or SSH tunnel.
- [ ] `sudo apt update && sudo apt upgrade` monthly; update Ollama and harnesses.
- [ ] Bot tokens, HF tokens, API keys stored in `.env`/config files with `chmod 600`, never in screenshots, videos, or git.
- [ ] Telegram/WhatsApp gateways locked to your user ID / number (pairing or allowlist).
- [ ] Dedicated phone number for WhatsApp bot; WhatsApp session folder `chmod 700`.
- [ ] Read each harness's security notice; don't run "skip permissions" modes outside an isolated VM.
- [ ] Paperclip in `local_trusted` only on localhost; `authenticated` mode for anything shared.
- [ ] Don't feed client-confidential data to cloud models (`:cloud`, HF Inference) unless the client agreed.
- [ ] Check each model's license before commercial use.
- [ ] Back up `~/.openclaw`, `~/.hermes`, `~/.paperclip` (they contain secrets: store backups encrypted).
- [ ] AWS Free plan note: AWS says Free plan accounts are for evaluation and shouldn't process sensitive data.
