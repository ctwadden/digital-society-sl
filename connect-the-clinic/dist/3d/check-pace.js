// Opt-in local measurement. This fires DOM activations, not human timings.
// Keep the same cadence and incident text when comparing builds.
import {createRoom} from './room.js';
import {arrive,deriveApprenticeship,dispatchApprenticeship,runTest} from './actions.js';
const frame=document.querySelector('iframe'),log=document.querySelector('pre');
let errors=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const note='I fixed the loose uplink. Ana can work and visitors cannot open bookings.';
const write=line=>{log.textContent+='\n'+line;};
function issue(text){errors++;write('ERROR '+text);}
async function visit(n,width){
  frame.width=width;
  frame.style.transform='scale('+Math.min(1,innerWidth/width,(innerHeight-165)/768)+')';
  await new Promise(resolve=>{
    frame.onload=resolve;
    frame.src='./front-desk.html?visit='+n+'&preview';
  });
  const win=frame.contentWindow,doc=win.document;
  const get=(s,i=0)=>doc.querySelectorAll(s)[i];
  const host=get('#canvas-host');
  const original=win.console.error;
  win.console.error=(...args)=>{issue(args.join(' '));original.apply(win.console,args);};
  win.addEventListener('error',e=>issue(e.message));
  win.addEventListener('unhandledrejection',e=>issue(e.reason));
  const until=performance.now()+15000;
  while(!host.dataset.firstRenderMs&&performance.now()<until)await wait(30);
  if(!host.dataset.firstRenderMs)throw Error('No WebGL frame for visit '+n);
  let clicks=0,keys=0;
  async function click(s,i=0){
    await wait(200);
    const deadline=performance.now()+3000;
    while(!get(s,i)?.getClientRects().length&&performance.now()<deadline)await wait(16);
    const b=get(s,i);
    if(!b||b.disabled||b.closest('[hidden]'))throw Error('Unavailable '+s+' '+i);
    b.scrollIntoView({block:'nearest'});b.focus();b.click();clicks++;
  }
  async function type(s,value){
    const field=get(s);
    field.focus();field.select();
    for(const k of value){
      await wait(50);keys++;
      field.dispatchEvent(new win.KeyboardEvent('keydown',{key:k,bubbles:true}));
      field.setRangeText(k,field.selectionStart,field.selectionEnd,'end');
      field.dispatchEvent(new win.Event('input',{bubbles:true}));
      field.dispatchEvent(new win.KeyboardEvent('keyup',{key:k,bubbles:true}));
    }
  }
  const focus=k=>click('[data-focus="'+k+'"]'),control=k=>click('[data-control="'+k+'"]');
  const power=async i=>{
    const b=get('[data-focus^="power-"]',i);
    if(b.textContent==='Plug in power')await click('[data-focus^="power-"]',i);
    else{
      await click('[data-tool="power"]');
      await click('#socket-tray [data-focus$=".power"]',i);
    }
  };
  const connect=async(a,b)=>{
    await click('[data-tool="ethernet"]');
    await click('#socket-tray button:not([data-focus$=".power"])',a);
    await click('#socket-tray button:not([data-focus$=".power"])',b);
  };
  const start=performance.now();
  if(!get('#looks').hidden)await click('[data-look="1"]');
  if(!get('#device-panel').open)await click('#device-panel summary');
  if(n===1){
    for(let i=0;i<3;i++){
      await click('.install-now');
    }
    await power(0);await power(1);await power(2);
    await connect(0,1);await connect(5,2);
    await click('#retest');
  }else if(n===2){
    await focus('network-card');await click('#close-card');
    await click('[data-focus^="inspect-"]');
    await click('[data-control="Address"]');await type('[data-control="Address"]','10.12.1.25');
    await control('apply');await click('#retest');
    await power(3);await connect(6,3);
    await focus('join-wifi');await click('#retest');await focus('move-B');await focus('test-nurse');
  }else{
    await click('#manager');await click('#close-card');
    await focus('test-nurse');await connect(6,3);await click('#retest');
    await click('#access-settings');await control('policy-policy.roles-separated');
    await click('#retest');await control('incident');
    await type('#note-text',note);await click('#note-submit');
  }
  const elapsed=(performance.now()-start)/1000;
  if(get('#complete').hidden)throw Error('Visit '+n+' unfinished: '+get('#notice').textContent);
  write([width,n,clicks,keys,elapsed.toFixed(2)+'s',doc.querySelectorAll('#checks .met').length+' checks',
    'overflow '+(doc.documentElement.scrollWidth-width)].join(' · '));
}

// Hold each profile steady in a separate room so Auto cannot switch
// midway through a measurement. Read actual draw-to-draw RAF intervals.
async function graphics(){
  const host=document.createElement('div');
  host.style.cssText='position:relative;width:1056px;height:563px;overflow:hidden;transform-origin:0 0';
  host.style.transform='scale('+Math.min(1,innerWidth/1056)+')';
  frame.replaceWith(host);
  let setProfile,samples=null;
  const room=createRoom(host,{visit2:true,leadMode:true,hover(){},dragHint(){}},apply=>{
    setProfile=apply;
    return {sample(ms){if(samples&&ms>0)samples.push(ms);}};
  });
  const view=deriveApprenticeship(dispatchApprenticeship(arrive(3),runTest('reception')).state);
  room.update(view);
  const deadline=performance.now()+10000;
  while(!host.dataset.artReadyMs&&performance.now()<deadline)await wait(30);
  if(!host.dataset.artReadyMs||+host.dataset.artMissing)throw Error('Incomplete art');
  for(let level=0;level<4;level++){
    setProfile(level);
    room.animateTest(view.latestTest,false);
    await wait(330);
    samples=[];
    for(let j=0;j<2;j++){
      room.animateTest(view.latestTest,false);
      await wait(970);
    }
    const count=samples.length,mean=samples.reduce((a,b)=>a+b,0)/count;
    samples=null;
    if(count<2||document.hidden)throw Error('No usable animation sample');
    const {pixelRatio,shadowSize,triangles,drawCalls}=host.dataset;
    write('Level '+level+' · DPR '+pixelRatio+' · shadow '+shadowSize+' · '+mean.toFixed(2)+
      ' ms ('+count+' frames) · '+triangles+' triangles / '+drawCalls+' draws');
  }
}
try{
  if(!new URLSearchParams(location.search).has('graphics')){
    for(const width of [1366,1024])for(const n of [1,2,3])await visit(n,width);
  }
  await graphics();write(errors?'FAIL · '+errors+' browser errors':'PASS');
}catch(e){write(e.stack);}
