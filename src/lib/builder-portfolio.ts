import { makeSpec, PROJECT_SCOPES, type AgentSpec, type ProjectScope, type RunReceipt } from './agent-builder';

export type PortfolioEntry = { spec: AgentSpec; sample: string; receipt: RunReceipt; assessment: string };
export type ProjectEntry = { kind:'project'; id:string; scope:ProjectScope; name:string; what:string; how:string; tools:string; evidence:string; url:string; at:string };
export type SavedEntry = PortfolioEntry | ProjectEntry;
const MAX_ENTRIES = 24;
const key = (uid: string) => `lv_portfolio_v1_${uid}`;
export const entryId = (e:SavedEntry) => 'kind' in e ? e.id : e.receipt.id;

export function projectUrl(input:string) {
  if (!input.trim()) return '';
  try {
    const url = new URL(input.trim());
    return url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 600 ? url.href : null;
  } catch { return null; }
}

function isProject(e:unknown): e is ProjectEntry {
  if (!e || typeof e !== 'object') return false;
  const v = e as Partial<ProjectEntry>;
  return v.kind==='project' && typeof v.id==='string' && PROJECT_SCOPES.includes(v.scope as ProjectScope) &&
    typeof v.name==='string' && typeof v.what==='string' && typeof v.how==='string' && typeof v.tools==='string' &&
    typeof v.evidence==='string' && typeof v.at==='string' && typeof v.url==='string' && projectUrl(v.url)!==null;
}
export function readPortfolio(uid: string): SavedEntry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(uid)) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((e): e is SavedEntry => isProject(e) || Boolean(e && e.kind===undefined && makeSpec(e.spec) && typeof e.sample === 'string' &&
      typeof e.assessment === 'string' && typeof e.receipt?.id === 'string' && typeof e.receipt?.model === 'string' &&
      typeof e.receipt?.at === 'string' && typeof e.receipt?.output === 'string'));
  } catch { return []; }
}
export function savePortfolio(uid: string, item: SavedEntry) {
  const prior = readPortfolio(uid).filter(e => entryId(e) !== entryId(item));
  if (prior.length >= MAX_ENTRIES) throw new Error('portfolio_full');
  const items = [item, ...prior];
  localStorage.setItem(key(uid), JSON.stringify(items));
  return items;
}
export function removePortfolio(uid: string, id: string) {
  const items = readPortfolio(uid).filter(e => entryId(e) !== id);
  localStorage.setItem(key(uid), JSON.stringify(items));
  return items;
}
