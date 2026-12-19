import {events} from './events.js'
// Local cues only. The writer decides which suggestions fit.
export function sourceOf(d){
  if(/^[0-3]$/.test(d.source)){
    const e=events[Number(d.source)]
    return {name:e.name+' · '+e.place+' · '+e.source,url:e.url}
  }
  return {name:d.headline,url:d.url.trim()}
}
export function hints(d){
  const question=d.question.toLowerCase().trim().replace(/^[“"‘'\s]+/,'')
  const rows=[]
  const add=(tag,text)=>rows.push({tag,text})
  const source=sourceOf(d)
  let link
  try{link=new URL(source.url)}catch{}
  if(!link||!['http:','https:'].includes(link.protocol)||!source.name.trim())add('source','Add a news headline and its web address, or choose a case card.')
  if(!question)add('focus','Ask about one system, one group and one place. Choose one concept to guide you.')
  if(/^(is|are|was|were|do|does|did|can|could|will|would|should|has|have|had|must|may)\b/.test(question))add('yesno','Try “How…” or “To what extent…” to invite more than yes or no.')
  if(/\bsuch as\b/.test(question))add('examples','Replace “such as” and the list with the one example you plan to investigate.')
  if(/\b(worldwide|all|society|everyone|globally|the world|everywhere|people in general|humanity|across the globe|healthcare in general)\b/.test(question)||question.split(/\s+/).length>42||(question.match(/\?/g)||[]).length>1)
    add('broad','Narrow the question. Which group, in which place, used which system?')
  if(question&&!/\b(20\d\d|launch\w*|incident|attack\w*|outage|breach\w*|rollout|roll-out|ruling|order|ban\w*|decision|report\w*|proposal|investigation|survey|pandemic|adopt\w*|pilot|review\w*|introduced|cancel\w*|chang\w* to|announc\w*|shutdown|leak\w*)\b/.test(question))
    add('event','Move from a topic to a news event. Name what happened and when.')
  if(question&&!/\b(power|systems?|identity|space|change|expression|ethics|values|ethical)\b/.test(question))
    add('concept','Try a concept lens like power, change or values and ethics. How does it shape the question?')
  if(/\b(kill\w*|die[sd]?|death\w*|dead|fatal\w*|destroy\w*|catastroph\w*|disaster|doomed|ruin\w*|wipe out|collapse\w*|always|never|inevitably)\b/i.test([question,d.judgement,d.later,d.impact].join(' ')))
    add('catastrophe','Check any extreme prediction in your trace or judgement. What harm does the source actually support?')
  if(!/\bif\b/i.test(d.judgement)||!/\bunless\b/i.test(d.judgement))add('condition','Name the condition that makes it worth it and the exception that would change your mind.')
  return rows
}
