// ─────────────────────────────────────────────────────────────
// LetsVibeAI — site content
// Change copy, prices, links and FAQs here. Pages read from this file.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'LetsVibeAI',
  descriptor: 'The AI Skills Institution',
  promise: 'Learn AI. Build with AI. Grow with AI.',
  description:
    'LetsVibeAI teaches people how to use AI confidently in their jobs and lives — then turns learning into real projects, workshops and workforce outcomes.',
  email: 'hello@letsvibeai.com',
  location: 'Chicago, IL',
  // Optional: set VITE_CONTACT_ENDPOINT (e.g. a Formspree URL) in Vercel to
  // receive form submissions. Without it, the form opens the visitor's email app.
  contactEndpoint: process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || '',
  // Countdown on the "Ways to learn" section. Set to '' to hide it.
  offerDeadline: '',
  offerDeadlineLabel: '',
  socials: [
    { kind: 'linkedin', href: 'https://www.linkedin.com/in/diamitani', label: 'LinkedIn' },
    { kind: 'github', href: 'https://github.com/diamitani/letsvibeai', label: 'GitHub' },
  ],
};

// Studio (the in-browser app builder) stays hidden until this is set to 1 in Vercel.
export const studioOn = process.env.NEXT_PUBLIC_STUDIO === '1';
// Where the home page leaves an idea for Studio to pick up.
export const IDEA_KEY = 'lv_studio_idea';

// The monthly Studio plan. The price must match the Stripe price, and the builds must match
// "Builds a day on the monthly plan" in /admin. Checkout refuses to open if the price differs.
// tokens mirrors lv_studio_limits.plan_tokens in the database, which is what is enforced.
export const studioPlan = { price: 19, dailyBuilds: 50, tokens: 3_000_000, tokensPerBuild: 20_000 };
// Card checkout stays hidden until this is set to 1 in Vercel. Until then people are sent to the contact form.
export const billingOn = studioOn && process.env.NEXT_PUBLIC_STUDIO_BILLING === '1';

export interface NavItem { label: string; href: string; hint: string }
export type NavEntry = { label: string; href: string } | { label: string; items: NavItem[] };

export const nav: NavEntry[] = [
  {
    label: 'Learn',
    items: [
      { label: 'Courses', href: '/courses', hint: 'Every course, free' },
      { label: 'Path', href: '/paths', hint: 'What to take, in what order' },
      { label: 'Videos', href: '/videos', hint: 'Short video lessons' },
      { label: 'Library', href: '/library', hint: 'Prompts and building blocks' },
      { label: 'Resources', href: '/resources', hint: 'Guides, checklists and templates' },
    ],
  },
  {
    label: 'Build',
    items: [
      ...(studioOn ? [{ label: 'Studio', href: '/studio', hint: 'Describe an app and get it working' }] : []),
      { label: 'Plan it', href: '/plan', hint: 'Five questions before you build' },
      { label: 'Agent lab', href: '/lab', hint: 'Plan and test an AI agent' },
      { label: 'Portfolio', href: '/portfolio', hint: 'What you have made' },
      { label: 'Dashboard', href: '/dashboard', hint: 'Your progress and next step' },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Events', href: '/events', hint: 'Vibe-a-thons and meetups' },
      { label: 'Workshops', href: '/workshops', hint: 'Live training and mentorship' },
      { label: 'News', href: '/news', hint: 'What changed in AI' },
      { label: 'Blog', href: '/blog', hint: 'Lessons from building' },
    ],
  },
  { label: 'Enterprise', href: '/enterprise' },
  { label: 'Pricing', href: '/pricing' },
];

export const primaryCta = { label: 'Start Free', href: '/courses/vibe-coding' };
export const meetingCta = { label: 'Book a Build Call', href: '/contact' };

// "Ways to learn" — programs & mentorship (no pricing on site)
export const offers = [
  {
    badge: 'Cohort',
    badgeIcon: 'crown',
    title: 'Live Build Nights',
    description: 'Build alongside other builders in a guided, hands-on session — in Chicago or online.',
    format: 'Guided Hands-on Cohort',
    href: '/contact?topic=Live%20Build%20Night',
    art: 'laptop',
  },
  {
    badge: 'Mentorship',
    badgeIcon: 'zap',
    title: '1:1 AI Build Coaching',
    description: 'Bring your idea. Leave with a working tool, an architecture plan, and custom prompts.',
    format: 'Private 1:1 Sessions',
    href: '/contact?topic=1%3A1%20Coaching',
    art: 'spark',
  },
  {
    badge: 'Organizations',
    badgeIcon: 'users',
    title: 'Team & Workforce Workshops',
    description: 'Custom training that gets your company, startup, or public-service team directing AI agents, including a private team Vibe-a-thon where your team builds a real internal tool in a day.',
    format: 'Custom Institutional Program',
    href: '/contact?topic=Team%20Workshop',
    art: 'building',
  },
];

export const features = [
  {
    icon: 'hammer',
    title: 'Learn by Building',
    body: 'Every module ends with something real — a spec, a working tool, an automation or a live web app you can share.',
  },
  {
    icon: 'message',
    title: 'Plain-English Lessons',
    body: "Clear before clever. Analogies, checklists and diagrams — no computer-science degree required.",
  },
  {
    icon: 'layers',
    title: 'Architecture-First Method',
    body: 'Learn how software fits together so you can direct AI agents precisely — and ship apps that hold up.',
  },
];

export const guides = [
  {
    name: 'LetsVibeAI Operator Network',
    role: 'Curriculum Architects & Instructors',
    bio: 'Built by practitioners and engineers who have shipped 150+ production AI workflows, applications, and autonomous agents at enterprise scale.',
    image: '',
    initials: 'LV',
    links: [
      { kind: 'github', href: 'https://github.com/diamitani/letsvibeai', label: 'LetsVibeAI on GitHub' },
    ],
  },
  {
    name: 'Your Seat Is Open',
    role: 'Guest Instructor & Community Builder',
    bio: 'Built something great with AI? Teach a workshop, lead a build lab, and share your practical knowledge with the community.',
    image: '',
    initials: '+',
    links: [{ kind: 'mail', href: 'mailto:hello@letsvibeai.com?subject=Guest%20instructor', label: 'Email us' }],
  },
];

// Carousel of real projects from the courses (no invented testimonials)
export const builds = [
  {
    image: '/images/build-portfolio.jpg',
    tag: 'Vibe Coding · Module 1',
    title: 'A crystal-clear app spec',
    body: 'Turn a messy idea into a one-paragraph specification an AI agent can actually build from.',
    tools: ['Claude', 'ChatGPT'],
  },
  {
    image: '/images/build-gpt.jpg',
    tag: 'Zero to Ship · Day 3',
    title: 'Your own AI Content Writer',
    body: 'Design, test and publish a custom GPT that writes in your voice — without a line of code.',
    tools: ['ChatGPT', 'Chain Prompting'],
  },
  {
    image: '/images/build-automation.jpg',
    tag: 'Zero to Ship · Day 5',
    title: 'An AI news digest that runs itself',
    body: 'Pull articles from RSS, summarize them with AI and drop a clean digest in your inbox every morning.',
    tools: ['Make.com', 'OpenAI'],
  },
  {
    image: '/images/build-assistant.jpg',
    tag: 'Vibe Coding · Module 7',
    title: 'An AI agent with skills & tools',
    body: 'Give an agent instructions, tools and memory, then wire it into a real product.',
    tools: ['Agent harness', 'Vercel AI SDK'],
  },
  {
    image: '/images/build-monitor.jpg',
    tag: 'Project Labs · Lab 2',
    title: 'An e-commerce store',
    body: 'Catalog, cart, checkout and sign-in — built and deployed with hosted AI builders.',
    tools: ['Lovable', 'Stripe'],
  },
  {
    image: '/images/build-outreach.jpg',
    tag: 'GTM Automation Labs',
    title: 'A personalized outreach engine',
    body: 'Research every prospect with AI and write emails that sound like you did the homework.',
    tools: ['Perplexity', 'Make.com'],
  },
];

export const faqs = [
  {
    q: 'Do I need to know how to code?',
    a: "No. Every course is written for people who've never coded. You learn how software fits together and how to tell AI exactly what to build — the AI writes the code.",
  },
  {
    q: 'Are the courses really free?',
    a: 'Yes. Every lesson on this site is free to read and follow. Live Build Nights, 1:1 coaching, cohorts and team workshops are paid — for when you want a guide in the room.',
  },
  {
    q: 'What tools do I need?',
    a: 'A laptop and a web browser. Most lessons use free tiers of tools like Claude, ChatGPT, Make.com, Lovable and Vercel. We call out anything paid before you start.',
  },
  {
    q: 'How long until I build something real?',
    a: 'Your first deliverable comes at the end of Module 1. Most learners ship their first live project within two weeks of steady practice.',
  },
  {
    q: 'Can you train my team or program?',
    a: 'Yes. Our workshops scale from a single team to workforce and community programs. Tell us about your group and we will put together a plan.',
  },
];

export const principles = [
  { icon: 'heart', title: "Teach, Don't Intimidate", body: 'AI is a skill, not a gatekeeper. We start where you are and skip the fear-based hype.' },
  { icon: 'route', title: 'Show the Path', body: 'Clear modules, checklists and next steps — you always know what to do next.' },
  { icon: 'users', title: 'People Before Technology', body: 'Tools change every month. Judgment, clarity and good process last.' },
];

export const processSteps = [
  { title: 'Describe', body: 'Put your idea into plain words: who it is for, the problem, and what success looks like.' },
  { title: 'Document & Architect', body: 'Turn the idea into a planning stack and the 11 building blocks every app needs.' },
  { title: 'Build With AI', body: 'Direct AI agents page by page, with copy-paste prompts and clear definitions of done.' },
  { title: 'Check & Ship', body: 'Run the pre-launch checklist, deploy to a live URL and share what you built.' },
];

export const plans = [
  {
    name: 'Free Learner',
    tagline: 'Every course, at your own pace.',
    price: '$0',
    per: '/ Forever',
    featured: false,
    badge: '',
    features: [
      'All courses and every lesson',
      'Knowledge checks with instant feedback',
      'The full Toolkit: 11 blocks, 11 docs, prompt library',
      'Progress saved to your account (and in this browser)',
      ...(studioOn ? ['A few free Studio builds to try it, plus a public portfolio'] : []),
    ],
    cta: 'Start Learning',
    href: '/courses/vibe-coding',
  },
  ...(studioOn
    ? [{
        name: 'Studio',
        tagline: 'Build real apps by describing them.',
        price: `$${studioPlan.price}`,
        per: '/ month',
        featured: false,
        badge: 'App builder',
        features: [
          `About ${studioPlan.tokens / studioPlan.tokensPerBuild} builds a month, from ${studioPlan.tokens / 1_000_000} million AI tokens`,
          `Up to ${studioPlan.dailyBuilds} builds a day`,
          'Change, publish and share every app',
          'Expert skills, Ask mode and full version history',
          'Take your code with you, or move to Lovable, v0 or Google AI Studio',
          'Cancel any time',
        ],
        cta: 'Get Studio',
        href: '/studio',
      }]
    : []),
  {
    name: 'Live Cohort',
    tagline: 'Six weeks of building with a guide and a group.',
    price: '$499',
    per: '/ Cohort',
    featured: true,
    badge: 'Limited seats',
    features: [
      'Everything in Free Learner',
      'Weekly live build & architecture reviews',
      'Capstone feedback and certificate of completion',
      'Small group of fellow builders',
      'Office hours with the instructor',
    ],
    cta: 'Reserve a Seat',
    href: '/contact?topic=Live%20Cohort',
  },
  {
    name: 'Teams & Programs',
    tagline: 'For companies, schools and workforce programs.',
    price: 'Custom',
    per: '',
    featured: false,
    badge: '',
    features: [
      'Workshops tailored to your team’s real work',
      'Role-based learning paths',
      'Capstone projects on your own use cases',
      'Progress reporting for program leads',
      ...(studioOn ? ['Studio seats for your group, with AI tokens for everyone'] : []),
    ],
    cta: 'Talk to Us',
    href: '/contact?topic=Teams%20%26%20Programs',
  },
];
