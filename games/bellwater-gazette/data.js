/* Bellwater Gazette · all student-facing content. Original practice material, not IB-issued. Every source is made up.
   In checks and links, opts[0] is the right one; the game shuffles them, so feedback must never point at a position. */
(function (root) {
const EDITIONS = [
{ id: 'market', n: 1, title: 'The cash-free market', topic: 'Economy', skill: 'Compare two sources', pos: '18% 88%',
  brief: 'Harbour Market has stopped taking cash. Sellers and shoppers are writing in.',
  sources: [
    { k: 'A', who: 'Harbour Market office', kind: 'notice to sellers', text: 'From 1 May, the market is cash-free. Shoppers tap a card or phone, and the sale goes straight to the seller\'s bank. Lineups were shorter in our four-week trial, and sellers no longer carry cash home.' },
    { k: 'B', who: 'Market office', kind: 'trial results', text: 'Share of buyers who chose to pay without cash:', bars: [['Under 30', 94], ['30 to 64', 85], ['65 and over', 48]], note: '1,000 buyers over four Saturdays, when cash was still allowed. People who left without buying were not counted.' },
    { k: 'C', who: 'A fish seller', kind: 'letter', text: 'The line does move faster. But the payment company keeps about 2.5 cents of every dollar, and on the second Saturday the network failed for 40 minutes. Few shoppers had cash with them, so I lost most of those sales.' },
    { k: 'D', who: 'Bellwater Seniors\' Group', kind: 'statement', text: 'Some of our members have no bank card. Others have low vision and can\'t use a flat touch screen without help. They want to shop on their own. Keep one cash lane.' } ],
  checks: [
    { q: 'Source B counted only people who bought something. Why does that matter?', opts: ['It can\'t tell us who left, or what made them leave.', 'It shows that most shoppers like the cash-free plan.', 'It means that the numbers in the chart must be false.'], why: 'Some people may have left because of the lineup or the network failure. The count can\'t tell us. That is a limit of the count. It doesn\'t make the numbers false.' },
    { q: 'Which problem is about accessibility, not access?', opts: ['A flat screen is hard to use for people with low vision.', 'Some members don\'t have a bank card to pay with.', 'There is no cash lane for people who want to use cash.'], why: 'Accessibility means people, including people with disabilities, can use the system. Having no card, or no cash lane, is about access: whether people can get to it at all.' },
    { q: 'Which cost to sellers does Source A leave out?', opts: ['The fee on every sale that is paid by card or phone', 'The time that sellers save when the lines are shorter', 'The risk that sellers take when they carry cash home'], why: 'Source C shows the fee: about 2.5 cents of every dollar. Shorter lines and less cash to carry are gains, and Source A does mention them.' } ],
  themes: ['Is it faster?', 'Who is left out?', 'What does it cost sellers?'],
  clips: [
    { s: 'A', t: 'Lineups were shorter in the trial.', theme: 0 },
    { s: 'B', t: 'Only 48% of buyers aged 65 and over chose to pay without cash.', theme: 1 },
    { s: 'C', t: 'The payment company keeps about 2.5 cents of every dollar.', theme: 2 },
    { s: 'C', t: 'The line does move faster.', theme: 0 },
    { s: 'D', t: 'Some members have no bank card.', theme: 1 },
    { s: 'C', t: 'I lost most of the sales while the network was down.', theme: 2 } ],
  links: [
    { q: 'Which sentence really compares Source A and Source C?', opts: ['Both say lines move faster, but only C says what the system costs sellers.', 'Source A says lines were shorter, and Source C is from a fish seller.', 'Source A was written by the office, whereas Source C was by a seller.'], why: 'A comparison puts both sources on the same topic. Here the topics are speed and cost. Who wrote each source can help explain a difference, but it isn\'t the comparison.' },
    { q: 'You need to say what this could mean for the market later. Which is realistic?', opts: ['If the network keeps failing, sellers may ask to take cash again.', 'Every seller will go broke, and the market will have to close.', 'The network failed for 40 minutes on one Saturday in the trial.'], why: 'It goes one step past the source and stays likely. One jump to "every seller will go broke" is not supported, and the 40 minutes is a fact from the source, not what it could lead to.' } ],
  write: { q: 'Compare and contrast how Source A and Source C see the cash-free market. Include what this could mean for the market.', marks: 6, part: 'Write one paragraph. A full answer has about three points like this.',
    starter: 'Both sources say... However, Source A..., whereas Source C... For the market, this could mean... Later...',
    points: ['Names something Source A and Source C agree on', 'Shows a difference, with both sources on the same topic', 'Uses an exact detail from each source', 'Says what this could mean for the market, now or later'],
    model: 'Both sources say the cash-free system speeds up the line. However, they see its effect on sellers differently. Source A points to a gain, because sellers no longer carry cash home, whereas the fish seller in Source C points to losses: about 2.5 cents of every dollar, and most sales during a 40-minute network failure. For the market, this could mean complaints from sellers now. Later, if the failures go on, some may ask to take cash again.' } },

{ id: 'chatbot', n: 2, title: 'The town hall chatbot', topic: 'Artificial intelligence', skill: 'Write by theme', pos: '92% 78%',
  brief: 'A chatbot called Ask Bellwater now answers questions for the town. Some people love it. The front desk has doubts.',
  sources: [
    { k: 'A', who: 'Town office', kind: 'news page', text: 'Ask Bellwater answers questions day and night, in 20 languages. It has answered 6,000 questions since January. The wait on our phone line has dropped from 9 minutes to 4.' },
    { k: 'B', who: 'Town computer team', kind: 'report', steps: ['A resident types a question', 'The AI model predicts a likely answer, word by word', 'The resident sees the answer at once'], text: '', note: 'We checked 200 answers. 172 were right. 28 were wrong or out of date.' },
    { k: 'C', who: 'A front-desk worker', kind: 'blog post', text: 'People arrive upset because the chatbot gave them last year\'s garbage day or the wrong form. It never sounds unsure. Fixing one mistake takes me longer than answering the question would have.' },
    { k: 'D', who: 'A resident', kind: 'letter', text: 'I work nights, and I\'m still learning English. At 2 a.m. I asked about a daycare grant and got an answer in Tagalog. It was right. I would never have phoned.' } ],
  checks: [
    { q: 'In Source B, what share of the checked answers were wrong or out of date?', opts: ['14%, or about 1 in 7', '28%, or about 1 in 4', '86%, or about 6 in 7'], why: '28 ÷ 200 = 0.14, so 14%. 28 is the number of answers, not the percent. 86% is the share that were right.' },
    { q: 'How does the system explain why it "never sounds unsure"?', opts: ['It predicts likely words, so a wrong answer reads like a right one.', 'It looks up each answer in a list that the staff keep up to date.', 'It can tell when an answer is wrong, but it doesn\'t say so.'], why: 'Source B says the model predicts a likely answer, word by word. Smooth wording comes from that, whether or not the facts are right.' },
    { q: 'What would a careful editor ask about the 6,000 answers in Source A?', opts: ['How many of them were right?', 'How many languages were used?', 'How long is the phone wait now?'], why: 'A big number shows how much the tool is used, not how well it works. Source A already gives the languages and the wait.' } ],
  themes: ['Can people rely on it?', 'Who can it reach?', 'Does it save time?'],
  clips: [
    { s: 'B', t: '28 of 200 answers were wrong or out of date.', theme: 0 },
    { s: 'D', t: 'At 2 a.m. I got an answer in Tagalog.', theme: 1 },
    { s: 'A', t: 'The phone wait dropped from 9 minutes to 4.', theme: 2 },
    { s: 'C', t: 'The chatbot gave people the wrong form.', theme: 0 },
    { s: 'A', t: 'It answers in 20 languages.', theme: 1 },
    { s: 'C', t: 'Fixing one mistake takes longer than answering would have.', theme: 2 } ],
  links: [
    { q: 'Which sentence joins sources by theme?', opts: ['Phone waits fell (A), but each mistake costs desk staff extra time (C).', 'Source A is about phone waits. Source B is about how the model works.', 'Source C is by a worker, and Source D is by a resident who works nights.'], why: 'One theme, saving time, brings two sources together and shows a tension. The others go through the sources one at a time, or only say who wrote them.' },
    { q: 'Question 4 also wants your own knowledge. Which sentence adds some?', opts: ['A model can repeat an old rule if the information it uses isn\'t updated.', 'The computer team checked 200 answers and found that 28 were wrong.', 'Chatbots will soon replace every person who works for a town.'], why: 'It adds something true that no source says, and it helps explain the out-of-date answers. The check of 200 answers is already in Source B, and "every person" is a guess that goes too far.' } ],
  write: { q: 'Using the sources and your own knowledge, evaluate whether the town should keep Ask Bellwater.', marks: 12, part: 'Write one theme paragraph: Can people rely on it? A full answer has about three themes, an opening and an ending.',
    starter: 'Ask Bellwater is..., but people can\'t always... (Source ...). The model..., so... Source ... shows... Over time...',
    points: ['Opens with a point about the theme, not with "Source A says"', 'Brings in three or more sources', 'Uses your own knowledge to say how the system causes the problem', 'Says what happens to residents now, and what it could lead to'],
    model: 'Ask Bellwater is quick, but residents can\'t always rely on it. The town reports 6,000 answers (Source A), yet its own check found that 28 of 200, or 14%, were wrong or out of date (Source B). The model predicts likely words, so it can repeat last year\'s rule if its information isn\'t updated, and a wrong answer sounds as sure as a right one. Source C shows the impact: people arrive at the desk with the wrong form. Source D got a correct answer, so the tool can help, but a resident has no easy way to tell which answers are right. Over time, people may stop trusting it, even when it is right, so the town should keep it only if staff check and update it often.' } },

{ id: 'doorbell', n: 3, title: 'Doorbell cameras and the police', topic: 'Security and rights', skill: 'Reach a judgement', pos: '62% 72%',
  brief: 'Bellwater police now ask residents to share doorbell video. Is it worth it?',
  sources: [
    { k: 'A', who: 'PorchEye, the camera maker', kind: 'web page', text: 'When someone walks past, the camera saves a clip on our servers. Police can post a request in our app, and each owner chooses whether to share. 8 in 10 owners say their street feels safer.' },
    { k: 'B', who: 'Bellwater police', kind: 'six-month report', text: 'Package thefts reported:', table: [['', 'Before', 'After'], ['Streets in the program', '40', '31'], ['Similar streets, not in it', '38', '30']], note: 'Police made 62 requests for clips. 3 led to a charge.' },
    { k: 'C', who: 'A renter', kind: 'letter', text: 'I never agreed to be filmed. My neighbour\'s camera points at my door. It records when I leave, when I come home and who visits me. I asked them to move it, and nothing happened.' },
    { k: 'D', who: 'A parent who owns a camera', kind: 'letter', text: 'Someone stole my daughter\'s medicine from our step. My clip helped police find the box the same day, and I would share again. But I can\'t find out how long the company keeps my clips.' } ],
  checks: [
    { q: 'What does the table in Source B suggest?', opts: ['Thefts fell by about the same amount with and without the program.', 'The program works, because thefts there went down from 40 to 31.', 'Cameras have no effect on crime, in Bellwater or in any other town.'], why: 'Thefts fell by 9 on one group of streets and by 8 on the other. Without the second row, the program would look like the cause. One town\'s table can\'t speak for every town.' },
    { q: 'Source A says 8 in 10 owners feel safer. What should an editor notice?', opts: ['Owners chose to buy one, so they may have liked the idea already.', 'The company wrote it, so we know that the number is made up.', 'It proves that 8 in 10 streets have less crime than before.'], why: 'The people asked may not be typical of the whole street. A company\'s interest is a reason to check, not proof that a number is false. Feeling safer is also not the same as less crime.' },
    { q: 'Whose view is missing from "each owner chooses whether to share"?', opts: ['People in the clip who don\'t own the camera', 'People who own a camera but don\'t share clips', 'Police officers who post requests in the app'], why: 'The owner gets a choice. The person walking past, or the renter in Source C, does not.' } ],
  themes: ['Does it make streets safer?', 'Who agreed to be filmed?', 'Who controls saved clips?'],
  clips: [
    { s: 'D', t: 'My clip helped police find the box the same day.', theme: 0 },
    { s: 'C', t: 'I never agreed to be filmed.', theme: 1 },
    { s: 'D', t: 'I can\'t find out how long the company keeps my clips.', theme: 2 },
    { s: 'B', t: 'Thefts fell from 40 to 31 in the program, and from 38 to 30 outside it.', theme: 0 },
    { s: 'A', t: 'The camera films anyone who walks past.', theme: 1 },
    { s: 'A', t: 'Clips are saved on the company\'s servers.', theme: 2 } ],
  links: [
    { q: 'You think the program needs limits. Which sentence is fair to the other side?', opts: ['The parent\'s clip did help police, but only 3 of 62 requests led to a charge.', 'Some people like the cameras, but they don\'t understand the problem.', 'The parent\'s clip helped police, so the renter has nothing to worry about.'], why: 'It says what is right about the other side, then gives its limit with evidence. Calling people wrong is not an argument, and one good case doesn\'t answer the renter.' },
    { q: 'Which ending is a judgement?', opts: ['Keep it only if the company says how long it saves clips, because owners can\'t find out.', 'There are good points and bad points on both sides, so it depends on each person.', 'Doorbell cameras are always wrong, so police should never use a clip from one.'], why: 'It takes a position, sets a condition and gives a reason. "It depends" takes no position, and "always" and "never" ignore the evidence on the other side.' } ],
  write: { q: 'Using the sources and your own knowledge, evaluate whether Bellwater police should keep asking residents for doorbell clips.', marks: 12, part: 'Write only the opening (your judgement and what it turns on) and the ending (overall, only if, because).',
    starter: 'Opening: Police should..., but..., because...\nEnding: Overall..., only if..., because...',
    points: ['The opening answers the question straight away', 'The judgement rests on evidence from two or more sources', 'Names people who are affected, such as neighbours who are filmed', 'The ending has a condition and a reason'],
    model: 'Opening: Police should keep asking, but with limits, because the benefit looks small and many of the people filmed never agreed to it.\nEnding: Overall, clips can help in a single case, such as the stolen medicine (Source D), but thefts fell by about the same amount on streets outside the program (Source B). Police should keep asking only if they refuse clips from cameras that point at other people\'s doors, and delete their own copies once a case no longer needs them, because people like the renter in Source C can\'t choose for themselves.' } }
];
root.GazetteData = { EDITIONS };
if (typeof module !== 'undefined') module.exports = { EDITIONS };
})(typeof window !== 'undefined' ? window : globalThis);
