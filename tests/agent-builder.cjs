// Build test target first: tsc src/lib/agent-builder{,-server}.ts --module commonjs --target es2022 --skipLibCheck --outDir /tmp/lv-builder-test
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dir = process.env.LV_BUILDER_TEST_DIR || '/tmp/lv-builder-test';
const { makeSpec, portfolioText } = require(path.join(dir,'agent-builder.js'));
const { runBuilder } = require(path.join(dir,'agent-builder-server.js'));
const spec = {scope:'study',name:'Study planner',goal:'Plan a short practice session',audience:'New learners',method:'Use only the sample notes',success:'Give exactly two tasks'};
const body = {spec,sample:'Practice two invented chords.',key:`sk-or-v1-${'a'.repeat(64)}`,consent:true};
const denied = () => { assert.fail('invalid input must not call a provider'); };

test('spec validation and explicit consent are required before provider access',async()=>{
  assert.equal(makeSpec({...spec,goal:'x'.repeat(1600)}),null);
  for(const x of [{...body, consent:false},{...body, key:'bad'},{...body, spec:{...spec,scope:'other'}},{...body,sample:''}]) assert.equal((await runBuilder(x,denied)).status,400);
});
test('uses a fixed free route, price caps, no tools or redirects, and yields a real response receipt',async()=>{
 const result = await runBuilder(body,async(url,init)=>{
   assert.equal(url,'https://openrouter.ai/api/v1/chat/completions'); assert.equal(init.redirect,'error');
   const req=JSON.parse(init.body); assert.equal(req.model,'openrouter/free'); assert.equal(req.provider.allow_fallbacks,false);
   assert.deepEqual(req.provider.max_price,{prompt:0,completion:0,request:0}); assert.equal(req.tools,undefined);
   assert.ok(!init.body.includes(body.key));
   return Response.json({model:'test/free',choices:[{message:{content:'Two synthetic tasks'}}]});
 });
 assert.ok(result.receipt.id); assert.equal(result.receipt.output,'Two synthetic tasks');
 const artifact=portfolioText(spec,body.sample,result.receipt,'Passed both checks');
 assert.match(artifact,/Tools|Stack/); assert.match(artifact,/Two synthetic tasks/); assert.ok(!artifact.includes(body.key));
});
test('provider throttling or no output never yields a completion receipt',async()=>{
 for(const [resp,code] of [[new Response('',{status:429}),503],[Response.json({model:'test/free',choices:[]}),502]]){
  let calls=0; const r=await runBuilder(body,async()=>{calls++;return resp;});assert.equal(calls,1);assert.equal(r.status,code);assert.equal(r.receipt,undefined);
 }
});

test('four concrete project guides have distinct full walkthroughs and valid runner starters',()=>{
  const { projectChallenges } = require(path.join(dir,'project-challenges.js'));
  assert.deepEqual(Object.keys(projectChallenges),['directory','portfolio','storefront','marketplace']);
  for (const [scope,g] of Object.entries(projectChallenges)) {
    assert.ok(makeSpec({scope,...g.starter})); assert.equal(g.steps.length,3);
    assert.ok(g.steps.every(s=>s.title.length>0&&s.principle.length>0&&s.prompt.length>0));
    assert.ok(g.finish && g.stack);
  }
});

test('portfolio keeps evidence private by learner, accepts only HTTPS links, and preserves old runs',()=>{
  const values = new Map();
  global.localStorage = {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  const { projectUrl, savePortfolio, readPortfolio, removePortfolio } = require(path.join(dir,'builder-portfolio.js'));
  assert.equal(projectUrl('javascript:alert(1)'),null);
  assert.equal(projectUrl('https://a:b@example.com/'),null);
  assert.equal(projectUrl('https://example.com/demo'),'https://example.com/demo');
  const e={kind:'project',id:'project',name:'Directory',scope:'directory',what:'Listing page',how:'Filtered JSON',tools:'Next',evidence:'Passed search',url:'https://example.com/demo',at:'2026-12-20'};
  const legacy={spec,sample:'Study',assessment:'Tested',receipt:{id:'old',model:'fixture',at:'2026-12-20',output:'Fixture'}};
  savePortfolio('a',legacy); savePortfolio('a',e);
  assert.deepEqual(readPortfolio('a'),[e,legacy]); assert.deepEqual(readPortfolio('b'),[]);
  assert.deepEqual(removePortfolio('a','project'),[legacy]);
});
