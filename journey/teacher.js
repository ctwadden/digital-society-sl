import {activeTerm,classDay,finalIA} from './stops.js';
const {routes,forms,switches,flags} = globalThis.JOURNEY_DATA;
const today = classDay(location.search);
const term = activeTerm(today);
const $ = id => document.getElementById(id);
const date = d => new Date(d).toLocaleDateString('en-CA',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
function row(target,name,status,live) {
  const tr = $(target).insertRow();
  const th = document.createElement('th');
  th.scope = 'row';
  th.textContent = name;
  tr.append(th);
  const td = tr.insertCell();
  td.textContent = status;
  if (live) td.className = 'on';
}
const live = forms.filter(f=>f.status.startsWith('Live')).length;
$('summary').textContent = live+' of '+forms.length+' activities have a responder link. This is separate from release status.';
for (const f of forms) row('forms',f.title,f.status,f.status.startsWith('Live'));
for (const s of switches) row('switches',s.title,s.visible?'Open':'Not open yet',s.visible);
$('extra').textContent = 'No individual switch for '+forms.filter(f=>!f.switch).map(f=>f.title).join(', ')+'. School follows sprint 04. AI has its own switch. Robots follows 05. The review library follows Practice library. Health has its own switch, and its Hospital game and quick questions stay locked until April.';
$('week').textContent = date(today)+' · Halifax';
const isOpen = term?.key==='revision' ? ['s14','s15','s16'].some(k => routes[k].open) : routes[term?.key]?.open;
$('today').textContent = (term ? term.title+' · '+term.dates+' · '+(isOpen?'Open':'Not open yet') : 'No sprint scheduled today')+
  ' · IA final '+date(finalIA)+' · IA workspace '+(flags['ia-workspace']?'open':'not open yet');
if (location.search.includes('today=')) $('return').href = './?today='+today;
