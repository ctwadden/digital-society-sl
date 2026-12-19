import {calls,chosen} from './calls.js';
import {jobs,questions} from './work.js';

// These local word cues offer writing hints. They cannot assess an argument.
// Normalize only for matching. The receipt and clipboard keep the original text.
const words = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^a-z0-9]+/g,' ').trim();
const groups = [
  /\bpatients?\b/, /\b(customers?|guests?)\b/, /\b(staff|employees?|workers?|team)\b/,
  /\bfamil(?:y|ies)\b/, /\bclients?\b/, /\bowners?\b/, /\b(technicians?|lantern line)\b/
];
const clinic = [/\btheo\b/, /\bana\b/, /\bruiz\b/, /\bclinic\b/, /\bboard\b/, /\b(temps?|receptionists?)\b/];
const people = {
  1:clinic, 2:clinic, 3:clinic,
  4:[/\bnico\b/, /\b(mrs bell|mother|mum|mom|parents?)\b/, /\b(school|teachers?)\b/, /\b(isp|provider)\b/],
  5:[/\brosa\b/, /\bcafe\b/, /\b(isp|provider)\b/, /\b(company|vendor)\b/],
  6:[/\bpriya\b/, /\bjo\b/, /\b(studio|business)\b/, /\bdesigners?\b/]
};
const countPeople = (id,text) => [...groups,...people[id]].filter(re=>re.test(text)).length;
const risk = /\b(costs?|costly|risk\w*|loss\w*|los(?:e|es|ing|t)|downtime|pay(?:ing|s)?|paid|fees?|expensive|spend\w*|spent|bill\w*|delay\w*|slower|slow|fail\w*|outage\w*|wait\w*|miss\w*|waste\w*|reschedul\w*|harm\w*|worse|expos\w*|leak\w*|breach\w*|unsafe|less|more time|complain\w*|frustrat\w*|stress\w*|drop\w*|die[sd]?|can t|cannot|couldn t|unable|stops?|downside|drawback|danger\w*|scam\w*|inconvenien\w*)\b/;
const benefit = /\b(benefit\w*|gain\w*|sav(?:e|es|ed|ing|ings)|keep\w*|kept|protect\w*|avoid\w*|prevent\w*|help\w*|improv\w*|reduc\w*|recover\w*|safer?|safety|secure\w*|security|privacy|private|fast\w*|quick\w*|easy|easier|cheaper|cheap|free|afford\w*|fewer|convenien\w*|reliable|reliability|earn\w*|increase\w*|more sales|more time|better|independen\w*|freedom|allow\w*|enable\w*|advantage\w*|less time|without paying)\b/;
const link = /\b(because|so|but|however|although|which means)\b/;

// Each cue can pay once. Neither the chosen letter nor the authored story is input.
export function adviceBonus(id,text) {
  const t=words(text);
  return 10 * [countPeople(id,t)>0,risk.test(t),benefit.test(t),link.test(t)].filter(Boolean).length;
}
export function validAdviceText(text) {
  if(typeof text!=='string' || !words(text))return false;
  const sentences=text.trim().replace(/\b(Ms|Mrs|Mr|Dr)\./gi,'$1').split(/[.!?]+(?:\s+|$)/).filter(Boolean);
  return sentences.length<=3;
}

const devices={
  1:['server','client','computer','cable','workstation','protocol'],
  2:['server','computer','subnet','lan','ip','dhcp','tablet','wireless'],
  3:['server','tablet','ip address','uplink','login','permissions','privileges','authentication','wi fi'],
  4:['wan','lan','console','internet provider','mac','ethernet','gateway'],
  5:['wpa','wpa2','wpa3','guest wi fi','guest isolation','encryption','router','access point','dhcp','fixed address','ip address','till'],
  6:['server','nas','file server','printer','protocol','lan','mac address','fixed address','interoperability','reservation','smb']
};
function mechanism(id,t) {
  const terms=jobs[id-1].terms.split(', ').map(words);
  return [...terms,...devices[id]].some(term=>(' '+t+' ').includes(' '+term+' '));
}
const verb=/\b(is|are|was|were|be|been|has|have|had|will|would|could|should|can|may|might|must|do|does|did|get|gets|got|use[sd]?|go(?:es)?|went|run[sn]?|ran|make[sd]?|made|send[s]?|sent|let[s]?|took|take[sn]?|see[s]?|saw|give[s]?|gave|choose[s]?|chose|advise[sd]?|recommend[s]?|work[s]?|mean[s]?|meant|reach(?:es)?|open[s]?|allow[s]?|save[s]?|risk[s]?|cost[s]?|gain[s]?|help[s]?|protect[s]?|keep[s]?|kept|pay[s]?|paid|lose[s]?|lost|fail[s]?|show[s]?|travel[s]?|[a-z]{3,}(?:ed|ing))\b/;
const path=/\b(then|because|through|via|before|after|next|first|so|which means|(?:sent|sends?|travel\w*|forward\w*|from|connect\w*|went|pass\w*|return\w*|repl\w*)\b.*\b(?:to|back))\b/;
const test=/\b(tests?|tested|testing|showed|shows|passed|failed|blocked|opened|results?|verified|checked|confirmed|saw|proved)\b/;
const change=/\b(now|again|able|could|can|cannot|had to|no longer|instead|able to|faster|slower|easier|harder|back|resume\w*|chang\w*|stopp?\w*|start\w*|work\w*|access\w*|receiv\w*|open\w*|book\w*|wait\w*|reschedul\w*|call\w*|lost|sav\w*|miss\w*|delay\w*|charg\w*|print\w*|pa(?:id|y\w*)|connect\w*|reach\w*|join\w*|sleep\w*|slept|spen[dt]\w*|help\w*|saw|kept|left|finish\w*)\b/;
function refersToAdvice(id,receipt,t) {
  const choice=chosen(id,receipt);
  if(!choice)return false;
  const letter=receipt.advice.option.toLowerCase();
  const explicit=/\b(?:option|choice|chose|picked|recommended) ([abc])\b/.exec(t);
  return explicit ? explicit[1]===letter : t.includes(words(choice.label)) || choice.cue.test(t);
}

export function checklist(id,receipt,index,answer) {
  const t=words(answer);
  const prose=t.split(' ').length>=12 && verb.test(t);
  const item=(match,met,nudge)=>({met:prose && match,label:prose && match?met:nudge});
  let items;
  if(index===0)items=[
    item(mechanism(id,t),'Device or mechanism named','Name the device or mechanism that mattered.'),
    item(path.test(t)||/→|->/.test(answer),'Step or path described','Trace a step. What happened next?'),
    item(test.test(t),'Test evidence mentioned','What did a test show?')
  ];
  if(index===1){
    const count=countPeople(id,t);
    items=[
      item(count>0,'Person or group named','Who depended on the fix?'),
      item(change.test(t),'Change to daily life described','How did their day or work change?'),
      item(count>1,'Another stakeholder named','Who else felt the change?')
    ];
  }
  if(index===2)items=[
    item(benefit.test(t),'Benefit named','What did someone gain?'),
    item(risk.test(t),'Cost or risk named','What could someone lose?'),
    item(link.test(t),'Trade-off linked','Connect the ideas with “but” or “so”.'),
    item(refersToAdvice(id,receipt,t),'Your advice mentioned',receipt.advice?'Refer to your choice by letter or describe it.':'Take the optional call to reflect on your advice.')
  ];
  return {items,expand:!!t&&!prose};
}

export function copyText(id,receipt,answers) {
  const choice=chosen(id,receipt);
  const sections=questions[id].map(([question],i)=>question+'\n'+answers[i]);
  if(choice)sections.push(
    'Client advice · '+calls[id].caller+'\n'+calls[id].question+'\n'+receipt.advice.option+'. '+choice.label+'\n'+receipt.advice.text,
    'Two weeks later…\n'+choice.story+'\n'+choice.impacts.map(([,who,effect])=>who+' — '+effect).join('\n')+
      '\nAnother option would have '+choice.alternative+'\n'+calls[id].caller+' — “'+choice.reaction+'”'
  );
  return sections.join('\n\n');
}
