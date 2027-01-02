import {people,goals,cards,categories,glossary,firstSix} from './catalogue.js'
import {events} from './events.js'
import {key,blank,decode,act,simulate,bought,quote,cost,reactions,quarters,steps,labels,unit,money} from './model.js'
import {icon,portrait,face,button,esc} from './visuals.js'
import {makeRoutes} from './graphics.js'
import {notebook,coach,caseCard,auditTable} from './notebook.js'
import {formUrl,copyText} from './form.js'

const $=s=>document.querySelector(s)
const modal=$('#modal'), panel=$('#panel'), routes=makeRoutes($('#routes'))
const el=(id,html)=>{$('#'+id).innerHTML=html}
const announce=text=>{$('#announce').textContent=text}
let stored=null,localOnly=false,conflict=false
function warn(text){
  $('#warning').hidden=!text
  $('#warning').textContent=text
}
try{stored=localStorage.getItem(key)}catch{localOnly=true}
let s=decode(stored)
if(!s){
  s=blank()
  if(stored!==null)warn('This saved year could not be read. Pick a goal to begin a fresh year.')
}
function save(){
  try{
    if(conflict||localStorage.getItem(key)!==stored){
      conflict=true
      warn('Another tab changed the saved year. This tab is now a separate, unsaved copy. Copy your answers before reloading.')
      return
    }
    const next=JSON.stringify(s)
    localStorage.setItem(key,next)
    stored=next
    warn('')
  }catch{
    localOnly=true
    warn('Storage is unavailable. Keep this tab open and copy your work before leaving.')
  }
}
if(localOnly)warn('Storage is unavailable. Keep this tab open and copy your work before leaving.')
addEventListener('storage',e=>{
  if((e.key===key||e.key===null)&&e.newValue!==stored){
    conflict=true
    warn('Your saved year changed in another tab. This copy is unsaved. Copy answers before reloading.')
  }
})
let result,q,round,category=0,filter='',seen={},talking,clock,elapsed=0,paused=false,segment=-1
const next=icon('arrow')
const name=id=>people[id][0]
const title=id=>id==='event'?'Event response':cards[id].title
const note=text=>`<div class="tag">${text}</div>`
el('restart',icon('restart'))
el('guide',icon('book')+'<span>Field guide</span>')
$('#guide').setAttribute('aria-label','Field guide')
function header(){
  el('headStats',`${s.goal?`<div class="goal">${note('Board goal')}<strong>${goals[s.goal]}</strong></div>`:''}
    <div>${note(s.phase==='intro'?'Year budget':'Budget left')}<strong>${money(result.remaining-cost(s.pick))}</strong></div>`)
}
function meters(stats){
  const icons=['time','home','shield','pulse','person']
  el('meters',Object.keys(labels).map((k,i)=>`<div class="${k===s.goal?'target':''}">${icon(icons[i])}<div><span>${labels[k]}</span><b>${stats[k]}<small>${unit(k)}</small></b></div></div>`).join(''))
}
function speak(id){
  const [who,role,initial]=people[id]
  const r=seen[id], row=r?.rows.find(e=>e.change===r.mood)||r?.rows[0]
  el('voice',`<div class="voice">${portrait(id)}<div>${note(who+' <i>·</i> '+(row?row.topic:role))}<p>“${row?.quote||initial}”</p></div>
    ${s.phase==='intro'?'':button('why','Why?','why',id,`aria-label="Why? ${who}"`)}</div>`)
}
function map(effects,focus,animate=true){
  seen=reactions(effects)
  talking=focus||effects.find(e=>e.side)?.person||effects[0]?.person||'doucette'
  const pins=Object.entries(people).map(([id,[who,role,initial,x,y]])=>{
    const r=seen[id], rows=r.rows
    const topic=rows.length?(r.mood===0?'Mixed':(r.mood>0?'+ ':'− ')+(rows.find(e=>e.change===r.mood)||rows[0]).topic):''
    const label=`${who}. ${r.label}. ${rows[0]?.quote||initial} Why?`
    return `<button data-action="why" data-val="${id}" class="pin ${rows.length?'lit':''} ${effects.length&&!rows.length?'quiet':''}" style="left:${x}%;top:${y}%" aria-label="${esc(label)}">
      <span class="badge">${portrait(id)}${face(r)}</span><span class="pinName">${who}${topic?`<small>${topic}</small>`:''}</span></button>`
  }).join('')
  el('pins',s.phase==='intro'?'':pins+(effects.length?`<span class="origin">${icon('pulse')}</span>`:''))
  routes.show(seen,animate)
  speak(talking)
}
function intro(){
  map([],'doucette')
  return `<section class="intro">
    ${note('Your first year · Bellwater')}
    <h2 tabindex="-1">Who feels it?</h2>
    <p>You’re the new <b>Digital Health Lead</b>. Your hospital serves the town and villages up the coast.</p>
    <p>Spend up to <b>$400,000</b> over four quarters. A faster clinic for one person could mean a longer trip for another.</p>
    <h3>Choose your board goal</h3>
    <div class="goals">${Object.keys(goals).map((id,i)=>button('goal',`<span class="tile">${icon(['time','home','shield'][i])}</span><span>${goals[id]}<small>${['Help people get care sooner.','Bring care closer to home.','Limit who can see patient records.'][i]}</small></span>${next}`,'goalChoice',id)).join('')}</div>
    <p class="fine">Bellwater and its figures are fictional. Follow the people behind the numbers, then investigate a real case.</p></section>`
}
function phaseTop(text,stage){
  return `<div class="phaseTop"><div class="row">${note('Quarter '+(q+1)+' of 4 · '+quarters[q])}
    <div class="progress" aria-hidden="true">${quarters.map((_,i)=>`<i class="${i<=q?'on':''}"></i>`).join('')}</div></div>
    <h2 tabindex="-1">${text}</h2>${stage?`<p>${stage}</p>`:''}</div>`
}
function plan(){
  const bill=quote(s)
  const preview=simulate([...s.year,{ids:s.pick,choice:null}]).rounds.at(-1)
  map(preview.effects,s.pick.length?preview.effects.findLast(e=>e.id===s.pick.at(-1)&&e.side)?.person:round?.event.effects[0].person)
  const items=Object.entries(cards).filter(([id,c])=>q===0?firstSix.includes(id):c.category===category)
  const rows=items.map(([id,c])=>{
    const inUse=bought(s).includes(id), added=s.pick.includes(id)
    const reason=inUse?'Already active':added?'':quote(s,[...s.pick,id]).reason
    return `<div class="card ${added?'added':''} ${inUse?'bought':''}">
      ${button('info',`<span class="tile">${icon(c.icon)}</span><span>${c.title}<small>${inUse?'In place':money(c.cost)+' · Details'} ${inUse?'':icon('info')}</small></span>`,'detail',id)}
      ${inUse?icon('check'):button('toggle',icon(added?'check':'plus'),'add',id,`aria-label="${added?'Remove':'Add'} ${c.title}" aria-pressed="${added}" ${reason?`aria-disabled="true" title="${reason}"`:''}`)}</div>`
  }).join('')
  const choices=s.pick.map(id=>button('toggle',cards[id].title+' ×','chip',id,`aria-label="Remove ${cards[id].title} from plan"`)).join('')
  return `${phaseTop('Plan your quarter','Pick 2–4 initiatives. Who else might feel each change?'+(q===0?' Start with these six. All 18 open in quarter 2.':''))}
    ${q===0?'':`<nav class="categories" aria-label="Initiatives">${categories.map((c,i)=>button('category',c,'',i,`aria-pressed="${category===i}"`)).join('')}</nav>`}
    <div class="scroll cards">${rows}</div>
    <footer><div class="row"><strong>${s.pick.length} selected · ${money(cost(s.pick))}</strong>
      <small>${bill.reserve?'Reserve '+money(bill.reserve):'Final quarter'}</small></div>
      ${choices?`<div class="picks">${choices}</div>`:''}
      <div id="reason" role="status"></div>
      ${button('run','Run quarter '+(q+1)+' '+next,'primary full','',bill.ready?'':'disabled')}</footer>`
}
function watch(){
  return `${phaseTop('Quarter in motion','Follow the lines. Select a face to hear their side.')}
    <div class="scroll"><div class="row"><strong id="count"></strong><small id="seconds"></small></div>
    <progress max="60" value="0"></progress><div id="story"></div></div>
    <footer class="row">${button('pause','Pause')}${button('finish','Skip to ripples '+next,'primary')}</footer>`
}
function watchTick(){
  const t=elapsed/1000
  if(t>=60){dispatch('finish');return}
  const index=Math.floor(t*round.ids.length/60)
  if(index!==segment){
    segment=index
    const id=round.ids[index],rows=round.effects.filter(e=>e.id===id)
    el('count','Initiative '+(index+1)+' of '+round.ids.length)
    el('story',`<div class="storyTitle"><span class="tile">${icon(cards[id].icon)}</span><h3>${title(id)}</h3></div>
      <p>${cards[id].data}</p>${rows.map(e=>`<div class="quote">${portrait(e.person)}<div>${note(name(e.person)+(e.side?' · Side effect':''))}<p>“${e.quote}”</p></div></div>`).join('')}`)
    map(rows)
    panel.querySelector('.scroll').scrollTop=0
    announce(title(id))
  }
  el('seconds',Math.ceil(60-t)+' s left')
  $('progress').value=t
}
function play(){
  elapsed=0
  segment=-1
  paused=false
  watchTick()
  let last=performance.now()
  clock=setInterval(()=>{
    const now=performance.now()
    if(!paused&&!modal.open&&!document.hidden){elapsed+=now-last;watchTick()}
    last=now
  },250)
}
function effectText(e){
  return `<div class="effectText"><div>${note('Impact · Now')}<p>${e.why}</p></div><div>${note('Implication · Later')}<p>${e.later}</p></div></div>`
}
function rippleRows(rows){
  return rows.map(e=>`<article class="ripple"><div class="row"><div class="who">${portrait(e.person)}<div><b>${name(e.person)}</b>
    <small>${e.change>0?'+':'−'} ${e.topic}${e.side?' · Side effect':''}</small></div></div>
    ${button('why','Why?','why',e.person,`aria-label="Why? ${name(e.person)}"`)}</div>
    <p class="spoken">“${e.quote}”</p>${effectText(e)}</article>`).join('')
}
function ripples(){
  const rows=round.effects.filter(e=>!filter||e.id===filter)
  map(rows)
  return `${phaseTop('Who felt it?','Impact means what changes now, for whom. Implication means what could follow over time.')}
    <div class="filter"><select id="filter" aria-label="Filter ripples by initiative"><option value="">All initiatives</option>
    ${round.ids.map(id=>`<option value="${id}" ${filter===id?'selected':''}>${title(id)}</option>`).join('')}</select></div>
    <div class="scroll">${round.ai&&(!filter||['nurse','ai'].includes(filter))?auditTable(round.ai):''}${rippleRows(rows)}</div>
    <footer><small>${rows.length} effects on ${new Set(rows.map(e=>e.person)).size} people. Scroll to read them all.</small>${button('event','Respond to the event '+next,'primary full')}</footer>`
}
function eventPage(){
  const e=events[q]
  map(round.effects,e.person,false)
  return `${phaseTop(e.title,e.story)}
    <div class="scroll"><div class="responses">${e.options.map((opt,i)=>button('respond',`<span>${opt}<small>${e.trade[i]}</small></span>${next}`,'response',i)).join('')}</div>
      ${caseCard(e)}</div>`
}
function after(){
  const e=round.event
  map(e.effects)
  return `${phaseTop('Your response',events[q].options[s.year[q].choice])}
    <div class="scroll"><p class="notice">${e.summary}</p>${rippleRows(e.effects)}</div>
    <footer>${button('next',(q===3?'See your board report':'Plan quarter '+(q+2))+' '+next,'primary full')}</footer>`
}
function render(focus='',keep=false){
  clearInterval(clock)
  result=simulate(s.year)
  const book=steps.includes(s.phase)
  q=s.phase==='plan'?s.year.length:Math.max(0,s.year.length-1)
  round=result.rounds.at(-1)
  header()
  document.body.dataset.phase=s.phase
  $('#game').hidden=book
  $('#notebook').hidden=!book
  const scroll=keep?$('.scroll')?.scrollTop:0
  if(book){
    panel.innerHTML=''
    el('notebook',notebook(s,result))
  }else{
    el('notebook','')
    meters(s.phase==='watch'?round.before:result.stats)
    panel.innerHTML=({intro,plan,watch,ripple:ripples,event:eventPage,after})[s.phase]()
    if(s.phase==='watch')play()
  }
  if(scroll&&$('.scroll'))$('.scroll').scrollTop=scroll
  const target=(focus&&$(focus))||$('main:not([hidden]) h2')
  target?.focus({preventScroll:true})
  if(!keep)window.scrollTo(0,0)
}
function dispatch(action,value,focus){
  const updated=act(s,action,value)
  if(updated===s)return
  s=updated
  if(action==='next'||action==='goal')category=0
  if(action==='finish')filter=''
  save()
  render(focus,action==='toggle')
}
function dialog(eyebrow,heading,html){
  $('#overline').textContent=eyebrow
  $('#dialogTitle').textContent=heading
  el('dialogBody',html)
  modal.showModal()
  modal.scrollTop=0
  $('#dialogTitle').focus({preventScroll:true})
}
modal.addEventListener('close',()=>{if(!modal.open)el('dialogBody','')})
function why(id,view=seen,quarter=q){
  const r=view[id]
  dialog('Q'+(quarter+1)+' · '+people[id][1],name(id)+' · '+r.label,
    `<div class="quote introQuote">${portrait(id)}<p>“${people[id][2]}”</p></div>
    ${r.rows.length?r.rows.map(e=>`<article class="explanation">${note(title(e.id)+(e.side?' · Side effect':''))}<h3>“${e.quote}”</h3>${effectText(e)}</article>`).join(''):
    '<p>No direct change for this person in this view. What could the model be missing?</p>'}`)
}
function details(id){
  const c=cards[id]
  const active=bought(s).includes(id)
  const added=s.pick.includes(id)
  const reason=active?'This initiative is already active.':added?'':quote(s,[...s.pick,id]).reason
  dialog(categories[c.category]+' · '+money(c.cost),c.title,`<p>${c.definition}</p>
    <section class="explanation">${note('What data goes where?')}<p>${c.data}</p></section>
    <section class="explanation">${note('Network & security')}<p>${c.needs}</p></section>
    ${reason?`<p class="notice">${reason}</p>`:button('toggle',added?'Remove from plan':'Add to plan · '+money(c.cost),'primary full',id)}`)
}
function send(){
  const url=formUrl(s),embed=formUrl(s,true)
  const body=url?`<p>Check the prefilled answers, then press <b>Submit</b> in the Form. Confirm below once Google records your response.</p>
    ${url.includes('(trimmed)')?'<p class="notice">Some fields were trimmed. Your full answers are still here. Use Copy to keep them.</p>':''}
    <iframe title="Teacher’s prefilled Google Form" referrerpolicy="no-referrer" src="${esc(embed)}"></iframe>
    <div class="row"><a target="_blank" rel="noopener noreferrer" href="${esc(url)}">Open in a new tab</a>${button('sent',"I've sent it",'primary')}</div>`:
    `<h3>Your teacher's Form is coming soon</h3><p>Copy your answers to keep a record. Nothing has been sent.</p>`
  dialog('Inquiry · Reflect and share','Send to my teacher',body+`<label class="copy">Your full response<textarea id="copyText" rows="7" readonly>${esc(copyText(s))}</textarea></label>
    <div class="row">${button('copy',icon('copy')+' Copy','primary')}<span role="status" id="copied"></span></div><div class="jkx-end"><div><b>Last step: one exam question</b><span>Submit your Google Form first. This takes about 10 minutes.</span></div><button type="button" data-exam="hospital-tech">Open the question</button></div>`)
}
async function copy(){
  const field=$('#copyText')
  field.select()
  let ok=false
  try{await navigator.clipboard.writeText(field.value);ok=true}catch{
    try{ok=document.execCommand('copy')}catch{}
  }
  if($('#copied'))el('copied',ok?'Copied to clipboard.':'Text selected. Press Ctrl+C or ⌘C.')
}
function guide(){
  dialog('Bellwater · Field guide','How to read the ripples',`<p>Choose a goal. Each quarter, predict who will benefit, then try two to four new initiatives. A selection previews its effects. <b>Run quarter</b> commits the plan.</p>
    <p>The reserve covers the cheapest remaining choices. Costs are paid once and services stay in place. The five indicators update after a rollout and event.</p>
    <p>Pick a portrait for <b>Why?</b> After four quarters, use your report to trace a surprise and investigate a real event.</p>
    <div class="terms">${glossary.map(([term,def])=>`<details><summary>${term}</summary><p>${def}</p></details>`).join('')}</div>
    <p class="fine">Your year and writing are saved in this browser when storage is available. Restart clears this copy.</p>`)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]')
  if(!b)return
  const {action,val}=b.dataset
  switch(action){
    case 'close':modal.close();break
    case 'restart':
      dialog('Start over','Restart your year?',`<p>This clears your plan, report and inquiry writing in this browser.</p><div class="row">${button('close','Keep my work')}${button('clear','Restart year','danger')}</div>`)
      break
    case 'clear':modal.close();s=blank();filter='';save();render();break
    case 'guide':guide();break
    case 'category':
      category=+val
      render(`[data-action="category"][data-val="${val}"]`,true)
      $('.cards').scrollTop=0
      break
    case 'info':details(val);break
    case 'why':why(val);break
    case 'history':{
      const [index,id]=val.split('-')
      why(id,result.rounds[+index].people,+index)
      break
    }
    case 'toggle':{
      if(b.getAttribute('aria-disabled')==='true'){$('#reason').textContent=b.title;return}
      if(modal.open)modal.close()
      const remove=s.pick.includes(val)
      const target=s.year.length===0||category===cards[val].category?`.add[data-val="${val}"]`:`[data-action="category"][aria-pressed="true"]`
      dispatch(action,val,target)
      announce(title(val)+(remove?' removed. ':' added. ')+s.pick.length+' selected. '+money(result.remaining-cost(s.pick))+' left.')
      break
    }
    case 'pause':paused=!paused;b.textContent=paused?'Resume':'Pause';break
    case 'respond':dispatch(action,+val);break
    case 'send':send();break
    case 'copy':copy();break
    case 'sent':modal.close();announce('You marked your response sent.');break
    default:dispatch(action,val)
  }
})
function preview(e){
  const target=e.target.closest('.pin')
  if(target)speak(target.dataset.val)
}
$('#pins').addEventListener('pointerover',preview)
$('#pins').addEventListener('focusin',preview)
document.addEventListener('change',e=>{
  const {target}=e
  if(target.id==='filter'){
    filter=target.value
    render('#filter',true)
    $('.scroll').scrollTop=0
  }else if(target.matches('select[data-field]')){
    const k=target.dataset.field
    s.draft[k]=target.value
    if(k==='initiative')s.draft.person=''
    save()
    render(`[data-field="${k}"]`,true)
  }
})
document.addEventListener('input',e=>{
  const target=e.target
  if(!target.matches('input[data-field],textarea[data-field]'))return
  s.draft[target.dataset.field]=target.value
  save()
  if($('#hints'))el('hints',coach(s.draft))
})
render()
