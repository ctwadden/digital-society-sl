import assert from 'node:assert/strict';
import {streetLook} from '../city/look.js';
import {act,fresh,restart,cardsDone,reviewedPrediction,encode,decode,saveKey,balance,complete,checks,tally,options,ispStatus,
  routerMAC,printerMAC} from './rules.js';
import {visits} from './jobs.js';

const run=(s,...steps)=>steps.reduce((prev,step)=>act(prev,...(Array.isArray(step)?step:[step])),s);
const row=(s,id)=>checks(s).find(r=>r.id===id);
function start(id) {
  let s=fresh(id);
  assert.equal(saveKey(id),'lanternline.street.v1.job'+id);
  assert.throws(()=>act(s,'test'));
  assert.throws(()=>act(s,'predict','Yes'));
  s=run(s,['look',1],'step');
  for(const [,text,analogy,nodes] of visits[id].cards) {
    assert.ok(text.split(/\s+/).length<=60 && analogy.length && nodes.length>1);
    s=act(s,'step');
  }
  s=act(s,'predict','No');
  assert.throws(()=>act(s,'predict','Yes'));
  assert.throws(()=>act(s,'buy','cable'),/tester/);
  s=run(s,'hint','hint','hint');
  assert.throws(()=>act(s,'hint'));
  assert.equal(tally(s).checksMet,0);
  assert.equal(s.observedBeforeFix,false);
  const tested=act(s,'test');
  assert.equal(tested.failedTests,1);
  assert.equal(tested.observedBeforeFix,true);
  assert.equal(complete(tested),false);
  return tested;
}
function proof(s,parts,count) {
  assert.equal(complete(s),false);
  assert.equal(tally(s).checksMet,0);
  assert.deepEqual(decode(s.id,encode(s)),s);
  const done=act(s,'test');
  assert.ok(complete(done));
  assert.ok(checks(done).every(r=>r.pass));
  assert.deepEqual(tally(done),{visitId:s.id,cablesUsed:parts,failedTests:1,randomChanges:0,
    observedBeforeFix:true,checksMet:count,checksTotal:count});
  const data=encode(done);
  assert.deepEqual(decode(s.id,data),done);
  for(const bad of ['{','{}',data.slice(0,-1),data.replace('test','hint'),JSON.stringify([1,s.id,[['test',true]],4])])
    assert.throws(()=>decode(s.id,bad));
  assert.throws(()=>decode(s.id===6?4:6,data));
  return done;
}
const bell=start(4);
assert.deepEqual(checks(bell).map(r=>r.stop),[1,1]);
assert.throws(()=>act(bell,'buy','modem'),/Over budget/);
assert.throws(()=>act(bell,'register',routerMAC),/sticker/);
const wan=run(bell,['port','WAN'],'sticker');
assert.match(ispStatus(wan.config),/MAC not registered/);
assert.equal(row(act(wan,'line','direct'),'laptop').stop,2);
const wrong=run(wan,['register',options[4].register[0]],'test');
assert.equal(row(wrong,'console').stop,3);
assert.equal(wrong.failedTests,2);
assert.equal(run(wan,['port','out'],['port','WAN']).randomChanges,2);
const fixed=proof(run(wan,['buy','cable'],['register',routerMAC]),1,2);
assert.equal(balance(fixed),30);
assert.ok(!complete(act(fixed,'port','LAN')));
assert.equal(run(fixed,['port','out'],'test',['port','WAN']).randomChanges,0);
assert.ok(complete(run(wrong,['register',routerMAC],'test')));
console.log('PASS · 4 · LAN fault, direct line, ISP, sticker, wrong MAC, two replies, budget, retests and tally');
const cafe=start(5);
assert.equal(row(cafe,'till').actual,'Opened');
assert.match(row(cafe,'capture').detail,/Readable/);
assert.match(row(cafe,'terminal').detail,/restart/);
assert.match(row(act(cafe,'security','WEP'),'capture').detail,/Broken/);
const staff=run(cafe,['security','WPA3'],['staffKey',options[5].staffKey[2]]);
assert.equal(row(staff,'till').pass,false); // disconnected phone cannot prove isolation
const guests=run(staff,['guest','Patio Wi-Fi'],['guestKey',options[5].guestKey[2]]);
assert.equal(row(guests,'till').pass,false);
assert.equal(row(guests,'capture').pass,true);
const isolated=act(guests,'isolated','Yes');
assert.equal(row(isolated,'till').pass,true);
assert.equal(row(isolated,'terminal').pass,false);
assert.equal(row(act(isolated,'phones','Fixed'),'internet').pass,false);
assert.equal(row(act(isolated,'staffKey','rosa1234'),'keys').pass,false);
const secure=proof(act(isolated,'till','Static'),0,5);
assert.ok(complete(run(secure,['security','WPA2'],'test')));
assert.ok(!complete(act(secure,'isolated','No')));
console.log('PASS · 5 · readable capture, broken WEP, isolation vs offline, static till, DHCP, WPA2/3, retest and tally');
const studio=start(6),note='  Both desks need files when the laptop leaves.\n';
assert.match(row(studio,'away').detail,/left/);
assert.match(row(studio,'print').detail,/leased/);
assert.match(row(act(studio,'reserve',options[6].reserve[1]),'print').detail,/another MAC/);
assert.throws(()=>act(studio,'sharing','server'),/Buy/);
assert.ok(row(studio,'files').pass && !row(studio,'away').pass);
const vendor=run(studio,['reserve',printerMAC],['protocol','vendor']);
assert.match(row(vendor,'print').detail,/vendor/);
assert.ok(!row(vendor,'files').pass);
assert.match(row(act(studio,'pair','Jo'),'pan').detail,/Jo/);
const desks=run(studio,['reserve',printerMAC],['pair','Priya'],['protocol','standard']);
const peers=act(desks,'sharing','p2p');
assert.ok(!complete(run(peers,['note','yes'],'test')));
const accepted=run(peers,['note','We both work here each morning.'],'test');
assert.ok(complete(accepted) && !row(accepted,'away').pass && row(accepted,'away').waived);
assert.equal(tally(accepted).checksMet,4);
assert.equal(tally(accepted).cablesUsed,0);
assert.equal(run(accepted,['buy','nas'],['sharing','server']).config.note,'');
const server=run(desks,['buy','nas'],['sharing','server']);
assert.equal(balance(server),0);
assert.equal(complete(act(server,'test')),false);
const saved=proof(act(server,'note',note),1,5);
assert.equal(decode(6,encode(saved)).config.note,note);
assert.equal(complete(act(saved,'protocol','vendor')),false);
console.log('PASS · 6 · P2P away failure with recorded limit, NAS, protocols, printer reservation, Bluetooth, verbatim note');
console.log('PASS · 4–6 · prediction gates, free hints, baseline, stale results, round-trips, damaged saves and cross-job rejection');

// Frozen v1 event logs from before the replay and comparison actions.
for(const [id,hash] of [[4,1105866336],[5,1367807055],[6,1257914438]]){
  const record=[1,id,[['look',1],...Array(id===4?5:4).fill(['step',true]),['predict','Yes']],hash];
  const old=decode(id,JSON.stringify(record));
  assert.equal(old.look,1);
  assert.equal(old.prediction,'Yes');
  assert.equal(cardsDone(old),true);
  const again=decode(id,encode(restart(old)));
  assert.equal(again.look,1);
  assert.equal(again.prediction,'');
  assert.throws(()=>act(again,'test'));
  const onsite=act(again,'predict','No');
  assert.equal(onsite.observedBeforeFix,false);
  assert.equal(complete(onsite),false);
  assert.throws(()=>act(onsite,'compare','2026-12-17T12:00:00Z'));
  assert.equal(cardsDone(restart(act(fresh(id),'step'))),false);
  assert.equal(cardsDone(restart(fresh(id),0,true)),true);
}
assert.deepEqual([0,1,2].map(streetLook),[0,2,1]);
const time='2026-12-17T12:00:00Z',r={...tally(fixed),completedAt:time};
const storage={getItem:k=>k===saveKey(4)?encode(act(fixed,'compare',time)):null};
assert.ok(reviewedPrediction(storage,r));
assert.ok(!reviewedPrediction(storage,{...r,completedAt:time+'x'}));
assert.ok(!reviewedPrediction(storage,{...r,cablesUsed:0}));
assert.ok(!reviewedPrediction({getItem:()=>encode(fixed)},r));
assert.ok(!reviewedPrediction({getItem:()=>'{bad'},r));
console.log('PASS · old v1 logs, avatar mapping, optional cards after completion, new prediction and matching review required');
