// Checks the multiple-choice step in lift/data.js. Run: node lift/check-lift.mjs
// The right answer must not stand out by its length or its place on screen.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('./data.js', import.meta.url), 'utf8'), box);
const drills = box.window.DRILLS;

// Students' saved picks are places in opts, so these must never change.
const RIGHT = { d1:0,d2:1,d3:2,d4:0,d5:1,d6:2,d7:0,d8:1,d9:0,d10:2,d11:0,d12:1,d13:2,d14:0,d15:1,d16:2,
  d17:1,d18:0,d19:1,d20:2,d21:0,d22:0,d23:2,d24:1 };
const rank = [0, 0, 0], place = [0, 0, 0];
assert.equal(drills.length, 24);
for (const d of drills) {
  assert.equal(d.opts.length, 3, `${d.id}: three options`);
  assert.equal(d.opts.filter(o => o[1]).length, 1, `${d.id}: exactly one right answer`);
  const right = d.opts.findIndex(o => o[1]);
  assert.equal(right, RIGHT[d.id], `${d.id}: options were reordered, which breaks saved work`);
  d.opts.forEach(o => {
    assert.ok(o[0] && o[2], `${d.id}: every option needs text and feedback`);
    assert.equal(o[2].startsWith('Yes.'), !!o[1], `${d.id}: only the right answer's feedback says Yes`);
  });
  const len = d.opts.map(o => o[0].length);
  assert.equal(len.filter(n => n === len[right]).length, 1, `${d.id}: right answer ties on length`);
  assert.ok(Math.max(...len) / Math.min(...len) <= 1.3, `${d.id}: option lengths too different (${len})`);
  rank[len.filter(n => n < len[right]).length]++;
  assert.ok([0, 1, 2].includes(d.at), `${d.id}: at must be 0, 1 or 2`);
  place[d.at]++;
}
// A reason tacked on the end (", so…", ", to…", ", because…") must not give away the wrong options.
const reason = o => /, (so|to|because|instead)\b/.test(o[0]);
const all = drills.flatMap(d => d.opts), share = right => all.filter(o => !!o[1] === right && reason(o)).length / all.filter(o => !!o[1] === right).length;
assert.ok(Math.abs(share(true) - share(false)) <= 0.12, `reason endings: right ${share(true).toFixed(2)}, wrong ${share(false).toFixed(2)}`);
for (const [name, n] of [['shortest/middle/longest', rank], ['first/second/third', place]]) {
  assert.ok(n.every(x => x >= 7 && x <= 9), `right answer ${name} is uneven: ${n}`);
}
console.log(`PASS lift: 24 drills, one right answer each. Right answer shortest/middle/longest ${rank.join('/')}, first/second/third ${place.join('/')}.`);
