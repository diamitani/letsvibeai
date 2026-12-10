---
title: Direct your first agent
description: Give a task, read the artifacts, and steer with feedback.
---

Working with Antigravity is a review loop, not a chat. You describe an outcome; the agent plans, acts and reports back with evidence.

## The loop

1. **Describe the outcome** in plain language: "Add promo-code validation to the checkout endpoint" beats "edit checkout.ts".
2. **Read the plan.** For bigger tasks the agent proposes a plan first. Approve it or comment on what to change.
3. **Review the artifacts.** Instead of a stream of tool calls, you get task-level artifacts: the plan, the code diffs, and the verification results, like the test suite passing.
4. **Comment on anything.** Every surface and artifact accepts feedback. "Use a 400 Bad Request here" steers the next step without re-explaining the task.

## Trust, but verify

Antigravity is built so you never have to take an agent's word for it: verification outcomes travel with the work. Make it a habit: read the diff, read the test output, then accept.

## Agents beyond the editor

Agents can operate your terminal and drive a real browser in the loop, which is how they run your test suite, click through your app and confirm the change actually works.

## Mission

Pick a small real task in a project you have (a bug, a test, a rename). Give it to an agent, then review the plan, the diff and the verification results before accepting.
