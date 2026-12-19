import {buildCourse, files, fresh, classDay, readSave, save, dueChecks, nextStop, schedule,
  complete, streak, cityProgress, places, SAVE_KEY, CITY_KEY} from './stops.js';
import {jobs} from '../connect-the-clinic/dist/city/work.js';

const $ = selector => document.querySelector(selector);
const main = $('#content');
const log = $('#log');
const pad = n => String(n).padStart(2, '0');
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const fmt = iso => new Date(iso).toLocaleDateString('en-CA', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
const paths = {
  Watch:'M5 3v18l15-9z',
  Learn:'M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15',
  Lab:'M8 3h8m-6 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
  Game:'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1M18 10h.1',
  Check:'M4 9a8.5 8.5 0 1 1 1 9M4 4v6h6m-2 3 3 3 5-6',
  Write:'m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4M13 21h8',
  Case:'M3 6h7l2 3h9v11H3zM3 6V4h7l2 2h8v3',
  'Show it':'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
  check:'m5 12 5 5 10-11', done:'M21 12a9 9 0 1 1-9-9q3 0 4 1M8 11l4 4L21 5',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  fire:'M12 22C3 22 2 13 7 8q0 4 2 5c-1-6 5-7 3-12 10 7 12 21 0 21Zm0 0q-5-1 0-8 5 6 0 8Z',
  right:'M3 12h18m-7-7 7 7-7 7', left:'M21 12H3m7-7-7 7 7 7',
  chevron:'m9 6 6 6-6 6', external:'M13 4h7v7M20 4 9 15M9 5H4v15h15v-5',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
  journal:'M6 3h14v18H6q-3-2 0-4h14M4 19V5l2-2m3 0v14m4-10h4',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  close:'M5 5l14 14M19 5 5 19', school:'M2 10l10-7 10 7M4 9v12h16V9m-10 12v-6h4v6m-2-11v1',
  health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  shop:'M5 12v9h14v-9M2 10l3-7h14l3 7q-2 4-5 0-2 4-5 0-2 4-5 0-3 4-5 0Zm8 11v-6h4v6',
  tree:'m12 2 7 10h-3l5 6H3l5-6H5zM12 18v4',
  music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m11-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hall:'M2 9l10-6 10 6zM5 12v6m7-6v6m7-6v6M2 21h20',
  pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  links:'m10 13 4-4M8 9 5 12a5 5 0 0 0 7 7l3-3m1-1 3-3a5 5 0 0 0-7-7L9 8'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
const key = type => type.split(' ')[0];
const badge = s => '<span class="badge ' + key(s.type) + '">' + icon(s.type) + '</span>';
const itemLink = s => '#stop/' + s.id;
const unitLink = n => '#s' + pad(n);
const statusClass = s => s.status.split(' ')[0];
const statusTag = s => '<span class="status ' + statusClass(s) + '">' + s.status + '</span>';
const numStops = n => n + (n === 1 ? ' stop' : ' stops');
const fromMap = '<a class="back" href="#map">' + icon('left') + 'World map</a>';
const fromUnit = '<a class="back" href="#s04">' + icon('left') + 'Sprint 04</a>';
const roomLink = '<a class="soft" href="#stop/write">' + icon('Write') + 'Writing room</a>';
let course, sprint, all, state, today, due, next, city, current, selected, memoryOnly = false;
let lastUnit = 4;

function storageWarning() {
  memoryOnly = true;
  $('#warning').textContent = 'Browser storage is unavailable. Progress will last only until you reload this tab.';
}
function persist() {
  if (!memoryOnly) try { save(localStorage, state); } catch { storageWarning(); }
}
function updateCity() {
  try { city = cityProgress(localStorage); } catch { city = null; }
  for (const el of document.querySelectorAll('[data-city]')) el.textContent = cityText();
}
function cityText() {
  return city ? 'Lantern Line City · ' + city.done + ' of 6 jobs finished · ' + city.paid + ' paid'
    : 'Lantern Line City · No city progress found in this browser.';
}
function header() {
  today = classDay(location.search);
  due = dueChecks(all, state, today);
  next = nextStop(sprint.stops, state, today);
  const total = Object.keys(state.done).length;
  const title = total >= 30 ? 'Trail guide' : total >= 15 ? 'Navigator' : total >= 5 ? 'Pathfinder' : 'Explorer';
  $('#rank').textContent = 'Sprint ' + pad(current?.number ?? 4) + ' · ' + title;
  const stat = (name, n, label) => icon(name) + '<span><b>' + n + '</b> ' + label + '</span>';
  $('#stats').innerHTML = '<span>' + stat('fire', streak(state.days, today), 'day streak') + '</span><span>' +
    stat('done', total, total === 1 ? 'stop done' : 'stops done') + '</span><a href="#due" aria-label="Checks due, ' + due.length + '">' + stat('clock', due.length, 'due') + '</a>';
  $('#next').innerHTML = 'Next stop' + icon('right');
  $('#next').title = next ? next.title : 'Review your journey';
  $('#journal').innerHTML = icon('journal') + 'My journey';
  $('#banner').innerHTML = due.length && location.hash !== '#due' ?
    '<a class="due-banner" href="#due">' + icon('Check') + due.length + (due.length === 1 ? ' check due' : ' checks due') +
    '<span>Review now ' + icon('right') + '</span></a>' : '';
}
const points = [[17,81],[29,70],[44,77],[62,73],[79,78],[90,61],[80,42],[62,46],[44,54],[27,47],[10,41],[22,21],[36,25],[51,17],[66,24],[83,12]];
const labels = [['Foundations',22,92],['Content districts',65,90],['Practice inquiry',61,36],
  ['Exam roads',36,40],['The IA mountain',19,10],['Exam roads',56,7],['Summit',91,22]];
function route() {
  const path = 'M170 486 Q195 429 290 420 T440 462 Q526 489 620 438 Q705 414 790 468 Q864 490 900 366 Q921 284 800 252 Q726 222 620 276 C555 310 508 329 440 324 S341 277 270 282 Q148 296 100 246 Q54 155 220 126 Q264 116 360 150 Q420 165 510 102 Q590 65 660 144 Q745 191 830 72';
  return '<div class="island" role="group" aria-label="Route from the harbour to the summit">' +
    '<svg class="trail" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="' + path + '" stroke="#143d38" opacity=".8" stroke-width="10"/><path d="' + path +
    '" stroke="#fff1bf" stroke-width="6" stroke-dasharray="5 9"/></svg>' +
    labels.map(([title,x,y]) => `<span class="region" style="left:${x}%;top:${y}%">${title}</span>`).join('') +
    course.map((s,i) => `<a class="node ${statusClass(s)}" data-sprint="${s.number}" href="${unitLink(s.number)}"
      style="left:${points[i][0]}%;top:${points[i][1]}%" aria-label="Sprint ${pad(s.number)} · ${esc(s.title)} · ${s.id} · ${s.status} · ${numStops(s.count)}"
      ${s.number === 4 ? 'aria-current="step"' : ''}>${pad(s.number)}</a>`).join('') + '</div>';
}
function placeList(n) {
  if (!places[n]) return '';
  const stops = course[n-1].stops;
  return '<div class="places">' + places[n].map(([glyph,ctx,place], i) => {
    const stop = n === 4 ? stops.find(s => i ? s.city : s.id === 'write') : stops[i];
    return `<div>${icon(glyph)}<a href="${itemLink(stop)}">${place} <small>· ${ctx}</small></a>${icon('chevron')}</div>`;
  }).join('') + '</div>';
}
function preview(s, showButton = true) {
  const n = s.number, [x,y] = points[n-1];
  const note = n === 4 ? '5 lesson pages, 8 videos, labs, games and timed writing. L2 has practice only.'
    : s.count ? s.stops.map(o => esc(o.title)).join(' · ') : 'The outline is ready. Activities are still to come.';
  return `<div class="postcard" style="--x:${x}%;--y:${y}%"><span>Sprint ${pad(n)}</span></div>
    <div class="pad"><div class="pair">${statusTag(s)} <small>${s.id} · ${numStops(s.count)}</small></div>
    <h2>${esc(s.title)}</h2><p>${esc(s.brief)}</p>${placeList(n)}
    <p class="inventory">${note}</p>
    ${showButton ? `<a class="primary wide" href="${unitLink(n)}">${s.count ? 'Open sprint ' + pad(n) : 'View outline'}${icon('right')}</a>` : ''}</div>`;
}
function mapPage(list) {
  const legend = '<div class="legend"><span class="Built">Built</span><span class="Partly">Partly built</span><span class="Planned">Planned</span></div>';
  main.innerHTML = `<div class="toolbar"><h1>World map</h1><div class="switch">
    <a href="#map" ${list ? '' : 'aria-current="page"'}>${icon('map')}Map</a>
    <a href="#list" ${list ? 'aria-current="page"' : ''}>${icon('list')}List</a></div>
    ${legend}</div><div class="world">
    ${list ? '<div class="catalogue panel">' + course.map(s => `<a href="${unitLink(s.number)}" data-sprint="${s.number}">
    <strong>${pad(s.number)}</strong><span><small>${s.area}</small>${esc(s.title)}</span>${statusTag(s)}${icon('chevron')}</a>`).join('') + '</div>' : route()}
    <aside class="panel preview" id="preview" aria-label="Sprint preview">${preview(course[lastUnit-1])}</aside></div>`;
  const show = el => {
    const n = Number(el.dataset.sprint);
    $('#preview').innerHTML = preview(course[n-1]);
    for (const node of main.querySelectorAll('[data-sprint]')) node.classList.toggle('selected', node === el);
  };
  for (const el of main.querySelectorAll('[data-sprint]')) {
    el.addEventListener('pointerenter', () => show(el));
    el.addEventListener('focus', () => show(el));
  }
}
function stateName(s) {
  if (s.locked) return 'Locked';
  if (due.includes(s)) return 'Due again';
  if (state.done[s.id]) return 'Done';
  return next === s ? 'Next' : 'Open';
}
function row(s) {
  const status = stateName(s);
  const label = status === 'Open' ? icon('chevron') : status === 'Done' ? icon('check') + 'Done' :
    status === 'Locked' ? icon('lock') + 'Locked' : status;
  return `<a class="stop ${key(status)}" href="${itemLink(s)}" ${selected === s ? 'aria-current="step"' : ''}>
    ${badge(s)}<span><small>${s.type}</small>${esc(s.title)}</span><b>${label}</b></a>`;
}
function previewPage(s) {
  main.innerHTML = `<div class="toolbar">${fromMap}<span class="eyebrow">${s.area}</span></div>
    <div class="unit"><aside class="panel summary">${preview(s, false)}</aside>
    <section class="panel pad"><span class="eyebrow">Sprint ${pad(s.number)} · ${s.status}</span>
      <h1>${s.count ? 'Available practice' : 'Sprint outline'}</h1>
      <p>${esc(s.new_learning)}</p><div class="rows">${s.stops.map(row).join('')}</div>
      ${s.count ? '<p class="fine">These pages cover part of this sprint. The full route is still being built.</p>' : ''}
      <a class="soft" href="#s04">Go to sprint 04 ${icon('right')}</a></section></div>`;
}
function unitPage(s) {
  const n = s.stops.filter(o => state.done[o.id]).length;
  const activeGroup = selected?.group || next?.group || 'L1';
  const groups = s.groups.map(g => {
    const stops = s.stops.filter(o => o.group === g.label);
    const done = stops.filter(o => state.done[o.id]).length;
    return `<details class="lesson" ${activeGroup === g.label ? 'open' : ''}>
      <summary><span class="lesson-id">${g.label}</span><span>${esc(g.title)}</span>
      <small>${done}/${stops.filter(o => !o.locked).length}</small>${icon('chevron')}</summary>
      ${g.label === 'L2' ? '<p class="gap">The lesson isn’t posted yet. Try these network jobs.</p>' : ''}
      <div class="rows">${stops.map(row).join('')}</div></details>`;
  }).join('');
  main.innerHTML = `<div class="toolbar">${fromMap}<span class="eyebrow">Sprint 04 · 3.4 Networks</span>${roomLink}</div>
    <div class="unit"><section><h1>${esc(s.title)}</h1><div class="progress"><progress max="${s.count}" value="${n}" aria-label="Sprint progress"></progress>
    <span>${n} of ${s.count} done</span></div><div class="lessons">${groups}</div></section>
    ${selected ? stopPanel(selected) : `<aside class="panel summary"><div class="postcard"><span>Bellwater School</span></div>
    <div class="pad"><span class="eyebrow">Your route</span><h2>Follow a message</h2>
    <p>How does a message get from your school to the internet? Trace its path, then fix a network at a clinic.</p>
    ${placeList(4)}<p class="fine" data-city>${cityText()}</p>
    <a class="primary wide" href="${next ? itemLink(next) : '#due'}">${next ? 'Continue to ' + next.group : 'Check your reviews'}${icon('right')}</a></div></aside>`}
    </div>`;
}
function stopPanel(s) {
  const dates = schedule(state, s);
  const check = s.type === 'Check';
  const label = {Watch:'Watch on YouTube', Learn:'Open resource', Check:'Open lesson Form', Game:'Play game',
    Lab:'Open lab', Case:'Read case', 'Show it':'Open assessment', Write:'Open practice'}[s.type];
  return `<aside class="panel detail" tabindex="-1" aria-label="Selected stop"><div class="pad">
    <div class="pair"><span class="type">${badge(s)}${s.group} · ${s.type}</span><span class="tag">${stateName(s)}</span></div>
    <h2>${esc(s.title)}</h2><p>${esc(s.note || 'Open the course page to try this activity.')}</p>
    ${s.locked ? '<a class="soft" href="#s04">Back to the route</a>' : `
    ${s.security ? '<p class="reminder">Do page 1 of your teacher’s lab Form first. Finish it after the lab.</p>' : ''}
    ${s.city ? `<p class="reminder" data-city>${cityText()}</p><details class="jobs"><summary>Six jobs in the city</summary><ol>${jobs.slice(0,6).map(j => '<li>' + esc(j.title) + '</li>').join('')}</ol></details>` : ''}
    <a class="primary wide" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${s.pdf ? 'Open workbook' : label}${icon('external')}</a>
    ${s.pdf ? `<a class="pdf" href="${esc(s.pdf)}" target="_blank" rel="noopener noreferrer">Print PDF ${icon('external')}</a>` : ''}
    <p class="fine">Opens in a new tab. Come back here to tick it off.</p>
    ${check ? `<label class="sent"><input type="checkbox" id="sent" ${state.sent[s.id] ? 'checked' : ''}> I submitted this Form to my teacher</label>
      <p class="fine">Your own note. This page can’t check or send a Form.</p>
      <div class="schedule">${dates.length ? 'Review on ' + dates.map(fmt).join(' · ') : state.done[s.id] ? 'All three reviews are done.' : 'Review 2, 7 and 30 days after you finish.'}</div>` : ''}
    ${markButton(s)}`}</div></aside>`;
}
function markButton(s) {
  return state.done[s.id] && !due.includes(s) ?
    `<p class="finished">${icon('check')}Done · ${fmt(state.done[s.id])}</p>` :
    `<button class="soft wide" id="finish">${icon('check')}Mark done</button>`;
}
function duePage() {
  const pending = all.filter(s => schedule(state,s).length && !due.includes(s));
  main.innerHTML = `<div class="toolbar">${fromMap}${fromUnit}</div>
    <section class="reader panel pad"><span class="eyebrow">Review · ${fmt(today)}</span>
    <h1>${due.length === 1 ? '1 check due' : due.length + ' checks due'}</h1>
    <p>Recall what you learned before opening each Form. Tick it off after you practise.</p>
    <div class="rows">${due.map(row).join('')}</div>
    <h2>Coming up</h2>${pending.map(s => `<a class="pair review" href="${itemLink(s)}">${s.title}<strong>${fmt(schedule(state,s)[0])}</strong></a>`).join('') || '<p>No other reviews scheduled.</p>'}
    <p class="fine">Each check comes back 2, 7 and 30 days after you first finish it.</p></section>`;
}

// The writing and its timer live only in this open page, even when visiting the map.
const room = {minutes: 20, end: 0, draft: ''};
const cues = [
  ['Mechanism', 'How does the network carry the video?', t => /\b(bandwidth|capacity|congestion|packets?|priority queue|queuing|router|traffic shaping|prioriti[sz]ation)\b/.test(t)],
  ['Evidence', 'Use a figure from the school trial.', t => /\b(12|3|4|9|twelve|three|four|nine)\b/.test(t)],
  ['Stakeholders', 'Which two groups are affected?', t => [/students?|pupils?|learners?/,/teachers?|educators?/,/parents?|families/,/staff|technicians?|administrators?/].filter(re => re.test(t)).length >= 2],
  ['Impact', 'Who feels a change right away?', t => /\b(freez\w*|froze|stall\w*|wait\w*|delay\w*|slow\w*|miss\w*|interrupt\w*|faster|longer|less often)\b/.test(t)],
  ['Implication', 'What could change over time?', t => /\b(over time|long term|eventually|in future|in the future|could lead|may lead|might lead|inequality|widen\w*|across a term|in the long run)\b/.test(t)],
  ['Justified judgement', 'Weigh the trade-off. When is it worth it?', t => /\b(should|justified|worth|on balance|to a \w+ extent|recommend)\b/.test(t) && /\b(because|provided|only if|as long as|since|outweigh\w*)\b/.test(t)]
];
function coach() {
  const t = room.draft.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  $('#nudges').innerHTML = cues.map(([title, tip, match]) => {
    const found = match(t);
    return `<li class="${found ? 'found' : ''}"><span>${found ? icon('check') : ''}</span>
      <div><strong>${title}</strong>${found ? '<small>Word cue found</small>' : ''}<p>${tip}</p></div></li>`;
  }).join('');
}
function tick() {
  if (!$('#time')) return;
  const secs = room.end ? Math.max(0, Math.ceil((room.end - Date.now()) / 1000)) : room.minutes * 60;
  $('#time').textContent = pad(Math.floor(secs / 60)) + ':' + pad(secs % 60);
  if (room.end && !secs && !$('#draft').readOnly) {
    $('#draft').readOnly = true;
    $('#clock-note').textContent = 'Time’s up. Read your work or start another round to keep writing.';
    $('#start').textContent = 'New round';
  }
}
function writePage() {
  main.innerHTML = `<div class="toolbar">${fromUnit}<span class="eyebrow">Writing room · Paper 1 practice</span><span class="alignment">ALIGNMENT PENDING</span></div>
    <div class="writing"><section class="panel pad">
      <h1>Who gets the bandwidth?</h1>
      <p>In a school trial, the router gave live lessons first use of a busy link. Video freezes fell from 12 to 3 per class. Average file upload time rose from 4 to 9 minutes.</p>
      <p class="prompt"><strong>Evaluate</strong> the extent to which the school should give live lessons priority over other network traffic.</p>
      <div class="timer"><output id="time" role="timer" aria-label="Time remaining"></output>
        <div class="switch" aria-label="Minutes" role="group">${[10,20,40].map(m => `<button data-min="${m}" aria-pressed="${m===room.minutes}" ${room.end ? 'disabled' : ''}>${m} min</button>`).join('')}</div>
        <button class="primary" id="start">${room.end ? 'Reset timer' : 'Start timer'}</button></div>
      <span id="clock-note" role="status"></span>
      <label class="sr" for="draft">Your practice response</label>
      <textarea id="draft" placeholder="Write your response here…" rows="7" autocomplete="off" spellcheck="false"></textarea>
      <p class="fine">Made-up school trial. Your draft clears when you reload or leave this page.</p>
      <div class="actions"><button id="form-preview" class="primary" aria-expanded="false" aria-controls="form-panel">Send to my teacher ${icon('chevron')}</button>${markButton(selected)}</div>
      <section id="form-panel" hidden tabindex="-1"><span class="eyebrow">Google Forms · Preview</span>
        <h2>Form to be made: Paper 1 practice log</h2><p>Sending is off in this sketch. Your writing stays here.</p>
        <button class="primary" disabled>Send to my teacher</button></section>
    </section><aside class="panel pad coach"><span class="eyebrow">${icon('Write')} Live coaching</span>
      <h2>Check your argument</h2><p class="fine">These hints spot words. You decide if your reasoning works.</p><ul id="nudges"></ul></aside></div>`;
  $('#draft').value = room.draft;
  $('#draft').oninput = e => { room.draft = e.target.value; coach(); };
  for (const b of main.querySelectorAll('[data-min]')) b.onclick = () => {
    room.minutes = Number(b.dataset.min);
    for (const other of main.querySelectorAll('[data-min]')) other.setAttribute('aria-pressed', other === b);
    tick();
  };
  $('#start').onclick = () => {
    const running = room.end > Date.now();
    room.end = running ? 0 : Date.now() + room.minutes * 60000;
    writePage();
    $(running ? '#start' : '#draft').focus();
  };
  $('#form-preview').onclick = e => {
    const panel = $('#form-panel');
    panel.hidden = !panel.hidden;
    e.currentTarget.setAttribute('aria-expanded', !panel.hidden);
    if (!panel.hidden) { panel.focus(); panel.scrollIntoView({block:'nearest'}); }
  };
  coach();
  tick();
}
setInterval(tick, 500);

function journal() {
  const done = all.filter(s => state.done[s.id]);
  const sent = all.filter(s => state.sent[s.id]);
  const links = (set, dates) => set.map(s => `<a class="pair review" href="${itemLink(s)}"><span>${s.group} · ${esc(s.title)}</span><small>${fmt(dates[s.id])}</small></a>`).join('');
  log.innerHTML = `<div class="pair"><h2 id="journal-title">My journey</h2><button class="soft" id="close" aria-label="Close my journey">${icon('close')}</button></div>
    <p class="fine">Your own record in this browser. Progress is never a mark.</p>
    <h3>Due again · ${due.length}</h3>${due.map(row).join('') || '<p>No checks due today.</p>'}
    <a class="review" href="#due">See review dates ${icon('right')}</a>
    <h3>Sent to my teacher</h3>${links(sent, state.sent) || '<p>No lesson Forms marked as sent.</p>'}
    ${city?.sent ? '<p>' + city.sent + ' city job logs marked as sent.</p>' : ''}
    <p class="fine">Self-reported only. Google Forms holds the answers.</p>
    <h3>Stops done · ${done.length}</h3><p data-city>${cityText()}</p>
    ${links(done, state.done)}
    <button class="soft reset" id="reset">Reset journey</button>`;
  $('#close').onclick = () => log.close();
  $('#reset').onclick = () => {
    if (!confirm('Clear your Journey ticks, reviews, streak and open draft? Lantern Line and Google Forms will stay as they are.')) return;
    try { localStorage.removeItem(SAVE_KEY); memoryOnly = false; $('#warning').textContent = ''; } catch { storageWarning(); }
    state = fresh();
    Object.assign(room, {draft:'', end:0, minutes:20});
    lastUnit = 4;
    log.close();
    go('#map');
  };
  log.showModal();
}
function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}
function render() {
  if (log.open) log.close();
  const hash = location.hash;
  selected = all.find(s => itemLink(s) === hash);
  current = course.find(s => unitLink(s.number) === hash || s.number === selected?.unit);
  header();
  if (current) lastUnit = current.number;
  if (hash === '#due') duePage();
  else if (!current) mapPage(hash === '#list');
  else if (selected?.id === 'write') writePage();
  else if (current === sprint) unitPage(sprint);
  else if (!selected) previewPage(current);
  else main.innerHTML = `<div class="toolbar"><a class="back" href="${unitLink(current.number)}">${icon('left')}Sprint ${pad(current.number)}</a>${fromMap}</div><div class="reader">${stopPanel(selected)}</div>`;
  document.title = (selected?.title || main.querySelector('h1')?.textContent || 'Digital Society') + ' · Digital Society';
  window.scrollTo(0,0);
  const focus = $('.detail') || main;
  focus.focus({preventScroll:true});
  if (selected && current === sprint && selected.id !== 'write') {
    const anchor = matchMedia('(max-width: 860px)').matches ? focus : $('.stop[aria-current]');
    anchor?.scrollIntoView({block:'nearest'});
  }
}
function refreshDay() {
  if (today !== classDay(location.search)) {
    if (selected?.id === 'write') header();
    else render();
  }
  updateCity();
}
async function init() {
  const data = await Promise.all(files.map(async f => {
    const response = await fetch(f);
    if (!response.ok) throw new Error(f);
    return response.json();
  }));
  course = buildCourse(...data);
  sprint = course.find(s => s.number === 4);
  all = course.flatMap(s => s.stops);
  try { state = readSave(localStorage, all); } catch { state = fresh(); storageWarning(); }
  updateCity();
  $('#next').onclick = () => next ? go(itemLink(next)) : journal();
  $('#journal').onclick = journal;
  $('#connections').innerHTML = icon('links') + 'How it connects';
  $('.skip').onclick = e => { e.preventDefault(); main.focus(); };
  log.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a) { e.preventDefault(); log.close(); go(a.hash); }
  });
  main.addEventListener('click', e => {
    if (e.target.closest('#finish')) {
      complete(state, selected, classDay(location.search));
      persist();
      render();
      if (selected.id === 'write') $('.finished').scrollIntoView({block:'nearest'});
    }
    if (e.target.id === 'sent') {
      if (e.target.checked) state.sent[selected.id] = classDay(location.search);
      else delete state.sent[selected.id];
      persist();
    }
  });
  window.addEventListener('hashchange', render);
  window.addEventListener('focus', refreshDay);
  window.addEventListener('storage', e => { if (e.key === CITY_KEY) updateCity(); });
  setInterval(refreshDay, 60000);
  render();
}
init().catch(() => {
  main.innerHTML = '<h1>The course map could not open.</h1><p>Open the Journey from the course server and reload the page.</p>';
});
