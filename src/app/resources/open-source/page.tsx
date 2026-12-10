import { OpenSourceList } from '@/components/resources/OpenSourceList';
import { getOssData } from '@/lib/resources';
import { pageMeta } from '@/lib/seo';

export const revalidate = 21600;

export const metadata = pageMeta({
  title: 'Open-source AI repos',
  description: 'The best open-source repos for building with AI, grouped by what you are building. Stars, license and last commit come straight from GitHub.',
  path: '/resources/open-source',
});

export default async function OpenSourcePage() {
  const data = await getOssData();
  return (
    <div className="wrap py-14 sm:py-16">
      <p className="eyebrow text-signal">Resources</p>
      <h1 className="mt-3 text-display">Open-source AI repos</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        The repos worth knowing, grouped by what you are building. Check the license before you ship with one, and the last commit before you depend on it.
      </p>
      <div className="mt-8">
        <OpenSourceList categories={data.categories} asOf={data.generated} live={data.live} />
      </div>
      <p className="mt-12 max-w-2xl text-xs leading-5 text-muted">
        Star counts, license and last commit are read from GitHub. Where GitHub shows no standard license, the repo uses its own terms, so read it before you use it commercially.
        We only list repos that are not archived.
      </p>
    </div>
  );
}
