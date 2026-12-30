// Run with node journey/check-journey.mjs. Fixtures are local, fictional and offline.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sep} from 'node:path';
import './data.js';
import {plan,activeTerm,finalIA,classDay,plusDays,readSave,save,fresh,SAVE_KEY,
  schedule,answer,dueChecks,finished,nextStop} from './stops.js';
import {bank,prompts} from './practice.js';
import {enableRobots,readGames,career} from './progress.js';
import {fresh as newPlan} from '../simulations/school-tech-plan/school.js';
import {blank as newHospital} from '../simulations/hospital-tech/model.js';
import {newSession} from '../simulations/floor-shift/model.mjs';

const data=globalThis.JOURNEY_DATA;
if (data.robotReader) await enableRobots();
const base=new URL('./',import.meta.url);
const root=realpathSync(fileURLToPath(new URL('../',base)))+sep;
const read=f=>readFileSync(new URL(f,base),'utf8');
const json=f=>JSON.parse(read('../'+f));
const config=json('course-release.json');
const gameList=json('course-home/games.json').games;
const all=d=>Object.values(d.routes).flatMap(r=>r.stops);
const date='2027-01-12';
const iso=date+'T12:00:00.000Z';

// Use the real builder with in-memory switches. No writing to the course switchboard.
export function compile(flags) {
  return JSON.parse(execFileSync('python3',['-B','-c',
    'import build_data as b, json, sys; print(json.dumps(b.build(json.load(sys.stdin))))'],
    {cwd:base,input:JSON.stringify(flags),encoding:'utf8'}));
}
export function released() {
  const c=structuredClone(config);
  for (const row of [...c.sections,...c.games,...(c.journey||[])]) row.visible=true;
  return c;
}

export function fixtures() {
  const school={...newPlan(),goal:1,phase:'report',terms:[['wifi','video','regular'],['hot','flex'],['captions','regular'],['block']].map((ids,i)=>
    ({choice:i%2,picks:ids.map(id=>({id,tag:'A',reason:'Example',remix:false}))}))};
  const hospital={...newHospital(),goal:'reach',phase:'board',year:[
    ['video','wearable'],['phone','captions'],['segments','backups','mfa'],['records','training','privacy']
  ].map((ids,i)=>({ids,choice:i%2}))};
  const ai={...Lab.fresh(),screen:'hub',before:'Practice',predictions:Array(5).fill(0),phase:Array(5).fill(3),
    asked:[0,1],guess:0,opened:true,rules:[0,1,2],visitor:true,trained:true,broaden:true,triedMemory:true,
    labels:Lab.downtown.map(d=>d[5]),clustered:true,names:['Print','Digital','Mixed','',''],meaning:0,
    trainedRoute:true,shortcut:true,safe:true,moved:true,answers:Array(10).fill(0)};
  const city={owned:[],paid:{}};
  for(let n=1;n<=6;n++) city.paid[n]={result:{visitId:n,checksMet:3,checksTotal:3,cablesUsed:2,
    failedTests:0,randomChanges:0,observedBeforeFix:n!==4,completedAt:iso},draft:['','',''],
    submitted:['One','Two','Three'],...(n<=3?{sentToForm:iso}:{})};
  const saves={
    'ibds.school-tech-plan.v1':school,'ibds.hospital-tech.v1':hospital,'ibds.ai-lab.v1':ai,
    'lanternline.city.v1':city,'floor-shift:computer-advisor:advisor-0.1':{...newSession('example',iso),screen:'learn'},
    'd2i-progress-v2':{stage:8,finished:[0,1,2,3,4,5,6,7,8],transportRuns:['TCP','UDP']},
    'riverbend.clinic.opening.v1.snapshot':{format:'riverbend-save-envelope-v1',state:{revision:1,field:{client:{settlement:{completedAt:iso}}}}},
    'packetRun.best.v1':{boss:{score:120,stars:2}},'pr-lesson-networks-done':1,'hr-lesson-done':1,
    'ds-city-tour-v1':{q:{},stops:Object.fromEntries(Array.from({length:15},(_,i)=>['s'+i,{done:true}]))},
    'ds-case-run-v1':{q:{},cases:Object.fromEntries(Array.from({length:10},(_,i)=>['c'+i,{done:true}]))},
    'ds-gazette-v1':{q:{},ed:{market:{done:true},chatbot:{done:true},doorbell:{done:true}}}
  };
  for (let i=1;i<=3;i++) saves['lanternline.3d.completed.visit'+i+'.v1']=1;
  if (data.robotReader) {
    const robot=Works.fresh();
    robot.jobs.forEach((job,i)=>{job.predict=0;Works.test(robot,i);job.phase=4;});
    robot.answers.fill(0,0,8); // Four job pairs. The later web call has not been attempted.
    saves['ibds.robot-works.v1']=robot;
  }
  return saves;
}
const tests=[];
const check=(name,fn)=>tests.push([name,fn]);
function checkManifest() {
  const open=compile(released());
  const stops=all(open);
  check('Deterministic manifest, all 16 canonical sprints and unique usable route IDs',()=>{
    assert.deepEqual(compile(config),data);
    const source=json('course-home/sprints.json').sprints;
    assert.equal(open.course.length,16);
    open.course.forEach(({id,title,routes},i)=>{
      assert.equal(id,source[i].id);
      assert.equal(title,source[i].title);
      for(const key of routes) assert(open.routes[key].stops.length);
    });
    assert.equal(new Set(stops.map(s=>s.id)).size,stops.length);
    assert.equal(open.routes.health.sprint,null);
    assert.equal(open.routes.education.sprint,4);
    assert.equal(open.routes.ai.sprint,5);
    assert.deepEqual(open.routes.ai.stops.filter(s=>s.mission).map(s=>s.mission),[1,2,3,4,5]);
    assert.deepEqual(open.routes.ai.stops.map(s=>s.id),['ai-mission-1','ai-mission-2','ai-mission-3','ai-learn','ai-mission-4','ai-mission-5','ai-check','ai-write']);
    assert.deepEqual(open.routes.education.stops.map(s=>s.type),['Learn','Game','Lab','Check','Write','Show it']);
    assert(open.routes.health.stops.some(s=>s.href==='../thread/'));
    assert.equal(Object.keys(prompts).length,4);
    assert.equal(open.forms.length,13);
    assert(open.forms.slice(0,4).every(f=>f.status.startsWith('Live')));
    assert(stops.every(s=>!s.coming));
  });
  check('Real local files, anchors, dependencies, eight video IDs and five Form links from the sprint page',()=>{
    const targets=new Set();
    function verify(path) {
      const url=new URL(path,base);
      assert.equal(url.protocol,'file:');
      if (url.pathname.endsWith('/')) url.pathname+='index.html';
      const file=realpathSync(fileURLToPath(url));
      assert(file.startsWith(root) && statSync(file).isFile(),path);
      assert(!/\.(md|json|py|yml)$/.test(file));
      if(url.hash) assert(readFileSync(file,'utf8').includes('id="'+url.hash.slice(1)+'"'),path);
      targets.add(file);
    }
    const html=read('../sprints/computers-networks-education/index.html');
    const external=[];
    for (const s of stops) for (const path of [s.href,s.pdf].filter(Boolean)) {
      if (path.startsWith('https://ctwadden.github.io/digital-society-3d/')) assert.equal(s.id,'health-learn');
      else if (path.startsWith('https://')) {
        external.push(path);
        assert(html.includes('href="'+path+'"'),path);
      } else verify(path);
    }
    assert.equal(external.filter(u=>u.includes('youtube.com')).length,8);
    assert.equal(external.filter(u=>u.includes('docs.google.com')).length,5);
    for(const f of ['index.html','connects.html','journey.js','teacher.js','progress.js','crew.js','journey.css','data.js','stops.js','practice.js']) {
      verify(f);
      const re=f.endsWith('.html')?/(?:href|src)="([^"#]+)"/g:f.endsWith('.css')?/url\('([^']+)'\)/g:/(?:from |import |import\()'([^']+)'/g;
      for(const [,path] of read(f).matchAll(re)) if (open.robotReader || !path.includes('robot-works')) verify(path);
    }
    for (const id of ['mags',...career({}).map(r=>r.portrait)]) verify('../shared/kit/characters/'+id+'.webp');
    console.log('     '+targets.size+' local files verified, including targets behind release gates');
  });
  check('38 Networks stops, L2 gap, nine labs and every catalogue activity',()=>{
    const net=open.routes.networks.stops;
    assert.equal(net.filter(s=>!s.locked).length,38);
    assert.deepEqual(net.filter(s=>s.locked).map(s=>s.id),['ibds-26-s04-d07-learn']);
    assert.equal(new Set(net.map(s=>s.type)).size,8);
    assert.equal(open.routes.review.stops.filter(s=>s.type==='Lab').length,9);
    // City Tour, Case Run and Bellwater Gazette are exam review, so they sit with the exam review, not in Networks.
    for (const game of gameList) assert((['game-city-tour','game-case-run','game-bellwater-gazette'].includes(game.id)?open.routes.exams.stops:net).some(s=>s.href==='../'+game.url),game.id);
    for (const lesson of json('course-home/sprint04.json').lessons.filter(l=>l.block==='networks'&&l.visible)) {
      const body=htmlForLesson(lesson.id);
      const real=[...body.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>new URL(m[1],new URL('../sprints/computers-networks-education/',base)).href);
      const built=net.filter(s=>s.id.startsWith(lesson.id)).flatMap(s=>[s.href,s.pdf].filter(Boolean).map(u=>new URL(u,base).href));
      assert(real.every(u=>built.includes(u)),lesson.id);
    }
    function htmlForLesson(id) { return read('../sprints/computers-networks-education/index.html').split('id="'+id+'"')[1].split('</article>')[0]; }
  });
  check('Real, all-open, all-closed and mixed game/lab release switches omit disabled links and PDFs',()=>{
    for(const s of [...config.sections,...config.games]) assert.equal(data.flags[s.id],s.visible);
    for(const c of data.course) assert.equal(c.open,data.flags[c.id]);
    for(const d of [data,open]) for(const r of Object.values(d.routes)) for(const s of r.stops) {
      if(!r.open) assert(s.locked,s.id);
      if(s.locked) assert(!s.href && !s.pdf,s.id);
    }
    const shut=released();
    for (const s of [...shut.sections,...shut.games,...(shut.journey||[])]) s.visible=false;
    assert(all(compile(shut)).every(s=>s.locked&&!s.href&&!s.pdf));
    const mix=released();
    for (const g of mix.games) g.visible=false;
    mix.games.push({id:'sim-school-tech-plan',visible:false},{id:'lab-policy',visible:false});
    const mixed=compile(mix);
    const disabled=new Set([...gameList.map(g=>'../'+g.url),'../simulations/school-tech-plan/','../simulations/lab-policy/']);
    for (const s of all(mixed)) if(disabled.has(stops.find(o=>o.id===s.id)?.href)) assert(s.locked&&!s.href,s.id);
    // The Hospital sim and its quiz stay locked until April, even with the Health route open.
    assert.deepEqual(open.routes.health.stops.filter(s=>s.locked).map(s=>s.id),['hospital-plan','health-check']);
    assert.deepEqual(open.routes.health.stops.filter(s=>!s.locked).map(s=>s.id),['health-learn','health-watch','health-write']);
    // AI has its own switch (journey-ai), so it can open while Robots and the rest of sprint 05 stay closed.
    const aiOnly=released();
    aiOnly.sections.find(s=>s.id==='ibds-26-s05').visible=false;
    aiOnly.journey.find(s=>s.id==='journey-robots').visible=false;
    const early=compile(aiOnly);
    assert(early.routes.ai.open && early.routes.ai.stops.every(s=>!s.locked));
    assert(!early.routes.robots.open && early.routes.robots.stops.every(s=>s.locked&&!s.href));
    aiOnly.journey.find(s=>s.id==='journey-ai').visible=false;
    assert(compile(aiOnly).routes.ai.stops.every(s=>s.locked&&!s.href));
    // Robots has its own switch too (journey-robots). It opens without the sprint 05 card on the course home.
    aiOnly.journey.find(s=>s.id==='journey-robots').visible=true;
    const robots=compile(aiOnly).routes.robots;
    assert(robots.open && robots.stops.every(s=>!s.locked&&s.href));
    // Health has its own switch (journey-health); it follows course-release.json.
    const healthOn=(config.journey||[]).find(j=>j.id==='journey-health')?.visible;
    if(healthOn===false) assert(data.routes.health.stops.every(s=>s.locked&&!s.href));
  });
  check('Halifax midnight in winter and summer, invalid overrides, term edges and IA date',()=>{
    assert.equal(classDay('',new Date('2027-01-12T03:59:59Z')),'2027-01-11');
    assert.equal(classDay('',new Date('2027-01-12T04:00Z')),date);
    assert.equal(classDay('?today=2027-02-29',new Date('2027-04-01T02:59Z')),'2027-03-31');
    assert.equal(classDay('',new Date('2027-04-01T03:00Z')),'2027-04-01');
    assert.equal(classDay('?today=2028-02-29'),'2028-02-29');
    assert.equal(finalIA,'2027-03-19');
    assert.deepEqual(plan.map(t=>[t.start.slice(5),t.end.slice(5)]),[['01-04','01-04'],['01-11','01-22'],['01-25','02-19'],['01-26','01-29'],['02-23','03-15'],['03-22','04-05'],['04-06','05-13']]);
    for(const t of plan) for (const d of [t.start,t.end]) assert.equal(activeTerm(d),t);
    for(const d of ['2027-01-23','2027-03-16','2027-05-14']) assert.equal(activeTerm(d),undefined);
    assert.deepEqual([date,'2027-02-03','2027-03-01'].map(d=>activeTerm(d).key),['education','health','ai']);
    assert.deepEqual(['2027-01-25','2027-01-27','2027-02-02'].map(d=>activeTerm(d).key),['health','exams','health']);
  });
  check('32 explained questions, +2/+7/+30, missed retry, late reviews, no repeated same-day debt',()=>{
    assert.equal(new Set(Object.values(bank).flat().map(q=>q.id)).size,32);
    for(const set of Object.values(bank)) {
      assert.equal(set.length,8);
      for(const q of set) assert(q.ask&&q.why&&q.choices[q.right]&&new Set(q.choices).size===3);
    }
    const st=fresh(), [a,b]=bank.education;
    answer(st,a.id,true,date);
    answer(st,b.id,false,date);
    assert.deepEqual(schedule(st.cards[a.id]),['2027-01-14','2027-01-19','2027-02-11']);
    assert.equal(schedule(st.cards[b.id])[0],'2027-01-13');
    answer(st,b.id,true,date);
    assert.equal(schedule(st.cards[b.id])[0],'2027-01-13');
    answer(st,b.id,true,'2027-01-13');
    for(const delta of [2,7,30]) {
      const day=plusDays(date,delta);
      assert.equal(dueChecks(stops,st,bank,day).length,2);
      for (const q of [a,b]) answer(st,q.id,true,day);
      assert.equal(dueChecks(stops,st,bank,day).length,0);
    }
    assert.deepEqual(schedule(st.cards[a.id]),[]);
    answer(st,a.id,false,'2027-02-11');
    assert.deepEqual(schedule(st.cards[a.id]),['2027-02-12']);
    const late=fresh();
    answer(late,b.id,false,date); answer(late,b.id,true,'2027-01-24');
    assert.deepEqual(schedule(late.cards[b.id]),['2027-02-11']);
    assert.equal(plusDays('2027-03-13',2),'2027-03-15');
  });
  check('Next stop skips locked, saved and completed work, then prioritizes the oldest due question across sprints',()=>{
    const st=fresh(), edu=open.routes.education.stops;
    assert.equal(nextStop(edu,st,{},bank,[]),edu[0]);
    st.done[edu[0].id]=date;
    assert.equal(nextStop(edu,st,{},bank,[]),edu[1]);
    const games={'school-tech-plan':{finished:true}};
    assert.equal(nextStop(edu,st,games,bank,[]),edu[2]);
    st.done[edu[2].id]=date;
    assert.equal(nextStop(edu,st,games,bank,[]),edu[3]);
    assert.equal(nextStop([{locked:true},edu[4]],st,{},bank,[]),edu[4]);
    bank.education.forEach(q=>answer(st,q.id,true,date));
    assert(finished(edu[3],st,games,bank));
    assert.equal(nextStop(edu,st,games,bank,[]),edu[4]);
    answer(st,bank.networks[0].id,false,date);
    const due=dueChecks(stops,st,bank,'2027-02-03');
    assert.equal(nextStop(open.routes.health.stops,st,games,bank,due).quiz,'networks');
    edu.forEach(s=>st.done[s.id]=date);
    assert.equal(nextStop(edu,st,games,bank,[]),undefined);
    assert.equal(dueChecks(edu.map(s=>({...s,locked:true})),st,bank,'2027-02-03').length,0);
  });
  check('Real decoders, five career roles when available, partial saves, mission state, lab keys and game logs',()=>{
    const example=fixtures();
    const storage={getItem:k=>Object.hasOwn(example,k)?JSON.stringify(example[k]):null};
    const games=readGames(storage);
    const roles=career(games);
    assert.equal(roles.filter(r=>r.finished&&r.line).length,data.robotReader ? 5:4);
    assert.match(roles[0].line,/5 of them/);
    assert.equal(roles[0].sent,3);
    assert.match(roles[1].line,/Mbps/);
    assert.match(roles[2].line,/52 to \d+ minutes.*42%/);
    assert.match(roles[3].line,/56\.3%.*93\.8%/);
    if(data.robotReader) assert.match(roles[4].line,/Camera.*W/);
    assert(games['ai-lab'].missions.every(m=>m.finished));
    for(const id of ['opening-shift','clinic-3d','packet-run','device-to-internet','city-tour','case-run','bellwater-gazette']) assert(games[id].finished,id);
    for(const id of ['packet-race','house-rules','floor-shift']) assert(games[id].started&&!games[id].finished,id);
    example['d2i-progress-v1']=example['d2i-progress-v2']; delete example['d2i-progress-v2'];
    example['d2i-progress-v1'].transportRuns=['UDP'];
    example['ibds.ai-lab.v1'].answers[9]=-1;
    example['ibds.school-tech-plan.v1'].terms.pop();example['ibds.school-tech-plan.v1'].phase='plan';
    example['ibds.hospital-tech.v1'].year.pop();example['ibds.hospital-tech.v1'].phase='plan';
    delete example['lanternline.city.v1'].paid[6];
    if(data.robotReader) example['ibds.robot-works.v1'].answers[2]=-1;
    const partial=readGames(storage);
    assert(!partial['device-to-internet'].finished);
    assert.equal(nextStop(open.routes.ai.stops,{...fresh(),done:{'ai-learn':date}},partial,bank,[]).mission,5);
    assert(career(partial).every(r=>!r.finished&&!r.line));
    assert(career(partial).slice(0,4).every(r=>r.started));
  });
  check('Damaged and blocked storage, read-only saves, scoped persistence and no writing drafts in storage',()=>{
    for(const invalid of ['{','null','[]','{"version":1,"paid":{"1":null}}','42']) {
      const broken={getItem:()=>invalid};
      assert.deepEqual(readSave(broken,stops,bank),fresh());
      assert(career(readGames(broken)).every(r=>!r.line));
    }
    const blocked={getItem(){throw new Error('blocked');}};
    assert.deepEqual(readSave(blocked,stops,bank),fresh());
    assert(career(readGames(blocked)).every(r=>!r.finished));
    const store=new Map(Object.entries(fixtures()).map(([k,v])=>[k,JSON.stringify(v)]));
    const before=[...store], writes=[];
    const storage={getItem:k=>store.get(k)??null,setItem(k,v){writes.push(k);store.set(k,v);}};
    readGames(storage);
    assert.deepEqual([...store],before);
    const st=fresh();
    st.done['health-learn']=date;
    answer(st,bank.health[0].id,false,date);
    save(storage,st);
    assert.deepEqual(readSave(storage,stops,bank),st);
    assert.deepEqual(writes,['ibds.journey.v1']);
    assert.deepEqual([...store].filter(([k])=>k!==SAVE_KEY),before);
    assert.deepEqual(Object.keys(st).sort(),['cards','done','sent']);
  });
}
if (process.argv[1]===fileURLToPath(import.meta.url)) {
  checkManifest();
  for (const [name,fn] of tests) {
    try { fn(); console.log('PASS '+name); }
    catch(e) { console.error('FAIL '+name,e); process.exitCode=1; }
  }
}
