# Packet Run

A single-player game for IB Digital Society, Sprint 4 Networks: L4 "Follow the message" (`ibds-26-s04-d09`) and L6 "Security" (`ibds-26-s04-d11`). Outcome codes: ALIGNMENT PENDING.

You are the message. Build the route, unlock each gate (Device · Protocol · Policy), and stop the hackers waiting on the way. A run takes 3 to 5 minutes.

- **Play:** open `index.html`. It is one file and works offline, from a USB stick or from the course site.
- **Test:** `node games/packet-run/test_data.mjs` (22 checks, Node 18 or later, no installs).
- **Build notes:** `SPEC.md`.

## How students learn the terms first

Most of the route words (SMTP, IMAP, TLS, "policy") are not in the textbook; they come from the L4 and L6 lessons. So the game teaches them before testing them:

1. **Packet School (3 minutes).** An animated explainer with captions, in six parts:
   - you are the message;
   - every stop has a device, a protocol and a policy;
   - protocol or policy: ask who decides;
   - protocol words (IP, TCP, Wi-Fi, DNS, SMTP, IMAP, HTTPS, TLS, and the textbook's SSL);
   - hackers, defenders and limits;
   - how to score.

   It plays like a video, with pause, back and next. Four quick checks follow (practice only, not marked). Anyone who has not finished a level sees it before their first run. It can be replayed from the title screen.
2. **Training run.** The first trip on each route starts with the whole route to study. At each gate, protocol words are highlighted. Replays drop both, so a higher score means remembering.
3. **Word bank.** At every gate except the Boss run, the word bank shows the lesson definitions.

Every definition in Packet School is quoted word for word from the L4/L6 lesson files, and the test checks each one against the files. Its examples come from the card block. The linking sentences are plain game text.

The SSL line is the only fact taken from neither source. The textbook mentions HTTPS but not TLS, so the explainer says TLS replaced an older protocol called SSL.

## Why the names are hidden during play

Students already know the names from the Networks chapter and the Security slides: HTTPS, firewall, phishing, DNS poisoning, encryption. A student who knows a name can match it to another name ("man-in-the-middle, so encryption") without knowing what happens to the message, or where. So during a run the game hides the names and tests the connection instead:

- **The map does not name the stop you reach.** Each gate opens with "where are you?". The student works out the stop from the route they built, then picks its device, protocol and policy. Each slot has four options, mostly from the same route, so they have to know where the packet is, not just recognise a word.
- **Gates come first, then the ambush**, so the student knows which stop is being attacked.
- **Ambushes hide both names.** The attack shows only what it does (for example, "A fake access point imitates trusted Wi-Fi at the sender's first link"). Defender cards show what each defence does, not its name. The student matches mechanism to mechanism.
- **Then they name the attack** from three card-block names (+50). Only after that does the game show the attack's name, the defence's name, why it worked and its LIMIT. That way the term is linked to the mechanism every time.

The block is worth 100 and naming is worth 50, so the best possible score is unchanged and old best scores still compare fairly.

What still helps a guesser: three defence descriptions share a word with their attack (password, flood, known flaw). Those words come from the card block, so I left them as written.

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
- The only thing saved is each level's best score and stars, in this browser's localStorage under `packetRun.best.v1`. Whether Packet School has been seen is worked out from those scores, so nothing extra is stored.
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
| Gate locks | L4 | Work out where the packet is (the map hides the stop's name), then tell apart the **device** at a stop, the **protocol** (rules for moving data) and the **policy** (a choice people or companies make). The Protocol slot hides this stop's policy as a trap, and the Policy slot hides its protocol. |
| Ambushes | L6 | Match what an attack does to what a defence does, with the names hidden, then name the attack. Every defence shows its LIMIT, and a wrong match shows what that defence really does. |
| Close calls and debrief | L4 + L6 | Look back at mistakes, then write one defence and its limit in their own words. |
| Boss: Hacker's turn | L6 | Think like the attacker: where does each attack happen, and what stops it? |

### 15-minute class use (after L6)

1. **3 min.** Project Packet School and watch it together. Pause on part 3 (who decides?) and ask the class to sort one example.
2. **8 min.** Students play Text, then Email. Fast finishers replay for 3 stars or go on to Amazon order.
3. **4 min.** Each student writes the debrief and pastes it where you ask, for example a Classroom question. Take two "defence and limit" sentences into a quick class discussion.

To demo a later level, open the game with `?unlock` on the end of the address (…/games/packet-run/?unlock). It unlocks every level for that visit only and is not saved. There is no teacher section on the student page.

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
