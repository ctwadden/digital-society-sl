import {cards,goals,levels,times,useFor,events,people} from './content.js';
export const KEY='ibds.school-tech-plan.v1', BUDGET=120000;
export const money=n=>'$'+n.toLocaleString('en-CA');
export const signed=n=>n>0?'+'+n:String(n);
export const fresh=()=>({v:1,goal:-1,phase:'intro',terms:[],picks:[],writing:{},draft:null});
export const stages=['report','ladder','audit','pitch','inquiry'];
export const installed=s=>s.terms.flatMap(t=>t.picks).filter(p=>!times[p.id]);
export const total=picks=>picks.reduce((sum,p)=>sum+cards[p.id].cost,0);
export const balance=s=>BUDGET-total([...s.terms.flatMap(t=>t.picks),...s.picks]);
export const bell=picks=>picks.find(p=>Object.hasOwn(times,p.id))?.id;
const isDevice=id=>['one','cart','byod'].includes(id);
export function canAdd(s,id) {
  if(s.phase!=='plan'||!Object.hasOwn(cards,id))return 'Choose during planning.';
  const all=[...installed(s),...s.picks];
  if(all.some(p=>p.id===id))return 'Already in your plan.';
  if(isDevice(id)&&all.some(p=>isDevice(p.id)))return 'One device plan per year. Hotspots can be added separately.';
  const credit=times[id]&&bell(s.picks)?cards[bell(s.picks)].cost:0;
  return cards[id].cost>balance(s)+credit?'Over budget by '+money(cards[id].cost-balance(s)-credit):'';
}
export function validTag(p){
  return !!p&&typeof p.id==='string'&&Object.hasOwn(cards,p.id)&&typeof p.tag==='string'&&Object.hasOwn(levels,p.tag)&&typeof p.reason==='string'&&p.reason.trim().length>0&&p.reason.length<=400&&typeof p.remix==='boolean'&&(!p.remix||p.id==='video');
}
export function add(s,p){
  if(!validTag(p)||canAdd(s,p.id))return false;
  if(times[p.id])s.picks=s.picks.filter(q=>!times[q.id]);
  s.picks.push({...p});
  return true;
}
export function feedback(p){
  if(!validTag(p))return '';
  const task=useFor(p);
  return (task.level===p.tag?'Your tag fits. ':'Compare your '+p.tag+' with ')+levels[task.level][0]+'. '+task.why;
}
export function network(picks) {
  const has=id=>picks.some(p=>p.id===id), schedule=bell(picks)||'regular';
  const wifi=has('wifi')?220:90, isp=has('isp')?250:110, capacity=Math.min(wifi,isp);
  const raw=42+picks.reduce((sum,p)=>sum+cards[p.id].load,0);
  const load=Math.round(raw*times[schedule][5]);
  return {wifi,isp,capacity,load,raw,schedule,buffer:load>capacity,limit:wifi<isp?'Wi-Fi':'ISP link'};
}
export function run(s) {
  if(s.phase!=='plan'||s.terms.length>=4||!bell(s.picks))return false;
  s.phase='run';return true;
}
export function settle(s,choice) {
  if(s.phase!=='event'||![0,1].includes(choice)||s.terms.length>=4||!bell(s.picks))return false;
  s.terms.push({picks:s.picks,choice});s.picks=[];s.phase='impact';
  return true;
}
// Replay decisions rather than trusting cached balances, marks or outcomes.
export function decode(raw) {
  if(!raw||raw.length>200000)return null;
  try {
    const d=JSON.parse(raw), s=fresh();
    if(d.v!==1||!Array.isArray(d.terms)||d.terms.length>4||!Array.isArray(d.picks)||
      !Number.isInteger(d.goal)||d.goal< -1||d.goal>=goals.length)return null;
    s.goal=d.goal;s.phase='plan';
    for(const t of d.terms){
      if(!Array.isArray(t.picks)||!t.picks.every(p=>add(s,p))||t.picks.length!==s.picks.length||!run(s))return null;
      s.phase='event';if(!settle(s,t.choice))return null;s.phase='plan';
    }
    if(!d.picks.every(p=>add(s,p))||s.picks.length!==d.picks.length)return null;
    const n=s.terms.length;
    if(d.phase==='intro'?s.goal!==-1||n||s.picks.length:s.goal===-1)return null;
    if(d.phase==='impact'&&(!n||s.picks.length))return null;
    if(stages.includes(d.phase)?n!==4||s.picks.length:
      !['intro','plan','run','event','impact'].includes(d.phase)||(n===4&&d.phase!=='impact'))return null;
    if(['event','run'].includes(d.phase)&&!run(s))return null;
    if(d.draft!==null){
      const p=d.draft;
      if(d.phase!=='plan'||canAdd(s,p.id)||!validTag({...p,tag:p.tag||'S',reason:p.reason?.trim()?p.reason:'-'})||
        typeof p.reason!=='string'||p.reason.length>400||typeof p.tag!=='string')return null;
      s.draft=p;
    }
    if(!d.writing||typeof d.writing!=='object'||Array.isArray(d.writing))return null;
    for(const [k,v] of Object.entries(d.writing)){
      if(!/^[a-z][a-zA-Z]{0,30}$/.test(k)||typeof v!=='string'||v.length>1500)return null;
      s.writing[k]=v;
    }
    s.phase=d.phase;return s;
  }catch{return null;}
}
const clamp=(n,low,high)=>Math.min(high,Math.max(low,n));
const step=n=>clamp(n,-2,2);
export const metrics=['Learning participation','Equity · digital inclusion','Teacher workload','Privacy safeguards','Accessibility'];
export const baseline=[60,52,8,72,55];
export const mood=n=>n>=2?'Pleased':n>0?'Hopeful':n===0?'Unsure':n>=-2?'Concerned':'Frustrated';
export function history(s) {
  let active=[],spent=0,prev=people.map(()=>0);
  return s.terms.map(({picks,choice},i)=>{
    spent+=total(picks);
    active=[...active.filter(p=>!times[p.id]),...picks];
    const has=id=>Number(active.some(p=>p.id===id)), count=group=>active.filter(p=>cards[p.id].group===group).length;
    const net=network(active), wait=Number(net.buffer), apps=count(2), newApps=picks.filter(p=>cards[p.id].group===2).length;
    const pack=Number(i===0&&!choice), meeting=Number(i===0&&choice), text=Number(i===1&&!choice);
    const purge=Number(i===2&&!choice), compare=Number(i===3&&!choice);
    const teacher=has('pd')+has('help'), skills=has('citizen')+has('leaders'), device=has('one')*2+has('byod')+has('cart');
    const prep=times[net.schedule][4], assist=has('captions'), offline=has('flex')+pack;
    const risky=has('ai')+has('monitor')*2+has('math')+has('live')+has('vr');
    const video=has('live')+has('video'), reachable=has('hot')+has('one')+has('byod');
    const over=Number(apps>2+teacher), share=has('privacy'), policy=has('phone')+has('filter');
    const engagement=2*has('design')+has('vr')+has('math')+has('block')+has('late')+has('ai')+skills+compare-wait*2-over;
    const remote=has('lms')+has('video')+has('live')+reachable+assist+meeting-wait*2-Number(!reachable&&video>0);
    const gap=reachable+has('hot')+offline+skills+has('guest')+has('lms')-Number(!reachable&&apps>0)-has('late');
    const targets=[engagement,remote,gap].map(v=>clamp(50+v*4,25,90));
    const workload=clamp(8+apps+newApps+pack+text+purge+compare+wait*2+Math.round((50-prep)/10)-teacher*2-has('leaders')+has('monitor'),3,25);
    const privacy=clamp(72+share*12+has('citizen')*4+purge*5-3*apps-4*risky-2*has('filter')-Number(i===2&&choice)*5,24,95);
    const accessibility=55+14*assist+4*has('pd')+5*text-4*has('vr')-3*video*(1-assist)-3*Number(i===1&&choice&&!assist);
    const values=[60+engagement*2+device*2+teacher+has('lms')+policy-wait*2,52+gap*3+device*2-over*2,workload,privacy,accessibility];
    // Each change is a term response, limited to two mood steps in either direction.
    const forces=[
      has('hot')*2+offline+has('guest')-Number(!has('hot'))-Number(!has('hot')&&(video||meeting)),
      assist+has('pd')+text-Number(!assist&&(i===1||video))-has('vr'),
      has('video')+has('lms')+has('flex')-has('late')-Number(!has('video')&&!has('lms'))-wait,
      teacher+Number(prep>50)-Number(workload>8)-over-newApps,
      Math.min(2,apps)+has('pd')+compare+2*has('design')*has('block')-wait-over-Number(!apps)-Number(workload>12),
      Number(gap>1)+share+pack-Number(privacy<68)-has('late')-has('monitor')-Number(i===2&&choice),
      has('help')+has('leaders')-wait*2-Number(newApps>0)-has('byod')-purge-has('guest'),
      Math.sign(targets[s.goal]-50)+Number(values[0]>65)-Number(workload>10)-wait,
      share+Number(targets[s.goal]>55)-Number(privacy<70)-Number(spent>95000)-Number(i>=2&&spent===0)-Number(!share&&risky>0)
    ];
    const moods=forces.map((v,j)=>clamp(prev[j]+step(v),-6,6)), changes=moods.map((v,j)=>v-prev[j]);
    prev=moods;
    const notes=[
      has('hot')?'A borrowed hotspot gets me online at home.':offline?'I can finish without relying on home Wi-Fi.':has('guest')?'Evening Wi-Fi helps if I can get a ride.':'I still need a reliable place to connect.',
      assist?'I can follow checked text while I listen.':text?'This transcript helps me replay tricky words.':has('pd')?'My teacher offers another way to read.':'Can I hear the words while I follow the text?',
      has('late')?'The last bell now clashes with more practice.':has('video')?'I can replay what I missed at the game.':has('lms')?'The online task list travels with me.':has('flex')?'Flex gives me time to catch up.':'Away games still cut into class.',
      workload>10?'New tools are using up my planning time.':teacher?'Staff support makes the change manageable.':'I have '+prep+' minutes of prep in this schedule.',
      has('design')&&has('block')?'Teams had time to build together.'+(wait?' Pages still lagged.':''):wait?'We lost our rhythm waiting for pages.':apps?'We tried '+apps+' digital tool'+(apps===1?'':'s')+' in class.':'I’m still waiting to try a digital project.',
      has('late')?'We had to rearrange afternoon pickups.':privacy<68?'We want to know who keeps these records.':gap>1?'Homework fits more families’ routines.':'Some families still need help with homework.',
      wait?'At peak time the '+net.limit+' can’t keep up.':has('help')?'The helpdesk shares my ticket queue.':newApps?'I spent time setting up new accounts.':'The busiest classes fit through both links.',
      'Our goal indicator is '+targets[s.goal]+'/100. '+(workload>10?'Prep time is tight.':'How can we reach more learners?'),
      spent>95000?'There’s little room for another purchase.':privacy<70?'We need a closer look at data handling.':'We have '+money(BUDGET-spent)+' in reserve.'
    ];
    const eventNotes=[
      [pack?'My paper pack arrived.':'I had to join live.',null,null,pack?'I made offline packs.':'I led a check-in.'],
      [null,text?'We checked the transcript.':'The recap was spoken.'],
      [null,null,null,null,null,purge?'Old lists were removed.':'Old lists are still there.',purge?'I checked permissions.':'We kept old files.'],
      [null,null,null,compare?'We tested AI advice.':'We used peer feedback.',compare?'We checked AI claims.':'Peers reviewed the drafts.']
    ];
    const followups=[
      ['Could I download a copy?', 'Can I replay the instructions?', 'What if I miss a call?', 'How do we handle absences?', 'Can we share drafts?', 'What can we do offline?', 'Do families need loaners?', 'Who missed check-in?', 'Can we sustain this?'],
      ['Can I save the clip?', 'Can I slow it down?', 'Can I catch up after practice?', 'Who checks the captions?', 'Can we add audio?', 'Is the clip usable at home?', 'How large is this clip?', 'Who could follow the lab?', 'Who reviews new videos?'],
      ['What stays in my account?', 'Who sees my support settings?', 'Are absences logged?', 'Can I delete old work?', 'Can we keep examples?', 'Who can see class lists?', 'Who has access?', 'How long do we keep work?', 'What does the contract cover?'],
      ['Will I need AI at home?', 'Can I listen to suggestions?', 'Can peers comment later?', 'Whose words are these?', 'Can we check claims?', 'Where do drafts go?', 'Is the tool approved?', 'How will we hear each voice?', 'Should we renew this plan?']
    ];
    const quotes=notes.map((note,j)=>note+' '+(eventNotes[i][j]||followups[i][j]));
    const implication=wait?'If classes keep sharing this peak, teachers may drop live activities to avoid delays.':privacy<68?'If more vendors retain records, families could lose control of how learning profiles are used.':workload>10?'If preparation keeps taking this long, teachers may offer fewer individual comments.':!has('hot')?'Repeated connection gaps could leave some families dependent on school opening hours.':'If support lasts, more learners could build independent study habits. Next year’s funding still matters.';
    return {i,picks,choice,net,spent,targets,values,moods,changes,quotes,implication,prep};
  });
}
export const eventFact=(t)=>`Term ${t.i+1} · ${t.net.load}/${t.net.capacity} Mbps, ${t.net.buffer?'buffering':'within capacity'} · ${t.values[2]} hours of extra work per teacher this term`;
export const planLine=t=>`T${t.i+1} · ${t.picks.map(p=>cards[p.id].title).join(', ')} · ${money(total(t.picks))} · ${events[t.i].options[t.choice]}`;
