import { OpenSourceList } from '@/components/resources/OpenSourceList';
import { ossData } from '@/lib/resources';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'AI repos on GitHub',
  description: 'Browse open-source AI repos by category and compare GitHub stars, license terms and last commit.',
  path: '/resources/open-source',
});

export default function OpenSourcePage() {
  return (
    <div className="wrap py-14 sm:py-16">
      <p className="eyebrow text-signal">Resources</p>
      <h1 className="mt-3 text-display">AI repos on GitHub</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        The repos worth knowing, grouped by what you are building. Check the license before you ship with one, and the last commit before you depend on it.
      </p>
      <div className="mt-8">
        <OpenSourceList categories={ossData.categories} asOf={ossData.generated} />
      </div>
      <p className="mt-12 max-w-2xl text-xs leading-5 text-muted">
        Counts and commit dates are a dated GitHub snapshot. A visible repo isn&rsquo;t necessarily open source. Read the license before you use it.
      </p>
    </div>
  );
}
