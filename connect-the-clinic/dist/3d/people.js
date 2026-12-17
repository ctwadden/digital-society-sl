// Original Lantern Line figures. One draw per joint, including the shoes,
// facial features, jacket trim and cross-body bag. +Z faces forward.
const T=globalThis.THREE;
const looks=[
  ['#ba724e','#292127','curls'],['#f0be91','#9b4626','crop'],['#814c35','#211b26','bun']
];
export function createPeople(scene,{ball,box,cylinder,rounded,shadow,plug}) {
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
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
      const rgb=o.material.color.clone().convertSRGBToLinear();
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
    const shirt=seated?'#eaa653':you?'#098780':'#17675f';
    const root=joint(scene,x,0,z);root.rotation.y=yaw;root.name=name;
    const body=joint(root,0,seated?.36:.075,0);
    const head=joint(body,0,1.59,0),arms=[],legs=[];
    shadow(root,0,.103,0,1.28,1.04);
    for(const side of [-1,1]) {
      const leg=joint(body,.148*side,.73,0);
      cylinder(leg,'#294553',[0,-.32,0],[.115,.64,.12]);
      rounded(leg,'#203435',[0,-.61,.075],[.235,.158,.34]);
      rounded(leg,'#15282c',[0,-.694,.077],[.246,.046,.36]);
      merge(leg);legs.push(leg);
      const arm=joint(body,.34*side,1.23,0);
      ball(arm,shirt,[0,-.185,0],[.117,.283,.129]);
      if(!seated)cylinder(arm,'#ff952d',[0,-.21,0],[.122,.085,.134]);
      ball(arm,skin,[0,-.45,.014],[.10,.124,.106]);
      merge(arm);arms.push(arm);
    }
    ball(body,shirt,[0,1.035,0],[.35,.418,.247]);
    cylinder(body,skin,[0,1.385,0],[.113,.17,.12]);
    if(!seated){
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
    merge(body);
    ball(head,skin,[0,0,0],[.254,.287,.246]);
    ball(head,hair,[0,.174,-.045],[.275,.165,.261]);
    for(const side of [-1,1]){
      ball(head,skin,[side*.242,-.014,0],[.05,.067,.053]);
      ball(head,'#132930',[side*.093,.014,.228],[.026,.035,.019]);
      box(head,'#622f2a',[side*.028,-.118,.221],[.063,.018,.022]).rotation.z=.27*side;
    }
    ball(head,skin,[0,-.046,.248],[.044,.04,.039]);
    if(style==='curls'){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        ball(head,hair,[.197*Math.cos(a),.197+.024*(i%2),.19*Math.sin(a)],[.115,.119,.104]);
      }
    }else if(style==='bun')ball(head,hair,[0,.307,-.196],[.157,.156,.147]);
    else ball(head,hair,[-.08,.191,.137],[.19,.093,.112]).rotation.z=.31;
    merge(head);
    return {root,body,arms,legs,head,phase:0,base:body.position.y,yaw};
  }
  const theo=make('Theo',-3.05,-.15,1.35,['#d49a73','#3b302b','crop']);
  const mags=make('Mags',0,0,-.18,['#d49a73','#452f26','bun']);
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
      you.root.traverse(o=>{if(o.material===fabric)o.geometry.dispose();});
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
  return {look,hold,pose,theo,mags,hand:()=>model?.getWorldPosition(new T.Vector3())};
}
