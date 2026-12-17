// Visit 2 extends the existing cutaway at the right-hand edge of the closet.
// The posts, beds, stools and basins line up with the clearances in walking.js.
import {apPoint,cardPoint} from './walking.js';
import {linear} from './finishes.js';
const T=globalThis.THREE;
const ink='#183c41',cream='#f9ebcf',oak='#df9e58',teal='#17675f',metal='#89a6aa';

export function furnishWing(fixed,{block,soft,post,orb,art,flat,panel,fixedShadows,mat}){
  block(ink,[8.27,-.22,-1],[6.35,.20,9.48]);
  block('#985734',[8.27,-.07,-1],[6.35,.25,9.40]);
  block(oak,[8.23,-.055,3.696],[6.28,.032,.016]);
  const shadows=[[8.32,-.336,-1,9.4,13.4]];
  function partition(x,z,w,h,side=false){
    const beam=(color,y,t,d)=>block(color,[x,y,z],side?[d,t,w]:[w,t,d]);
    beam(cream,h/2,h,.17);beam(teal,.407,.688,.186);
    beam(ink,.133,.112,.205);beam(oak,.762,.072,.215);
    beam(ink,h,.119,.238);beam('#448e83',h+.071,.026,.229);
  }
  partition(8.24,-5.55,6.34,3.23);
  panel('plaster',[8.24,1.98,-5.456],[6.28,2.36],[2.24,1],cream);
  panel('wainscot',[8.24,.44,-5.452],[6.28,.56],[2.55,1],teal);
  partition(5.1,-3.14,4.86,2.62,true);
  partition(5.1,2.67,1.9,1.04,true);
  partition(5.36,-1.02,.51,.92);
  partition(9.83,-1.02,3.07,1.67);
  block(oak,[6.93,.087,-1.02],[2.75,.024,.11]);
  block(oak,[5.1,.087,.5],[.11,.024,2.42]);
  for(const z of [-.76,1.71])block(ink,[5.1,1.1,z],[.21,2.2,.18]);
  block(ink,[5.1,2.19,.47],[.21,.13,2.65]);
  block('#448e83',[5.1,2.27,.47],[.21,.033,2.65]);
  // High wall mount and two moulded aerials.
  block('#38565c',[apPoint.x,2.35,apPoint.z-.135],[.61,.37,.24]);
  for(const x of [4.73,5.63]){
    post(ink,[x,2.89,-.78],[.045,.61,.045]);
    post('#e7eee6',[x,2.925,-.78],[.036,.50,.036]);
  }
  const labelCanvas=document.createElement('canvas');
  labelCanvas.width=512;labelCanvas.height=256;
  const pen=labelCanvas.getContext('2d');
  pen.textAlign='center';pen.font='bold 66px system-ui';
  const signs=new T.CanvasTexture(labelCanvas);signs.encoding=T.sRGBEncoding;
  const stock=new T.MeshBasicMaterial({map:signs,toneMapped:false});
  for(const [i,back] of [-5.55,-1.02].entries()){
    const trim=i?'#c25c2b':teal,cover=i?'#efb264':'#71c6bd';
    flat('vinyl',[8.26,.072,back+2.3],[6.33,4.6],[2.53,1.84],'#a6c6bb',17,13,
      (x,y,u,v)=>.94-.32*Math.pow(v,6)-.12*Math.pow(1-u,5));
    // Each room is marked in the scene and named again in HTML.
    const x=i?9.19:7.49,y=i?1.29:2.47;
    block(ink,[x,y,back+.122],[1.78,.52,.1]);
    pen.fillStyle=trim;pen.fillRect(0,i*128,512,128);
    pen.fillStyle=cream;pen.fillText('Exam room '+(i?'B':'A'),256,88+i*128);
    const face=new T.PlaneGeometry(1.68,.427),uv=face.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setY(j,(uv.getY(j)+1-i)/2);
    const label=new T.Mesh(face,stock);label.position.set(x,y,back+.178);fixed.add(label);
    const px=i?10.58:9.61,py=i?1.07:2.14;
    block(ink,[px,py,back+.131],[.734,.955,.093]);
    art.print(fixed,i?'poster-hands':'poster-heart',[px,py,back+.185],[.658,.876],cream,'paint');
    // Two-piece exam couch, adjustable head pad, paper roll and foot step.
    const z=back+1.79;
    shadows.push([9.53,.096,z,2.48,4.15],[8.11,.095,back+2.19,1.19,1],
      [6.14,.095,back+.49,1.96,1.51],[10.95,.096,back+.92,1.15,2.5]);
    block(ink,[9.53,.22,z],[1.04,.225,2.24]);
    soft('#e7d6ac',[9.53,.54,z],[1.14,.56,2.38]);
    for(const dy of [.45,.64]){
      block(cream,[9.53,dy,z+1.20],[1.04,.163,.042]);
      block(metal,[9.53,dy,z+1.23],[.38,.043,.05]);
    }
    soft(ink,[9.53,.86,z],[1.34,.14,2.69]);
    soft(cover,[9.53,1.018,z+.39],[1.29,.22,1.89]);
    soft(cover,[9.53,1.154,z-.923],[1.29,.207,.812]).rotation.x=.373;
    soft(cream,[9.53,1.287,z-.976],[1.122,.14,.57]).rotation.x=.373;
    block('#f6f2e2',[9.53,1.131,z+.36],[.94,.015,1.67]);
    soft(trim,[9.53,1.183,z+.984],[1.231,.109,.426]);
    for(const dz of [.865,.921])block(cream,[9.53,1.241,z+dz],[1.19,.012,.022]);
    for(const dx of [-.69,.69]){
      for(const dz of [-.24,.56])block(metal,[9.53+dx,1.004,z+dz],[.042,.355,.049]);
      block(metal,[9.53+dx,1.188,z+.16],[.06,.06,.86]);
    }
    // Privacy curtain folded back on a rail. Corrugated fabric with a hem.
    const rail=post(ink,[10.91,2.72,back+1.61],[.034,3.15,.034]);rail.rotation.x=Math.PI/2;
    const cloth=new T.PlaneGeometry(1.49,2.24,24,3);
    const pos=cloth.attributes.position;
    for(let j=0;j<pos.count;j++){
      const u=pos.getX(j),v=pos.getY(j);
      pos.setXYZ(j,u*(.94+.06*Math.abs(v)),v,.093*Math.cos(8*Math.PI*u)+.058*Math.cos(v*2.3));
    }
    cloth.computeVertexNormals();
    const fabric=new T.Mesh(cloth,mat(cover));
    fabric.rotation.y=-Math.PI/2;fabric.position.set(10.94,1.48,back+.965);fixed.add(fabric);
    for(let k=0;k<6;k++){
      const fz=back+.34+k*.245;
      block(cream,[10.94,2.625,fz],[.04,.20,.047]);
      block(trim,[10.834,.51,fz],[.033,.081,.195]);
    }
    // Swivel stool on a five-spoke foot.
    const stool=back+2.19;
    post(ink,[8.11,.636,stool],[.35,.109,.35]);
    post(cover,[8.11,.705,stool],[.332,.105,.332]);
    post(metal,[8.11,.373,stool],[.07,.49,.07]);
    for(let k=0;k<5;k++){
      const a=k*2*Math.PI/5;
      block(ink,[8.11+.148*Math.sin(a),.158,stool+.148*Math.cos(a)],[.06,.085,.342]).rotation.y=a;
    }
    // Porcelain basin, inset bowl, drain, chrome mixer and amber soap.
    const sink=back+.479;
    block(teal,[6.16,.515,sink],[.966,.856,.593]);
    for(const dx of [-.23,.23]){
      block('#5f9d92',[6.16+dx,.537,sink+.31],[.422,.699,.038]);
      block(oak,[6.16+dx*.46,.748,sink+.347],[.117,.047,.043]);
    }
    soft('#edf3e7',[6.16,.973,sink],[1.165,.18,.771]);
    orb('#82b0ae',[6.16,1.039,sink+.048],[.401,.066,.251]);
    post(ink,[6.16,1.108,sink+.067],[.049,.008,.049]);
    post(metal,[6.16,1.208,sink-.233],[.042,.34,.042]);
    block(metal,[6.16,1.364,sink-.139],[.083,.062,.255]);
    post('#dc8945',[5.748,1.177,sink-.177],[.089,.255,.089]);
    block(ink,[5.76,1.337,sink-.177],[.117,.062,.074]);
  }
  fixedShadows(shadows);
  // Laminated reference clipped to the closet door post.
  const {x,z}=cardPoint;
  block(ink,[x,1.734,z],[1.074,1.167,.09]);
  block(cream,[x,1.73,z+.052],[.989,1.075,.032]);
  block(teal,[x,2.071,z+.074],[.872,.178,.018]);
  for(let i=0;i<5;i++){
    block(i===1?teal:'#7c9790',[x-.073,1.88-i*.124,z+.075],[.626,.042,.019]);
    block('#d88b35',[x+.352,1.88-i*.124,z+.075],[.103,.042,.018]);
  }
  orb('#e5662d',[x,2.232,z+.093],[.084,.084,.062]);
}

export function coverage(scene){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const pen=canvas.getContext('2d'),fade=pen.createRadialGradient(128,128,0,128,128,128);
  for(const [t,a] of [[0,.0],[.71,.045],[.91,.13],[.965,.53],[.98,.68],[1,0]])
    fade.addColorStop(t,'rgba(117,255,229,'+a+')');
  pen.fillStyle=fade;pen.fillRect(0,0,256,256);
  const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;
  const ring=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,color:linear('#deffff'),toneMapped:false
  }));
  ring.name='Wi-Fi coverage';ring.visible=false;ring.rotation.x=-Math.PI/2;
  ring.position.set(apPoint.x,.107,apPoint.z);scene.add(ring);
  return ring;
}
