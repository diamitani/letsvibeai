---
title: Steer the agent
description: The interactive loop, models, permissions and the sandbox.
---

## One focused loop

Codex is built around a single terminal loop: explore unfamiliar code, plan a change, edit files, run your local tools. You can steer the active turn, inspect commands and diffs as they appear, and keep follow-up work in the same session. Everything the agent does stays visible.

## Choose the model and effort

The /model command picks which model and reasoning effort a session uses. Bigger reasoning helps on hard, ambiguous work; smaller is faster for routine edits. The /status command shows the current session configuration at any time.

## Set the boundaries

The /permissions command decides what Codex may do without asking: when it can edit files or run commands on its own, and what always needs your approval. You can inspect the active sandbox and writable roots before continuing. Start strict while you build trust, then loosen for well-understood tasks.

## Rule of thumb

Stay in the loop on anything destructive or shared: deletes, dependency changes, pushes. Let Codex run free only inside boundaries you could defend to your team.

## Mission

In a session, use /status, /model and /permissions. Change the permission level, run one task under it, and note what Codex asked versus did on its own.
