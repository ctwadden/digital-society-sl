// House Rules: game flow. Brief -> router settings -> run the day -> results -> write it up.
import { PEOPLE, DEVICES, TYPES, PLANS, defaultSettings, simulate, judge, hhmm, moodWord, DAY_START, DAY_END } from "./model.js";
import { buildScene, OWNER_COLORS } from "./scene.js";

const $ = id => document.getElementById(id);
const panel = $("panel");
const scene = buildScene($("scene"));
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let settings = load("hr-settings") || defaultSettings();
let runs = load("hr-runs") || [];          // short history of each run: what was met
let tab = "devices";
let playing = null;                         // running-day state
let lastResult = null;

function load(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
function save() { try { sessionStorage.setItem("hr-settings", JSON.stringify(settings)); sessionStorage.setItem("hr-runs", JSON.stringify(runs)); } catch (e) { /* storage blocked: game still works */ } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dot = owner => `<i class="dot" style="--c:${OWNER_COLORS[owner]}"></i>`;
const mark = m => m === true ? '<span class="mk yes" aria-label="met">✓</span>' : m === "partial" ? '<span class="mk part" aria-label="partly met">~</span>' : m === "choice" ? '<span class="mk judg" aria-label="your judgement">?</span>' : '<span class="mk no" aria-label="not met">✗</span>';

// ---------- 1. Brief ----------
function brief() {
  scene.setTime(16); scene.clear(); scene.setMoods(null); scene.showGuests(false); scene.showIntruder(false);
  $("runs").textContent = runs.length ? "Day " + (runs.length + 1) : "Day 1";
  panel.innerHTML = `
    <h1>The family's messages</h1>
    <p class="lead">You look after the Haddad-Lee family's home router. Tomorrow is Thursday, and five problems are waiting. Read them, then change the router's settings. You'll watch the day play out.</p>
    <ol class="msgs">
      ${[
        ["grandpa", "My call to my sister at 7 pm keeps freezing. Please fix it."],
        ["dad", "Mo's tablet must go off at 9 pm. School tomorrow. But don't cut off cartoons before then."],
        ["mom", "My work calls stutter in the late morning. My job depends on these calls."],
        ["dad", "Bea and Kit arrive at 6 pm. Give them Wi-Fi, but not our main password, and keep them away from our devices."],
        ["dad", "I want to see every website Jules visits."],
        ["jules", "That's spying. I'm sixteen."]
      ].map(([w, t]) => `<li>${dot(w)}<div><b>${esc(PEOPLE[w].short)}</b><span>${esc(t)}</span></div></li>`).join("")}
    </ol>
    <div class="fact"><b>The catch:</b> the house's internet plan is <b>25 Mbps</b> (megabits per second): the most data per second the whole house can get. In the evening the family wants more than that.</div>
    <button class="btn big" id="toSettings">Open the router settings ▸</button>
    <p class="help small"><button class="linkbtn" id="relearn">Review the lesson cards</button></p>`;
  $("toSettings").onclick = () => settingsView();
  $("relearn").onclick = () => lesson();
}

// ---------- 2. Router settings ----------
const TABS = [["devices", "Priority"], ["schedule", "Schedules"], ["guest", "Guest Wi-Fi"], ["security", "Security"], ["monitor", "Monitoring"], ["plan", "Plan"]];
const familyDevices = () => DEVICES.filter(d => !d.visitor);
const fakeMac = i => ["3C:22:FB", "A4:83:E7", "F0:18:98", "DC:A6:32", "8C:85:90", "B8:27:EB", "64:A2:F9", "00:1A:79"][i % 8] + ":" + (10 + i * 7).toString(16).toUpperCase() + ":4" + i + ":" + (99 - i * 5);
const TIMES = Array.from({ length: 48 }, (_, i) => i / 2);

function settingsView() {
  scene.setTime(12); scene.clear(); scene.setMoods(null);
  panel.innerHTML = `
    <div class="router-head"><span class="router-badge">KESTREL AX3000</span><span>Router settings · 192.168.1.1</span></div>
    <nav class="tabs" role="tablist">${TABS.map(([id, label]) => `<button role="tab" aria-selected="${tab === id}" data-tab="${id}">${label}</button>`).join("")}</nav>
    <div class="tabbody" id="tabbody"></div>
    <div class="actions">
      <button class="btn ghost" id="reread">Re-read messages</button>
      <button class="btn big" id="run">Run Thursday ▸</button>
    </div>`;
  panel.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; settingsView(); });
  $("reread").onclick = brief;
  $("run").onclick = runDay;
  renderTab();
}

function renderTab() {
  const box = $("tabbody");
  if (tab === "devices") {
    box.innerHTML = `
      <p class="help"><b>Priority (QoS).</b> When the house wants more than the plan, the router serves <b>high</b> first, then <b>normal</b>, then <b>low</b>. Devices at the same level share what's left.</p>
      <table class="devs"><thead><tr><th>Device</th><th>Priority</th></tr></thead><tbody>
      ${familyDevices().map((d, i) => `<tr><td>${dot(d.owner)}<b>${esc(d.name)}</b><small>${fakeMac(i)} · ${d.use.map(u => hhmm(u.from) + "–" + hhmm(u.to) + " " + u.need + " Mbps " + TYPES[u.type].label).join(", ")}</small></td>
        <td><div class="seg" role="radiogroup" aria-label="Priority for ${esc(d.name)}">${["low", "normal", "high"].map(p => `<button role="radio" aria-checked="${settings.priority[d.id] === p}" data-dev="${d.id}" data-p="${p}">${p}</button>`).join("")}</div></td></tr>`).join("")}
      </tbody></table>
      <p class="help small">Visitors' phones join whichever network you give them. They're not on this list until they arrive.</p>`;
    box.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { settings.priority[b.dataset.dev] = b.dataset.p; save(); renderTab(); });
  }
  if (tab === "schedule") {
    const opt = v => TIMES.map(t => `<option value="${t}" ${t === v ? "selected" : ""}>${hhmm(t)}</option>`).join("");
    box.innerHTML = `
      <p class="help"><b>Schedules.</b> Block a device's internet between two times. The router spots the device by its hardware (MAC) address, so restarting the device doesn't get round it.</p>
      <ul class="sched">${familyDevices().map(d => { const b = settings.block[d.id]; return `<li class="${b.on ? "on" : ""}">
        <label class="sw"><input type="checkbox" data-on="${d.id}" ${b.on ? "checked" : ""}><span></span>${dot(d.owner)}${esc(d.name)}</label>
        <div class="when">Block from <select data-from="${d.id}" ${b.on ? "" : "disabled"} aria-label="Block ${esc(d.name)} from">${opt(b.from)}</select> to <select data-to="${d.id}" ${b.on ? "" : "disabled"} aria-label="until">${opt(b.to)}</select></div></li>`; }).join("")}</ul>`;
    box.querySelectorAll("[data-on]").forEach(c => c.onchange = () => { settings.block[c.dataset.on].on = c.checked; save(); renderTab(); });
    box.querySelectorAll("[data-from]").forEach(s => s.onchange = () => { settings.block[s.dataset.from].from = +s.value; save(); });
    box.querySelectorAll("[data-to]").forEach(s => s.onchange = () => { settings.block[s.dataset.to].to = +s.value; save(); });
  }
  if (tab === "guest") {
    const g = settings.guest;
    box.innerHTML = `
      <p class="help"><b>Guest Wi-Fi</b> is a second network with its own name and password. Visitors use it instead of yours.</p>
      <label class="sw row"><input type="checkbox" id="gOn" ${g.on ? "checked" : ""}><span></span>Guest network <b>HaddadLee-Guest</b></label>
      <label class="sw row ${g.on ? "" : "dim"}"><input type="checkbox" id="gIso" ${g.isolate ? "checked" : ""} ${g.on ? "" : "disabled"}><span></span>Isolation: guests can reach the internet, but not the family's devices</label>`;
    $("gOn").onchange = e => { g.on = e.target.checked; if (!g.on) g.isolate = false; save(); renderTab(); };
    $("gIso").onchange = e => { g.isolate = e.target.checked; save(); };
  }
  if (tab === "security") {
    const s = settings.security;
    box.innerHTML = `
      <p class="help"><b>Security.</b> The router is the front door of the network. Anyone who controls it controls every rule you set.</p>
      <label class="field">Router admin password <input id="adm" type="text" autocomplete="off" spellcheck="false" value="${esc(s.adminPassword)}"><small>Factory setting: <code>admin</code>. Don't use a real password here: invent one for the game.</small></label>
      <label class="field">Wi-Fi encryption <select id="enc">${[["open", "None (open)"], ["wep", "WEP"], ["wpa2", "WPA2"], ["wpa3", "WPA3"]].map(([v, l]) => `<option value="${v}" ${s.encryption === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <div class="field">Firmware <div class="fw"><span>Installed: <b>${s.firmware}</b></span>${s.firmware === "2.4.1" ? '<span class="okpill">Up to date</span>' : '<button class="btn small" id="fwUp">Install 2.4.1</button>'}</div><small>${s.firmware === "2.4.1" ? "Fixes a known flaw in 1.0.2." : "Update available. Release notes: fixes a flaw that lets attackers in from outside."}</small></div>`;
    $("adm").oninput = e => { s.adminPassword = e.target.value.slice(0, 40); save(); };
    $("enc").onchange = e => { s.encryption = e.target.value; save(); };
    if ($("fwUp")) $("fwUp").onclick = () => { s.firmware = "2.4.1"; save(); renderTab(); };
  }
  if (tab === "monitor") {
    const opts = [["none", "No monitoring", "The router doesn't watch or filter Jules's phone."], ["filter", "Block categories only", "Gambling and adult sites are blocked. Nothing is recorded."], ["log", "Log every site", "Dad gets a list of every website Jules's phone visits, with times."]];
    box.innerHTML = `
      <p class="help"><b>Monitoring Jules's phone.</b> Dad asked for this; Jules objects. There's no right answer, but you'll have to defend your choice.</p>
      <div class="choices">${opts.map(([v, t, d]) => `<label class="choice ${settings.monitor === v ? "sel" : ""}"><input type="radio" name="mon" value="${v}" ${settings.monitor === v ? "checked" : ""}><b>${t}</b><span>${d}</span></label>`).join("")}</div>`;
    box.querySelectorAll("input[name=mon]").forEach(r => r.onchange = () => { settings.monitor = r.value; save(); renderTab(); });
  }
  if (tab === "plan") {
    box.innerHTML = `
      <p class="help"><b>Internet plan.</b> The ISP sells the house a maximum speed. The router can only share out what the plan delivers.</p>
      <div class="choices">${Object.values(PLANS).map(p => `<label class="choice ${settings.plan === p.mbps ? "sel" : ""}"><input type="radio" name="plan" value="${p.mbps}" ${settings.plan === p.mbps ? "checked" : ""}><b>${p.mbps} Mbps · $${p.cost}/month</b><span>${p.mbps === 25 ? "What the family pays now." : "$30 more a month. Mom: \"That's a week of groceries.\""}</span></label>`).join("")}</div>`;
    box.querySelectorAll("input[name=plan]").forEach(r => r.onchange = () => { settings.plan = +r.value; save(); renderTab(); });
  }
}

// ---------- 3. Run the day ----------
function runDay() {
  const sim = simulate(settings);
  const result = judge(settings, sim);
  const total = sim.steps.length;
  playing = { sim, result, i: 0, speed: reduce ? 6 : 1, paused: false, acc: 0, shown: 0 };
  scene.setMoods(null);
  scene.showIntruder(false);
  panel.innerHTML = `
    <h1>Thursday</h1>
    <div class="ctrl">
      <button class="btn small ghost" id="pause">Pause</button>
      <div class="seg" role="radiogroup" aria-label="Speed">${[1, 3, 6].map(s => `<button role="radio" aria-checked="${playing.speed === s}" data-speed="${s}">${s}×</button>`).join("")}</div>
      <button class="btn small ghost" id="skip">Skip to the end</button>
    </div>
    <div class="live" id="live"></div>
    <h2>What happened</h2>
    <ol class="ticker" id="ticker"></ol>`;
  $("pause").onclick = () => { playing.paused = !playing.paused; $("pause").textContent = playing.paused ? "Play" : "Pause"; };
  $("skip").onclick = () => { playing.i = total - 1; };
  panel.querySelectorAll("[data-speed]").forEach(b => b.onclick = () => { playing.speed = +b.dataset.speed; panel.querySelectorAll("[data-speed]").forEach(x => x.setAttribute("aria-checked", x === b)); });
  let lastNow = performance.now();
  const frame = now => {
    if (!playing) return;
    const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
    if (!playing.paused) { playing.acc += dt * playing.speed * 1.5; while (playing.acc >= 0.2 && playing.i < total - 1) { playing.acc -= 0.2; playing.i++; } }
    // the day moves 5 minutes per tick: about 30 s for the day at 1x
    const st = sim.steps[playing.i];
    showStep(st, sim);
    scene.animate(now, reduce);
    if (playing.i >= total - 1) { const p = playing; playing = null; setTimeout(() => results(p.sim, p.result), 600); return; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function showStep(st, sim) {
  scene.setTime(st.t);
  scene.setStep(st);
  scene.showGuests(st.t >= 18);
  scene.showIntruder(st.flows.some(f => f.id === "neighbour"));
  $("clock").textContent = "Thursday · " + hhmm(st.t);
  // meter: stacked by family member
  const fill = $("meterFill");
  const byOwner = {};
  st.flows.forEach(f => { const d = sim.devices.find(x => x.id === f.id); byOwner[d.owner] = (byOwner[d.owner] || 0) + f.got; });
  fill.innerHTML = Object.entries(byOwner).map(([o, v]) => `<span style="width:${(v / st.plan) * 100}%;background:${OWNER_COLORS[o]}" title="${o}"></span>`).join("");
  const over = Math.max(0, st.wanted - st.plan);
  $("meterOver").style.width = Math.min(60, (over / st.plan) * 100) + "%";
  $("meterText").textContent = `${st.wanted.toFixed(0)} wanted · ${st.used.toFixed(0)} of ${st.plan} Mbps used`;
  $("meter").classList.toggle("over", over > 0.01);
  // live device list
  const live = $("live");
  if (live) live.innerHTML = st.flows.length ? st.flows.map(f => { const d = sim.devices.find(x => x.id === f.id); return `<div class="lrow ${f.ok ? "" : "bad"}">${dot(d.owner)}<span>${esc(d.name)}</span><b>${f.got.toFixed(1)}/${f.need}</b><em>${f.ok ? "ok" : TYPES[f.type].bad}</em></div>`; }).join("") + st.blocked.map(id => `<div class="lrow blk">${dot(sim.devices.find(x => x.id === id).owner)}<span>${esc(sim.devices.find(x => x.id === id).name)}</span><b>—</b><em>blocked</em></div>`).join("") : '<p class="muted">Quiet: only the doorbell camera.</p>';
  const tk = $("ticker");
  if (tk) { const evs = playing ? playing.sim.events.filter(e => e.t <= st.t + 1e-9) : []; if (evs.length !== (playing && playing.shown)) { playing.shown = evs.length; tk.innerHTML = evs.slice().reverse().map(e => `<li class="${e.tone}"><time>${hhmm(e.t)}</time>${esc(e.text)}</li>`).join(""); } }
}

// ---------- 4. Results ----------
function results(sim, r) {
  lastResult = { sim, r, settings: JSON.parse(JSON.stringify(settings)) };
  runs.push({ met: r.requests.filter(q => q.met === true).length, sec: r.security.filter(x => x.ok === true).length });
  save();
  scene.setMoods(r.mood);
  const last = sim.steps[sim.steps.length - 1]; scene.setStep(last); scene.setTime(23.9);
  const met = r.requests.filter(q => q.met === true).length;
  panel.innerHTML = `
    <h1>How Thursday went</h1>
    <p class="lead">${met} of 4 requests met${runs.length > 1 ? ` · day ${runs.length}` : ""}. Click a request to see why.</p>
    <div class="reqs">${r.requests.map(q => `<details class="req ${q.met === true ? "yes" : q.met === "partial" ? "part" : q.met === "choice" ? "judg" : "no"}"><summary>${mark(q.met)}<span>${dot(q.who)}${esc(q.ask)}</span></summary><p>${esc(q.why)}</p></details>`).join("")}</div>
    <h2>Security</h2>
    <ul class="sec">${r.security.map(x => `<li>${mark(x.ok)}<div><b>${esc(x.label)}</b><small>${esc(x.why)}</small></div></li>`).join("")}</ul>
    <h2>How the family feels</h2>
    <div class="moods">${Object.entries(r.mood).map(([k, v]) => `<div class="mood">${dot(k)}<b>${esc(PEOPLE[k].short)}</b><span class="mbar"><i style="width:${v}%"></i></span><em>${moodWord(v)}</em></div>`).join("")}</div>
    <p class="help small">Dad's backup finished ${Math.min(100, Math.round(r.backup * 100))}% · plan costs $${r.cost}/month.</p>
    <div class="actions">
      <button class="btn ghost" id="again">Change settings, run again</button>
      <button class="btn big" id="write">Write it up ▸</button>
    </div>`;
  $("clock").textContent = "Thursday · over";
  $("again").onclick = () => { scene.setMoods(null); settingsView(); };
  $("write").onclick = writeUp;
}

// ---------- 5. Write it up (IB) ----------
function writeUp() {
  const { r, sim, settings: s } = lastResult;
  const evidence = [];
  const call = sim.steps.flatMap(st => st.flows.filter(f => f.id === "grandpa-tablet")).map(f => f.q);
  if (call.length) { const lo = Math.min(...call); evidence.push(lo >= 0.999 ? "Grandpa's call got its full 4 Mbps for the whole call." : `Grandpa's call dropped to ${Math.round(lo * 100)}% of the 4 Mbps it needs.`); }
  const peak = sim.steps.reduce((m, st) => (st.wanted > m.wanted ? st : m), sim.steps[0]);
  evidence.push(`Busiest moment: ${hhmm(peak.t)}, when the house wanted ${peak.wanted.toFixed(0)} Mbps from a ${peak.plan} Mbps plan.`);
  evidence.push(`Monitoring choice: ${s.monitor === "log" ? "log every site" : s.monitor === "filter" ? "block categories only" : "none"}. Jules's mood: ${moodWord(r.mood.jules)}; Dad's mood: ${moodWord(r.mood.dad)}.`);
  evidence.push(`Mo's tablet: ${r.requests.find(q => q.id === "mo").why}`);
  const saved = load("hr-write") || {};
  const fields = [
    ["decision", "1. Your decision", "Which setting did you choose for Jules's phone (or another setting you think matters most)?"],
    ["how", "2. How the router does it", "Explain the mechanism: what the router actually does with the data, the device or the address."],
    ["who", "3. Who gains and who loses", "Name at least two people in the family. Use one number from your run as evidence."],
    ["judge", "4. Your judgement", "Was it the right decision? Say what would change your mind."]
  ];
  panel.innerHTML = `
    <h1>Write it up</h1>
    <div class="prompt"><b>Question:</b> A parent can control and monitor everything a teenager does on the home network. To what extent is this a fair use of power?</div>
    <p class="help">IB Digital Society: think about <b>power</b> (who controls the router), <b>values and ethics</b> (privacy against safety) and <b>systems</b> (what the router can and can't see).</p>
    <details class="evidence" open><summary>Evidence from your run</summary><ul>${evidence.map(e => `<li>${esc(e)}</li>`).join("")}</ul></details>
    ${fields.map(([k, l, hint]) => `<label class="field">${l}<small>${hint}</small><textarea data-k="${k}" rows="3">${esc(saved[k] || "")}</textarea></label>`).join("")}
    <p class="help small">Don't use real names here. This stays on this device until you copy it.</p>
    <div class="actions">
      <button class="btn ghost" id="back">Back to results</button>
      <button class="btn big" id="copy">Copy my answer</button>
    </div>
    <p class="copied" id="copied" role="status"></p>`;
  panel.querySelectorAll("textarea").forEach(t => t.oninput = () => { const w = load("hr-write") || {}; w[t.dataset.k] = t.value; try { sessionStorage.setItem("hr-write", JSON.stringify(w)); } catch (e) { /* ok */ } });
  $("back").onclick = () => results(sim, r);
  $("copy").onclick = async () => {
    const w = load("hr-write") || {};
    const text = "House Rules write-up\n\nQuestion: A parent can control and monitor everything a teenager does on the home network. To what extent is this a fair use of power?\n\n" + fields.map(([k, l]) => l + "\n" + (w[k] || "").trim()).join("\n\n") + "\n\nEvidence from my run:\n" + evidence.map(e => "- " + e).join("\n");
    try { await navigator.clipboard.writeText(text); $("copied").textContent = "Copied. Paste it into your Classroom assignment."; }
    catch (e) { $("copied").textContent = "Copy didn't work in this browser. Select your text and copy it by hand."; }
  };
}

// keep the packets moving in the background when nothing is playing
function idle(now) { if (!playing) scene.animate(now, reduce); requestAnimationFrame(idle); }
requestAnimationFrame(idle);

// ---------- 0. Learn first ----------
// The chapter doesn't teach priority, schedules, guest Wi-Fi or firmware, so students
// work through six short cards before Day 1. After that a button brings them back.
const LESSON_KEY = "hr-lesson-done";
function lesson() {
  scene.setTime(16); scene.clear(); scene.setMoods(null); scene.showGuests(false); scene.showIntruder(false);
  window.LessonModule.mount(panel, window.HOUSE_RULES_LESSON, { storeKey: LESSON_KEY, doneLabel: "Read the family's messages ▸", onDone: brief });
  panel.scrollTop = 0;
}
if (window.LessonModule && !window.LessonModule.done(LESSON_KEY)) lesson(); else brief();
void DAY_START; void DAY_END;
