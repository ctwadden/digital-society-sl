// House Rules: the animated house (original SVG art, drawn in code).
// buildScene(svg) draws the house once and returns update functions for the day.

const NS = "http://www.w3.org/2000/svg";
export const OWNER_COLORS = { mom: "#e8705f", dad: "#4f8ad8", grandpa: "#8b6cd6", jules: "#16a383", mo: "#f2b134", guests: "#d65fa8", house: "#7f8c99", stranger: "#2b2b33" };

// Where each device sits in the 1000 x 620 picture
export const SPOTS = {
  "router":         { x: 492, y: 512 },
  "mom-laptop":     { x: 236, y: 508 },
  "dad-pc":         { x: 345, y: 494 },
  "tv":             { x: 770, y: 420 },
  "console":        { x: 655, y: 318 },
  "jules-phone":    { x: 574, y: 296 },
  "grandpa-tablet": { x: 262, y: 290 },
  "mo-tablet":      { x: 444, y: 296 },
  "doorbell":       { x: 458, y: 470 },
  "guest-bea":      { x: 752, y: 288 },
  "guest-kit":      { x: 826, y: 292 },
  "neighbour":      { x: 955, y: 478 }
};

function h(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function g(parent, attrs) { return h("g", attrs || {}, parent); }

// ---------- people ----------
function person(parent, o) {
  const p = g(parent, { transform: `translate(${o.x},${o.y}) scale(${o.s || 1})`, class: "person" });
  const sit = o.pose === "sit";
  h("ellipse", { cx: 0, cy: 2, rx: 16, ry: 4, fill: "rgba(0,0,0,.12)" }, p);
  if (sit) {
    h("path", { d: "M-9,-22 L-9,-6 L12,-6 L12,0 L4,0 L4,-2 L-12,-2 L-14,-22 Z", fill: o.pants || "#38405a" }, p);
  } else {
    h("rect", { x: -9, y: -30, width: 7, height: 30, rx: 3, fill: o.pants || "#38405a" }, p);
    h("rect", { x: 2, y: -30, width: 7, height: 30, rx: 3, fill: o.pants || "#38405a" }, p);
  }
  const top = sit ? -50 : -58;
  h("path", { d: `M-13,${top + 30} Q-14,${top} 0,${top} Q14,${top} 13,${top + 30} Z`, fill: o.shirt }, p);
  // arms forward holding something
  h("path", { d: `M-11,${top + 8} Q-6,${top + 22} 8,${top + 20}`, stroke: o.shirt, "stroke-width": 6, "stroke-linecap": "round", fill: "none" }, p);
  h("circle", { cx: 9, cy: top + 20, r: 3.2, fill: o.skin }, p);
  // head
  const hy = top - 12;
  h("circle", { cx: 0, cy: hy, r: 12, fill: o.skin }, p);
  if (o.hair) h("path", { d: o.hairPath || `M-12,${hy} Q-13,${hy - 15} 0,${hy - 14} Q13,${hy - 15} 12,${hy - 2} Q6,${hy - 9} -2,${hy - 8} Q-8,${hy - 7} -12,${hy} Z`, fill: o.hair }, p);
  if (o.glasses) { h("circle", { cx: 4, cy: hy, r: 3.4, fill: "none", stroke: "#333", "stroke-width": 1.2 }, p); h("circle", { cx: -4, cy: hy, r: 3.4, fill: "none", stroke: "#333", "stroke-width": 1.2 }, p); }
  h("circle", { cx: 4, cy: hy, r: 1.3, fill: "#2a2230" }, p);
  h("circle", { cx: -4, cy: hy, r: 1.3, fill: "#2a2230" }, p);
  const mouth = h("path", { d: `M-3.5,${hy + 5} Q0,${hy + 7} 3.5,${hy + 5}`, stroke: "#7a3b3b", "stroke-width": 1.4, fill: "none", "stroke-linecap": "round" }, p);
  p._mouth = mouth; p._hy = hy;
  return p;
}
function setMouth(p, mood) {
  const y = p._hy + 5, c = mood >= 75 ? 3 : mood >= 50 ? 1 : mood >= 25 ? -1 : -3;
  p._mouth.setAttribute("d", `M-3.5,${y} Q0,${y + c} 3.5,${y}`);
}

// ---------- devices ----------
function deviceIcon(parent, kind, x, y) {
  const d = g(parent, { transform: `translate(${x},${y})` });
  const dark = "#2c3140", screen = "#7fd7ff";
  if (kind === "laptop") { h("rect", { x: -13, y: -16, width: 26, height: 16, rx: 2, fill: dark }, d); h("rect", { x: -11, y: -14, width: 22, height: 12, fill: screen, class: "screen" }, d); h("path", { d: "M-16,0 L16,0 L13,3 L-13,3 Z", fill: "#9aa3b5" }, d); }
  else if (kind === "pc") { h("rect", { x: -16, y: -26, width: 32, height: 22, rx: 2, fill: dark }, d); h("rect", { x: -14, y: -24, width: 28, height: 17, fill: screen, class: "screen" }, d); h("rect", { x: -3, y: -4, width: 6, height: 5, fill: "#9aa3b5" }, d); h("rect", { x: 20, y: -22, width: 11, height: 24, rx: 2, fill: "#454b5c" }, d); h("circle", { cx: 25.5, cy: -16, r: 1.6, fill: "#7fffb0", class: "led" }, d); }
  else if (kind === "tv") { h("rect", { x: -48, y: -30, width: 96, height: 58, rx: 3, fill: "#1c202b" }, d); h("rect", { x: -44, y: -26, width: 88, height: 50, fill: screen, class: "screen" }, d); }
  else if (kind === "console") { h("rect", { x: -30, y: -46, width: 50, height: 32, rx: 2, fill: "#1c202b" }, d); h("rect", { x: -27, y: -43, width: 44, height: 26, fill: screen, class: "screen" }, d); h("rect", { x: -9, y: -14, width: 8, height: 6, fill: "#555" }, d); h("rect", { x: 16, y: -6, width: 16, height: 8, rx: 2, fill: "#e9ecf2", stroke: "#b8bfcc" }, d); }
  else if (kind === "phone") { h("rect", { x: -5, y: -9, width: 10, height: 18, rx: 2.5, fill: dark }, d); h("rect", { x: -3.6, y: -7, width: 7.2, height: 13, rx: 1, fill: screen, class: "screen" }, d); }
  else if (kind === "tablet") { h("rect", { x: -9, y: -12, width: 18, height: 24, rx: 3, fill: dark }, d); h("rect", { x: -7, y: -10, width: 14, height: 20, rx: 1, fill: screen, class: "screen" }, d); }
  else if (kind === "camera") { h("rect", { x: -6, y: -11, width: 12, height: 22, rx: 4, fill: "#e9ecf2", stroke: "#9aa3b5" }, d); h("circle", { cx: 0, cy: -3, r: 3.4, fill: "#1c202b" }, d); h("circle", { cx: 0, cy: 6, r: 2, fill: "#7fd7ff", class: "screen" }, d); }
  return d;
}

// ---------- furniture ----------
function desk(p, x, y, w) { h("rect", { x, y, width: w, height: 6, rx: 1.5, fill: "#b07a4f" }, p); h("rect", { x: x + 4, y: y + 6, width: 5, height: 560 - y - 6 - 6, fill: "#8c5f3c" }, p); h("rect", { x: x + w - 9, y: y + 6, width: 5, height: 560 - y - 6 - 6, fill: "#8c5f3c" }, p); }
function deskUp(p, x, y, w) { h("rect", { x, y, width: w, height: 6, rx: 1.5, fill: "#b07a4f" }, p); h("rect", { x: x + 4, y: y + 6, width: 5, height: 345 - y - 6 - 6, fill: "#8c5f3c" }, p); h("rect", { x: x + w - 9, y: y + 6, width: 5, height: 345 - y - 6 - 6, fill: "#8c5f3c" }, p); }
function bed(p, x, y, w, c) { h("rect", { x, y, width: w, height: 22, rx: 4, fill: "#e8e2d6" }, p); h("rect", { x: x + w * 0.3, y: y - 4, width: w * 0.7, height: 18, rx: 6, fill: c }, p); h("rect", { x: x + 4, y: y - 8, width: w * 0.25, height: 12, rx: 5, fill: "#fff" }, p); h("rect", { x: x - 4, y: y - 26, width: 8, height: 54, rx: 3, fill: "#8c5f3c" }, p); }
function plant(p, x, y) { h("path", { d: `M${x - 8},${y} L${x + 8},${y} L${x + 6},${y - 14} L${x - 6},${y - 14} Z`, fill: "#c9774f" }, p); for (const [dx, dy] of [[-8, -26], [0, -32], [8, -26], [-4, -20], [5, -20]]) h("ellipse", { cx: x + dx, cy: y + dy, rx: 6, ry: 10, fill: "#4d9a62", transform: `rotate(${dx * 3} ${x + dx} ${y + dy})` }, p); }
function windowAt(p, x, y, w, hgt, sky) { h("rect", { x: x - 3, y: y - 3, width: w + 6, height: hgt + 6, rx: 3, fill: "#fbf8f2" }, p); const r = h("rect", { x, y, width: w, height: hgt, fill: "#9fd3f5", class: "win" }, p); sky.push(r); h("line", { x1: x + w / 2, y1: y, x2: x + w / 2, y2: y + hgt, stroke: "#fbf8f2", "stroke-width": 3 }, p); h("line", { x1: x, y1: y + hgt / 2, x2: x + w, y2: y + hgt / 2, stroke: "#fbf8f2", "stroke-width": 3 }, p); }
function frame(p, x, y, c) { h("rect", { x, y, width: 26, height: 20, fill: "#fff", stroke: "#8c5f3c", "stroke-width": 2 }, p); h("path", { d: `M${x + 3},${y + 17} L${x + 10},${y + 8} L${x + 15},${y + 13} L${x + 19},${y + 9} L${x + 23},${y + 17} Z`, fill: c }, p); }

export function buildScene(svg) {
  svg.setAttribute("viewBox", "0 0 1000 620");
  svg.innerHTML = "";
  const defs = h("defs", {}, svg);
  defs.innerHTML = `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop id="skyTop" offset="0" stop-color="#7cc4f0"/><stop id="skyBot" offset="1" stop-color="#d4ecfa"/></linearGradient>
    <radialGradient id="lamp" r=".5"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow" r=".5"><stop offset="0" stop-color="#39f3ff" stop-opacity=".5"/><stop offset="1" stop-color="#39f3ff" stop-opacity="0"/></radialGradient>
    <pattern id="brick" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#d9a07b"/><path d="M0,6 H24 M12,0 V6 M0,6 V12 M24,6 V12" stroke="#c98d68" stroke-width="1"/></pattern>
    <pattern id="roof" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="#5b4d6e"/><path d="M0,10 Q5,4 10,10 Q15,4 20,10" fill="none" stroke="#4a3e5c" stroke-width="1.4"/></pattern>
    <filter id="soft"><feGaussianBlur stdDeviation="2"/></filter>`;
  const sky = [];
  const bg = g(svg);
  h("rect", { x: 0, y: 0, width: 1000, height: 620, fill: "url(#sky)" }, bg);
  const sun = h("circle", { cx: 120, cy: 120, r: 26, fill: "#ffd76a", class: "sun" }, bg);
  const moon = h("g", { class: "moon", opacity: 0 }, bg);
  h("circle", { cx: 0, cy: 0, r: 20, fill: "#f4f1e6" }, moon); h("circle", { cx: 8, cy: -5, r: 17, fill: "url(#sky)" }, moon);
  const stars = g(bg, { opacity: 0 });
  for (let i = 0; i < 40; i++) h("circle", { cx: (i * 97) % 1000, cy: (i * 53) % 200 + 10, r: (i % 3) * 0.5 + 0.8, fill: "#fff" }, stars);
  // hills, neighbour, street
  h("path", { d: "M0,520 Q160,450 320,505 T700,490 T1000,470 L1000,620 L0,620 Z", fill: "#8fc79a" }, bg);
  const nb = g(bg); // neighbour's house on the right
  h("rect", { x: 905, y: 400, width: 120, height: 160, fill: "#c7b8a2" }, nb);
  h("path", { d: "M895,404 L965,350 L1035,404 Z", fill: "#6d6a7c" }, nb);
  const nbWin = h("rect", { x: 925, y: 430, width: 44, height: 34, fill: "#9fd3f5", class: "win" }, nb); sky.push(nbWin);
  h("rect", { x: 0, y: 560, width: 1000, height: 60, fill: "#7dbb87" }, bg);
  h("rect", { x: 0, y: 582, width: 1000, height: 38, fill: "#5e6472" }, bg);
  for (let x = 20; x < 1000; x += 80) h("rect", { x, y: 599, width: 40, height: 4, fill: "#e9e4d4" }, bg);
  // street cabinet (where the internet arrives)
  h("rect", { x: 46, y: 516, width: 46, height: 46, rx: 4, fill: "#3f6b5a" }, bg);
  h("rect", { x: 52, y: 524, width: 34, height: 6, rx: 2, fill: "#2c4f41" }, bg);
  const ispText = h("text", { x: 69, y: 548, "text-anchor": "middle", class: "tiny-label", fill: "#e8fff4" }, bg); ispText.textContent = "ISP";

  // ---------- house shell ----------
  const house = g(svg);
  h("path", { d: "M128,155 L510,40 L892,155 Z", fill: "url(#roof)" }, house);
  h("path", { d: "M128,155 L510,40 L892,155", fill: "none", stroke: "#3e344d", "stroke-width": 6, "stroke-linejoin": "round" }, house);
  h("rect", { x: 140, y: 150, width: 740, height: 410, fill: "url(#brick)" }, house);
  const roomFill = [];
  const room = (x, y, w, hh, wall, floor) => { const r = h("rect", { x, y, width: w, height: hh, fill: wall, class: "room" }, house); roomFill.push({ el: r, base: wall }); h("rect", { x, y: y + hh - 8, width: w, height: 8, fill: floor }, house); return r; };
  // upper floor
  room(150, 160, 175, 185, "#efe3f6", "#b99a7a");  // grandpa
  room(335, 160, 170, 185, "#fdf1cf", "#b99a7a");  // mo
  room(515, 160, 170, 185, "#dff3ec", "#b99a7a");  // jules
  room(695, 160, 175, 185, "#fbe4ef", "#b99a7a");  // guest
  // ground floor
  room(150, 355, 245, 205, "#e7eef8", "#a98563");  // office
  room(405, 355, 110, 205, "#f4ede1", "#a98563");  // hall
  room(525, 355, 345, 205, "#f6ead9", "#a98563");  // living
  const L = (x, y, t) => { const e = h("text", { x, y, class: "room-label" }, house); e.textContent = t; };
  L(158, 178, "GRANDPA"); L(343, 178, "MO"); L(523, 178, "JULES"); L(703, 178, "GUEST ROOM"); L(158, 373, "OFFICE"); L(413, 373, "HALL"); L(533, 373, "LIVING ROOM");

  // windows (they show the sky, so they change with the time of day)
  windowAt(house, 190, 200, 54, 44, sky); windowAt(house, 395, 200, 54, 44, sky); windowAt(house, 590, 200, 54, 44, sky); windowAt(house, 770, 200, 54, 44, sky);
  windowAt(house, 280, 395, 62, 50, sky); windowAt(house, 600, 395, 62, 50, sky);

  // furniture: grandpa
  h("rect", { x: 196, y: 300, width: 64, height: 36, rx: 10, fill: "#8b6cd6" }, house); h("rect", { x: 190, y: 286, width: 16, height: 50, rx: 7, fill: "#7457c0" }, house);
  plant(house, 305, 337); frame(house, 270, 260, "#8b6cd6");
  // mo
  bed(house, 395, 318, 96, "#f2b134"); frame(house, 352, 262, "#f2b134");
  h("circle", { cx: 360, cy: 330, r: 7, fill: "#e86a5c" }, house); // ball
  // jules
  deskUp(house, 615, 322, 70); h("rect", { x: 528, y: 300, width: 40, height: 36, rx: 6, fill: "#16a383" }, house);
  h("rect", { x: 530, y: 210, width: 40, height: 28, fill: "#2c3140" }, house); h("path", { d: "M534,234 L548,216 L556,226 L566,214", stroke: "#39f3ff", "stroke-width": 2, fill: "none" }, house); // poster
  // guest room
  bed(house, 735, 318, 120, "#d65fa8"); h("rect", { x: 705, y: 300, width: 22, height: 36, rx: 3, fill: "#b07a4f" }, house);
  // office
  desk(house, 180, 512, 90); desk(house, 300, 500, 90); plant(house, 380, 552);
  h("rect", { x: 165, y: 395, width: 60, height: 6, fill: "#b07a4f" }, house); h("rect", { x: 170, y: 377, width: 12, height: 18, fill: "#4f8ad8" }, house); h("rect", { x: 184, y: 381, width: 10, height: 14, fill: "#e8705f" }, house); h("rect", { x: 196, y: 379, width: 8, height: 16, fill: "#f2b134" }, house);
  // hall: door, router table
  h("rect", { x: 412, y: 450, width: 38, height: 102, rx: 3, fill: "#6b4a34" }, house); h("circle", { cx: 443, cy: 504, r: 2.6, fill: "#e8c26a" }, house);
  h("rect", { x: 470, y: 528, width: 42, height: 6, fill: "#b07a4f" }, house); h("rect", { x: 474, y: 534, width: 4, height: 18, fill: "#8c5f3c" }, house); h("rect", { x: 504, y: 534, width: 4, height: 18, fill: "#8c5f3c" }, house);
  // living: sofa, rug, tv unit
  h("ellipse", { cx: 715, cy: 556, rx: 120, ry: 6, fill: "#d9b48f" }, house);
  h("rect", { x: 705, y: 480, width: 130, height: 10, fill: "#8c5f3c" }, house);
  h("rect", { x: 590, y: 512, width: 130, height: 36, rx: 10, fill: "#4f8ad8" }, house); h("rect", { x: 584, y: 496, width: 18, height: 52, rx: 8, fill: "#3f76c0" }, house); h("rect", { x: 708, y: 496, width: 18, height: 52, rx: 8, fill: "#3f76c0" }, house);
  plant(house, 855, 552);
  // floor slab and walls
  h("rect", { x: 140, y: 345, width: 740, height: 10, fill: "#c4ad93" }, house);
  [325, 505, 685].forEach(x => h("rect", { x, y: 160, width: 10, height: 185, fill: "#c4ad93" }, house));
  [395, 515].forEach(x => h("rect", { x, y: 355, width: 10, height: 205, fill: "#c4ad93" }, house));
  h("rect", { x: 140, y: 150, width: 740, height: 410, fill: "none", stroke: "#9b6e52", "stroke-width": 10 }, house);

  // night tint and lamp glows
  const night = h("rect", { x: 0, y: 0, width: 1000, height: 620, fill: "#0b1030", opacity: 0, "pointer-events": "none" }, svg);
  const lamps = g(svg, { opacity: 0, "pointer-events": "none" });
  [[240, 250], [420, 250], [600, 250], [780, 250], [270, 450], [460, 450], [700, 450]].forEach(([x, y]) => h("circle", { cx: x, cy: y, r: 110, fill: "url(#lamp)" }, lamps));

  // the internet cable: street cabinet -> router
  const cable = h("path", { d: "M92,540 L140,540 L140,546 L470,546 L470,530", fill: "none", stroke: "#2e3445", "stroke-width": 5, "stroke-linecap": "round" }, svg);
  const cableFlow = h("path", { d: "M92,540 L140,540 L140,546 L470,546 L470,530", fill: "none", stroke: "#39f3ff", "stroke-width": 3, "stroke-dasharray": "4 10", class: "cable-flow" }, svg);
  void cable;

  // people
  const people = {};
  people.grandpa = person(svg, { x: 236, y: 336, pose: "sit", skin: "#d9a27c", shirt: "#8b6cd6", pants: "#4c4a5c", hair: "#e6e6e6", glasses: true });
  people.mo = person(svg, { x: 430, y: 332, pose: "sit", s: 0.78, skin: "#8d5a3b", shirt: "#f2b134", pants: "#3f6ec0", hair: "#1e1410" });
  people.jules = person(svg, { x: 556, y: 336, pose: "sit", s: 0.95, skin: "#c98b62", shirt: "#16a383", pants: "#2b2f3d", hair: "#3b2416" });
  people.bea = person(svg, { x: 760, y: 336, pose: "stand", s: 0.92, skin: "#f0c6a4", shirt: "#d65fa8", pants: "#5b3a5c", hair: "#b8572f" });
  people.kit = person(svg, { x: 834, y: 336, pose: "sit", s: 0.8, skin: "#f0c6a4", shirt: "#ef8fca", pants: "#40465c", hair: "#e3b25a" });
  people.mom = person(svg, { x: 214, y: 552, pose: "sit", skin: "#c98b62", shirt: "#e8705f", pants: "#38405a", hair: "#2a1a12" });
  people.dad = person(svg, { x: 655, y: 548, pose: "sit", skin: "#d9a27c", shirt: "#4f8ad8", pants: "#38405a", hair: "#4a3326" });
  people.bea.style.display = people.kit.style.display = "none";

  // wifi rings and router
  const rings = g(svg, { class: "wifi-rings" });
  for (let i = 0; i < 3; i++) h("circle", { cx: SPOTS.router.x, cy: SPOTS.router.y, r: 20, fill: "none", stroke: "#39f3ff", "stroke-width": 2, class: "ring r" + i }, rings);
  const router = g(svg, { transform: `translate(${SPOTS.router.x},${SPOTS.router.y})` });
  h("circle", { cx: 0, cy: 0, r: 34, fill: "url(#glow)" }, router);
  h("rect", { x: -18, y: 4, width: 36, height: 12, rx: 3, fill: "#20263a" }, router);
  h("line", { x1: -12, y1: 4, x2: -16, y2: -14, stroke: "#20263a", "stroke-width": 3, "stroke-linecap": "round" }, router);
  h("line", { x1: 12, y1: 4, x2: 16, y2: -14, stroke: "#20263a", "stroke-width": 3, "stroke-linecap": "round" }, router);
  const leds = [-10, -4, 2, 8].map(x => h("circle", { cx: x, cy: 10, r: 1.6, fill: "#7fffb0" }, router));

  // links (wifi paths) + devices
  const linkLayer = g(svg), dotLayer = g(svg), devLayer = g(svg);
  const devs = {};
  const KIND = { "mom-laptop": "laptop", "dad-pc": "pc", tv: "tv", console: "console", "jules-phone": "phone", "grandpa-tablet": "tablet", "mo-tablet": "tablet", doorbell: "camera", "guest-bea": "phone", "guest-kit": "phone", neighbour: "laptop" };
  for (const id in KIND) {
    const s = SPOTS[id];
    const line = h("line", { x1: SPOTS.router.x, y1: SPOTS.router.y - 8, x2: s.x, y2: s.y, class: "link", opacity: 0 }, linkLayer);
    const halo = h("circle", { cx: s.x, cy: s.y - 2, r: id === "tv" ? 0 : 19, class: "halo", opacity: 0 }, devLayer);
    const icon = deviceIcon(devLayer, KIND[id], s.x, s.y);
    const lock = g(devLayer, { transform: `translate(${s.x + 14},${s.y - 18})`, opacity: 0 });
    h("rect", { x: -6, y: -2, width: 12, height: 10, rx: 2, fill: "#3a3f52" }, lock); h("path", { d: "M-3.5,-2 V-5 A3.5,3.5 0 0 1 3.5,-5 V-2", stroke: "#3a3f52", "stroke-width": 2, fill: "none" }, lock);
    const dots = [];
    for (let i = 0; i < 12; i++) dots.push(h("circle", { r: 3, class: "pkt", opacity: 0 }, dotLayer));
    devs[id] = { line, halo, icon, lock, dots, s, phase: Math.random() };
    if (id === "neighbour" || id.startsWith("guest")) icon.style.display = "none";
  }
  // tooltips for screen readers / hover
  for (const id in devs) { const t = h("title", {}, devs[id].icon); t.textContent = id; }

  // ---------- time of day ----------
  const mix = (a, b, k) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
  const KEYS = [[5, "#1b2346", "#2c3566"], [6.5, "#f3a77c", "#fbd9b0"], [8.5, "#7cc4f0", "#d4ecfa"], [17, "#7cc4f0", "#d4ecfa"], [19, "#f08a5d", "#f9c98f"], [20.5, "#3a3870", "#7a5a8a"], [21.5, "#141a3a", "#28305c"], [24, "#0e1330", "#1e2550"]];
  function setTime(t) {
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    const k = (t - a[0]) / ((b[0] - a[0]) || 1);
    const top = mix(a[1], b[1], k), bot = mix(a[2], b[2], k);
    svg.querySelector("#skyTop").setAttribute("stop-color", top);
    svg.querySelector("#skyBot").setAttribute("stop-color", bot);
    sky.forEach(r => r.setAttribute("fill", bot));
    const dayK = Math.max(0, Math.min(1, (t - 6) / 13.5));
    sun.setAttribute("cx", 60 + dayK * 880); sun.setAttribute("cy", 140 - Math.sin(dayK * Math.PI) * 100);
    sun.setAttribute("opacity", t > 19.7 || t < 6 ? 0 : 1);
    const nightK = t >= 21 ? 1 : t >= 19 ? (t - 19) / 2 : t < 6.5 ? 1 - (t - 5) / 1.5 : 0;
    const nk = Math.max(0, Math.min(1, nightK));
    moon.setAttribute("opacity", nk); moon.setAttribute("transform", `translate(${700 + (t - 20) * 40},${70})`);
    stars.setAttribute("opacity", nk);
    night.setAttribute("opacity", nk * 0.38);
    lamps.setAttribute("opacity", nk);
  }

  // ---------- network state for one moment ----------
  function setStep(step, typesOk) {
    const active = new Set();
    if (step) for (const f of step.flows) {
      const d = devs[f.id]; if (!d) continue;
      active.add(f.id);
      d.icon.style.display = "";
      d.line.setAttribute("opacity", 0.55);
      d.line.setAttribute("class", "link " + (f.ok ? "ok" : "bad"));
      d.halo.setAttribute("opacity", 1);
      d.halo.setAttribute("class", "halo " + (f.ok ? "ok" : "bad"));
      d.lock.setAttribute("opacity", 0);
      d.icon.classList.toggle("on", true);
      d.got = f.got; d.ok = f.ok;
    }
    for (const id in devs) {
      const d = devs[id];
      const blocked = step && step.blocked.includes(id);
      if (!active.has(id)) {
        d.line.setAttribute("opacity", 0); d.halo.setAttribute("opacity", blocked ? 1 : 0); d.halo.setAttribute("class", "halo blocked");
        d.lock.setAttribute("opacity", blocked ? 1 : 0); d.icon.classList.toggle("on", false); d.got = 0;
        d.dots.forEach(c => c.setAttribute("opacity", 0));
      }
    }
    if (step) {
      const load = Math.min(1, step.used / step.plan);
      cableFlow.style.animationDuration = (1.6 - load * 1.3).toFixed(2) + "s";
      cableFlow.setAttribute("stroke", step.wanted > step.plan + 0.01 ? "#ff6b7d" : "#39f3ff");
      leds.forEach((l, i) => l.setAttribute("fill", load > (i + 1) / 4.5 ? (step.wanted > step.plan ? "#ff6b7d" : "#7fffb0") : "#3b4256"));
    }
    void typesOk;
  }
  // moves the packet dots; call every animation frame
  let last = performance.now();
  function animate(now, still) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const id in devs) {
      const d = devs[id];
      if (!d.got) continue;
      const n = Math.max(1, Math.min(12, Math.round(d.got / 1.2)));
      if (!still) d.phase = (d.phase + dt * (d.ok ? 0.6 : 0.28)) % 1;
      const x1 = SPOTS.router.x, y1 = SPOTS.router.y - 8, x2 = d.s.x, y2 = d.s.y;
      d.dots.forEach((c, i) => {
        if (i >= n) { c.setAttribute("opacity", 0); return; }
        const k = (d.phase + i / n) % 1;
        c.setAttribute("cx", x1 + (x2 - x1) * k); c.setAttribute("cy", y1 + (y2 - y1) * k);
        c.setAttribute("opacity", still ? 0.8 : Math.sin(k * Math.PI) * 0.95);
        c.setAttribute("class", "pkt " + (d.ok ? "ok" : "bad"));
      });
    }
  }
  function showGuests(on) { people.bea.style.display = people.kit.style.display = on ? "" : "none"; ["guest-bea", "guest-kit"].forEach(id => devs[id].icon.style.display = on ? "" : "none"); }
  function showIntruder(on) { devs.neighbour.icon.style.display = on ? "" : "none"; }
  function setMoods(m) {
    const map = { grandpa: "grandpa", mo: "mo", jules: "jules", mom: "mom", dad: "dad", bea: "guests", kit: "guests" };
    for (const k in map) setMouth(people[k], m ? m[map[k]] : 80);
  }
  function clear() { setStep({ flows: [], blocked: [], used: 0, wanted: 0, plan: 25 }); }

  return { setTime, setStep, animate, showGuests, showIntruder, setMoods, clear, people };
}
