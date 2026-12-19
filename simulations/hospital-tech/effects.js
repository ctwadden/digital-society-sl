// These examples describe a single rollout. A later safeguard changes future decisions,
// without rewriting what a stakeholder experienced in an earlier quarter.
export function ripple(person,change,topic,quote,why,later,side=false){
  return {person,change,topic,quote,why,later,side}
}
export function audit(review){
  // Two equal test sets. Each has ten urgent and forty routine cases.
  const groups = review ? [[1,0],[2,1]] : [[2,1],[4,3]]
  return {groups,fp:groups[0][0]+groups[1][0],fn:groups[0][1]+groups[1][1]}
}
export function rollout(id,all){
  const has = key => all.includes(key)
  const bridge = has('phone') || has('hub')
  const checked = has('privacy')
  const nurse = has('nurse')
  const effects = []
  const add = (...args)=>effects.push({...ripple(...args),side:effects.length>0})
  const delta = {}
  switch(id){
    case 'video':
      add('sam',1,'Travel','I can see my team from home.','A live link carries Sam’s questions to the clinic. Like patients up the coast with good internet, Sam can skip the trip.','Fewer trips could mean fewer missed classes.')
      if(bridge) add('doucette',1,'Access','I have another way in.',has('phone')?'The clinic keeps a voice option, so her basic phone works even when video fails.':'The village booth supplies a tablet and a stable connection close to home.','She may keep more follow-up visits.')
      else add('doucette',-1,'Left out','My phone can’t join a video call.','She has a basic phone and patchy internet. Moving visits online leaves her out. This digital divide persists even as rural reach rises.','She may keep paying for a ride or put off a check-up.')
      if(!has('captions')) add('leo',-1,'Speech','I can connect, but I miss words.','Video gives Leo access. Without captions or a sign language interpreter, the conversation still lacks accessibility.','Leo might have to bring someone to interpret private details.')
      break
    case 'records':
      add('akande',1,'Fewer tests','I found the clinic’s test result.','The EHR matches a patient ID to a test already on file, so the doctor can avoid ordering it twice.','Shared results could free up more lab visits.')
      add('it',-1,'Exposure','One account now reaches more charts.','A single record links notes from several clinics. A stolen account with wide permissions could expose more information.','Auditing each role may become a regular part of the IT workload.')
      add('insurer',-1,'Permission','I still have to request each file.','The hospital grants access to the care team. A shared chart gives an insurer no automatic right to see it.','A narrow consent process could protect privacy while slowing claims.')
      break
    case 'wearable':
      add('sam',1,'Follow-up','My team can see the trend.','The glucose sensor sends readings through a phone. The team sees a pattern between visits instead of a single value.','Sam could spend less time copying readings. Who owns the stored history?')
      add('priya',-1,'Alerts','Another alert, mid-conversation.','Frequent readings create a large data stream. Repeated warnings compete for attention, a problem called alert fatigue.','Without better filters, staff might take longer to notice a useful alert.')
      add('it',-1,'Storage','Who can keep the supplier’s copy?','The device supplier stores readings outside the hospital. Staff must check who can use or delete them.','The hospital may need to renegotiate storage and ownership rights.')
      break
    case 'ai':
      add('board',1,'Waits','The queue moves sooner.','A model compares symptoms to past cases and ranks likely urgency. Staff can sort the waiting list sooner.','The board might expand the tool before seeing which groups it misses.')
      add('akande',-1,'Errors','An urgent patient waited longer.','One patient was ranked routine despite needing urgent review. A group with fewer examples in training can have more errors. Bellwater needs to test this risk.','If errors keep falling on the same group, trust could weaken.')
      add('priya',nurse?1:-1,'Triage',nurse?'A colleague checked the queue.':'I’m chasing false alarms.',nurse?'A second nurse compares symptoms with scores and corrects some rankings.':'Routine cases ranked urgent take staff time away from the rest of the queue.','A regular audit could show where rankings need a second look.')
      break
    case 'mental':
      add('jordan',1,'Support','I can check in after hours.','The app turns a mood entry into a suggested exercise. Jordan can open it outside clinic hours.','Reminders might help build a routine or increase anxiety about missed check-ins.')
      add('it',checked?1:-1,'Privacy',checked?'Ad transfers are barred.':'An ad partner could see identifiers.',checked?'The agreement restricts the vendor’s use of device IDs. IT can compare transfers with the contract.':'Device IDs could tie a visit to a counselling service to a person’s advertising profile.','The hospital may need to audit the vendor as its partners change.')
      delta.safety = checked ? -1 : -7
      break
    case 'phone':
      add('doucette',1,'Access','This phone works just fine.','A voice appointment uses her existing line. She can now reach a clinician without broadband or a camera.','Travel costs may fall if some follow-ups stay on the phone.')
      add('leo',-1,'Voice only','I can’t use the voice queue.','A phone slot is audio only. It does not carry signed video or live text for Leo.','If voice slots replace other options, Leo could have fewer appointment times.')
      break
    case 'hub':
      add('doucette',1,'Connection','I can walk to the booth.','The village clinic supplies a tablet, private room and reliable link. A helper gets her connected.','A nearby option could make repeat visits easier.')
      add('board',-1,'Upkeep','The booth needs a host.','Bookings require someone to set up sessions and clear the tablet between patients.','The community may have to fund staffing again next year.')
      break
    case 'portal':
      add('sam',1,'Bookings','I moved my visit after school.','The portal shows open slots from the booking server. Sam changes the visit without waiting on hold.','More self-service could shorten the queue at reception.')
      add('leo',has('review')?1:-1,'Instructions',has('review')?'I can read every step.':'The booking guide is audio only.',has('review')?'Testing led the team to add captions and plain instructions to the guide.':'The video guide explains the final step aloud without captions. Owning a phone does not remove that barrier.','Design choices could affect whether Leo books independently.')
      delta.access=has('review')?4:-4
      break
    case 'captions':
      add('leo',1,'Language','I can ask questions directly.','Speech appears as live text. A remote interpreter signs questions and replies over video. Leo can follow the conversation.','More private conversations could make it easier to raise concerns.')
      add('it',-1,'Bandwidth','Signing needs a clear picture.','The interpreter’s moving hands need a steady video stream. IT must reserve bandwidth during busy periods.','As demand grows, the clinic may need a stronger link.')
      break
    case 'review':
      add('leo',1,'Instructions','The guide finally has captions.','Disabled testers spot missing labels and audio-only steps. The team adds captions, plain text and screen reader labels.','Making these checks routine could prevent new barriers.')
      add('board',-1,'Timing','The next update has to wait.','Developers spend this release fixing barriers found by testers. Other changes move back a week.','Fewer abandoned bookings could justify the extra time.')
      break
    case 'mfa':
      add('it',1,'Sign-in','A password alone won’t open a chart.','The system also checks a staff security key. A stolen password alone cannot complete this sign-in.','Fewer accounts might be taken over, though devices still need protection.')
      add('priya',-1,'Extra step','I need my key on every shift.','A second check adds time when Priya moves between terminals.','Lost keys could delay a shift unless support is available.')
      break
    case 'backups':
      add('it',1,'Recovery','We restored a test chart.','The disconnected copy stays out of reach when live files change. A restore test confirms the copy opens.','Staff may recover faster after a lockout, but recent edits could be missing.')
      add('board',-1,'Maintenance','A backup takes practice time.','The team spends paid hours restoring test records and checking that they match.','Practice may shorten the next disruption.')
      break
    case 'phishing':
      add('it',1,'Warnings','Staff reported a fake login.','Practice helps people recognise an unexpected sign-in link and report it before entering details.','Reports could give IT time to warn the rest of the hospital.')
      add('akande',-1,'Time','I paused to check a real message.','The doctor confirms a genuine link with the sender after the exercise. The extra check takes time.','Clearer messages could reduce these delays.')
      break
    case 'segments':
      add('it',1,'Containment','Guest devices stay separate.','Firewall rules limit which services each zone can reach. A problem on one network has fewer paths to another.','Care teams may keep more systems running during an incident.')
      add('akande',-1,'Connection','A clinic printer needs approval.','The clinic printer is across a new boundary. Staff request a narrow rule to reconnect it.','A record of approved devices could speed up future changes.')
      break
    case 'privacy':
      add('jordan',1,'Consent','I have a say in sharing.','The hospital requires permission for new uses and bars vendor transfers to advertisers. This lowers exposure without eliminating it.','Trust may improve if the hospital checks that partners comply.')
      add('insurer',-1,'Limits','Our new request needs consent.','A new use of health data must be justified and agreed to before the data leaves the service.','Processing some claims may take longer.')
      break
    case 'training':
      add('priya',1,'Confidence','I practised before my shift.','A training account lets Priya try alerts and handovers without changing a real chart. New tools now add less pressure.','Fewer workarounds could reduce mistakes over time.')
      add('board',-1,'Cover','We need cover during training.','Some clinic slots move while staff attend practice sessions.','Better routines could return that time later.')
      break
    case 'help':
      add('priya',1,'Workload','IT takes the login calls now.','A helpdesk handles password resets, so Priya has more uninterrupted time with patients.','Fewer interruptions could ease stress on busy shifts.')
      add('doucette',1,'Skills','A person talks me through it.','Phone support explains how to book. It can help with skills but cannot give her better broadband.','She may handle more bookings herself if a suitable channel exists.')
      break
    case 'nurse':
      add('akande',1,'Review','A nurse spotted a mismatch.','A nurse compares symptoms to the queue and can override a ranking. A second look catches some errors.','Recording overrides could reveal who gets misclassified.')
      add('priya',-1,'Workload','Checking the queue takes time.','A second check uses nursing time that would otherwise go to the next person in line.','The hospital may need to adjust shift cover to keep this check.')
      break
  }
  if(['video','records','wearable','ai','portal','mental','hub'].includes(id) && !has('training')){
    delta.stress=has('help')?2:4
    add('priya',-1,'Learning','I’m learning this during my shift.','Without protected training, Priya has to learn new screens while seeing patients. A helpdesk can answer some questions.','Repeated interruptions could make staff reluctant to try another tool.')
  }
  return {effects:effects.map(e=>({...e,id})),delta}
}
