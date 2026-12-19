import {events,levels,people,glossary,concepts} from './content.js';
import {mood,signed} from './school.js';
const paths={
 bell:'M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4zM10 21q2 2 4 0M12 1v2',
 Network:'M2 8Q12-1 22 8M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.1',
 Devices:'M4 5h16v12H4zM2 20h20M9 17h6',
 Platforms:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
 Policy:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
 People:'M2 20v-2q0-5 6-5t6 5v2M8 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M16 4q7 3 0 7M17 14q5 0 5 6',
 Bells:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v6l4 2',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14M5 19 19 5',
 check:'M4 12l5 5L20 6',add:'M5 12h14M12 5v14',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 wallet:'M3 7h18v14H3zM3 7l14-4v4M21 12h-6v4h6',list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 flag:'M5 22V3q5-3 9 0 4 2 7 0v11q-4 2-8 0-4-2-8 0',cloud:'M7 19a5 5 0 1 1 0-10 6 6 0 1 1 12 2 4 4 0 1 1-1 8z',
 home:'M2 11 12 3l10 8M5 9v12h14V9m-9 12v-7h4v7',pen:'M3 21l1-6L17 2l5 5L9 20zM14 5l5 5',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M12 6a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
 play:'M6 4l14 8-14 8z',pause:'M8 5v14M16 5v14',skip:'M4 5l11 7-11 7zM19 5v14',
 copy:'M9 8h12v13H9zM5 16H3V3h12v2',send:'M2 10 22 2l-8 20-3-9zM11 13 21 3',
 wifi:'M2 8Q12-1 22 8M5 12q7-7 14 0M8 16q4-4 8 0M12 20h.1',
 isp:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 filter:'M2 4h20l-8 9v6l-4 2v-8z',guest:'M9 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M2 20q0-6 7-6t7 6M16 9h6m-3-3v6'
};
export const icon=(key,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]||paths.book}"/></svg>`;
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const button=(action,text,cls='',attrs='')=>`<button type="button" data-do="${action}" class="${cls}" ${attrs}>${text}</button>`;
export const next=(action,text)=>button(action,text+icon('right'),'primary');
export const tag=text=>`<div class="eyebrow">${text}</div>`;
export const title=(small,big)=>tag(small)+`<h2>${big}</h2>`;
export function avatar(i,n=0){
  const face=['#b76c44','#f1be8e','#e6a371','#84452a','#f1bb88','#bc774b','#f3b379','#945634','#e9b17a'][i];
  const shirt=['#e7773f','#497c98','#38836e','#466075','#c75e42','#906496','#248974','#4c6393','#7d6351'][i];
  const hair=['#412e27','#945b34','#583623','#363339','#272731','#61352a','#a3693b','#3f2e2c','#dad6c5'][i];
  return `<svg class="portrait" aria-hidden="true" viewBox="0 0 50 50"><circle cx="25" cy="25" r="25" fill="${['#f5d6a0','#c5e2dc','#f7c5ad'][i%3]}"/>
  <path d="M5 50Q7 35 25 35T45 50" fill="${shirt}"/><path d="M20 30v8q5 8 10 0v-8" fill="${face}"/>
  <path d="M10 27V18Q9 4 25 5T40 22V${[0,4,7].includes(i)?35:27}H10" fill="${hair}"/>
  <rect x="12" y="10" width="26" height="26" rx="12" fill="${face}"/>
  <path d="M10 20Q8 3 26 5Q42 6 39 21L32 13Q22 18 10 20" fill="${hair}"/>
  ${[1,3,8].includes(i)?'<path d="M13 21h10v5H13zM27 21h10v5H27zM23 22h4" fill="none" stroke="#203b39" stroke-width="1.4"/>':''}
  <g fill="#35241f"><circle cx="19" cy="23" r="1.45"/><circle cx="31" cy="23" r="1.45"/></g>
  <path d="M21 30q4 ${n>0?4:n<0?-3:1} 8 0" stroke="#512e25" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`;
}
export function quote(i,t){
  const n=t?.moods[i]||0;
  return `<div class="voice">${avatar(i,n)}<div><b>${people[i][0]}</b> <small>${t?mood(n)+' · '+signed(n):people[i][1]}</small><p>“${t?t.quotes[i].trim():people[i][2]}”</p></div></div>`;
}
export function caseCard(i){
  const c=events[i];
  return `<article class="case">${tag(icon('book',17)+' This really happened')}<h3>${c.name}</h3><b>${c.place}</b><p>${c.fact}</p><p>${c.link}</p><a href="${c.url}" data-verify target="_blank" rel="noopener noreferrer">${c.source} ↗</a></article>`;
}
export const guide=()=>`<p>In class one, plan and run four terms. In class two, audit a school app and build your pitch. Use a third class for the inquiry and Friday panel if needed.</p>
<h3>How to plan</h3><p>Choose a card. Predict what changes in the task and explain your SAMR tag. Pick a bell schedule each term. Watch the peak and listen to people before changing course.</p>
<p>Purchases last all year. Schedule costs apply each term. Bellwater’s prices, loads and indicators are fictional. A smaller mood number means more concern.</p>
<h3>The SAMR model</h3>${Object.values(levels).map(([l,d])=>`<p><b>${l}</b> · ${d}</p>`).join('')}
<h3>Words to know</h3>${Object.entries({...glossary,...concepts}).map(([l,d])=>`<details><summary>${l}</summary><p>${d}</p></details>`).join('')}`;
