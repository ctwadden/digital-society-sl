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
const visit=new URLSearchParams(location.search).get('visit');
const third=visit==='3',second=visit==='2';
let arrival='';
const views=['Desk','Switch','Server','Screen','Settings','Tester','Room'];
if(second||third)views.push('Access point','Tablet');
if(third)views.push('Access settings','Access tests','Incident note');
const buttons=[];
for(const [i,label] of views.entries()){
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>display(i);buttons.push(b);document.querySelector('nav').append(b);
}
async function display(i) {
  if(find('#clipboard[open]'))click('#note-close');
  if(find('.closeup:not([hidden])'))click('[data-control="back"]');
  if(i===5)click('[data-tool="tester"]');
  else if(i>=9)click(['#access-settings','#access-tests','#incident'][i-9]);
  else if(i!==6){
    const d=i===7?3:i===8?4:i>2?0:i;
    frame.contentDocument.querySelectorAll('[data-focus^="closeup-"]')[d].click();
    if(i===3||i===4)click('[data-control="'+views[i]+'"]');
  }
  const c=find('#canvas-host'),deadline=performance.now()+5000;
  while(+c.dataset.artPending>0&&performance.now()<deadline)await paint();
  await paint();
  const {triangles,drawCalls,artPending,artMissing}=c.dataset;
  if(+artPending||+artMissing)throw Error('Art incomplete in '+views[i]+' · pending '+artPending+' · missing '+(artMissing||0));
  if(!triangles||!drawCalls)throw Error('No renderer counters for '+views[i]);
  if(+triangles>=60000||+drawCalls>=(second||third?90:150))throw Error('Over budget in '+views[i]+': '+triangles+' / '+drawCalls);
  return views[i]+' '+triangles+' / '+drawCalls;
}
async function measure(){
  try{
    const rows=arrival?[arrival]:[];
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
  if(second||third){
    const back=()=>click('[data-control="back"]');
    const control=key=>click('[data-control="'+key+'"]');
    const focus=key=>click('[data-focus="'+key+'"]');
    const open=i=>frame.contentDocument.querySelectorAll('[data-focus^="closeup-"]')[i].click();
    if(third){
      arrival='Arrival ('+frame.width+' px) '+(await display(6)).slice(5);
      click('#manager');
      if(!find('#card-body').textContent.includes('leave it all open'))throw Error('Manager missing');
      click('#close-card');
      open(4);control('tablet-test');
      if(!find('.tester-lcd pre').textContent.includes('Wireless access point'))throw Error('Missing AP stop');
      back();focus('tablet-settings');
      find('[data-control="Address"]').value='10.12.1.45';
      control('apply');control('tablet-test');
      if(!find('#mags').textContent.includes('missing cable'))throw Error('Missing retest feedback');
      back();open(3);control('inspect-ap');control('pick-ethernet');
      const plugAt=i=>frame.contentDocument.querySelectorAll('[data-control^="plug-"]')[i].click();
      plugAt(0);control('switch');plugAt(2);back();
      open(4);control('tablet-test');
      if(!find('.tester-lcd pre').textContent.includes('Workspace open'))throw Error('Tablet retest failed');
      control('access-tests');control('check-access-outsider-bookings');
      if(!find('.tester-lcd pre').textContent.includes('Fail · Opened'))throw Error('Missing access failure');
      back();click('#access-settings');control('policy-policy.roles-separated');
      control('access-tests');control('access-run');
      if(frame.contentDocument.querySelectorAll('.access-deck .passed').length!==6)throw Error('Access run incomplete');
      control('incident');
      find('#note-text').value='I reconnected the loose uplink. Ana has her workspace and visitors cannot open it.';
      click('#note-submit');
      if(find('#complete').hidden||frame.contentDocument.querySelectorAll('#finished-checks li').length!==5)
        throw Error('Visit 3 did not finish');
      find('#device-panel').open=false;
      await measure();return;
    }
    focus('network-card');
    if(!find('.network-card').textContent.includes('10.12.1.0/24'))throw Error('Card missing');
    click('#close-card');
    focus('settings');control('Run inspection');
    function apply(ip){
      find('[data-control="Address"]').value=ip;
      find('[data-control="Mask"]').value='255.255.255.0';
      control('apply');control('Test bookings');
    }
    apply('10.12.1.10');
    if(!find('.tester-lcd pre').textContent.includes('also active'))throw Error('Missing duplicate diagnosis');
    back();focus('settings');apply('10.12.1.25');back();
    open(3);
    const plug=(type,i)=>{control('pick-'+type);frame.contentDocument.querySelectorAll('[data-control^="plug-"]')[i].click();};
    plug('power',1);plug('ethernet',0);control('switch');plug('ethernet',2);back();
    open(4);control('join');control('tablet-test');back();
    open(4);control('go-B');open(4);control('tablet-test');back();
    if(find('#complete').hidden||frame.contentDocument.querySelectorAll('#finished-checks li').length!==8)
      throw Error('Visit 2 did not finish');
    if(find('#next-visit').hidden||find('#next-visit').textContent!=='Next: Visit 3')throw Error('Visit 3 link missing');
    find('#device-panel').open=false;
    await measure();return;
  }
  for(let i=0;i<3;i++){
    click('[data-focus^="install-"]');click('#card .choice');
  }
  const controls=selector=>[...frame.contentDocument.querySelectorAll(selector)];
  click('[data-tool="power"]');click('[data-focus^="powerport-"]');
  for(const power of [1,2])controls('[data-focus^="power-"]')[power].click();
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
frame.addEventListener('load',()=>start().catch(e=>status.textContent=e.message),{once:true});
frame.src='./front-desk.html?visit='+(visit||1)+'&preview';
