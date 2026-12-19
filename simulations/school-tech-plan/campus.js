import {graphics} from '../../connect-the-clinic/dist/city/graphics.js';
const T=globalThis.THREE;
const brick='#c95a3b',cream='#ffebbb',glass='#275366',pine='#15695b',slate='#315964',gold='#ffb02f',dark='#253d42',copper='#dd6730';
const colour=hex=>new T.Color(hex).convertSRGBToLinear();
// Merge tiny painted parts once. Shared dimensions are in illustrative model units.
function batch(){
  const vertices=[],colors=[],v=new T.Vector3(),m=new T.Matrix4(),e=new T.Euler();
  const box=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1),cone=new T.ConeGeometry(1,1,7),tube=new T.CylinderGeometry(1,1,1,16);
  function piece(shape,tint,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    m.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).scale(v.set(w,h,d)).setPosition(x,y,z);
    const c=colour(tint),p=shape.attributes.position,idx=shape.index;
    for(let i=0;i<(idx?.count??p.count);i++){
      v.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(m);
      vertices.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    const obj=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
    obj.castShadow=obj.receiveShadow=true;return obj;
  }
  return {box:(...a)=>piece(box,...a),rock:(...a)=>piece(rock,...a),cone:(...a)=>piece(cone,...a),tube:(...a)=>piece(tube,...a),finish};
}
function district(b){
  const {box,rock,cone,tube}=b;
  box('#b9966c',0,-.51,0,25,1,15);
  box('#ebd3a6',0,-.14,0,25.2,.25,15.2);
  box('#69777a',0,.025,5.62,25,.07,2.35);
  for(const z of [4.15,7])box('#edd5b1',0,.065,z,25,.14,.56);
  for(let x=-12;x<13;x+=1.55)box(cream,x,.067,5.72,.76,.02,.065);
  for(let z=4.58;z<6.9;z+=.31)box(cream,.55,.08,z,1.55,.025,.15);
  box('#f1cea1',0,.06,2.2,2.9,.13,4.3);
  box('#e7bf8c',0,.055,2.68,21,.12,.86);
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const x=(1.9+i*.46)*side;
      rock(i%3===0?'#7fa12e':'#418045',x,.3,1.38,.43,.42,.41);
      if(i%2)rock(i%3?gold:'#ef6331',x,.59,1.52,.18,.16,.14);
    }
    for(const x of [side*3.6,side*8.4]){
      for(let i=0;i<3;i++)box('#a35b35',x,.46,3.34+i*.12,1.53,.08,.1);
      for(const dx of [-.57,.57])box(dark,x+dx,.28,3.45,.1,.36,.37);
      box('#be6933',x,.72,3.17,1.53,.27,.1);
    }
    for(const x of [side*6.95,side*11.5]){
      tube(dark,x,1,3.8,.056,2,.056);box(cream,x,2.03,3.8,.27,.41,.27);cone(pine,x,2.36,3.8,.29,.28,.29);
    }
  }
  function tree(x,z,size,i){
    box('#825035',x,.86*size,z,.22*size,1.78*size,.23*size);
    if(i%4===0){
      for(let j=0;j<3;j++)cone(['#15574f','#217454','#368758'][j],x,(1.25+j*.65)*size,z,(.92-j*.18)*size,1.74*size,(.93-j*.18)*size);
    }else{
      const paint=['#e89c1e','#ed6727','#a5b639','#ffb023','#c74225','#4f9957'];
      for(let j=0;j<4;j++)rock(paint[i%6],x+Math.sin(j*2.1)*.49*size,(j===3?2.67:1.94)*size,z+Math.cos(j*2.1)*size*.45,.87*size,1.04*size,.87*size,j,j*.44);
    }
  }
  [-1,1].forEach((side,i)=>{
    for(let n=0;n<6;n++)tree(side*(n%2?10.9:11.59),-5.6+n*1.61,1+(n%3)*.14,n+i);
    tree(side*7.82,1.37,1.12,1+2*i);tree(side*9.64,2.81,.84,4);
    tree(side*11.4,7,.9,2+i);tree(side*8.83,-4.35,1.21,4+i);
  });
  for(let n=0;n<10;n++)tree(-9.5+n*2,-6.38,.85+(n%4)*.17,n);
  // School, slate roof courses and brick piers.
  function school(x,z,w,h,d){
    box(brick,x,h/2,z,w,h,d);
    for(const y of [.3,2.17,h-.1])box(cream,x,y,z,w+.15,.17,d+.16);
    for(const side of [-1,1]){
      box(slate,x,h+.59,z+side*d*.254,w+.45,.19,d*.63,side*.53);
      for(let i=1;i<=4;i++)box('#44737a',x,h+1.33-i*.287,z+side*i*.49,w+.5,.055,.11,side*.53);
      box(cream,x,h,z+side*(d/2+.26),w+.5,.17,.18);
      for(let j=0;j<3;j++)box(brick,x+side*(w/2-.05),h+.22+j*.35,z,.12,.51,d-j*1.26-.65);
    }
    box('#223f48',x,h+1.32,z,w+.55,.17,.22);
  }
  school(0,-1.9,13.7,4.25,4.46);
  for(const side of [-1,1]){
    const x=side*5.7;
    box(brick,x,5.16,-2.41,.64,1.68,.64);box(cream,x,6,-2.41,.78,.17,.75);
    for(let j=0;j<3;j++){
      const xx=side*(2.4+j*1.76);
      box('#aa442b',xx+.82*side,2.11,.39,.21,4.16,.24);
      for(const y of [1.29,3.19]){
        box(cream,xx,y,.39,1.42,1.42,.16);
        box(glass,xx,y,.49,1.26,1.22,.09);
        box('#689eb0',xx,y+.37,.549,1.19,.32,.04);
        for(const offset of [-.21,.21])box(dark,xx+offset,y,.59,.068,1.22,.08);
        box(dark,xx,y+.18,.6,1.26,.077,.06);
        box(cream,xx,y-.72,.56,1.52,.13,.37);
      }
    }
    for(let j=0;j<3;j++)for(const y of [1.31,3.19]){
      box(cream,side*6.87,y,-.54-j*1.37,.12,1.35,.98);
      box(glass,side*6.95,y,-.54-j*1.37,.08,1.2,.82);
    }
  }
  for(let j=0;j<4;j++)box('#e1c39c',0,.16+j*.11,1.61-j*.26,3.19,.23+j*.12,.72);
  box(brick,0,2.51,-.34,3,5.02,2.67);
  for(const x of [-1.38,1.38])box(cream,x,2.48,1.04,.25,4.95,.29);
  box(cream,0,1.64,1.05,2.26,2.54,.28);box(glass,0,1.63,1.24,1.86,2.17,.14);
  for(const x of [-.45,.45])box('#e7a44b',x,1.98,1.32,.7,.88,.06);
  box(cream,0,2.92,1.27,2.68,.25,1.04);box(slate,0,3.09,1.27,2.91,.15,1.13);
  for(let j=-1;j<=1;j++)box(glass,j*.59,4.04,1.03,.47,1.21,.19);
  box(cream,0,5.05,-.34,3.21,.28,2.94);
  box(brick,0,5.94,-.48,2.25,1.87,2.21);
  for(const y of [5.23,6.88,7.58])box(cream,0,y,-.48,2.54,.19,2.55);
  box('#e8b477',0,7.25,-.48,1.92,.67,1.94);
  for(const x of [-.6,0,.6])box(glass,x,7.26,.51,.31,.5,.08);
  tube(dark,0,6,.69,.8,.17,.8,Math.PI/2);tube(cream,0,6,.8,.695,.091,.695,Math.PI/2);
  for(let j=0;j<12;j++)box(dark,.58*Math.sin(j*Math.PI/6),6+.58*Math.cos(j*Math.PI/6),.852,.055,.12,.05,0,0,-j*Math.PI/6);
  for(const a of [.8,-.98])box(dark,.22*Math.sin(a),6+.22*Math.cos(a),.9,.083,.53,.061,0,0,-a);
  cone(copper,0,8.33,-.48,1.81,1.56,1.81,0,.4);
  tube(dark,0,9.38,-.48,.041,1.4,.041);box(gold,.57,9.72,-.48,1.16,.48,.075,0,0,-.09);
  // Harbour details, including a lighthouse on the little breakwater.
  for(const [x,z] of [[-15,-5],[8,-12],[16,1],[-9,11],[1,-14]]){
    rock(cream,x,-.81,z,1.28,.4,.41);box(dark,x,.61,z,.044,2.86,.044);
    for(let k=0;k<8;k++)box(k===3?gold:cream,x+.51-k*.056,-.12+k*.26,z,.97-k*.113,.27,.051);
  }
  for(let i=0;i<10;i++)rock('#978b72',-12+Math.cos(i*1.7)*1.63,-.69,-11+Math.sin(i*1.7)*1.43,1.12,.94,1);
  for(let j=0;j<4;j++)tube(j%2?cream:brick,-12,.5+j*1.05,-11,.86-j*.085,1.06,.86-j*.085);
  tube(dark,-12,4.23,-11,.91,.22,.91);tube(gold,-12,4.81,-11,.5,.95,.5);cone(brick,-12,5.58,-11,.92,.83,.92);
}
function makeBus(){
  const b=batch(),{box,tube}=b;
  box(gold,0,.81,0,3.7,1.11,1.14);box(gold,-1.99,.6,0,.67,.65,1.14);
  box(cream,0,1.4,0,3.69,.11,1.18);box(glass,-1.86,1.07,0,.08,.48,1.01);
  for(const side of [-1,1]){
    for(let i=0;i<7;i++)box(glass,-1.51+i*.48,1.05,side*.58,.39,.49,.047);
    for(const y of [.49,.73])box(dark,0,y,side*.57,3.73,.076,.058);
    for(const x of [-1.36,1.17]){
      tube(dark,x,.37,side*.58,.342,.21,.342,Math.PI/2);
      tube(cream,x,.37,side*.7,.135,.04,.135,Math.PI/2);
    }
  }
  box(dark,-2.31,.46,0,.15,.16,1.22);return b.finish();
}
function crowd(){
  const b=batch();
  for(let i=0;i<9;i++){
    const x=[-2.47,-1.67,.98,1.79,2.47,5.56,6.05,-5.1,-5.78][i],z=[2.64,3.01,3.58,2.45,2.92,3.57,2.82,2.5,3.24][i];
    const shirt=[copper,slate,gold,pine,'#9a4a63'][i%5],skin=['#ae5e36','#f1b788','#8b462b'][i%3];
    for(const dx of [-.104,.104]){
      b.box(dark,x+dx,.29,z,.14,.4,.17);
      b.box(shirt,x+dx*2,.66,z,.117,.43,.18);
    }
    b.box(shirt,x,.66,z,.35,.5,.28);b.rock(skin,x,1.06,z,.267,.29,.25);
    b.rock(i===3?'#aeaaaa':'#523429',x,1.2,z-.034,.29,.2,.27);
    for(const dx of [-.094,.094])b.box(dark,x+dx,1.061,z+.218,.044,.057,.047);
  }
  return b.finish();
}
export function campus(host){
  const canvas=document.createElement('canvas'),opts={antialias:true,alpha:false};
  const context=T&&(canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts));
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,...opts});
  renderer.outputEncoding=T.sRGBEncoding;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-15,15,10,-10,.1,155);
  const sun=new T.DirectionalLight(0xffedcf,1.19);
  sun.position.set(-16,28,13);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:72});
  sun.shadow.normalBias=.027;sun.shadow.bias=-.00025;
  const b=batch();district(b);
  const bus=makeBus(),pupils=crowd();bus.position.set(-4,.061,5.08);
  scene.add(b.finish(),sun,new T.HemisphereLight(0xfff8eb,0xdcc4b5,.86),bus,pupils);
  camera.position.set(13,25,43);camera.lookAt(0,1.63,0);
  const quality=graphics(renderer,host,draw);
  function plane(name,w,d,y,paint,tiles){
    const material=new T.MeshLambertMaterial({color:colour(paint)});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),material);
    mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;scene.add(mesh);
    new T.TextureLoader().load('./art/'+name+'.webp',map=>{
      map.encoding=T.sRGBEncoding;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(tiles,tiles*d/w);
      material.map=map;material.needsUpdate=true;draw();
    });
  }
  plane('water',170,170,-.9,'#d8ffff',11);plane('grass',25,15,.015,'#c3f5bc',3);
  host.append(canvas);
  function draw(){
    if(!host.clientWidth||!host.clientHeight)return;
    renderer.info.reset();renderer.render(scene,camera);
    const {triangles,calls}=renderer.info.render;
    host.dataset.triangles=triangles;host.dataset.calls=calls;
    host.dataset.peakTriangles=Math.max(+host.dataset.peakTriangles||0,triangles);
    host.dataset.peakCalls=Math.max(+host.dataset.peakCalls||0,calls);
  }
  function fit(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const span=Math.max(28.7,18.7*w/h),rise=span*h/w;
    Object.assign(camera,{left:-span/2,right:span/2,top:rise/2,bottom:-rise/2});
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.shadowMap.needsUpdate=true;draw();
  }
  new ResizeObserver(fit).observe(host);fit();
  function pose(t,now){
    if(now)quality.tick(now);else quality.pause();
    bus.position.x=t<.16?10-14*Math.sin(t/.16*Math.PI/2):t>.82?-4-12*((t-.82)/.18)**2:-4;
    pupils.position.z=-Math.min(1,Math.max(0,Math.min((t-.13)*6,(.84-t)*6)))*.68;
    camera.zoom=1+.097*Math.sin(t*Math.PI);camera.updateProjectionMatrix();
    sun.intensity=1.19-.23*t;renderer.shadowMap.needsUpdate=true;draw();
  }
  return {quality,fit,pose};
}
