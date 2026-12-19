// All prices, classroom practices and loads describe the fictional Bellwater pilot.
export const goals = ['Raise engagement in Grade 9','Support students who learn from home','Close the homework gap'];
export const groups = ['Network','Devices','Platforms','Policy','People','Bells'];
export const levels = {
  S:['Substitution','Swap the tool. The task stays the same.'],
  A:['Augmentation','Keep the task and add a useful feature.'],
  M:['Modification','Redesign a major part of the task.'],
  R:['Redefinition','Make a new task possible that was impractical before.']
};
export const times = {
  regular:['08:30','Six 55 min classes','15:00','15:10',50,1],
  flex:['08:30','Five 60 min classes + 30 min flex','15:00','15:10',35,.78],
  late:['09:15','Six 55 min classes','15:45','15:55',45,1.08],
  block:['08:30','Three 110 min projects','15:00','15:15',60,1.24]
};
export const cards = {};
function card(group,id,title,price,load,def,data,who,task,level,why) {
  cards[id]={group,id,title,cost:price*1000,load,def,data,who,task,level,why};
}
card(0,'wifi','Wi-Fi access points',16,0,'New radios connect more devices to the school LAN. Wi-Fi rises from 90 to 220 Mbps.','Device IDs and connection times','Classes in crowded rooms','Read the same handout on a connected laptop.','S','The reading is unchanged. Faster Wi-Fi alone does not redesign a task.');
card(0,'isp','Faster ISP link',14,0,'Buy more bandwidth to the internet, from 110 to 250 Mbps.','Traffic totals and addresses','Classes using cloud services','Search the same online library with faster previews.','A','Previews speed up the same search. The link supports that improvement.');
card(0,'filter','Content filter',5,-6,'Block selected sites and save some bandwidth. Useful pages can be blocked too.','Requested sites and blocked visits','Younger web users','Research the same topic with warnings on flagged sites.','A','Warnings help during a familiar research task. Who decides which sites are safe?');
card(0,'guest','Family guest network',6,3,'Separate evening visitors from school files on Wi-Fi.','Guest logins and session times','Families taking evening classes','Families and students co-edit a local skills guide across two classes.','M','The project now depends on family contributions and revisions across classes.');
card(1,'one','1:1 Chromebooks',52,20,'Lend every student a laptop for school and home.','Loan register and device IDs','Students sharing a computer','Type the same journal entry once written on paper.','S','Each student has a device, but the writing task is unchanged.');
card(1,'cart','Shared carts',19,9,'Classes book a trolley of laptops for use at school.','Bookings and checkouts','Classes without enough devices','Use spellcheck on a typed field report.','A','Spellcheck adds feedback to an existing task.');
card(1,'byod','BYOD with loaners',12,12,'Bring your own device or borrow one from a small pool.','Loan records and device IDs','Students who need occasional loans','Use a camera to add zoomable details to field notes.','A','Zoom adds a useful feature to note taking. A limited pool can still run out.');
card(1,'hot','Hotspot lending',14,0,'Lend mobile internet connections for use at home where there is cell coverage.','Loan dates and data totals','Families without reliable internet','Submit the same worksheet from home instead of at school.','S','The location changes. The task stays the same.');
card(2,'lms','Learning platform · LMS',9,10,'A learning management system puts assignments and feedback online.','Submissions, marks and logins','Students catching up','Submit work online and get automatic deadline reminders.','A','Reminders improve a familiar hand-in process.');
card(2,'video','Recorded lessons',8,38,'Asynchronous video lets students watch at different times.','Watch times and views','Students who miss class','Watch a recording in place of the same lecture.','S','The lecture stays intact. If students remix clips into their own explanation, that can be Modification.');
card(2,'live','Live video classes',11,62,'Synchronous classes bring everyone together at the same time.','Attendance, voice and image','Remote learners who can join live','Remote and in-room teams rotate between peer critiques and live revisions.','M','The critique and revision cycle changes how teams work together.');
card(2,'math','Adaptive math app',13,14,'Software picks practice questions using past answers.','Answers, errors and time spent','Learners who need targeted practice','Practise fractions with instant hints for recurring errors.','A','The hints improve existing practice. Check how the app groups learners.');
card(2,'ai','AI writing tutor',12,16,'A cloud service generates suggestions for a draft. Its advice can be wrong.','Prompts, drafts and ratings','Writers waiting for feedback','Compare AI and peer advice, check claims and defend each revision.','M','Evaluating two kinds of feedback becomes part of the writing task.');
card(2,'design','Collaborative design',10,24,'Creative computing means making something with code or digital tools.','Projects, profiles and edit histories','Student creators','Two schools co-code a shared live model using sensors in both harbours.','R','A live model built from two distant sensor feeds was impractical with paper.');
card(2,'vr','VR field-trip kit',24,52,'Headsets show a virtual place. Some users need a screen alternative.','Head movements and sessions','Students unable to travel','Teams enter a shared reef, shift sea levels and record views from inside it.','R','A group can manipulate a reef and observe it from underwater without travelling.');
card(3,'monitor','Device monitoring',8,9,'Staff can review screens on school devices. This can discourage private questions.','Screen images and site histories','Staff checking on stalled work','Teachers give a private hint when they see a stuck learner.','A','A quicker hint improves the same exercise. Watching screens also shifts power to staff.');
card(3,'phone','Phone policy',2,-5,'Store phones during instruction, with exceptions for learning needs.','Exception records','Learners who want fewer distractions','Replace a phone quiz with the same quiz on a classroom computer.','S','Only the device changes. Check who depended on a phone.');
card(3,'privacy','Data privacy agreement',5,0,'Check vendor rules for who can see, keep and delete student data.','Contract terms, no new learner data','Anyone using a vendor account','Submit the same essay through an approved service.','S','Safeguards matter, but the essay task stays the same.');
card(3,'captions','Captions & access review',7,1,'Check all videos for accurate text, audio descriptions and keyboard controls.','Review notes and error reports','Learners needing other ways to follow video','Search a checked transcript while reviewing a lesson.','A','Search and playback controls improve the same review task.');
card(4,'pd','Teacher development',10,1,'Teachers practise new teaching methods together during paid training.','Attendance and reflections','Teachers trying new tools','Students use a shared peer review cycle to rebuild a class guide.','M','Teachers redesign the assignment around several rounds of peer editing.');
card(4,'help','IT helpdesk',12,2,'A technician handles device problems during school hours.','Ticket details and device IDs','Teachers and device borrowers','Use guided troubleshooting to return to the same lab.','A','Guidance helps students resume the existing task sooner.');
card(4,'citizen','Digital citizenship',4,2,'Teach privacy, respectful participation and how to challenge claims.','Practice choices and reflections','Students posting online','Teams trace a viral claim across sites and publish an annotated correction together.','M','The task shifts from reading one article to tracing, checking and correcting a claim.');
card(4,'leaders','Student tech leaders',5,3,'Train peers to coach classmates and build digital skills.','Support topics and shift times','New users and peer coaches','Peer teams turn common help requests into a library of interactive fixes.','M','Learners now design and test help for others.');
card(5,'regular','Current schedule',0,0,'Keep six periods and the usual bus run.','Attendance','Families with fixed routines','Read the morning bulletin on screen instead of paper.','S','The same information reaches the same group in the same way.');
card(5,'flex','Flex block',3,0,'Stagger catch-up time for asynchronous work. Teachers supervise during some prep time.','Sign-ins and catch-up tasks','Students without study time at home','Use a self-paced checklist with reminders to finish missed work.','A','Reminders and flexible timing make existing work easier to finish.');
card(5,'late','Later start',4,0,'Move classes and buses 45 minutes later. Afternoon commitments may clash.','Attendance and bus counts','Students tired early in the morning','Use an online form instead of a paper morning check-in.','S','The new time changes routines. The check-in itself stays the same.');
card(5,'block','Long project blocks',3,0,'Group lessons into longer sessions. More classes use the network together.','Room bookings and attendance','Teams building prototypes','Teams build, test, swap and revise a prototype in one shared session.','M','The new work cycle lets teams respond to feedback during class.');
export const remix = {...cards.video, task:'Students remix video clips into explanations and exchange edits.', level:'M', why:'Editing and explaining replace passive viewing. Watching the original lecture unchanged would be Substitution.'};
export const useFor = entry => entry.remix ? remix : cards[entry.id];
export const people = [
 ['Maya','Student · unreliable home internet','I try to finish online work before the bus comes.'],
 ['Jon','Student · dyslexia','I like to listen and follow the text at my own pace.'],
 ['Ava','Student · afternoon sports','Away games mean I miss the last class.'],
 ['Mr. Okafor','Veteran teacher · sceptical','How much prep time will this take?'],
 ['Ms. Lee','New teacher · eager to experiment','I want students to make something together.'],
 ['Parents','Families balancing home routines','Will everyone need to buy a device?'],
 ['IT technician','School network and repairs','The busiest minute matters more than the daily average.'],
 ['Principal','Learning and staff time','Show me what changes for learners.'],
 ['School board','Public spending and trust','Which costs and risks will carry over?']
];
export const events = [
 {title:'A week at home', story:'Water repairs move two classes online. Maya shares an unreliable connection. How will you keep students involved?',
 options:['Prepare offline packs · extra teacher prep','Hold live check-ins · some families may miss out'],
 place:'United States · April 2020',name:'The homework gap',source:'Pew Research Center, 2020',
 url:'https://www.pewresearch.org/short-reads/2020/09/10/59-of-u-s-parents-with-lower-incomes-say-their-child-may-face-digital-obstacles-in-schoolwork/',
 fact:'In a survey, 59% of lower-income parents with children in remote schooling expected at least one digital barrier.',
 link:'A timetable can make a connection problem into missed class time.'},
 {title:'A video without words',story:'An exchange class shares a science clip without captions. Jon wants audio and text together. What happens before Friday?',
 options:['Check a transcript together · delay the lab','Give a spoken recap now · no searchable text'],
 place:'Berkeley, California · March 2017',name:'Who could use the recordings?',source:'UC Berkeley News, 2017',
 url:'https://news.berkeley.edu/2017/02/24/faq-on-legacy-public-course-capture-content/',
 fact:'After a US Justice Department accessibility finding, UC Berkeley began removing older course recordings from public access.',
 link:'A working link gives access, while captions and usable controls help make the lesson accessible.'},
 {title:'An old account surfaces',story:'A service still holds last year’s class lists. A parent asks who can open them. How will you respond?',
 options:['Review permissions and delete old lists · delay setup','Keep records for comparisons · accept more exposure'],
 place:'New York State · disclosed in 2022',name:'Illuminate Education breach',source:'New York Attorney General, 2025',
 url:'https://ag.ny.gov/press-release/2025/attorney-general-james-and-multistate-coalition-secure-51-million-education',
 fact:'Attackers used a former employee’s credentials. The breach exposed records of about 1.7 million New York students.',
 link:'Limiting old accounts and stored data can reduce the harm of a breach.'},
 {title:'Whose draft is it?',story:'Students bring AI suggestions into a writing workshop. Ms. Lee wants them to check every claim. What should the school try?',
 options:['Run a supervised comparison · extra planning','Use peer feedback only · lose a chance to practise AI checks'],
 place:'New York City · January–May 2023',name:'Rethinking ChatGPT in schools',source:'Chancellor David Banks in Chalkbeat, 2023',
 url:'https://www.chalkbeat.org/newyork/2023/5/18/23727942/chatgpt-nyc-schools-david-banks/',
 fact:'After restricting ChatGPT on school networks, the city’s schools chancellor described a shift toward guided classroom experiments in May.',
 link:'A restriction changes access at school while families may still have different options at home.'}
];
export const concepts = {
 Change:'How do routines shift when a new tool arrives?',
 Power:'Who sets the rules or gets to see the data?',
 'Values and ethics':'Which principles guide a fair decision when safety and privacy compete?',
 Systems:'How do devices, people and rules depend on each other?',
 Identity:'How might a learner profile shape how others see a student?',
 Expression:'Whose ideas can be shared, and in what formats?',
 Space:'How does learning move between the classroom, home and online spaces?'
};
export const glossary = {
 'Access and accessibility':'Access means having a device and connection to reach a lesson. Accessibility means being able to use it, for instance with captions or a keyboard. You can have one without the other.',
 'Digital divide':'Unequal access to devices, connectivity or digital skills. The homework gap is the difficulty some students face doing online work outside school.',
 'Pedagogy':'How and why someone teaches. In formal education, a school plans teaching around a curriculum. Remote learning happens away from the classroom.',
 'Synchronous and asynchronous':'Synchronous learning happens at the same time, like a live lesson. Asynchronous work happens at different times, like replying later to a recording.',
 'Social-emotional learning':'Practising how to manage feelings and relationships, for example giving respectful peer feedback.',
 'Critical thinking':'Check evidence and assumptions before accepting a claim. Can you verify an AI tutor’s suggestion?',
 'Creative computing':'Use technology to design, code or build an original work, like a digital harbour model.',
 'Non-formal and post-formal education':'Non-formal learning is organized outside the regular curriculum, like an evening workshop. Post-formal learning continues after formal schooling.',
 'MOOC':'A massive open online course lets many people join a course online. Some let you choose your own pace.',
 'Self-guided learning':'You choose what to study and how to practise. Competency development means building a skill you can show in a real task.',
 'Bandwidth and capacity':'Bandwidth is how much data a link can carry each second, measured here in megabits per second (Mbps). Network capacity is what the whole path can handle. Load is the traffic trying to use it.',
 'Access point → LAN → ISP':'A Wi-Fi access point connects devices to the local area network (LAN) inside school. The internet service provider (ISP) link carries traffic outside it. The slower part limits the whole trip.',
 'Cloud services, data and privacy':'A provider’s computers store or process information online. A draft or login time is data. Privacy concerns who can use that data and for what purpose.',
 'SAMR model':'Classify the learning task a tool supports. Different uses can fit different levels. Choose the level that fits the purpose. Higher does not always mean better.'
};
