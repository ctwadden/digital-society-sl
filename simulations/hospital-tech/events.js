import {ripple} from './effects.js'

export const events = [
  {
    title:'The village link drops',person:'doucette',
    story:'A storm interrupts video on the hill. The rural clinic has six follow-ups today. How will staff use the open slots?',
    options:['Offer phone callbacks','Hold in-person slots'],
    trade:['Reach people at home, but some need a visual conversation.','Keep face-to-face communication, but patients must travel.'],
    name:'The shift to telehealth',place:'United States · July–October 2021',source:'US Health and Human Services, ASPE (2022)',
    fact:'In a pandemic survey, video accounted for 43.5% of telehealth visits among adults aged 65 and over, compared with 72.5% for ages 18–24.',
    link:'The gap raises a question for Bellwater. Who could still get care if video were the only option?',
    url:'https://aspe.hhs.gov/sites/default/files/documents/4e1853c0b4885112b2994680a58af9ed/telehealth-hps-ib.pdf'
  },
  {
    title:'Two readings disagree',person:'akande',
    story:'A fingertip sensor estimates blood oxygen. Two readings disagree at intake. The clinic can spare one nurse for a short review. Where should the review start?',
    options:['Recheck flagged readings','Compare readings across groups'],
    trade:['Resolve today’s uncertain results, but sample fewer people.','Look for patterns in errors, but slow the queue today.'],
    name:'A review of pulse oximeters',place:'United States · 6 January 2025',source:'US Food and Drug Administration (2025)',
    fact:'Evidence of possible differences in accuracy across skin tones led the FDA to review testing and propose draft recommendations for device makers.',
    link:'Bellwater also needs to check who is represented in tests. This evidence does not establish that every device or AI system has the same problem.',
    url:'https://www.fda.gov/news-events/press-announcements/fda-proposes-updated-recommendations-help-improve-performance-pulse-oximeters-across-skin-tones'
  },
  {
    title:'A booking screen locks',person:'it',
    story:'A fake staff message is circulating. One office device shows a ransom demand. Ransomware locks files and asks for payment. Which service should staff protect first?',
    options:['Pause online booking','Keep a phone queue open'],
    trade:['Give IT time to check connected systems. Some visits move.','Keep more slots, but nurses must reconcile two lists.'],
    name:'WannaCry and the NHS',place:'England · 12 May 2017',source:'UK National Audit Office (2017)',
    fact:'WannaCry disrupted NHS systems and thousands of appointments were cancelled. The audit identified unpatched or unsupported Windows systems in affected organisations.',
    link:'Both cases show how unavailable files can delay care. Bellwater’s email incident is fictional and has a different route into the network.',
    url:'https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/'
  },
  {
    title:'Who gets the data?',person:'jordan',
    story:'An insurer wants faster claim checks. A vendor also offers ad-funded mood tracking. Patients ask which information could leave the hospital.',
    options:['Keep all checks in-house','Allow consented claim summaries'],
    trade:['Decline both requests. Staff need time to answer each claim.','Reject ads. Send only a visit date and service code with consent. A copy leaves the hospital.'],
    name:'BetterHelp advertising order',place:'United States · 14 July 2023',source:'US Federal Trade Commission (2023)',
    fact:'The FTC alleged that BetterHelp shared sensitive information for advertising. Its final order barred sharing health data for advertising.',
    link:'The ad proposal raises a similar privacy question. Sharing a limited claim with consent is a separate decision.',
    url:'https://www.ftc.gov/news-events/news/press-releases/2023/07/ftc-gives-final-approval-order-banning-betterhelp-sharing-sensitive-health-data-advertising'
  }
]

export function incident(q,ids,choice){
  const has = key=>ids.includes(key)
  const first=choice===0
  let delta,summary,effects,damage=0
  if(q===0){
    const ready=has('phone')||has('hub')
    delta=first?{reach:ready?4:2,stress:ready?1:4}:{reach:-2,access:3,wait:2}
    summary=first?(ready?'An existing rural service helps staff arrange calls quickly.':'Staff build a callback list by hand. The extra work cuts into their break.'):'The clinic keeps the slots open. Two people need help finding a ride.'
    effects=first?[
      ripple('doucette',1,'Access','My phone still rings.','A voice call uses her phone line even when broadband is down.','She may ask for phone visits again.'),
      ripple('leo',-1,'Language','I need a different slot.','A voice callback does not carry signed conversation.','An extra wait could become routine during outages.',true)
    ]:[
      ripple('leo',1,'Choice','I can bring my interpreter.','The clinic keeps an in-person appointment available for a signed conversation.','Keeping different channels open could make bookings more flexible.'),
      ripple('doucette',-1,'Travel','I need to find a ride.','A clinic visit still means travelling down the hill.','Repeat trips could add up in cost.',true)
    ]
  }else if(q===1){
    const support=has('nurse')||has('training')
    delta=first?{wait:1,stress:2}:{wait:support?2:4,stress:support?1:3}
    summary=first?'The nurse resolves two mismatches. Readings that looked routine remain unchecked.':'The team compares the sensor with a reference test in several groups. The sample is still small.' 
    if(support&&!first)summary+=' Practice or extra review time shortens the delay.'
    effects=[
      ripple('akande',1,'Evidence',first?'We double-checked two results.':'We can compare error patterns.',first?'A second measurement helps check a flagged result before using it.':'Comparing readings with a reference test can reveal errors hidden in a single average.',first?'Missed cases could still escape review.':'A larger sample could test whether the pattern holds.'),
      ripple('priya',-1,'Time','The next patient waited longer.','A nurse leaves intake for the checks. Fewer staff are available to sort the queue.','Regular testing may require a scheduled review shift.',true)
    ]
  }else if(q===2){
    const barriers=[['phishing',2,'staff spotted the fake message'],['mfa',2,'MFA limited account misuse'],['segments',3,'separate zones slowed spread'],['backups',4,'offline copies sped up recovery']]
    const active=barriers.filter(([id])=>has(id))
    damage=13+(has('records')?3:0)-active.reduce((sum,[,n])=>sum+n,0)
    const delayed=damage+(first?2:0)
    delta={wait:Math.ceil(delayed/3),safety:-Math.ceil(damage/2)+(first?1:0),stress:first?2:5}
    summary=delayed+' appointments delayed. '+(active.length?'What helped — '+active.map(b=>b[2]).join(', ')+'.':'No extra safeguards were in place.')+(has('records')?' More clinics depend on the shared record.':'')
    effects=[
      ripple('it',damage<=6?1:-1,'Recovery',damage<=6?'We contained most of it.':'Recovery is taking time.',summary,'Tested recovery procedures could reduce future delays.'),
      ripple('priya',-1,'Bookings',first?'I’m calling patients to rebook.':'I have two lists to check.',first?'Pausing online booking leaves staff to contact people whose visits move.':'A separate phone list must be matched to the restored booking system.','A backlog could take extra shifts to clear.',true)
    ]
  }else{
    const protectedData=has('privacy')
    delta=first?{safety:3,stress:3,wait:1}:{safety:protectedData?-1:-4,stress:-2,wait:-1}
    summary=first?'Staff check each claim internally. No new file leaves the clinic.':'A patient can approve a limited summary. The insurer receives no mood entries.'
    summary+=protectedData?' The vendor agreement already bans ad transfers.':has('mental')?' Existing app permissions still need a review.':' The proposed ad partnership stays off.'
    effects=[
      ripple('jordan',first||protectedData?1:-1,'Privacy',first?'My entries stay out of claims.':protectedData?'The sharing rules are clearer.':'Where does the copy go?',summary,'Patients may ask for an audit of who kept each copy.'),
      ripple('insurer',first?-1:1,'Claims',first?'We wait for staff to reply.':'We can check claims sooner.',first?'The hospital reviews each claim before replying.':'A consented date and service code let the insurer check a claim without reading a full chart.','Future requests may test the limits of the agreement.',true)
    ]
  }
  return {effects:effects.map(e=>({...e,id:'event'})),summary,delta,damage}
}
