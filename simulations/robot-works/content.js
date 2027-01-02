(() => {
  const brief=[
    ['A customer is waiting across Harbour Road. At dusk, someone using a wheelchair enters the crossing. Can your delivery robot yield in time?',
      'A service robot does a useful task. A personal one helps someone at home, like a vacuum. A professional one works for an organization, like this courier. An autonomous vehicle can guide itself within set conditions.',
      'What will a camera alone do in thick fog?','Stop early','Miss the person','Use sound to find them',
      'An edge case is an unusual situation that can expose a weak design. Redundancy means having a second way to do the same job. Compare two sensors in the same fog.'],
    ['A packer reaches for a loose label during box two. Can the arm keep working alongside them?',
      'Industrial robots do factory tasks like lifting boxes. A collaborative robot, or cobot, is designed to share a work area with people. The whole station still needs safety checks.',
      'What changes if you slow the arm and add touch sensing?','More boxes per minute','No need for safety checks','Space to work together',
      'Accuracy means putting a box where it belongs. Compare correct packs with time. A task can move to a machine even when a person’s job stays. Who will maintain the stop system?'],
    ['We need a photo of a cracked roof tile. The shortest line from the wharf crosses private yards. Whose day could that change?',
      'A drone, or uncrewed aerial vehicle (UAV), flies without a pilot on board. A pilot can direct it from the ground or give a program a route. A geofence is a digital boundary that keeps it out of a marked area.',
      'What can happen if we announce the flight but keep the same route?','A neighbour may still object','The route moves automatically','All video stays private',
      'Privacy is a say in what others learn about you. Compare flying over a yard, saving a picture and telling the resident. Which risk does each safeguard actually change?'],
    ['“I like a chat after breakfast. I’d like to know when the camera is on, too.”',
      'A social robot responds to people through speech, gestures or expressions. Emotional attachment means growing fond of it. It can act friendly without feeling anything.',
      'If staff replace visits with robot chats, what might change?','The machine develops feelings','Human contact may fall','Video consent becomes automatic',
      'Consent means a free, informed choice that someone can take back. A daughter’s preference cannot replace Mrs. Doucette’s own choice. Compare whose time is saved with whose time together is lost.']
  ];
  // For each prediction question: the choice that fits, why, and a note when the student's own build did not test it.
  const outcomes=[
    [1,'Fog hides detail, so a camera alone gets no clear image.',b=>b.options.includes('fog')&&!b.options.includes('slick')&&b.sensors.join()==='camera'?'':'Your run did not test this. It needs fog, a dry ramp and only a camera.'],
    [2,'With both a slower arm and a force stop, a person can share the station.',b=>b.drive==='gentle'&&b.sensors.includes('force')?'':'Your run did not test this. Fit both parts to see it.'],
    [0,'Telling people about a flight does not move its route.',b=>b.options.includes('notice')&&!b.options.includes('fence')&&b.route.slice(1,4).some(y=>y>0)?'':'Your run did not test this. It needs the notice, no geofence, and a route over a yard.'],
    [1,'If chats replace visits, she gets less time with people.',b=>b.options.includes('visits')?'Your run kept all four visits, so it did not test this.':'']];
  const checks=[
    ['In fog, which part can report a nearby shape?', ['Wheel motor','Lidar','Battery'],1,'Lidar times reflected light. The motor acts on the resulting command. Thick fog weakens real lidar. This model leaves that out.'],
    ['A cart already has a camera. Which change adds redundancy in darkness?', ['Another identical camera','A faster motor','An ultrasonic sensor'],2,'A short sound echo works without light. Both ordinary cameras share the same weakness.'],
    ['Why did the plant slow its cobot?', ['To give it more time to stop near people','To make GPS work indoors','To replace the gripper'],0,'Lower speed limits how far the arm travels before a stop. The force sensor adds a way to trigger one.'],
    ['Which observation supports a change in work, even if headcount stays the same?', ['The paint changed','Packers now test seals and a technician maintains the arm','The battery is heavier'],1,'Following the tasks shows where work moved. Headcount alone hides that shift.'],
    ['A roof inspection needs an image but no backyard video. Which rule limits stored data?', ['Fit larger rotors','Send a notice','Save frames only at the roof'],2,'Restricting the recording area cuts stored images. A notice only tells people about the flight.'],
    ['A family objects to any flight over their yard. What best addresses this?', ['Set a geofence around the yards','Blur saved images','Fly faster'],0,'The boundary changes the route. Blurring changes only what viewers see afterwards.'],
    ['Who should be able to switch off the bedroom camera?', ['Only the maker','Mrs. Doucette herself','Only her daughter'],1,'Mrs. Doucette needs a real choice, including the ability to withdraw permission.'],
    ['A resident says the robot loves her. What should staff do?', ['Cancel visits','Make its face friendlier','Explain the programmed response and protect visiting time'],2,'A friendly display may invite attachment. Human contact and an honest explanation both matter.'],
    ['A phone cannot find a host name. Which record should you inspect first?', ['DNS name and address','Battery charge','Parcel number'],0,'DNS translates a host name to a network address before the phone can contact the web server.'],
    ['What does HTTPS protect on this trip?', ['Every copy stored in the cloud','Request and response content in transit','Whether the tracking update is true'],1,'HTTPS encrypts content between endpoints. A server can read what it receives.'],
    ['Which part acts as the client when the tracking page opens?', ['The database disk','The web server answering the phone','The phone app asking for the page'],2,'The client asks for a service. A server can itself be a client when it requests data.'],
    ['How does the web server ask for one parcel record?', ['Use the agreed API request','Look up the parcel in DNS','Send the whole database to the phone'],0,'An API defines messages one program can send to another. Here the cloud service returns one record.']
  ];
  const cases=[
    ['Tempe, Arizona · 18 March 2018','Uber’s test vehicle','A pedestrian died after an automated test vehicle struck her. It detected her 5.6 seconds before impact but failed to identify her correctly. Investigators cited a distracted operator and gaps in Uber’s safety oversight.','How much can a supervisor do if a system warns too late?',
      [['US National Transportation Safety Board · 2019 report','https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf']]],
    ['California · October 2023','A Cruise robotaxi','After a collision on 2 October, a driverless car moved again and dragged a pedestrian. California suspended Cruise’s driverless testing and deployment permits on 24 October. US investigators later found details missing from two crash reports.','Who should keep the complete record after a robot stops?',
      [['California DMV · 2023 suspension','https://www.dmv.ca.gov/portal/news-and-media/dmv-statement-on-cruise-llc-suspension/'],['US road safety agency · 2024 findings','https://www.nhtsa.gov/press-releases/consent-order-cruise-crash-reporting']]]
  ];
  const prompts=[
    ['Focus','Explain your system','In 3–4 sentences, follow one reading to a physical action. Who controlled the move?'],
    ['Explore','Check a real case','Choose a news report on a real robot. What did the system do? Who was affected? What evidence is there? What remains uncertain?'],
    ['Investigate','Start an inquiry','Ask about one system, one group and one place. Name a real event and use a concept such as power, change or values and ethics.'],
    ['Reflect and share','Give a conditional judgement','Weigh a benefit against a risk for someone. Try “It’s worth it if …, unless …”.']
  ];
  const before='In one sentence, what makes a robot a robot?';
  Object.assign(Works,{brief,outcomes,checks,cases,prompts,before});
})();
