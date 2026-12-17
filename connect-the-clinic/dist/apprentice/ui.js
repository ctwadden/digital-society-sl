/**
 * Lantern Line apprenticeship interface. The scene is the workspace; panels open when needed.
 * Every state shown here comes from the derived engine view. The UI never decides success.
 */
import {parseIPv4} from '../engine.js';
import {mentorLine,staffLines,MENTOR,GOALS,phoneMessages} from './mentor.js';
import {HANDBOOK} from './handbook.js';
import {HEALTH_BRIEF,HEALTH_BRIEF_KEY} from './health-brief.js';
import {PICTURE_IT} from './picture-it.js';
import {MODULE_CABLES,MODULE_DEVICES,MODULE_NETWORK_DEVICES,MODULE_ADDRESSES,MODULE_BY_DRILL,LAB_TASKS,LAB_DEVICES,labReceivers} from './modules.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const ROLE_LABEL={'role.reception':'Desk computer','role.records':'Service host','infra.switch':'Network switch','infra.ap':'Wireless access point','role.nurse':'Ana’s tablet'};
const ART_BUILD='0.16.0';
const BENCH_LABEL={'role.reception':'Bench computer','infra.switch':'Bench switch','role.records':'Bench service host'};
const SLOT_LABEL={'role.reception':'fixed booking desk','role.records':'service host for every computer'};
const ROLE_ROOM={'role.reception':'reception','role.records':'closet','infra.switch':'closet','infra.ap':'corridor','role.nurse':'examA'};
const ROOM_LABEL={'location.exam-a':'exam room A','location.exam-b':'exam room B','location.reception':'reception','location.equipment':'equipment closet'};
/** Visit 4 renames the same model parts for Northgate General, Ward 3. */
const HOSP_ROLE={'role.reception':'Ward desk computer','role.records':'Patient records server','infra.switch':'Network switch','infra.ap':'Wireless access point','role.nurse':'Priya’s ward tablet'};
const HOSP_ROOM={'location.exam-a':'Bay A','location.exam-b':'Bay B','location.reception':'the ward desk','location.equipment':'the comms cupboard'};
const HOSP_TESTS={reception:'Test from the ward desk',nurse:'Test from Priya’s tablet',access:'Check who can open what'};
const HOSP_OBS={reception:'Ward desk · patient records',nurse:'Priya’s tablet · medication chart','nurse-bookings':'Priya · bed bookings','access-reception':'Ward clerk can’t open clinical notes','access-outsider-bookings':'Visitor can’t book beds','access-outsider-workspace':'Visitor can’t open patient records'};
const HOSP_POLICY={'policy.roles-separated':['Each role gets its job','The ward clerk books beds; nurses open patient records and the medication chart.'],'policy.nurse-also-books':['Nurses also book beds','Nurses open patient records and can book beds too; the clerk only books.'],'policy.broad-access':['Open to everyone','What the charge nurse asked for: every role, and anyone on a ward computer, can open every record.'],'policy.deny-all':['Block everyone','Nobody can open records or book beds.']};
const CABLES=[
  {type:'ethernet',label:'Ethernet patch',hint:'RJ45 · network'},
  {type:'power',label:'Power cord',hint:'IEC · power'},
  {type:'hdmi',label:'HDMI',hint:'display'},
  {type:'usb',label:'USB',hint:'peripherals'},
  {type:'phone',label:'Phone cord',hint:'RJ11'}];
const TESTS={reception:'Test from the desk computer',nurse:'Test from Ana’s tablet',access:'Check who can access what'};
const CODE_TEXT={SERVICE_AVAILABLE:'Service available',ACCESS_DENIED:'Access denied',PORT_DISCONNECTED:'Cable path incomplete',DEVICE_OFF:'Device has no power',SWITCH_OFF:'Switch has no power',ADDRESS_WRONG_SUBNET:'Address on the wrong network',ADDRESS_DUPLICATE:'Address already in use',ADDRESS_RESERVED:'Reserved address',ADDRESS_INVALID:'Invalid address',ADDRESS_OFF_LINK:'Masks disagree',WIFI_NOT_ASSOCIATED:'Tablet not joined to Wi-Fi',AP_OFF:'Access point has no power',SERVICE_UNAVAILABLE:'Service not running',CAPABILITY_MISSING:'Wrong kind of device',DEVICE_MISSING:'Device missing',OUTSIDE_COVERAGE:'Outside Wi-Fi coverage'};
function outcome(o){
  if(o.expectedDenied)return o.code==='ACCESS_DENIED'?'denied, as required':o.code==='SERVICE_AVAILABLE'?'allowed, but should be restricted':CODE_TEXT[o.code]||o.code;
  if(o.code==='ACCESS_DENIED')return 'denied, but this person needs it';
  return CODE_TEXT[o.code]||o.code;
}
const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let art=null,trainArt=null;
async function loadArt(){
  // The build tag keeps a release's art in step with its UI despite browser caching.
  try{art=await import(`./art.js?v=${ART_BUILD}`);}catch(error){console.warn('Scene art unavailable; using the plain fallback.',error);art=null;}
  try{trainArt=await import(`./art-training.js?v=${ART_BUILD}`);}catch(error){console.warn('Training art unavailable; using the plain fallback.',error);trainArt=null;}
}
const SORT_JOB_LABEL={network:'Network link',power:'Power',display:'Display','peripheral':'Peripherals','phone-line':'Phone line'};
const PART_JOB_LABEL={input:'Input',process:'Process',memory:'Working memory',storage:'Long-term storage',output:'Output',power:'Power'};
const KIND_LABEL={desktop:'Desktop',laptop:'Laptop',tablet:'Tablet',server:'Server',wearable:'Wearable'};
const CARD_TITLE={'card.cables':'Cable wall','card.addressing':'Network rack','card.parts':'Parts bench','card.devices':'Device locker'};
const unlockText=u=>u.length?u.map(x=>x==='van'?'Needed for your own van':`Unlocks visit ${x.slice(-1)}`).join(' · '):'';
const PREDICT_LABEL={talk:'They talk directly','different-network':'Different networks',conflict:'Address conflict'};
/** Street (network part) and house number (device part), split by a whole-number mask; null if not splittable. */
export function halves(address,mask){
  // Trim exactly as the settings form does before it submits.
  address=typeof address==='string'?address.trim():address;mask=typeof mask==='string'?mask.trim():mask;
  // Same grammar as the model (no spaces, no leading zeroes), so the helper never praises an address the game rejects.
  const ok=x=>typeof x==='string'&&parseIPv4(x)!==null;
  if(!ok(address)||!ok(mask))return null;
  const m=mask.trim().split('.').map(Number);if(!m.every(n=>n===255||n===0))return {odd:true};
  const k=m.filter(n=>n===255).length;if(!m.slice(0,k).every(n=>n===255)||k===0||k===4)return {odd:true};
  const a=address.split('.');return {street:a.slice(0,k).join('.'),house:a.slice(k).join('.'),k};
}
const splitHtml=(address,mask)=>{const h=halves(address,mask);if(!h||h.odd)return esc(address);return `<span class="ll-street">${esc(h.street)}</span>.<span class="ll-house">${esc(h.house)}</span>`;};
const VERDICT_LABEL={usable:'Usable','network':'Network address',broadcast:'Broadcast',taken:'Already taken','other-network':'Other network'};

function fallbackScene(view,kind){
  const rows=kind==='yard'?view.items.map(i=>`<text x="60" y="${80+view.items.indexOf(i)*40}" font-size="22" fill="#173b40">${esc(i.label)}${i.packed?' ✓':''}</text>`).join(''):
    view.devices.map((d,i)=>`<text x="60" y="${80+i*40}" font-size="22" fill="#173b40">${esc(ROLE_LABEL[d.roleId]||d.roleId)} · ${d.powered?'on':'off'}</text>`).join('');
  return `<svg viewBox="0 0 1600 1000" role="img" aria-label="Plain scene"><rect width="1600" height="1000" fill="#f4ead4"/>${rows}</svg>`;
}

export function mountApprenticeUI(root,handlers){
  const {getView,send,onExport,onImport,onReset,onClear,onTakeControl,onRecover}=handlers;
  let station=null,maskView='24',magsStep=0,moduleCard={},rackTab=null,labDraft={},predDraft={choice:null,reasonId:null},cam=null;
  let hb=null;// Health briefing in progress: {i, tried:{cardId:[optionIds]}, then:visitId|null}
  const hbDone=()=>{try{return localStorage.getItem(HEALTH_BRIEF_KEY)==='1';}catch{return false;}};
  let view=getView(),panel=null,selected=null,closed=false,busy=false,modal=null,status=null,driving=false,ceremony=false,lastLineKey='',draft=null,addrDraft={};
  root.innerHTML=`<div class="ll-game"><a class="ll-skip" href="#ll-panel-region">Skip to controls</a><header class="ll-hud" data-r="hud"></header><div class="ll-storage" data-r="storage"></div><main class="ll-stage" id="ll-main"><section class="ll-scene-wrap" aria-label="Scene"><div class="ll-scene" data-r="scene"></div><div class="ll-hotspots" data-r="hotspots"></div><div class="ll-bubbles" data-r="bubbles" aria-hidden="true"></div><div class="ll-bag" data-r="bag"></div></section><aside class="ll-side"><section class="ll-mentor" data-r="mentor" aria-label="Mags, your mentor"></section><section class="ll-panel" id="ll-panel-region" data-r="panel" tabindex="-1"></section></aside></main><div class="ll-live" aria-live="polite" data-r="live"></div><div data-r="overlay"></div></div>`;
  const R=n=>root.querySelector(`[data-r=${n}]`);
  const set=(n,html)=>{const el=R(n);if(el&&el.innerHTML!==html)el.innerHTML=html;};
  const readOnly=()=>['readonly','starting'].includes(view.storage?.mode);
  const dis=()=>readOnly()||busy?'disabled':'';
  const hosp=()=>view?.visit?.site==='hospital';
  const rackDrill=()=>view?.visit?.id==='drill.addressing.bench';
  // The rack drill has one name for its computer everywhere: the rack computer.
  const roleLabel=r=>rackDrill()&&r==='role.reception'?'Rack computer':(hosp()?HOSP_ROLE:ROLE_LABEL)[r];
  const roomLabel=l=>(hosp()?HOSP_ROOM:ROOM_LABEL)[l];
  const testLabel=id=>rackDrill()&&id==='reception'?'Test from the rack computer':(hosp()?HOSP_TESTS:TESTS)[id];
  const obsLabel=o=>hosp()&&HOSP_OBS[o.testId]?HOSP_OBS[o.testId]+(o.testId==='nurse'&&o.locationId?` (${HOSP_ROOM[o.locationId]||''})`:''):o.label;
  const staffName=()=>hosp()?'Priya':'Ana';
  const btn=(act,label,attrs='',cls='ll-btn')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
  const dev=roleId=>view.devices.find(d=>d.roleId===roleId)||null;
  const byId=id=>view.devices.find(d=>d.id===id)||null;

  // Controls are disabled while an action saves; keep keyboard focus on the same control afterwards.
  function restoreFocus(sig){
    if(!sig)return;const el=[...root.querySelectorAll('[data-act],[name]')].find(x=>focusSignature(x)===sig);
    if(el&&!el.disabled&&document.activeElement!==el)el.focus({preventScroll:true});
    else if(!el&&(!document.activeElement||document.activeElement===document.body)){
      const kind=sig.split('|')[0],next=['sort','classify','sort-part','trace','match','predict','why'].includes(kind)?R('panel').querySelector(`[data-act="${kind}"]:not([disabled])`):null;
      (next||R('panel'))?.focus({preventScroll:true});
    }
  }
  async function act(action){
    if(busy||readOnly())return;
    const active=document.activeElement,sig=active&&root.contains(active)&&active.matches('[data-act],[name]')?focusSignature(active):null;
    busy=true;
    try{
      const result=await send({type:'APP_ACTION',action});
      if(!result.accepted)status={tone:'error',text:result.message};else status=null;
      return result;
    }finally{busy=false;render();restoreFocus(sig);}
  }
  async function programme(action){busy=true;try{const r=await send(action);if(!r.accepted)status={tone:'error',text:r.message};return r;}finally{busy=false;render();}}

  // ---------- HUD ----------
  function hud(){
    const v=view.visit,site=view.at==='site'&&v,trainingAt=view.at==='training',drill=trainingAt&&v&&!v.finished;
    const pips=view.visits.map(x=>`<li class="${x.completed?'done':x.active?'now':''}" title="Visit ${x.number}: ${esc(x.title)}"><span class="ll-sr">Visit ${x.number} ${x.completed?'completed':x.unlocked?'open':'locked'}</span></li>`).join('')+`<li class="van ${view.truckEarned?'done':''}" title="Your own van"><span class="ll-sr">Own van ${view.truckEarned?'earned':'not yet earned'}</span></li>`;
    return `<div class="ll-brand"><span class="ll-lantern" aria-hidden="true"></span><div><strong>Lantern Line</strong><span>${site?(v.site==='hospital'?`Northgate General · Ward 3 · Visit 4`:`Harbour Street Clinic · Visit ${v.number} of 3`):trainingAt?`Training Centre${drill?` · ${esc(v.title)}`:''}`:'Depot yard'}</span></div></div>
      <ol class="ll-pips" aria-label="Apprenticeship progress">${pips}</ol>
      <nav class="ll-hud-actions" aria-label="Game menu">${site||drill?btn('panel','Job sheet','data-panel="job"','ll-btn ll-quiet')+btn('panel',drill?'Practice card':'Network card','data-panel="card"','ll-btn ll-quiet'):''}${trainingAt?btn('panel','Stations','data-panel="overview"','ll-btn ll-quiet'):''}${btn('panel',`Phone <span class="ll-badge">${phoneMessages(view).length}</span>`,'data-panel="phone" aria-label="Phone messages"','ll-btn ll-quiet')}${btn('panel','Cable guide','data-panel="guide"','ll-btn ll-quiet')}${site||trainingAt?btn('yard','Depot',dis(),'ll-btn ll-quiet'):''}${btn('modal','Progress','data-modal="progress"','ll-btn ll-quiet')}</nav>`;
  }
  function storage(){
    const s=view.storage||{};if(!s.mode||s.mode==='saved')return '';
    return `<p><strong>${esc(s.label)}</strong> ${esc(s.detail||'')} ${s.canTakeControl?btn('take-control','Take control here'):''}${s.canRecover?btn('recover','Recover saved copy'):''}</p>`;
  }

  // ---------- SCENE ----------
  function sceneModel(){
    const latest=view.latestTest&&!view.latestTest.stale?view.latestTest:null;
    const ap=dev('infra.ap'),tablet=dev('role.nurse');
    const wifi=ap&&tablet&&tablet.wifiApId===ap.id?{apDeviceId:ap.id,clientDeviceId:tablet.id,state:latest&&latest.testId==='nurse'?(latest.pass?'tested-ok':'tested-fail'):'installed'}:null;
    const mentorRoom=view.highlight?ROLE_ROOM[byId(view.highlight.deviceId)?.roleId||view.highlight.roleSlot]||'reception':selected?ROLE_ROOM[byId(selected)?.roleId]||'reception':'reception';
    const line=mentorLine(view);
    return {activeRooms:view.visit?.rooms||['reception','closet'],
      devices:view.devices.map(d=>({id:d.id,roleId:d.roleId,kind:d.kind,powered:d.powered,locationId:d.locationId,selected:d.id===selected})),
      cables:view.cables.map(c=>({id:c.id,fromDeviceId:c.fromDeviceId,toDeviceId:c.toDeviceId,state:c.state})),
      wifi,staff:{reception:view.staff.reception,nurse:view.staff.nurse,manager:view.staff.manager},
      mentor:{locationId:mentorRoom==='corridor'?'corridor':mentorRoom,pose:view.highlight?'pointing':line.mood==='pleased'?'thumbs':line.mood==='thinking'?'thinking':'idle'},
      player:{locationId:selected?ROLE_ROOM[byId(selected)?.roleId]||'reception':'reception'},
      highlight:view.highlight,testPulse:latest&&latest.pathIds?.length?{ids:latest.pathIds.filter((_,i)=>i%2===0),pass:latest.pass}:null,
      timeOfDay:view.visit?.number===3?'afternoon':'morning',vanParked:true,reducedMotion:reduceMotion()};
  }
  const inDrill=()=>view.at==='training'&&view.visit&&!view.visit.finished;
  function trainingScene(){
    const t=view.training,line=mentorLine(view);
    const stations=t.stations.map(st=>({id:st.id,state:!st.open?'locked':st.earned?'done':'open'}));
    const bench=inDrill()?{stationId:view.visit.stationId,emptySlots:view.roleOptions.map(o=>o.roleId).filter(r=>!dev(r)),devices:view.devices.map(d=>({id:d.id,roleId:d.roleId,kind:d.kind,powered:d.powered,selected:d.id===selected})),cables:view.cables.map(c=>({id:c.id,fromDeviceId:c.fromDeviceId,toDeviceId:c.toDeviceId,state:c.state}))}:null;
    const where=inDrill()?view.visit.stationId:station||'station.cables';
    const partsBench={sorted:Object.fromEntries(t.parts.filter(p=>p.done).map(p=>[p.id,true]))},locker={matched:Object.fromEntries(t.deviceJobs.filter(j=>j.done).map(j=>[j.kind,true]))};
    const sorted={};SORTED_ORDER.forEach((type,i)=>{if(t.sorted[type])sorted[type]=i;});
    return trainArt.renderTraining({stations,bench,cableWall:{sorted},partsBench,locker,focus:station,mentor:{stationId:where,pose:line.mood==='pleased'?'thumbs':line.mood==='thinking'?'thinking':'pointing'},player:{stationId:where}});
  }
  /** Workbench close-up: during a drill the camera frames the bench, keeping the scene's 16:10 shape. */
  function benchCamera(){
    const at=r=>trainArt?.benchSlot?.(view.visit?.stationId,r);
    const pts=['role.reception','infra.switch','role.records'].map(at).filter(Boolean);if(!pts.length)return null;
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2-40;
    const w=Math.min(1600,Math.max(820,Math.max(...xs)-Math.min(...xs)+560)),h=w/1.6;
    return {x:Math.max(0,Math.min(1600-w,cx-w/2)),y:Math.max(0,Math.min(1000-h,cy-h/2)),w,h};
  }
  /** Test dots on the bench: they travel the route from the bench computer and stop where it breaks. */
  function benchFlow(){
    const t=view.latestTest;if(!t||t.stale)return '';
    const at=r=>trainArt?.benchSlot?.(view.visit?.stationId,r);const P=['role.reception','infra.switch','role.records'].map(at);if(P.some(p=>!p))return '';
    const lift=p=>({x:p.x,y:p.y-34});const [A,B,C]=P.map(lift);
    const stop=t.pass?2:benchStop().at;const pts=[A,B,C].slice(0,stop+1);
    const route=t.pass?[A,B,C,B,A]:stop===0?[A,{x:A.x+40,y:A.y+10}]:pts;
    const d='M'+route.map(p=>`${Math.round(p.x)},${Math.round(p.y)}`).join(' L');
    const col=t.pass?'#22d3ee':'#ffb547',end=route[route.length-1],dur=t.pass?3.2:1.6;
    const dots=reduceMotion()?route.map(p=>`<circle cx="${Math.round(p.x)}" cy="${Math.round(p.y)}" r="9" fill="${col}" stroke="#14353a" stroke-width="2"/>`).join(''):[0,1,2,3].map(i=>`<circle r="9" fill="${col}" stroke="#14353a" stroke-width="2"><animateMotion dur="${dur}s" begin="-${(i*dur/4).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('');
    const mark=t.pass?`<g transform="translate(${Math.round(C.x)} ${Math.round(C.y-40)})"><circle r="18" fill="#fff" stroke="#2f8f5b" stroke-width="4"/><path d="M-8,0 l5,6 11,-13" fill="none" stroke="#2f8f5b" stroke-width="4" stroke-linecap="round"/></g>`:`<g transform="translate(${Math.round(end.x)} ${Math.round(end.y-40)})"><circle r="18" fill="#fff" stroke="#c0432f" stroke-width="4"/><path d="M-7,-7 l14,14 M7,-7 l-14,14" stroke="#c0432f" stroke-width="4" stroke-linecap="round"/></g>`;
    return `<g class="ll-flow" aria-hidden="true"><path d="${d}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" opacity=".8"/>${dots}${mark}</g>`;
  }
  function scene(){
    cam=null;
    if(view.at==='training'&&trainArt&&inDrill()){
      let svg=trainingScene();cam=benchCamera();
      if(cam)svg=svg.replace('viewBox="0 0 1600 1000"',`viewBox="${Math.round(cam.x)} ${Math.round(cam.y)} ${Math.round(cam.w)} ${Math.round(cam.h)}"`);
      return svg.replace(/<\/svg>$/,`${benchFlow()}</svg>`);
    }
    if(view.at==='training')return trainArt?trainingScene():`<svg viewBox="0 0 1600 1000" role="img" aria-label="Training Centre"><rect width="1600" height="1000" fill="#efe6d0"/><text x="60" y="90" font-size="32" fill="#173b40">Lantern Line Training Centre</text></svg>`;
    if(view.at==='yard'){
      const line=mentorLine(view);
      return art?art.renderYard({packed:view.packed,highlight:null,mentorPose:line.mood==='pleased'?'thumbs':'idle',showPlayer:true}):fallbackScene(view,'yard');
    }
    return art?art.renderSite(sceneModel()):fallbackScene(view,'site');
  }
  const SORTED_ORDER=['ethernet','power','hdmi','usb','phone'];
  function anchorPct(x,y,w=1600,h=1000){if(cam&&w===1600&&h===1000)return `left:${((x-cam.x)/cam.w*100).toFixed(2)}%;top:${((y-cam.y)/cam.h*100).toFixed(2)}%`;return `left:${(x/w*100).toFixed(2)}%;top:${(y/h*100).toFixed(2)}%`;}
  function hotspots(){
    if(view.at==='yard'){
      const items=art?.YARD_ITEMS||[];
      return view.items.map((i,n)=>{const a=items.find(x=>x.id===i.id)||{x:300+n*150,y:820};
        return `<button type="button" class="ll-hot ${i.packed?'is-packed':''}" style="${anchorPct(a.x,a.y)}" data-act="${i.packed?'unpack':'pack'}" data-item="${esc(i.id)}" aria-pressed="${i.packed}" ${dis()}><span>${esc(i.label)}${i.packed?' · in bag':''}</span></button>`;}).join('');
    }
    if(view.at==='training'){
      const slots=trainArt?.TRAINING_SLOTS||{};
      const at=r=>trainArt?.benchSlot?.(view.visit?.stationId,r)||slots[r];
      if(inDrill())return view.roleOptions.filter(o=>!dev(o.roleId)).map(o=>{const p=at(o.roleId)||{x:700,y:420};return `<button type="button" class="ll-hot is-empty ${view.highlight?.roleSlot===o.roleId?'is-highlight':''} ${selected===`slot:${o.roleId}`?'is-selected':''}" style="${anchorPct(p.x,p.y)}" data-act="slot" data-role="${o.roleId}"><span>Empty spot: ${esc(SLOT_LABEL[o.roleId]||o.roleId)}</span></button>`;}).join('')+view.devices.map((d,i)=>{const p=at(d.roleId)||{x:700+i*120,y:420};return `<button type="button" class="ll-hot ${selected===d.id?'is-selected':''} ${view.highlight?.deviceId===d.id?'is-highlight':''}" style="${anchorPct(p.x,p.y)}" data-act="select" data-device="${esc(d.id)}"><span>${esc(rackDrill()&&d.roleId==='role.reception'?'Rack computer':BENCH_LABEL[d.roleId]||d.label)}${d.powered?'':' (no power)'}</span></button>`;}).join('');
      return view.training.stations.map((st,i)=>{const p=slots[st.id]||{x:300+i*180,y:500};return `<button type="button" class="ll-hot ${st.open?'':'is-empty'} ${st.earned?'is-packed':''} ${station===st.id?'is-selected':''}" style="${anchorPct(p.x,p.y)}" data-act="station" data-station="${st.id}"><span>${esc(st.title)}${st.earned?' · card earned':st.open?'':' · opens later'}</span></button>`;}).join('');
    }
    const v=view.visit;if(!v)return '';
    const roles=['role.reception','infra.switch','role.records','infra.ap','role.nurse'];
    const offered=new Set(view.roleOptions.map(o=>o.roleId));
    return roles.map(roleId=>{
      const d=dev(roleId);if(!d&&!offered.has(roleId))return '';
      const p=art?.siteAnchor?art.siteAnchor(roleId,d?.locationId):(art?.SITE_SLOTS?.[roleId]||{x:200+roles.indexOf(roleId)*250,y:500});
      const hl=view.highlight&&(view.highlight.deviceId===d?.id||view.highlight.roleSlot===roleId);
      const label=d?`${roleLabel(roleId)}${d.powered?'':' (no power)'}`:`Empty spot: ${roleLabel(roleId).toLowerCase()}`;
      return `<button type="button" class="ll-hot ${d?'':'is-empty'} ${hl?'is-highlight':''} ${selected&&selected===d?.id?'is-selected':''}" style="${anchorPct(p.x,p.y)}" data-act="${d?'select':'slot'}" data-device="${esc(d?.id||'')}" data-role="${roleId}"><span>${esc(label)}</span></button>`;
    }).join('');
  }
  function bubbles(){
    if(view.at!=='site')return '';
    const slots=art?.SITE_SLOTS||{'role.reception':{x:420,y:620},'role.nurse':{x:1150,y:420}};
    const anchor=(r,l)=>art?.siteAnchor?.(r,l)||slots[r]||{x:800,y:500};
    const desk=slots.receptionist||anchor('role.reception');
    const pos={reception:desk,nurse:art?.siteAnchor?art.siteAnchor('nurse',view.staff.nurse.locationId):anchor('role.nurse',view.staff.nurse.locationId),manager:slots.manager||{x:desk.x+170,y:desk.y+60}};
    return staffLines(view).map(s=>{const p=pos[s.person];if(!p)return '';return `<div class="ll-bubble mood-${s.mood} who-${s.person}" style="${anchorPct(p.x,p.y-(art?.SITE_SLOTS?28:110))}"><b>${esc(s.name)}</b> ${esc(s.text)}</div>`;}).join('');
  }
  function bag(){
    if(!(view.at==='site'||view.at==='training')||!view.visit||view.visit.finished)return '';
    const held=view.held;
    const cables=CABLES.map(c=>`<button type="button" class="ll-cable ${held===c.type?'is-held':''} c-${c.type}" data-act="hold" data-cable="${c.type}" aria-pressed="${held===c.type}" ${dis()}><i aria-hidden="true"></i><span>${c.label}<small>${c.hint}</small></span></button>`).join('');
    const pending=view.pendingEnd?`One end in ${esc(roleLabel(byId(view.pendingEnd.deviceId)?.roleId)||'a device')}. Choose the other device’s port.`:held?`Holding: ${esc(CABLES.find(c=>c.type===held)?.label)}. Drag from one device to another to plug it in.`:'To run a network cable, drag from one device to another. Or pick a cable first.';
    return `<div class="ll-bag-inner" role="toolbar" aria-label="Tool bag"><span class="ll-bag-title">Tool bag</span>${cables}<span class="ll-bag-sep" aria-hidden="true"></span>${btn('panel','<i class="t-test" aria-hidden="true"></i><span>Service tester</span>',`data-panel="tester" ${dis()}`,'ll-tool')}${held?btn('release','Put cable back',dis(),'ll-btn ll-quiet'):''}<p class="ll-bag-status">${pending}</p></div>`;
  }

  // ---------- MENTOR ----------
  function mentor(){
    const line=mentorLine(view);
    const portrait=art?.renderMentorPortrait?art.renderMentorPortrait(line.mood):'<div class="ll-portrait-fallback">M</div>';
    let asks='';
    if(view.at==='training'&&!inDrill()){
      asks=`<div class="ll-asks" role="group" aria-label="Ask Mags">${[['cables','Which cable is which?'],['address','How do addresses work?'],['devices','Which computer for which job?'],['parts','What do the parts do?']].map(([t,l])=>btn('ask',esc(l),`data-topic="${t}" ${dis()}`,'ll-chip')).join('')}</div><p class="ll-support">Training is untimed, and retries and questions are always free.</p>`;
    }else if((view.at==='site'||view.at==='training')&&view.visit){
      const topics=[['next','What should I do next?'],['why','Why does this work?'],['show','Show me where']];
      const extra={'drill.cables.bench':[['cables','Which cable is which?']],'drill.addressing.bench':[['address','Remind me how networks are set up']],'drill.devices.bench':[['devices','Which computer for which job?']],'visit.1':[['cables','Which cable is which?']],'visit.2':[['address','How do I pick an address?'],['wireless','How does Wi-Fi connect?']],'visit.3':[['access','Who should get access?'],['cables','Cable guide']]}[view.visit.id]||[];
      asks=`<div class="ll-asks" role="group" aria-label="Ask Mags">${[...topics,...extra].map(([t,l])=>btn('ask',esc(l),`data-topic="${t}" ${dis()}`,'ll-chip')).join('')}</div><p class="ll-support">${{alongside:'Mags works alongside you today.',supported:'Mags steps in when you ask or get stuck.',lead:'You lead. Mags answers if you ask.'}[view.visit.support]||''} Asking is always free.</p>`;
    }
    return `<div class="ll-mentor-head"><div class="ll-portrait" aria-hidden="true">${portrait}</div><div><strong>${MENTOR.name}</strong><span>${esc(MENTOR.role)}</span></div></div><blockquote class="ll-say mood-${line.mood}"><p>${esc(line.text)}</p></blockquote>${asks}${status?`<p class="ll-status ${status.tone}" role="alert">${esc(status.text)}</p>`:''}`;
  }

  // ---------- PANELS ----------
  function yardPanel(){
    const ready=view.bagReady;
    const cards=view.visits.map(x=>`<li class="ll-visit ${x.completed?'done':''} ${x.unlocked?'':'locked'}"><span class="ll-visit-no">Visit ${x.number}</span><strong>${esc(x.title)}</strong><span class="ll-visit-support">${{alongside:'Mags works alongside you',supported:'Supported: you configure',lead:'You lead the job'}[x.support]}</span>${x.completed?`<span class="ll-tag ok">Completed</span>${btn('start','Practise again',`data-visit="${x.id}" ${dis()}`,'ll-btn ll-quiet')}`:x.unlocked?btn('start',x.active?'Continue visit':'Ride to the clinic',`data-visit="${x.id}" ${ready?'':'disabled'} ${dis()}`,'ll-btn ll-primary'):`<span class="ll-tag">${x.cardsNeeded?.length?`Needs the ${x.cardsNeeded.map(c=>CARD_TITLE[c]).join(' + ')} card${x.cardsNeeded.length>1?'s':''}`:'Locked'}</span>`}</li>`).join('');
    const hv=view.hospital,hospitalCard=hv?.available?`<li class="ll-visit ll-visit-hospital ${hv.completed?'done':''} ${hv.unlocked?'':'locked'}"><span class="ll-visit-no">Visit 4 · Hospital</span><strong>${esc(hv.title)}</strong><span class="ll-visit-support">On your own. Mags is on the phone.</span>${hv.completed?`<span class="ll-tag ok">Completed</span>${btn('start','Practise again',`data-visit="${hv.id}" ${dis()}`,'ll-btn ll-quiet')}`:hv.unlocked?btn('start',hv.active?'Continue visit':'Drive to Northgate General',`data-visit="${hv.id}" ${ready?'':'disabled'} ${dis()}`,'ll-btn ll-primary'):'<span class="ll-tag">Opens after Visit 3</span>'}${hv.unlocked?btn('hb-review','Health briefing','','ll-btn ll-text'):''}</li>`:'';
    const t=view.training,cardsTotal=t?t.stations.filter(s=>s.card).length:0,cardsEarned=t?t.stations.filter(s=>s.earned).length:0;
    const trainingCard=t?`<div class="ll-traincall"><strong>Training Centre</strong><span>${cardsEarned} of ${cardsTotal} training cards earned${t.gate?'':' · optional for your saved progress'}</span>${btn('training',cardsEarned<cardsTotal?'Go to training →':'Practise in training',dis(),cardsEarned<cardsTotal&&t.gate?'ll-btn ll-primary':'ll-btn ll-quiet')}</div>`:'';
    const bagList=view.items.map(i=>`<li class="${i.packed?'in':''}"><button type="button" class="ll-bagitem" data-act="${i.packed?'unpack':'pack'}" data-item="${esc(i.id)}" aria-pressed="${i.packed}" ${dis()}><b>${esc(i.label)}</b><small>${esc(i.use)}</small></button></li>`).join('');
    const truck=view.vanCardsNeeded?.length?`<div class="ll-truckcall"><strong>One card before the keys</strong><p>Mags hands over Van 7 once you earn the ${view.vanCardsNeeded.map(c=>CARD_TITLE[c]).join(' and ')} card.</p>${btn('training','Go to training →',dis(),'ll-btn ll-primary')}</div>`:view.truckEarned?`<div class="ll-truckcall"><strong>${view.truckClaimed?'Van 7 is yours':'Something is waiting by the shed'}</strong>${view.truckClaimed?`<p>Independent jobs are open.</p>${btn('field','Take your first solo job →',dis(),'ll-btn ll-primary')}`:btn('ceremony','Go and see →',dis(),'ll-btn ll-primary')}</div>`:'';
    return `<div class="ll-phone-latest" aria-label="Latest phone message">${phoneCard(phoneMessages(view),1)}</div><h2>Today’s work</h2>${truck}${trainingCard}<ol class="ll-visits">${cards}${hospitalCard}</ol>${ready?'':'<p class="ll-note">Pack the essentials before you leave. Click items on the van shelves or choose them here.</p>'}<details class="ll-details" ${ready?'':'open'}><summary>Tool bag (${view.packed.length} items)</summary><ul class="ll-baglist">${bagList}</ul></details><div class="ll-links">${btn('bench','Optional practice bench',dis(),'ll-btn ll-quiet')}${view.canEnterField&&!view.truckEarned?btn('field','Return to field job',dis(),'ll-btn ll-quiet'):''}</div><p class="ll-fine">${esc(view.notice)}</p>`;
  }

  function devicePanel(){
    const d=byId(selected);if(!d)return slotPanel();
    const sockets=deviceSockets(d);
    const close=art?.renderCloseup?art.renderCloseup({device:{id:d.id,kind:d.kind,powered:d.powered,ports:d.ports.map(p=>({id:p.id,medium:p.medium,cableId:p.cableId}))},heldCable:view.held,highlightPortId:view.pendingEnd?.portId||null}):'';
    const allowed=view.allowedActions||[],finished=view.visit.finished;
    const insp=view.inspections.find(i=>i.deviceId===d.id);
    // Rack drill: the settings box (and its address helper) appears only after the learner has inspected this computer.
    const settings=['role.reception','role.nurse'].includes(d.roleId)&&allowed.includes('SET_STATIC_ADDRESS')?(rackDrill()&&!insp?'<p class="ll-note">Use the inspection light to read this computer’s network settings.</p>':addressForm(d)):'';
    const wifi=d.roleId==='role.nurse'&&allowed.includes('ASSOCIATE_WIFI')?wifiForm(d):'';
    const move=d.roleId==='role.nurse'&&allowed.includes('MOVE_NURSE')?`<div class="ll-row"><span>${staffName()} is in ${esc(roomLabel(d.locationId)||d.locationId)}.</span>${btn('move',hosp()?(d.locationId==='location.exam-a'?'Ask Priya to go to Bay B':'Ask Priya to go to Bay A'):d.locationId==='location.exam-a'?'Ask Ana to go to room B':'Ask Ana to go to room A',`data-loc="${d.locationId==='location.exam-a'?'location.exam-b':'location.exam-a'}" ${dis()}`,'ll-btn ll-quiet')}</div>`:'';
    const service=d.roleId==='role.records'&&allowed.includes('SET_SERVICE_STATE')?`<div class="ll-service ${view.serviceEnabled?'is-on':'is-off'}"><h3>Records service</h3><p>${view.serviceEnabled?'Running: other computers can ask this server for patient records.':view.hospital?.attempt?.service?.observed?'Stopped. The power light is on, but nothing answers requests.':'Use the inspection light, or a test, to find out whether it’s running.'}</p>${finished||(!view.serviceEnabled&&!view.hospital?.attempt?.service?.observed)?'':btn('service',view.serviceEnabled?'Stop the records service':'Start the records service',`data-on="${view.serviceEnabled?'0':'1'}" ${dis()}`,view.serviceEnabled?'ll-btn ll-quiet':'ll-btn')}</div>`:'';
    const cables=view.cables.filter(c=>c.fromDeviceId===d.id||c.toDeviceId===d.id).map(c=>{const other=byId(c.fromDeviceId===d.id?c.toDeviceId:c.fromDeviceId);return `<li>Ethernet to ${esc(roleLabel(other?.roleId)||'device')} <span class="ll-tag ${c.state}">${{installed:'not tested','tested-ok':'tested OK','tested-fail':'test failed',stale:'test out of date'}[c.state]}</span>${allowed.includes('DISCONNECT_CABLE')&&!finished?btn('unplug','Unplug',`data-cable="${esc(c.id)}" ${dis()}`,'ll-btn ll-text'):''}</li>`;}).join('');
    const swap=view.roleOptions.find(o=>o.roleId===d.roleId);
    return `<header class="ll-panel-head"><h2>${esc(roleLabel(d.roleId))}</h2><p>${esc(d.label)} · ${d.powered?'<span class="ll-on">power on</span>':'<span class="ll-off">no power</span>'}</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header>
      <figure class="ll-closeup"><div class="ll-closeup-art" aria-hidden="true">${close}</div><figcaption>Back panel. ${view.held?`Holding ${esc(CABLES.find(c=>c.type===view.held)?.label)} — choose a socket:`:'Pick a cable from the tool bag, then choose a socket:'}</figcaption></figure>
      <ul class="ll-sockets" aria-label="Sockets on this device">${sockets.map(s=>`<li>${btn('plug',`<i class="s-${s.kind}" aria-hidden="true"></i>${esc(s.label)}${s.busy?' · in use':''}`,`data-device="${esc(d.id)}" data-socket="${esc(s.id)}" ${finished?'disabled':''} ${dis()}`,`ll-socket ${view.pendingEnd?.portId===s.id?'is-pending':''}`)}</li>`).join('')}</ul>
      <div class="ll-tools">${btn('inspect','Inspect with the light',`data-device="${esc(d.id)}" ${finished?'disabled':''} ${dis()}`,'ll-btn')}${d.powered&&allowed.includes('POWER_DEVICE')&&!finished?btn('power-off','Switch off',`data-device="${esc(d.id)}" ${dis()}`,'ll-btn ll-quiet'):''}</div>
      ${insp?inspectionCard(insp):''}${service}${settings}${wifi}${move}${cables?`<h3>Cables</h3><ul class="ll-list">${cables}</ul>`:''}
      ${swap&&!finished?`<details class="ll-details"><summary>Swap for different equipment</summary>${swap.choices.map(c=>btn('choose',`${esc(c.label)} <small>${c.ethernet?`${c.ethernet} Ethernet port${c.ethernet>1?'s':''}`:'no Ethernet port'}</small>`,`data-role="${d.roleId}" data-kind="${c.kind}" ${d.kind===c.kind?'disabled':''} ${dis()}`,'ll-btn ll-quiet')).join('')}</details>`:''}`;
  }
  function slotPanel(){
    const roleId=selected?.startsWith?.('slot:')?selected.slice(5):null;const option=view.roleOptions.find(o=>o.roleId===roleId);
    if(!option)return '';
    return `<header class="ll-panel-head"><h2>${esc(roleLabel(roleId))}</h2><p>${view.at==='training'?`Empty spot: the ${esc(SLOT_LABEL[roleId]||'bench')}. Fetch something from the locker.`:'Empty spot. Fetch something from the van.'}</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header><ul class="ll-choices">${option.choices.map(c=>`<li>${btn('choose',`<b>${esc(c.label)}</b><small>${esc(c.description)}</small><small>${c.ethernet?`${c.ethernet} Ethernet port${c.ethernet>1?'s':''}`:'No Ethernet port'}</small>`,`data-role="${roleId}" data-kind="${c.kind}" ${dis()}`,'ll-choice')}</li>`).join('')}</ul>`;
  }
  function deviceSockets(d){
    const list=d.ports.filter(p=>p.medium==='ethernet').map(p=>({id:p.id,kind:'ethernet',label:`${p.label} (RJ45)`,busy:!!p.cableId}));
    const extras={desktop:['power','hdmi','usb'],server:['power','usb'],switch4:['power'],switch8:['power'],'access-point':['power'],laptop:['power','usb','hdmi'],tablet:['power','usb']}[d.kind]||['power'];
    const names={power:'Power inlet',hdmi:'HDMI display port',usb:'USB port'};
    return [...extras.map(k=>({id:`${d.id}.${k}`,kind:k,label:names[k],busy:k==='power'&&d.powered})),...list];
  }
  function inspectionCard(i){
    const s=i.snapshot,eth=s.ports.filter(p=>p.medium==='ethernet');
    return `<div class="ll-reading ${i.stale?'is-stale':''}"><h3>Inspection reading${i.stale?' · out of date':''}</h3><dl>${s.address?`<dt>Address</dt><dd>${esc(s.address)}</dd><dt>Mask</dt><dd>${esc(s.mask)}</dd>`:''}<dt>Power</dt><dd>${s.powered?'On':'Off'}</dd><dt>Ethernet</dt><dd>${eth.length?eth.map(p=>`${esc(p.label)}: ${p.cableId?'cable connected':'empty'}`).join('; '):'No Ethernet ports'}</dd>${i.serviceOff!==undefined&&i.serviceOff!==null?`<dt>Records service</dt><dd>${i.serviceOff?'<b>Stopped</b> (the power light is still on)':'Running'}</dd>`:''}${s.roleId==='role.nurse'?`<dt>Wi-Fi</dt><dd>${s.wifiApId?'Joined to the access point':'Not joined'}</dd>`:''}</dl></div>`;
  }
  function addressForm(d){
    const key=d.id,val=addrDraft[key]||{address:d.address,mask:d.mask};
    return `<form class="ll-form" data-form="address" data-device="${esc(d.id)}"><h3>Network settings</h3><p class="ll-help">Compare with the <button type="button" class="ll-link" data-act="panel" data-panel="card">network card</button>.</p><label>IP address<input name="address" inputmode="decimal" autocomplete="off" spellcheck="false" value="${esc(val.address)}" ${dis()}></label><label>Subnet mask<input name="mask" inputmode="decimal" autocomplete="off" spellcheck="false" value="${esc(val.mask)}" ${dis()}></label><p class="ll-addrhelp" data-r="addrhelp" aria-live="polite">${addrHelp(val.address,val.mask,d)}</p><button class="ll-btn ll-primary" ${dis()}>Apply settings</button></form>`;
  }
  /** Live reading of the typed settings against the card: street part, house number, and what the card says is taken. */
  function addrHelp(address,mask,d){
    const n=view.network,h=halves(address,mask);
    if(!h)return 'Type four numbers from 0 to 255, separated by dots, with no spaces or leading zeros (40, not 040), for both the address and the mask.';
    if(h.odd)return 'This game’s networks use whole-number masks such as 255.255.255.0.';
    const cardMask=mask.trim()===n.mask,street=h.street===n.base;
    const taken=[n.serverAddress,n.receptionAddress,n.inheritedNurseAddress].filter(x=>x&&x!==d.address&&view.devices.some(v=>v.address===x&&v.id!==d.id));
    const house=Number(h.house),addr=address.trim();
    const houseMsg=h.k!==3?'':house===0?'.0 is the street’s own name, not a house':house===255?'.255 means everyone on the street, not one house':taken.includes(addr)?'that house number is already used':`house number .${house} looks free`;
    const parts=`Street <span class="ll-street">${esc(h.street)}</span>, house <span class="ll-house">.${esc(h.house)}</span>`;
    // Rack drill: show the two halves only. The learner compares them with the practice card.
    if(rackDrill())return `${parts}, mask ${esc(mask.trim())}. Compare with the practice network card.`;
    if(!cardMask)return `${parts}. The mask differs from the card (${esc(n.mask)}), so the street is measured differently. Use the card’s mask.`;
    if(!street)return `${parts}. The street <b>does not match</b> the card street ${esc(n.base)}. Fix the street first.`;
    return `${parts}. The street <b>matches</b> the card${houseMsg?`; ${houseMsg}`:''}.`;
  }
  function wifiForm(d){
    const ap=dev('infra.ap');
    return `<div class="ll-row"><span>Wi-Fi: ${d.wifiApId?'joined to the clinic access point':'not joined'}</span>${ap&&d.wifiApId!==ap.id?btn('join','Join the clinic access point',`data-device="${esc(d.id)}" data-ap="${esc(ap.id)}" ${dis()}`,'ll-btn'):''}</div>`;
  }
  function predictionForm(M=M1){
    const P=M.prediction;
    return `<form class="ll-form ll-predict" data-form="predict"><h3>Predict first</h3><p>${esc(P.text)}</p><fieldset><legend class="ll-sr">Your prediction</legend>${P.choices.map(([id,l])=>`<label class="ll-pchoice"><input type="radio" name="choice" value="${id}" ${predDraft.choice===id?'checked':''}> ${esc(l)}</label>`).join('')}</fieldset><fieldset><legend>Why do you think so?</legend>${P.reasons.map(([id,l])=>`<label class="ll-pchoice"><input type="radio" name="reasonId" value="${id}" ${predDraft.reasonId===id?'checked':''}> ${esc(l)}</label>`).join('')}</fieldset><button class="ll-btn ll-primary" ${dis()}>Save my prediction</button><p class="ll-fine">Any answer is fine. Predicting first helps you notice what the test tells you.</p></form>`;
  }
  function predictionNote(t,M=M1){
    const p=view.prediction;if(!p)return '';
    const choice=Object.fromEntries(M.prediction.choices)[p.choice],why=Object.fromEntries(M.prediction.reasons)[p.reasonId];
    const first=view.observations.at(-1);const right=first?(p.choice==='yes')===first.pass:null;
    return `<p class="ll-m-pred"><b>You predicted:</b> ${esc(choice)}, because “${esc(why)}”${first?` · The first test ${first.pass?'passed':'failed'}, so your prediction was ${right?'<b>right</b>':'<b>not right</b>: what did you miss?'}`:''}</p>`;
  }
  function testerPanel(){
    // Bench drills with a module prediction: predict before the first test, and a failed test shows where it stopped, never the cause.
    const PM=MODULE_BY_DRILL[view.visit?.id],benchDrill=!!PM;
    if(benchDrill&&!view.prediction&&!view.observations.length&&!view.visit.finished)return `<header class="ll-panel-head"><h2>Service tester</h2><p>Runs a real check through the current network.</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header>${predictionForm(PM)}`;
    const t=view.latestTest,routeNames=(t?.pathIds||[]).filter((_,i)=>i%2===0).map(id=>roleLabel(byId(id)?.roleId)||'device');
    const history=view.observations.slice(0,8).map(o=>`<li class="${o.pass?'ok':'bad'} ${o.stale?'stale':''}"><b>${esc(obsLabel(o))}</b> ${esc(outcome(o))}${o.locationId&&o.testId==='nurse'?` · ${esc(roomLabel(o.locationId))}`:''}${o.stale?' · out of date':''}</li>`).join('');
    return `<header class="ll-panel-head"><h2>Service tester</h2><p>Runs a real check through the current network and shows the route it used.</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header>
      <div class="ll-testbtns">${view.allowedTests.map(id=>btn('test',esc(testLabel(id)),`data-test="${id}" ${view.visit.finished?'disabled':''} ${dis()}`,'ll-btn ll-primary')).join('')}</div>
      ${t?(view.lastRun.length>1?`<div class="ll-result ${view.lastRun.every(o=>o.pass)?'ok':'bad'} ${t.stale?'stale':''}" role="status"><strong>${view.lastRun.filter(o=>o.pass).length} of ${view.lastRun.length} checks as required</strong><ul class="ll-runlist">${view.lastRun.map(o=>`<li class="${o.pass?'ok':'bad'}"><b>${esc(obsLabel(o))}</b> — ${esc(outcome(o))}</li>`).join('')}</ul>${t.stale?'<p class="ll-warn">Something changed since this check. Run it again.</p>':''}</div>`:`<div class="ll-result ${t.pass?'ok':'bad'} ${t.stale?'stale':''}" role="status"><strong>${t.pass?'✓':'✕'} ${benchDrill&&!t.pass?'No reply':esc(outcome(t))}</strong><p>${benchDrill&&!t.pass?(t.stale?'This test is out of date.':PM===M1?esc(benchStop().text)+' Select that device and use the inspection light to find out why.':'No reply. The request left the rack computer, but the service host never answered it. Use the inspection light on the rack computer and compare what you find with the practice network card.'):esc(t.message)}</p>${routeNames.length?`<p class="ll-route">Route: ${routeNames.map(esc).join(' → ')}</p>`:'<p class="ll-route">No complete route was found.</p>'}${t.stale?'<p class="ll-warn">Something changed since this test. Test again.</p>':''}</div>`):'<p class="ll-note">No tests yet. Lights and cables are clues; a test is proof.</p>'}
      ${benchDrill?predictionNote(t,PM):''}${history&&!benchDrill?`<h3>Recent tests</h3><ul class="ll-history">${history}</ul>`:''}`;
  }
  function cardPanel(){
    const n=view.network;
    if(view.at==='training')return `<header class="ll-panel-head"><h2>Practice network card</h2><p>Pinned above the network rack.</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header><div class="ll-netcard"><dl><dt>Network</dt><dd>${esc(n.cidr)}</dd><dt>Subnet mask</dt><dd>${esc(n.mask)}</dd><dt>Service host</dt><dd>${esc(n.serverAddress)}</dd><dt>Usable</dt><dd>${esc(n.base)}.1 – ${esc(n.base)}.254</dd></dl><p>Each device needs its own address. With this /24 mask the first three numbers stay ${esc(n.base)}. That shortcut is only true for a /24 mask.</p></div>`;
    return `<header class="ll-panel-head"><h2>Network card</h2><p>${hosp()?'Taped inside the comms cupboard door.':'Taped inside the equipment closet door.'}</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header><div class="ll-netcard"><dl><dt>Network</dt><dd>${esc(n.cidr)}</dd><dt>Subnet mask</dt><dd>${esc(n.mask)}</dd><dt>Service host</dt><dd>${esc(n.serverAddress)}</dd><dt>${hosp()?'Priya’s tablet':'Ana’s tablet'}</dt><dd>${esc(n.inheritedNurseAddress)}</dd><dt>Usable</dt><dd>${esc(n.base)}.1 – ${esc(n.base)}.254</dd></dl><p>Each device needs its own address. With this /24 mask the first three numbers stay ${esc(n.base)}. That shortcut is only true for a /24 mask.</p></div>`;
  }
  function accessPanel(){
    const h=hosp(),label=p=>h&&HOSP_POLICY[p.id]?HOSP_POLICY[p.id][0]:p.label,desc=p=>h&&HOSP_POLICY[p.id]?HOSP_POLICY[p.id][1]:p.description;
    return `<header class="ll-panel-head"><h2>Access rules</h2><p>${h?'Who may open patient records and book beds on Ward 3.':'Who may use bookings and the clinical workspace.'}</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header><fieldset class="ll-policies"><legend>Choose one rule set</legend>${view.policies.map(p=>`<label class="${p.id===view.policy.id?'is-current':''}"><input type="radio" name="policy" value="${esc(p.id)}" ${p.id===view.policy.id?'checked':''} ${view.visit.finished?'disabled':''} ${dis()}><b>${esc(label(p))}</b><small>${esc(desc(p))}</small></label>`).join('')}</fieldset>${btn('policy','Apply this rule set',`${view.visit.finished?'disabled':''} ${dis()}`,'ll-btn ll-primary')}<p class="ll-fine">${h?'Fictional ward and patients. No real accounts or health records.':'Simulated roles only. No real accounts or clinic records.'}</p>`;
  }
  /** Checklist details are stored with the engine's result code (saves depend on it); students see the sentence only. */
  const plainDetail=t=>String(t||'').replace(/^[A-Z][A-Z_]+: /,'');
  function jobPanel(){
    const v=view.visit,seen=code=>view.observations.some(o=>!o.pass&&o.code===code);
    // A fault stays a '?' until the learner has found it: by a test that fails there (cables), or a failed test then an inspection of the computer (rack).
    const rackFound=view.observations.some(o=>!o.pass)&&(view.inspections||[]).some(i=>i.roleId==='role.reception');
    // Rack rows stay hidden even when already met (the mask starts right), so the list never hints at the cause.
    const hidden=c=>(v.id==='drill.cables.bench'&&!c.met&&((c.id==='bench.power'&&!seen('SWITCH_OFF'))||(c.id==='bench.cable'&&!seen('PORT_DISCONNECTED'))))||(v.id==='drill.addressing.bench'&&['rack.address','rack.mask'].includes(c.id)&&!rackFound);
    const checks=view.checks.map(c=>hidden(c)?`<li class="is-hidden"><span aria-hidden="true">?</span><div><b>A fault to find</b><small>${v.id==='drill.addressing.bench'?'Test, then inspect the rack computer and compare it with the practice network card.':'Test, see where the request stops, then inspect that device.'}</small></div><span class="ll-sr">not found yet</span></li>`:`<li class="${c.met?'met':''}"><span aria-hidden="true">${c.met?'✓':'○'}</span><div><b>${esc(c.label)}</b>${v.support!=='lead'||c.met?`<small>${esc(plainDetail(c.detail))}</small>`:''}</div><span class="ll-sr">${c.met?'done':'not yet'}</span></li>`).join('');
    const x=view.explanation;
    const explain=v.site==='hospital'?incidentNote(v,x):v.id==='visit.3'?`<form class="ll-form" data-form="explain"><h3>Explain the job</h3><label>What was wrong, what you changed, and who it helps or restricts<textarea name="text" rows="5" maxlength="2000" ${v.finished?'disabled':''} ${dis()}>${esc(draft??x?.text??'')}</textarea></label><label class="ll-check"><input type="checkbox" name="oral" ${x?.oral?'checked':''} ${v.finished?'disabled':''} ${dis()}> I will explain this aloud to my teacher</label>${x?.submitted?`<p class="ll-note">${x.stale?'Saved before your last change — save again.':'Saved exactly as written.'}</p>`:''}<button class="ll-btn" ${v.finished?'disabled':''} ${dis()}>Save explanation</button></form>`:'';
    const access=v.id==='visit.3'||v.site==='hospital'?btn('panel','Open access rules','data-panel="access"','ll-btn ll-quiet'):'';
    const health=v.site==='hospital'?healthBlock(v):'';
    return `<header class="ll-panel-head"><h2>${v.site==='hospital'?'Job sheet · Visit 4 · Northgate General':v.number?`Job sheet · Visit ${v.number}`:`Bench drill · ${esc(v.title)}`}</h2><p>${esc(v.brief)}</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header><p class="ll-goal"><b>Goal:</b> ${esc(v.goal)}</p>${GOALS[v.id]?'':''}<details class="ll-details ll-ican" ${GOALS[v.id]?'':'hidden'}><summary>Today’s I-can goals</summary><ul>${(GOALS[v.id]||[]).map(([,t])=>`<li>${esc(t)}</li>`).join('')}</ul><p class="ll-fine">Goals for reflection with your teacher. Finishing the visit is not a grade.</p></details><ul class="ll-checks">${checks}</ul>${access}${health}${explain}
      ${v.finished?(view.at==='training'?`<p class="ll-done">Drill recorded.</p>${btn('panel','Back to the stations →','data-panel="overview"','ll-btn ll-primary')}`:`<p class="ll-done">Visit recorded.</p>${btn('yard','Back to the depot →',dis(),'ll-btn ll-primary')}`):btn('finish','Sign off the job',`${view.canFinish?'':'aria-describedby="ll-finish-note"'} ${dis()}`,'ll-btn ll-primary')+(view.canFinish?'':'<p id="ll-finish-note" class="ll-fine">Mags signs only when the checks above are met by your own work.</p>')}
      ${btn('restart',view.at==='training'?'Start this drill over':'Start this visit over',dis(),'ll-btn ll-text')}${view.at==='training'?btn('panel','Back to the stations','data-panel="overview"','ll-btn ll-text'):''}`;
  }
  /** Visit 4: three Health questions (IBDS 4.4), open once both faults are fixed. */
  function healthBlock(v){
    const H=view.hospital.attempt;if(!H)return '';
    if(!H.questionsOpen)return `<section class="ll-health is-locked"><h3>Health questions</h3><p class="ll-note">These open once the ward is working again. They’re about what happened tonight.</p>${btn('hb-review','Review the Health briefing','','ll-btn ll-quiet')}</section>`;
    const last=view.lastResult?.kind==='health'?view.lastResult:null;
    const qs=H.questions.map((q,i)=>{const got=H.answered[q.id],wrong=last&&last.questionId===q.id&&last.code==='HEALTH_WRONG'?last.optionId:null;
      return `<fieldset class="ll-hq ${got?'is-done':''}"><legend><span class="ll-hq-no">${i+1}</span> ${esc(q.text)}</legend><div class="ll-hq-opts">${q.options.map(o=>btn('health',esc(o.text),`data-question="${q.id}" data-option="${o.id}" ${got||v.finished?'disabled':''} aria-pressed="${got===o.id}" ${dis()}`,`ll-opt ${got===o.id?'is-right':''} ${wrong===o.id?'is-wrong':''}`)).join('')}</div>${got||wrong?`<p class="ll-hq-say" role="status">${esc(got?q.why:`Not quite. ${q.hint}`)}</p>`:''}</fieldset>`;}).join('');
    return `<section class="ll-health"><h3>Health questions <small>${Object.keys(H.answered).length} of ${H.questions.length}</small></h3>${qs}${btn('hb-review','Review the Health briefing','','ll-btn ll-text')}</section>`;
  }
  function incidentNote(v,x){
    return `<form class="ll-form ll-incident" data-form="explain"><h3>Incident note</h3><p class="ll-help">Write it like a short Paper 1 answer. Cover each line:</p><ol class="ll-prompts"><li><b>What failed</b>, and the test or inspection that showed it.</li><li><b>Who was affected</b>, and how (patients, nurses, the clerk).</li><li><b>Your access decision</b>, and one cost of it.</li><li><b>Conclusion:</b> “This was the right call as long as…”</li></ol><label class="ll-sr" for="ll-incident-text">Incident note</label><textarea id="ll-incident-text" name="text" rows="7" maxlength="2000" ${v.finished?'disabled':''} ${dis()}>${esc(draft??x?.text??'')}</textarea><label class="ll-check"><input type="checkbox" name="oral" ${x?.oral?'checked':''} ${v.finished?'disabled':''} ${dis()}> I will explain this aloud to my teacher</label>${x?.submitted?`<p class="ll-note">${x.stale?'Saved before your last change — save again.':'Saved exactly as written.'}</p>`:''}<button class="ll-btn" ${v.finished?'disabled':''} ${dis()}>Save incident note</button></form>`;
  }
  function guidePanel(){
    return `<header class="ll-panel-head"><h2>Cable &amp; connector guide</h2>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header><ul class="ll-guide">
      <li><i class="s-ethernet"></i><div><b>Ethernet patch cable (RJ45)</b><small>Square plug with a clip. Carries network traffic between devices and the switch.</small></div></li>
      <li><i class="s-power"></i><div><b>Power cord (IEC)</b><small>Supplies power only. A power light does not mean the network works.</small></div></li>
      <li><i class="s-hdmi"></i><div><b>HDMI</b><small>Picture to a screen. Not a network link.</small></div></li>
      <li><i class="s-usb"></i><div><b>USB</b><small>Keyboards, drives and other peripherals.</small></div></li>
      <li><i class="s-phone"></i><div><b>Phone cord (RJ11)</b><small>Narrower than RJ45. It cannot make a network link here.</small></div></li>
      <li><i class="t-test"></i><div><b>Service tester</b><small>Asks the service host for real and shows the route used. Tests go out of date after a change.</small></div></li>
      <li><i class="t-light"></i><div><b>Inspection light</b><small>Reads a device’s ports, power, address and mask.</small></div></li></ul>
      <p class="ll-fine">The game simulates power, Ethernet links, addresses, Wi-Fi association and access rules. It does not simulate crimping cables, electrical work or routing between networks.</p>`;
  }
  function phoneCard(msgs,limit){return `<ol class="ll-phone">${msgs.slice(0,limit).map(x=>`<li><span class="ll-phone-from">${esc(x.from)} <small>${esc(x.when)}</small></span><p>${esc(x.text)}</p></li>`).join('')}</ol>`;}
  function phonePanel(){return `<header class="ll-panel-head"><h2>Phone</h2><p>Messages from clients and Mags.</p>${btn('close-panel','Close','aria-label="Close panel"','ll-btn ll-text')}</header>${phoneCard(phoneMessages(view),20)}`;}
  function overviewPanel(){
    const t=view.training;
    return `<header class="ll-panel-head"><h2>Training Centre</h2><p>Earn a training card at each open station. Each card opens a ride-along with Mags${String(t.gate).startsWith('full')?', or your own van':''}.</p></header><ul class="ll-stations">${t.stations.map(st=>`<li class="${st.earned?'done':''} ${st.open?'':'locked'}">${btn('station',`<b>${esc(st.title)}</b><small>${esc(st.lesson)}${st.open?'':' · opens later in the course'}</small><span class="ll-tag ${st.earned?'ok':''}">${st.earned?'Card earned':st.open?(unlockText(st.unlocks)||'Extra practice'):'Handbook only'}</span>`,`data-station="${st.id}"`,'ll-stationbtn')}</li>`).join('')}</ul>${t.gate?'':'<p class="ll-fine">Your saved progress started before the Training Centre, so training is optional for you.</p>'}${btn('yard','Back to the depot',dis(),'ll-btn ll-quiet')}`;
  }
  // ---------- MODULE 1 (Cable wall) ----------
  const M1=MODULE_CABLES,M2=MODULE_DEVICES,M3=MODULE_NETWORK_DEVICES,M4=MODULE_ADDRESSES;
  const rightOf=x=>x.options.find(o=>o.correct);
  /** One check question: buttons until answered right; feedback from the engine's last marked answer. */
  function questionBlock(x,{num=null}={}){
    const m=view.training.module,done=m.answered[x.id]===rightOf(x).id,last=view.training.last;
    const fb=last?.kind==='module'&&last.questionId===x.id?x.options.find(o=>o.id===last.optionId):null;
    const opts=done?`<p class="ll-m-right">✓ ${esc(rightOf(x).label)}</p>`:`<div class="ll-m-opts" role="group" aria-label="${esc(x.text)}">${x.options.map(o=>btn('module-answer',esc(o.label),`data-question="${x.id}" data-option="${o.id}" ${dis()}`,`ll-m-opt ${fb?.id===o.id?(o.correct?'is-right':'is-wrong'):''}`)).join('')}</div>`;
    const say=fb?`<p class="ll-m-fb ${fb.correct?'ok':'bad'}" role="status">${fb.correct?'':'Not quite. '}${esc(fb.feedback)}</p>`:done?`<p class="ll-m-fb ok">${esc(rightOf(x).feedback)}</p>`:'';
    return `<div class="ll-m-check ${done?'done':''}"><p class="ll-m-q">${num?`<b>${num}.</b> `:''}${esc(x.text)}</p>${opts}${say}</div>`;
  }
  /** Small teaching pictures drawn in code: the same parts and colours as the bench. */
  function modulePicture(kind){
    if(kind==='cables')return `<ul class="ll-m-cables">${[['ethernet','Ethernet','network data'],['power','Power cord','runs the device'],['hdmi','HDMI','picture to a screen'],['usb','USB','keyboards, drives']].map(([k,l,j])=>`<li><i class="s-${k}" aria-hidden="true"></i><b>${l}</b><span>${j}</span></li>`).join('')}</ul>`;
    if(kind==='plugs')return `<svg viewBox="0 0 360 150" class="ll-m-svg" role="img" aria-label="An RJ45 Ethernet plug is wider, with 8 contacts. An RJ11 phone plug is narrower, with 4 contacts."><g transform="translate(40 20)"><rect width="120" height="80" rx="8" fill="#3f6f8f"/><rect x="14" y="10" width="92" height="22" rx="3" fill="#e9eef1"/>${Array.from({length:8},(_,i)=>`<rect x="${19+i*11}" y="13" width="6" height="16" fill="#c8a640"/>`).join('')}<rect x="45" y="80" width="30" height="24" fill="#2b4f66"/><text x="60" y="58" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">RJ45</text></g><g transform="translate(220 34)"><rect width="84" height="64" rx="8" fill="#9a8f7a"/><rect x="14" y="10" width="56" height="20" rx="3" fill="#e9eef1"/>${Array.from({length:4},(_,i)=>`<rect x="${22+i*11}" y="13" width="6" height="14" fill="#c8a640"/>`).join('')}<rect x="30" y="64" width="24" height="20" fill="#6f6656"/><text x="42" y="52" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">RJ11</text></g><text x="100" y="146" text-anchor="middle" font-size="13" fill="#173b40">Ethernet · 8 contacts</text><text x="262" y="146" text-anchor="middle" font-size="13" fill="#173b40">Phone · 4 contacts</text></svg>`;
    if(kind==='hub')return labScene({box:'hub',send:{from:'pc1',to:'pc3'},only:['pc1','pc2','pc3','pc4'],label:'A hub copies PC 1’s message to every other computer.'});
    if(kind==='switch')return labScene({box:'switch',send:{from:'pc1',to:'pc3'},only:['pc1','pc2','pc3','pc4'],label:'A switch sends PC 1’s message only to PC 3.'});
    if(kind==='ap')return labScene({box:'switch',only:['pc1'],ap:true,label:'The tablet joins the access point, but the access point has no uplink cable to the switch.'});
    if(kind==='router')return labScene({box:'switch',only:['pc1','pc3'],router:true,send:{from:'pc1',to:'internet'},label:'A request for a website goes from PC 1 through the switch and out through the router to the internet.'});
    if(kind==='devices')return deviceTiles();
    if(kind==='server-role')return serverRole();
    if(kind==='tradeoff')return `<div class="ll-m-trade" role="img" aria-label="Tablet: moves with you, but a small screen and slow typing. Desktop: big screen, keyboard and lower cost, but it stays at the desk.">${[['tablet','Tablet',['Moves with you','Light, works in one hand'],['Small screen','Slow to type long notes']],['desktop','Desktop',['Big screen and keyboard','Lower cost for its power'],['Stays at one desk','Needs a socket']]].map(([k,t,plus,minus])=>`<div class="ll-m-side"><div class="ll-m-dev">${deviceIcon(k)}</div><b>${t}</b><ul>${plus.map(x=>`<li class="plus">${x}</li>`).join('')}${minus.map(x=>`<li class="minus">${x}</li>`).join('')}</ul></div>`).join('<span class="ll-m-vs" aria-hidden="true">or</span>')}</div>`;
    if(kind==='addr-houses')return addrHouses();
    if(kind==='addr-street')return addrStreet();
    if(kind==='addr-reserved')return addrReserved();
    if(kind==='addr-path')return routeDiagram({links:[false,true],switchOn:true,stopAt:0,label:'The desk’s address is right, but its cable to the switch is missing. The request never leaves the desk.'});
    if(kind==='route-gap')return routeDiagram({links:[true,false],switchOn:true,stopAt:1,label:'The request reaches the switch. No cable to the host, so it stops.'});
    return routeDiagram({links:[false,true],switchOn:true,stopAt:0,label:'The switch light is on, but the desk has no cable. The request never leaves the desk.'});
  }
  /** Module 4 pictures: a street of houses (addresses), the mask moving the street line, and the two numbers no device can use. */
  function house(x,num,{fill='#f3e6d6',warn=false,tag=''}={}){
    return `<g transform="translate(${x} 34)"><path d="M0,30 L28,6 L56,30 L56,74 L0,74 Z" fill="${fill}" stroke="${warn?'#c0432f':'#8a6a4a'}" stroke-width="${warn?3:1.5}"/><rect x="21" y="48" width="14" height="26" fill="#8a6a4a"/><rect x="8" y="36" width="40" height="11" rx="2" fill="#fff" stroke="#a4481b"/><text x="28" y="45" text-anchor="middle" font-size="10" font-weight="700" fill="#a4481b">${num}</text>${tag?`<text x="28" y="90" text-anchor="middle" font-size="11" fill="#173b40">${tag}</text>`:''}</g>`;
  }
  function addrHouses(){
    const label='Four houses on the street 172.20.8: the host is .10, the desk is .20, and two computers both claim .25. A letter for .25 stops between them: which door?';
    return `<figure class="ll-m-fig"><svg viewBox="0 0 360 150" class="ll-m-svg" role="img" aria-label="${esc(label)}"><rect x="0" y="108" width="360" height="16" fill="#d9dcdc"/><text x="8" y="18" font-size="12" font-weight="700" fill="#17675f">Street 172.20.8</text>${house(14,'.10',{tag:'Host'})}${house(100,'.20',{tag:'Desk'})}${house(196,'.25',{warn:true,fill:'#fbe4df',tag:'PC A'})}${house(282,'.25',{warn:true,fill:'#fbe4df',tag:'PC B'})}<g transform="translate(266 10)"><rect x="-16" y="-8" width="32" height="20" rx="2" fill="#fff" stroke="#173b40"/><path d="M-16,-8 L0,4 L16,-8" fill="none" stroke="#173b40"/><text x="24" y="7" font-size="18" font-weight="700" fill="#c0432f">?</text></g></svg><figcaption>Two computers with the same address: the reply can’t find the right door.</figcaption></figure>`;
  }
  function addrStreet(){
    const m=maskView==='16'?'255.255.0.0':'255.255.255.0',a='172.20.8.40',b='172.20.9.40',same=maskView==='16';
    return `<div class="ll-halves ll-m-street"><p class="ll-mono ll-big">${splitHtml(a,m)}</p><p class="ll-mono ll-big">${splitHtml(b,m)}</p><p class="ll-fine">Mask ${m} (${same?'/16: the street is the first 2 numbers':'/24: the street is the first 3 numbers'}). <span class="ll-street">Street</span> · <span class="ll-house">house</span></p><p class="ll-m-verdict ${same?'ok':'bad'}">${same?'Same street (172.20): the switch can deliver directly.':'Different streets (172.20.8 and 172.20.9): they’d need a router.'}</p><div class="ll-choicebar" role="group" aria-label="Choose a mask to compare">${btn('maskview','/24 mask',`data-mask="24" aria-pressed="${!same}"`,'ll-chip')}${btn('maskview','/16 mask',`data-mask="16" aria-pressed="${same}"`,'ll-chip')}</div><p class="ll-fine">The check below uses the /24 mask.</p></div>`;
  }
  function addrReserved(){
    const label='The street 172.20.8. The .0 end is the street sign. Houses run from .1 to .254. The .255 end is a megaphone that reaches every house.';
    return `<figure class="ll-m-fig"><svg viewBox="0 0 360 150" class="ll-m-svg" role="img" aria-label="${esc(label)}"><rect x="0" y="108" width="360" height="16" fill="#d9dcdc"/><g transform="translate(34 30)"><rect x="-2" y="0" width="4" height="78" fill="#6f6656"/><rect x="-26" y="6" width="56" height="26" rx="3" fill="#17675f"/><text x="2" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">.0</text><text x="2" y="96" text-anchor="middle" font-size="10" fill="#173b40">street sign</text></g>${house(76,'.1')}${house(140,'.2')}<text x="212" y="80" font-size="22" fill="#8a6a4a">…</text>${house(236,'.254')}<g transform="translate(318 46)"><path d="M-14,8 L6,-8 L6,32 L-14,16 Z" fill="#c0432f"/><rect x="-22" y="6" width="9" height="12" fill="#c0432f"/><path d="M12,0 q8,12 0,24 M18,-6 q12,18 0,36" fill="none" stroke="#c0432f" stroke-width="2.5"/><text x="0" y="56" text-anchor="middle" font-size="13" font-weight="700" fill="#c0432f">.255</text><text x="0" y="80" text-anchor="middle" font-size="10" fill="#173b40">everyone</text></g></svg><figcaption>.0 and .255 are never a device. Devices use .1 to .254.</figcaption></figure>`;
  }
  /** Simple device drawings: the same four kinds as the Device locker. */
  function deviceIcon(k){
    if(k==='desktop')return `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="6" y="4" width="48" height="32" rx="3" fill="#14353a"/><rect x="10" y="8" width="40" height="24" fill="#7fd3e0"/><rect x="26" y="36" width="8" height="8" fill="#5b6b6d"/><rect x="16" y="44" width="28" height="4" rx="2" fill="#5b6b6d"/><rect x="60" y="10" width="16" height="38" rx="3" fill="#3f4a4c"/><circle cx="68" cy="18" r="2" fill="#7be08f"/><rect x="8" y="52" width="44" height="5" rx="2" fill="#9aa5a6"/></svg>`;
    if(k==='laptop')return `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="16" y="8" width="48" height="32" rx="3" fill="#14353a"/><rect x="20" y="12" width="40" height="24" fill="#7fd3e0"/><path d="M8,42 H72 L66,50 H14Z" fill="#9aa5a6"/></svg>`;
    if(k==='tablet')return `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="24" y="4" width="32" height="50" rx="5" fill="#14353a"/><rect x="27" y="9" width="26" height="38" fill="#7fd3e0"/><circle cx="40" cy="51" r="1.8" fill="#9aa5a6"/></svg>`;
    return `<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="18" y="4" width="44" height="52" rx="4" fill="#3f4a4c"/>${[0,1,2].map(i=>`<rect x="22" y="${9+i*15}" width="36" height="11" rx="2" fill="#5b6b6d"/><circle cx="52" cy="${14.5+i*15}" r="2" fill="#7be08f"/><rect x="26" y="${13+i*15}" width="16" height="3" fill="#2b3335"/>`).join('')}</svg>`;
  }
  function deviceTiles(){
    return `<ul class="ll-m-devices">${[['desktop','Desktop','stays at one desk'],['laptop','Laptop','folds up and travels'],['tablet','Tablet','light, in your hand'],['server','Server','serves others, always on']].map(([k,l,j])=>`<li>${deviceIcon(k)}<b>${l}</b><span>${j}</span></li>`).join('')}</ul>`;
  }
  /** One server, many users: requests travel in from three computers and answers go back. */
  function serverRole(){
    const S={x:180,y:78},C=[{x:50,y:30,t:'Front desk'},{x:50,y:126,t:'Exam room'},{x:310,y:78,t:'Office'}];
    const lines=C.map(c=>`<line x1="${c.x}" y1="${c.y}" x2="${S.x}" y2="${S.y}" stroke="#3f6f8f" stroke-width="4" stroke-linecap="round"/>`).join('');
    const dots=reduceMotion()?'':C.map((c,i)=>`<circle r="5" fill="#22d3ee"><animateMotion dur="2.2s" begin="-${(i*.7).toFixed(1)}s" repeatCount="indefinite" path="M${c.x},${c.y} L${S.x},${S.y} L${c.x},${c.y}"/></circle>`).join('');
    const comp=C.map(c=>`<g transform="translate(${c.x-24} ${c.y-18})"><rect width="48" height="30" rx="4" fill="#fff" stroke="#14353a" stroke-width="2"/><rect x="5" y="5" width="38" height="18" fill="#7fd3e0"/></g><text x="${c.x}" y="${c.y+28}" text-anchor="middle" font-size="11" fill="#173b40">${c.t}</text>`).join('');
    return `<figure class="ll-m-fig"><svg viewBox="0 0 360 160" class="ll-m-svg" role="img" aria-label="Three computers send requests to one server, and it answers each of them.">${lines}${dots}${comp}<g transform="translate(${S.x-26} ${S.y-34})"><rect width="52" height="68" rx="5" fill="#3f4a4c"/>${[0,1,2].map(i=>`<rect x="5" y="${6+i*20}" width="42" height="14" rx="2" fill="#5b6b6d"/><circle cx="40" cy="${13+i*20}" r="2.4" fill="#7be08f"/>`).join('')}</g><text x="${S.x}" y="${S.y+50}" text-anchor="middle" font-size="12" font-weight="700" fill="#14353a">Server: bookings</text></svg><figcaption>Nobody sits at the server. Everyone uses it.</figcaption></figure>`;
  }
  /** Lab 2 picture: four lab computers and a printer on one centre box (hub or switch); optional router, internet and access point.
   *  send={from,to}: animated copies follow labReceivers, the engine's own rule. Amber = a copy nobody asked for. */
  const LAB_POS={pc1:[62,108],pc2:[62,196],pc3:[318,108],pc4:[318,196],printer:[190,236],C:[190,150],router:[190,66],internet:[190,18],ap:[88,258],tablet:[88,306]};
  function labScene({box='hub',send=null,only=null,router=false,ap=false,label='',cut=true}){
    const P=LAB_POS,show=id=>!only||only.includes(id)||id==='printer'&&!only,nodes=LAB_DEVICES.filter(([id])=>show(id));
    const link=(a,b,ok=true)=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${ok?'#3f6f8f':'#c0432f'}" stroke-width="${ok?5:3}" ${ok?'':'stroke-dasharray="6 6"'} stroke-linecap="round"/>`;
    const node=(id,label2,fill='#fff')=>{const wd=Math.max(60,Math.round(label2.length*7.4+14));return `<g transform="translate(${P[id][0]-wd/2} ${P[id][1]-16})"><rect width="${wd}" height="32" rx="7" fill="${fill}" stroke="#14353a" stroke-width="2"/><text x="${wd/2}" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="#14353a">${label2}</text></g>`;};
    let wires=nodes.map(([id])=>link(id,'C')).join('');
    if(router)wires+=link('C','router')+link('router','internet');
    if(ap)wires+=link('ap','C',!cut)+`<line x1="${P.ap[0]}" y1="${P.ap[1]}" x2="${P.tablet[0]}" y2="${P.tablet[1]}" stroke="#6a5acd" stroke-width="2" stroke-dasharray="2 5"/>`;
    let dots='';
    if(send){
      const targets=send.to==='internet'?['internet']:labReceivers(box,send.from,send.to);
      const path=t=>t==='internet'?`M${P[send.from]} L${P.C} L${P.router} L${P.internet}`:`M${P[send.from]} L${P.C} L${P[t]}`;
      dots=targets.filter(t=>t==='internet'||show(t)).map((t,i)=>{const col=t===send.to||t==='internet'?'#22d3ee':'#ffb547';
        return reduceMotion()?`<circle cx="${P[t][0]}" cy="${P[t][1]-22}" r="6" fill="${col}" stroke="#14353a"/>`:[0,1].map(k=>`<circle r="6" fill="${col}" stroke="#14353a"><animateMotion dur="2s" begin="-${(k*1).toFixed(1)}s" repeatCount="indefinite" path="${path(t)}"/></circle>`).join('');}).join('');
    }
    const boxFill=box==='hub'?'#f3d9b0':'#cfe7e3',boxLabel=box==='hub'?'Old hub':'Switch';
    const extra=(router?node('router','Router','#e6e0f5')+`<g transform="translate(${P.internet[0]-40} ${P.internet[1]-13})"><rect width="80" height="26" rx="13" fill="#eef4ff" stroke="#3f6f8f" stroke-width="2"/><text x="40" y="17" text-anchor="middle" font-size="11" font-weight="700" fill="#173b40">Internet</text></g>`:'')
      +(ap?node('ap','Access point','#f3efff')+node('tablet','Tablet')+(cut?`<text x="${(P.ap[0]+P.C[0])/2+6}" y="${(P.ap[1]+P.C[1])/2-6}" font-size="18" font-weight="900" fill="#c0432f">✕</text>`:''):'');
    const keyRoom=send&&send.to!=='internet'?16:0,top=router?0:84,bottom=(ap?330:show('printer')?268:220)+keyRoom,ky=bottom-6;
    const key=send&&send.to!=='internet'?`<g font-size="10" fill="#173b40"><circle cx="16" cy="${ky-4}" r="5" fill="#22d3ee"/><text x="25" y="${ky}">for the right device</text>${box==='hub'?`<circle cx="140" cy="${ky-4}" r="5" fill="#ffb547"/><text x="149" y="${ky}">a copy nobody asked for</text>`:''}</g>`:'';
    return `<figure class="ll-m-fig"><svg viewBox="0 ${top} 380 ${bottom-top}" class="ll-m-svg" role="img" aria-label="${esc(label)}">${wires}${dots}${nodes.map(([id,l])=>node(id,l)).join('')}${node('C',boxLabel,boxFill)}${extra}${key}</svg></figure>`;
  }
  /** Lab 2 bench: predict, then see. The engine marks every answer; the picture only animates what it already recorded. */
  function labPart(){
    const L=view.training.lab,last=view.training.last,done=L.done;
    const fbFor=id=>last?.kind==='lab'&&last.taskId===id&&last.code==='LAB_WRONG'?'<p class="ll-m-fb bad" role="status">Not quite. Look at the picture, read Mags’s hint, and try again.</p>':'';
    const next=LAB_TASKS.find(t=>!L.answered[t.id]);
    const seen=L.box==='hub'?(L.answered['lab.hub']?{from:'pc1',to:'pc3'}:null):(L.answered['lab.switch']?{from:'pc1',to:'pc3'}:null);
    const pic=labScene({box:L.box,send:seen,router:!!L.answered['lab.switch'],ap:!!L.answered['lab.router'],cut:!L.answered['lab.uplink'],label:L.box==='hub'?'Lab 2: four computers and a printer on an old hub.':'Lab 2: four computers and a printer on a switch.'});
    const doneList=LAB_TASKS.filter(t=>L.answered[t.id]).map(t=>`<li>✓ ${esc(t.short)} <b>${esc(t.kind==='receivers'?L.answered[t.id].split(',').map(id=>LAB_DEVICES.find(d=>d[0]===id)[1]).join(', '):t.options.find(o=>o[0]===L.answered[t.id])[1])}</b></li>`).join('');
    let ask='';
    if(next&&next.kind==='receivers'&&L.box!==next.box)ask=`<p class="ll-m-next">Every port got a copy. Schools replaced hubs because of this. Now swap it.</p>${btn('lab-swap','Swap the hub for a switch','','ll-btn ll-primary')}`;
    else if(next&&next.kind==='receivers'){const opts=LAB_DEVICES.filter(([id])=>id!==next.from),d=labDraft[next.id]||[];
      ask=`<form class="ll-form ll-predict" data-form="lab" data-task="${next.id}"><p class="ll-m-q">${esc(next.text)}</p><fieldset><legend class="ll-sr">Devices that receive a copy</legend>${opts.map(([id,l])=>`<label class="ll-pchoice"><input type="checkbox" name="rx" value="${id}" ${d.includes(id)?'checked':''} ${dis()}> ${esc(l)}</label>`).join('')}</fieldset>${fbFor(next.id)}<button class="ll-btn ll-primary" ${dis()}>Check my answer</button></form>`;}
    else if(next)ask=`<div class="ll-m-check"><p class="ll-m-q">${esc(next.text)}</p><div class="ll-m-opts" role="group" aria-label="${esc(next.text)}">${next.options.map(([id,l])=>btn('lab-pick',esc(l),`data-task="${next.id}" data-answer="${id}" ${dis()}`,'ll-m-opt')).join('')}</div>${fbFor(next.id)}</div>`;
    return `<h3>2 · Lab 2 bench ${done?'✓':''}${L.required?'':' <small>(extra practice)</small>'}</h3><p class="ll-help">A school computer lab. Predict first, then watch what really happens.</p>${pic}${doneList?`<ul class="ll-lab-done">${doneList}</ul>`:''}${done?'<p class="ll-m-next">Lab 2 is done. Now the exit check.</p>':ask}`;
  }
  function routeDiagram({links,switchOn,stopAt,label}){
    const X=[60,180,300],Y=70,box=(x,t,on)=>`<g><rect x="${x-42}" y="${Y-26}" width="84" height="52" rx="10" fill="#fff" stroke="#14353a" stroke-width="2"/><text x="${x}" y="${Y+4}" text-anchor="middle" font-size="13" font-weight="700" fill="#14353a">${t}</text>${on===undefined?'':`<circle cx="${x+30}" cy="${Y-16}" r="5" fill="${on?'#4fd17f':'#5b646b'}"/>`}</g>`;
    const wire=(i)=>links[i]?`<line x1="${X[i]+42}" y1="${Y}" x2="${X[i+1]-42}" y2="${Y}" stroke="#3f6f8f" stroke-width="6" stroke-linecap="round"/>`:`<line x1="${X[i]+42}" y1="${Y}" x2="${X[i+1]-42}" y2="${Y}" stroke="#c0432f" stroke-width="3" stroke-dasharray="6 6"/>`;
    const end=X[stopAt]+(stopAt===0?30:0);
    const path=`M${X[0]},${Y} L${end},${Y}`;
    const dots=reduceMotion()?`<circle cx="${end}" cy="${Y}" r="6" fill="#22d3ee"/>`:[0,1,2].map(i=>`<circle r="6" fill="#22d3ee"><animateMotion dur="1.6s" begin="-${i*.5}s" repeatCount="indefinite" path="${path}"/></circle>`).join('');
    return `<figure class="ll-m-fig"><svg viewBox="0 0 360 140" class="ll-m-svg" role="img" aria-label="${esc(label)}">${wire(0)}${wire(1)}${box(X[0],'Desk')}${box(X[1],'Switch',switchOn)}${box(X[2],'Host')}${dots}<g transform="translate(${X[stopAt]+(stopAt===0?30:0)} ${Y-40})"><circle r="11" fill="#fff" stroke="#c0432f" stroke-width="3"/><path d="M-5,-5 l10,10 M5,-5 l-10,10" stroke="#c0432f" stroke-width="3"/></g></svg><figcaption>${esc(label)}</figcaption></figure>`;
  }
  function modulePart(M=M1,doneText='Cards done: now sort the wall'){
    const m=view.training.modules?.[M.id]||view.training.module,cards=M.cards,learnt=cards.filter(c=>m.answered[c.check.id]===rightOf(c.check).id).length;
    const first=cards.findIndex(x=>m.answered[x.check.id]!==rightOf(x.check).id),i=moduleCard[M.id]=Math.max(0,Math.min(moduleCard[M.id]??(first<0?0:first),cards.length-1)),c=cards[i],ok=m.answered[c.check.id]===rightOf(c.check).id;
    return `<section class="ll-module" aria-label="${esc(M.title)}"><h3>1 · Learn ${learnt===cards.length?'✓':''}${m.required?'':' <small>(extra practice)</small>'}</h3>
      <p class="ll-help">${esc(M.ican)}</p>
      <div class="ll-m-card"><div class="ll-m-dots" aria-hidden="true">${cards.map((x,j)=>`<i class="${m.answered[x.check.id]===rightOf(x.check).id?'done':''} ${j===i?'now':''}"></i>`).join('')}</div>
        <p class="ll-m-count">Card ${i+1} of ${cards.length}</p><div class="ll-m-split"><div class="ll-m-main"><h4>${esc(c.title)}</h4>${modulePicture(c.picture)}<p>${esc(c.body)}</p>${questionBlock(c.check)}</div><div class="ll-m-side">
        <div class="ll-m-analogy">${PICTURE_IT[c.id]?`<img class="ll-m-pic" src="${new URL(PICTURE_IT[c.id].src,import.meta.url)}" alt="${esc(PICTURE_IT[c.id].alt)}" width="960" height="540" decoding="async">`:''}<b>Picture it</b>${esc(c.analogy)}</div></div></div>
        <div class="ll-m-nav">${i?btn('module-card','◂ Back',`data-module="${M.id}" data-card="${i-1}"`,'ll-btn ll-quiet'):'<span></span>'}${i<cards.length-1?btn('module-card','Next card ▸',`data-module="${M.id}" data-card="${i+1}" ${ok?'':'disabled'}`,'ll-btn ll-primary'):ok?`<span class="ll-tag ok">${doneText}</span>`:''}</div>
      </div></section>`;
  }
  function exitPart(M=M1,n=4){
    const m=view.training.modules?.[M.id]||view.training.module,done=M.exit.every(x=>m.answered[x.id]===rightOf(x).id);
    return `<h3>${n} · Exit check ${done?'✓':''}${m.required?'':' <small>(extra practice)</small>'}</h3>${!m.exitOpen?`<p class="ll-help">Finish the ${M.practice==='lab'?'Lab 2 bench':'bench drill'} first. Then three new situations check what you remember.</p>`:`<p class="ll-help">Three new situations. Use what you learned ${M.practice==='lab'?'in Lab 2':'at the bench'}.</p>${M.exit.map((x,j)=>questionBlock(x,{num:j+1})).join('')}${done?`<p class="ll-m-next"><b>Next:</b> close the game and do the Module ${M.number} check-in from memory. ${M.form?`<a href="${esc(M.form)}" target="_blank" rel="noopener noreferrer">Open the Module ${M.number} check-in</a> (Google Form, opens in a new tab; your teacher also posts it on Google Classroom).`:'Your teacher will post it on Google Classroom.'} Don’t type names or personal details.</p>`:''}`}`;
  }
  /** Where a bench request stopped, read from the current equipment: a symptom, not a diagnosis. */
  function benchStop(){
    const desk=dev('role.reception'),sw=dev('infra.switch'),host=dev('role.records');
    const linked=(x,y)=>x&&y&&view.cables.some(c=>(c.fromDeviceId===x.id&&c.toDeviceId===y.id)||(c.fromDeviceId===y.id&&c.toDeviceId===x.id));
    if(!desk||!desk.powered)return {at:0,text:'No reply. The request never started: the bench computer is dark.'};
    if(!linked(desk,sw))return {at:0,text:'No reply. The request never left the bench computer.'};
    if(!sw||!sw.powered)return {at:1,text:'No reply. The request reached the switch, then went nowhere.'};
    if(!host||!linked(host,sw))return {at:1,text:'No reply. The request got through the switch, but nothing carried it on to the service host.'};
    return {at:2,text:'No reply from the service host. The route is there, so look at the host and its settings.'};
  }
  /** Network rack: Part 1 is Module 3 (devices that join networks), Part 2 is addresses. Starts on the first unfinished part. */
  function rackPartOne(){const m=view.training.modules?.['module.netdevices'];if(!m)return false;if(rackTab===null)rackTab=!m.required||(m.done&&view.training.lab.done)?'addresses':'devices';return rackTab==='devices';}
  function rackTabs(){const m=view.training.modules['module.netdevices'],one=m.done&&view.training.lab.done;
    return `<div class="ll-tabs" role="tablist" aria-label="Network rack parts">${[['devices',`Part 1 · Hubs, switches and routers${one?' ✓':''}`],['addresses',`Part 2 · Addresses and masks${view.training.stations.find(x=>x.id==='station.addressing')?.earned?' ✓':''}`]].map(([id,l])=>`<button type="button" role="tab" class="ll-tab ${rackTab===id?'is-on':''}" aria-selected="${rackTab===id}" data-act="rack-tab" data-tab="${id}">${l}</button>`).join('')}</div>`;}
  /** Cable wall sort, asked the way the job asks it: a real task, then which cable does it. Names alone no longer give the answer. */
  const CABLE_TASKS=[['network','Join the desk computer to the switch, so it can reach bookings.'],['power','Get the switch’s lights on.'],['phone-line','Plug the front-desk telephone into the wall phone socket.'],['display','Show the bookings on a second monitor.'],['peripheral','Connect Theo’s keyboard and a backup drive.']];
  function cableJobs(t,st){
    const doneBy=job=>Object.keys(t.sorted).find(type=>t.sorted[type]===job);
    const left=SORTED_ORDER.filter(type=>!t.sorted[type]);
    return `<h3>2 · Which cable does the job? ${st.parts.sort?'✓':''}</h3><p class="ll-help">Pick the cable for each job. Wrong answers are not counted against you; try again.</p><ul class="ll-sortlist ll-joblist">${CABLE_TASKS.map(([job,text])=>{const got=doneBy(job);return `<li class="${got?'done':''}"><span class="ll-sortname">${esc(text)}</span>${got?`<span class="ll-tag ok"><i class="s-${got}" aria-hidden="true"></i> ${esc(CABLES.find(c=>c.type===got).label)} ✓</span>`:`<span class="ll-choicebar" role="group" aria-label="Cable for: ${esc(text)}">${left.map(type=>btn('sort',esc(CABLES.find(c=>c.type===type).label),`data-cable="${type}" data-job="${job}" ${dis()}`,'ll-chip')).join('')}</span>`}</li>`;}).join('')}</ul>`;
  }
  function stationPanel(){

    const t=view.training,st=t.stations.find(x=>x.id===station);if(!st)return overviewPanel();
    wide=true;
    const page=HANDBOOK.find(h=>h.stationId===st.id);
    const head=`<header class="ll-panel-head"><h2>${esc(st.title)}</h2><p>${esc(page?.lessonRef||st.lesson)}</p>${btn('panel','All stations','data-panel="overview"','ll-btn ll-text')}</header>`;
    const read=page?`<div class="ll-hb-summary"><p>${esc(page.summary)}</p>${btn('panel','Read the handbook page','data-panel="handbook"','ll-btn')}</div>`:'';
    if(!st.open)return `${head}${read}<p class="ll-note">This station opens later in the course. You can read its handbook page now.</p>`;
    let part1='';
    if(st.id==='station.cables'){
      part1=`${modulePart()}${cableJobs(t,st)}`;
    }else if(st.id==='station.parts'){
      part1=`<h3>1 · Sort the parts ${st.parts.sort?'✓':''}</h3><p class="ll-help">What does each part do in a computer? Wrong answers are not counted against you; try again.</p><ul class="ll-sortlist">${t.parts.map(p=>`<li class="${p.done?'done':''}"><span class="ll-sortname">${esc(p.label)}</span>${p.done?`<span class="ll-tag ok">${esc(PART_JOB_LABEL[p.job])} ✓</span>`:`<span class="ll-choicebar" role="group" aria-label="Job for ${esc(p.label)}">${Object.entries(PART_JOB_LABEL).map(([job,l])=>btn('sort-part',esc(l),`data-part="${p.id}" data-job="${job}" ${dis()}`,'ll-chip')).join('')}</span>`}</li>`).join('')}</ul>`;
    }else if(st.id==='station.devices'){
      part1=`${modulePart(M2,'Cards done: now match the jobs')}<h3>2 · Match the job ${st.parts.match?'✓':''}</h3><p class="ll-help">Which type of computer is built for each job? Think about who uses it, where, and for how long.</p><ul class="ll-sortlist ll-joblist">${t.deviceJobs.map(j=>`<li class="${j.done?'done':''}"><span class="ll-sortname">${esc(j.text)}</span>${j.done?`<span class="ll-tag ok">${esc(KIND_LABEL[j.kind])} ✓</span>`:`<span class="ll-choicebar" role="group" aria-label="Computer for: ${esc(j.text)}">${Object.entries(KIND_LABEL).map(([kind,l])=>btn('match',esc(l),`data-job="${j.id}" data-kind="${kind}" ${dis()}`,'ll-chip')).join('')}</span>`}</li>`).join('')}</ul>`;
    }else if(rackPartOne()){
      part1=`${rackTabs()}${modulePart(M3,'Cards done: now try the Lab 2 bench')}${labPart()}${exitPart(M3,3)}`;
    }else{
      part1=`${rackTabs()}${modulePart(M4,'Cards done: now read the practice card')}${magsExample()}<h3>2 · Read the practice card ${st.parts.classify?'✓':''}</h3><p class="ll-help">Practice network ${esc(view.network.cidr)}, mask 255.255.255.0. The service host already uses .10. Classify each address.</p><ul class="ll-sortlist">${t.candidates.map(c=>`<li class="${c.done?'done':''}"><span class="ll-sortname ll-mono">${splitHtml(c.address,'255.255.255.0')}</span>${c.done?`<span class="ll-tag ok">${esc(VERDICT_LABEL[t.classified[c.address]])} ✓</span>`:`<span class="ll-choicebar" role="group" aria-label="Verdict for ${esc(c.address)}">${Object.entries(VERDICT_LABEL).map(([v,l])=>btn('classify',esc(l),`data-address="${esc(c.address)}" data-verdict="${v}" ${dis()}`,'ll-chip')).join('')}</span>`}</li>`).join('')}</ul>`;
    }
    if(st.id==='station.addressing'&&rackPartOne())return `${head}${st.earned?`<p class="ll-cardearned">Training card earned.</p>`:''}${read}${part1}`;
    const drill=t.drills.find(d=>d.stationId===st.id),active=drill&&t.inDrill&&t.drillId===drill.id;
    const n0=st.id==='station.addressing'?4:st.id==='station.cables'||st.id==='station.devices'?3:2;
    const part2=(st.id==='station.addressing'?predictPart():'')+(drill?`<h3>${n0} · Bench drill ${drill.completed?'✓':''}</h3><p class="ll-help">${esc(drill.title)}.</p>${btn('drill',drill.completed?'Do the drill again':active?'Continue the drill':'Start the bench drill',`data-drill="${drill.id}" ${dis()}`,drill.completed?'ll-btn ll-quiet':'ll-btn ll-primary')}`:st.id==='station.parts'?tracePart():'')+(st.id==='station.addressing'?whyPart()+exitPart(M4,6):'')+(st.id==='station.cables'?exitPart():'')+(st.id==='station.devices'?exitPart(M2,4):'');
    const card=st.earned?`<p class="ll-cardearned">Training card earned. ${st.unlocks.filter(u=>u!=='van').length?`Visit ${st.unlocks.filter(u=>u!=='van').map(u=>u.slice(-1)).join(', ')} needs it at the depot.`:''}${st.unlocks.includes('van')?' Mags will hand over your van once your three visits are done.':''}</p>`:'';
    return `${head}${card}${read}${part1}${part2}<details class="ll-details ll-ican"><summary>I-can goals</summary><ul>${(page?.ican||[]).map(i=>`<li>${esc(i.text)}</li>`).join('')}</ul><p class="ll-fine">Proposed goals for reflection with your teacher; not official IB codes and not a grade.</p></details>`;
  }
  /** Mags's worked example (I do), on a different computer from the bench drill so the drill is still the learner's to solve. */
  function magsExample(){
    const steps=[
      ['The library laptop says 10.40.10.15. The practice card says 172.20.8.0/24.','With a /24 mask the street is the first three numbers. 10.40.10 is not 172.20.8, so it’s on the wrong street.'],
      ['Keep the card’s street: 172.20.8.','Only the house number is mine to choose.'],
      ['Pick a free house number: not .0 (the street sign), not .255 (everyone), not .10 (the host).','I’ll take .52. Mask exactly as the card: 255.255.255.0. Then test: the tester proves it, not me.']];
    const i=Math.min(magsStep,steps.length-1);
    return `<details class="ll-details ll-mags" ${magsStep?'open':''}><summary>Watch Mags fix one</summary><ol class="ll-trace">${steps.slice(0,i+1).map(([a,b])=>`<li class="done"><span>${esc(a)}</span><small>${esc(b)}</small></li>`).join('')}</ol>${i<steps.length-1?btn('mags-step','Next step',`data-step="${i+1}"`,'ll-btn ll-quiet'):'<p class="ll-fine">Your turn on the bench in step 4. Your computer is a different one.</p>'}</details>`;
  }
  function predictPart(){
    const r=view.training.rack,done=r.pairs.every(p=>p.done);
    return `<h3>3 · Predict: will they talk? ${done?'✓':''}${r.required?'':' <small>(extra practice)</small>'}</h3><p class="ll-help">For each pair, find the street using the mask, then decide.</p><ul class="ll-sortlist">${r.pairs.map(p=>`<li class="${p.done?'done':''}"><span class="ll-sortname ll-mono">${splitHtml(p.a,p.mask)} ↔ ${splitHtml(p.b,p.mask)} <small>mask ${esc(p.mask)}</small></span>${p.done?`<span class="ll-tag ok">${esc(PREDICT_LABEL[p.prediction])} ✓</span>`:`<span class="ll-choicebar" role="group" aria-label="Prediction for ${esc(p.a)} and ${esc(p.b)}">${Object.entries(PREDICT_LABEL).map(([k,l])=>btn('predict',esc(l),`data-pair="${p.id}" data-prediction="${k}" ${dis()}`,'ll-chip')).join('')}</span>`}</li>`).join('')}</ul>`;
  }
  function whyPart(){
    const r=view.training.rack;
    return `<h3>5 · Explain why it worked ${r.explained?'✓':''}${r.required?'':' <small>(extra practice)</small>'}</h3>${!r.explainOpen?'<p class="ll-help">Finish the bench drill first.</p>':r.explained?'<p class="ll-help">You named the reason the tester agreed with.</p>':`<p class="ll-help">Your fix passed the test. Why did it work?</p><div class="ll-trace-pick" role="group" aria-label="Why did the fix work?">${r.reasons.map(x=>btn('why',esc(x.text),`data-reason="${x.id}" ${dis()}`,'ll-chip ll-step')).join('')}</div>`}`;
  }
  /** Booking trace: choose the next step from fixed shuffled cards; wrong picks are advice, not penalties. */
  function tracePart(){
    const tr=view.training.trace;
    return `<h3>2 · Trace a booking ${tr.done?'✓':''}</h3><p class="ll-help">Theo looks up a booking. Put what happens in order: pick the step that comes next.</p><ol class="ll-trace">${tr.placed.map(x=>`<li class="done"><span>${esc(x.text)}</span><small>${esc(x.function)}</small></li>`).join('')}</ol>${tr.done?'':`<div class="ll-trace-pick" role="group" aria-label="Step ${tr.placed.length+1}: choose what happens next"><p class="ll-fine">Step ${tr.placed.length+1} of ${tr.placed.length+tr.remaining.length}: what happens next?</p>${tr.remaining.map(x=>btn('trace',esc(x.text),`data-step="${x.id}" ${dis()}`,'ll-chip ll-step')).join('')}</div>`}`;
  }
  function handbookPanel(){
    const page=HANDBOOK.find(h=>h.stationId===station);if(!page)return overviewPanel();
    wide=true;
    return `<header class="ll-panel-head"><h2>${esc(page.title)}</h2><p>${esc(page.lessonRef)} · ${page.status==='practised'?'Practised in the game':'Explained here; practised later'}</p>${btn('panel','Back','data-panel="station"','ll-btn ll-text')}</header><article class="ll-handbook">${page.sections.map(sec=>`<h3>${esc(sec.heading)}</h3>${sec.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}`).join('')}<h3>Key terms</h3><dl class="ll-terms">${page.terms.map(([t,d])=>`<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl><h3>Check yourself</h3><ul>${page.checkYourself.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>${page.notPractised?.length?`<p class="ll-fine"><b>Explained, not simulated in this game:</b> ${page.notPractised.map(esc).join(' ')}</p>`:''}</article>`;
  }
  let wide=false;
  function panelHtml(){
    wide=false;
    if(panel==='phone')return phonePanel();
    if(view.at==='training'){
      if(panel==='guide')return guidePanel();
      if(panel==='handbook')return handbookPanel();
      if(inDrill()&&!['overview','station'].includes(panel)){
        if(panel==='device')return devicePanel();if(panel==='tester')return testerPanel();if(panel==='card')return cardPanel();return jobPanel();
      }
      if(panel==='job'&&view.visit?.finished)return jobPanel();
      return station&&panel!=='overview'?stationPanel():overviewPanel();
    }
    if(view.at==='yard')return panel==='guide'?guidePanel():yardPanel();
    if(!view.visit)return '';
    if(panel==='device')return devicePanel();
    if(panel==='tester')return testerPanel();
    if(panel==='card')return cardPanel();
    if(panel==='access')return accessPanel();
    if(panel==='guide')return guidePanel();
    return jobPanel();
  }

  /** Health briefing (4.4A): four cards with a check each, before Visit 4. Practice only, not recorded. */
  function healthBrief(){
    const n=HEALTH_BRIEF.length,c=HEALTH_BRIEF[hb.i],t=hb.tried[c.id]||[],right=c.check.options.find(o=>o.right),ok=t.includes(right.id),last=c.check.options.find(o=>o.id===t.at(-1));
    const opts=c.check.options.map(o=>btn('hb-opt',esc(o.text),`data-opt="${o.id}" ${ok?'disabled':''} aria-pressed="${ok&&o.id===right.id}"`,`ll-m-opt ${ok&&o.id===right.id?'is-right':''} ${t.includes(o.id)&&!o.right?'is-wrong':''}`)).join('');
    const go=hb.then?'Drive to Northgate General ▸':'Close';
    return `<div class="ll-modal-back"><div class="ll-modal ll-hbrief" role="dialog" aria-modal="true" aria-labelledby="ll-hb-title">
      <p class="ll-m-count">Before the night shift · Health briefing · Card ${hb.i+1} of ${n}</p>
      <div class="ll-m-dots" aria-hidden="true">${HEALTH_BRIEF.map((x,j)=>`<i class="${(hb.tried[x.id]||[]).includes(x.check.options.find(o=>o.right).id)?'done':''} ${j===hb.i?'now':''}"></i>`).join('')}</div>
      <h2 id="ll-hb-title" tabindex="-1">${esc(c.title)}</h2>
      <p>${esc(c.body)}</p>
      <div class="ll-m-analogy"><b>Picture it</b>${esc(c.analogy)}</div>
      <p class="ll-fine">${esc(c.source)}</p>
      <div class="ll-m-check ${ok?'done':''}"><p class="ll-m-q">${esc(c.check.q)}</p><div class="ll-m-opts">${opts}</div>
        ${ok?`<p class="ll-m-fb ok" role="status">✓ ${esc(right.why)}</p>`:last?`<p class="ll-m-fb bad" role="status">Not quite. ${esc(last.why)}</p>`:''}</div>
      <div class="ll-m-nav">${hb.i?btn('hb-card','◂ Back','data-card="'+(hb.i-1)+'"','ll-btn ll-quiet'):btn('close-modal',hb.then?'Not now':'Close','','ll-btn ll-text')}${hb.i<n-1?btn('hb-card','Next card ▸',`data-card="${hb.i+1}" ${ok?'':'disabled'}`,'ll-btn ll-primary'):btn('hb-go',go,ok?'':'disabled','ll-btn ll-primary')}</div>
      <p class="ll-fine">Practice only: answers here aren’t recorded or graded. The ward and patients are fictional.</p>
    </div></div>`;
  }
  // ---------- OVERLAYS ----------
  function overlay(){
    if(driving)return `<div class="ll-drive" role="status"><div class="ll-drive-art">${art?.renderDrive?art.renderDrive({progress:.5}):''}</div><p>${typeof driving==='string'?esc(driving):'Riding to Harbour Street Clinic with Mags…'}</p></div>`;
    if(modal==='health-brief'&&hb)return healthBrief();
    if(ceremony)return `<div class="ll-modal-back"><div class="ll-modal ll-ceremony" role="dialog" aria-modal="true" aria-labelledby="ll-cer-title"><div class="ll-cer-art" aria-hidden="true">${art?.renderVan?art.renderVan({variant:'player',doors:'closed',shine:true}):''}</div><h2 id="ll-cer-title">Van 7 is yours</h2><p>Three supervised visits, completed with your own hands: a dark front desk brought online, a renumbered computer and a working tablet in both rooms, and a fault you diagnosed and explained yourself.</p><blockquote>“Keys. Don’t lose them. And call me if you’re stuck — that’s not weakness, that’s the job.” — Mags</blockquote><p class="ll-fine">Game progression only: not an IB grade, licence or mastery certificate.</p>${view.truckClaimed?btn('field','Take your first solo job →',dis(),'ll-btn ll-primary'):btn('claim','Take the keys',dis(),'ll-btn ll-primary')}${btn('close-ceremony','Not yet','','ll-btn ll-text')}</div></div>`;
    if(modal==='progress'){
      const s=view.storage||{};
      return `<div class="ll-modal-back"><div class="ll-modal" role="dialog" aria-modal="true" aria-labelledby="ll-prog-title"><h2 id="ll-prog-title">Progress &amp; evidence</h2><p><b>${esc(s.label||'')}</b> ${esc(s.detail||'')}</p><p>Your progress is kept in this browser only. Download a copy to move devices or hand work to your teacher.</p><div class="ll-modal-row">${btn('export','Download progress file','data-format="progress"')}${btn('export','Teacher evidence (text)','data-format="text"')}${btn('export','Teacher evidence (JSON)','data-format="json"')}</div><form class="ll-form" data-form="import"><h3>Load a progress file</h3><input type="file" name="file" accept="application/json,.json" ${dis()}><button class="ll-btn" ${dis()}>Load file</button><p class="ll-fine">A damaged or edited file is rejected and your current work stays unchanged.</p></form><details class="ll-details"><summary>Reset options</summary>${view.at==='site'?btn('restart','Start this visit over',dis(),'ll-btn ll-quiet'):''}${btn('clear','Erase all progress in this browser…',dis(),'ll-btn ll-danger')}</details>${btn('close-modal','Close','','ll-btn ll-text')}</div></div>`;
    }
    if(modal==='confirm-clear')return `<div class="ll-modal-back"><div class="ll-modal" role="alertdialog" aria-modal="true" aria-labelledby="ll-clr-title"><h2 id="ll-clr-title">Erase all progress?</h2><p>This removes the apprenticeship, practice bench and field job saved in this browser. Download a progress file first if you may need it. This cannot be undone.</p>${btn('clear-yes','Erase everything',dis(),'ll-btn ll-danger')}${btn('close-modal','Cancel','','ll-btn')}</div></div>`;
    return '';
  }

  // ---------- RENDER ----------
  let opener=null;
  function openDialog(fn){opener=document.activeElement&&root.contains(document.activeElement)?focusSignature(document.activeElement):null;fn();}
  function closeDialogs(){modal=null;ceremony=false;render();const back=opener&&[...root.querySelectorAll('[data-act]')].find(el=>focusSignature(el)===opener);(back||R('panel'))?.focus?.();opener=null;}
  function render(){
    if(closed)return;
    view=getView();
    if(view.at==='yard'&&!['guide','phone'].includes(panel))panel=null;
    if(view.at!=='training')station=null;
    if(selected&&!selected.startsWith('slot:')&&!byId(selected)){selected=null;if(panel==='device')panel=null;}
    const keyEl=document.activeElement?.closest?.('[data-act],[name]');
    const focusKey=keyEl&&root.contains(keyEl)?focusSignature(keyEl):null;
    set('hud',hud());set('storage',storage());
    const sceneHtml=scene();const sceneEl=R('scene');if(sceneEl.dataset.sig!==String(sceneHtml.length)+view.revision){sceneEl.innerHTML=sceneHtml;sceneEl.dataset.sig=String(sceneHtml.length)+view.revision;}
    sceneEl.classList.toggle('is-bench',!!cam);
    set('hotspots',hotspots());set('bubbles',bubbles());set('bag',bag());set('mentor',mentor());set('panel',panelHtml());root.querySelector('.ll-game')?.classList.toggle('is-lesson',wide);set('overlay',overlay());
    root.querySelector('.ll-game').classList.toggle('is-yard',view.at==='yard');
    root.querySelector('.ll-game').classList.toggle('is-training',view.at==='training');
    root.querySelector('.ll-game').classList.toggle('is-holding',!!view.held&&view.at!=='yard');
    const line=mentorLine(view).text;if(line&&line!==lastLineKey){lastLineKey=line;R('live').textContent=`Mags: ${line}`;}
    if(focusKey){const again=[...root.querySelectorAll('[data-act],[name]')].find(el=>focusSignature(el)===focusKey);if(again&&document.activeElement!==again)again.focus({preventScroll:true});}
    const dialog=root.querySelector('[role=dialog],[role=alertdialog]');
    for(const el of [R('hud'),R('storage'),root.querySelector('.ll-stage'),root.querySelector('.ll-skip')])if(el){if(dialog)el.setAttribute('inert','');else el.removeAttribute('inert');}
    if(dialog&&!dialog.contains(document.activeElement))dialog.querySelector('button,input')?.focus();
  }
  function focusSignature(el){return [el.dataset.act,el.dataset.panel,el.dataset.item,el.dataset.device,el.dataset.socket,el.dataset.cable,el.dataset.topic,el.dataset.test,el.dataset.visit,el.dataset.station,el.dataset.job,el.dataset.address,el.dataset.verdict,el.dataset.drill,el.dataset.part,el.dataset.step,el.dataset.kind,el.dataset.pair,el.dataset.prediction,el.dataset.reason,el.dataset.mask,el.dataset.question,el.dataset.option,el.dataset.card,el.getAttribute('name')].join('|');}
  function openPanel(name){panel=name;render();R('panel').focus({preventScroll:true});}

  // ---------- EVENTS ----------
  root.addEventListener('click',async e=>{
    const t=e.target.closest('[data-act]');if(!t||t.disabled||!root.contains(t))return;
    const d=t.dataset,a=d.act;
    if(a==='panel'){if(d.panel==='overview')station=null;return openPanel(d.panel);}
    if(a==='close-panel'){panel=null;selected=null;return render();}
    if(a==='modal')return openDialog(()=>{modal=d.modal;render();});
    if(a==='close-modal')return closeDialogs();
    if(a==='select'){if(view.held==='power'&&byId(d.device)){selected=d.device;return act({type:'PLUG',deviceId:d.device,socketId:`${d.device}.power`});}selected=d.device;return openPanel('device');}
    if(a==='slot'){selected=`slot:${d.role}`;return openPanel('device');}
    if(a==='training'){station=null;panel='overview';return act({type:'OPEN_TRAINING'});}
    if(a==='station'){station=d.station;return openPanel('station');}
    if(a==='sort')return act({type:'SORT_CABLE',cableType:d.cable,job:d.job});
    if(a==='classify')return act({type:'CLASSIFY_ADDRESS',address:d.address,verdict:d.verdict});
    if(a==='predict')return act({type:'PREDICT_PAIR',pairId:d.pair,prediction:d.prediction});
    if(a==='why')return act({type:'EXPLAIN_FIX',reasonId:d.reason});
    if(a==='maskview'){maskView=d.mask;return render();}
    if(a==='rack-tab'){rackTab=d.tab;render();R('panel').querySelector('.ll-tabs')?.scrollIntoView({block:'start'});return;}
    if(a==='lab-swap')return act({type:'LAB_SWAP'});
    if(a==='lab-pick')return act({type:'LAB_ANSWER',taskId:d.task,answer:d.answer});
    if(a==='module-answer')return act({type:'ANSWER_MODULE',questionId:d.question,optionId:d.option});
    if(a==='module-card'){moduleCard[d.module]=Number(d.card)||0;render();R('panel').querySelector('.ll-module')?.scrollIntoView({block:'start'});return;}
    if(a==='mags-step'){magsStep=Number(d.step);return render();}
    if(a==='sort-part')return act({type:'SORT_PART',partId:d.part,job:d.job});
    if(a==='trace')return act({type:'TRACE_STEP',stepId:d.step});
    if(a==='match')return act({type:'MATCH_DEVICE',jobId:d.job,kind:d.kind});
    if(a==='drill'){selected=null;const r=await act({type:'START_DRILL',drillId:d.drill});if(r?.accepted)openPanel('job');return;}
    if(a==='pack')return act({type:'PACK_ITEM',itemId:d.item});
    if(a==='unpack')return act({type:'UNPACK_ITEM',itemId:d.item});
    if(a==='hb-review'){hb={i:0,tried:{},then:null};modal='health-brief';render();R('overlay').querySelector('h2')?.focus();return;}
    if(a==='hb-opt'){const c=HEALTH_BRIEF[hb.i];(hb.tried[c.id]=hb.tried[c.id]||[]).push(d.opt);render();if(c.check.options.find(o=>o.id===d.opt)?.right)R('overlay').querySelector('.ll-m-nav .ll-primary')?.focus();return;}
    if(a==='hb-card'){hb.i=+d.card;render();R('overlay').querySelector('h2')?.focus();return;}
    let visitId=d.visit;
    if(a==='hb-go'){try{localStorage.setItem(HEALTH_BRIEF_KEY,'1');}catch{}visitId=hb?.then;hb=null;modal=null;render();if(!visitId)return;}
    // First drive to the hospital: the Health briefing comes first (once per browser).
    if(a==='start'&&visitId==='visit.hospital'&&!hbDone()&&!view.hospital?.active){hb={i:0,tried:{},then:visitId};modal='health-brief';render();R('overlay').querySelector('h2')?.focus();return;}
    if(a==='start'||a==='hb-go'){
      const r=await act({type:'START_VISIT',visitId});
      if(r?.accepted&&r.code==='VISIT_STARTED'&&!reduceMotion()){driving=view.visit?.site==='hospital'?'Driving to Northgate General. Mags is on the phone…':true;render();setTimeout(()=>{driving=false;panel='job';render();},1700);}else if(r?.accepted){panel='job';render();}
      return;
    }
    if(a==='yard'){selected=null;panel=null;return act({type:'RETURN_TO_YARD'});}
    if(a==='hold')return act(view.held===d.cable?{type:'RELEASE_CABLE'}:{type:'HOLD_CABLE',cableType:d.cable});
    if(a==='release')return act({type:'RELEASE_CABLE'});
    if(a==='plug'){if(!view.held){status={tone:'error',text:'Pick a cable from the tool bag first.'};return render();}return act({type:'PLUG',deviceId:d.device,socketId:d.socket});}
    if(a==='inspect')return act({type:'INSPECT_DEVICE',deviceId:d.device});
    if(a==='power-off')return act({type:'NETWORK_ACTION',action:{type:'POWER_DEVICE',deviceId:d.device,on:false}});
    if(a==='unplug')return act({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:d.cable}});
    if(a==='choose'){const r=await act({type:'NETWORK_ACTION',action:{type:'CHOOSE_DEVICE',roleId:d.role,kind:d.kind}});if(r?.accepted){selected=dev(d.role)?.id||null;panel='device';render();}return;}
    if(a==='join')return act({type:'NETWORK_ACTION',action:{type:'ASSOCIATE_WIFI',deviceId:d.device,apDeviceId:d.ap}});
    if(a==='move')return act({type:'NETWORK_ACTION',action:{type:'MOVE_NURSE',locationId:d.loc}});
    if(a==='test'){await act({type:'RUN_TEST',testId:d.test});return;}
    if(a==='service')return act({type:'NETWORK_ACTION',action:{type:'SET_SERVICE_STATE',enabled:d.on==='1'}});
    if(a==='health')return act({type:'ANSWER_HEALTH',questionId:d.question,optionId:d.option});
    if(a==='ask')return act({type:'ASK_MENTOR',topic:d.topic});
    if(a==='policy'){const v=root.querySelector('input[name=policy]:checked')?.value;if(v)return act({type:'NETWORK_ACTION',action:{type:'SET_PERMISSIONS',policyId:v}});return;}
    if(a==='finish'){const r=await act({type:'FINISH_VISIT'});if(r?.accepted&&r.code==='APPRENTICESHIP_COMPLETE'){/* the depot shows the ceremony call */}return;}
    if(a==='restart'){modal=null;selected=null;draft=null;addrDraft={};return act({type:'RESTART_VISIT'});}
    if(a==='ceremony')return openDialog(()=>{ceremony=true;render();});
    if(a==='close-ceremony')return closeDialogs();
    if(a==='claim')return act({type:'CLAIM_TRUCK'});
    if(a==='field'){ceremony=false;return programme({type:'ENTER_FIELD'});}
    if(a==='bench')return programme({type:'OPEN_BOOTCAMP'});
    if(a==='export'){await onExport(d.format);return;}
    if(a==='clear'){modal='confirm-clear';return render();}
    if(a==='clear-yes'){modal=null;await onClear();return;}
    if(a==='take-control'){await onTakeControl();return;}
    if(a==='recover'){await onRecover();return;}
  });
  root.addEventListener('submit',async e=>{
    const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
    if(f.dataset.form==='address'){const id=f.dataset.device;addrDraft[id]={address:f.address.value.trim(),mask:f.mask.value.trim()};await act({type:'NETWORK_ACTION',action:{type:'SET_STATIC_ADDRESS',deviceId:id,address:addrDraft[id].address,mask:addrDraft[id].mask}});return;}
    if(f.dataset.form==='explain'){const text=f.text.value,oral=f.oral.checked;draft=text;await act({type:'SAVE_EXPLANATION',text,oral});return;}
    if(f.dataset.form==='predict'){const choice=f.querySelector('input[name=choice]:checked')?.value,reasonId=f.querySelector('input[name=reasonId]:checked')?.value;if(!choice||!reasonId){status={tone:'error',text:'Choose yes or no, and a reason.'};render();return;}predDraft={choice:null,reasonId:null};await act({type:'PREDICT_TEST',choice,reasonId});return;}
    if(f.dataset.form==='lab'){const ids=[...f.querySelectorAll('input[name=rx]:checked')].map(x=>x.value);if(!ids.length){status={tone:'error',text:'Tick at least one device.'};render();return;}labDraft[f.dataset.task]=ids;await act({type:'LAB_ANSWER',taskId:f.dataset.task,answer:ids.join(',')});return;}
    if(f.dataset.form==='import'){const file=f.file.files?.[0];modal=null;await onImport(file||null);return;}
  });
  root.addEventListener('input',e=>{
    const f=e.target.closest('form[data-form]');if(!f)return;
    if(f.dataset.form==='address'){addrDraft[f.dataset.device]={address:f.address.value,mask:f.mask.value};const help=f.querySelector('[data-r="addrhelp"]'),d=byId(f.dataset.device);if(help&&d)help.innerHTML=addrHelp(f.address.value,f.mask.value,d);}
    if(f.dataset.form==='explain'&&e.target.name==='text')draft=e.target.value;
    if(f.dataset.form==='predict'&&e.target.name)predDraft[e.target.name]=e.target.value;
    if(f.dataset.form==='lab')labDraft[f.dataset.task]=[...f.querySelectorAll('input[name=rx]:checked')].map(x=>x.value);
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Tab'){const dialog=root.querySelector('[role=dialog],[role=alertdialog]');if(!dialog)return;const items=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),summary,a[href]')];if(!items.length)return;const first=items[0],last=items.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}else if(!dialog.contains(document.activeElement)){e.preventDefault();first.focus();}return;}
    if(e.key!=='Escape')return;
    if(modal||ceremony){closeDialogs();return;}
    if(panel&&(view.at==='site'||view.at==='training')){panel=null;selected=null;render();}
    else if(view.held&&(view.at==='site'||view.at==='training'))act({type:'RELEASE_CABLE'});
  });
  // Sockets drawn in the close-up work like the socket buttons listed beneath it.
  root.addEventListener('click',e=>{
    const s=e.target.closest('.ll-closeup-art [data-port-id],.ll-closeup-art [data-socket-id]');if(!s||!selected||!byId(selected))return;
    const socketId=(s.dataset.portId||s.dataset.socketId).replace(/\.usbc?\d+$/,'.usb').replace(/\.hdmi\d+$/,'.hdmi');
    if(!view.held){status={tone:'error',text:'Pick a cable from the tool bag first.'};render();return;}
    act({type:'PLUG',deviceId:selected,socketId});
  });
  // Clicking a device drawn in the SVG works like its hotspot button.
  root.addEventListener('click',e=>{
    const stEl=e.target.closest('.ll-scene [data-station-id]');
    if(stEl&&view.at==='training'&&!e.target.closest('.ll-scene [data-device-id]')){station=stEl.dataset.stationId;openPanel('station');return;}
    const g=e.target.closest('.ll-scene [data-device-id],.ll-scene [data-item-id],.ll-scene [data-role-slot]');if(!g)return;
    if(g.dataset.itemId){const it=view.items.find(i=>i.id===g.dataset.itemId);if(it)act({type:it.packed?'UNPACK_ITEM':'PACK_ITEM',itemId:it.id});return;}
    if(g.dataset.deviceId&&byId(g.dataset.deviceId)){selected=g.dataset.deviceId;openPanel('device');return;}
    if(g.dataset.roleSlot&&view.roleOptions.some(o=>o.roleId===g.dataset.roleSlot)){selected=`slot:${g.dataset.roleSlot}`;openPanel('device');}
  });

  // ---------- DRAG A CABLE ----------
  // Run a cable the way you would in real life: press on one device, drag to another and let go.
  // It uses the cable in your hand, or an Ethernet patch if your hand is empty. The engine still
  // marks every plug, so a phone cord or HDMI dragged to a switch is the same mistake as before.
  // The click route (choose a cable, a device, then a socket) stays for keyboards and screen readers.
  let drag=null,swallowClick=false;
  const canDrag=()=>(view.at==='site'||(view.at==='training'&&inDrill()))&&view.visit&&!view.visit.finished&&!readOnly()&&!busy;
  const deviceAt=(x,y)=>{
    for(const el of document.elementsFromPoint(x,y)){
      const hot=el.closest?.('.ll-hot[data-act="select"]');if(hot&&root.contains(hot))return hot.dataset.device;
      const g=el.closest?.('.ll-scene [data-device-id]');if(g&&root.contains(g)&&byId(g.dataset.deviceId))return g.dataset.deviceId;
    }
    return null;
  };
  const hotFor=id=>[...root.querySelectorAll('.ll-hot[data-act="select"]')].find(h=>h.dataset.device===id)||null;
  function centreOf(id,wrap){const h=hotFor(id);if(!h)return null;const r=h.getBoundingClientRect(),w=wrap.getBoundingClientRect();return {x:r.left+r.width/2-w.left,y:r.top+r.height/2-w.top};}
  function socketFor(d,cable){
    const eth=d.ports.filter(p=>p.medium==='ethernet');
    if(cable==='hdmi'||cable==='usb'){const s=deviceSockets(d).find(s=>s.kind===cable);if(s)return s.id;}
    if(eth.length)return (eth.find(p=>!p.cableId)||eth[0]).id;
    const radio=d.ports.find(p=>p.medium!=='ethernet');return radio?radio.id:`${d.id}.power`;
  }
  function drawDrag(){
    const wrap=root.querySelector('.ll-scene-wrap');if(!wrap||!drag)return;
    let svg=wrap.querySelector('.ll-drag-line');
    if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','ll-drag-line');svg.setAttribute('aria-hidden','true');wrap.appendChild(svg);}
    const a=centreOf(drag.from,wrap)||drag.start,b=drag.at,sag=Math.min(80,Math.hypot(b.x-a.x,b.y-a.y)*.25);
    const cable=view.held||'ethernet';
    svg.innerHTML=`<path class="c-${cable}" d="M${a.x},${a.y} Q${(a.x+b.x)/2},${(a.y+b.y)/2+sag} ${b.x},${b.y}"/><circle cx="${a.x}" cy="${a.y}" r="7"/><circle class="plug" cx="${b.x}" cy="${b.y}" r="9"/>`;
    root.querySelectorAll('.ll-hot.is-drop').forEach(h=>h.classList.remove('is-drop'));
    if(drag.over&&drag.over!==drag.from)hotFor(drag.over)?.classList.add('is-drop');
  }
  function endDrag(){drag=null;root.querySelector('.ll-drag-line')?.remove();root.querySelectorAll('.ll-hot.is-drop,.ll-hot.is-drag-from').forEach(h=>h.classList.remove('is-drop','is-drag-from'));root.querySelector('.ll-game')?.classList.remove('is-dragging');}
  async function runCable(fromId,toId){
    const from=byId(fromId),to=byId(toId);if(!from||!to)return;
    if(view.held==='power'){status={tone:'error',text:'A power cord runs from the wall to one device. Click the device, then its power inlet.'};return render();}
    if(!view.held||(view.pendingEnd&&view.pendingEnd.deviceId!==fromId)){const r=await act({type:'HOLD_CABLE',cableType:view.held||'ethernet'});if(!r?.accepted)return;}
    const cable=view.held;
    if(!(view.pendingEnd&&view.pendingEnd.deviceId===fromId)){
      const r1=await act({type:'PLUG',deviceId:fromId,socketId:socketFor(from,cable)});
      if(!r1?.accepted||r1.code!=='FIRST_END')return;
    }
    const target=byId(toId);if(!target)return;
    const r2=await act({type:'PLUG',deviceId:toId,socketId:socketFor(target,cable)});
    if(r2?.accepted&&r2.code==='CABLE_CONNECTED'){selected=null;if(panel==='device')panel=null;render();R('live').textContent=`Cable run from ${roleLabel(from.roleId)||'device'} to ${roleLabel(target.roleId)||'device'}.`;}
  }
  root.addEventListener('pointerdown',e=>{
    if(e.button!==0||!canDrag())return;
    const id=deviceAt(e.clientX,e.clientY);if(!id)return;
    const wrap=root.querySelector('.ll-scene-wrap').getBoundingClientRect();
    drag={from:id,x0:e.clientX,y0:e.clientY,start:{x:e.clientX-wrap.left,y:e.clientY-wrap.top},at:null,moved:false,over:null,pid:e.pointerId};
  });
  root.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    if(!drag.moved){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<10)return;drag.moved=true;hotFor(drag.from)?.classList.add('is-drag-from');root.querySelector('.ll-game')?.classList.add('is-dragging');}
    e.preventDefault();
    const wrap=root.querySelector('.ll-scene-wrap').getBoundingClientRect();
    drag.at={x:e.clientX-wrap.left,y:e.clientY-wrap.top};drag.over=deviceAt(e.clientX,e.clientY);drawDrag();
  });
  const finishDrag=e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    const d=drag;endDrag();if(!d.moved)return;
    swallowClick=true;setTimeout(()=>{swallowClick=false;},400);
    const to=e.type==='pointerup'?deviceAt(e.clientX,e.clientY):null;
    if(to&&to!==d.from)runCable(d.from,to);
    else if(e.type==='pointerup'){status={tone:'error',text:to?'Both ends are on the same device. Drag to a different device.':'Let go on another device to plug the other end in.'};render();}
  };
  window.addEventListener('pointerup',finishDrag);window.addEventListener('pointercancel',finishDrag);
  root.addEventListener('click',e=>{if(swallowClick){e.stopPropagation();e.preventDefault();swallowClick=false;}},true);

  const ready=loadArt().then(()=>{if(!closed)render();});
  render();
  return {render,ready,destroy(){closed=true;root.replaceChildren();},showStatus(message,tone){if(tone==='error'){status={tone,text:message};render();}else R('live').textContent=message;}};
}
