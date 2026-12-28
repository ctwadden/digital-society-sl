// node tests/data.test.js [folder with other question sources]
const { STOPS } = require('../data.js'); let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
const ids = new Set(), stems = []; let longest = 0, n = 0;
if (STOPS.length !== 15) fail('15 stops');
for (const s of STOPS) {
  if (s.recap.length !== 4 || s.chain.steps.length !== 5 || s.qs.length !== 3 || s.write.points.length !== 2) fail(s.id + ' shape');
  if (new Set(s.chain.steps).size !== 5) fail(s.id + ' steps');
  for (const q of s.qs) { n++; if (ids.has(q.id)) fail('dup ' + q.id); ids.add(q.id); stems.push(q.stem);
    if (new Set(q.choices).size !== 4) fail(q.id + ' choices');
    const L = q.choices.map(c => c.length), m = Math.max(...L);
    if (s.id !== 'concepts' && L[0] === m && L.filter(x => x === m).length === 1) { longest++; if (m - [...L].sort((a, b) => b - a)[1] > 5) fail(q.id + ' key clearly longest ' + L); } }
}
if (longest > n * 0.35) fail('key is longest too often: ' + longest + '/' + n);
const fs = require('fs'); let seen = 0;
const W = t => new Set(t.toLowerCase().match(/[a-z]{4,}/g) || []);
for (const f of process.argv.slice(2)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(["'])((?:(?!\1)[^\\\n]|\\.){40,260}\?)\1/g)) { seen++;
  const a = W(m[2]); for (const s of stems) { const b = W(s), k = [...b].filter(x => a.has(x)).length / Math.min(a.size, b.size); if (k > .6) console.log('CLOSE', k.toFixed(2), '|', s, '|', m[2]); } }
console.log(`${STOPS.length} stops, ${n} questions, key longest ${longest}, compared with ${seen} older questions, ${bad} problems`); process.exit(bad ? 1 : 0);
