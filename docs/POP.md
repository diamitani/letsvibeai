# POP on LetsVibeAI

| Part | Where |
| --- | --- |
| "Plan it" page (five questions, no AI cost) | `src/app/plan`, `src/lib/plan.ts` |
| Course | `content/courses/pop`, listed in `src/lib/catalog.ts` |
| Learner edition of the skill | `content/skills/pop`, downloaded from `public/downloads/pop-skill.zip` |
| Web version the course links to | [pop.skillco.work](https://pop.skillco.work) |
| The original skill | [github.com/diamitani/pop-skill](https://github.com/diamitani/pop-skill) |

The learner edition is a copy of the original taken on December 28, 2026. It differs in four ways: a shorter description with no
placeholder, a "Learner edition" section at the top of `SKILL.md`, a beginner persona in place of the personal one, and no
company placeholders in the templates.

After editing anything in `content/skills/pop`, rebuild the download from that folder:

`cd content/skills && zip -r -X ../../public/downloads/pop-skill.zip pop`
