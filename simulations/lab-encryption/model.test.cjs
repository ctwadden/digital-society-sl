const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const source=html.split('/* MODEL START */')[1]?.split('/* MODEL END */')[0];
assert.ok(source,'pure model exposed');
const context=vm.createContext({});
new vm.Script(source+';this.api={MESSAGE,STOPS,ITEMS,SLOTS,observe,canUnlock,newPacking,placeItem,removeLock,resolvePacking,newCheck,answerCheck,checkUnlocked,missionExperienced,missionComplete,newProgress,partComplete,partAllowed,routeChallenge}').runInContext(context);
const {MESSAGE,STOPS,ITEMS,SLOTS,observe,canUnlock,newPacking,placeItem,removeLock,resolvePacking,newCheck,answerCheck,checkUnlocked,missionExperienced,missionComplete,newProgress,partComplete,partAllowed,routeChallenge}=context.api;
// Independently specified: Riley, café air listener, provider, server, Jordan.
const truth={
 '000':[true,true,true,true,true], '100':[true,false,true,true,true],
 '010':[true,false,false,true,true], '110':[true,false,false,true,true],
 '001':[true,false,false,false,true], '101':[true,false,false,false,true],
 '011':[true,false,false,false,true], '111':[true,false,false,false,true]
};
for(const [bits,expected] of Object.entries(truth))for(let i=0;i<STOPS.length;i++)/* 19 Dec 2026 (Chad): writing in the lab is allowed for the Send to my teacher card; the only web link is the class Google Form, opened only when the student presses Send. The lab still saves nothing and requests nothing on load. */
test(`route ${bits}: ${STOPS[i]} ${expected[i]?'reads':'locked'} + metadata`,()=>{
 const r=observe({wpa:bits[0]==='1',https:bits[1]==='1',endToEnd:bits[2]==='1'},STOPS[i]);
 assert.equal(r.readable,expected[i]);assert.equal(r.content,expected[i]?MESSAGE:'Locked box');
 assert.equal(r.metadata,'Something was sent at 16:00 to the chat app.');
});
for(const [bits] of Object.entries(truth))test('route challenges '+bits,()=>{
 const s={wpa:bits[0]==='1',https:bits[1]==='1',endToEnd:bits[2]==='1'};
 assert.equal(routeChallenge(s,0),(s.wpa||s.https)&&!s.endToEnd);
 assert.equal(routeChallenge(s,1),s.endToEnd);
});
const packed=overrides=>({...newPacking(),note:'inside',box:'belt',...overrides});
test('mission 1: open note reaches Jordan and the Snoop',()=>{
 const r=resolvePacking(packed({}),1);assert(r.win);assert(r.snoopReads);assert(r.jordanReads);assert.equal(r.outcome,'read');
});
test('mission 1: direct loose note also works',()=>{const r=resolvePacking({...newPacking(),note:'belt'},1);assert(r.win);assert(r.snoopReads);});
test('mission 1: secure packing is accepted too',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock'}),1);assert(r.win);assert(!r.snoopReads);});
test('mission 2: gold key on belt opens the box for the Snoop',()=>{
 const r=resolvePacking(packed({lock:'gold',gold:'belt'}),2);assert(!r.win);assert(r.snoopGold);assert(r.snoopReads);assert(r.jordanReads);assert.match(r.why,/key-sharing problem/);
});
test('mission 2: paper cover on belt does not protect gold key',()=>{
 const r=resolvePacking(packed({lock:'gold',gold:'belt',packet:'belt'}),2);assert(r.snoopReads);assert(r.snoopGold);assert(r.events.some(s=>s.includes('paper cover')));
});
test('mission 2: no shared key means Jordan cannot open',()=>{const r=resolvePacking(packed({lock:'gold'}),2);assert(!r.snoopReads);assert(!r.jordanReads);assert.equal(r.outcome,'blocked');});
test('mission 2: a gold key locked inside its own box is unavailable',()=>{const r=resolvePacking(packed({lock:'gold',gold:'inside'}),2);assert(!r.snoopGold);assert(!r.jordanGold);assert(!r.jordanReads);assert.match(r.why,/own locked box/);});
test('mission 2: no alternate packing can win the problem mission',()=>{
 for(const lock of ['none','gold','padlock'])for(const gold of SLOTS)for(const priv of SLOTS)assert.equal(resolvePacking(packed({lock,gold,private:priv}),2).win,false);
});
test('mission 3: public lock and private key at Jordan win',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock'}),3);assert(r.win);assert(!r.snoopReads);assert(r.jordanReads);assert.equal(r.outcome,'locked');});
test('mission 3: private key on belt lets Snoop read',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock',private:'belt'}),3);assert(!r.win);assert(r.snoopPrivate);assert(r.snoopReads);assert(r.jordanReads);assert.match(r.why,/Thanks for the private key!/);});
test('mission 3: private key hidden inside the padlocked box cannot unlock itself',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock',private:'inside'}),3);assert(!r.win);assert(!r.snoopPrivate);assert(!r.jordanBox);assert.equal(r.outcome,'blocked');});
test('mission 3: exposed gold copy does not open public lock',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock',gold:'belt'}),3);assert(r.win);assert(r.snoopGold);assert(!r.snoopReads);});
test('mission 3: copying a public padlock never opens it',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'belt'}),3);assert(r.win);assert(!r.snoopBox);});
test('mission 3: note outside protected box is read',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock',note:'belt'}),3);assert(!r.win);assert(r.snoopReads);});
test('mission 3: locked box left at desk does not send inside note',()=>{const r=resolvePacking(packed({lock:'padlock',padlock:'lock',box:'desk'}),3);assert(!r.win);assert(!r.noteSent);assert(!r.jordanReads);});
test('mission 4: gold key in public-padlocked box wins; three later notes stay private',()=>{
 const r=resolvePacking(packed({note:'desk',gold:'inside',lock:'padlock',padlock:'lock'}),4);
 assert(r.win);assert(r.sharedSafely);assert(r.jordanGold);assert(!r.snoopGold);assert.equal(r.laterMessages.length,3);assert.equal(r.outcome,'locked');
 for(const m of r.laterMessages){assert.equal(m.key,'gold');assert.equal(m.snoopReads,false);assert.equal(m.jordanReads,true);}
});
test('mission 4: gold key on belt loses',()=>{const r=resolvePacking(packed({gold:'belt',lock:'padlock'}),4);assert(!r.win);assert(r.snoopGold);assert.equal(r.laterMessages.length,0);});
test('mission 4: private key on belt loses',()=>{const r=resolvePacking(packed({gold:'inside',lock:'padlock',private:'belt'}),4);assert(!r.win);assert(r.snoopGold);assert(r.snoopPrivate);});
test('mission 4: unlocked key transfer loses',()=>{const r=resolvePacking(packed({gold:'inside'}),4);assert(!r.win);assert(r.snoopGold);});
test('mission 4: same-key self-locked transfer loses',()=>{const r=resolvePacking(packed({gold:'inside',lock:'gold'}),4);assert(!r.win);assert(!r.jordanGold);});
test('mission 4: leaving gold key behind does not complete transfer',()=>{const r=resolvePacking(packed({lock:'padlock'}),4);assert(!r.win);assert(!r.sharedSafely);});
test('mission 4: leaking the note during key transfer does not win',()=>{const r=resolvePacking(packed({gold:'inside',lock:'padlock',note:'belt'}),4);assert(!r.win);assert(r.snoopReads);});
test('unlocked box exposes keys and note inside',()=>{const r=resolvePacking(packed({gold:'inside',private:'inside'}),1);assert(r.snoopGold);assert(r.snoopPrivate);assert(r.snoopReads);});
test('no send keeps keys at their desks',()=>{const r=resolvePacking(newPacking(),1);assert(!r.snoopGold);assert(!r.snoopPrivate);assert(!r.win);});
for(const item of ITEMS)for(const slot of SLOTS)test(`place ${item} → ${slot} is reversible and leaves input intact`,()=>{
 const p=newPacking(),snapshot=JSON.stringify(p),next=placeItem(p,item,slot);
 assert.equal(JSON.stringify(p),snapshot);
 if(slot==='lock'&&['gold','padlock'].includes(item))assert.equal(next.lock,item);else assert.equal(next[item],slot);
});
test('gold key used on lock stays at Riley; a copy can travel while lock stays',()=>{let p=placeItem(newPacking(),'gold','lock');assert.equal(p.gold,'desk');p=placeItem(p,'gold','belt');assert.equal(p.lock,'gold');assert.equal(p.gold,'belt');});
test('replacing public lock with gold lock returns the padlock to desk',()=>{let p=placeItem(newPacking(),'padlock','lock');p=placeItem(p,'gold','lock');assert.equal(p.lock,'gold');assert.equal(p.padlock,'desk');});
test('moving attached padlock removes it from the box',()=>{let p=placeItem(newPacking(),'padlock','lock');p=placeItem(p,'padlock','belt');assert.equal(p.lock,'none');});
test('remove lock keeps every other placement',()=>{const p=packed({lock:'padlock',padlock:'lock'}),r=removeLock(p);assert.equal(r.lock,'none');assert.equal(r.padlock,'desk');assert.equal(r.note,'inside');assert.equal(p.lock,'padlock');});
test('bad item, slot, mission and route stop are rejected',()=>{assert.throws(()=>placeItem(newPacking(),'bad','belt'));assert.throws(()=>placeItem(newPacking(),'note','bad'));assert.throws(()=>resolvePacking(newPacking(),0));assert.throws(()=>observe({},'bad'));});
for(let m=1;m<=4;m++)test(`mission ${m}: experience before check, two tries or correct answer to finish`,()=>{
 const s={tries:0,won:false,check:newCheck()};assert(!missionComplete(m,s));
 s.check=answerCheck(s.check,1,1);assert(!missionComplete(m,s));s.tries=1;
 if(m===2)assert(!missionComplete(m,s));if(m>=3)assert(!missionComplete(m,s));
 s.tries=2;s.won=true;assert(missionComplete(m,s));s.check=newCheck();assert(!missionComplete(m,s));
 s.check=answerCheck(s.check,0,1);assert(!missionComplete(m,s));s.check=answerCheck(s.check,2,1);assert(missionComplete(m,s));
 assert.equal(answerCheck(s.check,1,1),s.check);
});
test('mission 2 unlocks after two sends without claiming a win',()=>{const s={tries:2,won:false,check:{tries:0,correct:true}};assert(missionComplete(2,s));assert(!s.won);});
test('all four demonstrations gate myths',()=>{const p=newProgress();assert(partAllowed(0,p));assert(!partAllowed(1,p));for(let i=0;i<3;i++){p.shown[i]=true;assert(!partAllowed(1,p));}p.shown[3]=true;assert(partAllowed(1,p));});
test('all five flips gate packing',()=>{const p=newProgress();p.shown.fill(true);p.myths.fill(true,0,4);assert(!partAllowed(2,p));p.myths[4]=true;assert(partAllowed(2,p));});
test('all missions gate Internet',()=>{const p=newProgress();p.shown.fill(true);p.myths.fill(true);for(let i=0;i<4;i++){assert(!partAllowed(3,p));p.missions[i]={tries:2,won:true,check:{tries:1,correct:true}};}assert(partAllowed(3,p));});
test('guided demo and both challenges gate Remember',()=>{const p=newProgress();p.shown.fill(true);p.myths.fill(true);p.missions.forEach(s=>{s.tries=2;s.won=true;s.check.correct=true;});assert(!partAllowed(4,p));p.routeDemo=true;p.challenges[0]=true;assert(!partAllowed(4,p));p.challenges[1]=true;assert(partAllowed(4,p));assert(!partAllowed(5,p));});
test('public key never unlocks; matching private key does',()=>{assert(!canUnlock('jordan','jordan','public'));assert(canUnlock('jordan','jordan','private'));assert(!canUnlock('jordan','riley','private'));});
test('resolving does not mutate packing',()=>{const p=packed({lock:'padlock'}),before=JSON.stringify(p);resolvePacking(p,3);assert.equal(JSON.stringify(p),before);});
test('lab saves nothing, contains no predictions or observer dropdown, and is offline',()=>{assert.doesNotMatch(html.replace(/https:\/\/docs\.google\.com\b/g,''),/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|https?:\/\//i);assert.match(html,/JKSend\.mount/);assert.doesNotMatch(html,/predict|Observer at|<select/i);assert.match(html,/connect-src 'none'/);assert.match(html,/Google Form \(Page 5\)/);assert.match(html,/Google Form when you press Send to my teacher \(Page 3\)/);assert.match(html,/prefers-reduced-motion/);new vm.Script(html.split('<script>')[1].split('</script>')[0]);});
