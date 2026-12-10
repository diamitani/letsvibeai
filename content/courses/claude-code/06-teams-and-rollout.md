---
title: Teams and rollout
description: Plans, managed settings and safe adoption.
---

## Plans in plain terms

Individuals use Claude Code with a paid Claude plan. Teams and Enterprise add seat management and spend controls. The Anthropic Console offers pay-as-you-go API usage, and companies already on Amazon Bedrock, Google Cloud's Agent Platform or Microsoft Foundry can run Claude Code through their existing cloud setup.

## Managed settings

Admins can enforce organization-wide settings: which models are allowed, which tools are restricted, even minimum and maximum versions. Developers keep their flow; the company keeps its guardrails.

## Habits that make rollout safe

- Every agent change goes through git: reviewable, revertable, attributable.
- Keep secrets in environment variables and your secret manager, never in prompts or CLAUDE.md.
- Agree as a team which directories agents may edit freely and which always need human review.

## Mission

Draft the five managed-settings or house rules your team would want on day one. If you are solo, write the three rules you want every session to follow.

## Where next

This quickstart covered the essentials. The [Claude Code Mastery](/courses/claude-mastery) course on LetsVibeAI goes deeper: context files that remember, skills that package expertise, subagents, and governance for whole teams.
