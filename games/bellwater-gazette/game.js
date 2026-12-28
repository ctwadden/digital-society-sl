/* Bellwater Gazette. No network calls: progress lives in localStorage, the Google Form is the record. */
(function () {
'use strict';
/* The class Form and its pre-fill entries. */
const SEND_FORM = { url: 'https://docs.google.com/forms/d/e/1FAIpQLSdsEaTmghgclwqn991aeorPBo0u2pLj3s6rvGKjy6tX7W164g/viewform',
  entries: { editions: 'entry.1578868874', lines: 'entry.1029327120', writing: 'entry.1670091148' } };
const { EDITIONS } = window.GazetteData, KEY = 'ds-gazette-v1', app = document.getElementById('app');
/* An edition's steps in order. Questions are 'c0'..'c2' (fact check) and 'l0','l1' (link the evidence). */
const STEPS = ['read', 'c0', 'c1', 'c2', 'sort', 'l0', 'l1', 'write', 'mark'], QS = STEPS.filter(s => /^[cl]\d$/.test(s));
const byId = id => EDITIONS.find(e => e.id === id), item = (e, k) => (k[0] === 'c' ? e.checks : e.links)[+k[1]];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* q['market:c0'] = 'first' | 'miss' | 'fixed'; ed[id] = {at, done, sorted, slips, head, text, ticks} */
const blank = () => ({ at: 0, done: false, sorted: 0, slips: 0, head: '', text: '', ticks: [false, false, false, false] });
const int = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
function load() {
  const S = { q: {}, ed: {}, learned: false };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    S.learned = !!raw.learned;
    for (const e of EDITIONS) {
      for (const k of QS) { const v = raw.q && raw.q[e.id + ':' + k]; if (['first', 'miss', 'fixed'].includes(v)) S.q[e.id + ':' + k] = v; }
      const r = raw.ed && raw.ed[e.id];
      if (r && typeof r === 'object') S.ed[e.id] = { at: int(r.at, STEPS.length - 1), done: !!r.done, sorted: int(r.sorted, 6), slips: int(r.slips, 6), head: String(r.head || '').slice(0, 80), text: String(r.text || '').slice(0, 1800), ticks: [0, 1, 2, 3].map(i => !!(r.ticks && r.ticks[i])) };
    }
  } catch (x) { /* damaged or blocked storage: start fresh */ }
  return S;
}
let S = load(), saveFailed = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; } catch (x) { saveFailed = true; } };
const rec = e => S.ed[e.id] || (S.ed[e.id] = blank());
const done = e => !!(S.ed[e.id] && S.ed[e.id].done), count = () => EDITIONS.filter(done).length;
const misses = () => EDITIONS.flatMap(e => QS.map(k => e.id + ':' + k)).filter(id => S.q[id] === 'miss');
const firsts = e => QS.filter(k => S.q[e.id + ':' + k] === 'first').length, ticked = e => rec(e).ticks.filter(Boolean).length;
const next = () => EDITIONS.find(e => !done(e));

function show(html) {
  app.innerHTML = html;
  document.getElementById('score').textContent = count() + ' of ' + EDITIONS.length + ' editions printed';
  window.scrollTo(0, 0);
  const h = app.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
}
const on = (sel, fn) => app.querySelectorAll(sel).forEach(el => el.addEventListener('click', () => fn(el)));
const leave = () => on('#leave', home);
const say = html => { document.getElementById('fb').innerHTML = html; };
const pic = e => `<div class="pic" style="background-position:${e.pos}"></div>`;

function home() {
  const n = next(), m = misses().length, k = count(), going = n && S.ed[n.id] && S.ed[n.id].at > 0;
  show(`<h1>Bellwater Gazette</h1>
  <p class="lead">${k === EDITIONS.length ? `<b>All three editions are printed.</b> ${m ? 'You still have some questions to fix.' : 'Come back in a week and rewrite one lead story without looking.'}` : 'You are the editor of the town paper. Check the sources, sort the evidence, then write the lead story. It is the same work as Paper 2. Each edition takes about 20 minutes, and you can stop and come back.'}</p>
  <div class="acts">${!S.learned ? '<button type="button" class="jk-btn jk-primary" data-learn>Start: how Paper 2 works</button>' : n ? `<button type="button" class="jk-btn jk-primary" data-ed="${n.id}">${going ? 'Carry on with' : 'Open'} edition ${n.n}</button>` : ''}
  ${m ? `<button type="button" class="jk-btn jk-gold" id="fix">Fix ${m} ${m === 1 ? 'miss' : 'misses'}</button>` : ''}${k ? '<button type="button" class="jk-btn jk-soft" id="report">See my results</button>' : ''}${S.learned ? '<button type="button" class="jk-btn jk-soft" data-learn>How Paper 2 works</button>' : ''}</div>
  <div class="papers">${EDITIONS.map(e => `<button type="button" class="paper${e === n ? ' next' : ''}" data-ed="${e.id}"><span class="mast">Bellwater Gazette</span>${pic(e)}<span class="hl">${esc(done(e) && rec(e).head || e.title)}</span><span>${esc(e.brief)}</span><small>Edition ${e.n} · ${esc(e.skill)} · ${done(e) ? 'Printed' : S.ed[e.id] && S.ed[e.id].at ? 'Started' : 'Not started'}</small></button>`).join('')}</div>
  ${saveFailed ? '<p class="jk-fb no">This browser is not saving your progress. Copy your results before you close the page.</p>' : ''}`);
  on('[data-ed]', el => open(byId(el.dataset.ed))); on('[data-learn]', () => learn(0)); on('#fix', fix); on('#report', report);
}

const dots = (i, n) => `<ol class="dots" aria-label="Step ${i + 1} of ${n}">${Array.from({ length: n }, (_, k) => `<li class="${k <= i ? 'on' : ''}"></li>`).join('')}</ol>`;
const back = '<div class="row"><button type="button" class="jk-btn jk-soft jk-small" id="leave">Back to the newsroom</button></div>';
function source(s) {
  return `<article class="src"><h3>Source ${s.k} · ${esc(s.who)}, ${esc(s.kind)}</h3>${s.text ? `<p>${esc(s.text)}</p>` : ''}
  ${s.bars ? s.bars.map(([l, v]) => `<div class="bar"><span>${esc(l)}</span><i style="width:${v}%"></i><b>${v}%</b></div>`).join('') : ''}
  ${s.steps ? `<ol>${s.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
  ${s.table ? `<table><tr>${s.table[0].map(t => t ? `<th scope="col">${esc(t)}</th>` : '<td></td>').join('')}</tr>${s.table.slice(1).map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>` : ''}
  ${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}</article>`;
}
const sources = (e, two) => `<section class="srcs${two ? ' two' : ''}" aria-label="Sources">${e.sources.map(source).join('')}</section>`;
/* Sources stay beside every task; on a phone they fold away above it. */
const narrow = () => window.matchMedia('(max-width:900px)').matches;
const desk = (e, i, label, body) => `${i == null ? '' : dots(i, STEPS.length)}<div class="desk">${narrow() ? `<details class="keep"><summary>Look at the sources</summary>${sources(e)}</details>` : sources(e)}<div><div class="jk-panel"><div class="jk-kicker">${esc(label)}</div>${body}</div>${back}</div></div>`;

const LEARN = [
  `<h2>Paper 2 is an editor's job</h2><p>You get four sources about one digital system. You answer all four questions about them.</p><table class="terms"><tr><th scope="row">Question 1 [2]</th><td>Find it in a source. Short and exact.</td></tr><tr><th scope="row">Question 2 [4]</th><td>Explain it. Join your points with <i>because</i> and <i>so</i>.</td></tr><tr><th scope="row">Question 3 [6]</th><td>Compare two sources, then say what it means for the group in the question.</td></tr><tr><th scope="row">Question 4 [12]</th><td>Use all the sources and your own knowledge to reach a judgement. This is half the paper.</td></tr></table>`,
  `<h2>By theme, not by source</h2><p>A school is testing a robot floor cleaner.</p><div class="vs"><div class="sample"><b>A list: weaker</b>Source A says the robot is quiet. Source B says it stopped 12 times. Source C says the caretaker likes it.</div><div class="sample"><b>A theme: stronger</b>The robot saves work only when it keeps going. The caretaker likes it (C), but it stopped 12 times (B), and each time a person had to restart it.</div></div><p>The first goes through the sources one by one. The second makes one point and brings in the sources that speak to it.</p>`,
  `<h2>One step further</h2><p>Say what happens now, then what it could lead to. Stay realistic.</p><div class="sample"><b>From the source</b>The robot stopped 12 times.</div><div class="sample"><b>One step further</b>If it keeps stopping, the caretaker may go back to the mop, and the school will have paid for a robot nobody uses.</div><div class="sample"><b>Too far</b>Robots will take over every school.</div>`
];
function learn(i) {
  show(`<div class="stage">${dots(i, 3)}<div class="jk-panel"><div class="jk-kicker">How Paper 2 works</div>${LEARN[i]}<div class="row"><button type="button" class="jk-btn jk-primary" id="next">${i < 2 ? 'Next' : 'Go to the newsroom'}</button></div></div>${back}</div>`);
  leave(); on('#next', () => { if (i < 2) return learn(i + 1); S.learned = true; save(); const n = next(); n ? open(n) : home(); });
}

function ask(e, k, frame, after) {
  const it = item(e, k), id = e.id + ':' + k, opts = shuffle(it.opts);
  show(frame(`<h2 class="q">${esc(it.q)}</h2><div class="opts">${opts.map((o, i) => `<button type="button" class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="fb" role="status"></div>`));
  leave();
  on('.opt', el => {
    const right = opts[+el.dataset.i] === it.opts[0];
    app.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (opts[+b.dataset.i] === it.opts[0]) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', '<em>Right answer</em>'); } });
    if (!right) { el.classList.add('wrong'); el.insertAdjacentHTML('beforeend', '<em>Your answer</em>'); }
    if (right) S.q[id] = !S.q[id] ? 'first' : S.q[id] === 'miss' ? 'fixed' : S.q[id]; else S.q[id] = 'miss';
    save();
    say(`<div class="jk-fb ${right ? 'ok' : 'no'}"><b>${right ? 'Right.' : 'Not yet.'}</b> ${esc(it.why)}${right ? '' : ' This one will come back later.'}</div><button type="button" class="jk-btn jk-primary" id="next">Next</button>`);
    on('#next', () => after()); const b = document.getElementById('next'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
  });
}
const again = (label, id, after) => { const [eid, k] = id.split(':'), e = byId(eid); ask(e, k, body => desk(e, null, `${label} · Edition ${e.n}`, body), after); };

function open(e) {
  if (!S.learned) return learn(0);
  if (done(e)) return front(e);
  const r = rec(e), old = r.at === 0 && misses().find(id => !id.startsWith(e.id + ':'));   // one earlier miss comes back first
  if (old) return again('One from earlier', old, () => step(e, 0));
  step(e, r.at);
}
const LABEL = { read: 'Read', c: 'Fact check', sort: 'Theme board', l: 'Link the evidence', write: 'Lead story', mark: 'Editor\'s check' };
const kicker = (e, k) => `Edition ${e.n} · ${LABEL[k] || LABEL[k[0]]}`;
function step(e, i) {
  const r = rec(e), k = STEPS[i]; r.at = i; save();
  if (k === 'read') {
    show(`${dots(0, STEPS.length)}<div class="jk-kicker">${esc(kicker(e, k))} · ${esc(e.topic)}</div><h2>${esc(e.title)}</h2><p class="lead">${esc(e.brief)} As you read, ask: who made this, and what do they want?</p>${sources(e, true)}<div class="row"><button type="button" class="jk-btn jk-primary" id="next">I have read all four</button><button type="button" class="jk-btn jk-soft" id="leave">Back to the newsroom</button></div>`);
    leave(); return on('#next', () => step(e, 1));
  }
  if (k === 'sort') return sort(e);
  if (k === 'write') return write(e);
  if (k === 'mark') return r.text ? check(e) : write(e);
  ask(e, k, body => desk(e, i, kicker(e, k), body), () => step(e, i + 1));
}

function sort(e) {
  const r = rec(e), i = r.sorted, c = e.clips[i], end = i >= e.clips.length;
  const board = `<div class="board">${e.themes.map((t, k) => `<div><b>${esc(t)}</b>${e.clips.slice(0, i).filter(x => x.theme === k).map(x => `<span><strong>${x.s}</strong> ${esc(x.t)}</span>`).join('')}</div>`).join('')}</div>`;
  show(desk(e, STEPS.indexOf('sort'), kicker(e, 'sort'), end
    ? `<h2 class="q">Your theme board is full</h2><p>Read down each theme, not across the sources. Each one could become a paragraph.</p>${board}<div class="row"><button type="button" class="jk-btn jk-primary" id="next">Next</button></div>`
    : `<h2 class="q">Which theme does this belong to? (${i + 1} of ${e.clips.length})</h2><div class="clip">${esc(c.t)} <small>(Source ${c.s})</small></div><div class="opts">${e.themes.map((t, k) => `<button type="button" class="opt" data-i="${k}">${esc(t)}</button>`).join('')}</div><div id="fb" role="status"></div>${i ? board : ''}`));
  leave(); on('#next', () => step(e, STEPS.indexOf('sort') + 1));
  if (end) return;
  let slipped = false;
  on('.opt', el => {
    if (+el.dataset.i === c.theme) { r.sorted++; if (slipped) r.slips++; save(); return sort(e); }
    slipped = true; el.disabled = true; el.classList.add('wrong');
    say('<div class="jk-fb no">Not that one. Ask what question this fact helps to answer, then try again.</div>');
  });
}

function write(e) {
  const r = rec(e); r.at = STEPS.indexOf('write'); save();
  show(desk(e, r.at, kicker(e, 'write'), `<h2 class="ask">${esc(e.write.q)} [${e.write.marks}]</h2><p><b>${esc(e.write.part)}</b></p>
  <label for="ans"><b>Your lead story</b></label><textarea id="ans" maxlength="1800" style="min-height:150px">${esc(r.text)}</textarea>
  <label for="head"><b>Headline.</b> Be fair to every source.</label><input id="head" class="head" maxlength="80" value="${esc(r.head)}" autocomplete="off">
  <details${e.n === 1 ? ' open' : ''}><summary><b>Sentence starters</b></summary><p style="margin:6px 0 0;white-space:pre-wrap">${esc(e.write.starter)}</p></details><div id="fb" role="status"></div>
  <div class="row"><button type="button" class="jk-btn jk-primary" id="check">Check my story</button></div>`));
  leave();
  const box = document.getElementById('ans'), head = document.getElementById('head'), keep = () => { r.text = box.value; r.head = head.value; save(); };
  box.addEventListener('input', keep); head.addEventListener('input', keep);
  on('#check', () => { r.text = box.value.trim(); r.head = head.value.trim(); save();
    if (r.text.split(/\s+/).length < 25) { say('<div class="jk-fb wait">Write at least two or three sentences first. The sentence starters can help.</div>'); return box.focus(); }
    if (!r.head) { say('<div class="jk-fb wait">Your story needs a headline.</div>'); return head.focus(); }
    step(e, STEPS.indexOf('mark')); });
}

function check(e) {
  const r = rec(e);
  show(`<div class="stage">${dots(STEPS.length - 1, STEPS.length)}<div class="jk-panel"><div class="jk-kicker">${esc(kicker(e, 'mark'))}</div><h2>Check it before it prints</h2><div class="sample" style="white-space:pre-wrap;overflow-wrap:anywhere"><b>${esc(r.head)}</b>${esc(r.text)}</div>
  <p>Tick a box only if you can point to the words that do it.</p>${e.write.points.map((p, i) => `<label class="tick"><input type="checkbox" data-t="${i}"${r.ticks[i] ? ' checked' : ''}><span>${esc(p)}</span></label>`).join('')}
  <details><summary><b>See one strong example</b></summary><p style="margin-top:8px;white-space:pre-wrap">${esc(e.write.model)}</p></details>
  <div class="row"><button type="button" class="jk-btn jk-soft" id="edit">Improve my story</button><button type="button" class="jk-btn jk-gold" id="finish">Print the front page</button></div></div>${back}</div>`);
  leave();
  app.querySelectorAll('[data-t]').forEach(b => b.addEventListener('change', () => { r.ticks[+b.dataset.t] = b.checked; save(); }));
  on('#edit', () => write(e)); on('#finish', () => { r.done = true; save(); front(e); });
}

function front(e) {
  const r = rec(e), n = next(), low = r.ticks.indexOf(false);
  show(`<div class="front"><div class="mast">Bellwater Gazette</div><div class="strap"><span>Edition ${e.n}</span><span>${esc(e.topic)}</span></div><h2>${esc(r.head)}</h2>${pic(e)}<div class="story">${esc(r.text)}</div></div>
  <div class="stage" style="margin-top:16px"><div class="jk-panel"><p>You ticked <b>${ticked(e)} of 4</b> editor's checks, and got ${firsts(e)} of 5 questions right on the first try.${low >= 0 ? ` <b>To make it stronger, work on this check:</b> ${esc(e.write.points[low])}.` : ''}</p>
  <div class="row">${n ? `<button type="button" class="jk-btn jk-primary" id="on">Open edition ${n.n}</button>` : ''}<button type="button" class="jk-btn jk-soft" id="edit">Improve my story</button><button type="button" class="jk-btn jk-soft" id="leave">Back to the newsroom</button></div></div></div>`);
  leave(); on('#on', () => open(n)); on('#edit', () => write(e));
}

function fix() {
  const list = misses(); let i = 0;
  const go = () => i >= list.length ? home() : again(`Fix ${i + 1} of ${list.length}`, list[i], () => { i++; go(); });
  go();
}

function report() {
  const did = EDITIONS.filter(done), sum = (ks) => did.reduce((n, e) => n + ks.filter(k => S.q[e.id + ':' + k] === 'first').length, 0), N = did.length;
  const line = e => `${e.title}: ${firsts(e)}/5 questions first try, ${6 - rec(e).slips}/6 facts sorted first try, ${ticked(e)}/4 editor's checks`;
  show(`<div class="stage"><h1>My results</h1><div class="jk-panel"><p class="lead"><b>${N} of ${EDITIONS.length} editions printed.</b></p>
  <ul><li>Checking sources: ${sum(['c0', 'c1', 'c2'])} of ${N * 3} right first try</li><li>Sorting by theme: ${did.reduce((n, e) => n + 6 - rec(e).slips, 0)} of ${N * 6} right first try</li><li>Linking the evidence: ${sum(['l0', 'l1'])} of ${N * 2} right first try</li></ul>
  <p>This is practice, not a grade.</p></div><div id="send" style="margin-top:16px"></div>
  <div class="row"><button type="button" class="jk-btn jk-soft" id="leave">Back to the newsroom</button><button type="button" class="jk-btn jk-soft" id="reset">Start over</button></div><div id="fb" role="status"></div></div>`);
  leave();
  window.JKSend.mount(document.getElementById('send'), { lab: 'Bellwater Gazette', form: SEND_FORM, fields: [
    { key: 'editions', label: 'Editions printed', value: () => `${N} of ${EDITIONS.length}` },
    { key: 'lines', label: 'My editions', value: () => did.map(line).join('\n') },
    { key: 'writing', label: 'My lead stories', value: () => did.map(e => `${rec(e).head}\n${rec(e).text}`).join('\n\n') } ] });
  on('#reset', () => { say('<div class="jk-fb no">This clears every edition and story in this browser. <button type="button" class="jk-btn jk-soft jk-small" id="sure">Yes, clear it</button></div>');
    on('#sure', () => { S = { q: {}, ed: {}, learned: S.learned }; save(); home(); }); document.getElementById('sure').focus(); });
}

function teacher() {
  const q = it => `<p><b>${esc(it.q)}</b></p><ul>${it.opts.map((o, k) => `<li>${k ? esc(o) : `<b>${esc(o)}</b>`}</li>`).join('')}</ul><p>${esc(it.why)}</p>`;
  show(`<div class="teach"><h1>Bellwater Gazette: answers for teachers</h1><p>In the game, the choices are shuffled. The right one is in bold here. The editor's checks are our own, not an IB markscheme.</p>${EDITIONS.map(e => `<section class="jk-panel"><h2>Edition ${e.n}: ${esc(e.title)}</h2>${sources(e, true)}<h3>Fact check</h3>${e.checks.map(q).join('')}<h3>Theme board</h3>${e.themes.map((t, k) => `<p><b>${esc(t)}</b> ${e.clips.filter(c => c.theme === k).map(c => `${c.s}: ${esc(c.t)}`).join(' ')}</p>`).join('')}<h3>Link the evidence</h3>${e.links.map(q).join('')}<h3>Lead story</h3><p class="ask">${esc(e.write.q)} [${e.write.marks}]</p><p>${esc(e.write.part)}</p><ul>${e.write.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><p style="white-space:pre-wrap">${esc(e.write.model)}</p></section>`).join('')}</div>`);
}
if (new URLSearchParams(location.search).get('teacher') === '1') teacher(); else home();
})();
