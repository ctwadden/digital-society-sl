/* Journey art kit · one part at a time (v1, 30 Dec 2026)
   Turns a long lab into parts with a progress line and Back / Next.
   Load as a classic script, then:
     const parts = JKSteps.mount(document.getElementById('lab'), { onShow(part, index) { … } });
   Inside that box, give every part class="jk-step" and data-title="Short name", with a heading in it.
   - Parts are only hidden, never rebuilt, so answers stay put when a student goes back.
   - Next and Back move focus to the new part's heading.
   - A link to something inside a part (#assignment) opens that part. ?exam=1 opens the part with the exam question.
   - Nothing is saved here. If a student has started and not yet copied or sent their answers,
     the browser asks before it leaves or refreshes the page. */
(function () {
  'use strict';
  const css = `
.jk-step[hidden]{display:none!important}
.jk-steps-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:0 0 14px}
.jk-steps-line{margin:0!important;font:700 15px/1.35 var(--jk-sans);color:var(--jk-teal-dark)}
.jk-steps-bar{flex:1 1 180px;height:9px;border-radius:99px;background:var(--jk-line);overflow:hidden}
.jk-steps-bar i{display:block;height:100%;background:var(--jk-teal)}
.jk-steps-nav{position:sticky;bottom:0;z-index:15;display:flex;gap:10px;justify-content:space-between;margin:14px 0 0!important;padding:9px 0;background:var(--jk-cream);border-top:1px solid var(--jk-line)}
.jk-steps-nav .jk-btn{font-size:15px;min-height:44px;padding:8px 16px;border-radius:11px}
.jk-steps-nav [data-step-go="1"]{margin-left:auto}
.jk-steps-nav [data-step-go][hidden]{display:none}
.jk-step :where(h1,h2,h3)[tabindex="-1"]:focus{outline:0;box-shadow:none}
.jk-step .jk-send-list{max-height:min(38vh,320px);overflow:auto}
html{scroll-padding-bottom:84px}
@media(max-width:620px){.jk-steps-nav .jk-btn{padding-inline:12px;font-size:14.5px}}
@media print{.jk-steps-nav{display:none}}`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);

  let unsent = false, count = 0;
  const started = e => {
    const el = e.target;
    if (!el.closest) return;
    if (el.closest('[data-jk="copy"], [data-jk="done"]')) { unsent = false; return; }
    if (el.closest('.jk-step') && !el.closest('.jk-send, .jkx-end, a, summary, .jk-steps-nav') &&
        (e.type !== 'click' || el.closest('button'))) unsent = true;
  };
  for (const type of ['click', 'input', 'drop']) document.addEventListener(type, started, true);
  window.addEventListener('beforeunload', e => { if (unsent) { e.preventDefault(); e.returnValue = ''; } });

  function mount(root, options = {}) {
    const parts = [...root.querySelectorAll('.jk-step')], lineId = 'jk-steps-line-' + (++count);
    const top = document.createElement('div'), nav = document.createElement('nav');
    let at = 0;
    top.className = 'jk-steps-top';
    top.innerHTML = '<p class="jk-steps-line" id="' + lineId + '"></p><div class="jk-steps-bar" aria-hidden="true"><i></i></div>';
    nav.className = 'jk-steps-nav'; nav.setAttribute('aria-label', 'Move between parts');
    nav.innerHTML = '<button type="button" class="jk-btn jk-soft" data-step-go="-1"></button><button type="button" class="jk-btn jk-primary" data-step-go="1"></button>';
    parts[0].before(top); parts[parts.length - 1].after(nav);
    root.querySelectorAll('.jk-send-list').forEach(list => { list.tabIndex = 0; list.setAttribute('aria-label', 'Answers so far'); });
    const [back, next] = nav.children, title = i => parts[i].dataset.title;

    function show(i, focus = true) {
      at = Math.max(0, Math.min(parts.length - 1, i));
      parts.forEach((p, n) => { p.hidden = n !== at; });
      top.querySelector('p').textContent = 'Part ' + (at + 1) + ' of ' + parts.length + ' · ' + title(at);
      top.querySelector('i').style.width = (at + 1) / parts.length * 100 + '%';
      back.hidden = at === 0; next.hidden = at === parts.length - 1;
      if (at) back.textContent = '← Back';
      if (at < parts.length - 1) next.textContent = 'Next: ' + title(at + 1) + ' →';
      if (options.onShow) options.onShow(parts[at], at);
      const heading = parts[at].querySelector('h1, h2, h3'); // looked up each time: a lab may redraw its headings
      heading.tabIndex = -1; heading.setAttribute('aria-describedby', lineId);
      if (focus) { window.scrollTo(0, 0); heading.focus({ preventScroll: true }); }
    }
    // Open the part that holds this element. Returns false if it is somewhere else on the page.
    function reveal(el, focus) {
      const i = parts.findIndex(p => p.contains(el));
      if (i < 0) return false;
      show(i, focus);
      if (el !== parts[i]) el.scrollIntoView({ block: 'nearest' });
      return true;
    }
    const fromHash = () => { const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); return !!el && reveal(el, true); };
    nav.addEventListener('click', e => { const b = e.target.closest('[data-step-go]'); if (b) show(at + Number(b.dataset.stepGo)); });
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      const el = a && document.getElementById(a.getAttribute('href').slice(1));
      if (el && parts.some(p => p.contains(el))) { e.preventDefault(); reveal(el, true); }
    });
    window.addEventListener('hashchange', fromHash);
    const exam = /[?&]exam=1\b/.test(location.search) && root.querySelector('.jk-step [data-exam]');
    if (exam) reveal(exam, false); else if (!fromHash()) show(0, false);
    return { show, reveal, parts, get index() { return at; } };
  }
  window.JKSteps = { version: '1.0.0', mount };
})();
