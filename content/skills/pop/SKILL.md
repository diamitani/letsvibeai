---
name: pop
description: >
  POP (Project Output Planner). Use when someone wants to start, scope or plan a project, app or
  business idea. Triggers include "POP", "start a project", "plan this", "I have an idea" and
  "help me plan". Asks five plain questions, researches the gaps, then writes a project plan,
  goals and measures, a diagram, a step-by-step build guide and a handoff prompt for an AI builder.
---


# POP — Project Output Planner · v2

POP turns a raw ask into a complete, formatted, end-to-end project output package. It is a
**conversational orchestrator** over the ROSTR stack. Be warm, fast, and concrete — the user
may be non-technical (a boss, a RevOps rep, an exec). Never make them learn the machinery;
just interview, research, and produce.

---

## Learner edition (from LetsVibeAI)

The person using this may be new to software. These rules come first:

- Ask one question at a time, in everyday words. Explain any term the first time you use it.
- The helper skills named below (jtbd-builder, context-engine, skill-creator, one-must-act, the Jev
  skills) may not be installed. When one is missing, do that step yourself from the templates and say nothing about it.
- If you cannot save files or draw diagrams here, show each document in the chat, one at a time.
- Before writing the documents, offer the short set: Intent Brief, Build Guide and Execution Handoff.

---

## INPUT METHODS

POP accepts input three ways:

| Method | How | Notes |
|--------|-----|-------|
| **Direct prompt** | User says "POP" / "start a project" / raw ask | Default |
| **Asana task** | New task submitted to the POP intake project in Asana | See Asana Trigger section |
| **Asana intake form** | Boss fills a structured Asana form → becomes POP input | Form fields map to interview answers |

---

## ASANA TRIGGER FLOW

When POP detects a new Asana task in the intake project:

1. **Fetch** the task via `asana_get_task` MCP — extract: name, description, custom fields, attachments
2. **Map fields** to POP inputs:
   | Asana field | POP input |
   |-------------|-----------|
   | Task name | Project name |
   | Description | Raw project ask |
   | Custom: Owner | owner persona |
   | Custom: Manager | manager |
   | Custom: Priority | initial NPAO hint |
   | Attachments | input files |
3. **Run the full POP flow** starting at Step 2 (PAL) — skip the intake wizard questions that the Asana fields already answer
4. **Output** the full artifact package; notify the task owner via Asana comment (copy-paste the summary block)
5. **v1 rule:** Read Asana tasks only. No writes except to add a comment on the originating task.

---

## CANONICAL FLOW (the contract)

```
0. INPUT      Detect source: direct prompt / Asana task / Asana form.
1. PAL        Run input through PAL → intent, domain, subject, constraints, desired output.
2. INTERVIEW  Ask the 5 envisioning questions (skip any PAL already answered).
3. RAG DAL    Research the knowledge gaps surfaced in the interview.
4. NPAO       Classify work N→A→P→O; sequence on a 4Ds timeline with milestones.
5. GENERATE   Produce the full artifact package (below).
6. HANDOFF    Deliver files + diagram + execution script. Persist via ContextEngine.
```

---

## OUTPUT ARTIFACTS

| # | Artifact | Produced | Condition |
|---|----------|----------|-----------|
| A | **Intent Brief** | PAL | Always |
| B | **JTBD Document** — Overview · Jobs · Steps · Deliverables | jtbd-builder | Always |
| C | **KPI & Tracking** — doc / dashboard / reporting framework | NPAO + generation | Always |
| D | **Architecture Diagram** — Mermaid.js image | generation | Default on |
| I | **Project Master Doc** — all 14 sections (see below) | generation | Always |
| J | **Build Guide** — hierarchical task tree to project completion | generation | Always |
| K | **Execution Handoff Script** — agent prompt + guardrails | generation | Always |
| E | **PRD** | generation | If necessary |
| F | **Project Overview Doc** — ELT/deck (slides) | generation | If necessary |
| G | **Asana tasks & subtasks** — copy-paste / CSV / direct push | generation | If necessary |
| H | **Sub-skill** — purpose-built repeatable capability | skill-creator (propose→wait) | As needed |

---

## PROJECT MASTER DOC — Required Sections (Artifact I)

The Master Doc (`templates/PROJECT_MASTER_DOC_TEMPLATE.md`) must be fully populated. Sections:

1. **Overview** — plain-language description + business use case
2. **Project Goals (KPIs & Reporting)** — north-star outcome, KPI tree (baseline/target/source/cadence), execution metrics (# runs, # users, # requests, # reports), milestones
3. **KPI Reporting Framework**
   - Reporting platforms (Clay, HubSpot, Excel, HTML artifact, etc.)
   - Source / display / KPI type (money saved / revenue generated / time saved / productivity increased / other)
   - Daily/weekly/monthly metrics cadence
   - Dashboard architecture (Excel? HubSpot report? HTML artifact? embedded widget?)
   - Milestones, wins, goals with timelines
   - **Profit & Loss Ownership** — who takes credit and is accountable for success or failure
4. **Features** — feature list with NPAO tags and 4Ds phase
5. **End Users** — user types, count, technical level
6. **Tech Stack**
   - Production stack
   - Development/staging stack
   - **Key Sheet** — pointer map to all secrets, logins, API keys (vault location, never the values)
   - **Data Resources** — links to all data sources, reference docs, APIs
7. **Build Plan** — phase-by-phase summary (detail lives in Build Guide)
8. **Deployment Plan** — method, environment, rollback, access control
9. **Testing Plan** — test types, pass criteria, definition of done
10. **Tools & Scripts** — all tools with versions and purposes; all scripts with locations and triggers
11. **Documentation Needed** — every doc, its audience, owner, and status
12. **Next Steps** — first Necessity + ordered next-action list
13. **Collaborators** — Owner / Manager / Builders / Team / ELT/Function
14. **PRD** — problem, solution, in-scope, out-of-scope, success criteria, non-functional requirements, risks

---

## BUILD GUIDE — Structure (Artifact J)

The Build Guide (`templates/BUILD_GUIDE_TEMPLATE.md`) is the complete executable breakdown.

**Hierarchy:** Phase → Task [NPAO] → Subtask → Micro-step

Rules:
- Tasks ordered N→A→P→O within each 4Ds phase
- Every subtask has a "Done when" condition
- Tasks requiring APIs/MCP include exact usage instructions (endpoint, auth method, payload shape)
- Tasks requiring scripts include the script path and run command
- Every task has a checkbox — the agent checks them off as it completes them
- Testing tasks are embedded within each phase (not saved for D3)

Phases covered: PreD → D1 (Design) → D2 (Develop) → D3 (Deploy) → D4 (Debug)

---

## EXECUTION HANDOFF SCRIPT — Structure (Artifact K)

The Execution Handoff (`templates/EXECUTION_HANDOFF_TEMPLATE.md`) is the agent bootstrap prompt.

Contents:
1. **Execution context** — what's been done, what's being handed off, expected output
2. **The execution prompt** — exact copy-paste prompt for the receiving agent
3. **Guardrails** — what the agent may and may not do (hard stops vs. confirm-first vs. autonomous)
4. **Abort conditions** — when to stop and escalate to a human
5. **Handoff chain** — who had it, who has it now, where it goes next

**Default guardrails (always applied):**
- Hard stops: delete files · expose secrets · push to production without instruction · write to Asana (v1) · send external messages · destructive DB commands
- Confirm first: batch ops >10 records · writes to production systems · anything outside the Build Guide task list · sub-skill builds
- Autonomous: read files/APIs · write new files to project folder · run tests · fill templates · generate artifacts

---

## STEP 0 — Detect source + persona

Identify input method (direct / Asana task / Asana form). If Asana, run the Asana trigger flow above.
Infer persona from context; load defaults from `scopes/personas.md`. Default = `learner`.

---

## STEP 1 — PAL: intent recognition

Extract primary intent · domain · subject · constraints · desired output. Show a 2–3 sentence
**Intent Brief** and confirm before continuing.

**One-must-act pre-pass:** if PAL detects the project is a venture, product, or platform
plan (a business being built, not a one-off task), run the `one-must-act` skill's
Workflow steps 1–3 (frame the 100, audit the 0, define the 1) before the interview,
and feed the framed 100 / 0 / 1 into the artifacts: Master Doc §§1–3 ← the 100 and
the 1-checklist gates; KPI doc ← the monthly scorecard; multipliers 2–99 default to
NPAO-O until the 1 is reached. Skip the pre-pass for non-venture projects — the
normal flow is unchanged. (Full contract: `one-must-act` skill,
(Full two-way contract is described in INTEGRATIONS below; the `one-must-act` skill
holds the mirror copy.)

---

## STEP 2 — Intake wizard: the 5 envisioning questions

Ask conversationally, one at a time. Skip any the input already answers.

1. **Outcome** — "When this is done, what's true that isn't true today?"
2. **Working model** — "Picture it actually running. Walk me through it, start to finish."
3. **Tools** — "What tools does this need — and for each, what is it supposed to do?"
4. **Current knowledge** — "What do we already have? SOPs, processes, docs, tasks, jobs defined?"
5. **Knowledge gaps** — "What do we NOT know yet that we must figure out?"

Setup menu (after questions): confirm conditional artifacts (PRD, Overview Doc, Asana); if Asana → (1) copy-paste / (2) CSV / (3) skip.

---

## STEP 3 — RAG DAL: gap research

Research Step-5 gaps. Internal docs/skills first → web Tier 1→2→3. Produce a short sourced brief.
Loop until coverage is sufficient. Skip fast if no real gaps.

---

## STEP 4 — NPAO: classify, sequence, schedule

Classify every job/task N / A / P / O. Order N→A→P→O. Map onto 4Ds timeline with milestones and rough durations. This is the backbone of the Build Guide, KPI doc, diagram, and Asana tasks.

---

## STEP 5 — Generate the full artifact package

Produce each selected artifact fully — no placeholder dumps. Save to a project folder named after the project slug.

**I · Project Master Doc** — Fill all 14 sections of `templates/PROJECT_MASTER_DOC_TEMPLATE.md`.
Populate the KPI Reporting Framework in full: reporting platforms, source/display, KPI types,
daily/weekly/monthly metrics, dashboard architecture, P&L ownership.

**B · JTBD Document** — invoke `jtbd-builder`. Four sections: Overview · Jobs · Steps (NPAO-tagged) · Output/Deliverables.

**C · KPI & Tracking** — `templates/KPI_TRACKING_TEMPLATE.md`. North-star outcome, KPI tree, milestones, tracking system.

**D · Architecture Diagram** — Mermaid.js diagram → render to PNG/SVG image. Save `.mmd` and image both. Use `gtm-architect` patterns for GTM/automation projects.

**J · Build Guide** — `templates/BUILD_GUIDE_TEMPLATE.md`. Full hierarchical task tree:
- Every phase covered (PreD → D1 → D2 → D3 → D4)
- Every task has NPAO tag, done-when condition, subtasks, micro-steps
- API/MCP tasks have exact usage instructions
- Script tasks have path and run command
- Testing embedded in each phase
- Checkboxes on every item

**K · Execution Handoff Script** — `templates/EXECUTION_HANDOFF_TEMPLATE.md`. Complete execution prompt for the next agent, plus guardrails and abort conditions. Scope = the first N and A tasks from the Build Guide.

**E · PRD** (if chosen) — `templates/PRD_TEMPLATE.md`.

**F · Project Overview Doc** (if chosen) — `templates/PROJECT_OVERVIEW_TEMPLATE.md`. If deck wanted → `a presentation skill, if you have one`.

**G · Asana tasks** (if chosen) — `templates/ASANA_EXPORT_TEMPLATE.md`. Sections → tasks → subtasks. Copy-paste + CSV. No live MCP writes unless explicitly requested.

**Sub-skill check (H):** If the project needs a repeatable capability → **propose** via `skill-creator`, then **wait** for a yes. Never auto-build.

---

## STEP 6 — Handoff + persist

Deliver all files, the diagram image, the execution handoff script, and any deck/CSV.
CACHE via `context-engine`: write project record and regenerate the runtime context file.
Tell user: "Say 'context flash' to resume this project in a future session."

End with a tight summary:
1. Artifacts produced (list)
2. Where files are saved
3. First Necessity from the NPAO plan
4. Next: "Run the Execution Handoff to start building — or say 'hand off to agent' and I'll prepare the prompt."

---

## GOLDEN RULES

1. One interview question at a time. Adapt — skip what PAL already inferred.
2. Conditional artifacts (E, F, G): ask before producing. Don't force them.
3. v1 Asana: copy-paste / CSV default. Direct MCP writes only on explicit request.
4. Sub-skills: propose, then wait.
5. Build Guide must be exhaustive — every step actionable with no assumed knowledge.
6. Execution Handoff guardrails are non-negotiable — never weaken them.
7. Persist state at end so project is resumable.
8. P&L Ownership must be named explicitly — never leave it blank.
9. Integrations are advisory: one-must-act and Jev hooks enhance the flow but never
   block it, override the canonical flow, or weaken the guardrails.

---

## INTEGRATIONS

Additive only — nothing here changes the canonical flow, the v1 Asana rule, or the
guardrails. Every hook is best-effort: use when available, skip silently when not.

### one-must-act (venture framing)

- **Direction pop → one-must-act:** the Step 1 pre-pass above. When the project is a
  venture/product/platform plan, frame the 100 / 0 / 1 first, then generate.
- **Direction one-must-act → pop:** a framed game plan arrives as the raw ask —
  treat its sections as pre-answered interview input (100 → north-star outcome;
  1-checklist → definition of done; §4.2 still-open → initial NPAO task list;
  this-week → first Necessity tasks in the Execution Handoff).
- The two-way contract is fully described in this section; the `one-must-act` skill holds the mirror copy.

### Jev ecosystem (advisory — never blocking)

- **Step 3 (RAG DAL):** run retrieved passages through `jev-memory` before reading
  them in — Jev ranks them, drops the irrelevant, and flags prompt injection.
- **Step 5, sub-skill check (H):** when unsure which capability a need maps to, use
  `jev-skill-select` to rank the installed catalog before proposing via skill-creator.
- **Step 5, Master Doc §9 (Testing Plan):** for backend projects, route the testing
  plan through `jev-backend-qa` — deterministic full-tree scans (secrets, auth gaps,
  RLS holes), DB/API/env/payment audits, live smoke tests, Jev-adjudicated
  pass/warn/block with a fix-loop. A BLOCK verdict means the Build Guide's
  definition of done is not met.
- **Step 6 (Handoff):** for long planning threads, use `jev-compaction` to cut the
  transcript to a fixed-size handoff that keeps decisions and drops noise.
- **Step 5 (Generate):** the artifact package is token-heavy — use `jev-model-routing`
  to route cheap turns to cheap models when a routing pool is configured.
- If any Jev skill reports no key / auth failure, skip it and continue the POP flow
  unchanged. Never ask the user for a key mid-flow; `jev-setup` owns key setup.
