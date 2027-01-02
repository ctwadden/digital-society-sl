/* Journey art kit · exam question at the end of a simulation (v1, 29 Dec 2026)
   Load as a classic script, then put a button anywhere: <button type="button" data-exam="cpu-bench">.
   One click opens the question in a dialog: write it, compare two answers, mark and fix your own.
   Practice only: nothing is sent. The draft stays in sessionStorage until the tab closes.
   ?exam=1 on a simulation's address opens its question straight away. */
(function () {
  'use strict';
  // options: the first one is right; the order on screen is fixed by `at` (where the right one goes).
  const Q = {
    'floor-shift': { term: 'Recommend', means: 'Pick one, and say why it fits this person better than the others.',
      q: 'Recommend one computer to one of your clients.',
      ticks: ['One computer and one client, named', 'Something exact the client needs to do', 'A part or spec, and how it helps with that job', 'What the client gives up, or who should buy a different one'],
      sampleQ: 'Recommend one printer to the school yearbook club.',
      weak: 'I recommend the Kite printer because it is good quality, it is affordable and it is easy for everyone to use.',
      strong: 'I recommend the Kite printer to the yearbook club. It prints photos with six inks, so skin tones and school colours look closer to real life. The club prints only 40 pages a month, so its slow speed will not hold them up. An office that prints 2,000 pages a month should choose the faster Plover printer.',
      ask: 'What earns Answer B more marks?', at: 1,
      options: ['It matches exact features to what the club does', 'It lists more good points about the printer than Answer A', 'It says the printer is the best one on sale'],
      why: 'Six inks help with photos, and slow speed is fine for 40 pages. Each feature is tied to a need.' },

    'cpu-bench': { term: 'Explain', means: 'Say how or why. Use “because” or “so”.',
      q: 'Explain why adding more cores speeds up some jobs but not others. Use one result from the bench.',
      ticks: ['What a core does', 'Why independent jobs finish sooner with more cores', 'Why ordered steps do not', 'A result I saw on the bench'],
      sampleQ: 'Explain why more RAM helps some users but not others.',
      weak: 'RAM is memory, and more of it makes a computer faster. Some users need more RAM than others because they do harder things.',
      strong: 'RAM holds the programs and files a computer is using right now. Ana opens 30 tabs and a video editor. They fill her 8 GB, so the computer moves some of the work to the slower drive and she waits. With 16 GB it all stays in RAM. Omar opens one document. It already fits in 8 GB, so extra RAM sits empty and he sees no change.',
      ask: 'What earns Answer B more marks?', at: 2,
      options: ['It shows what happens inside each computer', 'It uses more technical words to describe the RAM', 'It says how much RAM everyone should buy'],
      why: '“They fill her 8 GB, so…” is a how. Answer A says RAM makes things faster, but never says how.' },

    'attack-route': { term: 'Compare and contrast', means: 'Say what is the same and what is different.',
      q: 'Compare and contrast phishing and pharming.',
      ticks: ['One thing true of both', 'How phishing starts, and what it needs', 'How pharming starts, and what it needs', 'Why that difference matters to the person being attacked'],
      sampleQ: 'Compare and contrast a virus and a worm.',
      weak: 'A virus is malware that infects files. A worm is malware that spreads. They are different kinds of attack.',
      strong: 'Both are malware. They copy themselves and can damage files. A virus hides in a file or program and starts when someone opens it, whereas a worm spreads between computers with no one clicking. So the two need different help. Taking care with attachments can stop many viruses, whereas a worm needs a technical fix, such as a security update.',
      ask: 'What does Answer B do that Answer A does not?', at: 0,
      options: ['It puts both in one sentence to compare them', 'It explains which of the two attacks is worse for people', 'It gives a longer definition of each word'],
      why: 'Answer A is two definitions side by side. “Both…” and “whereas” do the comparing.' },

    'defence-layers': { term: 'Suggest', means: 'Give a sensible idea, and a reason it could work.',
      q: 'Suggest two defences, from different layers, that could protect the club’s files from ransomware. Give a reason for each.',
      ticks: ['Defence 1 and its layer', 'What defence 1 does about ransomware', 'Defence 2, from a different layer', 'What defence 2 does about ransomware'],
      sampleQ: 'Suggest two defences, from different layers, that could protect member records if the club laptop is stolen or lost.',
      weak: 'Use locks and use encryption. These are both good security and they would keep the records safe.',
      strong: 'Lock the office (Physical layer), so a thief cannot easily reach the laptop. A lock can be broken, and it does not help if Sam leaves the laptop on a bus. So also encrypt the files (Software layer). Then someone who has the laptop still cannot read the records without the key.',
      ask: 'What earns Answer B more marks?', at: 1,
      options: ['It says what each defence does, and what the first misses', 'It picks two stronger defences than the ones in Answer A', 'It promises that the member records will be completely safe'],
      why: 'Both answers pick the same two defences. Only Answer B gives the reasons.' },

    'lab-encryption': { term: 'Distinguish', means: 'Make the difference clear. You do not need to say what is the same.',
      q: 'Distinguish between symmetric encryption and public key encryption.',
      ticks: ['Symmetric: one key, and what it does', 'Public key: two linked keys, and what each one does', 'What has to be shared or sent in each case', 'What that means for the Snoop, or anyone trying to read it'],
      sampleQ: 'Distinguish between encryption and hashing.',
      weak: 'Encryption scrambles data to keep it safe. Hashing also scrambles data to keep it safe, but in a different way.',
      strong: 'Encryption can be undone, whereas a hash cannot be turned back. A chat message is encrypted so that the person with the right key can read it. A website stores a hash of a password, because it never needs to read the password again. It hashes what you type and checks that the two match. So stealing a key can reveal messages, whereas a stolen hash has no key to unlock it. A thief has to guess passwords and compare.',
      ask: 'What earns Answer B more marks?', at: 2,
      options: ['It names the difference and what it changes', 'It explains why both of them keep data safe', 'It gives an opinion on which one is better'],
      why: '“In a different way” tells the marker there is a difference, but not what it is.' },

    'lab-policy': { term: 'Justify', means: 'Give good reasons for a choice. Answering an objection makes it stronger.',
      q: 'Justify one rule that a school should set for the cameras on its property.',
      ticks: ['One clear rule: who sets it, and who must follow it', 'What the cameras record, or who can see it', 'The harm the rule prevents, and for whom', 'A second reason, or an objection and my answer to it'],
      sampleQ: 'Justify one rule that a library should set for its public Wi-Fi.',
      weak: 'The library should have strict Wi-Fi rules because safety is important and people might do bad things online.',
      strong: 'The library should set this rule: staff must not ask visitors for a name to use the Wi-Fi. A sign-in list could link each person to the sites they open. A visitor with a health worry might then stay away. Some people may say that names help catch rule-breakers. But the library can block harmful sites without knowing who is who.',
      ask: 'What earns Answer B more marks?', at: 0,
      options: ['It gives one exact rule and defends it', 'It chooses a stricter rule than the one in Answer A', 'It says that everyone would agree with it'],
      why: '“Strict rules” is not a rule anyone could follow. “Do not ask for a name” is.' },

    'where-does-the-data-go': { term: 'Outline', means: 'Give the main steps in order. No reasons or opinions needed.',
      q: 'Outline what happens to one piece of data in StudyDock.',
      ticks: ['The piece of data, and how it is collected', 'Where it is stored, or “not stated”', 'What it is used for', 'Who else gets it, or how long it is kept'],
      sampleQ: 'Outline what happens to a purchase in the cafeteria card app.',
      weak: 'The cafeteria app collects your data and stores it. This is bad for privacy because you cannot trust companies.',
      strong: 'Each tap of the card records a purchase. The record goes to the payment company’s servers. The app uses it to show the student’s balance. The school gets a monthly report, and the company keeps the record for seven years.',
      ask: 'What earns Answer B more marks?', at: 1,
      options: ['It gives exact steps in order', 'It explains why each of the steps happens', 'It gives a judgement about privacy'],
      why: 'Outline does not ask why, or whether it is a good thing. Those words earn nothing here and use up time.' },

    'school-tech-plan': { term: 'Analyse', means: 'Break it into parts and show how they connect.',
      q: 'Analyse how one choice in your plan affected two groups of people.',
      ticks: ['The choice, and what it changes', 'A group that gains, and how', 'A group that pays a cost, and how', 'What decides who gains and who pays'],
      sampleQ: 'Analyse how app-only bus tickets affect two groups of people.',
      weak: 'App-only tickets are good for some people and bad for others. Young people like them, but older people do not.',
      strong: 'The buses now take only tickets from a phone app. Commuters with a data plan gain: they pay before they board, so the bus leaves sooner. Riders with no phone lose: they paid with coins, and now they cannot board alone. One group’s saved time depends on taking away the other group’s way to pay. Having a phone and data decides who gains, not age.',
      ask: 'What does Answer B do that Answer A does not?', at: 2,
      options: ['It shows how the same choice causes both effects', 'It decides whether app-only tickets are a good idea', 'It covers more groups of people'],
      why: 'Both answers have two groups. Answer B links each effect to the choice, and finds what decides it.' },

    'hospital-tech': { term: 'To what extent', means: 'Say how far it is true, and why it is not all the way.',
      q: 'To what extent did one of your choices make health care fairer in Bellwater?',
      ticks: ['One choice, and how it works', 'Who got better care, and how', 'Who was left out, or a new problem it caused', 'My judgement: how far, and what it depends on'],
      sampleQ: 'To what extent does a bike-share app make getting around town fairer?',
      weak: 'It makes getting around a lot fairer because anyone can use a bike at any time, and that is very useful.',
      strong: 'To a small extent. The app unlocks a bike for $2, so a student with no car can get to a job. But some people cannot ride a bike, and every station is in the town centre. It would be much fairer if the town added adapted bikes, and stations in the villages.',
      ask: 'What earns Answer B more marks?', at: 0,
      options: ['It says how far, and weighs both sides', 'It argues against having the bike-share app', 'It gives more reasons in favour of the bikes'],
      why: 'A small, medium or large extent can all earn full marks. The reasons have to support it.' },

    'ai-lab': { term: 'Explain', means: 'Say how or why. Use “because” or “so”.',
      q: 'Explain why the recycling sorter made mistakes with items from the harbour.',
      ticks: ['What the sorter learned from', 'How it picks a bin for a new item', 'What was missing from its examples', 'What went wrong, or what fixed it'],
      sampleQ: 'Explain why a music app might suggest songs that Ben does not like.',
      weak: 'The app uses AI and AI is not always accurate, so it makes mistakes and suggests songs that Ben does not like.',
      strong: 'The app learns from the songs played on an account. It looks for patterns, such as the artist, and suggests songs that match. Last week, Ben’s little brother played cartoon songs on Ben’s account. The app cannot tell who is listening, so it treats those songs as Ben’s taste. If Ben removes them from his history, the suggestions should improve.',
      ask: 'What earns Answer B more marks?', at: 1,
      options: ['It follows the mistake back to its cause', 'It uses more technical words about how AI works', 'It says that people should stop using the app'],
      why: '“Not always accurate” names the problem. The marks are for showing how the songs cause the wrong suggestions.' },

    'robot-works': { term: 'Evaluate', means: 'Weigh what works against what does not, then judge.',
      q: 'Evaluate one safety feature that you added to a robot. Use a result from your test.',
      ticks: ['The feature, and how it works', 'What it does well, with a result from my test', 'Something it cannot do', 'My judgement, with a condition (“only if” or “unless”)'],
      sampleQ: 'Evaluate the smoke alarm in a school kitchen.',
      weak: 'The smoke alarm is very useful because it keeps people safe and stops fires. Every kitchen should have one.',
      strong: 'The alarm senses smoke and sounds a loud horn. It works even when no one is watching: in a test, it sounded after 20 seconds. But it cannot tell burnt toast from a real fire, so staff may start to ignore it. It is a good safety feature, but only if staff check every alarm.',
      ask: 'What earns Answer B more marks?', at: 2,
      options: ['It has a strength, a limit and a condition', 'It is more positive about what the alarm does', 'It describes more parts of the school kitchen'],
      why: 'Answer A has only good points. Evaluate needs both sides before the judgement.' }
  };

  const css = `
.jkx-end{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;margin:18px 0 4px;padding:14px 18px;background:#fff0d2;border:2px solid #ffbd58;border-radius:12px;color:#153d3e;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}
.jkx-end b{display:block;font-size:17px}.jkx-end span{display:block;font-size:15px}
.jkx-end button,.jkx button{min-height:44px;padding:9px 18px;border:0;border-radius:999px;background:#126959;color:#fff;font:600 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;width:auto;margin:0}
.jkx-end button:hover,.jkx button:hover{background:#0f5449}
.jkx{box-sizing:border-box;width:min(1040px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);margin:auto;padding:0;border:0;border-radius:16px;background:#fffdf6;color:#153d3e;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;overflow:auto}
.jkx::backdrop{background:#061f23b8}.jkx *{box-sizing:border-box}
.jkx header{all:unset;display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 20px;background:#103d40;color:#fff;position:sticky;top:0;z-index:2}
.jkx header b{font-size:16px;color:#fff}.jkx header button{background:#fff;color:#103d40;padding:6px 16px}.jkx header button:hover{background:#e1eee4}
.jkx-in{padding:16px 22px 20px}.jkx h2{margin:0 0 4px;font:700 22px/1.3 Georgia,"Times New Roman",serif;color:#153d3e;outline:0}
.jkx p{margin:0 0 10px;color:inherit;font-size:16px;max-width:none}.jkx .jkx-mean{color:#4b6664}.jkx .jkx-small{font-size:14px;color:#4b6664;margin:0}
.jkx label{color:inherit}.jkx textarea{display:block;width:100%;min-height:150px;margin:6px 0 10px;padding:11px 13px;border:2px solid #126959;border-radius:10px;background:#fff;color:#153d3e;font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;resize:vertical}
.jkx-row{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;justify-content:space-between}
.jkx-two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 12px}.jkx-box{padding:12px 15px;border:1px solid #dcd6bf;border-radius:12px;background:#f7f0de}
.jkx-box p{margin:4px 0 0}.jkx-two .jkx-b{background:#e1eee4;border-color:#126959}
.jkx fieldset{border:0;margin:0;padding:0;min-width:0}.jkx legend{padding:0;margin:0 0 6px;font-weight:700;color:inherit}
.jkx .jkx-opt{display:block;width:100%;margin:0 0 7px;border:2px solid #126959;border-radius:10px;background:#fff;color:#153d3e;font-weight:400;text-align:left}
.jkx .jkx-opt:hover{background:#e1eee4}.jkx .jkx-opt.ok{background:#dcf3e2;border-color:#1d6b3f}.jkx .jkx-opt.no{background:#fde8dc;border-color:#9e481d}
.jkx-tick{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:9px 0;border-bottom:1px solid #dcd6bf;cursor:pointer}
.jkx-tick input{appearance:auto;width:22px;height:22px;margin:1px 0 0;flex:none;accent-color:#126959}
.jkx button.jkx-soft{background:#e1eee4;color:#0f5449}.jkx button.jkx-soft:hover{background:#cfe3d4}
.jkx button:disabled{background:#d5d9d2;color:#4b6664;cursor:default}
.jkx h2:focus,.jkx h2:focus-visible{outline:0;box-shadow:none}.jkx :where(button,textarea,input):focus-visible,.jkx-end :focus-visible{outline:3px solid #d45120;outline-offset:2px}
@media(max-width:700px){.jkx{width:100vw;max-height:100dvh;height:100dvh;border-radius:0}.jkx-in{padding:14px 15px 22px}.jkx-two{grid-template-columns:1fr}.jkx-end button{width:100%}}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LEAST = 25;
  const words = s => (s.trim().match(/\S+/g) || []).length;
  let memory = {};
  const load = id => { try { return JSON.parse(sessionStorage.getItem('jk-exam-' + id)) || memory[id]; } catch (e) { return memory[id]; } };
  function save(id, s) { memory[id] = s; try { sessionStorage.setItem('jk-exam-' + id, JSON.stringify(s)); } catch (e) { /* kept in memory */ } }

  function open(id) {
    const x = Q[id]; if (!x || document.querySelector('.jkx')) return;
    const s = Object.assign({ step: 1, text: '', picked: [], ticks: [] }, load(id));
    const back = document.activeElement, d = document.createElement('dialog');
    d.className = 'jkx'; d.setAttribute('aria-label', 'Exam-style question');
    d.innerHTML = '<header><b></b><button type="button" data-x="close">Close</button></header><div class="jkx-in"></div>';
    const body = d.querySelector('.jkx-in'), $ = q => d.querySelector(q);
    const order = x.options.slice(1); order.splice(x.at, 0, x.options[0]);
    const right = () => s.picked.includes(x.at);

    function draw(focus) {
      $('header b').textContent = 'Exam question · step ' + s.step + ' of 3';
      const question = '<h2 tabindex="-1">' + esc(x.q) + ' [4]</h2><p class="jkx-mean"><b>' + esc(x.term) + '</b>: ' + esc(x.means) + '</p>';
      if (s.step === 1) body.innerHTML = question +
        '<label for="jkx-text">Your answer. Aim for 4 to 6 sentences, in about 6 minutes.</label><textarea id="jkx-text" autocomplete="off"></textarea>' +
        '<div class="jkx-row"><p class="jkx-small" id="jkx-count" role="status"></p><button type="button" data-x="2">Compare two answers</button></div>';
      if (s.step === 2) body.innerHTML = '<h2 tabindex="-1">Two answers to a different question</h2><p>' + esc(x.sampleQ) + ' [4]</p>' +
        '<div class="jkx-two"><div class="jkx-box"><b>Answer A</b><p>' + esc(x.weak) + '</p></div><div class="jkx-box jkx-b"><b>Answer B</b><p>' + esc(x.strong) + '</p></div></div>' +
        '<fieldset><legend>' + esc(x.ask) + '</legend>' + order.map((o, i) => '<button type="button" class="jkx-opt" data-pick="' + i + '">' + esc(o) + '</button>').join('') + '</fieldset>' +
        '<p id="jkx-fb" role="status"></p><div class="jkx-row"><button type="button" class="jkx-soft" data-x="1">Back</button><button type="button" data-x="3">Mark my own answer</button></div>';
      if (s.step === 3) body.innerHTML = question +
        '<div class="jkx-two"><div><label for="jkx-text"><b>Your answer.</b> Fix one thing you did not tick.</label><textarea id="jkx-text" autocomplete="off"></textarea></div>' +
        '<fieldset><legend>Tick only what is in your answer. One mark each.</legend>' + x.ticks.map((t, i) => '<label class="jkx-tick"><input type="checkbox" data-tick="' + i + '"><span>' + esc(t) + '</span></label>').join('') +
        '<p id="jkx-score" role="status" style="margin-top:8px"></p></fieldset></div>' +
        '<div class="jkx-row"><button type="button" class="jkx-soft" data-x="2">Back</button><p class="jkx-small" id="jkx-copied" role="status">Practice only. It is not sent to your teacher. Copy it if you want to keep it.</p><button type="button" data-x="copy">Copy my answer</button></div>' +
        '<p class="jkx-small" style="margin-top:10px">Original practice material, not IB-issued. The ticks are a guide, not an official markscheme.</p>';
      if ($('#jkx-text')) $('#jkx-text').value = s.text;
      sync(); if (focus) { d.scrollTop = 0; $('h2').focus({ preventScroll: true }); }
    }
    function sync() {
      if (s.step === 1) {
        const n = words(s.text);
        $('#jkx-count').textContent = n < LEAST ? n + ' words. Write at least ' + LEAST + ' to go on.' : n + ' words. Your answer stays here until you close this tab.';
        $('[data-x="2"]').disabled = n < LEAST;
      }
      if (s.step === 2) {
        d.querySelectorAll('[data-pick]').forEach(b => { const i = +b.dataset.pick, on = s.picked.includes(i); b.classList.toggle('ok', on && i === x.at); b.classList.toggle('no', on && i !== x.at); b.disabled = right() && !on; });
        $('#jkx-fb').innerHTML = right() ? '<b>Yes.</b> ' + esc(x.why) : s.picked.length ? '<b>Not quite.</b> Look again at what Answer B has that Answer A does not.' : '';
        $('[data-x="3"]').disabled = !right();
      }
      if (s.step === 3) {
        d.querySelectorAll('[data-tick]').forEach(b => { b.checked = s.ticks.includes(+b.dataset.tick); });
        $('#jkx-score').innerHTML = '<b>' + s.ticks.length + ' out of 4.</b> ' + (s.ticks.length === 4 ? 'Read it once more. Could someone else find all four?' : 'Add the missing part, then tick it.');
      }
      save(id, s);
    }
    async function copy() {
      const text = x.q + ' [4]\n\n' + s.text.trim() + '\n\nMy mark: ' + s.ticks.length + ' out of 4';
      try { await navigator.clipboard.writeText(text); $('#jkx-copied').textContent = 'Copied. Paste it into your notes.'; }
      catch (e) { $('#jkx-text').focus(); $('#jkx-text').select(); $('#jkx-copied').textContent = 'Press Ctrl+C or Command+C to copy the selected answer.'; }
    }
    d.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.x === 'close') return d.close();
      if (b.dataset.x === 'copy') return copy();
      if (b.dataset.x) { s.step = +b.dataset.x; return draw(true); }
      if (b.dataset.pick && !right()) { s.picked.push(+b.dataset.pick); sync(); }
    });
    d.addEventListener('input', e => {
      if (e.target.id === 'jkx-text') s.text = e.target.value;
      if (e.target.dataset.tick) { const i = +e.target.dataset.tick; s.ticks = e.target.checked ? [...new Set([...s.ticks, i])] : s.ticks.filter(n => n !== i); }
      sync();
    });
    // Keep the simulation's own keys and handlers from reacting to work in this dialog.
    for (const type of ['click', 'input', 'change', 'keydown', 'keyup', 'pointerdown', 'wheel', 'paste']) d.addEventListener(type, e => e.stopPropagation());
    d.addEventListener('close', e => { e.stopPropagation(); d.remove(); if (back && back.isConnected) back.focus(); });
    document.body.append(d); d.showModal(); draw(true);
  }

  const style = document.createElement('style'); style.textContent = css; document.head.append(style);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-exam]'); if (b) open(b.dataset.exam); });
  window.JKExam = { open, questions: Q };
  if (/[?&]exam=1\b/.test(location.search)) {
    const id = location.pathname.split('/').filter(p => p && p !== 'index.html').pop();
    // Robot Works asks about the student's own change, so its question waits for one changed retest.
    const go = () => { const w = window.Works; if (id === 'robot-works' && w && w.retested && !w.retested(w.load(localStorage).state)) return; open(id); };
    if (id === 'robot-works' && document.readyState !== 'complete') addEventListener('load', go);
    else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
