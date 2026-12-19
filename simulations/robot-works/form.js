(() => {
  'use strict';
  const SEND_FORM={FORM:{url:'https://docs.google.com/forms/d/e/1FAIpQLSe5GjOdg2p5GBgWGUXrBibsxu6MzwF4mSQPq_-XTl82HuGL5A/viewform',entries:{before:'entry.846090048',builds:'entry.359153139',autonomy:'entry.1512357670',checks:'entry.219155851',inquiry:'entry.2105797109',system:'entry.824693187',case:'entry.1722862336',incident:'entry.662790247',judgement:'entry.1818250530',web:'entry.2008568492',after:'entry.1221455432'}}};
  const {before,checks,jobs,parts,optionNames,brief,roles,modes,run,road,inspect}=Works;
  const names=b=>[...b.sensors,b.cpu,b.drive,b.battery].map(id=>parts[id].name).join(', ');
  const split=b=>modes[b.auto].name+' · '+roles.map((role,i)=>role+' '+modes[b.auto].split[i]+'%').join(', ');
  function buildRecord(i,b){
    const r=run(i,b);
    return [names(b),b.options.map(k=>optionNames[k]).join(', '),b.route.length?'Route '+b.route.join('–'):'',
      '$'+r.info.cost+', '+r.info.weight+' kg, '+r.info.power+' W',r.result,
      i===2?r.recorded+' yard frames':i===3?r.effects.at(-1)[1]:''].filter(Boolean).join(' · ');
  }
  function incidentRecord(c){
    if(!c)return '';
    const log=road(c.build,18,true).log;
    return [c.mine?'Delivery test':'Default build',names(c.build),split(c.build),
      c.line<0?'No log line selected':'Reading '+(c.line+1)+' · '+Object.values(log[c.line]).slice(2).join(' / '),
      roles[c.role]||'No lead selected',c.decision].join('\n');
  }
  function formConfig(s){
    const records=fn=>s.jobs.map((j,i)=>j.last?jobs[i].name+' · '+fn(j,i):'').filter(Boolean).join('\n');
    const fields=[
      ['before','Before · '+before,()=>s.before],
      ['builds','Robot builds and results',()=>records((j,i)=>'Predicted “'+brief[i][3+j.predict]+'” · '+buildRecord(i,j.last))],
      ['autonomy','Autonomy and responsibility',()=>records(j=>split(j.last))],
      ['checks','Check answers',()=>s.answers.map((a,i)=>a<0?'':(i+1)+'. '+checks[i][1][a]+' ('+(a===checks[i][2]?'right':'wrong')+')').filter(Boolean).join('\n')],
      ['incident','Harbour Road decision',()=>incidentRecord(s.incident)],
      ['system','My system',()=>s.writing[0]&&jobs[s.focus].name+' · '+s.writing[0]],
      ['case','News case and URL',()=>[s.writing[1],s.url].filter(Boolean).join('\n')],
      ['inquiry','Inquiry question',()=>s.writing[2]],
      ['judgement','Conditional judgement',()=>s.writing[3]],
      ['web','Tracking service call',()=>s.web.step===5?'DNS record corrected in '+s.web.attempts+' tries. HTTPS → API → cloud → 200 OK. '+s.answers.slice(8).filter(a=>a>=0).length+'/4 answered.':s.web.step?'Stopped at '+['','DNS lookup','HTTPS','API','response'][s.web.step]:''],
      ['after','After · '+before,()=>s.after]
    ];
    return {lab:'Harbour Robot Works · Bellwater',form:SEND_FORM.FORM,fields:fields.map(([key,label,value])=>({key,label,value}))};
  }
  Object.assign(Works,{formConfig,names,split,buildRecord});
})();
