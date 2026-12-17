// Local, opt-in browser probe. Drive a new copy of the real UI, never a
// learner's open game. No dependencies, engine edits, save access or network.
const frame=document.querySelector('iframe'),status=document.querySelector('pre');
const find=selector=>frame.contentDocument.querySelector(selector);
const click=selector=>{
  const target=find(selector);
  if(!target)throw Error('Missing control '+selector);
  target.click();
};
function resize(width=Number(frame.width)) {
  frame.width=width;
  const scale=Math.min(1,innerWidth/width,Math.max(.3,(innerHeight-175)/768));
  frame.style.transform='scale('+scale+')';
  frame.parentElement.style.height=768*scale+'px';
}
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const views=['Desk','Switch','Server','Screen','Settings','Tester','Room'];
const buttons=[];
for(const [i,label] of views.entries()){
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>display(i);buttons.push(b);document.querySelector('nav').append(b);
}
async function display(i) {
  if(find('.closeup:not([hidden])'))click('[data-control="back"]');
  if(i===5)click('[data-tool="tester"]');
  else if(i!==6){
    const d=i>2?0:i;
    frame.contentDocument.querySelectorAll('[data-focus^="closeup-"]')[d].click();
    if(i>2)click('[data-control="'+views[i]+'"]');
  }
  const c=find('#canvas-host'),deadline=performance.now()+5000;
  while(+c.dataset.artPending>0&&performance.now()<deadline)await paint();
  await paint();
  const {triangles,drawCalls,artPending,artMissing}=c.dataset;
  if(+artPending||+artMissing)throw Error('Art incomplete in '+views[i]+' · pending '+artPending+' · missing '+(artMissing||0));
  if(!triangles||!drawCalls)throw Error('No renderer counters for '+views[i]);
  if(+triangles>=60000||+drawCalls>=150)throw Error('Over budget in '+views[i]+': '+triangles+' / '+drawCalls);
  return views[i]+' '+triangles+' / '+drawCalls;
}
async function measure(){
  try{
    const rows=[];
    for(let i=0;i<views.length;i++)rows.push(await display(i));
    await display(6);
    const {firstRenderMs,artReadyMs}=find('#canvas-host').dataset;
    status.textContent=frame.width+' × 768 · triangles / calls · DPR '+devicePixelRatio+
      ' · first render '+firstRenderMs+' ms · first fully textured frame '+artReadyMs+' ms\n'+rows.join('   ');
  }catch(error){status.textContent=error.message;}
}
async function start(){
  if(!find('canvas'))throw Error('WebGL unavailable');
  if(!find('#reduce').checked)click('#reduce');
  click('#skip-look');
  find('#device-panel').open=true;
  for(let i=0;i<3;i++){
    click('[data-focus^="install-"]');click('#card .choice');
  }
  const controls=selector=>[...frame.contentDocument.querySelectorAll(selector)];
  for(const power of [0,1,2])controls('[data-focus^="power-"]')[power].click();
  for(const [a,b] of [[0,1],[5,2]]){
    click('[data-tool="ethernet"]');
    for(const i of [a,b])controls('[data-focus^="port-"]')[i].click();
  }
  click('[data-focus="test-bookings"]');
  if(find('#complete').hidden)throw Error('UI route did not restore bookings');
  if(find('#walk-hint').hidden)throw Error('Panel actions moved the apprentice');
  find('#device-panel').open=false;
  await measure();
}
document.querySelector('#run').onclick=measure;
document.querySelector('#wide').onclick=()=>{resize(1366);measure();};
document.querySelector('#narrow').onclick=()=>{resize(1024);measure();};
window.onresize=()=>resize();
resize();
if(frame.contentDocument.readyState==='complete'&&find('#room'))start().catch(e=>status.textContent=e.message);
else frame.addEventListener('load',()=>start().catch(e=>status.textContent=e.message),{once:true});
