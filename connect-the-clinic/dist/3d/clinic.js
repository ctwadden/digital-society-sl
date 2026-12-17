// The cutaway uses the same metre coordinates as walking.js. None of this
// decoration participates in interaction picking or dispatches an action.
import {furnishWing} from './exam-wing.js';
import {batchPaint,linear,batchPanels} from './finishes.js';
const T=globalThis.THREE;
const ink='#14353a',teal='#17675f',pale='#f9ebcf',wood='#c47b3e',oak='#e7a358';
export function furnish(fixed,{box,rounded,cylinder,ball,fixedShadows,art,outlets,mat,visit2}) {
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,envMapIntensity:.28});
  const block=(colour,pos,size,g=fixed)=>box(g,colour,pos,size);
  const soft=(colour,pos,size,g=fixed)=>rounded(g,colour,pos,size);
  const post=(colour,pos,size,g=fixed)=>cylinder(g,colour,pos,size);
  const orb=(colour,pos,size,g=fixed)=>ball(g,colour,pos,size);
  function repeat(points,build){
    if(visit2){
      // The extended clinic batches all rigid painted props in one pass.
      for(const p of points){
        const copy=new T.Group();copy.position.set(...p);build(copy);fixed.add(copy);
      }
      return;
    }
    const g=new T.Group();build(g);
    const model=batchPaint(g,paint);
    const copies=new T.InstancedMesh(model.geometry,paint,points.length);
    points.forEach((p,i)=>copies.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)));
    fixed.add(copies);
  }
  function panel(id,pos,size,repeats,colour,across=1,down=1,light) {
    const geo=new T.PlaneGeometry(...size,across,down);
    const {uv,position}=geo.attributes,values=[];
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      uv.setXY(i,u*repeats[0],v*repeats[1]);
      const k=light?light(position.getX(i),position.getY(i),u,v):1;
      values.push(k,k,k);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(values,3));
    return art.print(fixed,id,pos,size,colour,'tinted',geo);
  }
  function flat(...args){const m=panel(...args);m.rotation.x=-Math.PI/2;return m;}
  // Ground occlusion is painted once into a subdivided floor, including the
  // band along the partition, and softened with individual contact shadows.
  const feet=[[-2,.65,1.93,.8],[3.26,-1.8,1.35,.57],[3.5,2.4,1.13,.42],
    [-3.43,-2.96,1.29,.38],[-1.57,-2.99,.36,.36],[.48,-3,.27,.29],[-4.25,2.65,.39,.36]];
  function floorLight(cx) {
    return (dx,dy)=>{
      const x=cx+dx,z=-dy;
      let distance=Math.min(x+4.98,z+3.48);
      if(z<-1.55||z>1.74)distance=Math.min(distance,Math.abs(x-1.1));
      let shade=.91-.43*Math.exp(-Math.max(0,distance)*4.3);
      for(const [px,pz,w,d] of feet){
        const gap=Math.hypot(Math.max(0,Math.abs(x-px)-w),Math.max(0,Math.abs(z-pz)-d));
        shade*=1-.51*Math.exp(-gap*5.4);
      }
      return shade;
    };
  }
  soft('#193f42',[0,-.22,0],[10.52,.2,7.51]);
  soft('#985734',[0,-.07,0],[10.37,.25,7.4]);
  block(oak,[0,-.055,3.696],[9.62,.032,.016]);
  flat('wood',[-2,.072,0],[6.2,7.3],[1.65,2.85],oak,36,42,floorLight(-2));
  flat('vinyl',[3.1,.072,0],[4,7.3],[1.6,2.92],'#a6c6bb',24,42,floorLight(3.1));
  flat('rug',[-1.8,.086,3.08],[2.06,1.02],[1,1],teal);
  fixedShadows([
    ...(visit2?[[-1.8,1.295,.72,2.1,1.1],[3.2,1.135,-1.65,2.1,1.1],[3.2,.405,-1.65,2.1,1.1]]:[]),
    ...feet.map(([x,z,w,d])=>[x,.092,z,w*2.8,d*3.5]),
    [.15,-.335,.12,15.2,10.8],[-3.31,1.253,.68,.79,.71],
    [-3.665,1.253,1.125,.556,.512],[-.447,1.253,.38,.532,.51],
    [4.264,1.023,2.375,.667,.659],[2.92,1.023,2.395,.96,.798],
    [3.533,1.023,2.4,.774,.62]
  ]);

  // Cream walls with painted beadboard, cornice, toe rail and a real opening.
  function wall(x,z,length,height,yaw=0) {
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const at=(y,d)=>[x+sin*d,y,z+cos*d];
    const beam=(colour,y,d,w,h,depth)=>{
      const piece=soft(colour,at(y,d),[w,h,depth]);piece.rotation.y=yaw;
    };
    beam(pale,height/2,0,length,height,.18);
    beam(ink,height-.01,0,length+.045,.12,.23);
    beam('#398778',height+.05,0,length+.035,.045,.228);
    const strip=Math.min(.84,height-.17);
    const wash=(x,y,u,v)=>.61+.39*Math.min(1,2*v)+.1*Math.sin(Math.PI*u);
    if(height>1.1){
      const h=height-strip-.07;
      panel('plaster',at(strip+h/2,.092),[length-.04,h],[length/2.8,1],pale,10,5,wash).rotation.y=yaw;
    }
    panel('wainscot',at(strip/2+.04,.098),[length-.035,strip],[length/2.45,1],teal,9,4,wash).rotation.y=yaw;
    beam(wood,strip+.065,.107,length,.072,.09);
    beam(ink,.135,.109,length,.126,.094);
  }
  wall(0,-3.55,10.23,3.26);
  wall(-5.05,.015,7.12,2.44,Math.PI/2);
  wall(1.1,-2.55,1.9,2.61,Math.PI/2);
  wall(1.1,2.62,1.66,1.16,Math.PI/2);
  // The exposed cut ends read as dark teal joinery.
  for(const [x,z,h] of [[-5.05,3.53,2.45],[1.1,3.43,1.21],[1.1,-1.61,2.65],[1.1,1.8,2.65]]){
    soft(ink,[x,h/2,z],[.22,h,.17]);
    block('#458f7c',[x,h/2,z+.088],[.1,h-.14,.016]);
    soft(wood,[x,.17,z],[.24,.2,.19]);
  }
  soft(ink,[1.1,2.61,.095],[.215,.135,3.6]);
  block('#599885',[1.1,2.683,.095],[.216,.032,3.53]);
  block('#d6924b',[1.1,.084,.095],[.1,.022,3.22]);

  // A view to the harbour, with a patch of light for each window pane.
  soft('#774634',[-3.51,2.07,-3.395],[2.63,1.72,.16]);
  art.print(fixed,'harbour',[-3.51,2.07,-3.307],[2.45,1.53],'#a1d8df','sky');
  for(const x of [-4.74,-3.92,-3.1,-2.28])block(ink,[x,2.07,-3.26],[.052,1.61,.09]);
  for(const y of [1.29,2.19,2.84])block(ink,[-3.51,y,-3.26],[2.5,.048,.09]);
  soft(oak,[-3.51,1.265,-3.22],[2.72,.105,.42]);
  const shafts=new T.PlaneGeometry(.77,1.04);
  const sunlight=new T.MeshBasicMaterial({color:linear('#ffbf5d'),transparent:true,
    opacity:.29,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const rays=new T.InstancedMesh(shafts,sunlight,6);
  for(let i=0;i<6;i++){
    const row=Math.floor(i/3),matrix=new T.Matrix4().makeRotationX(-Math.PI/2);
    matrix.elements[4]=-.52;
    matrix.setPosition(-3.74+i%3*.826+row*.59,.078,-1.88+row*1.15);
    rays.setMatrixAt(i,matrix);
  }
  fixed.add(rays);
  function frame(id,x,y,w,h){
    soft(ink,[x,y,-3.396],[w+.087,h+.086,.127]);
    art.print(fixed,id,[x,y,-3.326],[w,h],pale,'paint');
  }
  frame('sign',-.93,2.38,2.38,.91);
  frame('poster-heart',-.79,1.418,.52,.688);
  frame('poster-hands',-.144,1.418,.52,.688);
  post(ink,[.625,2.431,-3.39],[.312,.13,.312]).rotation.x=Math.PI/2;
  art.print(fixed,'clock',[.625,2.431,-3.316],[],pale,'paint',new T.CircleGeometry(.3,32));
  // Flush fittings sit along the cut ceiling line, clear of the work area.
  repeat([[-3.53,3.178,-3.26],[.471,3.178,-3.26],[3.26,3.178,-3.26]],g=>{
    soft(ink,[0,0,0],[.79,.1,.39],g);
    soft('#fff1be',[0,-.064,.024],[.685,.082,.36],g);
    for(const x of [-.29,.29])block(wood,[x,.06,-.13],[.047,.15,.052],g);
  });

  // Three linked waiting seats and the cooler share one strip of floor.
  repeat([[-4.37,0,-2.98],[-3.49,0,-2.98],[-2.61,0,-2.98]],g=>{
    soft('#195854',[0,.48,0],[.825,.15,.696],g);
    soft('#4eaa96',[0,.566,.015],[.79,.13,.66],g);
    soft('#236f68',[0,.875,-.306],[.808,.696,.167],g).rotation.x=-.125;
    soft('#46998a',[0,.888,-.225],[.715,.588,.088],g).rotation.x=-.125;
    for(const x of [-.36,.36]){
      block(wood,[x,.298,.22],[.075,.45,.089],g);
      block(wood,[x,.298,-.22],[.075,.45,.089],g);
    }
    soft(oak,[-.418,.743,.017],[.071,.084,.644],g);
    block(wood,[-.418,.617,.246],[.058,.248,.073],g);
  });
  soft(wood,[-3.49,.369,-2.96],[2.69,.11,.49]);
  soft(oak,[-2.186,.743,-2.96],[.071,.084,.644]);
  soft('#e1e6d9',[-1.57,.615,-3.01],[.57,1.058,.53]);
  soft('#34535a',[-1.57,.776,-2.73],[.42,.399,.043]);
  soft('#e3f2e6',[-1.57,.584,-2.671],[.445,.054,.18]);
  for(const side of [-1,1])block(side>0?'#3699bb':'#d56336',[-1.57+side*.107,.895,-2.681],[.091,.103,.086]);
  post(ink,[-1.57,1.151,-3.01],[.24,.083,.24]);
  post('#77c3d2',[-1.57,1.483,-3.01],[.223,.484,.223]);
  orb('#8cd4db',[-1.57,1.706,-3.01],[.222,.089,.222]);
  for(const y of [1.29,1.629])post('#559aa7',[-1.57,y,-3.01],[.24,.047,.24]);
  // Bentwood coat stand with a folded amber scarf.
  post(wood,[.517,1.037,-2.979],[.051,1.92,.051]);
  post(ink,[.517,.136,-2.979],[.271,.1,.271]);
  for(const side of [-1,1]){
    post(wood,[.513+side*.116,1.756,-2.977],[.037,.365,.037]).rotation.z=-side*.82;
    orb(oak,[.517+side*.242,1.876,-2.977],[.069,.07,.069]);
  }
  soft('#dc622b',[.373,1.411,-2.923],[.134,.801,.095]).rotation.z=-.053;
  for(const y of [1.086,1.161])block('#ffcf69',[.356,y,-2.869],[.13,.039,.024]);

  // Desk, telephone, bookings clipboard, hot drink and Theo's swivel chair.
  soft('#79472e',[-2,1.117,.65],[3.86,.15,1.62]);
  soft(oak,[-2,1.193,.65],[3.87,.109,1.64]);
  flat('wood',[-2,1.249,.65],[3.756,1.525],[.86,.448],oak);
  soft(teal,[-2,.6,1.239],[3.67,.991,.18]);
  panel('wainscot',[-2,.618,1.333],[3.53,.919],[1.69,1],teal,12,3,(x,y,u,v)=>.67+.3*v);
  for(const y of [.174,1.036])soft(wood,[-2,y,1.328],[3.687,.107,.103]);
  for(const x of [-3.766,-.235]){
    soft(teal,[x,.59,.621],[.15,1.011,1.32]);
    soft(oak,[x,.607,1.331],[.125,.958,.116]);
  }
  soft('#206c66',[-3.05,.647,-.15],[.75,.15,.65]);
  soft('#265e59',[-3.38,1.052,-.15],[.139,.746,.696]);
  post(ink,[-3.05,.31,-.15],[.08,.55,.08]);post(ink,[-3.05,.151,-.15],[.345,.076,.345]);
  soft(ink,[-3.304,1.316,.676],[.462,.126,.484]);
  soft('#274a48',[-3.304,1.414,.547],[.527,.091,.137]);
  for(const x of [-3.497,-3.111])soft(ink,[x,1.403,.565],[.148,.157,.186]);
  for(let i=0;i<9;i++)block('#c9d6b9',[-3.39+i%3*.086,1.386,.703+Math.floor(i/3)*.065],[.06,.017,.042]);
  soft('#814529',[-.473,1.268,1.02],[.44,.035,.577]);
  block(pale,[-.473,1.291,1.02],[.397,.013,.518]);
  block(ink,[-.473,1.311,.795],[.186,.031,.082]);
  for(let i=0;i<5;i++)block('#84aeb0',[-.48,1.304,.882+i*.076],[.281,.012,.014]);
  block('#e97527',[-.28,1.312,1.057],[.025,.025,.391]).rotation.y=-.13;
  post('#e06a32',[-.445,1.376,.379],[.14,.252,.14]);
  post(pale,[-.445,1.501,.379],[.143,.028,.143]);
  post('#512f24',[-.445,1.516,.379],[.115,.012,.115]);
  const handle=new T.Mesh(new T.TorusGeometry(.088,.026,5,12),mat('#e06a32'));
  handle.position.set(-.322,1.399,.379);fixed.add(handle);

  // Broad, creased leaf blades in three colours, with distinct silhouettes.
  function plant(x,y,z,s) {
    const g=new T.Group();fixed.add(g);g.position.set(x,y,z);g.scale.setScalar(s);
    post('#dd8746',[0,.321,0],[.302,.514,.302],g);
    post('#ffcb81',[0,.552,0],[.339,.112,.339],g);
    post('#5b4533',[0,.613,0],[.296,.035,.296],g);
    post('#ac592d',[0,.097,0],[.332,.065,.332],g);
    for(let i=0;i<11;i++){
      const a=i*2.4,h=.94+i%4*.142;
      const stem=new T.Group();stem.rotation.y=a;g.add(stem);
      post('#537137',[.103,(h+.553)/2,0],[.017,h-.466,.017],stem).rotation.z=-.41;
      const leaf=orb(['#387752','#679845','#95b644'][i%3],[.295,h,0],[.173,.39,.067],stem);
      leaf.rotation.z=-.73-(i%3)*.29;leaf.rotation.x=.26;
    }
  }
  plant(-4.25,.075,2.65,1);plant(-3.665,1.235,1.125,.443);
  plant(4.264,1.034,2.375,.61);

  // Equipment rack with spare passive patch points and a wall cable tray.
  for(const x of [1.992,4.554]){
    for(const z of [-2.244,-1.318])soft('#405a60',[x,1.124,z],[.094,2.105,.091]);
    for(const y of [.294,1.024,1.937])block(ink,[x,y,-1.789],[.105,.148,1.023]);
    block('#617378',[x,1.942,-2.826],[.099,.107,1.282]);
  }
  for(const y of [.309,1.045,1.952]){
    soft(wood,[3.28,y,-1.8],[2.709,.096,1.093]);
    block(oak,[3.28,y+.029,-1.251],[2.682,.037,.026]);
  }
  soft('#28414a',[3.275,2.129,-1.603],[2.494,.246,.464]);
  repeat(Array.from({length:12},(_,i)=>[2.24+i*.187,2.13,-1.362]),g=>{
    block('#adc0ae',[0,0,0],[.143,.142,.021],g);
    block('#152e32',[0,0,.016],[.102,.093,.024],g);
    block('#deb267',[0,.032,.031],[.079,.015,.009],g);
  });
  for(const y of [2.526,2.826])block('#48555a',[3.12,y,-3.301],[3.24,.058,.16]);
  for(let i=0;i<3;i++){
    const y=2.579+i*.091;
    const path=new T.CatmullRomCurve3([new T.Vector3(1.54,y,-3.246),new T.Vector3(4.355,y,-3.246),
      new T.Vector3(4.615+i*.07,y-.121,-3.246),new T.Vector3(4.61+i*.07,1.206,-3.246)]);
    fixed.add(new T.Mesh(new T.TubeGeometry(path,22,.039,6,false),mat(['#e07a3a','#f2b65c',teal][i])));
  }
  repeat([1.62,2.329,3.038,3.747,4.456].map(x=>[x,2.676,-3.162]),g=>{
    soft('#455455',[0,0,0],[.106,.433,.052],g);
    for(const y of [-.151,.151])block('#eac888',[0,y,.032],[.045,.037,.018],g);
  });
  // Short open shelving along the front cut. Archive cartons have paper
  // labels and folded tape, with no names or records on them.
  soft('#1b544f',[3.5,.551,2.125],[2.25,.936,.201]);
  for(const x of [2.433,4.567])soft(teal,[x,.555,2.405],[.126,.936,.779]);
  for(const y of [.181,.961])soft(wood,[3.5,y,2.399],[2.301,.114,.864]);
  const cartons=[[2.843,.236,2.434],[3.51,.236,2.434],[4.173,.236,2.434],[2.917,1.019,2.383]];
  repeat(cartons,g=>{
    soft('#cb8c53',[0,.278,0],[.604,.551,.527],g);
    block('#f2bf77',[0,.554,0],[.132,.017,.532],g);
    block('#edbc7b',[0,.489,.266],[.133,.139,.012],g);
    block(pale,[0,.254,.269],[.354,.177,.02],g);
  });
  // One small atlas keeps the four decorative stock labels in one draw.
  const labels=document.createElement('canvas');labels.width=256;labels.height=384;
  const label=labels.getContext('2d'),vertices=[],coords=[];
  label.fillStyle='#fff2ce';label.fillRect(0,0,256,384);
  label.fillStyle=ink;label.font='bold 56px system-ui';label.textAlign='center';
  cartons.forEach(([x,y,z],i)=>{
    label.fillText(['PATCH','TOOLS','PARTS','SPARE'][i],128,96*i+68);
    for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      vertices.push(x+(u-.5)*.337,y+.254+(v-.5)*.131,z+.281);
      coords.push(u,1-(1+i-v)/4);
    }
  });
  const tags=new T.BufferGeometry(),stock=new T.CanvasTexture(labels);
  stock.encoding=T.sRGBEncoding;
  tags.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  tags.setAttribute('uv',new T.Float32BufferAttribute(coords,2));tags.computeVertexNormals();
  fixed.add(new T.Mesh(tags,new T.MeshStandardMaterial({map:stock,roughness:.92,envMapIntensity:.11})));
  for(let i=0;i<3;i++){
    const h=.361+.09*i;
    soft([ink,'#cd5c2c','#e3ad57'][i],[3.394+i*.146,1.026+h/2,2.4],[.126,h,.381]);
    block(pale,[3.394+i*.146,1.197,2.595],[.084,.113,.015]);
  }
  outlets.forEach(p=>{
    soft(ink,p.toArray(),[.516,.751,.131]);
    soft('#fffdf7',[p.x,p.y,p.z+.034],[.478,.697,.127]);
    for(const dy of [-.166,.166]){
      soft('#cdd5cb',[p.x,p.y+dy,p.z+.105],[.304,.254,.036]);
      for(const dx of [-.066,.066])block(ink,[p.x+dx,p.y+dy+.021,p.z+.13],[.037,.094,.022]);
      block(ink,[p.x,p.y+dy-.058,p.z+.13],[.045,.039,.022]);
    }
  });
  if(visit2){
    furnishWing(fixed,{block,soft,post,orb,art,flat,panel,fixedShadows,mat});
    batchPanels(fixed);
  }
  batchPaint(fixed,paint);
}
