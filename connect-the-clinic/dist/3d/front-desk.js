import {preferences,recap,retestSource,pointerFor,createSounds} from './pace.js';
import {createCloseups} from './closeups.js';
import {accessLabels,accessResult,displayPath,noteReady,uplinkStatus} from './closeup-view.js';
import {startSession,explain,ask,choose,hold,plug,cableActions,inspect,runTest,moveAna,joinWifi,examRooms,dispatchApprenticeship,deriveApprenticeship} from './actions.js';
import {mentorLine,staffLines} from '../apprentice/mentor.js';
import {createRoom} from './room.js';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(globalThis.location?.search);
const visitNumber=['2','3'].includes(params.get('visit'))?Number(params.get('visit')):1;
const wing=visitNumber>1,leadMode=visitNumber===3;
// The opt-in browser check runs in a disposable frame with no save access.
const preview=globalThis.parent!==globalThis&&params.has('preview');
const session=startSession(visitNumber,preview?()=>{let data=null;return {getItem:()=>data,setItem:(_,s)=>{data=s;}};}:undefined);
let view=deriveApprenticeship(session.state),room=null,inspection=false,cardDevice=null;
let settingsError='';
const visitHeading='Visit '+view.visit.number+' · '+view.visit.title;
$('visit-heading').textContent=visitHeading;
$('next-visit').hidden=leadMode;
if(visitNumber===2)$('next-visit').textContent='Next: Visit 3';
$('next-visit').onclick=()=>{globalThis.location.href='./front-desk.html?visit='+(visitNumber+1);};
// City runs: finishing a visit pays the technician back in the city.
const fromCity=params.get('from')==='city';
const prefs=preferences(visitNumber,fromCity,preview);
const sounds=createSounds(prefs.sound);
const replay=prefs.skip||view.canFinish;
let retestId=null,jumpTimer;
const tally={cables:0,failed:0,changes:0,inspected:false};
if(fromCity){
  $('next-visit').hidden=true;
  $('collect-pay').hidden=false;
  $('collect-pay').onclick=async()=>{
    const {reportJob,cityReturnUrl}=await import('../city/job-result.js');
    const observed=visitNumber===3?!!view.fault?.observed:visitNumber===2||tally.inspected;
    try{
      reportJob({visitId:view.visit.id,checksMet:view.checks.filter(c=>c.met).length,checksTotal:view.checks.length,
        cablesUsed:tally.cables,failedTests:tally.failed,randomChanges:tally.changes,observedBeforeFix:observed,completedAt:new Date().toISOString()});
      globalThis.location.href=cityReturnUrl();
    }catch{notice('Your pay could not be saved on this browser. Keep this tab open and try again.');}
  };
}
if(wing){
  $('room').classList.add('visit-two');
  $('walk-title').textContent=leadMode?'VISIT 03 · YOU LEAD':'VISIT 02 · EXAM ROOMS';
  $('saving').textContent=preview?'Practice preview. Reload to start again.':'Visit 2 saves on this browser only. Restart visit clears this practice run.';
  if(leadMode){
    $('room').classList.add('visit-three');
    $('saving').textContent=preview?'Practice preview. Reload to start again.':'Visit 3 saves your equipment and tests on this browser. Incident notes stay in this tab until you reload or restart.';
    $('lead-actions').hidden=false;
    $('manager').onclick=()=>managerCard();
    $('incident').onclick=incidentNote;
    $('access-settings').onclick=()=>openDevice(byRole('role.records').id,'access');
    $('access-tests').onclick=()=>closeups.open('tester','access');
    $('note-close').onclick=()=>$('clipboard').close();
    $('note-form').onsubmit=submitNote;
    $('note-text').oninput=()=>{
      $('note-text').dataset.draft='yes';
      $('note-feedback').textContent='Changes not submitted yet.';
    };
    $('note-oral').onclick=()=>submitNote(null,true);
  }
  notice(view.canFinish?'Visit complete. Both rooms have been tested.':view.visit.brief);
}else $('ending').textContent='You restored bookings and tested the route.';
let closeups;
const names={'role.reception':'Desk computer','infra.switch':'Network switch','role.records':'Service host','infra.ap':'Wireless access point','role.nurse':'Ana’s tablet'};
const tools=[['ethernet','Ethernet'],['power','Power cord'],['hdmi','HDMI'],['usb','USB'],['phone','Telephone cord'],['tester','Service tester'],['inspect','Inspection light']];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
$('reduce').checked=reduced.matches;
function motionOff(){return reduced.matches||$('reduce').checked;}
function setMotion(){
  if(motionOff())cancelJump();
  room?.setReduced(motionOff());
}
reduced.addEventListener('change',e=>{$('reduce').checked=e.matches;setMotion();});
$('reduce').onchange=setMotion;
$('graphics').onchange=()=>room?.setGraphics($('graphics').value);
$('mute').checked=!prefs.sound;
$('mute').onchange=e=>{
  const on=!$('mute').checked;
  prefs.setSound(on);sounds.setEnabled(on);
  if(on){sounds.unlock(e);sounds.play('click');}
};
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,e=>{
  sounds.unlock(e);
  if(event==='click'&&e.target.closest('button,summary')&&!e.target.closest('#mute'))sounds.play('click');
},true);
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,key){const b=el('button',text);b.type='button';b.onclick=fn;if(key)b.dataset.focus=key;return b;}
// The 3D game sends nothing anywhere: the Google Form is the student's record.
function notice(text){if(/^Saved exactly as written for your teacher/.test(text))text='Note saved in this game. Copy it into your Google Form: the Form is what your teacher reads.';$('notice').textContent=text;}
function byRole(role){return view.devices.find(d=>d.roleId===role);}
function managerLine(){return staffLines(view).find(l=>l.person==='manager');}
function managerCard(){
  if(noteReady(view)){incidentNote();return;}
  const manager=managerLine();
  openCard(manager.name+' · Clinic manager').append(el('p','“'+manager.text+'”','staff'));
}
function incidentNote(){
  if(!noteReady(view))return;
  closeups.close();room?.cancel();
  const x=view.explanation,draft=$('note-text').dataset.draft;
  if(!draft)$('note-text').value=x.text;
  $('note-manager').textContent='Ms. Ruiz · “'+managerLine().text+'”';
  $('note-feedback').textContent=draft?'Changes not submitted yet.':x.stale?'Your last note was written before the change. Review it and submit again.':
    x.submitted?(x.oral?'Marked for an explanation aloud.':'Saved in this tab.'):'';
  $('clipboard').showModal();$('note-text').focus();
}
function submitNote(event,oral=false){
  event?.preventDefault();
  const result=send(explain($('note-text').value,oral));
  if(!result.accepted){$('note-feedback').textContent=result.message;return;}
  clearNote();
  $('clipboard').close();
  if(view.canFinish)$('complete').focus();
}
function clearNote(){
  $('note-text').value='';
  delete $('note-text').dataset.draft;
}
function inspectDrop(){
  const ap=byRole('infra.ap');
  inspection=false;send(inspect(ap.id));showDevice(ap.id);
}
function send(action,key){
 const before=view,held=view.held;
 const r=session.send(action);
 view=deriveApprenticeship(session.state);
 let message=r.message;
 if(r.accepted){
   if(r.code==='POWERED'&&!prefs.quickPower)prefs.manualPower();
   if(['POWERED','FIRST_END','CABLE_CONNECTED'].includes(r.code))sounds.play('plug');
   if(action.type==='RESTART_VISIT')retestId=null;
   else if(view.technicalRevision!==before.technicalRevision||
           view.staff.nurse?.locationId!==before.staff.nurse?.locationId){
     retestId=retestSource(view,action);
   }
   if(action.type==='RUN_TEST'){
     retestId=null;
     const failed=view.lastRun.find(t=>!t.pass);
     sounds.play(failed?'fail':'pass');
     if(failed)message='Mags · '+pointerFor(failed)+' '+failed.message;
   }
   if(r.code==='MISTAKE')message='Mags · '+mentorLine(view).text;
   if(!before.canFinish&&view.canFinish)prefs.complete();
 }
 if(r.accepted){
  if(action.type==='HOLD_CABLE')tally.cables++;
  if(action.type==='RELEASE_CABLE')tally.cables=Math.max(0,tally.cables-1);
  if(action.type==='INSPECT_DEVICE')tally.inspected=true;
  if(action.type==='RUN_TEST'&&view.latestTest&&!view.latestTest.pass)tally.failed++;
  const t=action.action?.type;
  if(t==='DISCONNECT_CABLE'||(visitNumber===3&&t==='SET_STATIC_ADDRESS'))tally.changes++;
 }
 if(action.action?.type==='SET_STATIC_ADDRESS')settingsError=r.accepted?'':r.message;
 if(action.type==='RUN_TEST'||action.type==='RESTART_VISIT')settingsError='';
 notice(message);render();closeups?.render();
 if(action.type==='PLUG'){
   room?.plugFeedback(r,action.deviceId,action.socketId,held,key);
   closeups?.feedback(r.code==='MISTAKE'?{...r,message:mentorLine(view).text}:r);
 }
 if(!before.canFinish&&view.canFinish)$('complete').scrollIntoView?.({block:'nearest'});
 return r;
}
function batch(actions,key){let last;for(const action of actions){last=send(action,key);if(!last.accepted||last.code==='MISTAKE'||view.lastResult?.code==='MISTAKE')break;}return last;}
function closeCard(){cardDevice=null;$('card').close();}
function openCard(title){room?.cancel();$('card-title').textContent=title;$('card-body').replaceChildren();if(!$('card').open)$('card').showModal();return $('card-body');}
function install(roleId){cardDevice=null;const body=openCard(`Choose ${names[roleId].toLowerCase()}`);const options=view.roleOptions.find(r=>r.roleId===roleId);for(const c of options?.choices||[]){const b=button('',()=>{send(choose(roleId,c.kind));closeCard();});b.className='choice';b.append(el('strong',c.label),el('span',c.description));body.append(b);}body.append(el('p','You can change your choice later. Changing a device can remove its cables.'));}
function networkCard(){
  const n=view.network;
  const body=openCard('Clinic network card');
  const card=el('section',undefined,'network-card');
  card.append(el('strong','HARBOUR STREET CLINIC'),el('h3','Network settings'));
  for(const [label,value] of [['Network',n.cidr],['Subnet mask',n.mask],['Server',n.serverAddress],
    ['Original desk',n.receptionAddress],['Ana’s tablet',n.inheritedNurseAddress]]){
    if(label==='Server')card.append(el('h3','Addresses on the card'));
    const row=el('p');row.append(el('span',label),el('code',value));card.append(row);
  }
  if(!leadMode)card.append(el('small','The old desk is gone. Check the replacement computer’s settings.'));
  body.append(card);
}
function socketFor(d){return view.held==='power'?d.id+'.power':d.ports.find(p=>p.medium==='ethernet'&&!p.cableId)?.id||d.ports.find(p=>p.medium==='ethernet')?.id||d.id+'.usb';}
function deviceClick(id,socketId){
  const d=view.devices.find(d=>d.id===id);if(!d)return;
  if(inspection){
    inspection=false;send(inspect(id));
    if(wing&&d.roleId==='role.reception')closeups.open(id,'settings');
    else if(wing&&d.kind==='tablet')closeups.open(id,'tablet');
    else showDevice(id);
    return;
  }
  if(view.held){send(plug(id,socketId||socketFor(d)));return;}
  showDevice(id);
}
function powerButton(d,inCard=false){
  const key='power-'+d.id;
  const refresh=()=>{if(inCard)showDevice(d.id);};
  if(d.powered)return button('Power off',()=>{
    send({type:'NETWORK_ACTION',action:{type:'POWER_DEVICE',deviceId:d.id,on:false}});refresh();
  },key);
  if(!prefs.quickPower||view.held)return button(view.held?'Use held cable on power inlet':'Take power cord',()=>{
    if(view.held)send(plug(d.id,d.id+'.power'));
    else selectTool('power');
    refresh();
  },key);
  return button('Plug in power',()=>{
    batch(cableActions('power',null,{deviceId:d.id,socketId:d.id+'.power'}));refresh();
  },key);
}
function test(testId='reception'){
  if(closeups?.isOpen())closeups.close();
  const r=send(runTest(testId));
  if(r.accepted)room?.animateTest(view.latestTest,motionOff());
}
function retest(){
  if(!retestId)return;
  const source=retestId;
  room?.cancel();closeCard();
  if(source==='access')closeups.startTest('access');
  else{
    test(source);
    if(!view.canFinish)focusRoom();
    else $('complete').focus();
  }
}
$('retest').onclick=retest;

function cancelJump(){
  clearTimeout(jumpTimer);
  $('canvas-host').classList.remove('travelling');
}
function jump(id,label){
  cancelJump();closeups.close();room.cancel();
  const arrive=()=>{
    cancelJump();room.jump(id);focusRoom();
    notice(label+' · Press E or choose a nearby prompt.');
  };
  if(motionOff()){arrive();return;}
  $('canvas-host').classList.add('travelling');
  jumpTimer=setTimeout(arrive,150);
}
function destinations(){
  const choices=[['role.reception','Desk'],['infra.switch','Closet rack']];
  if(wing)choices.push(['infra.ap','Access point'],['role.nurse','Exam rooms']);
  if(leadMode)choices.push(['Ms. Ruiz','Ms. Ruiz']);
  for(const [id,label] of choices){
    $('destinations').append(button(label,()=>jump(id,label),'jump-'+id));
  }
  $('jump').hidden=false;
}
function sockets(){
  const tray=$('socket-tray');
  tray.replaceChildren();tray.hidden=!view.held;
  if(!view.held)return;
  tray.append(el('strong',view.pendingEnd?'Choose the other end':$('held').textContent));
  if(view.lastResult?.kind==='mistake')tray.append(el('p',mentorLine(view).text,'mistake'));
  if(!view.devices.length)tray.append(el('p','Install a device to see its sockets.'));
  for(const role of Object.keys(names)){
    const d=byRole(role);
    if(!d||role==='role.nurse')continue;
    const choices=el('div',undefined,'socket-choices');
    const ports=d.ports.filter(p=>p.medium==='ethernet');
    for(const p of [...ports,{id:d.id+'.power',label:'Power'}]){
      const used=p.cableId||(p.label==='Power'&&d.powered);
      const pending=view.pendingEnd?.portId===p.id;
      const label=(role==='infra.switch'?p.label.replace('Ethernet ','Port '):p.label)+
        (pending?' · first end':used?' · used':'');
      const b=button(label,()=>send(plug(d.id,p.id)),'socket-'+p.id);
      b.setAttribute('aria-label',names[role]+' · '+label);
      b.setAttribute('aria-pressed',String(pending));choices.append(b);
    }
    tray.append(el('h3',names[role]),choices);
  }
}
function openDevice(id,mode){
  if(!mode&&inspection&&wing){deviceClick(id);return;}
  const d=view.devices.find(d=>d.id===id);
  closeups.open(id,mode??(d?.kind==='tablet'?'tablet':'back'));
}
function selectTool(type){room?.cancel();inspection=type==='inspect';if(type==='tester'){closeups.open('tester');return;}if(type==='inspect'){send({type:'RELEASE_CABLE'});notice('Inspection light ready. Choose a device to inspect.');render();return;}send(hold(type));
  if(view.held&&!$('card').open&&!closeups.isOpen()){
    $('socket-tray').scrollIntoView?.({block:'nearest'});
    $('socket-tray').querySelector('button')?.focus({preventScroll:true});
  }
}
function showDevice(id){const d=view.devices.find(d=>d.id===id);if(!d)return;cardDevice=id;const body=openCard(d.label);body.append(el('p',`${d.roleLabel} · Power ${d.powered?'on':'off'}`));body.append(button('Inspect',()=>{send({type:'INSPECT_DEVICE',deviceId:id});showDevice(id);}),powerButton(d,true));body.append(button('Close-up',()=>openDevice(id)));
 if(retestId)body.append(button('Network changed · Retest (T)',retest,'card-retest'));
 if(leadMode&&d.roleId==='role.records')body.append(button('Access settings',()=>openDevice(id,'access')));
 if(leadMode&&d.roleId==='infra.ap'){
   body.append(el('p',uplinkStatus(view),'staff'));
   if(view.inspections.some(i=>i.deviceId===id&&!i.stale))body.append(el('small','Inspection recorded.'));
 }if(!wing)body.append(button('Change device…',()=>install(d.roleId)));
 if(wing&&d.roleId==='role.reception')body.append(button('Settings',()=>closeups.open(id,'settings')));
 const powerRow=el('div',undefined,'socket-row');powerRow.append(el('span','Power inlet'),button('Plug held cable here',()=>{send(plug(id,id+'.power'));showDevice(id);}));body.append(powerRow);
 for(const p of d.ports.filter(p=>!wing||p.medium==='ethernet')){const row=el('div',undefined,'socket-row');row.append(el('strong',`${p.label} · ${p.cableId?'cable connected':'empty'}`));row.append(button('Plug held cable here',()=>{const r=send(plug(id,p.id));
   if(r.code==='FIRST_END'){
     closeCard();$('socket-tray').scrollIntoView?.({block:'nearest'});
     $('socket-tray').querySelector('button')?.focus({preventScroll:true});
   }else showDevice(id);}));if(p.cableId)row.append(button('Unplug',()=>{send({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:p.cableId}});showDevice(id);}));body.append(row);}
 body.append(button('Connect to…',()=>connectionCard(id)));
 if(view.lastResult?.kind==='mistake')body.append(el('p',mentorLine(view).text,'staff'));
 if(!(leadMode&&d.kind==='access-point')&&view.inspections.some(i=>i.deviceId===id))body.append(el('p',`Address: ${d.address||'Not used'} · Mask: ${d.mask}. ${d.ports.filter(p=>p.medium==='ethernet').length} Ethernet ports.`));
 body.append(el('p','Link lights: off when unpowered; amber when the far end has no power; green when both ends have power. A green light is not a service test.'));
}
function connectionCard(id){cardDevice=null;const d=view.devices.find(d=>d.id===id);const body=openCard(`Connect ${d.label}`);body.append(el('p','Pick the port at the other end. An Ethernet cable goes from this device to it. To try a different cable, pick it in the tool bag first.'));
 for(const p of d.ports.filter(p=>p.medium==='ethernet'))body.append(button(`Start at ${p.label}${p.cableId?' (used)':''}`,()=>{if(!view.held)send(hold('ethernet'));send(plug(id,p.id));connectionCard(id);}));
 if(!d.ports.some(p=>p.medium==='ethernet'))body.append(el('p','This device has no Ethernet port. You can change the device from its info card.'));
 if(view.pendingEnd)body.append(el('p','First end plugged in. Choose the other end below.'));
 for(const other of view.devices.filter(o=>o.id!==id)){body.append(el('h3',other.label));for(const p of other.ports.filter(p=>p.medium==='ethernet'))body.append(button(`${p.label}${p.cableId?' (used)':''}`,()=>{if(!view.pendingEnd){const own=d.ports.find(q=>q.medium==='ethernet'&&!q.cableId);if(own){if(!view.held)send(hold('ethernet'));send(plug(id,own.id));}}send(plug(other.id,p.id));if(!view.pendingEnd&&!view.held)closeCard();else connectionCard(id);}));}
}
function renderWing(devices){
  $('save-warning').hidden=!session.warning;
  $('save-warning').textContent=session.warning;
  const nurse=staffLines(view).find(l=>l.person==='nurse');
  $('ana').hidden=false;$('ana').textContent='Ana · Room '+examRooms[view.staff.nurse.locationId]+' · “'+nurse.text+'”';
  if(leadMode){
    $('incident').hidden=!noteReady(view);
    $('incident').textContent=view.explanation.submitted?'Review incident note':'Write incident note';
    $('manager-update').hidden=!view.policyDecision;
    $('manager-update').textContent='Ms. Ruiz · “'+managerLine().text+'”';
    $('observation-reminder').hidden=!!view.fault.observed||view.fault.uplinkMissing;
    $('theo').hidden=!$('theo').textContent;
    $('mags').hidden=!showMentor();
    $('ask').textContent=hintLabel();
    $('note-reminder').hidden=!view.explanation.stale;
  }
  if(view.canFinish){
    // Ask the engine for the actual ending in a throwaway result. Keeping
    // the playable attempt open lets learners unplug, retry and see stale tests.
    const finished=dispatchApprenticeship(session.state,{type:'FINISH_VISIT'});
    if(finished.accepted)$('ending').textContent='Mags · “'+mentorLine(deriveApprenticeship(finished.state)).text+'”';
    $('finished-checks').hidden=false;
    $('finished-checks').replaceChildren(...view.checks.map(c=>el('li','✓ '+c.label)));
  }
  devices.append(button('Read network card',networkCard,'network-card'));
  const ap=view.devices.find(d=>d.roleId==='infra.ap');
  for(const roleId of Object.keys(names)){
    const d=view.devices.find(d=>d.roleId===roleId);
    const row=el('section',undefined,'device-row');
    row.append(el('h3',names[roleId]),button('Close-up',()=>openDevice(d.id),'closeup-'+d.id));
    if(roleId==='role.nurse'){
      if(leadMode)row.append(button('Address settings',()=>openDevice(d.id,'settings'),'tablet-settings'),
        button('Inspect',()=>{send(inspect(d.id));openDevice(d.id,'tablet');},'inspect-'+d.id));
      const joined=d.wifiApId===ap.id;
      const join=button((joined?'✓ Joined ':'Join ')+ap.label,()=>{if(!joined)send(joinWifi(d.id,ap.id));},'join-wifi');
      join.setAttribute('aria-disabled',String(joined));
      row.append(el('p',nurse.text),join);
      for(const [id,label] of Object.entries(examRooms))
        row.append(button('Ana, go to room '+label,()=>send(moveAna(id)),'move-'+label));
      row.append(button('Test tablet in room '+examRooms[d.locationId],()=>test('nurse'),'test-nurse'));
    }else{
      row.append(el('p',d.label+' · Power '+(d.powered?'on':'off')),
        button('Inspect',()=>{send(inspect(d.id));if(roleId==='role.reception')closeups.open(d.id,'settings');else showDevice(d.id);},'inspect-'+d.id));
      if(roleId==='role.reception')row.append(button('Settings',()=>closeups.open(d.id,'settings'),'settings'),
        button('Test bookings from the desk',()=>test(),'test-bookings'));
      row.append(powerButton(d),
        button('Connect to…',()=>connectionCard(d.id),'connect-'+d.id),
        button('Power inlet · plug',()=>send(plug(d.id,d.id+'.power')),'powerport-'+d.id));
      for(const p of d.ports.filter(p=>p.medium==='ethernet')){
        row.append(button(p.label+': '+(p.cableId?'used':'empty')+' · plug',()=>send(plug(d.id,p.id)),'port-'+p.id));
        if(p.cableId)row.append(button('Unplug '+p.label,()=>send({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:p.cableId}}),'remove-'+p.id));
      }
    }
    devices.append(row);
  }
}
function hintLabel(){
  const count=view.support.filter(s=>s.topic==='next').length;
  return count===0?'Ask Mags':count===1?'Ask Mags again':'Ask Mags for a stronger hint';
}
function addressFeedback(){
  return view.lastResult?.kind==='test'&&view.lastResult.testId==='nurse'&&
    view.lastResult.code==='PORT_DISCONNECTED'&&view.addressChange?.roleId==='role.nurse'&&!view.fault.repair;
}
function showMentor(){
 return !leadMode||['ask','mistake'].includes(view.lastResult?.kind)||addressFeedback()||
   (view.lastResult?.kind==='test'&&view.lastRun.some(t=>!t.pass));
}
function render(){const focus=document.activeElement?.dataset.focus;const devices=$('devices');devices.replaceChildren();$('visit-title').textContent=view.visit.title;$('goal').textContent=view.visit.goal;$('checks').replaceChildren(...view.checks.map(c=>{const li=el('li',c.label,c.met?'met':'');li.title=c.detail;return li;}));$('mags').textContent=showMentor()?mentorLine(view).text:'';$('theo').textContent=staffLines(view).filter(l=>l.person==='reception').map(l=>`${l.name}: “${l.text}”`).join(' ');$('appointments').hidden=view.staff.reception!=='working';$('complete').hidden=!view.canFinish;$('held').textContent=inspection?'Inspection light ready':view.pendingEnd?'One end in · choose the other':view.held?`${tools.find(t=>t[0]===view.held)?.[1]} in hand`:'Choose a tool or grab a port';
 for(const[type]of tools){const b=document.querySelector(`[data-tool="${type}"]`);b.setAttribute('aria-pressed',String(type==='inspect'?inspection:view.held===type));}$('retest').hidden=!retestId;
 $('retest').title=retestId==='nurse'?'Test Ana’s tablet':retestId==='access'?'Run all six access tests':'Test desk bookings';
 sockets();
 room?.setReduced(motionOff());room?.setTool(view.held);room?.update(view);
 if(wing)renderWing(devices);
 else for(const role of view.roleOptions){if(!names[role.roleId])continue;const d=view.devices.find(d=>d.roleId===role.roleId);const row=el('section',undefined,'device-row');row.append(el('h3',names[role.roleId]));if(!d){
   for(const c of role.choices){
     const option=button(c.label,()=>send(choose(role.roleId,c.kind)),'choose-'+role.roleId+'-'+c.kind);
     option.className='install-now';option.title=c.description;option.setAttribute('aria-description',c.description);
     row.append(option);
   }
   row.append(button('Compare devices…',()=>install(role.roleId),'install-'+role.roleId));
 }else{row.append(el('p',`${d.label} · Power ${d.powered?'on':'off'}`));row.append(button('Close-up',()=>closeups.open(d.id),'closeup-'+d.id));row.append(button('Info / Inspect…',()=>showDevice(d.id),'info-'+d.id),powerButton(d),button('Connect to…',()=>connectionCard(d.id),'connect-'+d.id),button('Change…',()=>install(d.roleId),'change-'+d.id));for(const p of d.ports){row.append(button(`${p.label}: ${p.cableId?'used':'empty'} · plug`,()=>send(plug(d.id,p.id)),'port-'+p.id));}row.append(button('Power inlet · plug',()=>send(plug(d.id,d.id+'.power')),'powerport-'+d.id));}devices.append(row);}
 if(leadMode&&view.lastRun.length>1){
   for(const t of view.lastRun)devices.append(el('p',accessLabels[t.testId]+' · '+accessResult(t)));
 }else if(view.latestTest){const t=view.latestTest,p=el('p',`${t.stale?'Previous result (setup changed)':t.pass?'PASS':'FAIL'} · ${t.code}: ${t.message}`);p.id='test-path';devices.append(p);const path=displayPath(view,t).map(id=>view.devices.find(d=>d.id===id)?.label|| (view.cables.find(c=>c.id===id)?'Ethernet cable':view.devices.some(d=>d.ports.some(p=>p.id===id&&p.medium==='wifi'))?'Wi-Fi':id));devices.append(el('p',(leadMode&&!t.pathIds.length&&path.length?'Confirmed Wi-Fi link · ':'Recorded route: ')+(path.join(' → ')||'No route reached.')));}
 if(!wing)devices.append(button('Test bookings from the desk',()=>test(),'test-bookings'));
 if(focus){
   const controls=[...document.querySelectorAll('[data-focus]')];
   const same=controls.find(n=>n.dataset.focus===focus);
   if(same)same.focus();
   else if(focus.startsWith('socket-'))document.querySelector('[data-tool="ethernet"]')?.focus({preventScroll:true});
   else if(focus.startsWith('choose-'))controls.find(n=>n.dataset.focus.startsWith('choose-')||n.dataset.focus.startsWith('power-'))?.focus();
 }
}
for(const[type,label]of tools){const b=button(label,()=>selectTool(type));b.dataset.tool=type;$('tools').append(b);}
$('close-card').onclick=closeCard;$('card').addEventListener('close',()=>{cardDevice=null;});
$('put-back').onclick=()=>{inspection=false;room?.cancel();send({type:'RELEASE_CABLE'});};
$('ask').onclick=()=>send(ask(leadMode?'next':'show'));$('why').onclick=()=>send({type:'ASK_MENTOR',topic:'why'});$('cable-help').onclick=()=>send({type:'ASK_MENTOR',topic:'cables'});
function restart(){cancelJump();if(leadMode)clearNote();closeups?.close();closeups?.resetDraft();room?.restart();inspection=false;send({type:'RESTART_VISIT'});closeCard();notice(recap[visitNumber]);}
$('restart').onclick=restart;$('again').onclick=restart;$('reset-view').onclick=()=>room?.reset();$('left').onclick=()=>room?.camera(-.12);$('right').onclick=()=>room?.camera(.12);$('zoom-in').onclick=()=>room?.camera(0,.12);$('zoom-out').onclick=()=>room?.camera(0,-.12);
function focusRoom(){
  $('canvas-host').querySelector('canvas')?.focus({preventScroll:true});
}
function hideLooks(){
  $('looks').hidden=true;
}
function talk(name,bubble,dismiss) {
  const mags=name==='Mags';
  const manager=name==='Ms. Ruiz';
  const text=mags?(leadMode&&view.lastResult?.kind!=='ask'?'Choose a question.':mentorLine(view).text):
    manager?managerLine().text:staffLines(view).filter(l=>l.person==='reception').map(l=>l.text).join(' ')||
      (view.staff.reception==='working'?'Bookings are open.':'I can’t open bookings.');
  const line=el('p',text);
  line.setAttribute('role','status');
  const done=button('Done',()=>{dismiss();focusRoom();});
  bubble.replaceChildren(el('strong',name),line);
  if(mags){
    for(const [label,topic] of [leadMode?[hintLabel(),'next']:['Ask Mags','show'],['Why this step?','why'],['Cable guide','cables']]){
      bubble.append(button(label,()=>send({type:'ASK_MENTOR',topic}),'talk-'+topic));
    }
  }
  bubble.append(done);
}
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||(leadMode&&$('clipboard').open))return;
  if(e.target.closest('input,textarea,select,[contenteditable]'))return;
  cancelJump();
  if(e.key.toLowerCase()==='t'&&retestId){
    e.preventDefault();if(!e.repeat)retest();return;
  }
  if($('card').open)return;
  if(e.key==='Escape'){
    if(closeups?.isOpen()){closeups.close();return;}
    room?.cancel();if(view.held)send({type:'RELEASE_CABLE'});return;
  }
  if(closeups?.isOpen())return;
  const key=e.key.toLowerCase();
  if(key===' '&&e.target.closest('button,summary'))return;
  if(e.repeat&&[' ','t','e'].includes(key))return;
  if(room?.keyDown(key,e.target)){
    e.preventDefault();
    if(!['e',' ','t'].includes(key))focusRoom();
  }
});
document.addEventListener('keyup',e=>room?.keyUp(e.key.toLowerCase()));
window.addEventListener('blur',()=>{cancelJump();room?.cancel();});
document.addEventListener('pointerdown',cancelJump,true);
// A panel action or view change supersedes a queued trip. Leave the speech
// bubble alone while one of its mentor choices is being used.
document.addEventListener('click',e=>{
  if(!closeups?.isOpen()&&!e.target.closest('#canvas-host,dialog'))room?.cancel();
},true);
$('skip-look').onclick=()=>{hideLooks();focusRoom();};
for(const b of document.querySelectorAll('[data-look]')){
  b.onclick=()=>{prefs.chooseLook(b.dataset.look);room?.look(Number(b.dataset.look));hideLooks();focusRoom();};
}
try{room=createRoom($('canvas-host'),{install,talk,networkCard,visit2:wing,leadMode,incidentNote,inspectDrop,inspecting:()=>wing&&inspection,
  begin:hideLooks,moved(){hideLooks();$('walk-hint').hidden=true;},
  project:rects=>closeups?.project(rects),closeupSelect:type=>closeups.select(type),
 closeupPort:(id,socket,key)=>send(plug(id,socket),key),
 closeupDrop:(...args)=>closeups.drop(...args),testerButton:index=>closeups.testerButton(index),closeup:openDevice,device:deviceClick,tool:selectTool,test,connect(type,from,to){batch(cableActions(type,from,to));},cancel(){send({type:'RELEASE_CABLE'});},dragHint(text){$('drag-tip').hidden=!text;$('drag-tip').textContent=text;},hover(text,x,y){$('hover').hidden=!text;$('hover').textContent=text;if(text){$('hover').style.left=Math.max(8,Math.min(x+14,$('room').clientWidth-270))+'px';$('hover').style.top=Math.max(8,y-45)+'px';}}});}catch(error){console.error(error);$('scene-fallback').hidden=false;$('device-panel').open=true;}
if(room){
  destinations();
  if(prefs.look!==null)room.look(prefs.look);
  $('looks').hidden=prefs.look!==null;
  $('walk-hint').hidden=replay;
}
if(replay)notice(recap[visitNumber]);
if(view.canFinish)prefs.complete();
prefs.seen();
closeups=createCloseups({getView:()=>view,getError:()=>settingsError,addressFeedback,incidentNote,networkCard,send,batch,room:()=>room,host:$('room'),reduced:motionOff});
render();
if(replay&&!leadMode)$('mags').textContent=recap[visitNumber];

// Cover the empty canvas and unplaced labels until the first full render.
{const host=document.getElementById('canvas-host'),cover=document.getElementById('room-loading');
 const done=()=>{if(host?.dataset.firstRenderMs){cover.hidden=true;return true;}};
 if(cover&&!room)cover.hidden=true;else if(cover&&!done()&&globalThis.MutationObserver)new MutationObserver((_,o)=>{if(done())o.disconnect();}).observe(host,{attributes:true});}
