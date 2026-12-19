const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const modelSource = html.split('/* MODEL START */')[1]?.split('/* MODEL END */')[0];
assert.ok(modelSource, 'The page exposes its pure model between the two markers');
const model = vm.createContext({});
new vm.Script(modelSource + '\n;this.attempt=attempt;this.canOpen=canOpen;this.FACTORS=FACTORS;', { filename: 'mfa-model.js' }).runInContext(model);
const { attempt, canOpen, FACTORS } = model;

/* 19 Dec 2026 (Chad): writing in the lab is allowed for the Send to my teacher card; the only web link is the class Google Form, opened only when the student presses Send. The lab still saves nothing and requests nothing on load. */
test('mission 1: with only a password check, a stolen password gets in', () => {
  const r = attempt({ factor: 'none' }, 'known');
  assert.equal(r.gotIn, true);
  assert.equal(r.outcome, 'inNoSecond');
});

test('mission 2: a second KNOW factor lets the attacker in; a HAVE factor stops them at check 2', () => {
  assert.equal(FACTORS.question.kind, 'know');
  assert.equal(FACTORS.code.kind, 'have');
  assert.equal(attempt({ factor: 'question' }, 'known').gotIn, true);
  const r = attempt({ factor: 'code' }, 'known');
  assert.equal(r.gotIn, false);
  assert.equal(r.stoppedAt, 'second');
  assert.equal(r.outcome, 'stopNoPhone');
});

test('mission 3: plain pop-ups fall to MFA fatigue; number matching stops it', () => {
  const tired = attempt({ factor: 'push' }, 'fatigue');
  assert.equal(tired.gotIn, true);
  assert.equal(tired.approvedAt, 14);
  assert.equal(attempt({ factor: 'numberMatch' }, 'fatigue').gotIn, false);
});

test('mission 3: a fake page beats a phone code, pop-ups and number matching, but not a security key', () => {
  for (const f of ['code', 'push', 'numberMatch']) assert.equal(attempt({ factor: f }, 'fakepage').outcome, 'fakeIn', f);
  const key = attempt({ factor: 'key' }, 'fakepage');
  assert.equal(key.gotIn, false);
  assert.equal(key.outcome, 'keyStopsFake');
});

test('every outcome the lab can produce has a record sentence and two distractors', () => {
  const outcomes = html.match(/var OUTCOMES = \{([\s\S]*?)\};/)[1];
  const distract = html.match(/var DISTRACT = \{([\s\S]*?)\};/)[1];
  for (const k of ['inNoSecond', 'inQuestion', 'stopNoPhone', 'fatigueIn', 'fatigueStop', 'fakeIn', 'keyStopsFake']) {
    assert.match(outcomes, new RegExp('\\b' + k + ':'), k);
    assert.match(distract, new RegExp('\\b' + k + ':\\[\'\\w+\',\'\\w+\'\\]'), k);
  }
});

test('authorization: a signed-in student account opens its own files but not the gradebook', () => {
  assert.equal(canOpen('riley', 'riley'), true);
  assert.equal(canOpen('riley', 'grades'), false);
});

test('practice only: writing and saving stay in the Form',()=>{assert.doesNotMatch(html,/EduMediaEvidence|Save JSON|id="(?:copy|save)"|localStorage|sessionStorage/i);assert.match(html,/JKSend\.mount/);assert.match(html,/Finished\? Go back to your Google Form tab and press Next\./);assert.match(html,/Google Form when you press Send to my teacher \(Page 3\)/);assert.match(html,/Google Form when you press Send to my teacher \(Page 5/);});
