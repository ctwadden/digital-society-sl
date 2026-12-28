// Use the games’ own pure decoders and replay functions. Only aggregate results
// leave this module. No draft, name, source URL or receipt is copied into Journey.
import * as school from '../simulations/school-tech-plan/school.js';
import * as hospital from '../simulations/hospital-tech/model.js';
import {loadCareer, ready} from '../connect-the-clinic/dist/city/career.js';
import {CITY_KEY} from '../connect-the-clinic/dist/city/job-result.js';
import {CONFIG} from '../simulations/floor-shift/content.mjs';
import {validateBackup} from '../simulations/floor-shift/model.mjs';
import '../simulations/ai-lab/models.js';
import '../simulations/ai-lab/content.js';
import '../simulations/ai-lab/coaching.js';
import '../simulations/ai-lab/state.js';

export async function enableRobots() {
  await import('../simulations/robot-works/model.js');
  await import('../simulations/robot-works/content.js');
  await import('../simulations/robot-works/state.js');
}
const ai = globalThis.Lab;
const pct = n => Math.round(n * 1000) / 10 + '%';
const result = (started, finished, detail='', line='') => ({started:!!started, finished:!!finished, detail, line});
const read = (store, key) => store?.getItem(key) ?? null;
const parse = (store, key) => JSON.parse(read(store, key));

function schoolPlan(store) {
  const s = school.decode(read(store, school.KEY));
  if (!s) return result(false, false);
  const n = s.terms.length;
  const last = n === 4 && school.history(s).at(-1);
  return result(s.goal >= 0, n === 4, n + '/4 terms', !last ? '' :
    `In my school’s fourth term, peak demand was ${last.net.load} Mbps on a ${last.net.capacity} Mbps connection. ${last.net.buffer ? 'Video buffered.' : 'The link kept up.'}`);
}
function hospitalPlan(store) {
  const s = hospital.decode(read(store, hospital.key));
  if (!s) return result(false, false);
  const n = s.year.filter(q => q.choice !== null).length;
  const end = n === 4 && hospital.simulate(s.year).stats;
  return result(s.goal, n === 4, n + '/4 quarters', !end ? '' :
    `In my hospital trial, the wait went from ${hospital.start.wait} to ${end.wait} minutes and rural reach went from ${hospital.start.reach}% to ${end.reach}%.`);
}
function lab(store) {
  const s = ai.decode(read(store, ai.key));
  if (!s) return result(false, false);
  const missions = ai.missions.map((_,i) => result(s.phase[i] || s.predictions[i] >= 0, ai.done(s,i)));
  const n = ai.completed(s);
  return {...result(s.screen !== 'entry' || s.before.trim(), n === 5, n + '/5 missions', n < 5 ? '' :
    `My sorter’s test accuracy went from ${pct(ai.fit(s.labels,false,false).accuracy)} to ${pct(ai.fit(s.labels,true,false).accuracy)} when I added harbour examples.`), missions};
}
function robots(store) {
  const w = globalThis.Works;
  if (!w) return result(false, false);
  const {state:s, status} = w.load(store);
  if (status !== 'saved') return result(false, false);
  const n = s.jobs.filter((_,i) => w.done(s,i)).length;
  const build = s.jobs[0].last;
  return result(s.before.trim() || s.jobs.some(j => j.phase || j.last), n === 4, n + '/4 jobs',
    n < 4 ? '' : `My delivery robot used ${build.sensors.map(k => w.parts[k].name).join(' and ')}. Its test used a ${w.inspect(0, build).power} W design with ${w.modes[build.auto].name.toLowerCase()} control.`);
}
function city(store) {
  const s = loadCareer({getItem:() => read(store, CITY_KEY)});
  const jobs = Object.values(s.paid).filter(j => ready(j.submitted));
  const sent = jobs.filter(j => j.sentToForm).length;
  const observed = jobs.filter(j => j.result.observedBeforeFix).length;
  return {...result(s.owned.length || Object.keys(s.paid).length, jobs.length === 6,
    jobs.length + '/6 jobs' + (sent ? ' · Sent to my teacher · ' + sent + '/6 logs' : ''),
    jobs.length < 6 ? '' : `I logged six Lantern Line repairs and observed the fault before fixing it on ${observed} of them.`), sent};
}
function device(store) {
  const v2 = read(store,'d2i-progress-v2');
  const s = JSON.parse(v2 || read(store,'d2i-progress-v1'));
  const drafts = !s && parse(store, 'd2i-drafts-v1');
  if (!Array.isArray(s?.finished)) return result(typeof drafts?.answer === 'string' && drafts.answer.trim(), false);
  const stages = new Set(s.finished.filter(n => Number.isInteger(n) && n >= 1 && n <= 8));
  if (!['TCP','UDP'].every(t => Array.isArray(s.transportRuns) && s.transportRuns.includes(t))) stages.delete(5);
  return result(s.stage > 0 || s.finished.length, stages.size === 8, stages.size + '/8 stages');
}
function floor(store) {
  const raw = read(store, CONFIG.storageKey);
  if (!raw) return result(false, false);
  const s = validateBackup(JSON.parse(raw));
  return result(s.screen !== 'welcome' || s.attempts.length, s.attempts.some(a => a.kind === 'transfer'),
    s.attempts.length + ' recorded quotes');
}
function clinic(store) {
  const visits = [1,2,3].filter(n => read(store, 'lanternline.3d.completed.visit'+n+'.v1') === '1').length;
  return result(visits || [2,3].some(n => {
    const log = parse(store, 'lanternline.3d-prototype.visit'+n+'.v1');
    return Array.isArray(log) && log.length;
  }), visits === 3, visits+'/3 visits');
}
function opening(store) {
  const snapshot = parse(store, 'riverbend.clinic.opening.v1.snapshot');
  const s = snapshot?.format === 'riverbend-save-envelope-v1' && snapshot.state;
  return result(s?.revision > 0, s?.field?.client?.settlement);
}
function packets(store) {
  const best = parse(store, 'packetRun.best.v1');
  const played = ['text','email','amazon','video','boss'].filter(k => Number.isFinite(best?.[k]?.score));
  return result(played.length, played.includes('boss'), played.length + '/5 runs');
}
const lesson = key => store => result(read(store,key) === '1', false, read(store,key) === '1' ? 'Lesson finished' : '');
const readers = {
  'school-tech-plan':schoolPlan, 'hospital-tech':hospitalPlan, 'ai-lab':lab, 'robot-works':robots,
  'lantern-city':city, 'device-to-internet':device, 'floor-shift':floor, 'clinic-3d':clinic,
  'opening-shift':opening, 'packet-run':packets, 'house-rules':lesson('hr-lesson-done'),
  'packet-race':lesson('pr-lesson-networks-done'), 'city-tour':cityTour, 'case-run':caseRun, 'bellwater-gazette':gazette
};
function cityTour(store) {
  const stops = Object.values(parse(store, 'ds-city-tour-v1')?.stops || {});
  const lit = stops.filter(s => s?.done === true).length;
  return result(stops.length, lit === 15, lit + '/15 lamps');
}
function caseRun(store) {
  const cases = Object.values(parse(store, 'ds-case-run-v1')?.cases || {});
  const run = cases.filter(c => c?.done === true).length;
  return result(cases.length, run === 10, run + '/10 cases');
}
function gazette(store) {
  const editions = Object.values(parse(store, 'ds-gazette-v1')?.ed || {});
  const printed = editions.filter(e => e?.done === true).length;
  return result(editions.length, printed === 3, printed + '/3 editions');
}
export function readGames(storage) {
  const progress = {};
  for (const [id, reader] of Object.entries(readers)) {
    try { progress[id] = reader(storage); }
    catch { progress[id] = result(false,false); }
  }
  return progress;
}
export const jobs = [
  ['lantern-city','Lantern Line technician','Finish six city job logs.','technician'],
  ['school-tech-plan','School tech lead','Run four terms at school.','ruiz'],
  ['hospital-tech','Hospital digital lead','Respond to four hospital events.','priya'],
  ['ai-lab','AI analyst','Finish all five lab missions.','rosa'],
  ['robot-works','Robotics engineer','Finish four robot jobs.','jo']
];
export function career(progress) {
  return jobs.map(([id,title,goal,portrait]) => ({id,title,goal,portrait,...progress[id]}));
}
