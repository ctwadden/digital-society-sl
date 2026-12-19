import {graphics} from '../../connect-the-clinic/dist/city/graphics.js'
import {people} from './catalogue.js'

// Orthographic overlay on the painted diorama. The same endpoints drive the
// fallback paths and the DOM buttons. Render only changes and short reveals.
export function makeRoutes(host){
  const T=globalThis.THREE, canvas=document.createElement('canvas')
  const context=T&&(canvas.getContext('webgl2',{alpha:true,antialias:true})||canvas.getContext('webgl',{alpha:true,antialias:true}))
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let renderer,quality,scene,camera,frame,active=[],lost=false
  if(context){
    renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
    host.append(canvas)
    scene=new T.Scene()
    camera=new T.OrthographicCamera(0,1,1,0,0.1,200)
    camera.position.z=100
    quality=graphics(renderer,host,()=>paint(false))
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;paint(false)})
    canvas.addEventListener('webglcontextrestored',()=>{lost=false;paint(false)})
  }
  function paint(animate){
    cancelAnimationFrame(frame)
    quality?.pause()
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    const routes=active.map(([person,mood])=>{
      const [,,,x,y]=people[person]
      return {a:[w*.50,h*.48],b:[w*(x/100+.50)/2+(x<50?-24:24),h*(y/100+.48)/2-38],c:[w*x/100,h*y/100],color:mood>0?'#76ffc8':mood<0?'#ff955f':'#ffdd7e'}
    })
    host.querySelector('svg')?.remove()
    if(!renderer||lost){
      host.insertAdjacentHTML('beforeend','<svg width="100%" height="100%">'+routes.map(r=>['#133e40',r.color].map((stroke,i)=>'<path fill="none" stroke="'+stroke+'" stroke-width="'+(i?4:8)+'" d="M'+r.a+' Q'+r.b+' '+r.c+'"/>').join('')).join('')+'</svg>')
      return
    }
    for(const obj of [...scene.children]){
      scene.remove(obj)
      obj.geometry.dispose()
      obj.material.dispose()
    }
    renderer.setSize(w,h,false)
    camera.right=w
    camera.top=h
    camera.updateProjectionMatrix()
    const point=([x,y])=>new T.Vector3(x,h-y,0)
    for(const r of routes){
      const curve=new T.QuadraticBezierCurve3(point(r.a),point(r.b),point(r.c))
      for(const [color,radius,z] of [['#103e40',4.3,0],[r.color,2.3,5]]){
        const tube=new T.Mesh(new T.TubeGeometry(curve,32,radius,6,false),new T.MeshBasicMaterial({color}))
        tube.position.z=z
        scene.add(tube)
      }
    }
    const start=performance.now()
    function draw(now){
      const t=animate&&!motion.matches&&!document.hidden&&routes.length?Math.min(1,Math.max(0,(now-start)/1100)):1
      if(t<1)quality.tick(now)
      for(const line of scene.children)line.geometry.setDrawRange(0,Math.ceil(t*32)*36)
      renderer.render(scene,camera)
      host.dataset.triangles=renderer.info.render.triangles
      host.dataset.calls=renderer.info.render.calls
      if(t<1)frame=requestAnimationFrame(draw)
      else quality.pause()
    }
    draw(start)
  }
  new ResizeObserver(()=>paint(false)).observe(host)
  return {show(rows,animate=true){
    active=Object.entries(rows).filter(([,r])=>r.rows.length).map(([p,r])=>[p,r.mood])
    paint(animate)
  }}
}
