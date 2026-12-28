import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMeta } from '@/lib/seo';
import { site, studioOn } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Publishing rules',
  description: 'What you can publish from LetsVibeAI Studio, how to report an app, and what happens after a report.',
  path: '/studio/rules',
  noIndex: !studioOn,
});

const report = `mailto:${site.email}?subject=${encodeURIComponent('Report an app')}`;

const sections: { title: string; body?: string; list?: string[] }[] = [
  {
    title: 'Do publish',
    body: 'Practice projects, tools you use yourself, games, portfolios, and pages for a real business you run or have permission to represent. It does not have to be finished or perfect.',
  },
  {
    title: 'Do not publish',
    list: [
      'Copies of a real company\u2019s sign-in, payment or support page, or anything that pretends to be a person or organization you do not represent.',
      'Apps that ask for passwords, card numbers, bank details, government IDs or medical records.',
      'Someone\u2019s private details, or photos of them, without their permission.',
      'Sexual content, hate, threats, harassment, or anything that encourages people to hurt themselves or others.',
      'Scams, malware, fake reviews, or made-up customers and results presented as real.',
      'Work you copied from someone else without permission. Using AI is fine. Copying another person\u2019s design, text or brand is not.',
    ],
  },
  {
    title: 'Before you publish',
    list: [
      'Read the app as a stranger would. Remove names, phone numbers, addresses and keys you would not put on a poster.',
      'Label sample data as sample data.',
      'If the app gives health, money or legal information, say it is general information and not professional advice.',
      'If your app sends you what visitors type, ask only for what you need, say why, and delete it when someone asks.',
      'Remember that anyone with the link can use the app, and other members can copy it to make their own version.',
    ],
  },
  {
    title: 'What happens after a report',
    list: [
      'A LetsVibeAI organizer opens the app and checks it against these rules.',
      'If it breaks them, we take it down. The public link stops working right away. The maker keeps the private project and sees that it was taken down.',
      'For serious or repeated problems, we may close the maker\u2019s access to Studio.',
      'If you made the app and think we got it wrong, email us and a person will look again.',
    ],
  },
];

export default function PublishingRulesPage() {
  if (!studioOn) notFound();
  return (
    <main className="wrap max-w-3xl py-14 sm:py-20">
      <h1 className="text-display">Publishing rules</h1>
      <p className="mt-5 text-lg leading-7 text-muted">
        A published app has a public link, so strangers will open it. These rules keep it safe for them and fair to other people. Publishing means you agree to them.
      </p>
      <div className="mt-10 space-y-9">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl font-bold tracking-tight">{s.title}</h2>
            {s.body && <p className="mt-2 leading-7 text-muted">{s.body}</p>}
            {s.list && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted marker:text-growth">
                {s.list.map((x) => <li key={x}>{x}</li>)}
              </ul>
            )}
          </section>
        ))}
        <section className="card p-6">
          <h2 className="text-xl font-bold tracking-tight">Report an app</h2>
          <p className="mt-2 leading-7 text-muted">
            Use the Report link at the top of the app, or email <a href={report} className="font-semibold text-[#1D4ED8] underline">{site.email}</a> with the app&rsquo;s link and what is wrong. If someone is in immediate danger, contact your local emergency services first.
          </p>
        </section>
      </div>
      <p className="mt-12 text-sm text-muted">Last updated December 2026. <Link href="/studio" className="font-semibold text-[#1D4ED8] underline">Back to Studio</Link></p>
    </main>
  );
}
