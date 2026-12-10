---
title: Automate and connect
description: codex exec, resume, images, search, MCP and plugins.
---

## codex exec for scripts and CI

Beyond the interactive loop, codex exec runs Codex non-interactively: one command in, result out. That makes it scriptable, so repeatable work like changelog drafts, lint fixes or test generation can run in pipelines and CI jobs the same way every time.

## Pick work back up

codex resume reopens a recent chat from the current repository, or searches across local chats when you need older work. Sessions are continuity, not throwaway runs.

## Give it better context

Pass an image with codex --image: an error screenshot, an architecture diagram or a design reference. Switch a run to live web search with codex --search when a task depends on current releases or documentation. Connect external tools through MCP with codex mcp, and package repeatable instructions as skills, with plugins to reach your team's tools and data.

## Rule of thumb

Automate the tasks you have already done interactively at least twice. If you cannot describe the check for success, it is not ready for CI.

## Mission

Take one task you have run interactively and re-run it with codex exec. Note what you had to make explicit for the non-interactive run to succeed.
