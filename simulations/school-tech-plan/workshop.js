import {cards,concepts,goals,people,levels,events,useFor} from './content.js';
import {balance,money,signed,history,stages,metrics,baseline,eventFact,planLine,mood} from './school.js';
import {icon,escape,button,next,tag,title,caseCard,avatar} from './ui.js';
import {focusChecks,pitchChecks,source} from './coaching.js';

const names=['Year report','SAMR ladder','App audit','Panel pitch','Inquiry'];
function report(s,year){
  const end=year.at(-1);
  return `<div class="spread"><section>${title('Year in review','What changed at Bellwater?')}
  <p class="lead">${goals[s.goal]} · <b>50 → ${end.targets[s.goal]}/100</b></p>
  <div class="paper"><table><thead><tr><th>Indicator</th><th>Start</th>${year.map(t=>`<th>T${t.i+1}</th>`).join('')}</tr></thead><tbody>
  ${metrics.map((name,i)=>`<tr><th>${name}${i===2?' (h)':''}</th><td>${baseline[i]}</td>${year.map(t=>`<td>${t.values[i]}</td>`).join('')}</tr>`).join('')}
  <tr><th>Budget left ($k)</th><td>120</td>${year.map(t=>`<td>${(120000-t.spent)/1000}</td>`).join('')}</tr></tbody></table>
  <p class="muted">Workload is extra hours per teacher each term. Other indicators are fictional estimates out of 100. Higher equity means a smaller digital divide.</p></div>
  <p><b>Data and privacy</b> · ${end.values[3]<72?'New records widened exposure. Check who can read them.':'Review saved records before renewing services.'} ${money(balance(s))} remains.</p>
  <details><summary>Review purchases, data and decisions</summary>${year.map(t=>`<p><b>${planLine(t)}</b><br>${eventFact(t)}</p>${t.picks.map(p=>`<p>${cards[p.id].title} · ${cards[p.id].data}</p>`).join('')}`).join('')}</details>
  </section><section class="paper"><h3>School voices</h3><p class="muted">Mood starts at 0 and ranges from −6 to +6.</p>
  <table class="moods"><thead><tr><th>Stakeholder</th><th>T1</th><th>T2</th><th>T3</th><th>T4</th></tr></thead><tbody>${people.map(([name],i)=>`<tr><th><span>${avatar(i,end.moods[i])} ${name}</span></th>${year.map(t=>`<td class="${t.moods[i]<0?'loss':'gain'}" title="${mood(t.moods[i])}">${signed(t.moods[i])}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <div class="end">${next('ladder','See SAMR ladder')}</div></section></div>`;
}
function ladder(year){
  const tags=year.flatMap(t=>t.picks.map(p=>({...p,term:t.i+1})));
  return `${title('Year in review','Your SAMR ladder')}<p>These are your tags. Open a task to compare your reasoning with another reading. A higher rung isn’t always a better fit.</p>
  <div class="ladder">${Object.entries(levels).reverse().map(([key,[name,def]],index)=>`<section style="--rung:${3-index}"><strong>${key}</strong><div><h3>${name}</h3><small>${def}</small></div><div class="chips">${tags.filter(p=>p.tag===key).map(p=>button('tag-'+(tags.indexOf(p)),`T${p.term} · ${cards[p.id].title}${p.remix?' (remix)':''}`)).join('')||'No tasks tagged here'}</div></section>`).join('')}</div>
  <div class="end">${next('audit','Audit a real app')}</div>`;
}
export function reviewTag(s,index){
  const p=s.terms.flatMap(t=>t.picks)[index],task=useFor(p);
  return `<p>${task.task}</p><h3>Your ${levels[p.tag][0]} tag</h3><p>${escape(p.reason)}</p><div class="callout"><b>${levels[task.level][0]}</b> · ${task.why}</div>`;
}
export function coaching(s){
  const checks=s.phase==='pitch'?pitchChecks(s.writing):focusChecks(s.writing);
  return `<h3>${s.phase==='pitch'?'Pitch coach':'Focus check'}</h3>
  <p class="muted">Word clues only. Check the meaning yourself.</p>
  <ul class="checks">${checks.map(([ok,hint])=>`<li class="${ok?'seen':''}"><b>${ok?'✓':'○'}</b> ${hint}</li>`).join('')}</ul>`;
}
export function workshop(s){
  const w=s.writing,year=history(s),phase=s.phase;
  const nav=`<nav aria-label="Year review and inquiry">${stages.map((id,i)=>button(id,names[i],'',id===phase?'aria-current="step"':'')).join('')}${button('send',icon('send',17)+' Send to my teacher','primary')}</nav>`;
  const field=(key,label,hint='',type='area')=>`<label>${label}${type==='area'?`<textarea rows="2" maxlength="1500" data-field="${key}" placeholder="${escape(hint)}">${escape(w[key])}</textarea>`:`<input type="${type}" maxlength="400" data-field="${key}" placeholder="${escape(hint)}" value="${escape(w[key])}">`}</label>`;
  const select=(key,label,options)=>`<label>${label}<select data-field="${key}"><option value="">Choose…</option>${Object.entries(options).map(([v,l])=>`<option value="${v}" ${w[key]===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
  const pair=(a,b)=>`<div class="pair">${a}${b}</div>`;
  let body;
  if(phase==='report')body=report(s,year);
  if(phase==='ladder')body=ladder(year);
  if(phase==='audit')body=`<div class="spread work"><section>${title('Explore → Investigate','Audit one real school app')}
    <p>Choose an app your team actually uses. Leave out names and account details.</p>
    ${pair(field('app','Which app?','Google Classroom, Kahoot…','text'),select('samr','SAMR for this use',Object.fromEntries(Object.entries(levels).map(([k,v])=>[k,v[0]]))))}
    ${pair(field('task','What do learners do?'),field('why','Why this level?','What changes in the task?'))}
    ${pair(field('first','One less obvious stakeholder','How is this group affected?'),field('second','A second group','Who else does work or takes a risk?'))}
    ${pair(field('collect','What data does it collect?'),field('goes','Where does the data go?'))}
    ${pair(field('sees','Who can see the data?'),field('risk','What if the network slows or fails?'))}
    <div class="end">${next('pitch','Build Friday’s pitch')}</div></section>
    <aside class="paper"><h3>Follow one action</h3><p>Try uploading an assignment. Follow the file from your device to the provider, then to a teacher.</p>
    <div class="route">${icon('Devices',32)} → ${icon('Network',32)} → ${icon('cloud',32)} → ${icon('People',32)}</div>
    <p>Check the app’s help or privacy page. Mark what you still need to verify. Distinguish a slow upload from a file the user can’t open.</p>
    <h3>Access or accessibility?</h3><p>Can someone get connected? Once connected, can they actually use the task with a keyboard, audio or captions?</p>
    <details><summary>Compare SAMR levels</summary>${Object.values(levels).map(([k,d])=>`<p><b>${k}</b> · ${d}</p>`).join('')}</details></aside></div>`;
  if(phase==='pitch')body=`<div class="spread work"><section>${title('Reflect and share · Friday advisory panel','Make your case')}
    <p>Defend a decision about ${escape(w.app||'your app')}. Cite each source beside the evidence you use.</p>
    ${field('claim','What should the school do, and why?')}
    ${pair(field('fact','One fact from your simulated year','Use a term number and a result.'),select('case','Real case to cite',{...Object.fromEntries(events.map((e,i)=>[i,e.name])),own:'My own news story'}))}
    <div id="own" ${w.case==='own'?'':'hidden'}>${pair(field('news','News event, publisher and date','','text'),field('url','News URL','https://…','url'))}</div>
    ${field('cite','What does the case show?','Cite the publisher and year. Explain how the case supports or limits your claim.')}
    ${pair(field('affected','First stakeholder and effect'),field('other','Second stakeholder and effect'))}
    ${pair(field('impact','Impact · what changed now?'),field('future','Implication · what could follow?'))}
    ${pair(field('cost','What is the trade-off?'),field('judgement','Your conditional judgement','Worth it if… unless…'))}
    <div class="end">${next('inquiry','Start an inquiry')}</div></section><aside class="paper"><div id="coach">${coaching(s)}</div>
    <details><summary>Your four terms</summary>${year.map(t=>`<p>${eventFact(t)}</p>`).join('')}</details>
    <div id="source">${events.includes(source(w))?caseCard(+w.case):''}</div></aside></div>`;
  if(phase==='inquiry')body=`<div class="spread work"><section>${title('Focus · your next inquiry','Start with a news event')}
    <p>Choose a real change in education technology. Narrow it to one system, one group and one place.</p>
    ${pair(field('event','What happened and when?','Name the action and year.'),field('eventUrl','Link to the news report','https://…','url'))}
    ${pair(field('system','One digital system','','text'),field('group','One affected group','','text'))}
    ${pair(field('place','One place','','text'),select('concept','One concept',Object.fromEntries(Object.keys(concepts).map(k=>[k,k]))))}
    <p id="concept" class="muted">${escape(concepts[w.concept]||'')}</p>
    ${field('question','Your inquiry question','How did…? What changed for whom?')}
    <p>Explain how the system works before judging it. Cite sources where you use them. Support any future trend with a source.</p>
    <div class="end">${button('send',icon('send')+' Send to my teacher','primary')}</div></section>
    <aside class="paper"><div id="coach">${coaching(s)}</div><details><summary>Revisit the four cases</summary>${events.map((_,i)=>caseCard(i)).join('')}</details></aside></div>`;
  return nav+`<div class="workpage">${body}</div>`;
}
