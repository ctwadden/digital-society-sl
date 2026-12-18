// Original low-poly dioramas. One unit is roughly a metre. Rigid parts are
// baked together by joint, so furnishings do not cost a draw call per object.
const T=globalThis.THREE;
const ink=0x193940,teal=0x197870,mint=0x79bca2,pine=0x23605a,cream=0xffefd0,
  brass=0xf2ae48,oak=0xcf8954,wood=0x9a5435,clay=0xcf583b,paper=0xfffae9,navy=0x273647;
export function build(scene,s,draw) {
  const group=(parent,x=0,y=0,z=0,yaw=0)=>{
    const g=new T.Group();
    g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);
    return g;
  };
  const room=group(scene);
  const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12),
    globe=new T.SphereGeometry(1,9,7),cone=new T.CylinderGeometry(.63,1,1,12);
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  function shape(g,geometry,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const mesh=new T.Mesh(geometry,paint);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz);
    mesh.userData.pigment=color;g.add(mesh);
    return mesh;
  }
  const box=(g,...a)=>shape(g,cube,...a);
  const cyl=(g,...a)=>shape(g,round,...a);
  const oval=(g,...a)=>shape(g,globe,...a);
  function wire(g,color,points,r=.026) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    shape(g,new T.TubeGeometry(path,18,r,6),color,0,0,0,1,1,1);
  }
  function bake(root) {
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert(),p=[],n=[],c=[],remove=[];
    root.traverse(o=>{
      if(o.userData.pigment===undefined)return;
      const color=new T.Color(o.userData.pigment).convertSRGBToLinear();
      const geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
      p.push(...geom.attributes.position.array);n.push(...geom.attributes.normal.array);
      for(let i=0;i<geom.attributes.position.count;i++)c.push(color.r,color.g,color.b);
      remove.push(o);geom.dispose();
    });
    remove.forEach(o=>o.removeFromParent());
    const geo=new T.BufferGeometry();
    for(const [key,data] of [['position',p],['normal',n],['color',c]])
      geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
    const mesh=new T.Mesh(geo,paint);
    mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
    return mesh;
  }
  // Soft contact under the mobile player and the large furniture.
  const shade=document.createElement('canvas');shade.width=shade.height=64;
  const ctx=shade.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32);
  grad.addColorStop(0,'#29180285');grad.addColorStop(1,'#29180200');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
  function shadow(g,x,z,w,d) {
    const m=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);
    m.position.set(x,.045,z);m.rotation.x=-Math.PI/2;g.add(m);
  }
  function picture(x,y,width,height) {
    const z=-3.21;
    box(room,wood,x,y,z,width+.18,height+.18,.1);
    box(room,0x8ad9e0,x,y,z+.06,width,height,.04);
    const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({color:0xfff6db}));
    panel.position.set(x,y,z+.09);room.add(panel);
    new T.TextureLoader().load('./art/concept.webp',map=>{
      map.encoding=T.sRGBEncoding;
      panel.material.map=map;panel.material.needsUpdate=true;draw();
    },undefined,()=>{panel.visible=false;draw();});
    for(const dx of [-.5,-.17,.17,.5])box(room,ink,x+dx*width,y,z+.12,.055,height+.06,.07);
    for(const dy of [-.5,.16,.5])box(room,ink,x,y+dy*height,z+.12,width+.09,.06,.07);
    box(room,oak,x,y-height/2-.07,z+.16,width+.45,.12,.34);
  }
  function plant(x,z,y=0,k=1) {
    const g=group(room,x,y,z);g.scale.setScalar(k);
    shape(g,cone,clay,0,.27,0,.32,.52,.32,Math.PI);
    cyl(g,0xef9662,0,.51,0,.353,.105,.353);cyl(g,wood,0,.57,0,.32,.03,.32);
    for(let i=0;i<9;i++){
      const leaf=group(g,0,0,0,i*2.4);
      oval(leaf,[pine,0x579748,0x96b847][i%3],0,.84+(i%3)*.09,.21,.116,.46,.082,.48+(i%4)*.21);
    }
  }
  function art(x,y,k,palette) {
    const g=group(room,x,y,-3.18);g.scale.setScalar(k);
    box(g,wood,0,0,0,1.18,1.49,.075);box(g,paper,0,0,.05,1.09,1.4,.04);
    box(g,palette[0],0,0,.09,.92,1.24,.03);
    cyl(g,palette[1],.12,.23,.115,.23,.04,.23,Math.PI/2);
    for(let i=0;i<3;i++)box(g,[cream,palette[2],ink][i],0,-.08-i*.19,.15+i*.03,.82,.19,.03,0,0,i%2?-.19:.16);
  }
  function desk(x,z,w,d=1.02,cabinet=false) {
    const g=group(room,x,0,z);
    shadow(g,0,.05,w*1.34,d*1.95);
    for(const dx of [-w/2+.13,w/2-.13])for(const dz of [-d/2+.12,d/2-.12])
      box(g,wood,dx,.42,dz,.115,.84,.115);
    if(cabinet){
      box(g,pine,0,.48,0,w-.15,.79,d-.14);
      for(let i=.18;i<w-.12;i+=.23)box(g,teal,i-w/2,.5,d/2-.059,.201,.68,.04);
      box(g,brass,0,.19,d/2-.025,w-.19,.045,.032);
    }
    box(g,wood,0,.85,0,w,.09,d);box(g,0xf1b16c,0,.935,0,w+.06,.1,d+.05);
    return g;
  }
  function screen(x,z,laptop=false,y=.99,scale=1) {
    const g=group(room,x,y,z);g.scale.setScalar(scale);
    if(!laptop){
      box(g,ink,0,.04,-.1,.52,.07,.37);
      box(g,navy,0,.3,-.1,.12,.51,.1);
    }
    const h=laptop?.434:.68;
    box(g,laptop?0xbdc8c4:navy,0,h,-.1,1.19,.78,.09,-.09);
    box(g,ink,0,h,-.038,1.1,.68,.022,-.09);
    box(g,0x4da6ad,0,h+.18,-.043,.96,.21,.024,-.09);
    for(let i=0;i<3;i++)box(g,i?mint:brass,-.14+i*.03,h-.024-i*.094,.003,.65+i*.06,.042,.021);
    box(g,laptop?0xbec2bf:navy,0,.046,.253,laptop?1.18:.99,.069,laptop?.64:.36);
    for(let i=0;i<3;i++)box(g,laptop?navy:0x83918d,0,.084,.16+i*.083,.87,.055/5,.058);
  }
  function router(x,y,z) {
    box(room,navy,x,y+.136,z,1.05,.27,.56);
    box(room,ink,x,y+.288,z,1.09,.058,.59);
    for(const dx of [-.42,.42])cyl(room,navy,x+dx,y+.55,z-.2,.031,.7,.031,0,0,-dx*.38);
    for(let i=0;i<5;i++)box(room,i===4?0x33afee:brass,x-.32+i*.16,y+.14,z+.287,.109,.091,.024);
  }
  function cup(x,z,y=.99) {
    cyl(room,paper,x,y+.14,z,.125,.28,.125);cyl(room,wood,x,y+.284,z,.108,.01,.108);
    cyl(room,teal,x,y+.14,z,.127,.098,.127);
  }
  function rug(x,z,w,d,color) {
    box(room,color,x,.014,z,w,.026,d);
    box(room,cream,x,.03,z,w-.16,.008,d-.16);
    box(room,color,x,.036,z,w-.23,.008,d-.23);
    for(const sign of [-1,1])for(let i=0;i<9;i++)
      box(room,cream,x+sign*(w/2-.27),.042,z+(i-4)*d*.086,.11,.006,.085,0,.7);
  }
  function figure(parent,x,z,yaw,skin,hair,shirt,style,player=false) {
    const g=group(parent,x,0,z,yaw);
    shadow(g,0,.04,1.55,1.04);
    const limbs=[];
    for(const sign of [-1,1]) {
      const leg=group(g,.147*sign,.77,0),arm=group(g,.335*sign,1.26,0);
      cyl(leg,navy,0,-.33,0,.125,.67,.124);
      box(leg,ink,0,-.655,.055,.245,.173,.35);
      box(leg,0x583b31,0,-.726,.055,.254,.065,.36);
      oval(arm,shirt,0,-.15,0,.12,.254,.13);
      oval(arm,skin,0,-.403,.035,.09,.157,.11);
      if(player)cyl(arm,brass,0,-.205,0,.123,.09,.135);
      limbs.push(leg,arm);
      if(player){bake(leg);bake(arm);}
    }
    const torso=group(g);
    oval(torso,shirt,0,1.055,0,.37,.444,.255);
    cyl(torso,skin,0,1.431,0,.14,.24,.14);
    if(player){
      cyl(torso,brass,0,1.116,0,.375,.083,.258);
      box(torso,wood,0,1.06,.258,.078,.91,.048,0,0,-.67);
      box(torso,wood,-.327,.807,.216,.324,.321,.245);
      box(torso,oak,-.327,.864,.238,.345,.157,.25);
      box(torso,brass,-.327,.812,.37,.064,.072,.019);
    }else{
      cyl(torso,cream,0,1.362,0,.243,.068,.181);
      box(torso,cream,.13,1.146,.235,.119,.08,.028);
    }
    const head=group(torso,0,1.718,.012);head.rotation.x=-.279;
    oval(head,skin,0,0,0,.344,.359,.32);
    oval(head,hair,0,.207,-.069,.368,.23,.345);
    oval(head,hair,0,.052,-.167,.358,.296,.216);
    for(const i of [-1,1]){
      oval(head,skin,.326*i,0,0,.062,.078,.059);
      oval(head,0x282122,.122*i,0,.298,.029,.046,.02);
      oval(head,0xfff4d6,.12*i,.017,.315,.012,.012,.009);
      oval(head,hair,.12*i,.088,.296,.054,.014,.013,0,0,-i*.1);
      oval(head,hair,.301*i,.127,.102,.057,.141,.093);
    }
    oval(head,skin,0,-.065,.319,.039,.033,.031);
    wire(head,0x702f26,[[-.074,-.121,.289],[0,-.147,.29],[.074,-.121,.289]],.012);
    if(style===0)for(let i=0;i<8;i++)
      oval(head,hair,.263*Math.cos(i*.785),.26+i%2*.041,.204*Math.sin(i*.785),.14,.14,.129);
    if(style===1)oval(head,hair,0,.393,-.199,.202,.197,.184);
    if(style===2)oval(head,hair,-.087,.232,.192,.244,.121,.129,0,0,.29);
    if(player)bake(torso);
    return {g,limbs};
  }
  function client(x,z,yaw,skin,hair,shirt,style,k=1) {
    figure(room,x,z,yaw,skin,hair,shirt,style).g.scale.setScalar(k);
  }
  const walls=s.id===4?0xfce2b1:s.id===5?0xf4c89f:0xf7dbbe;
  box(room,ink,0,-.224,0,11.38,.35,7);
  box(room,wood,0,-.073,0,11.29,.125,6.93);
  const planks=[0xe7aa6e,0xe3a569,0xeeb97d,0xe3a16a,0xe9ad76];
  for(let j=0;j<17;j++){
    let x=-5.6;
    for(let i=0;x<5.59;i++){
      const w=Math.min(5.6-x,i?2.72:.83+(j%3)*.79);
      box(room,planks[(j*7+i*3)%5],x+w/2,-.025,-3.2+j*.4,w-.013,.05,.388);x+=w;
    }
  }
  for(const side of [0,1]){
    const g=side?group(room,-5.58,0,0,Math.PI/2):group(room,0,0,-3.35);
    const w=side?6.85:11.35;
    box(g,walls,0,1.645,0,w,3.29,.16);
    box(g,pine,0,.524,.095,w,1.048,.064);
    for(let x=-w/2+.1;x<w/2;x+=.26)box(g,teal,x,.548,.137,.23,.9,.031);
    for(const y of [.092,1.06,3.297])box(g,ink,0,y,.101,w+.074,.104,.239);
    box(g,brass,0,1.13,.12,w,.029,.185);
  }
  for(const [x,z] of [[-5.58,3.36],[5.58,-3.34],[-5.58,-3.34]])
    box(room,ink,x,1.66,z,.17,3.39,.2);
  for(const x of [-3.91,3.93]){
    cyl(room,ink,x,3.032,-2.59,.022,.566,.022);
    shape(room,cone,brass,x,2.723,-2.59,.345,.278,.345);
    oval(room,0xfffbc1,x,2.57,-2.59,.143,.111,.143);
  }
  const dynamic={};
  function variant(name,make) {
    const g=group(scene);make(g);bake(g);dynamic[name]=g;
  }
  let stops,blocks;
  if(s.id===4){
    picture(.58,2.182,3.49,1.72);
    art(4.03,2.124,1.14,[0x5eaaad,brass,pine]);
    // Landing and banister above the hall.
    for(let i=0;i<9;i++){
      box(room,wood,-4.72,.147*(i+1),.63-i*.398,1.36,.294*(i+1),.4);
      box(room,oak,-4.72,.294*(i+1),.63-i*.398,1.43,.07,.427);
      box(room,cream,-4.084,.294*(i+1)+.409,.63-i*.398,.062,.8,.062);
    }
    box(room,wood,-4.084,2.287,-.955,.104,.11,4.22,.638);
    box(room,teal,-3.872,1.65,-2.76,.16,3.3,1.129);
    desk(-2.38,-2.21,2.55,.968,true);
    box(room,paper,-3.373,1.671,-3.161,.416,.464,.139);
    box(room,ink,-3.373,1.671,-3.078,.134,.134,.042);
    box(room,cream,-3.02,1.19,-2.197,.689,.407,.51);
    for(let i=0;i<3;i++)box(room,teal,-3.21+i*.14,1.23,-1.932,.073,.052,.026);
    router(-1.73,.991,-2.236);
    variant('direct',g=>wire(g,cream,[[-3.37,1.67,-3],[-2.84,1.54,-2.44],[-2.12,1.59,-1.89],[-1.41,1.13,-1.93]],.038));
    variant('line',g=>wire(g,cream,[[-3.37,1.67,-3],[-3.55,1.1,-2.674],[-3.28,1.14,-2.249]],.038));
    for(const port of ['LAN','WAN'])variant(port,g=>wire(g,0xf18b21,[[-2.89,1.1,-1.91],[-2.57,1.014,-1.67],[-2.1,1.02,-1.69],[port==='LAN'?-2.05:-1.41,1.13,-1.93]],.032));
    desk(.664,-2.333,2.89);screen(.394,-2.342,true);cup(1.66,-2.35);
    plant(4.982,-2.51);plant(-4.68,2.56,0,1.22);
    rug(1.015,1.009,4.36,2.743,0xbf5942);
    // Couch, contrasting pillows, media cabinet, gamepad and console.
    const couch=group(room,4.658,.01,.775,-Math.PI/2);
    shadow(couch,0,0,4.4,2.45);
    box(couch,pine,0,.361,0,3.21,.549,1.4);
    box(couch,teal,0,.882,-.529,3.218,1.15,.37);
    for(const i of [-1,1]){
      box(couch,mint,i*.665,.672,.156,1.297,.238,1.026);
      box(couch,teal,i*1.496,.69,0,.29,.733,1.426);
      box(couch,i===1?brass:cream,i*.882,1,-.089,.54,.538,.225,-.23,0,.183*i);
    }
    desk(-3.05,1.38,2.6,.84,true);screen(-3.293,1.37,false,.99,1.123);
    box(room,paper,-2.18,1.252,1.3,.235,.533,.405);
    box(room,ink,-2.18,1.252,1.51,.052,.492,.014);
    client(2.317,-1.309,-.526,0xa96042,0x38252c,brass,1);
    client(-1.187,1.74,.469,0xba7553,0x312728,0x4674a0,0,.826);
    stops=[[-2.953,1.76,-2.06,-2.79,-.964],[-1.268,1.74,-2.03,-1.28,-.93],[.55,1.855,-2.07,.51,-.961]];
    blocks=[[-6,-3.57,-4,1.244],[-4,2.234,-4,-1.343],[1.701,2.89,-4,-.668],[3.59,6,-4,2.788],[-5.6,-.56,.573,3.133]];
  }else if(s.id===5){
    picture(3.239,2.157,3.616,1.746);
    box(room,wood,-1.282,2.19,-3.118,2.673,1.609,.11);
    box(room,ink,-1.282,2.19,-3.05,2.526,1.464,.059);
    // Chalkboard pictograms, pastry stand, coffee machine, bar and stools.
    for(let i=0;i<4;i++){
      const y=2.659-i*.315;
      box(room,i%2?mint:cream,-1.536,y,-3,.95-i*.076,.055,.024);
      box(room,brass,-.446,y,-3,.236,.065,.028);
      cyl(room,cream,-2.287,y,-3.01,.082,.045,.082,Math.PI/2);
    }
    box(room,oak,-4.008,1.66,-2.968,2.062,.137,.568);
    router(-4.19,1.73,-2.907);desk(-3.817,-2.215,2.7);screen(-3.868,-2.151,true,.995,.81);
    desk(-1.151,-2.455,2.42,.989,true);
    box(room,0xb04a35,-1.239,1.484,-2.482,1.42,.932,.74);
    box(room,navy,-1.239,1.397,-2.072,1.171,.555,.146);
    for(const x of [-1.536,-.958]){cyl(room,cream,x,1.783,-2.003,.133,.052,.133,Math.PI/2);cup(x,-1.986,1.019);}
    desk(-2.294,-.25,5.56,1.088,true);screen(-1.006,-.259,false,.99,.779);
    box(room,ink,-.255,1.156,.019,.282,.181,.352,.35);box(room,mint,-.255,1.263,.043,.216,.026,.226,.35);
    for(let i=0;i<4;i++)cup(-4.708+i*.32,-.329);
    box(room,cream,-2.638,1.04,-.209,1.17,.089,.598);
    for(let i=0;i<3;i++)oval(room,oak,-3.031+i*.388,1.17,-.209,.19,.134,.233);
    for(const x of [-4.103,-2.765]){
      cyl(room,ink,x,.495,.997,.061,.86,.061);cyl(room,wood,x,.801,.997,.349,.127,.349);
      cyl(room,ink,x,.086,.997,.268,.061,.268);
    }
    for(const [x,z] of [[3.575,-1.34],[2.744,1.687]]){
      shadow(room,x,z,2.421,2.24);
      cyl(room,ink,x,.52,z,.105,.944,.105);cyl(room,ink,x,.106,z,.466,.128,.466);
      cyl(room,wood,x,.946,z,.912,.142,.912);cyl(room,0xf7c181,x,1.013,z,.911,.059,.911);
      cup(x+.359,z-.126,1.061);
      box(room,ink,x-.263,1.088,z+.102,.312,.062,.541,0,.29);
      box(room,0x68cdd7,x-.263,1.124,z+.102,.247,.019,.434,0,.29);
      for(const q of [-1,1]){
        const xx=x+1.129*q;
        box(room,teal,xx,.536,z,.661,.134,.717);box(room,pine,xx+q*.29,.845,z,.106,.863,.717);
        for(const a of [-1,1])for(const b of [-1,1])box(room,wood,xx+a*.24,.263,z+b*.251,.067,.531,.067);
      }
    }
    client(-2.419,-1.26,.205,0x975833,0x291e26,0xeeb244,0);
    client(4.618,.435,-.71,0xe0a170,0x763129,0x577db0,2,.94);
    plant(.898,-2.459);plant(-4.786,2.58,0,1.16);
    stops=[[-3.957,2.526,-2.365,-4.931,1.105],[-.839,1.959,-.204,-.748,.997],[2.524,1.605,1.586,.681,1.478]];
    blocks=[[-6,1.422,-4,.786],[-4.695,-2.13,.556,1.656],[-6,-4.182,1.895,4],[1.53,6,-4,.583],[.972,4.608,.571,2.823],[4,6,-.5,1.036]];
  }else{
    picture(-1.181,2.224,3.193,1.68);
    art(1.52,2.193,1.07,[0xbd563e,brass,pine]);
    art(3.052,2.193,1.07,[0x258897,cream,clay]);
    art(4.587,2.193,1.07,[0xe1a33e,clay,teal]);
    for(const x of [-5.072,-3.246])box(room,ink,x,1.356,-2.568,.094,2.673,.681);
    for(const y of [.21,.94,1.819,2.635])box(room,oak,-4.162,y,-2.568,1.948,.099,.804);
    for(let i=0;i<6;i++)box(room,[clay,mint,brass][i%3],-4.81+i*.199,.56,-2.52,.16,.565,.532);
    plant(-4.44,-2.584,2.689,.481);
    variant('nas',g=>{
      box(g,navy,-4.134,1.341,-2.572,1.131,.686,.574);
      for(let i=0;i<3;i++){
        box(g,ink,-4.46+i*.32,1.346,-2.269,.268,.566,.072);
        box(g,mint,-4.46+i*.32,1.486,-2.217,.09,.054,.02);
      }
    });
    desk(-1.368,-2.153,3.147);screen(-1.734,-2.147,true);
    box(room,navy,-.543,1.027,-2.143,.748,.051,.61);
    box(room,0x81979d,-.543,1.059,-2.143,.614,.009,.458);
    box(room,ink,-.546,1.098,-2.153,.047,.045,.527,0,.793);
    desk(2.867,-2.163,2.548,.985,true);
    box(room,ink,2.84,1.245,-2.218,1.731,.52,.855);
    box(room,cream,2.84,1.559,-2.224,1.858,.39,1.031);
    box(room,navy,2.84,1.767,-2.224,1.654,.066,.87);
    box(room,paper,2.84,1.391,-1.646,.937,.044,.659);
    box(room,mint,3.416,1.607,-1.694,.234,.132,.035);
    desk(3.142,1.528,3.785,1.287);screen(3.201,1.479);
    box(room,navy,4.416,1.391,1.543,.398,.821,.758);
    for(let i=0;i<5;i++)box(room,teal,4.416,1.195+i*.052,1.933,.322,.021,.015);
    for(let i=0;i<6;i++)box(room,[clay,teal,brass,paper][i%4],1.856,1.016+i*.052,1.611,.775,.042,.731,0,i*.037);
    rug(-1.507,1.256,4.812,2.167,0x328482);
    client(-2.641,-.946,.269,0x995638,0x241c2a,0xd45742,1);
    client(2.019,.403,-.319,0xf0b989,0x843c26,0x357f86,2);
    plant(4.961,-2.476);plant(-4.632,2.539,0,1.097);
    stops=[[-4.189,2.209,-2.441,-4.05,-.97],[-1.27,1.916,-2.066,-1.097,-.938],[2.776,2.076,-2.026,2.757,-.876],[3.297,2.161,1.498,2.859,2.774]];
    blocks=[[-6,.552,-4,-1.209],[-3.314,-2.087,-2,-.32],[1.164,6,-4,-1.124],[.824,5.551,.485,2.603],[1.406,2.59,-.158,.695],[-6,-3.841,1.738,4]];
  }
  bake(room);
  const looks=[[0xba7049,0x281d26],[0x895134,0x242024],[0xf4bb88,0x8a4126]];
  const player=figure(scene,0,2.388,.247,...looks[s.look],teal,s.look,true);
  const ring=new T.Mesh(new T.RingGeometry(.532,.581,40),new T.MeshBasicMaterial({color:0xfff3ae,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.056;player.g.add(ring);
  function update(state){
    const c=state.config;
    if(dynamic.line){
      dynamic.line.visible=c.line==='modem';
      dynamic.direct.visible=c.line==='direct';
      for(const key of ['WAN','LAN'])dynamic[key].visible=c.line!=='direct' && c.port===key;
    }
    if(dynamic.nas)dynamic.nas.visible=c.sharing==='server';
  }
  update(s);
  return {player,stops,blocks,update};
}
