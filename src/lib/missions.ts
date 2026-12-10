// Missions: the hands-on exercise from each flagship Vibe Coding module,
// taken verbatim from the course content (content/courses/vibe-coding).
export interface Mission {
  id: string;
  module: number;
  lessonSlug: string;
  title: string;
  detail: string;
}

export const flagshipMissions: Mission[] = [
  { id: 'vc-01', module: 1, lessonSlug: '01-what-is-vibe-coding', title: 'Write your app idea in plain words', detail: 'One paragraph: who it is for, the problem, what they do in the app, and how it makes money. Run the Module 1 prompt and save the Q&A as your first context file.' },
  { id: 'vc-02', module: 2, lessonSlug: '02-ai-fundamentals', title: 'Count the tokens in your idea', detail: 'Paste a page of your app idea into a free online tokenizer and note the count. Estimate a month of tokens for 1,000 users sending 20 messages a day.' },
  { id: 'vc-03', module: 3, lessonSlug: '03-ai-landscape', title: 'Map features to models', detail: 'Fill in a one-row-per-feature table: feature, job type, model tier, provider, fallback.' },
  { id: 'vc-04', module: 4, lessonSlug: '04-web-app-architecture', title: 'Draw your architecture', detail: 'Sketch your app on paper or a whiteboard: 11 boxes, arrows for how data flows. Then run the module prompt and compare.' },
  { id: 'vc-05', module: 5, lessonSlug: '05-the-toolbox', title: 'Start your Technical Stack Key Sheet', detail: 'One row per building block: tool, account link, plan/price, who owns the login, where the API keys are stored.' },
  { id: 'vc-06', module: 6, lessonSlug: '06-talking-to-ai', title: 'Create your /context folder', detail: 'Create the six context files from the module, filled from your Module 1 Q&A and Module 4 architecture map.' },
  { id: 'vc-07', module: 7, lessonSlug: '07-agents', title: 'Define one agent', detail: 'Create the /agent folder for one agent in your app, write 3-5 lines in each notes file, then ask your coding agent to scaffold it.' },
  { id: 'vc-08', module: 8, lessonSlug: '08-document-stack', title: 'Generate your 11 planning docs', detail: 'Generate all 11 docs for your capstone app. Read each one and correct anything wrong.' },
  { id: 'vc-09', module: 9, lessonSlug: '09-build-process', title: 'Run the build steps', detail: 'Run steps 1-5 for your capstone, committing to GitHub after each step with a message describing what changed.' },
  { id: 'vc-10', module: 10, lessonSlug: '10-ship-it', title: 'Ship your capstone', detail: 'Deploy to a live URL, run the pre-launch checklist, and post a 60-second demo video on one channel.' },
];

// Lab 1: a bounded first build. Every step is writing or planning the
// learner does themselves, saved to their own learner state. No external
// side effects: nothing is deployed, no keys are collected, no agent runs.
export interface LabStep {
  id: string;
  title: string;
  prompt: string;
  placeholder: string;
}

export const labOne: { title: string; intro: string; steps: LabStep[] } = {
  title: 'Lab 1: Your first build, planned end to end',
  intro:
    'Plan a small marketing site for your idea, one step at a time. Everything you write is saved to your own learner record in this browser. When you finish, you have a plan any AI builder can execute.',
  steps: [
    { id: 'l1-describe', title: 'Describe your site in plain words', prompt: 'What is the site for, who visits it, and what should they do there? Three or four sentences is plenty.', placeholder: 'Example: A one-page site for my dog-walking service. Neighbors visit, see prices and photos, and tap a button to book a walk...' },
    { id: 'l1-plan', title: 'Turn it into a one-page plan', prompt: 'Copy your description into your own AI tool with this prompt: "Turn this into a one-page site plan: sections, goal of each section, and one call to action." Paste the plan here.', placeholder: 'Sections: hero, services, prices, photos, reviews, booking button...' },
    { id: 'l1-sections', title: 'Sketch the sections in order', prompt: 'List the sections top to bottom. For each, one line on what it says. Cut anything that does not help a visitor act.', placeholder: '1. Hero: what it is + book button\n2. Services and prices...' },
    { id: 'l1-hero', title: 'Write the hero copy', prompt: 'One headline (what you do, for whom) and one supporting sentence. Plain words beat clever ones.', placeholder: 'Headline: ...\nSentence: ...' },
    { id: 'l1-needs', title: 'List what a builder needs', prompt: 'Collect the ingredients an AI builder needs: your plan, hero copy, photos, logo or colors, and the booking link. Note what you have and what is missing.', placeholder: 'Have: plan, prices. Missing: photos, booking link...' },
    { id: 'l1-review', title: 'Final review', prompt: 'Read your plan start to finish. Could you hand it to someone else and get the site you imagined? Note the one thing you would fix first.', placeholder: 'The one thing I would fix first: ...' },
  ],
};
