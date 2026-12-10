---
title: Install and set up
description: One command, one sign-in, first working chat.
---

## Install

On macOS or Windows, download the Hermes Desktop installer from the Hermes Agent website and run it; it installs both the command-line and desktop apps. For command-line only, on Linux, macOS or WSL2 run: curl -fsSL https://hermesagent.com/install.sh | bash. On native Windows PowerShell: iex (irm https://hermesagent.com/install.ps1). Nix, NixOS and Android (Termux) are supported too.

## The fastest path

Run hermes setup --portal. One OAuth sign-in through Nous Portal covers a model plus all four Tool Gateway tools: web search, image generation, text-to-speech and a browser. If you already know your model provider, hermes model lets you pick it directly, including local and self-hosted endpoints.

## Rule of thumb

Get one clean conversation working before layering on features. If Hermes cannot complete a normal chat, do not add the gateway, cron, skills or routing yet. Verify the basics first: run a real chat and confirm it responds.

## Mission

Install Hermes, run hermes setup --portal (or configure your provider), and hold your first full conversation in the CLI.
