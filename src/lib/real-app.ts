// Real apps: React projects built and run by v0. Pure functions, no imports, so tests can load this file directly.
//
// A Studio version normally holds the app's HTML. For a real app it holds a short stand-in page with a
// pointer to the v0 chat that has the project. The pointer proves nothing by itself: anyone can write one
// into their own version, so the server checks with v0 who a chat belongs to before using it.

export interface Pointer {
  chat: string;
  /** The v0 message that made this version, so the project can go back to it. */
  message: string;
}
const ID = /^[A-Za-z0-9_-]{4,80}$/;

export function pointerPage({ chat, message }: Pointer): string {
  return `<!DOCTYPE html><!--lv-real ${chat} ${message}--><html lang="en"><head><meta charset="utf-8"><title>Full app</title></head><body style="font:16px system-ui;padding:2rem"><p>This is a full app. Open it in LetsVibeAI Studio to run it.</p></body></html>`;
}
export function readPointer(html: string): Pointer | null {
  const m = html.match(/^<!DOCTYPE html><!--lv-real (\S+) (\S+)-->/);
  return m && ID.test(m[1]) && ID.test(m[2]) ? { chat: m[1], message: m[2] } : null;
}

/** One line in the list people watch while the app is built. */
export type Step =
  | { kind: 'say'; text: string }
  | { kind: 'did'; verb: string; items: string[] };

type Part = { type?: string; text?: string; path?: string; paths?: string[]; operation?: string; query?: string; command?: string; name?: string; toolDisplayName?: string | null; summary?: string };

const EDIT: Record<string, string> = { create: 'Wrote', update: 'Changed', patch: 'Changed', delete: 'Removed', rename: 'Renamed' };

/** Turn v0's work so far into plain steps. The same kind of work in a row becomes one step. */
export function describeParts(parts: unknown): { steps: Step[]; thinking: string } {
  const steps: Step[] = [];
  let thinking = '';
  const did = (verb: string, items: string[]) => {
    const last = steps[steps.length - 1];
    const names = items.filter(Boolean).map((i) => i.slice(0, 120));
    if (last?.kind === 'did' && last.verb === verb) { for (const n of names) if (!last.items.includes(n)) last.items.push(n); }
    else steps.push({ kind: 'did', verb, items: [...new Set(names)] });
  };
  for (const p of (Array.isArray(parts) ? parts : []) as (Part | null)[]) {
    if (!p) continue;
    thinking = '';
    if (p.type === 'text') { if (p.text?.trim()) steps.push({ kind: 'say', text: p.text.trim().slice(0, 1500) }); }
    else if (p.type === 'thinking') thinking = (p.text || '').slice(-600);
    else if (p.type === 'file-edit') did(EDIT[p.operation || ''] || 'Changed', [p.path || '']);
    else if (p.type === 'file-read') did('Read', p.paths || []);
    else if (p.type === 'search') did('Looked up', [p.query || '']);
    else if (p.type === 'bash') did('Ran', [p.command || '']);
    else if (p.type === 'tool-call') did('Used', [p.toolDisplayName || p.name || '']);
    else if (p.type === 'agent-action' && p.summary) did('Did', [p.summary]);
  }
  return { steps: steps.slice(-60), thinking };
}

/** The last thing v0 said, without markdown marks. By default short enough to save as the version's summary. */
export function closingWords(parts: unknown, max = 600): string {
  const said = describeParts(parts).steps.filter((s) => s.kind === 'say');
  const last = said[said.length - 1];
  return last?.kind === 'say' ? last.text.replace(/```[\s\S]*?```/g, '').replace(/[*_`#]+/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '';
}
/** Did this turn write any part of the app? */
export const wroteFiles = (parts: unknown) => Array.isArray(parts) && parts.some((p) => p?.type === 'file-edit');
