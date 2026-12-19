// Run with node check-robot-works.mjs. No network or live Form.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './model.js';
import './content.js';
import './coaching.js';
import './state.js';
import './form.js';
import '../../shared/kit/send.js';
const W=globalThis.Works;
const {detect,run,starter,inspect,webStep,checklist}=W;
const build=(i,change={})=>({...starter(i),...change});
const tests=[];
const test=(name,fn)=>tests.push([name,fn]);
test('Visibility, ranging, indoor GPS and contact boundaries',()=>{
  for(const env of [{fog:true},{dark:true}]){
    assert.equal(detect('camera',{range:1,...env}).hit,false);
    const reading=detect('lidar',{range:4,...env});
    assert.ok(reading.hit&&!reading.colour);
  }
  assert.equal(detect('lidar',{range:4.01}).hit,false);
  assert.equal(detect('camera',{range:3}).colour,true);
  assert.equal(detect('sound',{range:1}).hit,true);
  assert.equal(detect('sound',{range:1.01}).hit,false);
  assert.equal(detect('gps',{indoor:true}).rough,false);
  assert.equal(detect('gps',{range:0}).hit,false);
  assert.equal(detect('force',{touch:true}).hit,true);
  assert.equal(detect('mic',{speech:false}).hit,false);
});
test('Courier, fog, two independent repairs, ramp traction, processor and seed',()=>{
  const first=starter(0),copy=structuredClone(first);
  assert.match(run(0,first).result,/Missed/);
  assert.ok(run(0,build(0,{options:[]})).stopped);
  const laser=build(0,{sensors:['camera','lidar'],battery:'large'});
  const echo=build(0,{sensors:['camera','sound']});
  assert.equal(run(0,laser).log.at(-1).x,2);
  assert.equal(run(0,echo).log.at(-1).x,3);
  assert.equal(run(0,build(0,{cpu:'fast',sensors:['lidar'],battery:'large'})).log.at(-1).x,1);
  assert.ok(run(0,laser).info.cost>run(0,first).info.cost);
  assert.equal(run(0,{...echo,options:['slick']}).slip,true);
  assert.equal(run(0,{...echo,options:['slick'],drive:'tread',battery:'large'}).slip,false);
  assert.deepEqual(first,copy);
  for(let i=0;i<4;i++){
    const b=starter(i),result=run(i,b,206);
    run((i+1)%4,starter((i+1)%4),1);
    assert.deepEqual(result,run(i,structuredClone(b),206));
  }
  assert.notEqual(run(0,laser,2).target,run(0,laser,3).target);
});
test('Cost, weight, power, fit and malformed part checks',()=>{
  for(let i=0;i<4;i++)assert.deepEqual(inspect(i,starter(i)).issues,[]);
  const heavy=build(0,{sensors:['camera','gps','lidar','sound'],cpu:'fast',drive:'tread',battery:'large'});
  for(const label of ['Cost','Weight'])assert.ok(inspect(0,heavy).issues.some(t=>t.startsWith(label)));
  assert.throws(()=>run(0,heavy),/limit/);
  assert.throws(()=>run(0,build(0,{sensors:['camera','lidar']})),/Draw/);
  assert.throws(()=>run(2,build(2,{sensors:['camera','camera']})),/Unknown/);
  assert.throws(()=>run(1,build(1,{drive:'rotor'})),/Unknown/);
  assert.throws(()=>run(3,build(3,{options:[]})),/feature/);
  assert.throws(()=>run(1,build(1,{sensors:[]})),/sensor/);
});
test('Pace, staff, cost and all four responsibility splits',()=>{
  for(const [i,m] of W.modes.entries()){
    assert.equal(m.split.reduce((a,b)=>a+b),100);
    assert.equal(m.split.length,4);
    if(!i)continue;
    const prev=W.modes[i-1];
    assert.ok(m.split[0]>prev.split[0]&&m.staff<prev.staff&&m.hour<prev.hour&&m.pace>prev.pace);
    assert.ok(run(1,build(1,{auto:i})).log.at(-1).time<run(1,build(1,{auto:i-1})).log.at(-1).time);
  }
});
test('Packing accuracy, access, contact stop and jobs',()=>{
  const line=run(1,starter(1)),cobot=run(1,build(1,{sensors:['camera','force'],drive:'gentle'}));
  assert.ok(line.blocked&&!line.shared&&line.packed===3);
  assert.ok(cobot.shared&&cobot.log.some(row=>row.pause)&&cobot.packed===4);
  assert.ok(cobot.log.at(-1).time>line.log.at(-1).time);
  assert.equal(run(1,build(1,{drive:'gentle'})).shared,false);
  assert.ok(cobot.effects.some(([name])=>name==='Technician'));
  assert.equal(run(1,build(1,{sensors:['gps']})).packed,0);
});
test('All 243 drawn paths, traversed legs, privacy rules and geofence',()=>{
  for(let k=0;k<243;k++){
    const route=Array.from({length:5},(_,i)=>Math.floor(k/3**i)%3);
    const r=run(2,build(2,{route})),g=run(2,build(2,{route,options:['fence']}));
    assert.equal(r.complaint,route.slice(1).some(y=>y!==0));
    assert.ok(!g.complaint&&g.roof&&g.recorded===0);
    assert.ok(r.roof);
  }
  const announced=run(2,build(2,{options:['notice','private']}));
  assert.ok(announced.complaint&&!announced.recorded);
  assert.equal(run(2,starter(2)).recorded,3);
  assert.equal(run(2,build(2,{sensors:['gps']})).roof,false);
  assert.equal(run(2,build(2,{sensors:['camera']})).log.length,1);
});
test('Each feature has distinct stakeholders and a cost. Consent and visits matter',()=>{
  for(const key of W.features){
    const r=run(3,build(3,{sensors:['camera','mic'],options:[key,'consent']}));
    assert.equal(r.active,1);
    assert.ok(r.fee>0);
    assert.ok(new Set(r.effects.slice(0,-3).map(([name])=>name)).size>=2);
  }
  const full=build(3,{sensors:['camera','mic'],options:[...W.features,'consent','visits']});
  const all=run(3,full),some=run(3,starter(3));
  assert.ok(all.active>some.active&&all.fee>some.fee);
  assert.equal(run(3,{...full,options:['fall']}).active,0);
  assert.match(run(3,{...full,options:['face']}).result,/2 visits/);
  assert.match(all.result,/4 visits/);
  assert.match(run(3,build(3,{drive:'nod'})).log[0].act,/text/);
});
test('Incident reconstruction and frozen test provenance',()=>{
  const s=W.fresh();W.openIncident(s);
  assert.ok(!s.incident.mine);
  assert.match(W.road(s.incident.build,18,true).log.at(-1).think,/timer/);
  const j=s.jobs[0];j.predict=1;j.build.sensors.push('sound');
  assert.ok(W.test(s,0));W.openIncident(s);
  j.phase=1;j.build.sensors.pop();
  assert.equal(s.incident.mine,true);
  assert.match(W.road(s.incident.build,18,true).log.at(-1).sense,/echo at 1/);
  assert.equal(s.incident.build.sensors.length,2);
  assert.ok(W.test(s,0));assert.notDeepEqual(j.prior,j.last);
});
test('DNS blocks HTTPS until corrected, then API before response',()=>{
  let w=W.fresh().web;
  for(const a of ['response','https','retry','api'])assert.deepEqual(webStep(w,a),w);
  w=webStep(w,'lookup');w=webStep(w,'retry');assert.equal(w.step,1);
  w=webStep({...w,record:W.host},'retry');assert.equal(w.step,2);
  assert.equal(webStep(w,'api').step,2);
  for(const action of ['https','api','response'])w=webStep(w,action);
  assert.equal(w.step,5);assert.equal(w.attempts,2);
});
test('Save, reload, isolation, unavailable storage and damaged records',()=>{
  let raw=null;
  const storage={getItem(k){assert.equal(k,'ibds.robot-works.v1');return raw;},setItem(k,v){assert.equal(k,W.key);raw=v;}};
  const s=W.fresh();assert.equal(W.load(storage).status,'new');
  s.jobs[0].predict=2;W.test(s,0);s.screen='job';s.writing[2]='One draft?';W.openIncident(s);
  assert.ok(W.save(storage,s));assert.deepEqual(W.load(storage).state,s);
  for(const edit of [v=>v.version=3,v=>v.jobs[0].last.auto=9,v=>v.jobs[0].build.sensors=[],v=>v.jobs[2].build.route=[6],v=>v.web.step=5,v=>v.answers[7]=3,v=>v.incident.line=6,v=>v.writing[0]='x'.repeat(1601)]){
    const bad=structuredClone(s);edit(bad);raw=JSON.stringify(bad);
    assert.equal(W.load(storage).status,'damaged');
  }
  for(const text of ['{','null','[]',' '.repeat(65000)]){raw=text;assert.equal(W.load(storage).status,'damaged');assert.equal(raw,text);}
  assert.equal(W.load(null).status,'unavailable');assert.equal(W.save(null,s),false);
});
test('Local writing cues, clear negative cases and full URL',()=>{
  const draft='The camera saw fog. The processor ran a rule. The supervised cart stopped its wheel motors.';
  assert.ok(checklist(0,draft).every(x=>x.met));
  assert.ok(checklist(0,'').every(x=>!x.met));
  assert.equal(checklist(0,'A sensor.')[1].met,false);
  assert.ok(checklist(1,'The report found a robot near workers. The cause is unknown.','https://example.org/news').every(x=>x.met));
  assert.ok(!W.validUrl('javascript:void(0)')&&!W.validUrl('https://name:pass@example.org'));
  assert.ok(checklist(2,'How did the 2023 robot crash change power for workers in California?').every(x=>x.met));
  assert.ok(checklist(3,'Worth it if the visits stay, unless she objects.').every(x=>x.met));
});
test('Journey manifest, copy fields, right/wrong and dummy prefilled URL',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../../shared/kit/characters/characters.json',import.meta.url)));
  const mags=manifest.characters.find(c=>c.id==='mags');assert.equal(mags.file,'mags.webp');
  const s=W.fresh();s.before='Sense & act?';s.jobs[0].predict=0;W.test(s,0);
  s.answers[0]=1;s.answers[1]=0;s.after='A programmable machine.';
  const cfg=W.formConfig(s);assert.match(cfg.form.url,/^https:\/\/docs\.google\.com\/forms\/d\/e\/1FAIpQL[\w-]+\/viewform$/);assert.equal(new Set(Object.values(cfg.form.entries)).size,11);assert.ok(cfg.fields.every(f=>/^entry\.\d+$/.test(cfg.form.entries[f.key])));assert.equal(cfg.fields.length,11);
  cfg.form={url:'https://forms.example.test/viewform',entries:Object.fromEntries(cfg.fields.map((f,i)=>[f.key,'entry.'+(100+i)]))};
  const u=new URL(JKSend.formUrl(cfg,true));
  assert.equal(u.searchParams.get('entry.100'),s.before);
  assert.match(u.searchParams.get('entry.101'),/Missed/);assert.match(u.searchParams.get('entry.102'),/55%|35%/);
  assert.match(u.searchParams.get('entry.103'),/right.*\n.*wrong/);
  assert.equal(u.searchParams.get('entry.110'),s.after);assert.equal(u.searchParams.get('embedded'),'true');
  assert.equal([...u.searchParams.keys()].filter(k=>k.startsWith('entry.')).length,11);
  s.writing.fill('⚙'.repeat(1500));assert.ok(JKSend.formUrl(cfg,true).length<=7500);
});
let failures=0;
for(const [name,fn] of tests){
  try{fn();console.log('PASS',name);}catch(e){failures++;console.error('FAIL',name,e);}
}
console.log(tests.length-failures+'/'+tests.length,'groups passed');
if(failures)process.exitCode=1;

