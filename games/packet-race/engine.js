// Shared review-game engine. Each game mode supplies its own look and its own reward.
// No accounts, no saving, nothing leaves the browser.
(function () {
  const TYPE_NAMES = {
    vocab: "Vocabulary",
    "which-c": "Which C?",
    mechanism: "How it works",
    stakeholder: "Stakeholders",
    evidence: "Evidence and judgement"
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---- Sound (tiny synth blips, can be muted) ----
  let audio = null;
  let muted = false;
  function tone(freq, dur, type, when) {
    if (muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime + (when || 0);
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (e) { /* sound is optional */ }
  }
  const sfx = {
    right() { tone(660, 0.12, "triangle"); tone(990, 0.18, "triangle", 0.09); },
    wrong() { tone(220, 0.25, "sawtooth"); },
    reward() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, "square", i * 0.07)); },
    tick() { tone(880, 0.05, "sine"); }
  };

  // ---- Game session ----
  function createSession(set, opts) {
    const questions = shuffle(set.questions).slice(0, opts.count || set.count || set.questions.length);
    const log = [];
    let index = 0;
    let streak = 0;
    return {
      get index() { return index; },
      get total() { return questions.length; },
      get streak() { return streak; },
      get done() { return index >= questions.length; },
      current() { return questions[index]; },
      answer(q, chosenText) {
        const correct = chosenText === q.o[q.a];
        streak = correct ? streak + 1 : 0;
        log.push({ q, chosenText, correct });
        index++;
        return { correct, streak };
      },
      log
    };
  }

  // Renders one question into `mount`. Calls onResult({correct, streak}) after the
  // player reads the feedback and presses Continue.
  function askQuestion(mount, session, onAnswered, onContinue) {
    const q = session.current();
    const options = shuffle(q.o);
    mount.innerHTML = "";
    const card = el("div", "qcard");
    card.innerHTML =
      `<div class="qmeta"><span class="qtype qtype-${q.type}">${TYPE_NAMES[q.type]}</span>` +
      `<span class="qcount">Question ${session.index + 1} of ${session.total}</span></div>` +
      `<h2 class="qtext"></h2><div class="qopts" role="group" aria-label="Answers"></div>` +
      `<div class="qfeedback" aria-live="polite"></div>`;
    card.querySelector(".qtext").textContent = q.q;
    const optsBox = card.querySelector(".qopts");
    const buttons = options.map((text, i) => {
      const b = el("button", "qopt");
      b.type = "button";
      b.innerHTML = `<span class="qkey">${i + 1}</span><span class="qlabel"></span>`;
      b.querySelector(".qlabel").textContent = text;
      b.addEventListener("click", () => choose(text, b));
      optsBox.appendChild(b);
      return b;
    });
    mount.appendChild(card);
    buttons[0].focus({ preventScroll: true });

    let locked = false;
    function onKey(e) {
      const n = parseInt(e.key, 10);
      if (!locked && n >= 1 && n <= buttons.length) buttons[n - 1].click();
    }
    document.addEventListener("keydown", onKey);

    function choose(text, button) {
      if (locked) return;
      locked = true;
      document.removeEventListener("keydown", onKey);
      const result = session.answer(q, text);
      buttons.forEach(b => {
        b.disabled = true;
        const label = b.querySelector(".qlabel").textContent;
        if (label === q.o[q.a]) b.classList.add("is-right");
      });
      if (!result.correct) button.classList.add("is-wrong");
      result.correct ? sfx.right() : sfx.wrong();
      const fb = card.querySelector(".qfeedback");
      fb.className = "qfeedback " + (result.correct ? "fb-right" : "fb-wrong");
      fb.innerHTML = `<strong>${result.correct ? "Correct!" : "Not quite."}</strong> <span></span>` +
        `<button type="button" class="qnext">Continue ▸</button>`;
      fb.querySelector("span").textContent = q.why;
      const next = fb.querySelector(".qnext");
      next.addEventListener("click", () => onContinue(result));
      onAnswered(result);
      setTimeout(() => next.focus({ preventScroll: true }), 50);
    }
  }

  // Results: score by question type plus a review of misses.
  function renderResults(mount, session, headline) {
    const byType = {};
    session.log.forEach(r => {
      const t = byType[r.q.type] || (byType[r.q.type] = { right: 0, total: 0 });
      t.total++;
      if (r.correct) t.right++;
    });
    const rows = Object.keys(TYPE_NAMES).filter(k => byType[k]).map(k => {
      const t = byType[k];
      const pct = Math.round((t.right / t.total) * 100);
      return `<div class="rrow"><span class="rname">${TYPE_NAMES[k]}</span>` +
        `<span class="rbar"><span style="width:${pct}%"></span></span>` +
        `<span class="rnum">${t.right}/${t.total}</span></div>`;
    }).join("");
    const misses = session.log.filter(r => !r.correct);
    const right = session.log.length - misses.length;
    mount.innerHTML =
      `<div class="results"><h2>${headline}</h2>` +
      `<p class="rscore">${right} of ${session.log.length} correct</p>` +
      `<h3>How you did on each kind of question</h3>${rows}` +
      (misses.length ? `<h3>Look at these again</h3><ol class="rmiss"></ol>` : `<p>No misses. Try a harder set next.</p>`) +
      `<button type="button" class="replay">Play again</button></div>`;
    const list = mount.querySelector(".rmiss");
    misses.forEach(r => {
      const li = document.createElement("li");
      li.innerHTML = "<b></b><br><span class='rans'></span><br><span class='rwhy'></span>";
      li.querySelector("b").textContent = r.q.q;
      li.querySelector(".rans").textContent = "Answer: " + r.q.o[r.q.a];
      li.querySelector(".rwhy").textContent = r.q.why;
      list.appendChild(li);
    });
    mount.querySelector(".replay").addEventListener("click", () => location.reload());
  }

  // Which question set to play: ?set=networks (default) or ?set=feed.
  function pickSet() {
    const sets = window.QUESTION_SETS || {};
    let key = "networks";
    try { key = new URLSearchParams(location.search).get("set") || key; } catch (e) { /* default */ }
    const set = sets[key] || sets.networks || Object.values(sets)[0];
    document.querySelectorAll(".setname").forEach(n => { n.textContent = set.title; });
    return set;
  }

  function el(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }

  function muteButton(button) {
    button.addEventListener("click", () => {
      muted = !muted;
      button.textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
      button.setAttribute("aria-pressed", String(muted));
    });
  }

  pickSet(); // label the start screen with the chosen set
  window.ReviewEngine = { pickSet, createSession, askQuestion, renderResults, sfx, shuffle, el, muteButton, reduceMotion, TYPE_NAMES };
})();
