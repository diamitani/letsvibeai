import { ToolsDirectory } from '@/components/resources/ToolsDirectory';
import { allTools, toolCategories, toolsCheckedOn } from '@/lib/resources';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'AI tools directory',
  description: `Search ${allTools.length} AI tools by what you want to do. Every link was checked before it was listed.`,
  path: '/resources/tools',
});

export default function ToolsPage() {
  const categories = toolCategories();
  return (
    <div className="wrap py-14 sm:py-16">
      <p className="eyebrow text-signal">Resources</p>
      <h1 className="mt-3 text-display">AI tools directory</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Search {allTools.length} AI tools by the job you need done. Every link was checked on {toolsCheckedOn} and dead ones were removed.
      </p>
      <div className="mt-8">
        <ToolsDirectory tools={allTools} categories={categories} />
      </div>
      <p className="mt-12 max-w-2xl text-xs leading-5 text-muted">
        Descriptions come from each tool&rsquo;s listing and may be out of date. Prices and features change, so confirm on the tool&rsquo;s own site before you buy.
        Some sites block automatic checks and could not be confirmed. They answered the request, so they are listed.
      </p>
    </div>
  );
}
