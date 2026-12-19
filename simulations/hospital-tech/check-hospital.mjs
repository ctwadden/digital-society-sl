import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {cards,people} from './catalogue.js'
import {act,blank,decode,quote,simulate,reactions,bought,steps} from './model.js'
import {rollout,audit} from './effects.js'
import {incident,events} from './events.js'
import {hints} from './coaching.js'
import {answers,copyText,formUrl,fields} from './form.js'
import {caseCard,notebook} from './notebook.js'

const check=(name,fn)=>{fn();console.log('PASS',name)}
const plans={
  reach:[['video','wearable'],['phone','captions'],['segments','backups','mfa'],['records','training','privacy']],
  wait:[['ai','nurse'],['records','portal','training'],['phishing','help'],['mental','privacy']],
  safety:[['mfa','backups','segments','phishing'],['privacy','training'],['review','help'],['nurse','captions']]
}
const trip=s=>assert.deepEqual(decode(JSON.stringify(s)),s)

function year(goal,plan){
  let s=act(blank(),'goal',goal)
  trip(s)
  for(const [i,ids] of plan.entries()){
    for(const id of ids){
      s=act(s,'toggle',id)
      trip(s)
    }
    assert.deepEqual(s.pick,ids)
    assert.ok(quote(s).ready)
    s=act(s,'run')
    assert.equal(s.phase,'watch')
    trip(s)
    assert.equal(act(s,'run'),s)
    s=act(s,'finish')
    trip(s)
    s=act(s,'event')
    trip(s)
    assert.equal(act(s,'respond',-1),s)
    s=act(s,'respond',i%2)
    trip(s)
    assert.equal(act(s,'respond',1),s)
    s=act(s,'next')
    trip(s)
  }
  assert.equal(s.phase,'board')
  return s
}

check('annual budget, minimum, maximum, duplicates, future reserve and replay protection',()=>{
  const s=act(blank(),'goal','wait')
  assert.equal(act(s,'run'),s)
  assert.equal(act({...s,pick:['ai']},'run').phase,'plan')
  assert.ok(!quote(s,['ai','ai']).allowed)
  assert.ok(!quote(s,['mfa','help','ai','nurse','phone']).allowed)
  assert.ok(!quote({...s,year:[{ids:['ai','video','records','wearable'],choice:0}]},['hub','portal','training']).allowed)
  const costly={...s,year:[{ids:['records','ai','video'],choice:0},{ids:['wearable','mental'],choice:0},{ids:['hub','portal'],choice:1}]}
  assert.ok(!quote(costly,['segments','help']).allowed)
  assert.ok(!quote(costly,['records']).allowed)
  assert.equal(act(s,'toggle','__proto__'),s)
  const queue=[s]
  let samples=0
  while(queue.length&&samples<300){
    let current=queue.shift()
    for(const id of Object.keys(cards)){
      const ids=[...current.pick,id]
      if(!quote(current,ids).allowed)continue
      const n=act(current,'toggle',id)
      if(ids.length>=2){
        const after=act(act(act(act(act(n,'run'),'finish'),'event'),'respond',0),'next')
        if(after.phase==='plan'){
          const free=Object.keys(cards).filter(k=>!bought(after).includes(k)).sort((a,b)=>cards[a].cost-cards[b].cost)
          assert.ok(quote(after,free.slice(0,2)).ready)
        }
        samples++
      }
      if(ids.length<4)queue.push(n)
    }
  }
  assert.ok(samples>=300)
})
check('18 initiatives, distinct intended and unexpected stakeholders, complete impact chains',()=>{
  assert.equal(Object.keys(cards).length,18)
  for(const id of Object.keys(cards)){
    for(const ids of [[id],Object.keys(cards)]){
      const rows=rollout(id,ids).effects
      assert.ok(new Set(rows.map(e=>e.person)).size>=2,id)
      assert.ok(rows.some(e=>e.side&&e.person!==rows[0].person),id)
      assert.ok(rows.every(e=>people[e.person]&&e.quote&&e.topic&&e.why&&e.later&&Math.abs(e.change)===1))
    }
  }
})
const plan=ids=>simulate([{ids,choice:null}]).rounds[0]
check('digital divide, phone and hub alternatives, captions, privacy, training and alert fatigue',()=>{
  const video=plan(['video'])
  assert.ok(video.stats.reach>video.before.reach)
  assert.equal(video.people.doucette.mood,-1)
  assert.equal(video.people.leo.mood,-1)
  for(const id of ['phone','hub'])assert.equal(plan(['video',id]).people.doucette.mood,1)
  assert.equal(plan(['video','captions']).people.leo.mood,1)
  assert.ok(plan(['mental','privacy']).stats.safety>plan(['mental']).stats.safety)
  assert.ok(plan(['wearable','training']).stats.stress<plan(['wearable']).stats.stress)
  assert.ok(plan(['wearable','training']).people.priya.rows.some(e=>e.topic==='Alerts'))
  assert.equal(reactions([]).leo.label,'Steady')
})
check('AI per 100 cases, false positives 6 → 3, false negatives 4 → 1 with nurse review',()=>{
  const a=plan(['ai']),b=plan(['ai','nurse'])
  assert.deepEqual([a.ai.fp,a.ai.fn,b.ai.fp,b.ai.fn],[6,4,3,1])
  for(const data of [a.ai,b.ai]){
    assert.equal(data.fp,data.groups[0][0]+data.groups[1][0])
    assert.equal(data.fn,data.groups[0][1]+data.groups[1][1])
    assert.ok(data.groups[1][1]>data.groups[0][1])
  }
  assert.ok(a.stats.wait<b.stats.wait)
  assert.deepEqual(simulate([{ids:['ai'],choice:0},{ids:['nurse'],choice:null}]).rounds[1].ai,audit(true))
})
check('ransomware impact depends on all four safeguards and shared record exposure',()=>{
  const damage=ids=>incident(2,ids,0).damage
  const security=['mfa','backups','segments','phishing']
  assert.equal(damage([]),13)
  for(const id of security)assert.ok(damage([id])<damage([]))
  assert.equal(damage(security),2)
  assert.equal(damage([...security,'records']),5)
  assert.ok(incident(2,security,0).delta.wait<incident(2,[],0).delta.wait)
})
const years={}
check('three contrasting full years, no tested plan dominates another',()=>{
  const results={}
  for(const [goal,plan] of Object.entries(plans)){
    years[goal]=year(goal,plan)
    const {stats,remaining}=simulate(years[goal].year)
    results[goal]=stats
    assert.ok(remaining>=0&&remaining<400)
    console.log(' ',goal,'spent $'+(400-remaining)*1000,JSON.stringify(stats))
  }
  for(const [a,x] of Object.entries(results))for(const [b,y] of Object.entries(results)){
    if(a===b)continue
    assert.ok(Object.keys(x).some(k=>['wait','stress'].includes(k)?x[k]>y[k]:x[k]<y[k]),a+' vs '+b)
  }
})
check('save/load in all phases, malformed, oversized, duplicate and incompatible saves',()=>{
  const s=years.reach
  for(const phase of steps){
    const state=act(s,'page',phase)
    state.draft.question='How does consent shape power?'
    trip(state)
    assert.ok(notebook(state,simulate(s.year)).includes('Board report'))
  }
  for(const raw of ['{','null','[]','x'.repeat(60001),JSON.stringify(blank()).slice(0,-3)])assert.equal(decode(raw),null)
  for(const patch of [{v:2},{phase:'watch'},{pick:['mfa']},{goal:'no'},{year:[]},{year:[...s.year,s.year[0]]},{year:[s.year[0],s.year[0],...s.year.slice(2)]},{draft:{...s.draft,url:'x'.repeat(2001)}},{draft:{...s.draft,initiative:'ai'}}])
    assert.equal(decode(JSON.stringify({...s,...patch})),null)
})
check('checklist cues for yes/no, examples, scope, topic, source, catastrophe and conditions',()=>{
  const d={...blank().draft,question:'Should everyone use tools such as AI?',judgement:'It will destroy healthcare.'}
  const flags=hints(d).map(h=>h.tag)
  for(const key of ['yesno','examples','broad','event','source','catastrophe','condition'])assert.ok(flags.includes(key),key)
  assert.deepEqual(hints({...d,source:'3',question:'How did the 2023 FTC order shift power over data for US BetterHelp users?',judgement:'Worth it if users control sharing, unless audits find gaps.'}),[])
  assert.ok(hints({...d,source:'own',url:'javascript:void(0)',headline:'Test'}).some(h=>h.tag==='source'))
})
check('seven-field Form, embedded and fallback links, URL limits, no identity field or live request',()=>{
  const s=years.reach
  s.name='UNUSED_TEST_VALUE'
  Object.assign(s.draft,{initiative:'video',person:'leo',how:'A & B',source:'0',question:'Question?',judgement:'Worth it if…'})
  const form={url:'https://docs.google.com/forms/d/e/demo/viewform',entries:Object.fromEntries(fields.map((k,i)=>[k,'entry.'+(i+100)]))}
  {const live=new URL(formUrl(s));assert.equal(live.searchParams.get('usp'),'pp_url');assert.equal([...live.searchParams.keys()].filter(k=>/^entry\.\d+$/.test(k)).length,7)}
  assert.equal(formUrl(s,false,{...form,entries:{}}),null)
  for(const embedded of [true,false]){
    const url=new URL(formUrl(s,embedded,form))
    assert.equal(url.searchParams.has('embedded'),embedded)
    assert.ok(!url.href.includes(s.name))
    for(const k of fields)assert.equal(url.searchParams.get(form.entries[k]),answers(s)[k])
  }
  assert.ok(copyText(s).includes(events[0].url))
  assert.ok(copyText(s).includes('Q4'))
  s.draft.question='↗'.repeat(1900)+'\ud800'
  const long=formUrl(s,true,form)
  assert.ok(long.length<=7500&&long.includes('trimmed'))
  assert.ok(copyText(s).includes(s.draft.question))
})
check('sources flagged, bundled r149, combined artwork below 2 MB',()=>{
  assert.equal(events.length,4)
  for(const e of events)assert.ok(caseCard(e).includes('data-verify href="'+e.url+'"'))
  assert.ok(readFileSync('../../connect-the-clinic/dist/3d/vendor/three.min.js','utf8').includes('"149"'))
  assert.ok(['bellwater','portraits'].reduce((n,k)=>n+statSync('art/'+k+'.webp').size,0)<2000000)
})
