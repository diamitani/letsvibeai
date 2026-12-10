import tools from '@/data/tools.json';
import ossSnapshot from '@/data/open-source.json';

export type Tool = {
  id: string;
  name: string;
  url: string;
  category: string;
  summary?: string;
};

export type LicenseStatus = 'open-source' | 'source-available' | 'unverified';
export type Repo = {
  repo: string;
  url: string;
  description: string;
  stars: number;
  license: string | null;
  licenseStatus: LicenseStatus;
  licenseUrl?: string;
  language: string | null;
  lastCommit: string | null;
};

export type RepoCategory = { id: string; label: string; blurb: string; repos: Repo[] };
export type OssData = { generated: string; categories: RepoCategory[] };
export const allTools = tools.entries as Tool[];
export const toolsCheckedOn = tools.checked;
export const ossData = ossSnapshot as OssData;

export function toolCategories() {
  const counts = new Map<string, number>();
  for (const t of allTools) counts.set(t.category, (counts.get(t.category) || 0) + 1);
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, count]) => ({ name, count }));
}

export function formatStars(n: number) {
  return n.toLocaleString('en-US');
}
