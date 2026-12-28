/* Case Run. No network calls: progress lives in localStorage, the Google Form is the record. */
(function () {
'use strict';
/* The class Form and its pre-fill entries. */
const SEND_FORM = { url: 'https://docs.google.com/forms/d/e/1FAIpQLSeLmpfUD38T2pWcZUb6qx9Nri8G4GWoEGno3wLTRd2ZjUnbcQ/viewform',
  entries: { cases: 'entry.1416679130', lines: 'entry.1102477920', writing: 'entry.1635883781' } };
const { TERMS, CASES } = window.CaseRunData, KEY = 'ds-case-run-v1', PACE = 210, app = document.getElementById('app');
const STEPS = ['term', 'mark', 'fix'], byId = id => CASES.find(c => c.id === id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

/* q['farm:term'] = 'first' | 'miss' | 'fixed'; cases[id] = {done, text, ticks, secs} */
function load() {
  const S = { q: {}, cases: {}, learned: false, pace: true };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    S.learned = !!raw.learned; S.pace = raw.pace !== false;
    for (const c of CASES) {
      for (const k of STEPS) { const v = raw.q && raw.q[c.id + ':' + k]; if (['first', 'miss', 'fixed'].includes(v)) S.q[c.id + ':' + k] = v; }
      const r = raw.cases && raw.cases[c.id];
      if (r && typeof r === 'object') S.cases[c.id] = { done: !!r.done, text: String(r.text || '').slice(0, 1200), ticks: [!!(r.ticks && r.ticks[0]), !!(r.ticks && r.ticks[1])], secs: Math.max(0, Math.floor(Number(r.secs)) || 0) };
    }
  } catch (e) { /* damaged or blocked storage: start fresh */ }
  return S;
}
let S = load(), saveFailed = false, tick = 0;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; } catch (e) { saveFailed = true; } };
const rec = c => S.cases[c.id] || (S.cases[c.id] = { done: false, text: '', ticks: [false, false], secs: 0 });
const done = c => !!(S.cases[c.id] && S.cases[c.id].done);
const count = () => CASES.filter(done).length;
const misses = () => CASES.flatMap(c => STEPS.map(k => c.id + ':' + k)).filter(id => S.q[id] === 'miss');
const firsts = c => STEPS.filter(k => S.q[c.id + ':' + k] === 'first').length;
const own = c => rec(c).ticks.filter(Boolean).length;
const next = () => CASES.find(c => !done(c));

function show(html) {
  clearInterval(tick);
  app.innerHTML = html;
  document.getElementById('score').textContent = count() + ' of ' + CASES.length + ' cases run';
  window.scrollTo(0, 0);
  const h = app.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
}
const on = (sel, fn) => app.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));
const leave = () => on('#leave', home);
const say = html => { document.getElementById('fb').innerHTML = html; };

function mapHtml(n) {
  const pt = c => (c.x * 15.36) + ',' + (c.y * 10.24), run = CASES.filter(done);
  return `<div class="map"><img src="../../journey/art/bellwater.webp" alt="" width="1536" height="1024">
  <svg viewBox="0 0 1536 1024" preserveAspectRatio="none" aria-hidden="true"><polyline points="${CASES.map(pt).join(' ')}" fill="none" stroke="#fffdf6" stroke-width="9" stroke-dasharray="4 20" stroke-linecap="round"/>
  ${CASES.slice(1).map((c, i) => done(c) && done(CASES[i]) ? `<polyline points="${pt(CASES[i])} ${pt(c)}" fill="none" stroke="#ffbd58" stroke-width="12" stroke-linecap="round"/>` : '').join('')}</svg>
  ${CASES.map((c, i) => `<button type="button" class="pin${done(c) ? ' lit' : ''}${c === n ? ' next' : ''}" data-case="${c.id}" style="left:${c.x}%;top:${c.y}%" aria-label="Case ${i + 1}, ${esc(c.place)}${done(c) ? ', done' : ''}"><i>${i + 1}</i><b>${esc(c.place)}</b></button>`).join('')}</div>`;
}

function home() {
  const n = next(), m = misses().length, k = count();
  show(`<h1>Case Run</h1><div class="home"><div>${mapHtml(n)}</div><div class="side">
    ${k === 0 ? `<p class="lead">Ten short cases, one after another, like the short answers in Paper 1. Most lost marks come from the same slip: a good point with no reason.</p>
    <div class="jk-ican">In each case you work out what the question wants, mark a sample answer, fix a 1-mark answer, then write your own. About 6 minutes a case.</div>`
    : k === CASES.length ? `<p class="lead"><b>All ten cases run.</b> ${m ? 'You still have some to fix.' : 'Come back in a week and write one again without looking.'}</p>` : `<p class="lead">${k} ${k === 1 ? 'case' : 'cases'} run. Keep going, or stop here and come back.</p>`}
    <div class="acts">
      ${!S.learned ? '<button type="button" class="jk-btn jk-primary" data-learn>Start: how two marks work</button>' : n ? `<button type="button" class="jk-btn jk-primary" data-case="${n.id}">${k ? 'Next case' : 'First case'}: ${esc(n.place)}</button>` : ''}
      ${m ? `<button type="button" class="jk-btn jk-gold" id="fix">Fix ${m} ${m === 1 ? 'miss' : 'misses'}</button>` : ''}
      ${k ? '<button type="button" class="jk-btn jk-soft" id="report">See my results</button>' : ''}
      ${S.learned ? '<button type="button" class="jk-btn jk-soft" data-learn>How two marks work</button>' : ''}
    </div>${saveFailed ? '<p class="jk-fb no">This browser is not saving your progress. Copy your results before you close the page.</p>' : ''}
  </div></div>
  <section class="all"><h2>All 10 cases</h2><ol class="stops">${CASES.map((c, i) => `<li><button type="button" data-case="${c.id}"><span>${i + 1}</span><span>${esc(c.place)}<br><small>${esc(c.topic)}</small></span><small>${done(c) ? firsts(c) + '/3 first try' : 'Not run'}</small></button></li>`).join('')}</ol></section>`);
  on('[data-case]', el => start(byId(el.dataset.case))); on('[data-learn]', () => learn(0)); on('#fix', fix); on('#report', report);
}

const dots = (i, n) => `<ol class="dots" aria-label="Step ${i + 1} of ${n}">${Array.from({ length: n }, (_, k) => `<li class="${k <= i ? 'on' : ''}"></li>`).join('')}</ol>`;
const wrap = (i, n, kicker, body) => `<div class="stage">${n ? dots(i, n) : ''}<div class="jk-panel"><div class="jk-kicker">${esc(kicker)}</div>${body}</div><div class="row"><button type="button" class="jk-btn jk-soft jk-small" id="leave">Back to the map</button></div></div>`;

const LEARN = [
  `<h2>Two marks, two jobs</h2><p>A 2-mark answer usually does two things, then stops.</p><p><span class="one"><b>1. The point.</b> Answer the question.</span></p><p><span class="two"><b>2. The reason or detail.</b> Say why it is true or why it matters in this case.</span></p><p>A 1-mark answer often makes a good point, then repeats it in new words. Repeating earns nothing.</p>`,
  `<h2>See it used</h2><p class="case">A school lets students order lunch in an app before 10:00. The kitchen cooks from the list.</p><p class="ask">Explain one way the app helps the kitchen. [2]</p>
   <div class="sample"><b>1 mark</b><span class="one">The kitchen wastes less food.</span> This is good because wasting food is bad.</div>
   <div class="sample"><b>2 marks</b><span class="one">The kitchen wastes less food</span> <span class="two">because it cooks only what was ordered.</span></div><p>Both answers make the same point. Only the second says how this app causes it.</p>`,
  () => `<h2>The first word tells you the job</h2><table class="terms">${Object.keys(TERMS).map(t => `<tr><th scope="row">${t}</th><td>${esc(TERMS[t].job)}.</td></tr>`).join('')}</table>`
];
function learn(i) {
  const body = LEARN[i];
  show(wrap(i, 3, 'How two marks work', `${typeof body === 'function' ? body() : body}<div class="row"><button type="button" class="jk-btn jk-primary" id="next">${i < 2 ? 'Next' : 'Run a case'}</button></div>`));
  leave(); on('#next', () => { if (i < 2) return learn(i + 1); S.learned = true; save(); const n = next(); n ? start(n) : home(); });
}

/* The three quick steps of a case. Each returns {html, options, right, why, cls}. */
const items = {
  term: c => { const t = TERMS[c.term], others = shuffle(Object.keys(TERMS).filter(k => k !== c.term && !t.like.includes(k) && !TERMS[k].like.includes(c.term))).slice(0, 3);
    return { h: 'What does this question want?', html: `<p class="ask">${esc(c.ask)} [2]</p>`, opts: shuffle([t.job, ...others.map(k => TERMS[k].job)]), right: t.job, why: `"${c.term}" means: ${t.job.charAt(0).toLowerCase() + t.job.slice(1)}.` }; },
  mark: c => ({ h: 'You are the examiner. How many marks?', html: `<p class="ask">${esc(c.ask)} [2]</p><div class="sample"><b>A student wrote</b>${esc(c.mark.ans)}</div>`, opts: ['0', '1', '2'], right: String(c.mark.score), why: c.mark.why, marks: true }),
  fix: c => ({ h: 'Which sentence earns the second mark?', html: `<p class="ask">${esc(c.ask)} [2]</p><div class="sample"><b>This answer has 1 mark so far</b>${esc(c.fix.ans)}</div>`, opts: shuffle(c.fix.opts), right: c.fix.opts[0], why: c.fix.why })
};
function ask(c, step, frame, after) {
  const it = items[step](c), id = c.id + ':' + step;
  show(frame(`<p class="case">${esc(c.text)}</p>${it.html}<h2 style="font-size:19px">${it.h}</h2><div class="${it.marks ? 'marks' : 'opts'}">${it.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}"${it.marks ? ` aria-label="${o} ${o === '1' ? 'mark' : 'marks'}"` : ''}>${esc(o)}</button>`).join('')}</div><div id="fb" role="status"></div>`));
  leave();
  on('.opt', el => {
    const right = it.opts[+el.dataset.i] === it.right;
    app.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (it.opts[+b.dataset.i] === it.right) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', '<em>Right answer</em>'); } });
    if (!right) { el.classList.add('wrong'); el.insertAdjacentHTML('beforeend', '<em>Your answer</em>'); }
    if (right) S.q[id] = !S.q[id] ? 'first' : S.q[id] === 'miss' ? 'fixed' : S.q[id]; else S.q[id] = 'miss';
    save();
    say(`<div class="jk-fb ${right ? 'ok' : 'no'}"><b>${right ? 'Right.' : 'Not yet.'}</b> ${esc(it.why)}${right ? '' : ' This one will come back later.'}</div><button type="button" class="jk-btn jk-primary" id="next">Next</button>`);
    on('#next', () => after()); const b = document.getElementById('next'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
  });
}
const again = (label, id, after) => { const [cid, step] = id.split(':'); ask(byId(cid), step, body => wrap(0, 0, label + ' · ' + byId(cid).place, body), after); };

function start(c) {
  if (!S.learned) return learn(0);
  rec(c);
  const old = misses().find(id => !id.startsWith(c.id + ':'));   // one earlier miss comes back first
  if (old) return again('One from earlier', old, () => run(c, 0));
  run(c, 0);
}
const kicker = c => `Case ${CASES.indexOf(c) + 1} · ${c.place} · ${c.topic}`;
const run = (c, i) => i < 3 ? ask(c, STEPS[i], body => wrap(i, 4, kicker(c), body), () => run(c, i + 1)) : write(c, true);

function write(c, fresh) {
  const r = rec(c); if (fresh && !r.done) r.secs = 0;
  show(wrap(3, 4, kicker(c), `<p class="case">${esc(c.text)}</p><h2 class="ask">${esc(c.write.ask)} [2]</h2>
  <label for="ans"><b>Your answer.</b> Two jobs, then stop.</label><textarea id="ans" maxlength="1200">${esc(r.text)}</textarea>
  <div class="pace"><span id="time"></span><button type="button" class="jk-btn jk-soft jk-small" id="pace">${S.pace ? 'Hide the clock' : 'Show the clock'}</button></div><div id="fb" role="status"></div>
  <div class="row"><button type="button" class="jk-btn jk-primary" id="check">Mark my answer</button></div>`));
  leave();
  const box = document.getElementById('ans'), time = document.getElementById('time');
  const draw = () => { time.textContent = S.pace ? `${clock(r.secs)}. Exam pace for 2 marks is about ${clock(PACE)}.` : 'Take the time you need.'; };
  draw();
  tick = setInterval(() => { if (document.hidden) return; r.secs++; draw(); if (r.secs % 5 === 0) save(); }, 1000);
  box.addEventListener('input', () => { r.text = box.value; save(); });
  on('#pace', el => { S.pace = !S.pace; save(); draw(); el.textContent = S.pace ? 'Hide the clock' : 'Show the clock'; });
  on('#check', () => { r.text = box.value.trim(); save();
    if (r.text.split(/\s+/).length < 6) { say('<div class="jk-fb wait">Write at least one full sentence first. A sensible try might earn something. A blank earns nothing.</div>'); return box.focus(); }
    selfMark(c); });
}

function selfMark(c) {
  const r = rec(c);
  show(wrap(3, 4, kicker(c), `<h2>Mark your own answer</h2><p class="ask">${esc(c.write.ask)} [2]</p><div class="sample" style="white-space:pre-wrap"><b>You wrote</b>${esc(r.text)}</div>
  <p>Tick a mark only if you can point to the words that earn it. Another good answer can earn the marks too.</p>
  ${c.write.points.map((p, i) => `<label class="tick"><input type="checkbox" data-t="${i}"${r.ticks[i] ? ' checked' : ''}><span>${esc(p)} [1]</span></label>`).join('')}
  <details><summary><b>See one 2-mark answer</b></summary><p style="margin-top:8px">${esc(c.write.model)}</p></details>
  <div class="row"><button type="button" class="jk-btn jk-soft" id="edit">Improve my answer</button><button type="button" class="jk-btn jk-gold" id="finish">Finish this case</button></div>`));
  leave();
  app.querySelectorAll('[data-t]').forEach(b => b.addEventListener('change', () => { r.ticks[+b.dataset.t] = b.checked; save(); }));
  on('#edit', () => write(c)); on('#finish', () => { r.done = true; save(); finished(c); });
}

function finished(c) {
  const n = next(), r = rec(c), wrong = STEPS.filter(k => S.q[c.id + ':' + k] === 'miss').length;
  show(wrap(3, 4, kicker(c), `<h2>Case ${CASES.indexOf(c) + 1} done</h2><p class="lead">You gave your answer <b>${own(c)} of 2</b>.${S.pace ? ` It took ${clock(r.secs)}.` : ''}</p>
  <p>${own(c) === 2 ? 'Both jobs done. In the exam, stop there and move on.' : own(c) === 1 ? 'You have one of the two. Check the model answer, then ask: did I say why it matters in this case?' : 'Open the model answer and find the two jobs. Then try "Improve my answer".'}</p>
  <p>${firsts(c)} of 3 quick steps right on the first try.${wrong ? (n ? ' What you missed will come back before a later case.' : ' You can fix what you missed from the map.') : ''}</p>
  <div class="row">${n ? `<button type="button" class="jk-btn jk-primary" id="on">Next case: ${esc(n.place)}</button>` : ''}${own(c) < 2 ? '<button type="button" class="jk-btn jk-soft" id="edit">Improve my answer</button>' : ''}</div>`));
  leave(); on('#on', () => start(n)); on('#edit', () => write(c));
}

function fix() {
  const list = misses(); let i = 0;
  const step = () => i >= list.length ? home() : again(`Fix ${i + 1} of ${list.length}`, list[i], () => { i++; step(); });
  step();
}

function report() {
  const did = CASES.filter(done), tot = k => did.filter(c => S.q[c.id + ':' + k] === 'first').length, marks = did.reduce((n, c) => n + own(c), 0);
  const names = { term: 'working out what the question wants', mark: 'marking a sample answer', fix: 'finding the second mark' };
  const low = STEPS.filter(k => tot(k) < did.length).sort((a, b) => tot(a) - tot(b))[0];
  const line = c => `${c.place}: ${firsts(c)}/3 quick steps first try, own answer ${own(c)}/2${S.pace ? ', ' + clock(rec(c).secs) : ''}`;
  show(`<div class="stage"><h1>My results</h1><div class="jk-panel"><p class="lead"><b>${did.length} of ${CASES.length} cases run.</b> Your own answers: ${marks} of ${did.length * 2} marks, marked by you.</p>
  <ul>${STEPS.map(k => `<li>${names[k].charAt(0).toUpperCase() + names[k].slice(1)}: ${tot(k)} of ${did.length} right first try</li>`).join('')}</ul>
  ${low ? `<p><b>Practise next:</b> ${names[low]}.</p>` : ''}<p>This is practice, not a grade.</p></div><div id="send" style="margin-top:16px"></div>
  <div class="row"><button type="button" class="jk-btn jk-soft" id="leave">Back to the map</button><button type="button" class="jk-btn jk-soft" id="reset">Start over</button></div><div id="fb" role="status"></div></div>`);
  leave();
  window.JKSend.mount(document.getElementById('send'), { lab: 'Case Run', form: SEND_FORM, fields: [
    { key: 'cases', label: 'Cases run', value: () => `${did.length} of ${CASES.length}, own answers ${marks} of ${did.length * 2}` },
    { key: 'lines', label: 'My cases', value: () => did.map(line).join('\n') },
    { key: 'writing', label: 'My 2-mark answers', value: () => did.map(c => `${c.write.ask}\n${rec(c).text}`).join('\n\n') } ] });
  on('#reset', () => { say('<div class="jk-fb no">This clears every case and answer in this browser. <button type="button" class="jk-btn jk-soft jk-small" id="sure">Yes, clear it</button></div>');
    on('#sure', () => { S = { q: {}, cases: {}, learned: S.learned, pace: S.pace }; save(); home(); }); document.getElementById('sure').focus(); });
}

function teacher() {
  show(`<div class="teach"><h1>Case Run: answers for teachers</h1><p>In the game, the choices are shuffled. The right one is in bold here. The marks follow our class rule of thumb, not an IB markscheme.</p>${CASES.map((c, i) => `<section class="jk-panel"><h2>${i + 1}. ${esc(c.place)} · ${esc(c.topic)}</h2><p class="case">${esc(c.text)}</p><p class="ask">${esc(c.ask)} [2]</p><p><b>${esc(TERMS[c.term].job)}.</b></p><p>Sample: ${esc(c.mark.ans)} <b>${c.mark.score} of 2.</b> ${esc(c.mark.why)}</p><p>1-mark answer: ${esc(c.fix.ans)}</p><ul>${c.fix.opts.map((o, k) => `<li>${k ? esc(o) : `<b>${esc(o)}</b>`}</li>`).join('')}</ul><p>${esc(c.fix.why)}</p><p class="ask">${esc(c.write.ask)} [2]</p><ul>${c.write.points.map(p => `<li>${esc(p)} [1]</li>`).join('')}</ul><p>One 2-mark answer: ${esc(c.write.model)}</p></section>`).join('')}</div>`);
}
if (new URLSearchParams(location.search).get('teacher') === '1') teacher(); else home();
})();
