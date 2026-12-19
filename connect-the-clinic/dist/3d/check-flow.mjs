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

// Visit 3 uses the same dispatchers, session replay, and tester selectors as
// the page. The access IDs are observations of a single engine action.
{
  const {startSession,runTest,ask,inspect,permissions,explain,visitSlot,leadSlot}=await import('./actions.js');
  const {accessLabels,accessResult,displayPath,noteReady,uplinkStatus}=await import('./closeup-view.js');
  const {mentorLine,staffLines}=await import('../apprentice/mentor.js');
  const store=new Map([[visitSlot,'untouched']]);
  const storage=()=>({getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)});
  let session=startSession(3,storage);
  const current=()=>deriveApprenticeship(session.state);
  const role=id=>current().devices.find(d=>d.roleId===id);
  const check=id=>current().checks.find(c=>c.id===id).met;
  const act=action=>{const r=session.send(action);assert(r.accepted,r.message);return r;};
  const manager=()=>staffLines(current()).find(l=>l.person==='manager');
  assert.equal(current().visit.support,'lead');
  assert.equal(current().policy.id,'policy.broad-access');
  assert(manager().text.includes('leave it all open'));
  assert(!current().fault.observed&&!noteReady(current()));
  assert(!store.has(leadSlot));
  const tablet=role('role.nurse'),ap=role('infra.ap'),sw=role('infra.switch');
  assert.equal(tablet.wifiApId,ap.id);
  assert(uplinkStatus(current()).startsWith('No Ethernet uplink'));
  act(runTest('nurse'));
  const failed=current().latestTest;
  assert(!failed.pass&&failed.code==='PORT_DISCONNECTED');
  assert.equal(current().fault.observed.kind,'failed-test');
  assert.deepEqual(displayPath(current(),failed),[tablet.id,tablet.ports[0].id,ap.id]);
  assert.deepEqual(failed.pathIds,[],'display does not invent an engine route');
  assert(routeText(current()).includes('Wi-Fi\n→ '+ap.label+'\n→ ✕ stopped here:'));
  act(addressAction(current(),tablet.id,'10.12.1.45',current().network.mask));
  assert.equal(role('role.nurse').address,'10.12.1.45');
  act(runTest('nurse'));
  assert(!current().latestTest.pass&&!current().fault.repair);
  assert(mentorLine(current()).text.includes('address change can’t replace a missing cable'));
  console.log('PASS: Visit 3 observes the tablet failure at the AP. A new address leaves it disconnected and triggers Mags’s diagnosis.');
  const next=()=>{act(ask());return mentorLine(current()).text;};
  const first=next();next();assert.notEqual(next(),first);
  assert(!check('fault.repaired'));
  const free=sw.ports.find(p=>!p.cableId);
  const connect=()=>{
    for(const [d,p] of [[ap,ap.ports.find(p=>p.medium==='ethernet')],[sw,free]])
      for(const a of dropActions(current(),'ethernet',d.id,p.id))act(a);
  };
  connect();
  assert(!check('fault.repaired'),'must retest');
  act(runTest('nurse'));
  assert(check('fault.repaired')&&current().latestTest.pathIds.includes(current().fault.repair.cableId));
  assert(!noteReady(current()));
  act(permissions('policy.broad-access'));act(runTest('access'));
  const outsider=current().lastRun.find(o=>o.testId==='access-outsider-bookings');
  assert(!outsider.pass&&accessResult(outsider)==='Fail · Opened');
  assert(!check('access.tested')&&!noteReady(current()));
  act(permissions('policy.roles-separated'));
  assert.equal(manager().mood,'pleased');
  assert(current().lastRun.every(o=>o.stale)&&!check('fault.repaired'));
  act(runTest('access'));
  assert.deepEqual(current().lastRun.map(o=>o.testId),Object.keys(accessLabels));
  assert(current().lastRun.every(o=>o.pass&&!o.stale));
  assert(check('fault.repaired')&&check('access.tested')&&noteReady(current())&&!current().canFinish);
  console.log('PASS: Visit 3 uplink retest, outsider access failure under broad access, all six checks pass with roles separated.');
  assert(!session.send(explain('   ',false)).accepted);
  const text='  A loose uplink stopped the tablet.\nI reconnected it. Reception can book, but can’t open the workspace.  ';
  act(explain(text,false));
  assert.equal(current().explanation.text,text);
  assert(current().canFinish&&current().checks.length===5&&current().checks.every(c=>c.met));
  const finished=dispatchApprenticeship(session.state,{type:'FINISH_VISIT'});
  assert(finished.accepted&&mentorLine(deriveApprenticeship(finished.state)).text.includes('you chose and checked who gets access'));
  act(permissions('policy.nurse-also-books'));
  assert(current().explanation.stale&&!current().canFinish&&!noteReady(current()));
  act(runTest('access'));assert(noteReady(current())&&!current().canFinish);
  assert(!store.get(leadSlot).includes('SAVE_EXPLANATION')&&!store.get(leadSlot).includes('loose uplink'));
  session=startSession(3,storage);
  assert(!session.warning&&noteReady(current())&&!current().explanation.submitted);
  act(explain('',true));assert(current().canFinish&&current().explanation.oral);
  assert.equal(store.get(visitSlot),'untouched');
  console.log('PASS: Visit 3 5/5, verbatim note, Mags’s ending, stale note, second policy, private replay and oral option.');
  session=startSession(3,()=>({getItem:()=>null,setItem(){}}));
  connect();act(runTest('nurse'));assert(!check('fault.observed')&&!check('fault.repaired'));
  act({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:role('infra.ap').ports[0].cableId}});
  act(inspect(ap.id));assert.equal(current().fault.observed.kind,'inspection');
  connect();act(runTest('nurse'));assert(check('fault.repaired'));
  console.log('PASS: Repair without evidence gets no credit. AP inspection before repair also works.');
}

// Presentation flags must not change a practice log or supply any evidence.
{
  const {preferences,soundKey,lookKey,seenKey,retestSource}=await import('./pace.js');
  const {hold,plug,runTest,permissions}=await import('./actions.js');
  const local=new Map(),tab=new Map();
  const prefs=(n=1,city=false,preview=false)=>preferences(n,city,preview,name=>{
    const store=name==='sessionStorage'?tab:local;
    return {getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  });
  assert.equal(prefs().look,null);assert(!prefs().skip&&!prefs(1,true).skip);
  prefs().seen();assert(local.has(seenKey));assert(prefs(3,true).skip&&!prefs(3).skip);
  prefs().complete();assert(prefs().skip&&!prefs(2).skip);
  for(const index of [0,1,2]){
    local.set(lookKey,String(index));assert.equal(prefs().look,index);
  }
  for(const bad of ['','3','-1','1.0','bun']){local.set(lookKey,bad);assert.equal(prefs().look,null);}
  prefs().setSound(false);assert.equal(local.get(soundKey),'off');assert(!prefs().sound);
  prefs().setSound(true);assert(prefs().sound);assert.equal(local.get(soundKey),'on');
  const isolated=prefs(2,true,true);isolated.complete();assert(!isolated.skip&&!prefs(2).skip);
  assert(!preferences(2,true,false,()=>{throw Error('storage unavailable');}).skip);
  const p=prefs();assert(!p.quickPower);
  let state=arrive(1);
  const v=()=>deriveApprenticeship(state);
  function apply(a){const r=dispatchApprenticeship(state,a);assert(r.accepted,r.message);state=r.state;return r;}
  apply(choose('role.reception','desktop'));apply(choose('infra.switch','switch4'));
  const [desk,sw]=v().devices;
  apply(hold('power'));assert.equal(apply(plug(desk.id,desk.id+'.power')).code,'POWERED');
  p.manualPower();assert(prefs(2).quickPower);assert(!isolated.quickPower);
  const quick=cableActions('power',null,{deviceId:sw.id,socketId:sw.id+'.power'});
  assert.deepEqual(quick,[hold('power'),plug(sw.id,sw.id+'.power')]);quick.forEach(apply);
  assert.equal(v().history.filter(e=>e.type==='POWER_DEVICE').length,2);
  const revision=v().technicalRevision;
  apply(hold('phone'));assert.equal(apply(plug(desk.id,desk.ports[0].id)).code,'MISTAKE');
  assert.equal(v().technicalRevision,revision);assert.equal(v().lastResult.code,'PHONE_CORD_IN_RJ45');
  apply(hold('ethernet'));apply(plug(desk.id,desk.ports[0].id));
  assert.equal(v().technicalRevision,revision);assert.equal(v().pendingEnd.deviceId,desk.id);
  apply(plug(sw.id,sw.ports[0].id));assert.equal(v().technicalRevision,revision+1);
  assert.equal(v().history.at(-1).type,'CONNECT_PORTS');assert(!v().canFinish);
  state=arrive(3);apply(runTest('nurse'));
  assert.equal(retestSource(v(),plug('','')),'nurse');
  assert.equal(retestSource(v(),permissions(v().policy.id)),'access');
  assert(!v().canFinish);assert(!v().explanation.submitted);
  console.log('PASS: replay/city flags, stored looks, mute, session power, engine plug history, rejected phone cord and retest choices.');
}

// No real audio device is involved. Verify gesture gating and envelopes.
{
  const {createSounds}=await import('./pace.js');
  const starts=[];
  let contexts=0;
  globalThis.AudioContext=class{
    constructor(){contexts++;this.currentTime=0;}
    createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}};}
    createOscillator(){return {frequency:{},connect(){},start(t){starts.push(t);},stop(){}};}
  };
  const sounds=createSounds(true);
  sounds.unlock({isTrusted:false});sounds.play('click');assert.equal(contexts,0);
  sounds.unlock({isTrusted:true});
  for(const kind of ['click','plug','pass','fail'])sounds.play(kind);
  assert.equal(contexts,1);assert.equal(starts.length,8);
  sounds.setEnabled(false);sounds.play('pass');assert.equal(starts.length,8);
  delete globalThis.AudioContext;
  console.log('PASS: Web Audio gesture gate, four synthesized cues and mute (stub context).');
}
