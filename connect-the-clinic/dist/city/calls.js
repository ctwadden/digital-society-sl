// Fixed, fictional outcomes. The choice changes the story, never the pay rules.
// Each impact is [icon, stakeholder, effect]. Cues match references in a debrief.
export const calls = {
  1: {
    caller:'Ms. Ruiz', question:'Was this morning worth $600?',
    context:'We lost the first two hours of bookings. What should I do before the switch fails again?',
    options:{
      A:{
        label:'Buy a spare switch and back up the bookings for $600', sign:'Spare switch on site',
        cue:/\b(spare|back ?up|600)\b/,
        story:'Theo has put the spare beside the booking backup. Six weeks after your visit, the switch fails at 8:05. Theo swaps in the spare in ten minutes. Everyone keeps their appointment.',
        impacts:[['people','Patients','None rescheduled'],['clock','Theo','A calm morning after a 10-minute swap'],['wallet','Clinic','−$600 up front']],
        alternative:'kept the $600 available now or spread support costs over the year.',
        reaction:'I wasn’t sure, but that was worth it.'
      },
      B:{
        label:'Save the money', sign:'No spare on site',
        cue:/\b(sav(?:e|ing|ed) (?:the |our |their |some )?(?:money|cash|funds|600)|keep(?:ing)? (?:the |our |their )?(?:money|cash|600)|no spare|skip(?:ping|ped)? the spare)\b/,
        story:'The clinic still has its $600. Six weeks after your visit, the switch fails again and bookings go down for four hours. Theo spends the morning phoning twelve patients to move their appointments. One frustrated patient switches clinics.',
        impacts:[['people','Patients','12 rescheduled · trust ↓'],['phone','Theo','A morning of calls'],['wallet','Clinic','About −$900 in missed bookings']],
        alternative:'let Theo swap in a spare in minutes or brought a technician within an hour.',
        reaction:'Keeping that money helped at first. I wish you’d heard Theo making those calls.'
      },
      C:{
        label:'Pay Lantern Line $60 a month for support', sign:'Monthly support',
        cue:/\b(support|monthly plan|60 a month|60 per month)\b/,
        story:'Theo has the support number taped to his desk. Six weeks after your visit, the switch fails again. A technician arrives in about an hour. Theo has to move three appointments before bookings reopen.',
        impacts:[['people','Patients','3 rescheduled'],['clock','Theo','About 1 hour to get help'],['wallet','Clinic','About −$200 plus $60 a month']],
        alternative:'put a spare within Theo’s reach or avoided the monthly bill.',
        reaction:'I could budget for the monthly fee. Three calls were hard enough on Theo.'
      }
    }
  },
  2:{
    caller:'Ana', question:'Can staff use their own phones on the clinic Wi-Fi?',
    context:'We need messages and maps between rooms. We also have to keep patient records private.',
    options:{
      A:{
        label:'Let staff phones join the network that holds records', sign:'Staff phones on LAN',
        cue:/\b(same network|shared network|network that holds records|phone\w* on the (?:clinic|records) network)\b/,
        story:'Staff love having everything on one network. A month after your visit, an old app on a staff phone scans other devices. The clinic orders an audit to check patient privacy. No data was taken, but the board wants answers.',
        impacts:[['phone','Staff','Easy access between rooms'],['lock','Patients','Privacy at risk'],['wallet','Clinic','About −$400 for the audit'],['people','Clinic board','Trust ↓']],
        alternative:'kept personal phones away from records, with or without Wi-Fi for messages.',
        reaction:'I liked having my phone handy. Now I have to explain that scan to the board.'
      },
      B:{
        label:'Give staff phones separate Wi-Fi with no access to records', sign:'Separate staff Wi-Fi',
        cue:/\b(separat\w*|staff phone wi fi|isolat\w*)\b/,
        story:'One setting on the access point gives staff phones their own network. Ana uses messages and maps, while records stay on clinic tablets. A colleague grumbles, “I can’t check the schedule on my phone.”',
        impacts:[['phone','Ana','Messages and maps work'],['lock','Patients','Records stay separate'],['calendar','Staff','Schedule needs a tablet'],['wallet','Clinic','$0 extra']],
        alternative:'put the schedule on staff phones or kept personal devices off clinic Wi-Fi entirely.',
        reaction:'I still carry the tablet, but at least my messages get through.'
      },
      C:{
        label:'Keep all personal phones off clinic Wi-Fi', sign:'Clinic devices only',
        cue:/\b(ban\w*|no (?:personal )?phones|mobile data|off (?:the )?(?:clinic )?(?:wi fi|network)|clinic devices only)\b/,
        story:'Staff use their own mobile data between rooms. Personal phones have no route to records through clinic Wi-Fi. On the busiest day, Ana’s phone battery dies before lunch. Her team is tired of paying for data.',
        impacts:[['lock','Patients','Least exposure to staff phones'],['phone','Ana','Battery flat by lunch'],['people','Staff','Data costs ↑ · morale ↓']],
        alternative:'given staff Wi-Fi for messages and saved their mobile data.',
        reaction:'I know why we did it. I still missed three messages on my busiest shift.'
      }
    }
  },
  3:{
    caller:'Ms. Ruiz', question:'A temp receptionist starts Monday. Can she just use Theo’s login?',
    context:'I want the desk open on time. We also need to know who changes a booking.',
    options:{
      A:{
        label:'Share Theo’s login and save 30 minutes', sign:'Shared desk login',
        cue:/\b(shar\w* (?:theo s |a |the )?(?:login|account|password)|theo s login)\b/,
        story:'The desk opens on time. Someone deletes a booking by mistake, and the log shows only Theo’s name. An argument clears Theo, but nobody can tell who made the change. The temp could also see private details under his name.',
        impacts:[['clock','Reception','30 minutes saved'],['people','Theo','Blamed, then cleared · trust ↓'],['lock','Patients','Privacy at risk'],['clinic','Clinic','Accountability ↓']],
        alternative:'given each person a record of their own changes and protected Theo from blame.',
        reaction:'We opened on time. I spent longer than that sorting out the argument.'
      },
      B:{
        label:'Spend 30 minutes making a front-desk-only account', sign:'Desk access only',
        cue:/\b(front desk|limit\w*|restrict\w*|least privilege|desk only)\b/,
        story:'The desk opens half an hour late on Monday. The temp accidentally deletes a booking. Her own login lets Theo find the change in the log and fix it in five minutes. Nobody has to guess who made the mistake.',
        impacts:[['clock','Patients','Desk opens 30 minutes late'],['people','Temp receptionist','Can see only front-desk records'],['calendar','Theo','5-minute fix without blame']],
        alternative:'got the desk open sooner or let the temp cover more tasks without a new permission.',
        reaction:'I’ll take the late start. We found the change before the next patient arrived.'
      },
      C:{
        label:'Give her an account with full access just in case', sign:'Full temp access',
        cue:/\b(full access|all privileges|unrestricted|just in case)\b/,
        story:'Setup is quick and each change has a name beside it. The temp can also read medical notes she never needs. A patient complains after she mentions their visit. The clinic has to report the incident.',
        impacts:[['people','Temp receptionist','Can cover more tasks'],['calendar','Theo','Changes stay traceable'],['lock','Patients','Privacy ↓'],['clinic','Clinic','Must report the incident']],
        alternative:'limited what the temp could see or saved time on a new login.',
        reaction:'I wanted cover for every task. Now I have a privacy report on my desk.'
      }
    }
  },
  4:{
    caller:'Mrs. Bell', question:'The router can log every site Nico visits. Should we turn it on?',
    context:'I worry about late nights online. Nico wants to make his own decisions.',
    options:{
      A:{
        label:'Log every site and check the list weekly', sign:'Weekly site log',
        cue:/\b(log (?:everything|every|all)|weekly|monitor\w*|track\w*|surveillance)\b/,
        story:'Mrs. Bell feels in control when she reads the first log. Nico discovers it and feels spied on. He switches to mobile data, so the router sees none of his browsing. The next phone bill jumps by $25.',
        impacts:[['house','Mrs. Bell','A weekly log that now shows nothing'],['phone','Nico','Moves to mobile data · trust ↓'],['wallet','Family','+$25 on the bill']],
        alternative:'kept browsing private and left room for an agreed bedtime or more independence.',
        reaction:'The list is empty. I think I’ve learned more from the phone bill.'
      },
      B:{
        label:'Skip logging, agree on rules and schedule the console offline from 22:00 to 07:00 by MAC address', sign:'Console curfew',
        cue:/\b(schedule\w*|curfew|mac address|bedtime|22 00|overnight|time limit\w*)\b/,
        story:'The family agrees on a bedtime rule instead of recording websites. The router uses the console’s MAC address to take it offline each night. Nico grumbles but sticks to the hours and sleeps longer. Some online risks stay out of sight.',
        impacts:[['clock','Nico','Sleep ↑ · console offline 22:00–07:00'],['house','Mrs. Bell','No site history to check'],['people','Family','Rules agreed together']],
        alternative:'shown which sites the router saw or let Nico set his own hours.',
        reaction:'He still grumbles at ten, but he’s awake for breakfast now.'
      },
      C:{
        label:'Leave logging and controls off', sign:'No router limits',
        cue:/\b(no (?:router )?(?:controls|limits|rules)|controls off|own (?:hours|limits)|unrestricted|no restrictions)\b/,
        story:'Nobody argues about the router. Nico chooses his own hours and games until 1 am on school nights. His teachers notice how tired he is. The school calls home.',
        impacts:[['clock','Nico','Games until 1 am · sleep ↓'],['house','Mrs. Bell','No arguments over controls'],['book','School','Calls home about tiredness']],
        alternative:'given the family a bedtime limit or a record of sites visited.',
        reaction:'The quiet evenings were lovely. Then his teacher called.'
      }
    }
  },
  5:{
    caller:'Rosa', question:'How should customers get on the guest Wi-Fi?',
    context:'The till stays on its own network. I want people to stay for another drink.',
    options:{
      A:{
        label:'Offer open guest Wi-Fi with no password', sign:'Café · open Wi-Fi',
        cue:/\b(open (?:guest )?(?:wi fi|network|access)|no password|without a password|password free)\b/,
        story:'Most customers stay longer and order another drink. Sales are up about $300 a month at this pace. Someone uses the guest network to download pirated films. Rosa’s internet provider sends a warning that puts her service at risk.',
        impacts:[['people','Customers','Happy to stay longer'],['wallet','Café','About +$300 a month'],['phone','Rosa','Stressed about losing service'],['globe','Internet provider','Sends a warning']],
        alternative:'limited access to paying customers or built a list for promotions.',
        reaction:'I love the extra orders. That warning letter is still sitting by my till.'
      },
      B:{
        label:'Print the guest password on receipts and change it weekly', sign:'Café · Wi-Fi on receipt',
        cue:/\b(receipts?|weekly|chang\w* (?:the )?password|rotat\w* (?:the )?password)\b/,
        story:'Only paying customers use the guest network. A few grumble when they have to ask at the counter for a receipt. Drinks are selling at a pace worth about $150 extra a month. Rosa changes the password each week and gets no warning letters.',
        impacts:[['people','Customers','Need a receipt to join'],['wallet','Café','About +$150 a month'],['calendar','Rosa','Weekly change · no ISP letters']],
        alternative:'made joining easier or given Rosa email addresses for promotions.',
        reaction:'I hear a few groans at the counter, but I can manage a new password each week.'
      },
      C:{
        label:'Offer free Wi-Fi in exchange for an email sign-up', sign:'Café · email for Wi-Fi',
        cue:/\b(emails?|sign up|signup|mailing list|promotions?)\b/,
        story:'Rosa collects 800 email addresses and sends out drink offers. Sales climb by about $400 a month at this pace. The sign-up company has a data breach. Customers get scam emails that look like café offers, and one files a privacy complaint.',
        impacts:[['wallet','Café','About +$400 a month'],['people','Customers','Scam emails · trust ↓'],['phone','Rosa','800 sign-ups and a privacy complaint'],['lock','Sign-up company','Customer data exposed']],
        alternative:'kept email addresses private and let customers join directly or with a receipt.',
        reaction:'People used to open my offers. Now they call to ask if I really sent them.'
      }
    }
  },
  6:{
    caller:'Priya and Jo', question:'Where should our backups live?',
    context:'We need to recover client work quickly and keep it private. What happens if we lose this room?',
    options:{
      A:{
        label:'Keep backups only on the studio file server (NAS)', sign:'Studio · NAS only',
        cue:/\b(nas only|only (?:on )?(?:the )?(?:studio )?(?:file server|nas)|local only|on site only|nas alone)\b/,
        story:'Local copies are cheap and quick to restore. Three months after your visit, a burst pipe floods the back room. The files and their backups are in the same place, so Priya and Jo lose a week of work. A client cancels a $2,000 contract.',
        impacts:[['clock','Priya and Jo','1 week of work lost'],['wallet','Studio','−$2,000 contract'],['people','Client','Cancels the project']],
        alternative:'kept a copy away from the flood, in the cloud or at Priya’s home.',
        reaction:'We could restore a file in seconds. We couldn’t restore the whole room.'
      },
      B:{
        label:'Add an encrypted cloud backup to the NAS for $9 a month', sign:'Studio · cloud backup',
        cue:/\b(cloud|9 a month|9 per month)\b/,
        story:'One contract bans cloud storage, so Jo asks before uploading anything. The client agrees after seeing how encryption protects the files. Three months after your visit, a burst pipe floods the studio. Restoring the cloud copy costs one working day.',
        impacts:[['wallet','Studio','−$9 a month'],['clock','Priya','1 day lost'],['phone','Jo','Has to ask permission'],['lock','Client','Approves encrypted storage']],
        alternative:'avoided monthly fees and kept files off a cloud provider’s servers.',
        reaction:'We’re glad Jo checked that contract. We were printing again the next day.'
      },
      C:{
        label:'Add an $80 external drive that Priya takes home every Friday', sign:'Studio · Friday drive',
        cue:/\b(external|drive|friday|take\w* home|80)\b/,
        story:'The drive costs $80 once, with no monthly fee. One Friday, Priya forgets to take it home. Three months after your visit, a flood costs three days of work since the last safe copy. Later the drive is left on a bus. It has no encryption, so client files are exposed.',
        impacts:[['calendar','Priya','Must remember every Friday'],['clock','Jo','3 days of work lost'],['wallet','Studio','−$80 once'],['lock','Clients','Private files exposed']],
        alternative:'automated an encrypted off-site copy or kept files inside the studio.',
        reaction:'We saved on fees, but now we have to tell clients about the bus.'
      }
    }
  }
};

export function chosen(id, receipt) {
  return calls[id]?.options[receipt?.advice?.option];
}
