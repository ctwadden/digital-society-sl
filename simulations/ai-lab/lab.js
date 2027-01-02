(() => {
  'use strict';
  const {missions,checks,people,policies,ripples,cases,prompts,beforeQuestion,bins,downtown,harbour,
    fit,chat,rules,infer,kmeans,borrowers,learn,rewards,network,inputs,initialWeights,done,completed,
    ready,validUrl,itemIcon,plot,symbols,routeMap,directions,net,pct,checklist,formUrl,copyText}=Lab;
  const $=selector=>document.querySelector(selector);
  const main=$('#main');
  const {badge,svg}=JKIcons;
  const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const btn=(action,label,style='soft',disabled=false)=>`<button type="button" class="jk-btn jk-${style}" data-act="${action}" ${disabled?'disabled':''}>${label}</button>`;
  const choice=(action,label,selected)=>`<button type="button" class="jk-choice" data-act="${action}" aria-pressed="${selected}">${selected?'✓ ':''}${label}</button>`;
  const portrait=id=>`<img src="../../shared/kit/characters/${id}.webp" alt="" width="64" height="64">`;
  const note=(text,kind='wait')=>`<div class="jk-fb ${kind}">${text}</div>`;
  const hint=(title,text)=>`<details><summary>${title}</summary><div class="small">${text}</div></details>`;
  const heading=(kicker,title)=>`<div><div class="jk-kicker">${kicker}</div><h1>${title}</h1></div>`;
  const question=q=>`<div class="jk-question">${q}</div>`;
  const coach=(t,id='mags',name='Mags')=>`<div class="jk-says">${portrait(id)}<div class="jk-bubble"><b>${name}</b>${t}</div></div>`;
  const draft=(field,title,value,rows=3,max=420)=>`<label class="stack smallgap"><span class="jk-question">${title}</span><textarea data-field="${field}" maxlength="${max}" rows="${rows}" spellcheck="false">${esc(value)}</textarea></label>`;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let storage;
  try { storage=window.localStorage; } catch { /* The visible status explains this. */ }
  const loaded=Lab.load(storage);
  let s=loaded.state, status=loaded.status, conflict=false, slow=false;
  let animation=null, timer=0, currentFrames=null, editingLabels=false;
  function savedStatus(){
    $('#save').innerHTML=conflict?note('Another tab changed this lab. Save a copy of this draft before reloading. Local saving is paused.','no'):
      status==='damaged'?note('This device has an unreadable draft. Restart to replace it. Until then, save a copy of your work.','no'):
      status==='unavailable'?note('This browser could not save your changes. Use Save a copy before leaving.','no'):'';
    $('#local').textContent=(conflict || status==='unavailable'||status==='damaged'?'Changes in this tab only':status==='new'?'Saves on this device':'Saved on this device')+' · Nothing sent';
  }
  function save(){
    if(!conflict && status!=='damaged') status=Lab.save(storage,s)?'saved':'unavailable';
    savedStatus();
  }
  window.addEventListener('storage',e=>{
    if(e.key===Lab.key || e.key===null) {conflict=true;savedStatus();}
  });
  const sessions=[1,1,1,2,2];
  function lobby(){
    const entry=s.screen==='entry';
    const next=missions.findIndex((_,i)=>!done(s,i));
    return `<div class="between">
      ${heading('Bellwater AI Lab · AI 3.6','Train it, test it, question it')}
      ${entry?'<span class="jk-chip">2 classes · use the same device</span>':'<span class="jk-chip">'+completed(s)+' of 5 missions complete</span>'}
      </div>
      <div class="room-wrap"><div id="room" class="room jk-stage"></div>
      ${entry?'':`<nav class="doors" aria-label="Mission doors">${missions.map(([title,place],i)=>
        `<button class="door" data-act="door:${i}"><span class="medal">${done(s,i)?'✓':i+1}</span>
        <span class="door-label"><strong>${i+1}. ${title}</strong><span>${done(s,i)?'Review':s.phase[i]?'Resume':place}</span></span></button>`).join('')}</nav>`}
      </div>
      ${entry?`<section class="jk-panel split">
        <div class="stack">${coach('You’re Bellwater’s new AI analyst. A fish plant wants help choosing who gets an interview. Would you trust a machine to decide?')}
        <p>Try five experiments before advising the plant. Leave out personal details. On a shared device, save a copy and restart when finished.</p></div>
        <div class="stack">${draft('before',beforeQuestion,s.before,2)}
        <div class="row">${btn('enter','Enter the lab →','primary',!s.before.trim())}<span class="small">Keep using this browser to resume.</span></div></div>
      </section>`:`<section class="between jk-card"><div><div class="jk-kicker">${next<0?'Class 2 · Your recommendation':'Class '+sessions[next]+' · Choose a door'}</div>
       <strong>${next<0?'All five experiments are in. Who should get an interview?':next<2?'Compare rules with learning from labels.':next<4?'Look for groups, then teach a robot a route.':'Trace an apple prediction, then advise the plant.'}</strong></div>
       ${next<0?btn('policy','Hiring at the Harbour →','gold'):btn('door:'+next,(s.phase[next]?'Resume':'Start')+' mission '+(next+1)+' →','primary')}</section>
       ${timeline()}`}
    `;
  }
  function timeline(){
    const dates=[['1950','Alan Turing asks if a machine can pass as human in a text exchange.'],['1970s','Expert systems use rules written by people with specialist knowledge.'],['1990s','More systems learn patterns from examples.'],['2010s','Deep learning uses many layers of calculations to recognise images.'],['2020s','Generative AI creates text and images from patterns in data.']];
    return `<section class="timeline"><h2>How AI changed</h2><ol>${dates.map(([date,t])=>`<li><b>${date}</b>${t}</li>`).join('')}</ol></section>`;
  }
  const stages=['Predict','Try','What just happened?','Check'];
  function mission(){
    const i=s.mission, p=s.phase[i], [title,place,goal,intro,[ask,...choices]]=missions[i];
    const top=`<div class="between">${heading('Mission '+(i+1)+' of 5 · '+place,title)}
      <ol class="phases">${stages.map((name,j)=>`<li ${j===p?'aria-current="step"':''}>${j+1}. ${name}</li>`).join('')}</ol></div>`;
    if(p===0) return top+`<section class="jk-panel split"><div class="stack">${coach(goal)}<p>${intro}</p></div>
      <div class="stack">${question(ask)}${choices.map((t,j)=>choice('predict:'+j,t,s.predictions[i]===j)).join('')}
      <div>${btn('try','Try it →','primary',s.predictions[i]<0)}</div></div></section>`;
    if(p===1 && i===1 && editingLabels)return top+sorter();
    if(p===1) return top+[bot,sorter,cluster,robot,apple][i]()+
      `<div class="between"><span class="small" id="next-hint">${target()}</span>${btn('explain','What just happened? →','primary',!ready(s,i)||!!animation)}</div>`;
    if(p===2) return top+`<section class="jk-panel stack"><h2>What just happened?</h2>
      <div class="jk-strip"><strong>You predicted</strong> · ${choices[s.predictions[i]]}<br><strong>Did it hold?</strong> ${held(i)}</div>
      ${debrief(i)}<div class="between">${btn('try','← Try again')}${btn('check','Two quick questions →','primary')}</div></section>`;
    const last=completed(s)===5;
    return top+`<div class="split">${[2*i,2*i+1].map(n=>{
      const [q,a,b,right,why]=checks[n],answer=s.answers[n];
      return `<section class="jk-card stack"><div class="jk-kicker">Question ${n%2+1}</div>${question(q)}
        ${[a,b].map((t,j)=>choice('answer:'+n+':'+j,t,answer===j)).join('')}
        ${answer===-1?'':note('<b>'+(answer===right?'Right. ':'Take another look. ')+'</b>'+why,answer===right?'ok':'no')}</section>`;
    }).join('')}</div><div class="between">${btn('explain','← See the explanation')}${btn(last?'policy':'hub',last?'Hiring at the Harbour →':'Return to the lab →','gold',!done(s,i))}</div>`;
  }
  function target(){
    if(ready(s,s.mission)) return 'Ready to compare your prediction.';
    return ['Ask both helpers, then test your new rules.',
      !s.trained?'Label all 20 items and train the sorter.':s.memory?'Turn off memorising to use the nearest match.':!s.broaden?'Add harbour examples to test your fix.':'Try memorising, then switch it off again.',
      'Run k-means, name each group and choose how to use it.',
      !s.shortcut?'Find the shortcut. Try a park cost of 0.':!s.safe?'Find a detour. Try −6 per park tile.':'Train again with your new settings.',
      'Move at least one weight.'][s.mission];
  }
  function held(i){
    if(i===2)return 'You expected “'+missions[2][4][s.predictions[2]+1]+'” and kept '+s.k+'. No number is the one right answer. Say what made '+s.k+' useful.';
    const [right,why]=[[1,'A follow-up needs memory of the last reply, and a fixed rule has none.'],[1,'It trained only on downtown bins. Nothing there was like a net or a shell.'],,[0,'If crossing the park costs nothing, the short route earns more points.'],[0,'A strong redness signal times a negative weight pushes the score down.']][i];
    return (s.predictions[i]===right?'Yes. ':'No. ')+why;
  }
  function debrief(i){
    const para=(obs,why,ask)=>`<div class="jk-ican">${obs}</div><p>${why}</p>${coach(ask)}`;
    if(i===0) return para('Helper A matched words to rules. A visitor asking about a wet book found a gap.',
      'An <b>expert system</b> applies stored rules to a specific problem. This is <b>narrow AI</b>, built for one domain. <b>General AI</b> would learn and adapt across many different tasks as a person can.',
      'In a <b>Turing test</b>, a judge tries to tell a human from a machine through text. Our short, scripted version tests imitation. What would you need to see before claiming the helper understands a story?');
    if(i===1) {
      const start=fit(s.labels,false,false),end=fit(s.labels,true,false);
      return para('On the same 16 items, the nearest-match sorter went from <b>'+pct(start.accuracy)+'</b> to <b>'+pct(end.accuracy)+'</b>. The examples changed. The matching rule stayed the same.',
        '<b>Bias</b> is a pattern of errors that can favour one group. Downtown examples left gaps for harbour items. Bad labels can also teach a bad rule. <b>Overfitting</b> means fitting training details so closely that new examples go badly.',
        'Which bin would get a fishing net now? Before using this sorter across town, why would you want another fresh test?');
    }
    if(i===2) return para('You chose '+s.k+' groups and named them '+s.names.slice(0,s.k).map(esc).join(', ')+'. You '+(s.meaning?'wanted more evidence.':'would use them for planning.'),
      '<b>Patterns are not explanations.</b> The program only saw loan counts. Choosing a different k can split the same readers into different groups.',
      'Could fewer e-book loans reflect limited internet access? What would you ask before cutting print orders?');
    if(i===3){
      const end=learn(s.settings).at(-1);
      return para('Your last route took '+(end.route.length-1)+' steps and crossed '+end.crossings+' park tiles. You found both a shortcut and a detour.',
        '<b>Reward hacking</b> happens when a system earns points in a way that misses the real goal. A short route pays well if damage to the lawn costs nothing. A penalty can make a detour pay better.',
        'A robot acts in the physical world. Who should set the cost of crossing the grass, and who should check for people on the path?');
    }
    return para('Your weights produced a ripe score of '+pct(network(s.weights).output)+'. A score of 50% or more triggers “ripe”.',
      'A <b>layer</b> is a row of nodes working at the same stage. A hidden layer combines inputs before the answer. <b>Deep learning</b> trains networks with many such layers. A real network can have millions of these weights.',
      'So many signals interact that even the builder may struggle to explain one result. Could a green variety be ripe? Which examples should the grower test?');
  }
  function bot(){
    const sample=rules[s.rules[0]]?.[2];
    if(!s.opened) return `<div class="split"><section class="jk-card stack"><h2>Ask both helpers</h2>
      <p>Try at least two prompts. Look for a reply that misses the point.</p>
      ${chat.map(([q],i)=>btn('ask:'+i,(s.asked.includes(i)?'✓ ':'')+q,'soft',s.asked.includes(i))).join('')}
      ${s.asked.length>=2?`<div class="stack">${question('Which helper is the program?')}<div class="row">${['A','B'].map((v,i)=>choice('guess:'+i,'Helper '+v,s.guess===i)).join('')}</div></div>`:''}
      ${s.guess>=0?note((s.guess===0?'You spotted it. ':'B played the person. ')+'A matches words to stored replies. It can repeat a fact even when the visitor needs something else.')+btn('open','Open the rule-based helper →','primary'):''}</section>
      <section class="jk-panel stack"><div class="jk-kicker">Library chat · scripted</div>
      ${s.asked.length?s.asked.map(j=>`<article class="chat"><b>${chat[j][0]}</b><p><b>A</b> · ${chat[j][1]}</p><p><b>B</b> · ${chat[j][2]}</p></article>`).join(''):coach('A and B will both get your question. Can you get one to follow up on an earlier reply?')}</section></div>`;
    return `<div class="split"><section class="jk-card stack"><h2>Build a knowledge base</h2>
      <p>The <b>knowledge base</b> stores facts and rules. Pick three rules for this new version of A.</p>
      ${rules.map(([word,reply],i)=>choice('rule:'+i,'If “'+word+'” → '+reply,s.rules.includes(i))).join('')}
      <span class="small">${s.rules.length} of 3 rules · Choose a selected rule again to remove it.</span></section>
      <section class="jk-panel stack"><div class="jk-kicker">Inside an expert system</div>
      <div class="jk-strip"><b>1 · User interface</b><br>The chat box where a visitor asks a question.</div>
      <div class="jk-strip"><b>2 · Inference engine</b><br>The part that checks the question against your rules.</div>
      ${s.rules.length?'<div><b>3 · Reply</b><br>“'+sample+'” → '+infer(sample,s.rules)+'</div>':''}
      ${s.visitor?coach('My book got soaked in the rain. What should I do?','nico','Nico')+note('Helper A · '+infer('My book got soaked in the rain. What should I do?',s.rules),'no'):
      btn('visitor','Invite a new visitor','primary',s.rules.length!==3)}</section></div>`;
  }
  function sorter(){
    const n=s.labels.length, item=downtown[n];
    if(editingLabels) return `<section class="jk-panel stack"><div class="between"><h2>Review your training set</h2>${btn('returnResults','Retest my labels →','primary')}</div>
      <p>Changing a label updates both nearest-match tests. The depot’s test answers stay fixed.</p>
      <div class="labels">${downtown.map(([name,,,,,bin],j)=>`<label><b>${name}</b><small>Guide · ${bins[bin]}</small><select data-field="edit:${j}" aria-label="Bin for ${name}">${bins.map((v,k)=>`<option value="${k}" ${k===s.labels[j]?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}</div>
      <div>${btn('returnResults','Retest my labels →','primary')}</div></section>`;

    if(!s.trained) return `<div class="split"><section class="jk-panel stack">
      <div class="between"><span class="jk-kicker">Downtown bin · training set</span><b>${n} / 20 labelled</b></div>
      <progress value="${n}" max="20" aria-label="Items labelled"></progress>
      ${item?`<div class="specimen">${itemIcon(item)}<div><h2>${item[0]}</h2><div>${item.slice(1,4).join(' · ')}</div><div>Printed label · ${item[4]}</div></div></div>
      <div class="row">${bins.map((b,i)=>btn('label:'+i,b,'primary')).join('')}</div>`:
      `<h2>Training examples ready</h2><p>The model will copy the bin of the closest example. The test items have been kept separate.</p>${btn('train','Train and test on 16 new items →','primary')}`}
      <div>${btn('undo','Undo last label','soft',!n)}</div>
      </section><aside class="jk-card stack"><h2>Bellwater’s bin guide</h2>
      <p><b>Recycle</b> clean metal, plastic bottles, glass jars and cartons.</p>
      <p><b>Compost</b> food scraps, peels, tea and coffee grounds.</p>
      <p><b>Garbage</b> includes film, foam and broken ceramics.</p>
      ${coach(n?downtown[n-1][0]+' → '+bins[s.labels[n-1]]+'. '+(s.labels[n-1]===downtown[n-1][5]?'That matches our guide.':'That differs from the depot guide. You can undo it or see what the sorter learns.'):'Your training data is the set of examples the sorter learns from. Every label you give it counts.')}</aside></div>`;
    const base=fit(s.labels,false,false), fixed=fit(s.labels,true,false), run=fit(s.labels,s.broaden,s.memory);
    const [[tp,fn],[fp,tn]]=run.matrix;
    const acc=r=>pct(r.accuracy)+' ('+r.correct+'/16)';
    const table=rows=>`<div class="table-scroll"><table><thead><tr><th>Test item</th><th>Closest example</th><th>Prediction</th><th>Actual bin</th></tr></thead>
      <tbody>${rows.map(({item,prediction,match})=>`<tr><th>${item[0]}</th><td>${match||'No match'}</td><td>${bins[prediction]}</td><td>${item[5]===prediction?'✓ ':'✗ '}${bins[item[5]]}</td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="split"><section class="jk-card stack">
      <div class="jk-kicker">Test set · 16 new items</div>
      <div class="between"><h2>Accuracy · ${acc(run)}</h2><span class="jk-chip">Training ${pct(run.training)}</span></div>
      <p class="small">Accuracy counts correct bins divided by all items. The test set checks new items the model never trained on.</p>
      <label class="jk-choice"><input type="checkbox" data-field="memory" ${s.memory?'checked':''}> Memorise every training item exactly</label>
      <p class="small">Training score is <b>${pct(run.training)}</b> with memorise on or off. Compare the test scores.</p>
      ${s.memory?note('Only an exact match counts. Unseen combinations go to garbage. Compare training and test accuracy.','no'):
       '<div class="jk-strip">Nearest match · Downtown only <b>'+pct(base.accuracy)+'</b>'+(s.broaden?' → With harbour <b>'+pct(fixed.accuracy)+'</b>':'')+'</div>'}
      ${s.broaden?'<div class="small"><b>Added</b> · '+harbour.map(row=>row[0]+' → '+bins[row[5]]).join(' · ')+'</div>':btn('broaden','Add 4 labelled harbour examples →','primary',s.memory)}
      ${hint('How does matching work?','Each difference costs points. Material costs 5, shape 3, colour 2 and printed label 1. The first example with the lowest cost supplies the bin. Training accuracy compares against your labels. The depot checks the test answers.')}
      ${btn('relabel','Review my labels','soft')}</section>
      <section class="jk-panel stack"><h2>Confusion matrix</h2>
      <p class="small">A count of predictions against real answers. Here “yes” means recycle. Compost and garbage both count as “no”.</p>
      <table class="matrix"><thead><tr><th>Actual bin ↓</th><th>Predicted yes</th><th>Predicted no</th></tr></thead>
      <tbody><tr><th>Recycle</th><td>${tp}<small>Correct yes</small></td><td>${fn}<small>False negative</small></td></tr>
      <tr><th>Other</th><td>${fp}<small>False positive</small></td><td>${tn}<small>Correct no</small></td></tr></tbody></table>
      <p class="small">A <b>false positive</b> sends something else to recycling. A <b>false negative</b> misses a recyclable item.</p></section></div>
      <section class="jk-card stack"><h2>Harbour bins · ${run.rows.slice(10).filter(r=>r.prediction===r.item[5]).length} of 6 correct</h2>${table(run.rows.slice(10))}
      ${hint('Compare the 10 downtown items',table(run.rows.slice(0,10)))}</section>`;
  }
  function cluster(){
    const frame=animation?.frame || (s.clustered?kmeans(s.k).at(-1):null);
    return `<div class="split wide"><section class="jk-card stack">
      <div class="between"><h2>60 library borrowers</h2><span class="jk-chip">${frame?(frame.stable?'Centres settled':'Moving centres'):'No labels'}</span></div>
      ${plot(frame)}
      <div class="small">${frame?'Letters mark centres. Dotted lines link readers to centres. Some points overlap.':'One dot per reader. Some readers have the same counts.'}</div>
      ${hint('Read the data as a table','<table><thead><tr><th>Reader</th><th>Print</th><th>E-books</th><th>Group</th></tr></thead><tbody>'+borrowers.map(([x,y],i)=>'<tr><th>'+(i+1)+'</th><td>'+x+'</td><td>'+y+'</td><td>'+(frame?'ABCDE'[frame.group[i]]:'—')+'</td></tr>').join('')+'</tbody></table>')}</section>
      <section class="jk-panel stack"><h2>Choose k, the number of groups</h2>
      <p class="small"><b>k-means</b> assigns each dot to the nearest centre. It moves centres to their groups’ averages and repeats until they settle.</p>
      <div class="row">${[2,3,4,5].map(k=>choice('k:'+k,k,s.k===k)).join('')}</div>
      ${animation?btn('finish','Show final groups','primary'):btn('group',s.clustered?'Replay k-means':'Run k-means','primary')}
      ${s.clustered&&!animation?`<div class="stack smallgap">${frame.counts.map((n,j)=>`<label class="name"><b>${symbols[j]} ${'ABCDE'[j]} · ${n}</b><input type="text" data-field="name:${j}" maxlength="48" aria-label="Name group ${'ABCDE'[j]}" placeholder="Name this group" value="${esc(s.names[j])}"></label>`).join('')}</div>
        ${question('Useful for choosing what to buy?')}<div class="row">${choice('meaning:0','Yes, for planning',s.meaning===0)}${choice('meaning:1','Need more evidence',s.meaning===1)}</div>`:''}
      </section></div>`;
  }
  function range(field,name,value,min,max,step=1){
    return `<label class="slider"><span>${name}</span><input type="range" data-field="${field}" min="${min}" max="${max}" step="${step}" value="${value}"><output>${step===1&&value>0?'+':''}${value}</output></label>`;
  }
  function robot(){
    const frame=animation?.frame || (s.trainedRoute?learn(s.settings).at(-1):null);
    return `<div class="split wide"><section class="jk-card stack">
      <div id="route">${routePanel(frame)}</div>
      ${hint('Read the route and learned values',`<div id="directions">${routeText(frame)}</div>`)}</section>
      <section class="jk-panel stack"><h2>Set the rewards</h2>
      <p>Deliver quickly and keep off the grass. Find a shortcut first, then change the points to protect the park.</p>
      ${rewards.map(([name,,min,max],j)=>range('reward:'+j,name,s.settings[j],min,max)).join('')}
      <div class="row">${animation?btn('finish','Show final route','primary'):btn('trainRoute','Train 500 trips','primary')}
        ${choice('slow','Slow-mo',slow)}</div>
      <div class="row small"><span class="jk-chip">${s.shortcut?'✓':'○'} Shortcut</span><span class="jk-chip">${s.safe?'✓':'○'} Detour</span></div>
      ${hint('How does Q-learning work?','A trip is an episode. At each square the robot tries moves and keeps a table of expected points. It adjusts one value using the points earned plus 95% of the best next value. A bump costs a step and leaves the robot in place. The map shows its best moves so far.')}
      </section></div>`;
  }
  function routePanel(f) {
    return `<div class="between"><h2>Rosa’s delivery</h2><span class="jk-chip">Episode ${f?.episode||0} / 500</span></div>${routeMap(f)}
      <div class="jk-strip">${f?`<b>${f.arrived?'Delivered':'Route unfinished'}</b> · ${f.route.length-1} steps · ${f.crossings} park tiles · ${f.score} points`:'Start on the left. Deliver to the right. The café table blocks a square.'}</div>
      ${f?'<div class="small">During training · '+f.deliveries+' deliveries · '+f.bumps+' table bumps</div>':''}`;
  }
  function routeText(f) {
    return directions(f)+(f?'<br>Expected points at the start · '+f.startValues.map((n,i)=>['Right','Down','Left','Up'][i]+' '+n.toFixed(2)).join(' · '):'');
  }
  function apple(){
    return `<div class="split wide"><section class="jk-card stack">
      <div class="between"><h2>Three inputs to one decision</h2><span class="jk-chip">Ripe at 50%</span></div>
      <div id="net">${net(s.weights)}</div><p class="small">Thick lines carry stronger weights. Dashes show negative weights. Thin diagonal links stay fixed at +0.2.</p></section>
      <section class="jk-panel stack"><h2>Change the weights</h2>
      <p>This apple is red, a little soft and sweet-smelling. Turn one signal down, then up. Can you flip the decision?</p>
      ${inputs.map(([name],i)=>range('weight:'+i,name,s.weights[i],-3,3,.1)).join('')}
      <div class="jk-ican" id="score" aria-live="polite">${score()}</div>
      <div>${btn('resetWeights','Reset weights')}</div>
      ${hint('Follow a number','Each input runs from 0 to 1. Multiply each input by its link weight, add the three results and subtract 1. A smooth S-shaped function squeezes that total between 0 and 1. The output repeats this with weights of 2 and subtracts 3. You are adjusting weights by hand. Training usually adjusts them from examples.')}
      </section></div>`;
  }
  function score(){
    const {output}=network(s.weights);
    return '<b>'+pct(output)+' · '+(output>=.5?'Ripe':'Not ripe')+'</b> · model score, not a guarantee';
  }
  function news(select=false){
    return `<div class="split">${cases.map(([title,by,url,body],i)=>`<article class="jk-card stack"><div class="jk-kicker">This really happened</div><h2>${title}</h2><p>${body}</p>
      <div class="between"><a data-verify="verified-2026-12-19" href="${url}" rel="noopener noreferrer" target="_blank">${by} ↗</a>
      ${select?btn('source:'+i,'Use this URL','soft jk-small'):''}</div></article>`).join('')}</div>`;
  }
  function policy(){
    return `${heading('Class 2 · Dilemma','Hiring at the Harbour')}
      <div class="policy-layout">
      <section class="jk-panel stack">
      <p>The fish plant wants a shortlist for interviews. Staff label work samples “ready” or “needs practice”. The screener links those labels to skills and work history. It predicts which new applicants look ready.</p>
      ${policies.map(([name,options],i)=>`<fieldset><legend>${i+1} · ${name}</legend><div class="row">${options.map((label,j)=>choice('policySet:'+i+':'+j,label,s.choices[i]===j)).join('')}</div>
        ${i===0?'<div class="small">Broader data adds samples from people who have never worked here.</div>':''}</fieldset>`).join('')}
      ${hint('What can the lab tell us?', 'The sorter got '+fit(s.labels,false,false).correct+' of 16 right with downtown data and '+fit(s.labels,true,false).correct+' with harbour examples too. The library bot failed without a matching rule. The robot crossed the park when the shortcut paid. Which data, rules and goals would you check here?')}
      ${hint('Who answers for a mistake?','<b>Transparency</b> means telling people when and how a tool is used. <b>Explainability</b> means giving a reason someone can understand. <b>Accountability</b> means someone must answer for the decision and put errors right. Which job should the HR manager keep?')}
      </section>
      <section class="stack"><div class="between"><h2>Who feels each change?</h2><span class="small">+ Gain &nbsp; − Cost</span></div>
      ${ripples(s.choices).map(([index,id,sign,now,later])=>{
        const [file,name,role]=people[id];
        return `<article class="ripple"><span class="branch">${index+1}</span>${portrait(file)}<div><b>${name}</b> · ${role} <b class="${sign>0?'gain':'cost'}">${sign>0?'+ Gain':'− Cost'}</b>
          <div><b>Impact now</b> · ${now}</div><div><b>Implication later</b> · ${later}</div></div></article>`;
      }).join('')}</section></div>
      <div class="between"><p>Who benefits now? Who might pay later? Compare settings before you decide.</p>${btn('inquire','Keep these choices →','gold')}</div>
      ${news()}`;
  }
  function cues(){
    return checklist(s.inquiry,s.drafts[s.inquiry],s.url).map(({met,label})=>`<li>${met?'✓':'○'} ${label}</li>`).join('');
  }
  function inquiry(){
    const i=s.inquiry,[step,title,ask]=prompts[i];
    return `<div class="between">${heading('Inquiry · '+(i+1)+' of 4',title)}<div class="row small">${prompts.map(([step],j)=>j===i?'<b>'+step+'</b>':step).join(' → ')}</div></div>
      <div class="split wide"><section class="jk-panel stack">
      ${i===0?'<div class="jk-strip">'+policies.map(([,opts],j)=>opts[s.choices[j]]).join(' · ')+'</div>':''}
      ${draft('draft',ask,s.drafts[i],6,1800)}
      ${i===1?`<label class="stack smallgap"><b>News URL</b><input type="url" data-field="url" maxlength="1200" placeholder="https://…" value="${esc(s.url)}"></label><span class="small">Use a source below or enter your own public news link.</span>`:''}
      <div class="between">${btn('back',i?'← Back':'← Review choices')}${btn('next',i===3?'Review my work →':'Continue →','primary',!canContinue())}</div></section>
      <aside class="jk-card stack"><h2>Writing prompts</h2><ul class="cues" id="cues" aria-live="polite">${cues()}</ul>
      <p class="small">These hints look for words in your draft. They can miss ideas. You decide whether to revise.</p>
      ${coach(['Whose skills could be missing from the training data?','Look for the difference between a reported result and a guess.','How could someone investigate your question with evidence?','Who should check the tool, and what would make you stop using it?'][i])}</aside></div>
      ${i===1?news(true):''}`;
  }
  function canContinue(){
    return s.drafts[s.inquiry].trim() && (s.inquiry!==1||validUrl(s.url)) && (s.inquiry!==3||Lab.written(s));
  }
  function send(){
    return `${heading('Reflect and share','Send to my teacher')}<div class="split"><section class="jk-panel stack">
      <div class="jk-kicker">After the experiments</div>${draft('after',beforeQuestion,s.after)}
      <div><b>Before the experiments</b><p>${esc(s.before)}</p></div>${btn('back','← Edit my judgement')}</section>
      <section class="jk-card stack"><div class="row">${badge('write')}<h2>Your response record</h2></div>
      <p>${Lab.config.FORM?'Review the prefilled Form before submitting.':'Your teacher&#39;s Form is coming soon. Copy your answers or save a copy on this device.'}</p>
      <div class="row">${btn('copy','Copy','primary',!s.after.trim())}${Lab.config.FORM?btn('form','Open teacher Form','gold',!s.after.trim()):''}</div>
      <div role="status" id="copied"></div><p class="small">Nothing is sent automatically. Leave names and personal details out of your answers.</p></section></div>
      <details class="jk-card"><summary>Review all nine fields and predictions</summary><pre id="record">${esc(copyText(s))}</pre></details>
      <div class="jkx-end"><div><b>Last step: one exam question</b><span>Submit your Google Form first. This takes about 10 minutes.</span></div><button type="button" data-exam="ai-lab">Open the question</button></div>`;
  }
  function render(focusAction,top=false){
    $('#bar').innerHTML=`<b>Bellwater AI Lab</b><span class="jk-trail">IB Digital Society SL · 3.6</span>
      ${s.screen!=='entry'&&s.screen!=='hub'?btn('hub','Lab hub','soft jk-small'):''}
      ${badge('lab',true)}`;
    main.innerHTML=({entry:lobby,hub:lobby,mission,policy,inquiry,send})[s.screen]();
    Lab.mountRoom($('#room'));
    if(top) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
    else if(focusAction){
      const el=document.querySelector('[data-act="'+focusAction+'"]:not(:disabled)');
      (el||main).focus({preventScroll:true});
    }
  }
  function announce(text){$('#announce').textContent=text;}
  function updateReady(){
    if(s.screen==='mission' && s.phase[s.mission]===1){
      $('[data-act="explain"]').disabled=!ready(s,s.mission)||!!animation;
      $('#next-hint').textContent=target();
    }
  }
  function endAnimation(){
    clearTimeout(timer);
    if(s.mission===2) s.clustered=true;
    else {
      s.trainedRoute=true;
      const end=currentFrames.at(-1);
      if(end.arrived) { if(end.crossings) s.shortcut=true; else s.safe=true; }
    }
    currentFrames=null; animation=null; save();
    render(s.mission===2?'group':'trainRoute');
    announce(s.mission===2?'Centres settled. Name your groups.':routePanelText());
  }
  function routePanelText(){
    const end=learn(s.settings).at(-1);
    return '500 episodes. '+(end.arrived?'Delivered. ':'Unfinished. ')+(end.route.length-1)+' steps, '+end.crossings+' park tiles.';
  }
  function cancelAnimation(){clearTimeout(timer);animation=null;currentFrames=null;}
  function animate(frames){
    currentFrames=frames;
    let index=0;
    const clustering=s.mission===2;
    function tick(){
      if(index>=frames.length-1||reduce.matches) {endAnimation();return;}
      animation={frame:frames[index]};
      if(index===0) render('finish');
      else if(clustering) {
        const graph=main.querySelector('.diagram');
        graph.outerHTML=plot(animation.frame);
      } else {
        $('#route').innerHTML=routePanel(animation.frame);
        $('#directions').innerHTML=routeText(animation.frame);
      }
      index++;
      timer=setTimeout(tick,clustering?740:slow?300:38);
    }
    tick();
  }
  function download(){
    const url=URL.createObjectURL(new Blob([copyText(s)],{type:'text/plain;charset=utf-8'}));
    const anchor=document.createElement('a'); anchor.href=url;anchor.download='Bellwater-AI-Lab.txt';
    anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function copy(){
    const record=copyText(s);
    try {await navigator.clipboard.writeText(record); if($('#copied')) $('#copied').textContent='Copied. Nothing was sent.';}
    catch {
      if(!$('#copied'))return;
      $('#copied').innerHTML='<label>Clipboard unavailable. Select and copy this text.<textarea readonly rows="5">'+esc(record)+'</textarea></label>';
      $('#copied textarea').select();
    }
  }
  document.addEventListener('click',event=>{
    const action=event.target.closest('button[data-act]')?.dataset.act;
    if(!action)return;
    const [kind,a,b]=action.split(':'), x=Number(a), y=Number(b), i=s.mission;
    let focus=action,top=false;
    const go=screen=>{editingLabels=false;s.screen=screen;top=true;};
    const phase=p=>{s.phase[i]=p;top=true;};
    if(!['slow','finish','copy','download','restart'].includes(kind)) cancelAnimation();
    switch(kind){
      case 'restart':
        if(!confirm('Clear this device’s Bellwater AI Lab answers and progress? Save a copy first if you need them.'))return;
        cancelAnimation();editingLabels=false;s=Lab.fresh();status='new';conflict=false;slow=false;top=true;break;
      case 'enter': if(!s.before.trim())return;go('hub');break;
      case 'hub':go('hub');break;
      case 'door':s.mission=x;go('mission');break;
      case 'predict':s.predictions[i]=x;break;
      case 'try':phase(1);break;
      case 'explain':if(!ready(s,i))return;phase(2);break;
      case 'check':phase(3);break;
      case 'answer':s.answers[x]=y;announce((y===checks[x][3]?'Right. ':'Take another look. ')+checks[x][4]);break;
      case 'ask':
        if(s.asked.includes(x))return;
        s.asked.push(x);focus='ask:'+chat.findIndex((_,j)=>!s.asked.includes(j));
        if(s.asked.length===3)focus='guess:0';
        announce('Helper A. '+chat[x][1]+' Helper B. '+chat[x][2]);break;
      case 'guess':s.guess=x;announce('A is the rule-based helper.');break;
      case 'open':s.opened=true;top=true;break;
      case 'rule':
        if(s.rules.includes(x))s.rules=s.rules.filter(n=>n!==x);
        else if(s.rules.length<3)s.rules.push(x);
        else {announce('Remove a selected rule before adding one.');return;}
        s.visitor=false;break;
      case 'visitor':s.visitor=true;focus='explain';announce('A wet book. No matching rule.');break;
      case 'label':
        if(s.labels.length>=20)return;
        s.labels.push(x);
        if(s.labels.length===20)focus='train';
        announce(s.labels.length+' of 20. '+(s.labels.length<20?downtown[s.labels.length].slice(0,5).join(', '):'Ready to train.'));break;
      case 'undo':s.labels.pop();focus='label:0';break;
      case 'train':s.trained=true;top=true;break;
      case 'broaden':s.broaden=true;focus='relabel';announce('Harbour examples added. Test accuracy '+pct(fit(s.labels,true,false).accuracy));break;
      case 'relabel':editingLabels=true;top=true;break;
      case 'returnResults':editingLabels=false;top=true;break;
      case 'k':
        if(s.k!==x){s.k=x;s.clustered=false;s.names.fill('');s.meaning=-1;}break;
      case 'group':animate(kmeans(s.k));return;
      case 'meaning':s.meaning=x;break;
      case 'trainRoute':animate(learn(s.settings));return;
      case 'slow':
        slow=!slow;
        if(animation){
          const el=event.target.closest('button');el.setAttribute('aria-pressed',slow);el.textContent=(slow?'✓ ':'')+'Slow-mo';return;
        }
        break;
      case 'finish':endAnimation();return;
      case 'resetWeights':s.weights=[...initialWeights];break;
      case 'policy':if(completed(s)!==5)return;go('policy');break;
      case 'policySet':s.choices[x]=y;announce(policies[x][1][y]+'. '+ripples(s.choices).filter(r=>r[0]===x).map(r=>people[r[1]][1]+'. '+r[3]+' '+r[4]).join(' '));break;
      case 'inquire':s.policySeen=true;s.inquiry=0;go('inquiry');break;
      case 'next':if(!canContinue())return;if(s.inquiry===3)go('send');else{s.inquiry++;top=true;}break;
      case 'back':if(s.screen==='send')go('inquiry');else if(s.inquiry){s.inquiry--;top=true;}else go('policy');break;
      case 'source':s.url=cases[x][2];save();render();$('[data-field="url"]').focus();return;
      case 'copy':copy();return;
      case 'download':download();return;
      case 'form':{
        const url=formUrl(s);
        if(url)window.open(url,'_blank','noopener,noreferrer');
        else $('#copied').textContent='This record cannot fit in the Form link. Copy it instead.';
        return;
      }
      default:return;
    }
    save();render(focus,top);
  });
  document.addEventListener('input',event=>{
    const el=event.target;
    if(!el.dataset.field)return;
    const [field,n]=el.dataset.field.split(':'), i=Number(n), v=el.value;
    switch(field){
      case 'before':s.before=v;$('[data-act="enter"]').disabled=!v.trim();break;
      case 'memory':
        s.memory=el.checked;s.triedMemory=true;save();render();
        $('[data-field="memory"]').focus({preventScroll:true});
        announce('Test accuracy '+pct(fit(s.labels,s.broaden,s.memory).accuracy));return;
      case 'edit':s.labels[i]=+v;save();return;
      case 'name':s.names[i]=v;break;
      case 'reward':
        if(animation){cancelAnimation();s.trainedRoute=false;s.settings[i]=+v;save();render();$('[data-field="reward:'+i+'"]').focus();return;}
        s.settings[i]=+v;s.trainedRoute=false;
        el.nextElementSibling.textContent=(v>0?'+':'')+v;
        $('#route').innerHTML=routePanel(null);$('#directions').innerHTML=routeText(null);break;
      case 'weight':
        s.weights[i]=+v;s.moved=true;el.nextElementSibling.textContent=v;
        $('#net').innerHTML=net(s.weights);$('#score').innerHTML=score();break;
      case 'draft':s.drafts[s.inquiry]=v;break;
      case 'url':s.url=v;break;
      case 'after':
        s.after=v;$('#record').textContent=copyText(s);
        for(const el of document.querySelectorAll('[data-act="copy"],[data-act="form"]'))el.disabled=!v.trim();
        $('#copied').textContent='';break;
    }
    if(s.screen==='inquiry'){
      $('#cues').innerHTML=cues();$('[data-act="next"]').disabled=!canContinue();
    }
    updateReady();save();
  });
  savedStatus();render();
})();
