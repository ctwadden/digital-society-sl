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
