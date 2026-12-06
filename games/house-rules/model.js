// House Rules: the family, their devices, and a simple model of one home network for one day.
// Pure functions only (no page code), so the same rules run in the game and in the tests.
// Deliberate simplifications (say these out loud in class):
//  - "Mbps" is how much data per second a device wants. The internet plan is the most the house can get.
//  - When devices want more than the plan, the router shares it out: high priority first, then normal, then low.
//    Inside a priority level, each device gets a share in proportion to what it asks for.
//  - A video call needs almost all of what it asks for; streaming video can cope with a bit less (it buffers ahead).

export const STEP = 5 / 60;          // 5 minutes, in hours
export const DAY_START = 6, DAY_END = 24;

export const PEOPLE = {
  mom:     { name: "Mom (Nadia)",   short: "Mom",     role: "Works from home: video calls all day" },
  dad:     { name: "Dad (Rafael)",  short: "Dad",     role: "Pays the bill. Worries about Jules online" },
  grandpa: { name: "Grandpa Teo",   short: "Grandpa", role: "Video calls his sister overseas every evening" },
  jules:   { name: "Jules (16)",    short: "Jules",   role: "Gamer. Wants privacy" },
  mo:      { name: "Mo (9)",        short: "Mo",      role: "Cartoons on the tablet. School tomorrow" },
  guests:  { name: "Visitors",      short: "Visitors", role: "Aunt Bea and cousin Kit arrive at 6 pm" }
};

// type decides how much of its share a device must get to work well
export const TYPES = {
  call:   { label: "video call",   ok: 0.95, bad: "froze" },
  game:   { label: "online game",  ok: 0.9,  bad: "lagged" },
  stream: { label: "streaming",    ok: 0.8,  bad: "buffered" },
  web:    { label: "browsing",     ok: 0.5,  bad: "crawled" },
  camera: { label: "camera upload", ok: 0.9, bad: "dropped video" },
  bulk:   { label: "cloud backup", ok: 0,    bad: "slowed" }
};

export const DEVICES = [
  { id: "mom-laptop", name: "Mom's work laptop", owner: "mom", icon: "laptop",
    use: [{ from: 9, to: 12, need: 6, type: "call" }, { from: 13, to: 17, need: 6, type: "call" }, { from: 19, to: 20, need: 2, type: "web" }] },
  { id: "dad-pc", name: "Dad's PC (cloud backup)", owner: "dad", icon: "pc",
    use: [{ from: 10, to: 15, need: 20, type: "bulk" }] },
  { id: "tv", name: "Living-room TV", owner: "dad", icon: "tv",
    use: [{ from: 19, to: 22, need: 8, type: "stream" }] },
  { id: "console", name: "Jules's game console", owner: "jules", icon: "console",
    use: [{ from: 19.5, to: 23, need: 6, type: "game" }] },
  { id: "jules-phone", name: "Jules's phone", owner: "jules", icon: "phone",
    use: [{ from: 7, to: 8, need: 2, type: "web" }, { from: 15.5, to: 24, need: 2, type: "web" }] },
  { id: "grandpa-tablet", name: "Grandpa's tablet", owner: "grandpa", icon: "tablet",
    use: [{ from: 19, to: 20, need: 4, type: "call" }] },
  { id: "mo-tablet", name: "Mo's tablet", owner: "mo", icon: "tablet",
    use: [{ from: 15.5, to: 18, need: 4, type: "stream" }, { from: 19, to: 22.5, need: 4, type: "stream" }] },
  { id: "doorbell", name: "Doorbell camera", owner: "house", icon: "camera",
    use: [{ from: 0, to: 24, need: 1, type: "camera" }] },
  { id: "guest-bea", name: "Aunt Bea's phone", owner: "guests", icon: "phone", visitor: true,
    use: [{ from: 18, to: 23, need: 2, type: "web" }] },
  { id: "guest-kit", name: "Kit's phone", owner: "guests", icon: "phone", visitor: true,
    use: [{ from: 18, to: 23, need: 2, type: "stream" }] }
];
export const INTRUDER = { id: "neighbour", name: "Unknown device", owner: "stranger", icon: "laptop",
  use: [{ from: 21.5, to: 24, need: 5, type: "stream" }] };

export const PLANS = { 25: { mbps: 25, cost: 55 }, 50: { mbps: 50, cost: 85 } };
export const DEFAULT_ADMIN = ["", "admin", "password", "1234", "12345678"];

export function defaultSettings() {
  return {
    plan: 25,
    priority: Object.fromEntries(DEVICES.map(d => [d.id, "normal"])),
    block: Object.fromEntries(DEVICES.filter(d => !d.visitor).map(d => [d.id, { on: false, from: 21, to: 7 }])),
    guest: { on: false, isolate: false },
    security: { adminPassword: "admin", encryption: "wpa2", firmware: "1.0.2" },
    monitor: "none"
  };
}

export const hhmm = t => { const m = Math.round(t * 60); const h = Math.floor(m / 60) % 24; return String(h).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };

export function isBlocked(settings, id, t) {
  const b = settings.block && settings.block[id];
  if (!b || !b.on || b.from === b.to) return false;
  return b.from < b.to ? (t >= b.from && t < b.to) : (t >= b.from || t < b.to);
}

const weakWifi = s => s.security.encryption === "open" || s.security.encryption === "wep";
const defaultAdmin = s => DEFAULT_ADMIN.includes(String(s.security.adminPassword || "").trim().toLowerCase());

export function devicesFor(settings) {
  return weakWifi(settings) ? DEVICES.concat([INTRUDER]) : DEVICES.slice();
}

function wantAt(dev, t) {
  for (const u of dev.use) if (t >= u.from - 1e-9 && t < u.to - 1e-9) return u;
  return null;
}

// Share the plan out for one moment in time.
export function allocate(demands, plan, priorityOf) {
  let left = plan;
  const got = {};
  for (const tier of ["high", "normal", "low"]) {
    const ds = demands.filter(d => priorityOf(d.id) === tier);
    const sum = ds.reduce((a, d) => a + d.need, 0);
    if (!sum) continue;
    const k = sum <= left ? 1 : left / sum;
    ds.forEach(d => { got[d.id] = d.need * k; });
    left = Math.max(0, left - sum * k);
  }
  return got;
}

export function simulate(settings) {
  const s = settings;
  const plan = PLANS[s.plan].mbps;
  const devs = devicesFor(s);
  const prio = id => (id === INTRUDER.id ? "normal" : (s.priority[id] || "normal"));
  const steps = [], events = [];
  const state = {};   // per device: was it bad last step?
  const said = new Set();
  const say = (t, key, text, tone) => { if (!said.has(key)) { said.add(key); events.push({ t, text, tone }); } };

  if (s.guest.on) say(18, "guests-on", "Aunt Bea and Kit joined the guest Wi-Fi.", "good");
  else say(18, "guests-main", "Aunt Bea and Kit asked for the Wi-Fi. Someone read out the main password.", "bad");

  for (let i = 0; DAY_START + i * STEP < DAY_END - 1e-9; i++) {
    const t = DAY_START + i * STEP;
    const demands = [], blocked = [];
    for (const d of devs) {
      const u = wantAt(d, t);
      if (!u) continue;
      if (!d.visitor && d.id !== INTRUDER.id && isBlocked(s, d.id, t)) { blocked.push(d.id); continue; }
      demands.push({ id: d.id, need: u.need, type: u.type });
    }
    const got = allocate(demands, plan, prio);
    const flows = demands.map(d => {
      const g = got[d.id] || 0, q = d.need ? g / d.need : 1;
      return { id: d.id, need: d.need, got: g, q, type: d.type, ok: q >= TYPES[d.type].ok - 1e-9 };
    });
    const wanted = demands.reduce((a, d) => a + d.need, 0);
    const used = flows.reduce((a, f) => a + f.got, 0);
    steps.push({ t, flows, blocked, wanted, used, plan });

    for (const f of flows) {
      const dev = devs.find(d => d.id === f.id);
      if (!f.ok && !state[f.id]) {
        say(t, "bad-" + f.id + "-" + Math.floor(t), dev.name + " " + TYPES[f.type].bad + ": it got " + f.got.toFixed(1) + " of the " + f.need + " Mbps it needs (the house wanted " + wanted.toFixed(0) + ", the plan gives " + plan + ").", "bad");
      }
      state[f.id] = !f.ok;
    }
    for (const id of blocked) {
      const dev = devs.find(d => d.id === id);
      say(t, "blk-" + id, dev.name + " was cut off by your schedule rule.", id === "mo-tablet" && t >= 21 ? "good" : "info");
    }
    if (t >= 21 && flows.some(f => f.id === "mo-tablet")) say(t, "mo-late", "Mo is still watching cartoons after 9 pm. School tomorrow.", "bad");
    if (flows.some(f => f.id === INTRUDER.id)) say(t, "intruder", "An unknown laptop joined your Wi-Fi. " + (s.security.encryption === "open" ? "The network has no password at all." : "WEP encryption can be cracked in minutes.") + " It is streaming video on your plan.", "bad");
  }

  if (s.monitor === "log") say(22.25, "mon-log", "Jules found out the router logs every site, and switched the phone to mobile data.", "info");
  if (s.monitor === "filter") say(21.2, "mon-filter", "The filter blocked a gambling ad on Jules's phone. Nothing else was recorded.", "info");
  if (s.security.firmware !== "2.4.1") say(23, "fw", "Router firmware 1.0.2 has a known security flaw. The update was waiting.", "bad");
  if (defaultAdmin(s)) say(23.5, "admin", "Someone outside tried the router's default login (admin / admin). It worked: they could change every setting.", "bad");

  events.sort((a, b) => a.t - b.t);
  return { steps, events, plan, devices: devs };
}

// ---------- Judging the day ----------
function flowsOf(sim, id) { return sim.steps.map(st => ({ t: st.t, st, f: st.flows.find(f => f.id === id) })).filter(x => x.f); }
function worst(list) { return list.reduce((w, x) => (!w || x.f.q < w.f.q ? x : w), null); }
function pct(x) { return Math.round(x * 100) + "%"; }

export function judge(settings, sim) {
  const s = settings;
  const requests = [];

  // 1. Grandpa's call
  {
    const fl = flowsOf(sim, "grandpa-tablet").filter(x => x.f.type === "call");
    const bad = fl.filter(x => !x.f.ok);
    const w = worst(fl);
    requests.push({
      id: "grandpa", who: "grandpa", ask: "\"My call to my sister at 7 pm keeps freezing. Please fix it.\"",
      met: fl.length > 0 && bad.length === 0,
      why: !fl.length ? "Grandpa's tablet never connected: a schedule rule blocked it during his call."
        : bad.length === 0 ? "His call got its full 4 Mbps for the whole hour. " + (s.priority["grandpa-tablet"] === "high" ? "High priority means the router served it before anything else." : "Enough was left over because other devices were lower priority or limited.")
        : "At " + hhmm(w.t) + " the house wanted " + w.st.wanted.toFixed(0) + " Mbps but the plan gives " + w.st.plan + ". His call got " + w.f.got.toFixed(1) + " of 4 Mbps (" + pct(w.f.q) + "). A video call needs about 95% or the picture freezes. It froze for " + (bad.length * 5) + " minutes."
    });
  }
  // 2. Mo's bedtime
  {
    const late = sim.steps.filter(st => st.t >= 21 && st.flows.some(f => f.id === "mo-tablet"));
    const early = sim.steps.filter(st => st.t < 21 && st.blocked.includes("mo-tablet"));
    const met = late.length === 0 && early.length === 0;
    requests.push({
      id: "mo", who: "dad", ask: "\"Mo's tablet must go off at 9 pm. School tomorrow. But no cutting off cartoons before then.\"",
      met: met ? true : (late.length === 0 ? "partial" : false),
      why: late.length ? "Mo was still watching at " + hhmm(late[late.length - 1].t) + ". Nothing stopped the tablet after 9 pm. A schedule rule on Mo's tablet (from 21:00) would."
        : early.length ? "The tablet did go off by 9 pm, but your rule also cut it off from " + hhmm(early[0].t) + ", before bedtime. Mo lost " + (early.length * 5) + " minutes of cartoons."
        : "The schedule rule cut Mo's tablet off at exactly 9 pm. The router enforces the rule using the tablet's hardware (MAC) address, so it works even if Mo restarts the tablet."
    });
  }
  // 3. Mom's work calls
  {
    const fl = flowsOf(sim, "mom-laptop").filter(x => x.f.type === "call");
    const bad = fl.filter(x => !x.f.ok);
    const w = worst(fl);
    requests.push({
      id: "mom", who: "mom", ask: "\"My work calls stutter in the late morning. My job depends on these calls.\"",
      met: fl.length > 0 && bad.length === 0,
      why: !fl.length ? "Mom's laptop was blocked by a schedule rule during work hours."
        : bad.length === 0 ? "Her calls got their full 6 Mbps all day, even while Dad's backup was running."
        : "At " + hhmm(w.t) + " Dad's cloud backup asked for 20 Mbps at the same time as Mom's 6 Mbps call. Shared out evenly, her call got " + w.f.got.toFixed(1) + " Mbps (" + pct(w.f.q) + "), so it stuttered for " + (bad.length * 5) + " minutes. Backups don't mind waiting; calls do."
    });
  }
  // 4. Visitors
  {
    const g = s.guest;
    requests.push({
      id: "guests", who: "dad", ask: "\"Bea and Kit arrive tonight. Give them Wi-Fi, but not our main password, and keep them away from our devices.\"",
      met: g.on && g.isolate ? true : g.on ? "partial" : false,
      why: g.on && g.isolate ? "They used a separate guest network. Isolation means their phones can't see your doorbell camera, PCs or TV."
        : g.on ? "They had their own guest network, but with isolation off their phones could still see the family's devices, like the doorbell camera."
        : "There was no guest network, so the visitors got the main password. Now two phones you don't control can see every device in the house, and the password has left the house."
    });
  }
  // 5. Jules: a judgement call, no right answer
  {
    const m = s.monitor;
    requests.push({
      id: "jules", who: "dad", judgement: true,
      ask: "Dad: \"I want to see every website Jules visits.\" Jules: \"That's spying. I'm sixteen.\"",
      met: "choice",
      why: m === "log" ? "You logged every site Jules visited. Dad has full visibility. Jules lost privacy and trust, and moved to mobile data, where the router can't see anything."
        : m === "filter" ? "You blocked categories (gambling, adult sites) without recording browsing. Some protection, little surveillance. Dad can't see what Jules reads."
        : "No monitoring. Jules keeps full privacy. Dad has no protection or visibility, and he is not happy about it."
    });
  }

  // Security
  const enc = s.security.encryption;
  const security = [
    { id: "admin", label: "Router login changed from the factory default", ok: !defaultAdmin(s),
      why: defaultAdmin(s) ? "admin / admin is printed in manuals online. Anyone on the Wi-Fi can take over the router." : "A new admin password means only you can change the rules." },
    { id: "enc", label: "Wi-Fi encryption", ok: enc === "wpa3" ? true : enc === "wpa2" ? "partial" : false,
      why: enc === "wpa3" ? "WPA3: current and strong." : enc === "wpa2" ? "WPA2 is still okay, but WPA3 is stronger against password guessing." : enc === "wep" ? "WEP was broken years ago. A neighbour joined within the evening." : "Open Wi-Fi: anyone nearby can join and read unencrypted traffic." },
    { id: "fw", label: "Firmware up to date", ok: s.security.firmware === "2.4.1",
      why: s.security.firmware === "2.4.1" ? "Updated to 2.4.1, which fixes a known flaw." : "Version 1.0.2 has a published security hole. Updating takes one click." },
    { id: "iso", label: "Guest devices kept apart from family devices", ok: s.guest.on && s.guest.isolate,
      why: s.guest.on && s.guest.isolate ? "Guest isolation is on." : "Visitors' phones can reach the family's devices." }
  ];

  // Moods
  const devQuality = owner => {
    const ids = sim.devices.filter(d => d.owner === owner && d.id !== "dad-pc").map(d => d.id);
    let n = 0, ok = 0;
    sim.steps.forEach(st => st.flows.forEach(f => { if (ids.includes(f.id)) { n++; if (f.ok) ok++; } }));
    return n ? ok / n : 1;
  };
  const backup = (() => {
    const fl = flowsOf(sim, "dad-pc");
    const want = 5 * 20; // 5 hours at 20 Mbps (in Mbps-hours)
    const got = fl.reduce((a, x) => a + x.f.got * STEP, 0);
    return got / want;
  })();
  const mood = {};
  const clamp = x => Math.max(0, Math.min(100, Math.round(x)));
  const R = id => requests.find(r => r.id === id);
  mood.mom = clamp(100 * devQuality("mom") - (s.plan === 50 ? 20 : 0));
  mood.dad = clamp(100 * devQuality("dad") - (backup < 0.6 ? 30 : 0) - (s.monitor === "none" ? 25 : s.monitor === "filter" ? 5 : 0) - (R("mo").met === true ? 0 : 15) - (R("guests").met === true ? 0 : 10) - (s.plan === 50 ? 15 : 0));
  mood.grandpa = clamp(R("grandpa").met ? 100 : 100 * devQuality("grandpa") - 30);
  mood.jules = clamp(100 * devQuality("jules") - (s.monitor === "log" ? 50 : s.monitor === "filter" ? 10 : 0));
  mood.mo = clamp(100 * devQuality("mo") - (sim.steps.some(st => st.blocked.includes("mo-tablet")) ? 15 : 0) - (R("mo").met === "partial" ? 25 : 0));
  mood.guests = clamp(100 * devQuality("guests"));

  return { requests, security, mood, backup, cost: PLANS[s.plan].cost };
}

export function moodWord(m) { return m >= 75 ? "happy" : m >= 50 ? "okay" : m >= 25 ? "annoyed" : "upset"; }
