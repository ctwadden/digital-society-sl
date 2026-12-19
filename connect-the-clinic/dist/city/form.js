import {chosen} from './calls.js';
import {checks,decode,reviewedPrediction,saveKey} from '../street/rules.js';
import {visits} from '../street/jobs.js';

// To change Forms, replace the responder URL and all eight entry keys below
// with the ones from the new Form's prefilled link. Keep the same field names.
const form={
  url:'https://docs.google.com/forms/d/e/1FAIpQLScmedXYcspQt4dv7wKFS5Euuny9Y-5mXeBFBkV7bJKzXdD64A/viewform',
  entries:{
    job:'entry.846090048', how:'entry.359153139', who:'entry.1512357670', trade:'entry.219155851',
    option:'entry.2105797109', advice:'entry.824693187', impact:'entry.1722862336', prediction:'entry.662790247'
  }
};
const missing='Not answered in the game', noCall='No client call taken';
const answered=value=>typeof value==='string' && value.trim()?value:missing;

function prediction(receipt,id){
  if(id<=3)return 'Not recorded in the clinic';
  // The city stores a review flag, not the prediction. Match the paid run
  // by time and results, never the practice slot or an unrelated later visit.
  if(receipt.result?.visitId!==id || !visits[id])return missing;
  try{
    const raw=globalThis.localStorage.getItem(saveKey(id));
    if(!reviewedPrediction({getItem:()=>raw},receipt.result))return missing;
    const run=decode(id,raw);
    const away=checks(run).find(row=>row.id==='away');
    return [visits[id].question,'I predicted “'+run.prediction+'”.',visits[id].outcome,away?.detail]
      .filter(Boolean).join('\n');
  }catch{return missing;}
}

// Only finished answers and the public job description belong in a prefill.
export function formFields(receipt,job){
  const key=form.entries, choice=chosen(job.id,receipt), answers=receipt.submitted??[];
  return {
    [key.job]:`Job ${job.id} · ${job.title} · ${job.client}`,
    [key.how]:answered(answers[0]),
    [key.who]:answered(answers[1]),
    [key.trade]:answered(answers[2]),
    [key.option]:choice?.label??noCall,
    [key.advice]:choice?answered(receipt.advice.text):noCall,
    [key.impact]:choice?[choice.story,...choice.impacts.map(([,who,effect])=>who+' — '+effect)].join('\n'):noCall,
    [key.prediction]:prediction(receipt,job.id)
  };
}

const embed='&embedded=true', trimmed=encodeURIComponent('…(trimmed)');
export function formUrl(receipt,job,{embedded=false}={}){
  const base=form.url+'?usp=pp_url';
  const fields=Object.entries(formFields(receipt,job)).map(([key,value])=>{
    // A pasted lone surrogate must not prevent the other answers from opening.
    const text=value.replace(/[\uD800-\uDFFF]/gu,'\uFFFD');
    return {prefix:'&'+key+'=',text,encoded:encodeURIComponent(text)};
  });
  // Reserve room for every key and the iframe flag in both versions. Fit short
  // fields first and share the remaining encoded space among longer answers.
  let left=7500-base.length-embed.length-fields.reduce((n,f)=>n+f.prefix.length,0);
  const shortest=[...fields].sort((a,b)=>a.encoded.length-b.encoded.length);
  shortest.forEach((field,i)=>{
    const limit=Math.floor(left/(fields.length-i));
    if(field.encoded.length>limit){
      let prefix='';
      for(const char of field.text){
        const part=encodeURIComponent(char);
        if(prefix.length+part.length+trimmed.length>limit)break;
        prefix+=part;
      }
      field.encoded=prefix+trimmed;
    }
    left-=field.encoded.length;
  });
  return base+fields.map(f=>f.prefix+f.encoded).join('')+(embedded?embed:'');
}
