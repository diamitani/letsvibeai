---
title: Install and your first task
description: One install, one sign-in, first real change.
---

## Install

Codex CLI has an official install path for every system. On macOS or Linux, the standalone installer is one command: curl -fsSL https://chatgpt.com/codex/install.sh | sh. npm and Homebrew options exist too, and Windows has its own install path. The same command updates Codex later.

## Sign in

Open a project directory and run codex. The first time, choose "Sign in with ChatGPT" (other sign-in methods, including an API key, are available for automation). Your ChatGPT sign-in ties Codex usage to your plan's allowance; API-key sessions are billed separately under API pricing instead.

## Your first task

Describe what you want in plain language: "Tell me about this project" is a good first prompt, then something small and real, like fixing a typo or adding a test. Watch how Codex inspects files, proposes edits and runs commands, all visible in the terminal.

## Rule of thumb

Create Git checkpoints (or a clean commit) before and after a task so you can revert anything. Codex is careful, but version control is the undo button you control.

## Mission

Install Codex, sign in, open a small repository, and have Codex make one focused change. Review the diff before accepting it.
