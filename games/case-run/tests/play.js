/* Run on the game page (dev server): plays all 10 cases with some wrong answers. Result in window.playResult. */
window.playResult = (() => {
  const { CASES, TERMS } = CaseRunData, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], out = [], bad = m => out.push(m);
  const chk = n => { if (document.documentElement.scrollWidth > innerWidth + 1) bad(n + ' too wide');
    const b = $('#next,#on,#check,#finish'); if (b && b.getBoundingClientRect().bottom + scrollY > innerHeight) bad(n + ' button below fold ' + Math.round(b.getBoundingClientRect().bottom + scrollY)); };
  let asked = 0, back = 0;
  const answer = right => { const c = CASES.find(c => c.text === $('.case').textContent), h = $('h2').textContent;
    const key = h.startsWith('What') ? TERMS[c.term].job : h.startsWith('You are') ? String(c.mark.score) : c.fix.opts[0];
    const o = $$('.opt'); if (o.filter(b => b.textContent === key).length !== 1) bad(c.id + ' key count ' + h);
    o.find(b => (b.textContent === key) === right).click(); if (!!$('.jk-fb.ok') !== right || !$('.opt.right')) bad(c.id + ' feedback'); chk(c.id + ' ' + h.slice(0, 8)); asked++; $('#next').click(); };
  $('[data-learn]').click(); for (let i = 0; i < 3; i++) { chk('learn ' + i); if (i < 2) $('#next').click(); } $('#next').click();
  CASES.forEach((c, i) => { if (i) $('#on').click(); if ($('.jk-kicker').textContent.startsWith('One from earlier')) { back++; answer(true); }
    for (let k = 0; k < 3; k++) answer(!(i % 3 === 0 && k === 1));
    $('#ans').value = 'Too short'; $('#check').click(); if (!$('.jk-fb.wait')) bad(c.id + ' short'); $('#ans').value = c.write.model; chk(c.id + ' write'); $('#check').click();
    $$('[data-t]').forEach(b => b.click()); chk(c.id + ' self-mark'); $('#finish').click(); chk(c.id + ' done'); });
  $('#leave').click();
  const v = Object.values(JSON.parse(localStorage.getItem('ds-case-run-v1')).q), n = k => v.filter(x => x === k).length;
  return JSON.stringify({ problems: out, asked, back, first: n('first'), fixed: n('fixed'), miss: n('miss'), score: $('#score').textContent });
})();
