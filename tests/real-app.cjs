// Run with: node --test tests/real-app.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

function load(file, env = {}, fetch, mods = {}) {
  const js = ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/${file}.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'process', 'fetch', 'require', js)(mod, mod.exports, { env }, fetch, (n) => mods[n] || require(n));
  return mod.exports;
}
const R = load('real-app');
const studio = load('studio-server');
const server = (fetch, env = {}) => load('v0-server', { V0_API_KEY: 'key', ...env }, fetch, { './studio-server': studio });
const sse = (...events) => new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(''));
const chat = { object: 'chat', id: 'chat_1', title: 'Log' };
const grow = (delta) => ({ object: 'message.parts.chunk', id: 'msg_1', delta });
const usage = { object: 'message.usage', id: 'msg_1', usage: { creditsCost: { total: 0.04 }, tokens: {} } };
const ask = (S, extra = {}) => S.askV0({ text: 'Build', user: 'u1', paid: false, ...extra }, () => {}, AbortSignal.timeout(20000));

test('a pointer survives saving, and nothing else counts as one', () => {
  const p = { chat: 'chat_1', message: 'msg_1' };
  assert.deepEqual(R.readPointer(R.pointerPage(p)), p);
  assert.equal(R.readPointer('<!DOCTYPE html><html><!--lv-real chat_1 msg_1--></html>'), null);
  assert.equal(R.readPointer('<!DOCTYPE html><!--lv-real ../x msg_1-->'), null);
});

test('work is described in plain steps', () => {
  const { steps, thinking } = R.describeParts([{ type: 'text', text: 'I will make a list.' }, { type: 'file-edit', operation: 'create', path: 'a.tsx' }, { type: 'file-edit', operation: 'create', path: 'b.tsx' }, null, { type: 'thinking', text: 'Hm' }]);
  assert.deepEqual(steps, [{ kind: 'say', text: 'I will make a list.' }, { kind: 'did', verb: 'Wrote', items: ['a.tsx', 'b.tsx'] }]);
  assert.equal(thinking, 'Hm');
  assert.equal(R.closingWords([{ type: 'text', text: '**Done.** Try `it`.' }]), 'Done. Try it.');
});

test('a build is put together from the stream and billed by cost', async () => {
  let sent;
  const S = server(async (url, init) => { sent = { url, ...JSON.parse(init.body) }; return sse(chat, grow({ _t: 'a', 0: [{ type: 'text', text: 'He' }] }), grow([[0, 'text', 'llo'], 9, 9]), grow({ _t: 'a', 1: [{ type: 'file-edit', operation: 'create', path: 'app/page.tsx' }] }), usage); });
  const r = await ask(S);
  assert.equal(sent.url, 'https://api.v0.dev/v2/chats/stream');
  assert.equal(sent.modelConfiguration.modelId, 'v0-mini');
  assert.equal(sent.privacy, 'private');
  assert.deepEqual(sent.metadata, { lv_user: 'u1' });
  assert.equal(r.parts[0].text, 'Hello');
  assert.ok(R.wroteFiles(r.parts));
  assert.deepEqual([r.chat, r.message, r.tokens], ['chat_1', 'msg_1', 20000]);
});

test('a dropped connection waits for v0 and never starts a second build', async () => {
  const calls = [];
  const S = server(async (url, init) => { calls.push(init.method || 'GET'); return init.method === 'POST' ? sse(chat, grow({ _t: 'a', 0: [{ type: 'text', text: 'x' }] })) : Response.json({ finishReason: 'stop', parts: [{ type: 'text', text: 'done' }], usage: { tokens: { input: 5, output: 5, cacheRead: 100 } } }); });
  const r = await ask(S);
  assert.deepEqual(calls, ['POST', 'GET']);
  assert.equal(r.parts[0].text, 'done');
  assert.equal(r.tokens, 20);
});

test('failures are asked once and named', async () => {
  for (const [status, kind] of [[402, 'credit'], [429, 'busy'], [500, 'failed']]) {
    let n = 0;
    const S = server(async () => { n++; return new Response('{}', { status }); });
    assert.equal(await ask(S).catch((e) => e.kind), kind);
    assert.equal(n, 1);
  }
});

test('only the person who made a chat can use it', async () => {
  const S = server(async () => Response.json({ metadata: { lv_user: 'u1' } }));
  await S.ownChat('chat_1', 'u1');
  await assert.rejects(S.ownChat('chat_1', 'u2'));
  await assert.rejects(server(async () => Response.json({})).ownChat('chat_1', undefined + ''));
});

test('a preview pass opens one app, for a while, and cannot be changed', () => {
  const S = server();
  const pass = S.makePass('chat_1', 0);
  assert.equal(S.readPass(pass, 1000), 'chat_1');
  assert.equal(S.readPass(pass, 5 * 3600_000), null);
  assert.equal(S.readPass(pass.replace('chat_1', 'chat_2'), 1000), null);
  assert.equal(S.readPass('x', 1000), null);
  assert.equal(server(undefined, { V0_API_KEY: 'other' }).readPass(pass, 1000), null);
});
