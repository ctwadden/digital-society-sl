# Ticket 6 · New computer, new rooms

**Builder status — partial.** The Visit 2 implementation and automated checks are complete. Both requested sizes returned WebGL measurements in Safari. A later browser run reached eight checks again but did not return fresh counters after the final layout and walking adjustments. The remaining acceptance check is a fresh visible-window render on the final files.

Interface job 04 · `clinic-module-3` · baseline `724e274` · 17 December 2026. Scope is the local Three.js r149 practice room. **ALIGNMENT PENDING**.

## What changed

- Visit 1 retains its six checks and fresh-start storage behaviour. The engine supplies both visit titles. **Next: Visit 2** and [the direct link](./front-desk.html?visit=2) enter the same clinic.
- The engine requires visits in order. The direct entry completes the prerequisite through legal actions in a separate practice campaign, then starts Visit 2. No prerequisite actions are exported or saved as student work. The Visit 2 slot, `lanternline.3d-prototype.visit2.v1`, replays accepted actions through the engine. A conflicting or damaged slot stays untouched. No live progress keys are accessed.
- The new wing is beyond the closet. Each exam room has a two-part bed, curtain on a rail, sink, stool, poster and sign. Ana wears scrubs and carries the tablet. She walks between the engine’s two locations. The technician and Mags use the extended collision map. Zoom follows the player. The overview frames all four rooms.
- The pinned card reads the engine’s network, mask and listed addresses. The desk inspection light and Settings record inspection. Apply shows the engine message. The engine accepts a syntactically valid duplicate at Apply and diagnoses it on the bookings test. The tester also shows a rejected settings change. No local address rules were added.
- The high-wall access point takes power and an Ethernet uplink through the rack. Its powered ring covers both tablet stations. Ana’s Wi-Fi screen names the access point, supports Join and requests a test in her current room. The tester uses the recorded wireless hop and actual cable IDs. Reduced motion keeps the ring still, skips the packet and moves Ana immediately.
- The device panel provides the non-drag route. Proximity prompts and E reach the card, access point and tablet. Ana and Mags use the shared staff and mentor lines. The completion card uses all eight checks and the engine’s ending. A disposable FINISH_VISIT result supplies that line while the playable attempt stays open for changes and retests.

## Changed paths

All paths are relative to `connect-the-clinic/dist/3d/`.

| Area | Files |
| --- | --- |
| Entry and session | `front-desk.html`, `front-desk.css`, `front-desk.js`, `actions.js` |
| Scene and movement | `clinic.js`, `exam-wing.js` (new), `finishes.js`, `room.js`, `floor.js`, `people.js`, `walking.js` |
| Equipment and feedback | `closeup-view.js`, `closeups.js`, `equipment.js` |
| Checks | `check-flow.mjs`, `check-room.mjs`, `check-browser.html`, `check-browser.js` |
| Handoff | `README.md`, `TICKET-6-visit2.report.md` (new) |

No changes to the engine, mentor, vendor, art, live opening or other directories. New models use procedural geometry and existing finishes. The 27 files under `art/` total **792,158 bytes**, below 2.5 MB. No image generation, runtime services or new libraries were required.

## Browser evidence

**Pass for the first measurement run.** The local [Visit 2 browser check](./check-browser.html?visit=2) used a disposable iframe, the page’s actual controls and Safari on macOS at device pixel ratio 2 with the renderer capped at 1.5. The probe ran the solve in a 1366 × 768 frame and remeasured the connected clinic at 1024 × 768. Reduced motion was on. The probe checks texture readiness and reads Three.js renderer counters. Both sizes returned the same readings.

| Visit 2 view | Triangles | Draw calls |
| --- | ---: | ---: |
| Connected room | 49,490 | 68 |
| Tester with room | 52,598 | 74 |
| Desk | 10,274 | 15 |
| Four-port switch | 14,410 | 23 |
| Server | 14,566 | 15 |
| Bookings screen | 124 | 4 |
| Settings | 124 | 4 |
| Access point | 13,798 | 15 |
| Tablet | 122 | 3 |

All nine Visit 2 views measured below 60,000 triangles and 90 calls. The separate Visit 1 probe completed six checks at 1366 × 768. Its existing room measured 39,732 triangles and 106 calls, and its tester 42,840 and 112. Visit 1 retains its previous 150-call budget. These counts do not measure frame rate.

The Visit 2 probe opened the card, inspected the computer, saw the duplicate diagnosis, repaired and tested the desk, connected the access point through the rack, joined the tablet and passed both room tests. The browser showed Ana’s room B response and the completion card with Mags’s ending. I also followed **Next: Visit 2** from Visit 1, walked to the card and reopened it with E. I opened the existing `dist/opening-shift.html` over HTTP. It loaded the depot yard. No live entry changes were made.

**Partial on the final browser rerun.** After lowering the doorway trim, raising the B sign, refining inspection and joined-state controls and correcting the walking corner below, Safari again exposed the eight checks and Mags’s ending. The preview stayed on its loading cover and browser control timed out before fresh WebGL counters appeared. The cause is unresolved. The table records the earlier observed frames. The final geometry check below is independent of browser rendering. Chrome and Brave did not yield usable additional counters. No screenshot files or console trace were captured.

## Check output

Run from this directory with Node v24.15.0. Both standalone checks exited 0 on the final files. Selected output from `node check-flow.mjs` follows.

```text
PASS: 19 UI-shared actions; wrong phone cord rejected; 6 checks met; canFinish true; Theo working.
PASS: power-off invalidates completion, working staff and the previous test.
PASS: close-up drop sequence, failure/pass route text, stale result, locked settings action guard.
PASS: Visit 2 inspection, rejected mask and duplicate .10 diagnosis in the desk route.
PASS: .25 bookings, AP power and uplink, association, wireless routes A and B, 8/8 and Mags’s ending.
PASS: Visit 2 replay, stale test, restart, changed-tab and damaged-save protection, no Visit 1 storage access.
```

The first extended `node check-room.mjs` run found a real stop walking from the access point to Ana. At the sink, the route discarded a waypoint at x = 6.849999999999994 instead of reaching 6.85. The next leg entered the collision box. The single focused repair makes the last step snap to the waypoint using the queue’s existing tolerance. The same route then passed. Selected final output follows.

```text
PASS: 147 destination pairs including the return from Theo around the plant.
PASS: repeat trips, outlets, wall and furniture bounds, walking against desk.
PASS: Visit 2 closet to A and back, closet to B and back, room reversals, card and reception at three frame intervals.
PASS: Visit 2 framing, card, AP and tablet prompts plus E in both rooms, Ana walk and reduced motion at both widths.
PASS: AP power and switch rack drags, coverage, wireless packet and cleanup. Geometry only { triangles: 49484, calls: 65 }
PASS: actual close-up controller form handler sends no action while settings are locked (minimal DOM fixture).
PASS: real front-desk panel controls completed Visit 1 with the technician at the entrance.
```

The room check uses real Three.js geometry, raycasts and simulated pointer and key events with a stub renderer. Its two canvas widths are 1056 and 744 pixels. The independent route tests sample 16, 33 and 75 ms frame intervals. Storage tests use a controlled in-memory store.

- **Pass** — `npm test` reported 334 tests, 334 passed, 0 failed, 0 cancelled, 0 skipped and 0 todo. The two 3D scripts were run separately.
- **Pass** — `node --check` on all 16 JS and MJS files including the vendor file, and `git diff --check -- .`.
- **Not run** — physical Chromebook, full keyboard-only browser solve, screen reader, 200% zoom, frame rate, real multi-tab storage races and student playtesting. The package and lesson link validators do not apply to this game ticket. No unit package, narration, Forms or publishing work was performed.

## Lead handoff

Serve the existing tree over loopback HTTP as described in [README.md](./README.md). Open [the Visit 2 check](./check-browser.html?visit=2) in a visible window and verify that both size presets settle with the final files. Then open [the playable visit](./front-desk.html?visit=2) with motion enabled, walk from the card past the access point to Ana, and try the wireless route. Retain `exam-wing.js` with the other modules. No engine, test registry or save migration changes are needed.

The ticket itself is outside the permitted directory. This report is in the allowed 3D folder for the lead to collect. Integration and release remain with the lead. Model and effort selection, total elapsed time and usage were not independently verified.
