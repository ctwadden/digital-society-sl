# Ticket 7 · You lead — Ana’s tablet cannot reach the workspace

**Builder status — complete.** Interface job 04, 17 December 2026. Local 3D practice only. Integration and release remain with the lead. **ALIGNMENT PENDING**.

## What changed

- [Visit 3](./front-desk.html?visit=3) opens directly or from **Next: Visit 3** on the Visit 2 completion card. It reuses the exam wing, tablet, access point, network card and rack. The practice session satisfies the engine’s visit order through legal actions in an isolated campaign. Prerequisite actions are never saved as learner work.
- The access point has a loose Ethernet lead with a visible plug and contacts. It hangs from the ceiling without a glow. The switch shows its free ports. The inspection light, plug prompt and access point close-up let learners investigate. Dragging the plug or using the socket buttons sends the same engine actions. Repair removes the loose lead. Restart restores it.
- **You lead** leaves Mags at the reception doorway. Asking for help uses the shared hint levels. Her address-change diagnosis appears after the failed tablet retest. Ms. Ruiz wears a blazer and lanyard and carries a clipboard. Her request and response to the access decision come from `staffLines`.
- **Access settings** on the server lists the engine’s policies and descriptions without identifying the acceptable choices. The service tester shows who opened each service, who was blocked and how the engine judged each result. Proximity prompts, E and side-panel controls provide routes through the job.
- After the repair and access tests pass, the clipboard asks **What changed, and who does it affect?** It accepts a written response verbatim or an oral choice through `SAVE_EXPLANATION`. Closing and reopening the clipboard keeps an unsubmitted draft in the textarea. The engine determines when a response becomes stale and whether all five checks are met. A disposable `FINISH_VISIT` result supplies Mags’s ending while the active visit remains available for retests.

## Engine and privacy decisions

The engine exposes one `RUN_TEST` action with `testId: 'access'`. Each labelled button runs that suite and selects its result from the six entries in `lastRun`. The server sends `NETWORK_ACTION` with `SET_PERMISSIONS`. No success or access rule was added to the interface.

For the initial `PORT_DISCONNECTED` result the engine returns an empty `pathIds` array. The display uses the tablet’s confirmed wireless association and the missing uplink flag to show the link ending at the access point. It leaves the recorded route untouched.

The browser slot `lanternline.3d-prototype.visit3.v1` replays accepted practice actions. It excludes written and oral explanations. Reload resumes equipment and tests but requires a new explanation. Restart clears the attempt. Neither option transmits anything. Visit 2 keeps its own slot and Visit 1 still starts fresh.

## Changed paths

All paths are under `connect-the-clinic/dist/3d/`.

| Area | Files |
| --- | --- |
| Entry, controls and session | `front-desk.html`, `front-desk.css`, `front-desk.js`, `actions.js` |
| Scene and movement | `people.js`, `room.js`, `floor.js`, `walking.js` |
| Equipment and close-ups | `equipment.js`, `closeup-view.js`, `closeups.js` |
| Checks | `check-flow.mjs`, `check-room.mjs`, `check-browser.html`, `check-browser.js` |
| Documentation | `README.md`, `TICKET-7-visit3.report.md` |

The shared engine, mentor, live opening and vendor files are unchanged. New geometry uses the existing Three.js r149 global and local finishes. No dependency or external service was added.

## WebGL measurements

The [Visit 3 browser check](./check-browser.html?visit=3) drove the actual page controls in an isolated preview in Safari on macOS. Device pixel ratio was 2, capped at 1.5 for rendering. Reduced motion was enabled. The initial solve ran at 1366 × 768. The completed views returned the same Three.js renderer counters at 1024 × 768. Arrival was sampled once at the wider size.

| Visit 3 view | Triangles | Draw calls |
| --- | ---: | ---: |
| Arrival with loose plug, 1366 × 768 only | 52,268 | 72 |
| Repaired room or incident note | 51,800 | 71 |
| Service tester or access tests | **54,908** | **77** |
| Desk | 10,274 | 15 |
| Switch | 14,410 | 23 |
| Server or access settings | 14,566 | 15 |
| Screen or address settings | 124 | 4 |
| Access point | 13,798 | 15 |
| Tablet | 122 | 3 |

Every sampled Visit 3 view was below 60,000 triangles and 90 draw calls. The separate Node geometry traversal counted 54,912 triangles and 79 visible submissions with an active packet. It uses a stub renderer. Neither measurement establishes frame rate.

Safari showed the failed tablet route, unsuccessful address change, repair and retest, failed outsider check, six passing results after the policy change, submitted note, five ticks and Mags’s ending. I also used E to hear Ms. Ruiz’s request. Visits 1 and 2 reached their completion cards and **Next: Visit 3** opened the lead visit. Visit 1 retained its historical 1366 × 768 counts of 39,732 triangles and 106 calls in the room and 42,840 triangles and 112 calls on the tester, within its original 150-call limit. The existing `dist/opening-shift.html` loaded over HTTP.

## Check output

Both standalone Node checks exited 0 on the final implementation. Selected output from `node check-flow.mjs` follows.

```text
PASS: 19 UI-shared actions; wrong phone cord rejected; 6 checks met; canFinish true; Theo working.
PASS: power-off invalidates completion, working staff and the previous test.
PASS: close-up drop sequence, failure/pass route text, stale result, locked settings action guard.
PASS: Visit 2 inspection, rejected mask and duplicate .10 diagnosis in the desk route.
PASS: .25 bookings, AP power and uplink, association, wireless routes A and B, 8/8 and Mags’s ending.
PASS: Visit 2 replay, stale test, restart, changed-tab and damaged-save protection, no Visit 1 storage access.
PASS: Visit 3 observes the tablet failure at the AP. A new address leaves it disconnected and triggers Mags’s diagnosis.
PASS: Visit 3 uplink retest, outsider access failure under broad access, all six checks pass with roles separated.
PASS: Visit 3 5/5, verbatim note, Mags’s ending, stale note, second policy, private replay and oral option.
PASS: Repair without evidence gets no credit. AP inspection before repair also works.
```

Selected output from `node check-room.mjs` follows.

```text
PASS: 147 destination pairs including the return from Theo around the plant.
PASS: Visit 2 closet to A and back, closet to B and back, room reversals, card and reception at three frame intervals.
PASS: Visit 2 framing, card, AP and tablet prompts plus E in both rooms, Ana walk and reduced motion at both widths.
PASS: Visit 3 routes reach both staff, both exam rooms, card, entrance and closet. Mags stays clear at all three frame intervals.
PASS: Visit 3 manager, Mags, AP, tablet and clipboard prompts, failed wireless hop, loose plug drag and reset. Geometry only {
  initial: { triangles: 52262, calls: 69 },
  connected: { triangles: 51902, calls: 69 },
  tester: { triangles: 54902, calls: 74 },
  packet: { triangles: 54912, calls: 79 }
}
PASS: actual close-up controller form handler sends no action while settings are locked (minimal DOM fixture).
PASS: real front-desk panel controls completed Visit 1 with the technician at the entrance.
PASS: real Visit 3 page controls completed the job from the entrance, including both note options and a stale-result retest.
```

`node --check` passed for every local JS and MJS file and the vendor JS. `git diff --check -- .` passed. The existing `npm test` suite exited 0 from this directory.

```text
tests 334
pass 334
fail 0
cancelled 0
skipped 0
todo 0
```

## Limits and integration

The final Safari preview took **28,917 ms** to reach its first fully textured frame. An earlier run took 8,376 ms. The cause of that variation is unresolved. Headless Chrome exited before returning a page. Browser console output, a physical Chromebook, a full keyboard-only browser playthrough, screen reader use, 200% zoom and a student playtest were not verified.

For lead review, serve the course root over loopback HTTP using the [README](./README.md) instructions. Start at [Visit 3](./front-desk.html?visit=3) or finish [Visit 2](./front-desk.html?visit=2) and use its next button. Use the isolated browser check for fresh counters without touching a practice save. Check cold startup on classroom hardware before release. No live integration, publication or deployment was performed.
