import Link from 'next/link';
import { allTools } from '@/lib/resources';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Resources',
  description: 'A searchable AI tools directory and the best open-source repos for building with AI.',
  path: '/resources',
});

export default function ResourcesPage() {
  return (
    <div className="wrap py-14 sm:py-16">
      <p className="eyebrow text-signal">Resources</p>
      <h1 className="mt-3 text-display">Find the right tool, fast</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">Two free directories. Search them, filter them, and click through to the source.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <Link href="/resources/tools" className="card block p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
          <p className="eyebrow text-signal">{allTools.length} tools</p>
          <h2 className="mt-2 text-xl font-bold tracking-tight">AI tools directory</h2>
          <p className="mt-2 text-muted">Search by the job you need done, from writing and design to video and automation.</p>
          <span className="mt-4 inline-block text-sm font-semibold text-signal">Browse tools</span>
        </Link>
        <Link href="/resources/open-source" className="card block p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
          <p className="eyebrow text-signal">Open source</p>
          <h2 className="mt-2 text-xl font-bold tracking-tight">Open-source AI repos</h2>
          <p className="mt-2 text-muted">The best repos by category, with stars, license and last commit from GitHub.</p>
          <span className="mt-4 inline-block text-sm font-semibold text-signal">Browse repos</span>
        </Link>
      </div>
    </div>
  );
}
