// Local +Z points out of the inspected face. One unit is a case height.
// Only geometry lives here. The caller supplies the current engine view.
import {panelPorts, rackTypes, testerKeys} from './closeup-view.js';
const T=globalThis.THREE;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const ink='#13252b', edge='#849d9b', metal='#c5d3cb', dark='#263f46', gold='#ffd06b';
const wire={ethernet:'#1199ad',power:'#1b282c',phone:'#e4d7b6',usb:'#507baa',hdmi:'#c26835'};

export function createEquipment(root,art) {
  const coating=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,metalness:.12,envMapIntensity:.28,toneMapped:false});
  const glow=new T.MeshBasicMaterial({color:'#65ffd3',toneMapped:false});
  const pickOnly=new T.MeshBasicMaterial({visible:false});
  const hits=[],marks=[],sockets=[],plugs=new Map(),keys=[];
  let moving=null, press=null, frame=null, device=null, view=null, corner=false;
  const group=parent=>{const g=new T.Group();parent.add(g);return g;};
  function reset() {
    root.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();});
    root.clear(); root.position.set(0,0,0); root.quaternion.identity(); root.scale.setScalar(1);
    hits.length=marks.length=sockets.length=keys.length=0;
    plugs.clear(); moving=press=frame=null;
  }

  // Merge rigid detail (including contacts and moulded ribs) to one submission
  // per independently moving part, without a geometry library or material groups.
  function casting(parent,draw) {
    const xyz=[],normals=[],colors=[];
    function part(geo,c,x,y,z,turn=0) {
      if (turn) geo.rotateZ(turn);
      geo.translate(x,y,z);
      // r149 runs this game in legacy colour mode. Vertex colours must
      // be linear before lighting, even with an sRGB output framebuffer.
      const {position,normal}=geo.attributes, rgb=new T.Color(c).convertSRGBToLinear();
      for(let n=0;n<(geo.index?.count ?? position.count);n++) {
        const i=geo.index?geo.index.getX(n):n;
        xyz.push(position.getX(i),position.getY(i),position.getZ(i));
        normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        colors.push(rgb.r,rgb.g,rgb.b);
      }
      geo.dispose();
    }
    const box=(c,x,y,z,w,h,d,turn)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,turn);
    function plate(c,x,y,z,w,h,depth,r=.008,cut=0) {
      const a=w/2,b=h/2,s=new T.Shape();
      s.moveTo(-a+r,b);s.lineTo(a-r,b);s.quadraticCurveTo(a,b,a,b-r);
      s.lineTo(a,-b+r+cut);s.lineTo(a-cut,-b+r);s.quadraticCurveTo(a-cut,-b,a-r-cut,-b);
      s.lineTo(-a+r+cut,-b);s.quadraticCurveTo(-a+cut,-b,-a+cut,-b+r);
      s.lineTo(-a,-b+r+cut);s.lineTo(-a,b-r);s.quadraticCurveTo(-a,b,-a+r,b);
      const bevel=Math.min(.004,depth*.24,r*.48);
      const shape=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:3});
      part(shape,c,x,y,z);
    }
    function disk(c,x,y,z,r,depth=.008) {
      part(new T.CylinderGeometry(r,r,depth,18).rotateX(Math.PI/2),c,x,y,z);
    }
    function hose(c,points,r=.012) {
      const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
      part(new T.TubeGeometry(path,12,r,7,false),c,0,0,0);
    }
    draw({box,plate,disk,hose});
    const geo=new T.BufferGeometry();
    for(const [name,array] of [['position',xyz],['normal',normals],['color',colors]])
      geo.setAttribute(name,new T.Float32BufferAttribute(array,3));
    const result=new T.Mesh(geo,coating);parent.add(result);return result;
  }
  function pick(parent,x,y,z,w,h,data) {
    const hit=new T.Mesh(new T.BoxGeometry(w,h,.02),pickOnly);
    hit.position.set(x,y,z);hit.userData=data;parent.add(hit);hits.push(hit);return hit;
  }
  function mark(key,x,y,w,h,text,kind,anchor=root,z=.09) {
    marks.push({key,x,y,w,h,text,kind,anchor,z});
  }
  function plug(parent,type) {
    return casting(parent,({plate,box,disk})=>{
      const small=type==='phone',jack=small||type==='ethernet';
      const w=small?.085:type==='power'?.147:.131;
      plate(wire[type],0,-.048,0,w*.82,.088,.062,.018);
      for(let i=0;i<3;i++) box(ink,0,-.069-i*.011,.063,w*(.65-i*.09),.004,.004);
      if(jack) {
        plate('#a0cbd1',0,.012,.045,w,.097,.052,.008);
        plate('#456472',0,.027,.098,w*.87,.044,.004,.004);
        const n=small?4:8;
        for(let j=0;j<n;j++) box(gold,(j-(n-1)/2)*.013,.027,.106,.007,.034,.007);
        box('#e5ffff',0,-.018,.11,w*.47,.037,.014);
        box('#d7ffff',0,.006,.126,w*.28,.046,.008);
      } else if(type==='power') {
        plate('#455154',0,.008,.047,w,.123,.046,.012,.023);
        for(const [x,y] of [[-.041,.018],[.041,.018],[0,-.016]])
          box('#070f12',x,y,.097,.019,.033,.009);
      } else {
        const hdmi=type==='hdmi';
        plate(metal,0,.009,.05,.155,.075,.051,.006,hdmi?.023:0);
        plate(ink,0,.009,.103,.133,.054,.006,.004,hdmi?.018:0);
        box(hdmi?gold:'#88c9ff',0,.012,.112,.104,.012,.006);
        if(!hdmi) for(const x of [-.033,.033])box('#d1dce1',x,.028,.113,.024,.01,.004);
      }
    });
  }
  function rack(x) {
    casting(root,({plate,disk,box,hose})=>{
      plate('#172e34',x,-.015,-.064,.346,1.183,.05,.035);
      plate('#49616a',x,0,-.024,.329,1.16,.034,.028);
      for(const dx of [-.13,.13])disk(metal,x+dx,.542,.02,.009);
      rackTypes.forEach(([type,name],i)=>{
        const y=.461-i*.222;
        plate('#132930',x,y,.014,.293,.206,.016,.018);
        hose(wire[type],[[x,y-.05,.065],[x-.091,y-.06,.063],[x-.108,y+.041,.057],[x-.08,y+.072,.063],[x,y+.055,.066]],.01);
        for(const side of [-1,1]){
          box(metal,x+side*.084,y+.038,.058,.015,.069,.04);
          disk(gold,x+side*.084,y+.006,.079,.013);
        }
        const model=plug(root,type);model.position.set(x,y+.021,.084);model.scale.setScalar(.86);
        model.rotation.y=-.22;
        plugs.set(type,{model,home:model.position.clone()});
        pick(root,x,y,.22,.285,.208,{type:'rackPlug',cableType:type,label:name+' · select or drag'});
        mark('rack-'+type,x,y-.078,.287,.048,name,'rack');
      });
    });
  }
  function socketLayout(d,aspect,ports) {
    if(d.kind.startsWith('switch')) {
      const n=ports.length-1;
      return ports.map((p,i)=>i===n?[aspect*.36,.265]:[(i-(n-1)/2)*(aspect-.18)/n,-.085]);
    }
    if(d.kind==='access-point')return ports.map(p=>[p.medium==='power'?.38:-.23,-.081]);
    const desk=d.roleId==='role.reception';
    const positions=desk ? {
      ethernet:[-.17,-.153],power:[.17,-.153],usb:[-.185,.275],hdmi:[.122,.275],audio:[.122,.075]
    } : {ethernet:[-.258,-.074],power:[.567,-.074],usb:[.115,.139]};
    return ports.map(p=>{
      let [x,y]=positions[p.medium];
      if(p.legend==='USB 2') y-=desk?.20:.24;
      return [x,y];
    });
  }
  function face(aspect) {
    const sw=device.kind.startsWith('switch'),desk=device.roleId==='role.reception';
    const ports=panelPorts(view,device),layout=socketLayout(device,aspect,ports);
    const half=aspect/2;
    casting(root,({plate,box,disk,hose})=>{
      plate(ink,0,0,0,aspect-.045,.956,.014,.026);
      plate(sw?'#215158':'#3c555c',0,.004,.016,aspect-.07,.925,.015,.024);
      box(sw?'#48ccac':'#e99451',0,.418,.037,aspect-.115,.016,.004);
      for(const x of [-half+.067,half-.067])for(const y of [-.384,.376]){
        disk(ink,x,y,.04,.022);disk(edge,x,y,.047,.015);
        box(dark,x,y,.053,.021,.004,.003,.6);
      }
      if(!desk) {
        const left=-half+.155;
        for(let i=0;i<(sw?10:7);i++)for(let row=0;row<(sw?2:6);row++)
          plate(ink,left+i*.049,(sw?.326:.278)-row*.096,.037,.022,.058,.005,.009);
      } else {
        for(let i=0;i<12;i++)box(ink,-.247+i*.045,-.378,.039,.021,.056,.006);
      }
      const lampX=sw?.355:desk?.265:device.kind==='access-point'?.59:.727;
      disk(ink,lampX,.35,.044,.024);
      disk(device.powered?'#78ffab':'#84928c',lampX,.35,.054,.014);
      for(const [i,p] of ports.entries()) {
        const [x,y]=layout[i],eth=p.medium==='ethernet',power=p.medium==='power';
        const w=power?.215:eth?.163:p.medium==='audio'?.114:.173;
        const h=power?.166:eth?.139:p.medium==='audio'?.104:.082;
        const cut=p.medium==='hdmi'?.021:power?.03:0;
        const caption=eth && sw ? 'Port '+p.legend : p.legend;
        const hint=p.pending?'one end in':p.occupied?eth?'link '+p.link:'powered':'empty';
        const data={type:'port',deviceId:device.id,socketId:p.id,key:p.key,medium:p.medium,label:caption+' · '+hint};
        const target=pick(root,x,y,.112,w+.033,h+.037,data);
        const halo=new T.Mesh(new T.BoxGeometry(w+.043,h+.042,.009),glow);
        halo.position.set(x,y,.045);root.add(halo);halo.visible=false;
        const socket={p,target,halo};sockets.push(socket);
        mark('port-'+p.key,x,y+h/2+(eth?.069:.039),Math.max(w+.035,.19),.052,caption,'port');
        plate('#152a30',x,y,.052,w+.018,h+.018,.012,.01,cut);
        if(p.medium==='audio'){
          disk('#95e4bc',x,y,.074,.049);disk(ink,x,y,.083,.035);disk('#080f13',x,y,.091,.021);
        } else {
          plate(power?'#70848a':metal,x,y,.066,w,h,.009,.008,cut);
          plate('#09161a',x,y,.078,w-.022,h-.021,.006,.005,cut);
          if(eth) {
            for(let k=0;k<8;k++)box(gold,x+(k-3.5)*.015,y+.036,.088,.008,.036,.005);
            box('#243841',x,y-.046,.088,.074,.034,.005);
            box(ink,x,y-.059,.09,.047,.029,.005);
            for(const side of [-1,1]) {
              const color=p.link==='up'?'#72ff93':p.link==='down'?'#ffb14c':'#718083';
              box(ink,x+side*.055,y+.091,.058,.045,.024,.014);
              box(color,x+side*.055,y+.091,.07,.031,.015,.01);
              if(p.link!=='off')art.halo(root,[x+side*.055,y+.091,.081],color,.081);
            }
          } else if(power) {
            for(const [dx,dy] of [[-.053,.012],[.053,.012],[0,-.022]])
              box(metal,x+dx,y+dy,.097,.013,.045,.022);
          } else box(p.medium==='usb'?'#69b4df':gold,x,y+.007,.09,.112,.014,.008);
        }
        if(p.occupied) {
          const lead=group(root);lead.position.set(x,y,.097);socket.lead=lead;
          const end=plug(lead,p.medium);end.rotation.y=Math.PI;end.position.z=.119;end.scale.setScalar(.91);
          casting(lead,({hose,plate,box})=>{
            plate(wire[p.medium],0,-.016,.12,.116,.107,.019,.019);
            for(let j=0;j<3;j++)box(dark,0,-.021-j*.015,.145,.084,.006,.006);
            const dx=x<0?-.055:.055;
            // Take the switch IEC lead out to the right before it descends,
            // leaving the last Ethernet socket and its number uncovered.
            const path=sw&&power
              ? [[0,-.048,.135],[.046,-.104,.19],[.235,-.107,.24],[.357,-.166,.245],[.395,-.51,.25],[.43,-1.55,.256]]
              : [[0,-.048,.135],[0,-.135,.19],[dx,-.45,.248],[dx*2,-1.55,.256]];
            hose(wire[p.medium],path,.021);
          });
          mark('unplug-'+p.key,sw&&power?.157:0,sw&&power?-.109:-.15,.19,.071,'Unplug','unplug',lead,.21);
        }
      }
    });
    rack(-half-.241);
    highlight(view.held);
  }

  function tester() {
    casting(root,({box,plate,disk})=>{
      plate('#212e35',0,-.012,-.08,.794,.987,.09,.075);
      plate('#ec7523',0,0,.008,.77,.977,.06,.07);
      plate('#ff8724',0,.009,.064,.718,.922,.02,.055);
      for(const side of [-1,1]) {
        plate('#39474f',side*.378,-.095,.055,.069,.6,.052,.025);
        for(let i=0;i<9;i++) box('#637178',side*.38,.115-i*.054,.113,.055,.013,.009);
        for(const y of [.409,-.401]){
          disk('#ad5424',side*.302,y,.091,.021);
          disk(metal,side*.302,y,.102,.013);
          box(ink,side*.302,y,.112,.019,.004,.004,.8);
        }
      }
      plate('#8d441f',0,.087,.086,.671,.561,.016,.035);
      plate('#475862',0,.093,.102,.66,.548,.02,.032);
      plate('#0a171c',0,.094,.123,.604,.488,.008,.016);
      // Raised bezel lips stand proud of the recessed LCD.
      for(const side of [-1,1])box('#26383e',side*.303,.094,.143,.012,.496,.026);
      for(const y of [-.149,.337])box('#26383e',0,y,.143,.61,.013,.026);
      for(let i=0;i<9;i++)box('#733b21',(i-4)*.033,-.403,.094,.016,.044,.01);
      for(let i=0;i<3;i++) {
        const x=[-.19,.043,.232][i],w=i===0?.26:.166;
        plate(ink,x,-.278,.092,w+.014,.125,.019,.025);
        const key=group(root);key.position.set(x,-.271,.113);keys.push(key);
        casting(key,({plate})=>{
          plate(i===0?'#134f49':'#394951',0,0,0,w,.102,.039,.019);
          plate(i===0?'#1b7667':'#53636b',0,.004,.039,w-.009,.092,.007,.017);
        });
        const caption=i===0&&view.visit.id!=='visit.1'?'Test':testerKeys[i];
        pick(key,0,0,.056,w,.124,{type:'testerButton',index:i,label:caption});
        mark('key-'+i,0,.002,w,.1,caption,'key',key,.058);
      }
    });
    // The moulded plate sits below the recessed display, key caps and screws.
    art.print(root,'tester',[0,.006,.085],[.684,.878],'#ed782a','paint');
    mark('brand',0,.411,.52,.064,'LANTERN  /  LINE','brand');
    mark('lcd',0,.094,.594,.47,'','screen',root,.133);
  }

  function build(v,id,mode,object) {
    reset();view=v;device=v.devices.find(d=>d.id===id);
    if(id==='tester'){tester();return;}
    corner=false;
    if(!object)return;
    // Compute in the device's frame, including bevels and the monitor's yaw.
    object.updateWorldMatrix(true,false);
    object.geometry.computeBoundingBox();
    const bounds=object.geometry.boundingBox.clone();
    const center=bounds.getCenter(V(0,0,0)).applyMatrix4(object.matrixWorld);
    const size=bounds.getSize(V(0,0,0)).multiply(object.getWorldScale(V(0,0,0)));
    const screen=mode==='settings'||mode==='bookings'||mode==='tablet';
    object.getWorldQuaternion(root.quaternion);
    if(!screen&&!device.kind.startsWith('switch')) root.rotateY(Math.PI);
    const normal=V(0,0,1).applyQuaternion(root.quaternion);
    root.position.copy(center).addScaledVector(normal,size.z/2+.001);
    root.scale.setScalar(size.y);
    const aspect=size.x/size.y;
    frame={center,normal,size,aspect,screen};
    if(screen)mark('lcd',0,0,aspect,1,'','screen',root,0);
    else face(aspect);
  }

  function fit(camera,width,height) {
    const {size,aspect,screen,normal,center}=frame;
    const pixels=Math.min(height*(screen?.585:.61),width*.953/(aspect+(screen?.28:.455)),(height-96)*.782);
    const units=size.y/Math.max(1,pixels);
    const dx=screen?0:Math.max(0,Math.min(width*.087,pixels*(aspect/2+.452)-width*.48));
    const dy=Math.min(height*.087,48);
    const goal=camera.clone();
    goal.position.copy(center).addScaledVector(normal,Math.max(3,size.z*3));
    goal.lookAt(center);
    goal.left=(-width/2-dx)*units;goal.right=goal.left+width*units;
    goal.top=(height/2-dy)*units;goal.bottom=goal.top-height*units;
    goal.zoom=1;goal.updateProjectionMatrix();goal.updateMatrixWorld(true);
    return goal;
  }
  function holdTester(camera,w,h) {
    // Work entirely in camera space. Even a rotated, zoomed or off-centre
    // room frustum stays exactly as it was before the tester was opened.
    const scale=(camera.top-camera.bottom)/camera.zoom/h;
    const gap=view.visit.id==='visit.3'?Math.min(w*.37,258):0;
    const pixels=corner?Math.min(w*.31,h*.48):Math.min((w-gap)*1.05,(h-97)*.905);
    const u=corner?w-16-pixels*.414:(w+gap)*.5;
    const v=corner?pixels*.51+12:(h-96)*.5;
    root.scale.setScalar(pixels*scale);
    root.quaternion.copy(camera.quaternion);
    root.position.set((camera.left+camera.right)/2+(u-w/2)*scale,
      (camera.top+camera.bottom)/2+(h/2-v)*scale,-3).applyMatrix4(camera.matrixWorld);
  }
  function project(camera,width,height) {
    const rects=[];
    for(const {key,x,y,w,h,text,kind,anchor,z} of marks) {
      const box=new T.Box2();
      for(const dx of [-w/2,w/2])for(const dy of [-h/2,h/2]){
        const p=V(x+dx,y+dy,z).applyMatrix4(anchor.matrixWorld).project(camera);
        box.expandByPoint(new T.Vector2((p.x+1)*width/2,(1-p.y)*height/2));
      }
      const {min,max}=box;
      rects.push({key,text,kind,left:min.x,top:min.y,width:max.x-min.x,height:max.y-min.y});
    }
    return rects;
  }
  // Glow is a physical shape hint. Nothing filters the player's drop.
  function highlight(type) {
    for(const {p,halo} of sockets)
      halo.visible=p.medium===type && !p.occupied && !(type==='ethernet' && view.pendingEnd?.deviceId===device.id);
  }
  function returnPlug() {
    if(moving?.plug){
      const {model,home}=moving.plug;
      model.position.copy(home);model.rotation.set(0,-.22,0);model.scale.setScalar(.86);
    }
    if(moving?.lead){moving.lead.position.copy(moving.at);moving.lead.scale.setScalar(1);}
    moving=null;highlight(view?.held);
  }
  function grab(type,ray) {
    const plug=plugs.get(type);if(!plug)return;
    if(moving?.kind!=='drag'){returnPlug();moving={kind:'drag',plug};}
    const plane=new T.Plane(V(0,0,1),-.54).applyMatrix4(root.matrixWorld);
    const point=ray.intersectPlane(plane,V(0,0,0));if(!point)return;
    plug.model.position.copy(root.worldToLocal(point));
    plug.model.rotation.set(-.25,.36,-.08);plug.model.scale.setScalar(1);
    highlight(type);
  }
  function feedback(result,socketId,type,key) {
    returnPlug();
    const socket=sockets.find(s=>s.p.key===key)||sockets.find(s=>s.p.id===socketId);
    if(!socket)return;
    const start=performance.now();
    if(result.accepted && ['POWERED','CABLE_CONNECTED','FIRST_END'].includes(result.code) && socket.lead) {
      moving={kind:'insert',lead:socket.lead,at:socket.lead.position.clone(),start};
    } else if(plugs.has(type)) {
      moving={kind:'bounce',plug:plugs.get(type),at:socket.target.position.clone(),start};
    }
  }
  function tick(now,reduce) {
    if(press) {
      const t=reduce?1:T.MathUtils.clamp((now-press.start)/210,0,1);
      const key=keys[press.index],depth=Math.sin(t*Math.PI);
      key.position.y=-.271-.012*depth;key.position.z=.113-.027*depth;
      key.scale.setScalar(1-depth*.065);
      if(t===1)press=null;
    }
    if(!moving||moving.kind==='drag')return !!press;
    const {kind,at,lead,plug,start}=moving;
    const t=reduce?1:T.MathUtils.clamp((now-start)/(lead?260:650),0,1);
    if(kind==='insert') {
      const ease=(1-t)**2;
      lead.position.copy(at).add(V(.022*ease,-.078*ease,.31*ease));
      lead.scale.setScalar(1+.25*ease);
    } else {
      const back=T.MathUtils.smoothstep(t,.46,1);
      plug.model.position.copy(at).lerp(plug.home,back);
      plug.model.position.x+=Math.sin(Math.min(t,.46)*43)*.033*(1-back);
      plug.model.position.y-=.32*Math.sin(Math.PI*back);
      plug.model.position.z+=.23*(1-back);
      plug.model.rotation.z=.19*Math.sin(t*32)*(1-back);
    }
    if(t===1)returnPlug();
    return !!moving||!!press;
  }
  return {build,fit,reset,plug,holdTester,project,grab,feedback,returnPlug,tick,hits,
    press(index){if(keys[index])press={index,start:performance.now()};},
    corner(value){corner=value;}};
}
