(() => {
  'use strict';
  const {jobs,starter,validBuild,inspect,checks,typo,host}=Works;
  const key='ibds.robot-works.v1';
  const screens=['hub','job','incident','web','write','send'];
  function fresh(){
    return {version:1,screen:'hub',job:0,before:'',after:'',url:'',writing:['','','',''],focus:0,
      jobs:jobs.map((_,i)=>({phase:0,predict:-1,build:starter(i),last:null,prior:null})),
      answers:checks.map(()=>-1),incident:null, web:{step:0,record:typo,attempts:0}};
  }
  const integer=(v,low,high)=>Number.isInteger(v)&&v>=low&&v<=high;
  const draft=v=>typeof v==='string'&&v.length<=1600;
  const tested=(i,b)=>validBuild(i,b)&&!inspect(i,b).issues.length;
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function valid(s){
    if(!s||s.version!==1||!screens.includes(s.screen)||!integer(s.job,0,3)||!integer(s.focus,0,3))return false;
    if(!Array.isArray(s.writing)||s.writing.length!==4||![s.before,s.after,s.url,...s.writing].every(draft))return false;
    if(!Array.isArray(s.answers)||s.answers.length!==checks.length||!s.answers.every(a=>integer(a,-1,2)))return false;
    if(!Array.isArray(s.jobs)||s.jobs.length!==4||!s.jobs.every((j,i)=>j&&integer(j.phase,0,4)&&integer(j.predict,-1,2)&&
      validBuild(i,j.build)&&(j.last===null||tested(i,j.last))&&(j.prior===null||j.last&&tested(i,j.prior))&&
      (!j.phase||j.predict>=0)&&(j.phase<2||j.last&&equal(j.last,j.build))&&
      (j.last||s.answers.slice(i*2,i*2+2).every(a=>a===-1))))return false;
    const c=s.incident,w=s.web;
    if(c!==null&&!(c&&tested(0,c.build)&&typeof c.mine==='boolean'&&integer(c.role,-1,3)&&integer(c.line,-1,3)&&draft(c.decision)))return false;
    if(s.screen==='incident'&&!c)return false;
    return !!w&&integer(w.step,0,5)&&integer(w.attempts,0,999)&&typeof w.record==='string'&&w.record.length<=100&&
      (w.step<2||w.attempts>0&&w.record.trim().toLowerCase()===host)&&(w.step===5||s.answers.slice(8).every(a=>a===-1));
  }
  function load(storage){
    let raw;
    try{raw=storage.getItem(key);}catch{return {state:fresh(),status:'unavailable'};}
    if(raw===null)return {state:fresh(),status:'new'};
    try{
      if(raw.length<=64000){
        const state=JSON.parse(raw);
        if(valid(state))return {state,status:'saved'};
      }
    }catch{/* Quarantine damaged saves until a confirmed restart. */}
    return {state:fresh(),status:'damaged'};
  }
  function save(storage,s){
    try{if(!valid(s))return false;storage.setItem(key,JSON.stringify(s));return true;}catch{return false;}
  }
  function test(s,i){
    const j=s.jobs[i];
    if(j.predict<0||!tested(i,j.build))return false;
    if(!equal(j.build,j.last)){
      j.prior=j.last;
      j.last=structuredClone(j.build);
    }
    j.phase=2;
    return true;
  }
  function openIncident(s){
    const last=s.jobs[0].last;
    s.incident={build:structuredClone(last||starter(0)),mine:!!last,role:-1,line:-1,decision:''};
  }
  const done=(s,i)=>!!s.jobs[i].last&&s.answers.slice(i*2,i*2+2).every(x=>x>=0);
  // The exam question is about a change the student made, so one rebuild and retest comes first.
  const retested=s=>s.jobs.some(j=>!!j.prior);
  Object.assign(Works,{retested,key,fresh,load,save,test,done,openIncident,equal});
})();
