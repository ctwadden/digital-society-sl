import assert from 'node:assert/strict';
import {cards,people,levels,times,events} from './content.js';
import {fresh,add,feedback,run,network,settle,balance,history,decode,KEY} from './school.js';
import {pitchChecks,focusChecks} from './coaching.js';
import {fields,keys,formUrl,config} from './form.js';
const pick=(id,tag='A',remix=false)=>({id,tag,reason:'The learner gets a new feature.',remix});
const plan=goal=>({...fresh(),phase:'plan',goal});
const select=(s,...ids)=>ids.forEach(id=>assert.ok(add(s,pick(id)),id));
function term(s,choice,...ids){
  select(s,...ids);assert.ok(run(s));s.phase='event';assert.ok(settle(s,choice));assert.ok(!settle(s,choice));
  return history(s).at(-1);
}
const b=plan(0);
select(b,'one','wifi','isp','vr','hot','regular');
assert.equal(balance(b),0);assert.ok(!add(b,pick('phone')));assert.ok(!add(b,pick('cart')));assert.ok(!add(b,pick('wifi')));
assert.equal(balance(b),0);assert.ok(run(b));assert.ok(!run(b));
console.log('PASS budget · $120,000 exactly, no overrun, duplicates or double start');
const net=(...ids)=>network(ids.map(id=>pick(id)));
const video=net('live','video');
assert.deepEqual([video.load,video.capacity,video.buffer],[142,90,true]);
assert.equal(net('wifi','live','video').limit,'ISP link');
assert.ok(net('isp','live','video').buffer);
assert.ok(!net('wifi','isp','live','video').buffer);
console.log('PASS network · 142/90 buffers, both upgrades give 142/220');
assert.ok(net('block','video').buffer);assert.ok(!net('flex','video').buffer);
assert.notEqual(times.regular[3],times.late[3]);assert.ok(times.flex[4]<times.block[4]);
const edit=plan(1);select(edit,'late','flex');assert.equal(edit.picks.length,1);assert.equal(balance(edit),117000);
console.log('PASS bells · load, bus, prep and replacement price');
assert.equal(Object.keys(cards).length,27);
for(const c of Object.values(cards)){
  assert.ok(c.data&&c.who&&c.def&&c.task&&c.why&&levels[c.level]);
  assert.equal(feedback(pick(c.id,'')),'');assert.equal(feedback({...pick(c.id),reason:' '}),'');
  assert.ok(feedback(pick(c.id,c.level)).includes(c.why));
}
assert.match(feedback(pick('video','S')),/Your tag fits.*Substitution/);
assert.match(feedback(pick('video','M',true)),/Your tag fits.*Modification/);
assert.match(feedback(pick('video','R',true)),/Compare your R with Modification/);
console.log('PASS SAMR · 27 gated contexts and a second video use');
const a=term(plan(0),0,'design','vr','live','block');
const h=term(plan(2),0,'hot','byod','guest','flex');
const m=term(plan(1),1,'wifi','isp','ai','monitor','lms','regular');
assert.ok(a.net.buffer&&a.changes[6]<0);
assert.ok(h.changes[0]>0&&h.changes[3]<0);
assert.ok(m.values[3]<72&&m.changes[5]<0);
for(const t of [a,h,m]){
  assert.equal(t.changes.length,people.length);assert.ok(t.changes.some(v=>v<0)&&t.changes.some(v=>v>0));
  assert.ok(t.changes.every((v,j)=>v===t.moods[j]&&Math.abs(v)<=2));
  console.log('PASS trade-off ·',t.net.schedule,'cost',t.spent,'mood changes',t.changes.join(','));
}
const year=plan(2);
for(const [i,id] of ['regular','flex','block','late'].entries()){
  year.phase='plan';term(year,i%2,...(i===0?['hot','lms']:[]),id);
}
const summary=history(year);
for(let i=0;i<9;i++)assert.equal(summary[3].moods[i],summary.reduce((n,t)=>n+t.changes[i],0));
year.phase='inquiry';year.writing={app:'Classroom',question:'How did the change affect families?',case:'1'};
const storage=new Map([[KEY,JSON.stringify(year)]]);
assert.deepEqual(decode(storage.get(KEY)),year);
for(const raw of ['{','null','{}',JSON.stringify({...year,v:2}),JSON.stringify({...year,terms:[]}),JSON.stringify({...year,picks:[pick('vr')]}),JSON.stringify({...year,terms:[...year.terms,...year.terms]}),JSON.stringify({...plan(1),picks:[pick('unknown')]}),JSON.stringify({...plan(1),picks:['one','vr','hot','wifi','isp','live'].map(id=>pick(id))})])assert.equal(decode(raw),null);
console.log('PASS saves · four-term round trip, mood totals and rejection of damaged or impossible saves');
const bad=focusChecks({question:'Should we use tools such as apps?',event:'AI in schools'});
for(const i of [0,1,3,4])assert.ok(!bad[i][0]);
const good={question:'How did the ChatGPT restriction affect teachers in New York City?',system:'ChatGPT',group:'teachers',place:'New York City',event:'New York City restricted ChatGPT in 2023',eventUrl:events[3].url,concept:'Power'};
assert.ok(focusChecks(good).every(([ok])=>ok));
assert.ok(pitchChecks({}).every(([ok])=>!ok));
assert.ok(pitchChecks({claim:'Use Classroom at school',app:'Classroom',case:'0',fact:'Term 1 peaked at 42 Mbps',cite:'Pew identified barriers',affected:'Families',other:'Staff',impact:'Uploads slowed',future:'May miss deadlines',cost:'Flexible but more prep',judgement:'Only if supported'}).every(([ok])=>ok));
console.log('PASS inquiry · yes/no, such as, missing group/place, topic without event, seven pitch cues');
assert.match(config.FORM.url,/^https:\/\/docs\.google\.com\/forms\/d\/e\/1FAIpQL[\w-]+\/viewform$/);{const live=new URL(formUrl(fields(year)));assert.equal(live.searchParams.get('usp'),'pp_url');assert.equal(Object.values(config.FORM.entries).filter(e=>live.searchParams.has(e)).length,8);}
const form={url:'https://docs.google.com/forms/d/e/DUMMY/viewform',entries:Object.fromEntries(keys.map((k,i)=>[k,'entry.'+(100+i)]))};
const data={...fields(year),name:'Example Testleaf',learner_id:'never-include'};
const url=new URL(formUrl(data,form,true));
for(const k of keys)assert.equal(url.searchParams.get(form.entries[k]),data[k]);
assert.equal(url.searchParams.get('embedded'),'true');assert.ok(!url.href.includes('Testleaf')&&!url.href.includes('never-include'));
assert.ok(!formUrl(data,form).includes('embedded'));assert.ok(data.case.includes(events[1].url));
assert.equal(formUrl({...data,pitch:'Student name: Example Testleaf'},form),null);
assert.equal(formUrl({...data,pitch:'x'.repeat(9000)},form),null);
console.log('PASS Form · null default, eight dummy fields, cited URL, embed and fallback, identifier and length guards');
