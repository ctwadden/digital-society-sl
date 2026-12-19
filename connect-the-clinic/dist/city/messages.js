import {summary,rating} from './career.js';
import {jobs} from './work.js';
import {calls,chosen} from './calls.js';

export function clientReply(id,receipt){
  const call=calls[id],choice=chosen(id,receipt);
  return {id:(choice?'reply-':'call-')+id,job:id,sender:call.caller,
    kind:choice?'Follow-up':'Client call',text:choice?.reaction ?? call.question};
}

// Message identities stay stable when an offer turns into a paid call.
const clients={
  1:['Theo','The waiting room is filling up. Can you get my bookings back?',
    'Theo','I can call the next person in. Thanks for getting my desk back.',
    'Bookings came up on the first try after the repair.'],
  2:['Ana','Can you check both exam rooms? I need to move between them.',
    'Theo','The new desk is online. Thanks for checking on Ana too.',
    'I walked from room A to B and kept working.'],
  3:['Ms. Ruiz','Ana is locked out. Can we get her back to work safely?',
    'Ana','My tablet works again. Thanks for coming back.',
    'I saw who could get in before we reopened.'],
  4:['Mrs. Bell','My video call starts at ten. Can you get us back online?',
    'Nico','I’m signed in! Thanks for testing my console too.',
    'My call went through and Nico could sign in.'],
  5:['Rosa','A customer found my till on Wi-Fi. Can you help before lunch?',
    'Rosa','The first card payment went through. Thank you!',
    'Customers can browse and the till stays private.'],
  6:['Priya','Two designs, two computers and one stubborn printer. Are you free?',
    'Jo','Both proofs are on my desk. Thanks for sorting the printer.',
    'Both desks printed. We know what happens when my laptop leaves.']
};
export function review(job,receipt){
  const [sender,,,,text]=clients[job.id];
  const score=rating(receipt);
  const gap=score.criteria.find(([,earned])=>!earned);
  const tips={'Evidence first':'Please check the fault before changing things next time.',
    'Clean work':'It took a few tries to get there.',
    'No wasted parts':'I wish we’d saved on parts.',
    'Prediction revisited':'I’d like to know if that’s what you expected.'};
  return {id:'review-'+job.id,job:job.id,sender,kind:'Review',stars:score.stars,
    text:text+' '+(gap?tips[gap[0]]:'I’d call you again.')};
}
export function messages(state){
  const {rank}=summary(state),out=[];
  const tip=['Test before you change anything. You’ll want to know where the trouble started.',
    'On Residential street, ask what each person needs before you spend on parts.',
    'Both districts are done. Try the other sharing plan at the studio and compare your results.'][rank];
  out.push({id:'mags-'+rank,sender:'Mags',kind:'Mentor',text:tip});
  const available=jobs.slice(0,rank?6:3);
  // Receipt order is the order of completion, even when calls were taken out of sequence.
  const paid=available.filter(j=>state.paid[j.id]).sort((a,b)=>
    new Date(state.paid[b.id].result.completedAt)-new Date(state.paid[a.id].result.completedAt));
  const current=rank?2:1;
  function addReceipt(j){
    const [,,sender,text]=clients[j.id];
    const receipt=state.paid[j.id];
    if(receipt.clearExplainer)out.push({id:'explainer-'+j.id,job:j.id,sender:'Mags',kind:'Mentor',
      text:'Clear explainer! You traced a test, named who felt it and weighed your advice. That’s a reputation star.'});
    out.push(clientReply(j.id,receipt));
    out.push(review(j,state.paid[j.id]),{id:'thanks-'+j.id,job:j.id,sender,kind:'Thanks',text});
  }
  paid.filter(j=>j.district===current).forEach(addReceipt);
  for(const j of available.filter(j=>!state.paid[j.id])){
    const [sender,text]=clients[j.id];
    out.push({id:'offer-'+j.id,job:j.id,sender,kind:'Offer',text});
  }
  paid.filter(j=>j.district!==current).forEach(addReceipt);
  return out;
}
