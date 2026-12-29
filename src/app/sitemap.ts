import type { MetadataRoute } from 'next';
import { catalog } from '@/lib/catalog';
import { getPosts } from '@/lib/blog';
import { getNewsArticles } from '@/lib/news';
import { getLibraryItems } from '@/lib/library';
import { events } from '@/lib/events';
import { studioOn } from '@/lib/site';
import { siteUrl } from '@/lib/utils';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ['/', '/paths', '/plan', '/lab', '/portfolio', '/courses', '/news', '/news/sources', '/videos', '/library', '/resources', '/resources/tools', '/resources/open-source', '/blog', '/workshops', '/events', '/events/code-of-conduct', '/sponsors', '/pricing', '/about', '/contact', '/privacy', '/enterprise', ...(studioOn ? ['/studio', '/studio/rules'] : [])];
  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === '/news' || path === '/news/sources' ? 'daily' : path === '/blog' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
  for (const c of catalog) {
    entries.push({ url: `${siteUrl}/courses/${c.slug}`, changeFrequency: 'monthly', priority: 0.8 });
    for (const l of c.lessons) {
      entries.push({ url: `${siteUrl}/courses/${c.slug}/${l.slug}`, changeFrequency: 'monthly', priority: 0.6 });
    }
  }
  for (const e of events) {
    entries.push({ url: `${siteUrl}/events/${e.slug}`, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const p of getPosts()) {
    entries.push({ url: `${siteUrl}/blog/${p.slug}`, changeFrequency: 'yearly', priority: 0.5 });
  }
  for (const a of getNewsArticles()) {
    entries.push({ url: `${siteUrl}/news/${a.slug}`, lastModified: a.date, changeFrequency: 'monthly', priority: 0.6 });
  }
  for (const item of getLibraryItems()) {
    entries.push({ url: `${siteUrl}/library/${item.kind}/${item.slug}`, changeFrequency: 'monthly', priority: 0.5 });
  }
  return entries;
}
