/* Journey art kit · 3D starter for Three.js r149 (v1, 19 Dec 2026)
   Load after three.min.js as a plain <script>. It adds window.JK3D.
   It packages what the city (dist/city/harbour.js) and the clinic
   (dist/3d/finishes.js, quality.js) already do, so a lab gets the same
   warm, cosy low-poly look in a few lines:

     const r = new THREE.WebGLRenderer({canvas, antialias:true});
     JK3D.setup(r);                       // sRGB, soft shadows drawn on demand
     const scene = new THREE.Scene();
     JK3D.backdrop(scene, 'parchment');  // or 'sea', 'morning'
     JK3D.lights(scene, {span:15});       // sun + sky, shadow box 15 units
     scene.add(new THREE.Mesh(JK3D.roundedBox(), JK3D.clay('#ffbd58')));

   Colours: pass sRGB hex. The kit converts them to linear, as the r149
   legacy colour pipeline needs (see finishes.js). Canvas textures go
   through JK3D.paint(texture) for the same reason. */
(function (T) {
  'use strict';
  if (!T) { console.warn('JK3D: load three.min.js (r149) first'); return; }

  const P = {
    ink: '#153d3e', deep: '#103d40', teal: '#126959', paper: '#fffdf6', cream: '#f6f2e5',
    ivory: '#f7f0de', line: '#dcd6bf', gold: '#ffbd58', orange: '#e07a3a', rust: '#9e481d',
    sea: '#41b9ac', pine: '#19594f', slate: '#344e5e', brick: '#c84f33', sandstone: '#dfa969',
    wood: '#985835', honey: '#d9a25a', plum: '#773860', navy: '#26364d', glass: '#85cad4',
    shades: ['#e65e28', '#9fbd37', '#f6a424', '#409264', '#c5bf45']
  };
  // The three playable technician looks and the named cast (skin, hair, style).
  // Same values as dist/3d/people.js.
  const LOOKS = {
    techCurls: ['#ba724e', '#292127', 'curls'], techCrop: ['#f0be91', '#9b4626', 'crop'], techBun: ['#814c35', '#211b26', 'bun'],
    mags: ['#d49a73', '#452f26', 'bun'], theo: ['#d49a73', '#3b302b', 'crop'], ana: ['#a05d41', '#281f28', 'crop'],
    ruiz: ['#bb7757', '#362737', 'bob']
  };

  const cache = new Map();
  const linear = hex => {
    if (!cache.has(hex)) cache.set(hex, new T.Color(hex).convertSRGBToLinear());
    return cache.get(hex);
  };

  function setup(renderer, opts = {}) {
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.NoToneMapping;       // keep the painted colours true
    renderer.shadowMap.enabled = opts.shadows !== false;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;         // call JK3D.shadowsDirty(renderer) after moving things
    renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxRatio || 1.5));
    return renderer;
  }
  const shadowsDirty = renderer => { renderer.shadowMap.needsUpdate = true; };

  // Canvas-drawn gradient behind the scene. 'parchment' for labs,
  // 'sea' for anything on the harbour, 'morning' for indoor rooms (the clinic).
  const SKIES = {
    parchment: ['#fdf6e4', '#f6ecd3', '#e9dcbc'],
    sea: ['#6cccbf', '#41b9ac', '#2c9488'],
    morning: ['#52847f', '#26555a', '#102f38']
  };
  function backdrop(scene, kind = 'parchment') {
    const [a, b, c] = SKIES[kind] || SKIES.parchment;
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d'), grad = g.createRadialGradient(118, 100, 8, 128, 110, 190);
    grad.addColorStop(0, a); grad.addColorStop(.6, b); grad.addColorStop(1, c);
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    scene.background = paint(new T.CanvasTexture(cv));
    return scene.background;
  }

  // Warm key from the upper left, a sky/ground fill and soft shadows.
  // Colours from the city (sun 0xffe2b5, hemi 0xfff6e4/0xd2baae); a touch lower
  // than the city's 1.25/.81 because labs use MeshStandardMaterial, not Lambert.
  function lights(scene, opts = {}) {
    const span = opts.span || 15, size = opts.shadowSize || 1024;
    const hemi = new T.HemisphereLight(0xfff6e4, 0xd2baae, opts.fill ?? .7);
    const sun = new T.DirectionalLight(0xffe2b5, opts.key ?? 1.05);
    sun.position.set(...(opts.from || [-10, 18, 12]));
    sun.castShadow = opts.shadows !== false;
    sun.shadow.mapSize.set(size, size);
    Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: span * 4 });
    sun.shadow.bias = -.0003; sun.shadow.normalBias = .033; sun.shadow.radius = 3;
    scene.add(hemi, sun);
    return { hemi, sun };
  }

  // Matte clay: the clinic's figures and props. One material per colour.
  const clays = new Map();
  function clay(hex, opts = {}) {
    const key = hex + '|' + (opts.rough ?? .86) + '|' + (opts.glow || '') + '|' + (opts.opacity ?? 1);
    if (clays.has(key)) return clays.get(key);
    const m = new T.MeshStandardMaterial({
      color: linear(hex), roughness: opts.rough ?? .86, metalness: opts.metal || 0,
      emissive: opts.glow ? linear(opts.glow) : new T.Color(0), emissiveIntensity: opts.glowStrength ?? (opts.glow ? .55 : 0),
      transparent: opts.opacity != null && opts.opacity < 1, opacity: opts.opacity ?? 1, flatShading: !!opts.flat
    });
    clays.set(key, m);
    return m;
  }
  // Unlit flat colour for labels, rings and markers.
  const flat = (hex, opacity = 1) => new T.MeshBasicMaterial({ color: linear(hex), transparent: opacity < 1, opacity });
  // Canvas or image texture carrying sRGB colour.
  function paint(tex) { tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; tex.needsUpdate = true; return tex; }

  // Unit box with rounded edges (from dist/3d/finishes.js). Scale the mesh to size it.
  const rounded = new Map();
  function roundedBox(radius = .085) {
    if (rounded.has(radius)) return rounded.get(radius);
    const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3);
    const { position: p, normal: n } = g.attributes, inner = .5 - radius;
    const v = new T.Vector3(), core = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (const a of ['x', 'y', 'z']) { core[a] = Math.sign(v[a]) * inner; if (Math.abs(v[a]) < .4) v[a] = core[a]; }
      v.sub(core).normalize(); n.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(radius).add(core); p.setXYZ(i, v.x, v.y, v.z);
    }
    rounded.set(radius, g);
    return g;
  }
  // A rounded block in one call: JK3D.block('#ffbd58', [w,h,d], [x,y,z]).
  function block(hex, size, at = [0, 0, 0], opts = {}) {
    const m = new T.Mesh(roundedBox(opts.radius), clay(hex, opts));
    m.scale.set(...size); m.position.set(...at);
    m.castShadow = opts.cast !== false; m.receiveShadow = true;
    return m;
  }

  // Vertex-painted batch (from dist/city/harbour.js): many boxes, rocks and
  // tubes become ONE mesh and one draw call. Use for scenery that never moves.
  const unitBox = new T.BoxGeometry(), unitRock = new T.IcosahedronGeometry(1), tubes = new Map();
  function batch() {
    const pos = [], col = [], m = new T.Matrix4(), v = new T.Vector3(), r = new T.Euler();
    function add(geo, hex, x, y, z, w, h, d, yaw = 0, pitch = 0, roll = 0) {
      m.makeRotationFromEuler(r.set(pitch, yaw, roll, 'YXZ')); m.scale(v.set(w, h, d)).setPosition(x, y, z);
      const p = geo.attributes.position, c = linear(hex), idx = geo.index;
      for (let i = 0; i < (idx ? idx.count : p.count); i++) {
        v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(m);
        pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b);
      }
    }
    function tube(hex, x, y, z, top, bottom, h, n = 8, pitch = 0) {
      const k = n + '-' + (top / bottom);
      if (!tubes.has(k)) tubes.set(k, new T.CylinderGeometry(top / bottom, 1, 1, n));
      add(tubes.get(k), hex, x, y, z, bottom, h, bottom, 0, pitch);
    }
    function mesh() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      const out = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
      out.castShadow = out.receiveShadow = true;
      return out;
    }
    return { box: (...a) => add(unitBox, ...a), rock: (...a) => add(unitRock, ...a), tube, mesh };
  }

  // Low-poly pine like the harbour's, added to a batch: JK3D.tree(b, x, z, scale).
  function tree(b, x, z, s = 1) {
    b.tube(P.wood, x, .25 * s, z, .1 * s, .14 * s, .5 * s, 6);
    b.tube(P.pine, x, .85 * s, z, .01, .55 * s, 1 * s, 7);
    b.tube('#2f7a5a', x, 1.35 * s, z, .01, .4 * s, .8 * s, 7);
  }

  // Round, soft contact shadow under a figure or prop (cheap, no shadow map).
  function blob(radius = .6, opacity = .28) {
    const m = new T.Mesh(new T.CircleGeometry(radius, 20), new T.MeshBasicMaterial({ color: 0x14242e, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .01;
    return m;
  }

  // Parchment ground disc with a darker rim, like a museum diorama base.
  function ground(radius = 14, hex = '#d8c193') {
    const g = new T.Group();
    const top = new T.Mesh(new T.CylinderGeometry(radius, radius, .3, 48), clay(hex, { rough: 1 }));
    top.position.y = -.15; top.receiveShadow = true;
    const rim = new T.Mesh(new T.CylinderGeometry(radius + .05, radius + .25, .6, 48), clay('#c9b48a', { rough: 1 }));
    rim.position.y = -.5;
    g.add(top, rim);
    return g;
  }

  // A small clay figure in the Lantern Line style: bean body, round head,
  // hair cap, bean eyes. look = a key of LOOKS or [skin, hair, style].
  // jacket defaults to the Lantern Line teal with an orange stripe.
  function figure(look = 'mags', opts = {}) {
    const [skin, hair, style] = Array.isArray(look) ? look : (LOOKS[look] || LOOKS.mags);
    const jacket = opts.jacket || P.teal, legs = opts.legs || P.navy;
    const g = new T.Group(), sphere = new T.SphereGeometry(1, 16, 12);
    const part = (geo, hex, at, scale) => { const m = new T.Mesh(geo, clay(hex)); m.position.set(...at); m.scale.set(...scale); m.castShadow = true; g.add(m); return m; };
    for (const s of [-1, 1]) {
      part(roundedBox(.3), legs, [s * .14, .38, 0], [.22, .72, .24]);
      part(sphere, jacket, [s * .36, 1.0, 0], [.11, .28, .12]);
      part(sphere, skin, [s * .38, .72, .04], [.085, .085, .085]);
    }
    part(sphere, jacket, [0, 1.02, 0], [.36, .4, .26]);
    if (!opts.plain) part(roundedBox(.2), P.orange, [0, 1.02, .255], [.5, .06, .02]);
    part(sphere, skin, [0, 1.58, 0], [.29, .32, .28]);
    part(sphere, hair, [0, 1.7, -.07], [.31, .24, .28]);
    if (style === 'bun') part(sphere, hair, [0, 1.86, -.2], [.14, .14, .13]);
    if (style === 'curls') for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; part(sphere, hair, [.2 * Math.cos(a), 1.8, .18 * Math.sin(a) - .04], [.11, .11, .1]); }
    if (style === 'bob') for (const s of [-1, 1]) part(sphere, hair, [s * .27, 1.55, -.04], [.08, .24, .16]);
    for (const s of [-1, 1]) part(sphere, P.ink, [s * .1, 1.6, .265], [.035, .05, .02]);
    const smile = new T.Mesh(new T.TorusGeometry(.07, .014, 6, 12, Math.PI), clay(P.ink));
    smile.position.set(0, 1.5, .27); smile.rotation.z = Math.PI; g.add(smile);
    g.add(blob(.45));
    if (opts.scale) g.scale.setScalar(opts.scale);
    return g;
  }

  // Adaptive quality, as the clinic does: drops pixel ratio and shadows
  // when frames run slow on a Chromebook. Call q.sample(msSinceLastFrame).
  function quality(renderer, onChange) {
    let level = 0, ms = 0, frames = 0;
    return {
      get level() { return level; },
      sample(delta) {
        if (!delta || delta < 0 || level === 2) return;
        ms += delta; frames++;
        if (ms < 1000) return;
        if (ms / frames > 22) {
          level++;
          renderer.setPixelRatio(1);
          if (level === 2) renderer.shadowMap.enabled = false;
          renderer.shadowMap.needsUpdate = true;
          if (onChange) onChange(level);
        }
        ms = frames = 0;
      }
    };
  }

  globalThis.JK3D = { version: '1.0.0', palette: P, looks: LOOKS, linear, setup, shadowsDirty, backdrop, lights,
    clay, flat, paint, roundedBox, block, batch, tree, blob, ground, figure, quality };
})(globalThis.THREE);
