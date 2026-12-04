---
title: Sources & Verification Notes
duration: 5 min
description: The official pages this course was checked against on Dec 3, 2026, and what is still unverified.
---

## Official sources used
- Oracle Always Free resources: https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- Oracle A1 allocation change (community announcement, Jul 21 2026): https://community.oracle.com/customerconnect/discussion/970310/oci-always-free-updated-ampere-a1-compute-allocation
- InfoQ on the change: https://www.infoq.com/news/2026/07/oracle-cloud-free-tier-limits/
- AWS Free Tier: https://aws.amazon.com/free/ · terms: https://aws.amazon.com/free/terms/ · EC2 free tier: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html
- AWS budget templates: https://docs.aws.amazon.com/cost-management/latest/userguide/budget-templates.html
- Azure account options: https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account · free services: https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/create-free-services
- Azure B-series v1 restrictions: https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/lifecycle/retirements-and-capacity-restrictions
- Azure Bpsv2 sizes: https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/general-purpose/bpsv2-series
- Ollama Linux: https://docs.ollama.com/linux · FAQ: https://docs.ollama.com/faq · context: https://docs.ollama.com/context-length · OpenAI compat: https://docs.ollama.com/api/openai-compatibility · pricing: https://ollama.com/pricing
- Ollama integrations: https://docs.ollama.com/integrations/openclaw · /hermes · /claude-code · /opencode · /goose
- Hugging Face + Ollama: https://huggingface.co/docs/hub/en/ollama · Inference Providers pricing: https://huggingface.co/docs/inference-providers/en/pricing
- OpenClaw install: https://docs.openclaw.ai/install · Telegram: https://docs.openclaw.ai/channels/telegram/setup · WhatsApp: https://docs.openclaw.ai/channels/whatsapp
- Hermes quickstart: https://hermes-agent.nousresearch.com/docs/getting-started/quickstart · Telegram: https://hermes-agent.nousresearch.com/docs/user-guide/messaging/telegram · WhatsApp: https://hermes-agent.nousresearch.com/docs/user-guide/messaging/whatsapp
- Paperclip: https://github.com/paperclipai/paperclip · https://docs.paperclip.ing (installation, your-first-agent, OpenCode adapter, deploy overview)
- Buzz: https://github.com/block/buzz (README, crates/buzz-acp/README.md) · https://en.wikipedia.org/wiki/Block_Buzz
- Tailscale Linux: https://tailscale.com/kb/1031/install-linux
- Community CPU test of Paperclip + OpenCode + Ollama: https://computingforgeeks.com/install-paperclip-ai/

## Assumptions and things not fully verified
1. **"Open Load"** — no agent harness by that name exists. Treated as **OpenCode**. Alternatives: Open WebUI (chat UI for Ollama) or the unrelated OpenLoad AI document workspace (openload.app).
2. **"Buzz"** — treated as **Block's Buzz** (agent workspace on a Nostr relay, July 2026). Its agent bridge documents Goose, Codex and Claude Code; the Goose→Ollama path is our combination of Buzz docs + Ollama's Goose docs, not a single official Buzz+Ollama guide.
3. **Oracle PAYG 4 OCPU/24 GB free** — based on Oracle price list wording quoted by users and support emails reported by InfoQ; Oracle's docs say "all tenancies" get 1,500 OCPU-hours/9,000 GB-hours. Treat as unconfirmed.
4. **Azure B4ps v2 and AWS m7i-flex.large hourly prices** — from third-party price aggregators (Vantage/WhichVM), estimates only.
5. **Memory needed at 64K context on 12 GB** — extrapolated from a community test (2.5 GB model used 7.6 GB at 32K); verify with `ollama ps` on your VM.
6. **Console click-paths** (Oracle/Azure menu names) can shift; the official docs above are the reference.
7. **Paperclip heartbeat cost guidance** in its docs assumes paid APIs; with local Ollama there's no token cost.
