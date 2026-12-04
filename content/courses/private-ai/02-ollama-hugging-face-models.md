---
title: Ollama, Hugging Face, and Choosing & Downloading Models
duration: 45-60 min
description: Install Ollama, pick models that fit your RAM, pull from Ollama and Hugging Face, and call them through an API.
---

**Goal:** install Ollama on your VM, pick models that fit your RAM, pull models from the Ollama library and Hugging Face, and call them through an API, without exposing anything to the internet.
**Time:** 45–60 minutes · **Cost:** $0 (local models are unlimited; downloads use disk space)

---

## Lesson 2.1 — What Ollama is

**Ollama** is a free, open-source program that downloads open models and runs them on your own machine. It gives you:
- a **CLI** (`ollama pull`, `ollama run`, `ollama ps`…),
- a **local API** on `http://127.0.0.1:11434` that speaks Ollama's own API **and** an **OpenAI-compatible** API (`/v1/...`) **and** an **Anthropic-compatible** API (used by Claude Code),
- one-command setup for agent harnesses: `ollama launch openclaw | hermes | claude | opencode`.

Think of Ollama as the **engine**; models are the **fuel**; harnesses (Part 3) are the **driver**.

## Lesson 2.2 — Install Ollama on Linux

On your VM (works on ARM/Oracle and x86/AWS/Azure):
```
curl -fsSL https://ollama.com/install.sh | sh
```
Check it:
```
ollama -v
systemctl status ollama
```
The installer sets Ollama up as a background service. It warns "No NVIDIA/AMD GPU detected… CPU-only mode" on free VMs. That's expected.

Logs, if something is off:
```
journalctl -e -u ollama
```
Update later by re-running the install command.

> 🔴 **Advanced:** Manual install for ARM: `curl -fsSL https://ollama.com/download/ollama-linux-arm64.tar.zst | sudo tar x -C /usr` (then create the systemd service from https://docs.ollama.com/linux). Pin a version with `OLLAMA_VERSION=<X.Y.Z>` in front of `sh`.

## Lesson 2.3 — Your first model

```
ollama pull qwen3:4b
ollama run qwen3:4b
```
Type a message, then `/bye` to exit. Useful commands:
```
ollama list        # models on disk
ollama ps          # models loaded in RAM, CPU/GPU split, context size
ollama rm <MODEL>  # delete a model to free disk
ollama show <MODEL>
```

### ✅ Test prompts (paste into `ollama run`)
1. `In 3 bullet points, explain what you are and that you are running on my own server.`
2. `Write a 120-word cold email for an art-business coaching program. Friendly, no hype.`
3. `Return JSON with keys "name", "email", "budget" extracted from: "Hi, I'm Dana (dana@example.com), budget about $2k."`
4. Speed check: `Count from 1 to 20.` — then run `ollama ps` in another SSH window to see RAM use.

## Lesson 2.4 — Choosing a model (size, quantization, RAM)

**Rule of thumb:** the model file must fit in RAM with room to spare for context + OS. On a free CPU VM, smaller = faster.

Sizes below are the download sizes listed on ollama.com (Dec 2026).

| Model tag | Download | Max context | Fits on | Good for |
|---|---|---|---|---|
| `qwen3:0.6b` | 523 MB | 40K | anything (even 1 GiB Azure, barely) | tests, classification |
| `gemma3:1b` | 806 MB | 32K | 2 GB+ | quick drafts |
| `llama3.2:1b` | 1.3 GB | 128K | 4 GB+ | simple chat, summaries |
| `qwen2.5-coder:3b` | 1.9 GB | 32K | 4 GB+ | small code help |
| `llama3.2:3b` | 2.0 GB | 128K | 4–8 GB | general assistant |
| **`qwen3:4b`** ⭐ | **2.5 GB** | **256K** | **8–12 GB** | **best all-rounder for agents on free VMs (tool calling)** |
| `qwen3:4b-instruct` | (non-thinking build) | — | 8–12 GB | faster agent replies on CPU (no long "thinking") |
| `gemma3:4b` | 3.4 GB | 128K | 8–12 GB | writing, vision |
| `qwen3.5:4b` | 3.3–4.0 GB | 256K | 12 GB | newer Qwen generation |
| `qwen2.5-coder:7b` | 4.7 GB | 32K | 12 GB | coding (slow on CPU) |
| `qwen3:8b` | 5.2 GB | 40K | 12 GB (short context) | better quality, slower |
| `qwen3.5:9b` | 6.6–7.6 GB | 256K | 16 GB+ | needs a paid/credit VM |

**Quantization in one line:** `Q4_K_M` ≈ quarter-size, good quality (the default most places); `Q8_0` ≈ half-size, near-original quality but 2× the RAM; `Q2/Q3` = smallest, noticeably worse.

**Speed expectation (CPU only):** single-digit tokens per second for 4B models on 2 vCPUs. One community test measured about 5 tokens/second for `qwen3:4b` on CPU and found a "thinking" model could take minutes on long agent prompts, which is why `qwen3:4b-instruct` is suggested for agents.

> 🟡 **Intermediate — context length.** Ollama's default context is **4K** tokens on machines with < 24 GiB VRAM (CPU VMs fall here). Agents need much more: Ollama's docs recommend **≥ 64K** for agents/coding tools, and **Hermes refuses to start below 64K**. Set it for the whole server:
> ```
> sudo systemctl edit ollama
> ```
> add:
> ```
> [Service]
> Environment="OLLAMA_CONTEXT_LENGTH=65536"
> Environment="OLLAMA_FLASH_ATTENTION=1"
> Environment="OLLAMA_KV_CACHE_TYPE=q8_0"
> ```
> then `sudo systemctl daemon-reload && sudo systemctl restart ollama`. Check with `ollama ps` (CONTEXT column). A community test saw a 2.5 GB model use **7.6 GB at 32K context**, so 64K on a 12 GB VM is tight: watch `free -h`, and fall back to 32768 for OpenCode/Paperclip if you run out of memory.
>
> 🔴 **Advanced — bake settings into a custom model** (useful because the OpenAI API can't set context):
> ```
> cat > Modelfile <<'MF'
> FROM qwen3:4b-instruct
> PARAMETER num_ctx 32768
> SYSTEM "You are Patrick's private business assistant. Be concise."
> MF
> ollama create patrick-assistant -f Modelfile
> ollama run patrick-assistant
> ```
> Other tuning env vars: `OLLAMA_KEEP_ALIVE` (how long a model stays in RAM), `OLLAMA_NUM_PARALLEL`, `OLLAMA_MAX_LOADED_MODELS`, `OLLAMA_MODELS` (move models to a bigger disk).

## Lesson 2.5 — The API (how harnesses talk to Ollama)

Native API:
```
curl http://localhost:11434/api/chat -d '{"model":"qwen3:4b","messages":[{"role":"user","content":"Hello!"}],"stream":false}'
```
OpenAI-compatible (what most tools use — base URL `http://127.0.0.1:11434/v1`, any API key like `ollama`):
```
curl -X POST http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen3:4b","messages":[{"role":"user","content":"Say this is a test"}]}'
```
List models the way harnesses see them:
```
curl http://127.0.0.1:11434/v1/models
```
Anthropic-compatible (Claude Code): base URL `http://localhost:11434` — covered in Part 3.

## Lesson 2.6 — Keep Ollama private (very important)

- Ollama binds to **127.0.0.1:11434** by default. **Leave it that way.** The local API has no login; anyone who can reach port 11434 can use your server.
- **Never** open port 11434 in your Oracle Security List / AWS Security Group / Azure NSG, and never set `OLLAMA_HOST=0.0.0.0` on a VM with a public IP.
- To use it from your laptop: **SSH tunnel** `ssh -N -L 11434:127.0.0.1:11434 ubuntu@<PUBLIC_IP>` (then `http://localhost:11434` on the laptop), or **Tailscale** (Part 1).
- Want fully offline / no cloud models at all? Add `Environment="OLLAMA_NO_CLOUD=1"` to the service override.

> 🔴 **Advanced:** If you must serve other devices, bind only to the Tailscale address (`Environment="OLLAMA_HOST=<TAILSCALE_IP>:11434"`) or put an authenticating reverse proxy (Nginx/Caddy with basic auth) in front, and still keep the cloud firewall closed.

## Lesson 2.7 — Hugging Face: account, token, and GGUF models

**Sign up**
1. Go to https://huggingface.co/join → email + password (or Google/GitHub) → verify email.
2. Create a token: **Settings → Access Tokens** (https://huggingface.co/settings/tokens) → **Create new token** → type **Read** (or fine-grained with read access) → name it `private-ai-server` → copy it once and store it in a password manager.
3. Optional: **Settings → Local Apps** → enable **Ollama**. Model pages then show an "Use this model → Ollama" button with the exact command.

**Find GGUF models**
- Browse https://huggingface.co/models and filter **Libraries → GGUF**, or search e.g. `Llama-3.2-3B-Instruct-GGUF`.
- Trusted community quantizers include **bartowski**, **MaziyarPanahi**, and the official org pages of the model makers.
- Check the model card for **license** and the **Files and versions** tab for available quants (Q4_K_M, Q8_0…).

**Run a Hugging Face GGUF directly in Ollama**
```
ollama run hf.co/bartowski/Llama-3.2-1B-Instruct-GGUF
```
Pick a quantization:
```
ollama run hf.co/bartowski/Llama-3.2-3B-Instruct-GGUF:Q4_K_M
ollama run hf.co/bartowski/Llama-3.2-3B-Instruct-GGUF:IQ3_M
```
If you don't add a tag, Ollama uses `Q4_K_M` when it exists. `huggingface.co/...` works the same as `hf.co/...`. After the first pull, the model appears in `ollama list` under that `hf.co/...` name, and every harness can use it by that name.

> 🟡 **Intermediate — private HF models:** add your Ollama public key to Hugging Face (**Settings → SSH and GPG keys → Add SSH key**). On Linux the key is at `/usr/share/ollama/.ollama/id_ed25519.pub`:
> ```
> sudo cat /usr/share/ollama/.ollama/id_ed25519.pub
> ```

## Lesson 2.8 — Hugging Face Inference Providers (cloud, optional)

Hugging Face also offers **Inference Providers**: one OpenAI-compatible endpoint (`https://router.huggingface.co/v1`, auth with your `HF_TOKEN`) that routes to many hosted open models.
- **Current pricing (official docs, Dec 2026):** free accounts get **no monthly included credits** and must buy credits to use it; **PRO** users get **$2.00/month** of credits; Team/Enterprise get $2.00 per seat. Providers are billed at cost with no Hugging Face markup.
- Use it when a task is too heavy for your CPU VM. It is **not private** in the same way as local Ollama: prompts go to the provider.
- Hermes Agent supports it directly (set `HF_TOKEN`), see Part 3.

Quick test (after buying credits or with PRO):
```
curl https://router.huggingface.co/v1/chat/completions \
  -H "Authorization: Bearer $HF_TOKEN" -H "Content-Type: application/json" \
  -d '{"model":"<MODEL_ID_FROM_HF>","messages":[{"role":"user","content":"Hello"}]}'
```

## Lesson 2.9 — Ollama cloud models (optional, pay-as-you-go)

`ollama signin` links your server to an ollama.com account, unlocking `:cloud` model tags (e.g. `gpt-oss:120b`, `kimi-k2.6`, `glm-5.3-flash`) that run on Ollama's GPUs. Pricing is **pay-as-you-go per token** (no subscription required) or Pro/Max plans with included credits; Ollama states prompts are not logged or trained on. Use it as the "big brain" for agents when the local 4B model is too slow. Disable it with `OLLAMA_NO_CLOUD=1` if you want 100% local.

## ✅ Checkpoint

```
ollama list
curl -s http://127.0.0.1:11434/v1/models
ollama ps
```
Expected: at least `qwen3:4b` (or `qwen3:4b-instruct`) and one `hf.co/...` model listed, and the API answering on localhost only. From your laptop **without** a tunnel, `http://<PUBLIC_IP>:11434` must **fail**.

## 🤖 Ask-your-AI templates

**Model picker**
```
I run Ollama on a CPU-only VM with <RAM> GB RAM and <N> vCPUs, no GPU.
My use cases: <e.g. client email templates, summarizing PDFs, a Telegram
assistant, light coding>. Recommend 3 models from the Ollama library or
Hugging Face GGUF (give exact `ollama pull` / `ollama run hf.co/...`
commands), the quantization to use, a context length that fits my RAM,
and the expected speed. Explain the trade-offs in plain English.
```

**Ollama config doctor**
```
Here is the output of `ollama ps`, `free -h`, and `journalctl -u ollama -n 50`:
<PASTE>. My model is slow / crashes / truncates long prompts. Diagnose
the cause and give me the exact `systemctl edit ollama` override lines to fix
it, keeping Ollama bound to 127.0.0.1.
```

**Local-model system prompt (business template generator)**
```
You are the private assistant for <BUSINESS NAME>. You write in a warm,
direct, professional voice. When I say "TEMPLATE: <type>", produce a
reusable template with [PLACEHOLDERS] in caps, a subject line if it's an
email, and a 1-line note on when to use it. Never invent prices, dates,
or client names; use placeholders instead.
```
