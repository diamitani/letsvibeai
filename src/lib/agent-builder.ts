export const MODEL = 'openrouter/free';
export const PROJECT_SCOPES = ['directory', 'portfolio', 'storefront', 'marketplace'] as const;
export type ProjectScope = typeof PROJECT_SCOPES[number];
// Retain the old IDs so a learner can still open their saved runs.
export const SCOPES = [...PROJECT_SCOPES, 'study', 'planning', 'writing', 'organization'] as const;
export type Scope = typeof SCOPES[number];
export type AgentSpec = { scope: Scope; name: string; goal: string; audience: string; method: string; success: string };
export type RunReceipt = { id: string; model: string; at: string; output: string };

export function makeSpec(fields: unknown): AgentSpec | null {
  if (!fields || typeof fields !== 'object') return null;
  const v = fields as Record<string, unknown>;
  if (!SCOPES.includes(v.scope as Scope)) return null;
  const keys = { name: 80, goal: 1500, audience: 180, method: 800, success: 450 } as const;
  const out = { scope: v.scope } as AgentSpec;
  for (const key of Object.keys(keys) as (keyof typeof keys)[]) {
    const text = typeof v[key] === 'string' ? v[key].trim() : '';
    if (!text || text.length > keys[key]) return null;
    out[key] = text;
  }
  return out;
}

export function portfolioText(spec: AgentSpec, sample: string, receipt: RunReceipt, assessment: string) {
  return [spec.name, '', 'PROJECT GOAL', spec.goal, `For: ${spec.audience}`, '', 'HOW I BUILT IT', spec.method,
    'Stack: LetsVibeAI Lab, OpenRouter free-model router, one bounded text run (no external tools).', '',
    'HOW I JUDGED IT', `Success criterion: ${spec.success}`, `My assessment: ${assessment.trim()}`, '',
    'TEST', sample, '', 'OBSERVED OUTPUT', receipt.output, '', `Run: ${receipt.id} | Model: ${receipt.model} | ${receipt.at}`].join('\n');
}
