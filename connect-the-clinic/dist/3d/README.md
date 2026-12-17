# Opening Shift · 3D front desk

Play Visit 1 as the Lantern Line apprentice at Harbour Street Clinic. The shared engine owns equipment, power, cables, mistakes, service tests, staff responses and completion. The prototype uses the supplied Three.js r149 global and original procedural models. There is no build or install step.

## Run locally

From this directory, serve the course repository root over loopback HTTP.

```sh
python3 -m http.server 8768 --bind 127.0.0.1 --directory ../../..
```

Open [the front desk](http://127.0.0.1:8768/connect-the-clinic/dist/3d/front-desk.html). ES modules require HTTP here.

## Walk the clinic

- Pick **Curls**, **Crop** or **Bun** under **Choose your look**, or press **Skip**. You can start walking immediately. The choice lasts until reload.
- Find **You** on the entrance mat. Click or tap the floor, or hold **WASD** or the **arrow keys** to walk relative to the view. Release to stop. The first movement dismisses the hint.
- Press **E** or **Space** in the room to use the highlighted prompt. Tap any nearby prompt to choose it directly. At the rack, the switch is above the service host. Stand slightly left for the switch and right for the host.
- Click a mint spot or **+** label to walk over and open its chooser. Click installed equipment to walk over and open its card, or double-click for a close-up. With a cable or inspection light selected, a single click uses that tool on arrival. Click elsewhere or start walking to cancel the queued action.
- Talk to Theo to check how bookings are going. Talk to Mags for **Ask Mags**, **Why this step?** and **Cable guide**. Mags walks with you. If she occupies a corner, pick a clear spot nearby.
- Use the turn and zoom buttons to adjust the view. **Reset view** restores the default angle and zoom and follows your current position. **Restart visit** returns you to the entrance with a fresh job.
- **Controls & comfort → Reduce motion and skip packet animation** keeps walking available without bobbing. The room also respects the system reduced-motion preference.

## Do the job

1. Install a desktop at reception, a four-port switch and a server on the closet shelf. Try a telephone cord in an Ethernet port to see how Mags explains the mistake.
2. Power each device. Walk up to the wall socket or power strip and use its prompt to take a power cord. Click the device, or drag directly from an outlet to a device. You can also choose **Power cord** in the bag.
3. Choose **Ethernet** and use **E** at the desk. Select the Ethernet socket in the close-up. You can also drag a plug from the rack to a socket.
4. Choose **Back to room** or press **Escape**. Walk to the closet with the loose end. Use the switch prompt and choose a free numbered port. **Go to the switch** in the close-up skips the walk. Repeat from the service host to a different switch port.
5. Press **T** or choose **Service tester** anywhere in the room. **Test bookings** runs from the desk computer. **Route** replays the recorded path. **Clear** clears the display. Changing the network can make the result stale. Clicking Theo’s screen with empty hands also tests bookings.

You can still drag between devices in the overview. Start at a particular RJ45 socket or use the device body for its first free Ethernet port. **Unplug** releases a cable or removes power. **Put cable back** or Escape in the room cancels a held cable.

On the desktop, **Screen** shows bookings and **Settings** shows the connection. **Run inspection** records the current details. The address and mask are locked in Visit 1. The switch lists connected peers and link states. A green link light alone cannot confirm the service works.

## Complete the visit without walking or dragging

Open **Devices & connections · keyboard controls**. Use Tab and Enter or Space to activate the controls. Install and power each device there. Choose **Ethernet** in the bag, then activate one socket on each device. Repeat for the server and switch. Choose **Test bookings from the desk**.

**Connect to…**, **Info / Inspect…** and **Close-up** also work directly from the panel. Each close-up has **Keyboard controls** for plugs, sockets, unplugging or tester buttons. Escape returns to the room. The panel stays available if WebGL cannot start.

## Checks and handoff

Run `node check-flow.mjs`, `node check-room.mjs`, `node --check` on each JS and MJS file, and `npm test` from this directory. The room check uses real Three.js geometry and a stub renderer. For WebGL counters, open [check-browser.html](./check-browser.html) over the same HTTP server. It completes a fresh visit using the panel and measures the room and six close-up views. Choose **1366 × 768** or **1024 × 768**. The preview scales to fit the browser while preserving the requested frame size.

`walking.js` owns floor movement and clearance. Keep its rectangles in sync with the furniture in `room.js`. `floor.js` controls proximity, projected prompts and queued interactions. `people.js` builds the figures and uses the rack plug from `equipment.js`. The Use key opens the existing `closeups.js` controller. All equipment actions still go through the engine.

See [QA.md](./QA.md) for measured results and limits. The lead owns integration and final review. This slice has no save, accounts, live entry integration or later visits. It reads and writes no storage keys. Power is simplified to one inlet action. Both USB openings use the existing practice socket ID. **ALIGNMENT PENDING**.
