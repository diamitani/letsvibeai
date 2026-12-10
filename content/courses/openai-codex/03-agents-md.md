---
title: Teach it your project with AGENTS.md
description: Instructions Codex reads before every task.
---

## What AGENTS.md is

Codex reads AGENTS.md files before doing any work. They hold your standing instructions: how to build, how to test, style rules, what never to touch. Good instructions turn a generic agent into one that works like a teammate who knows the repo.

## Two layers

A global file in your Codex home directory (~/.codex/AGENTS.md) carries your personal preferences across every project. A project file at the repository root carries that project's rules; Codex walks from the project root down to your working directory and applies what it finds. Project rules refine, not replace, the global ones.

## Bootstrap it

The /init command creates an AGENTS.md for the current project so you start from a sensible draft instead of a blank page. Keep the file short: every line is context Codex re-reads each task, so large projects should nest smaller AGENTS.md files in subdirectories rather than grow one giant file.

## Rule of thumb

Write instructions as checks you could verify: "run npm test before finishing", "never edit files under migrations/". Vague advice produces vague behavior.

## Mission

Run /init in a repository, trim the generated AGENTS.md to the five rules that matter most, then give Codex a task that exercises one of those rules.
