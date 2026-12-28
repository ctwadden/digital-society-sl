// node tests/data.test.js
const { EDITIONS } = require('../data.js'); let bad = 0, longest = 0, qs = 0; const fail = m => { bad++; console.log('FAIL', m); };
for (const e of EDITIONS) {
  if (e.sources.map(s => s.k).join('') !== 'ABCD') fail(e.id + ' sources');
  for (const s of e.sources) { const w = (s.text + ' ' + (s.note || '') + (s.steps || []).join(' ')).split(/\s+/).length; if (w > 48) fail(e.id + s.k + ' too long ' + w); }
  if (e.checks.length !== 3 || e.links.length !== 2 || e.clips.length !== 6 || e.themes.length !== 3 || e.write.points.length !== 4) fail(e.id + ' shape');
  [0, 1, 2].forEach(t => { if (e.clips.filter(c => c.theme === t).length !== 2) fail(e.id + ' theme ' + t); });
  if (new Set(e.clips.map(c => c.s)).size !== 4) fail(e.id + ' clips do not use all four sources');
  for (const q of [...e.checks, ...e.links]) { qs++; const L = q.opts.map(o => o.length);
    if (L.length !== 3 || new Set(q.opts).size !== 3) fail(q.q); if (Math.max(...L) - Math.min(...L) > 16) fail(e.id + ' lengths ' + L + ' ' + q.q);
    if (L[0] >= Math.max(L[1], L[2]) + 4) longest++;
    if (/\b(first|second|third|last) (choice|option|sentence|one)\b|\bthe third\b/i.test(q.why)) fail('position in feedback: ' + q.q); }
}
if (longest > qs / 3) fail('right answer clearly longest too often ' + longest);
console.log(`${EDITIONS.length} editions, ${qs} questions, right answer clearly longest ${longest}, ${bad} problems`); process.exit(bad ? 1 : 0);
