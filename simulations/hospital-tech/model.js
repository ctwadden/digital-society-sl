import {cards,people,goals} from './catalogue.js'
import {rollout,audit} from './effects.js'
import {incident} from './events.js'
export const key='ibds.hospital-tech.v1'
export const start={wait:52,reach:42,safety:62,stress:55,access:46}
export const labels={wait:'Wait time',reach:'Rural reach',safety:'Data safety',stress:'Staff stress',access:'Accessibility'}
export const unit=k=>k==='wait'?' min':k==='reach'?'%':'/100'
export const steps=['board','explore','investigate','reflect']
export const quarters=['Jan – Mar','Apr – Jun','Jul – Sep','Oct – Dec']
export const money=n=>'$'+(n*1000).toLocaleString('en-CA')
export const cost=ids=>ids.reduce((n,id)=>n+cards[id].cost,0)
export const bought=s=>s.year.flatMap(q=>q.ids)
export const blank=()=>({v:1,goal:'',phase:'intro',year:[],pick:[],draft:{
  initiative:'',person:'',how:'',impact:'',later:'',source:'',headline:'',url:'',
  system:'',who:'',evidence:'',uncertain:'',question:'',judgement:''
}})
const validIds=ids=>Array.isArray(ids)&&ids.length<=4&&ids.every(id=>typeof id==='string'&&Object.hasOwn(cards,id))
export function quote(s,ids=s.pick){
  const used=bought(s), all=[...used,...ids]
  if(!validIds(ids)||new Set(all).size!==all.length||s.year.length>=4)return {allowed:false,reason:'Choose up to four new initiatives.'}
  const needed=Math.max(0,2-ids.length)+(3-s.year.length)*2
  const available=Object.keys(cards).filter(k=>!all.includes(k)).sort((a,b)=>cards[a].cost-cards[b].cost)
  const reserve=cost(available.slice(0,needed))
  const left=400-cost(all)
  const allowed=left>=reserve && available.length>=needed
  return {allowed,left,reserve,ready:allowed && ids.length>=2,reason:allowed?'':left<0?'Over the annual budget.':'Keep '+money(reserve)+' for the remaining required choices.'}
}
function add(stats,delta){
  for(const [k,n] of Object.entries(delta))stats[k]=Math.max(0,Math.min(100,stats[k]+n))
}
export function reactions(effects){
  return Object.fromEntries(Object.keys(people).map(p=>{
    const rows=effects.filter(e=>e.person===p)
    const net=rows.reduce((n,e)=>n+e.change,0)
    return [p,{rows,net,mood:Math.sign(net),label:net>0?'Gain':net<0?'Burden':rows.length?'Mixed':'Steady'}]
  }))
}
export function simulate(year){
  let stats={...start}
  const all=[]
  const rounds=year.map(({ids,choice},q)=>{
    const before={...stats}
    all.push(...ids)
    const effects=[]
    for(const id of ids){
      const r=rollout(id,all)
      effects.push(...r.effects)
      add(stats,cards[id].delta)
      add(stats,r.delta)
    }
    const planStats={...stats}
    const event=choice===null?null:incident(q,all,choice)
    if(event)add(stats,event.delta)
    const combined=effects.concat(event?.effects||[])
    const ai=ids.includes('ai')||(ids.includes('nurse')&&all.includes('ai'))?audit(all.includes('nurse')):null
    return {ids,before,planStats,stats:{...stats},effects,ai,event,combined,people:reactions(combined)}
  })
  const map=reactions(rounds.flatMap(r=>r.combined))
  const rank=Object.keys(people).sort((a,b)=>map[b].net-map[a].net)
  return {rounds,stats,remaining:400-cost(all),map,most:rank[0],least:rank.at(-1)}
}
// Persist decisions only. Derived figures, text and balance are rebuilt on every load.
export function act(s,action,value){
  const next={...s}
  switch(action){
    case 'goal':
      if(s.phase!=='intro'||!Object.hasOwn(goals,value))return s
      next.goal=value
      next.phase='plan'
      break
    case 'toggle':
      if(s.phase!=='plan')return s
      next.pick=s.pick.includes(value)?s.pick.filter(k=>k!==value):[...s.pick,value]
      if(!quote(s,next.pick).allowed)return s
      break
    case 'run':
      if(s.phase!=='plan'||!quote(s).ready)return s
      next.year=[...s.year,{ids:s.pick,choice:null}]
      next.pick=[]
      next.phase='watch'
      break
    case 'finish':
      if(s.phase!=='watch')return s
      next.phase='ripple'
      break
    case 'event':
      if(s.phase!=='ripple')return s
      next.phase='event'
      break
    case 'respond':
      if(s.phase!=='event'||![0,1].includes(value))return s
      next.year=[...s.year.slice(0,-1),{...s.year.at(-1),choice:value}]
      next.phase='after'
      break
    case 'next':
      if(s.phase!=='after')return s
      next.phase=s.year.length===4?'board':'plan'
      break
    case 'page':
      if(!steps.includes(s.phase)||!steps.includes(value))return s
      next.phase=value
      break
    default:return s
  }
  return next
}
export function decode(raw){
  try{
    if(typeof raw!=='string'||raw.length>60000)return null
    const x=JSON.parse(raw)
    let s=blank()
    if(x.v!==1||!Array.isArray(x.year)||x.year.length>4||!validIds(x.pick))return null
    if(x.goal!==''){
      if(typeof x.goal!=='string'||!Object.hasOwn(goals,x.goal))return null
      s=act(s,'goal',x.goal)
    }
    for(const [i,row] of x.year.entries()){
      if(!validIds(row.ids)||s.phase!=='plan'||!quote(s,row.ids).ready)return null
      s=act({...s,pick:row.ids},'run')
      if(row.choice===null){
        if(i!==x.year.length-1||!['watch','ripple','event'].includes(x.phase))return null
        s.phase=x.phase
      }else{
        if(![0,1].includes(row.choice))return null
        s=act({...s,phase:'event'},'respond',row.choice)
        if(i!==x.year.length-1||x.phase!=='after')s=act(s,'next')
      }
    }
    if(s.phase==='board')s=act(s,'page',x.phase)
    if(x.phase!==s.phase||x.pick.length&&(s.phase!=='plan'||!quote(s,x.pick).allowed))return null
    for(const k of Object.keys(s.draft)){
      if(typeof x.draft[k]!=='string'||x.draft[k].length>2000)return null
      s.draft[k]=x.draft[k]
    }
    const d=s.draft
    if(d.initiative&&!bought(s).includes(d.initiative)||d.person&&!Object.hasOwn(people,d.person)||!['','own','0','1','2','3'].includes(d.source))return null
    s.pick=x.pick
    return s
  }catch{return null}
}
