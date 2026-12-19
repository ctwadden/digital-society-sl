// Only count intervals between active animation frames. Idle time, focus loss
// and hidden tabs are not samples. Auto only steps down, once per full second.
const key='lanternline.graphics.v1';
const modes=['Auto','Fast','Pretty'];
export function graphicsMode(){
  try {const m=localStorage.getItem(key);if(modes.includes(m))return m;} catch {}
  return 'Auto';
}
export function frameMeter(level,auto,onWindow){
  let last=null,ms=0,n=0;
  return {
    pause(){last=null;},
    tick(now){
      if(last!==null && now>last){
        ms+=now-last;n++;
        if(ms>=1000){
          const average=ms/n, previous=level;
          if(auto && average>22 && level<2)level++;
          onWindow(previous,average,level);
          ms=n=0;
        }
      }
      last=now;
    }
  };
}
export function graphics(renderer,host,redraw){
  let meter;
  function apply(level){
    const ratio=level===0?Math.min(devicePixelRatio,1.75):1;
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    renderer.shadowMap.enabled=level!==2;
    renderer.shadowMap.needsUpdate=true;
    host.dataset.level=level;
    host.dataset.ratio=ratio;
  }
  function set(mode,initial=false){
    let level=mode==='Fast'?2:0;
    try{
      // Carry a slow city ride into the job, even though it changes pages.
      if(initial && mode==='Auto')level=Number(sessionStorage.getItem(key))||0;
      else {localStorage.setItem(key,mode);sessionStorage.removeItem(key);}
    }catch{}
    if(![0,1,2].includes(level))level=0;
    apply(level);
    meter=frameMeter(level,mode==='Auto',(previous,average,next)=>{
      host.dataset['msLevel'+previous]=average.toFixed(2);
      if(previous===next)return;
      apply(next);
      try{sessionStorage.setItem(key,String(next));}catch{}
    });
    if(!initial)redraw();
  }
  set(graphicsMode(),true);
  const pause=()=>meter.pause();
  document.addEventListener('visibilitychange',pause);
  return {set,pause,tick(now){if(!document.hidden)meter.tick(now);}};
}
export function bindGraphics(select,scene){
  select.value=graphicsMode();
  select.onchange=()=>{
    if(scene)scene.graphics.set(select.value);
    else try{localStorage.setItem(key,select.value);sessionStorage.removeItem(key);}catch{}
  };
}
