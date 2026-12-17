# Opening Shift · 3D front desk

A playable Visit 1 slice of the existing Lantern Line apprenticeship. The shared engine owns devices, power, cables, mistakes, tests, staff responses and completion. All geometry is original and generated in `room.js` and `equipment.js`; only the supplied Three.js r149 is used. No installs or build step.

From this directory, serve the course repository root:

```sh
python3 -m http.server 8768 --directory ../../..
```

Open **http://localhost:8768/connect-the-clinic/dist/3d/front-desk.html**. Do not open with `file://`.

## Controls

- Click a mint installation spot or its floating **+** button; choose a device. Floating buttons also accept keyboard focus.
- Double-click a device or use **Close-up** in its card / keyboard controls. **Back to room** or Escape returns.
- Drag a plug from the rack to a 3D socket, or select the plug and click a socket. The desktop and server show their backs. The switch shows its numbered front ports. A glow hints at a matching opening. Mags reports rejected drops. Use **Go to the switch** after the first Ethernet end, then choose an empty port. **Unplug** releases a cable or removes power.
- Open **Keyboard controls** in the bottom strip for plug, socket, unplug and tester buttons. Tab to a choice and press Space or Enter. **Put back** cancels the current cable.
- **Service tester** opens the handheld tester. **Test bookings** records a real engine test; **Route** replays its packet in the room with the screen in a corner; **Clear** clears only the display. Changed networks mark old tests out of date.
- On the desk computer, choose **Screen** to see bookings and **Settings** to inspect the connection. **Run inspection** shows the last recorded details. Address and mask are locked in Visit 1. The read-only switch status list shows the other end of each cable and its link state.
- Press a device’s RJ45 port, drag to another device’s free port, release. A drag from the device body uses its first free Ethernet port.
- Drag from the wall socket or closet power strip to a device. Or select **Power cord** and click a device.
- Choose any cable in the tool bag and click sockets to try it. Ethernet takes two ends. **Put cable back** or Escape cancels.
- Click a device for its sockets, inspection, device choices, unplugging and power off.
- Theo’s screen with no cable held tests bookings directly. Read Mags and the result.
- Use the view buttons for a limited turn or zoom; **Reset view** restores framing.
- For the whole visit without dragging, expand **Devices & connections · keyboard controls**. Install each device, use **Power**, choose **Ethernet**, then activate one socket on each end. Alternatively use **Connect to…**. Repeat for the service host and switch. Run **Test bookings from the desk**.
- **Controls & comfort → Skip packet animation** respects and can override the system motion preference.

A straightforward route: desktop at reception, four-port switch, server; power all three; cable desktop → switch and server → a different switch port; test bookings. Try the telephone cord on an Ethernet port to hear why it cannot work. Asking Mags is free.

## Checks and limits

Run `node check-flow.mjs`, `node check-room.mjs`, and `node --check` on each local JavaScript file. The room check uses actual Three geometry and raycasting with a **stub renderer**. It is not a browser or performance test. Run the existing regression using `npm test` (npm finds the parent package).

See `QA.md` for observed results. The lead owns the five-minute play review. No save, later visit, live-game entry integration, publishing, or automatic grade is included. Reload starts fresh. No storage keys are read or written. The model simplifies powering a device to one power-inlet action; the displayed black cord represents that powered state. Official curriculum mapping: **ALIGNMENT PENDING**.

## Close-up integration

Call `createCloseups(...).open(deviceId)` from a future Use key or `open('tester')` for the handheld. Keep the room’s projection callback connected to the controller. The camera uses the installed case or monitor bounds. Case views isolate that equipment against a dark background. The handheld sits in front of the unchanged room camera. The two USB openings share the engine’s practice socket ID. The link lights represent power and cable state, and do not certify service.

For a repeatable local GPU check, open [check-browser.html](./check-browser.html) on the same HTTP server. It uses a fresh game frame, operates the existing controls to complete the network, selects reduced motion, and reports triangles and draw calls for each view. Switch between 1366 × 768 and 1024 × 768 or select one view. The preview scales to the browser window while the game keeps the chosen layout size. Reload the check page to start over.
