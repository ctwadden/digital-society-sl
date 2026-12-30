/* Plays the four step-by-step labs in a real browser, with right and wrong answers.
   Run: node --test simulations/play-labs.test.cjs   (needs Playwright, and its browser or Google Chrome) */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
let chromium; try { ({ chromium } = require('playwright')); } catch {}
const executablePath = chromium && [chromium.executablePath(), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
const options = { skip: executablePath ? false : 'Playwright or its browser is missing', timeout: 240000 };
const SIZES = [{ width: 1366, height: 768 }, { width: 375, height: 812 }];
const PARTS = {
  'attack-route': { lab: 9, more: 7 }, 'defence-layers': { lab: 7, more: 4 },
  'mfa-door': { lab: 9, more: 5 }, 'cpu-bench': { lab: 5 }
};
// The hand-in must keep these fields, in this order: the class Google Forms are built from them.
const FIELDS = {
  'attack-route': ['Lab', 'Before sort', 'What did it go after?', 'Which is which?', 'Sort every word', 'After sort', 'Check my change', /^Pick one attack/, /^Google\/Facebook/, /^Log4J/, /^Bangladesh/, /^WannaCry/, /^AWS/, /^Meris/],
  'defence-layers': ['Lab', 'Before sort', 'Which defence fits?', 'Predict the result.', 'One layer is never enough', 'Wall questions', 'Sort every defence', 'After sort', 'Check my change', 'My chosen defence', /^Pick one defence/, /^G1/, /^G2/],
  'mfa-door': ['Lab', 'My prediction', 'My notebook', /^Was your prediction right/, 'Sort these proofs', 'Check yourself', /^G1/, 'Who is affected?', /^G2/, 'My paragraph self-check', /^G3/],
  'cpu-bench': ['Lab', 'My prediction and reasoning', 'Completed runs', 'My hardware choice for a specific job', 'My explanation of the workloads and my choice', 'Name a real test you would run before buying.']
};

async function lab(name, size, play, query = '', before) {
  const browser = await chromium.launch({ headless: true, executablePath, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce' });
    const page = await context.newPage(), faults = [];
    page.setDefaultTimeout(60000);
    page.on('pageerror', e => faults.push(e.message));
    page.on('console', m => { if (m.type() === 'error') faults.push(m.text()); });
    page.on('request', r => { if (/^https?:/.test(r.url())) faults.push('request ' + r.url()); });
    if (before) await context.addInitScript(before);
    await page.goto('file://' + path.join(__dirname, name, 'index.html') + query);
    await play(page, helpers(page, name));
    assert.deepEqual(faults, [], 'no errors and nothing sent');
  } finally { await browser.close(); }
}
function helpers(page, name) {
  const line = () => page.locator('.jk-steps-line:visible').textContent();
  const step = async n => {
    await page.locator(`[data-step-go="${n}"]:visible`).click();
    const now = await page.evaluate(() => ({
      heading: document.activeElement.matches('h1, h2, h3') && !!document.activeElement.closest('.jk-step:not([hidden])'),
      wide: document.documentElement.scrollWidth > innerWidth, open: [...document.querySelectorAll('.jk-step:not([hidden])')].filter(p => p.getClientRects().length).length, y: scrollY }));
    assert.deepEqual(now, { heading: true, wide: false, open: 1, y: 0 }, name + ': ' + await line());
  };
  const to = async title => { for (let n = 0; n < 20 && !(await line()).endsWith('· ' + title); n++) await step(1); assert.ok((await line()).endsWith('· ' + title), title); };
  const sent = () => page.locator('.jk-send-list:visible li').evaluateAll(rows => rows.map(r => [r.querySelector('b').textContent, r.querySelector('span').textContent]));
  const answer = async label => (await sent()).find(([k]) => k.startsWith(label))[1];
  const sort = async (root, cards) => { for (const [card, target] of cards) { await page.click(`${root} [data-card="${card}"]`); await page.click(`${root} [data-target="${target}"]`); } };
  const checkFields = async () => {
    const rows = await sent(), want = FIELDS[name];
    assert.equal(rows.length, want.length); want.forEach((w, i) => typeof w === 'string' ? assert.equal(rows[i][0], w) : assert.match(rows[i][0], w));
    return rows;
  };
  // Refreshing with unsent answers must warn first. After "Copy my answers" it must not.
  const refreshAsks = async want => {
    let asked = false; const seen = d => { asked = d.type() === 'beforeunload'; d.accept(); };
    page.once('dialog', seen); await page.reload(); page.off('dialog', seen);
    assert.equal(asked, want, want ? 'warns before losing work' : 'no warning when nothing is unsent');
    assert.match(await line(), /^Part 1 of/);
  };
  return { line, step, to, sent, answer, sort, checkFields, refreshAsks };
}

for (const size of SIZES) {
  const at = ` at ${size.width}x${size.height}`;
  for (const [name, tabs] of Object.entries(PARTS)) test(name + ': every part opens, forward and back' + at, options, () => lab(name, size, async (page, h) => {
    for (const [tab, count] of Object.entries(tabs)) {
      if (tab === 'more') await page.click('#moreTab, #t-more');
      for (let i = 1; i < count; i++) { assert.match(await h.line(), new RegExp(`^Part ${i} of ${count} · `)); await h.step(1); }
      assert.equal(await page.locator('[data-step-go="1"]:visible').count(), 0, 'no Next on the last part');
      assert.ok(await page.locator('.jk-send:visible').count(), 'the last part has the hand-in');
      for (let i = 1; i < count; i++) await h.step(-1);
      assert.equal(await page.locator('[data-step-go="-1"]:visible').count(), 0, 'no Back on part 1');
    }
  }));

  test('attack-route: played with right and wrong answers' + at, options, () => lab('attack-route', size, async (page, h) => {
    const model = await page.evaluate(() => ({ cards: __sim.SORT_CARDS, six: __sim.BEFORE_AFTER, runs: __sim.RUNS, compares: __sim.COMPARES, targets: Object.keys(__sim.TARGETS) }));
    const wrongFor = t => model.targets.find(x => x !== t);
    await h.sort('#beforeSort', model.six.map((id, i) => [id, i ? model.cards[id].target : wrongFor(model.cards[id].target)]));
    await h.step(1); // Next keeps a finished before sort, even without pressing the button
    for (const [id, run] of Object.entries(model.runs)) {
      await page.click(`[data-run="${id}"]`); await page.click('#nextStep'); await page.click('#nextStep');
      await page.click(`[data-answer="${wrongFor(run.target)}"]`); assert.ok(await page.locator('#conclusion').isHidden());
      await page.click(`[data-answer="${run.target}"]`); assert.ok(await page.locator('#conclusion').isVisible());
    }
    for (const c of model.compares) {
      await h.step(1); await page.click('#play-' + c.id);
      while (await page.locator('#next-' + c.id).isEnabled()) await page.click('#next-' + c.id);
      for (const a of [(c.answer + 1) % c.options.length, c.answer]) await page.click(`[data-c="${c.id}"][data-a="${a}"]`);
    }
    await h.to('Sort every word');
    await h.sort('#practiceSort', [['trojan', 'person']]); assert.match(await page.locator('#practiceSort .feedback').textContent(), /Try again/);
    await h.sort('#practiceSort', [['trojan', 'computer']]);
    await h.to('After sort'); await h.sort('#afterSort', model.six.map(id => [id, model.cards[id].target])); await page.click('#finishAfter');
    assert.equal(await page.locator('#scores').textContent(), 'Before: 5/6 → After: 6/6');
    await h.to('Your own words'); await page.fill('#ownWords', 'A demo answer about a worm.');
    await h.step(-1); await h.step(1); assert.equal(await page.inputValue('#ownWords'), 'A demo answer about a worm.');
    await h.to('Send and finish'); await h.checkFields();
    assert.equal((await h.answer('What did it go after')).split('\n').length, 5); assert.equal((await h.answer('Which is which')).split('\n').length, 3);
    assert.match(await h.answer('Check my change'), /5\/6 → After: 6\/6/); assert.equal(await h.answer('Pick one attack'), 'A demo answer about a worm.');
    await page.click('#moreTab'); await h.step(1); await page.fill('#case1', 'A demo case answer.'); await h.to('Send and finish');
    assert.equal(await h.answer('Log4J'), 'A demo case answer.'); assert.ok(await page.locator('[data-exam]').isVisible());
    await h.refreshAsks(true);
  }));

  test('defence-layers: played with right and wrong answers' + at, options, () => lab('defence-layers', size, async (page, h) => {
    const model = await page.evaluate(() => ({ cards: __sim.LAYER_CARDS, six: __sim.BEFORE_AFTER, runs: __sim.DEFENCE_RUNS }));
    await h.sort('#beforeSort', model.six.map(id => [id, 'user'])); await page.click('#finishBefore'); await h.step(1);
    for (const [id, run] of Object.entries(model.runs)) {
      await page.click(`[data-run="${id}"]`); await page.click(`[data-option="${(run.answer + 1) % 3}"]`); assert.ok(await page.locator('#nextStep').isDisabled());
      await page.click(`[data-option="${run.answer}"]`); while (await page.locator('#nextStep').isEnabled() && !/✓/.test(await page.locator('#stamp-' + id).textContent())) await page.click('#nextStep');
      assert.match(await page.locator('#stamp-' + id).textContent(), /✓/);
    }
    await h.to('Stack the layers'); await page.fill('#prediction', 'It will be stopped.'); await page.click('#sendAttack'); assert.ok((await page.locator('#depthResult').textContent()).trim());
    await h.to('After sort'); await h.sort('#afterSort', model.six.map(id => [id, model.cards[id].layer])); await page.click('#finishAfter');
    assert.equal(await page.locator('#scores').textContent(), 'Before: 1/6 → After: 6/6');
    await h.to('Your own words'); await page.fill('#ownWords', 'A demo answer about backup.');
    await h.to('Send and finish'); const text = (await h.checkFields()).map(r => r[1]).join('\n');
    for (const want of ['It will be stopped.', 'A demo answer about backup.', '1/6 → After: 6/6']) assert.ok(text.includes(want), want);
    await page.click('#moreTab'); await page.fill('#bank', 'A demo bank answer.'); await h.to('Send and finish');
    assert.ok((await h.sent()).some(r => r[1] === 'A demo bank answer.'));
    await h.refreshAsks(true);
  }));

  test('mfa-door: played with right and wrong answers' + at, options, () => lab('mfa-door', size, async (page, h) => {
    await h.step(1); assert.ok(await page.locator('#run').isDisabled(), 'no run before a prediction'); await h.step(-1);
    await page.check('input[name=p][value=in]'); await h.step(1);
    const run = async (right, wrong) => {
      await page.click('#run'); await page.waitForSelector('#recBtn'); await page.click('#recBtn'); assert.match(await page.locator('#recFb').textContent(), /Choose a sentence/);
      if (wrong) { await page.check(`input[name=rec][value=${wrong}]`); await page.click('#recBtn'); assert.match(await page.locator('#recFb').textContent(), /Not quite/); }
      await page.check(`input[name=rec][value=${right}]`); await page.click('#recBtn');
    };
    const wrongOne = right => page.evaluate(right => [...document.querySelectorAll('input[name=rec]')].map(i => i.value).find(v => v !== right), right);
    await page.click('#run'); await page.waitForSelector('#recBtn'); const wrong = await wrongOne('inNoSecond');
    await page.check(`input[name=rec][value=${wrong}]`); await page.click('#recBtn'); assert.match(await page.locator('#recFb').textContent(), /Not quite/);
    await h.step(1); assert.ok(await page.locator('#run').isDisabled(), 'Mission 2 waits for Mission 1'); await h.step(-1); // the open record is still there
    await page.check('input[name=rec][value=inNoSecond]'); await page.click('#recBtn');
    await h.step(1); await run('inQuestion'); await page.check('input[value=code]'); await run('stopNoPhone');
    await h.step(1); for (const [k, o] of [['tired', 'fatigueIn'], ['tiredFix', 'fatigueStop'], ['fake', 'fakeIn'], ['fakeFix', 'keyStopsFake']]) { await page.check(`input[name=trick][value=${k}]`); await run(o); }
    await h.to('What you found'); assert.ok(await page.locator('#found').isVisible());
    await h.to('Your own words'); await page.fill('#ownWords', 'A demo answer about factors.');
    await h.to('Sort the proofs'); for (const [i, k] of ['have', 'have', 'are', 'know', 'have', 'are'].entries()) await page.click(`#sort [data-i="${i}"][data-k="${k}"]`);
    assert.match(await page.locator('#sortFb').textContent(), /5 of 6/); await page.click('#sort [data-i="0"][data-k="know"]');
    await h.to('Check yourself'); for (const [i, v] of [[0, 0], [0, 2], [1, 0], [2, 1]]) await page.check(`input[name=ck${i}][value="${v}"]`);
    await h.to('Send and finish'); await h.checkFields();
    assert.equal((await h.answer('My notebook')).split('\n').length, 7); assert.match(await h.answer('My prediction'), /They get in/); assert.match(await h.answer('Check yourself'), /No: both are things you know/);
    await page.click('#t-more'); await page.fill('#uber', 'A demo Uber answer.'); await h.to('Send and finish'); assert.equal(await h.answer('G1'), 'A demo Uber answer.');
    await h.refreshAsks(true);
  }));

  test('cpu-bench: played with right and wrong steps' + at, options, () => lab('cpu-bench', size, async (page, h) => {
    for (const b of await page.locator('[data-lesson]').all()) { await b.click(); await page.click('#try-example'); }
    await page.click('.lesson a[href="#predict-title"]'); assert.match(await h.line(), /Predict$/);
    await page.fill('#bench-prediction', 'A demo prediction.'); await h.step(1);
    assert.ok(await page.locator('#step').isDisabled(), 'no run before the prediction box is ticked');
    await page.click('#need-prediction a'); await page.check('#prediction'); assert.equal(await page.inputValue('#bench-prediction'), 'A demo prediction.');
    await h.to('Processor bench');
    for (const id of ['A', 'B', 'C']) { await page.click(`[data-run="${id}"]`); await page.click('#step'); await page.click('#finish'); assert.match(await page.locator('#status').textContent(), /finish|tie|tick/i); }
    await h.to('Your answers'); for (const [id, t] of [['choice', 'Demo choice.'], ['explanation', 'Demo reason.'], ['test', 'Demo test.']]) await page.fill('#bench-' + id, t);
    await h.to('Send and finish'); const rows = await h.checkFields();
    assert.equal(rows[2][1].split('\n').length, 3); assert.deepEqual([1, 3, 4, 5].map(i => rows[i][1]), ['A demo prediction.', 'Demo choice.', 'Demo reason.', 'Demo test.']);
    await h.refreshAsks(true);
    await page.evaluate(() => { location.hash = 'assignment'; }); await page.waitForFunction(() => /Your answers$/.test(document.querySelector('.jk-steps-line').textContent));
  }));
}

// A student in a hurry: Next, Next, Next with nothing done. Nothing may open early, break or pretend to be answered.
for (const size of SIZES) for (const name of Object.keys(PARTS)) test(`${name}: Next all the way without doing anything at ${size.width}`, options, () => lab(name, size, async (page, h) => {
  while (await page.locator('[data-step-go="1"]:visible').count()) {
    await h.step(1);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.jk-step:not([hidden]) [hidden]')].filter(e => e.getClientRects().length).map(e => e.id || e.className)), [], 'hidden things stay hidden in ' + await h.line());
  }
  const rows = await h.checkFields();
  assert.ok(rows.slice(1).every(r => r[1] === 'Not answered in the lab'), 'the hand-in says what is missing');
  await h.step(-1); // the way back is open
}));

test('sorts: Next keeps a finished after sort, and a skipped before sort says where it is', options, async () => {
  for (const name of ['attack-route', 'defence-layers']) await lab(name, SIZES[0], async (page, h) => {
    const cards = await page.evaluate(n => { const c = __sim[n === 'attack-route' ? 'SORT_CARDS' : 'LAYER_CARDS']; return __sim.BEFORE_AFTER.map(id => [id, c[id].target || c[id].layer]); }, name);
    await h.to('After sort'); await h.sort('#afterSort', cards); await page.click('#finishAfter');
    assert.match(await page.locator('#scores').textContent(), /before sort first\. It is in Part 1/);
    while (await page.locator('[data-step-go="-1"]:visible').count()) await h.step(-1);
    await h.sort('#beforeSort', cards); await h.to('After sort'); await h.step(1); // no button pressed on either sort
    await h.to('Send and finish'); assert.match(await h.answer('Check my change'), /Before: 6\/6 → After: 6\/6/);
  });
});

test('mfa-door: leaving a mission while it runs loses nothing', options, () => lab('mfa-door', SIZES[0], async (page, h) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.evaluate(() => __sim.setMotion(true));
  await page.check('input[name=p][value=in]'); await h.step(1); await page.click('#run'); await h.step(1);
  assert.ok(await page.evaluate(() => !__sim.S().pending), 'the run is still moving');
  await page.waitForFunction(() => __sim.S().pending); assert.match(await page.locator('#info').textContent(), /Mission 1/);
  await h.step(-1); await page.check('input[name=rec][value=inNoSecond]'); await page.click('#recBtn'); assert.match(await page.locator('#record-1').textContent(), /What this shows/);
}));

test('mfa-door: Missions 1 and 2, keyboard only', options, () => lab('mfa-door', SIZES[0], async (page, h) => {
  const tabTo = async sel => { for (let n = 0; n < 80; n++) { if (await page.evaluate(s => document.activeElement.matches(s), sel)) return; await page.keyboard.press('Tab'); } assert.fail('Tab never reaches ' + sel); };
  const press = async (sel, key = 'Enter') => {
    await tabTo(sel);
    assert.ok(await page.evaluate(() => { const on = e => { const c = getComputedStyle(e); return c.outlineStyle !== 'none' || c.boxShadow !== 'none'; }; const e = document.activeElement; return on(e) || (e.closest('label') && on(e.closest('label'))); }), 'visible focus on ' + sel);
    await page.keyboard.press(key);
  };
  const record = async value => {
    await press('#run'); await page.waitForSelector('#recBtn'); await tabTo('input[name=rec]');
    await page.keyboard.press('Space');
    for (let n = 0; n < 4 && await page.evaluate(() => document.querySelector('input[name=rec]:checked')?.value) !== value; n++) await page.keyboard.press('ArrowDown');
    await press('#recBtn');
  };
  await press('input[name=p]', 'Space'); await press('[data-step-go="1"]');
  await record('inNoSecond'); await press('[data-step-go="1"]');
  await record('inQuestion'); await tabTo('input[name=factor]'); await page.keyboard.press('ArrowDown'); await record('stopNoPhone');
  assert.match(await page.locator('#record-2').textContent(), /What this shows/);
}));

for (const name of ['attack-route', 'defence-layers', 'cpu-bench']) test(name + ': ?exam=1 opens the question with an older saved draft', options, () => lab(name, SIZES[0], async (page, h) => {
  await page.waitForSelector('dialog.jkx[open]'); assert.equal(await page.inputValue('#jkx-text'), 'My older draft.');
  await page.click('.jkx [data-x="close"]'); assert.ok(await page.locator('[data-exam]').isVisible()); assert.match(await h.line(), /Send and finish$/);
  await page.click('[data-exam]'); assert.equal(await page.inputValue('#jkx-text'), 'My older draft.');
}, '?exam=1', `sessionStorage.setItem('jk-exam-${name}', JSON.stringify({ step: 1, text: 'My older draft.', picked: [], ticks: [0] }))`));

test('every lab works by keyboard, and copying clears the refresh warning', options, async () => {
  for (const name of Object.keys(PARTS)) await lab(name, SIZES[0], async (page, h) => {
    for (let i = 1; i < PARTS[name].lab; i++) {
      // Tab from the heading to Next and press Enter. No mouse.
      let found = false;
      for (let n = 0; n < 90 && !found; n++) { await page.keyboard.press('Tab'); found = await page.evaluate(() => document.activeElement.dataset.stepGo === '1'); }
      assert.ok(found, name + ': Next can be reached with Tab'); await page.keyboard.press('Enter');
      assert.ok(await page.evaluate(() => document.activeElement.matches('.jk-step:not([hidden]) :is(h1, h2, h3)') && document.getElementById(document.activeElement.getAttribute('aria-describedby')).matches('.jk-steps-line')), 'focus is on the new heading, which also reads out the progress line');
      assert.match(await h.line(), new RegExp(`^Part ${i + 1} of`));
    }
    await page.click('[data-jk="copy"]:visible'); await h.refreshAsks(false);
  });
});
