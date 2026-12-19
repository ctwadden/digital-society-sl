import {people} from './catalogue.js'
const paths={
  time:'M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
  heart:'M12 21 4 13C-3 6 7 0 12 7c5-7 15-1 8 6z',
  pulse:'M2 12h5l3-8 4 16 3-8h5',
  video:'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h5',
  sort:'M3 6h12M3 12h9M3 18h6M19 4v16m-3-3 3 3 3-3',
  phone:'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-4 2Q5 18 3 7q-1-4 2-4',
  device:'M6 3h12v18H6zM10 17h4',
  text:'M3 4h18v14H9l-5 4v-4H3zM7 9h10M7 13h7',
  eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  disk:'M3 4h18v7H3zM3 14h18v7H3zM7 7h1M7 17h1',
  mail:'M2 5h20v14H2zM2 6l10 7L22 6',
  network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4H5v4m7-4h7v4',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  help:'M3 15v-4a9 9 0 0 1 18 0v4M3 12h4v6H3zM21 12h-4v6h4q0 4-9 4',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0M3 5l1 1 2-3',
  arrow:'M4 12h16M14 6l6 6-6 6',plus:'M5 12h14M12 5v14',check:'M4 12l5 5L20 6',
  restart:'M4 10a8 8 0 1 1 1 7M4 4v6h6',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  link:'M13 3h8v8M21 3l-9 9M9 5H4v15h15v-5',info:'M12 11v6m0-10v.3M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  copy:'M8 8h12v13H8zM4 16V3h12',flag:'M5 22V3q3-2 7 0t8 0v11q-4 2-8 0t-7 0'
}
export const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
export function portrait(id){
  const n=Object.keys(people).indexOf(id)
  return '<span aria-hidden="true" class="portrait" style="background-position:'+(n%3)*50+'% '+Math.floor(n/3)*50+'%"></span>'
}
export function face(r){
  const path=r.mood>0?'M6 13q6 9 12 0':r.mood<0?'M6 17q6-8 12 0':'M7 15h10'
  return '<svg viewBox="0 0 24 24" class="face tone'+r.mood+'" aria-label="'+r.label+'" role="img"><circle cx="12" cy="12" r="11" fill="currentColor"/><g fill="#16373a"><circle cx="8" cy="9" r="1.6"/><circle cx="16" cy="9" r="1.6"/></g><path d="'+path+'" stroke="#16373a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
}
export const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
export const button=(action,content,cls='',val='',attrs='')=>'<button class="'+cls+'" data-action="'+action+'" data-val="'+val+'" '+attrs+'>'+content+'</button>'
