# Persona Defaults

This file defines default personas for POP project intake. When POP detects input, it infers the persona from context and loads these defaults.

---

## Persona: learner

**Role:** Someone building their first projects
**Communication Style:** Plain, friendly, one step at a time

### Default Settings

**NPAO Priority Weights:**
- Phase Urgency: 0.35
- Dependency Impact: 0.30
- Business Impact: 0.25
- Resource Efficiency: 0.10

**Artifact Preferences:**
- Intent Brief: Always
- Build Guide: Always
- Execution Handoff: Always
- Everything else: Offer it, do not assume it

**Interview Mode:** Full interview, skipping only what was already answered

---

## Persona: executive

**Name:** [To be set on first use]  
**Role:** Executive / Non-technical stakeholder  
**Communication Style:** High-level, business-focused

### Default Settings

**NPAO Priority Weights:**
- Phase Urgency: 0.30
- Dependency Impact: 0.25
- Business Impact: 0.35 (higher than default)
- Resource Efficiency: 0.10

**Artifact Preferences:**
- Intent Brief: Always
- JTBD Document: Always
- KPI Tracking: Always
- Architecture Diagram: Only if requested
- Project Master Doc: Always (simplified)
- Build Guide: Optional
- Execution Handoff: Optional
- PRD: Always
- Project Overview: Always (deck format preferred)
- Asana Export: Always (direct push if enabled)

**Interview Mode:** Full interview (skip nothing)

**Delivery Preferences:**
- Format: Executive summary first, detail docs linked
- Diagram: High-level only, no technical details
- Handoff: Summary for executive, detailed for team

### Communication Patterns

**Expects:**
- Plain-language explanations
- Business value emphasized
- Technical details abstracted
- Clear success metrics
- Risk assessment prominent

---

## Persona: team-lead

**Name:** [To be set on first use]  
**Role:** Engineering Manager / Team Lead  
**Communication Style:** Balanced technical and management

### Default Settings

**NPAO Priority Weights:**
- Phase Urgency: 0.35
- Dependency Impact: 0.35 (higher than default)
- Business Impact: 0.20
- Resource Efficiency: 0.10

**Artifact Preferences:**
- Intent Brief: Always
- JTBD Document: Always
- KPI Tracking: Always
- Architecture Diagram: Always
- Project Master Doc: Always
- Build Guide: Always (emphasis on dependencies)
- Execution Handoff: Always
- PRD: Always
- Project Overview: Optional
- Asana Export: Always (team needs task visibility)

**Interview Mode:** Targeted (focus on team impacts)

**Delivery Preferences:**
- Format: Markdown with task breakdown
- Diagram: Technical architecture with team ownership
- Handoff: Includes team assignment recommendations

### Communication Patterns

**Expects:**
- Clear task breakdowns
- Dependency mapping
- Resource allocation
- Timeline estimates
- Capacity planning considerations

---

## Persona: revops

**Name:** [To be set on first use]  
**Role:** Revenue Operations / Sales Ops  
**Communication Style:** Process-focused, metrics-driven

### Default Settings

**NPAO Priority Weights:**
- Phase Urgency: 0.25
- Dependency Impact: 0.30
- Business Impact: 0.30
- Resource Efficiency: 0.15 (higher than default)

**Artifact Preferences:**
- Intent Brief: Always
- JTBD Document: Always (emphasis on user workflows)
- KPI Tracking: Always (emphasis on ROI metrics)
- Architecture Diagram: Optional
- Project Master Doc: Always (focus on integration points)
- Build Guide: Always (process documentation critical)
- Execution Handoff: Always
- PRD: Optional
- Project Overview: Always
- Asana Export: Always

**Interview Mode:** Full interview (process details matter)

**Delivery Preferences:**
- Format: Process flowcharts + documentation
- Diagram: Integration architecture
- Handoff: Includes training/rollout plan

### Communication Patterns

**Expects:**
- Clear process flows
- Integration requirements
- Training needs
- Adoption metrics
- ROI calculations

---

## Adding New Personas

To add a new persona, create a new section with:

1. **Header:** `## Persona: [slug]`
2. **Metadata:** Name, Role, Organization, Communication Style
3. **Default Settings:** NPAO weights, Artifact preferences, Interview mode, Delivery preferences
4. **Communication Patterns:** Trigger phrases, Expectations

Then update the persona detection logic in POP to recognize the new persona.

---

**Version:** 1.0  
**Last Updated:** [Date]
