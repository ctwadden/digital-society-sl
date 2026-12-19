// A fixed cutaway. One retained renderer and one batch for the fitted workshop.
// All job boards have native HTML equivalents outside the 3D view.
(() => {
  'use strict';
  let canvas,observer,draw;
  function mount(host){
    if(canvas){host.append(canvas);observer.observe(host);draw();return;}
    const el=document.createElement('canvas');
    const context=globalThis.THREE&&globalThis.JK3D&&(el.getContext('webgl2',{antialias:true})||el.getContext('webgl',{antialias:true}));
    if(!context)return;
    const T=THREE,K=JK3D,p=K.palette;
    const low=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2;
    const r=K.setup(new T.WebGLRenderer({canvas:el,context}),{maxRatio:low?1:1.5,shadows:!low});
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-6.2,6.2,3,-3,.1,90);
    camera.position.set(3.5,8.7,25);camera.lookAt(0,1.95,.25);
    K.backdrop(scene,'morning');
    K.lights(scene,{key:1.22,fill:1.08,span:8.5,shadowSize:1024,from:[-5,12,7],shadows:!low});
    const b=K.batch(),box=b.box,tube=b.tube,rock=b.rock;
    const wood='#804b31',light='#ffda8a',green='#377d74',dark='#1e3940',cream='#ffecc3',iron='#94a8ad',red='#de5131',wall='#e8b980';
    const disc=(c,x,y,z,rad,d=.06)=>tube(c,x,y,z,rad,rad,d,16,Math.PI/2);
    const block=(c,sz,at,rad=.15)=>scene.add(K.block(c,sz,at,{radius:rad}));
    // Wide plank floor with offset joints. Lower wall and ceiling braces.
    for(let j=0;j<12;j++)for(let i=-3;i<=3;i++)
      box([p.honey,'#cb9154','#e9b471'][(i+j+3)%3],i*3+(j%2)*1.5,-.09,j*.62-2.2,2.98,.16,.608);
    box(wall,0,2.9,-2.32,18,6,.22);
    for(let i=-14;i<=14;i++)box(i%2?green:'#41887b',i*.55,.72,-2.15,.535,1.5,.1);
    for(const y of [.08,1.49,4.62,4.99])box(wood,0,y,-2.03,16,.16,.24);
    for(const x of [-6.1,-2.65,2.55,6.05])box(wood,x,2.5,-2,.19,5,.24);
    // Harbour window, island, lighthouse and sailboat.
    box('#93dbe2',-4.36,3.07,-2.14,3.18,2.82,.12);
    box(p.sea,-4.36,1.97,-2.03,3.16,.97,.1);
    for(const x of [-5.47,-3.72])for(let i=-1;i<=1;i++)rock(p.paper,x+i*.19,3.81,-2,.23,.09+(i===0?.07:0),.04);
    rock('#488473',-5.05,2.4,-1.91,1,.28,.09);
    for(let j=0;j<4;j++)tube(j===2?red:p.paper,-5.14,2.63+j*.19,-1.83,.16-.015*j,.18-.015*j,.2,8);
    tube(red,-5.14,3.38,-1.83,.015,.24,.23);
    box(p.gold,-5.14,3.22,-1.64,.1,.12,.02);
    box(p.navy,-3.56,2.09,-1.88,.73,.14,.06);
    box(wood,-3.59,2.43,-1.89,.038,.7,.032);
    for(let j=0;j<6;j++)box(cream,-3.54+.026*j,2.71-j*.088,-1.84,.05+.052*j,.09,.025);
    for(const x of [-5.98,-4.22,-2.79])box(wood,x,3,-1.63,.1,2.94,.15);
    for(const y of [1.55,4.45])box(wood,-4.37,y,-1.64,3.37,.13,.24);
    // Pegboard dotted with sockets, pliers, spanners, spare tyres and cable.
    box(wood,-.08,3.03,-2,4.86,2.64,.2);
    box('#b97b46',-.08,3.03,-1.865,4.64,2.42,.12);
    for(let j=0;j<9;j++)for(let i=0;i<18;i++)box('#844528',-2.21+i*.25,2.02+j*.25,-1.79,.045,.045,.03);
    for(const x of [-1.83,-1.38,-.93]){
      box(iron,x,3.39,-1.69,.098,.78,.105,0,0,.09);
      box(x===-1.83?green:red,x+.045,2.84,-1.64,.16,.57,.16,0,0,.09);
      disc(iron,x-.03,3.76,-1.68,.19,.13);disc('#a56539',x-.03,3.84,-1.6,.11);
    }
    for(const x of [.02,.72,1.42]){
      disc(dark,x,3.53,-1.64,.32,.24);disc(iron,x,3.53,-1.5,.18);disc(p.gold,x,3.53,-1.45,.094);
    }
    box(wood,.82,2.34,-1.56,2.33,.12,.62);
    for(let i=0;i<4;i++){
      const x=i*.54;
      box([green,p.navy,p.brick,p.gold][i],x,2.62,-1.54,.48,.39,.43);
      box(cream,x,2.62,-1.317,.25,.12,.02);
    }
    // Four job sheets clipped above the tool chest.
    box(wood,4.29,3.08,-1.99,3.11,2.35,.17);
    box('#256458',4.29,3.08,-1.875,2.91,2.16,.09);
    for(let i=0;i<4;i++){
      const x=3.63+i%2*1.32,y=3.56-Math.floor(i/2)*.98;
      box(cream,x,y,-1.78,1.03,.8,.045,0,0,(i-1.5)*.042);
      box([p.teal,p.orange,p.glass,p.plum][i],x-.25,y,-1.74,.31,.38,.03);
      for(let n=0;n<3;n++)box(wood,x+.18,y+.15-n*.16,-1.74,.34,.04,.02);
      disc(p.brick,x,y+.33,-1.71,.062);
    }
    function chest(x,z,w,c){
      box(wood,x,.69,z,w,1.31,1.19);
      for(let i=0;i<3;i++){
        box(c,x,.31+i*.403,z+.604,w-.15,.354,.09);
        box(iron,x,.35+i*.403,z+.68,.7,.06,.095);
      }
      box(p.honey,x,1.43,z,w+.16,.16,1.31);
    }
    function pot(x,y,z,s){
      tube(p.brick,x,y+.31*s,z,.4*s,.29*s,.6*s);
      tube(p.orange,x,y+.59*s,z,.425*s,.425*s,.12*s);
      for(let n=0;n<9;n++){
        const a=n*2.4;
        rock([p.pine,'#639c46','#91b557'][n%3],x+.21*s*Math.cos(a),y+(1+n%3*.12)*s,z+.21*s*Math.sin(a),.15*s,.51*s,.16*s,a,.37,n%2?.4:-.4);
      }
    }
    chest(-4.69,-.52,2.72,green);pot(-5.47,1.5,-.5,.84);
    chest(4.46,-.63,3.13,'#bb4c32');pot(5.55,1.51,-.7,.72);
    for(let i=0;i<4;i++){
      const x=-4.65+i*.21,h=.64+i%3*.12;
      box([p.navy,p.brick,p.gold,p.teal][i],x,1.5+h/2,-.45,.19,h,.54);
      box(p.paper,x,1.68,-.17,.115,.043,.02);
    }
    // Bench, lower shelf, parts trays and a blueprint.
    for(const x of [-2.26,1.85])for(const z of [.17,1.71])box(wood,x,.71,z,.19,1.42,.19);
    box(p.wood,-.2,.28,.95,4.4,.14,1.71);
    for(let i=0;i<3;i++){
      const x=-1.54+i*1.34;
      box([p.teal,p.navy,p.brick][i],x,.62,.98,1.13,.54,1.23);
      box(p.ivory,x,.64,1.61,.43,.18,.029);
    }
    block(wood,[5.04,.24,2.15],[-.2,1.34,.94],.06);
    block('#f2bf72',[5.13,.14,2.19],[-.2,1.5,.94],.06);
    box('#36778b',-.41,1.582,1,2.4,.022,1.65);
    for(let n=0;n<10;n++)box('#8cc9d4',-1.51+.24*n,1.599,1,.011,.012,1.62);
    // Golden parcel rover with scanner, bright eyes and rubber tyres.
    const rx=-.54,rz=1.06;
    block(p.gold,[1.93,.93,1.16],[rx,2.26,rz],.21);
    block(dark,[1.57,.55,.12],[rx,2.34,rz+.578],.27);
    block(p.orange,[1.8,.17,1.17],[rx,2.8,rz],.22);
    tube(dark,rx,2.99,rz,.32,.32,.22,14);tube(p.sea,rx,3.113,rz,.28,.28,.046,14);
    for(const sign of [-1,1]){
      block('#aefff2',[.16,.27,.075],[rx+sign*.365,2.36,rz+.65],.4);
      const x=rx+.68*sign;
      disc(dark,x,1.87,rz+.505,.31,.37);disc(iron,x,1.87,rz+.704,.19);disc(p.teal,x,1.87,rz+.75,.1);
      disc(dark,x,1.87,rz-.44,.3,.29);
    }
    box(cream,rx,2.13,rz+.652,.23,.035,.024);
    // Articulated arm, shoulder, elbow and an open gripper.
    const joint=(x,y)=>{disc(p.orange,x,y,-.18,.27,.43);disc(dark,x,y,.055,.19);disc(iron,x,y,.105,.095);};
    tube(dark,3.64,1.65,-.2,.41,.54,.29,12);
    box(p.gold,3.91,2.31,-.2,.41,1.27,.38,0,0,-.43);
    box(p.gold,3.55,3.04,-.2,1.31,.35,.38,0,0,-.32);
    joint(3.65,1.77);joint(4.17,2.83);joint(2.94,3.24);
    box(dark,2.69,3.11,-.2,.59,.13,.21,0,0,.61);
    for(const sign of [-1,1])box(iron,2.42+sign*.13,2.78,-.2,.098,.41,.17,0,0,-.21*sign);
    // Pencil pot, work light, parcel, stool and overhead enamel shades.
    tube(green,-2.25,1.83,1.29,.21,.18,.52);
    for(let n=0;n<5;n++)box(n%2?p.gold:red,-2.4+n*.07,2.18,1.29,.047,.52+n%3*.1,.05,0,0,(2-n)*.14);
    box('#c08346',1.22,1.96,.91,1.05,.77,.97);
    box(cream,1.22,2.355,.91,.23,.025,.98);box(cream,1.22,2.17,1.401,.23,.36,.026);
    box(p.paper,1.47,1.89,1.402,.32,.2,.028);
    for(const x of [-4.05,1.96]){
      tube(dark,x,4.99,.08,.04,.04,1.69);
      tube(green,x,4.27,.08,.14,.53,.37,16);
      tube(p.gold,x,4.07,.08,.54,.54,.06,16);rock(light,x,4,.08,.18,.16,.18);
    }
    for(const s of [-1,1])box(wood,3.52+s*.29,.46,1.72,.11,.92,.13,0,0,s*.17);
    tube(p.teal,3.52,.97,1.72,.56,.53,.17,14);
    const tech=K.figure('techCurls',{scale:1.32});
    tech.rotation.y=.49;tech.position.set(-3.55,0,1.69);scene.add(tech);
    scene.add(b.mesh());
    const quality=K.quality(r);
    canvas=el;host.append(el);
    el.setAttribute('aria-hidden','true');
    draw=()=>{
      if(!el.isConnected||!el.clientWidth||context.isContextLost())return;
      const w=el.clientWidth,h=el.clientHeight,start=performance.now();
      camera.left=-3*w/h;camera.right=3*w/h;camera.updateProjectionMatrix();
      r.setSize(w,h,false);r.render(scene,camera);
      el.dataset.triangles=r.info.render.triangles;el.dataset.calls=r.info.render.calls;
      el.dataset.frames=1+Number(el.dataset.frames||0);
      el.parentElement.classList.add('rendered');
      quality.sample(performance.now()-start);
    };
    el.addEventListener('webglcontextlost',e=>{e.preventDefault();el.parentElement?.classList.remove('rendered');});
    el.addEventListener('webglcontextrestored',()=>{K.shadowsDirty(r);draw();});
    observer=new ResizeObserver(draw);observer.observe(host);draw();
  }
  Works.workshop={mount,leave(){observer?.disconnect();}};
})();
