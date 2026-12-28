/* Case Run · all student-facing content. Original practice material, not IB-issued. Every case is made up.
   In fix.opts the first choice is the right one; the game shuffles them. */
(function (root) {
const TERMS = {
  Identify:    { job: 'Name what it asks for, then stop', like: [] },
  Define:      { job: 'Give the exact meaning, with the detail that makes it exact', like: [] },
  Outline:     { job: 'Give the main point and one brief detail', like: ['Describe'] },
  Describe:    { job: 'Give a detailed account of what it is or what happens', like: ['Outline'] },
  Explain:     { job: 'Make a point, then give the reason', like: ['Suggest', 'Analyse'] },
  Suggest:     { job: 'Offer a possible answer, then say why it is likely or would work', like: ['Explain'] },
  Analyse:     { job: 'Name one part, then say what depends on it', like: ['Explain'] },
  Distinguish: { job: 'Make the difference clear, using both sides', like: [] }
};
const CASES = [
{ id:'farm', place:'Potato farm', topic:'Environment', x:22, y:45,
  text:'A Bellwater farm has 30 sensors in its potato fields. They measure how wet the soil is. Software turns on the water only where the soil is dry. The farm now uses 35% less water. Last month the farm\'s internet failed, and nothing was watered for two days.',
  term:'Describe', ask:'Describe how the system decides where to water.',
  mark:{ ans:'The farm now uses 35% less water, which is good for the environment.', score:0, why:'This is true, but it is a result. The question asks how the system decides. Nothing here says what the sensors or the software do.' },
  fix:{ ans:'Sensors in the soil measure how wet it is.', opts:['Software checks the readings and waters only the dry spots.','This saves water, so it is good for the farm and for nature.','There are 30 of these sensors spread out in the potato fields.'], why:'The second mark needs the next step in how it works. Saving water is a result, and the number of sensors adds nothing about deciding.' },
  write:{ term:'Explain', ask:'Explain one risk for the farm of depending on this system.', points:['Names a risk, such as the internet or a sensor failing','Says why that matters for this farm, such as potatoes drying out'], model:'The system needs the internet to work. When the internet failed, nothing was watered for two days, so the potatoes could dry out and the farm could lose part of its crop.' } },

{ id:'bus', place:'Bus route', topic:'Networks', x:45.5, y:53,
  text:'Each Bellwater bus sends its GPS position to a server every 30 seconds. An app combines the position with the usual traffic to predict when the bus will reach each stop. Riders say the predictions are worst on snow days.',
  term:'Outline', ask:'Outline how the app predicts when a bus will arrive.',
  mark:{ ans:'Each bus sends its position to a server. The app uses that and the usual traffic to work out the arrival time.', score:2, why:'Main point: the bus sends its position. Detail: the app combines it with the usual traffic. Both marks are earned, so stop writing.' },
  fix:{ ans:'The app uses the usual traffic on the route.', opts:['It adds each bus\'s latest GPS position to predict the time.','This is very useful for riders who wait in the cold.','GPS works by using signals that come from satellites.'], why:'The question is about predicting the arrival. Only this choice adds the missing information and gets to the prediction.' },
  write:{ term:'Suggest', ask:'Suggest one reason the predictions are worse on snow days.', points:['Gives a likely reason, such as buses moving more slowly than usual','Links it to how the app works: it relies on the usual traffic, so its time is wrong'], model:'Buses drive more slowly in snow. The app uses the usual traffic to predict the time, so it says the bus will come sooner than it really does.' } },

{ id:'essay', place:'Homework club', topic:'Artificial intelligence', x:45.8, y:65.5,
  text:'A homework club uses an AI tool that comments on essays in seconds. It learned from thousands of essays by university students. It often tells Grade 11 students that their sentences are "too simple". The club\'s teacher reads every comment before a student sees it.',
  term:'Analyse', ask:'Analyse how the tool\'s training data affects its comments.',
  mark:{ ans:'AI tools can make mistakes, and some students use them to cheat.', score:0, why:'Both ideas may be true of some AI tools, but the answer never mentions the training data or these comments. General facts about AI earn nothing here.' },
  fix:{ ans:'The tool learned only from essays by university students.', opts:['So it judges Grade 11 sentences against older students\' writing.','So it must be a powerful tool, because it has read so many essays.','So the club\'s teacher reads each comment before a student sees it.'], why:'The first mark names the part: the training data. The second needs what depends on it: the comments. The teacher\'s check happens after the tool has commented, so it doesn\'t show how the training data shaped them.' },
  write:{ term:'Explain', ask:'Explain one benefit of the teacher reading the comments first.', points:['Names a benefit, such as catching a wrong or unfair comment','Says why that matters for these students'], model:'The teacher can remove a comment that is unfair for Grade 11. Students then don\'t lose confidence or change a sentence that was already good.' } },

{ id:'robot', place:'Beach path', topic:'Robots', x:51.3, y:74,
  text:'Small robots deliver food in Bellwater. Each robot uses cameras to follow the sidewalk. At a road it stops and waits until a worker in another city checks the video and lets it cross. A parent with a stroller said a waiting robot blocked the whole sidewalk.',
  term:'Distinguish', ask:'Distinguish between the job of the cameras and the job of the worker.',
  mark:{ ans:'The cameras are on the robot, and they help it follow the sidewalk.', score:1, why:'One side is clear: the cameras help the robot follow the sidewalk. The worker\'s job is missing, so there is no difference yet.' },
  fix:{ ans:'The cameras show the robot where the sidewalk is,', opts:['whereas the worker decides when it is safe to cross.','whereas the worker is sitting in a different city.','and they also show it when it has reached a road.'], why:'The question asks about their jobs. Where the worker sits is a difference, but it isn\'t a difference in their jobs.' },
  write:{ term:'Explain', ask:'Explain one problem a waiting robot could cause for someone who uses a wheelchair.', points:['Names a problem, such as having no room to pass','Says what that means for this person, such as having to use the road'], model:'A waiting robot can take up the whole sidewalk. Someone who uses a wheelchair may have no room to get past, so they could be stuck or have to go onto the road.' } },

{ id:'tickets', place:'Music festival', topic:'Economy', x:56.3, y:62.5,
  text:'Bellwater\'s music festival sells tickets in an app. An algorithm raises the price when many people are looking at the same time. One morning a $40 ticket rose to $95 in an hour. The festival says the extra money pays local bands.',
  term:'Outline', ask:'Outline one effect of the changing prices on fans.',
  mark:{ ans:'Some fans can no longer afford to go, because a $40 ticket can rise to $95 in an hour.', score:2, why:'Main point: some fans can\'t afford to go. Detail: the price rise, taken from the case. One sentence can earn both marks.' },
  fix:{ ans:'Fans may feel rushed when they buy.', opts:['The price can jump in an hour, so they pay before they can think.','The app is the place where the festival sells all of its tickets.','The festival says that the extra money goes to pay local bands.'], why:'The detail has to be about the effect on fans. Where tickets are sold, and where the extra money goes, don\'t say why fans feel rushed.' },
  write:{ term:'Define', ask:'Define the term "algorithm".', points:['Says it is a set of steps or instructions','Adds the detail that makes it exact: clear steps that solve a problem or complete a task'], model:'An algorithm is a set of clear, exact steps that are followed to solve a problem or complete a task.' } },

{ id:'noise', place:'High school', topic:'Data', x:68, y:62,
  text:'After a fight, Bellwater High put sound sensors in its washrooms. The sensors measure how loud it is. They don\'t record words. When the sound passes a set level, the office gets a message. In the first month there were 52 alerts. Four were real fights.',
  term:'Identify', ask:'Identify two facts from the case that a student could use to argue against the sensors.',
  mark:{ ans:'They cost too much, and they are easy to break.', score:0, why:'Neither fact is in the case. "Facts from the case" means you must find them in the text, not guess them.' },
  fix:{ ans:'Only four of the 52 alerts were real fights.', opts:['The school put these sound sensors inside its washrooms.','This means that 48 of the 52 alerts were not real fights.','Fixing a sensor could cost the school a lot of money.'], why:'The second mark needs a second, different fact. A student could use the washrooms to argue about privacy. "48 were not real fights" is the same fact again, and the repair cost is not in the case.' },
  write:{ term:'Explain', ask:'Explain one reason the sensors send so many false alerts.', points:['Says what the sensors can and can\'t tell: they measure only loudness','Says how that causes a false alert, such as laughing or a hand dryer passing the set level'], model:'The sensors measure only how loud it is. Laughing or a hand dryer can pass the set level too, so the office gets a message when there is no fight.' } },

{ id:'library', place:'Library', topic:'Security', x:80.5, y:63,
  text:'At Bellwater Library, members can borrow books by scanning a palm. The scanner turns the palm\'s pattern into a code. It compares that code with the one saved when the member joined. About 600 of the 2,000 members use it. The rest use a card.',
  term:'Explain', ask:'Explain one reason a member may refuse to use the palm scanner.',
  mark:{ ans:'They may be worried about their privacy.', score:1, why:'It makes a point: worry about privacy. It never says why the palm scanner causes that worry, so it stops at 1.' },
  fix:{ ans:'They may worry that the saved codes could be stolen.', opts:['A palm can\'t be changed like a password, so a leak is hard to undo.','Many people today don\'t trust new technology with their information.','This would make them decide that they don\'t want to use the scanner.'], why:'The reason has to fit a palm scanner. Not trusting new technology could fit anything, and not wanting to use the scanner only repeats the question.' },
  write:{ term:'Suggest', ask:'Suggest one change that could help more members trust the scanner.', points:['Offers a change that would work, such as deleting the code when a member leaves','Says why it would build trust'], model:'The library could delete a member\'s code as soon as they leave. Members would trust it more, because their palm data is not kept longer than it is needed.' } },

{ id:'council', place:'Town hall', topic:'Politics', x:87.5, y:70,
  text:'Bellwater\'s council now streams its meetings, and residents can type questions. Software makes the captions, and it often gets local names wrong. About 15 people used to come in person. Now about 140 watch online.',
  term:'Suggest', ask:'Suggest one reason more people now follow the meetings.',
  mark:{ ans:'They can type their questions now.', score:1, why:'This is a possible reason. It doesn\'t say why typing would bring more people, such as shy people no longer having to speak in a full room.' },
  fix:{ ans:'People can watch from home.', opts:['A parent with young children can follow it without a babysitter.','The number of people went up from about 15 to about 140.','Streaming is a modern way to share things with many people.'], why:'This shows why watching from home would bring in more people. The rise from 15 to 140 is the fact you have to explain, not a reason for it.' },
  write:{ term:'Explain', ask:'Explain one way the wrong captions could affect a Deaf resident.', points:['Says what goes wrong, such as not knowing which street or person is meant','Says what that means for this resident, such as not being able to ask or object in time'], model:'The captions may show the wrong street name. A Deaf resident may not realize that the plan is for their own street, so they could miss the chance to object.' } },

{ id:'island', place:'The island', topic:'Health', x:91, y:39,
  text:'Island patients can now see a nurse by video instead of taking a 40-minute ferry. Missed visits fell from 18 a month to 7. Some older patients ask a grandchild to set up the call and stay in the room.',
  term:'Explain', ask:'Explain one way video visits help island patients.',
  mark:{ ans:'Patients can see a nurse without leaving home, so missed visits fell from 18 a month to 7.', score:2, why:'Point: no need to leave home. Why it matters here: fewer missed visits. Both marks are earned, so stop writing.' },
  fix:{ ans:'Video visits make it easier to see a nurse.', opts:['Patients skip the 40-minute ferry, so a visit fits into their day.','This is helpful, because easier health care is better for people.','The nurse can use the same computer for each of the visits.'], why:'The second mark needs a reason from this case. "Better for people" could follow almost any answer.' },
  write:{ term:'Explain', ask:'Explain one risk of a grandchild staying in the room.', points:['Names a risk, such as the patient hiding a private problem','Says what could happen because of it, such as the nurse missing something'], model:'The patient may not mention a private problem because the grandchild can hear. The nurse could then miss something that needs treatment.' } },

{ id:'storm', place:'River bridge', topic:'Media', x:59.5, y:39.5,
  text:'In a storm, someone posted in Bellwater\'s community group that the bridge had fallen. They had seen a photo of another town and believed it was Bellwater. The post was shared 900 times in two hours. The bridge was fine. The town\'s correction was shared 60 times.',
  term:'Explain', ask:'Explain why the post is misinformation and not disinformation.',
  mark:{ ans:'It was false, and it spread to hundreds of people very quickly.', score:1, why:'"It was false" earns a mark. How fast it spread doesn\'t separate the two words. The difference is whether the person meant to mislead.' },
  fix:{ ans:'The post was false, because the bridge was fine.', opts:['The person believed the photo, so they didn\'t mean to mislead.','It was shared 900 times, so a lot of people were misled by it.','The town posted a correction, so people could find the truth.'], why:'Both kinds are false. Only the person\'s intention shows which one this is.' },
  write:{ term:'Suggest', ask:'Suggest one way the platform could have slowed the false post.', points:['Offers a way that would work, such as asking people to check before they share','Says why it would slow this post'], model:'The app could ask "Have you checked this?" before anyone shares a post about an emergency. Some people would stop to look for the town\'s page, so fewer would pass the rumour on.' } }
];
root.CaseRunData = { TERMS, CASES };
if (typeof module !== 'undefined') module.exports = { TERMS, CASES };
})(typeof window !== 'undefined' ? window : globalThis);
