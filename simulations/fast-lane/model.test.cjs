const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const modelSource = html.split('/* MODEL START */')[1]?.split('/* MODEL END */')[0];
assert.ok(modelSource, 'The page exposes its pure model between the two markers');
const model = vm.createContext({});
new vm.Script(modelSource, { filename: 'fast-lane-model.js' }).runInContext(model);
const { SERVICES, baseDemands, allocate, missionRule, effectiveCapacity, scoreMission, simulateYears, upgradeCost, GROWTH } = model;

function mission(overrides = {}) {
  return { fast: false, throttle: false, publicFirst: false, spendOnUpgrades: false, cap: 100, sub: 0, ...overrides };
}

function allSettings() {
  const settings = [];
  for (const fast of [false, true])
    for (const throttle of [false, true])
      for (const publicFirst of [false, true])
        for (const spendOnUpgrades of [false, true])
          for (let cap = 100; cap <= 160; cap += 10)
            for (let sub = 0; sub <= 60; sub += 10) {
              const rule = mission({ fast, throttle, publicFirst, spendOnUpgrades, cap, sub });
              settings.push({ rule, score: scoreMission(rule) });
            }
  return settings;
}
const settings = allSettings();
const meetsThree = ({ score }) => score.goals.slice(0, 3).every(Boolean);
const plain = value => JSON.parse(JSON.stringify(value));

test('neutral at 100 Mbps gives every service 83% of its demand', () => {
  const res = allocate(100, 'neutral', baseDemands());
  for (const service of SERVICES) {
    assert.ok(Math.abs(res[service.id].pct - 5 / 6) < 1e-9);
    assert.equal(Math.round(res[service.id].pct * 100), 83);
  }
});

test('fast lane at 100 Mbps gives StreamCo 100% and the school 67%', () => {
  const res = allocate(100, 'fast', baseDemands());
  assert.equal(res.stream.pct, 1);
  assert.ok(Math.abs(res.school.pct - 2 / 3) < 1e-9);
  assert.equal(Math.round(res.school.pct * 100), 67);
});

test('fast lane at 120 or 130 Mbps gives everyone 100%', () => {
  for (const cap of [120, 130]) {
    const res = allocate(cap, 'fast', baseDemands());
    for (const service of SERVICES) assert.equal(res[service.id].pct, 1);
  }
});

test('none of all 784 mission settings meets all four goals', () => {
  assert.equal(settings.length, 784);
  for (const { rule, score } of settings) assert.ok(score.met < 4, JSON.stringify(rule));
});

test('neutrality needs public money 60 at capacity 160 to meet fair, paid and competition', () => {
  const winners = settings.filter(entry => !entry.rule.fast && !entry.rule.publicFirst && meetsThree(entry));
  assert.ok(winners.length > 0);
  assert.equal(Math.min(...winners.map(entry => entry.rule.sub)), 60);
  assert.ok(winners.filter(entry => entry.rule.sub === 60).every(entry => entry.rule.cap === 160));
  assert.deepEqual(plain(scoreMission(mission({ cap: 160, sub: 60 })).goals), [true, true, true, false]);
});

test('fast lanes funding upgrades meet fair, paid and competition with public money 40', () => {
  const winners = settings.filter(entry => entry.rule.fast && entry.rule.spendOnUpgrades && meetsThree(entry));
  assert.ok(winners.length > 0);
  assert.equal(Math.min(...winners.map(entry => entry.rule.sub)), 40);
  const result = scoreMission(mission({ fast: true, spendOnUpgrades: true, cap: 140, sub: 40 }));
  assert.equal(result.capacity, 180);
  assert.equal(result.income, 80);
  assert.equal(result.cost, 80);
  assert.deepEqual(plain(result.goals), [true, true, true, false]);
});

test('fees buy exactly 40 or 55 Mbps, and effective capacity drives costs and every year', () => {
  for (const throttle of [false, true]) {
    const rule = mission({ fast: true, throttle, spendOnUpgrades: true, cap: 140, sub: 40 });
    const capacity = 140 + (throttle ? 55 : 40);
    const result = scoreMission(rule);
    assert.equal(effectiveCapacity(rule), capacity);
    assert.equal(result.cost, upgradeCost(capacity));
    assert.equal(result.income, missionRule(rule).fee + rule.sub);
    assert.deepEqual(plain(result.rows), plain(simulateYears(capacity, missionRule(rule), GROWTH)));
    for (const row of result.rows) {
      assert.deepEqual(plain(row.res), plain(allocate(capacity, missionRule(rule), row.d)));
    }
  }
});

test('spend-on-upgrades is ignored whenever fast lanes are off', () => {
  for (const { rule } of settings.filter(entry => !entry.rule.fast && !entry.rule.spendOnUpgrades)) {
    assert.equal(effectiveCapacity({ ...rule, spendOnUpgrades: true }), rule.cap);
    assert.deepEqual(plain(scoreMission({ ...rule, spendOnUpgrades: true })), plain(scoreMission(rule)));
  }
});

test('page removes teacher and obsolete save wording and loads only bundled scripts', () => {
  assert.doesNotMatch(html, /Teacher: check|workbook/i);
  assert.match(html, /Use one as evidence\./);
  assert.match(html, /<script src="vendor\/three\.min\.js"><\/script>/);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  assert.match(html, /<details id="extension"><summary>Extension: if you finish early<\/summary>/);
  assert.match(html, /id="mSpend" disabled/);
  assert.match(html, /id="copyText" readonly/);
});

test('each inline script parses with vm.Script', () => {
  let count = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(match[1])) continue;
    new vm.Script(match[2], { filename: `fast-lane-inline-${++count}.js` });
  }
  assert.ok(count > 0);
});
