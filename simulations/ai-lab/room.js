// One fixed camera, one batch of scenery. The five HTML buttons also cover
// their matching doors. Keep the renderer alive across visits to the hub.
(() => {
  'use strict';
  let canvas, observer;
  function mountRoom(host) {
    if (canvas) { host.prepend(canvas); observer.observe(host); return; }
    const element=document.createElement('canvas');
    element.setAttribute('aria-hidden','true');
    const context=element.getContext('webgl2',{antialias:true, preserveDrawingBuffer:true}) ||
      element.getContext('webgl',{antialias:true,preserveDrawingBuffer:true});
    if(!context) {
      host.insertAdjacentHTML('afterbegin','<div class="flat-room" aria-hidden="true">'+
        ['learn','lab','case','game','show'].map(name=>'<div>'+JKIcons.badge(name)+'</div>').join('')+'</div>');
      return;
    }
    canvas=element;
    host.prepend(canvas);
    const T=THREE, kit=JK3D, p=kit.palette;
    const low=(navigator.hardwareConcurrency||8)<=4 || (navigator.deviceMemory||8)<=2;
    const renderer=kit.setup(new T.WebGLRenderer({canvas,context}),{maxRatio:low?1:1.5,shadows:!low});
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,3,-3,.1,90);
    camera.position.set(0,9.4,22); camera.lookAt(0,1.35,0);
    kit.backdrop(scene,'morning');
    kit.lights(scene,{span:12,shadowSize:1024,key:1.18,fill:.94,from:[-7,14,9],shadows:!low});
    const b=kit.batch(), box=b.box, tube=b.tube, rock=b.rock;
    const trim='#613e32',wall='#f9d7a2',shelf='#b07143',mint='#b9ddc3', light='#ffe6a3';
    const doorPaint=['#277b76','#bc593b','#507bad','#7c5284','#579055'];
    // Warm timber floor, wainscot, exposed beams and brass cable rail.
    box(trim,0,-.22,1.5,22,.3,8);
    for(let i=0;i<9;i++) for(let j=-3;j<=3;j++)
      box([p.honey,'#e9b675','#e2aa65'][(i+j+6)%3],j*3.6+(i%2)*1.8,-.08,-1.4+i*.81,3.58,.15,.795);
    box(wall,0,2.75,-1.68,22,5.7,.3);
    box('#80ad98',0,.71,-1.46,22,1.43,.24);
    for(let i=-24;i<=24;i++) box('#60927f',.45*i,.72,-1.31,.035,1.4,.04);
    for(const y of [.12,1.42,4.05,4.6]) box(y>4?trim:p.wood,0,y,-1.34,22,.14,.32);
    box(p.gold,0,3.84,-1.24,21,.055,.08);
    function plant(x,y,z,s) {
      tube(p.brick,x,y+.29*s,z,.42*s,.31*s,.57*s,9);
      tube(p.orange,x,y+.54*s,z,.46*s,.45*s,.14*s,9);
      tube(trim,x,y+.62*s,z,.37*s,.37*s,.04*s);
      for(let j=0;j<9;j++){
        const a=j*Math.PI*2/9;
        rock([p.pine,'#4e9957','#97b547'][j%3],x+Math.sin(a)*.25*s,y+(1.03+(j%3)*.16)*s,z+Math.cos(a)*.23*s,.17*s,(.45+j%3*.12)*s,.19*s,a,.5);
      }
    }
    function books(x,y,z,count) {
      for(let j=0;j<count;j++) {
        const h=.43+(j*7%4)*.07;
        box([p.brick,p.teal,p.navy,p.gold,p.plum,p.glass][j%6],x+j*.16,y+h/2,z,.145,h,.34);
        box(p.ivory,x+j*.16,y+h*.77,z+.174,.115,.035,.02);
      }
    }
    function lamp(x) {
      tube(trim,x,4.26,-.22,.027,.027,1);
      tube(p.pine,x,3.72,-.22,.14,.4,.33,12);
      tube(p.gold,x,3.55,-.22,.41,.41,.055,12);
      rock(light,x,3.51,-.22,.16,.14,.16);
    }
    function workbench(x) {
      for(const dx of [-.79,.79]) for(const dz of [-.32,.32]) box(trim,x+dx,.48,1.2+dz,.105,.96,.105);
      box(p.wood,x,.94,1.2,1.9,.16,1);
      box(p.sandstone,x,1.035,1.2,1.96,.08,1.03);
      box(p.navy,x,1.26,1,.12,.38,.12);
      box(p.ink,x,1.66,1,1.15,.78,.14);
      box(p.glass,x,1.67,1.08,1.02,.64,.04);
      for(let j=0;j<5;j++) box(j%2?p.teal:p.paper,x-.37+j*.18,1.46+.04*j,1.11,.1,.11+.08*j,.025);
      box(p.ivory,x,1.11,1.51,.79,.07,.23);
      tube(p.brick,x+.73,1.24,1.35,.12,.11,.32);
      tube(trim,x+.73,1.41,1.35,.1,.1,.02);
    }
    for(let i=0;i<5;i++) {
      const x=(i-2)*4, paint=doorPaint[i];
      box(trim,x,1.69,-1.21,2.22,3.38,.38);
      box(p.honey,x,1.67,-.99,2.06,3.24,.14);
      box(paint,x,1.59,-.87,1.87,3.11,.17);
      box(trim,x,3.36,-1.04,2.37,.12,.56);
      box(p.sandstone,x,3.45,-1.04,2.44,.08,.62);
      box(p.ink,x,2.21,-.735,1.43,1.18,.12);
      box(p.glass,x,2.21,-.66,1.28,1.03,.06);
      for(const dx of [-.34,.34]) box('#c6eee6',x+dx,2.45,-.62,.55,.43,.035);
      box(trim,x,2.21,-.59,.06,1.07,.06);
      box(trim,x,2.21,-.59,1.36,.06,.06);
      box(p.wood,x,.67,-.756,1.42,.88,.07);
      box(paint,x,.67,-.705,1.32,.78,.07);
      tube(p.gold,x+.71,1.33,-.61,.095,.105,.22,10,Math.PI/2);
      box(p.wood,x,.035,.17,2.15,.07,1.11);
      box(paint,x,.079,.17,2,.04,.97);
      for(const dz of [-.36,.36]) box(p.ivory,x,.11,.17+dz,1.86,.016,.035);
      lamp(x);
    }
    for(const x of [-6,-2,2,6]) {
      box(p.wood,x,2.4,-1.3,.16,4.8,.21);
      if(Math.abs(x)===6) {
        box(trim,x,1.36,-.87,1.4,2.72,.58);
        for(let l=0;l<3;l++) {
          const y=.24+l*.83;
          box(shelf,x,y,-.78,1.5,.11,.79);
          books(x-.5,y+.07,-.56,7);
        }
        plant(x,2.72,-.72,.51);
        plant(x,.01,.83,.98);
      } else {
        box(trim,x,2.32,-1.08,1.43,1.51,.12);
        box(mint,x,2.32,-.99,1.3,1.4,.1);
        for(let n=0;n<4;n++) box([p.paper,p.gold,p.orange,p.paper][n],x-.29+n%2*.54,2.56-Math.floor(n/2)*.55,-.91,.4,.43,.035,0,0,.12-n*.09);
        workbench(x);
      }
    }
    for(const x of [-9.73,9.73]) { plant(x,0,.4,1.35); plant(x*.96,0,2.2,.73); }
    for(const x of [-6,0,6]){
      box(trim,x,.01,3.99,3.38,.59,1.14);
      box(p.sandstone,x,.36,3.99,3.52,.17,1.27);
      books(x-.42,.46,4,6);
      plant(x-1.1,.46,3.86,.48);
      tube(p.glass,x+1.14,.72,4,.16,.23,.55);
      tube(p.teal,x+1.14,1.05,4,.1,.1,.15);
    }
    scene.add(b.mesh());
    const mags=kit.figure('mags',{scale:.9});
    mags.position.set(3.23,.02,2.1); mags.rotation.y=-.46; scene.add(mags);
    const quality=kit.quality(renderer,()=>requestAnimationFrame(draw));
    function draw() {
      if(!canvas.isConnected || !canvas.clientWidth) return;
      const t=performance.now(), w=canvas.clientWidth,h=canvas.clientHeight;
      renderer.setSize(w,h,false);
      camera.top=10*h/w; camera.bottom=-camera.top; camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      canvas.dataset.triangles=renderer.info.render.triangles;
      canvas.dataset.calls=renderer.info.render.calls;
      quality.sample(performance.now()-t);
    }
    observer=new ResizeObserver(draw);
    observer.observe(host);
    canvas.addEventListener('webglcontextrestored',draw);
    draw();
  }
  Lab.mountRoom=host=>{observer?.disconnect();if(host)mountRoom(host);};
})();
