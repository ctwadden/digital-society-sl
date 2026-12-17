import test from 'node:test';
import assert from 'node:assert/strict';
import {createApprenticeship,dispatchApprenticeship,deriveApprenticeship,createApprenticeshipEvidence} from '../../dist/apprentice/engine.js';
import {createProgramme,dispatchProgramme,validateProgrammeSave,serializeProgrammeProgress} from '../../dist/opening/programme.js';
import {engineDriver,programmeDriver,train,netdevices,MODULE1_CARD_ANSWERS,MODULE1_EXIT_ANSWERS,MODULE3_CARD_ANSWERS} from './helpers.js';
import {labReceivers} from '../../dist/apprentice/modules.js';

const v=s=>deriveApprenticeship(s);
function run(s,action,ok=true){const r=dispatchApprenticeship(s,action);assert.equal(r.accepted,ok,`${action.type} → ${r.code}: ${r.message}`);return r;}
const answer=(s,questionId,optionId,ok=true)=>run(s,{type:'ANSWER_MODULE',questionId,optionId},ok);
const sortAll=s=>{for(const [cableType,job] of [['ethernet','network'],['power','power'],['hdmi','display'],['usb','peripheral'],['phone','phone-line']])s=run(s,{type:'SORT_CABLE',cableType,job}).state;return s;};
const fresh=()=>run(createApprenticeship({campaignId:'m.1',trainingGate:'full-lessons'}),{type:'OPEN_TRAINING'}).state;

test('a wrong module answer explains why and is not stored; a right one is',()=>{
  let s=fresh();
  assert.equal(v(s).training.module.required,true);
  const wrong=answer(s,'check.cables.jobs','ethernet');
  assert.equal(wrong.code,'MODULE_WRONG');assert.match(wrong.message,/network data/);
  assert.deepEqual(v(wrong.state).training.module.answered,{});
  const right=answer(wrong.state,'check.cables.jobs','hdmi');
  assert.equal(right.code,'MODULE_OK');
  assert.equal(v(right.state).training.module.answered['check.cables.jobs'],'hdmi');
});

test('unknown questions and options are refused',()=>{
  const s=fresh();
  answer(s,'check.nope','hdmi',false);answer(s,'check.cables.jobs','nope',false);
});

test('the exit check opens only after the bench drill',()=>{
  const s=fresh();
  assert.equal(answer(s,'exit.cables.wall','stops',false).code,'DRILL_FIRST');
});

test('a prediction is made once, before the first test, and only in the cables drill',()=>{
  let s=sortAll(fresh());
  assert.equal(run(s,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.light'},false).code,'PREDICT_NOT_HERE');
  s=run(s,{type:'START_DRILL',drillId:'drill.cables.bench'}).state;
  run(s,{type:'PREDICT_TEST',choice:'maybe',reasonId:'reason.light'},false);
  run(s,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.nope'},false);
  const late=run(run(s,{type:'RUN_TEST',testId:'reception'}).state,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.light'},false);
  assert.equal(late.code,'PREDICT_TOO_LATE');
  s=run(s,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.light'}).state;
  assert.equal(v(s).training.module.predicted,true);
  assert.deepEqual({choice:v(s).prediction.choice,reasonId:v(s).prediction.reasonId},{choice:'no',reasonId:'reason.light'});
  assert.equal(run(s,{type:'PREDICT_TEST',choice:'yes',reasonId:'reason.unsure'},false).code,'PREDICT_DONE');
});

test('under the lessons rules the Cable wall card needs the module as well as the drill',()=>{
  const d=engineDriver(createApprenticeship({campaignId:'m.2',trainingGate:'full-lessons'}));
  train(d);
  const station=d.view.training.stations.find(x=>x.id==='station.cables');
  assert.equal(station.earned,true);assert.equal(d.view.training.module.done,true);
  const text=createApprenticeshipEvidence(d.state).text;
  assert.match(text,/Module 1 \(cables\)/);
});

test('the drill alone does not earn the card under the lessons rules',()=>{
  let s=sortAll(fresh());
  s=run(s,{type:'START_DRILL',drillId:'drill.cables.bench'}).state;
  // Play the drill without the module: the engine must not award the card.
  const d=engineDriver(s);const dev=r=>d.view.devices.find(x=>x.roleId===r);
  const sw=dev('infra.switch'),pc=dev('role.reception');
  d.act({type:'RUN_TEST',testId:'reception'});
  d.act({type:'HOLD_CABLE',cableType:'power'});d.act({type:'PLUG',deviceId:sw.id,socketId:`${sw.id}.power`});
  d.act({type:'HOLD_CABLE',cableType:'ethernet'});d.act({type:'PLUG',deviceId:pc.id,socketId:`${pc.id}.eth1`});d.act({type:'PLUG',deviceId:sw.id,socketId:`${sw.id}.eth2`});
  d.act({type:'RUN_TEST',testId:'reception'});d.act({type:'FINISH_VISIT'});
  assert.equal(d.view.training.stations.find(x=>x.id==='station.cables').earned,false);
  for(const [q,o] of [...MODULE1_CARD_ANSWERS,...MODULE1_EXIT_ANSWERS])d.act({type:'ANSWER_MODULE',questionId:q,optionId:o});
  // Still no prediction was made, so the module is not done.
  assert.equal(d.view.training.module.done,false);
});

test('0.12 rack rules are unchanged: the module is extra practice there',()=>{
  const d=engineDriver(createApprenticeship({campaignId:'m.3',trainingGate:'full-rack'}));
  train(d);
  assert.equal(d.view.training.module.required,false);
  assert.ok(d.view.training.stations.filter(x=>x.card).every(x=>x.earned));
});

test('a 0.12 programme save still loads, and is reported as migrated',()=>{
  const d=programmeDriver(createProgramme({campaignId:'m.4'}));
  d.state.apprenticeRules='gated-full-rack';d.state.apprentice.training.gate='full-rack';
  train(d);
  const saved=JSON.parse(serializeProgrammeProgress(d.state));saved.buildVersion='0.12.0';
  const r=validateProgrammeSave(saved);
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,true);
});

test('a new programme save with module answers replays exactly',()=>{
  const d=programmeDriver(createProgramme({campaignId:'m.5'}));
  train(d);
  const r=validateProgrammeSave(serializeProgrammeProgress(d.state));
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,undefined);
});

// ---------- 0.14 Module 2: the right computer for the job ----------
test('Module 2: its exit check opens only after the Device locker drill',()=>{
  let s=run(createApprenticeship({campaignId:'m2.1',trainingGate:'full-modules'}),{type:'OPEN_TRAINING'}).state;
  assert.equal(v(s).training.modules['module.devices'].required,true);
  assert.equal(answer(s,'exit.devices.hospital','server',false).code,'DRILL_FIRST');
  const wrong=answer(s,'check.devices.built','desktop');assert.equal(wrong.code,'MODULE_WRONG');
  s=answer(wrong.state,'check.devices.built','tablet').state;
  assert.equal(v(s).training.modules['module.devices'].answered['check.devices.built'],'tablet');
});

test('Module 2: under the modules rules the Device locker card needs the module',()=>{
  const d=engineDriver(createApprenticeship({campaignId:'m2.2',trainingGate:'full-modules'}));
  train(d);
  assert.equal(d.view.training.stations.find(x=>x.id==='station.devices').earned,true);
  assert.equal(d.view.training.modules['module.devices'].done,true);
  const text=createApprenticeshipEvidence(d.state).text;
  assert.match(text,/Module 1 \(cables\): 7 of 7/);assert.match(text,/Module 2 \(devices\): 6 of 6/);
});

test('Module 2 is extra practice under the 0.13 lessons rules',()=>{
  const d=engineDriver(createApprenticeship({campaignId:'m2.3',trainingGate:'full-lessons'}));
  train(d);
  assert.equal(d.view.training.modules['module.devices'].required,false);
  assert.equal(d.view.training.modules['module.cables'].required,true);
  assert.ok(d.view.training.stations.filter(x=>x.card).every(x=>x.earned));
});

test('a 0.13 programme save still loads, and is reported as migrated',()=>{
  const d=programmeDriver(createProgramme({campaignId:'m2.4'}));
  d.state.apprenticeRules='gated-full-lessons';d.state.apprentice.training.gate='full-lessons';
  train(d);
  const saved=JSON.parse(serializeProgrammeProgress(d.state));saved.buildVersion='0.13.0';
  const r=validateProgrammeSave(saved);
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,true);
  assert.equal(r.state.apprentice.training.gate,'full-lessons');
});

// ---------- 0.15 Module 3: hubs, switches, access points and routers ----------
const fresh3=()=>run(createApprenticeship({campaignId:'m3.1',trainingGate:'full-modules3'}),{type:'OPEN_TRAINING'}).state;
const labAns=(s,taskId,answer,ok=true)=>run(s,{type:'LAB_ANSWER',taskId,answer},ok);

test('Lab 2 rule: a hub copies to every other device; a switch delivers only to the destination',()=>{
  assert.deepEqual(labReceivers('hub','pc1','pc3'),['pc2','pc3','pc4','printer']);
  assert.deepEqual(labReceivers('switch','pc1','pc3'),['pc3']);
});

test('Lab 2: answers are marked by the engine in order, and only right answers are kept',()=>{
  let s=fresh3();
  assert.equal(v(s).training.lab.box,'hub');
  assert.equal(run(s,{type:'LAB_SWAP'},false).code,'LAB_ORDER','predict the hub first');
  assert.equal(labAns(s,'lab.router','router',false).code,'LAB_ORDER');
  const wrong=labAns(s,'lab.hub','pc3');assert.equal(wrong.code,'LAB_WRONG');
  assert.deepEqual(v(wrong.state).training.lab.answered,{});
  s=labAns(wrong.state,'lab.hub','printer,pc4,pc3,pc2').state;   // order of ticks doesn't matter
  assert.equal(v(s).training.lab.answered['lab.hub'],'pc2,pc3,pc4,printer');
  assert.equal(labAns(s,'lab.switch','pc3',false).code,'LAB_ORDER','swap first');
  s=run(s,{type:'LAB_SWAP'}).state;assert.equal(v(s).training.lab.box,'switch');
  assert.equal(run(s,{type:'LAB_SWAP'},false).code,'LAB_DONE');
  labAns(s,'lab.switch','pc1',false);labAns(s,'lab.switch','',false);labAns(s,'lab.switch','pc3,pc3',false);
  assert.equal(labAns(s,'lab.switch','pc2,pc3').code,'LAB_WRONG');
  s=labAns(s,'lab.switch','pc3').state;
  assert.equal(labAns(s,'lab.router','switch').code,'LAB_WRONG');
  s=labAns(labAns(s,'lab.router','router').state,'lab.uplink','ap-switch').state;
  assert.equal(v(s).training.lab.done,true);
});

test('Module 3 exit check opens only after the Lab 2 bench',()=>{
  const s=fresh3();
  assert.equal(answer(s,'exit.net.lab','switch',false).code,'DRILL_FIRST');
  const d=engineDriver(s);netdevices(d);
  assert.equal(answer(d.state,'exit.net.lab','switch').code,'MODULE_OK');
});

test('under the 0.15 rules the Network rack card needs Module 3; under 0.14 rules it is extra practice',()=>{
  const d=engineDriver(createApprenticeship({campaignId:'m3.2',trainingGate:'full-modules3'}));train(d);
  assert.equal(d.view.training.stations.find(x=>x.id==='station.addressing').earned,true);
  assert.equal(d.view.training.modules['module.netdevices'].done,true);
  assert.match(createApprenticeshipEvidence(d.state).text,/Lab 2 bench \(hubs and switches\): 4 of 4 tasks done; hub swapped for a switch/);
  const old=engineDriver(createApprenticeship({campaignId:'m3.3',trainingGate:'full-modules'}));train(old);
  assert.equal(old.view.training.modules['module.netdevices'].required,false);
  assert.ok(old.view.training.stations.filter(x=>x.card).every(x=>x.earned));
});

test('without Module 3 the Network rack card is not earned under the 0.15 rules',()=>{
  // Earn every card under the 0.14 rules (no Module 3), then judge the same work under the 0.15 rules.
  const t=engineDriver(createApprenticeship({campaignId:'m3.4',trainingGate:'full-modules'}));train(t);
  t.state.training.gate='full-modules3';
  assert.equal(deriveApprenticeship(t.state).training.stations.find(x=>x.id==='station.addressing').earned,false);
});

test('a 0.14 programme save still loads, and is reported as migrated',()=>{
  const d=programmeDriver(createProgramme({campaignId:'m3.5'}));
  d.state.apprenticeRules='gated-full-modules';d.state.apprentice.training.gate='full-modules';
  train(d);
  const saved=JSON.parse(serializeProgrammeProgress(d.state));saved.buildVersion='0.14.0';
  const r=validateProgrammeSave(saved);
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,true);
  assert.equal(r.state.apprentice.training.gate,'full-modules');
});

// ---- Module 4 (0.17): addresses and masks, Network rack part 2 ----
import {MODULE4_CARD_ANSWERS,MODULE4_EXIT_ANSWERS,MODULE3_EXIT_ANSWERS,rack as rackDrill} from './helpers.js';
import {MODULES,MODULE_ADDRESSES} from '../../dist/apprentice/modules.js';
const fresh4=(gate='full-modules4')=>run(createApprenticeship({campaignId:'m4.'+gate,trainingGate:gate}),{type:'OPEN_TRAINING'}).state;
const m4=s=>v(s).training.modules['module.addresses'];
const classifyAll=s=>{for(const [address,verdict] of [['172.20.8.0','network'],['172.20.8.77','usable'],['172.20.8.10','taken'],['172.20.9.5','other-network'],['172.20.8.255','broadcast'],['10.12.1.40','other-network']])s=run(s,{type:'CLASSIFY_ADDRESS',address,verdict}).state;return s;};

test('Module 4: four cards with one check each, a prediction and three exit questions; finer codes stay pending',()=>{
  assert.equal(MODULE_ADDRESSES.cards.length,4);assert.equal(MODULE_ADDRESSES.exit.length,3);
  for(const c of MODULE_ADDRESSES.cards){assert.ok(c.picture&&c.analogy&&c.body);assert.equal(c.check.options.filter(o=>o.correct).length,1);for(const o of c.check.options)assert.ok(o.feedback.length>10);}
  assert.equal(MODULES.at(-1),MODULE_ADDRESSES);
  for(const m of MODULES.slice(0,3))assert.match(m.form,/^https:\/\/(docs\.google\.com\/forms\/d\/|forms\.gle\/)/,`${m.id} links its check-in Form`);
  assert.equal(MODULE_ADDRESSES.form,null,'no Module 4 Form exists yet, so the game links none');
});

test('Module 4: a wrong answer explains why and is not stored; the exit check waits for the rack drill',()=>{
  let s=fresh4();
  assert.equal(m4(s).required,true);
  const wrong=answer(s,'check.addr.taken','biggest');assert.equal(wrong.code,'MODULE_WRONG');assert.match(wrong.message,/broadcast/);
  assert.equal(m4(wrong.state).answered['check.addr.taken'],undefined);
  assert.equal(answer(s,'exit.addr.pick','free',false).code,'DRILL_FIRST');
});

test('Module 4: the rack drill takes one prediction, before the first test, from its own reasons',()=>{
  let s=classifyAll(fresh4());
  s=run(s,{type:'START_DRILL',drillId:'drill.addressing.bench'}).state;
  assert.equal(run(s,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.light'},false).code,'PREDICT_INVALID','Module 1 reasons do not belong to the rack');
  assert.equal(run(run(s,{type:'RUN_TEST',testId:'reception'}).state,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.moved'},false).code,'PREDICT_TOO_LATE');
  s=run(s,{type:'PREDICT_TEST',choice:'yes',reasonId:'reason.cabled'}).state;
  assert.equal(m4(s).predicted,true);assert.equal(v(s).training.module.predicted,false,'the Cable wall prediction is separate');
  assert.equal(run(s,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.unsure'},false).code,'PREDICT_DONE');
  const entry=s.training.log.find(x=>x.type==='PREDICT_TEST');assert.equal(entry.drillId,'drill.addressing.bench');
});

test('Module 4: the rack drill brief and checklist describe the situation, not the fix',async()=>{
  const {DRILLS}=await import('../../dist/apprentice/engine.js');
  const d=DRILLS.find(x=>x.id==='drill.addressing.bench');
  for(const text of [d.title,d.brief,d.goal])assert.doesNotMatch(text,/address|mask|172\.20/i,text);
});

test('under the 0.17 rules the Network rack card needs Module 4; under 0.16 rules it is extra practice',()=>{
  // Everything for the rack except Module 4.
  const play=gate=>{
    const d=engineDriver(createApprenticeship({campaignId:'m4.card.'+gate,trainingGate:gate}));d.act({type:'OPEN_TRAINING'});
    d.state=classifyAll(d.state);netdevices(d);for(const [q,o] of MODULE3_EXIT_ANSWERS)d.act({type:'ANSWER_MODULE',questionId:q,optionId:o});
    d.act({type:'START_DRILL',drillId:'drill.addressing.bench'});d.act({type:'RUN_TEST',testId:'reception'});const pc=d.view.devices.find(x=>x.roleId==='role.reception');
    d.act({type:'INSPECT_DEVICE',deviceId:pc.id});d.act({type:'NETWORK_ACTION',action:{type:'SET_STATIC_ADDRESS',deviceId:pc.id,address:'172.20.8.77',mask:'255.255.255.0'}});d.act({type:'RUN_TEST',testId:'reception'});d.act({type:'FINISH_VISIT'});
    rackDrill(d);return d;};
  const earned=d=>d.view.training.stations.find(x=>x.id==='station.addressing').earned;
  const old=play('full-hospital');assert.equal(old.view.training.modules['module.addresses'].required,false);assert.equal(earned(old),true);
  const d=play('full-modules4');assert.equal(earned(d),false,'0.17: no Module 4, no card');
  for(const [q,o] of MODULE4_CARD_ANSWERS)d.act({type:'ANSWER_MODULE',questionId:q,optionId:o});
  for(const [q,o] of MODULE4_EXIT_ANSWERS)d.act({type:'ANSWER_MODULE',questionId:q,optionId:o});
  assert.equal(earned(d),false,'the prediction is part of the module');
  // A fresh drill with a prediction first.
  d.act({type:'START_DRILL',drillId:'drill.addressing.bench'});d.act({type:'PREDICT_TEST',choice:'no',reasonId:'reason.street'});d.act({type:'RUN_TEST',testId:'reception'});
  const pc=d.view.devices.find(x=>x.roleId==='role.reception');d.act({type:'INSPECT_DEVICE',deviceId:pc.id});
  d.act({type:'NETWORK_ACTION',action:{type:'SET_STATIC_ADDRESS',deviceId:pc.id,address:'172.20.8.88',mask:'255.255.255.0'}});d.act({type:'RUN_TEST',testId:'reception'});d.act({type:'FINISH_VISIT'});
  assert.equal(earned(d),true);
  const text=createApprenticeshipEvidence(d.state).text;
  assert.match(text,/Module 4 \(addresses\): 7 of 7/);assert.match(text,/Module 4[^\n]*Drill predictions before testing: no \(street\)/);
});

test('a 0.16 programme save still loads under its own rules, and is reported as migrated',()=>{
  const d=programmeDriver(createProgramme({campaignId:'m4.p16'}));
  d.state.apprenticeRules='gated-full-hospital';d.state.apprentice.training.gate='full-hospital';
  train(d);
  const saved=JSON.parse(serializeProgrammeProgress(d.state));saved.buildVersion='0.16.0';
  const r=validateProgrammeSave(saved);
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,true);assert.equal(r.state.apprentice.training.gate,'full-hospital');
  assert.equal(r.state.buildVersion,'0.17.0');
  const bad=JSON.parse(serializeProgrammeProgress(d.state));bad.buildVersion='0.16.0';bad.apprenticeRules='gated-full-modules4';
  assert.equal(validateProgrammeSave(bad).valid,false,'a 0.16 file cannot claim the 0.17 rules');
});

test('a new 0.17 programme with Module 4 work replays exactly',()=>{
  const d=train(programmeDriver(createProgramme({campaignId:'m4.p17'})));
  assert.equal(d.view.training.modules['module.addresses'].done,true);
  const r=validateProgrammeSave(serializeProgrammeProgress(d.state));
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,undefined);
});

test('rack drill: a failed test announces a symptom only, never the address or the network',()=>{
  let s=classifyAll(fresh4());
  s=run(s,{type:'START_DRILL',drillId:'drill.addressing.bench'}).state;
  s=run(s,{type:'PREDICT_TEST',choice:'no',reasonId:'reason.moved'}).state;
  const r=run(s,{type:'RUN_TEST',testId:'reception'});
  assert.equal(r.code,'ADDRESS_WRONG_SUBNET','the model still records the real cause for evidence');
  assert.doesNotMatch(r.message,/\d+\.\d+|uses|network|address|mask/i,r.message);
});

test('Module 4 answers: the right option moves around and is never clearly the longest',()=>{
  const qs=[...MODULE_ADDRESSES.cards.map(c=>c.check),...MODULE_ADDRESSES.exit];
  const positions=qs.map(x=>x.options.findIndex(o=>o.correct));
  assert.ok(new Set(positions).size>=3,`positions ${positions}`);
  assert.ok(positions.filter(p=>p===1).length<=1,'second place is not the usual answer');
  for(const x of qs){const right=x.options.find(o=>o.correct).label.length,others=x.options.filter(o=>!o.correct).map(o=>o.label.length);
    assert.ok(right<=Math.max(...others)+2,`${x.id}: right answer is the longest`);}
});

test('Modules 1–4 checks: three or more real choices, one right, never clearly the longest, positions spread',async()=>{
  const {MODULES}=await import('../../dist/apprentice/modules.js');
  for(const m of MODULES){
    const qs=[...m.cards.map(c=>c.check),...m.exit];
    const positions=qs.map(x=>x.options.findIndex(o=>o.correct));
    for(const x of qs){
      assert.ok(x.options.length>=3,`${x.id}: only ${x.options.length} choices`);
      assert.equal(x.options.filter(o=>o.correct).length,1,`${x.id}: one right answer`);
      for(const o of x.options)assert.ok(o.feedback.length>10,`${x.id}/${o.id}: feedback`);
      const right=x.options.find(o=>o.correct).label.length,others=x.options.filter(o=>!o.correct).map(o=>o.label.length);
      assert.ok(right<=Math.max(...others)+2,`${x.id}: right answer is the longest`);
    }
    const most=Math.max(...[0,1,2,3].map(p=>positions.filter(x=>x===p).length));
    assert.ok(most<=Math.ceil(qs.length/2),`Module ${m.number}: right answers bunch in one place (${positions})`);
  }
});
