import {graphics} from './graphics.js';
// One batched, vertex-painted mesh per neighbourhood. Coordinates here are
// miniature model units. X runs along the quayside and +Z points out to sea.
const T = globalThis.THREE;
const ivory='#fff0ca', pine='#19594f', slate='#344e5e', gold='#ffb640', brick='#c84f33',
  roof='#274952', glass='#214554', sandstone='#dfa969', wood='#985835';
const shades = ['#e65e28','#9fbd37','#f6a424','#409264','#c5bf45'];
const colours = new Map();
function colour(hex) {
  if (!colours.has(hex)) colours.set(hex,new T.Color(hex).convertSRGBToLinear());
  return colours.get(hex);
}
const boxGeometry = T && new T.BoxGeometry();
const rockGeometry = T && new T.IcosahedronGeometry(1);
const radial = new Map();
function batch() {
  const positions=[], colours=[];
  const matrix=new T.Matrix4(), v=new T.Vector3(), rotation=new T.Euler();
  function add(geometry, paint, x,y,z, w,h,d, yaw=0, pitch=0, roll=0) {
    matrix.makeRotationFromEuler(rotation.set(pitch,yaw,roll,'YXZ'));
    matrix.scale(v.set(w,h,d)).setPosition(x,y,z);
    const p=geometry.attributes.position, c=colour(paint), index=geometry.index;
    for(let i=0; i<(index?.count ?? p.count); i++) {
      v.fromBufferAttribute(p,index ? index.getX(i) : i).applyMatrix4(matrix);
      positions.push(v.x,v.y,v.z);
      colours.push(c.r,c.g,c.b);
    }
  }
  function triangle(paint,a,b,c) {
    positions.push(...a,...b,...c);
    const col=colour(paint);
    for(let i=0;i<3;i++) colours.push(col.r,col.g,col.b);
  }
  function quad(paint,a,b,c,d) {
    triangle(paint,a,b,c); triangle(paint,a,c,d);
  }
  function tube(paint,x,y,z,top,bottom,h,n=8,pitch=0) {
    const ratio=top/bottom,key=n+'-'+ratio;
    if(!radial.has(key)) radial.set(key,new T.CylinderGeometry(ratio,1,1,n));
    add(radial.get(key),paint,x,y,z,bottom,h,bottom,0,pitch);
  }
  function mesh() {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    geometry.computeVertexNormals();
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const model=new T.Mesh(geometry,material);
    model.receiveShadow=true;
    return model;
  }
  return {box:(...a)=>add(boxGeometry,...a), rock:(...a)=>add(rockGeometry,...a),
    tube, triangle, quad, mesh};
}

// The first stretch of the waterfront road is also the van's route.
const quay=[[-12.8,4.9],[-9.6,5.65],[-6.4,5.55],[-4.6,4.5],[-3,3.96],
  [1.4,4.1],[4.8,4.24],[7.1,4.85],[10.6,4.96],[13,4.2]];
function curve(points) {
  return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
}
function road(b,points) {
  const line=curve(points),steps=points.length*5;
  const offset=(t,w,h)=>{
    const {x,z}=line.getPointAt(t),dir=line.getTangentAt(t);
    return [x+dir.z*w,h,z-dir.x*w];
  };
  function strip(paint,half,y,start,end) {
    b.quad(paint,offset(start,-half,y),offset(end,-half,y),offset(end,half,y),offset(start,half,y));
  }
  for(let i=0;i<steps;i++) {
    strip('#e0c59e',1.07,.025,i/steps,(i+1)/steps);
    strip('#68676a',.84,.05,i/steps,(i+1)/steps);
  }
  const marks=Math.round(line.getLength()/1.03);
  for(let i=0;i<marks;i++) strip('#f7dfa8',.04,.066,i/marks,(i+.48)/marks);
  return line;
}
function coast(b,outline,levels) {
  const triangles=T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[]);
  const rings=levels.map(([y,s])=>outline.map(([x,z])=>[x*s,y,z*s]));
  for(const [a,c,d] of triangles) b.triangle(levels[0][2],rings[0][a],rings[0][c],rings[0][d]);
  for(let j=1;j<rings.length;j++) rings[j].forEach((p,i)=>{
    const k=(i+1)%outline.length;
    b.quad(levels[j][2],rings[j-1][i],p,rings[j][k],rings[j-1][k]);
  });
}
function landscape(b) {
  const edge=[[-15.6,-3.8],[-14.8,-7.6],[-12.4,-9.6],[-9,-9.3],[-6,-10.1],[-3.8,-9.2],
    [.6,-10.1],[4.7,-9.65],[7.3,-8.25],[11.9,-8.85],[14.3,-6.5],[15.6,-4.7],
    [15,-1.5],[16,1.4],[15.1,4.1],[13,6.6],[10.3,7.3],[7.5,6.9],[4.5,5.92],
    [-2.6,5.92],[-5.1,7.6],[-7.8,8.5],[-11.4,8.18],[-14.8,6.35],[-15.6,3.5],[-14.9,.4]];
  coast(b,edge,[[0,1,'#a3bc59'],[-.18,1.015,'#819740'],[-.36,1.02,'#cbab7c'],
    [-.95,1.045,'#8b7966'],[-1.04,1.085,'#f2e2af'],[-1.06,1.13,'#64ceae']]);
  edge.forEach(([x,z],i)=>{
    b.rock(i%2?'#a8987f':'#988269',x*1.029,-.6,z*1.034,.68+(i%3)*.2,.52,.61,i);
    if(i%3===0)b.rock('#dfc193',x*1.07,-.93,z*1.09,.52,.38,.49,i);
  });
  const lane=road(b,quay);
  road(b,[[-12.8,4.9],[-13.35,3],[-12.8,.1],[-10.9,-1.25],[-5.2,-1.3],[.2,-1.3],[5.65,-1.3],[10.4,-1.25],[13.3,.1],[13.9,2.6],[13,4.2]]);
  road(b,[[-5.6,5.05],[-5.82,2.32],[-5.2,-1.3],[-5.75,-4.5],[-5.2,-7.5]]);
  road(b,[[6.15,4.65],[6.17,2.1],[5.65,-1.3],[5.46,-4.4],[6,-6.8]]);
  for(const x of [-7,-3.6,4,7.2]) for(let i=0;i<5;i++)
    b.box(ivory,x,.079,-1.94+i*.31,.48,.014,.14);
  // Quayside blocks, bollards, timber piers and ladders.
  b.box('#987f68',.95,-.44,5.99,7.25,1.04,.3);
  for(let j=0;j<14;j++) b.box('#e6c699',-2.45+j*.52,.07,6,.5,.13,.44);
  for(const [x,length] of [[-1.9,3.9],[2.7,2.55]]) {
    b.box(wood,x,-.24,5.95+length/2,1,.24,length);
    for(let j=0;j<length/.3;j++) b.box(j%3?'#da9859':'#efb66b',x,-.08,6.1+j*.3,1.13,.11,.279);
    for(const sign of [-1,1]) for(let j=0;j<3;j++){
      const px=x+sign*.56,pz=6+length*j*.49;
      b.tube(wood,px,-.47,pz,.085,.1,1.43,6);
      b.tube(ivory,px,.24,pz,.093,.093,.13,6);
    }
  }
  for(const x of [-12,-8,-3.4,4.6,11.7]) {
    const z=x===-12?3.65:-.14;
    b.tube(slate,x,.68,z,.045,.075,1.36,6);
    b.tube(gold,x,1.46,z,.18,.13,.29,6);
    b.tube(pine,x,1.68,z,0,.24,.19,6);
  }
  return lane;
}

function tree(b,x,z,s,i) {
  b.tube('#795037',x,.44*s,z,.088*s,.135*s,.86*s,5);
  if(i%3===0) {
    for(let j=0;j<3;j++) b.tube(['#165649','#217255','#3f8c55'][j],x,(.93+j*.47)*s,z,0,(.8-j*.135)*s,1.32*s,7);
  } else {
    b.rock(shades[i%5],x,1.26*s,z,.83*s,1.03*s,.82*s,i);
    b.rock(shades[i%5],x-.26*s,1.55*s,z+.18*s,.65*s,.79*s,.63*s,i+.8);
  }
}
function garden(b,points) {
  points.forEach(([x,z,s],i)=>tree(b,x,z,s,i));
  points.forEach(([x,z,s],i)=>b.rock(i%2?'#649a3d':'#427e44',x+s*.27,.28,z+.41,.58*s,.42,.42,i));
}
function pitched(b,x,y,z,w,d,h,paint) {
  const peak=[x,y+h,z],a=[x-w/2,y,z+d/2],c=[x+w/2,y,z+d/2],
    left=[x-w/2,y,z-d/2],right=[x+w/2,y,z-d/2];
  const inset=Math.min(.75,w*.22), l=[x-w/2+inset,peak[1],z],r=[x+w/2-inset,peak[1],z];
  b.quad(paint,a,c,r,l); b.quad(paint,right,left,l,r);
  b.triangle(paint,a,l,left); b.triangle(paint,c,right,r);
  b.box(paint,x,y+h,z,w-2*inset+.12,.095,.14);
  b.box(ivory,x,y-.045,z,w,.115,d);
  b.box('#754b39',x,y-.14,z,w-.09,.09,d-.09);
}
function building(b,x,z,w,d,h,wall,top,style='house') {
  const front=z+d/2, tall=h>2.55, flat=style==='office';
  b.box('#dac393',x,.06,z,w+.84,.12,d+.86);
  b.box(wall,x,h/2,z,w,h,d);
  b.box('#c79767',x,.17,z,w+.08,.28,d+.07);
  if(flat) {
    b.box(ivory,x,h,z,w+.2,.2,d+.2);
    b.box('#6d8280',x,h+.1,z,w-.2,.12,d-.2);
    b.box('#c2b99d',x-.35,h+.28,z,.72,.35,.64);
  } else {
    pitched(b,x,h,z,w+.38,d+.38,Math.min(1.38,d*.39),top);
    if(style==='house') b.box('#aa5636',x+w*.26,h+.67,z-.33,.32,1.02,.4);
  }
  // Recessed glass with lit panes, sill, corner boards and a street entrance.
  const rows=tall?Math.round(h/1.24):1, cols=Math.max(3,Math.floor(w/.87));
  for(let row=0;row<rows;row++){
    const y=.13+(row+.5)*(h-.23)/rows;
    for(let i=0;i<cols;i++) {
      if(!row && (Math.abs(i-(cols-1)/2)<.9 || style==='garage')) continue;
      const px=x+(i-(cols-1)/2)*(w-.22)/cols, size=Math.min(w/cols*.65,.59);
      b.box(glass,px,y,front+.023,size,.74,.064);
      b.box((row+i)%4===1?'#86bfbd':'#ffca6b',px,y+.034,front+.068,size-.1,.53,.027);
      b.box(ivory,px,y-.35,front+.069,size+.12,.084,.145);
    }
    for(let j=0;j<2;j++) {
      const pz=z+(j-.5)*d*.48;
      b.box(glass,x+w/2+.018,y,pz,.06,.7,d*.26);
      b.box('#f8bd5d',x+w/2+.058,y,pz,.035,.48,d*.19);
    }
  }
  for(const s of [-1,1]) b.box(ivory,x+s*(w/2-.075),h*.5,front,.15,h,.11);
  if(style==='garage') {
    for(const s of [-1,1]){
      const cx=x+s*w*.232;
      b.box(wood,cx,.89,front+.053,w*.418,1.77,.1);
      b.box('#1d6058',cx,.8,front+.12,w*.386,1.59,.08);
      for(const i of [-1,0,1]) b.box('#ffcc73',cx+i*w*.116,1.27,front+.17,w*.094,.33,.035);
      b.box(gold,cx,1.9,front+.11,w*.42,.12,.23);
    }
  } else {
    b.box(wood,x,.66,front+.06,.84,1.32,.16);
    b.box(pine,x,.59,front+.16,.65,1.17,.08);
    b.box('#ffcc79',x,.86,front+.21,.42,.41,.05);
    b.box('#e8d2b2',x,.115,front+.36,1.16,.23,.46);
    if(style!=='hall') {
      const awning=style==='clinic'?pine:top;
      b.box(awning,x,1.42,front+.26,1.29,.14,.68,0,.21);
      for(let i=-2;i<=2;i+=2)b.box(ivory,x+i*.235,1.37,front+.36,.145,.15,.48,0,.21);
    }
  }
}
function neighbourhood(id,b) {
  if(id===0) {
    building(b,-9.36,2.05,4.48,2.52,2.46,'#2c8875',slate,'garage');
    building(b,-12.14,1.1,1.58,1.54,1.34,'#da8e49',brick);
    b.box('#e3c294',-9.35,.045,4.12,4.87,.075,1.55);
    // Orange ladder and beacons outside the training garage.
    for(const x of [-11.55,-7.24]) {
      b.tube(brick,x,.32,3.83,.045,.17,.55);b.tube(ivory,x,.32,3.83,.105,.135,.12);
    }
    garden(b,[[-13.84,2.14,1.14],[-12.15,4,.94],[-7.53,.21,.83],[-13.35,4.73,.8],[-8.15,7.12,.6],[-10.99,7.15,.76]]);
  }
  if(id===1) {
    building(b,.36,1.15,4.78,2.48,2.39,'#ffe5af',brick,'clinic');
    building(b,3.83,.96,1.92,1.82,1.45,'#ffdd9d','#af4e37');
    b.box(ivory,.36,2.45,2.56,1.36,1.39,.21);
    b.box('#118673',.36,2.48,2.7,.32,1.06,.13);
    b.box('#118673',.36,2.48,2.71,1.05,.32,.14);
    for(const x of [-1.21,1.92]){
      b.box(wood,x,.26,2.76,1.2,.42,.39);
      for(let j=0;j<5;j++) b.rock(j%2?'#ed713c':'#4e9938',x+(j-2)*.22,.57,2.76,.18,.22,.18,j);
    }
    garden(b,[[-3.89,1.12,1.17],[-2.76,2.53,.72],[4.65,2.74,.8],[2.61,-.02,.62]]);
  }
  if(id===2) {
    [[8.18,1.87,'#d85f41',slate],[10.5,.82,'#f3b94f',pine],[12.39,2.4,'#539f93',brick]].forEach(([x,z,c,r])=>{
      building(b,x,z,1.87,1.74,1.82,c,r);
    });
    garden(b,[[14.58,1.68,1.16],[10.01,3.19,.84],[8.2,-.1,.78],[12.61,6.1,.72],[7.95,6.06,.87],[14,4.68,.77]]);
  }
  if(id===3) {
    building(b,-10.32,-5.05,5.37,2.54,2.95,'#c35635',slate,'school');
    building(b,-13.45,-6.48,1.84,1.76,1.76,'#f0ac57',pine);
    b.box('#c76843',-10.32,2.08,-4.07,1.49,4.16,1.41);
    pitched(b,-10.32,4.19,-4.07,1.88,1.78,1.02,slate);
    b.tube(ivory,-10.32,3.37,-3.32,.49,.49,.095,12,Math.PI/2);
    b.box(slate,-10.32,3.49,-3.24,.065,.31,.05);b.box(slate,-10.19,3.38,-3.24,.29,.07,.05);
    garden(b,[[-14.48,-4,1.33],[-12.85,-8.27,1.04],[-11.39,-7.66,1.3],[-7.05,-4.2,.89],[-8.1,-7.44,1.14],[-7,-8.63,.89],[-14.12,-2.82,.93]]);
  }
  if(id===4) {
    building(b,.03,-5.1,5.44,2.8,2.84,'#efd79f',slate,'hall');
    for(let i=0;i<6;i++)b.tube(ivory,-2.08+i*.84,1.38,-3.26,.139,.165,2.54,7);
    b.box(ivory,0,2.71,-3.36,5.14,.32,.96);
    b.box('#f8dcaf',0,.2,-3.2,4.97,.33,.99);
    b.tube('#f5dfb6',0,3.56,-5.1,1.22,1.26,.91,12);
    b.tube(pine,0,4.29,-5.1,.89,1.38,.74,12);
    b.tube('#3a9780',0,4.9,-5.1,.19,.89,.51,12);
    b.tube(gold,0,5.36,-5.1,.09,.19,.57,8);
    for (const x of [-3.76,3.8])building(b,x,-6.37,1.72,1.88,1.83,'#c38257',pine);
    garden(b,[[-4,-3.24,1.19],[3.87,-3.38,1.03],[-2.93,-8.17,1.31],[1,-8.58,.83],[3.18,-8.56,.95]]);
  }
  if(id===5) {
    building(b,8.06,-4.92,2.67,2.7,4.34,'#418c8e',pine,'office');
    building(b,11.28,-5.66,2.9,2.61,5,'#de9156',brick,'office');
    building(b,12.04,-3.17,2.38,1.57,1.84,'#eec67b',pine,'office');
    garden(b,[[14.03,-3.84,1.14],[9.26,-7.41,1.08],[7.05,-6.95,1.17],[9.9,-3.14,.89],[13.16,-6.01,.84]]);
  }
}
function waterfront(b) {
  const x=10.55,z=10.35;
  b.tube('#8fd5b2',x,-1.04,z,2.53,2.61,.08,10);
  b.tube('#c5a373',x,-.63,z,1.75,2.32,.85,10);
  for(let i=0;i<14;i++) b.rock(i%3?'#988576':'#d4b18c',x+Math.cos(i*.45)*1.81,-.58,z+Math.sin(i*.45)*1.81,.69,.58,.65,i);
  b.tube('#9cbb63',x,-.16,z,1.69,1.75,.17,10);
  // Red-and-cream harbour light with a glazed lantern and balcony.
  for(let i=0;i<4;i++)b.tube(i%2?ivory:'#e14929',x,.4+i*.9,z,.92-i*.11,1.03-i*.11,.91,12);
  b.tube(slate,x,3.63,z,.95,.73,.24,12);
  b.tube(gold,x,4.12,z,.51,.51,.8,10);
  for(let i=0;i<8;i++) b.tube(roof,x+Math.sin(i*Math.PI/4)*.55,4.12,z+Math.cos(i*Math.PI/4)*.55,.046,.046,.9,5);
  b.tube(brick,x,4.8,z,.12,.87,.62,12);
  b.tube(slate,x,5.22,z,.04,.1,.34,6);
  b.box(roof,x,.48,z+.924,.48,1.03,.23);
  b.box(glass,x,2.18,z+.73,.23,.43,.12);
  tree(b,x-1.25,z-.13,.76,3);
  for(const [cx,cz,s,paint] of [[-5.27,10.4,1.1,brick],[.28,8.1,.79,pine],[5.43,10.34,.98,brick],[-16.62,-.3,.71,pine],[16.14,-5.71,.82,wood]]) {
    const sy=-.96;
    b.box(paint,cx,sy,cz,2.14*s,.39*s,.7*s);
    b.box(ivory,cx,sy+.19*s,cz,2.22*s,.1*s,.78*s);
    b.box(wood,cx,sy+1.45*s,cz,.062*s,2.8*s,.062*s);
    b.triangle(ivory,[cx-.1*s,sy+.48*s,cz],[cx-.1*s,sy+2.66*s,cz],[cx-1.08*s,sy+.48*s,cz]);
    b.triangle('#ffdfa0',[cx+.11*s,sy+.49*s,cz],[cx+.11*s,sy+2.18*s,cz],[cx+1.07*s,sy+.49*s,cz]);
    b.triangle(paint,[cx,sy+2.85*s,cz],[cx,sy+2.57*s,cz],[cx+.62*s,sy+2.73*s,cz]);
  }
}
function van(paint) {
  const b=batch();
  const body=paint?'#f28a32':ivory;
  b.box(slate,0,.25,0,2.16,.26,1.01);
  b.box(body,-.32,.87,0,1.41,1.18,1.06);
  b.box(body,.74,.63,0,.77,.58,1.04);
  b.box(glass,.53,1.09,0,.59,.48,.94);
  b.box(body,.49,1.37,0,.72,.105,1.04);
  b.box(pine,-.005,.49,0,2.16,.26,1.09);
  b.box('#f47a27',-.32,.76,0,1.43,.15,1.1);
  for(const side of [-1,1]) {
    b.box(gold,1.14,.68,side*.35,.06,.2,.21);
    b.box(slate,-.24,1.51,side*.37,1.61,.11,.095);
    b.box('#f39323',-.24,1.602,side*.25,1.73,.087,.078);
    for(const x of [-.69,.7]) {
      b.tube('#1f2c32',x,.31,.524*side,.262,.262,.181,10,Math.PI/2);
      b.tube('#d7c6a7',x,.31,.62*side,.12,.12,.03,8,Math.PI/2);
    }
  }
  for(let i=0;i<5;i++)b.box('#dc7131',-.91+i*.33,1.584,0,.063,.07,.48);
  return b.mesh();
}

export function createHarbour(host,pins,select,highlight) {
  if(!T) return null;
  const canvas=document.createElement('canvas');
  const options={antialias:true,alpha:false};
  const context=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
  if(!context) return null;
  const renderer=new T.WebGLRenderer({canvas,context,...options});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  renderer.info.autoReset=false;
  const quality=graphics(renderer,host,draw);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-18,18,12,-12,.1,130);
  scene.background=colour('#41b9ac');
  const sun=new T.DirectionalLight(0xffe2b5,1.25);
  sun.position.set(-14,24,12);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-21,right:21,bottom:-20,top:20,near:1,far:65});
  sun.shadow.normalBias=.033;
  sun.shadow.bias=-.0003;
  scene.add(sun,new T.HemisphereLight(0xfff6e4,0xd2baae,.81));
  const base=batch(),lane=landscape(base), ground=base.mesh();
  scene.add(ground);
  const water=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshBasicMaterial({color:colour('#33b4a9')}));
  water.rotation.x=-Math.PI/2;
  water.position.y=-1.075;
  scene.add(water);
  const harbour=batch();
  waterfront(harbour);
  const docks=harbour.mesh();
  docks.castShadow=true;
  scene.add(docks);
  const blocks=pins.map((_,id)=>{
    const b=batch();
    neighbourhood(id,b);
    const m=b.mesh();
    m.castShadow=true;
    m.userData.district=id;
    scene.add(m);
    return m;
  });
  const vans=[van(false),van(true)];
  const vehicle=new T.Group();
  vehicle.add(...vans);
  scene.add(vehicle);
  const shade=new T.Mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0x14242e,transparent:true,opacity:.32,depthWrite:false}));
  shade.rotation.x=-Math.PI/2;
  shade.position.y=.082;
  shade.scale.set(1.34,.76,1);
  vehicle.add(shade);
  function park(t) {
    const {x,z}=lane.getPointAt(t),dir=lane.getTangentAt(t);
    vehicle.position.set(x,.022,z);
    vehicle.rotation.y=-Math.atan2(dir.z,dir.x);
  }
  park(.117);
  function draw() {
    renderer.info.reset();
    renderer.render(scene,camera);
    const {triangles,calls}=renderer.info.render;
    host.dataset.triangles=triangles;
    host.dataset.calls=calls;
    host.dataset.peakTriangles=Math.max(triangles,Number(host.dataset.peakTriangles||0));
    host.dataset.peakCalls=Math.max(calls,Number(host.dataset.peakCalls||0));
  }
  const anchors=[[-9.37,3.32,1.88],[.36,3.41,.94],[10.31,2.69,1.43],[-10.32,5.1,-4.1],[0,5.48,-5.12],[10,4.93,-5.57]];
  function fit() {
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h) return;
    renderer.setSize(w,h,false);
    const tilt=Math.min(1,Math.max(0,(h/w-.55)*3));
    const width=Math.max(35.9,(22.4+tilt*2.4)*w/h),height=width*h/w;
    Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
    camera.position.set(8,32+tilt*13,38);
    camera.lookAt(0,0,-.33);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    pins.forEach((pin,i)=>{
      const p=new T.Vector3(...anchors[i]).project(camera);
      pin.style.left=(p.x+1)*50+'%';
      pin.style.top=(1-p.y)*50+'%';
    });
    draw();
  }
  const ray=new T.Raycaster();
  function pick(e) {
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
    const hit=ray.intersectObjects([...blocks,ground,vehicle,docks],true)[0];
    if(!hit)return null;
    if(hit.object.parent===vehicle)return 0;
    if(hit.object===docks)return null;
    if(hit.object!==ground)return hit.object.userData.district;
    const {x,z}=hit.point;
    return (z<-1.32?3:0)+(x< -5.38?0:x<5.88?1:2);
  }
  canvas.onpointermove=e=>{
    const id=pick(e);
    canvas.style.cursor=id===null?'default':'pointer';
    highlight(id);
  };
  canvas.onpointerleave=()=>highlight(null);
  canvas.onclick=e=>{const id=pick(e);if(id!==null) select(id);};
  host.append(canvas);
  let lit=null;
  const dim=colour('#a8bbc9');
  function update(locked,paint) {
    blocks.forEach((m,id)=>m.material.color.copy(locked[id]?dim:colour('#ffffff')));
    vans[0].visible=!paint;
    vans[1].visible=paint;
    draw();
  }
  const resize=new ResizeObserver(fit);
  resize.observe(host);
  vans[1].visible=false;
  fit();
  new T.TextureLoader().load('./art/harbour.webp',texture=>{
    texture.encoding=T.sRGBEncoding;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.repeat.set(5,5);
    water.material.color.setRGB(1,1,1);
    water.material.map=texture;
    water.material.needsUpdate=true;
    draw();
  });
  return {
    update,graphics:quality,
    light(id) {
      if(lit===id) return;
      lit=id;
      blocks.forEach((m,i)=>m.material.emissive.setRGB(...(id===i?[.103,.071,.015]:[0,0,0])));
      draw();
    },
    drive(reduced) {
      if(reduced.matches)return Promise.resolve();
      return new Promise(resolve=>{
        // A hidden window can suspend animation frames. The trip has its own
        // deadline, so returning to the tab never leaves the controls frozen.
        const duration=1080, start=performance.now();
        let frame;
        const deadline=setTimeout(arrive,duration);
        reduced.addEventListener('change',arrive);
        window.addEventListener('click',arrive,true);
        window.addEventListener('keydown',arrive,true);
        function arrive(e) {
          e?.preventDefault();
          window.removeEventListener('click',arrive,true);
          window.removeEventListener('keydown',arrive,true);
          quality.pause();
          clearTimeout(deadline);
          cancelAnimationFrame(frame);
          reduced.removeEventListener('change',arrive);
          park(.522);
          draw();
          resolve();
        }
        function tick(now) {
          const t=Math.max(0,(now-start)/duration);
          if(t>=1)return arrive();
          quality.tick(now);
          const ease=t*t*(3-2*t);
          camera.zoom=1+.12*ease;
          camera.updateProjectionMatrix();
          park(.117+.405*ease);
          draw();
          frame=requestAnimationFrame(tick);
        }
        frame=requestAnimationFrame(tick);
      });
    },
    home() {camera.zoom=1;camera.updateProjectionMatrix();park(.117);draw();}
  };
}
