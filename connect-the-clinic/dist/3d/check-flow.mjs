import {dropActions,addressAction,routeText,renderPortStatus} from './closeup-view.js';
import assert from 'node:assert/strict';
import {arrive,choose,cableActions,dispatchApprenticeship,deriveApprenticeship} from './actions.js';
let state=arrive();let count=0;
function send(action){const r=dispatchApprenticeship(state,action);assert.equal(r.accepted,true,r.message);state=r.state;count++;return r;}
function view(){return deriveApprenticeship(state);}
for(const [roleId,kind] of [['role.reception','desktop'],['infra.switch','switch4'],['role.records','server']])send(choose(roleId,kind));
const devices=view().devices;const [desk,sw,host]=['role.reception','infra.switch','role.records'].map(roleId=>devices.find(d=>d.roleId===roleId));
const port=(d,index=0)=>({deviceId:d.id,socketId:d.ports.filter(p=>p.medium==='ethernet')[index].id});
for(const d of devices)for(const a of cableActions('power',null,{deviceId:d.id,socketId:d.id+'.power'}))send(a);
for(const a of dropActions(view(),'phone',desk.id,port(desk).socketId))send(a);
assert.equal(view().lastResult.code,'PHONE_CORD_IN_RJ45');
send({type:'RUN_TEST',testId:'reception'});assert(routeText(view()).includes('✕ stopped here:'));
assert.equal(addressAction(view(),desk.id,'192.168.0.30','255.255.255.0'),null,'locked form yields no action');
assert.equal(view().canFinish,false);
for(const [from,to] of [[port(desk),port(sw)],[port(host),port(sw,1)]]){for(const a of dropActions(view(),'ethernet',from.deviceId,from.socketId))send(a);assert(view().pendingEnd);for(const a of dropActions(view(),'ethernet',to.deviceId,to.socketId))send(a);assert.equal(view().pendingEnd,null);} 
send({type:'RUN_TEST',testId:'reception'});
assert(routeText(view()).includes('✓ Bookings answered'));assert(renderPortStatus(view(),view().devices.find(d=>d.id===sw.id)).some(p=>p.text.includes('link up')));assert.equal(view().latestTest.pass,true);assert(view().checks.every(c=>c.met));assert.equal(view().canFinish,true);assert.equal(view().staff.reception,'working');
console.log(`PASS: ${count} UI-shared actions; wrong phone cord rejected; ${view().checks.length} checks met; canFinish true; Theo working.`);
console.log(JSON.stringify(view().latestTest,null,2));
// A changed network must not leave successful staff/completion visuals behind.
send({type:'NETWORK_ACTION',action:{type:'POWER_DEVICE',deviceId:sw.id,on:false}});
assert.equal(view().canFinish,false);assert.notEqual(view().staff.reception,'working');assert.equal(view().latestTest.stale,true);
console.log('PASS: power-off invalidates completion, working staff and the previous test.');

assert.equal(routeText(view()),'Out of date: test again');console.log('PASS: close-up drop sequence, failure/pass route text, stale result, locked settings action guard.');
