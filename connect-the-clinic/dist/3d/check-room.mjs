// Real Three geometry/raycast smoke check; a stub renderer means this is NOT
// browser, WebGL, screenshot, renderer.info or frame-rate evidence.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {arrive,choose,dispatchApprenticeship,deriveApprenticeship,cableActions} from './actions.js';
const context={console};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('./vendor/three.min.js',import.meta.url),'utf8'),context);globalThis.THREE=context.THREE;
const handlers={};let camera,scene,resize;const queue=[];
globalThis.requestAnimationFrame=fn=>{queue.push(fn);return 1;};
globalThis.ResizeObserver=class {constructor(fn){this.fn=fn;resize=fn;}observe(){this.fn();}};
globalThis.document={hidden:false,addEventListener(){},createElement(tag){return {tagName:tag.toUpperCase(),style:{},remove(){this.removed=true;},getContext(){return {fillRect(){},fillText(){},createRadialGradient(){return {addColorStop(){}};},save(){},restore(){},translate(){},rotate(){},beginPath(){},arc(){},moveTo(){},lineTo(){},stroke(){},fill(){},roundRect(){}};}};}};
globalThis.matchMedia=()=>({matches:true});
THREE.WebGLRenderer=class {constructor(){this.domElement={style:{},addEventListener(name,fn){handlers[name]=fn;},setPointerCapture(){}};this.info={render:{triangles:0,calls:0}};}setPixelRatio(){}setSize(){}render(s,c){scene=s;camera=c;s.updateMatrixWorld(true);c.updateMatrixWorld(true);}};
const {createRoom}=await import('./room.js');let state=arrive();
function send(a){const r=dispatchApprenticeship(state,a);assert(r.accepted,r.message);state=r.state;room.update(deriveApprenticeship(state));return r;}
const nodes=[];const host={clientWidth:1056,clientHeight:563,dataset:{},append(n){nodes.push(n);},getBoundingClientRect(){return {left:0,top:0,width:1056,height:563};}};
const installations=[];const connections=[];const room=createRoom(host,{hover(){},dragHint(){},cancel(){send({type:'RELEASE_CABLE'});},connect(type,from,to){connections.push({type,from,to});for(const a of cableActions(type,from,to))send(a);},install(id){installations.push(id);},device(){},tool(){},test(){},closeupDrop(type,id,socket){for(const a of [{type:'HOLD_CABLE',cableType:type},{type:'PLUG',deviceId:id,socketId:socket}])send(a);}});
for(const [roleId,kind]of [['role.reception','desktop'],['infra.switch','switch4'],['role.records','server']])send(choose(roleId,kind));
function flush(){while(queue.length)queue.shift()(performance.now());}flush();
function location(socketId){let result;scene.traverse(o=>{if(o.userData.socketId===socketId){const v=o.getWorldPosition(new THREE.Vector3()).project(camera);result={clientX:(v.x+1)*528,clientY:(1-v.y)*281.5,button:0,pointerId:1};}});assert(result);return result;}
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
for(const id of [desk.id,sw.id,'tester']){room.closeup(id);flush();console.log('Geometry-only close-up bounds:',id,geometryBudget());}
room.leaveCloseup();flush();

// Controller event wiring in a minimal DOM fixture, not a browser/accessibility claim.
class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.classList={add(){},remove(){}};this.isConnected=true;}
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
controller.close();assert(panel.hidden,'Back closes the panel');
console.log('PASS: actual close-up controller form handler sends no action while settings are locked (minimal DOM fixture).');
