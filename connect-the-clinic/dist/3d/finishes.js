// Surface finishes and batching for the r149 build. All colours reaching a
// vertex buffer or an untextured material are linear in this legacy build.
const T=globalThis.THREE;
export const linear=hex=>new T.Color(hex).convertSRGBToLinear();

// One shared, unit-sized shell. Move the inner rings to the tangent lines,
// project outer corners onto a small sphere and keep the original bounds.
export function roundedBox(radius=.085) {
  const g=new T.BoxGeometry(1,1,1,3,3,3);
  const {position:p,normal:n}=g.attributes, inner=.5-radius;
  const v=new T.Vector3(),core=new T.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    for(const a of ['x','y','z']) {
      core[a]=Math.sign(v[a])*inner;
      if(Math.abs(v[a])<.4)v[a]=core[a];
    }
    v.sub(core).normalize();
    n.setXYZ(i,v.x,v.y,v.z);
    v.multiplyScalar(radius).add(core);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  return g;
}

export function morning(scene,renderer) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),sky=ctx.createRadialGradient(229,213,12,240,217,346);
  sky.addColorStop(0,'#52847f');sky.addColorStop(.65,'#26555a');sky.addColorStop(1,'#102f38');
  ctx.fillStyle=sky;ctx.fillRect(0,0,512,512);
  scene.background=new T.CanvasTexture(canvas);scene.background.encoding=T.sRGBEncoding;
  scene.add(new T.HemisphereLight(0xfff6e9,0xabb6ba,.83));
  const sun=new T.DirectionalLight(0xffdda2,1.28);
  sun.position.set(-4.6,6,-4);scene.add(sun);
  // WebGL 1 without half-float targets still gets the same key and fill.
  if(!renderer.capabilities?.isWebGL2&&!renderer.extensions?.has('EXT_color_buffer_half_float'))return;
  const w=128,h=64,data=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const t=y/(h-1),glint=Math.exp(-((x-22)**2/95+(y-41)**2/84));
    const light=.13+.44*t+.42*glint;
    data.set([255*Math.min(1,light),230*light,202*light,255],(y*w+x)*4);
  }
  const skyMap=new T.DataTexture(data,w,h,T.RGBAFormat);
  skyMap.mapping=T.EquirectangularReflectionMapping;skyMap.needsUpdate=true;
  const generator=new T.PMREMGenerator(renderer);
  scene.environment=generator.fromEquirectangular(skyMap).texture;
  generator.dispose();skyMap.dispose();
}

// Each file loads once. Asset loading never blocks play. Keep solid paint
// beneath the art, or hide a transparent detail until its alpha is ready.
export function createFinishes(dirty,host) {
  const surfaces=new Map(),textures=new Map(),loader=new T.TextureLoader();
  let outstanding=0,missing=0;
  // The print takes over when decoded. Retain a simple smile if an image
  // request fails or a classroom browser cannot decode WebP.
  const fallback=document.createElement('canvas');fallback.width=fallback.height=96;
  const pen=fallback.getContext('2d');pen.fillStyle=pen.strokeStyle='#152d31';
  for(const x of [25,71]){
    pen.beginPath();pen.arc(x,39,6,0,Math.PI*2);pen.fill();
  }
  pen.beginPath();pen.arc(48,52,18,.45,Math.PI-.45);pen.lineWidth=4;pen.stroke();
  const smile=new T.CanvasTexture(fallback);smile.encoding=T.sRGBEncoding;
  function surface(id,fallback,kind='paint') {
    const key=[id,kind,fallback].join('/');
    if(surfaces.has(key))return surfaces.get(key);
    const decal=kind==='decal',metal=kind==='metal';
    const m=new T.MeshStandardMaterial({color:linear(fallback),roughness:metal?.43:.84,
      metalness:metal?.23:0,envMapIntensity:metal?.54:.19,visible:!decal,
      transparent:decal,depthWrite:!decal,vertexColors:kind==='tinted'});
    if(decal&&id!=='lantern'){m.map=smile;m.visible=true;}
    surfaces.set(key,m);
    if(!globalThis.Image)return m;
    if(!textures.has(id)){
      host.dataset.artPending=++outstanding;
      const done=()=>{host.dataset.artPending=--outstanding;dirty();};
      const image=loader.load(new URL('./art/'+id+'.webp',import.meta.url).href,()=>{
        for(const activate of entry.users)activate(image);
        entry.loaded=true;done();
      },undefined,()=>{host.dataset.artMissing=++missing;done();});
      const entry={users:[],loaded:false,image};textures.set(id,entry);
      image.encoding=T.sRGBEncoding;
      if(['wood','vinyl','plaster','wainscot'].includes(id)){
        image.wrapS=image.wrapT=T.MirroredRepeatWrapping;
        image.anisotropy=2;
      }
    }
    const entry=textures.get(id);
    function apply(tex){
      m.map=tex;m.color.setHex(0xffffff);m.visible=true;
      if(kind==='sky'){m.emissiveMap=tex;m.emissive.setHex(0xffffff);m.emissiveIntensity=.78;}
      m.needsUpdate=true;
    }
    if(entry.loaded)apply(entry.image);else entry.users.push(apply);
    return m;
  }
  function print(parent,id,pos,size,fallback='#33494c',kind='metal',geo) {
    const m=new T.Mesh(geo||new T.PlaneGeometry(...size),surface(id,fallback,kind));
    m.position.set(...pos);parent.add(m);return m;
  }
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=32;
  const ctx=glowCanvas.getContext('2d'),falloff=ctx.createRadialGradient(16,16,0,16,16,16);
  falloff.addColorStop(0,'rgba(255,255,255,1)');falloff.addColorStop(.28,'rgba(255,255,255,.48)');
  falloff.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=falloff;ctx.fillRect(0,0,32,32);
  const glow=new T.CanvasTexture(glowCanvas),lamps=new Map();
  function halo(parent,point,colour,size) {
    if(!lamps.has(colour))lamps.set(colour,new T.SpriteMaterial({map:glow,color:linear(colour),
      blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));
    const sprite=new T.Sprite(lamps.get(colour));
    sprite.position.set(...point);sprite.scale.set(size,size,1);parent.add(sprite);
    return sprite;
  }
  // All active lamps share one small, soft lens layer on the rack fronts.
  const lens=new T.MeshBasicMaterial({map:glow,transparent:true,vertexColors:true,
    depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  function lenses(parent,lights){
    if(!lights.length)return;
    const geo=new T.BufferGeometry(),positions=[],uv=[],colors=[];
    for(const {point,colour} of lights){
      const rgb=linear(colour);
      for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
        positions.push(point.x+(u-.5)*.18,point.y+(v-.5)*.18,point.z);
        uv.push(u,v);colors.push(rgb.r,rgb.g,rgb.b);
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    parent.add(new T.Mesh(geo,lens));
  }
  return {surface,print,halo,lenses};
}

// Bake rigid painted parts together. Textures, lamps, instances and pick
// targets stay separate. The lower edge of each piece picks up a soft shade.
export function batchPaint(parent,material,include=o=>o.material.userData.paint===true,keep=false) {
  const xyz=[],normals=[],colours=[],parts=[];
  parent.updateMatrixWorld(true);
  const inverse=parent.matrixWorld.clone().invert(),v=new T.Vector3();
  parent.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||!include(o))return;
    const g=o.geometry,m=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
    const norm=new T.Matrix3().getNormalMatrix(m),c=o.material.color;
    const {position,normal}=g.attributes;
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    for(let i=0;i<(g.index?.count??position.count);i++){
      const j=g.index?g.index.getX(i):i;
      v.fromBufferAttribute(position,j);
      const shade=.76+.24*(v.y-min.y)/Math.max(.001,max.y-min.y);
      v.applyMatrix4(m);xyz.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,j).applyNormalMatrix(norm);normals.push(v.x,v.y,v.z);
      colours.push(c.r*shade,c.g*shade,c.b*shade);
    }
    parts.push(o);
  });
  if(!parts.length)return;
  // Invisible originals retain their individual ray targets during a drag.
  parts.forEach(o=>{if(keep)o.visible=false;else o.removeFromParent();});
  const geometry=new T.BufferGeometry();
  for(const [name,array] of [['position',xyz],['normal',normals],['color',colours]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(array,3));
  const result=new T.Mesh(geometry,material);parent.add(result);return result;
}

// Static tiled panels share one buffer per material, including all UV repeats
// and baked contact shading. The cached material still handles missing maps.
export function batchPanels(parent){
  const groups=new Map();
  for(const m of parent.children){
    if(!m.isMesh||m.isInstancedMesh||m.material.userData.paint||!m.geometry.attributes.uv||!m.geometry.index)continue;
    if(!groups.has(m.material))groups.set(m.material,[]);
    groups.get(m.material).push(m);
  }
  for(const [material,parts] of groups){
    if(parts.length<2)continue;
    const values={position:[],normal:[],uv:[]};
    if(material.vertexColors)values.color=[];
    for(const part of parts){
      part.updateMatrix();
      const geo=part.geometry.toNonIndexed();
      geo.applyMatrix4(part.matrix);
      for(const name of Object.keys(values))values[name].push(...geo.attributes[name].array);
      part.removeFromParent();part.geometry.dispose();geo.dispose();
    }
    const merged=new T.BufferGeometry();
    for(const [name,array] of Object.entries(values))merged.setAttribute(name,new T.Float32BufferAttribute(array,name==='uv'?2:3));
    parent.add(new T.Mesh(merged,material));
  }
}
