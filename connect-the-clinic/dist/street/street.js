import {bindGraphics} from '../city/graphics.js';
import {bindSound,sound} from '../city/sfx.js';
import {readLook,rememberLook,streetLook} from '../city/look.js';
import {loadCareer} from '../city/career.js';
import {jobs} from '../city/work.js';
import {reportJob,cityReturnUrl} from '../city/job-result.js';
import {fresh,restart,cardsDone,saveKey,encode,decode,act,complete,tally,checks,options,prices,budgets,balance,
  routerMAC,printerMAC,ispStatus,noteReady} from './rules.js';
import {visits} from './jobs.js';
import {createScene} from './scene.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const id=Number(params.get('job')) in visits?Number(params.get('job')):4;
const city=params.get('from')==='city',job=jobs.find(j=>j.id===id),v=visits[id];
const key=saveKey(id),dialog=$('dialog'),body=$('body'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let s=fresh(id),raw=null,paused=false,room,opener,active;
const button=(action,label,cls='')=>`<button class="${cls}" data-action="${action}">${label}</button>`;
const money=n=>'$'+n;
const icons={
  bag:'M4 7h16v13H4z M9 7V4h6v3 M4 12h16 M10 11h4v3h-4z',
  phone:'M7 3H3q-1 16 16 18l2-5-5-2-2 2q-5-2-6-6l2-2z',
  test:'M2 12h5l3-8 4 16 3-8h5',back:'M21 12H3m7-7-7 7 7 7'
};
const icon=k=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="${icons[k]}"/></svg>`;

$('title').textContent='Job '+id+' · '+job.title;document.title=$('title').textContent+' | Lantern Line';
$('exit').innerHTML=icon('back')+(city?'City':'Games');
if(city)$('exit').href='../city/index.html';
bindSound($('sound'));
bindGraphics($('graphics'));
$('motion').checked=motion.matches;
motion.addEventListener('change',()=>{$('motion').checked=motion.matches;});
function warn(message){
  paused=true;$('warning').hidden=false;$('warning').textContent=message;
  $('saved').textContent='Saving paused';
  if(dialog.open)$('feedback').textContent=message;
}
try{raw=localStorage.getItem(key);s=decode(id,raw);}
catch{warn('Couldn’t read this job. The original was left untouched. Play without saving or restart this job to clear it.');}
// A city practice run has its own slot. Leave the paid installation and its
// verbatim studio note intact. Reload resumes an unfinished practice attempt.
let slot=key;
if(!paused){
  let paid=false;
  try{paid=!!loadCareer(localStorage).paid[id];}catch{}
  const practice=city && params.has('replay') && paid;
  if(practice){
    slot=key+'.practice';
    try{raw=localStorage.getItem(slot);s=decode(id,raw);}
    catch{warn('Couldn’t read this practice run. Restart to clear only this practice attempt.');}
  }
  const look=streetLook(readLook())??s.look;
  if(!paused && ((practice && complete(s)) || (!s.prediction && !s.step && (paid||raw===null)))){
    s=restart(s,look,paid);
  }
}
function changed(){warn('This job changed in another tab. Copy any open note, then reload. Saving is paused.');}
addEventListener('storage',e=>{if(e.key===slot||e.key===null)changed();});
function save(){
  if(paused)return;
  try{
    if(localStorage.getItem(slot)!==raw)return changed();
    const data=encode(s);localStorage.setItem(slot,data);raw=data;
    $('saved').textContent='Saved in this browser only';
  }catch{warn('Progress is in this tab only. Browser storage is unavailable. Keep the tab open.');}
}
function send(key,value){
  try{s=act(s,key,value);}
  catch(e){$('feedback').textContent=e.message;return false;}
  save();
  if(s.prediction && !$('game').hidden)refresh();
  return true;
}
function card(index){
  const [title,text,analogy,nodes]=v.cards[index];
  const compare=nodes.length===2 || (id===5 && index===1);
  return `<article class="lesson"><h2 tabindex="-1">${title}</h2><p>${text}</p>
    <div class="diagram ${compare?'compare':''}">${nodes.map(n=>'<span>'+n+'</span>').join(compare?'':'<b>→</b>')}</div>
    <p class="analogy">${analogy}</p></article>`;
}
function briefing(){
  const brief=$('brief'),i=s.step-1;
  if(s.prediction){
    brief.hidden=true;$('game').hidden=false;
    $('place').textContent=v.place;
    $('mags').innerHTML=icon('phone')+'Ask Mags';
    $('stops').innerHTML=v.points.map(([point,name,detail],i)=>
      button(point,`<b>${i+1}</b><span>${name}<small>${detail}</small></span><i>›</i>`,'stop')).join('');
    document.querySelectorAll('.stop').forEach((b,i)=>b.setAttribute('aria-keyshortcuts',String(i+1)));
    refresh();
    try{room=createScene($('scene'),s,v.points,open,()=>$('motion').checked);}
    catch{
      $('scene').innerHTML='<p class="fallback">3D unavailable. Every inspection, setting and test is available in the site panel.</p>';
      $('reset').hidden=$('walk').hidden=true;
    }
    bindGraphics($('graphics'),room);
    if(room)$('scene').focus({preventScroll:true});else $('goal').focus();
    return;
  }
  const ticket=i<0,question=i===v.cards.length;
  brief.innerHTML=`<section class="folio ${ticket?'ticket':''}">
    ${ticket?'<div class="cover" role="img" aria-label="A service van outside the Bell home, Corner café and Harbour Print Studio"></div>':''}
    <div class="sheet">
      <div class="row"><span class="kicker">${ticket?'Client ticket · 0'+id:question?'Your prediction':'Learn first · '+(i+1)+' of '+v.cards.length}</span>
      <span class="pay">${money(job.pay)} base pay</span></div>
      ${ticket?`<h2 tabindex="-1">${v.place}</h2><p class="quote">“${v.message}”</p><strong>— ${v.sender}</strong>
        <div class="facts"><div><small>Parts budget</small><b>${money(budgets[id])}</b></div><div><small>Deadline · untimed</small><b>${v.deadline}</b></div></div>
        <fieldset><legend>Choose your technician</legend>${['Curls','Bun','Crop'].map((name,k)=>`<label><input name="look" type="radio" value="${k}" ${s.look===k?'checked':''}><span class="avatar a${k}"></span>${name}</label>`).join('')}</fieldset>
        ${button('step','Learn first →','primary')}`:
        question?`<h2 tabindex="-1">${v.question}</h2><p>Choose what you expect to happen. Compare it with your test at the end.</p>
        <div class="choices">${button('yes','Yes · Go on site','primary')}${button('no','No · Go on site','primary')}</div>`:
        card(i)+button('step',i===v.cards.length-1?'Make a prediction →':'Next card →','primary')}
      ${ticket?'':button('review',question?'Review cards (optional)':'Review field guide','plain')}
    </div></section>`;
  brief.querySelector('h2').focus({preventScroll:true});
}
$('brief').onchange=e=>{if(e.target.name==='look'&&send('look',Number(e.target.value)))rememberLook(streetLook(s.look));};
function refresh(){
  const proof=tally(s),done=complete(s);
  $('goal').textContent=done?'Job checks met':!s.observedBeforeFix?'Find the fault':s.tested?
    proof.checksMet+' of '+proof.checksTotal+' checks met':'Test your changes';
  $('tip').textContent=done?'Review your prediction and finish the call.':!s.observedBeforeFix?
    'Run a test before changing anything. Use the numbered stops here or in the room.':
    s.tested?'Inspect the failed checks. Choose a stop to make a repair.':'The previous result is out of date. Retest to prove what changed.';
  $('bag').innerHTML=icon('bag')+'Tool bag · '+money(balance(s));
  $('tester').innerHTML=icon('test')+(s.tested?'Tester · View results':'Open tester')+' <kbd>T</kbd>';
  $('finish').hidden=!done;
  if(!paused)$('saved').textContent='Saved in this browser only';
  $('live').textContent=$('goal').textContent+'. '+$('tip').textContent;
  room?.update(s);
}
function show(kind,category,heading,content){
  room?.stop();
  if(!dialog.open)opener=document.activeElement;
  active=kind;
  $('category').textContent=category;$('heading').textContent=heading;
  body.innerHTML=content;$('feedback').textContent=paused?$('warning').textContent:'';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;$('heading').focus({preventScroll:true});
}
$('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
  if(opener?.isConnected)opener.focus({preventScroll:true});
  else if(!$('game').hidden)$('goal').focus();
});
$('restart').onclick=()=>show('restart','This browser','Restart Job '+id+'?',
  '<p>Clear the prediction, tests, settings and any job note for this job only. City pay and other jobs stay in place.</p><div class="choices">'+
  button('cancel','Keep progress')+button('erase','Restart this job','danger')+'</div>');
$('reset').onclick=()=>room?.reset();
$('mags').onclick=()=>open('mags');
$('tester').onclick=()=>open('test');
$('finish').onclick=()=>open('finish');
$('bag').onclick=()=>open('bag');
$('review').onclick=()=>open('review');
document.addEventListener('keydown',e=>{
  const switching=dialog.open && (active==='test'||v.points.some(([id])=>id===active));
  if($('game').hidden||(dialog.open&&!switching)||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||
    e.target.closest('input,textarea,select,[contenteditable]'))return;
  const stop=e.key.toLowerCase()==='t'?$('tester'):/^[1-4]$/.test(e.key)?$('stops').children[Number(e.key)-1]:null;
  if(stop){
    e.preventDefault();
    if(switching)open(stop===$('tester')?'test':stop.dataset.action);
    else {stop.focus({preventScroll:true});stop.click();}
  }
});
const cta=(a,b)=>button(a,b,'primary');
function select(field,title,labels=options[id][field]){
  return `<label class="setting">${title}<select data-setting="${field}">${options[id][field].map((val,i)=>
    `<option value="${val}" ${s.config[field]===val?'selected':''}>${labels[i]}</option>`).join('')}</select></label>`;
}
function choose(field,value,title,cls=''){
  return `<button class="${cls}" data-set="${field}" data-value="${value}" aria-pressed="${s.config[field]===value}">${title}</button>`;
}
function sticker(label,mac) {
  return `<div class="label"><span class="kicker">${label}</span><strong>${mac}</strong><div class="barcode"></div></div>`;
}
function inspect(action){
  const c=s.config;
  switch(action){
    case 'ports':return ['Hall equipment',`
      <p>The old modem powers up. Its Ethernet lead can be reused. Inspect both ends below.</p>
      ${select('line','Wall socket · street line',['To modem','Straight to router','Disconnected'])}
      ${c.line==='direct'?'<p class="message">The wall line bypasses the modem. Reconnect the modem to use its Ethernet lead.</p>':`<div class="device"><span class="kicker">Router · back panel</span>
        <div class="ports">${choose('port','LAN','LAN 1','lan')}<span>LAN 2</span><span>LAN 3</span>${choose('port','WAN','WAN / Internet','wan')}</div>
        <p>Modem lead · ${c.port==='out'?'unplugged':'plugged into '+c.port}</p>
      </div>
      <div class="choices">${choose('port','out','Unplug lead')}${button('isp','Read sticker & call ISP')}</div>`}`];
    case 'isp':return ['Router sticker & ISP call',`
      ${sticker('Router · WAN MAC address',routerMAC)}
      <p class="message">ISP line card · ${ispStatus(c)}</p>
      <p>The provider accepts one registered router on this line. Which address should they register?</p>
      <div class="macs">${options[4].register.map(mac=>choose('register',mac,mac)).join('')}</div>
      <p>${c.register?(c.register===routerMAC?'Registration matches the sticker.':'Registration refused. That MAC does not match the router.'):'No registration yet.'}</p>`];
    case 'staff':return ['Staff Wi-Fi',`<p>Rosa’s back-office PC and till use the staff LAN. The access point supports all four modes. WEP is broken.</p>
      ${select('security','Staff security')}${select('staffKey','Staff passphrase · sample choices')}
      <p>Open mode ignores the passphrase. Until you set a key the access point stays open. Staff devices use the selected settings.</p>`];
    case 'till':return ['Till & card terminal',`<p class="message">Card terminal · saved till address <strong>192.168.8.20</strong></p>
      <p>The till starts at .20. In this restart test its DHCP lease expires and it gets .31. The static option keeps .20 outside the new lease pool.</p>
      ${select('till','Till address',['DHCP · automatic','Fixed (static) · 192.168.8.20'])}`];
    case 'guest':return ['Guest phones',`<p>Give customers their own Wi-Fi name and password. A password turns on WPA2 for this guest network.</p>
      ${select('guest','Guest network name')}${select('guestKey','Guest password · sample choices')}
      ${select('isolated','Isolate guests from staff LAN?')}${select('phones','Customer addresses',['DHCP · one lease per phone','Fixed · same address on both phones'])}`];
    case 'files':return ['File shelf',`<p>Priya currently shares a folder from her laptop. A NAS stays here and serves both computers even when she leaves.</p>
      <div class="choices">${choose('sharing','p2p','Keep P2P · free')}${s.parts.includes('nas')?choose('sharing','server','Connect NAS to LAN & move files'):button('bag','Tool bag · NAS $150')}</div>
      ${c.sharing?`<label class="note">Job note · Why choose ${c.sharing==='server'?'client–server':'P2P'}?
      <textarea rows="3" maxlength="600" id="note" placeholder="Write one sentence in your own words."></textarea></label>
      <small>At least four words. This stays in this browser. Leave out personal details. Switching plans clears this reason.</small>
      <p id="note-status">${noteReady(c)?'Reason recorded.':'A reason is needed for either plan.'}</p>`:''}`];
    case 'pair':return ['Bluetooth drawing tablet',`<p>Priya needs a pen stroke to appear on her laptop. Choose which nearby device to pair with the tablet.</p>
      ${select('pair','Bluetooth PAN',['Not paired','Jo’s PC','Priya’s laptop'])}`];
    case 'print':return ['Printer reservation',`${sticker('Printer · LAN MAC address',printerMAC)}
      <p>Both print queues use 192.168.6.40. Reserve .40 for one MAC address so DHCP gives that device the same lease again.</p>
      ${select('reserve','Router · reserve .40 for',['No reservation · DHCP',...options[6].reserve.slice(1)])}`];
    case 'protocol':return ['Both computers',`<p>Priya has a Mac. Jo has a Windows PC. Choose how both desks will open files and send print jobs.</p>
      ${select('protocol','Sharing and printing',['Vendor app · Mac only','Shared standards · SMB and IPP','Existing SMB folders · print setup pending'])}`];
  }
}
function showTester(){
  const data=tally(s),done=complete(s);
  const rows=s.tested?checks(s):[];
  const route=rows[0]?.route;
  show('test','Tester · '+v.place,s.tested?`${data.checksMet} of ${data.checksTotal} checks met`:v.test,`
    ${s.tested?'':`<p>${v.intro}</p><p class="message">${s.observedBeforeFix?'Settings changed. Run a new check.':'First check · Find out what fails before you fix anything.'}</p>`}
    ${route?`<div class="route">${route.map((name,i)=>`<span class="${rows[0].stop===i?'break':''}">${rows[0].stop===i?'✕ ':''}${i?name:'Laptop / Console'}</span>`).join('<b>→</b>')}</div>`:''}
    ${rows.length?`<table><thead><tr><th>Test</th><th>Result</th><th>Check</th></tr></thead><tbody>
      ${rows.map(r=>`<tr><td><b>${r.title}</b><small>${r.detail}</small></td><td>${r.actual}</td>
        <td class="${r.pass?'pass':'fail'}">${r.pass?'✓ Pass':'✕ Fail'}${r.waived?'<small>Accepted limit</small>':''}</td></tr>`).join('')}
      </tbody></table>`:''}
    ${rows.some(r=>r.waived)?'<p>The P2P away test failed as expected. Your note accepts that limit. It is excluded from the required checks.</p>':''}
    <div class="choices">${s.tested?cta(done?'finish':'cancel',done?'Finish job →':'Back to site'):''}
    ${button('run',v.test,s.tested?'':'primary')}</div>`);
}
function open(action){
  if(action==='review')return show('review','Field guide',v.place,v.cards.map((_,i)=>card(i)).join(''));
  if(action==='test')return showTester();
  if(action==='mags'){
    if(!s.hint)send('hint');
    return show('mags','On call · free help','Mags at the van',
      v.hints.slice(0,s.hint).map((hint,i)=>`<p class="message"><b>${['Nudge','Where to look','What to do'][i]}</b><br>${hint}</p>`).join('')+
      (s.hint<3?cta('hint','Next hint'):''));
  }
  if(action==='bag'){
    const stock=id===4?['cable','modem']:id===6?['nas']:[];
    const labels={cable:'Ethernet cable',modem:'Spare modem',nas:'File server (NAS)'};
    return show('bag','Parts budget · '+money(balance(s))+' left','Tool bag',
      `<p>${id===4?'Cable tester and the existing modem lead are ready. Spare parts are optional.':id===5?'Wi-Fi analyser ready. Rosa wants to use her existing equipment. No purchases needed.':'Wi-Fi analyser and Bluetooth settings ready. Connect a purchased NAS at the file shelf.'}</p>
      ${stock.map(k=>`<div class="stock"><strong>${labels[k]}</strong>${button('buy-'+k,'Buy · $'+prices[k])}</div>`).join('')}
      <p>${s.parts.length?'Bought · '+s.parts.map(p=>labels[p]).join(', '):'No parts bought.'}</p>
      <small>Each part bought counts as $10 on your city payslip. Client parts budgets are separate.</small>
      <div class="choices">${cta('test','Open tester')}${id===6?button('files','File shelf'):''}</div>`);
  }
  if(action==='finish' && complete(s)){
    const away=id!==6?'':s.config.sharing==='server'?' Jo could still open files on the NAS while Priya was away.':' You kept P2P. Jo must wait for Priya to bring the laptop back.';
    return show('finish','Job '+id+' · '+v.place,'Work complete',`
      <p>${v.fixed}</p><div class="message"><b>${v.question}</b>
      <p>You predicted “${s.prediction}”.</p>${v.outcome}${away}</div>
      <div class="choices">${city?cta('collect','Collect your pay in the city'):
        (id<6?'<a class="primary" href="./index.html?job='+(id+1)+'">Next job →</a>':'')+'<a href="../../../games/index.html">Back to the Games page</a>'}</div>`);
  }
  if(action==='isp' && !s.config.sticker)send('sticker');
  const [title,html]=inspect(action);
  show(action,'Inspect · '+v.place,title,`<fieldset ${s.observedBeforeFix?'':'disabled'}>${html}</fieldset>
    ${!s.observedBeforeFix?'<p>Run the first test to unlock repairs.</p>':''}
    <div class="choices inspect-actions">${cta('test','Open tester')}${button('cancel','Back to site')}</div>`);
  retestButton();
  if($('note')){
    $('note').value=s.config.note;
    $('note').oninput=e=>{
      send('note',e.target.value);retestButton();
      $('note-status').textContent=noteReady(s.config)?(paused?'Reason held in this tab only.':'Reason recorded.'):'Write at least four words.';
    };
  }
}
function retestButton(){
  const b=body.querySelector('.inspect-actions .primary');
  if(b && s.observedBeforeFix && !s.tested){
    b.dataset.action='run';b.textContent='Retest';
  }
}
function configure(field,value,el){
  if(field==='sharing' && value!==s.config.sharing && s.config.note &&
    !confirm('Switching plans clears the reason for your current choice. Switch plans?'))return;
  const offset=dialog.scrollTop;
  if(!send(field,value))return;
  if(el.tagName==='SELECT'){
    if(field==='line'){
      open('ports');
      body.querySelector('[data-setting="line"]').focus();
    }
    retestButton();
    $('feedback').textContent=paused?$('warning').textContent:'Setting applied. Retest when ready.';
  }else{
    const kind=active;open(kind);
    [...body.querySelectorAll('[data-set]')].find(b=>b.dataset.set===field && b.dataset.value===value)?.focus({preventScroll:true});
    dialog.scrollTop=offset;
  }
}
body.onchange=e=>{
  const el=e.target;
  if(el.dataset.setting)configure(el.dataset.setting,el.value,el);
};
document.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el)return;
  if(el.dataset.set)return configure(el.dataset.set,el.dataset.value,el);
  const a=el.dataset.action;
  if(!a)return;
  if(a==='step'){
    if(send('step')){if(s.step===1)rememberLook(streetLook(s.look));briefing();}
  }
  else if(a==='yes'||a==='no'){if(send('predict',a==='yes'?'Yes':'No'))briefing();}
  else if(a==='cancel')dialog.close();
  else if(a==='erase'){
    try{
      if(localStorage.getItem(slot)!==raw)return changed();
      if(cardsDone(s))localStorage.setItem(slot,encode(restart(s,streetLook(readLook())??s.look)));
      else localStorage.removeItem(slot);
      location.reload();
    }
    catch{$('feedback').textContent='Could not clear this job. Check browser storage.';}
  }else if(a==='run'){if(send('test')){sound(complete(s)?'pass':'fail');showTester();}}
  else if(a==='hint'){if(send('hint'))open('mags');}
  else if(a.startsWith('buy-')){if(send('buy',a.slice(4)))open('bag');}
  else if(a==='collect' && complete(s)){
    try{
      const completedAt=new Date().toISOString();
      if(!send('compare',completedAt))return;
      reportJob({...tally(s),completedAt});
      location.assign(cityReturnUrl());
    }catch{$('feedback').textContent='Your pay could not be saved on this browser. Keep this tab open and try again.';}
  }else open(a);
});
briefing();
