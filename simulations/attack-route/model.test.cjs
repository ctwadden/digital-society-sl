const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const m=vm.createContext({});vm.runInContext(html.split('/* MODEL START */')[1].split('/* MODEL END */')[0],m);
/* 19 Dec 2026 (Chad): writing in the lab is allowed for the Send to my teacher card; the only web link is the class Google Form, opened only when the student presses Send. The lab still saves nothing and requests nothing on load. */
test('five targets each have exactly one three-step run',()=>{assert.equal(Object.keys(m.TARGETS).length,5);assert.equal(Object.keys(m.RUNS).length,5);for(const id of Object.keys(m.TARGETS)){const runs=Object.values(m.RUNS).filter(r=>r.target===id);assert.equal(runs.length,1);assert.equal(runs[0].steps.length,3);assert.ok(runs[0].needs);}});
test('every sort card has exactly one valid target and a definition',()=>{assert.equal(Object.keys(m.SORT_CARDS).length,23);for(const c of Object.values(m.SORT_CARDS)){assert.equal(typeof c.target,'string');assert.ok(m.TARGETS[c.target]);assert.ok(c.definition.trim().length>15);}});
test('worm spreads without clicking; virus and Trojan need action',()=>{assert.equal(m.SORT_CARDS.worm.needsClick,false);assert.equal(m.SORT_CARDS.virus.needsClick,true);assert.equal(m.SORT_CARDS.trojan.needsClick,true);assert.equal(m.RUNS.virus.needsClick,true);});
test('HTTPS sniffer captures unreadable ciphertext',()=>{assert.equal(m.sniff(true).revealsPassword,false);assert.doesNotMatch(m.sniff(true).copy,/harbour/);assert.equal(m.sniff(false).revealsPassword,true);assert.match(m.sniff(false).copy,/harbour/);});
test('brute force on long password returns years',()=>assert.equal(m.bruteForce(true),'years'));
test('DDoS blocks service without marking data stolen',()=>{assert.equal(m.RUNS.ddos.dataStolen,false);assert.match(m.RUNS.ddos.steps[2],/untouched/);});
test('before and after share six cards, all from sort model',()=>{assert.equal(m.BEFORE_AFTER.length,6);assert.equal(new Set(m.BEFORE_AFTER).size,6);for(const id of m.BEFORE_AFTER)assert.ok(m.SORT_CARDS[id]);});
test('three comparisons with valid answers and complete lanes',()=>{assert.equal(m.COMPARES.length,3);for(const c of m.COMPARES){assert.ok(c.options[c.answer]);for(const l of c.lanes)assert.equal(l.steps.length,3);}});
test('all inline scripts parse, no external URLs or excluded terms',()=>{for(const s of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new Function(s[1]);assert.doesNotMatch(html.replace(/https:\/\/docs\.google\.com\b/g,''),/https?:\/\//i);assert.doesNotMatch(html,new RegExp(['evil twin','DNS hijack','man-in-the-middle'].join('|'),'i'));assert.match(html,/connect-src 'none'/);assert.match(html,/src="vendor\/three.min.js"/);});
let chromium;
try{({chromium}=require('playwright'));}catch{try{({chromium}=require('/private/tmp/attack-route-check/node_modules/playwright'));}catch{}}
const executable=chromium&&[chromium.executablePath(),'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>fs.existsSync(p));
test('headless: all runs, HTTPS, all comparisons, busy limit, sorts and render on demand',{skip:!executable?'Playwright or its browser is missing':false},async()=>{
 const browser=await chromium.launch({headless:true,executablePath:executable,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
 await page.goto('file://'+path.join(__dirname,'index.html'));await page.waitForFunction(()=>window.__sim);
 // The lab shows one part at a time, so open the part that holds an element before using it.
 const openPart=sel=>page.evaluate(sel=>{const el=document.querySelector(sel),part=el.closest('.jk-step'),box=part.closest('#lab,#more');for(let n=0;part.hidden&&n<30;n++){const parts=[...box.querySelectorAll('.jk-step')];box.querySelector('[data-step-go="'+(parts.findIndex(p=>!p.hidden)<parts.indexOf(part)?1:-1)+'"]').click();}if(part.hidden)throw Error('Could not open '+sel);},sel);
 assert.equal(await page.locator('#sceneNote').textContent(),'','real WebGL scene initialized');
 await openPart('#stage');
 const result=await page.evaluate(()=>{
 const s=window.__sim;s.setMotion(false);let counts=[];function busy(){const n=s.getStageLabels();counts.push(n);if(n.base>6||n.extra>2)throw Error('Busy label limit');const visible=[...document.querySelectorAll('#stage .lbl,#stage .tag')].filter(e=>e.getBoundingClientRect().width);if(visible.length>8)throw Error('Visible label limit');}
 busy();if(s.getStageLabels().base!==6)throw Error('Must have five targets plus attacker');
 for(const [id,r] of Object.entries(s.RUNS)){s.startRun(id);busy();s.advance();busy();s.advance();busy();if(!document.getElementById('conclusion').hidden)throw Error('Answer leaked before target choice');const wrong=Object.keys(s.TARGETS).find(t=>t!==r.target);if(s.answerTarget(wrong))throw Error('Wrong choice accepted');if(!document.getElementById('conclusion').hidden)throw Error('Wrong choice stamped');if(!s.answerTarget(r.target))throw Error('Right choice rejected');if(document.getElementById('conclusion').hidden)throw Error('Conclusion missing');}
 s.startRun('sniffer',true);busy();s.advance();busy();s.advance();busy();if(document.querySelector('#stage .tag').textContent.includes('harbour'))throw Error('HTTPS revealed password');s.answerTarget('data');
 for(const c of s.COMPARES){s.startCompare(c.id);for(let i=1;i<c.lanes.length*3;i++)s.advanceCompare(c.id);if(s.answerCompare(c.id,(c.answer+1)%c.options.length))throw Error('Wrong comparison accepted');if(!s.answerCompare(c.id,c.answer))throw Error('Right comparison rejected');busy();}
 return {counts,runs:s.S.runAnswers,compares:s.S.compareAnswers,renderCount:s.getRenderCount()};});
 assert.equal(Object.keys(result.runs).length,5);assert.equal(Object.keys(result.compares).length,3);assert.ok(result.runs.sniffer.https);assert.ok(result.counts.length>=20);
 const count=await page.evaluate(()=>__sim.getRenderCount());await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>__sim.getRenderCount()),count,'no idle render loop');
 // Before/after keyboard click-to-place, no correctness feedback at baseline.
 for(const kind of ['before','after']){
  await openPart('#'+kind+'Sort');
  for(const id of Array.from(m.BEFORE_AFTER)){const root=page.locator('#'+kind+'Sort');await root.locator('[data-card="'+id+'"]').click();await root.locator('[data-target="'+m.SORT_CARDS[id].target+'"]').click();assert.doesNotMatch(await root.locator('.feedback').textContent(),/correct|wrong|try again/i);}
  await page.locator(kind==='before'?'#finishBefore':'#finishAfter').click();
 }
 assert.equal(await page.locator('#scores').textContent(),'Before: 6/6 → After: 6/6');
 await openPart('#practiceSort');await page.locator('#practiceSort [data-card="trojan"]').click();await page.locator('#practiceSort [data-target="person"]').click();assert.match(await page.locator('#practiceSort .feedback').textContent(),/Try again/);await page.locator('#practiceSort [data-target="computer"]').click();assert.match(await page.locator('#practiceSort .feedback').textContent(),/disguised/);
 // Native drag alternative uses the actual drop handler and DataTransfer.
 await page.evaluate(()=>{const data=new DataTransfer();data.setData('text/plain','spyware');document.querySelector('#practiceSort [data-target="computer"]').dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:data}));});assert.equal(await page.evaluate(()=>__sim.S.sort.spyware),'computer');
 assert.equal(await page.locator('#save, #copy').count(),0); // writing boxes were added on 19 Dec 2026
 assert.equal(await page.evaluate(()=>typeof __sim.payload),'undefined');
 // Save resting and comparison screenshots outside the deliverable directory.
 await page.evaluate(()=>{__sim.startRun('sniffer',true);__sim.advance();__sim.advance();});await openPart('#stage');await page.locator('#stage').screenshot({path:'/private/tmp/attack-route-lean-stage.png'});await openPart('#play-'+m.COMPARES[0].id);await page.locator('#comparisons').screenshot({path:'/private/tmp/attack-route-lean-comparisons.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await browser.close();}
});

test('practice only: writing and saving stay in the Form',()=>{assert.doesNotMatch(html,/EduMediaEvidence|Save JSON|id="(?:copy|save)"|localStorage|sessionStorage/i);assert.match(html,/JKSend\.mount/);assert.match(html,/Finished\? Go back to your Google Form tab and press Next\./);assert.match(html,/Google Form when you press Send to my teacher \(Page 3\)/);assert.match(html,/Google Form when you press Send to my teacher \(Page 5\)/);});
