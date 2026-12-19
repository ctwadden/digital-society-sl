import {nextJob,rating,summary,goals,ready,payslip,canStart} from './career.js';
import {jobs,tools,districts,questions} from './work.js';
import {messages,review} from './messages.js';

export function stars(n){
  return `<span class="score" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`;
}
export function suggestion(state){
  const {action,job}=nextJob(state);
  if(action==='practice')return ['Both districts are complete. Take a practice call whenever you like.','Practice jobs',1];
  if(action==='debrief')return ['Tell '+job.client+' what changed and who it affects.','Debrief Job '+job.id,job.district];
  if(action==='shop')return [job.problem+' Pick up the '+tools[job.tool].name.toLowerCase()+' at HQ.','Buy '+tools[job.tool].name,0];
  return [job.problem,'Start Job '+job.id,job.district];
}
export function reviewCard(job,receipt){
  const r=review(job,receipt);
  return `<article class="review"><div class="row"><b>${r.sender} · Job ${job.id}</b>${stars(r.stars)}</div>
    <p>${r.text}</p><details><summary>How you earned these stars</summary>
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
    ${m.kind==='Offer'?`<button data-offer="${m.job}">${canStart(state,jobs[m.job-1])?'Start Job '+m.job:'View job & tools'}</button>`:''}
    </article>`).join('');
}
export function careerPage(state,money){
  const stats=summary(state),paid=Object.values(state.paid);
  const income=paid.reduce((total,r)=>total+payslip(r.result).total,0);
  return `<div class="figures"><div>Jobs done<b>${paid.length} / 6</b></div><div>Total earned<b>${money(income)}</b></div>
    <div>Stars<b>★ ${stats.stars}</b></div><div>Tools owned<b>${state.owned.length}</b></div></div>
    <p class="kit">${state.owned.map(k=>tools[k].name).join(' · ')||'Your tool bag is empty.'}</p>
    <h3>Next three goals</h3><ol>${goals(state).map(goal=>`<li>${goal}</li>`).join('')}</ol>
    <h3>Finished debriefs · ${stats.done}</h3>
    <p class="handoff">Copy each debrief into your teacher’s Google Form. These answers stay in this browser.</p>
    ${jobs.filter(j=>ready(state.paid[j.id]?.submitted)).map(j=>`
      <details class="archive"><summary>Job ${j.id} · ${j.title}</summary>
      ${questions[j.id].map(([q],i)=>`<p><b>${q}</b></p><p class="words" data-answer="${j.id}-${i}"></p>`).join('')}
      <button data-copy="${j.id}">Copy Job ${j.id}</button></details>`).join('')}`;
}
