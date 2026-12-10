---
title: Test the prototype honestly
description: Where small builds break, and how to find out before anyone else does.
---

## Break it on purpose

A prototype that has only seen friendly input is a demo, not a tool. Test it the way a stranger would: empty inputs, very long inputs, off-topic questions, requests slightly outside what you designed it for. Each failure tells you which instruction is missing.

## The two-question habit

Borrow the simplest test protocol: one case the prototype should handle, one it should decline. If it answers the out-of-scope case with confident nonsense, tighten the prompt: state what it does, what it does not do, and what to say when asked beyond that.

## Iterate in the open

Every fix is a prompt change you can test immediately, which is the whole point of building here. Change one instruction, rerun both test cases, keep the version that passes. Write down what fixed what; that log is your real understanding.

## Rule of thumb

Keep the failing examples. They are the regression tests for every future change, and they cost nothing to save.

## Mission

Run one in-scope and one out-of-scope test on your prototype. Fix one failure with a prompt change and rerun both.
