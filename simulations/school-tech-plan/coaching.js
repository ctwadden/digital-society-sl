import {events} from './content.js';
export function linkOK(value){
  try {const u=new URL(value);return /^https?:$/.test(u.protocol)&&u.hostname.includes('.')&&!u.username&&!u.password;}catch{return false;}
}
export function source(w){
  if(w.case==='own')return {name:w.news||'',url:w.url||''};
  return events.find((e,i)=>String(i)===w.case)||{name:'',url:''};
}
const contains=(s,k)=>!!k?.trim()&&s.toLowerCase().includes(k.trim().toLowerCase());
const distinct=(a,b)=>a?.trim()&&b?.trim()&&a.trim().toLowerCase()!==b.trim().toLowerCase();
// Word cues suggest a second look. They never count towards an assessment.
export function pitchChecks(w){
  const text=['claim','fact','cite','affected','other','impact','future','cost','judgement'].map(k=>w[k]||'').join(' ');
  const c=source(w);
  return [
    [contains(text,w.app)||/\b(lms|chatgpt|wi-?fi|chromebooks?|hotspots?|monitoring software|google classroom|kahoot)\b/i.test(text),'Name the digital system in your pitch.'],
    [/\b(term|school|bellwater|class|grade|homework|home|district|lesson)\b/i.test(text),'Show where or when the plan matters.'],
    [w.fact?.trim()&&/\d/.test(w.fact)&&c.name.trim()&&linkOK(c.url)&&w.cite?.trim(),'Pair a number from your year with a sourced real case.'],
    [distinct(w.affected,w.other),'Describe two different stakeholders.'],
    [w.impact?.trim()&&w.future?.trim(),'Separate an immediate impact from a possible later implication.'],
    [w.cost?.trim()&&/\b(but|while|cost|risk|less|more|yet|lose|however|instead|although|at the expense)\b/i.test(w.cost),'Weigh a benefit against what someone gives up.'],
    [/\b(if|unless|provided|as long as|only when)\b/i.test(w.judgement),'State when your judgement would change.']
  ];
}
export function focusChecks(w){
  const q=(w.question||'').trim();
  const event=w.event||'';
  return [
    [!!q&&q.endsWith('?')&&!/^(can|could|will|would|does|do|did|is|are|has|have|should|was|were|may|might|must)\b/i.test(q),'Avoid a yes/no question. Try “How…” or “To what extent…”.'],
    [!!q&&!/\bsuch\s+as\b/i.test(q),'Cut “such as” and name one system.'],
    [contains(q,w.system),'Name the system in the question.'],
    [contains(q,w.group)&&contains(q,w.place)&&distinct(w.group,w.place),'Narrow the question to one group in one place.'],
    [/\b(ban\w*|adopt\w*|launch\w*|lifted|remov\w*|clos\w*|roll\w*|brea\w*|leak\w*|chang\w*|announc\w*|block\w*|restrict\w*|voted|start\w*|introduc\w*|trial\w*|suspend\w*|report\w*|releas\w*|reopen\w*|approv\w*|pilot\w*|revers\w*|switch\w*|decid\w*|requir\w*|publish\w*)\b/i.test(event)&&/\b(19|20)\d\d\b/.test(event)&&linkOK(w.eventUrl),'A topic needs a news event. Say what happened, when and link the story.'],
    [w.concept&&q,'Choose one concept and use its idea to frame your question.']
  ];
}
