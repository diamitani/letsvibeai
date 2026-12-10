import tools from '@/data/tools.json';
import ossSnapshot from '@/data/open-source.json';

export type Tool = {
  id: string;
  name: string;
  url: string;
  category: string;
  summary: string;
  verified: boolean;
  checked: string;
};

export type Repo = {
  repo: string;
  url: string;
  description: string;
  stars: number;
  license: string | null;
  language: string | null;
  lastCommit: string;
};

export type RepoCategory = { id: string; label: string; blurb: string; repos: Repo[] };
export type OssData = { generated: string; categories: RepoCategory[]; live: boolean };

export const allTools = tools as Tool[];
export const toolsCheckedOn = allTools.reduce((d, t) => (t.checked > d ? t.checked : d), '');

export function toolCategories() {
  const counts = new Map<string, number>();
  for (const t of allTools) counts.set(t.category, (counts.get(t.category) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
}

const snapshot = ossSnapshot as unknown as Omit<OssData, 'live'>;

// Live numbers: when GITHUB_TOKEN is set on the server, refresh stars, license and last commit
// from GitHub (cached 6 hours by the page). Otherwise show the snapshot with its date.
export async function getOssData(): Promise<OssData> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { ...snapshot, live: false };
  try {
    const names = snapshot.categories.flatMap((c) => c.repos.map((r) => r.repo));
    const fields = names
      .map((full, i) => {
        const [owner, name] = full.split('/');
        return `r${i}: repository(owner:${JSON.stringify(owner)}, name:${JSON.stringify(name)}) { nameWithOwner stargazerCount licenseInfo { spdxId name } pushedAt defaultBranchRef { target { ... on Commit { committedDate } } } }`;
      })
      .join('\n');
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: `query { ${fields} }` }),
      next: { revalidate: 21600 },
    });
    if (!res.ok) return { ...snapshot, live: false };
    const json = await res.json();
    if (!json.data) return { ...snapshot, live: false };
    type GqlRepo = { stargazerCount: number; licenseInfo?: { spdxId?: string } | null; pushedAt?: string; defaultBranchRef?: { target?: { committedDate?: string } } | null };
    const byName = new Map<string, GqlRepo>();
    names.forEach((n, i) => json.data[`r${i}`] && byName.set(n, json.data[`r${i}`]));
    const categories = snapshot.categories.map((c) => ({
      ...c,
      repos: c.repos
        .map((r) => {
          const g = byName.get(r.repo);
          if (!g) return r;
          const spdx = g.licenseInfo?.spdxId;
          return {
            ...r,
            stars: g.stargazerCount,
            license: spdx && spdx !== 'NOASSERTION' ? spdx : null,
            lastCommit: g.defaultBranchRef?.target?.committedDate || g.pushedAt || r.lastCommit,
          };
        })
        .sort((a, b) => b.stars - a.stars),
    }));
    return { generated: new Date().toISOString().slice(0, 10), categories, live: true };
  } catch {
    return { ...snapshot, live: false };
  }
}

export function formatStars(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')}k`;
  return String(n);
}

export function monthsSince(iso: string, now = Date.now()) {
  return (now - new Date(iso).getTime()) / (1000 * 60 * 60 * 24 * 30.4);
}
