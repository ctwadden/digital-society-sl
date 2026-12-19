(() => {
  'use strict';
  const missions = [
    ["Who’s the bot?",'Library desk','How much can a chat tell you?','Artificial intelligence (AI) is software that performs tasks like answering questions or making predictions. One helper plays a person. The other follows rules. Both chats are scripted.',
      ['Which question could best expose a rule?','A routine question about opening hours','A follow-up that depends on the last reply']],
    ['Train the Sorter','Recycling depot','Can a sorter learn from your labels?','Machine learning means finding patterns from examples. The model is the tool that uses those patterns. In supervised learning, each example has a label, like a bin name. Predicting a category is called classification.',
      ['A sorter trains on downtown bins. Where might it miss more items?','In another downtown bin','In a bin from the harbour']],
    ['Find the groups','Library records','What can a dot tell you about a reader?','In unsupervised learning, there are no answer labels. Clustering groups records by how similar they are. Here, each dot shows one reader’s loans over six months.',
      ['How many useful groups do you expect?','Two broad groups','Three groups','Four or five groups']],
    ['Learn by reward','Delivery route','Can the robot deliver without crossing the grass?','In reinforcement learning, a robot or program tries actions and gets points called rewards. It learns which moves tend to earn more points over the whole trip.',
      ['Every step costs a point. Crossing the park costs nothing extra. What will it learn?','Take the short route through the park','Keep off the grass']],
    ['Peek inside','Orchard bench','What makes an apple look ripe?','An artificial neural network passes numbers through connected nodes. Each node combines signals. A weight is a number that sets how strongly one signal counts.',
      ['What if you give redness a large negative weight?','Redness will push the ripe score down','Redness will push the ripe score up']]
  ];
  // [Question, two choices, correct index, feedback]
  const checks = [
    ['A bot fooled three readers in a text chat. What did that show?','It sounded human in that exchange.','It can handle any task a person can.',0,'The Turing test looks at conversation. A narrow tool can give a convincing reply.'],
    ['A librarian adds a new if–then rule. Which part changes?','The user interface','The knowledge base',1,'The knowledge base holds the rules. The inference engine looks for matches.'],
    ['A model gets every training label right but misses most new examples. What should you suspect?','A perfect model','Overfitting',1,'The model may have memorised examples instead of learning a useful pattern.'],
    ['The sorter calls a fishing net recyclable. The depot rejects it. What is this?','A false positive for recycling','A false negative for recycling',0,'It predicted yes when the right answer was no.'],
    ['What did k-means use to group readers?','Distance between borrowing counts','Labels supplied by librarians',0,'Each reader goes to the nearest centre. The centres move to the group averages.'],
    ['One group borrows few e-books. Can you conclude they dislike screens?','Yes, the group proves it.','No, access or other factors could explain it.',1,'A pattern alone cannot tell us the cause. Ask about device access first.'],
    ['The robot cuts through a garden. Why might that pay?','The reward left out damage to the garden.','It understood the gardener’s wishes.',0,'The robot learns from the points attached to actions.'],
    ['How could you test whether a park penalty matters?','Change the map and every reward.','Keep the map and other rewards fixed. Change only the park penalty.',1,'Changing one thing helps isolate its effect on the learned route.'],
    ['What does a weight change?','The number of apples tested','The strength and direction of a signal',1,'A negative weight can turn a strong input into a push against a prediction.'],
    ['Why is a deep network hard to explain?','Many linked calculations combine across layers.','Its predictions must be random.',0,'Tracing a single influence is hard when many paths interact.']
  ];
  const people = [
    ['priya','Priya','Applicant · changing careers'],
    ['theo','Theo','Applicant · returning worker'],
    ['ruiz','Ms. Ruiz','HR manager'],
    ['jo','Jo','Union rep'],
    ['rosa','Rosa','Plant owner']
  ];
  // Each branch pairs an immediate effect with a possible longer-term consequence.
  // Signs indicate the direction of that particular trade-off, never a grade.
  const policies = [
    ['Training data',['Past hires only','Broaden the sample'],[
      [[4,1,'I already have the old work samples.','The plant could spend less on collecting examples.'],
       [1,1,'My plant experience looks familiar.','Returning workers may get more interviews.'],
       [0,-1,'My packing skills from another industry may be missed.','People changing careers may stop applying.']],
      [[0,1,'My work sample counts alongside plant experience.','More routes into plant jobs could open.'],
       [4,-1,'I have to pay staff to label extra work samples.','We may need to budget for new samples each season.']]
    ]],
    ['Human review',['Off','On'],[
      [[2,1,'I can send the shortlist sooner.','My job could shift from reading files to managing software.'],
       [3,-1,'Nobody checks borderline cases before the cut.','Repeated mistakes may cost workers a route back into jobs.']],
      [[3,1,'A reviewer can flag skills the model missed.','The union could use those cases to push for better rules.'],
       [2,-1,'I need time to check each shortlist.','In a busy season, applicants may wait longer.']]
    ]],
    ['Transparency',['No notice or appeal','Tell applicants and allow appeals'],[
      [[4,1,'We can fill this week’s shifts sooner.','We may save staff time each season.'],
       [1,-1,'I cannot see or challenge a mistake in my file.','I may be less willing to apply next season.']],
      [[1,1,'I can ask why I missed the cut and correct my record.','Corrections could help future applicants too.'],
       [2,-1,'I must explain decisions and hear appeals.','The office may need a staff member to handle reviews.']]
    ]]
  ];
  const ripples = choices => choices.flatMap((choice,i)=>policies[i][2][choice].map(row=>[i,...row]));
  const cases = [
    ['Amazon’s recruiting experiment','Reuters · 10 October 2018','https://www.reuters.com/article/us-amazon-com-jobs-automation-insight-idUSKCN1MK08G/',
      'Amazon scrapped a trial tool trained on mostly men’s résumés. It marked down some CVs with clues such as “women’s” in a club name. Reuters reported that recruiters also used other information. The report cannot tell us who lost a job.'],
    ['COMPAS risk scores','ProPublica · 23 May 2016','https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing',
      'In Broward County, Florida, ProPublica compared risk scores with later arrests. Among people who were not arrested again, Black defendants were more likely than white defendants to get a higher risk flag. The maker disputed the analysis. An arrest record cannot capture every offence.']
  ];
  const prompts = [
    ['Focus','Explain the system','In 3–4 sentences, trace the hiring decision. Where might bias enter?'],
    ['Explore','Check a real case','Use a news report. What system was used? Who felt the effect? What evidence supports the claim, and what remains uncertain?'],
    ['Investigate','Ask an inquiry question','Tie one system, one group and one place to a real event. Use one concept, such as power (who can decide) or equity (who gets a fair chance).'],
    ['Reflect and share','Make a conditional judgement','Would you use this screener at the plant? Weigh a benefit against a risk. Try “It’s worth it if …, unless …”.']
  ];
  const beforeQuestion = 'In one sentence: how does an AI learn?';
  Object.assign(Lab,{missions,checks,people,policies,ripples,cases,prompts,beforeQuestion});
})();
