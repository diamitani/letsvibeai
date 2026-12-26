import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { getPublicBuilder } from '@/lib/studio-public';
import { pageMeta } from '@/lib/seo';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props) {
  const b = await getPublicBuilder((await params).handle);
  return pageMeta({ title: b ? `${b.name}'s portfolio` : 'Portfolio not found', description: b?.headline || 'Apps built in LetsVibeAI Studio.', path: `/b/${b?.handle || ''}`, noIndex: !b?.projects.length });
}

export default async function BuilderPage({ params }: Props) {
  const b = await getPublicBuilder((await params).handle);
  if (!b) notFound();
  return (
    <main className="wrap py-12 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="break-words text-display">{b.name}</h1>
        {b.headline && <p className="mt-3 text-lg text-muted">{b.headline}</p>}
        {b.bio && <p className="mt-5 whitespace-pre-wrap break-words leading-7">{b.bio}</p>}
        {b.link && <a href={b.link} target="_blank" rel="noopener noreferrer nofollow ugc" className="mt-4 inline-flex min-h-11 items-center gap-1.5 break-all font-semibold text-[#1D4ED8] hover:underline">{b.link.replace(/^https:\/\//, '').replace(/\/$/, '')} <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden /></a>}
      </header>
      <h2 className="mt-12 text-xl font-bold tracking-tight">Apps</h2>
      {b.projects.length ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {b.projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/p/${p.slug}`} className="card flex h-full flex-col p-6 transition hover:border-signal/40 hover:shadow-lift">
                <h3 className="break-words text-lg font-bold tracking-tight">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted">{p.description}</p>
                <p className="mt-4 text-xs text-muted">Published {new Date(p.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-muted">No published apps yet.</p>}
      <p className="mt-12 text-sm text-muted">Built in <Link href="/studio" className="font-semibold text-[#1D4ED8] hover:underline">LetsVibeAI Studio</Link>, where anyone can learn to build an app by describing it.</p>
    </main>
  );
}
