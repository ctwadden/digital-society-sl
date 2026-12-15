/* Lift: drill data. Original practice material, not IB-issued.
   Every scenario, question, weak answer and stronger answer here was written by the studio.
   Segment tags: see TAGS in index.html. */
window.MOVES = [
 {id:'M1', name:'Define, then apply', where:'Paper 1 (a) · Paper 2 Q1', rule:'For "outline why X is an example of Y": sentence 1 defines Y in general. Sentence 2 shows Y happening in this case.', frame:'[Term] is … In this case, … so …'},
 {id:'M2', name:'Idea, then "so what here?"', where:'Paper 1 (b) · Paper 2 Q2', rule:'An explain point earns its second mark when you say why it matters for the person or organisation the question names, in this scenario.', frame:'[Idea]. Because [detail from the case], this means [consequence for them].'},
 {id:'M3', name:'Name the technology', where:'Paper 1 (b)', rule:'"Technical" means hardware, software, data, storage, bandwidth or processing. Name one, then say what it does to the system or its users.', frame:'[Specific hardware/software/data issue], so [effect on the system or users].'},
 {id:'M4', name:'Same stem, different answers', where:'Paper 1 (b)', rule:'When parts ask about collecting, storing and sharing, each answer needs its own mechanism, written from the organisation\'s side, with its own consequence.', frame:'Collect: only what\'s needed… Store: encrypted / limited access / deleted after… Share: only with… under…'},
 {id:'M5', name:'Stop when the marks are earned', where:'Paper 1 (a) · Paper 2 Q1', rule:'For identify and short outline answers, one clean line per mark. Extra writing earns nothing and steals time from the 8- and 12-mark questions.', frame:'1. … 2. …'},
 {id:'M6', name:'Keep the question\'s words', where:'Paper 1 (c) · Paper 2 Q4', rule:'Every paragraph uses the question\'s own words and the group it names. If a paragraph could be pasted into a different essay, it is off course.', frame:'[Question\'s technology] could [question\'s focus] for [named group] because…'},
 {id:'M7', name:'Develop two steps', where:'Paper 1 (c) · Paper 2 Q4', rule:'Take one idea two steps further (so… which means…), then say when it would not hold. Show a concept happening; don\'t just name it.', frame:'[Point], so [step 1], which means [step 2]. This only holds if…'},
 {id:'M8', name:'Use the evidence', where:'Paper 1 (c) · Paper 2 Q4', rule:'Name a specific detail from the stimulus or a real case you studied, then test it: is the claim true, for whom, and how far?', frame:'The [source] claims "…". [Detail] supports this, but…'},
 {id:'M9', name:'Realistic, not catastrophic', where:'Paper 1 (c) · Paper 2 Q4', rule:'Give the likely harm, not the worst case, and name a real law, regulator or control instead of just calling something illegal.', frame:'The more likely risk is… Under [law/control], …'},
 {id:'M10', name:'Judge with conditions', where:'Paper 1 (c) · Paper 2 Q4', rule:'A conclusion is a judgement, not a summary: how far, for whom, under what conditions, and with what limit.', frame:'To a [large/moderate/limited] extent: for [whom], if [condition], but only/unless [limit].'},
 {id:'M11', name:'Pair the sources', where:'Paper 2 Q3', rule:'Put both named sources in one sentence with a comparison word, then say what it means for the group the question names.', frame:'Both A and C… but A…, whereas C…, which means [group]…'},
 {id:'M12', name:'Theme, not source by source', where:'Paper 2 Q4', rule:'Organise by theme (traffic, access, cost, privacy). Use two or more sources in one sentence and say what they show together.', frame:'On [theme], Sources … together suggest… From my own knowledge…'}
];

const PARK = {
 A:'Source A (city council press release): "Our new smart parking app uses road sensors to show free spaces in real time. In the pilot zone, drivers spent up to a third less time looking for a space."',
 B:'Source B (traffic engineer\'s report): In the six-month pilot, congestion in the pilot zone fell by 8%, but it rose by 5% in the streets just outside it.',
 C:'Source C (blog by a disability-rights group): "The app needs a smartphone and a data plan. Accessible bays are not shown separately, so disabled drivers still have to drive around searching."',
 D:'Source D (survey of town-centre shopkeepers): Most say customers now park more easily. Several say some customers now shop at the out-of-town mall, where parking is free.'
};
const BUS = 'Stimulus: A city puts AI cameras on its buses to detect passengers who don\'t pay. The transport chief says the cameras "will make public transport fairer for everyone who pays".';

window.DRILLS = [
/* ---------- Session 1 ---------- */
{id:'d1', s:1, move:'M1', part:'Paper 1 (a)', marks:2,
 scen:'A city library is turning its paper newspaper archive into an online archive. Staff photograph every page, and software turns the images into searchable text.',
 q:'Outline why the library\'s online archive is an example of digitization.',
 weak:'The library is using technology instead of paper, so it is more modern and people can find things more easily online.',
 opts:[
  ['It never says what digitization is, so there is nothing to apply to the case.',1,'Yes. Without a definition, the answer only describes the change. The first mark is usually for the meaning of the term.'],
  ['It needs a disadvantage to balance it.',0,'No. A 2-mark outline doesn\'t ask for balance. That time is better spent elsewhere.'],
  ['It needs an introduction first.',0,'No. Short answers never need an introduction. Start with the mark-earning sentence.']],
 model:[['d','Digitization is converting physical or analogue information into digital data that computers can store and process.'],['a',' Here, the library photographs paper pages and turns the images into searchable text, so the newspapers now exist as digital files.']],
 checks:['My first sentence defines the term without mentioning the case.','My second sentence names what was converted in this case, and how.']},

{id:'d2', s:1, move:'M2', part:'Paper 1 (b)', marks:2,
 scen:'A rural secondary school switches from a paid learning platform to open-source software. Its IT budget is small, and one technician supports 600 students.',
 q:'Explain one advantage for the school of using open-source software.',
 weak:'One advantage is that open-source software is free.',
 opts:[
  ['It\'s too short. It needs at least three sentences.',0,'Not quite. Length isn\'t the issue: one well-built sentence pair is enough.'],
  ['It names an advantage but never says why it matters for this school.',1,'Yes. "Free" is the idea (1 mark). The second mark is for why that matters here: the small budget and 600 students.'],
  ['"Free" is wrong. Open-source software always costs money.',0,'No. Open-source software usually has no licence fee. The idea is fine; it just isn\'t developed.']],
 model:[['i','Open-source software usually has no licence fee.'],['s',' Because the school\'s IT budget is small, the money it would have spent on licences for 600 students can go on devices or on its one technician\'s time instead.']],
 checks:['I made one clear point.','My second sentence uses a detail from this school (budget, 600 students, one technician).']},

{id:'d3', s:1, move:'M3', part:'Paper 1 (b)', marks:2,
 scen:'A museum wants to build a 3D virtual tour of a fragile cave with ancient paintings, so visitors can explore it from home on a headset or in a web browser.',
 q:'Explain one technical challenge the museum faces in building the tour.',
 weak:'A technical challenge is that technology has limits, so the tour might not be as good as the real thing.',
 opts:[
  ['It should be about cost instead.',0,'No. Cost is an economic challenge, not a technical one.'],
  ['It should use the term "virtual reality" more often.',0,'No. Repeating a term doesn\'t add a technical reason.'],
  ['"Technology has limits" names no actual technology. It should say which hardware, software or data, and what effect it has.',1,'Yes. Examiners call answers like this vague. Name the thing (scans, file size, bandwidth, processing) and its effect.']],
 model:[['t','Capturing the cave in detail needs thousands of high-resolution scans, which produce a very large 3D model.'],['e',' Streaming a model that size needs fast internet and strong graphics hardware, so visitors on slow connections or older devices may get a laggy, low-detail tour.']],
 checks:['I named specific hardware, software, data, storage, bandwidth or processing.','I said what effect it has on the tour or its users.']},

{id:'d4', s:1, move:'M5', part:'Paper 1 (a)', marks:2,
 scen:'A supermarket chain installs electronic shelf labels that can change prices remotely during the day.',
 q:'Identify two features of electronic shelf labels.',
 weak:'Electronic shelf labels are a really important development in retail and show how digital systems are changing the way we shop. Firstly, they can change prices remotely from a central computer, which means staff do not have to walk around replacing paper labels, which saves a lot of time and money and could also reduce paper waste. Secondly, they show prices on a small digital screen. Overall, I think they are a positive change, but some customers may not like it.',
 opts:[
  ['It earns both marks in two short phrases, then wastes time. "Identify" needs one short line per feature.',1,'Yes. Everything except the two features earns nothing and costs minutes you need for part (c).'],
  ['It needs more detail on each feature to get the marks.',0,'No. "Identify" asks you to name. Extra detail doesn\'t add marks.'],
  ['It needs a stronger conclusion.',0,'No. A 2-mark identify question never needs a conclusion.']],
 model:[['i','1. Prices can be changed remotely from a central system.'],['i',' 2. Prices are shown on a small digital display instead of paper.']],
 checks:['One feature per line, no explanation.','My answer would take under a minute to write.']},

/* ---------- Session 2 ---------- */
{id:'d5', s:2, move:'M1', part:'Paper 1 (a)', marks:2,
 scen:'A food-delivery company fits sensors to its fridges and vans. Every minute, they send temperature readings over the internet to a dashboard.',
 q:'Outline why this is an example of the Internet of Things (IoT).',
 weak:'It is IoT because the company uses the internet to track its vans, which is helpful for the company.',
 opts:[
  ['It should explain the disadvantages of IoT.',0,'No. An outline of "why this is an example" needs no disadvantages.'],
  ['It uses the word "internet" but never says what makes something IoT.',1,'Yes. Say what the IoT is (physical objects with sensors that share data automatically), then show it in the case.'],
  ['It should name the company.',0,'No. The name doesn\'t show understanding of the term.']],
 model:[['d','The IoT is a network of everyday physical objects fitted with sensors and connectivity that collect and share data automatically.'],['a',' Here, the fridges and vans have temperature sensors that send readings to the dashboard every minute without anyone typing them in.']],
 checks:['My first sentence defines IoT in general.','My second sentence names the objects, sensors and data in this case.']},

{id:'d6', s:2, move:'M2', part:'Paper 1 (b)', marks:2,
 scen:'A food-delivery app ranks its riders using an algorithm that scores speed and customers\' star ratings. Riders with lower scores are offered fewer orders.',
 q:'Explain one disadvantage for riders of being ranked by this algorithm.',
 weak:'A disadvantage is that the algorithm could be unfair.',
 opts:[
  ['It should say algorithms are always biased.',0,'No. That\'s an overclaim. Explain how this one could be unfair.'],
  ['It should give an advantage as well.',0,'No. The question asks for one disadvantage.'],
  ['"Unfair" is the idea, but it never says how, or what happens to riders as a result.',1,'Yes. Show the mechanism (what the score measures) and the consequence for riders (orders, income).']],
 model:[['i','Star ratings can reflect things the rider can\'t control, such as a slow restaurant or a customer\'s bias, so the score can be unfair.'],['s',' Because lower scores mean fewer orders, a rider can lose income for reasons that were not their fault.']],
 checks:['I said how the algorithm could be unfair.','I said what that means for riders in this case.']},

{id:'d7', s:2, move:'M4', part:'Paper 1 (b) ×3', marks:6,
 scen:'A gym replaces membership cards with fingerprint scanners at the entrance. It needs policies for collecting, storing and sharing members\' fingerprint data.',
 q:'Explain why the gym needs an appropriate policy for (i) collecting, (ii) storing and (iii) sharing fingerprint data. [2 marks each]',
 weak:'(i) So members know what data is collected and can say no.\n(ii) So members know what data is stored and can say no.\n(iii) So members know what data is shared and can say no.',
 opts:[
  ['The three answers are the same idea with one word swapped. Each needs its own reason, from the gym\'s side.',1,'Yes. Collecting, storing and sharing are different problems with different fixes. A copied template scores badly on all three.'],
  ['Each answer needs to be longer.',0,'Not the main issue. Three long copies would still score badly.'],
  ['It should compare fingerprints with cards.',0,'No. The question is about policies for the fingerprint data.']],
 model:[['i','(i) Collecting only a fingerprint template, not a full image,'],['s',' means less sensitive data is held, so a breach exposes less and the gym is more likely to meet data-protection law.'],['i','\n(ii) Storing templates encrypted, with only two managers able to access them,'],['s',' makes stolen data hard to use. That matters because, unlike a card, a fingerprint can\'t be replaced.'],['i','\n(iii) Sharing data only with named partners, such as the scanner company for repairs, under a contract,'],['s',' stops fingerprints being sold or misused, which keeps members\' trust.']],
 checks:['Each answer uses a different mechanism (collect / store / share).','Each is written from the gym\'s side and ends with a consequence.']},

{id:'d8', s:2, move:'M11', part:'Paper 2 Q3', marks:6, src:['A','C'],
 scen:'A town has launched a smart parking app.',
 q:'Compare and contrast what Sources A and C reveal about the impact of the parking app on drivers.',
 weak:'Source A says the app shows free spaces in real time and saves time. Source C says the app needs a smartphone and does not show accessible bays. Both sources talk about the app.',
 opts:[
  ['It should bring in Sources B and D too.',0,'No. Q3 names two sources. Use those two.'],
  ['It summarises each source separately. It needs a comparison word joining them, and the impact on drivers.',1,'Yes. "Source A says… Source C says…" is two summaries, not a comparison.'],
  ['It should give the writer\'s own opinion of the app.',0,'No. Q3 asks what the sources reveal, not your verdict.']],
 model:[['c','Both sources agree the app depends on real-time data, but Source A presents it as saving all drivers time, whereas Source C shows the benefit is uneven.'],['m',' Drivers with smartphones and data plans spend less time circling, while disabled drivers, whose accessible bays are not shown, see little change. So the app may widen the gap between groups of drivers.']],
 checks:['I named both sources in one sentence with a comparison word (both, whereas, while, similarly).','I said what it means for the group the question names (drivers).']},

/* ---------- Session 3 ---------- */
{id:'d9', s:3, move:'M3', part:'Paper 1 (b)', marks:2,
 scen:'A hospital launches a chatbot that books appointments and answers common questions 24 hours a day.',
 q:'Explain one technical limitation of the chatbot.',
 weak:'The chatbot may not work properly sometimes, so patients will be annoyed.',
 opts:[
  ['"May not work properly" names no technical cause. Say which part fails and what happens.',1,'Yes. Name the language model, the training data or the server, and the effect on patients.'],
  ['It should be about patient privacy instead.',0,'No. Privacy is an ethical issue. The question asks for a technical limitation.'],
  ['It should say chatbots will replace doctors.',0,'No. That\'s off the question and an overclaim.']],
 model:[['t','The chatbot\'s language model is trained mostly on common questions, so it may misread unusual wording, slang or spelling mistakes.'],['e',' A patient describing an urgent symptom in an unexpected way could be offered a routine appointment, so the hospital still needs a quick route to a human.']],
 checks:['I named a technical part (model, training data, server, connection).','I said what effect it has on patients or the hospital.']},

{id:'d10', s:3, move:'M4', part:'Paper 1 (b) ×3', marks:6,
 scen:'A secondary school starts using an AI tool that gives instant feedback on students\' essays. It needs policies for collecting, storing and sharing the essays.',
 q:'Explain why the school needs an appropriate policy for (i) collecting, (ii) storing and (iii) sharing students\' essays. [2 marks each]',
 weak:'(i) It\'s important because students\' work is private.\n(ii) It\'s important because students\' work is private.\n(iii) It\'s important because students\' work is private and they might not want others to see it.',
 opts:[
  ['It should argue that AI feedback is bad for learning.',0,'No. The question is about data policies, not whether the tool is good.'],
  ['It needs examples from other schools.',0,'Not the main issue. Each part first needs its own mechanism.'],
  ['All three give the same reason. Each needs its own mechanism, from the school\'s side, with its own consequence.',1,'Yes. "It\'s private" three times can\'t earn three different sets of marks.']],
 model:[['i','(i) Collecting only the essay text and a student number, not names or photos,'],['s',' means less personal data is exposed if the tool is breached and helps the school follow data-protection rules for minors.'],['i','\n(ii) Deleting essays at the end of the year and storing them on servers in the school\'s own country'],['s',' limits how long the data is at risk and keeps it under the same privacy law.'],['i','\n(iii) Not letting the company use essays to train its AI unless families agree'],['s',' stops students\' work becoming part of a commercial product without consent, which protects trust between families and the school.']],
 checks:['Each answer uses a different mechanism.','Each ends with a consequence for the school, students or families.']},

{id:'d11', s:3, move:'M6', part:'Paper 1 (c)', marks:8, stim:BUS,
 scen:'One paragraph from an 8-mark answer.',
 q:'To what extent will AI cameras make public transport fairer?',
 weak:'AI is a powerful technology that is changing the world. AI can be used in many areas such as healthcare, education and self-driving cars. However, AI also has risks like job losses and bias, so governments must regulate AI carefully.',
 opts:[
  ['It\'s about AI in general. It never mentions buses, fare dodging or fairness, which are the question\'s own words.',1,'Yes. This paragraph could sit in any AI essay, which shows it is off course.'],
  ['It needs more examples of where AI is used.',0,'No. More general examples would take it further off course.'],
  ['It should start with a definition of AI.',0,'No. Part (c) rewards analysis of this case, not definitions.']],
 model:[['f','AI cameras could make bus travel fairer for passengers who pay,'],['v',' because fare dodgers currently get the same service for free. If detection raises revenue, the city could keep fares from rising.'],['l',' However, this is only fairer if the system\'s mistakes fall evenly. If it wrongly flags some groups more often, those passengers would be stopped unfairly, which is the opposite of the chief\'s aim.']],
 checks:['Every sentence uses a word from the question (AI cameras, public transport, fairer) or the stimulus.','This paragraph could not be pasted into a different essay.']},

{id:'d12', s:3, move:'M7', part:'Paper 1 (c)', marks:8,
 scen:'A school lets students use AI translation apps in language classes. One paragraph from an 8-mark answer.',
 q:'Evaluate the use of AI translation apps in the school\'s language classes.',
 weak:'This links to the concept of change, the content of AI and the context of education. AI translation apps help students. This is a big change.',
 opts:[
  ['It needs to name more concepts.',0,'No. Concepts can stay unnamed. What matters is showing them happen.'],
  ['The concept, content and context are labels that do no work. Explain how the app changes what students do, and what follows.',1,'Yes. Naming "change" isn\'t analysis. Showing the change and its consequences is.'],
  ['It should be shorter.',0,'No. It needs development, not cutting.']],
 model:[['i','Translation apps change how students tackle a hard text: instead of stopping at an unknown word, they can read on,'],['v',' so they keep the meaning of the whole passage, which means weaker readers can join the class discussion instead of sitting it out.'],['l',' The trade-off is that if they translate everything, they practise recall less, and recall is exactly the skill their exams test.']],
 checks:['My idea has a "so…" step and a "which means…" step.','I said when or for whom it would not hold.']},

/* ---------- Session 4 ---------- */
{id:'d13', s:4, move:'M5', part:'Paper 2 Q1', marks:2,
 scen:'Source A shows a smart doorbell with a camera, a motion sensor, a microphone and a speaker, connected to an app on the owner\'s phone.',
 q:'Identify one input device and one output device in the smart doorbell.',
 weak:'The input device is the camera because it takes in video of visitors, which is then processed and sent to the cloud for storage, which could create privacy problems for neighbours. The output is the video that is sent to the owner\'s phone.',
 opts:[
  ['It needs a quote from the source.',0,'No. Identify answers don\'t need quotes.'],
  ['Long answers score higher, so it is fine.',0,'No. Only the device names earn marks here.'],
  ['The input is right, but the rest wastes time, and "video" is output data, not an output device.',1,'Yes. Give a device for each: the camera in, the speaker (or phone screen) out.']],
 model:[['i','Input device: camera (or microphone, or motion sensor).'],['i',' Output device: speaker (or the screen on the owner\'s phone).']],
 checks:['I gave devices, not data.','One line each.']},

{id:'d14', s:4, move:'M8', part:'Paper 1 (c)', marks:8,
 stim:'Stimulus: A council puts free sensors in older residents\' homes. They alert a carer if there is no movement for 12 hours. The council says the scheme "lets older people live independently for longer". A residents\' group says some people feel "watched in their own homes".',
 scen:'One paragraph from an 8-mark answer.',
 q:'Discuss the council\'s use of home sensors to support older residents.',
 weak:'Home sensors are good because they help old people. They can call for help in an emergency. This makes people safer.',
 opts:[
  ['It never uses the stimulus details (the 12-hour alert, the council\'s claim, the residents\' concern). Pick one and test it.',1,'Yes. Stimulus details are what make an answer about this case, not any case.'],
  ['It needs statistics from the internet.',0,'No. You can\'t look things up in the exam. Use the stimulus and what you studied.'],
  ['It should explain how sensors are made.',0,'No. That\'s off the question.']],
 model:[['x','The council claims the sensors let older people "live independently for longer",'],['v',' and the 12-hour alert does mean a fall is noticed within a day rather than days later.'],['l',' But 12 hours is a long wait after a serious fall, so the scheme supports independence more for people at low risk than for those most likely to need urgent help.']],
 checks:['I named or quoted a specific detail from the stimulus.','I tested the claim instead of repeating it.']},

{id:'d15', s:4, move:'M9', part:'Paper 1 (c)', marks:8,
 scen:'A free fitness app shares users\' running routes with advertisers. One sentence from an 8-mark answer on privacy.',
 q:'Discuss the impact on users of the fitness app sharing their data.',
 weak:'Because the app shares data, hackers will steal everyone\'s identity and users\' homes will be robbed.',
 opts:[
  ['It should say sharing data is illegal.',0,'No. Name a specific law or control and what it requires instead.'],
  ['It jumps from data sharing to disaster in one step. Give a realistic risk and the law or control that applies.',1,'Yes. Examiners reward realistic dilemmas over worst cases.'],
  ['It should be more dramatic, to show how serious the risk is.',0,'No. Drama reads as unsupported.']],
 model:[['v','Running routes often start and end at home, so sharing them could reveal where a user lives and when they are usually out.'],['r',' The more likely harm is unwanted targeted advertising and loss of control over personal data, not burglary. Under data-protection laws such as the EU\'s GDPR, location data counts as personal data, so the app needs a clear legal basis, such as consent, before sharing it.']],
 checks:['My risk is a likely one, not the worst case.','I named a real law, regulator or control.']},

{id:'d16', s:4, move:'M10', part:'Paper 1 (c)', marks:8, stim:BUS,
 scen:'The conclusion of an 8-mark answer.',
 q:'To what extent will AI cameras make public transport fairer?',
 weak:'In conclusion, AI cameras have advantages and disadvantages. There are many good points but also some bad points. Overall, I think they are good.',
 opts:[
  ['A conclusion should stay neutral and not take a side.',0,'No. "To what extent" asks you to judge.'],
  ['A conclusion should add a new example.',0,'No. It should weigh what you have argued.'],
  ['It summarises and gives an opinion, but doesn\'t judge how far, for whom, under what conditions, or with what limit.',1,'Yes. A judgement with conditions is what separates the top level.']],
 model:[['j','AI cameras make public transport fairer to a moderate extent.'],['l',' They help passengers who pay if the extra fare revenue keeps prices down, but only if error rates are checked across different groups and anyone flagged can challenge the decision.'],['j',' Without those checks, the system could move unfairness onto passengers who are wrongly stopped.']],
 checks:['My judgement says how far (largely, moderately, only partly).','It names for whom, a condition (if or when) and a limit (but only, or unless).']},

/* ---------- Session 5 ---------- */
{id:'d17', s:5, move:'M6', part:'Paper 2 Q4', marks:12, src:['A','B','C','D'],
 scen:'One paragraph from a 12-mark answer.',
 q:'With reference to the sources and your own knowledge, discuss the advantages and disadvantages of the parking app for disabled drivers.',
 weak:'A disadvantage is that the council stores lots of data from road sensors on its servers, which hackers could attack. If hackers got in, they could steal data.',
 opts:[
  ['It needs more about hackers.',0,'No. More on hackers takes it further from disabled drivers.'],
  ['It\'s true, but it\'s about data security in general. Link it to disabled drivers or cut it.',1,'Yes. Points not tied to the question\'s focus get marked "off course", however true they are.'],
  ['It should quote Source A\'s statistic.',0,'Not the fix. The point is off focus whatever it quotes.']],
 model:[['f','A disadvantage for disabled drivers is that accessible bays are not shown separately (Source C),'],['v',' so the app\'s real-time data does not reach the drivers who most need a specific space. They still have to search for a bay, which cancels the time saving Source A promises.']],
 checks:['Every point mentions the group in the question (disabled drivers).','I cut anything I couldn\'t link to them.']},

{id:'d18', s:5, move:'M7', part:'Paper 1 (c)', marks:8,
 scen:'A town introduces shared e-scooters that you unlock with an app. One paragraph from an 8-mark answer.',
 q:'Evaluate the town\'s decision to introduce app-based e-scooters.',
 weak:'E-scooters are good for the environment. They are also convenient. However, they can be dangerous.',
 opts:[
  ['It has three ideas and develops none. Pick one and take it two steps further.',1,'Yes. One developed point beats three bare ones.'],
  ['It should add a fourth idea.',0,'No. More bare ideas still earn little.'],
  ['It needs a definition of an e-scooter.',0,'No. Part (c) rewards analysis, not definitions.']],
 model:[['i','E-scooters could cut short car journeys in the town centre,'],['v',' because a 2 km trip that is too far to walk but too short for the bus is easy on a scooter, which means less traffic and lower emissions at peak times.'],['l',' That only holds if scooters replace car trips. If they mostly replace walking, the environmental gain is small.']],
 checks:['One idea, developed: point, then because or so, then which means.','I said when it would not hold.']},

{id:'d19', s:5, move:'M10', part:'Paper 2 Q4', marks:12, src:['A','B','C','D'],
 scen:'The conclusion of a 12-mark answer.',
 q:'With reference to the sources and your own knowledge, discuss the advantages and disadvantages of the parking app for the town\'s residents.',
 weak:'In conclusion, the app has advantages like saving time (Source A) and disadvantages like needing a smartphone (Source C). Overall, it is a good app.',
 opts:[
  ['It should list every source again.',0,'No. Listing isn\'t judging.'],
  ['It summarises, then gives a bare opinion. It needs a judgement: for whom, under what conditions, with what limit.',1,'Yes. Use "taken together" and give conditions.'],
  ['It should end with a question for the reader.',0,'No. End with your judgement.']],
 model:[['h','Taken together, the sources suggest the app mostly benefits drivers who already have smartphones and don\'t need accessible bays.'],['l',' For disabled drivers and people without data plans, it brings little benefit unless the council adds accessible-bay data and a non-smartphone option, such as street signs showing free spaces.'],['j',' So the app is an improvement for residents, but an uneven one.']],
 checks:['I used "taken together" (or similar) to combine sources.','My judgement names for whom, and a condition or limit.']},

{id:'d20', s:5, move:'M12', part:'Paper 2 Q4', marks:12, src:['A','B','C','D'],
 scen:'One paragraph from a 12-mark answer.',
 q:'With reference to the sources and your own knowledge, discuss the advantages and disadvantages of the parking app for the town\'s residents.',
 weak:'Source A says the app saves time. Source B says congestion fell 8% but rose nearby. Source C says disabled drivers are left out. Source D says shopkeepers have mixed views.',
 opts:[
  ['It should leave out the sources that disagree.',0,'No. Disagreement between sources is useful for evaluation.'],
  ['It should quote each source in full.',0,'No. Longer summaries are still summaries.'],
  ['It goes source by source. Group the sources around one theme and say what they show together.',1,'Yes. Working through A, B, C, D in order is the most common reason answers stay in the middle levels.']],
 model:[['h','On traffic, the sources do not fully agree.'],['c',' Source A claims drivers spend less time searching, and Source B\'s data shows congestion fell 8% in the pilot zone, but also that it rose in nearby streets.'],['h',' Taken together, the app seems to move traffic rather than remove it,'],['m',' which helps explain why Source D\'s shopkeepers notice some customers going elsewhere.']],
 checks:['My paragraph is about a theme (traffic, access, cost), not one source.','At least one sentence uses two sources and says what they show together.']},

/* ---------- Session 6 ---------- */
{id:'d21', s:6, move:'M8', part:'Paper 1 (c)', marks:8,
 scen:'One paragraph from an 8-mark answer.',
 q:'Discuss the use of facial recognition to check passengers through airports.',
 weak:'Facial recognition at airports is faster. In real life it is used in many airports and it works well.',
 opts:[
  ['"Used in many airports" isn\'t an example. Name a real case (who, where, what happened) and use it to test the point.',1,'Yes. A named real-world example, used to test a point, is one of the clearest signs of a top-level answer.'],
  ['It should say facial recognition is always inaccurate.',0,'No. That\'s an overclaim. Test it with a case instead.'],
  ['It needs a definition of facial recognition first.',0,'No. Part (c) rewards analysis, not definitions.']],
 model:[['i','Facial recognition can speed up border checks because travellers don\'t need to queue for an officer to inspect a passport.'],['x',' For example, since 2024 Singapore\'s Changi Airport has let many travellers clear immigration without showing a passport, using facial and iris recognition.'],['l',' This works where a government already holds high-quality biometric data and national law controls how it is used. That condition doesn\'t hold in every country, so the speed gain may come with weaker privacy protection elsewhere.']],
 checks:['I named a real case: who, where and roughly when.','I used it to test my point, not just to decorate it.']},

{id:'d22', s:6, move:'M9', part:'Paper 1 (c)', marks:8,
 scen:'The school from Session 3 uses an AI tool that gives instant feedback on essays. One sentence from an 8-mark answer.',
 q:'Evaluate the school\'s use of AI essay feedback.',
 weak:'The AI will replace all teachers and students will never learn to write again.',
 opts:[
  ['It\'s a worst case presented as certain. Give the realistic risk and a control the school could use.',1,'Yes. Measured, likely risks are more convincing, and markers credit them.'],
  ['It needs a statistic to prove it.',0,'No. The claim itself is the problem.'],
  ['It should say AI is banned in schools.',0,'No. That isn\'t true in general and avoids the question.']],
 model:[['r','A more realistic risk is over-reliance: students who accept every suggestion may produce fluent essays without understanding why the changes were made,'],['v',' so their independent writing in exams could lag behind.'],['l',' The school could reduce this by letting the tool comment on drafts but not rewrite them.']],
 checks:['My risk is likely, not the worst case.','I gave a control or condition that would reduce it.']},

{id:'d23', s:6, move:'M11', part:'Paper 2 Q3', marks:6, src:['B','D'],
 scen:'The smart parking app again.',
 q:'Compare and contrast what Sources B and D reveal about the impact of the app on the town centre.',
 weak:'Source B is from a traffic engineer and Source D is from shopkeepers. They are different sources with different views.',
 opts:[
  ['It should evaluate which source is more reliable.',0,'Not here. Q3 asks what the sources reveal about the impact.'],
  ['It needs to use all four sources.',0,'No. Q3 names two sources.'],
  ['It compares who wrote the sources, not what they reveal about the impact on the town centre.',1,'Yes. Compare the content: what each shows happening to the town centre.']],
 model:[['c','Both sources suggest the app changes where people go, not just how quickly they park: Source B shows congestion falling in the pilot zone but rising in nearby streets, while Source D reports some customers now shop out of town.'],['c',' However, Source B measures traffic, whereas Source D reports shopkeepers\' views, so D shows an economic impact that B\'s data cannot.'],['m',' For the town centre, this means smoother traffic but possibly fewer customers.']],
 checks:['I compared what the sources show, not who wrote them.','I said what it means for the town centre.']},

{id:'d24', s:6, move:'M12', part:'Paper 2 Q4', marks:12, src:['A','B','C','D'],
 scen:'One paragraph from a 12-mark answer.',
 q:'With reference to the sources and your own knowledge, discuss the advantages and disadvantages of the parking app for the town\'s residents.',
 weak:'Source A: the app is fast. Source C: you need a phone. In my opinion, the app is mostly good but needs improvement.',
 opts:[
  ['It should remove the opinion.',0,'Not the main fix. The bigger problem is that nothing is combined.'],
  ['It lists two sources and gives an opinion. It needs a theme that joins them, plus your own knowledge.',1,'Yes. Join the sources on one theme and add what you know beyond them.'],
  ['It should describe how the road sensors work.',0,'No. That\'s off the question.']],
 model:[['h','On access, Sources A and C together show that the app\'s benefit depends on what drivers already have:'],['c',' Source A\'s time savings only reach drivers with a smartphone and data plan, which Source C says some drivers lack.'],['x',' From my own knowledge, older adults in many countries are less likely to own smartphones,'],['m',' so the app\'s benefits may lean towards younger residents unless the council keeps a non-app option.']],
 checks:['My paragraph is built on one theme (access).','I added own knowledge beyond the sources.']}
];
window.PARK = PARK;
