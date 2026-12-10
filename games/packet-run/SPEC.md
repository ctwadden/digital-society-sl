# Packet Run: build spec (lead's calls)

Chad's brief, 7 Dec 2026: a single-player game for Networks L4 "Follow the message" (`ibds-26-s04-d09`) and L6 "Security" (`ibds-26-s04-d11`). You are the message.

## Source

All hops, labels, threats and defences come from the JSON card block in `~/App/.scratch/ibds-s04-computers/games/route-builder/index.html`. The block is copied into `index.html` byte for byte. `test_data.mjs` checks that copy against the source, and checks that every label the game can show traces to the block.

What I wrote myself, and labelled as game text:
- hacker and hero names, taunts and catchphrases (no facts in them);
- the short definitions of protocol, policy and device;
- the rule "Spam filters work on email only" (L6).

## Levels

Text → Email → Amazon order → Video call. Each level unlocks once the one before it has a best score.

The **Boss** picks one of the four routes at random, as a surprise. It differs from the practice levels in four ways:
- no hints;
- hackers move twice as fast: each ambush has a 12-second clock;
- coins start at half;
- it ends with the **Hacker's turn**: for each attack, the student picks the hop they'd hit, then sees the defence that would stop them.

## One run

1. **Route draft.** Tap the hop that comes next. A right tile snaps into place; a wrong one bounces and costs 3 seconds, never the run. Time left becomes bonus points.
2. **Travel.** At each hop (names hidden, Chad 10 Dec 2026: students knew the terms and could guess):
   - **Gate** first, with three slots of four options: Device, Protocol, Policy. The map does not name the current stop or any later stop until its gate is unlocked.
     - The Protocol slot includes this hop's own policy as a trap, and the Policy slot includes its own protocol. Other options come from the same route first.
     - All three right on the first try builds the streak: ×2 after 2 perfect gates, ×3 after 4. Each perfect gate earns a coin.
   - **Ambush** next, if the card block puts a threat there. The attack shows its prompt only; cards show the hero name and what the defence does (`why`), not its label. The student plays one card from their coins, or none.
     - Then **name the attack** from three card-block kinds (`kindOptions`), +50.
     - Then the result: names, why or what it really does, and the LIMIT. A block is +100.
3. **Arrival.** Score breakdown, 1–3 stars against the level's best possible score, and "close calls": each breach with its fix.
4. **Debrief.** My route, my hardest hop (most wrong picks), and one defence and its limit in the student's own words. **Copy my debrief** puts it on the clipboard.

Coins start at the card block's budget of 6. Hero costs come from the block.

## Rules

- One offline HTML file. No network calls.
- localStorage holds only the best score and stars per level. Unlocks are worked out from those.
- Keyboard: Tab, Enter or Space, and arrow keys inside each group of cards.
- Reduced motion turns off movement and shake.
- **Relaxed timers** turns off every clock (for students who need it).
- Plain language in game text. Card-block text is shown as written.
- Score is game progression only, never a mark.
