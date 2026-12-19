// Run with node check-journey.mjs. All fixtures are synthetic. No network requests.
import assert from 'node:assert/strict';
import {readFileSync, realpathSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sep} from 'node:path';
import {buildCourse, files, sprintPath, classDay, fresh, save, readSave, schedule, dueChecks, complete,
  nextStop, streak, cityProgress, SAVE_KEY, CITY_KEY} from './stops.js';

const base = new URL('./', import.meta.url);
const root = realpathSync(fileURLToPath(new URL('../',base))) + sep;
const sprintURL = new URL(sprintPath,base);
const read = url => readFileSync(new URL(url,base), 'utf8');
const data = files.map(f => JSON.parse(read(f)));
const units = buildCourse(...data);
const sprint = units[3];
const stops = units.flatMap(s => s.stops);
assert.equal(units.length,16);
assert.equal(new Set(stops.map(s => s.id)).size,stops.length);
units.forEach(({id,title},i) => {
  assert.equal(id, 'ibds-26-s' + String(i+1).padStart(2,'0'));
  assert.equal(title,data[0].sprints[i].title);
});
console.log('PASS  16 canonical sprints, unique stop IDs');
const html = read(new URL('index.html',sprintURL));
const cards = [...html.matchAll(/<article\b[^>]*id="(ibds-26-s04-d\d+)"[^>]*>([\s\S]*?)<\/article>/g)];
const urls = s => [s.href, s.pdf].filter(Boolean).map(u => new URL(u,base).href);
const games = data[2].games.map(g => new URL('../'+g.url,base).href);
const extras = new Set([...games, ...['../case-brief.txt','../assessment/assignment.html','../sprints/service-offline/'].map(f => new URL(f,base).href)]);
const allCardURLs = [];
assert.deepEqual(sprint.groups.slice(0,6).map(g=>g.label),['L1','L2','L3','L4','L5','L6']);
assert.deepEqual(cards.map(c=>c[1]),data[1].lessons.filter(l=>l.block==='networks' && l.visible).map(l=>l.id));
for (const [,id,body] of cards) {
  const real = [...body.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => new URL(m[1],sprintURL).href);
  const group = sprint.stops.filter(s => s.id.startsWith(id+'-'));
  const actual = group.flatMap(urls);
  assert.deepEqual(actual.filter(link => real.includes(link)).sort(),real.sort(),id+' links');
  assert.equal(group.filter(s=>s.type==='Check').length,1);
  assert.equal(group.filter(s=>s.pdf && s.type==='Learn').length,1);
  allCardURLs.push(...real);
}
const network = sprint.stops;
const links = network.flatMap(urls);
for (const u of links) assert(allCardURLs.includes(u) || extras.has(u), 'Unexpected sprint URL '+u);
for (const u of games) assert(links.includes(u),'Missing catalogue activity '+u);
assert.deepEqual(network.filter(s=>s.locked).map(s=>s.group),['L2']);
assert(network.filter(s=>s.group==='L2').every(s=>s.locked || games.includes(urls(s)[0])));
assert.deepEqual(network.filter(s=>s.type==='Watch').map(s=>s.href).sort(), allCardURLs.filter(u=>u.includes('youtube.com')).sort());
assert.deepEqual(network.filter(s=>s.type==='Check').map(s=>s.href).sort(), allCardURLs.filter(u=>u.includes('docs.google.com')).sort());
assert.equal(network.filter(s=>!s.locked && !s.href).map(s=>s.id).join(), 'write');
assert.equal(new Set(network.map(s=>s.type)).size,8);
console.log(`PASS  s04 · ${sprint.count} available stops, ${allCardURLs.length} links across ${cards.length} lesson cards, all ${games.length} catalogue activities. L2 source gap explicit.`);

const local = new Set();
function resolveLocal(value, from=base) {
  const url = new URL(value,from);
  if (url.protocol === 'https:') return;
  assert.equal(url.protocol,'file:');
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  const path = realpathSync(fileURLToPath(url));
  assert(path.startsWith(root) && statSync(path).isFile(),path);
  if (url.hash) assert(readFileSync(path,'utf8').includes('id="'+url.hash.slice(1)+'"'),url.href);
  local.add(url.href);
}
for (const s of stops) for (const u of urls(s)) resolveLocal(u);
for (const f of files) resolveLocal(f);
for (const file of ['index.html','connects.html','journey.js','journey.css','stops.js']) {
  resolveLocal(file);
  const text = read(file);
  const matches = file.endsWith('.html') ? text.matchAll(/(?:src|href)="([^"#]+)"/g) :
    file.endsWith('.css') ? text.matchAll(/url\(([^)]+)\)/g) : text.matchAll(/from '([^']+)'/g);
  for (const [,url] of matches) resolveLocal(url);
}
console.log(`PASS  ${local.size} local targets including files, directory indexes, assets and fragments`);

const date='2026-12-19';
assert.equal(classDay('?today='+date),date);
assert.equal(classDay('?today=2026-02-30',new Date('2026-03-01T01:00Z')),'2026-02-28');
assert.equal(classDay('?today=2028-02-29'),'2028-02-29');
const state=fresh();
const [first,second]=network;
const [a,b]=network.filter(s=>s.type==='Check');
complete(state,a,date);
assert.deepEqual(schedule(state,a),['2026-12-21','2026-12-26','2027-01-18']);
assert.equal(dueChecks(network,state,'2026-12-20').length,0);
for (const day of ['2026-12-21','2026-12-26','2027-01-18']) {
  assert.deepEqual(dueChecks(network,state,day),[a]);
  complete(state,a,day);
  assert.equal(dueChecks(network,state,day).length,0);
}
assert.deepEqual(schedule(state,a),[]);
assert.equal(state.done[a.id],date);
complete(state,b,date);
complete(state,b,'2026-12-28');
assert.deepEqual(schedule(state,b),['2027-01-18']);
const dst=fresh();
complete(dst,a,'2026-03-07');
assert.deepEqual(schedule(dst,a),['2026-03-09','2026-03-14','2026-04-06']);
console.log('PASS  +2, +7, +30 calendar days, late reviews, Halifax dates, daylight saving and ?today');

const progress=fresh();
assert.equal(nextStop(network,progress,date),first);
complete(progress,first,date);
assert.equal(nextStop(network,progress,date),second);
network.filter(s=>s.group==='L1').forEach(s=>complete(progress,s,date));
assert.equal(nextStop(network,progress,date),network.find(s=>s.group==='L2' && !s.locked));
complete(progress,b,'2026-12-20');
assert.equal(streak(progress.days,'2026-12-20'),2);
assert.equal(dueChecks(network,progress,'2026-12-22').length,2);
assert.equal(nextStop(network,progress,'2026-12-22'),a);
complete(progress,a,'2026-12-22');
assert.equal(nextStop(network,progress,'2026-12-22'),b);
const finished=fresh();
network.forEach(s=>complete(finished,s,date));
assert.equal(nextStop(network,finished,date),undefined);
assert.equal(Object.keys(finished.done).length,sprint.count);
console.log('PASS  next stop, locked skip, streak, oldest review first and route completion');

const store=new Map();
const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
assert.deepEqual(readSave(storage,stops),fresh());
progress.sent[a.id]=date;
save(storage,progress);
assert.deepEqual([...store.keys()],[SAVE_KEY]);
assert.deepEqual(readSave(storage,stops),progress);
assert.equal(cityProgress(storage),null);
const city=JSON.stringify({paid:{1:{submitted:['a','b','c'],sentToForm:'2026-12-19T00:00:00Z'},2:{submitted:null}}});
store.set(CITY_KEY,city);
assert.deepEqual(cityProgress(storage),{paid:2,done:1,sent:1});
assert.equal(store.get(CITY_KEY),city);
assert.deepEqual(Object.keys(JSON.parse(store.get(SAVE_KEY))).sort(),['days','done','reviews','sent']);
console.log('PASS  save/load, self-reported sends and read-only city totals');
