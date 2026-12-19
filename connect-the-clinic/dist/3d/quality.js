// Count only intervals between consecutive animation frames. A long pause
// between two isolated renders says nothing about the cost of drawing.
export function createQuality(apply){
  let mode='auto',level=0,ms=0,frames=0;
  function reset(){ms=frames=0;}
  function change(next){
    reset();
    if(level!==next){level=next;apply(level);}
  }
  return {
    get level(){return level;},
    set(next){
      mode=next;
      change(next==='fast'?3:next==='pretty'?0:level);
    },
    sample(delta){
      if(!delta||delta<0){reset();return;}
      if(mode!=='auto'||level===3)return;
      ms+=delta;frames++;
      if(ms<1000)return;
      if(ms/frames>22)change(level+1);
      else reset();
    }
  };
}

export function graphicsProfile(level,dpr){
  return {ratio:level===0?Math.min(dpr,1.5):1,simple:level>=2,shadowSize:level===3?32:128};
}
