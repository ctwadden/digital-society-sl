// Packet Run data test. Run: node games/packet-run/test_data.mjs
// Proves every hop, label, threat and defence the game can show traces to the card block,
// that spam filters only work on email, and that the page makes no network calls.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, 'index.html'), 'utf8');

// The SHA-256 of the Route Builder card block this game was built from (7 Dec 2026).
const PINNED = '73721e2a53397b89d98c607d0d9a1b934761f6bdec6d0b267846c33c4b89a70e';
const SOURCE = join(homedir(), 'App/.scratch/ibds-s04-computers/games/route-builder/index.html');

let passed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log('ok  ', name); }
  catch (e) { console.error('FAIL', name, '\n     ', e.message); process.exitCode = 1; }
}
function block(src, id) {
  const m = src.match(new RegExp(`<script id="${id}"[^>]*>\\n?([\\s\\S]*?)</script>`));
  assert.ok(m, `no <script id="${id}"> block`);
  return m[1];
}
const cardRaw = html.match(/<script id="card-data" type="application\/json">\n([\s\S]*?)<\/script>/)[1];
const DATA = JSON.parse(cardRaw);
const GAME = JSON.parse(block(html, 'game-data'));
const engineSrc = block(html, 'engine');
const gameSrc = block(html, 'game');
const sandbox = {};
vm.runInNewContext(engineSrc, { globalThis: sandbox });
const E = sandbox.PacketEngine;

// ---------- 1. the card block is the Route Builder's, unchanged ----------
check('card block matches the pinned hash', () => {
  assert.equal(createHash('sha256').update(cardRaw).digest('hex'), PINNED);
});
check('card block matches the Route Builder source byte for byte (when the source is on this machine)', () => {
  if (!existsSync(SOURCE)) { console.log('      (source not on this machine; pinned hash used instead)'); return; }
  const src = readFileSync(SOURCE, 'utf8');
  const m = src.match(/<script id="card-data" type="application\/json">\n([\s\S]*?)<\/script>/);
  assert.ok(m, 'source has no card block');
  assert.equal(m[1], cardRaw);
});
check('card block keeps its connection ids and no invented outcome codes', () => {
  assert.equal(DATA.connection.sprint_id, 'ibds-26-s04');
  assert.deepEqual(DATA.connection.lesson_ids, ['ibds-26-s04-d09', 'ibds-26-s04-d11']);
  assert.deepEqual(DATA.connection.outcome_ids, ['ALIGNMENT PENDING']);
});

// ---------- 2. every hop, label, threat and defence traces ----------
const allHops = DATA.journeys.flatMap(j => j.hops);
const devices = new Set(allHops.map(h => h.device));
const protocols = new Set(allHops.map(h => h.protocol));
const policies = new Set(allHops.map(h => h.policy));
const defenceIds = new Set(DATA.defences.map(d => d.id));

check('every level is a card-block journey, named from its title', () => {
  assert.equal(GAME.levels.length, DATA.journeys.length);
  for (const l of GAME.levels) {
    const j = E.journey(DATA, l.journey);
    assert.ok(j, `no journey ${l.journey}`);
    assert.ok(j.title.toLowerCase().includes(l.name.toLowerCase()), `"${l.name}" is not in "${j.title}"`);
  }
});
check('every journey order lists real hops, each once', () => {
  for (const j of DATA.journeys) {
    const hops = E.hops(j);
    assert.equal(new Set(j.order).size, j.order.length);
    hops.forEach((h, i) => assert.ok(h, `${j.id} order[${i}] is not a hop`));
    for (const h of hops) for (const k of ['id', 'title', 'device', 'protocol', 'policy', 'hint', 'why', 'source'])
      assert.ok(typeof h[k] === 'string' && h[k].length, `${h.id} has no ${k}`);
  }
});
check('every gate slot (500 seeds per hop) shows 4 distinct card-block labels and exactly one right answer', () => {
  for (const j of DATA.journeys) for (const hop of E.hops(j)) for (let seed = 1; seed <= 500; seed++) {
    const g = E.gateOptions(DATA, j, hop, E.rng(seed));
    for (const [key, pool] of [['device', devices], ['protocol', new Set([...protocols, ...policies])], ['policy', new Set([...policies, ...protocols])]]) {
      const o = g[key];
      assert.equal(o.length, 4, `${hop.id} ${key} has ${o.length} options`);
      assert.equal(new Set(o.map(x => x.text)).size, 4, `${hop.id} ${key} repeats an option`);
      const ok = o.filter(x => x.ok);
      assert.equal(ok.length, 1, `${hop.id} ${key} right answers: ${ok.length}`);
      assert.equal(ok[0].text, hop[key]);
      for (const x of o) assert.ok(pool.has(x.text), `${hop.id} ${key}: "${x.text}" is not in the card block`);
    }
  }
});
check('protocol and policy slots are never mixed up as right answers', () => {
  for (const j of DATA.journeys) for (const hop of E.hops(j)) {
    const g = E.gateOptions(DATA, j, hop, E.rng(7));
    assert.ok(!g.protocol.some(x => x.ok && x.text !== hop.protocol));
    assert.ok(!g.policy.some(x => x.ok && x.text !== hop.policy));
  }
});
check('every threat is on a hop of its own journey and names real defences', () => {
  for (const j of DATA.journeys) for (const t of E.journeyThreats(DATA, j)) {
    assert.ok(t, `${j.id} lists a missing threat`);
    assert.ok(j.order.includes(t.hop_id), `${t.id} sits on ${t.hop_id}, not on ${j.id}`);
    assert.ok(t.accepted.length > 0);
    for (const a of t.accepted) assert.ok(defenceIds.has(a.defence_id), `${t.id} accepts unknown ${a.defence_id}`);
  }
});
check('every threat x defence result uses card-block text only, and blocks only when the card block accepts it', () => {
  for (const t of DATA.threats) for (const d of [...DATA.defences, null]) {
    const r = E.judge(DATA, t, d ? d.id : null);
    const acc = d && t.accepted.find(a => a.defence_id === d.id);
    assert.equal(r.blocked, !!acc, `${t.id} vs ${d && d.id}`);
    if (acc) { assert.equal(r.why, acc.why); assert.equal(r.limit, acc.limit); assert.equal(r.label, d.label); }
    else if (d) { assert.equal(r.does, d.why); assert.equal(r.limit, d.limit); assert.equal(r.label, d.label); }
    assert.deepEqual(r.fixes.map(f => [f.why, f.limit, f.label]),
      t.accepted.map(a => [a.why, a.limit, DATA.defences.find(x => x.id === a.defence_id).label]));
  }
});
check('"name the attack" (500 seeds per threat) shows 3 distinct card-block kinds and exactly the right one', () => {
  const kinds = new Set(DATA.threats.map(t => t.kind));
  for (const t of DATA.threats) for (let seed = 1; seed <= 500; seed++) {
    const o = E.kindOptions(DATA, t, E.rng(seed));
    assert.equal(o.length, 3);
    assert.equal(new Set(o.map(x => x.text)).size, 3, `${t.id} repeats a kind`);
    assert.equal(JSON.stringify(o.filter(x => x.ok).map(x => x.text)), JSON.stringify([t.kind]));
    for (const x of o) assert.ok(kinds.has(x.text), `${t.id}: "${x.text}" is not a card-block kind`);
  }
});
check('during an ambush the cards show what a defence does, not its name, and the attack name stays hidden', () => {
  const start = gameSrc.indexOf('if (!a.picked) {'), end = gameSrc.indexOf('if (a.named === null) {');
  assert.ok(start > 0 && end > start, 'ambush card step not found');
  const step = gameSrc.slice(start, end);
  assert.ok(step.includes('d.why'), 'cards should show what the defence does');
  assert.ok(!step.includes('d.label'), 'cards must not show the defence name');
  assert.ok(!/esc\(t\.kind\)/.test(step), 'the attack name must not be shown before the pick');
});
check('every defence has a cost, a why and a LIMIT to flash', () => {
  for (const d of DATA.defences) {
    assert.ok(Number.isInteger(d.cost) && d.cost > 0);
    assert.ok(d.why && d.limit && d.label);
  }
});

// ---------- 3. spam filters work on email only ----------
check('the card block accepts spam only against threats on email journeys', () => {
  for (const t of DATA.threats) if (t.accepted.some(a => a.defence_id === 'spam')) {
    const j = DATA.journeys.find(x => (x.threats || []).includes(t.id));
    assert.ok(GAME.emailJourneys.includes(j.id), `${t.id} on ${j.id} accepts spam`);
  }
});
check('the spam card can only be played on the email level', () => {
  for (const j of DATA.journeys) assert.equal(E.canPlay(GAME, j.id, 'spam'), j.id === 'email', j.id);
  assert.deepEqual(GAME.emailOnlyDefences, ['spam']);
});

// ---------- 4. game text holds names, not facts ----------
check('there is one hacker per card-block threat kind and one hero per defence', () => {
  assert.deepEqual(Object.keys(GAME.hackers).sort(), [...new Set(DATA.threats.map(t => t.kind))].sort());
  assert.deepEqual(Object.keys(GAME.heroes).sort(), [...defenceIds].sort());
});
check('no hop, threat or defence text is typed into the game code (it all comes from the block)', () => {
  const code = engineSrc + gameSrc;
  const strings = [...allHops.flatMap(h => [h.device, h.protocol, h.policy, h.why, h.hint]),
    ...DATA.threats.flatMap(t => [t.prompt, ...t.accepted.flatMap(a => [a.why, a.limit])]),
    ...DATA.defences.flatMap(d => [d.label, d.why, d.limit])].filter(s => s.length > 12);
  for (const s of strings) assert.ok(!code.includes(s), `typed copy found: "${s}"`);
});
check('scoring: best possible score is positive and stars run 1 to 3', () => {
  for (const j of DATA.journeys) for (const boss of [false, true]) {
    const max = E.maxScore(DATA, GAME.rules, j, boss);
    assert.ok(max > 0);
    assert.equal(E.stars(GAME.rules, 0, max), 1);
    assert.equal(E.stars(GAME.rules, max, max), 3);
  }
});

// ---------- 5. Packet School teaches from the lessons and the card block ----------
const LEARN = JSON.parse(block(html, 'learn-data'));
const LESSONS = join(homedir(), 'App/.scratch/ibds-s04-computers/lessons');
function lessonStrings(id) {
  const out = new Set();
  const walk = o => { if (typeof o === 'string') out.add(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(JSON.parse(readFileSync(join(LESSONS, id, 'content.json'), 'utf8')));
  return out;
}
function cardRefText(ref) {
  const [kind, rest] = ref.split(':');
  if (kind === 'hop') { const [hid, f] = rest.split('.'); const h = allHops.find(x => x.id === hid); assert.ok(h && h[f], `bad ref ${ref}`); return h[f]; }
  if (kind === 'threat') { const t = DATA.threats.find(x => x.id === rest); assert.ok(t, `bad ref ${ref}`); return t; }
  if (kind === 'vocab') { const v = LEARN.vocab.find(x => x.id === rest); assert.ok(v, `bad ref ${ref}`); return v.text; }
  assert.fail(`unknown ref ${ref}`);
}
check('every Packet School definition is quoted word for word from the L4/L6 lesson files', () => {
  if (!existsSync(LESSONS)) { console.log('      (lesson files not on this machine; skipped)'); return; }
  const L = { L4: lessonStrings('ibds-26-s04-d09'), L6: lessonStrings('ibds-26-s04-d11') };
  for (const v of LEARN.vocab) {
    const lesson = v.source.split(' ')[0];
    assert.ok(L[lesson], `${v.id}: unknown source ${v.source}`);
    assert.ok(L[lesson].has(v.text) || [...L[lesson]].some(x => x.includes(v.text)), `${v.id} is not word for word in ${lesson}: "${v.text}"`);
  }
});
check('every Packet School line and check points at real vocab or card-block text', () => {
  for (const sc of LEARN.scenes) for (const l of sc.lines) {
    if (l.v) assert.ok(LEARN.vocab.some(v => v.id === l.v), `missing vocab ${l.v}`);
    if (l.card) cardRefText(l.card);
    assert.ok(l.v || l.card || l.text);
  }
  for (const c of LEARN.checks) {
    cardRefText(c.ref);
    assert.ok(c.answer >= 0 && c.answer < c.options.length);
  }
});
check('the quick-check answers agree with the card block and lessons', () => {
  const [c1, c2, c3, c4] = LEARN.checks;
  assert.ok(c1.q.includes(cardRefText(c1.ref)) && c1.options[c1.answer] === 'Policy');
  assert.ok(c2.q.includes(cardRefText(c2.ref)) && c2.options[c2.answer] === 'Protocol');
  assert.equal(c3.feedback, cardRefText(c3.ref));
  const t = cardRefText(c4.ref);
  assert.ok(c4.q.includes(t.prompt));
  const right = DATA.defences.find(d => d.label === c4.options[c4.answer]);
  assert.ok(right && t.accepted.some(a => a.defence_id === right.id), 'check 4 answer is not accepted by the card block');
  for (const [i, o] of c4.options.entries()) if (i !== c4.answer) {
    const d = DATA.defences.find(x => x.label === o);
    assert.ok(d && !t.accepted.some(a => a.defence_id === d.id), `check 4 wrong option "${o}" would also work`);
  }
});
check('every protocol word highlighted at the gates is defined in the word bank', () => {
  for (const term of LEARN.protocolTerms) {
    if (term === 'HTTP') continue; // shown inside the HTTPS definition
    assert.ok(LEARN.vocab.some(v => v.text.startsWith(term + ':')), `${term} has no definition`);
  }
});

// ---------- 6. offline and private ----------
check('no network calls, no outside files', () => {
  for (const bad of [/\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /import\s*\(/, /https?:\/\//, /<link\b/i, /\ssrc=/i, /@import/])
    assert.ok(!bad.test(html.replace(cardRaw, '')), `found ${bad}`);
  assert.match(html, /connect-src 'none'/);
});
check('localStorage holds the best score only', () => {
  const sets = gameSrc.match(/localStorage\.setItem\(([^,]+),/g) || [];
  assert.deepEqual(sets, ['localStorage.setItem(BEST_KEY,']);
  assert.match(gameSrc, /const BEST_KEY = 'packetRun\.best\.v1'/);
  assert.ok(!/sessionStorage|indexedDB|document\.cookie/.test(gameSrc));
});
check('the debrief is never scored and the score is labelled "never a mark"', () => {
  assert.match(gameSrc, /never a mark/);
  const copyFn = gameSrc.slice(gameSrc.indexOf('function debriefCopy'), gameSrc.indexOf('function panelDebrief'));
  assert.ok(!/score/i.test(copyFn), 'debrief copy includes the score');
});

console.log(`\n${passed} checks passed${process.exitCode ? ', some FAILED' : ''}.`);
