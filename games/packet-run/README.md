# Packet Run

A single-player game for IB Digital Society, Sprint 4 Networks: L4 "Follow the message" (`ibds-26-s04-d09`) and L6 "Security" (`ibds-26-s04-d11`). Outcome codes: ALIGNMENT PENDING.

You are the message. Build the route, unlock each gate (Device · Protocol · Policy), and stop the hackers waiting on the way. A run takes 3 to 5 minutes.

- **Play:** open `index.html`. It is one file and works offline, from a USB stick or from the course site.
- **Test:** `node games/packet-run/test_data.mjs` (18 checks, Node 18 or later, no installs).
- **Build notes:** `SPEC.md`.

## Where the facts come from

Every hop, device, protocol, policy, threat, defence, "why" and LIMIT comes from the JSON card block in the Sprint 4 Route Builder (`~/App/.scratch/ibds-s04-computers/games/route-builder/index.html`). The block is copied into `index.html` byte for byte. The test checks that copy against a pinned SHA-256 hash, and against the source too when it is on the machine.

The test also proves:
- every option a gate can show is a real card-block label, with exactly one right answer;
- every threat-and-defence result uses card-block text only;
- no fact is typed into the game code;
- spam filters block only on the email level, which is the only place the card block accepts them;
- the page makes no network calls, and localStorage holds only best scores.

The game adds only names and jokes: hacker and hero names, taunts, catchphrases and scoring. That text is in the `game-data` block and holds no network facts.

Route Builder guardrails, which still apply:
- DNS is a side lookup and never carries the message.
- TLS on separate legs is not end-to-end.
- The Amazon route is a simplified teaching model.
- Coin costs are game rules, not real prices.
- Policies are illustrative.

## Privacy

- No login and no names. Nothing is sent anywhere: the page's Content Security Policy blocks all network connections.
- The only thing saved is each level's best score and stars, in this browser's localStorage under `packetRun.best.v1`.
- The debrief text is never saved. **Copy my debrief** puts it on the clipboard, and the student pastes it where the teacher asks.
- The score is for practice and replay. It is never a mark, and it is not part of the debrief.

## Accessibility

- Fully playable by keyboard:
  - Tab moves between groups.
  - Arrow keys move inside a group of tiles or cards.
  - Enter or Space picks.
  - Esc closes How to play.
- Mouse and touch work too.
- Respects `prefers-reduced-motion`. There is also a **Less motion** button.
- **Relaxed timers**, on the title screen, turns off every clock.
- Every picture has a text label, and a live region reads out each result.
- Sounds are made in the browser with Web Audio, and there is a mute button.

---

## Teacher note

### How it maps to the lessons

| Game part | Lesson | What students practise |
|---|---|---|
| Route draft | L4 | Put the stops of a real journey in order (text, email, Amazon order, video call). |
| Gate locks | L4 | Tell apart the **device** at a stop, the **protocol** (rules for moving data) and the **policy** (a choice people or companies make). The Protocol slot hides this stop's policy as a trap, and the Policy slot hides its protocol. |
| Ambushes | L6 | Match a threat to a defence that works on it. Every defence shows its LIMIT, and a wrong match shows what that defence really does. |
| Close calls and debrief | L4 + L6 | Look back at mistakes, then write one defence and its limit in their own words. |
| Boss: Hacker's turn | L6 | Think like the attacker: where does each attack happen, and what stops it? |

### 15-minute class use (after L6)

1. **2 min.** Project the title screen and run How to play together.
2. **9 min.** Students play Text, then Email. Fast finishers replay for 3 stars or go on to Amazon order.
3. **4 min.** Each student writes the debrief and pastes it where you ask, for example a Classroom question. Take two "defence and limit" sentences into a quick class discussion.

Use **Unlock all levels for this visit** (under *For teachers* on the title screen) to demo a later level. It is not saved.

### January extension: Hacker vs Defender (two players, one device)

The Boss run's Hacker's turn is the seed for this. Run it on paper first, using the same card block:

1. **Hacker** secretly picks a stop on the route and one threat from the card block that happens there.
2. **Defender** has 6 coins and places defender cards on stops before the reveal, at the card-block costs.
3. On the reveal, the Defender blocks only if a card on that stop matches the threat. The Defender then reads that card's LIMIT aloud. The Hacker can take one point back by explaining how the LIMIT could still be used.
4. Swap roles after three attacks.

If it works in class, a two-player mode can be built into this file later. It would still be offline, on one device, with no accounts.

### What I could not check

- I have not tested it with students.
- The hardest-hop and close-call wording needs a check by a real class.
- I could not test the clipboard in the preview browser, which blocked it. The fallback selects the text so students can copy it by hand.
