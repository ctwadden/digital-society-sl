import {goals,people,cards} from './catalogue.js'
import {events} from './events.js'
import {simulate} from './model.js'
import {sourceOf} from './coaching.js'

// Replace null with {url:'https://docs.google.com/forms/d/e/FORM_ID/viewform',
// entries:{goal:'entry.GOAL_ID',quarters:'entry.QUARTERS_ID',map:'entry.MAP_ID',
// trace:'entry.TRACE_ID',caseCheck:'entry.CASE_ID',question:'entry.QUESTION_ID',
// judgement:'entry.JUDGEMENT_ID'}}. Use seven paragraph fields in this order.
// Only the respondent link and numeric entry IDs belong here. No learner identity.
export const config={FORM:{url:'https://docs.google.com/forms/d/e/1FAIpQLSduiCD4ZO1S0O5EgAviai_mWz6NtCxQV-Ui8WLdcIMG7pfIMw/viewform',entries:{goal:'entry.846090048',quarters:'entry.359153139',map:'entry.1512357670',trace:'entry.219155851',question:'entry.2105797109',caseCheck:'entry.824693187',judgement:'entry.1722862336'}}}
export const fields=['goal','quarters','map','trace','caseCheck','question','judgement']
export const titles=['Board goal','Initiatives and responses','Stakeholder map · Q1 to Q4','Stakeholder trace','Real case check','Inquiry question','Conditional judgement']
export function answers(s){
  const d=s.draft, source=sourceOf(d), {rounds}=simulate(s.year)
  return {
    goal:goals[s.goal],
    quarters:s.year.map((r,i)=>'Q'+(i+1)+' — '+r.ids.map(id=>cards[id].title).join(', ')+' / '+events[i].options[r.choice]).join('\n'),
    map:Object.keys(people).map(id=>people[id][0]+' — '+rounds.map(r=>r.people[id].label).join(' → ')).join('\n'),
    trace:[cards[d.initiative]?.title,people[d.person]?.[0],'Mechanism — '+d.how,'Impact — '+d.impact,'Implication — '+d.later].join('\n'),
    caseCheck:[source.name,source.url,'System — '+d.system,'Stakeholders — '+d.who,'Evidence — '+d.evidence,'Uncertainty — '+d.uncertain].join('\n'),
    question:d.question,judgement:d.judgement
  }
}
export function copyText(s){
  const values=answers(s)
  return fields.map((k,i)=>titles[i]+'\n'+(values[k]||'—')).join('\n\n')
}
export function formUrl(s,embedded=false,form=config.FORM){
  if(!form||!/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform$/.test(form.url)||!fields.every(k=>/^entry\.\d+$/.test(form.entries?.[k]))||new Set(fields.map(k=>form.entries[k])).size!==7)return null
  const values=answers(s)
  const base=form.url+'?usp=pp_url'
  const embed='&embedded=true'
  const parts=fields.map(k=>{
    const text=(values[k]||'—').replace(/[\uD800-\uDFFF]/gu,'�')
    return {prefix:'&'+form.entries[k]+'=',text,encoded:encodeURIComponent(text)}
  })
  let room=7500-base.length-embed.length-parts.reduce((a,p)=>a+p.prefix.length,0)
  for(const [i,p] of [...parts].sort((a,b)=>a.encoded.length-b.encoded.length).entries()){
    const allowance=Math.floor(room/(parts.length-i))
    if(p.encoded.length>allowance){
      const suffix=encodeURIComponent('… (trimmed)')
      let prefix=''
      for(const c of p.text){
        const code=encodeURIComponent(c)
        if(prefix.length+code.length+suffix.length>allowance)break
        prefix+=code
      }
      p.encoded=prefix+suffix
    }
    room-=p.encoded.length
  }
  return base+parts.map(p=>p.prefix+p.encoded).join('')+(embedded?embed:'')
}
