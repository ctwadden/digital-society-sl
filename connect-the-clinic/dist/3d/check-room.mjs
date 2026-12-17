// Real Three geometry/raycast smoke check; a stub renderer means this is NOT
// browser, WebGL, screenshot, renderer.info or frame-rate evidence.
import {dropActions} from './closeup-view.js';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {arrive,choose,dispatchApprenticeship,deriveApprenticeship,cableActions} from './actions.js';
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
let projections=[],lastKey=null;const installations=[];const connections=[];const room=createRoom(host,{project(rects){projections=rects;},testerButton(i){lastKey=i;room.testerPress(i,i===1);},hover(){},dragHint(){},cancel(){send({type:'RELEASE_CABLE'});},connect(type,from,to){connections.push({type,from,to});for(const a of cableActions(type,from,to))send(a);},install(id){installations.push(id);},device(){},tool(){},test(){},closeupDrop(type,id,socket,key){
 let result;
 for(const a of dropActions(deriveApprenticeship(state),type,id,socket))result=send(a);
 room.plugFeedback(result,id,socket,type,key);
}});
for(const [roleId,kind]of [['role.reception','desktop'],['infra.switch','switch4'],['role.records','server']])send(choose(roleId,kind));
function flush(){while(queue.length)queue.shift()(performance.now());}flush();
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
const test={pathIds:[desk.id],pass:false};room.animateTest(test,false);queue.shift()(performance.now()+2600);assert(scene.children.some(o=>o.isSprite&&o.visible),'failed packet result remains visible');queue.shift()(performance.now()+5000);assert(!scene.children.some(o=>o.isSprite),'packet and trails are removed');flush();
room.animateTest(test,true);flush();assert(!scene.children.some(o=>o.isSprite),'reduced motion skips packet');
room.update({...deriveApprenticeship(state),devices:[],cables:[]});flush();const labels=nodes.filter(n=>n.className==='install-label'&&!n.removed);assert.equal(labels.length,3);assert(labels.every(n=>n.style.transform&&!n.style.transform.includes('NaN')),'installation labels are projected');
console.log('PASS: 90% room framing at both canvas widths, monitor orientation, fail-packet cleanup, reduced packet motion, three projected install labels.');

assert(labels.every(n=>n.tagName==='BUTTON'),'labels must be keyboard buttons');labels[0].onclick();assert.equal(installations.length,1,'label opens installation chooser callback');
console.log('PASS: projected installation label button activates chooser callback.');

room.update(deriveApprenticeship(state));room.setReduced(true);room.closeup(sw.id);flush();
const drop=location(sw.ports[1].id);handlers.drop({...drop,preventDefault(){},dataTransfer:{getData(){return 'phone';}}});flush();
assert.equal(deriveApprenticeship(state).lastResult.code,'PHONE_CORD_IN_RJ45');
room.leaveCloseup();flush();
console.log('PASS: real Three close-up port raycast routes telephone drop to the engine mistake.');

function geometryBudget(){let triangles=0,calls=0;function walk(o){if(!o.visible)return;if(o.isMesh&&o.material.visible!==false){triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;calls++;}for(const c of o.children)walk(c);}walk(scene);assert(triangles<60000,'procedural geometry triangle bound');assert(calls<150,'visible mesh submission bound');return {triangles,calls};}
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

// Controller event wiring in a minimal DOM fixture, not a browser/accessibility claim.
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.classList={add(){},remove(){},toggle(){}};this.isConnected=true;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(){} addEventListener(name,fn){(this.events||= {})[name]=fn;}
 querySelectorAll(query){const tags=query.split(',').map(t=>t.toUpperCase()),found=[];function walk(n){for(const c of n.children||[]){if(tags.includes(c.tagName))found.push(c);walk(c);}}walk(this);return found;}
 querySelector(query){return this.querySelectorAll(query)[0];}
 focus(){document.activeElement=this;}close(){} click(){this.onclick?.();}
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
