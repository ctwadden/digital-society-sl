/* Run on the game page (dev server) with cleared storage: plays all 3 editions with some wrong answers. Result in window.playResult. */
window.playResult = (() => {
  const { EDITIONS } = GazetteData, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], out = [], bad = m => out.push(m);
  const chk = n => { if (document.documentElement.scrollWidth > innerWidth + 1) bad(n + ' too wide');
    const b = $('#next,#check,#finish'), y = b ? b.getBoundingClientRect().bottom + scrollY : 0; if (y > innerHeight) bad(n + ' button below fold ' + Math.round(y)); };
  let asked = 0, back = 0;
  const answer = right => { const t = $('h2').textContent, it = EDITIONS.flatMap(e => [...e.checks, ...e.links]).find(q => q.q === t), o = $$('.opt');
    if (!it || o.filter(b => b.textContent === it.opts[0]).length !== 1) return bad('key ' + t);
    o.find(b => (b.textContent === it.opts[0]) === right).click(); if (!!$('.jk-fb.ok') !== right || !$('.opt.right')) bad('feedback ' + t); chk(t.slice(0, 30)); asked++; $('#next').click(); };
  chk('home'); $('[data-learn]').click(); for (let i = 0; i < 3; i++) { chk('learn ' + i); $('#next').click(); }
  EDITIONS.forEach((e, n) => { if (n) $('#on').click(); if ($('.jk-kicker').textContent.startsWith('One from earlier')) { back++; answer(true); }
    chk(e.id + ' read'); $('#next').click(); for (let k = 0; k < 3; k++) answer(k !== 1);
    e.clips.forEach((c, i) => { if (i === 0) { $$('.opt')[(c.theme + 1) % 3].click(); if (!$('.jk-fb.no')) bad(e.id + ' sort feedback'); } $$('.opt')[c.theme].click(); });
    if ($$('.board span').length !== 6) bad(e.id + ' board'); chk(e.id + ' board'); $('#next').click(); answer(true); answer(true);
    $('#ans').value = 'Too short'; $('#check').click(); if (!$('.jk-fb.wait')) bad(e.id + ' short');
    $('#ans').value = e.write.model; $('#check').click(); if (!$('.jk-fb.wait')) bad(e.id + ' headline'); $('#head').value = 'Town weighs up "' + e.title + '"'; chk(e.id + ' write'); $('#check').click();
    $$('[data-t]').slice(0, 3).forEach(b => b.click()); chk(e.id + ' check'); $('#finish').click(); if (!$('.front .story').textContent.startsWith(e.write.model.slice(0, 20))) bad(e.id + ' front'); chk(e.id + ' front'); });
  $('#leave').click();
  const v = Object.values(JSON.parse(localStorage.getItem('ds-gazette-v1')).q), n = k => v.filter(x => x === k).length;
  return JSON.stringify({ problems: out, asked, back, first: n('first'), fixed: n('fixed'), miss: n('miss'), score: $('#score').textContent });
})();
