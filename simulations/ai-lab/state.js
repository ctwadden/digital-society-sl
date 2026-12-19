(() => {
  'use strict';
  const {initialWeights,policies,missions,rewards,validUrl} = Lab;
  const key='ibds.ai-lab.v1';
  function fresh() {
    return {
      version:1,screen:'entry',mission:0,phase:Array(5).fill(0),predictions:Array(5).fill(-1),
      answers:Array(10).fill(-1),before:'',after:'',asked:[],guess:-1,opened:false,rules:[],visitor:false,
      labels:[],trained:false,broaden:false,memory:false,triedMemory:false,
      k:3,clustered:false,names:Array(5).fill(''),meaning:-1,
      settings:rewards.map(r=>r[1]),trainedRoute:false,shortcut:false,safe:false,
      weights:[...initialWeights],moved:false,choices:policies.map(()=>0),policySeen:false,
      inquiry:0,drafts:Array(4).fill(''),url:''
    };
  }
  const done=(s,i)=>ready(s,i) && s.answers[2*i]>=0 && s.answers[2*i+1]>=0;
  const completed=s=>missions.filter((_,i)=>done(s,i)).length;
  const written=s=>s.drafts.every(d=>d.trim()) && validUrl(s.url);
  const ready=(s,i)=>[
    s.visitor, s.broaden && s.triedMemory && !s.memory,
    s.clustered && s.names.slice(0,s.k).every(v=>v.trim()) && s.meaning>=0,
    s.trainedRoute && s.shortcut && s.safe, s.moved
  ][i];
  const int=(x,lo,hi)=>Number.isInteger(x) && x>=lo && x<=hi;
  const list=(a,n,valid)=>Array.isArray(a) && a.length===n && a.every(valid);
  const ids=(a,n,m)=>Array.isArray(a) && a.length<=n && new Set(a).size===a.length && a.every(x=>int(x,0,m));
  const str=(v,n)=>typeof v==='string' && v.length<=n;
  function valid(s) {
    const base=fresh();
    if (!s || Object.keys(s).length!==Object.keys(base).length ||
      !Object.keys(base).every(k=>Object.hasOwn(s,k) && typeof s[k]===typeof base[k])) return false;
    if (!(s.version===1 && ['entry','hub','mission','policy','inquiry','send'].includes(s.screen) &&
      str(s.before,420) && str(s.after,420) && (s.screen==='entry'||s.before.trim()) &&
      int(s.mission,0,4) && list(s.phase,5,n=>int(n,0,3)) &&
      list(s.predictions,5,(n,i)=>int(n,-1,missions[i][4].length-2) && (!s.phase[i]||n>=0)) &&
      list(s.answers,10,n=>int(n,-1,1)) &&
      ids(s.asked,3,2) && int(s.guess,-1,1) && (s.guess===-1 || s.asked.length>=2) &&
      (!s.opened || s.guess>=0) && ids(s.rules,3,4) && (!s.rules.length||s.opened) && (!s.visitor||s.rules.length===3) &&
      Array.isArray(s.labels) && s.labels.length<=20 && s.labels.every(x=>int(x,0,2)) &&
      (!s.trained||s.labels.length===20) && (!(s.broaden||s.memory||s.triedMemory)||s.trained) &&
      int(s.k,2,5) && list(s.names,5,n=>str(n,48)) && int(s.meaning,-1,1) &&
      list(s.settings,4,(v,i)=>int(v,rewards[i][2],rewards[i][3])) &&
      list(s.weights,3,v=>Number.isFinite(v)&&v>=-3&&v<=3) && list(s.choices,3,v=>int(v,0,1)) &&
      int(s.inquiry,0,3) && str(s.url,1200) && list(s.drafts,4,d=>str(d,1800)))) return false;
    if (s.phase.some((p,i)=>p>1&&!ready(s,i) || (p===0 && s.answers.slice(i*2,i*2+2).some(v=>v>=0)))) return false;
    if (['policy','inquiry','send'].includes(s.screen) && completed(s)!==5) return false;
    if (['inquiry','send'].includes(s.screen) && !s.policySeen) return false;
    return s.screen!=='send' || written(s);
  }
  function decode(raw) {
    if (typeof raw!=='string' || raw.length>120000) return null;
    try { const s=JSON.parse(raw); return valid(s)?s:null; } catch { return null; }
  }
  function load(storage) {
    try {
      const raw=storage.getItem(key);
      if (raw===null) return {state:fresh(),status:'new'};
      const state=decode(raw);
      return {state:state||fresh(),status:state?'saved':'damaged'};
    } catch {return {state:fresh(),status:'unavailable'};}
  }
  function save(storage,s) {
    try {
      if(!valid(s)) return false;
      storage.setItem(key, JSON.stringify(s));
      return true;
    } catch {return false;}
  }
  Object.assign(Lab,{key,fresh,done,completed,ready,written,decode,load,save});
})();
