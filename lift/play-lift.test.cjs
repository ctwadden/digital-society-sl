/* Plays every Lift drill in a real browser, wrong picks first.
   Run: node --test lift/play-lift.test.cjs   (needs Playwright, and its browser or Google Chrome) */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
let chromium; try { ({ chromium } = require('playwright')); } catch {}
const executablePath = chromium && [chromium.executablePath(), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
const options = { skip: executablePath ? false : 'Playwright or its browser is missing', timeout: 240000 };
const REWRITE = 'A demo rewrite with more than eight words in it.';

async function open(size, play) {
  const browser = await chromium.launch({ headless: true, executablePath });
  try {
    const page = await browser.newPage({ viewport: size, reducedMotion: 'reduce' }), faults = [];
    page.setDefaultTimeout(30000);
    page.on('pageerror', e => faults.push(e.message));
    page.on('console', m => { if (m.type() === 'error') faults.push(m.text()); });
    page.on('request', r => { if (/^https?:/.test(r.url())) faults.push('request ' + r.url()); });
    await page.goto('file://' + path.join(__dirname, 'index.html'));
    await play(page);
    assert.deepEqual(faults, [], 'no errors and no outside requests');
  } finally { await browser.close(); }
}
const now = page => page.evaluate(() => { const d = sessionDrills(cur.s)[cur.i]; return { id: d.id, right: d.opts.findIndex(o => o[1]), move: MV[d.move].name }; });
const noSideways = async page => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');

for (const size of [{ width: 1366, height: 768 }, { width: 375, height: 812 }]) test(`all 24 drills, wrong picks first, at ${size.width}`, options, () => open(size, async page => {
  let played = 0;
  for (let s = 1; s <= 6; s++) {
    await page.click(`#sessions [data-s="${s}"]`);
    const n = await page.locator('#dots button').count();
    for (let i = 0; i < n; i++) {
      const d = await now(page), wrong = [0, 1, 2].filter(k => k !== d.right);
      assert.ok(!(await page.locator('#drill').innerText()).includes(d.move), d.id + ': the move name waits for the right pick');
      for (const [w, k] of wrong.entries()) {
        await page.click(`.opt[data-k="${k}"]`);
        assert.equal(await page.locator('.opt.right').count(), 0, d.id + ': a wrong pick must not show the right answer');
        assert.equal(await page.locator('.opt.wrong').count(), w + 1, d.id + ': only the wrong picks are marked');
        assert.equal(await page.locator('.opt:enabled').count(), 3, d.id + ': the other options stay open');
        assert.match(await page.locator('#fb').innerText(), /^Not quite\. .{12,} Try another\.$/s);
        assert.ok(!(await page.locator('#fb').innerText()).includes('Yes.'));
        assert.equal(await page.locator('#rw').count(), 0, d.id + ': no rewrite yet');
        assert.equal(await page.evaluate(() => document.activeElement.dataset.k), String(k), 'keyboard focus stays on the pick');
        await noSideways(page);
      }
      await page.click(`.opt[data-k="${d.right}"]`);
      assert.match(await page.locator('#fb').innerText(), /^Right\. (?!Yes)/);
      assert.equal(await page.locator('.opt.right').count(), 1);
      assert.deepEqual(await page.evaluate(id => [st.a[id].first, st.a[id].pick], d.id), [wrong[0], d.right], d.id + ': the first try is what gets recorded');
      await page.fill('#rw', REWRITE); await page.click('#show'); await noSideways(page); played++;
      await page.click(i < n - 1 ? '#next' : '#fin');
    }
    await page.click('#tab-home');
  }
  assert.equal(played, 24);
  await page.click('#tab-sum');
  assert.match(await page.locator('#sumbody').innerText(), /24 \/ 24[\s\S]*0 \/ 24/);
  assert.equal(((await page.evaluate(() => summaryText())).match(/after a retry/g) || []).length, 24);
}));

test('work saved by the older page still loads', options, () => open({ width: 1366, height: 768 }, async page => {
  await page.evaluate(() => localStorage.setItem('lift-v1', JSON.stringify({ a: { // no "tried" lists, as saved before 30 Dec 2026
    d1: { pick: 0, first: 0, text: 'My old rewrite.', shown: true, checks: [true, false] },
    d2: { pick: 1, first: 0, text: 'My second old rewrite.', shown: true, checks: [true] },
    d3: { pick: 0, first: 0, text: '', shown: false, checks: [] } } })));
  await page.reload();
  const text = await page.evaluate(() => summaryText());
  assert.match(text, /diagnosed first try; checks 1\/2\n {2}My rewrite: My old rewrite\./); assert.match(text, /after a retry; checks 1\/2\n {2}My rewrite: My second old rewrite\./);
  await page.click('#sessions [data-s="1"]'); assert.equal((await now(page)).id, 'd3', 'opens at the first unfinished drill');
  assert.equal(await page.locator('.opt.right').count(), 0); assert.equal(await page.locator('.opt.wrong').count(), 1);
  await page.click('.opt[data-k="1"]'); await page.click('.opt[data-k="2"]');
  assert.equal(await page.evaluate(() => st.a.d3.first), 0); assert.ok(await page.locator('#rw').isVisible());
  await page.click('#dots [data-k="0"]'); assert.equal(await page.inputValue('#rw'), 'My old rewrite.'); assert.equal(await page.locator('.opt.right').count(), 1);
}));

test('one drill by keyboard only', options, () => open({ width: 1366, height: 768 }, async page => {
  const tabTo = async sel => { for (let n = 0; n < 40; n++) { if (await page.evaluate(s => document.activeElement.matches(s), sel)) return; await page.keyboard.press('Tab'); } assert.fail('Tab never reaches ' + sel); };
  const press = async (sel, key = 'Enter') => { await tabTo(sel); assert.notEqual(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'none', 'visible focus on ' + sel); await page.keyboard.press(key); };
  await press('#sessions [data-s="1"]'); await press('.opt[data-k="1"]');
  await page.keyboard.press('Shift+Tab'); await press('.opt[data-k="0"]'); // the right answer comes third on screen
  assert.equal(await page.evaluate(() => document.activeElement.id), 'rw', 'the right pick moves on to the rewrite');
  await page.keyboard.type(REWRITE); await press('#show'); await press('.checks input', 'Space'); await press('#next');
  assert.equal((await now(page)).id, 'd2'); assert.equal(await page.evaluate(() => st.a.d1.checks[0]), true);
}));
