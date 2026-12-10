---
title: Test it honestly
description: One answerable question, one unanswerable, and what the difference teaches.
---

## The two-question rule

A bot you haven't tested failing is a bot you can't trust. Every FAQ bot should pass two tests before you show it to anyone: one question the notes can answer, and one they cannot. This lesson is about running both and reading the results.

## Test one: answerable

Ask a question whose answer is plainly in your made-up notes. A good bot answers it correctly and adds nothing. Watch for embellishment: extra details that sound helpful but aren't in the notes. If it adds things, tighten the system prompt, for example "use only facts stated in the notes, and keep answers under three sentences."

## Test two: unanswerable

Ask something the notes don't cover at all. The behavior you taught is to say the answer isn't in the notes. If it answers anyway, that's the model filling a gap, which is exactly the failure mode this course warned about. Strengthen the instruction, test again, and keep the failing example: it's the most valuable artifact in the project.

## No-call version

Both tests work without spending anything: predict what the bot should say for each question, then, if you later run it, compare the real replies against your predictions. Being wrong in a prediction is the lesson.

## Mission

Run (or script out) both tests on your bot. Record the exact question and reply for each. Keep the unanswerable test in your notes as the permanent check for any future change.
