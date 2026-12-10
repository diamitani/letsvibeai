---
title: Review before you ship
description: Dedicated code review without touching your working tree.
---

## The /review command

Codex has a dedicated review mode. Run /review and it inspects changes and reports prioritized findings: bugs, risks and regressions, ordered so the important ones come first. It does not modify your working tree while reviewing.

## Pick your target

Review can run against uncommitted changes, a single commit, or a base branch, PR style. You can also write custom review instructions, for example "focus on error handling in the payments module". Reviewing against a base branch before opening a pull request catches problems while they are still cheap to fix.

## Make it a habit

The strongest workflow is a loop: task, tests, review, then commit. Codex does the writing and the first-pass review; you make the final call. Findings are suggestions: accept what holds up, dismiss what does not, and tell Codex to fix what you accept.

## Rule of thumb

Review is cheapest before the PR exists. A finding fixed in your working tree costs a minute; the same finding in review costs a round trip with your team.

## Mission

Make a small change in a repository, run /review against the uncommitted changes, and act on one finding before committing.
