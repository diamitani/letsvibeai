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
const run = (S) => S.askModel('k', [{ role: 'user', content: 'hi' }], () => {}, undefined, { retryWait: 0 });
const noHeaders = { headers: { get: () => null } };

test('free tries only ever use free models', async () => {
  let sent;
  const S = load({ OPENROUTER_API_KEY: 'or', AI_GATEWAY_API_KEY: 'gw' }, async (url, init) => { sent = { url, ...JSON.parse(init.body) }; return stream(say('a'), say('b'))(); });
  assert.equal(S.modelKey(noHeaders), 'or');
  assert.equal(await run(S), 'ab');
  assert.equal(sent.url, 'https://openrouter.ai/api/v1/chat/completions');
  assert.ok(sent.models.length && sent.models.every((m) => m.endsWith(':free')), 'a free try never costs money');
  assert.deepEqual(sent.reasoning, { enabled: false });
  assert.equal(sent.model, undefined);
  assert.ok(sent.models.every((m) => !m.startsWith('nvidia/')), 'trial-only models are not a live default');
  assert.equal(S.wantsWholeApp(false), true);
  assert.equal(S.wantsWholeApp(true), false);
});

test('thinking is only switched off for models that allow it', async () => {
  let sent;
  const S = load({ OPENROUTER_API_KEY: 'or', OPENROUTER_MODELS: 'particle-ai/particle-1:free, z-ai/glm-5.3:free' }, async (url, init) => { sent = JSON.parse(init.body); return stream(say('a'))(); });
  await run(S);
  assert.equal(sent.models.length, 2);
  assert.deepEqual(sent.reasoning, { effort: 'low' });
});

test('a busy free model is asked again, a busy paid one is not', async () => {
  const busy = () => new Response('{"error":{"message":"temporarily rate-limited upstream"}}', { status: 429 });
  const go = async (paid, fails) => {
    let calls = 0;
    const S = load({ OPENROUTER_API_KEY: 'or' }, async () => (++calls <= fails ? busy() : stream(say('ok'))()));
    const out = await S.askModel('or', [{ role: 'user', content: 'hi' }], () => {}, undefined, { paid, retryWait: 0 }).catch((e) => e.kind);
    return [out, calls];
  };
  assert.deepEqual(await go(false, 3), ['ok', 4]);
  assert.deepEqual(await go(false, 99), ['busy', 12]);
  assert.deepEqual(await go(true, 99), ['busy', 1]);
});

test('members get the free model when paid credit runs out', async () => {
  const asked = [];
  const S = load({ OPENROUTER_API_KEY: 'or' }, async (url, init) => {
    const { models } = JSON.parse(init.body);
    asked.push(models[0]);
    return models[0].endsWith(':free') ? stream(say('ok'))() : new Response('Insufficient credits', { status: 402 });
  });
  assert.equal(await S.askModel('or', [{ role: 'user', content: 'hi' }], () => {}, undefined, { paid: true }), 'ok');
  assert.deepEqual(asked, ['anthropic/claude-haiku-5.5', 'particle-ai/particle-1:free']);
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

test('thinking and waiting are passed on, and thinking is never mixed into the reply', async () => {
  const thoughts = [];
  let waits = 0, calls = 0;
  const S = load({ OPENROUTER_API_KEY: 'or' }, async () => (calls++ ? stream({ choices: [{ delta: { reasoning: 'hm ' } }] }, { choices: [{ delta: { reasoning: 'ok' } }] }, say('done'))() : new Response('{}', { status: 503 })));
  const out = await S.askModel('or', [{ role: 'user', content: 'hi' }], () => {}, undefined, { retryWait: 0, onThought: (t) => thoughts.push(t), onWait: () => { waits++; } });
  assert.equal(out, 'done');
  assert.deepEqual(thoughts, ['hm ', 'hm ok']);
  assert.equal(waits, 1);
});
