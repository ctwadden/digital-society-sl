import {plan, iaDays, finalIA, activeTerm, classDay, openFor, dayName, closedText, readSave, fresh, save, schedule, answer,
  dueChecks, finished, gameState, nextStop, SAVE_KEY} from './stops.js';
import {readGames, career, enableRobots} from './progress.js';
import {bank, lessons, prompts} from './practice.js';

const {course, routes, flags, robotReader} = globalThis.JOURNEY_DATA;
const $ = s => document.querySelector(s);
const main = $('#content');
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad = n => String(n).padStart(2,'0');
const fmt = d => new Date(d).toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const icons = {
  term:'M5 5h14v16H5zM8 3v4m8-4v4M5 10h14m-11 4h3m2 0h3m-8 3h3',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
  career:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0m-9 1v3',
  pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  right:'M3 12h18m-7-7 7 7-7 7',left:'M21 12H3m7-7-7 7 7 7',chevron:'m9 6 6 6-6 6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',done:'m4 12 5 5L20 6',
  external:'M13 4h7v7M20 4 9 15M9 5H4v15h15v-5',
  education:'M2 9l10-6 10 6-10 6zM6 11v6q6 5 12 0v-6m4-2v8',
  health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  ai:'M6 6h12v12H6zM10 10h4v4h-4zM9 3v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3',
  robots:'M4 8h16v11H4zM12 8V4m-2 0h4M8 12v1m8-1v1m-7 3h6M2 12v4m20-4v4',
  ia:'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8m-8 4h5',
  april:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3q-8 9 0 18m0-18q8 9 0 18',
  return:'M3 12a9 9 0 1 0 3-6L3 9M3 3v6h6m3-2v5l3 2',
  revision:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0'
};
const icon = k => icons[k] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>` : JKIcons.svg(k === 'exams' ? 'write' : k);
const badge = type => JKIcons.badge(type.split(' ')[0].toLowerCase(),false);
const portrait = id => `<img class="portrait" src="../shared/kit/characters/${id}.webp" width="52" height="52" alt="">`;
// Every closed item says when it opens, or why it stays shut.
const closed = item => `<span class="closed">${icon('lock')}${esc(closedText(item,today))}</span>`;
const link = (hash, text, style='jk-btn jk-primary') => `<a class="${style}" href="#${hash}">${text}</a>`;
const back = (key,title) => link(key,icon('left')+esc(title),'back');
const stopLink = s => 'stop/'+s.id;
const all = Object.entries(routes).flatMap(([key,r]) => r.stops.map(s => Object.assign(s,{route:key})));
const byID = new Map(all.map(s => [s.id,s]));
const revision = ['s14','s15','s16'].flatMap(k => routes[k].stops);
const stopsOf = key => key === 'revision' ? revision : routes[key]?.stops || [];
const open = key => key === 'revision' ? revision.some(s => !s.locked) : routes[key]?.open;
const earliest = items => items.filter(i => i?.opens).sort((a,b) => a.opens.localeCompare(b.opens))[0];
const gate = key => key === 'revision' ? earliest(revision) : routes[key];
// A sprint's own date comes first, then the earliest date of a route it shares.
const sprintGate = s => s.opens ? s : earliest(s.routes.map(k => routes[k])) || s;
// A sprint shows as open on the map once any of its routes is open (AI opens before Robots).
const live = s => s.open || s.routes.some(open);
const routeLink = (k,label,css) => open(k) ? link('route/'+k,label+' '+icon('right'),css) : `<p>${heading(k)} ${closed(gate(k))}</p>`;
const available = key => stopsOf(key).filter(s => !s.locked);
const heading = key => key === 'revision' ? 'Exam practice' : routes[key].title;
const roleOf = id => career(games).find(r => r.id === id);
const dueFor = s => due.filter(x => x.stop === s);
const done = s => finished(s,state,games,bank);
const progress = key => `${available(key).filter(done).length} of ${available(key).length} stops`;
const currentDate = () => classDay(location.search);
let storage, state, today, current, games, due, roles, next, fallback;
let selectedMap = 2;
const rooms = {};
function warn(text) { $('#warning').textContent = text; }
try {
  storage = localStorage;
  storage.getItem(SAVE_KEY);
} catch { warn('Storage is unavailable. Progress lasts only in this tab.'); }
state = readSave(storage, all, bank);
function persist() {
  try { save(storage,state); } catch { warn('Progress could not be saved. Keep this tab open.'); }
}
function refresh() {
  today = currentDate();
  openFor(routes,course,today);
  current = activeTerm(today);
  games = readGames(storage);
  roles = career(games);
  due = dueChecks(all,state,bank,today);
  next = nextStop(stopsOf(current?.key),state,games,bank,due,today);
  fallback = !next && routes.review.open && routes.review.stops.find(s => s.game && !s.locked && !done(s));
}
function navigation(key) {
  const items = [['term','This term','term'],['map','Course map','map'],['checks','Checks','check'],['career','My career','career']];
  $('#nav').innerHTML = items.map(([id,title,glyph]) => id === 'map' && !flags['course-route'] ?
    '<span>Course map · Closed</span>' :
    `<a href="#${id}" ${key === id ? 'aria-current="page"' : ''}>${icon(glyph)}${title}${id==='checks' && due.length ? '<b>'+due.length+'</b>':''}</a>`).join('');
  $('#teacher').href = 'connects.html' + (location.search.includes('today=') ? '?today='+today : '');
}
function nextButton() {
  const s = next || fallback;
  const target = s ? stopLink(s) : 'checks';
  const label = due.length ? 'Review due · '+due[0].stop.title :
    next ? next.title : fallback ? 'Review · '+fallback.title : 'Review calendar';
  return link(target,`<span>Next stop<small>${esc(label)}</small></span>${icon('right')}`,'jk-btn jk-gold next');
}
function mapping(key) {
  const shared = {april:'Sprints 6–7',ia:'Sprints 11–13',revision:'Sprints 14–16'}[key];
  if (shared) return shared;
  const n = routes[key]?.sprint;
  return n ? 'Sprint '+pad(n) : '';
}
function hero() {
  // Between units, the next thing can be an inquiry class (20 and 21 February).
  const nextIA = iaDays.find(d => d > today);
  let upcoming = plan.find(t => t.start > today);
  if (!current && nextIA && upcoming && nextIA < upcoming.start) upcoming = {...plan.find(t => t.key === 'ia'), start:nextIA};
  const scene = current || upcoming || plan.at(-1);
  const label = current ? 'You are here' : upcoming ? 'Up next' : 'After the route';
  const title = current?.title || (upcoming ? upcoming.title : 'Course review');
  const inquiry = current?.key === 'ia' && 'Class '+(iaDays.indexOf(today)+1)+' of 18 · '+(byID.get('ia-class-'+(iaDays.indexOf(today)+1))?.title.split(' · ')[1] || '');
  const note = inquiry ? inquiry+'. '+scene.question : current ? scene.question : upcoming ? 'The next stop on your route starts '+fmt(upcoming.start)+'.' : 'Revisit your checks and use your game results to practise writing.';
  const locked = current && !open(current.key);
  const sub = locked ? closed(gate(current.key)) : current && !next ? 'Route finished' : '';
  return `<section class="hero ${scene.key}"><div class="hero-copy">
    <div class="eyeline">${icon('pin')}${label} <span>·</span> ${fmt(today)}</div>
    <h1>${title}</h1><p>${note}</p>
    <div class="actions">${nextButton()}${sub || (current && !due.length ? link('route/'+scene.key,'View route '+icon('chevron'),'lightlink') : '')}</div>
  </div><span class="location">${icon('pin')} Bellwater · ${({education:'School',health:'Community Hospital',ai:'AI Lab',robots:'Robot Works'})[scene.key] || 'Harbour'}</span></section>`;
}
function timelineRow(t) {
  const here = current === t;
  const status = !open(t.key) ? closed(gate(t.key)) : `<small>${progress(t.key)}</small>${icon('chevron')}`;
  const content = `<span class="pin">${icon(t.key)}</span><span class="date">${t.dates}</span>
    <span class="topic">${t.title}
    ${mapping(t.key) ? '<small>'+mapping(t.key)+'</small>':''}</span>
    ${here ? '<b class="here">You are here</b>':''}<span class="row-end">${status}</span>`;
  const attrs = `class="term-row ${here?'active':''}" ${here?'aria-current="step"':''}`;
  return open(t.key) ? `<li><a ${attrs} href="#route/${t.key}">${content}</a></li>` : `<li><div ${attrs}>${content}</div></li>`;
}
function iaCard() {
  const days = Math.round((Date.parse(finalIA)-Date.parse(today))/86400000);
  const coming = routes.ia.stops.find(s => s.day >= today);
  return `<section class="jk-card ia-card"><div class="pair"><span class="jk-kicker">Alongside your route</span>${icon('revision')}</div>
    <h2>Inquiry project <span>IA</span></h2><div class="pair"><strong>Final · ${dayName(finalIA)}</strong>
    <small>${days>0 ? days+' days left' : days===0 ? 'Due today' : 'Hand-in day has passed'}</small></div>
    ${coming ? '<p>'+(coming.day===today?'Today':'Next class · '+dayName(coming.day))+'<br>'+esc(coming.title)+'</p>' : ''}
    ${open('ia') ? link('route/ia','Open the inquiry route '+icon('chevron'),'back') : closed(routes.ia)}</section>`;
}
function careerCard() {
  const earned = roles.filter(r => r.finished);
  return `<a class="jk-card career-card" href="#career"><div class="pair"><h2>My career</h2>${icon('right')}</div>
    <div class="cast">${roles.map(r=>`<span class="${r.finished?'earned':''}">${portrait(r.portrait)}${r.finished ? icon('done') : ''}</span>`).join('')}</div>
    <strong>${earned.at(-1)?.title || 'Your first Bellwater job'}</strong><small>${earned.length ? earned.length+' of 5 roles · See your evidence' : 'Finish a simulation to collect a line for your writing.'}</small></a>`;
}
function termPage() {
  main.innerHTML = hero()+`<div class="columns term-grid"><section class="jk-card calendar">
    <div class="section-head pair"><h2>This term</h2><span>January–May 2027</span></div>
    <ol class="timeline">${plan.map(timelineRow).join('')}</ol>
    ${!current ? '<p class="fine">You are here · '+fmt(today)+' · No scheduled sprint today.</p>':''}
    </section><aside class="stack">${iaCard()}${careerCard()}
    <section class="jk-card review-card"><div class="pair"><h2>Networks review</h2>${badge('Lab')}</div>
      <p>Revisit the labs, games and eight practice questions.</p>
      <div class="actions">${open('review') ? link('route/review','Open review '+icon('right'),'back') : closed(routes.review)}
      ${open('networks') ? link('route/networks','Lesson route','back') : ''}</div></section></aside></div>`;
}
const points = [[17,81],[29,70],[44,77],[62,73],[79,78],[90,61],[80,42],[62,46],[44,54],[27,47],[10,41],[22,21],[36,25],[51,17],[66,24],[83,12]];
const labels = [['Foundations',22,92],['Content districts',65,90],['Practice inquiry',61,36],['Exam roads',36,40],['The IA mountain',19,10],['Exam roads',56,7],['Summit',91,22]];
const trail = 'M170 486 Q195 429 290 420 T440 462 Q526 489 620 438 Q705 414 790 468 Q864 490 900 366 Q921 284 800 252 Q726 222 620 276 C555 310 508 329 440 324 S341 277 270 282 Q148 296 100 246 Q54 155 220 126 Q264 116 360 150 Q420 165 510 102 Q590 65 660 144 Q745 191 830 72';
function mapPage() {
  if (!flags['course-route']) return unavailable({closed:'The course map is closed'});
  const caption = s => 'Sprint '+pad(s.number)+' · '+s.title+' · '+(live(s)?'Open':closedText(sprintGate(s),today));
  main.innerHTML = `<div class="titlebar"><h1>Course map</h1><small>16 sprints · Choose a pin to see the route</small></div>
    <div class="columns world"><div class="island">
    <img src="art/bellwater.webp" loading="lazy" width="1536" height="1024" alt="Bellwater, from the harbour to the summit">
    <svg class="trail" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><path d="${trail}" stroke="#153d3e" stroke-width="10"/><path d="${trail}" stroke="#fff0cd" stroke-width="6" stroke-dasharray="5 9"/></svg>
    ${labels.map(([name,x,y])=>`<span class="region" style="left:${x}%;top:${y}%">${name}</span>`).join('')}
    ${course.map((s,i)=>`<button class="node ${live(s)?'released':''}" style="left:${points[i][0]}%;top:${points[i][1]}%" aria-label="${esc(caption(s))}" data-pin="${s.number}">${pad(s.number)}${live(s)?'':icon('lock')}</button>`).join('')}
    </div><aside id="preview" class="jk-card" aria-live="polite"></aside></div>
    <h2 class="subhead">All sprints</h2><div class="catalogue">${course.map(s=>{
      const label = '<b>'+pad(s.number)+'</b><span>'+esc(s.title)+'</span>'+(live(s)?icon('chevron'):closed(sprintGate(s)));
      return live(s) ? link('s'+pad(s.number),label,'catalog-row') : '<div class="catalog-row">'+label+'</div>';
    }).join('')}</div>`;
  const pins = [...main.querySelectorAll('[data-pin]')];
  function preview(n) {
    selectedMap = n;
    const s = course[n-1];
    pins.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.pin)===n));
    $('#preview').innerHTML = `<span class="jk-kicker">Sprint ${pad(n)} · ${s.id}</span><h2>${esc(s.title)}</h2><p>${esc(s.brief)}</p>
      ${live(s) ? s.routes.map(k => routeLink(k,s.routes.length>1 ? heading(k) : 'Open sprint')).join('') : closed(sprintGate(s))}`;
  }
  pins.forEach(b => { b.onclick = () => preview(Number(b.dataset.pin)); b.onfocus = b.onclick; });
  preview(selectedMap);
}
function status(s) {
  const g = gameState(s,games);
  if (s.locked) return closed(s);
  if (dueFor(s).length) return '<strong>Due again</strong>';
  if (done(s)) return icon('done')+(g?.finished ? 'Finished' : 'Done');
  if (g?.started) return 'Started';
  return s === next ? 'Next '+icon('chevron') : icon('chevron');
}
function row(s) {
  const g = gameState(s,games);
  const content = `${badge(s.type)}<span class="topic"><small>${s.type}${s.route==='ia'&&s.day?' · '+dayName(s.day):''}</small>${esc(s.title)}
    ${!s.locked && g?.started && g.detail ? '<small>'+esc(g.detail)+'</small>' : ''}</span><span class="row-end">${status(s)}</span>`;
  return s.locked ? `<div class="stop">${content}</div>` : link(stopLink(s),content,'stop'+(s===next?' active':''));
}
function groupTitle(title,stops) {
  const ready = stops.filter(s=>!s.locked);
  return ready.length ? `${esc(title)} · ${ready.filter(done).length}/${ready.length}` :
    esc(title.split(' · ')[0]+' · '+closedText(earliest(stops) || stops[0],today));
}
function routePage(key) {
  if (!open(key)) return unavailable(gate(key));
  const items = stopsOf(key);
  const groups = Object.groupBy(items,s => key==='revision' ? heading(s.route) : s.group || 'Route');
  const focus = items.includes(next) ? next : items.find(s => !s.locked && !done(s));
  const n = routes[key]?.sprint;
  const here = current?.key === key;
  const summary = n ? course[n-1].brief : plan.find(t=>t.key===key)?.question;
  const guide = key==='review' ? 'Practise the route of a message, from your device to a server. Then try the questions from memory.' :
    plan.find(t=>t.key===key)?.question || summary || 'Check your sources and bring your own work to class.';
  main.innerHTML = `${back(here || !n || ['education','ai','robots'].includes(key) ? 'term':'map',here || !n || ['education','ai','robots'].includes(key) ? 'This term':'Course map')}
    <div class="columns"><section class="jk-card route"><div class="section-head">
    <span class="jk-kicker">${here?'You are here · ':''}${mapping(key) || 'Bellwater'}${n?' · '+course[n-1].id:''}</span>
    <h1>${esc(heading(key))}</h1><div class="meter"><progress value="${available(key).filter(done).length}" max="${available(key).length || 1}" aria-label="Route progress"></progress>${progress(key)}</div></div>
    ${Object.entries(groups).map(([title,stops]) => title==='Route'?stops.map(row).join('') :
       `<details ${stops.includes(focus)||stops.some(s=>dueFor(s).length)?'open':''}><summary>${groupTitle(title,stops)}</summary>${stops.map(row).join('')}</details>`).join('')}
    </section><aside class="stack"><section class="jk-card guide"><div class="scenery ${key}"></div><div class="inset">
    <div class="mentor">${portrait('mags')}<span><b>Mags</b><small>Field mentor</small></span></div><h2>${esc(guide)}</h2>
    ${nextButton()}${!here&&!due.length?'<small>Next stop follows this term’s calendar.</small>':''}</div></section>
    ${key==='networks'&&open('review') ? link('stop/networks-check','Try the Networks check','jk-btn jk-soft'):''}
    ${key==='review'&&open('networks') ? link('route/networks','Open Networks lessons','jk-btn jk-soft'):''}
    ${careerCard()}</aside></div>`;
}
function unavailable(item) { main.innerHTML = `<section class="jk-card reader"><h1>${esc(item ? closedText(item,today) : 'Page not found')}</h1>${back('term','This term')}</section>`; }
function go(to) {
  if (location.hash === '#'+to) render();
  else location.hash = to;
}
function markButton(s) {
  return gameState(s,games)?.finished ? '<strong>Finished in the game</strong>' :
    `<button id="finish" class="jk-btn jk-soft">${state.done[s.id]?'Undo my tick':'Mark done'} ${icon('done')}</button>`;
}
function bindMark(s) {
  if (!$('#finish')) return;
  $('#finish').onclick = () => {
    if (state.done[s.id]) delete state.done[s.id];
    else state.done[s.id] = currentDate();
    persist();
    go('route/'+s.route);
  };
}
const crumb = s => back('route/'+s.route, heading(s.route));
function stopPage(s) {
  if (!s || s.locked) return unavailable(s);
  if (s.quiz) return quizPage(s);
  if (s.writing) return writePage(s);
  const g = gameState(s,games);
  const live = !!s.href;
  const action = {Watch:'Watch on YouTube',Lab:'Open lab',Game:'Play game',Check:'Open lesson Form',Case:'Open case',Learn:'Open resource',Write:'Open practice','Show it':'Open assignment'}[s.type];
  const lesson = s.lesson ? lessons[s.lesson].map(([title,text])=>`<section><h2>${title}</h2><p>${text}</p></section>`).join('') : '';
  main.innerHTML = `<div class="reader">${crumb(s)}<article class="jk-panel"><div class="pair">${JKIcons.badge(s.type.split(' ')[0].toLowerCase(),true)}<span class="row-end">${status(s)}</span></div>
    <h1>${esc(s.title)}</h1>${lesson}${s.note?s.note.split('\n').map(line=>'<p>'+esc(line)+'</p>').join(''):''}
    ${g?.detail?'<p class="jk-ican">'+esc(g.detail)+'</p>':''}
    ${live ? `<div class="actions"><a class="jk-btn jk-primary" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${s.pdf?'Open workbook':action}${icon('external')}</a>
    ${s.pdf?`<a href="${esc(s.pdf)}" target="_blank" rel="noopener noreferrer">Print PDF</a>`:''}</div>
    <p class="fine">Opens in a new tab. Return here when you finish. Your own tick stays separate from the activity’s save.</p>` : ''}
    ${s.type==='Check' ? `<label><input type="checkbox" id="sent" ${state.sent[s.id]?'checked':''}> I submitted the lesson Form in Google</label><p class="fine">Your own note. Google holds the receipt.</p>` : ''}
    <div class="actions finish">${markButton(s)}${done(s) ? link('route/'+s.route,'Back to route '+icon('right')):''}</div>
    </article></div>`;
  if ($('#sent')) $('#sent').onchange = e => {
    if (e.target.checked) state.sent[s.id] = currentDate();
    else delete state.sent[s.id];
    persist();
  };
  bindMark(s);
}
const quizNames = {education:'Education',health:'Health',ai:'AI',networks:'Networks'};
function reviewDates(s) {
  return [...new Set(bank[s.quiz].flatMap(q => schedule(state.cards[q.id])))].sort();
}
function checksPage() {
  const quizzes = all.filter(s=>s.quiz).sort((a,b)=>dueFor(b).length-dueFor(a).length);
  main.innerHTML = `<section class="reader jk-panel"><span class="jk-kicker">Retrieval practice · ${fmt(today)}</span>
    <h1>${due.length ? due.length+' question'+(due.length===1?'':'s')+' due' : 'No checks due today'}</h1>
    <p>Practice only. Never a mark. Each question returns after 2, 7 and 30 days. Miss one and it comes back tomorrow, too.</p>
    ${quizzes.map(s=>{
      const n = dueFor(s).length;
      const dates = reviewDates(s);
      const count = bank[s.quiz].filter(q => state.cards[q.id]).length;
      const label = n ? n+' due' : count ? 'Practise' : 'Start';
      const text = `${badge('Check')}<span class="topic">${quizNames[s.quiz]}<small>${count} of 8 tried</small>
      ${!s.locked && dates.length ? '<small>Review · '+dates.map(fmt).join(' · ')+'</small>':''}</span><span class="row-end">${s.locked ? closed(s) : label+icon('chevron')}</span>`;
      return s.locked ? '<div class="stop">'+text+'</div>' : link(stopLink(s),text,'stop'+(n?' active':''));
    }).join('')}</section>`;
}
function quizPage(s) {
  const pending = dueFor(s).map(x=>x.question);
  const remaining = bank[s.quiz].filter(q => !state.cards[q.id]);
  const questions = pending.length ? pending : remaining.length ? remaining : bank[s.quiz];
  let i = 0;
  function show() {
    const q = questions[i];
    main.innerHTML = `<div class="reader">${crumb(s)}
      <article class="jk-panel quiz"><div class="pair">${JKIcons.badge('check',true)}
      <span class="jk-kicker">${pending.length?'Review due · ':''}${quizNames[s.quiz]} · ${i+1} of ${questions.length}</span></div>
      <progress value="${i+1}" max="${questions.length}" aria-label="Question number"></progress>
      <h1 tabindex="-1">${esc(q.ask)}</h1><div class="choices">${q.choices.map((a,j)=>`<button class="jk-choice" data-choice="${j}"><b>${'ABC'[j]}</b>${esc(a)}</button>`).join('')}</div>
      <div id="why" role="status"></div><div id="continue"></div>
      <p class="fine">Practice only. Never a mark. Reviews come back at 2, 7 and 30 days. Missed questions return tomorrow.</p></article></div>`;
    if (i) $('h1').focus();
    const choices = [...main.querySelectorAll('[data-choice]')];
    choices.forEach((button,j) => button.onclick = () => {
      const right = q.right === j;
      answer(state,q.id,right,currentDate());
      if (done(s)) state.done[s.id] ||= currentDate();
      persist();
      refresh();
      navigation('checks');
      choices.forEach((b,k)=>{
        b.disabled = true;
        if (k === q.right) { b.classList.add('correct'); b.insertAdjacentHTML('beforeend',icon('done')+' Correct'); }
        if (k === j && !right) { b.classList.add('miss'); b.insertAdjacentHTML('beforeend',' · Your choice'); }
      });
      const again = schedule(state.cards[q.id])[0];
      $('#why').innerHTML = `<p class="jk-fb ${right?'ok':'no'}"><strong>${right?'That’s right.':'Try this again tomorrow.'}</strong> ${esc(q.why)}</p>`;
      $('#continue').innerHTML = `<div class="pair"><small>${again ? 'Next review · '+fmt(again) : 'Scheduled reviews complete'}</small>
        <button class="jk-btn jk-primary" id="continue-quiz">${i+1<questions.length?'Next question':'Finish check'} ${icon('right')}</button></div>`;
      $('#continue-quiz').onclick = () => {
        if (++i<questions.length) show();
        else go(pending.length?'checks':'route/'+s.route);
      };
      $('#continue-quiz').focus({preventScroll:true});
      $('#continue-quiz').scrollIntoView({block:'nearest'});
    });
  }
  show();
}
function coach(p, text) {
  const prompts = [
    ['Mechanism',p.mechanism,/link|bandwidth|model|train|label|queue|video|internet|device|recording|priorit|broadband/],
    ['Evidence',p.evidence,/\d|source [a-d]|survey|report|pilot/],
    ['Stakeholders','Name the people who gain or lose.',/famil|household|patient|clinic|nurse|staff|student|worker|applicant|teacher|union|plant/],
    ['Impact','Who feels the first change? How?',/wait|help|miss|los[et]|lost|save|faster|fail|delay|reach|reject|exclude|access/],
    ...(p.comparison ? [
      ['Similarity','Connect a shared finding to both sources.',/both|similarly|agree|in common/],
      ['Difference','Why might their methods give different results?',/whereas|unlike|however|differ|contrast|while/]
    ] : [
      ['Implication','What could change over time?',/over time|long.term|later|future|could lead|eventually|next year|across a term/],
      ['Judgement','Weigh a trade-off and justify a condition.',/because|only if|provided|unless|outweigh|as long as/]
    ])
  ];
  $('#nudges').innerHTML = prompts.map(([title,note,re]) => {
    const found = re.test(text.toLowerCase());
    return `<li><b>${title}</b>${found ? '<small> · Word cue found</small>' : ''}<p>${note}</p></li>`;
  }).join('');
}
function tick() {
  const room = rooms[$('#draft')?.dataset.room];
  if (!room) return;
  const secs = room.end ? Math.max(0,Math.ceil((room.end-Date.now())/1000)) : room.minutes*60;
  $('#time').textContent = pad(Math.floor(secs/60))+':'+pad(secs%60);
  if (room.end && !secs && !$('#draft').readOnly) {
    $('#draft').readOnly = true;
    $('#evidence').disabled = true;
    $('#clock-note').textContent = 'Time’s up. Start another round to keep writing.';
    $('#timer').textContent = 'New round';
  }
}
function writePage(s) {
  const p = prompts[s.writing];
  const room = rooms[s.id] ||= {minutes:p.minutes,end:0,draft:''};
  const role = roleOf(p.job);
  const quote = role?.finished && role.line;
  main.innerHTML = `${crumb(s)}<div class="columns writing"><article class="jk-panel">
    <span class="jk-kicker">Writing room · ${p.format}</span><h1>${p.title}</h1>
    <p><strong>Fictional practice.</strong> ${p.context}</p>
    ${p.sources ? '<div class="sources">'+p.sources.map((v,i)=>'<p><b>Source '+'ABCD'[i]+'</b> · '+v+'</p>').join('')+'</div>':''}
    <p class="jk-question">${p.ask}</p>
    <div class="actions timer"><output id="time" role="timer" aria-label="Time remaining"></output>
    <div class="mins" role="group" aria-label="Minutes">${[10,20,40].map(n=>`<button data-min="${n}" aria-pressed="${n===room.minutes}" ${room.end?'disabled':''}>${n} min</button>`).join('')}</div>
    <button class="jk-btn jk-primary" id="timer">${room.end?'Reset timer':'Start timer'}</button></div>
    <div id="clock-note" role="status"></div>
    <label for="draft">Your response</label><textarea id="draft" data-room="${s.id}" rows="7" autocomplete="off" spellcheck="false" placeholder="Write here. Leave out names and personal details."></textarea>
    <div class="actions"><button class="jk-btn jk-soft" id="evidence" ${quote?'':'disabled'}>Use your game evidence</button>
      <button class="jk-btn jk-soft" id="copy">Copy draft</button><span id="copied" role="status"></span></div>
    <p class="fine">${quote ? 'Use your simulation as an example. Distinguish it from the source evidence.' : esc(role.goal)+' Then you can insert your own result.'} Copy before leaving. Reloading clears your draft.</p>
    <div class="actions"><button class="jk-btn jk-primary" disabled>Send to my teacher</button>${markButton(s)}</div>
    <small>The writing Form isn’t open. Nothing is sent.</small></article>
    <aside class="jk-card coach"><div class="mentor">${portrait('mags')}<h2>Check your argument</h2></div>
    <p>These hints look for words. You decide whether your reasoning works. No marks.</p>
    <ul id="nudges"></ul></aside></div>`;
  const draft = $('#draft');
  draft.value = room.draft;
  draft.oninput = () => { room.draft = draft.value; coach(p,room.draft); };
  $('#evidence').onclick = () => {
    const pos = draft.selectionEnd;
    draft.setRangeText((pos ? '\n' : '')+'Bellwater simulation · '+quote+'\n',pos,pos,'end');
    draft.oninput();
    draft.focus();
  };
  $('#copy').onclick = async () => {
    try { await navigator.clipboard.writeText(draft.value); $('#copied').textContent='Draft copied.'; }
    catch { draft.select(); $('#copied').textContent='Press Ctrl+C or Command+C.'; }
  };
  for (const b of main.querySelectorAll('[data-min]')) b.onclick = () => {
    room.minutes = Number(b.dataset.min);
    main.querySelectorAll('[data-min]').forEach(other => other.setAttribute('aria-pressed',other===b));
    tick();
  };
  $('#timer').onclick = () => {
    room.end = room.end>Date.now() ? 0 : Date.now()+room.minutes*60000;
    writePage(s);
    $(room.end?'#draft':'#timer').focus();
  };
  coach(p,room.draft);
  bindMark(s);
  tick();
}
function careerPage() {
  main.innerHTML = `<div class="titlebar"><h1>My career</h1>${back('term','This term')}</div>
    <div class="columns"><section class="jk-card records"><h2>Bellwater jobs</h2><p>Finish a simulation here to collect a line you can use in your writing.</p>
    ${roles.map(r=>{
      const target = all.find(s=>s.game===r.id&&!s.locked&&!done(s)) || all.find(s=>s.game===r.id&&!s.locked);
      const status = r.finished?'Finished':r.started?'Started':'Not started';
      return `<article class="role">${portrait(r.portrait)}<div><div class="pair"><h3>${r.title}</h3><small>${status}</small></div>
        ${r.line?'<blockquote>“'+esc(r.line)+'”</blockquote>':'<p>'+r.goal+'</p>'}
        ${r.detail?'<small>'+esc(r.detail)+'</small>':''}
        ${target?link(stopLink(target),r.finished?'Revisit':'Open stop','back'):closed(earliest(all.filter(s=>s.game===r.id)))}</div></article>`;
    }).join('')}</section><aside class="stack"><div class="jk-card"><div id="crew" class="scenery"></div>
    <h2>Your field notes</h2><p>These lines come from game saves in this browser. They describe a simulation. Use real sources for claims about the world.</p>
    <p class="fine">Only Google Forms holds your hand-in. City logs marked as sent are your own confirmations.</p></div>
    <div class="jk-card"><h2>My Journey</h2><p>${all.filter(s=>!s.locked && done(s)).length} open stops finished · ${due.length} questions due</p>
    <button id="reset" class="jk-btn jk-soft">Reset Journey progress</button><small>Game saves and Google Forms stay as they are.</small></div></aside></div>`;
  $('#reset').onclick = () => {
    if (!confirm('Clear Journey ticks, review dates and open practice drafts on this device? Game saves and Forms stay as they are.')) return;
    state = fresh();
    for (const k of Object.keys(rooms)) delete rooms[k];
    persist(); render();
  };
  import('./crew.js').then(m=>m.showCrew($('#crew'))).catch(()=>{}); // Scenic fallback on devices without WebGL.
}
function render() {
  refresh();
  const [key,arg] = location.hash.slice(1).split('/');
  const stop = byID.get(arg);
  let tab = key || 'term';
  if (key==='stop') tab = stop?.quiz?'checks': 'term';
  if (key==='route') tab = /^s\d\d$/.test(arg) || arg==='networks' ? 'map':'term';
  navigation(tab);
  if (key==='map' || key==='list') mapPage();
  else if (key==='career') careerPage();
  else if (key==='checks'||key==='due') checksPage();
  else if (key==='route') routePage(arg);
  else if (key==='stop') stopPage(stop);
  else if (/^s\d\d$/.test(key)) {
    const s = course[Number(key.slice(1))-1];
    if (!s || !live(s)) unavailable(s && sprintGate(s));
    else if (s.routes.length===1) routePage(s.routes[0]);
    else main.innerHTML = `<section class="reader jk-panel">${back('map','Course map')}<h1>${esc(s.title)}</h1>${s.routes.map(k=>routeLink(k,heading(k),'stop')).join('')}</section>`;
  } else termPage();
  document.title = ($('h1')?.textContent || 'This term')+' · Digital Society';
  if (key==='content') main.focus();
  else { main.focus({preventScroll:true}); window.scrollTo(0,0); }
}
function sync() {
  // Never replace a draft, interrupt feedback or steal focus from a returning player.
  if ($('#draft') || $('.quiz')) return;
  const before = JSON.stringify(games);
  if (today !== currentDate() || before !== JSON.stringify(readGames(storage))) render();
}
window.addEventListener('hashchange',render);
window.addEventListener('focus',sync);
window.addEventListener('pageshow',e => { if (e.persisted) sync(); });
window.addEventListener('storage',e => {
  if (e.key === SAVE_KEY) state = readSave(storage,all,bank);
  if (!$('#draft') && !$('.quiz')) render();
});
setInterval(tick,500);
setInterval(()=>{ if (today!==currentDate()) sync(); },60000);
if (robotReader) await enableRobots();
render();
