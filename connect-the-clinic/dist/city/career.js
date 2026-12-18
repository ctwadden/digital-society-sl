import {CITY_KEY, PENDING_KEY} from './job-result.js';
import {jobs, tools, ranks} from './work.js';

export const freshCareer = () => ({owned:[], paid:{}});
const count = n => Number.isSafeInteger(n) && n >= 0;
const answers = a => Array.isArray(a) && a.length === 3 && a.every(s => typeof s === 'string');
export const ready = a => answers(a) && a.every(s => s.trim().length > 0);

function visitNumber(value) {
  const match = /^(?:visit\.)?([1-6])$/.exec(String(value));
  return match ? Number(match[1]) : null;
}
function validResult(r) {
  return r && ['number','string'].includes(typeof r.visitId) && visitNumber(r.visitId) &&
    [r.checksMet,r.checksTotal,r.cablesUsed,r.failedTests,r.randomChanges].every(count) &&
    r.checksTotal > 0 && r.checksMet <= r.checksTotal &&
    Number.isSafeInteger(r.cablesUsed * 10) && typeof r.observedBeforeFix === 'boolean' &&
    (count(r.completedAt) || (typeof r.completedAt === 'string' && Number.isFinite(Date.parse(r.completedAt))));
}

export function payslip(result, practice = false) {
  if (!validResult(result) || result.checksMet !== result.checksTotal) return null;
  const id = visitNumber(result.visitId);
  const base = jobs.find(j => j.id === id).pay;
  const parts = 10 * result.cablesUsed;
  const clean = result.failedTests <= 1 && result.randomChanges === 0 ? 50 : 0;
  const evidence = result.observedBeforeFix ? 30 : 0;
  return {id, practice, base, parts, clean, evidence, total:practice ? 0 : base-parts+clean+evidence, result};
}

// Money, time, stars and rank all come from the same first-completion receipts.
export function summary(state) {
  const receipts = Object.values(state.paid);
  const slips = receipts.map(x => payslip(x.result));
  const wallet = 150 + slips.reduce((n,s) => n+s.total,0)
    - state.owned.reduce((n,id) => n+tools[id].price,0);
  const submitted = id => ready(state.paid[id]?.submitted);
  const done = [1,2,3,4,5,6].filter(submitted).length;
  // Module 3 is not built yet. Senior Technician requires both live districts.
  const rank = done === 6 ? 2 : [1,2,3].every(submitted) ? 1 : 0;
  return {wallet, done, rank, title:ranks[rank], stars:slips.filter(s => s.clean).length, day:1+slips.length};
}

export function shopReason(state, id) {
  if (!Object.hasOwn(tools,id)) return 'Unknown tool';
  if (state.owned.includes(id)) return 'Owned';
  const left = summary(state).wallet - tools[id].price;
  if (left < 0) return 'Need $'+(-left)+' more';
  // Never let optional shopping spend the next clinic tool's money.
  const needed = ['tester','wifi'].find(t => !state.owned.includes(t));
  if (needed && id !== needed && left < tools[needed].price) return 'Save for the '+tools[needed].name;
  return '';
}
export function buy(state, id) {
  if (shopReason(state,id)) return state;
  return {...state, owned:[...state.owned,id]};
}
export function canStart(state, job) {
  return state.owned.includes(job.tool) &&
    (job.id <= 3 || (job.id <= 6 && summary(state).rank >= 1));
}

export function settle(state, result) {
  const slip = payslip(result, !!state.paid[visitNumber(result?.visitId)]);
  if (!slip || slip.practice) return {state, slip};
  if (slip.id >= 4 && !canStart(state,jobs.find(j=>j.id===slip.id))) return {state, slip:null};
  const receipt = {result, draft:['','',''], submitted:null};
  return {state:{...state, paid:{...state.paid,[slip.id]:receipt}}, slip};
}
export function writeDebrief(state, id, draft, finish=false) {
  const receipt = state.paid[id];
  if (!receipt || !answers(draft) || (finish && !ready(draft))) return state;
  const updated = {...receipt, draft:[...draft], submitted:finish ? [...draft] : receipt.submitted};
  return {...state, paid:{...state.paid,[id]:updated}};
}

export function loadCareer(storage) {
  const raw = storage.getItem(CITY_KEY);
  if (raw === null) return freshCareer();
  const state = JSON.parse(raw);
  if (!Array.isArray(state?.owned) || new Set(state.owned).size !== state.owned.length ||
      !state.owned.every(id => typeof id === 'string' && Object.hasOwn(tools,id)) ||
      !state.paid || typeof state.paid !== 'object' || Array.isArray(state.paid) ||
      !Object.entries(state.paid).every(([id,r]) => {
        const slip = payslip(r?.result);
        return slip && String(slip.id) === id && answers(r.draft) &&
          (r.submitted === null || ready(r.submitted));
      })) throw new Error('Unreadable career');
  return state;
}
export function saveCareer(storage, state) {
  storage.setItem(CITY_KEY, JSON.stringify(state));
}

// Read the latest ledger, commit it before clearing the handoff. A reload or
// interrupted removal can produce a practice slip but never a second payment.
export function collectReturn(storage) {
  const raw = storage.getItem(PENDING_KEY);
  const state = loadCareer(storage);
  if (raw === null) return {state, slip:null, message:'There is no new payslip. Check Harbour Street for saved debriefs.'};
  let result;
  try { result = JSON.parse(raw); } catch { result = null; }
  const next = settle(state,result);
  if (next.state !== state) saveCareer(storage,next.state);
  storage.removeItem(PENDING_KEY);
  return {...next, message:next.slip ? '' : 'No payment. Check the job’s rank, tools and test results.'};
}
