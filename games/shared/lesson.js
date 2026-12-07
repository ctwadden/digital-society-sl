/* Learn first: a short teaching module shown before a game starts.
   One idea per card, an everyday example, then a check question.
   Students tap an answer and can retry until it's right; the "why" stays on screen.
   No grade, and nothing leaves the browser. A plain script, so classic pages and
   module pages can both use window.LessonModule.mount(el, lesson, {onDone}). */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // **bold** in lesson text, after escaping
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

  function mount(el, lesson, opts) {
    opts = opts || {};
    const cards = lesson.cards;
    let i = 0;
    const solved = {};           // card index -> true once its check is right
    const tried = {};            // card index -> [option indexes tried]

    function head() {
      return `<p class="lm-kicker">${esc(lesson.kicker || "Learn first")} · Card ${Math.min(i + 1, cards.length)} of ${cards.length}</p>
        <ol class="lm-dots" aria-hidden="true">${cards.map((_, k) => `<li class="${solved[k] ? "done" : ""} ${k === i ? "now" : ""}"></li>`).join("")}</ol>`;
    }

    function render() {
      if (i >= cards.length) return finish();
      const c = cards[i], t = tried[i] || [], ok = !!solved[i];
      const right = c.check.options.findIndex(o => o.right);
      const last = t[t.length - 1];
      el.innerHTML = `<div class="lm">
        ${head()}
        <h2 class="lm-title" tabindex="-1">${esc(c.title)}</h2>
        ${c.body.map(p => `<p>${rich(p)}</p>`).join("")}
        ${c.example ? `<div class="lm-example"><b>Example</b><p>${rich(c.example)}</p></div>` : ""}
        ${c.source ? `<p class="lm-source">${esc(c.source)}</p>` : ""}
        <fieldset class="lm-check"><legend><span class="lm-q">Check</span> ${esc(c.check.q)}</legend>
          <div class="lm-opts">${c.check.options.map((o, k) => {
            const cls = ok && k === right ? "right" : t.includes(k) && k !== right ? "wrong" : "";
            return `<button type="button" class="lm-opt ${cls}" data-k="${k}" ${ok ? "disabled" : ""} aria-pressed="${ok && k === right}">${esc(o.t)}</button>`;
          }).join("")}</div>
          <p class="lm-say ${ok ? "ok" : last != null ? "no" : ""}" role="status">${ok ? "✓ " + esc(c.check.options[right].why) : last != null ? "Not quite. " + esc(c.check.options[last].why || "Read the card again.") : ""}</p>
        </fieldset>
        <div class="lm-nav">
          ${i > 0 ? `<button type="button" class="lm-btn ghost" data-nav="back">◂ Back</button>` : "<span></span>"}
          <button type="button" class="lm-btn" data-nav="next" ${ok ? "" : "disabled"}>${i === cards.length - 1 ? "Finish" : "Next card ▸"}</button>
        </div>
        ${ok ? "" : `<p class="lm-fine">Answer the check to go on. Wrong tries don't count against you.</p>`}
      </div>`;
      el.querySelectorAll(".lm-opt").forEach(b => b.onclick = () => {
        const k = +b.dataset.k;
        (tried[i] = tried[i] || []).push(k);
        if (c.check.options[k].right) solved[i] = true;
        render();
        if (solved[i]) el.querySelector('[data-nav="next"]').focus();
      });
      el.querySelectorAll("[data-nav]").forEach(b => b.onclick = () => { i += b.dataset.nav === "next" ? 1 : -1; render(); focusTitle(); });
    }

    function finish() {
      const firstTry = cards.filter((_, k) => (tried[k] || []).length === 1).length;
      el.innerHTML = `<div class="lm">
        <p class="lm-kicker">${esc(lesson.kicker || "Learn first")} · done</p>
        <h2 class="lm-title" tabindex="-1">${esc(lesson.doneTitle || "You're ready")}</h2>
        ${lesson.doneText ? `<p>${rich(lesson.doneText)}</p>` : ""}
        <p class="lm-fine">${firstTry} of ${cards.length} checks right on the first try. This is practice, not a mark.</p>
        <ul class="lm-recap">${cards.map(c => `<li><b>${esc(c.title)}:</b> ${esc(c.recap || "")}</li>`).join("")}</ul>
        <div class="lm-nav"><button type="button" class="lm-btn ghost" data-nav="again">Go through it again</button>
        <button type="button" class="lm-btn big" data-nav="done">${esc(opts.doneLabel || "Start the game ▸")}</button></div>
      </div>`;
      el.querySelector('[data-nav="again"]').onclick = () => { i = 0; render(); focusTitle(); };
      el.querySelector('[data-nav="done"]').onclick = () => {
        try { if (opts.storeKey) localStorage.setItem(opts.storeKey, "1"); } catch (e) { /* storage blocked: still fine */ }
        if (opts.onDone) opts.onDone();
      };
    }

    function focusTitle() { const h = el.querySelector(".lm-title"); if (h) h.focus(); }
    render();
  }

  function done(key) { try { return localStorage.getItem(key) === "1"; } catch (e) { return false; } }

  window.LessonModule = { mount, done };
})();
