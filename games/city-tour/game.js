/* City Tour. No network calls: progress lives in localStorage, the Google Form is the record. */
(function () {
'use strict';
/* The class Form and its pre-fill entries (see FORM_SPEC.md). */
const SEND_FORM = { url: 'https://docs.google.com/forms/d/e/1FAIpQLScWdRtytwMc-pBcF0dyaU9b3yWx-OCnj52wGIqzCm1ZWbTfrg/viewform',
  entries: { lamps: 'entry.692202564', stops: 'entry.830833063', writing: 'entry.1670623196' } };
const STOPS = window.CityTourData.STOPS, KEY = 'ds-city-tour-v1', app = document.getElementById('app');
const Q = {}; STOPS.forEach(s => s.qs.forEach(q => { Q[q.id] = { q, s }; }));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* State: q[id] = 'first' (right first time) | 'miss' | 'fixed'; stops[id] = {done, slips, recap, text, ticks} */
function load() {
  const S = { q: {}, stops: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const id in Q) if (raw.q && ['first', 'miss', 'fixed'].includes(raw.q[id])) S.q[id] = raw.q[id];
    for (const s of STOPS) { const r = raw.stops && raw.stops[s.id]; if (r && typeof r === 'object') S.stops[s.id] = { done: !!r.done, slips: Number(r.slips) || 0, recap: !!r.recap, text: String(r.text || '').slice(0, 1500), ticks: [!!(r.ticks && r.ticks[0]), !!(r.ticks && r.ticks[1])] }; }
  } catch (e) { /* damaged or blocked storage: start fresh */ }
  return S;
}
let S = load(), saveFailed = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; } catch (e) { saveFailed = true; } };
const rec = s => S.stops[s.id] || (S.stops[s.id] = { done: false, slips: 0, recap: false, text: '', ticks: [false, false] });
const done = s => !!(S.stops[s.id] && S.stops[s.id].done);
const lit = () => STOPS.filter(done).length;
const misses = () => Object.keys(Q).filter(id => S.q[id] === 'miss');
const firsts = s => s.qs.filter(q => S.q[q.id] === 'first').length;
const suggested = () => STOPS.find(s => !done(s));

function show(html, focus) {
  app.innerHTML = html;
  document.getElementById('score').textContent = lit() + ' of ' + STOPS.length + ' lamps lit';
  window.scrollTo(0, 0);
  const h = app.querySelector(focus || 'h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
}
const on = (sel, fn) => app.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));

function mapHtml(next) {
  const holes = STOPS.filter(done).map(s => `<circle cx="${s.x * 15.36}" cy="${s.y * 10.24}" r="190" fill="url(#g)"/>`).join('');
  const dark = lit() === STOPS.length ? 0 : .62;
  return `<div class="map"><img src="../../journey/art/bellwater.webp" alt="" width="1536" height="1024">
  <svg viewBox="0 0 1536 1024" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="g"><stop offset=".35" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <mask id="m"><rect width="1536" height="1024" fill="#fff"/>${holes}</mask></defs><rect width="1536" height="1024" fill="#0b1f38" opacity="${dark}" mask="url(#m)"/></svg>
  ${STOPS.map((s, i) => `<button type="button" class="pin${done(s) ? ' lit' : ''}${s === next ? ' next' : ''}" data-stop="${s.id}" style="left:${s.x}%;top:${s.y}%" aria-label="${esc(s.place)}: ${esc(s.topic)}${done(s) ? ', lamp lit' : ''}"><i>${i + 1}</i><b>${esc(s.place)} · ${esc(s.topic)}</b></button>`).join('')}</div>`;
}

function home() {
  const next = suggested(), m = misses().length, n = lit();
  show(`<h1>City Tour</h1>
  <div class="home"><div>${mapHtml(next)}</div>
  <div class="side">
    ${n === 0 ? `<p class="lead">Bellwater has gone dark. Each place runs on a digital system. Explain how it works, and its lamp comes back on.</p>
    <div class="jk-ican">Each stop takes about 4 minutes: put the steps in order, answer 3 questions, then write one 2-mark answer. Work from memory first. That is what helps it stick.</div>`
    : n === STOPS.length ? `<p class="lead"><b>Every lamp is lit.</b> ${m ? 'You still have questions to fix.' : 'You have visited every topic. Come back in a week and see what you still remember.'}</p>`
    : `<p class="lead">${n} ${n === 1 ? 'lamp is' : 'lamps are'} lit. Go where you feel least sure.</p>`}
    <div class="acts">
      ${next ? `<button type="button" class="jk-btn jk-primary" data-stop="${next.id}">${n ? 'Next stop' : 'Start'}: ${esc(next.place)}</button>` : ''}
      ${m ? `<button type="button" class="jk-btn jk-gold" id="fix">Fix ${m} missed ${m === 1 ? 'question' : 'questions'}</button>` : ''}
      ${n ? '<button type="button" class="jk-btn jk-soft" id="report">See my results</button>' : ''}
    </div>
    ${saveFailed ? '<p class="jk-fb no">This browser is not saving your progress. Copy your results before you close the page.</p>' : ''}
  </div></div>
  <section class="all"><h2>All 15 stops</h2><ol class="stops">${STOPS.map((s, i) => `<li><button type="button" data-stop="${s.id}"><span>${i + 1}</span><span>${esc(s.topic)}<br><small>${esc(s.place)}</small></span><small>${done(s) ? firsts(s) + '/3 first try' : 'Dark'}</small></button></li>`).join('')}</ol></section>`);
  on('[data-stop]', el => start(STOPS.find(s => s.id === el.dataset.stop)));
  on('#fix', () => fix()); on('#report', report);
}

/* Close-up of the stop's place, cut from the same map picture. */
const view = (s, bright) => { const z = 4, p = v => Math.max(0, Math.min(100, (v * z - 50) / (z - 1))); return `<div class="view${bright ? ' bright' : ''}" role="img" aria-label="${esc(s.place)}, ${bright ? 'lit up' : 'in the dark'}" style="background-position:${p(s.x)}% ${p(s.y)}%"></div>`; };
const dots = (i, n) => `<ol class="dots" aria-label="Step ${i + 1} of ${n}">${Array.from({ length: n }, (_, k) => `<li class="${k <= i ? 'on' : ''}"></li>`).join('')}</ol>`;
const frame = (s, i, body) => `<div class="stage">${dots(i, 5)}<div class="jk-panel"><div class="jk-kicker">${esc(s.place)} · ${esc(s.topic)}</div>${body}</div>
  <div class="row"><button type="button" class="jk-btn jk-soft jk-small" id="leave">Back to the map</button></div></div>`;
const leave = () => on('#leave', home);

/* One multiple-choice question. after(right) runs on Next. */
function ask(id, wrap, after) {
  const { q } = Q[id], order = shuffle(q.choices);
  show(wrap(`<h2 class="stem">${esc(q.stem)}</h2><div class="opts">${order.map((c, i) => `<button type="button" class="opt" data-i="${i}">${esc(c)}</button>`).join('')}</div><div id="fb" role="status"></div>`));
  leave();
  on('.opt', el => {
    const right = order[+el.dataset.i] === q.choices[0];
    app.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (order[+b.dataset.i] === q.choices[0]) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', '<em>Right answer</em>'); } });
    if (!right) { el.classList.add('wrong'); el.insertAdjacentHTML('beforeend', '<em>Your answer</em>'); }
    if (right) S.q[id] = !S.q[id] ? 'first' : S.q[id] === 'miss' ? 'fixed' : S.q[id]; else S.q[id] = 'miss';
    save();
    document.getElementById('fb').innerHTML = `<div class="jk-fb ${right ? 'ok' : 'no'}"><b>${right ? 'Right.' : 'Not yet.'}</b> ${esc(q.why)}${right ? '' : ' This one will come back later.'}</div><button type="button" class="jk-btn jk-primary" id="next">Next</button>`;
    on('#next', () => after(right)); document.getElementById('next').focus();
  });
}

function start(s) {
  rec(s);
  /* A missed question from another stop comes back before the new stop begins. */
  const old = misses().find(id => Q[id].s !== s);
  if (old) return ask(old, body => `<div class="stage"><div class="jk-panel"><div class="jk-kicker">One from earlier · ${esc(Q[old].s.topic)}</div>${body}</div><div class="row"><button type="button" class="jk-btn jk-soft jk-small" id="leave">Back to the map</button></div></div>`, () => intro(s));
  intro(s);
}

function intro(s) {
  show(frame(s, 0, `${view(s, done(s))}<h2>${esc(s.scene)}</h2><p>Try this stop from memory. Stuck on the words? Read the recap first.</p>
  <div class="row"><button type="button" class="jk-btn jk-primary" id="go">Try from memory</button><button type="button" class="jk-btn jk-soft" id="recap">Read the recap first</button></div>`));
  leave(); on('#go', () => chain(s)); on('#recap', () => {
    rec(s).recap = true; save();
    show(frame(s, 0, `<h2>${esc(s.topic)}: four ideas to know</h2><table class="recap">${s.recap.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</table><button type="button" class="jk-btn jk-primary" id="go">Hide it and start</button>`));
    leave(); on('#go', () => chain(s));
  });
}

function chain(s) {
  const steps = s.chain.steps; let order; do order = shuffle(steps); while (order[0] === steps[0]);
  let at = 0, slips = 0;
  show(frame(s, 0, `<h2 class="stem">${esc(s.chain.title)}</h2><p>Click the steps in order, first to last.</p><ol class="chain" id="built"></ol><div class="opts" id="pool"></div><div id="fb" role="status"></div>`));
  leave();
  const built = document.getElementById('built'), pool = document.getElementById('pool'), fb = document.getElementById('fb');
  const draw = () => { built.innerHTML = steps.slice(0, at).map(t => `<li>${esc(t)}</li>`).join('') + (at < 5 ? `<li class="empty">What happens ${at ? 'next' : 'first'}?</li>` : ''); };
  pool.innerHTML = order.map((t, i) => `<button type="button" class="opt" data-i="${i}">${esc(t)}</button>`).join('');
  draw();
  on('#pool .opt', el => {
    if (order[+el.dataset.i] !== steps[at]) { slips++; fb.innerHTML = `<div class="jk-fb no"><b>Not yet.</b> ${at ? `The last step was "${esc(steps[at - 1])}". What does that make possible?` : 'Something has to happen before that. What starts it all?'}</div>`; return; }
    at++; el.remove(); fb.innerHTML = ''; draw();
    if (at < 5) return pool.querySelector('button').focus();
    const r = rec(s); if (!r.done) r.slips = slips; save();
    fb.innerHTML = `<div class="jk-fb ok"><b>That is the whole system.</b> ${slips ? 'Say the steps to yourself once, without looking.' : 'No wrong turns.'}</div><button type="button" class="jk-btn jk-primary" id="next">Next</button>`;
    on('#next', () => question(s, 0)); document.getElementById('next').focus();
  });
}

const question = (s, i) => i < 3 ? ask(s.qs[i].id, body => frame(s, i + 1, body), () => question(s, i + 1)) : write(s);

function write(s) {
  const r = rec(s);
  show(frame(s, 4, `<h2 class="stem">${esc(s.write.ask)} [2]</h2><p>"Outline" asks for a short account. Make two clear points, and use the exact term. One or two sentences is enough.</p>
  <label for="ans"><b>Your answer</b></label><textarea id="ans" maxlength="1500">${esc(r.text)}</textarea><div id="fb" role="status"></div>
  <div class="row"><button type="button" class="jk-btn jk-primary" id="check">Check my answer</button></div>`));
  leave();
  const box = document.getElementById('ans'); box.addEventListener('input', () => { r.text = box.value; save(); });
  on('#check', () => {
    r.text = box.value.trim(); save();
    if (r.text.split(/\s+/).length < 8) { document.getElementById('fb').innerHTML = '<div class="jk-fb wait">Write at least one full sentence first. A guess is fine.</div>'; return box.focus(); }
    mark(s);
  });
}

function mark(s) {
  const r = rec(s);
  show(frame(s, 4, `<h2>Mark your own answer</h2><p class="jk-question">${esc(s.write.ask)} [2]</p><div class="jk-strip" style="white-space:pre-wrap;margin-bottom:12px">${esc(r.text)}</div>
  <p>Tick a point only if your words say it.</p>
  ${s.write.points.map((p, i) => `<label class="tick"><input type="checkbox" data-t="${i}"${r.ticks[i] ? ' checked' : ''}><span>${esc(p)} [1]</span></label>`).join('')}
  <details><summary><b>See one good answer</b></summary><p style="margin-top:8px">${esc(s.write.model)}</p></details>
  <div class="row"><button type="button" class="jk-btn jk-soft" id="edit">Improve my answer</button><button type="button" class="jk-btn jk-gold" id="light">Light the lamp</button></div>`));
  leave();
  app.querySelectorAll('[data-t]').forEach(c => c.addEventListener('change', () => { r.ticks[+c.dataset.t] = c.checked; save(); }));
  on('#edit', () => write(s)); on('#light', () => { r.done = true; save(); finished(s); });
}

function finished(s) {
  const next = suggested(), wrong = s.qs.filter(q => S.q[q.id] === 'miss').length;
  show(frame(s, 4, `${view(s, true)}<h2>The lamp is lit: ${esc(s.place)}</h2><p>${firsts(s)} of 3 questions right on the first try. ${wrong ? `${wrong} to fix. ${next ? 'It comes back at a later stop.' : 'Fix it from the map.'}` : 'Nothing to fix here.'}</p>
  <div class="row">${next ? `<button type="button" class="jk-btn jk-primary" id="on">Next stop: ${esc(next.place)}</button>` : ''}</div>`));
  leave(); on('#on', () => start(next));
}

function fix() {
  const list = misses(); let i = 0;
  const step = () => i >= list.length ? home() : ask(list[i], body => `<div class="stage"><div class="jk-panel"><div class="jk-kicker">Fix ${i + 1} of ${list.length} · ${esc(Q[list[i]].s.topic)}</div>${body}</div><div class="row"><button type="button" class="jk-btn jk-soft jk-small" id="leave">Back to the map</button></div></div>`, () => { i++; step(); });
  step();
}

function report() {
  const did = STOPS.filter(done), ids = did.flatMap(s => s.qs.map(q => q.id)), c = v => ids.filter(id => S.q[id] === v).length;
  const line = s => `${s.topic}: ${firsts(s)}/3 first try, ${s.qs.filter(q => S.q[q.id] === 'miss').length} still to fix, wrong turns in the steps: ${rec(s).slips}, ${rec(s).ticks.filter(Boolean).length}/2 self-marked${rec(s).recap ? ', read the recap' : ''}`;
  const weak = [...did].sort((a, b) => firsts(a) - firsts(b)).filter(s => firsts(s) < 3).slice(0, 3);
  show(`<div class="stage"><h1>My results</h1>
  <div class="jk-panel"><p class="lead"><b>${did.length} of ${STOPS.length} lamps lit.</b> ${c('first')} of ${ids.length} questions right on the first try, ${c('fixed')} fixed later, ${c('miss')} still to fix.</p>
  ${weak.length ? `<p><b>Look at these again:</b> ${weak.map(s => esc(s.topic)).join(', ')}.</p>` : ''}
  <p>This is practice, not a grade.</p></div><div id="send" style="margin-top:16px"></div>
  <div class="row"><button type="button" class="jk-btn jk-soft" id="leave">Back to the map</button><button type="button" class="jk-btn jk-soft" id="reset">Start over</button></div><div id="fb" role="status"></div></div>`);
  leave();
  window.JKSend.mount(document.getElementById('send'), { lab: 'City Tour', form: SEND_FORM, fields: [
    { key: 'lamps', label: 'Lamps lit', value: () => did.length + ' of ' + STOPS.length },
    { key: 'stops', label: 'My stops', value: () => did.map(line).join('\n') },
    { key: 'writing', label: 'My 2-mark answers', value: () => did.map(s => s.topic + ': ' + rec(s).text).join('\n\n') } ] });
  on('#reset', () => {
    document.getElementById('fb').innerHTML = '<div class="jk-fb no">This clears every lamp and answer in this browser. <button type="button" class="jk-btn jk-soft jk-small" id="sure">Yes, clear it</button></div>';
    on('#sure', () => { S = { q: {}, stops: {} }; save(); home(); }); document.getElementById('sure').focus();
  });
}

function teacher() {
  show(`<div class="teach"><h1>City Tour: answers for teachers</h1><p>In the game, the choices are shuffled. The right one is in bold here.</p>${STOPS.map((s, i) => `<section class="jk-panel"><h2>${i + 1}. ${esc(s.place)} · ${esc(s.topic)} (${s.code})</h2><p><b>${esc(s.chain.title)}</b></p><ol>${s.chain.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>${s.qs.map(q => `<p>${esc(q.stem)}</p><ul>${q.choices.map((c, k) => `<li>${k ? esc(c) : `<b>${esc(c)}</b>`}</li>`).join('')}</ul><p>${esc(q.why)}</p>`).join('')}<p><b>${esc(s.write.ask)} [2]</b></p><ul>${s.write.points.map(p => `<li>${esc(p)} [1]</li>`).join('')}</ul><p>One good answer: ${esc(s.write.model)}</p></section>`).join('')}</div>`);
}
if (new URLSearchParams(location.search).get('teacher') === '1') teacher(); else home();
})();
