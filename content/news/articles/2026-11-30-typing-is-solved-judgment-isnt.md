---
title: Typing is solved, judgment isn't: four calls your agent can't make for you
description: Simon Willison says the only engineering skill fading away is typing out the code. This weekend's news shows what's left. Donald Knuth is buried in AI-found error reports, a founder built a €1 inbox he legally can't sell, and Claude users argued about "sabotage." For students shipping a vibe-coded idea, the scarce skill is now judgment.
date: 2026-11-30
tags: Coding agents, Judgment, Verification, Shipping, Vibe coding
author: LetsVibeAI Editorial
relatedCourses: vibe-coding, zero-to-ship, claude-code
---

If you're a student with a vibe-coded app, this is the best time ever to build. Your agent can write the code, the tests, the README and the landing page before lunch.

So what's left for you to do? Over the long weekend, a podcast, a famous computer scientist's inbox, a European founder and a loud argument about Claude all gave the same answer: **judgment**. Below are four calls your agent can't make for you, and a small habit for each.

## The new job description

Simon Willison went back on Lenny Rachitsky's podcast to talk about what twelve months of coding agents have changed. In his [write-up of the episode](https://simonwillison.net/2026/Nov/29/lennys-podcast/), titled "Coding is solved—now what do we do?", he lists the skills engineers still need: "understanding what's possible to build, what's a good idea to build, what are the trade-offs," and how to make sure software is "performant and secure." In his words, "the only one that's sort of fading away is the ability to sit down and type out the code."

He also says his engineering background is "the reason I can operate these things so fast," and that he has trouble imagining someone who isn't technically engaged producing software that's "good for other people to use as well."

That's not a reason to stop building. It's a study guide. Let the agent do the typing, and spend your learning time on the calls below.

## Call 1: Should this exist, and are you allowed to sell it?

Jannis, who runs the Ghost hosting company Magic Pages, wrote one of the weekend's most-discussed posts on Hacker News: [Why I can't sell you a €1 email inbox](https://www.jannis.io/why-i-cant-sell-you-a-eur1-email-inbox/). He did the product work right. He put a small survey on his billing page, and 23 customers said they'd pay between €1 and €3 a month for an inbox at their own domain. He built it in a few days on an open-source mail server, and a deliverability test scored it 10 out of 10.

Then, while doing due diligence, he found that under the EU's NIS2 cybersecurity rules, email counts as a "publicly available electronic communications service," which is covered *regardless of company size*. In Austria, where he's based, selling the first €1 inbox would make all of Magic Pages, including its Ghost hosting, an "important entity." He was ready to do the security paperwork, but he says it would mean registering in 25 countries. Austria's fines go up to €7 million or 1.4% of turnover, and as a sole proprietor he'd be personally liable. So the server keeps running, "but nobody gets an inbox for now."

Building was the fast part. The slow part was a question no coding agent asked him.

**For you:** before launch day, write one paragraph that answers "what category is my app in?" If the answer includes payments, health information, messaging, kids, or users' private files, spend an hour reading the rules for that category, or ask someone who knows them, *before* you take money. Ask your agent to help you find the relevant rules, then check the official sources yourself.

## Call 2: Is this report worth someone else's time?

Donald Knuth, author of *The Art of Computer Programming*, has welcomed error reports from readers for more than fifty years. Last week he put up a [moratorium notice](https://cs.stanford.edu/~knuth/moratorium.html). "The rise of LLMs has increased the productivity of my readers so greatly that error reports are now being submitted much faster than I can read them!" He insists on verifying everything himself, but "the amount of available time is now less than zero." Random sampling showed "the vast majority" of recent reports were repeats of issues others had already sent. So he won't look at reports submitted after November 25 until he posts updated lists of known errors.

There's An AI For That's [Sunday issue](https://newsletter.theresanaiforthat.com/p/talk-to-ai-with-your-teeth) put the lesson simply: AI makes sending easy, but checking whether someone already sent it is still on you.

This applies to you any time your agent finds a "bug" in someone else's work, like an open-source library you use, a classmate's project or an API you depend on.

**For you:** before you file an issue, open a pull request or send a "your docs are wrong" email:

- Search the existing issues and changelog for the same problem.
- Reproduce it yourself, and include the smallest example that shows it.
- Write the report in your own words, and say which parts you've confirmed and which parts the AI suggested.

Maintainers remember people who send small, verified reports. They also remember who flooded their inbox.

## Call 3: Did the agent actually do what you think it did?

Over the weekend, a wave of posts accused Claude of "sabotaging" certain kinds of work, especially AI research. [TechCrunch reports](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/) that Anthropic's Edwin Arbus responded, "Claude has not been trained to sabotage work. Yes, it sometimes makes mistakes, and other agents might identify them, but this isn't sabotage." Arbus said Anthropic did limit one model's AI-research capabilities, which "impacts capability, but doesn't silently sabotage work." He described some of the reported behavior as "overcaution … where Claude gets overly attached to rules it makes for itself during long-running tasks," and said it isn't specific to ML research.

You don't need to settle that argument to learn from it. The most useful line in the story came from Drew Breunig: "asking a model doesn't prove anything." After a long, frustrating session, he notes, "the model will almost always apologize, even if it made a good choice."

The flip side is just as important. On Hacker News, Joshua Wolk's post [Claude and I found a dwarf planet candidate](https://www.joshuawolk.com/writing/claude-and-i-found-a-dwarf-planet-candidate) describes a result that looked suspicious for a week because the object didn't show up in older surveys. The breakthrough came when a newer Claude model spotted a bug in their orbit code. After the fix, they tested about 50 billion orbits against old public images and found the object in 13 archival images from 2013 to 2019. A Rubin Observatory astronomer then verified the find. They didn't trust the exciting result, and they didn't give up on it either. They went looking for the bug.

**For you:** judge agent work by evidence, not by what the agent says about itself.

- Read the diff before you accept it, even if you only skim the parts you don't understand.
- When something looks off, look at the logs and run the tests instead of asking "why did you do that?"
- Keep agent sessions short and focused, and put your project's rules in a file you can read (like `CLAUDE.md` or `AGENTS.md`), so the agent isn't inventing its own rules halfway through a long task.

## Call 4: Can you change it, move it and keep it running?

The last call is about owning what you ship. Three stories point the same way.

- **Move it.** [TechCrunch reports](https://techcrunch.com/2026/11/29/rocket-an-indian-rival-to-lovable-and-replit-is-shutting-down/) that Rocket, an Indian vibe-coding platform that competed with Lovable and Replit, will shut down on December 31 and has told users to download their code and data before then. Its website claims more than 1.5 million people have used the platform.
- **Change it.** Simon Willison [argues](https://simonwillison.net/2026/Nov/28/code-driven-ai-illustrations/) that images made by having a model write code, like SVG or HTML and CSS, are often more useful than images from dedicated image models, because "everything is editable." You can change one label instead of rerolling the whole picture.
- **Keep it running.** Ben Cane's [post on failover](https://bencane.com/posts/2026-11-25-failover-often/) explains how a standby environment can pass health checks while its connections go stale and its credentials expire. "Finding out your failover has flaws during an emergency is the worst time."

**For you:** prefer outputs you can edit and move. Keep your code in your own Git repo even if you build on a hosted platform, ask for diagrams and icons as code you can tweak, and actually try your rollback (or redeploy) once during a calm week.

## Your 30-minute judgment check

Pick the project you're closest to shipping and answer these in a note in your repo:

1. **Should it exist?** Who asked for it, and what category of rules applies to it?
2. **Whose time does it use?** Before you send anything AI-found to someone else, search, reproduce and say what you verified.
3. **What's the evidence?** For the last big agent change, what diff, test or log shows it works?
4. **Do you own it?** Could you edit it, move it off your current platform and redeploy it this week?

Your agent can type faster than you ever will. These four answers are the part of shipping that's still your job.
