# Release DS course sections

Student home: https://ctwadden.github.io/digital-society-sl/

Open [DS course release](https://github.com/ctwadden/digital-society-sl/actions/workflows/course-pages.yml), sign in with the GitHub account that has write access, then choose **Run workflow**. Keep branch **main**. Select a section and choose **show** or **hide**, then run it. Wait for the green successful run and refresh the student page. This changes the published home for everyone.

- `practice-library`: the three existing practice resources.
- `assessment-guide`: Paper 1 / Paper 2 learning and feedback guidance.
- `course-route`: the four-phase year overview.
- `ia-workspace`: the inquiry project route in the Journey, and its section on the course home. Opens 5 January 2027.
- `ibds-26-s01` through `ibds-26-s16`: individual sprint overviews. In 2026-27, sprints 8 to 10 are replaced by class work, and 11 to 13 are taught through the inquiry route.
- `rebuild-only`: publish current settings without changing visibility.

For several changes at once, [edit course-release.json](https://github.com/ctwadden/digital-society-sl/edit/main/course-release.json). Change only the chosen `visible` fields to `true` or `false` and commit. The same workflow validates and publishes the result. The configuration is the persistent source of truth; local browser storage is not used.

Codex can also apply these changes when asked, for example “Show Sprint 2 and hide Sprint 1 on the DS home.” Each change remains in Git history. If publishing fails, the previous successful site remains live; inspect the failed workflow rather than assuming the switch reached students.

## Opening dates

An entry in `course-release.json` can carry `"opens": "YYYY-MM-DD"` next to `"visible": true`. The student's browser opens it on that day, Halifax time. No rebuild is needed. Before the day, students see "Opens Tue 6 April" and no link. The Journey's Teacher view lists every date. To check a day, add `?today=2027-04-06` to the course home or Journey address.

- A mistyped or empty date, a weekend, a day outside 4 January to 17 May 2027, or a misspelled setting name stops publishing. The last good site stays up.
- `"visible": false` always wins. A date can't open a hidden item.
- Choosing **show** in the workflow opens the item now and removes its date. Each April lesson still waits for its own class day.
- The workflow's list has the course sections and most games. For the Journey switches (such as `journey-april` and `sim-hospital-tech`), edit `course-release.json`.
- `"closed"` is the short reason students see on something that stays shut.
- To move a date, edit it in `course-release.json`, then commit. The workflow rebuilds and publishes the home and the Journey. The days for the 18 inquiry classes and the April lessons are in `journey/build_data.py` and `journey/stops.js`.
- The workflow publishes fresh Journey data but doesn't commit it. Before working on a local copy, run `python3 tools/build_home.py`. It rebuilds the home, games page and Journey data.

The date comes from the student's device. A device with the wrong date shows the wrong pages. A date is guidance, not security, for the same reason hiding is.

## Games and simulations

Students see a games page at https://ctwadden.github.io/digital-society-sl/games/. It lists only the games you've switched on, grouped as Story games, Quick games and reviews, and Simulations and labs. When at least one game is on, the course home also shows a "Games" section linking to it. While every game is off, the home doesn't change and the games page says none are released yet.

To switch a game on or off, use the same **Run workflow** steps as above and pick the game's ID (for example `game-house-rules`) with **show** or **hide**. To change several at once, edit the `games` list in `course-release.json`. Hiding a game removes it from the page; its URL still works for anyone who already has it.

| ID | Game | Type | Chapters | Play | Time | Teaches first? | Best used |
|---|---|---|---|---|---|---|---|
| `game-opening-shift` | Opening Shift · Lantern Line | Story game | 3.3, 3.4, 4.4 | Solo | Several lessons | Yes: cards at each station and a Health briefing before the hospital | Through Sprint 4, alongside the hardware and networks lessons |
| `game-house-rules` | House Rules | Quick game | 3.4, Power | Solo | ~40 min | Yes: 6 cards before Day 1 | After networks security; ends in a Power write-up to paste into Classroom |
| `game-packet-race` | Packet Race | Review game | 3.4, concepts, contexts | Solo or class race | 10–15 min | Yes: 10 cards (Learn first page) | End of the networks lessons. For a class race, have students do Learn first beforehand |
| `sim-floor-shift` | Floor Shift | Simulation | 3.3 | Solo | ~60 min | No (built on the parts lessons) | After 3.3 components |
| `sim-cpu-bench` | CPU Bench | Simulation | 3.3 | Solo | ~30 min | No | After CPU, cores, clock speed and cache |

Not on the site yet, so they can't be switched on: Fast Lane and Inside the Feed Machine (in the main checkout but never committed), and the review game prototypes Bit Collector and Feed Tower (3.2 and 3.1). See the DS games audit in the home repo (`.scratch/ds-games-audit/AUDIT.md`) for how each game matches its chapter.

To add a new game, put its student-facing details in `course-home/games.json` and a matching `{"id", "title", "visible": false}` entry in the `games` list of `course-release.json`. Add the ID to the workflow's options. `tools/test_home.py` fails if the two lists don't match or a game's page is missing.

## What hiding means

Hiding removes the section and its navigation from the generated course home. It does not revoke access to a previously published resource or its public repository history. The existing site's older practice materials include a public teacher guide and calibration examples; treat those as already disclosed practice, not unseen assessments. New teacher keys, learner evidence, restricted IB originals and unseen examination materials must stay outside this public repository. Do not rely on a hidden link, collapsed panel or JavaScript password for confidentiality.

## Add a finished workbook

Use existing course/sprint/project IDs. Add the reviewed student package and its relative URL to `course-home/sprints.json`; verify the Workbook Standard release checklist, real Coach and project Form links, assets, rubric version and permitted-help conditions. Do not paste teacher-only generation prompts into the public catalogue. `tools/build_home.py` rejects missing workbook targets. Run `python3 tools/test_home.py` before publishing.

Build instructions follow [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and [manual workflow runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).
