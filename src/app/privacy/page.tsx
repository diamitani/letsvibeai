import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Privacy',
  description: 'How LetsVibeAI handles analytics, cookies and account data.',
  path: '/privacy',
});

const sections = [
  {
    title: 'What we collect',
    body: 'We collect usage analytics: the pages you visit, where you came from, and interactions such as button clicks and video plays. Analytics tools use cookies or a random identifier to count visits; we do not use them to identify you personally. If you create an account, we store your name, email and course progress so your learning is saved across devices.',
  },
  {
    title: 'Analytics tools',
    body: 'We use Google Analytics (GA4), Microsoft Clarity, PostHog and Vercel Web Analytics to understand how the site is used and to improve the courses. Google Analytics, Clarity and PostHog set cookies; Vercel Web Analytics and our own first-party beacon are cookieless. Clarity records session interactions with sensitive content masked.',
  },
  {
    title: 'Event registrations and submissions',
    body: 'If you register for an event or submit a project, we store the details you give us: name, email, your experience level, what you want to build, any accessibility or dietary needs, your photo consent, and the project links and write-up you submit. We use them to run the event, to contact you about it and to feature projects you allow us to feature. Sponsors can contact you only if you opt in on the form. Registrations are visible only to LetsVibeAI organizers. Email us to see or delete your registration.',
  },
  {
    title: 'Studio apps and public pages',
    body: 'When you build in Studio we store your requests, each version of your app and how many builds you used. To build an app, your request and the app\u2019s code are sent through OpenRouter or Vercel AI Gateway to the company that runs the AI model. Full apps are built and run by v0, a Vercel service, which keeps the app\u2019s files and your requests. Some of those companies, especially for free models, keep what they receive and may use it to train their models, so never include passwords, personal details or anything confidential. Your projects are visible only to you until you publish. A published app and a public page can be seen by anyone with the link, and a published app can be copied by other members. What people type into a published app is saved only in their own browser, unless its maker asks to receive it. In that case we show the visitor exactly what will be sent and ask first. If they agree, we store it for the maker, who can read, download and delete it. To have something you sent removed, contact the maker or email us. If you joined with a group\u2019s access code, the person who runs the group sees how many people joined, started and published, and can open the apps you published. You can take an app offline, hide your page or delete a project at any time. To have v0\u2019s copy of a full app removed too, email us. If you buy the monthly plan, Stripe handles the payment. We send Stripe your email address and keep only your plan status and dates, never your card number.',
  },
  {
    title: 'What we never do',
    body: 'We never sell your data, share it with advertisers, or use it for anything beyond running and improving LetsVibeAI.',
  },
  {
    title: 'Your choices',
    body: 'You can block analytics cookies in your browser without losing access to any course content. To delete your account data, email us and we will remove it.',
  },
  {
    title: 'Contact',
    body: 'Questions about privacy: hello@letsvibeai.com.',
  },
];

export default function PrivacyPage() {
  return (
    <div className="wrap max-w-3xl py-16 sm:py-20">
      <p className="eyebrow text-signal">Legal</p>
      <h1 className="mt-3 text-display">Privacy</h1>
      <p className="mt-5 text-lg leading-7 text-muted">
        LetsVibeAI is a free learning platform. This page explains, in plain English, what we
        collect and why. Last updated December 2026.
      </p>
      <div className="mt-12 space-y-8">
        {sections.map((s) => (
          <div key={s.title}>
            <h2 className="text-xl font-bold tracking-tight">{s.title}</h2>
            <p className="mt-2 leading-7 text-muted">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
