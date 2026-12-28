/* Run in the browser console on the game page: plays all 15 stops with one wrong turn and some wrong answers. */
window.playResult = (() => {
  const D = CityTourData.STOPS, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], out = [], bad = m => out.push(m);
  const chk = n => {
    if (document.documentElement.scrollWidth > innerWidth + 1) bad(n + ' too wide');
    const b = $('#next,#on,#go,#check,#light');
    if (b && b.getBoundingClientRect().bottom + scrollY > innerHeight) bad(n + ' button below fold ' + Math.round(b.getBoundingClientRect().bottom + scrollY));
  };
  const allQ = D.flatMap(s => s.qs);
  let asked = 0, back = 0;
  const answer = right => {
    const q = allQ.find(q => q.stem === $('.stem').textContent), o = $$('.opt');
    if (o.length !== 4) bad(q.id + ' options');
    o.find(b => (b.textContent === q.choices[0]) === right).click();
    if (!$('.opt.right')) bad(q.id + ' no key shown');
    if (!!$('.jk-fb.ok') !== right) bad(q.id + ' feedback');
    chk(q.id); asked++; $('#next').click();
  };
  localStorage.removeItem('ds-city-tour-v1');
  D.forEach((s, i) => {
    (i ? $('#on') : $('.pin[data-stop=' + s.id + ']')).click();
    if ($('.jk-kicker').textContent.startsWith('One from earlier')) { back++; answer(true); }
    chk(s.id + ' intro');
    if (i % 2) { $('#recap').click(); chk(s.id + ' recap'); }
    $('#go').click();
    const st = s.chain.steps, click = t => $$('#pool .opt').find(b => b.textContent === t).click();
    click(st[2]); if (!$('.jk-fb.no')) bad(s.id + ' slip');
    chk(s.id + ' chain'); st.forEach(click);
    if ($$('.chain li').length !== 5) bad(s.id + ' chain end');
    chk(s.id + ' chain end'); $('#next').click();
    s.qs.forEach((q, k) => answer(!(i % 3 === 0 && k === 1)));
    $('#ans').value = 'Too short'; $('#check').click();
    if (!$('.jk-fb.wait')) bad(s.id + ' short answer');
    $('#ans').value = s.write.model; chk(s.id + ' write'); $('#check').click();
    $$('[data-t]').forEach(c => c.click()); chk(s.id + ' mark'); $('#light').click(); chk(s.id + ' done');
  });
  $('#leave').click();
  const m = JSON.parse(localStorage.getItem('ds-city-tour-v1')), v = Object.values(m.q), n = k => v.filter(x => x === k).length;
  return JSON.stringify({ problems: out, asked, back, first: n('first'), fixed: n('fixed'), miss: n('miss'), score: $('#score').textContent });
})()
