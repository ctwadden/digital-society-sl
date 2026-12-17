import {createCloseups} from './closeups.js';
import {arrive,choose,hold,plug,cableActions,dispatchApprenticeship,deriveApprenticeship} from './actions.js';
import {mentorLine,staffLines} from '../apprentice/mentor.js';
import {createRoom} from './room.js';
const $=id=>document.getElementById(id);
let state=arrive(),view=deriveApprenticeship(state),room=null,inspection=false,cardDevice=null;
let closeups;
const names={'role.reception':'Desk computer','infra.switch':'Network switch','role.records':'Service host'};
const tools=[['ethernet','Ethernet'],['power','Power cord'],['hdmi','HDMI'],['usb','USB'],['phone','Telephone cord'],['tester','Service tester'],['inspect','Inspection light']];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');$('reduce').checked=reduced.matches;reduced.addEventListener('change',e=>{$('reduce').checked=e.matches;room?.setReduced(e.matches);if(e.matches)room?.animateTest(null,true);});$('reduce').onchange=()=>{room?.setReduced($('reduce').checked);if($('reduce').checked)room?.animateTest(null,true);};
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,key){const b=el('button',text);b.type='button';b.onclick=fn;if(key)b.dataset.focus=key;return b;}
function notice(text){$('notice').textContent=text;}
function send(action,key){const held=view.held;const r=dispatchApprenticeship(state,action);if(r.accepted)state=r.state;view=deriveApprenticeship(state);notice(r.message);render();closeups?.render();if(action.type==='PLUG'){room?.plugFeedback(r,action.deviceId,action.socketId,held,key);closeups?.feedback(r);}return r;}
function batch(actions,key){let last;for(const action of actions){last=send(action,key);if(!last.accepted||last.code==='MISTAKE'||view.lastResult?.code==='MISTAKE')break;}return last;}
function closeCard(){cardDevice=null;$('card').close();}
function openCard(title){room?.cancel();$('card-title').textContent=title;$('card-body').replaceChildren();if(!$('card').open)$('card').showModal();return $('card-body');}
function install(roleId){cardDevice=null;const body=openCard(`Choose ${names[roleId].toLowerCase()}`);const options=view.roleOptions.find(r=>r.roleId===roleId);for(const c of options?.choices||[]){const b=button('',()=>{send(choose(roleId,c.kind));closeCard();});b.className='choice';b.append(el('strong',c.label),el('span',c.description));body.append(b);}body.append(el('p','You can change your choice later. Changing a device can remove its cables.'));}
function socketFor(d){return view.held==='power'?d.id+'.power':d.ports.find(p=>p.medium==='ethernet'&&!p.cableId)?.id||d.ports.find(p=>p.medium==='ethernet')?.id||d.id+'.usb';}
function deviceClick(id,socketId){const d=view.devices.find(d=>d.id===id);if(!d)return;if(inspection){send({type:'INSPECT_DEVICE',deviceId:id});inspection=false;showDevice(id);return;}if(view.held){send(plug(id,socketId||socketFor(d)));return;}showDevice(id);}
function power(id){batch([hold('power'),plug(id,id+'.power')]);}
function test(){const r=send({type:'RUN_TEST',testId:'reception'});if(r.accepted)room?.animateTest(view.latestTest,$('reduce').checked);}
function selectTool(type){room?.cancel();inspection=type==='inspect';if(type==='tester'){closeups.open('tester');return;}if(type==='inspect'){send({type:'RELEASE_CABLE'});notice('Inspection light ready. Choose a device to inspect.');render();return;}send(hold(type));}
function showDevice(id){const d=view.devices.find(d=>d.id===id);if(!d)return;cardDevice=id;const body=openCard(d.label);body.append(el('p',`${d.roleLabel} · Power ${d.powered?'on':'off'}`));body.append(button('Inspect',()=>{send({type:'INSPECT_DEVICE',deviceId:id});showDevice(id);}),button(d.powered?'Power off':'Plug in power',()=>{d.powered?send({type:'NETWORK_ACTION',action:{type:'POWER_DEVICE',deviceId:id,on:false}}):power(id);showDevice(id);}));body.append(button('Close-up',()=>closeups.open(id)));body.append(button('Change device…',()=>install(d.roleId)));
 const powerRow=el('div',undefined,'socket-row');powerRow.append(el('span','Power inlet'),button('Plug held cable here',()=>{send(plug(id,id+'.power'));showDevice(id);}));body.append(powerRow);
 for(const p of d.ports){const row=el('div',undefined,'socket-row');row.append(el('strong',`${p.label} · ${p.cableId?'cable connected':'empty'}`));row.append(button('Plug held cable here',()=>{send(plug(id,p.id));showDevice(id);}));if(p.cableId)row.append(button('Unplug',()=>{send({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:p.cableId}});showDevice(id);}));body.append(row);}
 body.append(button('Connect to…',()=>connectionCard(id)));
 if(view.inspections.some(i=>i.deviceId===id))body.append(el('p',`Address: ${d.address||'Not used'} · Mask: ${d.mask}. ${d.ports.filter(p=>p.medium==='ethernet').length} Ethernet ports.`));
 body.append(el('p','Link lights: off when unpowered; amber when the far end has no power; green when both ends have power. A green light is not a service test.'));
}
function connectionCard(id){cardDevice=null;const d=view.devices.find(d=>d.id===id);const body=openCard(`Connect ${d.label}`);body.append(el('p','Pick the port at the other end. An Ethernet cable goes from this device to it. To try a different cable, pick it in the tool bag first.'));
 for(const p of d.ports.filter(p=>p.medium==='ethernet'))body.append(button(`Start at ${p.label}${p.cableId?' (used)':''}`,()=>{if(!view.held)send(hold('ethernet'));send(plug(id,p.id));connectionCard(id);}));
 if(!d.ports.some(p=>p.medium==='ethernet'))body.append(el('p','This device has no Ethernet port. You can change the device from its info card.'));
 if(view.pendingEnd)body.append(el('p','First end plugged in. Choose the other end below.'));
 for(const other of view.devices.filter(o=>o.id!==id)){body.append(el('h3',other.label));for(const p of other.ports.filter(p=>p.medium==='ethernet'))body.append(button(`${p.label}${p.cableId?' (used)':''}`,()=>{if(!view.pendingEnd){const own=d.ports.find(q=>q.medium==='ethernet'&&!q.cableId);if(own){if(!view.held)send(hold('ethernet'));send(plug(id,own.id));}}send(plug(other.id,p.id));if(!view.pendingEnd&&!view.held)closeCard();else connectionCard(id);}));}
}
function render(){const focus=document.activeElement?.dataset.focus;const devices=$('devices');devices.replaceChildren();$('visit-title').textContent=view.visit.title;$('goal').textContent=view.visit.goal;$('checks').replaceChildren(...view.checks.map(c=>{const li=el('li',c.label,c.met?'met':'');li.title=c.detail;return li;}));$('mags').textContent=mentorLine(view).text;$('theo').textContent=staffLines(view).filter(l=>l.person==='reception').map(l=>`${l.name}: “${l.text}”`).join(' ');$('appointments').hidden=view.staff.reception!=='working';$('complete').hidden=!view.canFinish;$('held').textContent=inspection?'Inspection light ready':view.pendingEnd?'One end in · choose the other':view.held?`${tools.find(t=>t[0]===view.held)?.[1]} in hand`:'Choose a tool or grab a port';
 for(const[type]of tools){const b=document.querySelector(`[data-tool="${type}"]`);b.setAttribute('aria-pressed',String(type==='inspect'?inspection:view.held===type));}room?.setReduced($('reduce').checked);room?.setTool(view.held);room?.update(view);
 for(const role of view.roleOptions){if(!names[role.roleId])continue;const d=view.devices.find(d=>d.roleId===role.roleId);const row=el('section',undefined,'device-row');row.append(el('h3',names[role.roleId]));if(!d){row.append(button('Install…',()=>install(role.roleId),'install-'+role.roleId));}else{row.append(el('p',`${d.label} · Power ${d.powered?'on':'off'}`));row.append(button('Close-up',()=>closeups.open(d.id),'closeup-'+d.id));row.append(button('Info / Inspect…',()=>showDevice(d.id),'info-'+d.id),button('Power',()=>power(d.id),'power-'+d.id),button('Connect to…',()=>connectionCard(d.id),'connect-'+d.id),button('Change…',()=>install(d.roleId),'change-'+d.id));for(const p of d.ports){row.append(button(`${p.label}: ${p.cableId?'used':'empty'} · plug`,()=>send(plug(d.id,p.id)),'port-'+p.id));}row.append(button('Power inlet · plug',()=>send(plug(d.id,d.id+'.power')),'powerport-'+d.id));}devices.append(row);}
 if(view.latestTest){const t=view.latestTest,p=el('p',`${t.stale?'Previous result (setup changed)':t.pass?'PASS':'FAIL'} · ${t.code}: ${t.message}`);p.id='test-path';devices.append(p);const path=view.latestTest.pathIds.map(id=>view.devices.find(d=>d.id===id)?.label|| (view.cables.find(c=>c.id===id)?'Ethernet cable':id));devices.append(el('p','Recorded route: '+(path.join(' → ')||'No route reached.')));}
 devices.append(button('Test bookings from the desk',test,'test-bookings'));
 if(focus){[...document.querySelectorAll('[data-focus]')].find(n=>n.dataset.focus===focus)?.focus();}
}
for(const[type,label]of tools){const b=button(label,()=>selectTool(type));b.dataset.tool=type;$('tools').append(b);}
$('close-card').onclick=closeCard;$('card').addEventListener('close',()=>{cardDevice=null;});
$('put-back').onclick=()=>{inspection=false;room?.cancel();send({type:'RELEASE_CABLE'});};
$('ask').onclick=()=>send({type:'ASK_MENTOR',topic:'show'});$('why').onclick=()=>send({type:'ASK_MENTOR',topic:'why'});$('cable-help').onclick=()=>send({type:'ASK_MENTOR',topic:'cables'});
function restart(){closeups?.close();room?.restart();inspection=false;send({type:'RESTART_VISIT'});closeCard();}
$('restart').onclick=restart;$('again').onclick=restart;$('reset-view').onclick=()=>room?.reset();$('left').onclick=()=>room?.camera(-.12);$('right').onclick=()=>room?.camera(.12);$('zoom-in').onclick=()=>room?.camera(0,.12);$('zoom-out').onclick=()=>room?.camera(0,-.12);
function focusRoom(){
  $('canvas-host').querySelector('canvas')?.focus({preventScroll:true});
}
function hideLooks(){
  $('looks').hidden=true;
}
function talk(name,bubble,dismiss) {
  const mags=name==='Mags';
  const text=mags?mentorLine(view).text:staffLines(view).filter(l=>l.person==='reception').map(l=>l.text).join(' ');
  const line=el('p',text);
  line.setAttribute('role','status');
  const done=button('Done',()=>{dismiss();focusRoom();});
  bubble.replaceChildren(el('strong',name),line);
  if(mags){
    for(const [label,topic] of [['Ask Mags','show'],['Why this step?','why'],['Cable guide','cables']]){
      bubble.append(button(label,()=>send({type:'ASK_MENTOR',topic}),'talk-'+topic));
    }
  }
  bubble.append(done);
}
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('card').open)return;
  if(e.key==='Escape'){
    if(closeups?.isOpen()){closeups.close();return;}
    room?.cancel();if(view.held)send({type:'RELEASE_CABLE'});return;
  }
  if(closeups?.isOpen()||e.target.closest('input,textarea,select,[contenteditable]'))return;
  const key=e.key.toLowerCase();
  if(key===' '&&e.target.closest('button,summary'))return;
  if(e.repeat&&[' ','t','e'].includes(key))return;
  if(room?.keyDown(key,e.target)){
    e.preventDefault();
    if(!['e',' ','t'].includes(key))focusRoom();
  }
});
document.addEventListener('keyup',e=>room?.keyUp(e.key.toLowerCase()));
window.addEventListener('blur',()=>room?.cancel());
// A panel action or view change supersedes a queued trip. Leave the speech
// bubble alone while one of its mentor choices is being used.
document.addEventListener('click',e=>{
  if(!closeups?.isOpen()&&!e.target.closest('#canvas-host,dialog'))room?.cancel();
},true);
$('skip-look').onclick=()=>{hideLooks();focusRoom();};
for(const b of document.querySelectorAll('[data-look]')){
  b.onclick=()=>{room?.look(Number(b.dataset.look));hideLooks();focusRoom();};
}
try{room=createRoom($('canvas-host'),{install,talk,
  begin:hideLooks,moved(){hideLooks();$('walk-hint').hidden=true;},
  project:rects=>closeups?.project(rects),closeupSelect:type=>closeups.select(type),
 closeupPort:(id,socket,key)=>send(plug(id,socket),key),
 closeupDrop:(...args)=>closeups.drop(...args),testerButton:index=>closeups.testerButton(index),closeup:id=>closeups.open(id),device:deviceClick,tool:selectTool,test,connect(type,from,to){batch(cableActions(type,from,to));},cancel(){send({type:'RELEASE_CABLE'});},dragHint(text){$('drag-tip').hidden=!text;$('drag-tip').textContent=text;},hover(text,x,y){$('hover').hidden=!text;$('hover').textContent=text;if(text){$('hover').style.left=Math.max(8,Math.min(x+14,$('room').clientWidth-270))+'px';$('hover').style.top=Math.max(8,y-45)+'px';}}});}catch(error){console.error(error);$('scene-fallback').hidden=false;$('device-panel').open=true;}
if(room){$('looks').hidden=false;$('walk-hint').hidden=false;}
closeups=createCloseups({getView:()=>view,send,batch,room:()=>room,host:$('room'),reduced:()=>$('reduce').checked});
render();

// Cover the empty canvas and unplaced labels until the first full render.
{const host=document.getElementById('canvas-host'),cover=document.getElementById('room-loading');
 const done=()=>{if(host?.dataset.firstRenderMs){cover.hidden=true;return true;}};
 if(cover&&!done()&&globalThis.MutationObserver)new MutationObserver((_,o)=>{if(done())o.disconnect();}).observe(host,{attributes:true});}
