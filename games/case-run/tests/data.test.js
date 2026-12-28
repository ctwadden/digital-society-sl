// node tests/data.test.js
const { TERMS, CASES } = require('../data.js'); let bad = 0, longest = 0; const fail = m => { bad++; console.log('FAIL', m); };
const scores = {}, used = {};
if (CASES.length !== 10) fail('10 cases');
for (const c of CASES) {
  scores[c.mark.score] = (scores[c.mark.score] || 0) + 1;
  for (const t of [c.term, c.write.term]) { used[t] = (used[t] || 0) + 1; if (!TERMS[t]) fail(c.id + ' term ' + t); }
  if (!c.ask.startsWith(c.term) || !c.write.ask.startsWith(c.write.term)) fail(c.id + ' question does not open with its term');
  if (c.write.points.length !== 2 || c.fix.opts.length !== 3 || new Set(c.fix.opts).size !== 3) fail(c.id + ' shape');
  if (/\b(first|second|third|last) (choice|option|sentence)\b|\bthe third\b/i.test(c.fix.why)) fail(c.id + ' feedback points at a position, but choices are shuffled');
  const words = c.text.split(/\s+/).length; if (words < 30 || words > 60) fail(c.id + ' case length ' + words);
  const L = c.fix.opts.map(o => o.length); if (L[0] >= Math.max(L[1], L[2]) + 4) longest++; // clearly longest, enough to notice
  if (Math.max(...L) - Math.min(...L) > 16) fail(c.id + ' fix lengths ' + L);
}
if (longest > 3) fail('right fix is longest too often: ' + longest);
if (Object.keys(scores).length !== 3 || Math.max(...Object.values(scores)) > 5) fail('scores ' + JSON.stringify(scores));
console.log(`${CASES.length} cases, sample marks ${JSON.stringify(scores)}, terms ${JSON.stringify(used)}, right fix longest ${longest}, ${bad} problems`); process.exit(bad ? 1 : 0);
