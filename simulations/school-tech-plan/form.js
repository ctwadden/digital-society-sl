import {goals,people,events,useFor} from './content.js';
import {history,planLine,signed} from './school.js';
import {source} from './coaching.js';
// Replace null with the responder configuration when the teacher supplies it.
// {url:'https://docs.google.com/forms/d/e/FORM_ID/viewform', entries:{
//   goal:'entry.GOAL', plan:'entry.TERM_SUMMARIES', samr:'entry.TAGS_AND_REASONS',
//   impacts:'entry.MOOD_CHANGES', audit:'entry.REAL_APP', pitch:'entry.PANEL_PITCH',
//   case:'entry.REAL_CASE_AND_URL', inquiry:'entry.QUESTION_DRAFT'}}
// Use eight paragraph fields. Replace each entry.* with a numeric entry key.
// Never add student identity, account, class list or browser metadata.
export const config={FORM: {url:'https://docs.google.com/forms/d/e/1FAIpQLScw0jUVLgpwy1V9FHJEuVgssbh29VY3wnPTvKI4CzTqtswkcg/viewform', entries:{goal:'entry.846090048', plan:'entry.359153139', samr:'entry.1512357670', impacts:'entry.219155851', case:'entry.2105797109', audit:'entry.824693187', pitch:'entry.1722862336', inquiry:'entry.662790247'}}};
export const keys=['goal','plan','samr','impacts','audit','pitch','case','inquiry'];
export function fields(s){
  const w=s.writing,c=source(w),year=history(s);
  const lines=map=>Object.entries(map).map(([k,label])=>label+' — '+(w[k]||'…')).join('\n');
  return {
    goal:goals[s.goal]||'',
    plan:year.map(planLine).join('\n'),
    samr:year.flatMap(t=>t.picks.map(p=>`T${t.i+1} ${useFor(p).title}${p.remix?' (remix)':''} · ${p.tag} — ${p.reason}`)).join('\n'),
    impacts:people.map(([name],i)=>name+' · '+year.map(t=>'T'+(t.i+1)+' '+signed(t.changes[i])).join(', ')).join('\n'),
    audit:lines({app:'System',task:'Task',samr:'SAMR',why:'Why',first:'Stakeholder',second:'Stakeholder',collect:'Data',goes:'Destination',sees:'Viewers',risk:'Network risk'}),
    pitch:lines({claim:'Claim',fact:'Simulation',cite:'Case evidence',affected:'Stakeholder',other:'Stakeholder',impact:'Impact',future:'Implication',cost:'Trade-off',judgement:'Judgement'}),
    case:[c.name,c.source,c.place,c.url].filter(Boolean).join(' · '),
    inquiry:lines({event:'Event',eventUrl:'Source',system:'System',group:'Group',place:'Place',concept:'Concept',question:'Inquiry question'})
  };
}
export const copyText=s=>Object.entries(fields(s)).map(([k,v])=>k.toUpperCase()+'\n'+v).join('\n\n');
export function formUrl(data,form=config.FORM,embedded=false){
  if(!form)return null;
  if(!/^https:\/\/docs\.google\.com\/forms\/d\/(?:e\/)?[\w-]+\/viewform$/.test(form.url))return null;
  const u=new URL(form.url);u.searchParams.set('usp','pp_url');
  for(const key of keys){
    const field=form.entries?.[key],value=data[key]||'';
    if(!/^entry\.\d+$/.test(field)||u.searchParams.has(field)||/\S+@\S+\.\S+|\b(?:my name is|student name|learner_id|student id)\b/i.test(value))return null;
    u.searchParams.set(field,value);
  }
  if(embedded)u.searchParams.set('embedded','true');
  // Avoid silently dropping evidence from a long submission.
  return u.href.length>7500?null:u.href;
}
