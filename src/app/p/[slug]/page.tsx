import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicApp } from '@/components/studio/PublicApp';
import { getPublicApp } from '@/lib/studio-public';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import { RemixButton } from './remix';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const app = await getPublicApp(slug);
  // Not indexed: these are pages made by members, not by LetsVibeAI.
  return pageMeta({ title: app?.title || 'App not found', description: app?.description || 'An app built in LetsVibeAI Studio.', path: `/p/${slug}`, noIndex: true });
}

export default async function PublishedAppPage({ params }: Props) {
  const { slug } = await params;
  const app = await getPublicApp(slug);
  if (!app) notFound();
  return (
    <main>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-white px-4 py-2.5">
        <div className="min-w-0 flex-1 basis-60">
          <h1 className="truncate font-bold tracking-tight">{app.title}</h1>
          <p className="text-xs text-muted">
            Made by {app.builder ? <Link href={`/b/${app.builder.handle}`} className="font-semibold text-[#1D4ED8] hover:underline">{app.builder.name}</Link> : 'a LetsVibeAI member'}. Never enter passwords or card details here.
          </p>
        </div>
        <Link href="/studio/rules" className="text-sm font-semibold text-muted hover:text-ink">Rules</Link>
        <a href={`mailto:${site.email}?subject=${encodeURIComponent(`Report app: ${slug}`)}`} className="text-sm font-semibold text-muted hover:text-ink">Report</a>
        <RemixButton title={app.title} html={app.html} />
      </div>
      <PublicApp slug={slug} title={app.title} html={app.html} maker={app.builder?.name || 'the maker of this app'} collects={app.collects === true} />
    </main>
  );
}
