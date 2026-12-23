import { ToolsDirectory } from '@/components/resources/ToolsDirectory';
import { allTools, toolCategories, toolsCheckedOn } from '@/lib/resources';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'AI tools directory',
  description: `Search ${allTools.length} AI tools and go straight to each tool’s website.`,
  path: '/resources/tools',
});

export default function ToolsPage() {
  const categories = toolCategories();
  const checked = new Date(toolsCheckedOn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return (
    <div className="wrap py-10 sm:py-12">
      <p className="eyebrow text-signal">Resources</p>
      <h1 className="mt-3 text-display">AI tools directory</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Browse {allTools.length.toLocaleString()} AI tools by the job you need to do, from building an app to editing a video. Website snapshot: {checked}.
      </p>
      <p className="mt-3 text-sm"><a className="font-semibold text-signal underline" href="/resources/open-source">Browse the GitHub directory</a></p>
      <div className="mt-7">
        <ToolsDirectory tools={allTools} categories={categories} />
      </div>
      <p className="mt-12 max-w-2xl text-xs leading-5 text-muted">
        Some tools are left out because we couldn&rsquo;t confirm their website. Check prices and features on the tool&rsquo;s own site before you buy.
      </p>
      <p className="mt-3 max-w-2xl text-xs leading-5 text-muted">
        Discovery includes the <a className="underline" href="https://123ofnet.com/directory/">123ofnet AI tools directory</a> (<a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). We checked links on product sites, removed duplicates, and grouped the tools for this directory.
      </p>
    </div>
  );
}
