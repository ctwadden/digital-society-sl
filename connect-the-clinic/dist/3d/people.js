// Original Lantern Line figures. Rigid geometry is merged per joint.
// The curved face print and jacket badges follow those joints. +Z faces forward.
import {managerPoint} from './walking.js';
const T=globalThis.THREE;
const looks=[
  ['#ba724e','#292127','curls'],['#f0be91','#9b4626','crop'],['#814c35','#211b26','bun']
];
export function createPeople(scene,{ball,box,cylinder,rounded,shadow,art,plug,visit2,leadMode}) {
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,envMapIntensity:.19});
  function joint(parent,x,y,z) {
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function merge(pivot) {
    const positions=[],normals=[],colors=[];
    for(const o of [...pivot.children]) {
      if(!o.isMesh)continue;
      o.updateMatrix();
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      g.applyMatrix4(o.matrix);
      const rgb=o.material.color;
      positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
      for(let i=0;i<g.attributes.position.count;i++)colors.push(rgb.r,rgb.g,rgb.b);
      o.removeFromParent();g.dispose();
    }
    const geometry=new T.BufferGeometry();
    for(const [key,array] of [['position',positions],['normal',normals],['color',colors]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(array,3));
    pivot.add(new T.Mesh(geometry,fabric));
  }
  function make(name,x,z,yaw,look) {
    const [skin,hair,style]=look,seated=name==='Theo',you=name==='You';
    const nurse=name==='Ana';
    const shirt=nurse?'#438fc6':seated?'#eaa653':you?'#098780':'#17675f';
    const root=joint(scene,x,0,z);root.rotation.y=yaw;root.name=name;
    const body=joint(root,0,seated?.36:.075,0);
    const head=joint(body,0,1.59,0),arms=[],legs=[];
    shadow(root,0,.103,0,1.28,1.04);
    for(const side of [-1,1]) {
      const leg=joint(body,.148*side,.73,0);
      cylinder(leg,'#294553',[0,-.32,0],[.115,.64,.12]);
      rounded(leg,'#203435',[0,-.61,.075],[.235,.158,.34]);
      rounded(leg,'#15282c',[0,-.694,.077],[.246,.046,.36]);
      for(const y of [-.584,-.543])box(leg,'#fcb760',[0,y,.226],[.129,.017,.033]);
      merge(leg);legs.push(leg);
      const arm=joint(body,.34*side,1.23,0);
      ball(arm,shirt,[0,-.185,0],[.117,.283,.129]);
      if(!seated&&!nurse)cylinder(arm,'#ff952d',[0,-.21,0],[.122,.085,.134]);
      ball(arm,skin,[0,-.45,.014],[.10,.124,.106]);
      if(!seated&&!nurse)cylinder(arm,'#134645',[0,-.361,0],[.096,.092,.11]);
      merge(arm);arms.push(arm);
    }
    ball(body,shirt,[0,1.035,0],[.35,.418,.247]);
    cylinder(body,skin,[0,1.385,0],[.113,.17,.12]);
    if(nurse){
      // V-neck scrubs, contrast piping, stitched pocket and badge.
      for(const sign of [-1,1])box(body,'#c6edeb',[sign*.072,1.29,.177],[.044,.26,.042]).rotation.z=sign*-.57;
      box(body,'#286592',[-.161,1.098,.218],[.178,.161,.032]);
      box(body,'#fff5d2',[-.161,1.179,.239],[.14,.083,.013]);
      box(body,'#2b709f',[0,.831,0],[.568,.133,.32]);
    }else if(!seated){
      cylinder(body,'#ff8e29',[0,1.1,0],[.35,.094,.25]);
      cylinder(body,'#144a49',[0,1.34,0],[.21,.079,.18]);
      if(you){
        for(const sign of [-1,1])box(body,'#523a29',[0,1.04,.242*sign],[.079,.90,.042]).rotation.z=-.69;
        rounded(body,'#804527',[.303,.72,.11],[.32,.31,.36]);
        rounded(body,'#d48a43',[.311,.772,.165],[.332,.18,.31]);
        box(body,'#ffe9ac',[.331,.736,.34],[.075,.088,.025]);
        cylinder(body,'#e05d2f',[.372,.912,.161],[.035,.166,.035]);
        box(body,'#ffce76',[.216,1.209,.191],[.112,.09,.023]);
      }else{
        rounded(body,'#65422f',[0,.795,.036],[.576,.112,.369]);
        rounded(body,'#d48a43',[.24,.731,.125],[.15,.228,.183]);
      }
    }
    if(seated){
      for(const sign of [-1,1])box(body,'#24645d',[sign*.073,1.225,.192],[.032,.338,.032]).rotation.z=.374*sign;
      rounded(body,'#fff5d9',[0,1.009,.25],[.146,.125,.024]);
    }else if(!nurse){
      box(body,'#18423d',[0,1.087,.245],[.021,.425,.018]);
      rounded(body,'#ffe9ab',[-.156,1.214,.194],[.138,.138,.048]);
    }
    merge(body);
    if(!seated&&!nurse)art.print(body,'lantern',[-.156,1.214,.221],[.132,.133],'#ffffff','decal');
    // Project the print onto a curved patch just above the skin. It turns
    // with the original head joint instead of billboarding to the camera.
    head.rotation.x=-.255;
    if(seated)head.rotation.y=-.53;
    head.scale.setScalar(1.17);
    ball(head,skin,[0,0,0],[.254,.287,.246]);
    ball(head,hair,[0,.196,-.063],[.278,.177,.269]);
    ball(head,hair,[0,.035,-.143],[.252,.233,.137]);
    for(const side of [-1,1]){
      ball(head,skin,[side*.249,-.018,0],[.05,.067,.053]);
      ball(head,hair,[side*.229,.099,.015],[.048,.123,.072]);
      if(name==='Mags')ball(head,'#ffc654',[side*.274,-.066,.024],[.027,.033,.025]);
    }
    ball(head,skin,[0,-.049,.246],[.031,.032,.025]);
    if(style==='curls'){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        ball(head,hair,[.197*Math.cos(a),.197+.024*(i%2),.19*Math.sin(a)],[.115,.119,.104]);
      }
    }else if(style==='bun')ball(head,hair,[0,.307,-.196],[.157,.156,.147]);
    else {
      ball(head,hair,[-.091,.211,.126],[.185,.089,.116]).rotation.z=.33;
      ball(head,hair,[.114,.218,.133],[.145,.082,.103]).rotation.z=-.44;
    }
    if(nurse){
      ball(head,hair,[0,.013,-.252],[.144,.214,.133]);
      ball(head,hair,[0,-.169,-.292],[.127,.148,.109]);
      cylinder(head,'#f1a555',[0,-.068,-.269],[.142,.052,.133]);
    }
    merge(head);
    const id=seated?'theo':you||nurse?'technician':'mags';
    const mask=new T.SphereGeometry(1,12,8,Math.PI/2-.909,1.818,1.008,1.415);
    const face=art.print(head,id,[0,0,0],[],'#ffffff','decal',mask);
    face.scale.set(.258,.292,.251);
    return {root,body,arms,legs,head,phase:0,base:body.position.y,yaw};
  }
  const theo=make('Theo',-3.05,-.15,1.35,['#d49a73','#3b302b','crop']);
  const mags=make('Mags',0,0,-.18,['#d49a73','#452f26','bun']);
  const ana=visit2?make('Ana',0,0,-.2,['#a05d41','#281f28','crop']):null;
  // Ms. Ruiz stays at reception. Bake the tailored jacket, badge and board
  // into the same rigid joint so the extra figure needs only three draws.
  function manager(){
    const root=joint(scene,managerPoint.x,0,managerPoint.z);
    root.name='Ms. Ruiz';root.rotation.y=.34;
    const body=joint(root,0,.075,0),skin='#bb7757',hair='#362737',plum='#773860';
    shadow(root,0,.103,0,1.3,1);
    for(const s of [-1,1]){
      cylinder(body,'#26364d',[s*.142,.385,0],[.125,.68,.131]);
      rounded(body,'#1c2939',[s*.142,.102,.068],[.24,.15,.35]);
      ball(body,plum,[s*.341,1.092,.062],[.119,.276,.128]).rotation.x=-.38;
      ball(body,plum,[s*.304,.95,.233],[.103,.102,.206]).rotation.y=-s*.27;
      ball(body,skin,[s*.242,.97,.405],[.092,.095,.09]);
    }
    ball(body,plum,[0,1.061,0],[.374,.409,.254]);
    cylinder(body,plum,[0,.819,0],[.346,.24,.228]);
    cylinder(body,skin,[0,1.39,0],[.123,.178,.119]);
    box(body,'#fff4dc',[0,1.173,.217],[.258,.364,.054]);
    for(const s of [-1,1]){
      box(body,'#ad5672',[s*.159,1.167,.232],[.108,.4,.046]).rotation.z=-s*.415;
      box(body,'#135e65',[s*.063,1.205,.269],[.037,.366,.023]).rotation.z=-s*.35;
      box(body,'#efad4c',[s*.306,1.57,.069],[.069,.092,.06]);
    }
    box(body,'#1a4655',[0,1.026,.287],[.172,.151,.029]);
    box(body,'#fef6cf',[0,1.023,.306],[.139,.108,.015]);
    // A brass spring clip and three ruled lines on a cream sheet.
    const sheet=(c,y,z,w,h,d)=>{
      const m=box(body,c,[-.044,y,.456+z],[w,h,d]);
      m.rotation.x=-.24;m.position.z-=(y-.901)*.24;
    };
    sheet('#8a481e',.901,0,.486,.55,.048);
    sheet('#fff5d4',.901,.03,.42,.486,.015);
    sheet('#e7ad4b',1.134,.051,.204,.086,.03);
    for(let i=0;i<3;i++)sheet('#608082',1.013-i*.076,.043,.296-i*.032,.018,.008);
    ball(body,skin,[0,1.59,0],[.299,.336,.288]);
    ball(body,hair,[0,1.713,-.1],[.347,.323,.286]);
    ball(body,hair,[-.114,1.83,.129],[.233,.11,.169]).rotation.z=.35;
    ball(body,hair,[.177,1.815,.129],[.16,.105,.133]).rotation.z=-.49;
    for(const s of [-1,1])ball(body,hair,[s*.283,1.59,-.047],[.08,.26,.168]);
    merge(body);
    const mask=new T.SphereGeometry(1,12,8,Math.PI/2-.909,1.818,1.008,1.415);
    const face=art.print(body,'technician',[0,1.59,0],[],'#ffffff','decal',mask);
    face.rotation.x=-.25;face.scale.set(.304,.341,.294);
    return {root};
  }
  const ruiz=leadMode?manager():null;
  if(ana){
    const pad=joint(ana.body,0,1.046,.465);
    pad.rotation.x=-.28;
    ana.case=rounded(pad,'#163740',[0,0,0],[.704,.496,.064]);
    ana.screen=box(pad,'#85cad4',[0,0,.034],[.639,.426,.009]);
    ana.screen.name='tablet-display';
    ana.arms.forEach((arm,i)=>{arm.rotation.x=-1.18;arm.rotation.z=i?-.11:.11;});
  }
  let you,held,model;
  function hold(type){
    if(type===held)return;
    model?.removeFromParent();model?.geometry.dispose();model=null;held=type;
    if(type) {
      model=plug(you.arms[0],type);model.name='held-'+type;
      model.position.set(-.04,-.59,.08);model.rotation.set(-1.45,0,0);
      model.scale.setScalar(1.57);
    }
  }
  function look(index){
    const type=held;
    if(you){
      hold(null);
      you.root.traverse(o=>{if(o.material===fabric||o.material?.isMeshStandardMaterial&&o.material.transparent)o.geometry.dispose();});
      you.root.removeFromParent();
    }
    you=make('You',0,0,-.48,looks[index]);hold(type);
  }
  look(0);
  function step(actor,p,last,dt,reduced,face) {
    const {root,body,arms,legs}=actor;
    root.position.set(p.x,0,p.z);
    const length=Math.hypot(p.x-last.x,p.z-last.z);
    if(length>1e-6)actor.yaw=Math.atan2(p.x-last.x,p.z-last.z);
    else if(face)actor.yaw=Math.atan2(face.x-p.x,face.z-p.z);
    const delta=actor.yaw-root.rotation.y;
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    const turning=!reduced&&Math.abs(angle)>.015;
    root.rotation.y+=turning?angle*(1-Math.exp(-12*dt)):angle;
    actor.phase+=length*5.8;
    const swing=length>1e-6&&!reduced?Math.sin(actor.phase):0;
    body.position.y=actor.base+.035*Math.abs(swing);
    legs[0].rotation.x=.42*swing;legs[1].rotation.x=-.42*swing;
    if(actor===ana)return turning||length>1e-6;
    arms[0].rotation.x=actor===you&&held?-1.19:-.34*swing;
    arms[1].rotation.x=.34*swing;
    return turning||length>1e-6;
  }
  function pose(walk,frame,dt,reduced,face,cheer) {
    const turning=step(you,walk.player,frame.before,dt,reduced,face);
    const following=step(mags,walk.mags,frame.oldMags,dt,reduced,walk.player);
    theo.body.position.y=theo.base+(cheer?.055*Math.sin(performance.now()/95):0);
    theo.arms.forEach((arm,i)=>arm.rotation.z=cheer?(i?-2.6:2.6):0);
    return turning||following||cheer;
  }
  return {look,hold,pose,theo,mags,ana,ruiz,poseAna(p,old,dt,reduced){return step(ana,p,old,dt,reduced,{x:p.x-.16,z:p.z+1});},hand:()=>model?.getWorldPosition(new T.Vector3())};
}
