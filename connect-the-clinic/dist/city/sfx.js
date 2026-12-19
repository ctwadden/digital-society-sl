// Local preferences are optional. Web Audio starts only inside a real gesture.
const key='lanternline.sound.v1';
let context,muted=false;
try{muted=localStorage.getItem(key)==='off';}catch{}
const notes={
  click:[520],coin:[880,1318],pass:[523,659,784],fail:[147,110],rank:[523,659,784,1047]
};
export function sound(name){
  if(!context||muted)return;
  const duration=name==='click'?.045:name==='coin'?.11:.17;
  notes[name].forEach((frequency,i)=>{
    const osc=context.createOscillator(),gain=context.createGain();
    const t=context.currentTime+i*duration*.7;
    osc.type=name==='fail'?'triangle':'sine';
    osc.frequency.value=frequency;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(name==='click'?.018:.035,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain).connect(context.destination);
    osc.start(t);osc.stop(t+duration);
  });
}
export function bindSound(button){
  function label(){
    button.setAttribute('aria-pressed',String(!muted));
    button.title=muted?'Turn sound on':'Mute sound';
    button.setAttribute('aria-label',button.title);
    button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z '+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>';
  }
  function start(e){
    if(!e.isTrusted || muted || !window.AudioContext)return;
    try{
      context??=new AudioContext();
      if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{}
  }
  label();
  button.onclick=e=>{
    muted=!muted;
    try{localStorage.setItem(key,muted?'off':'on');}catch{}
    label();start(e);sound('click');
  };
  addEventListener('pageshow',()=>{try{muted=localStorage.getItem(key)==='off';label();}catch{}});
  addEventListener('keydown',start,true);
  addEventListener('pointerdown',start,true);
  addEventListener('click',e=>{
    start(e);
    const choice=e.target.closest('button,a,input,summary');
    if(choice && choice!==button)sound('click');
  },true);
  addEventListener('change',e=>{if(e.target.matches('select'))sound('click');});
}
