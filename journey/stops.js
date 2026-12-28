export const SAVE_KEY = 'ibds.journey.v1';
export const intervals = [2, 7, 30];
export const plan = [
  ['return','Jan 4','01-04','01-04','Re-entry','Find your way back through Bellwater.'],
  ['education','Jan 11–22','01-11','01-22','Education · 4.5A','Who gets to learn when school moves online?'],
  ['health','Jan 25 – Feb 19','01-25','02-19','Health · 4.4','Can a shorter wait leave patients further from care?'],
  ['exams','Jan 26–29','01-26','01-29','Exams','Trace a system from memory before you check your notes.'],
  ['ai','Feb 23 – Mar 15','02-23','03-15','AI · 3.6','Would you trust a sorter trained on just one neighbourhood?'],
  ['robots','Mar 22 – Apr 5','03-22','04-05','Robots · 3.7','Who takes responsibility when a delivery robot gets it wrong?'],
  ['revision','Apr 6 – May 13','04-06','05-13','Short lessons, mocks and revision','Build an argument from sources, then repair one weak link.']
].map(([key,dates,start,end,title,question]) => ({key,dates,start:'2027-'+start,end:'2027-'+end,title,question}));
export const finalIA = '2027-03-19';
export const activeTerm = day => plan.filter(t => t.start <= day && day <= t.end).pop();
export const validDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s)
  && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
export function classDay(search='', now=new Date()) {
  const override = new URLSearchParams(search).get('today');
  if (validDay(override)) return override;
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Halifax',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  return ['year','month','day'].map(k => parts.find(p => p.type === k).value).join('-');
}
export const plusDays = (day,n) => new Date(Date.parse(day) + n*86400000).toISOString().slice(0,10);
export const fresh = () => ({done:{}, cards:{}, sent:{}});
export function readSave(storage, stops, bank) {
  const state = fresh();
  let raw;
  try { raw = JSON.parse(storage?.getItem(SAVE_KEY) || 'null'); } catch { return state; }
  if (!raw) return state;
  for (const {id,type} of stops) {
    if (validDay(raw.done?.[id])) state.done[id] = raw.done[id];
    if (type === 'Check' && validDay(raw.sent?.[id])) state.sent[id] = raw.sent[id];
  }
  for (const questions of Object.values(bank)) for (const {id} of questions) {
    const c = raw.cards?.[id];
    if (validDay(c?.first) && Number.isInteger(c.stage) && c.stage >= 0 && c.stage <= 3 &&
        (!c.retry || validDay(c.retry))) state.cards[id] = {first:c.first, stage:c.stage, retry:c.retry || null};
  }
  return state;
}
export function save(storage,state) { storage.setItem(SAVE_KEY, JSON.stringify(state)); }
export function schedule(card) {
  if (!card) return [];
  const dates = intervals.slice(card.stage).map(n => plusDays(card.first,n));
  return [...new Set([...(card.retry ? [card.retry] : []), ...dates])].sort();
}
export function answer(state, id, right, day) {
  const c = state.cards[id] ||= {first:day, stage:0, retry:null};
  // A retry is extra practice. A late answer covers all elapsed milestones once.
  while (c.stage < intervals.length && plusDays(c.first, intervals[c.stage]) <= day) c.stage++;
  if (!right) c.retry = plusDays(day,1);
  else if (c.retry && c.retry <= day) c.retry = null;
}
export function dueChecks(stops, state, bank, day) {
  return stops.filter(s => s.quiz && !s.locked).flatMap(stop => bank[stop.quiz].map(question =>
    ({stop,question,date:schedule(state.cards[question.id])[0]}))).filter(row => row.date <= day)
    .sort((a,b) => a.date.localeCompare(b.date));
}
export function gameState(stop, games) {
  const g = games[stop.game];
  return stop.mission ? g?.missions?.[stop.mission-1] : g;
}
export function finished(stop, state, games, bank) {
  if (stop.quiz) return bank[stop.quiz].every(q => state.cards[q.id]);
  return !!(gameState(stop,games)?.finished || state.done[stop.id]);
}
export function nextStop(stops, state, games, bank, due) {
  return due[0]?.stop || stops.find(s => !s.locked && !finished(s,state,games,bank));
}
