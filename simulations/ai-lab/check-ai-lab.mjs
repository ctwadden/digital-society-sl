import assert from 'node:assert/strict';
import './models.js';
import './content.js';
import './coaching.js';
import './state.js';
import './form.js';

const {downtown,fit,measure,kmeans,borrowers,learn,grid,network,ripples,policies,people,
  fresh,save,load,decode,checklist,formUrl,fields,copyText,ready,infer}=globalThis.Lab;
const tests=[];
function check(name,test){tests.push([name,test]);}
const truth=downtown.map(d=>d[5]);
const base=fit(truth,false,false),fix=fit(truth,true,false);
check('Classifier learns from labels and added examples',()=>{
  assert.equal(truth.length,20);
  assert.ok(fix.accuracy>base.accuracy);
  for(const name of ['Fishing net','Oyster shells']) {
    const row=model=>model.rows.find(r=>r.item[0]===name);
    assert.notEqual(row(base).prediction,row(base).item[5]);
    assert.equal(row(fix).prediction,row(fix).item[5]);
  }
  assert.notDeepEqual(fit(truth.map(()=>2),false,false).rows,base.rows);
  assert.equal(fix.rows.filter(r=>r.harbour&&r.prediction===r.item[5]).length,6);
  console.log('  Correct on held-out data:',base.correct,'→',fix.correct,'of',fix.rows.length);
});
check('Exact memorisation keeps all training labels but fails on new combinations',()=>{
  for(const extra of [false,true]){
    const model=fit(truth,extra,true);
    assert.equal(model.training,1);
    assert.ok(model.accuracy<base.accuracy);
    assert.ok(model.rows.every(r=>r.match===null));
    console.log('  Training',model.training*100+'%, test',model.accuracy*100+'%');
  }
});
check('Confusion matrix uses recycle vs other and preserves three-bin accuracy',()=>{
  const rows=[[0,0],[1,0],[2,0],[0,1],[1,2],[2,2],[1,1]].map(([answer,prediction])=>({item:[,,,,,answer],prediction}));
  assert.deepEqual(measure(rows),{matrix:[[1,1],[2,3]],correct:3,accuracy:3/7});
  assert.deepEqual(base.matrix,[[4,1],[5,6]]);
  assert.deepEqual(fix.matrix,[[5,0],[1,10]]);
});
check('Rules answer a match and decline the uncovered request',()=>{
  assert.match(infer('Can I renew?',[1,2,4]),/twice/);
  assert.match(infer('My book got soaked in the rain. What should I do?',[0,1,4]),/No matching/);
});
check('Seeded k-means converges to the means for k = 2–5',()=>{
  assert.equal(borrowers.length,60);
  for(let k=2;k<=5;k++) for(const seed of [36,352]){
    const frames=kmeans(k,seed),end=frames.at(-1);
    assert.deepEqual(frames,kmeans(k,seed));
    assert.ok(end.stable && frames.length<100);
    assert.equal(end.centres.length,k);
    assert.equal(end.counts.reduce((a,b)=>a+b),60);
    end.centres.forEach((c,j)=>{
      const points=borrowers.filter((p,i)=>end.group[i]===j);
      assert.ok(points.length);
      for(const axis of [0,1]) assert.equal(c[axis],points.reduce((sum,p)=>sum+p[axis],0)/points.length);
    });
  }
});
check('Q-learning changes the policy when the park cost changes',()=>{
  const run=cost=>learn([10,-1,-5,cost]);
  const short=run(0).at(-1),safe=run(-6).at(-1);
  assert.ok(short.arrived && safe.arrived && short.crossings>0 && !safe.crossings);
  assert.ok(short.route.length<safe.route.length);
  for(const end of [short,safe]){
    assert.equal(end.episode,500);assert.ok(end.bumps>0);assert.ok(!end.route.includes(grid.table));
    assert.equal(end.route.at(-1),grid.goal);
    assert.ok(end.route.slice(1).every((p,i)=>[1,7].includes(Math.abs(p-end.route[i]))));
  }
  console.log('  Shortcut / detour steps:',short.route.length-1,'/',safe.route.length-1);
});
check('Ripe score increases with each direct weight and crosses the threshold',()=>{
  for(let i=0;i<3;i++){
    const w=[0,0,0];let previous=-1;
    for(let n=-30;n<=30;n++){w[i]=n/10;const out=network(w).output;assert.ok(out>previous&&out<1);previous=out;}
  }
  assert.ok(network([-3,-3,-3]).output<.5 && network([3,3,3]).output>.5);
});
check('Every policy has trade-offs, no dominant setting and all five roles appear',()=>{
  const profiles=[];
  for(let mask=0;mask<8;mask++){
    const choices=policies.map((_,i)=>(mask>>i)&1),lines=ripples(choices);
    assert.equal(new Set(lines.map(r=>r[1])).size,people.length);
    for(let i=0;i<3;i++){
      const group=lines.filter(r=>r[0]===i);
      assert.ok(new Set(group.map(r=>r[1])).size>=2);
      assert.deepEqual(new Set(group.map(r=>r[2])),new Set([1,-1]));
      assert.ok(group.every(r=>r[3]&&r[4]&&r[3]!==r[4]));
    }
    profiles.push(people.map((_,i)=>lines.filter(r=>r[1]===i).reduce((sum,r)=>sum+r[2],0)));
  }
  const dominates=(a,b)=>a.every((v,i)=>v>=b[i])&&a.some((v,i)=>v>b[i]);
  assert.ok(!profiles.some(a=>profiles.every(b=>a===b||dominates(a,b))));
});
check('Local drafts round-trip, missing/damaged versions and blocked storage recover',()=>{
  const cache=new Map(),store={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)};
  assert.equal(load(store).status,'new');
  const s=fresh();s.screen='mission';s.before='A pattern.';s.drafts[1]='<keep> & “quoted”';s.labels=[2,1,0];
  assert.ok(save(store,s));assert.deepEqual(load(store).state,s);
  for(const invalid of ['{','null','{}','x'.repeat(120001),...[{version:2},{k:-3},{rules:[1,1]},{labels:[7]},{answers:[]},{trained:true},{screen:'send'},{weights:[0,0,15]},{phase:[0,3,0,0,0]},{before:123},{drafts:['','','',null]}].map(p=>JSON.stringify({...s,...p}))])assert.equal(decode(invalid),null);
  assert.equal(load({getItem:()=>'{'}).status,'damaged');
  assert.equal(load(null).status,'unavailable');assert.equal(save(null,s),false);
  assert.equal(ready(s,1),false);
});
check('Writing cues distinguish missing details and never assign marks',()=>{
  for(let i=0;i<4;i++)assert.ok(checklist(i,'').every(v=>!v.met));
  const examples=[
    'Training examples have labels. A model predicts job readiness. Only past hires can introduce bias.',
    'A report found this AI tool affected women. The result is disputed.',
    'How did the 2016 COMPAS investigation in Florida affect power for defendants?',
    'Worth it if review works, unless costs rise.'
  ];
  examples.forEach((v,i)=>assert.ok(checklist(i,v,'https://news.example.org/story').every(c=>c.met&&!('score' in c))));
  assert.equal(checklist(1,examples[1],'javascript:alert(1)').at(-1).met,false);
});
check('Form stays off, encodes nine allowed fields and keeps the full copy',()=>{
  const s=fresh();s.before='Examples & goals?';s.after='Patterns + rewards';s.name='SyntheticIdentitySentinel';s.url='https://news.example.org/story?a=1&b=2';
  s.answers[0]=0;s.answers[1]=0;s.labels=truth;s.trained=s.broaden=true;
  const config={url:'https://docs.google.com/forms/d/e/FAKE_TEST/viewform',entries:Object.fromEntries(Object.keys(fields).map((k,i)=>[k,'entry.'+(i+1)]))};
  {const live=new URL(formUrl(s));assert.equal(live.searchParams.get('usp'),'pp_url');assert.equal([...live.searchParams.keys()].filter(k=>/^entry\.\d+$/.test(k)).length,9);}
  const url=new URL(formUrl(s,config));
  assert.equal(url.searchParams.size,10);
  assert.equal(url.searchParams.get('entry.1'),s.before);
  assert.match(url.searchParams.get('entry.2'),/56.3%.*93.8%/);
  assert.match(url.searchParams.get('entry.3'),/right[\s\S]*wrong/);
  assert.ok(url.searchParams.get('entry.6').includes(s.url));
  assert.equal(url.searchParams.get('entry.9'),s.after);
  assert.ok(!decodeURIComponent(url.href).includes('SyntheticIdentitySentinel'));
  assert.equal(formUrl(s,{...config,entries:{}}),null);
  s.drafts[0]='é'.repeat(1800);
  assert.equal(formUrl(s,config),null);assert.ok(copyText(s).includes(s.drafts[0]));
});
let errors=0;
for(const [name,test] of tests){
  try{test();console.log('PASS',name);}catch(e){errors++;console.error('FAIL',name,e.message,e.stack.split('\n')[1]);}
}
console.log(tests.length-errors+'/'+tests.length+' checks passed');
process.exitCode=errors?1:0;
