import assert from 'node:assert/strict';
import {jobs,tools,ranks,districts,questions} from './work.js';
import {CITY_KEY,PENDING_KEY,reportJob,cityReturnUrl} from './job-result.js';
import {messages} from './messages.js';
import {calls,chosen} from './calls.js';
import {adviceBonus,checklist,copyText,validAdviceText} from './coaching.js';
import {careerPage,inbox,boardReviews,suggestion} from './dispatch.js';
import {formFields,formUrl} from './form.js';
import {act,fresh,saveKey,tally,encode,routerMAC,printerMAC} from '../street/rules.js';
import {visits} from '../street/jobs.js';
import {frameMeter} from './graphics.js';
import {freshCareer,rating,nextJob,goals,summary,settle,payslip,buy,canStart,shopReason,writeDebrief,
  saveCareer,loadCareer,collectReturn,paidSlip,writeAdvice,waitingCalls,confirmSent} from './career.js';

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
const confirmed=s=>Object.keys(s.paid).reduce(confirmSent,s);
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

assert.equal(nextJob(state).action,'shop');
assert.equal(nextJob(state).job.tool,'tester');
assert.equal(goals(state).length,3);
const offers=s=>messages(s).filter(m=>m.kind==='Offer').map(m=>m.job);
assert.deepEqual(offers(state),[1,2,3]);
assert.equal(messages(state)[0].id,'mags-0');
assert.equal(summary(state).wallet,150);
assert.equal(summary(state).day,1);
assert.equal(summary(state).title,'Apprentice');
assert.equal(canStart(state,jobs[0]),false);
assert.equal(buy(state,'wifi'),state);
assert.equal(buy(state,'other'),state);
state=buy(state,'tester');
assert.equal(nextJob(state).job.id,1);
assert.equal(nextJob(state).action,'start');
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
assert.deepEqual(summary(state),{wallet:410,rank:0,title:'Apprentice',stars:4,done:0,day:2});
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
console.log('PASS · reportJob → payslip, commit before clearing, $410 wallet, replay $0, four stars, Day 2');

assert.ok(shopReason(state,'paint'));
state=buy(state,'wifi');
assert.equal(summary(state).wallet,160);
assert.ok(canStart(state,jobs[1]) && canStart(state,jobs[2]));
assert.equal(canStart(state,jobs[3]),false);
console.log('PASS · analyser costs $250, Jobs 2 and 3 unlock, Residential street stays locked');

assert.equal(writeDebrief(state,2,answer,true),state);
state=writeDebrief(state,1,answer);
assert.equal(summary(state).done,0);
assert.equal(confirmSent(state,1),state);
assert.equal(confirmSent(state,2),state);
state=writeDebrief(state,1,answer,true);
assert.deepEqual(nextJob(state),{action:'send',job:jobs[0]});
assert.equal(suggestion(state)[1],'Send Job 1 to your teacher');
assert.equal(nextJob(confirmSent(state,1)).job.id,2);
const visit2=settle(state,{...result,visitId:'2',checksMet:8,checksTotal:8,failedTests:2,cablesUsed:1});
assert.equal(visit2.slip.total,420);
state=writeDebrief(visit2.state,2,answer,true);
const visit3=settle(state,{...result,visitId:'visit.3',checksMet:5,checksTotal:5,observedBeforeFix:false});
assert.equal(visit3.slip.total,580);
state=visit3.state;
assert.equal(summary(state).rank,0);
assert.equal(summary(state).stars,9);
assert.equal(nextJob(state).action,'send');
assert.equal(nextJob(confirmSent(state,1)).job.id,2);
assert.deepEqual(nextJob(confirmed(state)),{action:'debrief',job:jobs[2]});
assert.equal(summary(state).day,4);
assert.equal(writeDebrief(state,3,['a',' ','c'],true),state);
state=writeDebrief(state,3,answer,true);
assert.equal(summary(state).title,'Technician');
assert.deepEqual(ranks,['Apprentice','Technician','Senior Technician','Network Lead']);
const practice=settle(state,{...result,visitId:2});
assert.equal(practice.slip.total,0);
assert.equal(summary(practice.state).stars,9);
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
assert.equal(nextJob(confirmed(state)).job.id,4);
assert.deepEqual(offers(state),[4,5,6]);
assert.equal(messages(state)[0].id,'mags-1');
assert.equal(nextJob({...confirmed(state),owned:['wifi']}).job.id,5);
assert.equal(nextJob({...confirmed(state),owned:[]}).job.tool,'tester');
assert.equal(rating(state.paid[1]).stars,4);
assert.equal(rating(writeDebrief(state,1,answer,true,'different').paid[1]).stars,5);
assert.equal(rating({result:{...result,checksMet:3}}),null);
assert.equal(rating({result:{...result,observedBeforeFix:false,cablesUsed:6,randomChanges:1}}).stars,1);
const grade=(r,comparison='reviewed')=>rating({result:{...result,visitId:4,cablesUsed:0,...r},comparison}).stars;
assert.equal(grade({}),5);
for(const loss of [{failedTests:2},{randomChanges:1},{cablesUsed:1},{observedBeforeFix:false}])assert.equal(grade(loss),4);
assert.equal(grade({},null),4);
assert.equal(grade({visitId:6,checksMet:5,checksTotal:5,cablesUsed:1}),5);
assert.equal(grade({visitId:6,checksMet:4,checksTotal:4,cablesUsed:1}),4);
console.log('PASS · five rating criteria, v1 missing comparison, connected NAS vs unused NAS, picker gates');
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
assert.deepEqual(summary(loadCareer(storage)),{wallet:before.wallet+1870,stars:19,day:7,done:6,rank:2,title:'Senior Technician'});
assert.equal(canStart(state,jobs[6]),false);
assert.equal(payslip({...result,visitId:7}),null);
assert.deepEqual(loadCareer(storage).paid[6].submitted,answer);
console.log('PASS · v1 wallet, tool and rank gates, residential pay +$1870, Day 7, 19 stars and six submitted debriefs for Senior Technician');

assert.equal(nextJob(confirmed(state)).action,'practice');
assert.equal(goals(state).length,3);
assert.deepEqual(offers(state),[]);
assert.equal(messages(state)[0].id,'mags-2');
for(const kind of ['Thanks','Review'])assert.equal(messages(state).filter(m=>m.kind===kind).length,6);
assert.equal(new Set(messages(state).map(m=>m.id)).size,messages(state).length);
console.log('PASS · Apprentice, Technician and Senior Technician messages, one review and thank-you per receipt');
const levels=[];
const meter=frameMeter(0,true,(level,avg,next)=>levels.push([level,avg,next]));
meter.tick(0);
for(let i=1;i<=20;i++)meter.tick(25*i);
meter.pause();
meter.tick(5500);
for(let i=1;i<=60;i++)meter.tick(5500+25*i);
assert.deepEqual(levels,[[0,25,1],[1,25,2]]);
const stable=frameMeter(0,true,(_l,_a,n)=>assert.equal(n,0));
const pretty=frameMeter(0,false,(_l,_a,n)=>assert.equal(n,0));
for(let i=0;i<=50;i++){stable.tick(20*i);pretty.tick(40*i);}
console.log('PASS · slow windows step down independently, idle gaps excluded, smooth Auto and manual Pretty stay put');

// Ticket 11. The six-job save above predates calls, including an unfinished edit.
const legacy=loadCareer(storage);
assert.equal(waitingCalls(legacy).length,6);
assert.match(careerPage(legacy,String),/Client call waiting/);
assert.match(inbox(legacy),/data-call="1"/);
assert.equal(summary(legacy).rank,2);
const why='  Keep the cash because the clinic saves money now,\nbut patients risk delays.  ';
for(const [text,expected] of [['',0],['Theo',10],['risk',10],['saves',10],['because',10],
  ['so but however although which means',10],['risks cost money',10],['patients lose time',20],
  ['Theo saves time but',30],[why,40]])assert.equal(adviceBonus(1,text),expected,text);
assert.equal(validAdviceText('Ms. Ruiz saves money. A delay costs time. Is it worth it?'),true);
assert.equal(validAdviceText('One. Two. Three. Four.'),false);
for(const [key,text] of [['D',why],['__proto__',why],['B','  '],['B',null]])assert.equal(writeAdvice(legacy,1,key,text,true),legacy);
const unpaid=freshCareer();
assert.equal(writeAdvice(unpaid,1,'A',why,true),unpaid);
const pending=writeAdvice(legacy,1,'B',why);
saveCareer(storage,pending);
assert.deepEqual(loadCareer(storage).paid[1].adviceDraft,{option:'B',text:why});
assert.deepEqual(summary(pending),summary(legacy));
assert.deepEqual(pending.paid[1].submitted,legacy.paid[1].submitted);
const advised=writeAdvice(loadCareer(storage),1,'B',why,true);
assert.deepEqual(advised.paid[1].advice,{option:'B',text:why,bonus:40});
assert.ok(!('adviceDraft' in advised.paid[1]));
assert.equal(waitingCalls(advised).length,5);
assert.deepEqual(advised.paid[1].draft,legacy.paid[1].draft);
assert.equal(paidSlip(advised.paid[1]).total,400);
assert.deepEqual(summary(advised),{...summary(legacy),wallet:summary(legacy).wallet+40});
saveCareer(storage,advised);
assert.deepEqual(loadCareer(storage),advised);
assert.equal(writeAdvice(advised,1,'A','a different reply',true),advised);
assert.equal(settle(advised,result).slip.total,0);
assert.equal(settle(advised,result).state,advised);
for(const bonus of [-10,25,50,0]){
  const damaged=structuredClone(advised);
  damaged.paid[1].advice.bonus=bonus;
  const raw=JSON.stringify(damaged);
  storage.setItem(CITY_KEY,raw);
  assert.throws(()=>loadCareer(storage),/Unreadable/);
  assert.equal(storage.getItem(CITY_KEY),raw);
}
console.log('PASS · old v1 call, exact draft, four independent $10 cues, once-only payment, damaged bonuses refused');

const allMet=(id,r,i,text)=>checklist(id,r,i,text).items.every(item=>item.met);
for(const id of [1,2,3,4,5,6]){
  assert.deepEqual(Object.keys(calls[id].options),['A','B','C']);
  for(const key of ['A','B','C']){
    const next=writeAdvice(legacy,id,key,why,true),r=next.paid[id],choice=chosen(id,r);
    assert.equal(r.advice.bonus,40);
    assert.equal(summary(next).wallet,summary(legacy).wallet+40);
    assert.ok(choice.impacts.length>=3 && choice.impacts.length<=4);
    assert.ok(choice.impacts.every(row=>row.length===3 && row.every(Boolean)));
    assert.ok(choice.story && choice.alternative && choice.sign && choice.reaction);
    assert.ok(inbox(next).includes(choice.reaction));
    assert.ok(boardReviews(next,jobs[id-1].district).includes(choice.reaction));
    assert.ok(allMet(id,r,2,'I recommended '+key+' “'+choice.label+'” because this saves time but it risks a delay later.'));
    const copied=copyText(id,r,answer);
    for(const part of [...answer,why,choice.label,choice.story,choice.alternative,choice.reaction])assert.ok(copied.includes(part));
  }
}
console.log('PASS · all 18 options pay equally for the same advice, distinct stories, reactions, impact strips and Copy');

const strong=[
  'My test showed the desk computer sent a request through the switch to the server, then bookings opened.',
  'Theo could open bookings again, so patients spent less time waiting for appointments at reception.',
  'I recommended saving the money because the clinic keeps cash now, but another outage risks long delays.'
];
const weak=['The switch test passed.','Theo and patients.','Save money but risk.'];
const receipt=advised.paid[1];
for(let i=0;i<3;i++){
  assert.ok(allMet(1,receipt,i,strong[i]));
  assert.ok(checklist(1,receipt,i,weak[i]).items.every(x=>!x.met));
  const part=[...strong];part[i]=weak[i];
  assert.ok(!writeDebrief(advised,1,part,true).paid[1].clearExplainer);
}
const list=(i,text)=>checklist(1,receipt,i,text).items.map(x=>x.met);
assert.deepEqual(list(0,'The switch server LAN test via the computer with a cable in the clinic.'),[false,false,false]);
assert.deepEqual(list(0,'My test showed the router sent a request to the modem before the data arrived.'),[false,true,true]);
assert.deepEqual(list(0,'The switch and the server are in the same room at the clinic reception desk.'),[true,false,false]);
assert.deepEqual(list(1,'Theo can check the schedule again and Theo can get back to work.'),[true,true,false]);
assert.deepEqual(list(2,'I chose option A because it saves money but risks losing a morning of work.'),[true,true,true,false]);
assert.deepEqual(list(2,'I chose option B for the clinic and this is what I would do today.'),[false,false,false,true]);
assert.ok(!writeDebrief(legacy,1,strong,true).paid[1].clearExplainer);
assert.ok(!writeDebrief(advised,1,strong).paid[1].clearExplainer);
const finished=writeDebrief(advised,1,strong,true);
assert.equal(finished.paid[1].clearExplainer,true);
assert.deepEqual(summary(finished),{...summary(advised),stars:summary(advised).stars+1});
assert.equal(rating(receipt).stars,rating(finished.paid[1]).stars);
assert.equal(messages(finished).filter(m=>m.id==='explainer-1'&&m.sender==='Mags').length,1);
saveCareer(storage,finished);
assert.deepEqual(summary(writeDebrief(loadCareer(storage),1,strong,true)),summary(finished));
assert.deepEqual(summary(writeDebrief(finished,1,weak,true)),summary(finished));
assert.ok(!copyText(1,legacy.paid[1],answer).includes('Client advice'));
assert.ok(copyText(1,finished.paid[1],strong).includes('B. Save the money\n'+why));
console.log('PASS · job terms, prose gate, distinct people, selected advice, ten hints, finish-only badge and one extra star');

// Ticket 12. Exercise the public responder link with synthetic, exact text.
const special='  & # + é ’\nLine two <b> 📡  ';
const sample={...receipt,submitted:[special,answer[1],answer[2]],name:'PRIVATE-NAME',draft:['PRIVATE-DRAFT','','']};
const choice=calls[1].options.B;
const expected={
  'entry.846090048':'Job 1 · The front desk is dark · Harbour Street Clinic',
  'entry.359153139':special,'entry.1512357670':answer[1],'entry.219155851':answer[2],
  'entry.2105797109':'Save the money','entry.824693187':why,
  'entry.1722862336':choice.story+'\nPatients — 12 rescheduled · trust ↓\nTheo — A morning of calls\nClinic — About −$900 in missed bookings',
  'entry.662790247':'Not recorded in the clinic'
};
assert.deepEqual(formFields(sample,jobs[0]),expected);
const url=formUrl(sample,jobs[0]);
assert.ok(url.startsWith('https://docs.google.com/forms/d/e/1FAIpQLScmedXYcspQt4dv7wKFS5Euuny9Y-5mXeBFBkV7bJKzXdD64A/viewform?usp=pp_url&entry.'));
assert.ok(url.includes('%26%20%23%20%2B%20%C3%A9%20%E2%80%99%0A'));
assert.ok(!url.includes('PRIVATE-'));
assert.deepEqual([...new URL(url).searchParams],[['usp','pp_url'],...Object.entries(expected)]);
assert.equal(formUrl(sample,jobs[0],{embedded:true}),url+'&embedded=true');
const blank=formFields({submitted:[' ','',null],adviceDraft:{text:'draft only'}},jobs[3]);
assert.deepEqual(Object.values(blank).slice(1),[
  ...Array(3).fill('Not answered in the game'),...Array(3).fill('No client call taken'),'Not answered in the game'
]);
assert.equal(formFields(legacy.paid[1],jobs[0])['entry.359153139'],answer[0]);
console.log('PASS · eight required Form entries, exact Unicode, newlines, option label, impact strip, missing values and draft exclusion');

const huge='📡é& #+’'.repeat(4000);
const long={...sample,submitted:[huge,huge,huge],advice:{...sample.advice,text:huge}};
const capped=formUrl(long,jobs[0],{embedded:true});
assert.ok(capped.length<=7500);
assert.equal(capped,formUrl(long,jobs[0])+'&embedded=true');
const params=new URL(capped).searchParams;
for(const [key,value] of Object.entries(formFields(long,jobs[0]))){
  const got=params.get(key);
  if(value!==huge)assert.equal(got,value);
  else {
    assert.ok(got.endsWith('…(trimmed)') && got.length>100);
    assert.ok(huge.startsWith(got.slice(0,-'…(trimmed)'.length)));
  }
}
assert.equal(long.submitted[0],huge);
console.log('PASS · '+capped.length+' characters embedded, four marked cuts, full short fields and untouched local answers');

function streetReturn(id,steps){
  const actions=[['review'],['predict','Yes'],['test'],...steps,['test'],['compare',result.completedAt]];
  const run=actions.reduce((s,step)=>act(s,...step),fresh(id));
  storage.setItem(saveKey(id),encode(run));
  return {result:{...tally(run),completedAt:result.completedAt},submitted:answer};
}
const home=streetReturn(4,[['port','WAN'],['sticker'],['register',routerMAC]]);
const predicted=r=>formFields(r,jobs[r.result.visitId-1])['entry.662790247'];
assert.equal(predicted(home),visits[4].question+'\nI predicted “Yes”.\n'+visits[4].outcome);
assert.equal(predicted({...home,result:{...home.result,completedAt:'2026-12-18T12:00:00Z'}}),'Not answered in the game');
storage.setItem(saveKey(4)+'.practice',storage.getItem(saveKey(4)));
storage.setItem(saveKey(4),'{');
assert.equal(predicted(home),'Not answered in the game');
const setup=[['reserve',printerMAC],['pair','Priya'],['protocol','standard']];
const note=['note','PRIVATE-NOTE stays in the street'];
const p2p=streetReturn(6,[...setup,['sharing','p2p'],note]);
assert.match(predicted(p2p),/folder left with Priya/);
const nas=streetReturn(6,[...setup,['buy','nas'],['sharing','server'],note]);
assert.match(predicted(nas),/NAS stayed on the LAN/);
assert.ok(!formUrl(nas,jobs[5]).includes('PRIVATE-NOTE'));
console.log('PASS · matched street prediction and outcome, both studio away results, stale, corrupt and practice-only fallbacks');

assert.ok(Object.values(legacy.paid).every(r=>!Object.hasOwn(r,'sentToForm')));
assert.deepEqual(nextJob(legacy),{action:'send',job:jobs[0]});
const sent=confirmSent(finished,1);
assert.equal(new Date(sent.paid[1].sentToForm).toISOString(),sent.paid[1].sentToForm);
assert.deepEqual(summary(sent),summary(finished));
assert.equal(nextJob(sent).job.id,2);
assert.equal(goals(sent)[0],'Send Job 2 to your teacher.');
assert.equal(nextJob(confirmed(sent)).action,'practice');
assert.equal(goals(confirmed(sent)).length,3);
assert.match(inbox(sent),/Sent to teacher ✓/);
const archive=careerPage(sent,String);
for(const id of [1,2,3,4,5,6]){
  assert.ok(archive.includes('data-send="'+id+'"') && archive.includes('data-copy="'+id+'"'));
}
assert.match(archive,/Send again/);
saveCareer(storage,sent);
assert.deepEqual(loadCareer(storage),sent);
assert.equal(writeDebrief(sent,1,weak).paid[1].sentToForm,sent.paid[1].sentToForm);
assert.equal(writeDebrief(sent,1,strong,true).paid[1].sentToForm,sent.paid[1].sentToForm);
assert.equal(writeDebrief(sent,1,weak,true).paid[1].sentToForm,undefined);
assert.equal(writeAdvice(confirmSent(legacy,1),1,'B',why,true).paid[1].sentToForm,undefined);
const prior=structuredClone(sent);
prior.paid[1].sentToForm='2000-01-01T00:00:00.000Z';
assert.notEqual(confirmSent(prior,1).paid[1].sentToForm,prior.paid[1].sentToForm);
for(const bad of [true,null,0,'yesterday','2026-02-30T00:00:00.000Z']){
  const damaged=structuredClone(sent);
  damaged.paid[1].sentToForm=bad;
  const raw=JSON.stringify(damaged);
  storage.setItem(CITY_KEY,raw);
  assert.throws(()=>loadCareer(storage),/Unreadable/);
  assert.equal(storage.getItem(CITY_KEY),raw);
}
console.log('PASS · old saves, confirmation round-trip, resend, changed answers, late advice, nudge priority, archive, phone and unchanged rewards');
