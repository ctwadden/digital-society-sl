import {createQuality,graphicsProfile} from './quality.js';
import {createFloor} from './floor.js';
import {createPeople} from './people.js';
import {coverage} from './exam-wing.js';
import {route,distance,advance,clinic,stations,apPoint,cardPoint} from './walking.js';
import {createEquipment} from './equipment.js';
import {morning,linear,roundedBox,createFinishes,batchPaint} from './finishes.js';
import {furnish} from './clinic.js';
import {displayPath,looseUplink,panelPorts} from './closeup-view.js';
const T=globalThis.THREE;
export function createRoom(host,callbacks,qualityController=createQuality){
 if(!T)throw Error('Three.js did not load');
 const visit2=!!callbacks.visit2;
 const scene=new T.Scene();
 const renderer=new T.WebGLRenderer({antialias:true});renderer.outputEncoding=T.sRGBEncoding;renderer.toneMappingExposure=1.05;host.append(renderer.domElement);
 renderer.domElement.tabIndex=0;
 renderer.domElement.setAttribute?.('aria-label','Walk the clinic. Use WASD or arrows, E to use, T for the service tester.');
 const camera=new T.OrthographicCamera();const target=new T.Vector3(visit2?3.1:0,.4,visit2?-1:0);
 const startAngle=visit2?.16:.235;
 let angle=startAngle,zoom=1;
 morning(scene,renderer);
 const art=createFinishes(dirty,host);
 const fixed=new T.Group(),dynamic=new T.Group(),preview=new T.Group();scene.add(fixed,dynamic,preview);
 const mats=new Map();
 function mat(color,glow=false){
   const key=color+glow;
   if(!mats.has(key)){
     const rgb=linear(color);
     const m=new T.MeshStandardMaterial({color:rgb,roughness:.68,metalness:.06,envMapIntensity:.32,
       emissive:glow?rgb:0,emissiveIntensity:glow?1.24:0});
     m.userData.paint=!glow;mats.set(key,m);
   }
   return mats.get(key);
 }
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,10,7),cylGeo=new T.CylinderGeometry(1,1,1,10);
 function mesh(group,geo,color,pos,scale,data){const m=new T.Mesh(geo,mat(color));m.position.set(...pos);m.scale.set(...scale);if(data)m.userData=data;group.add(m);return m;}
 function box(g,c,p,s,data){return mesh(g,boxGeo,c,p,s,data);}
 function ball(g,c,p,s){return mesh(g,sphereGeo,c,p,s);}
 function cylinder(g,c,p,s){return mesh(g,cylGeo,c,p,s);}
 const bevel=roundedBox(),edge=roundedBox(.019);
 function rounded(g,c,p,s,data){return mesh(g,Math.max(...s)>2.2?edge:bevel,c,p,s,data);}
 const outlets=[new T.Vector3(-4.65,1.1,.4),new T.Vector3(4.7,.8,-1)];
 // The clinic uses instanced contact shadows, not a shadow-map pass.
 // Change the texture they actually sample, keeping one shared material.
 const shadowMat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false});
 function applyQuality(level){
   const {ratio,simple,shadowSize:size}=graphicsProfile(level,globalThis.devicePixelRatio||1);
   renderer.setPixelRatio(ratio);
   renderer.toneMapping=simple?T.LinearToneMapping:T.ACESFilmicToneMapping;
   if(shadowMat.map?.image.width!==size||shadowMat.map.generateMipmaps===simple){
     const c=document.createElement('canvas');c.width=c.height=size;
     const sc=c.getContext('2d'),mid=size/2,grad=sc.createRadialGradient(mid,mid,0,mid,mid,mid);
     grad.addColorStop(0,'rgba(20,35,28,.48)');grad.addColorStop(1,'rgba(20,35,28,0)');
     sc.fillStyle=grad;sc.fillRect(0,0,size,size);
     shadowMat.map?.dispose();
     const texture=new T.CanvasTexture(c);
     if(simple){texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;}
     shadowMat.map=texture;shadowMat.needsUpdate=true;
   }
   Object.assign(host.dataset,{qualityLevel:level,pixelRatio:ratio,shadowSize:size});
 }
 applyQuality(0);
 const graphics=qualityController(applyQuality);
 const shadowGeo=new T.PlaneGeometry(1,1);
 function shadow(group,x,y,z,w,d){
   const m=new T.Mesh(shadowGeo,shadowMat);
   m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(w,d,1);group.add(m);
 }
 function fixedShadows(points){
   const shadows=new T.InstancedMesh(shadowGeo,shadowMat,points.length);
   points.forEach(([x,y,z,w,d],i)=>{
     const m=new T.Matrix4().makeRotationX(-Math.PI/2);
     m.scale(new T.Vector3(w,d,1));m.setPosition(x,y,z);shadows.setMatrixAt(i,m);
   });
   fixed.add(shadows);
 }
 furnish(fixed,{box,rounded,cylinder,ball,fixedShadows,art,outlets,mat,visit2});
 const wifi=visit2?coverage(scene):null;
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.06,envMapIntensity:.32});
 const lamps=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 // Decorations never intercept a device, outlet, or walking command.
 const pickers=[];outlets.forEach((p,i)=>{const hit=box(scene,'#fffdf7',p.toArray(),[.28,.55,.5],{type:'outlet',index:i,label:i?'Power strip':'Wall socket'});hit.material=new T.MeshBasicMaterial({visible:false});pickers.push(hit);});
 const positions={'role.reception':new T.Vector3(-1.8,1.28,.72),'infra.switch':new T.Vector3(3.2,1.12,-1.65),'role.records':new T.Vector3(3.2,.39,-1.65)};
 const roleNames={'role.reception':'Desk computer','infra.switch':'Network switch','role.records':'Service host'};
 if(visit2){
   positions['infra.ap']=new T.Vector3(apPoint.x,2.21,apPoint.z);
   roleNames['infra.ap']='Access point';
   const pick=box(scene,'#fffdf7',[cardPoint.x,1.734,cardPoint.z],[1.1,1.18,.17],
     {type:'network',label:'Read the network card'});
   pick.material=new T.MeshBasicMaterial({visible:false});pickers.push(pick);
 }
 let pulseUntil=0;
 let view,portPositions=new Map(),devicePositions=new Map(),curves=new Map(),hitObjects=[...pickers],portMeshes=[],packet=null,drag=null,down=null,frame=0,selectedTool=null;
 const spotMeshes=[];let hoverDevice=null,working=false,cheerStart=-10000,reducedMotion=false;
 const motion=()=>reducedMotion||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const screenCanvas=document.createElement('canvas');screenCanvas.width=768;screenCanvas.height=448;const screenCtx=screenCanvas.getContext('2d');const screenTexture=new T.CanvasTexture(screenCanvas);screenTexture.encoding=T.sRGBEncoding;
 function paintScreen(now){const c=screenCtx;c.fillStyle=working?'#143e43':'#394a50';c.fillRect(0,0,768,448);c.fillStyle=working?'#fff3d5':'#ccd4d6';c.textAlign='left';c.font='bold 64px system-ui';
 if(working){c.fillText('Today',40,82);c.font='54px system-ui';['08:00  Prepare Room A','08:15  Check equipment','08:30  Team briefing'].forEach((v,i)=>c.fillText(v,40,180+i*96));}else{c.save();c.translate(384,210);c.rotate(motion()?0:now/900);c.lineWidth=14;c.strokeStyle='#b4bec2';c.beginPath();c.arc(0,0,75,0,Math.PI*2);c.moveTo(0,0);c.lineTo(0,-52);c.moveTo(0,0);c.lineTo(38,0);c.stroke();c.restore();}screenTexture.needsUpdate=true;}
 const screenMat=new T.MeshStandardMaterial({map:screenTexture,roughness:.22,metalness:.11,
   color:0x454545,envMapIntensity:.15,emissive:0xffffff,emissiveMap:screenTexture,toneMapped:false});
 const hardware=new T.MeshStandardMaterial({color:linear('#354955'),roughness:.42,metalness:.24,envMapIntensity:.54});
 const keyboardCanvas=document.createElement('canvas');keyboardCanvas.width=256;keyboardCanvas.height=84;
 const keys=keyboardCanvas.getContext('2d');keys.fillStyle='#172c30';keys.fillRect(0,0,256,84);
 keys.fillStyle='#8aa7a9';
 for(let row=0;row<5;row++)for(let i=0;i<14;i++)keys.fillRect(4+i*18,4+row*16,15,12);
 keys.fillRect(68,68,104,12);
 const keyMap=new T.CanvasTexture(keyboardCanvas);keyMap.encoding=T.sRGBEncoding;
 const keyMat=new T.MeshStandardMaterial({map:keyMap,roughness:.69,envMapIntensity:.24});
 function spriteTexture(text,fail=false){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle=fail?'#c0432f':'#e07a3a';x.strokeStyle='white';x.lineWidth=9;x.shadowColor=x.fillStyle;x.shadowBlur=16;x.beginPath();x.roundRect(12,20,232,88,14);x.fill();x.stroke();x.shadowBlur=0;if(text){x.font='bold 34px system-ui';x.textAlign='center';x.fillStyle='white';x.fillText(text,128,78);}else{x.beginPath();x.moveTo(16,25);x.lineTo(128,83);x.lineTo(240,25);x.stroke();}return new T.CanvasTexture(c);}
 const envelopeMat=new T.SpriteMaterial({map:spriteTexture(''),transparent:true,depthTest:false,toneMapped:false});
 const failMat=new T.SpriteMaterial({map:spriteTexture('✕ Check',true),transparent:true,depthTest:false,toneMapped:false});
 const hoverGlow=new T.Mesh(bevel,new T.MeshBasicMaterial({color:'#73e9cd',transparent:true,opacity:.16,depthWrite:false,side:T.BackSide}));hoverGlow.visible=false;scene.add(hoverGlow);
 let closeDevice=null,flight=null,clickTimer=null,closeMode='back',roomPose=null;
 const detail=new T.Group(),equipment=createEquipment(detail,art),bodies=new Map(),hidden=[];
 detail.name='equipment';scene.add(detail);
 const floor=createFloor(host,callbacks,dirty);
 const people=createPeople(scene,{ball,box,cylinder,rounded,shadow,art,plug:equipment.plug,visit2,leadMode:callbacks.leadMode});
 // A loose ceiling drop is scenery, never an extra connected cable or
 // pending engine end. Its brass contact plug can be inspected or dragged
 // using exactly the AP's existing Ethernet socket.
 const loose=new T.Group();
 if(callbacks.leadMode){
   loose.name='ceiling-drop';scene.add(loose);
   const path=new T.CatmullRomCurve3([
     [4.92,2.89,-.79],[4.6,2.91,-.78],[4.13,2.86,-.75],
     [4.04,2.58,-.63],[4.16,1.95,-.49],[4.06,1.48,-.35],[3.99,1.35,-.31]
   ].map(p=>new T.Vector3(...p)));
   rounded(loose,'#435864',[4.63,2.93,-.77],[.57,.155,.18]);
   box(loose,'#9fbbb4',[4.46,2.92,-.77],[.077,.196,.21]);
   loose.add(new T.Mesh(new T.TubeGeometry(path,32,.048,7,false),mat('#087e95')));
   const boot=box(loose,'#125269',[4,1.36,-.31],[.145,.19,.145]);
   boot.rotation.z=-.39;
   for(const y of [1.32,1.36,1.4])box(loose,'#4aaab4',[4+(y-1.36)*.4,y,-.233],[.127,.018,.013]).rotation.z=-.39;
   const head=box(loose,'#c6e7e2',[3.924,1.196,-.276],[.195,.207,.169]);
   head.rotation.z=-.39;
   for(let i=0;i<8;i++)box(loose,'#db9429',[3.839+i*.019,1.168-i*.008,-.187],[.012,.096,.014]).rotation.z=-.39;
   box(loose,'#f5ffeb',[3.904,1.207,-.18],[.172,.034,.016]).rotation.z=-.39;
   batchPaint(loose,paint);
 }
 const walkers=[];
 for(const {root} of [people.theo,people.mags,people.ana,people.ruiz].filter(Boolean)){
   const pick=box(root,'#fffdf7',[0,root===people.theo.root?1.56:1.12,0],[.73,1.55,.53],
     {type:'person',name:root.name,label:'Talk to '+root.name});
   pick.material=new T.MeshBasicMaterial({visible:false});walkers.push(pick);
 }
 // Ana's location comes from the engine. Only the walk between poses is local.
 let anaPoint,anaGoal,anaPath=[],tabletId;
 function moveNurse(dt,instant=false){
   if(!anaPoint)return;
   const old={...anaPoint};
   if(instant||motion()){anaPoint={...anaGoal};anaPath=[];}
   else if(anaPath.length){
     anaPoint=advance(anaPoint,anaPath[0],dt*2.32);
     if(distance(anaPoint,anaPath[0])<.001)anaPath.shift();
   }
   const turning=people.poseAna(anaPoint,old,dt,instant||motion());
   floor.placeAna(anaPoint);
   devicePositions.set(tabletId,people.ana.screen.getWorldPosition(new T.Vector3()));
   if(turning||anaPath.length)dirty();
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
   const foot=new T.Vector3(start.x,.15,start.z>0?1.82:start.x>5?.08:-.90);
   const path=(visit2?clinic.route:route)(foot,floor.walk.player);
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
   const factor=visit2?limit((zoom-1)*1.18,0,.92):.46;
   const range=visit2?.43:.14;
   const target=new T.Vector2(limit((local.x-centreX)*factor,-span*range,span*range),
     limit((local.y-centreY)*factor,-height*range,height*range));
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
 function draw(now){frame=0;
 if(document.hidden){lastFrame=0;graphics.sample(0);return;}
 graphics.sample(lastFrame?now-lastFrame:0);
 const dt=lastFrame?T.MathUtils.clamp((now-lastFrame)/1000,1/120,.08):1/60;
 lastFrame=now;
 let arrived;
 if(!closeDevice&&view){
   const step=floor.tick(dt,Math.atan2(camera.position.x-target.x,camera.position.z-target.z));
   moveNurse(dt);
   if(distance(step.before,floor.walk.player)>0)following=true;
   const cheer=!motion()&&working&&now-cheerStart<1500;
   if(people.pose(floor.walk,step,dt,motion(),step.face,cheer)||step.active)dirty();
   follow(dt);updateLead();arrived=step.action;
 }
 const moving=!motion()&&!closeDevice,pulse=moving?.65+.35*Math.sin(now/480):1;
 if(wifi?.visible){
   const pulseWifi=moving&&now<pulseUntil;
   const radius=7.32+(pulseWifi?.29*Math.sin(now/720):0);
   wifi.scale.set(radius,radius,1);
   wifi.material.opacity=pulseWifi?.79+.18*Math.sin(now/720):.87;
   if(pulseWifi)dirty();
 }
 for(const m of spotMeshes)m.material.opacity=.45+.3*pulse;
 for(const p of portMeshes)if(drag?.type==='ethernet'&&!p.port.cableId&&p.device.id!==drag.from?.deviceId){p.mesh.visible=true;p.mesh.material=mat('#7cd6a3',true);p.mesh.scale.y=.16*(1+.15*pulse);}
 if(closeMode==='bookings'&&closeDevice&&!working&&!motion())paintScreen(now);
 if(packet){
   const elapsed=Math.max(0,now-packet.start);
   const duration=packet.pass?1100:540;
   const progress=Math.min(1,elapsed/duration);
   // One trip along the sampled cable curves. A brief, single pulse marks
   // the last confirmed hop, including a denial at a reachable server.
   const at=progress*(packet.points.length-1);
   function position(sprite,index){
     const a=Math.floor(index),b=Math.min(a+1,packet.points.length-1);
     sprite.position.copy(packet.points[a]).lerp(packet.points[b],index-a);
   }
   position(packet.mesh,at);
   packet.trail.forEach((m,i)=>{
     position(m,Math.max(0,at-(i+1)*.98));m.material.opacity=(1-i/4)*.52;
   });
   if(!packet.pass&&elapsed>=duration){
     const phase=(elapsed-duration)/640;
     packet.mesh.material=failMat;packet.mesh.scale.set(1.16,.63,1);
     packet.mesh.position.y+=.38;packet.trail.forEach(m=>m.visible=false);
     packet.burst.visible=true;packet.burst.position.copy(packet.points.at(-1));
     packet.burst.scale.setScalar(.23+phase*.59);
     packet.burst.material.opacity=Math.max(0,1-phase);
   }
   if(elapsed>=(packet.pass?duration:1180))disposePacket();else dirty();
 }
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
 renderer.render(scene,camera);
 if(!host.dataset.firstRenderMs)host.dataset.firstRenderMs=Math.round(performance.now());
 if(host.dataset.artPending==='0'&&!host.dataset.artReadyMs)host.dataset.artReadyMs=Math.round(performance.now());
 host.dataset.triangles=renderer.info.render.triangles;host.dataset.drawCalls=renderer.info.render.calls;
 if(arrived)floor.arrive(arrived);
 if(!frame)lastFrame=0;
 }
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.near=.1;camera.far=80;camera.position.set(9*Math.sin(angle)+target.x,visit2?12:10,12*Math.cos(angle)+target.z);camera.lookAt(target);camera.updateMatrixWorld(true);
 const bounds=new T.Box3(new T.Vector3(-5.25,-.3,visit2?-5.75:-3.65),new T.Vector3(visit2?11.5:5.25,3.35,3.7));let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z]){const p=new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
 const aspect=w/h,size=Math.max(maxY-minY,(maxX-minX)/aspect)/(visit2?.94:.9)/zoom,cx=(maxX+minX)/2,cy=(maxY+minY)/2;camera.left=cx-size*aspect/2;camera.right=cx+size*aspect/2;camera.top=cy+size/2;camera.bottom=cy-size/2;camera.updateProjectionMatrix();
 centreX=cx;centreY=cy;follow(0,true);
 if(closeDevice){
   roomPose=camera.clone();flight=null;
   if(closeDevice!=='tester')camera.copy(equipment.fit(camera,w,h));
 }
 dirty();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){lastFrame=0;graphics.sample(0);cancel();}else dirty();});
 new ResizeObserver(resize).observe(host);
 function clear(group){for(const o of[...group.children]){o.traverse(m=>{if(!m.isSprite&&m.geometry&&![boxGeo,sphereGeo,cylGeo,bevel,edge,shadowGeo].includes(m.geometry))m.geometry.dispose();});o.removeFromParent();}}
 function tube(group,start,end,color,radius=.033){const mid=start.clone().lerp(end,.5);mid.y=Math.min(start.y,end.y)-.55;const curve=new T.CatmullRomCurve3([start,start.clone().lerp(mid,.45),mid,mid.clone().lerp(end,.55),end]);const geo=new T.TubeGeometry(curve,24,radius,5,false);const m=new T.Mesh(geo,mat(color));group.add(m);return curve;}
 function update(v){if(v.latestTest?.stale||v.staff.nurse?.locationId!==view?.staff.nurse?.locationId)disposePacket();restoreVisibility();bodies.clear();const next=v.staff.reception==='working';if(next&&!working)cheerStart=performance.now();working=next;view=v;floor.update(v,positions,roleNames,outlets);people.hold(v.held);paintScreen(performance.now());spotMeshes.length=0;clear(dynamic);portPositions=new Map();devicePositions=new Map();curves=new Map();hitObjects=[...pickers];portMeshes=[];
 if(visit2){
   const tablet=v.devices.find(d=>d.roleId==='role.nurse');
   if(callbacks.leadMode){
     const drop=looseUplink(v);
     loose.visible=!!drop;
     if(loose.visible){
       const hit=box(dynamic,'#ffffff',[3.96,1.3,-.29],[.38,.59,.36],
         {type:'port',...drop,loose:true,medium:'ethernet',label:'Loose Ethernet plug'});
       hit.material=pickers[0].material;hitObjects.push(hit);
     }
   }
   tabletId=tablet.id;
   const goal=stations[tablet.locationId];
   if(goal!==anaGoal){
     anaGoal=goal;
     if(!anaPoint)anaPoint={...goal};
     anaPath=clinic.route(anaPoint,goal);
   }
   moveNurse(0,!!closeDevice||!v.lastResult||v.lastResult.kind==='test');
   bodies.set(tabletId,{body:people.ana.case,screen:people.ana.screen});
   const powered=v.devices.find(d=>d.roleId==='infra.ap').powered;
   if(powered&&!wifi.visible)pulseUntil=performance.now()+2000;
   wifi.visible=powered;
 }
 const lights=[];
 for(const[roleId,pos]of Object.entries(positions)){
 const d=v.devices.find(d=>d.roleId===roleId);if(!d){const spot=rounded(dynamic,'#79b9a1',[pos.x,pos.y,pos.z],[roleId==='role.reception'?1.65:1.8,.045,.8],{type:'spot',roleId,label:`Install ${roleNames[roleId]}`});hitObjects.push(spot);const edges=new T.LineSegments(new T.EdgesGeometry(spot.geometry),new T.LineBasicMaterial({color:'#50e6c3',transparent:true,opacity:.8}));edges.position.copy(spot.position);edges.scale.copy(spot.scale);dynamic.add(edges);spotMeshes.push(edges);for(const dx of[-.8,.8])box(dynamic,'#d0f3cf',[pos.x+dx,pos.y+.04,pos.z],[.04,.025,.75]);continue;}
 const ap=roleId==='infra.ap';
 if(!visit2)shadow(dynamic,pos.x,pos.y+.015,pos.z,2.1,1.1);const g=new T.Group();g.position.copy(pos);dynamic.add(g);const data={type:'device',deviceId:d.id,label:`${d.label} · ${d.powered?'power on':'power off'}`};
 const sw=d.kind.startsWith('switch');let body,screen;
 if(roleId==='role.reception')screenMat.emissiveIntensity=d.powered?.93:.035;
 const ports=panelPorts(v,d).filter(p=>p.medium==='ethernet');
 function keyboard(x,y,z,w,depth){
   rounded(g,'#233a40',[x,y,z],[w,.05,depth],data);
   const cap=new T.Mesh(new T.PlaneGeometry(w*.95,depth*.91),keyMat);
   cap.rotation.x=-Math.PI/2;cap.position.set(x,y+.026,z);g.add(cap);
 }
 if(ap){
   body=rounded(g,'#eff3de',[0,.33,0],[1.26,.68,.4],data);
   rounded(g,'#deebdc',[0,.336,.208],[1.178,.604,.081],data);
   box(g,'#2d6b73',[0,.15,.259],[1.09,.053,.04]);
   for(const r of [.108,.178,.248]){
     const arc=new T.Mesh(new T.TorusGeometry(r,.022,4,12,Math.PI*.56),mat('#236765'));
     arc.rotation.z=.22*Math.PI;arc.position.set(-.226,.281,.268);g.add(arc);
   }
   ball(g,'#236765',[-.226,.292,.269],[.045,.045,.024]);
 } else if(sw){
   body=rounded(g,'#365957',[0,.34,0],[1.36,.68,.8],data);
   art.print(g,ports.length===8?'switch8':'switch',[0,.31,.414],[1.302,.419]);
 } else if(d.kind==='laptop'){
   rounded(g,'#52645f',[0,.05,0],[1.2,.08,.75],data);
   body=rounded(g,'#243d3b',[0,.48,-.3],[1.17,.8,.08],data);
   art.print(g,'bezel',[0,.48,-.259],[1.15,.775]);
   screen=box(g,'#244343',[0,.48,-.25],[1.04,.67,.015],data);
   screen.material=screenMat;keyboard(0,.113,.055,.95,.39);
 } else if(d.kind==='desktop'&&roleId==='role.reception'){
   body=rounded(g,'#354b49',[.71,.38,0],[.64,.72,.68],data);
   art.print(g,'computer',[.71,.38,.342],[.594,.654]);
   const monitor=new T.Group();monitor.position.set(-.35,.64,0);monitor.rotation.y=-.8;g.add(monitor);
   rounded(monitor,'#2c4441',[0,0,0],[1.13,.74,.12],data);
   art.print(monitor,'bezel',[0,0,.063],[1.108,.715]);
   screen=box(monitor,'#233c3e',[0,0,.08],[1,.61,.02],{type:'test',deviceId:d.id,label:'Theo’s bookings screen · run service test'});
   screen.material=screenMat;box(g,'#354b49',[-.35,.2,0],[.09,.3,.1],data);
   keyboard(-.35,.065,.456,1,.34);
 } else {
   body=rounded(g,'#3c5352',[0,.25,0],[.94,.48,.7],data);
   art.print(g,d.kind==='server'?'server':'computer',[0,.25,.354],[.897,.441]);
 }
 body.material=hardware;
 bodies.set(d.id,{body,screen});
 const localPower=ap?new T.Vector3(.436,.31,.293):new T.Vector3(sw?.54:roleId==='role.reception'?(d.kind==='laptop'?.49:.91):.36,sw?.61:.28,sw?.465:.42);const power=box(g,'#151f21',localPower.toArray(),[.13,.15,.055],{type:'port',deviceId:d.id,socketId:d.id+'.power',medium:'power',label:`${d.label} · Power inlet`});hitObjects.push(power);portPositions.set(d.id+'.power',localPower.clone().add(pos));
 for(const [i,p] of ports.entries()){
   const local=ap?new T.Vector3(.15,.31,.307):new T.Vector3(sw?-.61+(i+.5)*1.22/ports.length:roleId==='role.reception'?.65:.12,sw?.28:.38,sw?.48:.438);
   const port=box(g,'#101f23',local.toArray(),[sw?.14:.2,.16,.08],{type:'port',deviceId:d.id,socketId:p.id,medium:'ethernet',label:data.label+' · '+p.label+(p.cableId?' · connected':' · free')});
   hitObjects.push(port);portMeshes.push({mesh:port,port:p,device:d});
   box(g,'#e4c078',[local.x,local.y+.065,local.z+.045],[.11,.02,.012]);
   const led=p.link==='up'?'#50ed99':p.link==='down'?'#ffb34f':'#526059';
   const point=[local.x+.057,local.y+.116,local.z+.012];
   const lamp=box(g,led,point,[.043,.036,.033]);
   if(p.link!=='off'){
     lamp.material=mat(led,true);point[2]+=.022;
     if(visit2)lights.push({point:new T.Vector3(...point).add(pos),colour:led});
     else art.halo(g,point,led,.158);
   }
   portPositions.set(p.id,local.clone().add(pos));
 }
 const indicator=ball(g,d.powered?'#50d58b':'#708075',[ap?-.434:sw?-.55:roleId==='role.reception'?(d.kind==='laptop'?.49:.91):-.37,ap?.528:sw?.6:.16,ap?.273:sw?.45:.43],[.035,.035,.025]);
 if(d.powered)indicator.material=mat('#50d58b',true);
 g.traverse(o=>{if(o.isMesh&&['device','test'].includes(o.userData.type))hitObjects.push(o);});devicePositions.set(d.id,pos.clone().add(new T.Vector3(0,.35,.2)));
 if(d.powered){const start=outlets[roleId==='role.reception'?0:1].clone();tube(dynamic,start,portPositions.get(d.id+'.power'),'#111819',.045);}
 }
 for(const c of v.cables){const a=portPositions.get(c.fromPortId),b=portPositions.get(c.toPortId);if(a&&b){const curve=tube(dynamic,a,b,'#197e8b');curves.set(c.id,curve);box(dynamic,'#a7cbd0',a.clone().add(new T.Vector3(0,0,.05)).toArray(),[.12,.1,.14]);box(dynamic,'#a7cbd0',b.clone().add(new T.Vector3(0,0,.05)).toArray(),[.12,.1,.14]);}}
 if(visit2){
   // Keep the cases and screens live for close-ups. Batch fixed cables and
   // socket detail, retaining each unrendered port as a separate ray target.
   art.lenses(dynamic,lights);
   batchPaint(dynamic,paint,o=>o.material.userData.paint===true&&(o.parent.parent===dynamic||o.parent===dynamic),true);
   batchPaint(dynamic,lamps,o=>o.material.userData.paint===false,true);
 }
 if(closeDevice)buildDetail();scene.updateMatrixWorld(true);dirty();}
 function hit(e){
   const rect=host.getBoundingClientRect();
   pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
   ray.setFromCamera(pointer,camera);
   const obj=ray.intersectObjects(closeDevice?equipment.hits:hitObjects,false)[0];
   if(obj||closeDevice)return obj?.object.userData;
   const person=ray.intersectObjects(walkers,false)[0];if(person)return person.object.userData;
   const point=ray.ray.intersectPlane(ground,new T.Vector3());
   if(point&&point.x>=-5.1&&point.x<=(visit2?11.39:5.1)&&point.z<=3.65&&point.z>=(visit2&&point.x>5.1?-5.65:-3.65))return {type:'floor',point};
 }
 function endpoint(h,type){const d=view.devices.find(d=>d.id===h?.deviceId);if(!d)return null;const p=d.ports.find(p=>p.id===h.socketId)||d.ports.find(p=>p.medium==='ethernet'&&!p.cableId)||d.ports.find(p=>p.medium==='ethernet');return {deviceId:d.id,socketId:type==='power'?d.id+'.power':h?.medium==='power'?h.socketId:p?.id||d.id+'.usb'};}
 function stopPreview(){if(drag?.closeup)equipment.returnPlug();drag=null;clear(preview);for(const p of portMeshes){p.mesh.material=mat('#101f23');if(visit2)p.mesh.visible=false;}callbacks.dragHint('');dirty();}
 function cancel(){
   clearTimeout(clickTimer);down=null;floor.cancel();stopPreview();
 }
 renderer.domElement.addEventListener('dblclick',e=>{
   if(closeDevice)return;
   clearTimeout(clickTimer);const h=hit(e);
   if(h)floor.click(h,true);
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
   hoverDevice=!closeDevice&&h?.deviceId;hoverGlow.visible=!!hoverDevice&&!h.loose;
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
     if(!e.shiftKey&&!selectedTool&&h.deviceId&&h.type!=='test'){
       clickTimer=setTimeout(()=>floor.click(h),245);
     }else floor.click(h,false,e.shiftKey);
   }
 });
 renderer.domElement.addEventListener('pointercancel',()=>{
   const returnLead=drag&&!closeDevice;
   cancel();if(returnLead)callbacks.cancel();
 });
 renderer.domElement.addEventListener('pointerleave',()=>{callbacks.hover('');hoverGlow.visible=false;dirty();});
 function disposePacket(){if(!packet)return;packet.mesh.removeFromParent();for(const m of packet.trail){m.removeFromParent();m.material.dispose();}packet.burst.removeFromParent();packet.burst.material.dispose();packet=null;}
 function animateTest(test,reduced){disposePacket();if(!test||test.stale||reduced){dirty();return;}
 const points=[];
 let pathIds=displayPath(view,test);
 if(!test.pass){
   const byRole=role=>view.devices.find(d=>d.roleId===role);
   const source=view.devices.find(d=>d.id===test.sourceDeviceId);
   let stop;
   if(test.code?.startsWith('ADDRESS_'))stop=source;
   if(test.code==='SWITCH_OFF')stop=byRole('infra.switch');
   if(test.code==='AP_OFF')stop=byRole('infra.ap');
   if(test.code==='DEVICE_OFF')stop=source?.powered?byRole('role.records'):source;
   // An incomplete path has no recorded cable route. Mark a known empty
   // endpoint without drawing a trip across the missing link.
   if(test.code==='PORT_DISCONNECTED'&&!pathIds.length){
     const end=view.devices.find(d=>d.id===source?.wifiApId)||source;
     const host=byRole('role.records');
     const wired=d=>d?.ports.some(p=>p.medium==='ethernet'&&p.cableId);
     stop=wired(end)&&!wired(host)?host:end;
   }
   if(stop)pathIds=[stop.id];
   if(test.code==='DEVICE_MISSING'){
     const missing=Object.keys(positions).find(role=>!byRole(role));
     if(missing)points.push(positions[missing]);
   }
 }
 for(let i=0;i<pathIds.length;i++){const id=pathIds[i];const wireless=visit2&&view.devices.find(d=>d.id===test.sourceDeviceId)?.ports.some(p=>p.medium==='wifi'&&p.id===id);
 if(wireless){
   const source=devicePositions.get(test.sourceDeviceId),ap=devicePositions.get(pathIds[i+1]);
   if(source&&ap){
     const mid=source.clone().lerp(ap,.5);mid.y=Math.max(source.y,ap.y)+1.94;
     points.push(...new T.QuadraticBezierCurve3(source,mid,ap).getPoints(26));
   }
 }else if(curves.has(id)){const cable=view.cables.find(c=>c.id===id);const path=curves.get(id).getPoints(20);if(cable.fromDeviceId!==pathIds[i-1])path.reverse();points.push(...path);}else if(devicePositions.has(id))points.push(devicePositions.get(id).clone());}if(!points.length){const d=view.devices.find(d=>d.roleId==='role.reception');points.push(devicePositions.get(test.sourceDeviceId)||devicePositions.get(d?.id)||positions['role.reception']);}const m=new T.Sprite(envelopeMat);m.name='test-packet';m.scale.set(visit2?1.14:.96,visit2?.66:.56,1);m.renderOrder=10;scene.add(m);const trail=Array.from({length:4},()=>{const n=new T.Sprite(envelopeMat.clone());n.scale.set(.54,.33,1);n.renderOrder=9;scene.add(n);return n;});const burst=new T.Mesh(sphereGeo,new T.MeshBasicMaterial({color:'#ff4d32',wireframe:true,transparent:true,opacity:1,depthTest:false}));burst.visible=false;scene.add(burst);
 packet={mesh:m,trail,burst,points,pass:test.pass,start:performance.now()};dirty();}
 function restoreVisibility(){
   for(const node of hidden)node.visible=true;
   hidden.length=0;

   scene.background=background;fill.visible=shade.visible=false;
 }
 function buildDetail(){
   restoreVisibility();

   const tester=closeDevice==='tester',monitor=['bookings','settings','tablet'].includes(closeMode);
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
   if(id===tabletId)moveNurse(0,true);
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
 function plugFeedback(result,id,socket,type,key){
   if(closeDevice!==id)return;
   equipment.feedback(result,socket,type,key);dirty();
 }
 return {update,animateTest,plugFeedback,closeup,leaveCloseup,
   testerPress(index,corner){equipment.corner(corner);equipment.press(index);dirty();},
   setReduced(value){
     if(reducedMotion&&!value)pulseUntil=performance.now()+2000;
     reducedMotion=value;if(value)disposePacket();dirty();
   },
   setGraphics(mode){graphics.set(mode);dirty();},
   jump(id){cancel();floor.jump(id);following=true;follow(0,true);dirty();},
   setTool(type){selectedTool=type;},cancel,
   keyDown(key,focused){
     if(closeDevice||drag)return false;
     clearTimeout(clickTimer);return floor.keyDown(key,focused);
   },
   keyUp:floor.keyUp,
   look(index){people.look(index);dirty();},
   restart(){cancel();following=false;pan.set(0,0);floor.reset();resize();},
   camera(delta,scale=0){if(closeDevice)return;angle=T.MathUtils.clamp(angle+delta,-.35,.55);zoom=T.MathUtils.clamp(zoom+scale,.78,visit2?1.95:1.35);resize();},
   reset(){if(closeDevice)return;angle=startAngle;zoom=1;following=true;resize();},
   stats(){return {triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls};}};
}
