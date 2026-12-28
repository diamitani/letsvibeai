import fs from 'fs';
import path from 'path';
import { courses as legacy } from './courses-legacy';
import { parseDoc, firstHeading } from './markdown';
import videoMeta from '../../content/videos.json';

export interface Lesson {
  slug: string;
  number: number;
  title: string;
  summary: string;
  minutes: number;
  duration: string;
  videoId?: string;
  notes: string;
}

export interface Course {
  slug: string;
  folder: string;
  title: string;
  short: string;
  tagline: string;
  summary: string;
  level: string;
  unit: string;
  kind: 'video' | 'reading';
  accent: string;
  trailerId?: string;
  trailerSrc?: string;
  poster: string;
  outcomes: string[];
  whoFor: string;
  /** Optional files learners can download from the course page (served from /public). */
  downloads?: { label: string; href: string; note?: string }[];
  lessons: Lesson[];
}

const contentRoot = path.join(process.cwd(), 'content');
const publicRoot = path.join(process.cwd(), 'public');

/** Only keep a public asset path if the file actually ships (some legacy trailers are gitignored). */
const shipped = (src?: string) => (src && fs.existsSync(path.join(publicRoot, src)) ? src : undefined);
const meta = videoMeta as Record<string, { seconds: number }>;

export const videoSrc = (id: string) => `/videos/lessons/${id}.mp4`;
export const posterSrc = (id: string) => `/images/lessons/${id}.jpg`;
export const transcriptSrc = (id: string) => `/transcripts/${id}.json`;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

function readMinutes(front: Record<string, string>, body: string) {
  const d = front.duration?.match(/(\d+(?:\.\d+)?)\s*(min|hour|hr)/i);
  if (d) return Math.round(parseFloat(d[1]) * (/h/i.test(d[2]) ? 60 : 1));
  return Math.max(3, Math.round(body.split(/\s+/).length / 200));
}

function loadLessons(folder: string, videoFor?: (fileSlug: string) => string | undefined): Lesson[] {
  const dir = path.join(contentRoot, 'courses', folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const number = parseInt(slug, 10) || 0;
      const { meta: m, body } = parseDoc(raw);
      const videoId = videoFor?.(slug);
      const secs = videoId ? meta[videoId]?.seconds : undefined;
      const minutes = secs ? Math.max(1, Math.round(secs / 60)) : readMinutes(m, body);
      return {
        slug,
        number,
        title: m.title || firstHeading(body)?.replace(/^(Module|Day|Lab)\s*\d+\s*[—:-]\s*/i, '') || slug,
        summary: m.description || '',
        minutes,
        duration: secs ? clock(secs) : m.duration || `~${minutes} min`,
        videoId: videoId && meta[videoId] ? videoId : undefined,
        notes: body,
      };
    });
}

const vibe: Course = {
  slug: 'vibe-coding',
  folder: 'vibe-coding',
  title: 'Vibe Coding: Idea to Shipped App',
  short: 'Vibe Coding',
  tagline: "You Don't Need to Learn to Code — You Need to Learn How Software Fits Together",
  summary:
    'The flagship architecture-first course: learn how modern software fits together, direct AI agents with precision, and ship a real production product.',
  level: 'Beginner',
  unit: 'Module',
  kind: 'video',
  accent: 'from-signal via-violet to-growth',
  trailerSrc: '/videos/letsvibeai-course-vibe-coding.mp4',
  poster: '/images/course-vibe-coding-poster.jpg',
  outcomes: [
    'Turn a vague idea into a buildable, production-ready specification',
    'Master the 11 software building blocks: front end, back end, auth, database, and payments',
    'Direct AI agents with precision using architecture maps and PRDs',
    'Ship safely with a pre-launch checklist on your custom domain',
  ],
  whoFor:
    'Founders, operators, marketers, creators, educators and career changers who want to build real software with AI — without a computer-science background.',
  lessons: loadLessons('vibe-coding', (s) => `vc-${s}`),
};

const claude: Course = {
  slug: 'claude-code',
  folder: 'claude-mastery',
  title: 'Claude Code Mastery',
  short: 'Claude Code',
  tagline: 'Stop typing code. Start directing an AI agent.',
  summary:
    'Ten short video lessons that take you from installing an agent harness to running subagents and rolling Claude out to a team, in plain English.',
  level: 'Beginner → Intermediate',
  unit: 'Lesson',
  kind: 'video',
  accent: 'from-signal via-violet to-growth',
  trailerId: 'cm-00-promo',
  poster: '/images/course-claude-mastery-poster.jpg',
  outcomes: [
    'Install Claude Code (or any harness) and know the five layers under the hood',
    'Write CLAUDE.md context files so every session starts smart',
    'Package your expertise as reusable skills and slash commands',
    'Plug Claude into your tools with connectors and MCP',
    'Plan, build and ship with agents and subagents',
    'Set up guardrails so a whole team can use it safely',
  ],
  whoFor:
    'Founders, operators, marketers and career changers who want AI to do real work, without a computer-science background.',
  lessons: loadLessons('claude-mastery', (s) => (s.startsWith('00') ? 'cm-00-promo' : `cm-${s}`)),
};

const cowork: Course = {
  slug: 'claude-cowork',
  folder: 'claude-cowork',
  title: 'Claude Cowork: Your AI Coworker',
  short: 'Cowork',
  tagline: 'Hand Claude the busywork. Keep the judgment.',
  summary:
    'Ten video lessons on Claude Cowork: set it up, organise work in projects, build artifacts, add skills, connectors and plugins, run agents and automations, and use it safely at work.',
  level: 'Beginner',
  unit: 'Lesson',
  kind: 'video',
  accent: 'from-growth via-signal to-violet',
  trailerId: 'cw-00-trailer',
  poster: '/images/course-claude-cowork-poster.jpg',
  outcomes: [
    'Know what Cowork is and when to use it instead of chat',
    'Set up projects that remember your files and instructions',
    'Turn requests into finished artifacts: docs, decks, sheets and pages',
    'Extend Cowork with skills, connectors and plugins',
    'Delegate multi-step work to agents and scheduled automations',
    'Keep company data safe and show the skill on your résumé',
  ],
  whoFor:
    'Anyone who works on a computer: sales, marketing, ops, HR, finance, students and job seekers. No coding needed.',
  lessons: loadLessons('claude-cowork', (s) => (s.startsWith('00') ? 'cw-00-trailer' : `cw-${s}`)),
};

const privateAi: Course = {
  slug: 'private-ai',
  folder: 'private-ai',
  title: 'Build Your Own Private AI',
  short: 'Private AI',
  tagline: 'Run your own AI on a server you control, for close to $0, and talk to it from your phone.',
  summary:
    'Rent a free cloud server (Oracle, AWS or Azure), install Ollama, download open-source models from Ollama and Hugging Face, connect agent harnesses like OpenClaw, Hermes, Claude Code and OpenCode, and chat with it on WhatsApp or Telegram. Beginner steps with Intermediate and Advanced callouts.',
  level: 'Beginner → Advanced',
  unit: 'Part',
  kind: 'reading',
  accent: 'from-signal via-violet to-growth',
  poster: '/images/course-private-ai-poster.jpg',
  outcomes: [
    'Explain what open-source AI is and why a private AI is worth running',
    'Sign up for a free cloud VM, set billing alerts and lock the server down',
    'Install Ollama, choose models that fit your RAM and pull them from Hugging Face',
    'Connect OpenClaw, Hermes, Claude Code, OpenCode and Paperclip to your own models',
    'Chat with your AI from WhatsApp or Telegram, 24/7',
    'Use copy-paste prompts to get your own AI to help at every step',
  ],
  whoFor:
    'Founders, creators, operators and curious beginners who want their own AI without paying per message, plus intermediate and advanced builders who want the exact configs. No GPU and no prior server experience needed.',
  downloads: [
    { label: 'Download the full course (PDF)', href: '/downloads/build-your-own-private-ai.pdf', note: '49 pages' },
    { label: 'Download the Word version (.docx)', href: '/downloads/build-your-own-private-ai.docx', note: 'Editable' },
  ],
  lessons: loadLessons('private-ai'),
};


const antigravity: Course = {
  slug: 'google-antigravity',
  folder: 'google-antigravity',
  title: 'Google Antigravity: Agent-First Building',
  short: 'Antigravity',
  tagline: 'Direct a team of AI agents that plan, write, run and verify real work.',
  summary:
    'Seven short lessons on Google\'s agentic development platform: install the App or CLI, know the four surfaces (App, CLI, IDE, SDK), direct your first agent through artifacts, run background agents in parallel, and ship with verification habits that scale.',
  level: 'Beginner \u2192 Intermediate',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-signal via-violet to-growth',
  trailerSrc: '/videos/lessons/ag-00-intro.mp4',
  poster: '/images/course-google-antigravity-poster.jpg',
  outcomes: [
    'Install Antigravity on Mac, Windows or Linux and sign in',
    'Pick the right surface: App, CLI (agy), IDE or Python SDK',
    'Direct agents through plans, diffs and verification artifacts',
    'Run background agents in parallel and schedule routine tasks',
    'Connect your tools with MCP servers, skills, rules and plugins',
    'Ship agent work with habits that keep it reviewable and safe',
  ],
  whoFor:
    'Builders, founders and operators who want AI agents doing real engineering work, from first install to parallel agent teams. No agent experience needed.',
  lessons: loadLessons('google-antigravity', (s) => (s.startsWith('00') ? 'ag-00-intro' : `ag-${s}`)),
};


const claudeCode: Course = {
  slug: 'claude-code-quickstart',
  folder: 'claude-code',
  title: 'Claude Code Quickstart: Install to First Ship',
  short: 'CC Quickstart',
  tagline: 'Turn your terminal into a development team you direct.',
  summary:
    'Seven short lessons on Anthropic\'s agentic coding tool: install on any system, run your first reviewed task, real workflows for bugs and refactors, cloud and parallel sessions, CLAUDE.md memory, MCP connections and safe team rollout.',
  level: 'Beginner \u2192 Intermediate',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-violet to-signal',
  trailerSrc: '/videos/lessons/cc-00-intro.mp4',
  poster: '/images/course-claude-code-poster.jpg',
  outcomes: [
    'Install Claude Code on Mac, Windows or Linux and sign in',
    'Run the review loop: outcome, plan, diff, tests, accept',
    'Fix bugs with regression tests and refactor across files safely',
    'Use cloud sessions, parallel work and scheduled tasks',
    'Set up CLAUDE.md memory, MCP connections and custom commands',
    'Roll Claude Code out to a team with managed settings and guardrails',
  ],
  whoFor:
    'Developers and technical builders starting with agentic coding, plus teams planning a safe rollout. Pairs with the Claude Code Mastery course for deeper skills.',
  lessons: loadLessons('claude-code', (s) => (s.startsWith('00') ? 'cc-00-intro' : `cc-${s}`)),
};


const hermes: Course = {
  slug: 'hermes-agent',
  folder: 'hermes-agent',
  title: 'Hermes: Your Self-Improving Agent',
  short: 'Hermes',
  tagline: 'An open-source agent that learns your work and texts you back.',
  summary:
    'Seven short lessons on Nous Research\'s Hermes Agent: install and first chat, the messaging gateway for Telegram, Discord, Slack and WhatsApp, the learning loop of skills and memory, 60+ tools, always-on hosting and good safety habits.',
  level: 'Beginner \u2192 Intermediate',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-growth to-growth',
  trailerSrc: '/videos/lessons/hm-00-intro.mp4',
  poster: '/images/course-hermes-agent-poster.jpg',
  outcomes: [
    'Install Hermes and hold your first working chat',
    'Text your agent from Telegram, Discord, Slack or WhatsApp',
    'Use the learning loop: skills from experience, memory across sessions',
    'Turn on the Tool Gateway: web search, images, TTS, browser',
    'Run Hermes always-on with routines on a schedule',
    'Keep agents contained: access control, least privilege, backups',
  ],
  whoFor:
    'Anyone who wants a personal AI agent they own, on their own hardware or a cheap server, reachable from the chat apps they already use.',
  lessons: loadLessons('hermes-agent', (s) => (s.startsWith('00') ? 'hm-00-intro' : `hm-${s}`)),
};


const codexCourse: Course = {
  slug: 'openai-codex',
  folder: 'openai-codex',
  title: 'OpenAI Codex: Terminal to Cloud Agent',
  short: 'Codex',
  tagline: 'OpenAI\'s coding agent: works your repo, shows its work, keeps you in charge.',
  summary:
    'Seven short lessons on OpenAI\'s Codex: install and first task, steering the interactive loop, AGENTS.md instructions, dedicated code review, automation with codex exec and MCP, and cloud tasks with pull requests.',
  level: 'Beginner \u2192 Intermediate',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-signal to-growth',
  trailerSrc: '/videos/lessons/cx-00-intro.mp4',
  poster: '/images/course-openai-codex-poster.jpg',
  outcomes: [
    'Install Codex and make your first reviewed change',
    'Steer the interactive loop: models, permissions, sandbox',
    'Write AGENTS.md instructions Codex follows every task',
    'Run dedicated code review before you commit or open a PR',
    'Automate repeat work with codex exec in scripts and CI',
    'Run cloud tasks with shared environments and pull requests',
  ],
  whoFor:
    'Developers and builders who want an agentic coding loop in the terminal and in the cloud, with review and permission controls they can defend to a team.',
  lessons: loadLessons('openai-codex', (s) => (s.startsWith('00') ? 'cx-00-intro' : `cx-${s}`)),
};


const grok: Course = {
  slug: 'grok',
  folder: 'grok',
  title: 'Grok: Build Your First Bot',
  short: 'Grok',
  tagline: 'Learn xAI\'s assistant, then build a small FAQ bot that knows its limits.',
  summary:
    'Seven short lessons on xAI\'s Grok: the real-time assistant, then a hands-on build of a local FAQ bot over sample notes, honest testing with answerable and unanswerable questions, Grok Build for teams, and a clear map of what is free and what can cost money.',
  level: 'Beginner \u2192 Intermediate',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-violet to-signal',
  trailerSrc: '/videos/lessons/gk-00-intro.mp4',
  poster: '/images/course-grok-poster.jpg',
  outcomes: [
    'Use Grok the assistant: real-time answers, voice, images, memory',
    'Build a local FAQ bot over your own sample notes',
    'Teach the bot to say when an answer is missing',
    'Test both answerable and unanswerable questions',
    'Know exactly what an API call costs and sends',
    'Tell Grok Build apart from a script you write yourself',
  ],
  whoFor:
    'Anyone who wants to go from chatting with AI to building a small, honest bot, with clear boundaries around cost, data and automation.',
  lessons: loadLessons('grok', (s) => (s.startsWith('00') ? 'gk-00-intro' : `gk-${s}`)),
};


const aiStudio: Course = {
  slug: 'google-ai-studio',
  folder: 'google-ai-studio',
  title: 'Google AI Studio: Prompt to Prototype',
  short: 'AI Studio',
  tagline: 'Turn a tuned prompt into a small working prototype, without deploying or spending.',
  summary:
    'Eight short lessons on Google AI Studio: the Playground and Google\'s latest models, building a small prototype over sample data, honest testing, how API keys and the free tier fit together, what to check before sharing, the path from prototype to product, and a full build from a written plan saved to GitHub.',
  level: 'Beginner',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-growth to-signal',
  trailerSrc: '/videos/lessons/as-00-intro.mp4',
  poster: '/images/course-google-ai-studio-poster.jpg',
  outcomes: [
    'Explore and compare Google\'s latest models in the Playground',
    'Tune prompts with audience, format and examples',
    'Build a small working prototype over sample data',
    'Test with in-scope and out-of-scope cases',
    'Understand API keys, the free tier and billing',
    'Check current sharing options and costs before publishing',
  ],
  whoFor:
    'Builders who want to go from prompting to a working prototype, with a clear picture of what is free and what starts costing money.',
  lessons: loadLessons('google-ai-studio', (s) => (s.startsWith('00') ? 'as-00-intro' : `as-${s}`)),
};

const legacyAccents = ['from-violet to-signal', 'from-growth to-growth', 'from-signal to-growth', 'from-violet to-growth'];

const readingCourses: Course[] = legacy
  .filter((c) => c.slug !== 'vibe-coding')
  .map((c, i) => ({
    slug: c.slug,
    folder: c.slug,
    title: c.title,
    short: c.title.split(':')[0],
    tagline: c.intro.heading,
    summary: c.summary,
    level: c.level,
    unit: c.unit,
    kind: 'reading' as const,
    accent: legacyAccents[i % legacyAccents.length],
    trailerSrc: shipped(c.video) ?? shipped(`/videos/letsvibeai-course-${c.slug}.mp4`),
    poster: c.videoPoster || c.image,
    outcomes: c.helpsWith,
    whoFor: c.whoFor,
    lessons: loadLessons(c.slug),
  }));

const pop: Course = {
  slug: 'pop',
  folder: 'pop',
  title: 'POP: Plan Before You Build',
  short: 'Plan Before You Build',
  tagline: 'Five questions turn a rough idea into a plan an AI builder can follow.',
  summary:
    'Add the free POP skill to Claude, answer its questions, and leave with a build guide and a handoff prompt. No coding needed.',
  level: 'Beginner',
  unit: 'Lesson',
  kind: 'reading',
  accent: 'from-signal to-growth',
  poster: '/images/course-pop-poster.jpg',
  outcomes: [
    'Add the POP skill to Claude on the web or in Claude Code',
    'Describe a project clearly by answering five questions',
    'Read a build guide and know what to do first',
    'Hand the plan to an AI builder and check what comes back',
  ],
  whoFor: 'Anyone with an idea who is not sure how to explain it to an AI builder.',
  downloads: [{ label: 'POP skill for Claude', href: '/downloads/pop-skill.zip', note: 'ZIP' }],
  lessons: loadLessons('pop'),
};

export const catalog: Course[] = [vibe, claude, cowork, privateAi, antigravity, claudeCode, hermes, codexCourse, grok, aiStudio, pop, ...readingCourses];
export const videoCourses = catalog.filter((c) => c.kind === 'video');
export const readingCatalog = catalog.filter((c) => c.kind === 'reading');

export const getCourse = (slug: string) =>
  catalog.find((c) => c.slug === slug) || (slug === 'claude-mastery' ? claude : undefined);

export const courseMinutes = (c: Course) => c.lessons.reduce((n, l) => n + l.minutes, 0);

export const totalVideoLessons = videoCourses.reduce((n, c) => n + c.lessons.filter((l) => l.videoId).length, 0);

export const videoMinutesTotal = videoCourses.reduce((n, c) => n + courseMinutes(c), 0);

export function hoursLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.round((minutes / 60) * 10) / 10;
  return `${h} hr`;
}

/** Serializable course summary for client components (no lesson notes). */
export function slimCourse(c: Course) {
  return {
    slug: c.slug,
    title: c.title,
    short: c.short,
    summary: c.summary,
    level: c.level,
    unit: c.unit,
    kind: c.kind,
    poster: c.poster,
    lessonCount: c.lessons.length,
    minutes: courseMinutes(c),
    lessons: c.lessons.map((l) => ({
      slug: l.slug,
      number: l.number,
      title: l.title,
      duration: l.duration,
      minutes: l.minutes,
      videoId: l.videoId,
    })),
  };
}

export type SlimCourse = ReturnType<typeof slimCourse>;
