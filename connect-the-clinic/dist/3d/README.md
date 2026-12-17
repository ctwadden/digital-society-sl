# Opening Shift · 3D front desk

A playable Visit 1 slice of the existing Lantern Line apprenticeship. The shared engine owns devices, power, cables, mistakes, tests, staff responses and completion. All geometry is original and generated in `room.js`; only the supplied Three.js r149 is used. No installs or build step.

From this directory, serve the course repository root:

```sh
python3 -m http.server 8768 --directory ../../..
```

Open **http://localhost:8768/connect-the-clinic/dist/3d/front-desk.html**. Do not open with `file://`.

## Controls

- Click a mint installation spot or its floating **+** button; choose a device. Floating buttons also accept keyboard focus.
- Double-click a device or use **Close-up** in its card / keyboard controls. **Back to room** or Escape returns.
- In **Back panel**, choose a cable in the rack, then press a port’s **Plug selected cable** button. Alternatively drag an HTML rack plug onto a port button / 3D port, or drag a modeled 3D rack plug onto a 3D port. After the first Ethernet end, use **Go to the switch** to finish the cable. **Unplug** removes an existing Ethernet cable.
- **Service tester** opens the handheld tester. **Test bookings** records a real engine test; **Route** replays its packet in the room with the screen in a corner; **Clear** clears only the display. Changed networks mark old tests out of date.
- The desk close-up includes **Bookings** and **Network settings**. **Run inspection** displays the engine snapshot. Address and mask are locked in Visit 1. The switch’s **Front / port status** is read-only.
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

See `QA.md` for observed results. Browser rendering and the five-minute play review remain necessary. There is no save, audio, later visit, live-game entry integration, publishing, or automatic grade. Reload starts fresh. No storage keys are read or written. The model simplifies powering a device to one power-inlet action; the displayed black cord represents that powered state. Official curriculum mapping: **ALIGNMENT PENDING**.

## Ticket 3 integration status

`createCloseups(...).open(deviceId)` is the entry for a future technician’s Use key; `open('tester')` opens the tester. `closeup-view.js` contains render-from-view route/status selectors and guarded action constructors. The room supplies detailed procedural port and tester geometry; the controller owns HTML controls. No engine files were changed.

This ticket is **partial** pending browser acceptance and remaining presentation work. Modeled rack plugs support pointer selection/dragging; accepted plugs slide in and rejected plugs shake/drop back; an accepted plug produces a short synthesized click when browser audio is available. The detail representation is generated at the device location rather than a turn around the exact room mesh. Bookings/settings remain a side overlay rather than a monitor-aligned OS window. Link lights show the engine state; independent activity animation is pending. Tester Route keeps its HTML display in the corner. Real rendering budgets, audio and focus/reflow need browser verification. See QA.md.
