---
title: Build the FAQ bot
description: API key, one script, and a system prompt that keeps it honest.
---

## Before anything else

The API call in this lesson is optional and potentially billable: it runs under your own xAI API key and usage is charged by xAI's API pricing. You can follow the entire walkthrough without making a single call, and Lesson 4's testing exercise works the same way. Read it through first, decide after.

## The no-call walkthrough

Every step below is explained with exactly what to write, so you can build the whole script, system prompt and test plan without ever running it. If you stop before creating a key, you still leave with a complete, working bot ready for the day you choose to use it.

## Step one: the key

If you opt in, create an API key in the xAI console and set it as an environment variable (XAI_API_KEY). A key is a secret: it never goes into code you share, screenshots, or chats.

## Step two: the script

One script, three parts. First, load your made-up notes from Lesson 2. Second, a system prompt that sets the rules: you are an FAQ bot, answer only from the notes below, and when the answer is not in the notes, say "That's not in my notes." Third, send the system prompt, the notes and the user's question in one API call, and print the reply.

## Step three: the loop

Wrap it in a small loop so you can keep asking questions until you type quit. That is the whole bot: roughly a screenful of code, and every line does something you can explain.

## Mission

Write the script following the walkthrough, with your made-up notes from Lesson 2. If you opted in, run it once and ask one question from your notes. If not, trace the script by hand and predict the reply.
