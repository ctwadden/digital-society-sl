// The titles and examples match the activities listed in the ticket report.
// Stable IDs keep each question's local schedule independent of presentation order.
export const lessons = {
  education: [
    ['Same task or new task?', 'SAMR describes how technology changes a task. Substitution swaps the tool, like typing the same journal. Augmentation adds help, like spellcheck.'],
    ['Redesign the work', 'Modification changes a big part of the task. Students might remix a lecture into their own explanation. Redefinition makes a previously impractical task possible, like running a joint experiment with a distant class in real time.'],
    ['Who has to be there?', 'Synchronous means together at the same time, like a live call. Asynchronous means people can take part at different times, like replying to a recording.'],
    ['Can everyone take part?', 'The digital divide is a gap in devices, connections or skills. Accessibility means people can use what they reach. A fast link still needs captions for someone who relies on text.']
  ],
  health: [
    ['Follow a wearable', 'A wearable measures a body signal. In Bellwater, a phone sends glucose readings to the supplier’s server. The server passes alerts to a nurse. Who controls that extra copy?'],
    ['Decide who can see it', 'A shared electronic health record lets care teams see one chart. An insurer needs separate permission. A tested offline backup helps restore files after ransomware locks them.'],
    ['Trace a missed appointment', 'Telehealth delivers care at a distance. A voice call can work when broadband fails. Live captions turn speech into text for a patient who needs it.'],
    ['Read the queue', 'Triage sorts people by urgency. A false negative misses an urgent case. A false positive flags a routine one. Nurse review takes time but can catch a mistake.']
  ],
  ai: [
    ['Rules and examples', 'A rule-based helper looks for a match in a knowledge base. A fluent reply only shows how it handled that exchange. A supervised model learns from examples with labels.'],
    ['Test on new data', 'A sorter can memorise its training set and fail on new items. This is overfitting. Test on harbour items as well as downtown bins. A false positive for recycling sends an unsuitable item to recycling.'],
    ['Groups and rewards', 'Clustering finds groups of similar records without labels. It cannot tell you why they differ. Reinforcement learning rewards actions. A robot may take a shortcut if crossing grass costs nothing.'],
    ['Look inside', 'A neural network combines signals. A weight sets the strength and direction of a signal. A negative weight on redness can push an apple’s ripe score down.']
  ]
};

function set(topic, rows) {
  return rows.map(([key,ask,a,b,c,right,why]) => ({id:topic+'-'+key,ask,choices:[a,b,c],right,why}));
}
export const bank = {
  education:set('edu',[
    ['swap','You type the same paper journal on a laptop. Which SAMR level fits?','Modification','Substitution','Redefinition',1,'Only the tool changed. The journal task stayed the same.'],
    ['help','A spelling tool checks the same report. Which level fits?','Augmentation','Substitution','Redefinition',0,'Spellcheck adds useful feedback to an existing task.'],
    ['remix','Students turn lecture clips into their own explanation. What changed?','Only the screen size','Only the deadline','A major part of the task',2,'This is modification because students now create and explain.'],
    ['new','What makes a task redefinition?','The device costs more','The task was impractical before','The old task is faster',1,'Redefinition makes a new kind of work possible.'],
    ['live','Which activity is synchronous?','A live class call','A recording watched later','A forum post read tomorrow',0,'Everyone joins the call at the same time.'],
    ['later','A team replies to recorded clips after practice. Which term fits?','Synchronous','Live streaming','Asynchronous',2,'Students can take part at different times.'],
    ['divide','A household has no reliable connection. Which barrier is this?','Missing captions','The digital divide','A weak argument',1,'The digital divide includes gaps in connectivity, devices and skills.'],
    ['access','The video loads, but a learner needs text to follow speech. What helps?','A faster link','An earlier bus','Checked captions',2,'Captions make the spoken lesson accessible as text.']
  ]),
  health:set('care',[
    ['distance','Which appointment can work without broadband?','A voice call','A video visit','A video hub with no connection',0,'A phone line can carry a conversation when video fails.'],
    ['record','Two care teams share a chart. Does this grant the insurer access?','Always','Only on weekdays','No, it needs separate permission',2,'Permission to treat a patient does not grant every organisation access.'],
    ['copy','After the phone, where do the hospital’s wearable readings go?','A public feed','The supplier’s server','Straight to the insurer',1,'The supplier holds a copy before the readings reach the nurse dashboard.'],
    ['signal','What does the wearable monitor in the hospital trial?','Glucose','Appointment times','Broadband speed',0,'The monitor measures a body signal and can trigger an alert.'],
    ['triage','What does the triage model rank?','Insurance costs','Likely urgency','Patient names',1,'Triage helps order the queue before diagnosis.'],
    ['miss','An urgent case gets a routine label. What sort of error is this?','A true positive','A false positive','A false negative',2,'The system missed an urgent case that was present.'],
    ['captions','Which change makes spoken advice visible during a call?','Live captions','Faster Wi-Fi','A second password',0,'Captions turn speech into text as the clinician speaks.'],
    ['backup','Ransomware locks booking files. What can restore them?','A longer queue','A tested offline backup','A new video link',1,'A disconnected copy can survive damage to the live system.']
  ]),
  ai:set('ai',[
    ['chat','A bot sounds human in one chat. What has it shown?','It can do any job','It sounded convincing in that exchange','It has feelings',1,'One exchange cannot establish general ability.'],
    ['rules','Where does the library helper keep its if–then rules?','The knowledge base','The chat window','The reward table',0,'The inference engine searches the knowledge base for a match.'],
    ['label','What makes sorter training supervised?','A large screen','A short test','Examples with bin labels',2,'Labels give the model an expected category for each example.'],
    ['fit','Perfect training results, weak results on fresh items. What might explain it?','Clustering','Overfitting','A larger battery',1,'The sorter may have memorised old examples.'],
    ['error','A net goes to recycling even though the depot rejects it. What is this?','A false positive for recycling','A false negative for recycling','A correct rejection',0,'The sorter predicted yes when the right answer was no.'],
    ['groups','What can a borrowing cluster show on its own?','Why people read','Who dislikes screens','Similar patterns of loans',2,'Clustering finds similarities without proving a cause.'],
    ['reward','Why might a delivery robot cut across a garden?','It knows what gardeners want','The reward ignores damage','It reads borrowing records',1,'A shorter route can pay more if crossing grass has no penalty.'],
    ['weight','What does a negative weight on redness do to a positive redness signal?','Pushes the score down','Adds more apples','Always pushes the score up',0,'A weight changes the strength and direction of an input.']
  ]),
  networks:set('net',[
    ['local','What does the local switch use to forward a frame?','The website name','A MAC address','A password',1,'The switch matches the destination network card to a local port.'],
    ['lease','What gives the laptop an IP address for a set time?','DNS','TCP','DHCP',2,'DHCP supplies a temporary address called a lease.'],
    ['name','Which service looks up the address for a website name?','DNS','DHCP','A content filter',0,'DNS translates a name into an IP address.'],
    ['gateway','The destination is outside the local network. Where does the laptop send the packet?','The printer','The default gateway','The nearest screen',1,'The gateway routes traffic to other networks.'],
    ['loss','Which transport resends a missing piece in the lab?','UDP','DNS','TCP',2,'TCP uses acknowledgements to detect missing data and resend it.'],
    ['capacity','Demand is 120 Mbps on a 100 Mbps link. Why does traffic wait?','Demand exceeds capacity','The name is too long','Every address expired',0,'Congestion occurs when the link cannot carry all the traffic at once.'],
    ['queue','In Fast Lane, what does a company buy?','A second IP address','Priority for its traffic','A private copy of the internet',1,'Paid priority moves that company’s traffic ahead in the queue.'],
    ['proof','Which pair uses two different kinds of proof?','Two passwords','A PIN and a password','A password and a security key',2,'One is something you know and the other is something you have.']
  ])
};

export const prompts = {
  education:{
    title:'Should every lesson go live?', format:'4.5 · Paper 1 · Part (c)', job:'school-tech-plan', minutes:20,
    context:'Remote schooling can turn a connection gap into missed class time. At Bellwater School, 18 of 90 households share one device. A live trial cut the average wait for feedback from two days to ten minutes.',
    ask:'Evaluate the extent to which Bellwater should require live lessons instead of offering recordings.',
    mechanism:'Explain how timing or bandwidth affects participation.', evidence:'Weigh the feedback time against shared devices.'
  },
  health:{
    title:'Who gets through to the clinic?', format:'4.4 · Paper 2 · Q3', job:'hospital-tech', minutes:10,
    context:'Rural clinics use telehealth to reduce travel. Bellwater tested video visits for one month.',
    sources:['Clinic report · Of 80 completed calls, 68 saved a trip. Staff logged six interrupted calls.','Community survey · Of 30 households invited, 19 avoided travel. Eight could not start a call because their link failed.'],
    ask:'Compare and contrast what Sources A and B reveal about access to care. Use a detail from each.',
    mechanism:'Who can connect, and who gets counted?', evidence:'Compare completed calls with invited households.', comparison:true
  },
  ai:{
    title:'Who makes the shortlist?', format:'3.6 · Paper 2 · Q4', job:'ai-lab', minutes:40,
    context:'Hiring systems learn from past decisions. Bellwater’s fish plant wants to rank applicants before interviews.',
    sources:['Vendor · A pilot cut screening time from six hours to two. Training labels came from past hires.',
      'Union · Eight of 20 qualified career changers missed the cut, compared with two of 20 returning workers.',
      'Manager · A second reader recovered six missed applicants. Each review added ten minutes.',
      'Applicant survey · Half of 32 respondents said they would apply again only if they could challenge a rejection.'],
    ask:'Using the sources and your own knowledge, evaluate whether the plant should use this model. Combine sources by theme and justify a condition for use.',
    mechanism:'Trace the training labels to a shortlist decision.', evidence:'Connect two sources to the same claim. Whose view is missing?'
  },
  networks:{
    title:'Who gets the bandwidth?', format:'3.4 · Paper 1 · Part (c)', job:'lantern-city', minutes:20,
    context:'Schools share a limited internet link. Bellwater’s router gave live lessons priority. Video freezes fell from 12 to 3 per class. Average upload time rose from 4 to 9 minutes.',
    ask:'Evaluate the extent to which the school should give live lessons priority over other network traffic.',
    mechanism:'How does a priority queue change the wait?', evidence:'Compare freezes with file upload times.'
  }
};
