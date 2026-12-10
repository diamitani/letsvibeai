---
title: Your first task
description: Describe an outcome, review the work, accept with confidence.
---

The core skill is the review loop: you describe an outcome, Claude Code plans and executes, you verify before accepting.

## The loop

1. **Describe the outcome:** "Fix the off-by-one error in the pagination helper and add a test" beats step-by-step instructions.
2. **Watch it work:** Claude Code reads the relevant files, edits them, and runs commands like your test suite.
3. **Review the diff:** with the default permission mode, Claude Code usually asks before it edits, and shows each change for your review. In the editor extensions you get inline diffs; in the terminal, a clear summary of edits. Other permission modes apply changes without asking, so leave the defaults on while you learn. Lesson 6 covers the guardrails.
4. **Steer in plain language:** "Use the existing formatDate helper" or "keep this function pure" redirects the next step instantly.

## Trust the tests, not the vibes

Make "run the tests" part of every task. Claude Code can execute your test suite, linter and build, and show you the output. Green tests plus a read of the diff is the bar for accepting.

## Mission

Pick a small real task in a project you have: a bug, a missing test, a confusing function. Give it to Claude Code, review the diff and the test output, then accept.
