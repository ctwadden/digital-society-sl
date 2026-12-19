import {CITY_KEY, PENDING_KEY} from './job-result.js';
import {jobs, tools, ranks} from './work.js';
import {calls} from './calls.js';
import {adviceBonus,validAdviceText,checklist} from './coaching.js';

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

// Job returns keep their original contract. Only a paid receipt can add advice.
export function paidSlip(receipt) {
  const slip=payslip(receipt.result);
  const bonus=receipt.advice?.bonus ?? 0;
  return {...slip,bonus,total:slip.total+bonus};
}

const optionExists=(id,option)=>typeof option==='string' && Object.hasOwn(calls[id].options,option);
function validCall(id,r) {
  const {advice,adviceDraft,clearExplainer}=r;
  if(advice!==undefined && (!optionExists(id,advice?.option) || !validAdviceText(advice.text) ||
      advice.bonus!==adviceBonus(id,advice.text)))return false;
  if(adviceDraft!==undefined && (advice || typeof adviceDraft?.text!=='string' ||
      !(adviceDraft.option==='' || optionExists(id,adviceDraft.option))))return false;
  return clearExplainer===undefined || (clearExplainer===true && !!advice && ready(r.submitted));
}

export function writeAdvice(state,id,option,text,finish=false) {
  const receipt=state.paid[id];
  if(!receipt || receipt.advice || typeof text!=='string' ||
    (!(option==='' && !finish) && !optionExists(id,option)))return state;
  const updated={...receipt};
  if(finish){
    if(!validAdviceText(text))return state;
    updated.advice={option,text,bonus:adviceBonus(id,text)};
    delete updated.adviceDraft;
    delete updated.sentToForm; // The earlier response did not include this call.
  } else updated.adviceDraft={option,text};
  return {...state,paid:{...state.paid,[id]:updated}};
}

export function waitingCalls(state) {
  return jobs.filter(j=>calls[j.id] && state.paid[j.id] && !state.paid[j.id].advice)
    .sort((a,b)=>new Date(state.paid[b.id].result.completedAt)-new Date(state.paid[a.id].result.completedAt));
}

// A cable count includes power leads in the clinic and all purchased parts
// on the street. Only a connected NAS (five required studio checks) is needed.
export function rating(receipt) {
  const slip=payslip(receipt?.result);
  if(!slip)return null;
  const {id,result}=slip;
  const allowance=[0,5,2,1,0,0,result.checksTotal===5?1:0][id];
  const criteria=[
    ['All required checks passed',true],
    ['Evidence first',result.observedBeforeFix],
    ['Clean work',!!slip.clean],
    ['No wasted parts',result.cablesUsed<=allowance],
    ['Prediction revisited',receipt.comparison==='reviewed' ||
      (id<=3 && ['matched','different'].includes(receipt.comparison))]
  ];
  return {criteria,stars:criteria.filter(([,earned])=>earned).length};
}

// Money, time, stars and rank all come from the same first-completion receipts.
export function summary(state) {
  const receipts = Object.values(state.paid);
  const slips = receipts.map(paidSlip);
  const wallet = 150 + slips.reduce((n,s) => n+s.total,0)
    - state.owned.reduce((n,id) => n+tools[id].price,0);
  const submitted = id => ready(state.paid[id]?.submitted);
  const done = [1,2,3,4,5,6].filter(submitted).length;
  // Module 3 is not built yet. Senior Technician requires both live districts.
  const rank = done === 6 ? 2 : [1,2,3].every(submitted) ? 1 : 0;
  const stars=receipts.reduce((n,r)=>n+rating(r).stars+(r.clearExplainer?1:0),0);
  return {wallet, done, rank, title:ranks[rank], stars, day:1+slips.length};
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

const needsSend=r=>ready(r?.submitted) && !r.sentToForm;
export const sendLabel=job=>'Send Job '+job.id+' to your teacher';
export function nextJob(state){
  const live=jobs.filter(j=>j.id<=6);
  const send=live.find(j=>needsSend(state.paid[j.id]));
  if(send)return {action:'send',job:send};
  const start=live.find(j=>!state.paid[j.id] && canStart(state,j));
  if(start)return {action:'start',job:start};
  const due=live.find(j=>state.paid[j.id] && !ready(state.paid[j.id].submitted));
  if(due)return {action:'debrief',job:due};
  const locked=live.find(j=>!state.paid[j.id]);
  return locked?{action:'shop',job:locked}:{action:'practice',job:null};
}
export function goals(state){
  const goals=[],needed=new Set();
  for(const j of jobs.slice(0,6)){
    if(needsSend(state.paid[j.id]))goals.push(sendLabel(j)+'.');
  }
  for(const j of jobs.slice(0,6)){
    const paid=state.paid[j.id];
    if(ready(paid?.submitted))continue;
    if(!paid && !state.owned.includes(j.tool) && !needed.has(j.tool)){
      goals.push('Buy the '+tools[j.tool].name.toLowerCase()+'.');
      needed.add(j.tool);
    }
    goals.push((paid?'Finish the debrief for ':'Complete and debrief ')+'Job '+j.id+' · '+j.title+'.');
  }
  return [...goals,'Practise a different sharing plan at the studio.',
    'Compare the two away tests with a partner.','Review your client calls on the work phone.'].slice(0,3);
}

export function settle(state, result, reviewed=false) {
  const slip = payslip(result, !!state.paid[visitNumber(result?.visitId)]);
  if (!slip || slip.practice) return {state, slip};
  if (slip.id >= 4 && !canStart(state,jobs.find(j=>j.id===slip.id))) return {state, slip:null};
  const receipt = {result, draft:['','',''], submitted:null};
  if(slip.id>=4 && reviewed===true)receipt.comparison='reviewed';
  return {state:{...state, paid:{...state.paid,[slip.id]:receipt}}, slip};
}
export function writeDebrief(state, id, draft, finish=false, comparison) {
  const receipt = state.paid[id];
  if (!receipt || !answers(draft) || (finish && !ready(draft))) return state;
  const updated = {...receipt, draft:[...draft], submitted:finish ? [...draft] : receipt.submitted};
  if(finish && draft.some((text,i)=>text!==receipt.submitted?.[i]))delete updated.sentToForm;
  // A badge stays earned through later edits. Re-finishing cannot stack stars.
  if(finish && draft.every((text,i)=>checklist(id,receipt,i,text).items.every(item=>item.met))){
    updated.clearExplainer=true;
  }
  if(id<=3 && finish && ['matched','different'].includes(comparison))updated.comparison=comparison;
  return {...state, paid:{...state.paid,[id]:updated}};
}

// A learner's confirmation about the finished version, never a Google acknowledgement.
export function confirmSent(state,id){
  const receipt=state.paid[id];
  if(!ready(receipt?.submitted))return state;
  const updated={...receipt,sentToForm:new Date().toISOString()};
  return {...state,paid:{...state.paid,[id]:updated}};
}
function validConfirmation(r){
  const stamp=r.sentToForm;
  return stamp===undefined || (ready(r.submitted) && typeof stamp==='string' &&
    Number.isFinite(Date.parse(stamp)) && new Date(stamp).toISOString()===stamp);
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
          (r.submitted === null || ready(r.submitted)) && validCall(id,r) && validConfirmation(r);
      })) throw new Error('Unreadable career');
  return state;
}
export function saveCareer(storage, state) {
  storage.setItem(CITY_KEY, JSON.stringify(state));
}

// Read the latest ledger, commit it before clearing the handoff. A reload or
// interrupted removal can produce a practice slip but never a second payment.
export function collectReturn(storage,reviewed=()=>false) {
  const raw = storage.getItem(PENDING_KEY);
  const state = loadCareer(storage);
  if (raw === null) return {state, slip:null, message:'There is no new payslip. Check Harbour Street for saved debriefs.'};
  let result;
  try { result = JSON.parse(raw); } catch { result = null; }
  const next = settle(state,result,reviewed(storage,result));
  if (next.state !== state) saveCareer(storage,next.state);
  storage.removeItem(PENDING_KEY);
  return {...next, message:next.slip ? '' : 'No payment. Check the job’s rank, tools and test results.'};
}
