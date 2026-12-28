---
title: Get POP
duration: 6 min
description: Use it on the web, or add it to Claude on the web or in Claude Code.
---

## The quickest way: nothing to install

Open [pop.skillco.work](https://pop.skillco.work), a web version of POP, and describe your idea. The site says it is free, with a few starter runs a day, or more if you add your own AI key, and that your projects stay in your browser. What you type is still sent to an AI service, so leave out private details.

The rest of this lesson adds POP to Claude, so you can use it inside your own chats and projects.

## Download

Download [the POP skill (ZIP file)](/downloads/pop-skill.zip). It is free to use and change under the MIT license, which is inside the file. This is the beginner edition: it explains terms as it goes and works without any other skills.

A skill is a set of instructions Claude will follow, so only add skills from people you trust. You can open the ZIP and read every file first. They are plain text.

## Option A: Claude on the web or the desktop app

1. Turn on code execution. Open **Settings**, then **Capabilities**, and switch on **Code execution and file creation** (it may be called **Create and edit files**).
2. Go to [claude.ai/plugins](https://claude.ai/plugins), or click **Plugins** in the sidebar.
3. Click **Add**, then **Upload plugin**, and choose the ZIP file. Don't unzip it first.
4. If your screen shows **Customize** in place of Plugins: open **Customize**, then **Skills**, click **+**, then **Create skill**, then **Upload a skill**.

Claude's menus change from time to time. These steps follow [Claude's help page on skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude) as of December 2026. At work, your administrator may need to allow skills first.

## Option B: Claude Code

Claude Code is Claude working in a terminal or desktop app, with access to a folder on your computer. It looks for your own skills in a folder called `.claude/skills` inside your home folder.

1. Unzip the download. You get a folder called `pop`.
2. Move that whole folder into `.claude/skills`, so the main file ends up at `.claude/skills/pop/SKILL.md`.
3. Start a new Claude Code session and type `/pop`.

On a Mac, press **Command, Shift, G** in Finder and type `~/.claude` to open the hidden folder. On Windows, paste `%USERPROFILE%\.claude` into File Explorer's address bar. Create the `skills` folder if it is not there.

Cloud sessions of Claude Code do not read skills from your computer. For those, put the folder inside your project at `.claude/skills/pop` and save it to the project's repository.

## Check that it works

Start a new chat and type: **POP. I want to plan a small app.** Claude should reply with a short summary of your idea or a first question. If it starts writing code instead, type **Use the POP skill** and check that the skill is switched on.

## The original

POP's source is public at [github.com/diamitani/pop-skill](https://github.com/diamitani/pop-skill). That version is written for people who already plan projects for a living.
