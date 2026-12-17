import {createFloor} from './floor.js';
import {createPeople} from './people.js';
import {route,distance} from './walking.js';
import {createEquipment} from './equipment.js';
/* Original procedural clinic geometry. Three r149; no external assets. */
const T=globalThis.THREE;
export function createRoom(host,callbacks){
 if(!T)throw Error('Three.js did not load');
 const scene=new T.Scene();scene.background=new T.Color('#e5ddc8');
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.append(renderer.domElement);
 renderer.domElement.tabIndex=0;
 renderer.domElement.setAttribute?.('aria-label','Walk the clinic. Use WASD or arrows, E to use, T for the service tester.');
 const camera=new T.OrthographicCamera();const target=new T.Vector3(0,0.4,0);let angle=0.15,zoom=1;
 scene.add(new T.HemisphereLight(0xfff8e3,0x547c77,.65));const sun=new T.DirectionalLight(0xffdfad, .7);sun.position.set(-3,10,6);scene.add(sun);
 const fixed=new T.Group(),dynamic=new T.Group(),preview=new T.Group();scene.add(fixed,dynamic,preview);
 const mats=new Map();function mat(color,glow=false){const key=color+glow;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:0.78,emissive:glow?color:0,emissiveIntensity:glow?0.35:0}));return mats.get(key);}
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,10,7),cylGeo=new T.CylinderGeometry(1,1,1,10);
 function mesh(group,geo,color,pos,scale,data){const m=new T.Mesh(geo,mat(color));m.position.set(...pos);m.scale.set(...scale);if(data)m.userData=data;group.add(m);return m;}
 function box(g,c,p,s,data){return mesh(g,boxGeo,c,p,s,data);}
 function ball(g,c,p,s){return mesh(g,sphereGeo,c,p,s);}
 function cylinder(g,c,p,s){return mesh(g,cylGeo,c,p,s);}
 // Rounded edges on the large furniture; inexpensive shared bevel geometry.
 const shape=new T.Shape();shape.moveTo(-.5,-.5);shape.lineTo(.5,-.5);shape.lineTo(.5,.5);shape.lineTo(-.5,.5);shape.closePath();
 const bevel=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1,steps:1});bevel.translate(0,0,-.5);
 function rounded(g,c,p,s,data){return mesh(g,bevel,c,p,s,data);}
 box(fixed,'#b8aa8a',[0,-.2,0],[10.5,.25,7.6]);rounded(fixed,'#bd754d',[0,-.03,0],[10.2,.16,7.3]);
 for(let x=-4.5;x<5;x+=1)box(fixed,'#925335',[x,.06,0],[.018,.01,7]);
 box(fixed,'#8eae91',[0,1.65,-3.55],[10.2,3.3,.18]);box(fixed,'#6f9890',[-5.05,1.15,0],[.18,2.3,7.1]);
 box(fixed,'#17675f',[0,.34,-3.42],[10,.55,.04]);
 // Partition with an actual open doorway.
 box(fixed,'#8eae91',[1.1,1.3,-2.55],[.16,2.6,1.9]);box(fixed,'#8eae91',[1.1,.6,2.6],[.16,1.2,1.6]);
 box(fixed,'#b6a17c',[1.1,2.55,.09],[.22,.13,3.42]);box(fixed,'#b6a17c',[1.1,1.3,-1.62],[.22,2.6,.13]);
 box(fixed,'#b6a17c',[1.1,1.3,1.8],[.22,2.6,.13]);
 // The open edge of reception is the entrance.
 rounded(fixed,'#29514c',[-1.8,.087,3.22],[1.91,.025,.65]);
 for(const z of [3.02,3.42])box(fixed,'#f2b35a',[-1.8,.104,z],[1.87,.012,.036]);
 // Window and daylight strips.
 rounded(fixed,'#fcf8e9',[-3.5,2.0,-3.42],[2.15,1.45,.08]);box(fixed,'#a5cacc',[-3.5,2.0,-3.35],[1.95,1.25,.04]);box(fixed,'#fff8e1',[-3.5,2,-3.3],[.045,1.3,.06]);box(fixed,'#fff8e1',[-3.5,2,-3.3],[2,.045,.06]);
 // Desk, front trim, legs, guest chair, phone, clipboard.
 rounded(fixed,'#795032',[-2,1.15,.65],[3.8,.18,1.6]);rounded(fixed,'#17675f',[-2,.62,1.25],[3.6,1.05,.12]);box(fixed,'#17675f',[-2,.87,1.33],[3.4,.13,.03]);
 for(const x of[-3.65,-.35])box(fixed,'#665f4c',[x,.55,.18],[.12,1.1,.12]);
 rounded(fixed,'#17675f',[-3.05,.65,-.15],[.75,.15,.65]);rounded(fixed,'#17675f',[-3.38,1,-.15],[.12,.65,.75]);cylinder(fixed,'#4b5b53',[-3.05,.3,-.15],[.08,.6,.08]);
 rounded(fixed,'#283d3b',[-3.35,1.32,.65],[.45,.12,.43]);rounded(fixed,'#344d49',[-3.35,1.43,.65],[.5,.08,.14]);box(fixed,'#f7f0df',[-.5,1.26,.9],[.4,.025,.42]);
 // Equipment closet shelf, cabinet and cable strip.
 for(const x of[2,4.55])box(fixed,'#586e65',[x,1.1,-1.8],[.09,2.2,.85]);
 for(const y of[.3,1.02,1.96])rounded(fixed,'#c8ae83',[3.28,y,-1.8],[2.7,.09,1.1]);
 rounded(fixed,'#31887b',[3.5,.5,2.4],[2.1,1,.8]);
 const outlets=[new T.Vector3(-4.65,1.1,.4),new T.Vector3(4.7,.8,-1)];
 outlets.forEach((p,i)=>{rounded(fixed,'#fffdf7',p.toArray(),[.48,.7,.12],{type:'outlet',label:i?'Closet power strip':'Wall power socket'});for(const dy of[-.17,.17]){rounded(fixed,'#deded3',[p.x,p.y+dy,p.z+.075],[.3,.25,.035]);for(const dx of[-.065,.065])box(fixed,'#253533',[p.x+dx,p.y+dy+.02,p.z+.1],[.035,.09,.02]);}});
 // Warm reception rug and cheap radial contact shadows, without shadow maps.
 rounded(fixed,'#255e60',[-2,.075,1.1],[4.65,.018,3.8]);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d');const grad=sc.createRadialGradient(64,64,3,64,64,64);grad.addColorStop(0,'rgba(20,35,28,.48)');grad.addColorStop(1,'rgba(20,35,28,0)');sc.fillStyle=grad;sc.fillRect(0,0,128,128);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,toneMapped:false});
 const shadowGeo=new T.PlaneGeometry(1,1);
 function shadow(group,x,y,z,w,d){const m=new T.Mesh(shadowGeo,shadowMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(w,d,1);group.add(m);}
 for(const [x,z,w,d]of[[-2,.65,4.4,2.1],[-4.25,2.65,1,1],[3.28,-1.8,3.2,1.5],[3.5,2.4,2.5,1.3]])shadow(scene,x,.1,z,w,d);
 cylinder(fixed,'#bb7959',[-4.25,.35,2.65],[.27,.65,.27]);for(let i=0;i<5;i++){const a=i*1.25;ball(fixed,'#4d865f',[-4.25+Math.cos(a)*.22,.95+i*.06,2.65+Math.sin(a)*.22],[.18,.48,.13]);}
 // Decorative sign only; meaningful place name also appears in HTML.
 const sign=document.createElement('canvas');sign.width=768;sign.height=160;const ctx=sign.getContext('2d');ctx.fillStyle='#17675f';ctx.fillRect(0,0,768,160);ctx.fillStyle='#fffdf7';ctx.font='42px Georgia';ctx.textAlign='center';ctx.fillText('Harbour Street Clinic',384,98);const texture=new T.CanvasTexture(sign);texture.encoding=T.sRGBEncoding;
 const plaque=new T.Mesh(new T.PlaneGeometry(3.5,.73),new T.MeshBasicMaterial({map:texture}));plaque.position.set(-.65,2.45,-3.42);fixed.add(plaque);
 // Batch static decoration by material; keep outlet hit volumes separately.
 const pickers=[];outlets.forEach((p,i)=>{const hit=box(scene,'#fffdf7',p.toArray(),[.28,.55,.5],{type:'outlet',index:i,label:i?'Power strip':'Wall socket'});hit.material=new T.MeshBasicMaterial({visible:false});pickers.push(hit);});
 fixed.updateMatrixWorld(true);const batches=new Map();const removals=[];fixed.traverse(o=>{if(!o.isMesh||o===plaque)return;const key=o.material;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!batches.has(key))batches.set(key,{p:[],n:[]});const b=batches.get(key);b.p.push(...g.attributes.position.array);b.n.push(...g.attributes.normal.array);g.dispose();removals.push(o);});removals.forEach(o=>o.removeFromParent());for(const[m,b]of batches){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));fixed.add(new T.Mesh(g,m));}
 const positions={'role.reception':new T.Vector3(-1.8,1.28,.72),'infra.switch':new T.Vector3(3.2,1.12,-1.65),'role.records':new T.Vector3(3.2,.39,-1.65)};
 const roleNames={'role.reception':'Desk computer','infra.switch':'Network switch','role.records':'Service host'};
 let view,portPositions=new Map(),devicePositions=new Map(),curves=new Map(),hitObjects=[...pickers],portMeshes=[],packet=null,drag=null,down=null,frame=0,selectedTool=null;
 const spotMeshes=[];let hoverDevice=null,working=false,cheerStart=-10000,reducedMotion=false;
 const motion=()=>reducedMotion||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const screenCanvas=document.createElement('canvas');screenCanvas.width=768;screenCanvas.height=448;const screenCtx=screenCanvas.getContext('2d');const screenTexture=new T.CanvasTexture(screenCanvas);screenTexture.encoding=T.sRGBEncoding;
 function paintScreen(now){const c=screenCtx;c.fillStyle=working?'#143e43':'#394a50';c.fillRect(0,0,768,448);c.fillStyle=working?'#fff3d5':'#ccd4d6';c.textAlign='left';c.font='bold 64px system-ui';
 if(working){c.fillText('Today',40,82);c.font='54px system-ui';['08:00  Prepare Room A','08:15  Check equipment','08:30  Team briefing'].forEach((v,i)=>c.fillText(v,40,180+i*96));}else{c.save();c.translate(384,210);c.rotate(motion()?0:now/900);c.lineWidth=14;c.strokeStyle='#b4bec2';c.beginPath();c.arc(0,0,75,0,Math.PI*2);c.moveTo(0,0);c.lineTo(0,-52);c.moveTo(0,0);c.lineTo(38,0);c.stroke();c.restore();}screenTexture.needsUpdate=true;}
 const screenMat=new T.MeshBasicMaterial({map:screenTexture,toneMapped:false});
 function spriteTexture(text,fail=false){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle=fail?'#c0432f':'#e07a3a';x.strokeStyle='white';x.lineWidth=9;x.shadowColor=x.fillStyle;x.shadowBlur=16;x.beginPath();x.roundRect(12,20,232,88,14);x.fill();x.stroke();x.shadowBlur=0;if(text){x.font='bold 34px system-ui';x.textAlign='center';x.fillStyle='white';x.fillText(text,128,78);}else{x.beginPath();x.moveTo(16,25);x.lineTo(128,83);x.lineTo(240,25);x.stroke();}return new T.CanvasTexture(c);}
 const envelopeMat=new T.SpriteMaterial({map:spriteTexture(''),transparent:true,depthTest:false,toneMapped:false});
 const failMat=new T.SpriteMaterial({map:spriteTexture('✕ no link',true),transparent:true,depthTest:false,toneMapped:false});
 const hoverGlow=new T.Mesh(bevel,new T.MeshBasicMaterial({color:'#73e9cd',transparent:true,opacity:.16,depthWrite:false,side:T.BackSide}));hoverGlow.visible=false;scene.add(hoverGlow);
 let closeDevice=null,flight=null,clickTimer=null,closeMode='back',roomPose=null;
 const detail=new T.Group(),equipment=createEquipment(detail),bodies=new Map(),hidden=[];
 detail.name='equipment';scene.add(detail);
 const floor=createFloor(host,callbacks,dirty);
 const people=createPeople(scene,{ball,box,cylinder,rounded,shadow,plug:equipment.plug});
 const walkers=[];
 for(const {root} of [people.theo,people.mags]){
   const pick=box(root,'#fffdf7',[0,root===people.theo.root?1.56:1.12,0],[.73,1.55,.53],
     {type:'person',name:root.name,label:'Talk to '+root.name});
   pick.material=new T.MeshBasicMaterial({visible:false});walkers.push(pick);
 }
 const ground=new T.Plane(new T.Vector3(0,1,0),-.09);
 const lead=new T.Group();lead.name='loose-lead';scene.add(lead);
 let lastHand,firstPort;
 function updateLead(){
   const start=portPositions.get(view.pendingEnd?.portId),end=people.hand();
   if(start===firstPort&&(!start||end&&lastHand?.distanceToSquared(end)<.000001))return;
   clear(lead);lastHand=end;firstPort=start;
   if(!start||!end)return;
   // Let the lead fall off the furniture lip, lie along the walkable
   // floor through the doorway, then lift the free end to the moving hand.
   const foot=new T.Vector3(start.x,.15,start.z>0?1.82:-.90);
   const path=route(foot,floor.walk.player);
   const points=[start,start.clone().lerp(foot,.75).setY(start.y-.09),foot];
   let prev=foot;
   for(const p of path){
     const next=new T.Vector3(p.x,.15,p.z);
     if(next.distanceTo(prev)<.04)continue;
     points.push(prev.clone().lerp(next,.17),prev.clone().lerp(next,.83),next);
     prev=next;
   }
   points.push(prev.clone().lerp(end,.75).setY(.27),end);
   const curve=new T.CatmullRomCurve3(points);
   const tube=new T.Mesh(new T.TubeGeometry(curve,48,.043,6,false),mat('#1197a6'));
   lead.add(tube);
 }
 // Shift the orthographic window gently without changing its viewing angle.
 // Keep the initial fit until movement, and limit the pan even at maximum zoom.
 let lastFrame=0,following=false,centreX=0,centreY=0;
 const pan=new T.Vector2();
 function follow(dt,instant=false){
   if(!following)return;
   const p=floor.walk.player;
   const local=new T.Vector3(p.x,1,p.z).applyMatrix4(camera.matrixWorldInverse);
   const limit=T.MathUtils.clamp,span=camera.right-camera.left,height=camera.top-camera.bottom;
   const target=new T.Vector2(limit((local.x-centreX)*.46,-span*.14,span*.14),
     limit((local.y-centreY)*.46,-height*.14,height*.14));
   if(instant||motion()||pan.distanceTo(target)<.001)pan.copy(target);
   else{pan.lerp(target,1-Math.exp(-5*dt));dirty();}
   camera.left=centreX+pan.x-span/2;camera.right=centreX+pan.x+span/2;
   camera.top=centreY+pan.y+height/2;camera.bottom=centreY+pan.y-height/2;
   camera.updateProjectionMatrix();
 }
 const background=scene.background;
 const backdrop=document.createElement('canvas');backdrop.width=backdrop.height=512;
 const backdropCtx=backdrop.getContext('2d'),wash=backdropCtx.createRadialGradient(256,220,14,256,220,342);
 wash.addColorStop(0,'#517778');wash.addColorStop(.62,'#29484d');wash.addColorStop(1,'#102b32');
 backdropCtx.fillStyle=wash;backdropCtx.fillRect(0,0,512,512);
 const workshop=new T.CanvasTexture(backdrop);workshop.encoding=T.sRGBEncoding;
 const fill=new T.DirectionalLight(0xe6ffff,.72);fill.visible=false;scene.add(fill);
 const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   color:new T.Color('#0b2228').convertSRGBToLinear(),transparent:true,opacity:.57,depthWrite:false,toneMapped:false
 }));
 shade.visible=false;shade.renderOrder=-1;scene.add(shade);
 const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-1.4);
 function dirty(){if(!frame)frame=requestAnimationFrame(draw);}
 function draw(now){frame=0;if(document.hidden)return;
 const dt=lastFrame?T.MathUtils.clamp((now-lastFrame)/1000,1/120,.08):1/60;
 lastFrame=now;
 let arrived;
 if(!closeDevice&&view){
   const step=floor.tick(dt,Math.atan2(camera.position.x,camera.position.z));
   if(distance(step.before,floor.walk.player)>0)following=true;
   const cheer=!motion()&&working&&now-cheerStart<1500;
   if(people.pose(floor.walk,step,dt,motion(),step.face,cheer)||step.active)dirty();
   follow(dt);updateLead();arrived=step.action;
 }
 const moving=!motion()&&!closeDevice,pulse=moving?.65+.35*Math.sin(now/480):1;
 for(const m of spotMeshes)m.material.opacity=.45+.3*pulse;
 for(const p of portMeshes)if(drag?.type==='ethernet'&&!p.port.cableId&&p.device.id!==drag.from?.deviceId){p.mesh.material=mat('#7cd6a3',true);p.mesh.scale.y=.16*(1+.15*pulse);}
 if(closeMode==='bookings'&&closeDevice&&!working&&!motion())paintScreen(now);
 if(packet){const elapsed=Math.max(0,now-packet.start)/1000;const duration=2.5;let t=Math.min(elapsed/duration,1);if(packet.pass)t=t<=.5?t*2:(1-t)*2;const f=t*(packet.points.length-1),a=Math.floor(f),b=Math.min(a+1,packet.points.length-1);packet.mesh.position.copy(packet.points[a]).lerp(packet.points[b],f-a);packet.trail.forEach((m,i)=>{const f2=Math.max(0,f-(i+1)*.7),a2=Math.floor(f2);m.position.copy(packet.points[a2]).lerp(packet.points[Math.min(a2+1,packet.points.length-1)],f2-a2);m.material.opacity=(1-i/4)*.32;});
 if(!packet.pass&&elapsed>=duration){packet.mesh.material=failMat;packet.mesh.scale.set(1.05,.53,1);packet.mesh.position.y+=.25;packet.trail.forEach(m=>m.visible=false);packet.burst.visible=true;packet.burst.position.copy(packet.points.at(-1));packet.burst.scale.setScalar(.12+(elapsed-duration)*.45);packet.burst.material.opacity=Math.max(0,1-(elapsed-duration)/2);}
 if(elapsed>duration+(packet.pass?0:2)){disposePacket();}else dirty();}
 if(flight){
   const t=motion()?1:T.MathUtils.clamp((now-flight.start)/600,0,1),e=t*t*(3-2*t);
   const {from,to}=flight;
   camera.quaternion.slerpQuaternions(from.quaternion,to.quaternion,e);
   // Orbit through the change in face direction instead of passing through
   // the case on the way to its rear. The endpoints are the exact poses.
   const pivot=pose=>new T.Vector3(0,0,-3).applyQuaternion(pose.quaternion).add(pose.position);
   camera.position.set(0,0,3).applyQuaternion(camera.quaternion).add(pivot(from).lerp(pivot(to),e));
   for(const k of ['left','right','top','bottom'])camera[k]=T.MathUtils.lerp(from[k],to[k],e);
   camera.updateProjectionMatrix();
   if(t===1)flight=null;else dirty();
 }
 camera.updateMatrixWorld(true);
 if(closeDevice==='tester'){
   equipment.holdTester(camera,host.clientWidth,host.clientHeight);
   shade.position.set((camera.left+camera.right)/2,(camera.top+camera.bottom)/2,-6).applyMatrix4(camera.matrixWorld);
   shade.quaternion.copy(camera.quaternion);
   shade.scale.set(camera.right-camera.left,camera.top-camera.bottom,1);
 }
 if(closeDevice&&equipment.tick(now,motion()))dirty();
 if(closeDevice&&closeMode==='bookings'&&!working&&!motion())dirty();
 scene.updateMatrixWorld(true);
 if(closeDevice) callbacks.project?.(flight?[]:equipment.project(camera,host.clientWidth,host.clientHeight));
 if(view)floor.project(camera,!!closeDevice);
 renderer.render(scene,camera);host.dataset.triangles=renderer.info.render.triangles;host.dataset.drawCalls=renderer.info.render.calls;
 if(arrived)floor.arrive(arrived);
 if(!frame)lastFrame=0;
 }
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.near=.1;camera.far=80;camera.position.set(9*Math.sin(angle),10,12*Math.cos(angle));camera.lookAt(target);camera.updateMatrixWorld(true);
 const bounds=new T.Box3(new T.Vector3(-5.25,-.3,-3.65),new T.Vector3(5.25,3.35,3.7));let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z]){const p=new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
 const aspect=w/h,size=Math.max(maxY-minY,(maxX-minX)/aspect)/.9/zoom,cx=(maxX+minX)/2,cy=(maxY+minY)/2;camera.left=cx-size*aspect/2;camera.right=cx+size*aspect/2;camera.top=cy+size/2;camera.bottom=cy-size/2;camera.updateProjectionMatrix();
 centreX=cx;centreY=cy;follow(0,true);
 if(closeDevice){
   roomPose=camera.clone();flight=null;
   if(closeDevice!=='tester')camera.copy(equipment.fit(camera,w,h));
 }
 dirty();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();else dirty();});
 new ResizeObserver(resize).observe(host);
 function clear(group){for(const o of[...group.children]){o.traverse(m=>{if(m.geometry&&![boxGeo,sphereGeo,cylGeo,bevel,shadowGeo].includes(m.geometry))m.geometry.dispose();});o.removeFromParent();}}
 function tube(group,start,end,color,radius=.033){const mid=start.clone().lerp(end,.5);mid.y=Math.min(start.y,end.y)-.55;const curve=new T.CatmullRomCurve3([start,start.clone().lerp(mid,.45),mid,mid.clone().lerp(end,.55),end]);const geo=new T.TubeGeometry(curve,24,radius,5,false);const m=new T.Mesh(geo,mat(color));group.add(m);return curve;}
 function update(v){if(v.latestTest?.stale)disposePacket();restoreVisibility();bodies.clear();const next=v.staff.reception==='working';if(next&&!working)cheerStart=performance.now();working=next;view=v;floor.update(v,positions,roleNames,outlets);people.hold(v.held);paintScreen(performance.now());spotMeshes.length=0;clear(dynamic);portPositions=new Map();devicePositions=new Map();curves=new Map();hitObjects=[...pickers];portMeshes=[];
 for(const[roleId,pos]of Object.entries(positions)){
 const d=v.devices.find(d=>d.roleId===roleId);if(!d){const spot=rounded(dynamic,'#79b9a1',[pos.x,pos.y,pos.z],[roleId==='role.reception'?1.65:1.8,.045,.8],{type:'spot',roleId,label:`Install ${roleNames[roleId]}`});hitObjects.push(spot);const edges=new T.LineSegments(new T.EdgesGeometry(spot.geometry),new T.LineBasicMaterial({color:'#50e6c3',transparent:true,opacity:.8}));edges.position.copy(spot.position);edges.scale.copy(spot.scale);dynamic.add(edges);spotMeshes.push(edges);for(const dx of[-.8,.8])box(dynamic,'#d0f3cf',[pos.x+dx,pos.y+.04,pos.z],[.04,.025,.75]);continue;}
 shadow(dynamic,pos.x,pos.y+.015,pos.z,2.1,1.1);const g=new T.Group();g.position.copy(pos);dynamic.add(g);const data={type:'device',deviceId:d.id,label:`${d.label} · ${d.powered?'power on':'power off'}`};
 const sw=d.kind.startsWith('switch');let body,screen;
 if(sw){
   body=rounded(g,'#365957',[0,.34,0],[1.36,.68,.8],data);
   box(g,'#203e40',[0,.32,.445],[1.38,.42,.025],data);
 } else if(d.kind==='laptop'){
   rounded(g,'#52645f',[0,.05,0],[1.2,.08,.75],data);
   body=box(g,'#243d3b',[0,.48,-.3],[1.17,.8,.08],data);
   screen=box(g,'#244343',[0,.48,-.25],[1.04,.67,.015],data);
   screen.material=screenMat;box(g,'#263c3a',[0,.105,0],[.9,.015,.36],data);
 } else if(d.kind==='desktop'&&roleId==='role.reception'){
   body=rounded(g,'#354b49',[.71,.38,0],[.64,.72,.68],data);
   const monitor=new T.Group();monitor.position.set(-.35,.64,0);monitor.rotation.y=-.8;g.add(monitor);
   rounded(monitor,'#2c4441',[0,0,0],[1.13,.74,.12],data);
   screen=box(monitor,'#233c3e',[0,0,.08],[1,.61,.02],{type:'test',deviceId:d.id,label:'Theo’s bookings screen · run service test'});
   screen.material=screenMat;box(g,'#354b49',[-.35,.2,0],[.09,.3,.1],data);
   rounded(g,'#344946',[-.35,.07,.45],[1,.06,.34],data);
 } else {
   body=rounded(g,'#3c5352',[0,.25,0],[.94,.48,.7],data);
   box(g,'#263c3a',[0,.25,.39],[.94,.35,.035],data);
   for(let j=0;j<3;j++)box(g,'#89928a',[-.35+j*.18,.25,.409],[.13,.025,.02],data);
 }
 bodies.set(d.id,{body,screen});
 const localPower=new T.Vector3(sw?.54:roleId==='role.reception'?(d.kind==='laptop'?.49:.91):.36,sw?.61:.28,sw?.465:.42);const power=box(g,'#151f21',localPower.toArray(),[.13,.15,.055],{type:'port',deviceId:d.id,socketId:d.id+'.power',medium:'power',label:`${d.label} · Power inlet`});hitObjects.push(power);portPositions.set(d.id+'.power',localPower.clone().add(pos));
 for(let i=0;i<d.ports.length;i++){const p=d.ports[i];if(p.medium!=='ethernet')continue;const local=new T.Vector3(sw?-.61+(i+.5)*1.22/d.ports.length:roleId==='role.reception'?.65:.12,sw?.28:.38,sw?.48:.438);const port=box(g,'#101f23',local.toArray(),[sw?.14:.2,.16,.08],{type:'port',deviceId:d.id,socketId:p.id,medium:'ethernet',label:`${d.label} · ${p.label}${p.cableId?' · connected':' · free'}`});hitObjects.push(port);portMeshes.push({mesh:port,port:p,device:d});box(g,'#b9a885',[local.x,local.y+.065,local.z+.045],[.11,.02,.012]);let led='#526059';if(d.powered&&p.cableId){const cable=v.cables.find(c=>c.id===p.cableId);const peer=v.devices.find(other=>other.id===(cable?.fromDeviceId===d.id?cable.toDeviceId:cable?.fromDeviceId));led=peer?.powered?'#50d58b':'#e0a446';}box(g,led,[local.x+.07,local.y+.12,local.z],[.045,.035,.03]);portPositions.set(p.id,local.clone().add(pos));}
 ball(g,d.powered?'#50d58b':'#708075',[sw?-.55:roleId==='role.reception'?(d.kind==='laptop'?.49:.91):-.37,sw?.6:.16,sw?.45:.43],[.035,.035,.025]);
 g.traverse(o=>{if(o.isMesh&&['device','test'].includes(o.userData.type))hitObjects.push(o);});devicePositions.set(d.id,pos.clone().add(new T.Vector3(0,.35,.2)));
 if(d.powered){const start=outlets[roleId==='role.reception'?0:1].clone();tube(dynamic,start,portPositions.get(d.id+'.power'),'#111819',.045);}
 }
 for(const c of v.cables){const a=portPositions.get(c.fromPortId),b=portPositions.get(c.toPortId);if(a&&b){const curve=tube(dynamic,a,b,'#197e8b');curves.set(c.id,curve);box(dynamic,'#a7cbd0',a.clone().add(new T.Vector3(0,0,.05)).toArray(),[.12,.1,.14]);box(dynamic,'#a7cbd0',b.clone().add(new T.Vector3(0,0,.05)).toArray(),[.12,.1,.14]);}}
 if(closeDevice)buildDetail();scene.updateMatrixWorld(true);dirty();}
 function hit(e){
   const rect=host.getBoundingClientRect();
   pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
   ray.setFromCamera(pointer,camera);
   const obj=ray.intersectObjects(closeDevice?equipment.hits:hitObjects,false)[0];
   if(obj||closeDevice)return obj?.object.userData;
   const person=ray.intersectObjects(walkers,false)[0];if(person)return person.object.userData;
   const point=ray.ray.intersectPlane(ground,new T.Vector3());
   if(point&&Math.abs(point.x)<=5.1&&Math.abs(point.z)<=3.65)return {type:'floor',point};
 }
 function endpoint(h,type){const d=view.devices.find(d=>d.id===h?.deviceId);if(!d)return null;const p=d.ports.find(p=>p.id===h.socketId)||d.ports.find(p=>p.medium==='ethernet'&&!p.cableId)||d.ports.find(p=>p.medium==='ethernet');return {deviceId:d.id,socketId:type==='power'?d.id+'.power':h?.medium==='power'?h.socketId:p?.id||d.id+'.usb'};}
 function stopPreview(){if(drag?.closeup)equipment.returnPlug();drag=null;clear(preview);for(const p of portMeshes)p.mesh.material=mat('#101f23');callbacks.dragHint('');dirty();}
 function cancel(){
   clearTimeout(clickTimer);down=null;floor.cancel();stopPreview();
 }
 renderer.domElement.addEventListener('dblclick',e=>{
   if(closeDevice)return;
   clearTimeout(clickTimer);const h=hit(e);
   if(h?.deviceId)floor.click(h,true);
 });
 renderer.domElement.addEventListener('pointerdown',e=>{
   if(e.button!==0||flight||down)return;
   if(!closeDevice){clearTimeout(clickTimer);floor.cancel();renderer.domElement.focus?.({preventScroll:true});}
   const h=hit(e);if(!h)return;
   down={x:e.clientX,y:e.clientY,h,pointer:e.pointerId};
   renderer.domElement.setPointerCapture(e.pointerId);
 });
 renderer.domElement.addEventListener('pointermove',e=>{
   if(flight||(down&&down.pointer!==e.pointerId))return;
   const h=hit(e);
   renderer.domElement.style.cursor=drag?'grabbing':h?.type==='rackPlug'||(!closeDevice&&h?.deviceId)?'grab':h?'pointer':'default';
   hoverDevice=!closeDevice&&h?.deviceId;hoverGlow.visible=!!hoverDevice;
   const hp=devicePositions.get(hoverDevice);
   if(hp){hoverGlow.position.copy(hp);hoverGlow.scale.set(2.05,.9,1.05);}dirty();
   if(closeDevice&&down?.h.type==='rackPlug'&&(drag||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)){
     drag={type:down.h.cableType,closeup:true};
     equipment.grab(drag.type,ray.ray);
   }
 if(!closeDevice&&down&&!drag&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6){const type=down.h.type==='outlet'?'power':selectedTool||'ethernet';const from=down.h.type==='outlet'?null:endpoint(down.h,type);if(from||down.h.type==='outlet'){drag={type,from,start:from?portPositions.get(from.socketId)||devicePositions.get(from.deviceId):outlets[down.h.label.includes('Wall')?0:1]};callbacks.dragHint(type==='power'?'Drop on a device to plug in power.':'Drop on a free port. Drop on the floor to put the cable back.');for(const p of portMeshes)if(type==='ethernet'&&!p.port.cableId&&p.device.id!==from?.deviceId)p.mesh.material=mat('#7cd6a3',true);}}
 if(drag&&!drag.closeup){hit(e);const p=new T.Vector3();ray.ray.intersectPlane(plane,p);const end=endpoint(h,drag.type);const dest=end?(portPositions.get(end.socketId)||devicePositions.get(end.deviceId)):p;clear(preview);if(drag.start&&dest)tube(preview,drag.start,dest,drag.type==='power'?'#343b36':drag.type==='ethernet'?'#32b7ba':'#e07a3a',.045);dirty();}callbacks.hover(drag?'':h?.label||'',e.clientX-host.getBoundingClientRect().left,e.clientY-host.getBoundingClientRect().top);});
 renderer.domElement.addEventListener('pointerup',e=>{
   if(!down||down.pointer!==e.pointerId)return;
   const h=hit(e),start=down.h;down=null;
   if(drag?.closeup){
     const type=drag.type;
     stopPreview();
     if(h?.socketId)callbacks.closeupDrop?.(type,h.deviceId,h.socketId,h.key);
   }else if(drag){
     const dest=endpoint(h,drag.type);
     if(dest)callbacks.connect(drag.type,drag.from,dest);else callbacks.cancel();
     stopPreview();
   }else if(h&&closeDevice){
     if(h!==start)return;
     if(h.type==='rackPlug')callbacks.closeupSelect?.(h.cableType);
     else if(h.type==='testerButton')callbacks.testerButton?.(h.index);
     else if(h.socketId)callbacks.closeupPort?.(h.deviceId,h.socketId,h.key);
   }else if(h){
     if(!selectedTool&&h.deviceId&&h.type!=='test'){
       clickTimer=setTimeout(()=>floor.click(h),245);
     }else floor.click(h);
   }
 });
 renderer.domElement.addEventListener('pointercancel',()=>{
   const returnLead=drag&&!closeDevice;
   cancel();if(returnLead)callbacks.cancel();
 });
 renderer.domElement.addEventListener('pointerleave',()=>{callbacks.hover('');hoverGlow.visible=false;dirty();});
 function disposePacket(){if(!packet)return;packet.mesh.removeFromParent();for(const m of packet.trail){m.removeFromParent();m.material.dispose();}packet.burst.removeFromParent();packet.burst.material.dispose();packet=null;}
 function animateTest(test,reduced){disposePacket();if(!test||reduced){dirty();return;}const points=[];for(let i=0;i<test.pathIds.length;i++){const id=test.pathIds[i];if(curves.has(id)){const cable=view.cables.find(c=>c.id===id);const path=curves.get(id).getPoints(20);if(cable.fromDeviceId!==test.pathIds[i-1])path.reverse();points.push(...path);}else if(devicePositions.has(id))points.push(devicePositions.get(id).clone());}if(!points.length){const d=view.devices.find(d=>d.roleId==='role.reception');points.push(devicePositions.get(d?.id)||positions['role.reception']);}const m=new T.Sprite(envelopeMat);m.scale.set(.62,.38,1);m.renderOrder=10;scene.add(m);const trail=Array.from({length:4},()=>{const n=new T.Sprite(envelopeMat.clone());n.scale.set(.4,.24,1);scene.add(n);return n;});const burst=new T.Mesh(sphereGeo,new T.MeshBasicMaterial({color:'#ff4d32',wireframe:true,transparent:true,opacity:1,depthTest:false}));burst.visible=false;scene.add(burst);packet={mesh:m,trail,burst,points,pass:test.pass,start:performance.now()};dirty();}
 function restoreVisibility(){
   for(const node of hidden)node.visible=true;
   hidden.length=0;

   scene.background=background;fill.visible=shade.visible=false;
 }
 function buildDetail(){
   restoreVisibility();

   const tester=closeDevice==='tester',monitor=['bookings','settings'].includes(closeMode);
   const source=bodies.get(closeDevice),object=monitor?source?.screen:source?.body;
   if(!object&&!tester){leaveCloseup();return;}
   equipment.build(view,closeDevice,closeMode,object);
   fill.visible=true;
   fill.position.set(-.5,.9,1.8).applyQuaternion(tester?camera.quaternion:detail.quaternion);
   if(tester){shade.visible=true;return;}
   // Isolate the installed case (or screen with its bezel). This also hides
   // batched walls and characters without changing any shared material.
   scene.background=workshop;
   object.name=monitor?'focused-screen':'focused-case';
   let keep=monitor&&object.parent!==source.body.parent?object.parent:object;
   for(let parent=keep.parent;parent;keep=parent,parent=parent.parent){
     for(const child of parent.children){
       if(child!==keep&&child!==detail&&!(monitor&&child===source.body&&source.body.parent===object.parent)&&!child.isLight&&child.visible){
         hidden.push(child);child.visible=false;
       }
     }
   }
 }
 function closeup(id,mode='back'){
   cancel();hoverGlow.visible=false;callbacks.hover('');
   if(!closeDevice)roomPose=camera.clone();
   if(id!==closeDevice)disposePacket();
   if(id==='tester'&&roomPose)camera.copy(roomPose);
   const sameSurface=id===closeDevice&&(mode===closeMode||(['bookings','settings'].includes(mode)&&['bookings','settings'].includes(closeMode)));
   closeDevice=id;closeMode=mode;flight=null;equipment.corner(false);buildDetail();
   if(closeDevice&&id!=='tester'){
     const to=equipment.fit(camera,host.clientWidth,host.clientHeight);
     if(motion()||sameSurface)camera.copy(to);
     else flight={from:camera.clone(),to,start:performance.now()};
   }
   dirty();
 }
 function leaveCloseup(){
   if(!closeDevice)return;
   down=null;stopPreview();callbacks.hover('');flight=closeDevice=null;
   restoreVisibility();equipment.reset();disposePacket();
   if(roomPose)camera.copy(roomPose);roomPose=null;dirty();
 }
 renderer.domElement.addEventListener('dragover',e=>{if(closeDevice)e.preventDefault();});
 renderer.domElement.addEventListener('drop',e=>{
   if(!closeDevice||flight)return;
   e.preventDefault();const h=hit(e);
   if(h?.socketId)callbacks.closeupDrop?.(e.dataTransfer.getData('text/plain'),h.deviceId,h.socketId,h.key);
 });
 let audio;
 function plugFeedback(result,id,socket,type,key){
   if(!closeDevice||closeDevice!==id)return;
   equipment.feedback(result,socket,type,key);dirty();
   if(result.accepted&&['POWERED','FIRST_END','CABLE_CONNECTED'].includes(result.code)&&globalThis.AudioContext){
     try{
       audio??=new AudioContext();
       const osc=audio.createOscillator(),gain=audio.createGain();
       osc.type='square';osc.frequency.value=180;gain.gain.value=.018;
       osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.025);
     }catch{/* A click is optional. The socket and engine message stay visible. */}
   }
 }
 return {update,animateTest,plugFeedback,closeup,leaveCloseup,
   testerPress(index,corner){equipment.corner(corner);equipment.press(index);dirty();},
   setReduced(value){reducedMotion=value;if(value)disposePacket();dirty();},
   setTool(type){selectedTool=type;},cancel,
   keyDown(key,focused){
     if(closeDevice||drag)return false;
     clearTimeout(clickTimer);return floor.keyDown(key,focused);
   },
   keyUp:floor.keyUp,
   look(index){people.look(index);dirty();},
   restart(){cancel();following=false;pan.set(0,0);floor.reset();resize();},
   camera(delta,scale=0){if(closeDevice)return;angle=T.MathUtils.clamp(angle+delta,-.35,.55);zoom=T.MathUtils.clamp(zoom+scale,.78,1.35);resize();},
   reset(){if(closeDevice)return;angle=.15;zoom=1;following=true;resize();},
   stats(){return {triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls};}};
}
