// Local writing cues inspired by the clinic. The original draft never changes.
(() => {
  const cues = [
    [
      [/\b(train\w*|examples?|data|past hires?|samples?|records?)\b/,'Training examples','Which examples does it learn from?'],
      [/\b(label\w*|pass\w*|fail\w*|ready|ratings?|qualified)\b/,'Labels','What label did people give each example?'],
      [/\b(predict\w*|shortlist\w*|rank\w*|score\w*|recommend\w*|interviews?)\b/,'Prediction','What does it predict for a new applicant?'],
      [/\b(bias\w*|underrepresent\w*|unrepresent\w*|missing|overlook\w*|exclud\w*|only|left out|uneven)\b/,'Possible bias','Whose experience might the examples leave out?']
    ],
    [
      [/\b(ai|tool|system|model|algorithm|compas|screener|software)\b/,'System','Name the system and its job.'],
      [/\b(people|women|men|workers?|applicants?|defendants?|staff|drivers?|patients?|users?|students?|candidates?)\b/,'People','Who was affected?'],
      [/\b(report\w*|found|show\w*|compar\w*|evidence|data|audit\w*|according|investigation|interview\w*|\d+)\b/,'Evidence','What did the source observe or measure?'],
      [/\b(unc\w*|unknown|disput\w*|unclear|limitation\w*|may|might|cannot|don t know|missing|could)\b/,'Uncertainty','What can the source leave open?']
    ],
    [
      [/\b(ai|algorithm|system|screener|tool|model|compas|software|scores?)\b/,'System','Which specific tool?'],
      [/\b(applicants?|workers?|users?|women|defendants?|students?|candidates?|people|drivers?|staff)\b/,'Group','Whose experience will you study?'],
      [/\b(in|at|within|across|county|city)\b/,'Place cue','Where did this happen?'],
      [/\b(\d{4}|trial|report\w*|launch\w*|decision|scrap\w*|investigat\w*|rollout)\b/,'Event cue','Anchor it to a dated event.'],
      [/\b(power|equity|fairness|identity|systems|change|values|ethics|space|expression)\b/,'Concept','Try one concept, such as power.']
    ],
    [[/\b(if|provided|as long as|only when)\b/,'Condition','When would it be worth it?'],
     [/\b(unless|except|but|until|however)\b/,'Limit','What would change your mind?']]
  ];
  function validUrl(text) {
    try {
      const u = new URL(text);
      return ['https:','http:'].includes(u.protocol) && !!u.hostname && !u.username && !u.password;
    } catch { return false; }
  }
  function checklist(index,draft,url='') {
    const t=draft.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
    const items=cues[index].map(([re,yes,hint])=>[re.test(t),yes,hint]);
    if (index===0) {
      const n=draft.trim().split(/[.!?]+(?:\s+|$)/).filter(Boolean).length;
      items.push([n===3||n===4,'3–4 sentences','Aim for 3–4 sentences.']);
    }
    if (index===1) items.push([validUrl(url),'Source URL','Include the full news link.']);
    if (index===2) items.push([draft.trim().endsWith('?'),'Question','Phrase it as a question.']);
    return items.map(([met,yes,hint])=>({met,label:met?yes:hint}));
  }
  Object.assign(Lab,{checklist,validUrl});
})();
