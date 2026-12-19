// Only public catalogue data comes in. Completion dates stay in this browser.
export const SAVE_KEY = 'ibds.journey.v1';
export const CITY_KEY = 'lanternline.city.v1';
export const sprintPath = '../sprints/computers-networks-education/';
export const files = ['sprints.json', 'sprint04.json', 'games.json'].map(f => '../course-home/' + f);
export const intervals = [2, 7, 30];

const previews = {
  1: [['Case', 'Who owns your face?', 'case-file-01/'], ['Learn', 'Enter the Inquiry', 'enter-the-inquiry.html']],
  2: [['Learn', 'Identity under the lens', 'sprints/identity-connected-concepts/'], ['Case', 'Social media under 16', 'case-file-02/']],
  3: [['Learn', 'Redesign the feed', 'sprints/redesign-the-feed/'], ['Lab', 'Who shapes your feed?', 'who-shapes-your-feed/'], ['Learn', 'Algorithms, rules and consequences', 'algo-unit/']],
  5: [['Case', 'Robotaxi testing', 'newsroom/#story-11'], ['Case', 'Robots on the Moon', 'newsroom/#story-18']],
  6: [['Case', 'AI music on Tidal', 'newsroom/#story-6'], ['Lab', 'Seven lenses on participation', 'concepts-command-lab/']],
  7: [['Case', 'The Cape Breton data centre', 'newsroom/#story-16'], ['Case', 'Planning a Belgian data centre', 'newsroom/#story-5']],
  8: [['Learn', 'Draft an inquiry question', 'ia-inquiry-question-starter/'], ['Lab', 'Operation 7 student dossier', 'operation-7-dossier.html']],
  9: [['Learn', 'Compare three sample responses', 'operation-7-calibration.html'], ['Write', 'Lift · repair a Paper 1 answer', 'lift/']],
  10: [['Write', 'Paper 2 · compare sources', 'sprints/redesign-the-feed/paper-practice.html#p2']],
  11: [['Learn', 'IA inquiry question starter', 'ia-inquiry-question-starter/'], ['Lab', 'Four lenses → three sources', 'lessons/source-power-criterion-b/']],
  14: [['Write', 'Thread · Paper 1 part (c)', 'thread/'], ['Learn', 'Paper 1 paragraph planner', 'paper1-planner.txt']],
  15: [['Write', 'Thread · Paper 2', 'thread/'], ['Write', 'Lift · Paper 2 and evidence', 'lift/']]
};

export const places = {
  3: [['shop', 'Economics and business', 'Ad market']],
  4: [['school', 'Education', 'Bellwater School'], ['health', 'Health', 'Harbour Street Clinic']],
  5: [['shop', 'Economics and business', 'Robotaxi depot']],
  6: [['music', 'Culture', 'Music studio'], ['hall', 'Politics', 'Town hall']],
  7: [['tree', 'Environment', 'Coastal data centre']]
};

export function region(n) {
  if (n <= 2) return 'Foundations';
  if (n <= 7) return 'Content districts';
  if (n === 8) return 'Practice inquiry';
  if (n >= 11 && n <= 13) return 'The IA mountain';
  return n === 16 ? 'Summit' : 'Exam roads';
}

function networkRoute(lessons, games) {
  const activity = (game, prefix) => ({
    id: prefix + '-' + game.id, type: game.category === 'quick' || game.category === 'story' ? 'Game' : 'Lab',
    title: game.title, href: '../' + game.url, note: game.description, city: game.id === 'game-lantern-city',
    security: game.category === 'security'
  });
  const groups = lessons.filter(l => l.block === 'networks').map(l => {
    const stops = [];
    const {id, number, title} = l;
    if (l.visible) {
      for (const v of l.videos) stops.push({
        id: id + '-' + v.youtube_id, type: 'Watch', title: v.title,
        href: 'https://www.youtube.com/watch?v=' + v.youtube_id, note: l.i_can
      });
      stops.push({id: id + '-learn', type: 'Learn', title: 'L' + number + ' workbook',
        href: sprintPath + l.workbook_url, pdf: sprintPath + l.pdf_url, note: l.i_can});
      for (const item of l.games) {
        const game = games.find(g => '../../' + g.url === item.url);
        stops.push({...activity(game, id), title: item.title});
      }
    } else {
      stops.push({id: id + '-learn', type: 'Learn', title: 'L' + number + ' workbook', locked: true,
        note: 'The course page has no video, workbook or check for this lesson yet. Try the network jobs below.'});
    }
    if (number === 2 || number === 6) {
      const category = number === 2 ? 'story' : 'security';
      for (const g of games.filter(g => g.category === category)) stops.push(activity(g, id));
    }
    if (l.visible && l.student_url) stops.push({id: id + '-check', type: 'Check', title: 'L' + number + ' check',
      href: l.student_url, note: 'Try to recall the lesson first. Use the lesson Form with your school account. Only submit when your teacher asks.'});
    return {label: 'L' + number, title, stops};
  });
  groups.push({label: 'Fieldwork', title: 'From the clinic to the classroom', stops: [
    {id: 'case', type: 'Case', title: 'The British Library outage', href: '../case-brief.txt',
      note: 'Which service would you restore first? Use a fact from the case to explain who would benefit.'},
    {id: 'write', type: 'Write', title: 'Paper 1 · Networks in education'},
    {id: 'show', type: 'Show it', title: 'British Library source-lens dossier', href: '../assessment/assignment.html',
      note: 'Use the course assignment to build and defend your judgement. Follow your teacher’s hand-in instructions.'}
  ]});
  groups.push({label: 'Extra', title: 'Computer practice', extra: true, stops: [
    ...games.filter(g => ['sim-cpu-bench', 'sim-floor-shift'].includes(g.id)).map(g => activity(g, 'computers')),
    {id: 'outage', type: 'Learn', title: 'When the service goes offline', href: '../sprints/service-offline/'}
  ]});
  return groups;
}

export function buildCourse({sprints}, {lessons}, {games}) {
  return sprints.map(s => {
    const n = s.number;
    const groups = n === 4 ? networkRoute(lessons, games) : [{
      label: 'Preview', title: 'Available practice', stops: (previews[n] || []).map(([type, title, url], i) =>
        ({id: s.id + '-' + i, type, title, href: '../' + url}))
    }];
    const stops = groups.flatMap(g => g.stops.map(stop => ({...stop, group: g.label, unit: n})));
    const count = stops.filter(stop => !stop.locked).length;
    return {...s, groups, stops, count, area: region(n), status: n === 4 ? 'Built' : count ? 'Partly built' : 'Planned'};
  });
}

const validDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s)
  && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
export function classDay(search = '', now = new Date()) {
  const demo = new URLSearchParams(search).get('today');
  if (validDay(demo)) return demo;
  return new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Halifax', year: 'numeric',
    month: '2-digit', day: '2-digit'}).format(now);
}
export const plusDays = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
export const fresh = () => ({done: {}, reviews: {}, days: [], sent: {}});
export function readSave(storage, stops) {
  const obj = JSON.parse(storage?.getItem(SAVE_KEY) || 'null');
  const state = fresh();
  if (!obj) return state;
  for (const {id, type, locked} of stops) {
    if (locked) continue;
    if (validDay(obj.done?.[id])) state.done[id] = obj.done[id];
    if (type !== 'Check') continue;
    if (state.done[id] && intervals.includes(obj.reviews?.[id])) state.reviews[id] = obj.reviews[id];
    if (validDay(obj.sent?.[id])) state.sent[id] = obj.sent[id];
  }
  if (Array.isArray(obj.days)) state.days = [...new Set(obj.days.filter(validDay))];
  return state;
}
export function save(storage, state) {
  storage.setItem(SAVE_KEY, JSON.stringify(state));
}
export function schedule(state, stop) {
  if (stop.type !== 'Check' || !state.done[stop.id]) return [];
  return intervals.filter(n => n > (state.reviews[stop.id] || 0)).map(n => plusDays(state.done[stop.id], n));
}
export function dueChecks(stops, state, today) {
  return stops.filter(s => schedule(state, s)[0] <= today)
    .sort((a,b) => schedule(state,a)[0].localeCompare(schedule(state,b)[0]));
}
export function nextStop(stops, state, today) {
  return dueChecks(stops, state, today)[0] || stops.find(s => !s.locked && !state.done[s.id]);
}
export function complete(state, stop, today) {
  if (stop.locked) return;
  const {id} = stop;
  state.done[id] ||= today;
  // A late review clears elapsed milestones together. Never schedule three repeats on one day.
  if (stop.type === 'Check') {
    for (const n of intervals) {
      if (plusDays(state.done[id], n) <= today && n > (state.reviews[id] || 0)) state.reviews[id] = n;
    }
  }
  if (!state.days.includes(today)) state.days.push(today);
}
export function streak(days, today) {
  const active = new Set(days);
  let day = active.has(today) ? today : plusDays(today, -1);
  let n = 0;
  while (active.has(day)) { n++; day = plusDays(day, -1); }
  return n;
}
export function cityProgress(storage) {
  const paid = JSON.parse(storage.getItem(CITY_KEY) || 'null')?.paid;
  if (!paid || typeof paid !== 'object' || Array.isArray(paid)) return null;
  // Mirror the city's finished-job rule without importing its store or retaining any answers.
  const jobs = Object.entries(paid).filter(([key]) => /^[1-6]$/.test(key)).map(([, job]) => job);
  return {paid: jobs.length, done: jobs.filter(j => Array.isArray(j?.submitted) && j.submitted.length === 3 &&
    j.submitted.every(s => typeof s === 'string' && s.trim())).length,
    sent: jobs.filter(j => typeof j?.sentToForm === 'string' && Number.isFinite(Date.parse(j.sentToForm))).length};
}
