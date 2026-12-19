import {nextJob,sendLabel,rating,summary,goals,ready,paidSlip,canStart,waitingCalls} from './career.js';
import {jobs,tools,districts,questions} from './work.js';
import {messages,review,clientReply} from './messages.js';
import {calls} from './calls.js';

export function stars(n){
  return `<span class="score" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`;
}
export function suggestion(state){
  const {action,job}=nextJob(state);
  if(action==='send')return ['Your debrief is ready. Check it in the Google Form before you submit.',sendLabel(job),job.district];
  if(action==='practice')return ['Both districts are complete. Take a practice call whenever you like.','Practice jobs',1];
  if(action==='debrief')return ['Tell '+job.client+' what changed and who it affects.','Debrief Job '+job.id,job.district];
  if(action==='shop')return [job.problem+' Pick up the '+tools[job.tool].name.toLowerCase()+' at HQ.','Buy '+tools[job.tool].name,0];
  return [job.problem,'Start Job '+job.id,job.district];
}
export function reviewCard(job,receipt){
  const r=review(job,receipt);
  const reply=clientReply(job.id,receipt);
  return `<article class="review"><div class="row"><b>${r.sender} · Job ${job.id}</b>${stars(r.stars)}</div>
    <p>${r.text}</p>
    ${receipt.advice?`<p class="reply"><b>${reply.sender}</b> “${reply.text}”</p>`:''}
    ${receipt.clearExplainer?'<p class="earned">★ Clear explainer · +1 reputation star</p>':''}
    <details><summary>How you earned these stars</summary>
    ${rating(receipt).criteria.map(([label,earned])=>`<p>${earned?'★':'☆'} ${label}</p>`).join('')}</details></article>`;
}
export function boardReviews(state,board){
  const list=jobs.filter(j=>j.district===board && state.paid[j.id]);
  return list.map(j=>reviewCard(j,state.paid[j.id])).join('')||
    `<p>Finish a paid call in ${districts[board].name} to see your first review here.</p>`;
}
export function inbox(state){
  return messages(state).map(m=>`<article class="bubble ${m.kind==='Mentor'?'mentor-text':''}">
    <div class="row"><b>${m.sender}</b><small>${m.kind}${m.job?' · Job '+m.job:''}</small></div>
    ${m.stars?stars(m.stars):''}<p>${m.text}</p>
    ${m.kind==='Review' && state.paid[m.job].sentToForm?'<p class="earned">Sent to teacher ✓</p>':''}
    ${['Client call','Follow-up'].includes(m.kind)?`<button data-call="${m.job}">${m.kind==='Client call'?'Client call waiting':'View consequence'}</button>`:''}
    ${m.kind==='Offer'?`<button data-offer="${m.job}">${canStart(state,jobs[m.job-1])?'Start Job '+m.job:'View job & tools'}</button>`:''}
    </article>`).join('');
}
export const formNotice='Your teacher reads the Google Form. This game only keeps answers in this browser.';
export function sendActions(id,receipt,compact=false){
  const sent=!!receipt.sentToForm;
  return `<div class="send-actions">
    <span class="earned" data-sent="${id}" ${sent?'':'hidden'}>Sent to teacher ✓</span>
    <button class="${sent?'':'primary'}" data-send="${id}">${sent?'Send again':compact?'Send':'Send to my teacher'}</button>
    <button class="link" data-copy="${id}">Copy</button>
  </div>`;
}
export const goalList=state=>goals(state).map(goal=>`<li>${goal}</li>`).join('');
export function careerPage(state,money){
  const stats=summary(state),paid=Object.values(state.paid);
  const income=paid.reduce((total,r)=>total+paidSlip(r).total,0);
  const waiting=waitingCalls(state);
  return `<div class="figures"><div>Jobs done<b>${paid.length} / 6</b></div><div>Total earned<b>${money(income)}</b></div>
    <div>Stars<b>★ ${stats.stars}</b></div><div>Tools owned<b>${state.owned.length}</b></div></div>
    <p class="kit">${state.owned.map(k=>tools[k].name).join(' · ')||'Your tool bag is empty.'}</p>
    ${waiting.length?`<h3>Client call waiting</h3>
      <div class="waiting">${waiting.map(j=>`<button data-call="${j.id}">Job ${j.id} · ${calls[j.id].caller}</button>`).join('')}</div>`:''}
    <h3>Next three goals</h3><ol id="goals">${goalList(state)}</ol>
    <h3>Finished debriefs · ${stats.done}</h3>
    <p class="handoff">${formNotice}</p>
    ${jobs.filter(j=>ready(state.paid[j.id]?.submitted)).map(j=>`
      <section class="archive" aria-labelledby="archive-${j.id}">
      <details><summary id="archive-${j.id}">Job ${j.id} · ${j.title}</summary>
      ${questions[j.id].map(([q],i)=>`<p><b>${q}</b></p><p class="words" data-answer="${j.id}-${i}"></p>`).join('')}
      ${state.paid[j.id].advice?`<button data-call="${j.id}">View advice and outcome</button>`:''}
      </details>${sendActions(j.id,state.paid[j.id],true)}</section>`).join('')}`;
}
