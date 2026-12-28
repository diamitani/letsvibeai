// Run with: node --test tests/studio-server.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

function load(env, fetch) {
  const js = ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/studio-server.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'process', 'fetch', js)(mod, mod.exports, { env }, fetch);
  return mod.exports;
}
const stream = (...chunks) => async () => new Response(chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join(''));
const say = (content) => ({ choices: [{ delta: { content } }] });
const run = (S) => S.askModel('k', [{ role: 'user', content: 'hi' }], () => {}, undefined);
const noHeaders = { headers: { get: () => null } };

test('free tries use free models first, then the cheap paid one', async () => {
  let sent;
  const S = load({ OPENROUTER_API_KEY: 'or', AI_GATEWAY_API_KEY: 'gw' }, async (url, init) => { sent = { url, ...JSON.parse(init.body) }; return stream(say('a'), say('b'))(); });
  assert.equal(S.modelKey(noHeaders), 'or');
  assert.equal(await run(S), 'ab');
  assert.equal(sent.url, 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(sent.models.length, 3);
  assert.ok(sent.models.slice(0, 2).every((m) => m.endsWith(':free')), 'free models are tried first');
  assert.equal(sent.models[2], 'anthropic/claude-haiku-5.5');
  assert.equal(sent.model, undefined);
  assert.ok(sent.models.every((m) => !m.startsWith('nvidia/')), 'trial-only models are not a live default');
});

test('without it, AI Gateway is used as before', async () => {
  let sent;
  const S = load({ AI_GATEWAY_API_KEY: 'gw' }, async (url, init) => { sent = { url, ...JSON.parse(init.body) }; return stream(say('ok'))(); });
  assert.equal(S.modelKey(noHeaders), 'gw');
  await run(S);
  assert.equal(sent.url, 'https://ai-gateway.vercel.sh/v1/chat/completions');
  assert.equal(sent.model, 'anthropic/claude-haiku-5.5');
  assert.equal(sent.provider, undefined);
});

test('the daily free limit is told apart from a busy minute', async () => {
  const kind = async (reply) => run(load({ OPENROUTER_API_KEY: 'or' }, reply)).then(() => 'none', (e) => e.kind);
  const http = (status, message) => async () => new Response(JSON.stringify({ error: { message } }), { status });
  assert.equal(await kind(http(429, 'Rate limit exceeded: free-models-per-day.')), 'daily');
  assert.equal(await kind(http(429, 'Rate limit exceeded: free-models-per-min.')), 'busy');
  assert.equal(await kind(http(402, 'Insufficient credits')), 'credit');
  assert.equal(await kind(stream(say('half'), { error: { code: 429, message: 'Rate limit exceeded' } })), 'busy');
  assert.equal(await kind(http(404, 'No endpoints found matching your data policy')), 'failed');
});

test('members get the paid model and every call is counted', async () => {
  let sent;
  const counted = [];
  const reply = stream(say('done'), { choices: [], usage: { total_tokens: 1234 } });
  const S = load({ OPENROUTER_API_KEY: 'or' }, async (url, init) => { sent = JSON.parse(init.body); return reply(); });
  await S.askModel('or', [{ role: 'user', content: 'hi' }], () => {}, undefined, { paid: true, onTokens: (n) => counted.push(n) });
  assert.deepEqual(sent.models, ['anthropic/claude-haiku-5.5']);
  assert.deepEqual(counted, [1234]);
});

test('a reply that is cut off is still counted', async () => {
  const counted = [];
  const reply = stream(say('x'.repeat(400)), { error: { code: 502, message: 'provider dropped' } });
  const S = load({ OPENROUTER_API_KEY: 'or' }, reply);
  await assert.rejects(S.askModel('or', [{ role: 'user', content: 'y'.repeat(400) }], () => {}, undefined, { paid: true, onTokens: (n) => counted.push(n) }));
  assert.deepEqual(counted, [200]);
});
