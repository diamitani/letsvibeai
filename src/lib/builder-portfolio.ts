import { makeSpec, type AgentSpec, type RunReceipt } from './agent-builder';

export type PortfolioEntry = { spec: AgentSpec; sample: string; receipt: RunReceipt; assessment: string };
const key = (uid: string) => `lv_portfolio_v1_${uid}`;
export function readPortfolio(uid: string): PortfolioEntry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(uid)) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((e): e is PortfolioEntry => Boolean(e && makeSpec(e.spec) && typeof e.sample === 'string' &&
      typeof e.assessment === 'string' && typeof e.receipt?.id === 'string' && typeof e.receipt?.model === 'string' &&
      typeof e.receipt?.at === 'string' && typeof e.receipt?.output === 'string')).slice(0, 6);
  } catch { return []; }
}
export function savePortfolio(uid: string, item: PortfolioEntry) {
  const items = [item, ...readPortfolio(uid).filter(e => e.receipt.id !== item.receipt.id)].slice(0, 6);
  localStorage.setItem(key(uid), JSON.stringify(items));
  return items;
}
export function removePortfolio(uid: string, id: string) {
  const items = readPortfolio(uid).filter(e => e.receipt.id !== id);
  localStorage.setItem(key(uid), JSON.stringify(items));
  return items;
}
