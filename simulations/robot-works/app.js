(() => {
  'use strict';
  const {parts,jobs,brief,outcomes,checks,optionNames,modes,roles,run,inspect,road,prompts,icon,course,done,workshop}=Works;
  const $=sel=>document.querySelector(sel),main=$('#main');
  const {badge,svg}=JKIcons;
  const esc=value=>String(value).replace(/[&<>"]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[k]));
  const btn=(act,text,kind='soft',disabled=false)=>`<button data-act="${act}" class="jk-btn jk-${kind}" ${disabled?'disabled':''}>${text}</button>`;
  const heading=(tag,title,extra='')=>`<div class="between heading"><div><div class="jk-kicker">${tag}</div><h1>${title}</h1></div>${extra}</div>`;
  const note=(text,kind='wait')=>`<div class="jk-fb ${kind}">${text}</div>`;
  const draft=(key,label,value,rows=3)=>`<label class="stack tight"><span class="jk-question">${label}</span><textarea rows="${rows}" data-field="${key}" maxlength="1600" spellcheck="false">${esc(value)}</textarea></label>`;
  const choice=(key,label,selected,disabled=false)=>`<button class="choice" data-act="${key}" aria-pressed="${selected}" ${disabled?'disabled':''}><span aria-hidden="true">${selected?'✓':''}</span>${label}</button>`;
  // Portrait paths and names follow the Journey characters.json manifest.
  const portrait=id=>id==='doucette'?'<span class="doucette" aria-hidden="true"></span>':`<img src="../../shared/kit/characters/${id}.webp" width="56" height="56" alt="">`;
  const coach=(text,id='mags',name='Mags')=>`<div class="speaker">${portrait(id)}<div><b>${name}</b><p>${text}</p></div></div>`;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let storage;
  try{storage=localStorage;}catch{/* Private browsing may block persistence. */}
  let {state:s,status}=Works.load(storage),conflict=false,timer=0,frame=0,playing=false,runResult=null;
  function statusText(){
    const problem=conflict?'Another tab changed this workshop. Copy this draft before reloading. Saving is paused.':
      status==='damaged'?'An unreadable draft is protected. Copy your work before restarting to replace it.':
      status==='unavailable'?'This browser could not save your work. Copy your answers before leaving.':'';
    $('#warning').innerHTML=problem?note(problem,'no'):'';
    $('#saved').textContent=(problem?'This tab only':status==='new'?'Saves in this browser':'Saved in this browser')+' · Nothing sent';
  }
  function save(){
    if(!conflict&&status!=='damaged')status=Works.save(storage,s)?'saved':'unavailable';
    statusText();
  }
  addEventListener('storage',e=>{if(e.key===Works.key||e.key===null){conflict=true;statusText();}});
  function top(){
    const sections=[['hub','Workshop','lab'],['incident','Incident','case'],['web','Web check','check'],['write','Notebook','write']];
    $('#bar').innerHTML=`<div class="brand">${icon(0)}<span>Bellwater <small>Robot Works</small></span></div>
      <nav aria-label="Workshop tools">${sections.map(([id,label,type])=>`<button data-act="go:${id}" ${(s.screen==='job'?'hub':s.screen)===id?'aria-current="page"':''}>${svg(type)}${label}</button>`).join('')}</nav>
      <button data-act="go:send" class="jk-btn jk-gold">${svg('show')}Review &amp; copy</button>`;
  }
  function hub(){
    const count=jobs.filter((_,i)=>done(s,i)).length;
    const dates=[['1960s','Factory arms repeat heavy lifts.'],['1990s','Rovers explore distant terrain.'],['2000s','Robot vacuums clean floors at home.'],['Today','Cobots and people share tasks.']];
    return heading('Robots 3.7  ·  Robotics lab','Harbour Robot Works',
      `<p class="motto">Build it, set it loose, decide who’s responsible.</p>`)+
      `<div class="hub grid">
        <div class="stack">
          <div class="jk-stage" id="workshop" role="img" aria-label="A Bellwater engineer beside a wheeled robot on a workbench, with a parts wall, packing arm and four job boards.">
            <div class="flat">${Works.fallback()}</div>
          </div>
          <div class="jk-card stack entry">
          ${coach('You’re our robotics engineer. Before you pick a job, tell me what counts as a robot.')}
          ${draft('before',Works.before,s.before,2)}
          <small>Keep personal details out. On a shared device, copy your work and restart when you finish.</small></div>
        </div>
        <section class="stack board">
          <div class="between"><h2>Job board</h2><span class="jk-chip">${count} of 4 checked</span></div>
          ${jobs.map((j,i)=>`<button class="job job${i}" data-act="open:${i}">
            <span class="tile">${icon(i,i===3?{...Works.starter(3),options:['face']}:undefined)}</span>
            <span class="stack tight"><span class="jk-kicker">${done(s,i)?'✓ Checked':s.jobs[i].phase?'Resume':'Job 0'+(i+1)} · ${j.type}</span><strong>${j.name}</strong><small>${['Will it stop in the fog?','Can a packer reach in safely?','Who gets caught on camera?','Can a smile replace a visit?'][i]}</small></span><span class="arrow">→</span></button>`).join('')}
          <div class="row shortcuts">${btn('go:incident',svg('case')+' Harbour Road','primary')}${btn('go:web',svg('check')+' Service call')}</div>
          <small>Two classes on the same device. Start with jobs 1–2, then try 3–4 and investigate the incident.</small>
        </section>
      </div>
      <section class="timeline"><h2>How robots changed</h2>${dates.map(([year,text])=>`<div><b>${year}</b>${text}</div>`).join('')}</section>`;
  }
  function job(){
    const i=s.job,j=s.jobs[i],b=j.build,info=jobs[i],p=j.phase,lesson=brief[i];
    const steps=['Predict','Build','Test','What happened?','Check'];
    const head=heading('Job 0'+(i+1)+' · '+info.type,info.name,`<ol class="steps">${steps.map((label,n)=>`<li ${n===p?'aria-current="step"':''}>${n+1} ${label}</li>`).join('')}</ol>`);
    if(p===0)return head+`<div class="grid split"><div class="stack">
      ${scene(i,b)}${i===3?coach(lesson[0],'doucette','Mrs. Doucette'):coach(lesson[0])}<p>${lesson[1]}</p></div>
      <section class="jk-panel stack"><div class="jk-kicker">Make a prediction</div><h2>${lesson[2]}</h2>
      ${lesson.slice(3,6).map((v,k)=>choice('predict:'+k,v,j.predict===k)).join('')}
      <div class="jk-ican">A robot is a programmable machine that can move or act in the physical world. Follow the loop. Sensors collect input, a processor runs instructions, and an actuator moves. The next reading starts the loop again.</div>
      <div class="between">${btn('go:hub','← Workshop')}${btn('phase:1','Build robot →','primary',j.predict<0)}</div></section></div>`;
    if(p===1)return head+builder(i,b);
    const r=run(i,j.last);
    if(p===2){runResult=r;return head+`<div id="playback" class="stack"></div>`;}
    if(p===3)return head+`<div class="grid split"><section class="stack">
      ${scene(i,b,r.log.at(-1),r.target)}<div class="jk-strip">You predicted <b>“${lesson[3+j.predict]}”</b><br><b>Did it hold?</b> ${j.predict===outcomes[i][0]?'Yes.':'No. Better answer: “'+lesson[3+outcomes[i][0]]+'”.'} ${outcomes[i][1]} ${outcomes[i][2](b)}</div>
      <h2>${r.result}</h2><p>${r.why}</p>${j.prior?`<details open><summary>Compare with the previous run</summary><p>${Works.buildRecord(i,j.prior)}</p><p>${Works.split(j.prior)}</p></details>`:''}
      ${logbook(r)}</section><section class="jk-panel stack"><div class="jk-kicker">What just happened?</div>
      ${r.effects?effects(r.effects):`<h2>Trace the last reading</h2>${cycle(r.log.at(-1),2,b)}`}
      <p>${lesson[6]}</p>${responsibility(b)}
      <div class="between">${btn('phase:1','Change build')}${btn('phase:4','Two questions →','primary')}</div>
      </section></div>`;
    return head+quiz(i*2,2)+`<div class="between">${btn('phase:3','← What happened?')}<div class="row">${btn('phase:1','Rebuild')}${btn('go:hub','Back to workshop →','primary',!done(s,i))}${i===3?btn('go:incident','Investigate →','gold',!done(s,i)):''}</div></div>`;
  }
  function scene(i,b,row,target){
    const label=[(b.options.includes('fog')?'Fog at dusk':'Clear at dusk')+' · 1 m per square',b.drive==='gentle'&&b.sensors.includes('force')?'Shared station':'Guarded station',
      'Wharf → lighthouse · yards in columns 2–4','Gullview · private room'][i];
    return `<figure><div class="course">${course(i,b,row,target)}</div><figcaption>${jobs[i].place} · ${label}</figcaption></figure>`;
  }
  function effects(items){
    return `<div class="effects">${items.map(([who,what])=>`<p><b>${who}</b>${what}</p>`).join('')}</div>`;
  }
  function responsibility(b){
    const {split}=modes[b.auto];
    return `<div class="stack tight share"><strong>Who answers for a mistake?</strong><div class="bar" aria-hidden="true">${split.map((v,n)=>`<span class="c${n}" style="width:${v}%"></span>`).join('')}</div>
      <div class="legend">${roles.map((role,n)=>`<span><i class="c${n}"></i>${role} <b>${split[n]}%</b></span>`).join('')}</div>
      <small>These numbers are made up. One possible split for debate. People still set the rules. This is no legal ruling.</small></div>`;
  }
  function autoPanel(b){
    const m=modes[b.auto];
    return `<div class="between"><b>${m.name}</b><small>Level ${b.auto+1} of 4</small></div><p>${m.help}</p>
      <div class="stats"><span>${m.pace}× pace</span><span>$${m.hour}/hour</span><span>${m.staff} staff on duty</span></div>${responsibility(b)}`;
  }
  const optionHints={fence:'Force a detour over the shore.',private:'Block saves outside the work area.',notice:'Share time and route in advance.',consent:'She agreed after a choice and an explanation.',visits:'Keep four weekly visits instead of two.',talk:'Needs a microphone.',fall:'Needs a camera and permission.'};
  function options(i,b){
    if(i===1)return '<div class="jk-strip">To share the line, fit both slow joints and a force stop. Otherwise a cage blocks access.</div>';
    return `<fieldset><legend>${['Test conditions','','Privacy controls','Features and care'][i]}</legend><div class="opts">${jobs[i].options.map(k=>`<label><input type="checkbox" data-option="${k}" ${b.options.includes(k)?'checked':''}><span>${optionNames[k]}${optionHints[k]?'<small>'+optionHints[k]+'</small>':''}</span></label>`).join('')}</div></fieldset>`;
  }
  function route(b){
    return `<fieldset class="route"><legend>Draw your flight path</legend><p>Pick one point in each column. The line turns before moving east. A geofence overrides your points.</p>
      ${['Shore','Houses','Gardens'].map((label,y)=>`<div><b>${label}</b>${b.route.map((sel,k)=>`<button aria-label="Column ${k+1}, ${label}" aria-pressed="${sel===y}" data-act="route:${k}:${y}" class="${Works.yard(k+1,y)?'yard':''}">${sel===y?'●':Works.yard(k+1,y)?'Yard':'·'}</button>`).join('')}</div>`).join('')}</fieldset>`;
  }
  function pick(b,key,ids,label){
    return `<fieldset><legend>${label}</legend><div class="parts">${ids.map(id=>{
      const p=parts[id],multi=key==='sensors',selected=multi?b.sensors.includes(id):b[key]===id;
      return `<label class="part"><input type="${multi?'checkbox':'radio'}" name="${key}" data-part="${id}" ${selected?'checked':''}>
        <span><b>${p.name}</b><small>$${p.cost} · ${p.weight} kg · ${p.power} W</small><small>${p.use}</small></span></label>`;
    }).join('')}</div></fieldset>`;
  }
  function resources(i,b){
    const {limits,issues}=inspect(i,b);
    return `<div class="limits">${limits.map(([key,n,cap,u])=>`<div class="${n>cap?'over':''}"><small>${key} ${u}</small><b>${n} / ${cap}</b><meter min="0" max="${cap}" value="${Math.min(n,cap)}">${n} of ${cap}</meter></div>`).join('')}</div>
      ${issues.length?note(issues.join(' '),'no'):''}
      <div class="between"><small>Illustrative workshop limits</small>${btn('test',svg('watch')+' Run test','primary',!!issues.length)}</div>`;
  }
  function builder(i,b){
    return `<div class="grid build">
      <div class="stack jk-card rack">
        <div class="between"><h2>Parts wall</h2>${btn('stock','Restore starter','small jk-soft')}</div>
        ${pick(b,'sensors',jobs[i].sensors,'Sensors · collect readings')}
        ${pick(b,'cpu',['basic','fast'],'Processor · runs the control program')}
        ${pick(b,'drive',jobs[i].drives,'Actuator · moves a physical part')}
        ${pick(b,'battery',['small','large'],'Battery · supplies power')}
      </div>
      <div class="stack controls">
        <div id="preview">${scene(i,b)}</div>
        <div class="jk-card stack" id="resources" aria-live="polite">${resources(i,b)}</div>
        ${i===2?route(b):''}${options(i,b)}
        <div class="jk-card stack tight"><label for="auto"><b>Autonomy</b> · how much the robot decides</label>
          <input id="auto" type="range" min="0" max="3" step="1" value="${b.auto}" aria-valuetext="${modes[b.auto].name}">
          <div id="allocation" class="stack tight" aria-live="polite">${autoPanel(b)}</div></div>
        <small>Simulated costs and staffing assume the same fleet. One person still maintains a fully autonomous fleet.</small>
      </div></div>`;
  }
  function quiz(start,n){
    return `<div class="grid quiz">${checks.slice(start,start+n).map(([q,choices,right,explain],k)=>{
      const a=s.answers[start+k];
      return `<section class="jk-card stack"><div class="jk-kicker">Check ${k+1} of ${n}</div><h2>${q}</h2>
        ${choices.map((v,j)=>choice('answer:'+(start+k)+':'+j,v,a===j,a!==-1)).join('')}
        ${a===-1?'':note((a===right?'Correct. ':'Look again. ')+explain,a===right?'ok':'no')}</section>`;
    }).join('')}</div>`;
  }

  const loopIcons=[
    'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
    'M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
    'M3 12H21M14 5L21 12L14 19M4 5H9M4 19H9'
  ];
  function cycle(row,stage,b){
    return `<div class="cycle">${['Sense','Think','Act'].map((name,n)=>`<div class="${stage===n?'live':''}">
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${loopIcons[n]}"/></svg></span>
      <div><b>${n+1}. ${name}${stage===n?' · now':''}</b><p>${stage<n?'Waiting…':[row.sense,(b.auto===0?'Operator · ':parts[b.cpu].name+' · ')+row.think,row.act][n]}</p></div></div>`).join('')}</div>`;
  }
  function logbook(r){
    return `<details><summary>Read the complete test log · ${r.log.length} cycle${r.log.length===1?'':'s'}</summary><ol class="trace">${r.log.map(row=>`<li><b>${row.sense}</b><p>${row.think} → ${row.act}</p></li>`).join('')}</ol></details>`;
  }
  function halt(){clearTimeout(timer);playing=false;}
  function playback(focus=''){
    const i=s.job,b=s.jobs[i].last,r=runResult,step=Math.floor(frame/3),stage=frame%3,row=r.log[step],end=frame===r.log.length*3-1;
    if(end)halt();
    const old=$('#playback button:focus')?.dataset.act;
    $('#playback').innerHTML=`<div class="grid split"><section class="stack">
      ${scene(i,b,stage===2?row:r.log[step-1],r.target)}
      <div class="between"><b>Cycle ${step+1} / ${r.log.length} · ${row.time} s</b><span class="jk-chip">${modes[b.auto].name} · ${modes[b.auto].pace}×</span></div>
      <div class="row">${btn('play',playing?'Pause':end?'Replay':'Play','primary')}${btn('back','← Step','soft',frame===0)}${btn('next','Step →','soft',end)}${btn('end','Show all','soft',end)}</div>
      <p class="small">${Works.names(b)} · $${r.info.cost} · ${r.info.weight} kg · ${r.info.power} W</p>
      </section><section class="jk-panel stack"><div class="jk-kicker">Live sensor log</div><h2>Sense → think → act</h2>
      ${cycle(row,stage,b)}
      ${end?note('<b>'+r.result+'</b>'):'<p class="small">The next reading reflects what just moved. Pause to trace one choice.</p>'}
      <div class="between">${btn('phase:1','← Build')}${btn('phase:3','What just happened? →','primary',!end)}</div>
      </section></div>${end?logbook(r):''}`;
    if(focus||old)($('#playback [data-act="'+(focus||old)+'"]:enabled')||$('#playback [data-act="play"]'))?.focus({preventScroll:true});
    if(playing)timer=setTimeout(()=>{frame++;playback();},Math.round((b.cpu==='fast'?530:680)*(b.drive==='tread'?1.3:b.drive==='lift'?.9:1)/modes[b.auto].pace));
  }
  function caseCards(){
    return `<div class="stack"><h2>This really happened</h2><div class="grid quiz">${Works.cases.map(([where,title,story,ask,links])=>`<article class="jk-card stack"><div class="jk-kicker">${where}</div>
      <h3>${title}</h3><p>${story}</p><b>${ask}</b><div>${links.map(([name,url])=>`<a data-verify="verified-2026-12-19" href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join(' ')}</div></article>`).join('')}</div></div>`;
  }
  function incident(){
    const c=s.incident,b=c.build,r=road(b,18,true);
    const newer=s.jobs[0].last&&(!c.mine||!Works.equal(b,s.jobs[0].last));
    return heading('Bellwater · Fictional incident','The Harbour Road incident',badge('case',true))+
      `<div class="grid split"><section class="stack">
      <p class="lead">A delivery robot stopped in the crosswalk. A cyclist swerved around it, fell and scraped a knee.</p>
      <div class="jk-card stack"><div class="between"><h2>Robot log</h2><span class="jk-chip">${c.mine?'Your Job 1 build':'Default courier'}</span></div>
      <p class="small">${Works.names(b)} · ${modes[b.auto].name}. This time fog rolls in. A new obstacle appears one metre ahead as the robot reaches square 3. A town timer also orders a stop if no obstacle signal arrives.</p>
      ${newer?btn('retrace','Use latest Job 1 test'):''}
      <b>Pick a reading that supports your decision.</b>
      ${r.log.map((v,n)=>choice('line:'+n,`<span><b>${n+1} · ${v.sense}</b><small>${v.think} → ${v.act}</small></span>`,c.line===n)).join('')}
      <small>The log cannot show what the cyclist saw. What other evidence would help?</small></div>
      </section><section class="jk-panel stack">
      <h2>Who should answer for the stop?</h2><p>Responsibility is a duty to act. Accountability means explaining a decision and helping put things right.</p>
      ${responsibility(b)}
      <fieldset><legend>Who should lead the response?</legend><div class="opts">${roles.map((role,k)=>choice('role:'+k,role,c.role===k)).join('')}</div></fieldset>
      ${draft('decision','Use a log entry. Why them, and what should change before the next trip?',c.decision,4)}
      ${btn('go:write','Open inquiry notebook →','primary',!decisionReady())}
      </section></div>${caseCards()}`;
  }
  function decisionReady(){
    const c=s.incident;
    return c&&c.role>=0&&c.line>=0&&c.decision.trim();
  }
  function web(){
    const w=s.web,k=w.step;
    const flow=[
      ['Phone','The client asks for an update.'],
      ['DNS','Find the server’s address.'],
      ['HTTPS','Send the request securely.'],
      ['Cloud API','Look up parcel HW-07.'],
      ['Response','Return the update to the app.']
    ];
    const tasks=[
      `<h2>Can you find the broken step?</h2><p>The phone app is a <b>client</b>. It asks for a tracking page. A <b>web server</b> is a program that answers those requests.</p>
        <p>First the phone asks the Domain Name System (DNS) to match a name to an IP address. That number tells it where to connect.</p>${btn('web:lookup','Trace the lookup →','primary')}`,
      `<h2>Where does the name stop matching?</h2><p>DNS found no address for the requested name. Compare these two spellings. Fix the company’s DNS record and retry.</p>
        <div class="jk-strip">Requested host <code>${Works.host}</code></div><label class="stack tight"><b>DNS record name</b><input data-field="record" maxlength="100" spellcheck="false" value="${esc(w.record)}"></label>
        <p>Points to <code>192.0.2.42</code></p>${w.attempts?note('Still no match. Check the letters before the first dot.','no'):''}${btn('web:retry','Save record and retry','primary')}`,
      `<h2>What does the padlock protect?</h2><p>DNS now returns <code>192.0.2.42</code>. HTTP is the set of rules used to ask for web content and return it. Plain HTTP leaves content readable on the way.</p>
        <p><b>HTTPS</b> checks the server’s identity and encrypts both messages in transit. The server still reads them. Network observers can see the IP address. A padlock cannot promise honest data or safe storage.</p>
        ${btn('web:https','Send HTTPS request →','primary')}`,
      `<h2>How does the server get the update?</h2><p>An API is an agreed way for programs to ask each other for data. This server asks a tracking service for one record.</p><code>GET /parcels/HW-07</code>
        <p>The cloud means using computing or storage on remote machines over a network. The service reads a cloud database, an organized store of parcel records.</p>${btn('web:api','Call the tracking API →','primary')}`,
      `<h2>One record came back</h2><code>{"parcel":"HW-07","status":"At the wharf"}</code><p>The API returns the record to the web server. It can now send an HTTPS response to the phone. A 200 status means the request succeeded.</p>${btn('web:response','Return the response →','primary')}`,
      `<h2>Tracking page loaded</h2>${note('200 OK · HW-07 is at the wharf.','ok')}<p>Fixing the DNS name let the phone reach the server. The database never went down.</p>
      <p>Try explaining why the name lookup comes before the encrypted request.</p>${btn('resetweb','Trace again')}`
    ];
    return heading('Service call','The app says “Server not found”',badge('check',true))+
      `<div class="grid split web"><section class="jk-card stack">
        <div class="phone"><span>Harbour tracking</span>${icon(0)}<b>${k===5?'At the wharf':k<2?'Server not found':'Loading HW-07…'}</b></div>
        <ol class="flow">${flow.map(([name,text],n)=>`<li class="${k>n?'passed':k===n?'current':''}"><span>${k>n?'✓':n+1}</span><b>${name}</b>${text}</li>`).join('')}</ol></section>
        <section class="jk-panel stack"><div class="jk-kicker">${k===5?'Request complete':'Step '+(k+1)+' of 5'} · Simulation</div>${tasks[k]}</section></div>
        ${k===5?quiz(8,4)+`<div class="between">${btn('go:hub','← Workshop')}${btn('go:send','Review answers →','primary',s.answers.slice(8).includes(-1))}</div>`:''}`;
  }
  function cues(i){
    return Works.checklist(i,s.writing[i],s.url).map(({met,label})=>`<span class="cue ${met?'met':''}">${met?'✓ ':'○ '}${label}</span>`).join('');
  }
  function reference(){
    const b=s.jobs[s.focus].last;
    if(!b)return '<p>Run a job to attach your own readings.</p>';
    const r=run(s.focus,b);
    return `<p>${Works.names(b)} · ${modes[b.auto].name}</p>${logbook(r)}`;
  }
  function writing(){
    return heading('Engineering notebook','From one test to a judgement',badge('write',true))+
      `<p>These prompts look for word clues. They can miss an idea or flag one by mistake. Use your own judgement.</p>
      ${decisionReady()?'':`<div class="between jk-strip">Trace the crosswalk stop before your final decision. ${btn('go:incident','Open incident')}</div>`}
      <div class="grid quiz">${prompts.map(([phase,title,ask],i)=>`<section class="jk-card stack">
        <div class="jk-kicker">${i+1} · ${phase}</div><h2>${title}</h2>
        ${i===0?`<label>My robot <select id="focus">${jobs.map((j,n)=>`<option value="${n}" ${s.focus===n?'selected':''}>${j.name}${s.jobs[n].last?'':' · untested'}</option>`).join('')}</select></label><div class="small" id="reference">${reference()}</div>`:''}
        ${i===1?`<label class="stack tight">News URL<input type="url" data-field="url" maxlength="1600" value="${esc(s.url)}" placeholder="Paste a full web address"></label>`:''}
        ${draft('write'+i,ask,s.writing[i],i<2?5:3)}<div class="cues" id="cues${i}">${cues(i)}</div>
      </section>`).join('')}</div>
      <div class="jk-card stack">${draft('after','After · '+Works.before,s.after,2)}<div class="between">${btn('go:incident','← Incident')}${btn('go:send','Review &amp; copy →','primary')}</div></div>`;
  }
  function send(){
    return heading('Review your record','Ready to share?',btn('go:write','Edit notebook'))+
      `<p>Only tested builds appear below. Check your first idea, your final judgement and any missing answers before copying.</p>
      ${Works.retested(s)?'':`<div class="jk-strip between"><div><b>Do this before you send your Form: one change and one retest</b><br>The last step is an exam question about a safety feature you added. Change one thing that affects safety, then run the test again.</div>${btn('retest','Change Job 1','primary')}</div>`}
      <div id="send"></div>${Works.retested(s)?'<div class="jkx-end"><div><b>Last step: one exam question</b><span>Submit your Google Form first. This takes about 10 minutes.</span></div><button type="button" data-exam="robot-works">Open the question</button></div>':''}<div class="row">${btn('go:hub','Edit first idea')}${btn('go:incident','Review incident')}${btn('go:web','Web check')}</div>`;
  }

  function render(restore='',autoplay=false){
    halt();workshop.leave();top();
    main.innerHTML=({hub,job,incident,web,write:writing,send})[s.screen]();
    if(s.screen==='hub')workshop.mount($('#workshop'));
    if(s.screen==='job'&&s.jobs[s.job].phase===2){
      frame=autoplay?0:runResult.log.length*3-1;
      playing=autoplay&&!reduced.matches;playback();
    }
    if(s.screen==='send'){
      JKSend.mount($('#send'),Works.formConfig(s));
      if(!Works.formConfig(s).form)$('#send .jk-send-note').textContent='Copy your answers for your teacher. Nothing is sent from this workshop.';
    }
    if(restore){
      const node=main.querySelector('[data-act="'+restore+'"]');
      if(node&&!node.disabled)node.focus({preventScroll:true});
      else if(node)node.closest('section')?.querySelector('h2')?.setAttribute('tabindex','-1');
      if(node?.disabled)node.closest('section')?.querySelector('h2')?.focus({preventScroll:true});
    }else{window.scrollTo(0,0);main.focus({preventScroll:true});}
    statusText();
  }
  function updateBuild(){
    const b=s.jobs[s.job].build;
    $('#preview').innerHTML=scene(s.job,b);
    $('#resources').innerHTML=resources(s.job,b);
    $('#allocation').innerHTML=autoPanel(b);
    $('#auto').setAttribute('aria-valuetext',modes[b.auto].name);
  }
  function toggle(a,k,enable){
    return enable?[...new Set([...a,k])]:a.filter(v=>v!==k);
  }
  document.addEventListener('input',e=>{
    const el=e.target,{field,part,option}=el.dataset,b=s.jobs[s.job].build;
    if(field){
      if(field==='decision'){s.incident.decision=el.value;main.querySelector('[data-act="go:write"]').disabled=!decisionReady();}
      else if(field==='record')s.web.record=el.value;
      else if(field.startsWith('write'))s.writing[Number(field.slice(-1))]=el.value;
      else s[field]=el.value;
      if(s.screen==='write'){
        const i=field==='url'?1:Number(field.slice(-1));
        if($('#cues'+i))$('#cues'+i).innerHTML=cues(i);
      }
    }else if(el.id==='focus'){
      s.focus=Number(el.value);$('#reference').innerHTML=reference();
    }else if(el.id==='auto'||part||option){
      if(part&&el.name==='sensors')b.sensors=toggle(b.sensors,part,el.checked);
      else if(part)b[el.name]=part;
      else if(option)b.options=toggle(b.options,option,el.checked);
      else b.auto=Number(el.value);
      updateBuild();
    }else return;
    save();
  });
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-act]');
    if(!trigger||trigger.disabled)return;
    const act=trigger.dataset.act,[op,a,c]=act.split(':'),n=Number(a),j=s.jobs[s.job];
    let restore='',autoplay=false;
    switch(op){
      case 'go':
        if(a==='incident'&&(!s.incident||!s.incident.mine&&!s.incident.decision&&s.jobs[0].last))Works.openIncident(s);
        if(a==='write'&&!s.jobs[s.focus].last&&!s.writing[0]){
          s.focus=Math.max(0,s.jobs.findIndex(v=>v.last));
        }
        s.screen=a;break;
      case 'open':s.job=n;s.screen='job';break;
      case 'retest':s.job=0;s.screen='job';s.jobs[0].phase=s.jobs[0].predict<0?0:1;break;
      case 'predict':j.predict=n;restore=act;break;
      case 'phase':j.phase=n;break;
      case 'stock':j.build=Works.starter(s.job);restore=act;break;
      case 'route':j.build.route[n]=Number(c);restore=act;break;
      case 'test':if(!Works.test(s,s.job))return;autoplay=true;break;
      case 'play':case 'back':case 'next':case 'end':{
        const end=runResult.log.length*3-1,was=playing;halt();
        if(op==='play'){if(frame===end)frame=0;playing=!was;}
        else frame=op==='end'?end:Math.max(0,Math.min(end,frame+(op==='next'?1:-1)));
        playback(op==='end'?'phase:3':op);return;
      }
      case 'answer':if(s.answers[n]!==-1)return;s.answers[n]=Number(c);restore=act;break;
      case 'role':case 'line':s.incident[op]=n;restore=act;break;
      case 'retrace':
        if(!confirm('Use your latest test and clear the previous incident decision?'))return;
        Works.openIncident(s);break;
      case 'web':s.web=Works.webStep(s.web,a);break;
      case 'resetweb':
        if(s.answers.slice(8).some(a=>a!==-1)&&!confirm('Clear the web check answers and trace the request again?'))return;
        s.web=Works.fresh().web;s.answers.fill(-1,8);break;
      case 'restart':
        if(conflict){if(confirm('Discard only this tab’s draft and load the newer saved workshop?'))location.reload();return;}
        if(!confirm('Clear all Robot Works builds, answers and drafts in this browser and restart?'))return;
        s=Works.fresh();status='new';break;
      default:return;
    }
    save();render(restore,autoplay);
  });
  reduced.addEventListener('change',()=>{if(reduced.matches&&playing){halt();playback();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){halt();playback();}});
  render();
})();

