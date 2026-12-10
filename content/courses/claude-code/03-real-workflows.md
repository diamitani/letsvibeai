---
title: Real workflows
description: Bugs, tests, refactors and multi-file changes.
---

## Fix a bug with evidence

Paste the error or describe the symptom. Claude Code traces the code path, proposes a fix, and can write the regression test that proves it. Ask: "find the root cause before changing anything."

## Grow test coverage

Point it at an untested module: "write tests for the checkout helpers, use the existing test style." It matches your framework and conventions because it reads the tests you already have.

## Refactor safely

Multi-file refactors are where agents shine: "rename the Customer model to Account everywhere, update imports, keep the API responses unchanged." The diff view shows every touched file, and your test suite verifies behavior stayed put.

## Explain code you inherited

"@-mention" a file or folder and ask how it works. Claude Code maps the data flow in plain English, which is faster than reading every line yourself.

## Mission

Run one workflow from this lesson on your own code: a bug with a regression test, or a rename refactor verified by your test suite.
