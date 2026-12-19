// A single static kit scene, loaded only in My career. The illustrated harbour
// stays in place when WebGL is unavailable. No animation loop or live canvas.
let photo;
export async function showCrew(host) {
  if (!host) return;
  if (!photo) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2',{antialias:true});
    if (!context) return;
    await import('../connect-the-clinic/dist/3d/vendor/three.min.js');
    await import('../shared/kit/kit3d.js');
    const T = globalThis.THREE, kit = globalThis.JK3D;
    const renderer = kit.setup(new T.WebGLRenderer({canvas,context}),{maxRatio:1,shadows:false});
    renderer.setSize(720,348);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-3.35,3.35,1.62,-1.62,.1,60);
    camera.position.set(0,3.5,11);
    camera.lookAt(0,1,0);
    kit.backdrop(scene,'sea');
    kit.lights(scene,{span:7});
    scene.add(kit.ground(3.3));
    const pines = kit.batch();
    for (const x of [-2.5,-1.7,1.7,2.5]) kit.tree(pines,x,-1.1,Math.abs(x)*.52);
    scene.add(pines.mesh());
    ['techCurls','mags','ruiz'].forEach((look,i)=>{
      const figure = kit.figure(look,i===2 ? {jacket:kit.palette.plum,plain:true} : {});
      figure.position.set((i-1)*1.12,0,i===1?.65:.28);
      figure.rotation.y = (1-i)*.21;
      scene.add(figure);
    });
    renderer.render(scene,camera);
    photo = document.createElement('canvas');
    photo.width = canvas.width;
    photo.height = canvas.height;
    photo.setAttribute('role','img');
    photo.setAttribute('aria-label','The technician, Mags and Ms. Ruiz in Bellwater');
    photo.getContext('2d').drawImage(canvas,0,0);
    renderer.dispose();
    renderer.forceContextLoss();
  }
  host.replaceChildren(photo);
}
