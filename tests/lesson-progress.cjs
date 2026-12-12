// Run with: node --test tests/lesson-progress.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const compile = (name) => ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/${name}.ts`, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function browser(db, initial = {}) {
  let authenticatingAs = null;
  const storage = new Map(Object.entries(initial));
  const window = new EventTarget();
  const identity = (row) => JSON.stringify([row.user_id, row.course, row.lesson]);
  const select = (uid) => [...db.values()].filter((row) => row.user_id === uid);
  const store = { useEffect: (init) => init(), useState: (value) => [value, (v) => Object.assign(value, v)], useCallback: (fn) => fn };
  const supabase = {
    from: (rel) => {
      assert.equal(rel, 'lv_lesson_progress');
      return {
        select: () => ({ eq: async (_key, uid) => ({ data: uid === authenticatingAs ? select(uid) : [] }) }),
        upsert: async (rows) => {
          for (const row of [].concat(rows)) {
            assert.equal(row.user_id, authenticatingAs);
            db.set(identity(row), row);
          }
          return {};
        },
        delete: () => ({ match: async (row) => {
          assert.equal(row.user_id, authenticatingAs);
          db.delete(identity(row));
          return {};
        } }),
      };
    },
  };
  const context = vm.createContext({ window, Event, localStorage: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  } });
  const modules = { react: store, './supabase': { supabase, supabaseConfigured: true } };
  for (const name of ['progress-state', 'progress']) {
    const module = { exports: {} };
    vm.runInContext(`(function(require,exports){${compile(name)}\n})`, context)((key) => modules[key], module.exports);
    modules[`./${name}`] = module.exports;
  }
  const api = modules['./progress'];
  return {
    login: async (uid) => { authenticatingAs = uid; api.setProgressAccount(uid); await new Promise(setImmediate); },
    refresh: () => api.refreshProgress(),
    toggle: async (lesson, checked) => { api.useProgress('course').set(lesson, checked); await new Promise(setImmediate); },
    snapshot: () => api.useGuestProgress(),
    import: () => api.importGuestProgress(),
    storage,
  };
}

test('two isolated browser contexts: adds and removals follow the server and never restore stale completions', async () => {
  const db = new Map();
  const a = browser(db);
  const b = browser(db, { lv_progress_v2: JSON.stringify({ course: ['one'] }) });
  await a.login('qa-one');
  await a.toggle('one', true);
  await b.login('qa-one');
  assert.equal(b.snapshot().store.course.includes('one'), true);
  await a.toggle('one', false);
  assert.equal(b.snapshot().store.course.includes('one'), true);
  await b.refresh();
  assert.equal(b.snapshot().store.course?.includes('one') ?? false, false);
  assert.equal(db.size, 0);
  assert.ok(b.storage.has('lv_progress_v2'));
});

test('shared browser never copies account progress; only explicit import transfers guest work once', async () => {
  const db = new Map();
  const a = browser(db);
  await a.login(null);
  await a.toggle('guest', true);
  await a.login('qa-one');
  assert.equal(a.snapshot().guestCount, 1);
  assert.equal(db.size, 0);
  assert.equal(await a.import(), true);
  assert.equal(a.snapshot().guestCount, 0);
  assert.equal(a.snapshot().store.course.includes('guest'), true);
  await a.login('qa-two');
  assert.equal(a.snapshot().store.course, undefined);
  assert.equal(db.size, 1);
  await a.login(null);
  assert.equal(a.snapshot().store.course, undefined);
});
