import {goals,groups,levels,times,cards,people,events,concepts,useFor} from './content.js';
import {KEY,BUDGET,add,canAdd,feedback,fresh,decode,stages,installed,balance,run,settle,network,history,bell,money,signed,mood,total} from './school.js';
import {campus} from './campus.js';
import {graphicsMode} from '../../connect-the-clinic/dist/city/graphics.js';
import {icon,escape,button,next,tag,title,quote,caseCard,guide,avatar} from './ui.js';
import {workshop,coaching,reviewTag} from './workshop.js';
import {config,copyText,fields,formUrl} from './form.js';

const $=id=>document.getElementById(id);
const main=$('main'),page=$('page'),modal=$('dialog'),media=matchMedia('(prefers-reduced-motion: reduce)');
let s=fresh(),cat=0,person=0,scene,lastRaw=null,storageError=false,stale=false,noticeTimer,frame,paused=false;
let opener,inspectId='',playTime=0;
function warn(t){$('warning').hidden=false;$('warning').textContent=t;}
try{
  lastRaw=localStorage.getItem(KEY);
  if(lastRaw){
    const read=decode(lastRaw);
    if(read)s=read;
    else warn('This save was damaged. A new year will replace it when you choose a goal.');
  }
}catch{storageError=true;}
function save(){
  if(stale)return;
  try{
    if(localStorage.getItem(KEY)!==lastRaw){
      stale=true;warn('Another tab changed this year. This copy is unsaved. Copy your work before reloading.');return;
    }
    const raw=JSON.stringify(s);localStorage.setItem(KEY,raw);lastRaw=raw;
    if(!storageError)$('warning').hidden=true;
  }catch{storageError=true;warn('Storage unavailable. Work stays in this tab only. Copy it before leaving.');}
  if($('save'))$('save').textContent=storageError?'Tab only':'Saved here';
}
window.addEventListener('storage',e=>{
  if(e.key===KEY&&lastRaw!==e.newValue){stale=true;warn('Another tab changed this year. Changes here will not save. Copy your work before reloading.');}
});
function notify(text){
  $('notice').textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',3000);
}
function open(label,html,wide=false){
  if(!modal.open)opener=document.activeElement;
  modal.className=wide?'wide':'';
  modal.innerHTML=`<div class="dialoghead"><h2 id="dialogTitle" tabindex="-1">${label}</h2>${button('close',icon('close'),'quiet','aria-label="Close"')}</div><div class="dialogbody">${html}</div>`;
  if(!modal.open)modal.showModal();
  $('dialogTitle').focus();modal.scrollTop=0;
}
function close(){
  if(modal.open)modal.close();
  if(opener?.isConnected)opener.focus({preventScroll:true});
  modal.replaceChildren();
}
modal.addEventListener('cancel',e=>{e.preventDefault();close();});
const active=()=>[...installed(s),...s.picks];
const schoolNet=()=>network(active());
const term=()=>s.terms.length+(s.phase==='impact'||stages.includes(s.phase)?0:1);
function mast(){
  $('mast').innerHTML=`<div class="brand"><div class="crest">${icon('bell',28)}</div><div>${tag('Lantern Line · School & library')}<h1>Bellwater School<span> · Tech Plan</span></h1></div></div>
    ${s.phase!=='intro'?`<div class="term">${tag('Term '+term()+' of 4')}<div>${[1,2,3,4].map(t=>`<i class="${t<=term()?'lit':''}"></i>`).join('')}</div></div>`:''}
    <div class="budget">${icon('wallet',25)}<div>${tag(s.phase==='intro'?'Year budget':'Remaining')}<strong>${money(balance(s))}</strong></div></div>
    <div class="tools">${button('guide',icon('book')+'<span>Field guide</span>','','aria-label="Field guide"')}${button('settings',icon('reset',17)+'<span id="save">'+(storageError||stale?'Tab only':'Saved here')+'</span>','','aria-label="Save status, graphics and restart"')}</div>`;
}
function intro(){
  return `<div class="cover"><div class="illustration" role="img" aria-label="Bellwater School on the harbour in autumn"></div><div class="brief">
    ${title('From the principal · Bellwater School','What should change this year?')}
    <p>You’re our new <b>Technology Integration Lead</b>. You have <b>$120,000</b> for four terms. Choose one goal, then show our panel who benefits and who pays a price.</p>
    <div class="goals">${goals.map((g,i)=>button('goal-'+i,icon(['flag','home','book'][i],24)+`<span>${g}</span>`+icon('right'))).join('')}</div>
    <p class="muted">2–3 classes · Saves in this browser. Use fictional examples and leave out student names.</p>
    </div></div>`;
}
function status(net){
  return `<span class="status ${net.buffer?'busy':''}">${icon('Network',17)}${net.buffer?'Buffering at peak':'Within capacity'}</span>`;
}
function networkPanel(net){
  return `<div class="signal"><div class="row"><h3>Peak network load</h3>${status(net)}</div>
    <div class="meterrow"><div class="bar"><i class="${net.buffer?'hot':''}" style="width:${Math.min(100,net.load/net.capacity*100)}%"></i></div><b>${net.load} / ${net.capacity} Mbps</b></div>
    <div class="row links"><span>${icon('Network',16)} Wi-Fi ${net.wifi}</span> → <span>School LAN</span> → <span>${icon('cloud',17)} ISP ${net.isp}</span>${button('network','How it works','link')}</div></div>`;
}
function preview(){
  const t=history(s).at(-1);
  $('overlay').innerHTML=`<div class="maptop">${button('goalinfo',icon('flag',17)+goals[s.goal],'mapbadge')}${button('voices',icon('People',19)+' Meet all 9','mapbadge')}</div>`;
  $('readout').innerHTML=`<div class="speaker">${quote(person,t)}<div class="arrows">${button('prev',icon('left',16),'round','aria-label="Previous voice"')}${button('next',icon('right',16),'round','aria-label="Next voice"')}</div></div>${networkPanel(schoolNet())}`;
}
function timetable(id){
  const [start,lessons,end,bus,prep,peak]=times[id];
  return `<div class="timetable"><div><b>${start} → ${end}</b> · ${lessons}</div><div>Bus ${bus} · Prep ${prep} min · Peak ×${peak}</div></div>`;
}
function cardRow(c){
  const picked=s.picks.find(p=>p.id===c.id), locked=installed(s).find(p=>p.id===c.id);
  const other=canAdd(s,c.id);
  return button('card-'+c.id,`<span class="tile t${c.group}">${icon(c.group===0?c.id:groups[c.group],23)}</span><span class="detail"><span class="row"><b>${c.title}</b><strong>${money(c.cost)}</strong></span>
    <span class="def">${c.def}</span>${c.group===5?timetable(c.id):''}
    <small>${picked?'Planned · '+picked.tag:locked?'Installed · '+locked.tag:other?other.split('.')[0]:c.group===5?'Choose for this term':signed(c.load)+' Mbps · View & tag'}</small></span>
    <span class="plus">${icon(picked||locked?'check':'add',16)}</span>`,'option '+(picked||locked?'selected':''));
}
function planning(){
  const chosen=bell(s.picks);
  return `<div class="planhead"><div class="row"><div>${title('Term '+term()+' · Plan','Build your plan')}</div>${button('review',icon('list',18)+' Plan ('+s.picks.length+')','mini')}</div>
    <p>Choose a card and tag its learning task. Set the bells each term.</p>
    <div class="cats">${groups.map((g,i)=>button('cat-'+i,icon(g,18)+g,'',`aria-pressed="${cat===i}"`)).join('')}</div></div>
    <div class="catalog" tabindex="0" aria-label="${groups[cat]} cards">${cat===5?'<p>Choose a timetable. The price applies this term only.</p>':''}${Object.values(cards).filter(c=>c.group===cat).map(cardRow).join('')}</div>
    <div class="foot">${button('cat-5',icon('Bells',18)+(chosen?cards[chosen].title:'Set bell schedule'),'link')}${button('review',icon('play',17)+' Run term '+term(),'amber')}</div>`;
}
function cardDialog(id){
  const c=cards[id],existing=active().find(p=>p.id===id),blocked=canAdd(s,id);
  inspectId=id;
  const header=`<div class="row">${tag(groups[c.group]+' · '+money(c.cost))}<b>${times[id]?'Peak ×'+times[id][5]:signed(c.load)+' Mbps'}</b></div>
    <p>${c.def}</p>${times[id]?timetable(id):''}
    <div class="facts"><div><b>Data collected</b>${c.data}</div><div><b>Who it helps</b>${c.who}</div></div>`;
  if(existing){
    open(c.title,header+`<p>${useFor(existing).task}</p><p><b>Your ${existing.tag} tag</b> · ${escape(existing.reason)}</p><div class="callout">${feedback(existing)}</div>`+(s.picks.includes(existing)?button('remove-'+id,'Remove from plan','outline'):'<p>Installed for the school year.</p>'));return;
  }
  if(blocked){open(c.title,header+`<p class="callout">${blocked}</p>`);return;}
  if(s.draft?.id!==id)s.draft={id,tag:'',reason:'',remix:false};
  const d=s.draft;
  open(c.title,header+`<div class="task">${tag('Classify this learning task')}<p>${useFor(d).task}</p>
    ${id==='video'?button('remix',d.remix?'Try watching instead':'Try a student remix','link'):''}</div>
    <fieldset><legend>Which SAMR level fits this use?</legend><div class="choices">${Object.entries(levels).map(([k,[name,def]])=>`<label><input type="radio" name="tag" value="${k}" ${d.tag===k?'checked':''}><span><b>${name}</b><small>${def}</small></span></label>`).join('')}</div></fieldset>
    <label>Why? What changes for the learner?<textarea id="reason" maxlength="400" rows="2" placeholder="Give your reason without names.">${escape(d.reason)}</textarea></label>
    <div class="end">${button('classify','Check my tag '+icon('right'),'primary',feedback(d)?'':'disabled')}</div>`);
  save();
}
function confirmPlan(){
  const id=bell(s.picks),net=schoolNet();
  open('Term '+term()+' plan',`<p>${goals[s.goal]}. Purchases stay all year. You can change the timetable next term.</p>
  ${s.picks.map(p=>`<div class="line"><b>${cards[p.id].title} · ${p.tag}</b><span>${money(cards[p.id].cost)} ${button('remove-'+p.id,'Remove','link')}</span></div>`).join('')}
  ${installed(s).length?`<p>Already installed · ${installed(s).map(p=>cards[p.id].title).join(', ')}</p>`:''}
  <div class="row"><b>Spend ${money(total(s.picks))}</b><b>Keep ${money(balance(s))}</b></div>
  ${id?timetable(id):'<p class="callout">Choose a bell schedule first. You can keep the current one for free.</p>'}
  ${networkPanel(net)}<p>Predict who might struggle at the peak. Once the term starts, purchases are final.</p>
  <div class="end">${button('close','Keep planning')}${id?button('run',icon('play')+' Start term '+term(),'primary'):next('cat-5','Choose bells')}</div>`);
}
function eventScreen(){
  const c=events[s.terms.length],net=schoolNet();
  return `<div class="spread event"><section>${title('Term '+term()+' · School event',c.title)}<p class="lead">${c.story}</p>
   <div class="resultline">${status(net)} <b>${net.load} / ${net.capacity} Mbps</b></div>
   <h3>Choose a response</h3>${c.options.map((o,i)=>button('event-'+i,`<span>${o}</span>`+icon('right'),'response')).join('')}</section>
   ${caseCard(s.terms.length)}</div>`;
}
function impact(){
  const t=history(s).at(-1),net=t.net;
  return `<div class="impact"><div class="row"><div>${title('Term '+term()+' · Impact strip','Who gained? Who lost?')}</div>
    ${next('advance',term()===4?'See year report':'Plan term '+(term()+1))}</div>
    <p>Mood change this term · + gained, − lost, 0 held steady. Select a person to see their concern.</p>
    <div class="strip">${people.map(([name],i)=>button('person-'+i,avatar(i,t.moods[i])+`<span><b>${name} <em class="${t.changes[i]<0?'loss':'gain'}">${signed(t.changes[i])}</em></b><small>${mood(t.moods[i])} · “${t.quotes[i].trim()}”</small></span>`,'impactitem')).join('')}</div>
    <div class="pair"><article class="callout"><h3>Impact · now</h3>${net.load} / ${net.capacity} Mbps. ${net.buffer?net.limit+' held up lessons at peak time.':'Classes stayed within capacity.'} ${events[t.i].options[t.choice]}. Teachers took on ${t.values[2]} extra hours each.</article>
    <article class="callout amberbox"><h3>Implication · over time</h3>${t.implication}</article></div>
    <div class="row"><b>${goals[s.goal]} · ${t.targets[s.goal]}/100</b>${button('case-'+t.i,'Revisit real case ↗','link')}</div></div>`;
}
function play(){
  const net=schoolNet(),[start,,end,bus,prep]=times[net.schedule];
  const blocks=[
    [start,'First bell','Students connect through access points to the school LAN.',.48],
    ['Morning','Lessons start',active().some(p=>p.id==='live')?'Live classes need a steady stream in both directions.':'Teachers open resources and learners start their tasks.',.79],
    ['Peak time',net.buffer?'Classes are buffering':'The links hold',net.buffer?`The ${net.limit} is full. Video or pages pause while data waits.`:'Both the school Wi-Fi and the ISP link can carry this load.',1],
    ['Afternoon','Time to catch up',net.schedule==='flex'?'Staggered groups use the flex block for unfinished work.':'Teachers have '+prep+' minutes to prepare in this schedule.',.68],
    [end,'Last bell',`The bus leaves at ${bus}. ${net.schedule==='late'?'The later route cuts into afternoon activities.':'Learners take unfinished work home.'}`,.25]
  ];
  $('overlay').innerHTML=`<div class="maptop"><span class="mapbadge">${icon('Bells')} <span id="clock"></span></span><span id="liveStatus"></span></div>
  <div class="buffer" id="buffer" hidden>${icon('pause',26)} Buffering · ${net.limit} at capacity</div>`;
  $('readout').innerHTML=networkPanel(net);
  page.innerHTML=`<div class="playbox">${title('Term '+term()+' · In progress','A day at Bellwater')}
    <progress id="time" max="65" value="0" aria-label="Term playback"></progress>
    <ol class="day">${blocks.map(([when,name])=>`<li><span>${when}</span> ${name}</li>`).join('')}</ol>
    <div class="callout" id="beat" aria-live="polite"></div></div>
    <div class="foot">${button('pause',icon('pause')+' Pause')}${button('skip',icon('skip')+' Skip to event','amber')}</div>`;
  let last=performance.now(),step=-1;
  paused=media.matches;playTime=0;
  function tick(now){
    if(s.phase!=='run')return;
    // The first frame timestamp can precede the click that started playback.
    if(!paused&&!document.hidden&&!modal.open)playTime+=Math.max(0,Math.min(250,now-last))/1000;
    last=now;
    if(playTime>=65){change('event');return;}
    const k=Math.floor(playTime/13);
    if(step!==k){
      step=k;const [when,name,info,ratio]=blocks[k],load=Math.round(net.load*ratio),buffer=load>net.capacity;
      $('clock').textContent=when;
      $('liveStatus').innerHTML=status({buffer}).replace('Buffering at peak','Buffering');
      $('buffer').hidden=!buffer;
      $('beat').innerHTML=`<h3>${name}</h3><p>${info}</p><b>Now · ${load} / ${net.capacity} Mbps</b>`;
      page.querySelectorAll('li').forEach((li,i)=>li.className=i===k?'now':i<k?'past':'');
    }
    $('time').value=playTime;
    if(!media.matches&&!paused&&!modal.open)scene?.pose(playTime/65,now);
    else scene?.quality.pause();
    if(!paused)frame=requestAnimationFrame(tick);
  }
  const pauseButton=page.querySelector('[data-do="pause"]');
  function label(){pauseButton.innerHTML=paused?icon('play')+' Resume':icon('pause')+' Pause';}
  pauseButton.onclick=()=>{paused=!paused;cancelAnimationFrame(frame);scene?.quality.pause();last=performance.now();label();tick(last);};
  media.onchange=()=>{if(media.matches&&!paused)pauseButton.click();};
  label();tick(last);
}
function change(phase){
  s.phase=phase;s.draft=null;save();render();
}
function render(focus=''){
  cancelAnimationFrame(frame);media.onchange=null;
  close();mast();
  main.className=s.phase;
  const show=['plan','run'].includes(s.phase);
  $('land').hidden=!show;
  if(show&&!scene)scene=campus($('campus'));
  scene?.quality.pause();
  if(s.phase==='intro')page.innerHTML=intro();
  if(s.phase==='plan'){
    preview();page.innerHTML=planning();scene?.fit();scene?.pose(.16);
  }
  if(s.phase==='run')play();
  if(s.phase==='event')page.innerHTML=eventScreen();
  if(s.phase==='impact')page.innerHTML=impact();
  if(stages.includes(s.phase))page.innerHTML=workshop(s);
  const control=focus&&document.querySelector('[data-do="'+focus+'"]');
  if(control)control.focus();else{main.focus({preventScroll:true});window.scrollTo(0,0);}
}
function send(){
  open('Send to my teacher',`<h3>${config.FORM?'Review your work':"Your teacher's Form is coming soon"}</h3>
  <p>Remove student names, emails and personal details before sharing. Copy saves all eight sections to your clipboard.</p>
  <textarea id="preview" aria-label="Work to copy" rows="10" readonly>${escape(copyText(s))}</textarea>
  <div class="end">${button('copy',icon('copy')+' Copy','primary')}${config.FORM?button('prefill','No personal details · Open Form','amber'):''}</div><p id="sent" role="status"></p><div class="jkx-end"><div><b>Last step: one exam question</b><span>Submit your Google Form first. This takes about 10 minutes.</span></div><button type="button" data-exam="school-tech-plan">Open the question</button></div>`);
}
function prefill(){
  const data=fields(s),url=formUrl(data),embed=formUrl(data,config.FORM,true);
  if(!url||!embed){$('sent').textContent='Check for personal details or long answers. Use Copy to keep the full text.';return;}
  open('Review and submit',`<p>Submit in the Form below. Then confirm here.</p><iframe title="Teacher’s Google Form" referrerpolicy="no-referrer" src="${escape(embed)}"></iframe><div class="end"><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">Open in a new tab ↗</a>${button('sent',"I've sent it",'primary')}</div>`,true);
}
document.addEventListener('click',async e=>{
  const trigger=e.target.closest('[data-do]');
  if(!trigger)return;
  const action=trigger.dataset.do,[key,id]=action.split('-');
  if(stages.includes(action)&&s.terms.length===4)return change(action);
  switch(key){
    case 'close':close();break;
    case 'guide':open('Field guide',guide());break;
    case 'settings':open('Your browser save',`<p>${stale||storageError?'Changes in this tab are unsaved.':'Progress saves automatically on this browser and device.'} Shared device? Copy your work before restarting.</p>
      <label>Graphics<select id="graphics">${['Auto','Fast','Pretty'].map(m=>`<option ${graphicsMode()===m?'selected':''}>${m}</option>`).join('')}</select></label>
      <div class="end">${button('send','Review & copy')}${button('restart','Restart year','outline')}</div>`);break;
    case 'restart':
      if(confirm('Erase this browser’s Bellwater year and writing? This cannot be undone.')){
        s=fresh();cat=person=0;save();render();
      }break;
    case 'goal':s.goal=+id;change('plan');break;
    case 'cat':
      cat=+id;close();page.innerHTML=planning();page.querySelector('[data-do="cat-'+id+'"]').focus();break;
    case 'prev':case 'next':
      person=(person+(key==='next'?1:8))%9;preview();$('readout').querySelector('[data-do="'+key+'"]').focus();break;
    case 'voices':open('Meet the school',people.map((_,i)=>quote(i,history(s).at(-1))).join(''));break;
    case 'goalinfo':open(goals[s.goal],`<p>${['Watch for creative work, participation and distractions in Grade 9.','Look at home connectivity, timing, formats and teacher feedback.','Consider who can get a device, a connection and help outside school.'][s.goal]}</p><p>Your goal indicator starts at 50 out of 100. It’s a fictional estimate. Compare it with people’s experiences.</p>`);break;
    case 'network':{
      const n=schoolNet();
      open('Where is the bottleneck?',`<p>Wi-Fi access points link devices to the local area network (LAN). Your internet service provider (ISP) carries school traffic to cloud services.</p>
        <div class="callout">${n.raw} Mbps × ${times[n.schedule][5]} schedule peak ≈ <b>${n.load} Mbps</b>.</div>
        <p>Start with 42 Mbps of school traffic. Add each card’s load. The timetable changes how many classes overlap.</p>
        <p>Bandwidth is measured in megabits per second (Mbps). The slower link limits capacity. Wi-Fi handles ${n.wifi}, the ISP link ${n.isp}. Above ${n.capacity} Mbps, data waits and video can buffer.</p>
        <p>These illustrative rates assume the wired LAN can cope. A faster school connection won’t fix a missing home connection.</p>`);break;
    }
    case 'card':cardDialog(id);break;
    case 'remix':s.draft.remix=!s.draft.remix;s.draft.tag=s.draft.reason='';cardDialog(inspectId);break;
    case 'classify':{
      const d=s.draft;
      if(!feedback(d))break;
      open('Your SAMR reading',`<p>${useFor(d).task}</p><p><b>${levels[d.tag][0]}</b> · ${escape(d.reason)}</p><div class="callout">${feedback(d)}</div>
        <p>SAMR describes the task. Another use of the same tool might fit a different level.</p>
        <div class="end">${button('card-'+d.id,'Edit my tag')}${button('add',times[d.id]?'Use this schedule':'Add to plan','primary')}</div>`);break;
    }
    case 'add':{
      const picked=s.draft;
      if(!add(s,picked))break;
      s.draft=null;save();render('card-'+picked.id);notify(cards[picked.id].title+' added');break;
    }
    case 'remove':s.picks=s.picks.filter(p=>p.id!==id);save();render('card-'+id);break;
    case 'review':confirmPlan();break;
    case 'run':if(run(s))change('run');break;
    case 'skip':if(s.phase==='run')change('event');break;
    case 'event':if(settle(s,+id))change('impact');break;
    case 'case':open('Term '+(+id+1),caseCard(+id));break;
    case 'person':{
      const t=history(s).at(-1),j=+id;
      open(people[j][0],`<p>${people[j][1]}</p>${quote(j,t)}<p>Mood · ${signed(t.moods[j]-t.changes[j])} → ${signed(t.moods[j])}</p><p>Which change to the plan would help? Who would carry the cost?</p>`);break;
    }
    case 'advance':cat=0;person=s.terms.length%9;change(s.terms.length===4?'report':'plan');break;
    case 'tag':open('Review this task',reviewTag(s,+id));break;
    case 'send':send();break;
    case 'copy':{
      const box=$('preview');box.select();
      try{await navigator.clipboard.writeText(box.value);$('sent').textContent='Copied all eight sections.';}
      catch{if($('sent'))$('sent').textContent='Text selected. Press Ctrl+C or Command+C to copy.';}break;
    }
    case 'prefill':prefill();break;
    case 'sent':close();notify('Marked as sent here. Check the Form for confirmation.');break;
  }
});
document.addEventListener('input',({target:el})=>{
  if(el.id==='graphics'){
    if(scene)scene.quality.set(el.value);
    else try{localStorage.setItem('lanternline.graphics.v1',el.value);}catch{}
    return;
  }
  if(el.name==='tag'||el.id==='reason'){
    s.draft[el.name==='tag'?'tag':'reason']=el.value;
    modal.querySelector('[data-do="classify"]').disabled=!feedback(s.draft);save();return;
  }
  const k=el.dataset.field;
  if(!k)return;
  s.writing[k]=el.value;save();
  if($('coach'))$('coach').innerHTML=coaching(s);
  if(k==='case'){
    $('own').hidden=el.value!=='own';
    $('source').innerHTML=el.value&&el.value!=='own'?caseCard(+el.value):'';
  }
  if(k==='concept')$('concept').textContent=concepts[el.value]||'';
});
if(storageError)warn('Storage unavailable. Copy your work before closing this tab.');
render();
if(s.draft&&s.phase==='plan')cardDialog(s.draft.id);
