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
