# Builder handoff · 17 December 2026

Status: **partial** — implementation and available automated checks complete; browser acceptance remains open. Lead owns integration and final acceptance. No commit, deployment, sharing, Form operation or external message performed.

## Observed checks

| Check | Result |
|---|---|
| `node --check actions.js`, `front-desk.js`, `room.js`, `check-flow.mjs`, `check-room.mjs` | All five passed. |
| `node check-flow.mjs` | Passed: 18 actions using the same action constructors as UI drags; three installs, three power actions, wrong phone-cord attempt, two Ethernet links and reception test. Six checks met, `canFinish === true`, Theo working. Switching the switch off clears completion and working staff; prior test becomes stale. |
| `node check-room.mjs` | Passed: actual r149 geometry, camera projection, raycast and pointer handlers produce the correct first and second Ethernet socket IDs and an engine cable. Renderer stubbed. |
| `npm test` from `dist/3d/` | Parent npm script ran: 334 tests passed, zero failures/skips, 24.59 seconds. No new test directory registered. |
| Course-root HTTP serving | Python server at port 8768, serving `../../..` (dssl). GET/HEAD of `/connect-the-clinic/dist/3d/front-desk.html` returned HTTP 200. |
| Supplied walkthrough | Not run: `../../../3d-front-desk/engine-walkthrough.mjs` does not exist at the supplied relative path. Engine source, shared constructors and flow assertions used instead. |
| Headless browser | **Browser not tested.** Cached Playwright browser executable missing. Installed Chrome aborted with SIGABRT when launched headlessly, including through the available Node runtime. No successful page load in a browser; no page-console observations. No software installed. |
| Native browser fallback | Not tested. Browser access host unavailable; native Chrome inspection detected concurrent user activity and was stopped. No game-page observation or screenshot claimed. |
| Triangle count / draw calls (`renderer.info`) | Not measured. Live counters are written to `#canvas-host` data attributes after actual renders: `data-triangles`, `data-draw-calls`. Pixel ratio capped at 1.5; static furnishings batched by material; no shadow maps; on-demand frames except cable drag / test animation. These choices are not measured performance evidence. |
| 1366×768, 1024×768, reduced motion, keyboard cold run, WebGL fallback, school Chromebook | Not tested in a browser/device. HTML alternatives and responsive rules implemented; visual and operational review still required. |
| `check_package.py`, `check_links.py` | Not run: this ticket is a standalone game prototype, not a unit package. |

## Implemented scope

Warm furnished cutaway reception/closet, original low-poly people and devices, device installation from engine descriptions, port picking and device-body snapping, sagging cable preview and installed cables, power-source drags, engine mistakes from all five cable types, model-derived power/link lights, service testing with route packet and failure stop, engine mentor/staff text, synthetic schedule visible only when Theo is working, checklist/completion, device inspector, unplug/power-off, restart and keyboard/non-drag HTML route. Reduced motion skips or stops packets. No saved data or live-save access.

One focused source-review correction shortened the test animation, oriented each cable segment to the recorded path, and stopped current packets when reduced motion is enabled. Subsequent syntax, room and flow checks passed. No shared engine files changed.

## Remaining acceptance / integration

Open `front-desk.html` using README instructions. Inspect the room at both requested sizes. Cold-run the full visit with pointer drags and keyboard controls, including wrong cable, canceled drag, laptop replacement, unplug and retest. Check modal focus return and screen-reader usability. Record console errors, screenshots, renderer counters and actual device performance. The five-minute teacher play review, independent review and school-device acceptance remain with the lead. Do not wire into the live entry or publish as part of this ticket.

Baseline: read-only shared apprenticeship engine in this checkout; npm package `0.17.0-review`. Role brief: job 04 interface plus the supplied 3D front-desk ticket. Applied `ds-3d-scene`, `learning-simulation-interface` and bounded-worker guidance from `delegate`. Connected-unit skill file was absent in `.agents/skills`; its canonical standard `teaching-studio-standards/CONNECTED_UNIT_CONTRACT.md` was read. This explicit prototype ticket does not create a unit package. Model effort/usage and school readiness are not independently confirmed.

## Ticket 2 — graphics and feel pass (17 December 2026)

Status: **partial — implemented; browser acceptance pending**. Changes are confined to this 3D prototype. Shared apprentice engine, actions, completion rules and mentor dialogue are unchanged.

### Implemented

- ACES filmic tone mapping, exposure 1.05, hemisphere .65 and warm directional .7; terracotta floor, sage walls, dark wood desk, teal reception front and rug.
- Original radial-gradient contact-shadow planes beneath furniture, characters, plant and installed devices; no shadow maps or external assets.
- Camera fits the room's projected bounding box to 90% of the canvas on resize, respecting aspect ratio and the existing view controls.
- Rounded original Theo and Mags with separate moving arms, eyes, hair, shoes and Mags' orange stripe/tool belt. Theo sits at the left side of a monitor turned toward him, leaving the screen visible to the camera. Gentle idle bob/head turns pause when hidden and stop for reduced motion. A transition to model-derived working staff starts a 1.5-second cheer.
- Monitor CanvasTexture shows a grey rotating clock while waiting and a fictional bookings list only when `view.staff.reception === 'working'`: Today; 9:00 Ari P.; 9:20 Jo K.; 9:40 Sam L. The accessible HTML staff/result remains authoritative and available.
- Orange, white-outlined envelope sprite and fading trail follow the model's recorded test route; pass travels out and back over 2.5 seconds. Fail reaches the last recorded point, then shows a red burst and “✕ no link” for two seconds. Reduced motion skips it.
- Enlarged switch case; existing per-port off/amber/green logic retained. Free Ethernet ports pulse during Ethernet drag. Wall faceplates have two visible socket receptacles; powered devices have thicker black cords.
- Empty spots have pulsing teal edge outlines and pointer-transparent HTML “+ role” labels projected each rendered frame. Existing canvas installation and keyboard chooser paths remain available.
- Device hover adds a soft shell glow and grab cursor; the existing HTML hover name remains available. The bookings screen now participates in raycast picking.
- Right panel has explicit internal scrolling, stable scrollbar space and no minimum-height overflow. Motion preference checkbox also controls character, clock and install/port animation.

### Checks actually run

- `node --check` on **all six** JavaScript/module files, including vendored Three: **pass**.
- `node check-flow.mjs`: **pass** — 18 shared UI actions, wrong phone cable rejected, all six checks met, completion and working Theo; power-off makes the prior result stale and removes completion/working staff.
- `node check-room.mjs`: **pass** — real Three geometry and raycasting with a stub WebGL renderer. Ethernet drag dispatches both endpoints; projected room bounds fit within 90% at canvas widths 1056 and 744 (1366 and 1024 outer widths with the respective 310/280-pixel panels); monitor turns toward Theo; failed packet persists then cleans up; reduced packet motion skips sprites; exactly three current install labels project to finite coordinates.
- `npm test` from `dist/3d`: **334 passed, 0 failed**, about 30.2 seconds; npm used the existing parent package. No new test directories or dependencies.
- Browser attempt through available computer-use tool: **blocked**, “The browser access host is unavailable.” No browser screenshot, console, visual quality, animation smoothness, actual layout or completed browser walkthrough was observed.
- Rendered `#canvas-host` triangles and draw calls: **not measured**. Renderer stub values are not performance evidence. The lead must measure empty/installed rooms and active packet/drag states against <60k triangles / <150 draw calls in the real browser.
- Package/link validators: **not run / not applicable** — this ticket changes the existing game prototype, not a unit package or recording script.

The first room-check run failed because the renderer fixture lacked `domElement.style`; one focused fixture repair passed. The newly added label test then exposed that the DOM stub retained removed nodes; its focused repair marks removed nodes and counts only current labels. Final checks above passed. These were test-fixture limitations, not observed browser defects.

### Lead integration / remaining acceptance

Serve using the existing README instructions; open `front-desk.html` over HTTP. Play the existing install/power/drag/wrong-cable/fail/hint/repair/pass/completion route at **1366×768 and 1024×768**. Inspect Theo/screen sightlines, actual fit and label overlap, packet visibility, socket visibility, panel scrolling and mentor buttons. Exercise screen click, hover and keyboard controls; toggle reduced motion and change tabs. Inspect actual console and data attributes during packet and drag states. No publication, live-entry integration or school-readiness claim is included.

Provenance: all new geometry, radial shadow, screen and envelope textures are original procedural code in `room.js`, with no downloaded art. Existing Three.js r149 vendor file is unchanged. Official curriculum alignment remains **ALIGNMENT PENDING**.

## Ticket 3 — close-up controls (17 December 2026)

**Status: partial.** Scope: local `dist/3d` prototype only. No apprentice engine, release entry, dependencies, provider settings or publication changed.

Implemented original procedural back-panel detail meshes with separate raycast ports, modeled LEDs and plugged cable tails; orange/grey tester with three clickable hardware buttons; recognizable procedural cable rack ends with pointer drag/selection; insertion and rejection feedback driven by the engine result, optional synthesized click; 600 ms camera flight (instant with reduced motion); HTML close-up controls with return/Escape, focus handling and keyboard port actions; floating install buttons; engine-driven two-end drop workflow; unplug actions; tester pass/fail/stale route text and optional typing; read-only switch port status; inspected address/mask snapshots and allowedActions-guarded address form. `closeup-view.js` is the reusable render-from-view/action adapter. All displayed test results remain engine-owned. Idle scene rendering now stops until interaction/packet/camera work requests a frame.

Observed checks:

- `find . -name '*.js' -exec node --check {} \;`, plus `node --check check-room.mjs` and `node --check check-flow.mjs`: pass (including unchanged Three vendor file).
- `node check-flow.mjs`: pass, 19 shared actions. Close-up drop constructors reject a phone cord through the real engine, preserve the pending first Ethernet end across the second drop, create the service route, and render pass/fail/stale route text. Locked settings yield no dispatch action. The form action guard is additionally exercised through the actual controller onsubmit handler in a minimal DOM fixture by check-room. This is not browser input evidence.
- `node check-room.mjs`: pass. Prior room drag/framing/packet checks retained. Projected label is a BUTTON and invokes installation callback. Real Three close-up port geometry is raycast from a synthetic drop and produces `PHONE_CORD_IN_RJ45`. The actual controller form handler dispatches no action while locked (minimal DOM fixture). Geometry-only traversal also measured room 5,530 triangles / 109 visible mesh submissions, desk 6,288 / 89, switch 6,276 / 88, tester 4,840 / 72. WebGL renderer is stubbed; these are geometry bounds, not actual renderer.info draw calls, visual quality or GPU performance evidence.
- `npm test` from this directory: 334 passed, 0 failed, 35.5 seconds. Existing parent suite and enumerated directories unchanged.
- Local HTTP entry: HTTP 200 at `http://localhost:8768/connect-the-clinic/dist/3d/front-desk.html`.
- Actual browser attempt: blocked, computer-use returned “The browser access host is unavailable.” No screenshots, browser console, rendered budgets, observed focus/reflow, or browser gameplay claims.
- Package and link validators: not run; this is an existing game code ticket, not a unit package. No narration/recording script or outcome codes introduced (ALIGNMENT PENDING retained).

One focused repair after the new flow check failed: its phone-mistake assertion had been placed after RUN_TEST replaced lastResult. The assertion now occurs immediately after the phone drop; rerun passed. No engine rule was changed to satisfy the check.

Remaining acceptance gaps for the lead:

- Modeled rack plugs, insertion/rejection feedback and synthesized click are implemented but their visual fit, drag feel and audio have not been observed in a browser.
- Close-up is a separate procedural detail representation at the device location. It does not yet turn around the exact room mesh. Bookings/settings use a readable side panel rather than a monitor-aligned OS screen; bookings clock is a static glyph. Switch front shares the detail representation. The tester Route view retains the HTML tester in a corner, not its 3D shell.
- Link LEDs derive off/amber/green from the engine topology/power, but activity LEDs do not animate traffic. Server exposes Ethernet, power and USB; desk also exposes display/audio practice sockets.
- Browser verification must cover single-click versus double-click timing, keyboard focus restoration after UI re-render, Esc from every focus location, drag/drop coordinates, no-dispatch locked form, settings input drafts when enabled in a later visit, 1366/1024 viewport and 200% zoom, reduced camera motion, packet replay, stale test display, and actual <60k triangles / <150 draw calls in each view. Locked form dispatch is checked through its actual controller event handler in a minimal DOM fixture; browser event flow/typing timer remain untested.
- Integration: future technician calls the controller’s `open(deviceId)`; engine remains the sole state authority. No live entry integration or school-readiness assertion.

Contract inputs: read the root AGENTS.md/GLOSSARY.md/STATUS.md, project teacher handoff, worker contract and job 04 interface brief. Applied local learning-simulation-interface and delegate skills within the worker boundary; no workers spawned. `TICKET.md` and the root connected-unit-contract skill file were not present at the checked locations; the supplied Ticket 3 contract controls the task. No new instructional package or narration was authored.

## Ticket 3b · Equipment close-ups · 17 December 2026

The local Visit 1 prototype is the scope. The existing apprentice engine, live entry, course files, vendor build and test registration are unchanged. Worktree baseline was `c4b8ab3` on `clinic-module-3`. The lead owns integration and release.

### What to check

| Action | Visible result | Equivalent control |
| --- | --- | --- |
| Double-click the installed case | The actual case fills the work area. The desktop and server face backwards, the switch faces forwards. | Devices & connections → Close-up |
| Drag a rack plug | The model follows the pointer. A matching opening glows. The engine receives the chosen socket even for a mismatch. | Keyboard controls → cable → socket |
| Try a phone lead in Ethernet | The rejected plug shakes and returns. Mags shows the engine message. | Choose Telephone and the Ethernet socket |
| Connect one Ethernet end | A lead trails out of the face. Go to the switch takes the same pending end to the front panel. | Select the second socket or Put back |
| Check a connected port | Its lead and link lights are visible. The switch strip names the peer. | Unplug by port in the disclosure |
| Select Screen or Settings | Bookings use the monitor texture. HTML fields and the inspection snapshot use the projected screen bounds. | Tab to the view and Run inspection |
| Open Service tester | The room stays behind the handheld. The LCD and three key legends project onto the recessed face and physical keys. | Keyboard controls → Test bookings, Route or Clear |
| Return | The close-up clears and the previous room pose returns. | Back to room or Escape |

Each USB opening has its own visual key. Both map to the engine's existing practice socket. Non-network plugs can prompt teaching messages and never award network success. Geometry is illustrative. The paired lights show the derived link condition, with no independent traffic simulation. The camera uses the installed object's local bounds transformed by its actual scale and orientation. A 96 px strip and nearby rack share the canvas. Other room meshes are hidden for equipment views. The tester instead uses camera-relative geometry and a translucent shade.

### Observed automated results

- **Pass** — Node v24.15.0, `node --check` for all ten JS and MJS files including vendored Three r149 and the browser probe. `git diff --check` passed.
- **Pass** — `node check-flow.mjs` replayed 19 shared actions. The phone mistake, failed and passing routes, six met checks, working reception, and stale result after switching off power were observed. The address guard blocked changes in Visit 1.
- **Pass** — `node check-room.mjs` used the actual Three scene and raycaster with a stub renderer. It checked room framing and drag, projected install buttons, packet cleanup, the phone mistake, rack motion at the pointer, matching highlights, power and two-end Ethernet drops, completion, disclosure state, and the locked form handler. It checked all three tester keys and compared the actual camera world and projection matrices before and during the handheld view and after exit. A non-reduced 600 ms flight settled and stopped scheduling frames.
- **Pass** — 25 rays per inspected face reached the actual installed case or screen without an opaque room mesh in front. Nine more rays per free RJ45 checked the opening against the close-up geometry, including adjacent cords. The test also checked screen direction, rack and label bounds, and the eight-port switch.
- **Pass** — `npm test` from `dist/3d` ran the existing parent suite. The final run passed 334 tests with zero failures, skips or cancellations.

| Canvas | Desktop centre and height | Switch centre and height | Server centre and height | Monitor centre and height |
| --- | --- | --- | --- | --- |
| 1056 × 563 | (50%, 41.5%), 61% | (50%, 41.5%), 61% | (50%, 41.5%), 61% | (50%, 41.5%), 58.5% |
| 744 × 563 | (50%, 41.5%), 61% | (58.4%, 41.5%), 51.3% | (58.5%, 41.5%), 52.2% | (50%, 41.5%), 58.5% |

The percentages above are geometric projections with the origin at the canvas's top left. The thresholds are within 10% of centre on each axis and at least 50% height.

### Browser measurements

I served the course tree over loopback HTTP and opened the real local entry and `check-browser.html` in native Google Chrome on macOS. A separate headless Chrome process exited with SIGABRT before launch. The native browser check uses a fresh copy of `front-desk.html` in a sized frame. It activates the three chooser buttons, chooses the desktop, four-port switch and server, powers them, connects two Ethernet cables, tests bookings and checks for the completion card before measuring. The preview scales to fit its window. The device pixel ratio reported by Chrome was 2, with the game renderer capped at 1.5.

| Settled close-up, powered and connected | Triangles | Draw calls |
| --- | ---: | ---: |
| Desk back | 10,190 | 13 |
| Four-port switch front | 13,462 | 15 |
| Server back | 14,482 | 13 |
| Bookings screen | 42 | 3 |
| Settings | 42 | 3 |
| Tester with room behind | 9,592 | 119 |

These are observed `renderer.info.render` values from the 1366 × 768 game frame with reduced motion. The case and screen views include the background pass. The static eight-port switch was checked separately in Node at 13,244 triangles and 8 visible mesh submissions with empty ports. That count excludes WebGL background work. None of these measurements establishes frame rate.

The first browser view exposed washed-out equipment and a power cord crossing the switch's last socket. One focused visibility repair converted detail vertex colours to linear space for the existing r149 legacy colour settings, adjusted the light and routed switch power out to the right before it drops. The free-port ray check covers this obstruction. The engine did not change.

### Verification boundary and handoff

- **Observed before the focused repair** — Chrome displayed the live clinic, projected install buttons, the rack beside the desktop, the switch with numbered ports, two Ethernet cables, switch status, the dimmed room and the tester with a complete passing route. Its six-view report supplied the WebGL table above. The local HTTP log included an unrelated missing `/favicon.ico`. Browser console output was not captured.
- **Observed after the repair** — syntax, flow, geometry, occlusion, and the parent regression suite passed again. The final browser pass is incomplete. Chrome's local check window stopped repainting and native controls timed out. Safari reached the completed job and responded to the switch control, but the canvas remained blank during observation and the measurement page stayed at “Loading the local game…”. The cause is unresolved. The final palette, final visual cable routing, post-repair WebGL counters and 1024 × 768 browser layout need a fresh visible-window check. The Node figures are not substituted for those missing measurements.
- **Not tested** — physical Chromebook, 200% zoom, console, browser drag timing, audio, a complete keyboard-only browser walkthrough, and independent recognition or classroom review. No screenshot files were written. Package and link validators were not run because this ticket modifies an existing game only. No narration or outcome codes were added.
- **Lead integration** — serve the existing course root as described in README. Open `dist/3d/check-browser.html` and confirm that both size presets settle. Then use `dist/3d/front-desk.html` with normal motion for a wrong phone drop, a two-end connection, Route, and Escape. The measurement page is a local QA aid only. The future Use key can continue calling `open(deviceId)`. No engine contract changes, deployment or registration are needed.
- **Scope references** — the studio AGENTS, GLOSSARY, WEEKEND_ROUTINE, CONNECTED_UNIT_CONTRACT, PRIVACY_AND_STUDENT_DATA, IB_DIGITAL_SOCIETY_VISUAL_TEACHING_STANDARD, OPERATION_7_PRESENTATIONS_REFERENCE and the shared 3D_BOOK_STANDARD informed the applicable accessibility and visual checks. The game's r149 contract supplies the actual runtime and budgets. Read the shared connected-unit-contract skill, interface job 04, worker contract, teacher handoff, local delegate, learning-simulation-interface and ds-3d-scene guidance. This is a bounded game change, with no unit package, presentation or release.
