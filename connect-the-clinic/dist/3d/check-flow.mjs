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

// Visit 2 uses the same practice session, address form and cable constructors
// as the page. A syntactically valid duplicate fails at test time.
{
  const {startSession,inspect,runTest,joinWifi,moveAna,visitSlot,examRooms}=await import('./actions.js');
  const {mentorLine,staffLines}=await import('../apprentice/mentor.js');
  const data=new Map([['lanternline.3d-prototype.v1','preserve']]);
  const storage=()=>({getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)});
  let session=startSession(2,storage);
  const current=()=>deriveApprenticeship(session.state);
  const act=action=>{const r=session.send(action);assert(r.accepted,r.message);return r;};
  const role=id=>current().devices.find(d=>d.roleId===id);
  const desk=role('role.reception'),sw=role('infra.switch'),tablet=role('role.nurse'),ap=role('infra.ap');
  assert.equal(current().visit.id,'visit.2');assert.equal(desk.address,'192.168.1.50');
  assert.equal(current().checks.length,8);assert.equal(current().cables.length,2);
  assert(!current().canFinish&&!ap.powered&&!tablet.wifiApId);
  assert(staffLines(current()).some(l=>l.person==='nurse'&&l.text.includes('Wi-Fi')));
  assert.equal(data.has(visitSlot),false);
  act(inspect(desk.id));assert(current().checks.find(c=>c.id==='inspect.desk').met);
  const reject=session.send(addressAction(current(),desk.id,'10.12.1.25','255.256.0.0'));
  assert(!reject.accepted&&routeText(current(),reject.message).includes(reject.message));
  act(addressAction(current(),desk.id,current().network.serverAddress,current().network.mask));
  act(runTest('reception'));
  assert(!current().latestTest.pass);assert.equal(current().latestTest.code,'ADDRESS_DUPLICATE');
  assert(routeText(current()).includes(current().latestTest.message));assert(!current().canFinish);
  console.log('PASS: Visit 2 inspection, rejected mask and duplicate .10 diagnosis in the desk route.');
  act(addressAction(current(),desk.id,'10.12.1.25',current().network.mask));
  act(runTest('reception'));assert(current().latestTest.pass);assert.equal(current().staff.reception,'working');
  for(const a of dropActions(current(),'power',ap.id,ap.id+'.power'))act(a);
  for(const a of dropActions(current(),'ethernet',ap.id,port(ap).socketId))act(a);
  session=startSession(2,storage);
  assert.equal(current().pendingEnd.deviceId,ap.id);
  for(const a of dropActions(current(),'ethernet',sw.id,port(sw,2).socketId))act(a);
  act(joinWifi(tablet.id,ap.id));
  for(const [id,label] of Object.entries(examRooms)){
    act(moveAna(id));act(runTest('nurse'));
    const v=current(),t=v.latestTest;
    assert(t.pass);assert.equal(t.locationId,id);
    assert.deepEqual(t.pathIds,[tablet.id,tablet.ports[0].id,ap.id,role('infra.ap').ports[0].cableId,
      sw.id,role('role.records').ports[0].cableId,role('role.records').id]);
    assert(routeText(v).includes('Wi-Fi')&&routeText(v).includes('room '+label));
    assert(staffLines(v).some(l=>l.person==='nurse'&&l.text.includes('Workspace open')));
    assert.equal(v.canFinish,label==='B');
  }
  assert(current().checks.every(c=>c.met));assert.equal(current().checks.length,8);
  const finish=dispatchApprenticeship(session.state,{type:'FINISH_VISIT'});
  assert(finish.accepted);assert(mentorLine(deriveApprenticeship(finish.state)).text.includes('both rooms'));
  console.log('PASS: .25 bookings, AP power and uplink, association, wireless routes A and B, 8/8 and Mags’s ending.');
  session=startSession(2,storage);assert(current().canFinish);
  act({type:'NETWORK_ACTION',action:{type:'POWER_DEVICE',deviceId:ap.id,on:false}});
  assert(!current().canFinish&&current().latestTest.stale);
  act({type:'RESTART_VISIT'});act(inspect(role('role.reception').id));
  session=startSession(2,storage);assert.equal(current().inspections.length,1);assert(!current().canFinish);
  data.set(visitSlot,'[{"type":"FINISH_VISIT"}]');
  act(runTest('reception'));assert(session.warning);
  session=startSession(2,storage);assert(session.warning);act(runTest('reception'));
  assert.equal(data.get(visitSlot),'[{"type":"FINISH_VISIT"}]');
  startSession(1,()=>assert.fail('Visit 1 must not access storage'));
  assert.equal(data.get('lanternline.3d-prototype.v1'),'preserve');
  console.log('PASS: Visit 2 replay, stale test, restart, changed-tab and damaged-save protection, no Visit 1 storage access.');
}
