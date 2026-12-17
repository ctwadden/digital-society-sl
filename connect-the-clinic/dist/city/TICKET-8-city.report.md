# Ticket 8 · Lantern Line city

**Complete for the assigned city files.** The lead owns the 3D completion hook and final acceptance. Tested locally on 17 December 2026 against the `clinic-module-3` worktree at `724e274`, with the neighbouring 3D work in progress. No release, external service, account or Form action.

## Built

Open [Bellwater Harbour](./index.html) over HTTP. For a local preview from `dist/city/`, serve the project with `python3 -m http.server 8768 --bind 127.0.0.1 --directory ../..` and open `http://127.0.0.1:8768/dist/city/index.html`. Use a disposable browser profile with [developer mode](./index.html?dev=1) to simulate a completed first job and see renderer counters. The simulation writes to the same local career as a real return.

- `index.html`, `city.css`, `city.js` provide the map, district list, job boards, shop, next step from Mags, payslips, debriefs, clipboard fallback and confirmed reset.
- `harbour.js` builds the six neighbourhoods, roads, piers, boats, lighthouse, garage, clinic, school, city hall, businesses and van with the supplied Three.js r149 global. The van follows the same curve as the waterfront road. Smart city covers the whole map through the seventh board.
- `work.js` holds the 19 jobs, district requirements, seven items and nine original reflection prompts. The course reference is **3.4 Networks and the internet** in the Teaching Studio outcome register. No automated marking.
- `career.js` derives money, day, stars and rank from purchases and first receipts. A failed save keeps the pending result. A corrupt career pauses saving. Draft updates preserve the previous finished answers until the new draft is finished. Reset touches only the two city keys.
- `job-result.js` is the shared handoff. `check-city.mjs` runs independently with Node. No new runtime dependencies.
- This report is in `dist/city/` because the ticket’s own directory is outside the authorized write area. No edits to `dist/3d/` or `dist/apprentice/`.

## Lead integration

In the 3D completion action for a visit launched with `from=city`, import `reportJob` and `cityReturnUrl` from `../city/job-result.js`. Only report the current learner visit once the engine confirms completion. Do not include the automatic prerequisite visits used by the 3D sandbox.

```js
reportJob({visitId, checksMet, checksTotal, cablesUsed, failedTests,
  randomChanges, observedBeforeFix, completedAt});
location.assign(cityReturnUrl());
```

Use the existing `visit.1` to `visit.3` IDs or their numbers. Supply nonnegative integer counts, a boolean observation flag and an ISO timestamp or numeric time. If storage throws, keep the student on the visit and offer a retry. The city accepts a positive total with all checks met, saves the first receipt before removing `lanternline.city.v1.pending`, and opens the payslip. Paid jobs retain the original receipt on replay. The bridge trusts the clinic’s counts. A local save is not an authentication or grading mechanism.

The lead still needs to connect and test that action in the real clinic. Job 18 opens the existing 2D entry at `../opening-shift.html`. That game controls its own hospital prerequisites, progress and earnings.

## Measurements and checks

Google Chrome on macOS, local HTTP, fresh loopback origins, synthetic results only. The test page hosted the actual city in fixed-size frames. It read `renderer.info.render` after each render with automatic reset disabled and a manual reset before rendering. The initial peak includes the static shadow pass. The canvas used an effective pixel ratio of 1.75.

| Frame | Ordinary triangles / calls | Peak triangles / calls | Result |
| --- | ---: | ---: | --- |
| 1366 × 768 | 15,411 / 11 | 26,914 / 18 | Pass |
| 1024 × 768 | 15,411 / 11 | 26,914 / 18 | Pass |
| 700 × 768 | 15,411 / 11 | 26,914 / 18 | Pass |

All three frames stayed below 40,000 triangles and 70 calls. Inspected the actual WebGL canvas renders. All six projected label rectangles stayed inside the map without overlapping each other. No horizontal document overflow. The shop scrolls vertically, including the last item at the two requested heights.

**Browser checks passed.** The local browser test exercised 19 distinct cards, all seven shop controls, refused and successful purchases, the developer return, a $360 payslip and $410 balance after buying the tester, a partially written debrief across reload, blank-field rejection, a $0 replay, synthetic returns for Jobs 2 and 3, Technician promotion, van paint, reset cancellation and confirmed reset. A second test clicked the clinic in the 3D canvas and completed a purchase with WebGL unavailable. No city script errors, unhandled rejections or console errors were reported by the monitored layout and travel runs.

**One focused repair.** Chrome suspended animation frames in the background, leaving the initial trip waiting indefinitely. A separate 2,450 ms deadline now completes the drive and cancels the outstanding frame. A repeat reached Visit 1 in 2,724 ms including navigation overhead. A controlled animation clock produced four distinct van frames. An emulated reduced-motion preference produced zero driving frames for Jobs 2, 3 and 18. All three clinic URLs landed on the expected visit headings after the neighbouring Visit 3 update. Job 18 reached the 2D entry.

**Keyboard and visual limits.** The test focused each map pin, job card and shop control in Chrome and measured a 3 px solid focus outline on the shop. Chrome’s background window did not reliably accept physical Tab input or supply a usable full-window screenshot. A complete manual keyboard traversal, clipboard permission behaviour, uninterrupted foreground animation, screen reader, school hardware and student pilot remain unverified. Headless Chrome exited before rendering, so the measurements above come from the running Chrome app.

### Node output

`node check-city.mjs`

```text
PASS · 19 job cards, seven boards, four destinations and nine debrief prompts
PASS · $150 start, short wallet refused, tester costs $100, no duplicate charge
PASS · $10 per cable, both bonus boundaries, incomplete and damaged results rejected
PASS · reportJob → payslip, commit before clearing, $410 wallet, replay $0, one star, Day 2
PASS · analyser costs $250, Jobs 2 and 3 unlock, future jobs stay previews
PASS · all three paid jobs plus completed debriefs required for Technician, no replay stars
PASS · save/load, kit, exact answers and unfinished drafts round-trip, damaged save preserved
```

`node --check` passed for each JS and MJS file. `npm test` from the city folder ran the existing package suite. The separate city check is not registered in that suite.

```text
ℹ tests 334
ℹ suites 0
ℹ pass 334
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 14954.5925
```

Package-only checks `check_package.py` and `check_links.py` were not run. This ticket is an existing game feature.

## Decisions for review

- Bellwater Harbour is an original fictional setting. Future job pay, clients where unspecified and tool assignments are previews. The cosmetic paint job costs $175. Optional purchases reserve the next required clinic tool’s price when funds would otherwise run short.
- Residential street and School and library use Technician. Downtown and Business park use Senior Technician. The whole-city capstone uses Network Lead. Only Technician is earnable until later requirements and playable jobs are defined. First completions advance the day. Practice does not advance the day or earn stars.
- The job formula uses the supplied cable count without a cap. The lead should verify how the visit counts replacements. More than ten charged cables on Job 1 without bonuses would leave less than $250 for the analyser.
- Applied the project handoff and worker contract, the supplied outline, the connected unit and privacy standards, the glossary, weekend routine, outcome register, and relevant readability, interaction and accessibility guidance from the IB Digital Society visual standard and Operation 7 reference. Used the shared 3D scene and simulation interface guidance. The separate DigitalSocietyBook standard was absent from this worktree. This build uses the clinic’s game conventions and ticket budget.

## Original art

Generated with the built-in imagegen tool, then encoded locally as WebP. Total **798,144 bytes**. The named images and the procedural models were created for this game. The source artwork contains no learner information. No external asset request is needed at runtime.

| Asset | Dimensions | Bytes | Use and fallback |
| --- | --- | ---: | --- |
| [city-concept](./art/city-concept.webp) | 1536 × 1024 | 624,624 | Art brief and illustrated WebGL fallback with native controls |
| [kit](./art/kit.webp) | 1008 × 1008 | 126,704 | Three-by-three atlas of tools, van and Mags. Names and functions remain in HTML |
| [harbour](./art/harbour.webp) | 1024 × 1024 | 46,816 | Repeating harbour water with solid teal fallback |

### Generation prompts

**City concept**

```text
Use case: stylized-concept. Asset type: original city map concept for Lantern Line, a cosy coastal networking career game. Draw a landscape 3:2 full-bleed illustration of a tiny complete walkable Canadian harbour town as a beautifully crafted low-poly miniature viewed from high overhead at three quarters, orthographic, no sky. Six distinct small lively neighbourhoods connected with curving asphalt roads on a single irregular island surrounded by clear turquoise sea with cream flecks. In front on the left a charming teal garage with yellow trim and a cream service van with a teal and orange stripe. Front middle a warm ivory clinic with a teal medical cross and terracotta roof overlooking the docks. To the right colourful wooden homes. Behind them a school with a clock, a domed town hall and a small business district, groves of pines, little trees in green and autumn orange. Red striped lighthouse and tiny sailboats on the sheltered cove at bottom right. Golden afternoon, gently glowing windows, soft cast shadows and warm ivory trim. Beautifully inked illustrated edges, gouache texture, jewel colours, tactile dimensional hand painted game art. Balanced inviting composition. Pure scene, no UI, letters, words, numbers, labels, brand marks, border or watermark.
```

**Tool and character atlas**

```text
Use case: stylized-concept. A single SQUARE game inventory texture atlas, exactly 3 columns by 3 rows of nine separate large, precise hand-painted spot illustrations, each of the nine sprites centred in its own equal invisible square, with a 15 percent margin around each icon, on uniform flat warm ivory #fffaf0. NO gridlines, frames, borders, lettering, numerals, labels or watermark. Each item isolated with a small soft contact shadow. Consistent cosy low-poly gouache picture-book style, dark blue-green ink outlines, sunny warm burnt orange, cream, jade, brass. Read LEFT TO RIGHT. Top row: a teal handheld network cable tester with a loop of orange Ethernet cable and green lights; a handheld Wi-Fi analyser with antenna and a little signal graph screen; an orange coil of fibre optic cable with two blue connectors. Middle row: a small open laptop showing coloured horizontal packet bars on screen; a teal toolbox with a golden padlock on the front; a round speedometer gauge with orange needle in a chunky teal housing. Bottom row: an open orange paint can with paintbrush; a small cream service van with orange and deep teal stripe in side view; a friendly portrait bust of Mags, a woman network engineer with warm brown skin and dark curly hair tied in a high bun, round glasses and a dark teal work jacket with orange stripe, smiling. All nine items fully visible, set at the nine centres of a perfectly regular 3x3 square sprite sheet.
```

**Harbour surface**

```text
Use case: stylized-concept. Square perfectly seamless repeating diffuse game texture for a calm turquoise coastal harbour water surface viewed directly from above. Fill the image with nothing but salt water. Subtle jewel teal to lagoon aqua low-contrast broad patches and delicate tiny broken pale mint horizontal sun glints in small scattered groups. Cosy gouache brush grain, restrained hand-painted low-poly game illustration. Quiet background texture for miniature sailboats. Flat aerial texture, uniform scale, no perspective, no horizon, no land, no shadows, no boats, no objects, no letters, no borders.
```

