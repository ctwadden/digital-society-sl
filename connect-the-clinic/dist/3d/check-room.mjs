// Real Three geometry/raycast smoke check; a stub renderer means this is NOT
// browser, WebGL, screenshot, renderer.info or frame-rate evidence.
import {createWalk,distance,entrance,reach,walkable,clinic,stations,cardPoint,mentorDoor,managerPoint} from './walking.js';
import {dropActions} from './closeup-view.js';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {arrive,choose,dispatchApprenticeship,deriveApprenticeship,cableActions,moveAna,joinWifi,runTest,permissions} from './actions.js';
const context={console};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('./vendor/three.min.js',import.meta.url),'utf8'),context);globalThis.THREE=context.THREE;
const handlers={};let camera,scene,resize;const queue=[];
globalThis.requestAnimationFrame=fn=>{queue.push(fn);return 1;};
globalThis.ResizeObserver=class {constructor(fn){this.fn=fn;resize=fn;}observe(){this.fn();}};
globalThis.document={hidden:false,addEventListener(){},createElement(tag){return {tagName:tag.toUpperCase(),style:{},remove(){this.removed=true;},getContext(){return {fillRect(){},fillText(){},createRadialGradient(){return {addColorStop(){}};},save(){},restore(){},translate(){},rotate(){},beginPath(){},arc(){},moveTo(){},lineTo(){},stroke(){},fill(){},roundRect(){}};}};}};
let reduced=true;globalThis.matchMedia=()=>({matches:reduced});
THREE.WebGLRenderer=class {constructor(){this.domElement={style:{},addEventListener(name,fn){handlers[name]=fn;},setPointerCapture(){}};this.info={render:{triangles:0,calls:0}};}setPixelRatio(){}setSize(){}render(s,c){scene=s;camera=c;s.updateMatrixWorld(true);c.updateMatrixWorld(true);}};
const {createRoom}=await import('./room.js');let state=arrive();
function send(a){const r=dispatchApprenticeship(state,a);assert(r.accepted,r.message);state=r.state;room.update(deriveApprenticeship(state));return r;}
const nodes=[];const host={clientWidth:1056,clientHeight:563,dataset:{},append(n){nodes.push(n);},getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight};}};
const opened=[],talked=[],tools=[],cards=[];
let projections=[],lastKey=null;const installations=[];const connections=[];const room=createRoom(host,{project(rects){projections=rects;},testerButton(i){lastKey=i;room.testerPress(i,i===1);},hover(){},dragHint(){},cancel(){send({type:'RELEASE_CABLE'});},connect(type,from,to){connections.push({type,from,to});for(const a of cableActions(type,from,to))send(a);},install(id){installations.push(id);},device(id){cards.push(id);},tool(type){tools.push(type);},test(){},
 talk(name){talked.push(name);},closeup(id){opened.push(id);},closeupDrop(type,id,socket,key){
 let result;
 for(const a of dropActions(deriveApprenticeship(state),type,id,socket))result=send(a);
 room.plugFeedback(result,id,socket,type,key);
}});
for(const [roleId,kind]of [['role.reception','desktop'],['infra.switch','switch4'],['role.records','server']])send(choose(roleId,kind));
function flush(observe=()=>{}){
 let now=performance.now(),count=0;
 while(queue.length){
   assert(++count<900,'the renderer must settle');
   queue.shift()(now+=1000/60);observe();
 }
}flush();
function location(socketId){let result;scene.traverse(o=>{if(o.userData.socketId===socketId){const v=o.getWorldPosition(new THREE.Vector3()).project(camera);result={clientX:(v.x+1)*host.clientWidth/2,clientY:(1-v.y)*host.clientHeight/2,button:0,pointerId:1};}});assert(result);return result;}
const v=deriveApprenticeship(state),desk=v.devices.find(d=>d.roleId==='role.reception'),sw=v.devices.find(d=>d.roleId==='infra.switch');
const start=location(desk.ports[0].id),end=location(sw.ports[0].id);
handlers.pointerdown(start);handlers.pointermove(end);handlers.pointerup(end);flush();
assert.equal(connections.length,1);assert.equal(connections[0].from.socketId,desk.ports[0].id);assert.equal(connections[0].to.socketId,sw.ports[0].id);assert.equal(deriveApprenticeship(state).cables.length,1);
console.log('PASS: real Three raycast + projected pointer drag dispatched both Ethernet endpoints to the engine. Renderer stubbed; no browser/rendering claim.');

// Camera uses projected room bounds rather than a constant vertical span.
for(const width of [1056,744]){host.clientWidth=width;host.clientHeight=563;resize();flush();for(const x of[-5.25,5.25])for(const y of[-.3,3.35])for(const z of[-3.65,3.7]){const p=new THREE.Vector3(x,y,z).project(camera);assert(Math.abs(p.x)<=.901&&Math.abs(p.y)<=.901,'room bounds must remain inside 90% framing');}}
// Click the visible monitor and route its actual hit to the service tester.
let screen;scene.traverse(o=>{if(o.userData.type==='test')screen=o;});assert(screen,'bookings monitor is present');assert(screen.parent.rotation.y<0,'monitor faces Theo on the left');
// Fail packet reaches its endpoint, shows its result, then cleans up all sprites.
const test={pathIds:[desk.id],pass:false};room.animateTest(test,false);queue.shift()(performance.now()+740);assert(scene.children.some(o=>o.isSprite&&o.visible),'failed packet result remains visible');queue.shift()(performance.now()+1200);assert(!scene.children.some(o=>o.isSprite),'packet and trails are removed');flush();
room.animateTest(test,true);flush();assert(!scene.children.some(o=>o.isSprite),'reduced motion skips packet');
room.update({...deriveApprenticeship(state),devices:[],cables:[]});flush();const labels=nodes.filter(n=>n.className==='install-label'&&!n.removed);assert.equal(labels.length,3);assert(labels.every(n=>n.style.transform&&!n.style.transform.includes('NaN')),'installation labels are projected');
console.log('PASS: 90% room framing at both canvas widths, monitor orientation, fail-packet cleanup, reduced packet motion, three projected install labels.');

assert(labels.every(n=>n.tagName==='BUTTON'),'labels must be keyboard buttons');labels[0].onclick();
assert.equal(installations.length,0,'far label waits for arrival');
flush();
assert.equal(installations.length,1,'label opens installation chooser callback');
assert.equal(installations[0],'role.reception');
assert(labels[0].textContent.startsWith('E · Install desk computer'));
room.keyDown('e');flush();assert.equal(installations[1],'role.reception');
room.restart();flush();
console.log('PASS: projected installation label button activates chooser callback.');

room.update(deriveApprenticeship(state));room.setReduced(true);room.closeup(sw.id);flush();
const drop=location(sw.ports[1].id);handlers.drop({...drop,preventDefault(){},dataTransfer:{getData(){return 'phone';}}});flush();
assert.equal(deriveApprenticeship(state).lastResult.code,'PHONE_CORD_IN_RJ45');
room.leaveCloseup();flush();
console.log('PASS: real Three close-up port raycast routes telephone drop to the engine mistake.');

function geometryBudget(){
 let triangles=0,calls=0;
 scene.traverseVisible(o=>{
   if(!o.material?.visible)return;
   if(o.isSprite){triangles+=2;calls++;return;}
   if(o.isLine){calls++;return;}
   if(!o.isMesh)return;
   triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
   calls++;
 });
 assert(triangles<60000,'procedural geometry triangle bound');
 assert(calls<150,'visible mesh submission bound');
 return {triangles,calls};
}
assert(!walkable({x:-3.49,z:-2.98})&&!walkable({x:-1.57,z:-3.01})&&!walkable({x:.52,z:-2.98}),
  'the chairs, cooler and coat stand are outside the walking route');
assert(walkable({x:-3.49,z:-2.1}),'keep the aisle behind Theo open');
room.update(deriveApprenticeship(state));flush();console.log('Geometry-only room bounds:',geometryBudget());
const service=v.devices.find(d=>d.roleId==='role.records');
function visible(predicate) {
 const result=[];scene.traverseVisible(o=>{if(predicate(o))result.push(o);});return result;
}
function pointerAt(o) {
 const p=o.getWorldPosition(new THREE.Vector3()).project(camera);
 return {clientX:(p.x+1)*host.clientWidth/2,clientY:(1-p.y)*host.clientHeight/2,button:0,pointerId:1};
}
const equipment=scene.getObjectByName('equipment');
function verifyFrame(d,mode='back') {
 room.closeup(d.id,mode);flush();
 const screen=mode!=='back';
 const name=screen?'focused-screen':'focused-case';
 const [model]=visible(o=>o.name===name&&o.userData.deviceId===d.id);
 assert(model,'actual installed case or monitor must remain visible');
 const bounds=model.geometry.boundingBox;
 const project=(x,y,z=0)=>new THREE.Vector3(x,y,z).applyMatrix4(model.matrixWorld).project(camera);
 const center=project(0,0),top=project(0,bounds.max.y),bottom=project(0,bounds.min.y);
 const height=(top.y-bottom.y)/2;
 assert(Math.abs(center.x)/2<=.10&&Math.abs(center.y)/2<=.10,'device centre within 10% of canvas centre');
 assert(height>=.5&&height<=.7,'device fills at least half of the canvas vertically');
 const axis=new THREE.Vector3(0,0,1).applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion()));
 const direction=camera.getWorldDirection(new THREE.Vector3());
 assert(direction.dot(axis)*(screen||d.kind.startsWith('switch')?-1:1)>.999,'correct physical face');
 // Shoot through a grid over the installed face, excluding only its own
 // detail (port mouldings, cords and rack) and transparent pick volumes.
 const roomMeshes=visible(o=>o.isMesh&&o.material.visible!==false&&o.material.opacity>.15&&
   !equipment.getObjectById(o.id));
 const raycaster=new THREE.Raycaster();
 for(const u of [-.8,-.4,0,.4,.8])for(const v of [-.8,-.4,0,.4,.8]){
   const point=project(u*bounds.max.x,v*bounds.max.y);
   raycaster.setFromCamera(point,camera);
   const first=raycaster.intersectObjects(roomMeshes,false)[0]?.object;
   assert(first===model,'opaque room mesh obscures '+d.label+' at '+[u,v]);
 }
 for(const rect of projections){
   assert(rect.left>=0&&rect.top>=0&&rect.left+rect.width<=host.clientWidth+.01&&
     rect.top+rect.height<=host.clientHeight-96,'unobstructed '+rect.key);
 }
 if(screen)assert.equal(projections[0].key,'lcd');
 else{
   assert.equal(projections.filter(r=>r.kind==='rack').length,5);
   for(const p of d.ports.filter(p=>p.medium==='ethernet')){
     const port=visible(o=>o.userData.socketId===p.id)[0];assert(port);
     const pt=pointerAt(port);assert(pt.clientX>=0&&pt.clientX<=host.clientWidth&&pt.clientY<host.clientHeight-96);
     if(!port.userData.label.endsWith('empty'))continue;
     // Include the detail itself here. A routed cord can obscure a free
     // RJ45 even if the rest of the room is entirely out of the way.
     for(const x of [-.055,0,.055])for(const y of [-.04,0,.04]){
       const point=port.localToWorld(new THREE.Vector3(x,y,0)).project(camera);
       raycaster.setFromCamera(point,camera);
       const obstacle=raycaster.intersectObject(equipment,true).find(h=>h.object.visible&&h.object.material.visible!==false);
       if(obstacle)assert(equipment.worldToLocal(obstacle.point.clone()).z<.13,'cord obscures '+p.label);
     }
   }
 }
 console.log(host.clientWidth,d.kind,mode,'centre %',[(1+center.x)*50,(1-center.y)*50].map(n=>n.toFixed(1)),
   'height %',(height*100).toFixed(1),'geometry only',geometryBudget());
}
for(const width of [1056,744]) {
 host.clientWidth=width;resize();flush();
 for(const d of [desk,sw,service])verifyFrame(d);
 verifyFrame(desk,'bookings');verifyFrame(desk,'settings');
 room.leaveCloseup();flush();
}
function dragPlug(d,type,port) {
 room.closeup(d.id);flush();
 const [plug]=visible(o=>o.userData.cableType===type);
 const dest=location(port);
 handlers.pointerdown(pointerAt(plug));handlers.pointermove(dest);flush();
 const follows=equipment.children.some(m=>m.isMesh&&m.material.visible&&
   Math.hypot(pointerAt(m).clientX-dest.clientX,pointerAt(m).clientY-dest.clientY)<.5);
 assert(follows,'dragged model follows pointer');
 if(type==='ethernet'||type==='power')assert(visible(o=>o.material?.color?.getHexString()==='65ffd3').length>0,'matching port glows');
 handlers.pointerup(dest);flush();
}
dragPlug(service,'phone',service.ports[0].id);
assert.equal(deriveApprenticeship(state).lastResult.code,'PHONE_CORD_IN_RJ45');
for(const d of [service,sw,desk])dragPlug(d,'power',d.id+'.power');
dragPlug(service,'ethernet',service.ports[0].id);
assert.equal(deriveApprenticeship(state).pendingEnd.portId,service.ports[0].id);
dragPlug(sw,'ethernet',sw.ports[1].id);
assert.equal(deriveApprenticeship(state).cables.length,2);
assert.equal(projections.filter(p=>p.kind==='unplug').length,3);
send({type:'RUN_TEST',testId:'reception'});flush();
assert.equal(deriveApprenticeship(state).canFinish,true);
for(const d of [desk,sw,service])verifyFrame(d);
room.leaveCloseup();flush();
const pose=()=>[...camera.matrixWorld.elements,...camera.projectionMatrix.elements];
room.camera(.22,.1);flush();const original=pose();
room.closeup('tester');flush();
assert.deepEqual(pose(),original,'tester leaves room camera unchanged');
assert.equal(projections.filter(p=>p.kind==='key').length,3);
assert(projections.some(p=>p.key==='lcd'&&p.height>150),'tester screen projected');
console.log('Tester with powered, connected room, geometry only',geometryBudget());
for(const index of [0,1,2]) {
 const [key]=visible(o=>o.userData.type==='testerButton'&&o.userData.index===index);
 const pt=pointerAt(key);handlers.pointerdown(pt);handlers.pointerup(pt);flush();
 assert.equal(lastKey,index);assert.deepEqual(pose(),original);
}
room.leaveCloseup();flush();assert.deepEqual(pose(),original);
reduced=false;room.setReduced(false);room.closeup(desk.id);
queue.shift()(performance.now()+650);
assert(!queue.length,'camera flight stops after settling');
room.setReduced(true);room.leaveCloseup();flush();assert.deepEqual(pose(),original);
send(choose('infra.switch','switch8'));flush();
const eight=deriveApprenticeship(state).devices.find(d=>d.kind==='switch8');
verifyFrame(eight);assert.equal(projections.filter(p=>p.text.startsWith('Port ')).length,8);
room.leaveCloseup();flush();
console.log('PASS: face fit, 25 occlusion rays per view, overlays, drag plane, two ends, tester pose and physical keys, flight cleanup, eight-port layout.');

// Walk the actual scene at the two CSS canvas sizes. Project a world point
// and send pointer events rather than giving the walker a synthetic path.
function floorTap(x,z) {
 const p=new THREE.Vector3(x,.09,z).project(camera);
 const e={button:0,pointerId:42,pointerType:'touch',clientX:(p.x+1)*host.clientWidth/2,clientY:(1-p.y)*host.clientHeight/2};
 handlers.pointerdown(e);handlers.pointerup(e);
}
const you=()=>scene.getObjectByName('You').position;
const mags=()=>scene.getObjectByName('Mags').position;
function checkFeet(){
 for(const p of [you(),mags()]){
   assert(walkable(p),'walkable '+[p.x,p.z]);
   assert(Math.abs(p.x)<5&&Math.abs(p.z)<3.5,'clinic bounds');
   assert(!(p.x>-4.09&&p.x<.09&&p.z>-.23&&p.z<1.53),'desk collision');
   if(Math.abs(p.x-1.1)<.11)assert(p.z>-1.55&&p.z<1.74,'doorway only');
 }
 assert(distance(you(),mags())>.64,'Mags must give way');
}
for(const width of [1056,744]){
 host.clientWidth=width;room.restart();resize();flush();
 assert(distance(you(),entrance)<.001);
 const origin=pose();
 let crossed=false,frames=0;
 floorTap(2.8,-.71);flush(()=>{
   checkFeet();frames++;
   if(Math.abs(you().x-1.1)<.1)crossed=true;
 });
 assert(crossed&&frames>85&&frames<145,'tap crosses the doorway at a walking pace');
 assert(distance(you(),{x:2.8,z:-.71})<.01);
 assert(distance(you(),mags())<1.21,'mentor stops within talking distance');
 assert.notDeepEqual(pose(),origin,'camera follows the walk');
 room.keyDown('e');flush();assert.equal(opened.at(-1),eight.id,'E opens nearest switch');
 room.keyDown(' ');flush();assert.equal(opened.at(-1),eight.id);
 const near=nodes.find(n=>!n.removed&&!n.hidden&&n.textContent==='Close-up · Service host');
 assert(near,'second shelf prompt');near.onclick();flush();assert.equal(opened.at(-1),service.id);
 room.keyDown('t');flush();assert.equal(tools.at(-1),'tester');
 assert.equal(queue.length,0);
 console.log('PASS: '+width+' × 563 floor tap, doorway, collision, follow, E, Space, T and second prompt.');
}
// Raycast both sprint gestures at the same distant floor tile as ordinary walking.
for(const gesture of ['shift','double']){
 room.restart();flush();
 const p=new THREE.Vector3(2.8,.09,-.71).project(camera);
 const tap={button:0,pointerId:31,clientX:(p.x+1)*host.clientWidth/2,clientY:(1-p.y)*host.clientHeight/2,shiftKey:gesture==='shift'};
 handlers.pointerdown(tap);handlers.pointerup(tap);
 if(gesture==='double')handlers.dblclick(tap);
 queue.shift()(performance.now());
 assert(Math.abs(distance(you(),entrance)-5/60)<.001,gesture+' starts at sprint speed');
 flush(checkFeet);
 assert(distance(you(),{x:2.8,z:-.71})<.01&&distance(you(),mags())<reach);
}
console.log('PASS: Shift-click and double-click raycasts sprint through the doorway with Mags.');
room.restart();flush();
const far=location(eight.ports[0].id);
room.setTool('power');handlers.pointerdown(far);handlers.pointerup(far);
assert.equal(cards.length,0,'distant device action queued');
queue.shift()(performance.now()+20);assert.equal(cards.length,0);
floorTap(-2.7,2.45);flush(checkFeet);
assert.equal(cards.length,0,'floor tap cancels the queued action');
room.restart();flush();
const farAgain=location(eight.ports[0].id);
handlers.pointerdown(farAgain);handlers.pointerup(farAgain);
assert.equal(cards.length,0);
flush(checkFeet);
assert.deepEqual(cards,[eight.id],'single far tap acts once on arrival');
assert(distance(you(),{x:3.2,z:-1.65})<=reach);
room.setTool(null);
room.restart();flush();room.camera(.35);flush();
const dx=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
const prev=you().clone();
room.keyDown('arrowright');queue.shift()(performance.now());room.keyUp('arrowright');flush();
assert(you().clone().sub(prev).normalize().dot(dx)>.999,'walk right follows camera yaw');
const at=you().clone();room.keyDown('a');queue.shift()(performance.now());room.keyUp('a');flush();
assert(you().clone().sub(at).normalize().dot(dx)<-.999,'A reverses screen-right');
room.restart();flush();
const theoHit=visible(o=>o.userData.name==='Theo')[0];
const pt=pointerAt(theoHit);handlers.pointerdown(pt);handlers.pointerup(pt);flush(checkFeet);
assert.equal(talked.at(-1),'Theo');room.keyDown('e');flush();assert.equal(talked.length,2);
room.restart();flush();
const magsHit=visible(o=>o.userData.name==='Mags')[0];
const mp=pointerAt(magsHit);handlers.pointerdown(mp);handlers.pointerup(mp);flush(checkFeet);
assert.equal(talked.at(-1),'Mags');
console.log('PASS: queued device tap, cancellation, camera-relative keys, Theo and Mags.');

// Take a real first PLUG into the room and finish at the switch.
room.restart();flush();
for(const c of deriveApprenticeship(state).cables)send({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:c.id}});
send({type:'HOLD_CABLE',cableType:'ethernet'});flush();
assert(scene.getObjectByName('held-ethernet'),'actual plug in hand');
send({type:'PLUG',deviceId:desk.id,socketId:desk.ports[0].id});flush();
const lead=scene.getObjectByName('loose-lead');
const first=lead.children[0].geometry;
floorTap(2.8,-.71);flush(checkFeet);
assert(lead.children[0].geometry!==first,'loose lead follows the hand');
const path=lead.children[0].geometry.parameters.path,hand=scene.getObjectByName('held-ethernet');
assert(path.getPoint(1).distanceTo(hand.getWorldPosition(new THREE.Vector3()))<.001);
assert(path.getPoints(50).some(p=>p.y<.2&&p.x>.6&&p.x<1.5),'loose lead runs along doorway floor');
console.log('Walking with loose cable and eight-port switch, geometry only',geometryBudget());
dragPlug(eight,'ethernet',eight.ports[0].id);room.leaveCloseup();flush();
assert.equal(deriveApprenticeship(state).cables.length,1);
assert.equal(lead.children.length,0);assert(!scene.getObjectByName('held-ethernet'));
console.log('PASS: first PLUG, trailing cable to hand, second PLUG in switch close-up, cleanup.');

// Graphics transitions use real renderer settings with a simulated frame clock.
{
 const {createQuality,graphicsProfile}=await import('./quality.js');
 const levels=[],q=createQuality(n=>levels.push(n));
 const sample=(dt,n)=>{for(let i=0;i<n;i++)q.sample(dt);};
 sample(22,46);sample(30,30);q.sample(0);sample(25,39);assert.equal(q.level,0);
 q.sample(25);assert.equal(q.level,1);sample(16,70);assert.equal(q.level,1);
 sample(25,40);sample(27,38);sample(99,40);assert.deepEqual(levels,[1,2,3]);
 q.set('auto');assert.equal(q.level,3);q.set('pretty');sample(28,50);assert.equal(q.level,0);
 q.set('fast');sample(16,70);assert.equal(q.level,3);
 assert.deepEqual([0,1,2,3].map(n=>graphicsProfile(n,2)),[
   {ratio:1.5,simple:false,shadowSize:128},{ratio:1,simple:false,shadowSize:128},
   {ratio:1,simple:true,shadowSize:128},{ratio:1,simple:true,shadowSize:32}]);
 room.setGraphics('fast');flush();assert.equal(+host.dataset.shadowSize,32);
 room.setGraphics('pretty');flush();assert.equal(+host.dataset.shadowSize,128);
 console.log('PASS: graphics threshold, idle reset, single steps, Fast, Pretty, no automatic upgrade and real contact texture sizes.');
}
for(const [sprint,speed] of [[false,3.2],[true,5]]){
 const w=createWalk();w.go({x:0,z:3.1},null,sprint);w.tick(.1,0);
 assert(Math.abs(distance(w.player,entrance)-speed*.1)<1e-6);
}
for(const lead of [false,true]){
 const w=createWalk(true,lead);
 for(const point of [{x:-1.8,z:.72},{x:2.86,z:-1.65},{x:5.18,z:.04},{x:6.39,z:-2.68},{x:6.39,z:1.66},...(lead?[managerPoint]:[])]){
   w.go(entrance,{type:'cancelled'},true);w.jump(point);
   assert(clinic.walkable(w.player)&&clinic.walkable(w.mags));
   assert(distance(w.player,point)<=reach&&distance(w.mags,w.player)>.64);
   assert(lead?distance(w.mags,mentorDoor)<.001:distance(w.mags,w.player)<=reach);
   assert(!w.tick(.05,0).active);
 }
}
console.log('PASS: 3.2 m/s walk, 5 m/s sprint, five reachable jump destinations, queue cancellation and mentor placement.');
// Pairwise destination reversals catch a follower pinned in a tight aisle.
// Start each pair at the entrance. Test normal and longer frame intervals.
const stops=[{x:-1.8,z:.72},{x:2.86,z:-1.65},{x:3.54,z:-1.65},
  {x:-4.65,z:.4},{x:4.7,z:-1},{x:-3.05,z:-.15},entrance];
for(const dt of [.016,.033,.075])for(const from of stops)for(const to of stops){
 const walk=createWalk();
 for(const dest of [from,to]){
   walk.go(dest);let frames=0;
   do{
     assert(walkable(walk.player)&&walkable(walk.mags));
     assert(distance(walk.player,walk.mags)>.64);
     assert(++frames<1000,'walk must settle');
   }while(walk.tick(dt,0).active);
   assert(distance(walk.player,dest)<=reach,'pairwise route '+JSON.stringify({from,to,dt,player:walk.player,mags:walk.mags}));
 }
}
console.log('PASS: 147 destination pairs including the return from Theo around the plant.');

// Independent floor simulation for long steps, reversals and fixed obstructions.
const motor=createWalk();
for(const p of [{x:-1.8,z:.72},{x:2.86,z:-1.65},{x:3.54,z:-1.65},{x:-1.8,z:.72},
 {x:-4.65,z:.4},{x:4.7,z:-1},{x:-3.05,z:-.15},entrance]){
 motor.go(p);let n=0,step;
 do{
   step=motor.tick(.05,.4);
   assert(walkable(motor.player)&&walkable(motor.mags));
   assert(distance(motor.player,motor.mags)>.64);
   assert(++n<240,'path must finish');
 }while(step.active);
 assert(distance(motor.player,p)<=reach,'reachable '+JSON.stringify({p,player:motor.player,mags:motor.mags}));
}
motor.reset();motor.keys.add('w');
for(let i=0;i<50;i++)motor.tick(.08,0);
assert(motor.player.z>=1.79&&motor.player.z<1.84,'held key stops at desk');
console.log('PASS: repeat trips, outlets, wall and furniture bounds, walking against desk.');

// Walk both ways through the new doorways, including immediate reversals.
const examA=stations['location.exam-a'],examB=stations['location.exam-b'],closet={x:3,z:0};
assert(!walkable(examA)&&!walkable(examB),'the first visit still has its old floor');
for(const p of [{x:5.1,z:-2},{x:8.7,z:-1.02},{x:9.53,z:-3.76},
  {x:6.16,z:-.54},{x:8.11,z:1.17},{x:10.94,z:-4.59}])assert(!clinic.walkable(p));
function checkWingFeet(a,b){
  assert(distance(a,b)>.64,'Mags gives way in the exam wing');
  for(const p of [a,b]){
    assert(clinic.walkable(p),'clear floor at '+JSON.stringify(p));
    if(p.x>4.77&&p.x<5.44)assert(p.z>=-.46&&p.z<=1.38,'closet door');
    if(p.x>5.44&&p.z>-1.36&&p.z<-.68)assert(p.x>=5.91&&p.x<=7.97,'exam room door');
  }
}
for(const dt of [.016,.033,.075]){
  const walk=createWalk(true);
  for(const dest of [closet,examA,closet,examB,closet,examA,examB,examA,cardPoint,entrance]){
    walk.go(dest);let frames=0,step;
    do{
      step=walk.tick(dt,0);
      checkWingFeet(walk.player,walk.mags);
      assert(++frames<1000,'walk must settle');
    }while(step.active);
    assert(distance(walk.player,dest)<.01,'walk to '+JSON.stringify(dest));
    assert(distance(walk.mags,dest)<=reach,'mentor reaches '+JSON.stringify(dest));
  }
}
console.log('PASS: Visit 2 closet to A and back, closet to B and back, room reversals, card and reception at three frame intervals.');

{
  // Use the real Visit 2 room and callbacks. No gameplay state is assigned
  // directly, even for the wireless path and the power indicator.
  let state2=arrive(2);
  const current=()=>deriveApprenticeship(state2);
  const device=id=>current().devices.find(d=>d.roleId===id);
  const ap=device('infra.ap'),tablet=device('role.nurse'),rack=device('infra.switch');
  const entries=[],markers=[];
  const wingHost={...host,append(n){markers.push(n);}};
  function act(a){
    const r=dispatchApprenticeship(state2,a);assert(r.accepted,r.message);
    state2=r.state;wing.update(current());return r;
  }
  const wing=createRoom(wingHost,{visit2:true,hover(){},dragHint(){},
    networkCard:()=>entries.push('card'),closeup:id=>entries.push(id),
    closeupDrop(type,id,socket,key){
      let result;
      for(const action of dropActions(current(),type,id,socket))result=act(action);
      wing.plugFeedback(result,id,socket,type,key);
    }
  });
  wing.setReduced(true);wing.update(current());flush();
  const ring=scene.getObjectByName('Wi-Fi coverage');
  const ana=()=>scene.getObjectByName('Ana').position;
  assert(!ring.visible&&distance(ana(),examA)<.001);
  function useMarker(name,id){
    const marker=markers.find(n=>!n.removed&&!n.hidden&&n.textContent?.includes(name));
    assert(marker,name);const before=entries.length;
    marker.onclick();flush(()=>checkWingFeet(you(),mags()));
    wing.keyDown('e');flush();
    assert.deepEqual(entries.slice(before),[id,id],name+' on arrival and via E');
  }
  for(const width of [1056,744]){
    host.clientWidth=wingHost.clientWidth=width;
    wing.restart();resize();flush();
    for(const x of [-5.25,11.5])for(const y of [-.3,3.35])for(const z of [-5.75,3.7]){
      const p=new THREE.Vector3(x,y,z).project(camera);
      assert(Math.abs(p.x)<=.941&&Math.abs(p.y)<=.941,'four-room framing');
    }
    useMarker('Network card','card');
    useMarker('Access point',ap.id);
    useMarker('Ana’s tablet',tablet.id);
    assert(distance(you(),examA)<reach);
    reduced=false;wing.setReduced(false);
    act(moveAna('location.exam-b'));
    let crossed=false;
    flush(()=>{assert(clinic.walkable(ana()));if(Math.abs(ana().z+1.02)<.1)crossed=true;});
    assert(crossed&&distance(ana(),examB)<.001,'Ana walks through the exam doorway');
    useMarker('Ana’s tablet',tablet.id);assert(distance(you(),examB)<reach);
    reduced=true;wing.setReduced(true);act(moveAna('location.exam-a'));
    assert(distance(ana(),examA)<.001,'reduced motion moves Ana immediately');flush();
  }
  console.log('PASS: Visit 2 framing, card, AP and tablet prompts plus E in both rooms, Ana walk and reduced motion at both widths.');
  function drag(d,type,socket){
    wing.closeup(d.id);flush();
    const [plug]=visible(o=>o.userData.cableType===type),end=location(socket);
    handlers.pointerdown(pointerAt(plug));handlers.pointermove(end);flush();
    handlers.pointerup(end);flush();wing.leaveCloseup();flush();
  }
  drag(ap,'power',ap.id+'.power');
  assert(ring.visible&&device('infra.ap').powered);
  for(const p of [examA,examB])assert(distance(ring.position,p)<ring.scale.x/2);
  assert.equal(queue.length,0,'reduced motion leaves a still ring');
  drag(ap,'ethernet',ap.ports.find(p=>p.medium==='ethernet').id);
  assert.equal(current().pendingEnd.deviceId,ap.id);
  drag(rack,'ethernet',rack.ports.find(p=>!p.cableId).id);
  assert.equal(current().pendingEnd,null);
  act(joinWifi(tablet.id,ap.id));act(runTest('nurse'));flush();
  const result=current().latestTest;assert(result.pass);
  const budget=geometryBudget();assert(budget.calls<90);
  wing.animateTest(result,false);queue.shift()(performance.now()+180);
  assert(scene.getObjectByName('test-packet').position.y>2.6,'packet arcs above the AP');
  assert(geometryBudget().calls<90);
  queue.shift()(performance.now()+1150);flush();assert(!scene.getObjectByName('test-packet'),'pass finishes within 1.2 seconds');
  reduced=false;wing.setReduced(false);
  const initial=ring.scale.x;queue.shift()(performance.now()+200);
  assert.notEqual(ring.scale.x,initial,'coverage pulses when motion is enabled');
  reduced=true;wing.setReduced(true);flush();assert.equal(ring.scale.x,initial);
  const uplink=device('infra.ap').ports.find(p=>p.medium==='ethernet');
  act({type:'NETWORK_ACTION',action:{type:'DISCONNECT_CABLE',cableId:uplink.cableId}});
  act(runTest('nurse'));flush();
  const failed=current().latestTest;
  assert.equal(failed.code,'PORT_DISCONNECTED');assert.deepEqual(failed.pathIds,[]);
  wing.animateTest(failed,false);queue.shift()(performance.now()+720);
  assert(distance(scene.getObjectByName('test-packet').position,{x:5.18,z:-.56})<.001);
  wing.setReduced(true);flush();assert(!scene.getObjectByName('test-packet'));
  console.log('PASS: AP power and switch rack drags, coverage, wireless packet, disconnected AP stop and cleanup. Geometry only',budget);
}

// Visit 3 reuses the wing. The two stationary staff are part of the
// collision map. Test both directions at each step size, including corners.
function leadFeet(p,m){
  checkWingFeet(p,m);
  assert(distance(m,mentorDoor)<1e-6,'Mags stays at the doorway');
  assert(distance(p,managerPoint)>.64,'clear of the manager');
}
for(const dt of [.016,.033,.075]){
  const w=createWalk(true,true);
  for(const dest of [managerPoint,mentorDoor,{x:-3.05,z:-.15},closet,examA,examB,cardPoint,
    entrance,examB,examA,mentorDoor,managerPoint,closet,entrance]){
    w.go(dest);let step,frames=0;
    do{
      step=w.tick(dt,0);leadFeet(w.player,w.mags);
      assert(++frames<1000,'lead walk settles');
    }while(step.active);
    assert(distance(w.player,dest)<=reach,'lead walk reaches '+JSON.stringify(dest));
  }
  w.reset();leadFeet(w.player,w.mags);
}
console.log('PASS: Visit 3 routes reach both staff, both exam rooms, card, entrance and closet. Mags stays clear at all three frame intervals.');
{
  let state3=arrive(3);
  const v=()=>deriveApprenticeship(state3);
  const byRole=role=>v().devices.find(d=>d.roleId===role);
  const ap=byRole('infra.ap'),rack=byRole('infra.switch');
  const markers=[],entries=[];
  const leadHost={...host,append(n){markers.push(n);}};
  const game=createRoom(leadHost,{visit2:true,leadMode:true,hover(){},dragHint(){},
    closeup:id=>entries.push(id),talk:name=>entries.push(name),inspectDrop:()=>entries.push('plug'),incidentNote:()=>entries.push('note'),
    connect(type,from,to){for(const a of cableActions(type,from,to))act(a);}
  });
  function act(a){
    const r=dispatchApprenticeship(state3,a);assert(r.accepted,r.message);
    state3=r.state;game.update(v());return r;
  }
  const settle=()=>flush(()=>leadFeet(you(),mags()));
  const use=(text,id)=>{
    const b=markers.find(m=>!m.removed&&!m.hidden&&m.textContent?.includes(text));assert(b,text);
    const n=entries.length;b.onclick();settle();game.keyDown('e');settle();
    assert.deepEqual(entries.slice(n),[id,id],'Visit 3 click and E · '+text);
  };
  game.setReduced(true);game.update(v());settle();
  const drop=scene.getObjectByName('ceiling-drop');
  assert(drop.visible&&scene.getObjectByName('Ms. Ruiz'));
  const initial=geometryBudget();assert(initial.calls<90);
  for(const w of [1056,744]){
    leadHost.clientWidth=host.clientWidth=w;
    game.restart();resize();settle();
    use('Ms. Ruiz','Ms. Ruiz');
    const hit=visible(o=>o.userData.name==='Mags')[0],at=pointerAt(hit);
    handlers.pointerdown(at);handlers.pointerup(at);settle();
    assert.equal(entries.at(-1),'Mags');
    game.keyDown('e');settle();assert.equal(entries.at(-1),'Mags');
    use('Access point',ap.id);use('Ana’s tablet',byRole('role.nurse').id);
  }
  act(runTest('nurse'));settle();
  game.animateTest(v().latestTest,false);queue.shift()(performance.now()+740);
  const stopped=scene.getObjectByName('test-packet').position;
  assert(distance(stopped,{x:5.18,z:-.56})<.001,'failure stops at AP');
  game.animateTest(null,true);settle();
  const floorPoint=new THREE.Vector3(3.96,.09,-.29).project(camera);
  const floorTap={clientX:(floorPoint.x+1)*host.clientWidth/2,clientY:(1-floorPoint.y)*host.clientHeight/2,button:0,pointerId:1};
  handlers.pointerdown(floorTap);handlers.pointerup(floorTap);settle();
  game.keyDown('e');settle();assert.equal(entries.at(-1),'plug','E reaches the loose plug');
  const loose=visible(o=>o.userData.label==='Loose Ethernet plug')[0];
  const start=pointerAt(loose),end=location(rack.ports.find(p=>!p.cableId).id);
  handlers.pointerdown(start);handlers.pointermove(end);handlers.pointerup(end);settle();
  assert(!drop.visible&&v().fault.repair,'dragged ceiling plug is now connected');
  act(runTest('nurse'));act(permissions('policy.roles-separated'));act(runTest('access'));settle();
  use('Incident note','note');
  const connected=geometryBudget();
  game.closeup('tester','access');settle();const tester=geometryBudget();
  game.animateTest(v().lastRun[1],false);queue.shift()(performance.now()+320);
  const packet=geometryBudget();assert([connected,tester,packet].every(b=>b.calls<90));
  game.animateTest(null,true);game.leaveCloseup();settle();
  act({type:'RESTART_VISIT'});game.restart();settle();
  assert(drop.visible&&!v().fault.observed);
  console.log('PASS: Visit 3 manager, Mags, AP, tablet and clipboard prompts, failed wireless hop, loose plug drag and reset. Geometry only',
    {initial,connected,tester,packet});
}

const sceneDocument=document;
// Controller event wiring in a minimal DOM fixture, not a browser/accessibility claim.
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.classList={add(){},remove(){},toggle(){}};this.isConnected=true;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(){} addEventListener(name,fn){(this.events||= {})[name]=fn;}
 querySelectorAll(query){const tags=query.split(',').map(t=>t.toUpperCase()),found=[];function walk(n){for(const c of n.children||[]){if(tags.includes(c.tagName))found.push(c);walk(c);}}walk(this);return found;}
 querySelector(query){return this.querySelectorAll(query)[0];}
 focus(){document.activeElement=this;}close(){this.open=false;}showModal(){this.open=true;}remove(){this.removed=true;}closest(){return null;} click(){this.onclick?.();}
}
const controllerHost=new Element('div');globalThis.document={activeElement:null,createElement:tag=>new Element(tag),getElementById:()=>new Element('dialog'),querySelectorAll:()=>[]};
const {createCloseups}=await import('./closeups.js');const dispatched=[];let controller;
controller=createCloseups({getView:()=>deriveApprenticeship(state),send(a){dispatched.push(a);send(a);controller.render();},batch(){},room:()=>({closeup(){},leaveCloseup(){}}),host:controllerHost,reduced:()=>true});
controller.open(desk.id,'settings');const panel=controllerHost.children[0],form=panel.querySelector('form');assert(form);assert(form.querySelectorAll('input').every(n=>n.disabled),'Visit 1 settings inputs are locked');form.onsubmit({preventDefault(){}});assert.equal(dispatched.length,0,'locked form submission dispatches nothing');
controller.open(desk.id);
const details=panel.querySelector('details');assert.equal(details.open,false);
assert.equal(details.querySelector('summary').textContent,'Keyboard controls');
details.open=true;
details.querySelectorAll('button').find(b=>b.dataset.control==='pick-power').click();
assert.equal(dispatched.at(-1).cableType,'power');
assert.equal(panel.querySelector('details').open,true,'disclosure stays open across renders');
controller.close();assert(panel.hidden,'Back closes the panel');
console.log('PASS: actual close-up controller form handler sends no action while settings are locked (minimal DOM fixture).');

// Drive the actual keyboard panel's generated controls, including the chooser
// and tester, with a live room and the existing minimal DOM/renderer fixture.
const fields=new Map();
function field(id){
 if(!fields.has(id))fields.set(id,new Element('div'));
 return fields.get(id);
}
const canvasHost=field('canvas-host');
canvasHost.clientWidth=1056;canvasHost.clientHeight=563;
const docEvents={};
globalThis.document={
 activeElement:null,hidden:false,getElementById:field,
 createElement(tag){return tag==='canvas'?sceneDocument.createElement(tag):new Element(tag);},
 addEventListener(name,fn){docEvents[name]=fn;},
 querySelectorAll(query){
   if(query==='[data-focus]')return [...field('devices').querySelectorAll('button'),...field('socket-tray').querySelectorAll('button')];
   return [];
 },
 querySelector(query){return field('tools').children.find(b=>query==='[data-tool="'+b.dataset.tool+'"]');}
};
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:true,addEventListener(){}});
const cityStore=new Map();
globalThis.localStorage={getItem:key=>cityStore.get(key)??null,setItem:(k,v)=>cityStore.set(k,v)};
globalThis.location={search:'?visit=1&from=city'};
await import('./front-desk.js');
flush();
assert(canvasHost.children.some(n=>n.className==='you-label'),'3D scene initialised');
const still=()=>assert.equal(distance(you(),entrance),0,'panel must not move the technician');
function activate(b){
 assert(b,'panel action exists');b.focus();b.click();flush(still);still();
}
const controls=prefix=>field('devices').querySelectorAll('button').filter(b=>b.dataset.focus?.startsWith(prefix));
for(let i=0;i<3;i++){
 activate(controls('install-')[0]);assert(field('card').open);
 activate(field('card-body').children.find(b=>b.className==='choice'));
}
assert(controls('power-').every(b=>b.textContent==='Take power cord'));
const tray=()=>field('socket-tray').querySelectorAll('button');
const tool=id=>field('tools').children.find(b=>b.dataset.tool===id);
activate(tool('power'));activate(tray().find(b=>b.textContent==='Power'));
assert.equal(controls('power-')[1].textContent,'Plug in power');
activate(controls('power-')[1]);activate(controls('power-')[2]);
activate(tool('phone'));activate(tray()[0]);assert(field('mags').textContent.includes('RJ11'));
assert(field('notice').textContent.includes('RJ11'));assert(field('complete').hidden);

for(const [a,b] of [[0,1],[5,2]]){
 activate(field('tools').children.find(b=>b.dataset.tool==='ethernet'));
 const sockets=()=>tray().filter(b=>!b.textContent.startsWith('Power'));
 activate(sockets()[a]);assert(field('held').textContent.includes('One end'));
 activate(sockets()[b]);assert(field('socket-tray').hidden);
}
assert(!field('retest').hidden);activate(field('retest'));assert(field('retest').hidden);
assert.equal(field('complete').hidden,false);
assert.equal(field('checks').children.length,6);
assert(field('checks').children.every(n=>n.className==='met'));
assert.equal(field('walk-hint').hidden,false);
console.log('PASS: real front-desk panel controls completed Visit 1 with the technician at the entrance.');

field('destinations').children.find(b=>b.dataset.focus==='jump-infra.switch').click();flush();
assert(distance(you(),{x:2.86,z:-1.65})<=reach);
assert(field('next-visit').hidden&&!field('collect-pay').hidden);
await field('collect-pay').onclick();
const paid=JSON.parse(cityStore.get('lanternline.city.v1.pending'));
assert(Number.isFinite(Date.parse(paid.completedAt)));
assert.deepEqual(paid,{visitId:'visit.1',checksMet:6,checksTotal:6,cablesUsed:6,
  failedTests:0,randomChanges:0,observedBeforeFix:false,completedAt:paid.completedAt});
assert.equal(globalThis.location.href,'../city/index.html?return=1');
assert.equal(cityStore.get('lanternline.3d.completed.visit1.v1'),'1');
delete globalThis.localStorage;
console.log('PASS: actual city pay callback, intact eight fields, zero random changes after a jump and the return URL.');

// Validate actual page handlers as well as the separate geometry and engine
// checks. The minimal DOM does not simulate real Tab order or CSS.
fields.clear();globalThis.location={search:'?visit=3&preview'};
const leadCanvas=field('canvas-host');
leadCanvas.clientWidth=1056;leadCanvas.clientHeight=563;
await import('./front-desk.js?lead');
flush();
const leadPanel=field('room').children.find(n=>n.className==='closeup');
const control=key=>leadPanel.querySelectorAll('button,input').find(b=>b.dataset.control===key);
const press=key=>activate(control(key));
const back=()=>press('back');
const fill=(address)=>{
 control('Address').value=address;
 leadPanel.querySelector('form').onsubmit({preventDefault(){}});flush(still);
};
assert(field('visit-heading').textContent.includes('You lead')&&field('mags').hidden);
activate(field('manager'));assert(field('card-body').children[0].textContent.includes('leave it all open'));
activate(field('close-card'));activate(field('ask'));assert(!field('mags').hidden);
activate(controls('closeup-')[4]);press('tablet-test');
assert(leadPanel.querySelector('pre').textContent.includes('Wireless access point'));back();
activate(controls('tablet-settings')[0]);fill('10.12.1.46');press('tablet-test');
assert(field('mags').textContent.includes('missing cable'));back();
activate(controls('closeup-')[3]);press('inspect-ap');press('pick-ethernet');
const plugAt=i=>activate(leadPanel.querySelectorAll('button').filter(b=>b.dataset.control?.startsWith('plug-'))[i]);
plugAt(0);press('switch');plugAt(2);back();
activate(controls('test-nurse')[0]);
activate(field('access-tests'));press('check-access-outsider-workspace');
assert(leadPanel.querySelector('pre').textContent.includes('Fail · Opened'));back();
activate(field('access-settings'));press('policy-policy.roles-separated');press('access-tests');press('access-run');
assert(!field('incident').hidden&&field('complete').hidden);
press('incident');assert(field('clipboard').open);
field('note-text').value='  I reconnected the uplink. Only staff can use the service.  ';
field('note-form').onsubmit({preventDefault(){}});flush(still);
assert(!field('complete').hidden&&field('finished-checks').children.length===5);
assert.equal(field('note-text').value,'');
activate(field('incident'));assert.equal(field('note-text').value,'  I reconnected the uplink. Only staff can use the service.  ');
field('note-text').value='Revised draft';field('note-text').oninput();activate(field('note-close'));
activate(field('incident'));assert.equal(field('note-text').value,'Revised draft');activate(field('note-close'));
assert(field('ending').textContent.includes('you chose and checked'));
activate(field('access-settings'));press('policy-policy.nurse-also-books');
assert(field('complete').hidden&&field('incident').hidden);
press('access-tests');press('access-run');press('incident');activate(field('note-oral'));
assert(!field('complete').hidden);
console.log('PASS: real Visit 3 page controls completed the job from the entrance, including both note options and a stale-result retest.');
