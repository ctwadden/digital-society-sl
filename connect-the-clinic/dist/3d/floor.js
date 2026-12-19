import {createWalk,distance,reach,cardPoint,stations,managerPoint} from './walking.js';
import {looseUplink,noteReady} from './closeup-view.js';

const T=globalThis.THREE;
const walkKeys=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'];

export function createFloor(host,callbacks,dirty) {
  const walk=createWalk(callbacks.visit2,callbacks.leadMode),targets=new Map();
  let view,primary,face=null,speaking=null,started=false;
  const player=walk.player;
  function overlay(tag,cls,text){
    const n=document.createElement(tag);
    n.className=cls;n.textContent=text;
    if(tag==='button')n.type='button';
    host.append(n);return n;
  }
  const you=overlay('span','you-label','You');
  const bubble=overlay('section','talk-bubble','');
  bubble.hidden=true;
  function dismiss(){
    speaking=null;bubble.hidden=true;
  }
  function cancel(){
    walk.stop();dismiss();dirty();
  }
  function talk(id){
    speaking=id;
    callbacks.talk?.(id,bubble,dismiss);
    bubble.hidden=false;dirty();
  }
  function perform(target,kind,hit) {
    if(distance(player,target.at)>reach)return;
    walk.stop();face=target.at;dismiss();
    callbacks.hover('');dirty();
    if(kind==='talk')talk(target.id);
    else if(kind==='inspectDrop')callbacks.inspectDrop();
    else if(kind==='note')callbacks.incidentNote();
    else if(kind==='network')callbacks.networkCard();
    else if(kind==='install')callbacks.install(target.id);
    else if(kind==='power')callbacks.tool('power');
    else if(kind==='test')callbacks.test();
    else if(kind==='card')callbacks.device(hit.deviceId,hit.type==='port'?hit.socketId:null);
    else callbacks.closeup(target.device.id);
  }
  function visit(id,kind,hit,fast=false) {
    const target=targets.get(id);if(!target)return;
    cancel();callbacks.begin?.();face=null;
    kind??=target.kind;
    if(distance(player,target.at)<=reach)perform(target,kind,hit);
    else walk.go(target.at,{target,kind,hit},fast);
    dirty();
  }
  function add(id,at,anchor,kind,text,device) {
    const node=overlay('button',kind==='install'?'install-label':'use-prompt','');
    const t={id,at,anchor,kind,text,node,device};
    targets.set(id,t);
    node.onclick=e=>visit(id,kind,undefined,!!e?.shiftKey||e?.detail===2);
  }
  function update(v,positions,names,outlets) {
    view=v;
    for(const t of targets.values())t.node.remove();
    targets.clear();
    for(const [id,p] of Object.entries(positions)){
      const device=v.devices.find(d=>d.roleId===id);
      // The switch and host share a shelf. Stand left for the upper unit
      // or right for the lower one. Both prompts remain directly usable.
      const dx=id==='infra.switch'?-.34:id==='role.records'?.34:0;
      const at={x:p.x+dx,z:p.z};
      const anchor=p.clone();anchor.y+=device?.89:.48;
      if(id==='infra.ap'){at.z=.04;anchor.y=3.22;}
      add(id,at,anchor,device?'closeup':'install',
        device?'Close-up · '+names[id]:'Install '+names[id].toLowerCase(),device);
    }
    if(callbacks.visit2){
      const tablet=v.devices.find(d=>d.roleId==='role.nurse');
      const point=stations[tablet.locationId];
      add('role.nurse',{x:point.x-.74,z:point.z},new T.Vector3(point.x,2.18,point.z),'closeup','Ana’s tablet',tablet);
      add('card',cardPoint,new T.Vector3(cardPoint.x,2.41,cardPoint.z),'network','Network card');
    }
    outlets.forEach((p,i)=>add('outlet'+i,p,p.clone().add(new T.Vector3(0,.5,0)),
      'power',i?'Power strip':'Wall socket'));
    const theo={x:-3.05,z:-.15};
    add('Theo',theo,new T.Vector3(theo.x,2.38,theo.z),'talk','Talk to Theo');
    add('Mags',walk.mags,new T.Vector3(),'talk','Talk to Mags');
    if(callbacks.leadMode&&v.staff.manager==='present'){
      if(looseUplink(v))add('drop',{x:3.96,z:-.29},new T.Vector3(3.96,1.68,-.29),'inspectDrop','Inspect plug');
      const ready=noteReady(v);
      add('Ms. Ruiz',managerPoint,new T.Vector3(managerPoint.x,2.18,managerPoint.z),
        ready?'note':'talk',ready?'Ms. Ruiz · Incident note':'Talk to Ms. Ruiz');
    }
    if(speaking)talk(speaking);
    refresh();
  }
  function refresh(){
    // The mentor follows alongside. Nearby work always takes precedence
    // over talking to her, even if she happens to be a few cm closer.
    let best=Infinity;primary=null;
    for(const t of targets.values()){
      const d=distance(player,t.at);
      t.near=d<=reach;
      const score=d+(t.id==='Mags'&&!callbacks.leadMode?3:0);
      if(t.near&&score<best){primary=t;best=score;}
    }
    for(const t of targets.values()){
      const install=t.kind==='install';
      const marker=!t.near&&['infra.ap','role.nurse','card','Ms. Ruiz'].includes(t.id);
      t.node.hidden=(!t.near&&!install&&!marker)||t.id===speaking;
      const text=marker?(t.id==='infra.ap'?'Access point':t.text):t.near?(t===primary?'E · ':'')+t.text:'+ '+t.text.replace(/^Install (.)/,(_,c)=>c.toUpperCase());
      if(t.node.textContent!==text)t.node.textContent=text;
      t.node.className=(install?'install-label':'use-prompt')+(t===primary?' nearest':marker?' landmark':'');
    }
  }
  function project(camera,hide){
    you.hidden=hide;
    if(hide) {
      for(const t of targets.values())t.node.hidden=true;
      bubble.hidden=true;return;
    }
    refresh();
    targets.get('Mags').anchor.set(walk.mags.x,2.13,walk.mags.z);
    const w=host.clientWidth,h=host.clientHeight,placed=[];
    // Stack overlapping actions above the same shelf. Keep hit areas
    // separate from the head label and inside the actual canvas.
    function place(n,at) {
      const p=at.clone().project(camera);
      const width=n.offsetWidth||115,height=n.offsetHeight||30;
      const x=T.MathUtils.clamp((p.x+1)*w/2,width/2+4,w-width/2-4);
      let y=T.MathUtils.clamp((1-p.y)*h/2,height+6,h-6);
      const overlaps=()=>placed.find(r=>Math.abs(x-r.x)<(width+r.width)/2+4&&y-height<r.y+4&&y>r.y-r.height-4);
      for(let i=0;i<placed.length;i++){
        const r=overlaps();if(!r)break;
        y=r.y-r.height-5;
      }
      if(y<height+4)y=height+4;
      n.style.transform='translate(-50%,-100%) translate('+x+'px,'+y+'px)';
      placed.push({x,y,width,height});
    }
    place(you,new T.Vector3(player.x,2.13,player.z));
    if(speaking){
      bubble.hidden=false;place(bubble,targets.get(speaking).anchor);
    }
    // Project the lower slot first, so the switch always stays above it.
    for(const id of ['role.records','infra.switch','role.reception','Theo','outlet0','outlet1','Mags','Ms. Ruiz','drop','card','infra.ap','role.nurse']){
      const t=targets.get(id);
      if(t&&!t.node.hidden)place(t.node,t.anchor);
    }
  }
  function jump(id){
    const target=targets.get(id);
    if(!target)return;
    cancel();walk.jump(target.at);face=target.at;started=true;
    callbacks.moved?.();callbacks.hover('');refresh();dirty();
  }
  function click(hit,twice=false,fast=twice){
    const travel=id=>visit(id,undefined,hit,fast);
    if(hit.type==='floor'){
      cancel();face=null;callbacks.begin?.();walk.go(hit.point,null,fast);return;
    }
    if(hit.type==='network')travel('card');
    else if(hit.loose&&!view.held)travel('drop');
    else if(hit.type==='person')travel(hit.name==='Ana'?'role.nurse':hit.name);
    else if(hit.type==='spot')travel(hit.roleId);
    else if(hit.type==='outlet')travel('outlet'+hit.index);
    else if(hit.deviceId) {
      const d=view.devices.find(d=>d.id===hit.deviceId);
      const bookings=hit.type==='test'&&!view.held&&!callbacks.inspecting?.();
      if(d)visit(d.roleId,twice&&!view.held?'closeup':bookings?'test':'card',hit,fast);
    }
  }
  function keyDown(key,focused) {
    if(walkKeys.includes(key)){
      if(!walk.keys.size)cancel();
      face=null;walk.keys.add(key);dirty();return true;
    }
    if(key==='t'){cancel();callbacks.tool('tester');return true;}
    if(key!=='e'&&key!==' ')return false;
    const t=[...targets.values()].find(t=>t.node===focused&&t.near)??primary;
    if(t)visit(t.id);
    return true;
  }
  function tick(dt,yaw) {
    const frame=walk.tick(dt,yaw);
    if(!started&&distance(player,frame.before)>0){
      started=true;callbacks.moved?.();
    }
    return {...frame,face:frame.action?.target.at??face};
  }
  function arrive(action){
    if(action&&targets.get(action.target.id)===action.target)
      perform(action.target,action.kind,action.hit);
  }
  function reset(){
    cancel();walk.reset();face=null;
  }
  return {walk,update,tick,arrive,project,click,jump,keyDown,cancel,reset,
    placeAna(p){targets.get('role.nurse')?.anchor.set(p.x,2.18,p.z);},
    keyUp(key){if(walk.keys.delete(key))dirty();},
    get speaking(){return speaking;}};
}
