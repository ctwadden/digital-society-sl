// These preferences affect presentation only. Never use them as visit evidence.
export const lookKey='lanternline.look.v1'; // 0 Curls, 1 Crop, 2 Bun (people.js)
export const soundKey='lanternline.sound.v1';
export const seenKey='lanternline.3d.seen.v1';
const powerKey='lanternline.3d.manual-power.v1';
export function preferences(number,city,preview=false,store=name=>globalThis[name]){
  const local='localStorage',tab='sessionStorage',completed='lanternline.3d.completed.visit'+number+'.v1';
  function read(key,area=local){
    try{return preview?null:store(area).getItem(key);}catch{return null;}
  }
  function write(key,value,area=local){
    try{if(!preview)store(area).setItem(key,String(value));}catch{/* Session UI still works. */}
  }
  const look=read(lookKey);
  let powered=read(powerKey,tab)==='1';
  return {
    look:['0','1','2'].includes(look)?Number(look):null,
    skip:read(completed)==='1'||(city&&read(seenKey)!=null),
    sound:read(soundKey)!=='off',
    seen:()=>write(seenKey,1),complete:()=>write(completed,1),
    chooseLook:index=>write(lookKey,index),setSound:on=>write(soundKey,on?'on':'off'),
    get quickPower(){return powered;},
    manualPower(){powered=true;write(powerKey,1,tab);}
  };
}

export const recap=[
  '', 'Restore Theo’s bookings and test the route.',
  'Check the desk settings and test Ana’s tablet in both rooms.',
  'Record the fault first, retest the repair and explain who has access.'
];

export function retestSource(view,action){
  if(action.action?.type==='SET_PERMISSIONS')return 'access';
  if(action.action?.type==='SET_STATIC_ADDRESS')
    return view.devices.find(d=>d.id===action.action.deviceId)?.roleId==='role.nurse'?'nurse':'reception';
  if(['ASSOCIATE_WIFI','MOVE_NURSE'].includes(action.action?.type))return 'nurse';
  if(view.lastRun.length>1)return 'access';
  if(view.visit.id==='visit.3')return 'nurse';
  return view.latestTest?.testId||'reception';
}

export function pointerFor(test){
  if(test.code.startsWith('ADDRESS_'))return 'Compare the address and mask with the network card.';
  switch(test.code){
    case 'DEVICE_MISSING':return 'Check which station still needs equipment.';
    case 'DEVICE_OFF':case 'AP_OFF':case 'SWITCH_OFF':return 'Check the power light at the stop.';
    case 'PORT_DISCONNECTED':return 'Where does the route stop? Inspect the next cable.';
    case 'ACCESS_DENIED':case 'SERVICE_AVAILABLE':return 'Compare this role’s access with the clinic’s request.';
    case 'WIFI_NOT_ASSOCIATED':return 'Check which network the tablet has joined.';
    default:return 'Read the tester’s message and inspect that part of the route.';
  }
}

// One audio context for the page. Only a trusted user gesture can create it.
export function createSounds(enabled){
  let audio,output;
  function unlock(event){
    if(!event.isTrusted||!enabled||!globalThis.AudioContext)return;
    try{
      if(!audio){
        audio=new AudioContext();output=audio.createGain();output.connect(audio.destination);
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{/* Audio is optional on managed devices. */}
  }
  function play(kind){
    if(!enabled||!output)return;
    const tones={click:[560],plug:[390,630],pass:[523,659,784],fail:[294,196]};
    const length=kind==='click'?.034:kind==='plug'?.06:.105;
    try{
      tones[kind].forEach((hz,i)=>{
        const wave=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+i*length*.83;
        wave.frequency.value=hz;wave.type=kind==='plug'?'triangle':'sine';
        gain.gain.setValueAtTime(0,at);
        gain.gain.linearRampToValueAtTime(kind==='click'?.025:.048,at+.006);
        gain.gain.exponentialRampToValueAtTime(.0001,at+length);
        wave.connect(gain);gain.connect(output);wave.start(at);wave.stop(at+length);
      });
    }catch{/* Text and visual feedback remain available. */}
  }
  return {unlock,play,setEnabled(on){enabled=on;if(output)output.gain.value=on?1:0;}};
}
