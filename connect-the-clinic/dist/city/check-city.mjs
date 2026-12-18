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
  } else if(job.id<=6) {
    assert.equal(job.url,'../street/index.html?job='+job.id+'&from=city');
    assert.equal(job.tool,job.id===4?'tester':'wifi');
    assert.equal(questions[job.id].length,3);
    assert.ok(questions[job.id].every(pair=>pair.length===2 && pair.every(Boolean)));
  } else assert.equal(job.url,job.id===18?'../opening-shift.html':null);
}
console.log('PASS · 19 job cards, seven boards, seven destinations and 18 debrief prompts');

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
console.log('PASS · analyser costs $250, Jobs 2 and 3 unlock, Residential street stays locked');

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

// A v1 ledger with only clinic receipts has exactly its original purchasing power.
saveCareer(storage,state);
state=loadCareer(storage);
assert.equal(summary(state).wallet,150+360+420+580-100-250-175);
const apprentice=structuredClone(state);
apprentice.paid[2].submitted=null;
const before=summary(state);
for(const id of [4,5,6]) {
  const job=jobs[id-1], r={...result,visitId:id,cablesUsed:id===5?0:1};
  assert.equal(canStart(apprentice,job),false);
  assert.equal(settle(apprentice,r).slip,null);
  assert.equal(canStart({...state,owned:[]},job),false);
  assert.equal(canStart(state,job),true);
  assert.equal(payslip({...r,visitId:'visit.'+id}).base,[500,550,600][id-4]);
  assert.equal(payslip({...r,checksMet:4}),null);
  reportJob(r);
  const collected=collectReturn(storage);
  assert.equal(collected.slip.total,[570,630,670][id-4]);
  assert.equal(summary(collected.state).rank,1);
  assert.equal(settle(collected.state,r).slip.total,0);
  state=writeDebrief(collected.state,id,answer,true);
  assert.equal(summary(state).rank,id===6?2:1);
  saveCareer(storage,state);
}
assert.deepEqual(summary(loadCareer(storage)),{wallet:before.wallet+1870,stars:5,day:7,done:6,rank:2,title:'Senior Technician'});
assert.equal(canStart(state,jobs[6]),false);
assert.equal(payslip({...result,visitId:7}),null);
assert.deepEqual(loadCareer(storage).paid[6].submitted,answer);
console.log('PASS · v1 wallet, tool and rank gates, residential pay +$1870, Day 7, five stars and six submitted debriefs for Senior Technician');
