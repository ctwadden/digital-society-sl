/** Health briefing before Visit 4 (IBDS 4.4A). The textbook covers digital health records,
 *  privacy and ransomware on hospitals. It doesn't explain why downtime harms patients, access by
 *  role, or a logged emergency login, and the hospital's Health questions ask about all three.
 *  Practice only: nothing here is recorded or graded. Fictional ward, no real records. */
export const HEALTH_BRIEF_KEY='os-health-brief-done';
export const HEALTH_BRIEF=Object.freeze([
  {id:'hb.records',title:'Patient records went digital',
    body:'Hospitals used to keep paper charts at the end of each bed. Now most use digital health records: one central database with each patient’s history, allergies and medicines. Any nurse or doctor on the ward can open it on a desk computer or a tablet, straight away.',
    analogy:'Think of a shared Google Doc instead of a paper notebook. Everyone sees the latest version, but only while the network and the server are working.',
    source:'Textbook 4.4A: health and wellness records.',
    check:{q:'Why does a nurse open a patient’s record before giving a night-time dose?',options:[
      {id:'a',text:'To check allergies and what has already been given',right:true,why:'The record is how the night shift knows what the day shift did.'},
      {id:'b',text:'To update the hospital’s website',why:'The record is about the patient, not the website.'},
      {id:'c',text:'Because the law says to print it',why:'The point is safety: the right dose, once, to the right patient.'}]}},
  {id:'hb.downtime',title:'When records go down, patients are at risk',
    body:'In most offices, a broken system means lost time. In a hospital it can mean harm. If staff can’t see the chart, a patient could be given a dose twice, or miss one. The textbook reports that in a 2021 survey of 600 American hospitals, over 40% had been hit by ransomware, and many had to delay patient care.',
    analogy:'A pilot with a blank screen can’t just “wait for IT”. The plane is still flying. A ward at 2 a.m. is the same.',
    source:'Textbook 4.4A: ransomware attacks on hospitals.',
    check:{q:'What did the ransomware attacks in the textbook’s survey do to many hospitals?',options:[
      {id:'a',text:'Made their Wi-Fi faster',why:'Ransomware locks systems. It doesn’t speed anything up.'},
      {id:'b',text:'Delayed patient care',right:true,why:'Locked records and systems meant care had to wait.'},
      {id:'c',text:'Had no effect on patients',why:'The survey found care was delayed, and some death rates rose.'}]}},
  {id:'hb.privacy',title:'Health records are private',
    body:'A health record holds some of the most private facts about a person. Insurance and other companies would like to see them. So records need strong laws and strict access rights: each role gets only what its job needs. A ward clerk books beds; a nurse caring for the patient opens their chart; a visitor opens nothing.',
    analogy:'Like your school: the office sees your timetable, your teacher sees your marks, and other students see neither.',
    source:'Textbook 4.4A (privacy of digital records) and 3.4C (access rights).',
    check:{q:'Who should be able to open a patient’s medication chart?',options:[
      {id:'a',text:'Anyone with a login at the hospital',why:'That lets people with no reason to see it browse private records.'},
      {id:'b',text:'Visitors, if they ask politely',why:'Visitors have no job reason to see a patient’s chart.'},
      {id:'c',text:'The nurses caring for that patient',right:true,why:'Access follows the job: the people treating the patient.'}]}},
  {id:'hb.emergency',title:'The emergency door: logged, then checked',
    body:'Strict access has a cost. What if an agency nurse covering the night isn’t set up yet, and a patient needs help now? Many hospitals use an emergency “break-glass” login. Anyone can use it in an emergency, but every use is recorded and someone checks it the next day.',
    analogy:'Like a fire alarm with a glass cover: you can always break it in an emergency, but everyone knows it was broken, and someone asks why.',
    source:'Not in the textbook: a common hospital practice, explained here so you can judge it.',
    check:{q:'What makes an emergency login a fair trade-off?',options:[
      {id:'a',text:'It has no password, so it’s quick',why:'Quick, but with no record anyone could use it to browse records.'},
      {id:'b',text:'Every use is logged and checked afterwards',right:true,why:'Staff can act in an emergency, and misuse gets noticed.'},
      {id:'c',text:'Only the IT company can use it',why:'Then nurses couldn’t use it in an emergency, which is the whole point.'}]}}
]);
