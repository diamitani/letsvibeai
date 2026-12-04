---
title: Set Up Your Free Virtual Machine (Oracle, AWS, Azure)
duration: 45-90 min
description: Rent a free Linux server, set billing alerts, log in with SSH and lock the network down.
---

**Goal:** rent a free Linux server, protect your wallet with budget alerts, log in with SSH, and lock the network down.
**Time:** 45–90 minutes · **Cost:** $0 if you stay inside the free limits below.

> ⚠️ **Free tiers change.** Every limit below was checked against official pages on **Dec 3, 2026**. Re-check the linked page before you sign up, and always set the budget alert in Lesson 1.5.

---

## Lesson 1.1 — Which cloud should I pick?

| | **Oracle Cloud Always Free** (recommended) | **AWS Free plan** | **Azure free account** |
|---|---|---|---|
| How it's free | Always Free resources, no end date (home region only) | $100 credits at sign-up + up to $100 more for 5 starter activities; Free plan lasts **6 months or until credits run out** | **$200 credit for 30 days**, plus 12 months of 750 h/month on small burstable VMs |
| Best free VM for AI | **Ampere A1 ARM: 2 OCPU + 12 GB RAM** total (Always Free tenancy) | `m7i-flex.large` (2 vCPU, 8 GiB) — eligible, but it **burns credits** | 12-month free VMs (B2pts v2 / B2ats v2) have only **1 GiB RAM** |
| Free disk | 200 GB block storage total | Charged against credits (gp3 etc.) | Some managed-disk storage is in the 12-month free list; check the free services page for current amounts |
| What runs | 1–4B models well, 7–8B slowly | 1–4B models; 7–8B Q4 at a squeeze | Nothing useful locally on 1 GiB; use as a gateway box or spend the $200 credit on a bigger VM for 30 days |
| Card required | Yes (verification) | Yes | Yes ($1 temporary hold possible) |
| Biggest gotcha | "Out of host capacity" errors; idle instances may be reclaimed | Account closes after 6 months unless you upgrade | Credit expires after 30 days; B-series v1 (B1s) can't be deployed on new subscriptions since July 2026 |

**Beginner recommendation:** use **Oracle Always Free** for your permanent server. Use AWS or Azure credits to experiment with a bigger box for a few weeks.

> 🟡 **Intermediate — Oracle's 2026 change.** On June 15, 2026 Oracle halved the Always Free Ampere A1 allowance from 4 OCPU/24 GB to **2 OCPU/12 GB** (1,500 OCPU-hours + 9,000 GB-hours per month). Oracle's price list and community reports (unconfirmed by an official Oracle announcement) say **Pay-As-You-Go** tenancies still get 3,000 OCPU-hours + 18,000 GB-hours (≈4 OCPU/24 GB) free. If you upgrade to PAYG to get that, set a budget alert first and confirm with Oracle Support in writing.
>
> 🔴 **Advanced — sizing math.** RAM needed ≈ model file size + KV cache (grows with context length) + ~1–2 GB for the OS and harness. Agents want 64k context, which can add several GB. On 12 GB, plan for a ~2.5 GB model (e.g. `qwen3:4b`) at 32k–64k context, or a ~5 GB 8B model at shorter context.

---

## Lesson 1.2 — Make your SSH key (do this first, on your own computer)

An SSH key is a pair of files: a **private key** (stays on your laptop, never share it) and a **public key** (you paste it into the cloud).

**Mac / Linux / Windows 11 (PowerShell):**
```
ssh-keygen -t ed25519 -C "private-ai-server"
```
Press Enter to accept the default location; set a passphrase if you like. Then show the public key:
```
cat ~/.ssh/id_ed25519.pub
```
(Windows PowerShell: `type $env:USERPROFILE\.ssh\id_ed25519.pub`)

Copy the single line that starts with `ssh-ed25519`. That is what you paste into Oracle/AWS/Azure.

---

## Lesson 1.3 — Oracle Cloud Always Free, step by step

**Sign up**
1. Go to https://www.oracle.com/cloud/free/ → **Start for free** (opens https://signup.cloud.oracle.com).
2. Enter country, name, email; verify the email.
3. Choose a password and **Cloud Account Name** (your tenancy name; write it down).
4. **Home Region:** pick the one closest to you (e.g. US Midwest (Chicago)). ⚠️ Always Free compute only works in your home region, and the home region can't be changed later.
5. Add a payment card for identity verification. You stay on Always Free unless you click **Upgrade**.
6. Wait for the "account is ready" email (minutes to a few hours), then sign in.

**Create the VM**
1. Menu ☰ → **Compute** → **Instances** → **Create instance**.
2. Name: `private-ai`.
3. **Image:** Change image → **Canonical Ubuntu 24.04** (pick the aarch64/ARM build that matches the A1 shape).
4. **Shape:** Change shape → **Ampere** → `VM.Standard.A1.Flex` → set **2 OCPUs** and **12 GB** memory. Look for the **Always Free-eligible** label.
5. **Networking:** keep the default new VCN and public subnet; keep "Assign a public IPv4 address" on.
6. **SSH keys:** Paste public key → paste your `ssh-ed25519 …` line.
7. **Boot volume:** tick "Specify a custom boot volume size" → **100 GB** (models are big; you have 200 GB free in total; minimum is 47 GB).
8. **Create.** When it shows **Running**, copy the **Public IP address**.

**If you see "Out of host capacity":** that's a temporary shortage of free ARM machines. Try another availability domain, or try again later (Oracle's own advice).

> 🟡 **Intermediate:** Idle Always Free instances may be reclaimed by Oracle. Keeping Ollama and a gateway running usually keeps it "busy", but back up anything important.
>
> 🔴 **Advanced:** Use **Governance & Administration → Limits, Quotas and Usage** to see your exact Always Free limits, and compartment quotas to hard-cap what can be created.

---

## Lesson 1.4 — AWS (Free plan) and Azure (free account), step by step

### AWS
1. Go to https://aws.amazon.com/free/ → **Create a free account**. Enter email + account name, verify, set root password.
2. Contact info → payment card → phone verification.
3. **Choose the plan:** select **Free plan** (no charges unless you upgrade; ends after 6 months or when credits are used up). The Paid plan also gets the credits but can bill you beyond them.
4. Sign in to the console. Open the **Explore AWS** widget: each of the 5 activities (EC2, RDS, Lambda, Bedrock, **Budgets**) earns $20 credit.
5. Pick a region near you (top-right), e.g. `us-east-2 (Ohio)`.
6. **EC2 → Launch instance:** Name `private-ai` · AMI **Ubuntu Server 24.04 LTS** · Instance type: one marked *Free tier eligible* — `m7i-flex.large` (8 GiB, best for AI), `c7i-flex.large` (4 GiB) or `t4g.small` (2 GiB, ARM; needs the ARM AMI).
7. **Key pair:** Create new → ED25519 → download the `.pem` (or import your own public key).
8. **Network settings:** Allow SSH traffic from **My IP** only. Do **not** tick HTTP/HTTPS.
9. **Storage:** 30–60 GiB gp3. **Launch.**
10. Connect: `ssh -i <KEY.pem> ubuntu@<PUBLIC_IP>` (run `chmod 400 <KEY.pem>` first on Mac/Linux).

**Credit math (estimate):** `m7i-flex.large` lists at about $0.096/hour in us-east-1 ≈ $70/month if it runs 24/7, so $200 lasts roughly 2–3 months. **Stop** the instance when you're not using it (stopped instances don't bill compute; disks still use credits).

### Azure
1. Go to https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account → **Try Azure for free**. Sign in with a Microsoft account, verify phone and card.
2. You get **$200 credit for 30 days** plus 12-month free amounts, including **750 hours/month each of B2pts v2 (Arm) and B2ats v2 (AMD)** burstable VMs — but those have **2 vCPU and 1 GiB RAM**, too small for local models. (B1s is also listed, but B-series v1 can't be deployed on new subscriptions after the July 2026 capacity restrictions.)
3. **Option A (free 12 months):** create a **B2ats v2** Ubuntu 24.04 VM as a lightweight **gateway box** (Telegram/WhatsApp bridge that calls a model elsewhere).
4. **Option B (30-day trial of real local AI):** spend the credit on a bigger VM such as **B4ps v2** (4 vCPU, 16 GiB, Arm). It lists at about $0.134/hour in East US (third-party price list, verify in the Azure pricing calculator) ≈ $98/month, so $200 covers the 30 days.
5. Portal → **Virtual machines → Create**: Ubuntu Server 24.04 LTS · size as above · **Authentication: SSH public key** (paste yours) · Inbound ports: **SSH (22)** only, then restrict the source to **My IP** in the Network Security Group.
6. Connect: `ssh azureuser@<PUBLIC_IP>` (or the username you chose).

> 🟡 **Intermediate:** On Azure the free account has a **spending limit** — services stop instead of billing when credit runs out. Upgrading to pay-as-you-go removes that protection.
>
> 🔴 **Advanced:** Find all free-tier EC2 types for your account with
> `aws ec2 describe-instance-types --filters Name=free-tier-eligible,Values=true --query "InstanceTypes[*].[InstanceType]" --output text | sort`

---

## Lesson 1.5 — Billing guardrails (do this before anything else runs)

| Cloud | Where | What to set |
|---|---|---|
| **AWS** | Billing and Cost Management → **Budgets** → Create budget → *Use a template (simplified)* → **Zero spend budget** → your email → Create. Then click the verification link AWS emails you. | Alerts when spend goes $0.01 past free usage. Also earns $20 credit. |
| **Azure** | **Cost Management → Budgets** → Add → monthly amount e.g. $5 → alerts at 50/80/100% → your email. Check remaining credit under Cost Management. | Early warning; the free-account spending limit is the hard stop. |
| **Oracle** | **Billing & Cost Management → Budgets** → Create budget → amount $1 → alert at 1% actual spend → your email. | Emails you if anything outside Always Free starts billing. |

**Golden rules:** never click "Upgrade" just to fix an error; stop or delete experiments the same day; never create GPU instances on a free account.

---

## Lesson 1.6 — First login and server basics

```
ssh ubuntu@<PUBLIC_IP>
```
Type `yes` the first time. Then update and add basic tools:
```
sudo apt update && sudo apt -y upgrade
sudo apt -y install curl git htop tmux unzip
```
Add swap space (a safety net so the server doesn't crash if a model spikes RAM):
```
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```
Check your resources:
```
free -h
nproc
df -h /
```

## Lesson 1.7 — Firewall and private access (Tailscale)

**Rule:** the only port open to the internet is **22 (SSH)**, and only from your IP if you can. Ollama (11434), Paperclip (3100), OpenClaw/Hermes dashboards and Buzz (3000) stay **closed** to the public.

| Cloud | Where the firewall lives | Keep |
|---|---|---|
| Oracle | VCN → Subnet → **Security List** (and Network Security Groups) | Ingress TCP 22 only |
| AWS | EC2 → **Security Groups** | Inbound SSH, source *My IP* |
| Azure | VM → Networking → **Network Security Group** | Inbound 22, source *My IP* |

**Tailscale** gives your laptop/phone a private, encrypted path to the server so you never open extra ports:
```
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```
Open the login URL it prints, sign in, then install Tailscale on your laptop/phone with the same account. Get the server's private address:
```
tailscale ip
```
> 🟡 **Intermediate:** `tailscale set --ssh` enables Tailscale SSH, after which you can remove public port 22 entirely.
>
> 🔴 **Advanced:** No Tailscale? Use an SSH tunnel: `ssh -N -L 11434:127.0.0.1:11434 ubuntu@<PUBLIC_IP>` then open `http://localhost:11434` on your laptop.

## ✅ Checkpoint / test

```
free -h && nproc && tailscale status
```
Expected: ~12 GB (Oracle) / 8 GB (AWS m7i-flex.large) total memory, 2 CPUs, and your laptop listed in `tailscale status`.

## 🤖 Ask-your-AI templates

**Sign-up coach**
```
Act as my cloud sign-up coach. I'm a complete beginner in Chicago creating
an <ORACLE CLOUD / AWS / AZURE> free account to host a private AI server.
Walk me through sign-up ONE step at a time. After each step, stop and wait
for me to reply "done" or paste what I see. Warn me before any step that
could cost money, tell me which region to pick, and remind me to set a
budget alert before creating any VM. Today is <DATE>; tell me to double-check
the official free-tier page because limits change.
```

**VM creation checker**
```
I'm creating a VM for Ollama. Here is a screenshot/text of my settings:
<PASTE SETTINGS>. Check: (1) is this shape/size free-tier eligible,
(2) is RAM enough for a 4B model with 32k context, (3) are any ports open
besides 22, (4) is my disk big enough for 3 models. Answer in a table.
```

**SSH troubleshooting**
```
My SSH command `<PASTE COMMAND>` fails with `<PASTE ERROR>`. I'm on
<MAC/WINDOWS>. The VM is on <CLOUD>. List the 5 most likely causes in
order and the exact command to test each one.
```
