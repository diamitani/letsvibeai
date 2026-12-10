---
title: Keys, models and limits
description: How the API key, the free tier and billing fit together.
---

## The API key

When you move from the Playground to your own code, you authenticate with an API key from AI Studio. New users get a project and key created for them; you can make more from the API keys page. Treat keys as secrets: environment variables, never committed code, never screenshots.

## The free tier

The Gemini API has a free tier, which is why experimenting costs nothing at small scale. Some projects may need verification before free-tier access, and rate limits apply. When you outgrow the free allowance, you set up billing and pay for usage. Check Google's current pricing and rate-limit pages for the numbers that apply when you read this; they change as models and plans evolve.

## The SDKs

Official SDKs exist for Python, JavaScript, Go, Java and C++, and the docs' quickstart gets you from key to first call in minutes. The same models you compared in the Playground are the ones your code calls.

## Rule of thumb

Prototype in the Playground, ship with the API. The Playground is for learning what the model does; the key is for when your own product needs it.

## Mission

Sketch the path your prototype would take to become real: which SDK, where the key would live, and which free-tier limit you'd hit first.
