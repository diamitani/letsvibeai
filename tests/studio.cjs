// Run with: node --test tests/studio.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

const source = ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/studio.ts`, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = { exports: {} };
new Function('module', 'exports', source)(mod, mod.exports);
const S = mod.exports;
const page = '<!DOCTYPE html>\n<html><head><title>A</title></head><body><h1>Hello</h1><p>one</p><p>one</p></body></html>';

test('reads a complete app', () => {
  const r = S.readReply(`<summary>Built it.</summary><name>My App</name><app>${page}</app>`);
  assert.deepEqual([r.ok, r.name, r.summary, r.edited, r.html], [true, 'My App', 'Built it.', false, page]);
  assert.equal(S.readReply('<app>```html\n' + page + '\n```</app>').html, page, 'strips stray code fences');
});

test('refuses to save an unfinished app', () => {
  assert.equal(S.readReply('<summary>x</summary><app><!DOCTYPE html><html><body>cut').reason, 'truncated');
  assert.equal(S.readReply('<edit><find>a</find><replace>b</replace></edit><edit><find>c', 'abc').reason, 'edit_failed', 'half an edit: Studio asks for the whole app instead');
});

test('applies edits exactly, or not at all', () => {
  const edit = (f, r) => `<edit><find>${f}</find><replace>${r}</replace></edit>`;
  const ok = S.readReply(`<summary>s</summary>${edit('<h1>Hello</h1>', "<h1>$& it's $1</h1>")}`, page);
  assert.ok(ok.ok && ok.edited && ok.html.includes("<h1>$& it's $1</h1>"), 'dollar signs are kept as typed');
  assert.equal(S.readReply(edit('<p>one</p>', 'x'), page).reason, 'edit_failed', 'ambiguous match');
  assert.equal(S.readReply(edit('missing', 'x'), page).reason, 'edit_failed');
  assert.ok(S.readReply(edit('<h1>Hello</h1>', ''), page).ok, 'an edit can delete');
});

test('a summary with no app is a polite no', () => {
  assert.equal(S.readReply('<summary>I cannot build that.</summary>').reason, 'declined');
  assert.equal(S.readReply('hello').reason, 'empty');
});

test('the policy and bridge come before anything in the app', () => {
  for (const html of [page, '<p>x</p>', '<script>0</script><head></head>', '<!-- <head> --><html><head></head></html>', '\n<!doctype HTML>\n<HTML lang="en"><HEAD></HEAD></HTML>']) {
    assert.ok(S.sandboxDocument(html).startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"'));
  }
  assert.equal(S.sandboxDocument(page).match(/<!doctype/gi).length, 1);
});

test('saved app data cannot break out of the bridge script', () => {
  const doc = S.sandboxDocument(page, { note: '</script><script>alert(1)</script>' });
  assert.ok(!doc.includes('</script><script>alert(1)'));
});

test('only small flat text is accepted as app storage', () => {
  assert.deepEqual(S.cleanStorage({ a: '1' }), { a: '1' });
  for (const bad of [null, 'x', [], { a: 1 }, { a: { b: '1' } }, { a: 'x'.repeat(S.MAX_APP_STORAGE + 1) }]) assert.equal(S.cleanStorage(bad), null);
});

test('messages carry the current file, history and error', () => {
  const [sys, user] = S.buildMessages({ message: 'Make it blue', html: page, history: [{ prompt: 'p1', summary: 's1' }], error: 'x is not defined' });
  assert.equal(sys.role, 'system');
  for (const t of ['Make it blue', page, 'p1', 'x is not defined']) assert.ok(user.content.includes(t));
});

test('skills are looked up by id, capped, and never taken from the caller', () => {
  assert.equal(new Set(S.skills.map((s) => s.id)).size, S.skills.length);
  assert.deepEqual(S.pickSkills(['phone', 'nope', { instruction: 'x' }]).map((s) => s.id), ['phone']);
  assert.equal(S.pickSkills(S.skills.map((s) => s.id)).length, S.MAX_SKILLS);
  assert.deepEqual(S.pickSkills('phone'), []);
  const user = S.buildMessages({ message: 'm', skills: S.pickSkills(['phone']) })[1].content;
  assert.ok(user.includes('360px'));
});

test('ask mode uses the teacher prompt', () => {
  const [sys, user] = S.buildMessages({ message: 'why?', html: page, ask: true });
  assert.equal(sys.content, S.ASK_PROMPT);
  assert.ok(user.content.includes('QUESTION:\nwhy?'));
});

test('starters and file names', () => {
  assert.equal(new Set(S.starters.map((s) => s.id)).size, S.starters.length);
  assert.ok(S.starters.every((s) => s.prompt.length < S.MAX_PROMPT));
  assert.equal(S.fileName('My Cool App!'), 'my-cool-app.html');
  assert.equal(S.fileName('???'), 'my-app.html');
});

test('links to other builders carry the idea safely', () => {
  const [lovable] = S.otherBuilders;
  assert.equal(S.builderLink(lovable.url, 'Cats & dogs #1?'), 'https://lovable.dev/#prompt=Cats%20%26%20dogs%20%231%3F');
  assert.doesNotThrow(() => S.builderLink(lovable.url, '🎉'.repeat(5000)), 'never cuts an emoji in half');
  const text = S.handoffPrompt({ title: 'Reading Log', description: '' }, ['Make a reading log\n\nSkills: Phone first', 'Edited the code by hand', 'Went back to version 2', 'Add authors']);
  assert.ok(text.includes('1. Make a reading log\n2. Add authors') && !/Skills:|by hand|version 2/.test(text));
});

test('a build is described by its recognizable parts', () => {
  const code = '<h1 class="x">Habit &amp; Mood</h1><button onclick="a()">Add habit</button><button>+</button><label for="n">New habit <input id="n"></label><h2>${title}</h2><button>Add habit</button>localStorage.setItem("a", b)';
  assert.deepEqual(S.appParts(code), ['Heading: Habit & Mood', 'Button: Add habit', 'Field: New habit', 'Memory: Saves what people enter']);
  assert.deepEqual(S.appParts('<h1>Half a hea'), []);
});

test('the GitHub link fills in a safe repository name', () => {
  const u = new URL(S.githubNewRepo({ title: 'Habit & Mood!', description: 'Track  habits\n& moods' }));
  assert.deepEqual([u.origin + u.pathname, u.searchParams.get('name'), u.searchParams.get('description'), u.searchParams.get('visibility')], ['https://github.com/new', 'habit-mood', 'Track habits & moods', 'public']);
});

test('entries accept a small form and refuse risky details', () => {
  assert.deepEqual(S.cleanEntry({ ' Name ': ' Zed ', Guests: 2, Coming: true }), { ok: true, data: { Name: 'Zed', Guests: '2', Coming: 'true' } });
  for (const v of [null, [], {}, 'x', { a: {} }, { a: null }, { '': 'x' }, Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`k${i}`, 'x']))]) assert.equal(S.cleanEntry(v).ok, false);
  for (const v of [{ Password: 'x' }, { 'Card number': '1' }, { CVV: '123' }, { Note: 'pay 4242 4242 4242 4242 ok' }]) assert.match(S.cleanEntry(v).message, /Never share/);
  assert.equal(S.cleanEntry({ Phone: '+1 312 555 0142', Opinion: 'My shopping list', Order: '1234567890123' }).ok, true);
  assert.equal(S.cleanEntry({ a: 'é'.repeat(2000), b: 'é'.repeat(2000) }).ok, false);
});

test('entries download as a safe spreadsheet', () => {
  const csv = S.entriesCsv([{ id: 1, created_at: 't1', data: { Name: '=HYPERLINK("x")' } }, { id: 2, created_at: 't2', data: { Email: 'a@b.c' } }]);
  assert.equal(csv, '\ufeff"Received","Name","Email"\r\n"t1","\'=HYPERLINK(""x"")",""\r\n"t2","","a@b.c"');
});

test('a reply can be followed while it is still arriving', () => {
  const full = '<plan>\n- A tip splitter for <b>unequal</b> shares\n- Saves the bill\n</plan>\n<summary>s</summary><name>Tips</name><app><!DOCTYPE html><html><head><style>p{}</style></head><body><h1>Tips</h1><p>Hi</p><script>if (1 < 2) go();</script></body></html></app>';
  assert.deepEqual(S.liveReply(''), { plan: [], code: '', whole: false, finished: false });
  assert.deepEqual(S.liveReply('<plan>\n- A tip').plan, ['A tip']);
  const done = S.liveReply(full);
  assert.equal(done.plan.length, 2);
  assert.ok(done.whole && done.finished && done.code.startsWith('<!DOCTYPE') && done.code.endsWith('</html>'));
  assert.equal(S.liveReply('<plan>- x</plan><edit><find>a</find><replace>new co').code, 'new co');

  // Drawn piece by piece: only ever adds to the end, and never includes a script from the body.
  let was = '';
  for (let i = 0; i <= full.length; i++) {
    const { code, whole } = S.liveReply(full.slice(0, i));
    const now = whole ? S.drawable(code) : '';
    assert.ok(now.startsWith(was), `went backwards at ${i}`);
    assert.ok(!now.includes('<script') && !now.includes('<scr'));
    was = now;
  }
  assert.ok(was.endsWith('<p>Hi</p>'));
});

test('a plan that mentions a tag does not change what gets built', () => {
  const r = S.readReply(`<plan>- I will write <app> and <edit> parts</plan><summary>s</summary><name>N</name><app>${page}</app>`);
  assert.ok(r.ok && r.html.includes('<html'));
});
