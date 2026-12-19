/* Harbour Sports Club • shared presentation for both labs, using the local r149 kit.
   The pages own their models, scenarios, step text, answers and keyboard bindings. */
const clubPaths = {
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  password:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
  data:'M3 7h12m-4-4 4 4-4 4M21 17H9m4-4-4 4 4 4M3 15h3v4H3zM18 5h3v4h-3z',
  computer:'M3 4h18v13H3zM12 17v4M8 21h8M6 8h5',
  service:'M3 10h18l-2-6H5zM5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0',
  physical:'M2 10 12 3l10 7M5 9v12h14V9M10 21v-7h4v7',
  network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  software:'M3 4h18v16H3zM3 9h18M6 6.5h.1M9 6.5h.1M7 13h6M7 16h10',
  user:'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-2a6 6 0 0 1 6-6h2q2 0 3 1m1 4 2 2 5-6',
  platform:'M4 3h16v7H4zM4 14h16v7H4zM7 6.5h.1M7 17.5h.1M13 6.5h4M13 17.5h4'
};
function clubIcon(id) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+clubPaths[id]+'"/></svg>';
}

var scene, camera, renderer, groups = {}, effects, labels = [], tags = [], files = [];
var drawCount = 0, az = .13, zoom = 1, ready = false;
const stations = {
  person: [-5.35, -1.85], password: [-.35, -2.35], data: [0, 2.8],
  computer: [5.22, 3.02], service: [4.95, -2.95], attacker: [-5.47, 3.42]
};
const surfaces = new Map();
let P, smallSphere, arch, focusRing;
function put(parent, object, x, y, z) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
function box(w, h, d, color, x, y, z, parent = effects) {
  const m = JK3D.block(color, [w,h,d], [x,y,z], {radius:.075});
  parent.add(m);
  return m;
}
function plaque(parent, key, w, h, x, y, z, draw) {
  if (!surfaces.has(key)) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 192;
    draw(c.getContext('2d'));
    const material = JK3D.flat('#ffffff');
    material.map = JK3D.paint(new THREE.CanvasTexture(c));
    material.alphaTest = .3;
    surfaces.set(key, new THREE.Mesh(new THREE.PlaneGeometry(w,h), material));
  }
  return put(parent, surfaces.get(key).clone(), x,y,z);
}
function figure(parent, x, z, look, jacket, scale, yaw) {
  const g = JK3D.figure(look, {jacket, plain:true, scale});
  // Keep the rounded clay silhouettes but use fewer facets at tabletop scale.
  g.traverse(m => { if (m.geometry?.type === 'SphereGeometry') m.geometry = smallSphere; });
  g.rotation.y = yaw;
  for (const side of [-1,1]) box(.24,.13,.35,P.ivory,side*.14,.07,.04,g);
  return put(parent, g, x,0,z);
}
function ball(parent, x, y, z, radius, color) {
  const m = new THREE.Mesh(smallSphere, JK3D.clay(color));
  m.scale.setScalar(radius); m.castShadow = true;
  return put(parent, m, x,y,z);
}
function sign(parent, key, w, h, at, draw) {
  return plaque(parent, key, w,h, ...at, g => {
    g.strokeStyle = P.paper; g.fillStyle = P.gold; g.lineWidth = 14;
    g.lineJoin = g.lineCap = 'round';
    draw(g);
  });
}
function waterfront() {
  const island = JK3D.ground(9.7, P.shades[1]);
  island.scale.set(1,.82,.75); scene.add(island);
  const b = JK3D.batch();
  // Walking paths and a short wooden landing on the near shore.
  b.box(P.sandstone,0,.015,.43,15,.07,.98);
  for (let i=-10;i<=10;i++) b.box(P.ivory,i*.7,.063,.43,.655,.032,.82);
  for (let i=0;i<15;i++) b.box(i%3 ? P.honey : P.sandstone,-7.42+i*.274,.005,3.54,.261,.16,4.14);
  for (const x of [-7.53,-3.43]) for (const z of [1.61,5.5]) {
    b.tube(P.wood,x,-.19,z,.14,.16,1,9);
    b.tube(P.gold,x,.32,z,.15,.15,.09,9);
  }
  // Breakwater, club colours and low flowering shrubs.
  for (const [x,z,s] of [[-7.6,-2.55,1.36],[-6.55,-3.85,.99],[-3.7,-4.54,1.1],
        [-2.5,-4.99,.73],[2.26,-4.15,1.4],[6.93,-3.25,1.15],[7.83,-1.03,1.29],[8.09,.23,.81]]) {
    JK3D.tree(b,x,z,s);
  }
  for (const [x,z] of [[-7.92,.05],[-2.72,1.73],[-2.95,-3.17],[2.13,-1.25],[7.63,2.64],[3.48,4.87],[-2.38,5.15]]) {
    for (let j=0;j<4;j++) {
      const dx = x+(j-1.5)*.26, dz = z+Math.cos(j*2)*.14;
      b.rock(j%2 ? P.shades[3] : P.pine,dx,.24,dz,.36,.28+j*.028,.36,j);
      b.rock(j%2 ? P.gold : P.orange,dx,.48+j*.028,dz+.13,.102,.104,.096,j);
    }
  }
  for (let j=0;j<15;j++) {
    const angle = (j*.127)+.42;
    b.rock(j%2 ? P.line : P.sandstone,Math.cos(angle)*9.8,-.43,Math.sin(angle)*7.33,.38,.27,.37,j);
  }
  // Ripples are deliberately flat and cast no shadows onto the island.
  const foam = JK3D.batch();
  for (let j=0;j<72;j++) {
    const x = Math.sin(17*j)*12, z = Math.cos(31*j)*11;
    if (x*x/100+z*z/58 < 1) continue;
    foam.box(j%3 ? '#85e4ce' : '#b5f2db', x,-.64,z,.2+(j%5)*.15,.025,.07);
  }
  const ripples = foam.mesh(); ripples.castShadow = false; scene.add(ripples);
  // Two little moored sailboats frame the club.
  for (const [x,z,s,col] of [[-8.94,3.75,.86,P.brick],[8.68,-4.58,.74,P.teal]]) {
    b.box(P.wood,x,-.46,z,1.6*s,.32*s,.6*s);
    b.box(P.ivory,x,-.28,z,1.75*s,.15*s,.68*s);
    b.box(col,x,-.37,z+.344*s,1.63*s,.105*s,.03);
    b.box(P.wood,x,-.25+1.09*s,z,.06,2.22*s,.055);
    sign(scene, 'sail'+col,1.53*s,1.9*s,[x,-.2+1.03*s,z+.04],g=>{
      g.fillStyle=P.paper; g.beginPath(); g.moveTo(118,4); g.lineTo(118,184); g.lineTo(0,184); g.fill();
      g.fillStyle=col; g.beginPath(); g.moveTo(139,45); g.lineTo(252,184); g.lineTo(139,184); g.fill();
    });
  }
  scene.add(b.mesh());
}
function desk(parent, x, z, kind) {
  const b = JK3D.batch();
  for (const dx of [-.94,.94]) for (const dz of [-.45,.45]) b.box(P.wood,x+dx,.43,z+dz,.14,.86,.14);
  b.box(P.wood,x,.81,z,2.32,.21,1.14);
  b.box(P.honey,x,.966,z,2.41,.13,1.26);
  b.box(P.slate,x,1.085,z,1.52,.1,.87);
  for (let i=0;i<3;i++) for (let j=0;j<8;j++) b.box(P.navy,x-.56+.16*j,1.145,z-.2+i*.13,.13,.02,.09);
  b.box(P.glass,x,1.15,z+.265,.5,.024,.16);
  parent.add(b.mesh());
  const screen = put(parent, new THREE.Group(), x,1.11,z-.39);
  screen.rotation.x = -.18;
  box(1.54,1.04,.1,P.navy,0,.49,0,screen);
  sign(screen,kind,1.39,.9,[0,.49,.057],g=>{
    g.fillStyle=kind==='mail' ? P.teal : P.deep; g.fillRect(0,0,256,192);
    if (kind==='mail') {
      g.fillStyle=P.ivory; g.fillRect(41,38,174,116);
      g.strokeStyle=P.orange; g.lineWidth=10; g.beginPath();
      g.moveTo(45,48); g.lineTo(128,105); g.lineTo(211,48); g.stroke();
    } else {
      for (let i=0;i<5;i++) { g.fillStyle=i%2 ? P.gold : P.sea; g.fillRect(29,30+i*29,180-(i*41)%110,12); }
    }
  });
}
function reception(g) {
  desk(g,.69,-.41,'mail');
  figure(g,-.91,.2,'techBun',P.teal,1.27,.42);
  const b=JK3D.batch();
  for (let i=0;i<4;i++) b.box(i%2 ? P.ivory : P.paper,1.49,1.06+i*.055,-.05,.49,.048,.56,i*.08);
  b.tube(P.brick,1.48,1.22,-.77,.15,.12,.38,10);
  b.tube(P.wood,1.48,1.419,-.77,.116,.116,.018,10);
  g.add(b.mesh());
}
function kiosk(g) {
  box(3.3,.3,1.4,P.wood,0,.15,-.15,g);
  box(2.92,2.6,.69,P.deep,0,1.52,-.15,g);
  box(3.06,.17,.87,P.honey,0,2.83,-.15,g);
  box(2.48,.68,.11,P.paper,0,1.2,.23,g);
  const b=JK3D.batch();
  for (let i=-2;i<=2;i++) b.tube(P.deep,i*.4,1.2,.31,.105,.105,.044,12,Math.PI/2);
  b.box(P.teal,0,.62,.24,1.15,.22,.06);
  b.box(P.sea,0,.62,.284,.75,.07,.025);
  g.add(b.mesh());
  put(g,new THREE.Mesh(arch,JK3D.clay(P.ivory)),0,2.29,.31);
  box(.84,.55,.2,P.gold,0,2.057,.31,g);
  ball(g,0,2.05,.403,.088,P.deep);
}
function road(g) {
  const b=JK3D.batch();
  b.box(P.line,0,.085,.73,4.76,.14,1.68);
  b.box(P.slate,0,.166,.73,4.76,.07,1.4);
  for (let i=-3;i<=3;i++) b.box(P.paper,i*.68,.213,.73,.34,.02,.075);
  b.box(P.wood,-1.19,.93,-.45,.12,1.86,.13);
  b.box(P.honey,-1.19,1.98,-.45,1.61,1.38,.17);
  b.box(P.sandstone,.72,.49,-.52,1.76,.95,.83);
  b.box(P.wood,.72,1,-.52,1.87,.12,.91);
  for (const dx of [-.62,.62]) b.box(P.slate,.72+dx,1.59,-.76,.068,.99,.068);
  b.box(P.deep,.72,1.21,-.52,1.56,.28,.69);
  for (let i=-1;i<=1;i++) b.box(P.gold,.72+i*.31,1.22,-.16,.14,.07,.04);
  g.add(b.mesh());
  sign(g,'wifi',1.47,1.22,[-1.19,1.98,-.355],c=>{
    c.fillStyle=P.teal; c.fillRect(0,0,256,192);
    for (const r of [42,78,112]) { c.beginPath(); c.arc(128,154,r,-2.4,-.74); c.stroke(); }
    c.fillStyle=P.gold; c.beginPath(); c.arc(128,154,14,0,2*Math.PI); c.fill();
  });
}
function office(g) {
  desk(g,-.64,-.47,'work');
  box(1.06,2.47,1.02,P.slate,1.08,1.235,-.61,g);
  const b=JK3D.batch();
  for (let i=0;i<4;i++) {
    b.box(P.deep,1.08,.52+i*.48,-.085,.9,.34,.05);
    b.box(P.glass,.965,.52+i*.48,-.05,.48,.06,.045);
    b.box(i%2 ? P.sea : P.gold,1.39,.52+i*.48,-.05,.105,.1,.045);
  }
  g.add(b.mesh());
  for (let i=0;i<3;i++) {
    const f=put(g,new THREE.Group(),-.69+i*.69,0,1.05);
    box(.58,.66,.63,P.honey,0,.35,0,f);
    box(.64,.15,.69,P.gold,0,.68,0,f);
    box(.36,.14,.025,P.paper,0,.42,.328,f);
    files.push(f);
  }
}
function clubhouse(g) {
  const b=JK3D.batch();
  // The club's booking entrance, glazed doors, striped awning and rooftop pennant.
  b.box(P.brick,0,1.31,-.81,4.2,2.62,1.58);
  b.box(P.sandstone,0,.25,-.8,4.29,.43,1.68);
  b.box(P.paper,0,2.57,-.8,4.39,.19,1.79);
  b.box(P.deep,0,2.74,-.8,4.6,.21,2.1);
  for (const side of [-1,1]) {
    b.box(P.teal,0,3.05,-.8+side*.52,4.51,.15,1.22,0,side*.46);
    b.box(P.ivory,side*1.46,1.46,.05,.89,1.47,.15);
    b.box(P.deep,side*1.46,1.46,.14,.73,1.31,.06);
    b.box(P.glass,side*1.46,1.46,.18,.59,1.16,.045);
    b.box(P.ivory,side*1.46,1.46,.215,.055,1.16,.04);
    b.box(P.ivory,side*1.46,1.61,.215,.67,.06,.04);
    b.box(P.honey,side*1.46,.72,.105,1,.11,.33);
    b.box(P.ivory,side*.815,1.28,.1,.13,2.55,.28);
    b.box(P.deep,side*.35,1.14,.1,.7,2.23,.18);
    b.box(P.teal,side*.35,1.14,.21,.62,2.1,.075);
    b.box(P.glass,side*.35,1.6,.26,.48,.81,.055);
    b.box(P.gold,side*.13,1.03,.29,.067,.25,.078);
  }
  for (let j=-3;j<=3;j++) b.box(j%2 ? P.gold : P.ivory,j*.294,2.38,.4,.296,.12,.85,0,.32);
  b.box(P.honey,0,.1,.56,2.37,.18,.89);
  b.box(P.wood,0,3.84,-.8,.075,1.22,.075);
  b.box(P.gold,.42,4.16,-.8,.8,.47,.06);
  b.box(P.brick,.72,4.16,-.758,.135,.47,.02);
  g.add(b.mesh());
  figure(g,-1.63,.84,'theo',P.orange,.95,.45);
  figure(g,1.36,1.08,'ana',P.plum,.86,-.46);
  figure(g,1.94,.62,'techCrop',P.teal,.79,-.65);
}
function label(text, x, y, z, extra) {
  const el = document.createElement('div');
  el.className = extra ? 'tag jk-tag' : 'lbl jk-tag';
  el.textContent = text;
  $('stage').append(el);
  const item = {el, p:new THREE.Vector3(x,y,z)};
  if (extra) tags.push(item);
  else {
    item.line = document.createElement('i');
    item.line.className = 'lead'; item.line.setAttribute('aria-hidden','true');
    $('stage').append(item.line);
    labels.push(item);
  }
  return item;
}
function init(fallback) {
  try {
    P=JK3D.palette;
    renderer=JK3D.setup(new THREE.WebGLRenderer({canvas:$('cv'), antialias:true}));
    scene=new THREE.Scene();
    JK3D.backdrop(scene,'sea');
    JK3D.lights(scene,{span:12,from:[-8,16,11],shadowSize:512});
    camera=new THREE.OrthographicCamera(-11,11,7,-7,.1,120);
    smallSphere = new THREE.SphereGeometry(1,8,5);
    arch = new THREE.TorusGeometry(.26,.062,6,16,Math.PI);
    waterfront();
    const anchors = {
      person:[-.91,2.64,.2], password:[0,2.96,0], service:[0,4.5,-.8],
      data:[0,.12,1.54], computer:[0,.08,1.52], attacker:[.18,.16,1.35]
    };
    const build = {person:reception,password:kiosk,service:clubhouse,data:road,computer:office};
    for (const [id,[x,z]] of Object.entries(stations)) {
      const g=put(scene,new THREE.Group(),x,.09,z);
      if (id==='attacker') {
        const hood=figure(g,-.88,-.34,'theo',P.navy,1.33,.43);
        const cap = ball(hood,0,1.63,-.105,.386,P.navy);
        cap.scale.set(.39,.42,.33);
        put(hood,new THREE.Mesh(new THREE.TorusGeometry(.305,.068,7,18),JK3D.clay(P.navy)),0,1.6,.084);
        desk(g,.42,.64,'console');
      } else {
        groups[id]=g;
        const floor=JK3D.ground(id==='service' ? 2.48 : 2.2, P.ivory);
        floor.scale.set(id==='data' ? 1.18 : 1,.42,.8);
        g.add(floor);
        build[id](g);
      }
      const [dx,y,dz]=anchors[id];
      const l=label(id==='attacker' ? 'Attacker' : TARGETS[id], x+dx,y+.09,z+dz);
      l.station=id;
    }
    focusRing=new THREE.Mesh(new THREE.RingGeometry(.94,1.02,48),JK3D.flat(P.gold));
    focusRing.rotation.x=-Math.PI/2;
    focusRing.visible=false; scene.add(focusRing);
    effects=new THREE.Group(); scene.add(effects);
    ready=true;
    renderNow();
  } catch (e) {
    ready=false;
    $('sceneNote').textContent=fallback;
  }
}

// Pack each bank of three labels in projection order, including at phone width.
function placeLabels(w,h) {
  const gap=w<480 ? 4 : 9;
  const banks=[[],[]];
  for (const l of labels) {
    const p=l.p.clone().project(camera);
    l.x=(1+p.x)*w/2; l.y=(1-p.y)*h/2;
    l.w=l.el.offsetWidth; l.h=l.el.offsetHeight;
    banks[+(stations[l.station][1]>0)].push(l);
  }
  const bottom=h-(tags.length ? tags[0].el.offsetHeight+17 : 10);
  banks.forEach((bank,front)=>{
    bank.sort((a,b)=>a.x-b.x);
    let left=gap;
    for (const l of bank) {
      l.left=Math.max(left,l.x-l.w/2);
      left=l.left+l.w+gap;
    }
    let right=w-gap;
    for (const l of bank.reverse()) {
      l.left=Math.min(l.left,right-l.w);
      right=l.left-gap;
      const top=front ? Math.min(bottom-l.h,Math.max(h*.72,l.y+h*.054)) :
        Math.max(9,Math.min(h*.2-l.h,l.y-h*.068-l.h));
      l.el.style.left=Math.round(l.left)+'px'; l.el.style.top=Math.round(top)+'px';
      const ax=Math.min(l.left+l.w-9,Math.max(l.left+9,l.x)), ay=top+(front ? 0:l.h);
      const dx=l.x-ax,dy=l.y-ay;
      Object.assign(l.line.style,{left:ax+'px',top:(ay-1)+'px',width:Math.hypot(dx,dy)+'px',
        transform:'rotate('+Math.atan2(dy,dx)+'rad)'});
    }
  });
}
function renderNow() {
  if (!ready) return;
  const w=$('stage').clientWidth,h=$('stage').clientHeight;
  if (!w||!h) return;
  if (camera.userData.w!==w || camera.userData.h!==h) {
    renderer.setSize(w,h,false);
    camera.userData.w=w; camera.userData.h=h;
  }
  const half=Math.max(6.25,10.7*h/w)/zoom;
  camera.left=-half*w/h; camera.right=half*w/h; camera.top=half; camera.bottom=-half;
  camera.position.set(32*Math.sin(az),23.6,32*Math.cos(az));
  camera.lookAt(0,1.22,0);
  camera.updateProjectionMatrix();
  renderer.render(scene,camera); drawCount++;
  placeLabels(w,h);
}

// Permanent materials, painted panels and rounded geometries are shared with
// the scenery. Only a newly batched crowd owns resources that need disposal.
function beginStep(run, target) {
  for (const button of $('runs').children) button.classList.toggle('current',button.dataset.run===run);
  if (!ready) return;
  for (const tag of tags) tag.el.remove();
  tags=[];
  effects.traverse(o=>{ if (o.userData.batch) { o.geometry.dispose(); o.material.dispose(); } });
  effects.clear();
  files.forEach(f=>f.visible=true);
  for (const l of labels) l.el.classList.toggle('current',l.station===target);
  const [x,z]=stations[target];
  effects.position.set(x,.1,z);
  focusRing.position.set(x,.115,z);
  const size=target==='service' ? 2.48 : 2.2;
  focusRing.scale.set(target==='data' ? 2.6 : size,size*.8,1);
  focusRing.visible=true;
}
function caption(text) {
  label(text,0,0,0,true);
}
function lockedBox(x,y,z,parent=effects) {
  const g=put(parent,new THREE.Group(),x,y,z);
  box(.72,.66,.66,P.slate,0,0,0,g);
  box(.34,.276,.065,P.gold,0,-.045,.35,g);
  const loop=put(g,new THREE.Mesh(arch,JK3D.clay(P.ivory)),0,.085,.36);
  loop.scale.setScalar(.46);
  return g;
}
function packets(locked) {
  const g=new THREE.Group(); effects.add(g);
  for (let i=0;i<3;i++) {
    const x=(i-1)*.81;
    if (locked) lockedBox(x,0,0,g);
    else {
      const parcel=box(.7,.61,.58,P.gold,x,0,0,g);
      for (let j=0;j<=i;j++) box(.14,.18,.05,P.deep,(j-i/2)*.23,0,.505,parcel);
    }
  }
  return g;
}
function envelope() {
  const g=new THREE.Group(); effects.add(g);
  box(1.02,.72,.14,P.gold,0,0,0,g);
  sign(g,'envelope',.96,.66,[0,0,.078],c=>{
    c.fillStyle=P.paper; c.fillRect(0,0,256,192); c.strokeStyle=P.rust;
    c.beginPath(); c.moveTo(0,0); c.lineTo(128,115); c.lineTo(256,0); c.stroke();
  });
  return g;
}
function bots() {
  const b=JK3D.batch();
  for (let i=0;i<24;i++) {
    const x=(i%8-3.5)*.38, z=Math.floor(i/8)*.38;
    b.box(P.navy,x,.2,z,.34,.28,.095);
    b.box(P.orange,x,.2,z+.053,.265,.19,.022);
    b.box(P.slate,x,.04,z+.084,.34,.047,.26);
  }
  const crowd=b.mesh(); crowd.userData.batch=true;
  effects.add(crowd);
  return crowd;
}
function moveOne(object, from, to) {
  // The highlighted markers are diagrams. Only the stationary scenery casts
  // shadows, so moving them or turning the camera needs no new shadow pass.
  object.traverse(o=>{o.castShadow=false;});
  JK3D.shadowsDirty(renderer);
  function settle() { object.position.copy(to); renderNow(); }
  if (!motionOn) { settle(); return; }
  const start=performance.now();
  anim={finish:settle};
  function tick(now) {
    const k=Math.min(1,Math.max(0,(now-start)/1000));
    object.position.lerpVectors(from,to,k*k*(3-2*k)); renderNow();
    if (k<1) frame=requestAnimationFrame(tick);
    else { anim=null; frame=0; }
  }
  tick(start);
}
