// Adapted from AI Lab. Local wording cues only, never a score or a rewrite.
(() => {
  const system=[/\b(robot\w*|drone\w*|uav|vehicle\w*|car\w*|system|automated|cobot\w*)\b/,'System','Which machine or system?'];
  const people=[/\b(residents?|people|famil\w*|workers?|drivers?|operators?|cyclists?|pedestrians?|staff|patients?|neighbou?rs?|seniors?|passengers?)\b/,'People','Whose experience is at stake?'];
  const cues=[
    [[/\b(sensor\w*|lidar|camera|gps|ultrasonic|microphone|touch|force|echo\w*)\b/,'Sensor','Name a sensor and its reading.'],
     [/\b(cpu|processor|program\w*|software|rule\w*|controller)\b/,'Program','How did the program use that reading?'],
     [/\b(motors?|wheels?|gripper|propellers?|rotors?|speaker|joints?|arm|actuators?|neck|brakes?)\b/,'Actuator','What part physically moved?'],
     [/\b(remote\w*|assist\w*|supervis\w*|autonom\w*|partial\w*)\b/,'Autonomy','Who controlled the action?']],
    [system,people,[/\b(report\w*|found|show\w*|data|saw|video|evidence|according|records?|logs?|investigat\w*|\d+)\b/,'Evidence','What did the source observe?'],
     [/\b(unclear|uncertain\w*|unknown|missing|might|may|could|unsure|cannot|don t know|didn t|doesn t|limit\w*)\b/,'Uncertainty','What is still open?']],
    [system,people,[/\b(in|at|near|within|across)\b/,'Place cue','Where did it happen?'],
     [/\b(\d{4}|crash|trial|incident|suspension|launch|collision|rollout)\b/,'Event cue','Tie it to a real event.'],
     [/\b(power|expression|identity|space|systems|change|values|ethics)\b/,'Concept','Which concept helps you investigate?']],
    [[/\b(if|provided|only when|as long as)\b/,'Condition','When is the benefit worth it?'],[/\b(unless|until|except|however|but)\b/,'Limit','What would change your decision?']]
  ];
  function validUrl(text){
    try{const u=new URL(text);return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password;}
    catch{return false;}
  }
  function checklist(i,draft,url=''){
    const words=draft.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ');
    const items=cues[i].map(([pattern,label,hint])=>[pattern.test(words),label,hint]);
    if(i===0){
      const n=draft.trim().replace(/\b(Mrs|Mr|Dr)\./g,'$1').split(/[.!?]+(?:\s+|$)/).filter(Boolean).length;
      items.push([n===3||n===4,'3–4 sentences','Aim for 3–4 sentences.']);
    }
    if(i===1)items.push([validUrl(url),'Source URL','Add the full news URL.']);
    if(i===2)items.push([draft.trim().endsWith('?'),'Question','Frame it as a question.']);
    return items.map(([met,label,hint])=>({met,label:met?label:hint}));
  }
  Object.assign(Works,{checklist,validUrl});
})();
