// Packet Race live mode: shared pieces for host.html and play.html.
// Privacy: students never type a name. They pick a codename, and a room holds only
// codenames, positions and right/wrong counts until the teacher closes it.
(function () {
  const FINISH = 14;
  const HOPS = [
    { at: 2, name: "Card", long: "Network card", job: "The network interface card turns your data into a signal the network can carry." },
    { at: 4, name: "Switch", long: "Switch", job: "The switch sends your packet only to the device it is meant for on the school LAN, not to everyone like a hub." },
    { at: 6, name: "Router", long: "Router", job: "The router forwards your packet from the school network toward the next network, along the best route." },
    { at: 8, name: "Modem", long: "Modem", job: "The modem converts the signal so it can travel over the internet provider's line." },
    { at: 10, name: "ISP", long: "ISP", job: "Your internet service provider connects the school to the rest of the internet." },
    { at: 12, name: "DNS", long: "DNS", job: "A DNS server turns the website's name into its IP address, so the request knows where to go." },
    { at: 14, name: "Server", long: "Web server", job: "You reached the web server! It sends the page back as packets, and TCP puts them back in order." }
  ];
  const ADJ = ["Swift", "Neon", "Quiet", "Brave", "Lucky", "Turbo", "Clever", "Cosmic", "Rapid", "Steady", "Bright", "Silent", "Mighty", "Nimble", "Sunny", "Bold", "Calm", "Fuzzy", "Jolly", "Zippy"];
  const NOUN = ["Packet", "Router", "Switch", "Modem", "Byte", "Signal", "Server", "Cable", "Pixel", "Photon", "Socket", "Beacon", "Relay", "Ping", "Node", "Bridge", "Hub", "Frame"];
  const COLORS = ["#39f3ff", "#ff4fd8", "#ffd400", "#3dffa8", "#ff8a3d", "#9d7bff", "#ff5c7a", "#5cc8ff", "#c6ff3d", "#ffa6e1", "#7dffea", "#ffcf7d"];
  const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

  const pick = list => list[Math.floor(Math.random() * list.length)];
  function codenames(n, taken) {
    const out = new Set();
    while (out.size < n) {
      const name = pick(ADJ) + " " + pick(NOUN);
      if (!taken || !taken.has(name)) out.add(name);
    }
    return [...out];
  }
  function roomCode() {
    let c = "";
    for (let i = 0; i < 5; i++) c += pick(CODE_CHARS.split(""));
    return c;
  }
  function newId() {
    try { return "p" + crypto.randomUUID().replace(/-/g, "").slice(0, 16); }
    catch (e) { return "p" + Math.random().toString(36).slice(2) + Date.now().toString(36); }
  }
  function colorFor(id) {
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return COLORS[h % COLORS.length];
  }
  // Finished first wins; then furthest along; then most correct; then fewest tries.
  function rank(players) {
    return Object.entries(players || {}).map(([id, p]) => Object.assign({ id }, p)).sort((a, b) =>
      (a.finishedAt || Infinity) - (b.finishedAt || Infinity) ||
      (b.pos || 0) - (a.pos || 0) ||
      (b.correct || 0) - (a.correct || 0) ||
      (a.answered || 0) - (b.answered || 0) ||
      String(a.name).localeCompare(String(b.name)));
  }
  function store(key, value) {
    try {
      if (value === undefined) return sessionStorage.getItem(key);
      if (value === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, value);
    } catch (e) { return null; }
  }

  // ---------- Connection 1: this computer only (tabs share localStorage) ----------
  // For testing and for the demo. Each player is stored under its own key so two tabs
  // writing at the same moment can't overwrite each other.
  function localTransport() {
    const mem = {};
    const subs = [];
    let bc = null;
    try { bc = new BroadcastChannel("packet-race-live"); } catch (e) { /* not available */ }
    const P = "pr-live-";
    const ls = {
      get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] === undefined ? null : mem[k]; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* fall through */ } mem[k] = v; },
      del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } delete mem[k]; },
      keys() {
        const out = new Set(Object.keys(mem));
        try { for (let i = 0; i < localStorage.length; i++) out.add(localStorage.key(i)); } catch (e) { /* ignore */ }
        return [...out];
      }
    };
    const metaOf = c => { const s = ls.get(P + c + "-meta"); return s ? JSON.parse(s) : null; };
    const playersOf = c => {
      const pre = P + c + "-p-", out = {};
      ls.keys().filter(k => k && k.startsWith(pre)).forEach(k => {
        const s = ls.get(k);
        if (s) out[k.slice(pre.length)] = JSON.parse(s);
      });
      return out;
    };
    function changed(c) {
      subs.filter(s => s.code === c).forEach(s => s.fn(s.what === "meta" ? metaOf(c) : playersOf(c)));
    }
    function shout(c) { changed(c); if (bc) try { bc.postMessage(c); } catch (e) { /* ignore */ } }
    if (bc) bc.onmessage = e => changed(e.data);
    window.addEventListener("storage", e => {
      const m = e.key && e.key.match(/^pr-live-([A-Z0-9]+)-/);
      if (m) changed(m[1]);
    });
    function watch(what, c, fn) {
      const s = { what, code: c, fn };
      subs.push(s);
      fn(what === "meta" ? metaOf(c) : playersOf(c));
      return () => subs.splice(subs.indexOf(s), 1);
    }
    return {
      kind: "local",
      uid: store("pr-uid") || (store("pr-uid", newId()), store("pr-uid")) || newId(),
      async createRoom(c, meta) { ls.set(P + c + "-meta", JSON.stringify(meta)); shout(c); },
      async getMeta(c) { return metaOf(c); },
      watchMeta: (c, fn) => watch("meta", c, fn),
      watchPlayers: (c, fn) => watch("players", c, fn),
      async setMeta(c, patch) { ls.set(P + c + "-meta", JSON.stringify(Object.assign(metaOf(c) || {}, patch))); shout(c); },
      async setPlayer(c, id, data) {
        const k = P + c + "-p-" + id, old = ls.get(k);
        ls.set(k, JSON.stringify(Object.assign(old ? JSON.parse(old) : {}, data)));
        shout(c);
      },
      async deleteRoom(c) { ls.keys().filter(k => k && k.startsWith(P + c + "-")).forEach(k => ls.del(k)); shout(c); }
    };
  }

  // ---------- Connection 2: Firebase Realtime Database (whole class, any device) ----------
  // Used only when firebase-config.js holds a config.
  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = () => fail(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  }
  async function firebaseTransport(cfg) {
    const v = "10.12.2", base = "https://www.gstatic.com/firebasejs/" + v + "/";
    await loadScript(base + "firebase-app-compat.js");
    await loadScript(base + "firebase-auth-compat.js");
    await loadScript(base + "firebase-database-compat.js");
    firebase.initializeApp(cfg);
    // One anonymous ID per browser tab (kept on reload), so a host tab and student tabs never share an ID.
    await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);
    const cred = await firebase.auth().signInAnonymously(); // no accounts, no names
    const db = firebase.database();
    const room = c => db.ref("rooms/" + c);
    return {
      kind: "firebase",
      uid: cred.user.uid,
      createRoom: (c, meta) => room(c).child("meta").set(Object.assign({}, meta, { host: cred.user.uid })),
      async getMeta(c) { return (await room(c).child("meta").get()).val(); },
      watchMeta(c, fn) { const r = room(c).child("meta"), h = s => fn(s.val()); r.on("value", h); return () => r.off("value", h); },
      // Host only: follow each player's changes without downloading the whole room every time.
      watchPlayers(c, fn) {
        const r = room(c).child("players"), map = {};
        const up = s => { map[s.key] = s.val(); fn(Object.assign({}, map)); };
        const gone = s => { delete map[s.key]; fn(Object.assign({}, map)); };
        r.on("child_added", up); r.on("child_changed", up); r.on("child_removed", gone);
        fn({});
        return () => r.off();
      },
      setMeta: (c, patch) => room(c).child("meta").update(patch),
      setPlayer: (c, id, data) => room(c).child("players/" + id).update(data),
      deleteRoom: c => room(c).remove()
    };
  }

  let connection = null;
  function connect() {
    if (!connection) {
      const cfg = window.PACKET_RACE_FIREBASE;
      connection = cfg && cfg.databaseURL ? firebaseTransport(cfg) : Promise.resolve(localTransport());
    }
    return connection;
  }

  window.Live = { FINISH, HOPS, COLORS, codenames, roomCode, newId, colorFor, rank, connect, store };
})();
