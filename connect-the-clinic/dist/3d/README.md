# Opening Shift · 3D front desk

Play Visits 1, 2 and 3 as the Lantern Line apprentice at Harbour Street Clinic. The shared engine owns equipment, power, cables, mistakes, service tests, staff responses and completion. The prototype uses the supplied Three.js r149 global and original procedural models. There is no build or install step.

## Run locally

From this directory, serve the course repository root over loopback HTTP.

```sh
python3 -m http.server 8768 --bind 127.0.0.1 --directory ../../..
```

Open [Visit 1](http://127.0.0.1:8768/connect-the-clinic/dist/3d/front-desk.html), [Visit 2](http://127.0.0.1:8768/connect-the-clinic/dist/3d/front-desk.html?visit=2) or [Visit 3](http://127.0.0.1:8768/connect-the-clinic/dist/3d/front-desk.html?visit=3). The first two completion cards also offer a button to start the next visit. ES modules require HTTP here.

## Walk the clinic

- Pick **Curls**, **Crop** or **Bun** under **Choose your look**, or press **Skip**. You can start walking immediately. The clinic and city share `lanternline.look.v1` in local storage. The order is **0 Curls, 1 Crop, 2 Bun**. A saved look skips this picker.
- Find **You** on the entrance mat. Click or tap the floor, or hold **WASD** or the **arrow keys** to walk relative to the view. Release to stop. The first movement dismisses the hint. Shift-click or double-click a destination to sprint at 5 m/s. Normal walking is 3.2 m/s.
- Use **Jump to** to stand by the desk or closet rack. Visits 2 and 3 add the access point and Ana’s current exam room. Visit 3 adds Ms. Ruiz. The move takes 150 ms or happens instantly with reduced motion. Press **E** after arrival to use the nearby station. Travel leaves the equipment, held cable and tests alone.
- Press **E** or **Space** in the room to use the highlighted prompt. Tap any nearby prompt to choose it directly. At the rack, the switch is above the service host. Stand slightly left for the switch and right for the host.
- Click a mint spot or **+** label to walk over and open its chooser. Click installed equipment to walk over and open its card, or double-click for a close-up. With a cable or inspection light selected, a single click uses that tool on arrival. Click elsewhere or start walking to cancel the queued action.
- Talk to Theo to check how bookings are going. Talk to Mags for **Ask Mags**, **Why this step?** and **Cable guide**. Mags follows you on the first two visits. On the third she waits by the reception doorway.
- Use the turn and zoom buttons to adjust the view. **Reset view** restores the default angle and zoom and follows your current position. **Restart visit** returns you to the entrance with a fresh job.
- **Controls & comfort → Reduce motion and skip packet animation** keeps walking available without bobbing. The room also respects the system reduced-motion preference.
- In **Controls & comfort**, choose **Graphics**. Auto steps down after a second of animation averaging over 22 ms per frame. Fast uses the lowest profile. Pretty restores the full profile. Sound starts only after a gesture. **Mute sounds** uses the city’s `lanternline.sound.v1` preference (`on` or `off`).
- A completed visit opens with a short recap on this browser. City arrivals also get a recap if the intro has been seen here. These flags only affect the introduction.

## Visit 1 · Restore bookings

1. Install a desktop at reception, a four-port switch and a server on the closet shelf. Try a telephone cord in an Ethernet port to see how Mags explains the mistake.
2. Power each device. Walk up to the wall socket or power strip and use its prompt to take a power cord. Click the device, or drag directly from an outlet to a device. You can also choose **Power cord** in the bag and pick **Power** on the device in the side panel. After you connect power once in this tab, use **Plug in power** on other devices.
3. Choose **Ethernet**. For a fast connection, choose a socket in the side panel, then choose a free switch port in that same list. To walk instead, use **E** at the desk. Select the Ethernet socket in the close-up. You can also drag a plug from the rack to a socket.
4. Choose **Back to room** or press **Escape**. Walk to the closet with the loose end. Use the switch prompt and choose a free numbered port. **Go to the switch** in the close-up skips the walk. Repeat from the service host to a different switch port.
5. Choose **Network changed · Retest (T)** or press **T** after a change. Otherwise **T** opens the tester. **Service tester** always opens the instrument. **Test bookings** runs from the desk computer. **Route** replays the recorded path. **Clear** clears the display. Changing the network can make the result stale. Clicking Theo’s screen with empty hands also tests bookings.

You can still drag between devices in the overview. Start at a particular RJ45 socket or use the device body for its first free Ethernet port. **Unplug** releases a cable or removes power. **Put cable back** or Escape in the room cancels a held cable.

On the desktop, **Screen** shows bookings and **Settings** shows the connection. **Run inspection** records the current details. The address and mask are locked in Visit 1. The switch lists connected peers and link states. A green link light alone cannot confirm the service works.

## Visit 2 · New computer, new rooms

1. Use the **Inspection light** on the replacement desk computer, or open its **Settings** and choose **Run inspection**.
2. Walk to the closet and press **E** at the **Network card**. Compare the details on the card with the computer’s settings. Apply an unused address and the clinic mask. Test bookings and read the route if the test fails.
3. Use the access point above the doorway. Plug in its power and connect its uplink to a free switch port. The ring shows coverage when the access point has power. A test checks the whole route.
4. Open **Ana’s tablet**, join the access point and test her workspace. Send Ana through the doorway to the other exam room and test there too. Reduced motion keeps the ring still and moves Ana immediately.

Visit 2 replays accepted practice actions from `lanternline.3d-prototype.visit2.v1` in this browser. **Restart visit** starts this job again. A damaged or conflicting save is left untouched and a warning appears. Visit 1 starts fresh on reload and stores no practice log.

## Visit 3 · You lead

1. Talk to Ms. Ruiz at reception. Use the inspection light or run a test to record what is wrong before changing any connections. Check the route and compare what you see with the equipment in the room. **Ask Mags** is free. Ask again for more help.
2. After a repair, test Ana’s tablet. Open **Access settings** on the server to choose who can use each service.
3. Open **Service tester → Access tests**. Choose a role and task, or **Check access**. The tester runs all six checks together. **Opened** and **Blocked** describe what happened. **Pass** and **Fail** tell you whether that result matched the job. Retest after changes.
4. When the repair and access checks pass, open the **Incident note** on the tester, in the side panel or by pressing **E** beside Ms. Ruiz. Write your explanation or choose to explain it aloud.

The Visit 3 practice slot is `lanternline.3d-prototype.visit3.v1`. Equipment, tests and help requests resume in this browser. The explanation and oral choice stay in the current session only. Reloading or restarting clears them. Nothing is sent to a teacher or another service.

## Complete any visit without walking or dragging

Use **Devices & connections · keyboard controls** in the side panel. Use Tab and Enter or Space to activate the controls. Install and power each device there. Choose **Ethernet** in the bag, then activate one socket on each device. Repeat for the server and switch. Choose **Test bookings from the desk**.

In Visits 2 and 3 the panel also has the network card, inspection, settings, access point, tablet, room choices and both tests. Each close-up has **Keyboard controls** for plugs, sockets, unplugging or tester buttons. In Visit 3 the side panel also opens Ms. Ruiz’s conversation, server settings, access tests and incident note. Escape returns to the room. The panel stays available if WebGL cannot start.

## Checks and handoff

Run `node check-flow.mjs`, `node check-room.mjs`, `node --check` on each JS and MJS file, and `npm test` from this directory. The room check uses real Three.js geometry and a stub renderer. For WebGL counters, open the [Visit 1 probe](./check-browser.html), [Visit 2 probe](./check-browser.html?visit=2) or [Visit 3 probe](./check-browser.html?visit=3) over the same HTTP server. Each completes a fresh visit in an isolated frame and measures the room and close-ups without accessing a practice save. Choose **1366 × 768** or **1024 × 768**. The preview scales to fit the browser while preserving the requested frame size.

Open [the pace check](./check-pace.html) in a visible browser window. It runs all three visits at both widths in isolated preview frames and then samples each graphics level in a Visit 3 room. The times use scripted controls with fixed delays. They exclude human reading and decision time. See [Ticket 10b](./TICKET-10b-clinic-pace.report.md) for the measured before and after runs.

`walking.js` owns floor movement and clearance. Keep its rectangles in sync with the furniture in `clinic.js` and `exam-wing.js`. `floor.js` controls proximity, projected prompts and queued interactions. `people.js` builds the figures and uses the rack plug from `equipment.js`. The Use key opens the existing `closeups.js` controller. All equipment actions still go through the engine.

See [historical Visit 1 QA](./QA.md) for earlier results and limits. The earlier Visit 2 and 3 reports were named `TICKET-6-visit2.report.md` and `TICKET-7-visit3.report.md`. The lead owns integration and final review. No visit reads the live game’s saves or requires an account. Power is simplified to one inlet action. Both USB openings use the existing practice socket ID. **ALIGNMENT PENDING**.
