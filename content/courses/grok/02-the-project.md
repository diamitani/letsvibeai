---
title: The project and its boundaries
description: A local FAQ bot over made-up notes, and what it will never do.
---

## What you're building

A small FAQ bot. You write a few made-up notes, for example invented office policies or a fictional product's specs. You ask the bot questions, and it answers from those notes. When a question isn't covered by the notes, it says so instead of guessing.

## How it works

Your script runs locally on your machine. When it runs, it sends your notes and your question to xAI's API, and the model reads them and writes the answer. That distinction matters: the script is local, but the text you include travels to xAI to be processed. That is why this course uses made-up notes, never real personal or work documents.

## Hard boundaries

This project does not post anything, does not access your accounts, and does not automate anything outbound. It answers questions in your terminal, from text you typed, and nothing else. Keep it that way: a first bot should be boring on purpose.

## The honest rule

Never promise a bot "only uses your text." Models can drift, embellish or fill gaps. What you can do is instruct it to decline when the answer is missing, then test that behavior, which is exactly what the next lessons do.

## Mission

Write five to eight short made-up notes on one invented topic (a fictional gym's rules, an imaginary cafe's menu). Keep them clearly fake. These are your bot's whole world.
