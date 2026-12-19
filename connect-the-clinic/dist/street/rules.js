// Only this module decides what works. Each saved action is replayed through
// these same rules, including the required first observation and final test.
export const routerMAC='02:4B:7C:19:AE:60';
export const printerMAC='02:5D:16:8A:30:12';
export const budgets={4:40,5:0,6:150};
export const prices={cable:10,modem:60,nas:150};
export const saveKey=id=>'lanternline.street.v1.job'+id;
export const options={
  4:{line:['modem','direct','off'],port:['LAN','WAN','out'],
    register:['02:4B:7C:19:EA:60',routerMAC,'02:4B:7C:19:AE:06']},
  5:{security:['Open','WEP','WPA2','WPA3'],staffKey:['None','rosa1234','Juniper!Rail-83-Cocoa'],
    guest:['Off','Corner Guests','Patio Wi-Fi'],guestKey:['None','cafe1234','Kite!Cherry-44-Moon'],
    isolated:['No','Yes'],till:['DHCP','Static'],phones:['DHCP','Fixed']},
  6:{sharing:['p2p','server'],reserve:['DHCP','02:5D:16:8A:30:21',printerMAC],
    protocol:['vendor','standard','existing'],pair:['off','Jo','Priya']}
};
const initial={
  4:{line:'modem',port:'LAN',register:'',sticker:false},
  5:{security:'Open',staffKey:'None',guest:'Off',guestKey:'None',isolated:'No',till:'DHCP',phones:'DHCP'},
  6:{sharing:'',reserve:'DHCP',protocol:'existing',pair:'off',note:''}
};
export const cardCount=id=>id===4?4:3;
export function fresh(id) {
  if(![4,5,6].includes(id))throw Error('Unknown job');
  return {id,step:0,look:0,prediction:'',config:{...initial[id]},parts:[],hint:0,
    tested:false,observedBeforeFix:false,failedTests:0,randomChanges:0,changed:[],history:[]};
}
export const cardsDone=s=>s.step===cardCount(s.id)+1;
// Restart only the practical attempt. Never fabricate a baseline, prediction
// or completion from the fact that someone already read the cards.
export function restart(s,look=s.look,paid=false){
  let next=act(fresh(s.id),'look',look);
  if(cardsDone(s)||paid)next=act(next,'review');
  return next;
}
export const balance=s=>budgets[s.id]-s.parts.reduce((total,key)=>total+prices[key],0);
export const ispStatus=c=>c.line!=='modem'?'No modem signal':c.port!=='WAN'?'No router on WAN':
  c.register===routerMAC?'Device registered':'Unknown device · MAC not registered';
const row=(id,title,pass,detail,actual=pass?'Opened':'Blocked')=>({id,title,pass,detail,actual});

function home(c) {
  const stop=c.line==='direct'?2:c.port!=='WAN'?1:c.line!=='modem'?2:c.register!==routerMAC?3:-1;
  const detail=stop===1?(c.port==='LAN'?'The modem lead ends at a LAN port. The WAN port is empty.':'The modem lead is unplugged.'):
    stop===2?(c.line==='direct'?'The router cannot read the street signal directly.':'The wall line is disconnected.'):
    stop===3?ispStatus(c)+'. Check the WAN sticker.':'The ISP accepted the router. A reply came back.';
  return ['Laptop','Console'].map((device,i)=>({
    ...row(i?'console':'laptop',i?'Nico’s console':'Mrs. Bell’s laptop',stop<0,detail),
    route:[device,'Router (LAN)','Modem','ISP','Internet'],stop
  }));
}
function cafe(c) {
  const protectedLink=['WPA2','WPA3'].includes(c.security) && c.staffKey!=='None';
  const staffStrong=protectedLink && c.staffKey===options[5].staffKey[2];
  const guest=c.guest!=='Off', guestSafe=guest && c.guestKey===options[5].guestKey[2];
  // With no guest network the phone is still on the original open SSID,
  // or is locked out as soon as staff add a key. Fixed phones collide.
  const online=c.phones==='DHCP' && (guest || c.security==='Open' || c.staffKey==='None');
  const reachable=online && (!guest || c.isolated!=='Yes');
  const till=c.till==='Static';
  const sniff=!protectedLink || (guest && c.guestKey==='None');
  return [
    row('internet','Guest phone → internet',online,online?'The phone leased an IP address and got a reply.':
      c.phones!=='DHCP'?'Two phones have the same fixed IP address.':'The phone cannot join the locked staff network.'),
    row('till','Guest phone → till',online && !reachable,!online?'Phone offline. A failed connection cannot prove isolation.':
      reachable?'The phone reached the staff LAN.':'The guest rule stopped the request.',reachable?'Opened':'Blocked'),
    row('terminal','Card terminal → till',till,till?'The till stayed at 192.168.8.20.':'After restart the till leased .31. The terminal still calls 192.168.8.20.'),
    row('capture','Passer-by → Wi-Fi sample',!sniff,sniff?
      (c.security==='WEP'?'Broken WEP. Readable sample “two teas”.':'Readable sample “two teas” on an open link.'):
      'Unreadable radio sample · ▧ 4F C3. This check covers only the Wi-Fi link.',sniff?'Opened':'Blocked'),
    row('keys','Staff and guest security',staffStrong && guestSafe,!staffStrong?
      (c.security==='WEP'?'WEP is broken.':'Staff need WPA2 or WPA3 and a long, hard-to-guess passphrase.'):
      !guestSafe?'Guests need their own network name and strong password.':'Separate passwords protect staff and guest Wi-Fi.',
      staffStrong && guestSafe?'Secured':'At risk')
  ];
}
export const noteReady=c=>Boolean(c.sharing && c.note.trim().split(/\s+/).length>=4);
function studio(c) {
  const both=c.protocol!=='vendor', fixed=c.reserve===printerMAC;
  const server=c.sharing==='server', p2p=c.sharing==='p2p';
  const away=both && server;
  // The away observation can fail for an explicitly accepted P2P design.
  // It remains a visible failure. Only the service requirement is waived.
  return [
    row('files','Open the client files · both desks',both,both?
      (server?'Both computers opened the NAS folder over SMB.':'Both computers opened Priya’s folder over SMB.'):
      'The vendor app works only on Priya’s Mac. Jo’s Windows PC cannot open the folder.'),
    {...row('away','Jo opens files · Priya away',away,away?'The NAS stayed on the LAN when the laptop left.':
      server?'Jo’s PC cannot use the Mac-only app.':'The folder left with Priya’s laptop. Jo must wait for her to return.'),
      waived:p2p && noteReady(c)},
    row('print','Print from both computers',fixed && c.protocol==='standard',!fixed?
      (c.reserve==='DHCP'?'After restart the printer leased .54. Both queues still use .40.':'That reservation matches another MAC. The printer got .54 instead of .40.'):
      c.protocol==='existing'?'The printer kept .40. Choose a print protocol both desks can use.':
      !both?'Only the Mac printed. The vendor app cannot run on Windows.':'Both queues reached 192.168.6.40 using IPP.'),
    row('pan','Drawing tablet → Priya’s laptop',c.pair==='Priya',c.pair==='Priya'?
      'A stroke appeared on Priya’s screen over Bluetooth.':c.pair==='Jo'?'The stroke appeared at Jo’s desk.':'No Bluetooth pairing.',c.pair==='Priya'?'Paired':'No input'),
    row('note','Sharing decision',noteReady(c),!c.sharing?'Choose a sharing plan at the file shelf.':
      !noteReady(c)?'Write one sentence about why you chose this plan.':'Your reason is recorded with this plan.',noteReady(c)?'Recorded':'Needed')
  ];
}
export const checks=s=>({4:home,5:cafe,6:studio})[s.id](s.config);
const required=s=>checks(s).filter(r=>!r.waived);
export function tally(s) {
  const rows=required(s);
  return {visitId:s.id,cablesUsed:s.parts.length,failedTests:s.failedTests,randomChanges:s.randomChanges,
    observedBeforeFix:s.observedBeforeFix,checksMet:s.tested?rows.filter(r=>r.pass).length:0,checksTotal:rows.length};
}
export function complete(s) {
  const t=tally(s);
  return s.tested && s.observedBeforeFix && t.checksMet===t.checksTotal;
}
function requireMove(condition,message='That action is unavailable.') {
  if(!condition)throw Error(message);
}
export function act(s,key,value=true) {
  const {id,config:c}=s;
  const next={...s,config:{...c},history:[...s.history,[key,value]]};
  if(key==='look'){
    requireMove([0,1,2].includes(value) && !s.prediction);
    next.look=value;
  }else if(key==='review'){
    requireMove(!s.step && value===true);
    next.step=cardCount(id)+1;
  }else if(key==='step'){
    requireMove(value===true && !s.prediction && s.step<=cardCount(id));
    next.step++;
  }else if(key==='predict'){
    requireMove(!s.prediction && s.step===cardCount(id)+1 && ['Yes','No'].includes(value));
    next.prediction=value;
  }else{
    requireMove(s.prediction);
    if(key==='test'){
      requireMove(value===true);
      next.tested=true;
      next.changed=[];
      if(required(s).some(r=>!r.pass)){
        next.failedTests++;
        next.observedBeforeFix=true; // No physical change is possible before the baseline.
      }
    }else if(key==='compare'){
      requireMove(complete(s) && typeof value==='string' && Number.isFinite(Date.parse(value)));
    }else if(key==='hint'){
      requireMove(value===true && s.hint<3);
      next.hint++;
    }else if(key==='sticker'){
      requireMove(id===4 && value===true);
      next.config.sticker=true;
    }else{
      requireMove(s.observedBeforeFix,'Run the tester first to see the fault.');
      if(key==='buy'){
        requireMove((id===4 && ['modem','cable'].includes(value)) || (id===6 && value==='nas'));
        requireMove(prices[value]<=balance(s),'Over budget. No money spent.');
        next.parts=[...s.parts,value];
      }else if(key==='note'){
        requireMove(id===6 && c.sharing && typeof value==='string' && value.length<=600);
        next.config.note=value;
        // Keep the latest exact wording, not a keystroke log.
        if(s.history.at(-1)?.[0]==='note')next.history.splice(-2,1);
        next.tested=false;
      }else{
        requireMove(Object.hasOwn(options[id],key) && options[id][key].includes(value));
        if(key==='register')requireMove(c.sticker,'Read the WAN sticker before calling the ISP.');
        if(key==='sharing' && value==='server')requireMove(s.parts.includes('nas'),'Buy the file server in the tool bag first.');
        if(c[key]===value)return s;
        if(key==='sharing')next.config.note='';
        // A second change to the same setting between tests counts once per
        // extra change. Unplugging a just-connected lead counts too.
        if(s.changed.includes(key))next.randomChanges++;
        else next.changed=[...s.changed,key];
        next.config[key]=value;
        next.tested=false;
      }
    }
  }
  return next;
}

// Store the event stream only. A lightweight integrity check also detects a
// truncated but syntactically valid save. This is local recovery, not security.
function checksum(data) {
  let hash=2166136261;
  for(let i=0;i<data.length;i++)hash=Math.imul(hash^data.charCodeAt(i),16777619);
  return hash>>>0;
}
export function encode(s) {
  const record=[1,s.id,s.history];
  return JSON.stringify([...record,checksum(JSON.stringify(record))]);
}
export function decode(id,raw) {
  if(raw===null)return fresh(id);
  const data=JSON.parse(raw);
  requireMove(Array.isArray(data) && data.length===4 && data[0]===1 && data[1]===id &&
    Array.isArray(data[2]) && checksum(JSON.stringify(data.slice(0,3)))===data[3]);
  return data[2].reduce((s,entry)=>{
    requireMove(Array.isArray(entry) && entry.length===2 && typeof entry[0]==='string');
    return act(s,...entry);
  },fresh(id));
}

// A review can only accompany its own return. Losing this optional local
// detail never prevents settlement of a valid result in the shared format.
export function reviewedPrediction(storage,result){
  const id=Number(result?.visitId);
  if(![4,5,6].includes(id))return false;
  try{
    const s=decode(id,storage.getItem(saveKey(id)));
    const [key,time]=s.history.at(-1)??[];
    return key==='compare' && time===result.completedAt && complete(s) &&
      Object.entries(tally(s)).every(([k,v])=>v===result[k]);
  }catch{return false;}
}
