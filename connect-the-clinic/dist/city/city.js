import {suggestion,stars,reviewCard,boardReviews,inbox,careerPage,formNotice,sendActions,goalList} from './dispatch.js';
import {formUrl} from './form.js';
import {messages} from './messages.js';
import {animatePay} from './payday.js';
import {bindSound,sound} from './sfx.js';
import {bindGraphics} from './graphics.js';
import {readLook,rememberLook} from './look.js';
import {reviewedPrediction} from '../street/rules.js';
import {districts, ranks, jobs, tools, questions} from './work.js';
import {freshCareer, loadCareer, saveCareer, collectReturn, summary, shopReason, buy,
  canStart, nextJob, rating, ready, writeDebrief, paidSlip, writeAdvice, waitingCalls, confirmSent} from './career.js';
import {calls,chosen} from './calls.js';
import {checklist,copyText,validAdviceText} from './coaching.js';
import {reportJob, cityReturnUrl, CITY_KEY, PENDING_KEY} from './job-result.js';
import {createHarbour} from './harbour.js';

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 825px)');
const params = new URLSearchParams(location.search);
const modal = $('modal'), panel = $('panel'), teacherForm = $('teacher-form');
const paths = {
  people:'M15 20v-2a6 6 0 0 0-12 0v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m7-7a4 4 0 0 1 0 7.5m2 2q4 1 4 7',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 5h4m-3 14h2',
  garage:'M2 20V8l10-5 10 5v12H2ZM6 20V10h12v10M6 14h12M6 17h12',
  clinic:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 10h3V7h4v3h3v4h-3v3h-4v-3H7z',
  house:'m2 11 10-8 10 8M5 9v12h14V9M10 21v-7h4v7',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  hall:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  office:'M3 21V4h11v17m0-12h7v12H2M7 8h3m-3 4h3m-3 4h3m7-3h1m-1 4h1',
  globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0m0 0h20M12 2q-9 10 0 20 9-10 0-20Z',
  lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm1 0V7a5 5 0 0 1 10 0v3m-5 4v3',
  star:'m12 2 3 6.5 7 .9-5 5.1 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5-5.1 7-.9Z',
  badge:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6l-9-4Zm-4 9 4-3 4 3m-8 4 4-3 4 3',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18m-13 5h3',
  wallet:'M19 7H5a2 2 0 0 1 0-4h13v4M3 5v14q0 2 2 2h15V7m1 5h-5a2 2 0 0 0 0 4h5Z',
  case:'M8 7V4h8v3M3 7h18v13H3V7Zm0 6h18M8 12v3m8-3v3',
  map:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15',
  clock:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',
  right:'m9 5 7 7-7 7', back:'M21 12H4m7-7-7 7 7 7', arrow:'M3 12h17m-7-7 7 7-7 7',
  copy:'M8 8h12v13H8V8Zm-4 8H3V3h12v1', tick:'m4 12 5 5L20 6'
};
function icon(name,fill=false) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="${fill?'currentColor':'none'}"><path d="${paths[name]}"/></svg>`;
}
const money = n => (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-CA');
const getJob = id => jobs.find(j=>j.id===id);
const storageMessage = 'Career changes can’t be saved. Check browser storage and reload. Copy any open answers first.';
function warn(message) {
  $('warning').hidden=!message;
  $('warning').textContent=message;
}

let state=freshCareer(), saved=null, readOnly=false, board=null, map=null, travel=false;
let returned,finishPay;
const seenKey='lanternline.phone.v1';
bindSound($('sound'));
function syncSave() {
  saved=localStorage.getItem(CITY_KEY);
  $('stored').textContent=saved?'Saved on this browser':'Local save only';
}
function stopSaving(message) {
  readOnly=true;
  $('stored').textContent='Saving paused';
  warn(message);
  if(modal.open) $('feedback').textContent=message;
  if(teacherForm.open)$('form-status').textContent=message;
}
function commit(next) {
  if(readOnly)return false;
  try {
    if(localStorage.getItem(CITY_KEY)!==saved) {
      stopSaving('This career changed in another tab. Copy your answers, then reload to see the latest save.');
      return false;
    }
    saveCareer(localStorage,next);
    syncSave();
    state=next;
    return true;
  } catch {
    stopSaving(storageMessage);
    return false;
  }
}
try {
  state=loadCareer(localStorage);
  if(params.get('return')==='1') {
    returned=collectReturn(localStorage,reviewedPrediction);
    state=returned.state;
    if(returned.message) warn(returned.message);
  }
  syncSave();
} catch {
  stopSaving('Couldn’t open your career. Your old save was left in place. Check storage and reload, or reset to start over.');
}
addEventListener('storage',e=>{
  if(e.key===CITY_KEY||e.key===null) stopSaving('This career changed in another tab. Copy any open answers, then reload.');
});

const pinNodes=districts.slice(0,6).map((d,i)=>{
  const button=document.createElement('button');
  button.className='pin';
  button.dataset.id=i;
  const [x,y]=[[17,61],[44,44],[80,42],[27,22],[50,17],[73,23]][i];
  button.style.left=x+'%';button.style.top=y+'%';
  $('pins').append(button);
  return button;
});
function highlight(id) {
  document.querySelectorAll('[data-id]').forEach(el=>el.classList.toggle('active',Number(el.dataset.id)===id));
  map?.light(id);
}
function connectDistrict(button) {
  const id=Number(button.dataset.id);
  button.onpointerenter=button.onfocus=()=>highlight(id);
  button.onpointerleave=button.onblur=()=>highlight(null);
  button.onclick=()=>openBoard(id);
}
pinNodes.forEach(connectDistrict);
try {
  map=createHarbour($('scene'),pinNodes,openBoard,highlight);
} catch {
  $('scene').replaceChildren();
}
if(!map) {
  $('world').classList.add('still');
  warn('Illustrated map mode. Use a district label or the list to open jobs.');
}
function startNext(){
  const {action,job}=nextJob(state);
  if(action==='start')depart(job);
  else if(action==='send')openForm(job.id);
  else if(action==='shop')shop(job.tool);
  else if(action==='debrief')debrief(job.id);
  else openBoard(1);
}
function updatePhone(){
  const list=messages(state);
  let seen=[];
  try{const ids=JSON.parse(localStorage.getItem(seenKey));if(Array.isArray(ids))seen=ids;}catch{}
  const unread=list.filter(m=>!seen.includes(m.id)).length;
  $('phone').innerHTML=icon('phone')+' Work phone'+(unread?`<span aria-label="${unread} new messages">${unread}</span>`:'');
  $('phone').classList.toggle('unread',unread>0);
}
function renderHeader() {
  const {wallet,stars:total,title,day}=summary(state);
  const extra=Object.values(state.paid).filter(r=>r.clearExplainer).length;
  const n=day-1,average=n?((total-extra)/n).toFixed(1):'–';
  $('stats').innerHTML=[
    ['badge','Rank',title],['star','Reputation',average+' / 5'+(extra?' + '+extra+'★':'')],
    ['wallet','Wallet',`<span id="wallet">${money(wallet)}</span>`],['calendar','Workday','Day '+day]
  ].map(([name,label,value])=>`<div class="stat">${icon(name,name==='star')}<div><small>${label}</small><strong>${value}</strong></div></div>`).join('');
  const [tip,action,district]=suggestion(state);
  const pending=waitingCalls(state)[0];
  $('waiting-call').hidden=!pending;
  $('waiting-call').onclick=pending?()=>clientCall(pending.id):null;
  $('tip').textContent=tip;
  $('next').innerHTML=`<span><small>Next job</small>${action}</span>${icon('arrow')}`;
  $('next').onclick=startNext;
  $('world').style.setProperty('--evening',Math.min(.36,(day-1)*.06));
  updatePhone();
  return district;
}
function render() {
  const stats=summary(state);
  const marker=renderHeader();
  const locks=districts.map(d=>d.rank>stats.rank);
  pinNodes.forEach((pin,id)=>{
    const d=districts[id];
    pin.className='pin'+(locks[id]?' locked':'')+(board===id?' selected':'');
    pin.innerHTML=`<span>${icon(locks[id]?'lock':d.icon)}${d.label}</span>${locks[id]?`<small>${ranks[d.rank]}</small>`:''}`;
    pin.classList.toggle('target',id===marker);
    const fixed=jobs.filter(j=>j.district===id && state.paid[j.id]);
    const latest=fixed.sort((a,b)=>new Date(state.paid[b.id].result.completedAt)-new Date(state.paid[a.id].result.completedAt))[0];
    const advised=fixed.find(j=>state.paid[j.id].advice);
    const effect=advised && chosen(advised.id,state.paid[advised.id]).sign;
    const sign=latest?'Fixed by you · '+'★'.repeat(rating(state.paid[latest.id]).stars):'';
    if(sign)pin.insertAdjacentHTML('beforeend','<small class="sign">'+sign+'</small>');
    if(effect)pin.insertAdjacentHTML('beforeend','<small class="effect">'+effect+'</small>');
    pin.setAttribute('aria-label',(id===marker?'Next stop · ':'')+(sign?sign+' · ':'')+d.name+' · '+d.area+(effect?' · '+effect:'')+(locks[id]?', locked until '+ranks[d.rank]:'')+' · Open board');
    pin.title=d.name+' · '+d.area;
  });
  map?.update(locks,state.owned.includes('paint'));
  if(board===null) {
    panel.innerHTML=`<span class="eyebrow">${icon('map')} Bellwater Harbour</span>
      <h2 tabindex="-1">City districts</h2><p class="sub">Choose a district to see its jobs.</p>
      <nav class="districts" aria-label="District job boards">${districts.map((d,id)=>{
        let hint=locks[id]?ranks[d.rank]:d.area;
        if(id===1||id===2)hint='3 '+(id===1?'clinic':'residential')+' jobs · '+jobs.filter(j=>j.district===id && state.paid[j.id]).length+' complete';
        if(id===6)hint='Whole city · Capstone';
        return `<button class="district ${marker===id?'current':''} ${locks[id]?'locked':''}" data-id="${id}">
          <span class="emblem">${icon(d.icon)}</span><span><span class="name">${d.name}</span><small>${hint}</small></span>
          <span class="end">${icon(locks[id]?'lock':'right')}</span></button>`;
      }).join('')}</nav>
      <div class="progress"><div class="progress-title"><b>${stats.rank===2?'Senior Technician earned':'Next rank · '+ranks[stats.rank+1]}</b><b>${stats.done} / ${stats.rank?6:3}</b></div>
      <div class="track">${(stats.rank?[1,2,3,4,5,6]:[1,2,3]).map(i=>`<i class="${i<=stats.done?'done':''}"></i>`).join('')}</div>
      ${stats.rank===2?'All six debriefs complete.':stats.rank?'Finish all three residential jobs and debriefs.':'Finish all three clinic jobs and debriefs.'}</div>`;
    panel.querySelectorAll('.district').forEach(connectDistrict);
  } else {
    const d=districts[board];
    panel.innerHTML=`<div class="row board-nav"><button class="back">${icon('back')} All districts</button>
      <button class="link" id="reviews">Reviews ${icon('star')}</button></div>
      <span class="eyebrow">${board?'Job board · '+ranks[d.rank]:'Training Centre'}</span>
      <h2 tabindex="-1">${d.name}</h2><p class="sub">${board===6?'Whole city · Capstone':board?d.area:'Prepare for your first clinic call.'}</p>`;
    $('reviews').onclick=()=>show('reviews',d.name,'Reviews',boardReviews(state,board));
    panel.querySelector('.back').onclick=()=>openBoard(null);
    if(board===0) {
      panel.insertAdjacentHTML('beforeend',`<article class="training"><span class="picture" aria-hidden="true"></span>
        <h3>Load the service van</h3><p>Start with a cable tester. Then open Harbour Street to meet Theo and take Job 1.</p>
        <button class="primary" id="gear">Tool shop</button><button id="clinic">Harbour Street</button></article>
        <article class="training"><h3>Training stations</h3><p>Try the cable wall, device locker, parts bench and network rack in Opening Shift. It has its own progress.</p>
        <a class="action" href="../opening-shift.html">Open 2D training ${icon('arrow')}</a></article>`);
      $('gear').onclick=()=>shop();
      $('clinic').onclick=()=>openBoard(1);
    }
    jobs.filter(j=>j.district===board).forEach(jobCard);
  }
}
function openBoard(id,focusJob) {
  if(travel)return;
  const previous=board;
  board=id;
  highlight(null);
  render();
  panel.scrollTop=0;
  const target=focusJob?$('job-'+focusJob):id===null&&previous!==null?
    panel.querySelector(`[data-id="${previous}"]`):panel.querySelector('h2');
  target.focus({preventScroll:true});
  if(small.matches) panel.scrollIntoView({block:'start'});
  if(focusJob||id===null)target.scrollIntoView({block:'nearest'});
}
function jobCard(j) {
  const d=districts[j.district], tool=tools[j.tool], paid=state.paid[j.id];
  const card=document.createElement('article');
  card.className='job';
  card.tabIndex=0;
  card.id='job-'+j.id;
  card.setAttribute('aria-labelledby','name-'+j.id);
  card.innerHTML=`<div class="row"><span class="tag">Job ${j.id}${paid?' · Paid':''}</span><strong>${money(j.pay)}</strong></div>
    <h3 id="name-${j.id}">${j.title}</h3><b>${j.client}</b>
    <p>${j.problem}</p><div class="tags"><span>${icon('clock')} ≈ ${j.minutes} min</span><span>${icon('case')} ${tool.name}</span></div>
    <p class="sub">${j.terms}</p>`;
  if(j.district===2 && summary(state).rank<1) {
    card.insertAdjacentHTML('beforeend','<p class="future">Reach Technician: finish the three clinic debriefs</p>');
  } else if(j.id<=6) {
    if(paid) {
      card.insertAdjacentHTML('beforeend','<div class="fixed">Fixed by you · '+stars(rating(paid).stars)+'</div>');
      if(paid.sentToForm)card.insertAdjacentHTML('beforeend','<p class="earned">Sent to teacher ✓</p>');
      const call=document.createElement('button');
      call.textContent=paid.advice?chosen(j.id,paid).sign+' · View outcome':'Client call waiting';
      call.onclick=()=>clientCall(j.id);
      card.append(call);
      const b=document.createElement('button');
      b.textContent=ready(paid.submitted)?'Review debrief':'Finish debrief';
      b.onclick=()=>debrief(j.id);
      card.append(b);
    }
    const start=document.createElement('button');
    start.className=paid?'link':'primary';
    start.textContent=paid?'Practice run, no pay':canStart(state,j)?'Start Job '+j.id:'Buy '+tool.name+' · '+money(tool.price);
    start.onclick=()=>canStart(state,j)?depart(j):shop(j.tool);
    card.append(start);
    if(paid) {
      const slip=document.createElement('button');
      slip.className='link';
      slip.textContent='View payslip';
      slip.onclick=()=>showSlip(paidSlip(paid));
      card.append(slip);
    }
  } else {
    card.insertAdjacentHTML('beforeend',`<p class="future"><b>Coming soon${j.id===18?' in 3D':''}</b>${d.name} · ${ranks[d.rank]}</p>`);
    if(j.id===18) {
      const link=document.createElement('a');
      link.href=j.url;
      link.className='action primary';
      link.textContent='Open 2D game';
      link.onclick=e=>{e.preventDefault();depart(j);};
      card.append(link);
      card.insertAdjacentHTML('beforeend','<p class="sub">The hospital opens after Visit 3 in the 2D game. It keeps separate progress.</p>');
    }
  }
  panel.append(card);
}
async function depart(job) {
  if(travel || !job.url || (job.id!==18 && !canStart(state,job)))return;
  if(readOnly && job.id!==18) {warn(storageMessage);return;}
  travel=true;
  $('route').textContent='To '+job.client+' · Click or press any key to skip';
  $('route').hidden=false;
  $('world').classList.add('driving');
  document.querySelector('main').inert=true;
  document.querySelector('header').inert=true;
  if(small.matches)window.scrollTo(0,0);
  await map?.drive(reduced);
  const replay=job.district===2 && state.paid[job.id];
  location.assign(job.url+(replay?'&replay=1':''));
}
addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  travel=false;
  $('world').classList.remove('driving');
  $('route').hidden=true;
  document.querySelector('main').inert=false;
  document.querySelector('header').inert=false;
  map?.home();
  try {
    if(localStorage.getItem(CITY_KEY)!==saved)location.reload();
  } catch {stopSaving(storageMessage);}
});

let opener;
function show(kind,overline,title,content) {
  finishPay?.();finishPay=null;
  if(!modal.open) opener=document.activeElement;
  modal.className=kind;
  $('overline').textContent=overline;
  $('title').textContent=title;
  $('body').innerHTML=content;
  $('feedback').textContent=readOnly?storageMessage:'';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  $('title').focus({preventScroll:true});
}
$('close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{
  finishPay?.();finishPay=null;
  // The last waiting-call button stays connected but becomes hidden after payment.
  if(opener?.isConnected && !opener.hidden && opener!==document.body)opener.focus({preventScroll:true});
  else if(!panel.contains(document.activeElement))$('next').focus({preventScroll:true});
});
function shop(focusTool) {
  show('shop','Lantern Line HQ','Tool shop',`
    <div class="balance"><span>Wallet &nbsp; <b>${money(summary(state).wallet)}</b></span>
      <button id="to-jobs">Clinic jobs ${icon('arrow')}</button></div>
    <div class="shelf">${Object.entries(tools).map(([id,t])=>{
      const owned=state.owned.includes(id), reason=shopReason(state,id);
      const col=t.picture%3*50,row=Math.floor(t.picture/3)*50;
      return `<article class="item ${owned?'bought':''}">
        <span class="picture" aria-hidden="true" style="background-position:${col}% ${row}%"></span>
        <div><div class="row"><span class="tag">${t.for}</span><strong>${money(t.price)}</strong></div>
        <h3>${t.name}</h3><p>${t.use}</p></div>
        <button id="buy-${id}" class="${reason?'':'primary'}" aria-disabled="${!!reason}"
          aria-label="${t.name}, ${money(t.price)}, ${reason||'Buy'}">${owned?icon('tick'):''}${reason||'Buy · '+money(t.price)}</button></article>`;
    }).join('')}</div>`);
  const pick=nextJob(state);
  if(pick.action==='start')$('to-jobs').innerHTML='Start Job '+pick.job.id+icon('arrow');
  $('to-jobs').onclick=()=>{modal.close();if(pick.action==='start')depart(pick.job);else openBoard(1);};
  for(const id of Object.keys(tools)) {
    $('buy-'+id).onclick=()=>{
      const reason=shopReason(state,id);
      if(reason) {$('feedback').textContent=tools[id].name+' · '+reason;return;}
      if(!commit(buy(state,id)))return;
      sound('coin');
      render();
      shop(id);
      if(nextJob(state).action==='start')$('to-jobs').focus();
      $('feedback').textContent=tools[id].name+' bought. '+money(summary(state).wallet)+' left.'+
        (id==='tester'?' Job 1 is ready.':id==='wifi'?' Jobs 2 and 3 are ready.':'');
    };
  }
  if(focusTool)$('buy-'+focusTool).focus();
}
function showSlip(s,animate=false) {
  const r=s.result;
  const waiting=!s.practice && !state.paid[s.id].advice;
  const line=(name,n,explain='')=>`<div><dt>${name}<small>${explain}</small></dt><dd data-amount="${n}">${n>0?'+':''}${money(n)}</dd></div>`;
  show('payslip',getJob(s.id).client+' · Job '+s.id,'Payslip',`
    <h3>${s.practice?'Practice run, no pay':getJob(s.id).title}</h3>
    <p class="sub">${r.checksMet} of ${r.checksTotal} checks met. ${s.practice?'You’ve already been paid for this job.':''}</p>
    <dl class="receipt">${s.practice?'':[
      line('Base pay',s.base),
      line('Parts used',-s.parts,r.cablesUsed+' × $10 per part'),
      line('Clean work bonus',s.clean,'At most one failed test and no random changes.'),
      line('Evidence first bonus',s.evidence,'Inspect or test the fault before the repair.'),
      line('Advice bonus',s.bonus??0,waiting?'Optional call waiting · up to $40.':'Paid once for your reasons, whatever you chose.')
    ].join('')}
    <div class="total"><dt>Take-home pay</dt><dd data-amount="${s.total}">${money(s.total)}</dd></div></dl>
    <div class="balance"><span>Wallet</span><b id="balance">${money(summary(state).wallet)}</b></div>
    ${s.practice?'':reviewCard(getJob(s.id),state.paid[s.id])}
    <div class="buttons">
      ${waiting?`<button class="primary" id="answer-call">${icon('phone')} Answer ${calls[s.id].caller}</button>`:''}
      <button class="${waiting?'link':'primary'}" id="reflect">${waiting?'Debrief without calling':'Continue to debrief'} ${icon('arrow')}</button></div>`);
  if(animate)finishPay=animatePay(modal,s,summary(state).wallet,money,reduced);
  if(waiting)$('answer-call').onclick=()=>clientCall(s.id);
  $('reflect').onclick=()=>{
    // A fresh return may reach the end of the animation before audio is unlocked.
    if(animate && !s.practice)sound('coin');
    debrief(s.id);
  };
}
function clientCall(id) {
  const receipt=state.paid[id],call=calls[id];
  if(receipt.advice)return consequence(id);
  show('phone advice','Work phone · Job '+id,call.caller,`
    <div class="call-brief"><h3>${call.question}</h3><p>${call.context}</p></div>
    <fieldset id="options"><legend>What would you recommend?</legend>
      ${Object.entries(call.options).map(([key,choice])=>`<label><input type="radio" name="choice" value="${key}">
        <span><b>${key}.</b> ${choice.label}</span></label>`).join('')}
    </fieldset>
    <label class="reason" for="reason">Explain your advice in one to three sentences.</label>
    <textarea id="reason" rows="3" aria-describedby="bonus-help call-save"
      placeholder="I’d recommend this because… It helps… but…"></textarea>
    <p class="handoff" id="bonus-help"><b>Advice bonus · up to $40</b><br>Earn $10 each for naming who’s affected, a cost or risk, a benefit and a reason linking them. Any choice can earn the full bonus.</p>
    <p class="sub" id="call-save">Local draft only. Leave out private details. Your final choice is saved once.</p>
    <div class="buttons"><button class="link" id="later">Debrief first</button>
      <button class="primary" id="advise">Give advice ${icon('arrow')}</button></div>`);
  const options=[...$('options').querySelectorAll('input')],reason=$('reason');
  const selection=()=>options.find(input=>input.checked)?.value||'';
  for(const input of options)input.checked=input.value===receipt.adviceDraft?.option;
  reason.value=receipt.adviceDraft?.text??'';
  function saveDraft(){
    const savedDraft=commit(writeAdvice(state,id,selection(),reason.value));
    $('call-save').textContent=savedDraft?'Draft saved in this browser. Your final choice is saved once.':'Draft not saved. Copy your advice before leaving.';
    if(savedDraft)$('feedback').textContent='';
  }
  options.forEach(input=>input.onchange=saveDraft);
  reason.oninput=saveDraft;
  $('later').onclick=()=>debrief(id);
  $('advise').onclick=()=>{
    if(!selection()){
      $('feedback').textContent='Choose an option before giving advice.';
      options[0].focus();
      return;
    }
    if(!validAdviceText(reason.value)){
      $('feedback').textContent='Explain your choice in one to three sentences.';
      reason.focus();
      return;
    }
    if(!commit(writeAdvice(state,id,selection(),reason.value,true)))return;
    render();
    consequence(id);
  };
}

function consequence(id){
  const receipt=state.paid[id],choice=chosen(id,receipt),call=calls[id];
  const slip=paidSlip(receipt);
  show('outcome','Work phone · '+call.caller+' · Job '+id,'Two weeks later…',`
    <p class="decision"><b>Your advice · ${receipt.advice.option}.</b> ${choice.label}</p>
    <details class="why"><summary>Your reasons</summary><p class="words" id="your-words"></p></details>
    <p class="story">${choice.story}</p>
    <ul class="impacts" aria-label="Who felt the change">${choice.impacts.map(([symbol,who,effect])=>`
      <li>${icon(symbol)}<b>${who}</b><span>${effect}</span></li>`).join('')}</ul>
    <p class="alternative"><b>Another option would have</b> ${choice.alternative}</p>
    <p class="reaction"><b>${call.caller}</b> “${choice.reaction}”</p>
    <div class="row settlement"><span>Advice bonus <b>+${money(slip.bonus)}</b></span>
      <span>Take-home pay <b>${money(slip.total)}</b></span><button id="updated-slip" class="link">View payslip</button></div>
    <div class="buttons"><button class="primary" id="reflect">Continue to debrief ${icon('arrow')}</button></div>`);
  $('your-words').textContent=receipt.advice.text;
  $('updated-slip').onclick=()=>showSlip(slip);
  $('reflect').onclick=()=>debrief(id);
}

function debrief(id) {
  const receipt=state.paid[id];
  if(!receipt)return;
  show('debrief',getJob(id).client+' · Job '+id,'Client debrief',`
    ${id<=3 && !receipt.comparison?`<label class="compare">Think back to your prediction. Did the test match it?
      <select id="comparison"><option value="">Choose if you made a prediction</option><option value="matched">Yes, it matched</option><option value="different">No, the result surprised me</option></select></label>`:''}
    ${questions[id].map(([q],i)=>`<section class="question">
      <label for="answer-${i}">${q}</label>
      ${i===2?`<p class="starter" id="advice-starter">${receipt.advice?
        'I recommended '+receipt.advice.option+' “'+chosen(id,receipt).label+'” because… Looking back, I…':
        '<button class="link" id="take-call">Client call waiting</button> · Optional for this debrief.'}</p>`:''}
      <textarea id="answer-${i}" rows="2" aria-describedby="${i===2?'advice-starter ':''}hints-${i}"></textarea>
      <div id="hints-${i}" class="hints" aria-live="polite" aria-atomic="true"></div></section>`).join('')}
    <p class="sub" id="draft-status">Only saved in this browser. Leave out names and private details.</p>
    <p class="sub">Use the hints as you write. You can finish with hints still open.</p>
    <div class="buttons"><button id="copy">${icon('copy')} Copy</button>
    <button class="primary" id="finish">Finish debrief ${icon('tick')}</button></div>`);
  if($('take-call'))$('take-call').onclick=()=>clientCall(id);
  function updateHints(i,field){
    if(!field.isConnected)return;
    const {items,expand}=checklist(id,receipt,i,field.value);
    const hints=$('hints-'+i);
    const content=(expand?'<p>Write a fuller sentence with an action to get feedback.</p>':'')+
      '<ul>'+items.map(item=>`<li class="${item.met?'met':'nudge'}"><span aria-hidden="true">${item.met?'✓':'○'}</span>${item.label}</li>`).join('')+'</ul>';
    if(hints.innerHTML!==content)hints.innerHTML=content;
  }
  const fields=questions[id].map(([,starter],i)=>{
    const field=$('answer-'+i);
    field.placeholder=starter;
    field.value=receipt.draft[i];
    updateHints(i,field);
    return field;
  });
  const responses=()=>fields.map(f=>f.value);
  fields.forEach((field,i)=>{
    let timer;
    field.oninput=()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>updateHints(i,field),300);
      $('manual-copy')?.remove();
      if(commit(writeDebrief(state,id,responses()))) {
        $('draft-status').textContent='Draft saved in this browser. Leave out names and private details.';
        $('feedback').textContent='';
      } else $('draft-status').textContent='Draft not saved. Copy your answers before leaving.';
    };
  });
  $('copy').onclick=()=>copyAnswers(id,responses());
  $('finish').onclick=()=>{
    const draft=responses();
    if(!ready(draft)) {
      $('feedback').textContent='Answer all three questions to finish. You can close this draft and return later.';
      fields.find(f=>!f.value.trim()).focus();
      return;
    }
    const oldRank=summary(state).rank;
    if(!commit(writeDebrief(state,id,draft,true,$('comparison')?.value)))return;
    render();
    const stats=summary(state);
    const promoted=stats.rank>oldRank;
    if(promoted){
      sound('rank');
      $('alert').textContent=stats.rank===1?'Three new offers on your work phone.':'New message from Mags.';
    }
    show(promoted?'promoted':'done','Job '+id+' · Client debrief',promoted?'You earned '+stats.title+' rank!':'Debrief complete',`
      ${promoted?`<div class="medal">${icon('badge')}<strong>${stats.title}</strong></div>
      <p class="unlock">${stats.rank===1?'Residential street is open. Three new offers are waiting on your phone.':'Downtown and Business park previews are open. Next, try a different studio sharing plan.'}</p>`:''}
      ${reviewCard(getJob(id),state.paid[id])}
      <p>${stats.done} of ${stats.rank?6:3} debriefs complete. ${stats.rank===2?'Both districts complete.':stats.rank?'Finish Residential street for Senior Technician rank.':'Finish the clinic for Technician rank.'}</p>
      <p class="handoff">${formNotice}</p>
      ${sendActions(id,state.paid[id])}
      <div class="buttons"><button class="link" id="review">Review answers</button><button id="continue">City map ${icon('arrow')}</button></div>`);
    $('review').onclick=()=>debrief(id);
    $('continue').onclick=()=>{modal.close();openBoard(null);};
  };
}
async function copyAnswers(id,answers){
    const text=copyText(id,state.paid[id],answers);
    let field=$('manual-copy');
    if(!field){
      field=document.createElement('textarea');
      field.id='manual-copy';
      field.readOnly=true;
      field.rows=12;
      field.setAttribute('aria-label','Debrief and client advice');
      $('body').append(field);
    }
    field.value=text;
    field.focus();
    field.select();
    field.scrollTop=0;
    field.scrollIntoView({block:'nearest'});
    try {
      await navigator.clipboard.writeText(text);
      if(field.isConnected)$('feedback').textContent='Copied to your clipboard.';
    } catch {
      if(field.isConnected)$('feedback').textContent='Use Ctrl+C or Command+C to copy the selected text.';
    }
}

// Keep the original dialog underneath so closing the Form restores the same
// draft, archive scroll position and keyboard trigger. Only Send loads Google.
function openForm(id){
  const receipt=state.paid[id],job=getJob(id);
  if(!ready(receipt?.submitted) || teacherForm.open)return;
  $('form-job').textContent='Job '+id+' · '+job.title;
  $('form-status').textContent=readOnly?storageMessage:'';
  const frame=document.createElement('iframe');
  frame.title='Google Form · Job '+id+' · '+job.title;
  frame.referrerPolicy='no-referrer';
  frame.src=formUrl(receipt,job,{embedded:true});
  $('form-tab').href=formUrl(receipt,job);
  $('form-trim').hidden=!frame.src.includes(encodeURIComponent('…(trimmed)'));
  $('form-slot').replaceChildren(frame);
  $('form-confirm').onclick=()=>{
    if(!commit(confirmSent(state,id))){
      $('form-status').textContent='Couldn’t save your confirmation here. Check your browser storage and reload.';
      return;
    }
    render();
    if(modal.open){
      const send=modal.querySelector('[data-send="'+id+'"]');
      send.textContent='Send again';
      send.classList.remove('primary');
      modal.querySelector('[data-sent="'+id+'"]').hidden=false;
      if($('goals'))$('goals').innerHTML=goalList(state);
      $('feedback').textContent='You marked Job '+id+' as sent.';
    }else $('alert').textContent='You marked Job '+id+' as sent.';
    teacherForm.close();
  };
  teacherForm.showModal();
}
$('form-close').onclick=()=>teacherForm.close();
teacherForm.addEventListener('close',()=>{
  $('form-slot').replaceChildren();
  $('form-tab').removeAttribute('href');
  $('form-confirm').onclick=null;
});

$('body').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {call,copy,send}=button.dataset;
  if(call)clientCall(Number(call));
  if(copy)copyAnswers(Number(copy),state.paid[copy].submitted);
  if(send)openForm(Number(send));
});

$('career').insertAdjacentHTML('afterbegin',icon('badge'));
$('career').onclick=()=>{
  show('career',summary(state).title,'My career',careerPage(state,money));
  for(const el of $('body').querySelectorAll('[data-answer]')){
    const [id,i]=el.dataset.answer.split('-');
    el.textContent=state.paid[id].submitted[i];
  }
};
$('settings').onclick=()=>{
  show('settings','This browser','Settings',`<label>Graphics<select id="graphics"><option>Auto</option><option>Fast</option><option>Pretty</option></select></label>
    <p class="sub">Auto lowers detail if movement slows down. Fast switches off shadows. Pretty keeps full detail.</p>
    <label>Technician for new jobs<select id="look"><option value="">Choose on site</option><option value="0">Curls</option><option value="1">Crop</option><option value="2">Bun</option></select></label>`);
  bindGraphics($('graphics'),map);
  $('look').value=readLook()??'';
  $('look').onchange=()=>{
    if($('look').value===''){try{localStorage.removeItem('lanternline.look.v1');}catch{}}
    else rememberLook(Number($('look').value));
  };
};
$('phone').onclick=()=>{
  show('phone','Lantern Line · Day '+summary(state).day,'Work phone',inbox(state));
  try{localStorage.setItem(seenKey,JSON.stringify(messages(state).map(m=>m.id)));}catch{}
  updatePhone();
  for(const b of $('body').querySelectorAll('[data-offer]')){
    const job=getJob(Number(b.dataset.offer));
    b.onclick=()=>{
      modal.close();
      if(canStart(state,job))depart(job);else openBoard(job.district,job.id);
    };
  }
};
$('shop').insertAdjacentHTML('afterbegin',icon('case'));
$('shop').onclick=()=>shop();
$('reset').onclick=()=>{
  show('reset','This browser only','Reset career?',`
    <p>This will erase your city wallet, tools, payslips and debrief answers. Copy your answers first. Your separate clinic and 2D saves will stay in place.</p>
    <div class="buttons"><button id="cancel">Keep career</button><button class="danger" id="erase">Reset career</button></div>`);
  $('cancel').onclick=()=>modal.close();
  $('erase').onclick=()=>{
    try {
      localStorage.removeItem(PENDING_KEY);
      localStorage.removeItem(CITY_KEY);
      localStorage.removeItem(seenKey);
      location.replace('./index.html'+(params.get('dev')==='1'?'?dev=1':''));
    } catch {stopSaving(storageMessage);}
  };
};

render();
if(returned?.slip)showSlip(returned.slip,true);
if(params.get('dev')==='1') {
  $('dev').hidden=false;
  const updateMetrics=()=>{
    const d=$('scene').dataset;
    $('metrics').textContent=map?`Frame ${d.triangles} triangles / ${d.calls} calls · Peak ${d.peakTriangles} / ${d.peakCalls}`:'Illustrated fallback';
  };
  new MutationObserver(updateMetrics).observe($('scene'),{attributes:true});
  updateMetrics();
  $('simulate').onclick=()=>{
    if(readOnly)return;
    try {
      reportJob({visitId:'visit.1',checksMet:6,checksTotal:6,cablesUsed:2,failedTests:1,
        randomChanges:0,observedBeforeFix:true,completedAt:new Date().toISOString()});
      location.assign(cityReturnUrl());
    } catch {stopSaving(storageMessage);}
  };
}
