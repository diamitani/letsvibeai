const fs = require('fs');
const test = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');

const source = ts.transpileModule(fs.readFileSync(`${__dirname}/../src/lib/plan.ts`, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = { exports: {} };
new Function('module', 'exports', source)(mod, mod.exports);
const P = mod.exports;

test('the brief holds only answered questions, in order', () => {
  assert.equal(P.buildBrief({}), '');
  assert.equal(P.popPrompt({ goal: '   ' }), '');
  const brief = P.buildBrief({ have: 'Three prices', goal: ' Walkers see today ' });
  assert.ok(brief.indexOf('Goal:\nWalkers see today') < brief.indexOf('Use this real content:\nThree prices'));
  assert.ok(!brief.includes('How it works'));
  assert.ok(P.popPrompt({ goal: 'x' }).startsWith('Use the POP skill'));
});

test('a brief with every answer full still fits in one Studio request', () => {
  const full = Object.fromEntries(P.planQuestions.map((q) => [q.id, 'x'.repeat(5000)]));
  assert.ok(P.buildBrief(full).length < 4000);
});
