import {activeTerm,classDay,finalIA,iaDays,waiting,openFor,closedText,dayName} from './stops.js';
const {routes,course,forms,switches} = globalThis.JOURNEY_DATA;
const today = classDay(location.search);
openFor(routes,course,today);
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
const state = s => !s.visible ? 'Closed'+(s.closed ? ' · '+s.closed : '') : waiting(s,today) ? closedText(s,today) : s.opens ? 'Open since '+dayName(s.opens) : 'Open';
for (const s of switches) row('switches',s.title,state(s),s.visible && !waiting(s,today));
// Each date once: the switches that carry it, then the April stops that have their own class day.
const dated = {};
for (const s of switches) if (s.visible && s.opens) (dated[s.opens] ||= []).push(s.title);
for (const s of routes.april.stops) if (s.day && s.opens) (dated[s.opens] ||= []).push(s.group.split(' · ')[0]+' · '+s.title);
for (const [day,items] of Object.entries(dated).sort()) row('dates',dayName(day),items.join('; ')+(day <= today ? ' (open)' : ''),day <= today);
$('extra').textContent = 'No individual switch for '+forms.filter(f=>!f.switch).map(f=>f.title).join(', ')+'. School follows sprint 04. AI and Robots each have their own switch. The review library follows Practice library. Health has its own switch. Its Hospital simulation and quick questions share one dated switch.';
$('week').textContent = date(today)+' · Halifax';
const isOpen = term?.key==='revision' ? ['s14','s15','s16'].some(k => routes[k].open) : routes[term?.key]?.open;
$('today').textContent = (term ? term.title+' · '+(term.key==='ia' ? 'Class '+(iaDays.indexOf(today)+1)+' of 18' : term.dates)+' · '+(isOpen?'Open':'Closed') : 'No sprint scheduled today')+
  ' · IA final '+date(finalIA)+' · IA workspace '+(routes.ia.open?'open':closedText(routes.ia,today).toLowerCase().replace(/^opens (\w)/,(_,c)=>'opens '+c.toUpperCase()));
if (location.search.includes('today=')) $('return').href = './?today='+today;
