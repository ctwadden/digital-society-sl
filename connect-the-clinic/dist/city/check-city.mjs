import assert from 'node:assert/strict';
import {jobs,tools,ranks,districts,questions} from './work.js';
import {CITY_KEY,PENDING_KEY,reportJob,cityReturnUrl} from './job-result.js';
import {freshCareer,summary,settle,payslip,buy,canStart,shopReason,writeDebrief,
  saveCareer,loadCareer,collectReturn} from './career.js';

const memory=new Map();
const storage={
  getItem:key=>memory.get(key)??null,
  setItem:(key,value)=>memory.set(key,value),
  removeItem:key=>memory.delete(key)
};
Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
const result={visitId:'visit.1',checksMet:6,checksTotal:6,cablesUsed:2,
  failedTests:1,randomChanges:0,observedBeforeFix:true,completedAt:'2026-12-17T12:00:00Z'};
const answer=['  Test line one.  ','Two\nlines <draft> & “quotes”','One trade-off.'];
let state=freshCareer();
assert.deepEqual(jobs.map(j=>j.id),Array.from({length:19},(_,i)=>i+1));
assert.equal(districts.length,7);
assert.equal(Object.keys(tools).length,7);
for(const job of jobs) {
  assert.ok(job.client && job.problem && job.terms && job.pay>0 && job.minutes===25 && tools[job.tool]);
  if(job.id<=3) {
    assert.equal(job.url,'../3d/front-desk.html?visit='+job.id+'&from=city');
    assert.equal(questions[job.id].length,3);
  } else assert.equal(job.url,job.id===18?'../opening-shift.html':null);
}
console.log('PASS · 19 job cards, seven boards, four destinations and nine debrief prompts');

assert.equal(summary(state).wallet,150);
assert.equal(summary(state).day,1);
assert.equal(summary(state).title,'Apprentice');
assert.equal(canStart(state,jobs[0]),false);
assert.equal(buy(state,'wifi'),state);
assert.equal(buy(state,'other'),state);
state=buy(state,'tester');
assert.equal(summary(state).wallet,50);
assert.equal(buy(state,'tester'),state);
assert.ok(canStart(state,jobs[0]));
assert.ok(!canStart(state,jobs[1]) && !canStart(state,jobs[2]));
console.log('PASS · $150 start, short wallet refused, tester costs $100, no duplicate charge');

assert.equal(payslip(result).total,360);
assert.equal(payslip({...result,failedTests:2}).total,310);
assert.equal(payslip({...result,randomChanges:1}).total,310);
assert.equal(payslip({...result,observedBeforeFix:false}).total,330);
assert.equal(payslip({...result,failedTests:0,cablesUsed:3,observedBeforeFix:false}).total,320);
assert.equal(payslip({...result,cablesUsed:5,failedTests:4,observedBeforeFix:false}).total,250);
for(const bad of [{visitId:18},{checksMet:5},{checksMet:0,checksTotal:0},{cablesUsed:-1},
  {cablesUsed:1.5},{failedTests:'0'},{randomChanges:null},{observedBeforeFix:'false'}]) {
  assert.equal(settle(state,{...result,...bad}).state,state);
}
console.log('PASS · $10 per cable, both bonus boundaries, incomplete and damaged results rejected');

assert.equal(CITY_KEY,'lanternline.city.v1');
assert.equal(PENDING_KEY,'lanternline.city.v1.pending');
assert.equal(cityReturnUrl(),'../city/index.html?return=1');
saveCareer(storage,state);
reportJob({...result,unrelated:'exclude'});
assert.deepEqual(JSON.parse(storage.getItem(PENDING_KEY)),result);
assert.throws(()=>collectReturn({...storage,setItem:()=>{throw Error('full');}}),/full/);
assert.ok(storage.getItem(PENDING_KEY));
const first=collectReturn(storage);
assert.equal(storage.getItem(PENDING_KEY),null);
assert.equal(first.slip.total,360);
state=first.state;
assert.deepEqual(summary(state),{wallet:410,rank:0,title:'Apprentice',stars:1,done:0,day:2});
assert.equal(collectReturn(storage).slip,null);
reportJob({...result,visitId:1,cablesUsed:1,completedAt:12345});
const replay=collectReturn(storage);
assert.equal(replay.slip.practice,true);
assert.equal(replay.slip.total,0);
assert.deepEqual(replay.state,state);
assert.equal(storage.getItem(PENDING_KEY),null);
storage.setItem(PENDING_KEY,'{');
assert.equal(collectReturn(storage).slip,null);
assert.deepEqual(loadCareer(storage),state);
console.log('PASS · reportJob → payslip, commit before clearing, $410 wallet, replay $0, one star, Day 2');

assert.ok(shopReason(state,'paint'));
state=buy(state,'wifi');
assert.equal(summary(state).wallet,160);
assert.ok(canStart(state,jobs[1]) && canStart(state,jobs[2]));
assert.equal(canStart(state,jobs[3]),false);
console.log('PASS · analyser costs $250, Jobs 2 and 3 unlock, future jobs stay previews');

assert.equal(writeDebrief(state,2,answer,true),state);
state=writeDebrief(state,1,answer);
assert.equal(summary(state).done,0);
state=writeDebrief(state,1,answer,true);
const visit2=settle(state,{...result,visitId:'2',checksMet:8,checksTotal:8,failedTests:2,cablesUsed:1});
assert.equal(visit2.slip.total,420);
state=writeDebrief(visit2.state,2,answer,true);
const visit3=settle(state,{...result,visitId:'visit.3',checksMet:5,checksTotal:5,observedBeforeFix:false});
assert.equal(visit3.slip.total,580);
state=visit3.state;
assert.equal(summary(state).rank,0);
assert.equal(summary(state).stars,2);
assert.equal(summary(state).day,4);
assert.equal(writeDebrief(state,3,['a',' ','c'],true),state);
state=writeDebrief(state,3,answer,true);
assert.equal(summary(state).title,'Technician');
assert.deepEqual(ranks,['Apprentice','Technician','Senior Technician','Network Lead']);
const practice=settle(state,{...result,visitId:2});
assert.equal(practice.slip.total,0);
assert.equal(summary(practice.state).stars,2);
console.log('PASS · all three paid jobs plus completed debriefs required for Technician, no replay stars');

state=buy(state,'paint');
state=writeDebrief(state,1,['a newer draft','','']);
saveCareer(storage,state);
assert.deepEqual(loadCareer(storage),state);
assert.deepEqual(loadCareer(storage).paid[1].submitted,answer);
assert.equal(summary(loadCareer(storage)).title,'Technician');
storage.setItem(CITY_KEY,'{"owned":[],"paid":{"1":{}}}');
assert.throws(()=>loadCareer(storage));
assert.equal(storage.getItem(CITY_KEY),'{"owned":[],"paid":{"1":{}}}');
console.log('PASS · save/load, kit, exact answers and unfinished drafts round-trip, damaged save preserved');
