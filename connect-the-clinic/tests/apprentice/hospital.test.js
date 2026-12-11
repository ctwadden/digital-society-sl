import test from 'node:test';
import assert from 'node:assert/strict';
import {createApprenticeship,deriveApprenticeship,createApprenticeshipEvidence,HEALTH_QUESTIONS} from '../../dist/apprentice/engine.js';
import {createProgramme,validateProgrammeSave,serializeProgrammeProgress} from '../../dist/opening/programme.js';
import {engineDriver,programmeDriver,pack,visit1,visit2,visit3,cable} from './helpers.js';

const H='visit.hospital';
const dev=(d,roleId)=>d.view.devices.find(x=>x.roleId===roleId);
const check=(d,id)=>d.view.checks.find(c=>c.id===id);
const RIGHT=Object.fromEntries(HEALTH_QUESTIONS.map(q=>[q.id,q.options.find(o=>o.correct).id]));
/** A learner who has led Visit 3, standing in the yard with a packed bag. */
const ready=(id='h.1')=>visit3(visit2(visit1(pack(engineDriver(createApprenticeship({campaignId:id,trainingGate:'full-hospital'}))))));
const restart=(d,on=true)=>d.act({type:'NETWORK_ACTION',action:{type:'SET_SERVICE_STATE',enabled:on}});

/** The whole hospital visit, played from evidence. */
function hospital(d,{policyId='policy.roles-separated'}={}){
  d.act({type:'START_VISIT',visitId:H});
  d.act({type:'RUN_TEST',testId:'reception'});d.act({type:'RUN_TEST',testId:'nurse'});
  restart(d);d.act({type:'RUN_TEST',testId:'reception'});
  cable(d,dev(d,'infra.ap'),1,dev(d,'infra.switch'),3);
  d.act({type:'RUN_TEST',testId:'nurse'});d.act({type:'NETWORK_ACTION',action:{type:'MOVE_NURSE',locationId:'location.exam-b'}});d.act({type:'RUN_TEST',testId:'nurse'});
  for(const [questionId,optionId] of Object.entries(RIGHT))d.act({type:'ANSWER_HEALTH',questionId,optionId});
  d.act({type:'NETWORK_ACTION',action:{type:'SET_PERMISSIONS',policyId}});d.act({type:'RUN_TEST',testId:'access'});
  d.act({type:'SAVE_EXPLANATION',text:'The records service had stopped and the access point cable was out. Patients were at risk because nurses could not see the chart. I kept access by role. This was the right call as long as there is a logged emergency login.',oral:false});
  return d;
}

test('new programmes use the 0.17 rules (hospital included), and the hospital opens only after Visit 3',()=>{
  const p=programmeDriver(createProgramme({campaignId:'h.0'}));
  assert.equal(p.state.apprenticeRules,'gated-full-modules4');assert.equal(p.view.hospital.available,true);assert.equal(p.view.hospital.unlocked,false);
  const d=visit2(visit1(pack(engineDriver(createApprenticeship({campaignId:'h.0b',trainingGate:'full-hospital'})))));
  assert.equal(d.act({type:'START_VISIT',visitId:H},false).code,'VISIT_LOCKED');
  visit3(d);assert.equal(d.view.hospital.unlocked,true);
});

test('two faults give two different symptoms, and a power light is not proof the service runs',()=>{
  const d=ready('h.2');d.act({type:'START_VISIT',visitId:H});
  const server=dev(d,'role.records');assert.equal(server.powered,true);assert.equal(d.view.serviceEnabled,false);
  assert.equal(d.act({type:'RUN_TEST',testId:'reception'}).code,'SERVICE_UNAVAILABLE');
  assert.equal(d.act({type:'RUN_TEST',testId:'nurse'}).code,'PORT_DISCONNECTED');
  d.act({type:'INSPECT_DEVICE',deviceId:server.id});assert.equal(d.view.inspections[0].serviceOff,true);
  assert.equal(check(d,'svc.observed').met,true);assert.equal(check(d,'link.observed').met,true);
});

test('a fix made before any evidence does not count until the fault is observed and fixed again',()=>{
  const d=ready('h.3');d.act({type:'START_VISIT',visitId:H});
  restart(d);d.act({type:'RUN_TEST',testId:'reception'});
  assert.equal(check(d,'svc.observed').met,false);assert.equal(check(d,'svc.repaired').met,false);
  restart(d,false);d.act({type:'RUN_TEST',testId:'reception'});restart(d);d.act({type:'RUN_TEST',testId:'reception'});
  assert.equal(check(d,'svc.repaired').met,true);
});

test('Health questions open only after both repairs; wrong first tries are recorded',()=>{
  const d=ready('h.4');d.act({type:'START_VISIT',visitId:H});
  assert.equal(d.act({type:'ANSWER_HEALTH',questionId:'health.who',optionId:'patients'},false).code,'HEALTH_LATER');
  d.act({type:'RUN_TEST',testId:'reception'});d.act({type:'RUN_TEST',testId:'nurse'});restart(d);cable(d,dev(d,'infra.ap'),1,dev(d,'infra.switch'),3);
  assert.equal(d.act({type:'ANSWER_HEALTH',questionId:'health.who',optionId:'nobody'}).code,'HEALTH_WRONG');
  assert.equal(d.act({type:'ANSWER_HEALTH',questionId:'health.who',optionId:'patients'}).code,'HEALTH_OK');
  assert.deepEqual(d.view.hospital.attempt.answered,{'health.who':'patients'});
  assert.equal(JSON.stringify(d.view.hospital.attempt.questions).includes('correct'),false);
});

test('open access to patient records is refused, and the full visit records evidence without touching the van',()=>{
  const d=hospital(ready('h.5'),{policyId:'policy.broad-access'});
  assert.equal(check(d,'access.decision').met,false);assert.equal(d.act({type:'FINISH_VISIT'},false).code,'VISIT_INCOMPLETE');
  d.act({type:'NETWORK_ACTION',action:{type:'SET_PERMISSIONS',policyId:'policy.roles-separated'}});d.act({type:'RUN_TEST',testId:'access'});
  d.act({type:'RUN_TEST',testId:'nurse'});d.act({type:'NETWORK_ACTION',action:{type:'MOVE_NURSE',locationId:'location.exam-a'}});d.act({type:'RUN_TEST',testId:'nurse'});
  d.act({type:'SAVE_EXPLANATION',text:'Updated after the access change.',oral:false});
  const unmet=d.view.checks.filter(c=>!c.met).map(c=>c.id);assert.deepEqual(unmet,[]);
  const truckBefore=d.view.truckEarned;
  d.act({type:'FINISH_VISIT'});
  assert.equal(d.view.hospital.completed,true);assert.equal(d.view.truckEarned,truckBefore);
  const text=createApprenticeshipEvidence(d.state).text;
  assert.match(text,/Hospital visit \(Health, IBDS 4\.4\).*completed/);assert.match(text,/3\/3 visits recorded/);assert.match(text,/Updated after the access change\./);
});

test('older rules never offer the hospital',()=>{
  const d=visit3(visit2(visit1(pack(engineDriver(createApprenticeship({campaignId:'h.6',trainingGate:'full-modules3'}))))));
  assert.equal(d.view.hospital.available,false);assert.equal(d.act({type:'START_VISIT',visitId:H},false).code,'VISIT_UNKNOWN');
});

test('a 0.15 programme save still loads under its own rules, and is reported as migrated',()=>{
  const d=programmeDriver(createProgramme({campaignId:'h.7'}));
  d.state.apprenticeRules='gated-full-modules3';d.state.apprentice.training.gate='full-modules3';
  visit1(pack(d));
  const saved=JSON.parse(serializeProgrammeProgress(d.state));saved.buildVersion='0.15.0';
  const r=validateProgrammeSave(saved);
  assert.equal(r.valid,true,r.error);assert.equal(r.migrated,true);assert.equal(r.state.apprentice.training.gate,'full-modules3');
});

test('a finished 0.17 hospital save replays exactly',()=>{
  const d=programmeDriver(createProgramme({campaignId:'h.8'}));
  visit3(visit2(visit1(pack(d))));hospital(d);d.act({type:'FINISH_VISIT'});
  const r=validateProgrammeSave(serializeProgrammeProgress(d.state));
  assert.equal(r.valid,true,r.error);assert.equal(deriveApprenticeship(r.state.apprentice).hospital.completed,true);
});
