import {events} from './events.js'
import {cards,people,goals} from './catalogue.js'
import {start,unit,labels,money,steps,bought} from './model.js'
import {esc,portrait,face,button,icon} from './visuals.js'
import {hints,sourceOf} from './coaching.js'

export function caseCard(e){
  return `<article class="case"><div class="tag">${icon('book')} This really happened</div>
    <h3>${e.name}</h3><strong>${e.place}</strong>
    <p>${e.fact}</p><p>${e.link}</p>
    <a data-verify href="${e.url}" target="_blank" rel="noopener noreferrer">${e.source} ${icon('link')}</a></article>`
}
export function auditTable(ai){
  return `<section class="audit"><div class="tag">AI triage · 100 fictional visits</div>
    <h3>${ai.fp} false positive${ai.fp===1?'':'s'} · ${ai.fn} false negative${ai.fn===1?'':'s'}</h3>
    <p>A false positive marks a routine visit urgent. A false negative misses an urgent visit.</p>
    <table><thead><tr><th>In training data</th><th>False +</th><th>False −</th></tr></thead>
    <tbody>${ai.groups.map(([fp,fn],i)=>`<tr><td>${i?'Less represented':'Well represented'}</td><td>${fp}</td><td>${fn}</td></tr>`).join('')}</tbody></table>
    <p>Each group has 40 routine and 10 urgent visits. ${ai.fp===3?'A nurse corrected three false alarms and three misses.':'A nurse could review rankings at the cost of staff time.'} Uneven training data can lead to uneven accuracy. Test this risk locally.</p></section>`
}
export const reportNav=['Board report','1 · Explore','2 · Investigate','3 · Reflect & share']
const label=id=>people[id][0]
function board(s,result){
  const {rounds,stats,remaining,most,least}=result
  return `<div class="boardHead row"><div><div class="tag">Year in review · ${goals[s.goal]}</div><h2 tabindex="-1">Who felt it?</h2></div>
    ${button('page','Start your inquiry '+icon('arrow'),'primary','explore')}</div>
    <div class="totals">${Object.keys(start).map(k=>`<div class="${k===s.goal?'priority':''}"><span>${labels[k]}</span><b>${stats[k]}<small>${unit(k)}</small></b><small>Started at ${start[k]}${unit(k)}</small></div>`).join('')}
    <div><span>Budget left</span><b>${money(remaining)}</b><small>of $400,000</small></div></div>
    <div class="reportGrid"><section class="paper"><div class="row"><h3>Stakeholder map</h3><small>Select a face for details</small></div>
    <table class="moods"><thead><tr><th>Who</th>${rounds.map((_,i)=>`<th>Q${i+1}</th>`).join('')}</tr></thead><tbody>
    ${Object.keys(people).map(id=>`<tr><th scope="row"><span>${portrait(id)}${label(id)}</span></th>${rounds.map((r,i)=>`<td>${button('history',face(r.people[id]),'history',i+'-'+id,`aria-label="${label(id)}, Q${i+1}, ${r.people[id].label}. Why?" title="${r.people[id].label}"`)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <div class="legend">${[1,0,-1].map((m,i)=>face({mood:m,label:['Gain','Mixed or steady','Burden'][i]})+['Gain','Mixed or steady','Burden'][i]).join('')}</div></section>
    <aside class="reflections"><section class="paper">
      <div class="tag">A question for the board</div><h3>Whose year looks different?</h3>
      <p>Counting each gain and burden once, <b>${label(most)}</b> has the strongest balance and <b>${label(least)}</b> the weakest. Ties are possible.</p>
      <p>Who did you help most? Who might you have left out? Would you weigh each effect equally?</p></section>
      <section class="paper choices"><h3>Your decisions</h3>
      ${s.year.map((r,i)=>`<details><summary>Q${i+1} · ${events[i].title}</summary><p>${r.ids.map(id=>cards[id].title).join(' · ')}</p><p><b>${events[i].options[r.choice]}</b> — ${rounds[i].event.summary}</p>${rounds[i].ai?auditTable(rounds[i].ai):''}</details>`).join('')}
      </section></aside></div>`
}
const option=(value,text,current)=>`<option value="${value}" ${value===current?'selected':''}>${esc(text)}</option>`
function select(d,key,title,options){
  return `<label>${title}<select data-field="${key}">${option('','Choose…',d[key])}${options.map(([val,text])=>option(val,text,d[key])).join('')}</select></label>`
}
const write=(d,key,title,rows=2)=>`<label>${title}<textarea rows="${rows}" maxlength="2000" data-field="${key}">${esc(d[key])}</textarea></label>`
const input=(d,key,title,type='text')=>`<label>${title}<input type="${type}" maxlength="1500" data-field="${key}" value="${esc(d[key])}"></label>`
function explore(s,result){
  const d=s.draft
  const round=result.rounds.find(r=>r.ids.includes(d.initiative))
  const matched=round?.effects.filter(e=>e.id===d.initiative)||[]
  const impact=matched.filter(e=>e.person===d.person)
  return [`<div class="two">${select(d,'initiative','One initiative from your year',bought(s).map(id=>[id,cards[id].title]))}
    ${select(d,'person','Who surprised you?',(matched.length?[...new Set(matched.map(e=>e.person))]:Object.keys(people)).map(id=>[id,label(id)]))}</div>
    ${write(d,'how','How does the system work? Use 2–3 sentences.',3)}
    ${write(d,'impact','Impact · What changed for this person now?')}
    ${write(d,'later','Implication · What could follow over time?')}`,
    `<div class="paper"><div class="tag">Your quarter notes</div>${round?`<h3>Q${result.rounds.indexOf(round)+1} · ${cards[d.initiative].title}</h3><p>${cards[d.initiative].data}</p>`:'<h3>Follow a ripple</h3><p>Pick a decision, then a stakeholder you didn’t think about at first.</p>'}
    ${impact.length?`<div class="quote">${portrait(d.person)}<div><b>${label(d.person)}</b>${impact.map(e=>`<p>“${e.quote}”</p>`).join('')}</div></div>`:''}
    <p>Trace a piece of data. Where did it go? Who acted on it? Explain the change in your own words.</p>
    ${round?.ai&&['ai','nurse'].includes(d.initiative)?auditTable(round.ai):''}</div>`]
}
function investigate(d){
  return [`${select(d,'source','Choose a real news event',[...events.map((e,i)=>[String(i),e.name]),['own','Use my own news story']])}
    ${d.source==='own'?input(d,'headline','News headline, place and date')+input(d,'url','Source URL','url'):''}
    <div class="two">${write(d,'system','What is the digital system?',3)}${write(d,'who','Who are the stakeholders?',3)}</div>
    ${write(d,'evidence','What evidence does the source give you?')}
    ${write(d,'uncertain','What is still uncertain?')}`,
    /^[0-3]$/.test(d.source)?caseCard(events[+d.source]):`<div class="paper"><div class="tag">Source check</div><h3>Go beyond Bellwater</h3><p>Find a report about a real event. Who published it and when? Look for a detail you can verify.</p><p>Separate what the source observed from what you predict. The hospital’s numbers are fictional.</p></div>`]
}
export function coach(d){
  const rows=hints(d)
  return rows.length?`<ul>${rows.map(r=>`<li>${r.text}</li>`).join('')}</ul>`:'<p>Read it aloud. Could another person reach a different conclusion from your evidence?</p>'
}
function reflect(d){
  const source=sourceOf(d)
  return [`<p><b>Focus</b> on one system, one group and one place. Tie your question to a news event and one concept.</p>
    ${write(d,'question','What is your inquiry question?',3)}
    <p><b>Reflect and share.</b> Weigh a benefit against a cost. Use evidence from your case.</p>
    ${write(d,'judgement','Your conditional judgement · “Worth it if …, unless …”',4)}`,
    `<div class="paper coach"><div class="tag">Writing coach</div><h3>Check your draft</h3><div id="hints">${coach(d)}</div><small>These are word cues. You decide which suggestions fit.</small></div>
    <div class="paper"><div class="tag">Your case</div><p>${esc(source.name||'Choose a source in Investigate.')}</p>${d.evidence?`<p>${esc(d.evidence)}</p>`:''}</div>`]
}
export function notebook(s,result){
  const i=steps.indexOf(s.phase)
  const nav=`<nav class="tabs" aria-label="Year and inquiry">${steps.map((step,n)=>button('page',reportNav[n],'',step,n===i?'aria-current="step"':'')).join('')}</nav>`
  if(!i)return nav+board(s,result)
  const [body,help]=i===1?explore(s,result):i===2?investigate(s.draft):reflect(s.draft)
  return nav+`<div class="writing"><section class="paper"><div class="tag">Inquiry ${i} of 3 · ${['','Explore','Investigate','Focus → Reflect and share'][i]}</div>
    <h2 tabindex="-1">${['','Stakeholder trace','Real case check','Question & judgement'][i]}</h2>
    <div class="fields">${body}</div>
    <div class="row bottom">${button('page','Back','',steps[i-1])}${i===3?button('send','Send to my teacher '+icon('arrow'),'primary'):button('page','Next '+icon('arrow'),'primary',steps[i+1])}</div>
    <small class="saveNote">Keep names and personal health details out of your answers. Drafts stay in this browser.</small></section><aside>${help}</aside></div>`
}
