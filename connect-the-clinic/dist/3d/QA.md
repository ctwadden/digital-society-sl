# Ticket 5 · Clinic art direction · 17 December 2026

**Partial.** The art and rendering changes are in the local prototype. The original room was captured in Brave. The updated WebGL frame, browser performance and classroom review are still open. Baseline was `ffa6acd` on `clinic-module-3`. The engine, action IDs, shared apprenticeship files, vendor build and live entry are unchanged.

## Art choice

I chose [concept B](art/concept-b.webp) for its ink edges, warm faces and large blocks of teal and orange. Those details match the friendly shapes in the apprenticeship’s [mailroom](../apprentice/img/picture-it/net-switch.webp) and [filing desk](../apprentice/img/picture-it/devices-server.webp) illustrations. The honey floor in reception and the seafoam vinyl in the closet also help a player see where the cable needs to go. [Concept A](art/concept-a.webp) has appealing soft edges, but its continuous wood floor gives less help with that distinction. The playable room uses B’s harbour window, dark teal trim and bright work jacket alongside rounded furniture. Only installed equipment gets live lights or user cables.

## What changed

- `clinic.js` builds the cutaway, the window and six patches of sunlight, the waiting bench, cooler, coat stand, plants, desk items, light fittings, rack, cable tray, passive patch panel and labelled storage. Three chairs, the ceiling fixtures, patch sockets, tray ties, cartons, light patches and fixed contact shadows use instances. Rigid paint is batched. The static patch panel has no interactive ports or link lamps.
- `finishes.js` builds the shared rounded shells, local texture cache, lamp halos, marine backdrop and warm 128 × 64 procedural environment filtered with PMREM on supported WebGL contexts. The scene uses sRGB output, ACES tone mapping, hemisphere fill, one window key and no shadow maps. The inspection light remains local to the close-up. Vertex colours darken the wall bases and floor under furniture. Missing maps keep solid finishes, a simple smile or a hidden optional badge.
- `room.js`, `equipment.js` and `people.js` apply the surfaces. The three face prints follow curved head geometry. Walking, head orientation during movement, the carried plug, staff response and reduced motion use the existing joints and controller. A slightly more oblique starting angle shows the depth of the room. `walking.js` reserves the new furniture strip behind Theo.
- [Art manifest](art/manifest.json) records exact built-in imagegen prompts, placement, alt text, dimensions, alpha and bytes. There are two concept studies and 20 runtime WebPs, including separate four- and eight-port prints. The chosen port count and active LEDs come from the existing view. The sign and printed numbers duplicate information in HTML. The screen, keyboard, simple fallback smile, stock labels, shadows, glow and environment are generated locally in code. No runtime image service or additional library is required.

| Action | What the player should see | Alternative control |
| --- | --- | --- |
| Install a switch | The installed case shows its own four or eight numbered openings. Empty spots have no device print. | Devices & connections → Install |
| Power the desk | The screen brightens. The waiting clock remains until the model reports working reception. | Power in the device panel |
| Connect Ethernet | A powered local port with a connected, unpowered peer shows amber. With both ends powered it shows green. The tester is still required to confirm service. | Choose Ethernet and activate both sockets |
| Inspect or test | Physical sockets and keys remain pickable. The LCD and route text follow the existing results. | Close-up → Keyboard controls, or T |
| Walk past the waiting area | The back aisle stays open and both walkers avoid the furniture. | All equipment work can be completed from the panel |

## Observed checks

- **Pass** · Node v24.15.0 checked all 15 JS and MJS files with `node --check`, including vendored Three r149. `git diff --check` passed. `npm test` from this folder passed 334 of 334 with zero skips, cancellations or failures.
- **Pass** · `node check-flow.mjs` completed the 19-action route, including the rejected phone cord, all six checks, working bookings and a stale result after power removal.
- **Pass** · `node check-room.mjs` exercised real geometry and raycasts with a stub renderer. Both canvas sizes passed framing, opening clearances, port drops, tester controls, motion, pending cable, 147 destination pairs and panel completion. The check now counts instances and sprites and checks the new obstacles and aisle. It does not render WebGL.
- **Pass** · Pillow decoded every WebP. All four transparent prints had alpha ranging from 0 to 255. No image exceeded 1024 pixels. The HTTP server returned identical bytes for all 23 images. Runtime images total **299,796 bytes**. The entire art directory, including concepts, manifest and baseline capture, is **615,527 bytes**.
- **Pass within the fixture** · A separate in-memory Node run used the same Three scene with WebPs decoded by `dwebp` in a texture-loader fixture. It replaced the switch, powered it, reconnected both ends and passed the test. A second run simulated failed wood and Mags requests, observed two failed loads and zero outstanding requests, verified the fallback face and completed the visit. A temporary CPU projection of the meshes and map coordinates helped check placement. One focused adjustment moved the fixture clear of the sign, narrowed the bevel on long pieces, and batched the contact shadows and box labels. The projection was not used as a browser screenshot.

| Powered and connected fixture | Triangles | Visible submissions |
| --- | ---: | ---: |
| Room with four ports | 39,730 | 105 |
| Tester over four-port room | 42,838 | 111 |
| Room with eight ports | 39,874 | 117 |
| Tester over eight-port room | 42,982 | 123 |
| Eight-port room with packet | 39,884 | 122 |

These are counts from scene traversal after the adjustment. They exclude the renderer’s background pass and cannot establish GPU cost, frame rate or first-render time.

## Browser evidence and handoff

**Before only.** Opened the existing `dist/opening-shift.html` and the prototype via loopback HTTP in Brave on macOS. The existing check page completed the panel route with reduced motion at 1366 × 768 and reported DPR 2. Its settled baseline room measured 10,610 triangles and 101 calls on `#canvas-host`. [Before](art/before.webp) is the game canvas at 1024 × 546, without DOM overlays.

**After not captured.** Headless Chrome exited with SIGABRT during macOS application registration. After baseline capture, native Brave and Safari returned `cgWindowNotFound` and Chrome timed out. The separate browser host was unavailable. Updated WebGL counters, the under-three-second first render, console, actual lighting, pointer feel and missing-asset behaviour in a browser remain unverified. No physical Chromebook, screen reader, touchscreen, 200% zoom or independent classroom test was run.

**Lead integration.** Keep the two new modules and the runtime WebPs beside the existing prototype as laid out here. Serve the course root as in [README](README.md) and open [the browser check](check-browser.html). Run both sizes and confirm the completion card, zero missing textures, under 60,000 triangles, under 150 calls and first render under 3,000 ms on a mid-range laptop. The probe now waits for pending textures and reports navigation-to-first-render and first textured frame from `#canvas-host`. Capture the settled Room canvas at 1366 × 768 with the default camera for `art/after.webp` and add the capture to the manifest. Use [the playable entry](front-desk.html) for the walk, drag, tester and keyboard review. No deployment, storage migration or test registration is needed.

Scope references included the studio glossary, Weekend Routine, connected-unit and privacy standards, IB Digital Society visual teaching and Operation 7 references, game handoff, worker contract and job 05. Used the shared connected-unit guidance, learning-simulation-interface, ds-3d-scene and imagegen. This is a game-art ticket. No lesson package, narration or new outcomes were produced. Package and link validators were not run. **ALIGNMENT PENDING**.

---

# Ticket 4 · Walking technician · 17 December 2026

**Builder handoff for the lead.** Tested the local Visit 1 prototype on the `clinic-module-3` worktree at base `41cbfc7`. This section covers the walking build. Earlier reports below describe their own versions. No changes to the shared engine, vendor file, live entry, storage, curriculum mappings or publishing.

## Interaction checks

| Action | Expected response | Observed evidence |
| --- | --- | --- |
| Choose a look and start | Optional selection, **You** at the entrance, hint disappears on movement | Brave showed all three presets and Skip. Bun followed by W moved to the desk, removed the hint and exposed **E · Install desk computer**. |
| Cross the clinic | Stay clear of the desk, walls, shelf and people, pass through the opening, keep both rooms visible | Both simulated canvas sizes crossed with per-frame floor and separation checks. Brave showed the two walkers at the rack and the desk still visible. |
| Click from a distance | Wait for arrival before using the target. A new destination cancels the old action. | Projected desk and switch labels opened the right choosers after walking in Brave. Movement cancelled a switch trip. Node also raycast a distant installed device, checked the delayed callback and cancelled it with a floor tap. |
| Use a nearby target | E or Space triggers the marked action. Other visible prompts can be activated separately. | Space opened the desk chooser. E opened the desk and switch close-ups in Brave. The room fixture also exercised both shelf prompts, both characters and the tester shortcut. |
| Ask for advice | Show the current mentor or staff response without changing network success | In Brave, E near Mags opened her choices. Cable guide produced the RJ45 / RJ11 explanation. Theo’s talk callback was exercised in Node. |
| Carry a lead | Show the chosen plug, first end, floor trail and second connection in sequence | In Brave at 1024 × 768 a telephone plug produced the real mistake message. The first Ethernet end stayed connected while walking to the rack and installing the switch. E and Ethernet 1 finished it. The switch listed the desktop with link down while unpowered. |
| Test away from the desk | The tester identifies the desk computer as the source | T in the closet opened the handheld with “Tests run from the desk computer.” Escape returned to the room. |
| Use the panel only | All six checks pass with the apprentice still at the entrance | Node activated the generated controls and asserted the position across the full visit. The Brave probe activated the panel controls and reached the completed job with the movement hint still present. |

## Automated checks

- **Passed** on Node v24.15.0. `node --check` ran on 13 files including the two MJS checks, the browser probe and supplied Three.js. `git diff --check` passed.
- **Passed** `node check-flow.mjs`. The 19 shared actions covered a telephone mistake, failed and passing test routes, six met checks, working reception and stale results after power removal.
- **Passed** `node check-room.mjs`. Real r149 geometry, raycasts and controller callbacks ran with a stub renderer. The 1056 × 563 and 744 × 563 canvas fixtures correspond to the two requested desktop layouts. The check retains the previous drag, close-up framing, occlusion, tester, packet, settings and motion checks. It also checks camera-relative keys, arrival, cancellation, loose-lead endpoints, a second PLUG, direct panel completion and the frame queue settling.
- **Passed** `npm test` from `dist/3d`. The parent suite passed 334 of 334 with no failures, skips or cancellations.

## One movement repair and remaining precision limit

The initial destination sweep found six short stops in 147 pairwise runs. On a reversal from Theo toward the desk or entrance, Mags could be pushed into the planter corner. The focused repair looks ahead along the approaching route so she can round the corner first, then allows small lateral steps along an edge. The permanent test now passes all 49 pairs at each of 16, 33 and 75 ms per frame.

A separate deterministic walk used seed 71, multiplied by 16807 modulo 2147483647 for each coordinate. Of 250 samples across x = −4.7 to 4.7 and z = −3.13 to 3.17, 151 lay on walkable floor. At 32 ms per frame, 146 ended within 2.5 cm of the requested point. Five stopped 0.078 to 0.492 m short. In each case Mags occupied the requested point within the 0.65 m separation limit near a wall or corner. No sampled frame crossed the collision bounds. The next floor command remained usable. Choose a nearby clear spot or use a panel action. The lead can consider reserving the destination before the mentor moves in a future pass. No second repair was attempted.

## Browser and render budget

Served the course tree on loopback HTTP and opened `front-desk.html`, `check-browser.html` and the unchanged `dist/opening-shift.html` in Brave on macOS. The live entry showed the apprenticeship and Today’s work. The check page used a fresh game in a sized frame with reduced motion. Both sizes displayed the same settled `renderer.info.render` counts at reported DPR 2, with the game’s pixel ratio capped at 1.5. The normal-motion checks used a separate direct game tab.

| Powered, connected view | 1366 × 768 triangles / calls | 1024 × 768 triangles / calls |
| --- | ---: | ---: |
| Room | 10,610 / 101 | 10,610 / 101 |
| Desktop back | 10,190 / 13 | 10,190 / 13 |
| Four-port switch | 13,462 / 15 | 13,462 / 15 |
| Server back | 14,482 / 13 | 14,482 / 13 |
| Bookings | 42 / 3 | 42 / 3 |
| Settings | 42 / 3 | 42 / 3 |
| Handheld tester | 13,716 / 106 | 13,716 / 106 |

All measured views were below 60,000 triangles and 150 draws. The separate eight-port room sample with a loose lead counted 11,090 triangles and 108 visible meshes in Node. That is a geometry estimate. No moving-frame WebGL peak or frame rate was measured. A headless Chrome launch exited with SIGABRT. Native Chrome and Safari access timed out before the successful Brave run. Browser console logs were not captured.

**Not run** on a physical Chromebook, touchscreen or screen reader. The full panel sequence used programmatic button activation. A full Tab-only browser visit and 200% zoom remain untested. Screenshots were inspected during the local run and no screenshot files were saved. This is a game ticket with no lesson package or narration. Package and link validators were not run.

## Integration notes

Serve the existing course root as in [README.md](./README.md). Keep the three new modules beside `room.js`. The scene uses metres and stable role, device and port IDs. Mags and the apprentice have procedural joint meshes in `people.js`. The apprentice has three in-memory skin and hair variants, a teal jacket with orange trim, a bag and the shared 3D rack plug. The figures are about two scene metres tall. The DOM panel remains the WebGL fallback. Neither reaching an object nor opening a view awards success.

Followed the studio AGENTS, GLOSSARY, WEEKEND_ROUTINE, CONNECTED_UNIT_CONTRACT, PRIVACY_AND_STUDENT_DATA, IB_DIGITAL_SOCIETY_VISUAL_TEACHING_STANDARD, OPERATION_7_PRESENTATIONS_REFERENCE and the shared 3D_BOOK_STANDARD for applicable visual and access checks. The connected-unit skill and 3D book standard were available in the shared home checkout. The teacher handoff, worker contract, interface brief, delegate, learning-simulation-interface and ds-3d-scene guidance informed this bounded change. Three.js r149 and the game ticket govern the runtime. No provider changes, installs, registrations or release actions.

---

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
