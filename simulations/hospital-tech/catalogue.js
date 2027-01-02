// Costs in thousands of fictional dollars. Deltas are scenario assumptions.
export const goals = {wait:'Cut wait times', reach:'Reach rural patients', safety:'Keep patient data safe'}
export const people = {
  doucette:['Mrs. Doucette','78 · Rural resident','I have a basic phone. The internet cuts out on the hill.',13,16],
  sam:['Sam','16 · Lives with type 1 diabetes','My wearable glucose monitor goes everywhere with me.',42,12],
  priya:['Priya','Emergency room nurse','I’m already juggling three alerts and a waiting room.',29,44],
  akande:['Dr. Akande','Family doctor','Show me what the numbers miss before I rely on them.',67,37],
  leo:['Leo','Deaf patient','I use captions and sign language interpreting.',12,67],
  jordan:['Jordan','19 · Mental-health app user','I feel anxious. I want support without constant reminders.',48,73],
  it:['IT officer','Hospital security officer','I need to keep records safe and clinics connected.',86,61],
  board:['Board','Hospital board · Represents taxpayers','We have one year. Where would our money do the most good?',72,12],
  insurer:['Insurer','Health insurance representative','Can we see the records we need to check claims?',89,25]
}
export const categories = ['Care','Access','Security','Staff']
// Quarter 1 offers these six. All 18 open from quarter 2.
export const firstSix = ['video','records','phone','captions','mfa','training']
const item = (category,title,cost,icon,definition,data,needs,delta) =>
  ({category,title,cost,icon,definition,data,needs,delta})
export const cards = {
  video:item(0,'Telehealth video visits',62,'video','Telehealth means care at a distance. Telemedicine lets a clinician see patients over a video link.','Live sound and video go to the clinic. Staff save visit notes, not the call.','Both ends need a camera, a steady internet provider (ISP) link and an encrypted call.',{wait:-4,reach:12}),
  records:item(0,'Shared health records',76,'file','A shared electronic health record (EHR) lets hospital and rural teams read the same chart.','Test results and notes go to a central record. Insurers need separate permission.','Clinics need a secure network link, staff sign-in and a log of who opens each record.',{wait:-8,reach:4,safety:-6}),
  wearable:item(0,'Remote monitoring',48,'pulse','A wearable medical device measures a body signal and alerts a care team to changes.','Sam’s glucose readings travel by phone to a supplier’s server, then the nurse dashboard. Who controls the copy?','Pair devices privately, encrypt uploads and decide who reviews alerts.',{reach:5,stress:5,safety:-3}),
  ai:item(0,'AI triage in the ER',68,'sort','AI in predictive medicine uses patterns in past cases. A risk score ranks patients by likely urgency.','Symptoms and vital signs go to a hospital model. It sends a ranked list to the emergency room (ER).','Restrict access, test errors across groups and consider a nurse review. A score can be wrong.',{wait:-9,safety:-2}),
  mental:item(0,'Mental-health app',37,'heart','A partner app offers check-ins and exercises between appointments. Reminders can also compete for attention.','Mood logs and device IDs go to the vendor. Advertising partners might receive data.','Use encrypted connections and check the privacy agreement before sharing.',{reach:5,wait:-2}),
  phone:item(1,'Phone visits',23,'phone','Patients can book a voice call when travel or video is difficult.','A clinic phone receives the call. Staff save a short note on the chart.','A phone line works without broadband. Confirm identity and call somewhere private.',{reach:9,stress:2}),
  hub:item(1,'Village video hub',42,'home','A private booth at the rural clinic provides a connected tablet and a helper.','Booking times go to the clinic. Video goes to the care team, with no local recording.','Provide a reliable ISP link and clear each session before the next visitor.',{reach:11,access:3}),
  portal:item(1,'Patient portal app',39,'device','A portal lets patients check results and change appointments themselves.','Bookings and messages move between a patient’s device and the hospital server.','Use secure sign-in. Test screen readers, captions and plain language before launch.',{wait:-5,reach:3,safety:-2}),
  captions:item(1,'Captions & interpreting',30,'text','Live captions show speech as text. A remote sign language interpreter joins when requested.','Audio reaches a caption service. A signed video feed returns to the patient.','Use a private channel, consent and enough bandwidth for clear hand movements.',{access:19,stress:1}),
  review:item(1,'Accessibility review',18,'eye','Disabled testers check booking pages, captions, plain language and screen reader labels. Staff fix barriers.','Test accounts send reports to the design team without real health details.','Check keyboard use on a test site. Keep testers’ contact details private.',{access:12,wait:1}),
  mfa:item(2,'Staff MFA',15,'lock','Multi-factor authentication (MFA) asks for two kinds of proof, like a password and a security key.','The sign-in service checks proof and logs the attempt.','Connect to the identity service and protect recovery codes offline.',{safety:5,stress:1}),
  backups:item(2,'Offline backups',24,'disk','Keep a disconnected copy to restore files after an attack. Practise restoring it.','A protected copy of charts and schedules goes to offline storage.','Disconnect the backup after copying. Lock it away and test recovery.',{safety:5}),
  phishing:item(2,'Phishing practice',12,'mail','Staff practise spotting fake messages that try to steal sign-in details.','Practice reports go to the security team. No passwords are collected.','Use the staff mail network and a trusted reporting address.',{safety:3,stress:1}),
  segments:item(2,'Network segmentation',32,'network','Separate network zones limit traffic between guest devices, office computers and clinical systems.','Connection logs go to IT. Approved clinic traffic crosses a firewall.','Set rules between zones and test that needed services still connect.',{safety:6,wait:1}),
  privacy:item(2,'Privacy agreement check',14,'shield','Review vendor contracts. Require permission for new uses and ban transfers to advertisers.','Staff map where identifiers and health data go and record limits in a contract register.','Check outgoing connections against the agreement. Rules alone cannot guarantee compliance.',{safety:4}),
  training:item(3,'Staff training',28,'book','Give staff protected time to practise each new tool before using it with patients.','Practice results go to a local training account using made-up charts.','Keep training accounts off the live network and use separate passwords.',{stress:-10,wait:2}),
  help:item(3,'IT helpdesk',34,'help','A support team handles login and connection problems for patients and staff.','A ticket with device and error details goes to IT. Leave medical notes out.','Offer a phone line, a secure portal and identity checks for account recovery.',{stress:-7,reach:4,access:4}),
  nurse:item(3,'Nurse review of triage',31,'person','Keep a nurse in the loop. A second look at symptoms can change an urgent or routine ranking.','A nurse compares queue entries with symptoms and records corrections in the hospital chart.','Use staff-only terminals and log overrides. With AI, compare errors before and after review.',{wait:3,stress:3})
}
export const glossary = [
  ['Stakeholder','A person or group affected by a decision. An impact is what changes now, for whom. An implication is what could follow over time.'],
  ['Access and accessibility','Access means being able to get a service. Think device, connection and cost. Accessibility asks whether a disabled person can use it. Leo can have fast internet and still need captions.'],
  ['Digital divide','Unequal access to devices, connectivity or skills. A video clinic can save a trip for one neighbour and exclude another.'],
  ['Assistive technology','Tools that help disabled people do a task. A screen reader reads text aloud. A caption display makes speech visible.'],
  ['Medical diagnostics','Tests and observations help identify a condition. A false positive flags a condition that is absent. A false negative misses one that is present. Triage sorts urgency before diagnosis.'],
  ['R&D and robotic surgery','Research and development (R&D) means creating and testing new tools. In robotic surgery, a surgeon controls robotic instruments. Researchers can test how accurately they follow movements.'],
  ['RFID and implants','Radio-frequency identification uses radio waves to read a tag, for example on a wristband. An implant sits inside the body. Some implanted devices can send readings to an external reader. Who should be allowed to read them?'],
  ['Attention, addiction and anxiety','Alerts can interrupt attention. Some people feel anxious about missing a check-in. Addiction involves losing control of a behaviour despite harm. Frequent use alone cannot establish it.'],
  ['Networks and five security layers','A network links devices. An internet service provider (ISP) links a site to the internet. Trace five defences here, from locked rooms to network rules, protected devices, app sign-ins and encrypted data. Staff choices matter across all five.'],
  ['Ransomware','Malicious software can lock files and demand payment. Isolating systems can limit spread. A tested offline copy helps staff restore work.'],
  ['Reading the numbers','These are invented examples for Bellwater. Wait is a typical clinic wait in minutes. Rural reach is the share of 100 rural patients who can get care. Safety, staff stress and accessibility are model indicators out of 100. Higher stress or longer waits mean more pressure.'],
  ['Reading the faces','A smile shows a gain. A frown shows a burden. A level mouth means no change or a balance of both. Choose any portrait to read each effect. The board compares the balance of gains and burdens across the year.']
]
