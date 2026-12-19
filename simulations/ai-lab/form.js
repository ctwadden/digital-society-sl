// Responder configuration stays off until a teacher supplies a prefilled link.
// Replace FORM: null with FORM: {url:'https://docs.google.com/forms/d/e/FORM_ID/viewform',
// entries:{before:'entry.BEFORE',results:'entry.RESULTS',checks:'entry.CHECKS',
// policy:'entry.POLICY',system:'entry.SYSTEM',news:'entry.NEWS',question:'entry.QUESTION',
// judgement:'entry.JUDGEMENT',after:'entry.AFTER'}}. Replace all nine IDs with digits.
// There is no identity field. Only the fields below can enter a prefill.
(() => {
  'use strict';
  const config={FORM: {url:'https://docs.google.com/forms/d/e/1FAIpQLSdzoavL3Woc3QxI6yOtF8u8KNtjr1AqYeTn05QCei4JY9_hpw/viewform',entries:{before:'entry.846090048',results:'entry.359153139',checks:'entry.1512357670',policy:'entry.219155851',question:'entry.2105797109',system:'entry.824693187',news:'entry.1722862336',judgement:'entry.662790247',after:'entry.1818250530'}}};
  const {beforeQuestion,policies,rewards,checks,fit,learn,network,missions} = Lab;
  const fields={
    before:'Before · '+beforeQuestion,results:'Mission results',checks:'Quick checks',
    policy:'Hiring at the Harbour',system:'How the hiring system works',news:'News case and source URL',
    question:'Inquiry question',judgement:'Conditional judgement',after:'After · '+beforeQuestion
  };
  const pct=n=>Math.round(n*1000)/10+'%';
  function formFields(s) {
    const results=[];
    if (s.guess>=0) results.push('Guessed helper '+('AB'[s.guess])+' was the program.');
    if (s.trained) results.push('Test accuracy before: '+pct(fit(s.labels,false,false).accuracy)+
      (s.broaden?' · after: '+pct(fit(s.labels,true,false).accuracy):' · no retest yet'));
    if (s.clustered) results.push('k = '+s.k+' · '+s.names.slice(0,s.k).join(', ')+
      (s.meaning<0?'':' · '+['Useful for planning','Need other evidence'][s.meaning]));
    if (s.trainedRoute) {
      const end=learn(s.settings).at(-1);
      results.push(rewards.map(([label],i)=>label+' '+s.settings[i]).join(', ')+
        ' · '+(end.arrived?'delivered':'incomplete')+' · park tiles '+end.crossings);
    }
    if (s.moved) results.push('Apple weights '+s.weights.join(', ')+' · ripe score '+pct(network(s.weights).output));
    return {
      before:s.before,results:results.join('\n'),
      checks:checks.map(([prompt,a,b,right],i)=> (i+1)+'. '+prompt+' '+(s.answers[i]<0?'Unanswered':
        [a,b][s.answers[i]]+' ('+(s.answers[i]===right?'right':'wrong')+')')).join('\n'),
      policy:s.policySeen?policies.map(([label,options],i)=>label+' — '+options[s.choices[i]]).join('\n'):'',
      system:s.drafts[0],news:s.drafts[1]+'\n'+s.url,question:s.drafts[2],judgement:s.drafts[3],after:s.after
    };
  }
  function copyText(s) {
    const values=formFields(s);
    return 'IB Digital Society SL · Bellwater AI Lab\n\n'+Object.entries(fields).map(([key,label],i)=>
      (i+1)+'. '+label+'\n'+(values[key].trim()?values[key]:'Unanswered')).join('\n\n')+
      '\n\nPredictions\n'+missions.map(([title,,,,options],i)=>title+' — '+(options[s.predictions[i]+1] && s.predictions[i]>=0?options[s.predictions[i]+1]:'Unanswered')).join('\n');
  }
  function formUrl(s,form=config.FORM) {
    if (!form || !/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform$/.test(form.url)) return null;
    const url=new URL(form.url);
    url.searchParams.set('usp','pp_url');
    for(const [key,value] of Object.entries(formFields(s))) {
      const id=form.entries?.[key];
      if(!/^entry\.\d+$/.test(id) || url.searchParams.has(id)) return null;
      url.searchParams.set(id,value);
    }
    // Preserve the complete response through Copy if it would not fit.
    return url.href.length<=7500?url.href:null;
  }
  Object.assign(Lab,{config,fields,pct,formFields,copyText,formUrl});
})();
