# Opening Shift 0.17: 10-minute preview for Chad

**What it is:** Opening Shift (the Aspire-style networking game) made ready to run as a class lab after "layers and addresses". Nothing is published, pushed or committed.

**Outcome:** IBDS 3.4 only. Anything finer is ALIGNMENT PENDING.

## What changed

Modules 1 and 3 were already in the game (0.13 and 0.15, built 6 Dec). This version adds the rest of what the audit asked for at the Network rack.

1. **Module 4 · Addresses and masks** (Network rack, Part 2). It has four cards, each with a picture, a "Picture it" comparison and a tap-to-answer check:
   - every device needs its own address (house numbers);
   - street and house number, with a /24 and /16 mask switch;
   - .0 and .255 are never a device (the street sign and the megaphone);
   - an address can't fix a cable.

   After the cards come the existing practice card, predictions and bench drill, then a 3-question exit check. Mags's worked example now uses a different computer from the student's drill.
2. **The rack drill makes students diagnose.**
   - They predict first (yes/no plus a reason).
   - The brief, title and checklist no longer name the fix. The address and mask rows show as "?" until the student has tested and inspected the computer.
   - On a failed test, the tester and Mags describe the symptom ("No reply… inspect the rack computer"), not the cause.
   - The settings box appears only after the student inspects the computer. Its helper lists the two halves of the address with no "does not match" line.
   - The screen-reader announcement says only "No reply".
   - The computer is called the "rack computer" everywhere, and no raw codes such as "SERVICE_AVAILABLE" appear.
   - Lead check, 10 Dec: in Module 4, the right answer moves position and is never clearly the longest.
3. **Exit checks link the Forms.** Modules 1, 2 and 3 now end with "Open the Module N check-in". The link opens the Google Form in a new tab. Module 4's Forms are built, but the student Form isn't published yet (see `MODULE_4_FORM_DRAFT.md`), so it says the teacher will post it.
4. **New programmes use the 0.17 rules:** the Network rack card also needs Module 4. Saves from 0.16 and earlier still load under their own rules.

The Speed lab and Security desk stay locked.

## Preview (10 minutes, at home)

1. In Terminal:
   ```bash
   python3 -m http.server 8017 --directory ~/App/.scratch/ds-site-s04/connect-the-clinic
   ```
2. Open http://localhost:8017/dist/opening-shift.html. Make the window about laptop size.
3. Go to training, then **Network rack**, then the **Part 2 · Addresses and masks** tab. Tap through the 4 cards, and try one wrong answer.
4. Sort the practice card, do the predictions, then **Start the bench drill**. Open the **Service tester**. You should see the prediction form, then "No reply" with no cause given. The job sheet shows "?" rows.
5. Click the **rack computer** and choose **Inspect with the light**. The rows appear. Set 172.20.8.77, test, sign off, explain why, and do the exit check.

Screenshots of all of this at 1366×768 are in `qa/browser-evidence/opening-shift-0.17/`.

## Tested / not tested

- **Tested:**
  - `npm test`: 333 of 333 pass, including 9 new Module 4 tests and the check that 0.16 saves load.
  - Played in headless Chromium at 1366×768. Modules 1, 3 and 4 cards, the whole rack drill and both exit checks worked, with no console errors. A rerun after the lead check found no cause-naming text on the page or in the screen-reader announcement at any step.
  - The Module 3 Form link opens https://forms.gle/1UcrXcSKegTzdYYG9.
- **Not tested:**
  - school Chromebooks;
  - real students;
  - whether the Module 1 and 2 Forms are published;
  - phone width for the new cards.

## Go (Chad says go, then the lead does this)

1. Commit only `connect-the-clinic/` changes on top of the current `origin/main` in `~/App/.scratch/ds-site-s04`. Upstream has one newer commit (Packet Run) that touches no game file.
2. Push to `ctwadden/digital-society-sl` main and wait for the Pages release run to go green.
3. Open https://ctwadden.github.io/digital-society-sl/connect-the-clinic/dist/opening-shift.html, check that the version reads 0.17 and do steps 3–5 above.
4. Post the Module 1 and 3 check-ins on Classroom (text in each module's `START_HERE.md`).

## Rollback

Run `git revert <the 0.17 commit>` and push. Pages republishes 0.16 in a few minutes.

**Note:** progress saved by 0.17 won't open in 0.16. A student who played 0.17 keeps their downloaded progress file, and it opens again once 0.17 is back. Roll back before class if you can.

## Lead recheck, Fri 11 Dec: ready for Chad's go
- `npm test`: 333/333 pass. The game loads at 1366×768 with no console errors, and the Network rack shows the "Part 2 · Addresses and masks" tab with card 1.
- Rack drill: the tester says only "No reply. Find out where the request stopped, and why." The address helper in the drill shows just the two halves ("Compare with the practice network card"). The "does not match" line appears only outside the drill.
- Upstream `origin/main` has 3 newer commits (Packet Run, Fast Lane, L3B net-neutrality forward). None of them touches `connect-the-clinic/`, so there's no conflict.
- The Module 4 Form isn't made yet: there's no "Module 4 check-in" in Drive. Until it exists, `MODULE_ADDRESSES.form` stays `null` and the game says the teacher will post it. That's safe to ship.

### Exact push steps (the lead runs these only after Chad types go)
```bash
cd ~/App/.scratch/ds-site-s04
git pull --rebase=false origin main   # brings in the 3 upstream commits, no overlap
git add connect-the-clinic/dist connect-the-clinic/package.json connect-the-clinic/tests connect-the-clinic/docs/opening-shift connect-the-clinic/qa/browser-evidence/opening-shift-0.17
(cd connect-the-clinic && npm test)
git commit -m "Opening Shift 0.17: Module 4 addresses and masks, diagnose-first rack drill, Form links on exit checks"
git push origin HEAD:main
```
Then open https://ctwadden.github.io/digital-society-sl/connect-the-clinic/dist/opening-shift.html once the Pages run is green, and repeat preview steps 3–5.

### After Chad publishes the Module 4 Form
Put its student link in `dist/apprentice/modules.js` (`MODULE_ADDRESSES.form`), change the Module 4 "no link" test in `tests/apprentice/module.test.js`, run `npm test`, and push that as a second small commit (it needs its own go).
