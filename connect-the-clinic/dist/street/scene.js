import {graphics} from '../city/graphics.js';
import {build} from './models.js';
import {relativeStep,advance,distance} from '../3d/walking.js';

// Adapt the clinic's visibility graph to the furniture in this room.
function floorPlan(blocks) {
  const inside=({x,z})=>Math.abs(x)<=5.11 && Math.abs(z)<=2.98 &&
    !blocks.some(([l,r,b,f])=>x>l && x<r && z>b && z<f);
  function clear(a,b) {
    return !blocks.some(([l,r,back,front])=>{
      let enter=0,exit=1;
      for(const [p,q,min,max] of [[a.x,b.x,l,r],[a.z,b.z,back,front]]){
        if(p===q){if(p<=min || p>=max)return false;continue;}
        const u=(min-p)/(q-p),v=(max-p)/(q-p);
        enter=Math.max(enter,Math.min(u,v));
        exit=Math.min(exit,Math.max(u,v));
      }
      return enter<exit-1e-8;
    });
  }
  const corners=blocks.flatMap(([l,r,b,f])=>[l,r].flatMap(x=>[b,f].map(z=>({x,z})))).filter(inside);
  function route(start,end) {
    if(!inside(end))return [];
    const nodes=[start,...corners,end],cost=[0],prev=[],seen=new Set();
    while(true){
      let i;
      nodes.forEach((_,k)=>{if(!seen.has(k) && cost[k]<(cost[i]??Infinity))i=k;});
      if(i===undefined)return [];
      if(i===nodes.length-1){
        const path=[];
        while(i){path.unshift(nodes[i]);i=prev[i];}
        return path;
      }
      seen.add(i);
      nodes.forEach((p,j)=>{
        const d=cost[i]+distance(nodes[i],p);
        if(d<(cost[j]??Infinity) && clear(nodes[i],p)){cost[j]=d;prev[j]=i;}
      });
    }
  }
  return {inside,route,clear};
}

export function createScene(host,state,points,open,reduced) {
  const start=performance.now(),T=globalThis.THREE;
  if(!T)throw Error('3D unavailable');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.info.autoReset=false;
  const quality=graphics(renderer,host,draw);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');host.append(canvas);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-7,7,5,-5,.1,60);
  camera.position.set(4.2,15,21);camera.lookAt(0,1.38,0);camera.updateMatrixWorld();
  scene.add(new T.HemisphereLight(0xfff5e1,0xd5dfde,.675));
  const sun=new T.DirectionalLight(0xffe6c3,.754);
  sun.position.set(4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.2,far:28});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00018;sun.shadow.normalBias=.021;
  scene.add(sun);
  const {player,stops,blocks,update}=build(scene,state,draw);
  const floor=floorPlan(blocks),keys=new Set(),yaw=Math.atan2(4.2,21);
  const pos=player.g.position,point=()=>({x:pos.x,z:pos.z});
  let path=[],target=null,near=null,frame=0,last=0,stride=0;
  const prompt=document.getElementById('prompt');
  const pins=stops.map(([x,y,z,px,pz],i)=>{
    const [id,name]=points[i];
    const b=document.createElement('button');b.className='pin';
    const label=state.id===4?['Hall','Router','Devices'][i]:name;
    b.innerHTML='<b>'+(i+1)+'</b> <span>'+label+'</span>';
    b.setAttribute('aria-label','Walk to '+name);host.append(b);
    const pin={id,b,name,world:new T.Vector3(x,y,z),at:{x:px,z:pz}};
    b.onclick=()=>go(pin.at,pin);
    return pin;
  });
  function draw() {
    renderer.info.reset();
    renderer.render(scene,camera);
    const {triangles,calls}=renderer.info.render, data=host.dataset;
    data.triangles=triangles;data.calls=calls;
    data.peakTriangles=Math.max(+data.peakTriangles||0,triangles);
    data.peakCalls=Math.max(+data.peakCalls||0,calls);
    if(!data.firstMs)data.firstMs=Math.round(performance.now()-start);
    data.position=pos.x.toFixed(2)+','+pos.z.toFixed(2);
    near=pins.filter(p=>distance(p.at,pos)<1.03).sort((a,b)=>distance(a.at,pos)-distance(b.at,pos))[0];
    prompt.textContent=near?'E · '+near.name:'';
    for(const p of pins)p.b.classList.toggle('near',near===p);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const v=Math.max(9.23,13.68*h/w),u=v*w/h;
    Object.assign(camera,{left:-u/2,right:u/2,top:v/2,bottom:-v/2});
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    for(const p of pins){
      const v=p.world.clone().project(camera);
      p.b.style.left=(1+v.x)*50+'%';p.b.style.top=(1-v.y)*50+'%';
    }
    draw();
  }
  function stop(){
    quality.pause();keys.clear();path=[];target=null;
    for(const limb of player.limbs)limb.rotation.x=0;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
  }
  function reset(){stop();pos.set(0,0,2.388);player.g.rotation.y=.247;draw();host.focus({preventScroll:true});}
  function move(p){
    const a=point();
    if(!floor.inside(p)||!floor.clear(a,p))return;
    player.g.rotation.y=Math.atan2(p.x-a.x,p.z-a.z);
    pos.set(p.x,0,p.z);stride+=distance(a,p)*5.4;
  }
  function tick(now){
    frame=0;
    quality.tick(now);
    const dt=Math.max(0,Math.min(.066,(now-last)/1000));last=now;
    const a=point(),dir=relativeStep(keys,yaw);
    if(keys.size){
      const x=a.x+dir.x*dt*3.5,z=a.z+dir.z*dt*3.5;
      move({x,z});
      if(!distance(a,pos)){move({x,z:a.z});move({x:pos.x,z});}
    }else if(path.length){
      move(reduced()?path[0]:advance(a,path[0],dt*4.42));
      if(distance(pos,path[0])<.00001)path.shift();
      else if(dt && !distance(a,pos)){stop();}
    }
    const active=keys.size||path.length;
    player.limbs.forEach((l,i)=>l.rotation.x=active && !reduced()?Math.sin(stride)*[.45,-.34,-.45,.34][i]:0);
    draw();
    if(active)frame=requestAnimationFrame(tick);
    else {quality.pause();if(target){const id=target.id;target=null;open(id);}}
  }
  function begin(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
  function go(p,pin=null){
    host.focus({preventScroll:true});stop();
    path=floor.route(point(),p);
    if(path.length){target=pin;begin();}
  }
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
  canvas.addEventListener('click',e=>{
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera);
    const p=ray.ray.intersectPlane(plane,new T.Vector3());
    if(!p)return;
    const pin=pins.find(t=>Math.hypot(t.world.x-p.x,t.world.z-p.z)<1);
    if(pin)go(pin.at,pin);else go({x:p.x,z:p.z});
  });
  function down(e){
    if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
    const key=e.key.toLowerCase();
    if(e.target!==host && e.target!==document.body)return;
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)){
      e.preventDefault();path=[];target=null;keys.add(key);begin();
    }else if((key==='e'||key===' ')&&!e.repeat){
      e.preventDefault();if(near)open(near.id);
    }
  }
  window.addEventListener('keydown',down);
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',stop);
  host.addEventListener('focusout',stop);
  const observer=new ResizeObserver(resize);
  observer.observe(host);resize();
  return {reset,stop,graphics:quality,update(s){update(s);draw();}};
}
