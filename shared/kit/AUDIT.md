# Look audit, 19 Dec 2026

What each part of the course site looks like today, before the Journey art kit.
Read-only audit of branch `clinic-module-3` plus `journey-sketch`. Nothing here was changed.

## The family that already matches (the target look)

| Part | Palette (ink / brand / paper / warm accent) | Type | Buttons and panels | Focus ring | 3D |
|---|---|---|---|---|---|
| City `dist/city/` | `#173d40` / green `#12695b` / `#fffcf4`, ivory `#f7f0de` / sun `#ffbd58`, rust `#9e481d` | Georgia headings, system-ui body | 8–12px radius, cream cards, sun-gold selected pins | 3px `#f27226` + white halo | r149, ortho camera, vertex-painted batched low-poly (`MeshLambertMaterial`), sun `#ffe2b5` 1.25 + hemi `#fff6e4/#d2baae` .81, PCF soft shadows rendered on demand, sRGB output, sea `#41b9ac` |
| 3D clinic `dist/3d/` | `#14353a` / teal `#17675f` / `#fffdf7`, cream `#f7f0df` / orange `#e07a3a` | Georgia headings, ui-monospace for screens | 10–18px radius | 3px orange | r149, `roundedBox` shells, `MeshStandardMaterial` roughness .86, `morning()` sky + hemi + warm key + tiny PMREM env, hand-painted WebP textures, adaptive quality (`quality.js`) |
| Street `dist/street/` | `#163c3f` / teal `#096961` / `#fffdf6` / gold `#ffc062` | Georgia + system-ui + monospace | 7–13px radius | 3px `#de641f` + white halo | same r149 family |
| Journey sketch `journey/` | `#153d3e` / green `#126959` / `#fffdf6` / gold `#ffc65c` | Georgia headings, system-ui | 11px radius, 45px min height, inset bottom shade; 8 stop-type colour pairs; 2px round-cap line icons | 3px `#d45120` + white halo | painted map art (`bellwater.webp`) |

**Verdict:** these four are one look already, but each file re-types its own hex values. They drift by
one or two shades (four inks, four teals, four oranges for focus). The kit fixes one value for each.

## The parts that differ

| Part | What differs |
|---|---|
| `simulations/mfa-door` | Cool slate ink `#1d2730`, navy top bar `#14232e`, Tailwind-style teal `#0f766e` and coral `#c2410c`, amber focus `#f59e0b`, neon label pins (`#ff5470`, `#22d3ee`), all system-ui (no Georgia), 6–8px radius. 3D: r149 but ACES tone mapping, bluish fill light `#a9c8ff`, beige void background. |
| `simulations/attack-route`, `defence-layers`, `fast-lane`, `device-to-internet` | Same "paper + coral + slate" lab template as mfa-door (`#fffdf8`, `#c2410c`, `#1d2730`, `#334155`). Flat 2D, no Georgia. |
| `simulations/lab-encryption`, `lab-policy` | Closest of the labs: `#152c39`, teal `#09695f`, gold `#ffcb68`, paper `#fffaf0`. Only shade drift. |
| `simulations/floor-shift` | Its own navy-and-yellow scheme (`#13233d`, `#ffdc42`), custom font variables, its own Three.js scene. |
| `simulations/cpu-bench` | Dark green-grey, pure red `#ff0000` accent. |
| `games/house-rules` | Near-match: ink `#1f2433`, teal `#12505a`, orange `#ff8a3d`, paper `#f3efe6`. |
| `games/packet-race` | Neon arcade: deep purple gradient, cyan `#39f3ff`, Space Grotesk / Nunito. Furthest from the look. |
| `games/packet-run` | Navy `#14213d`, blue `#2a6fdb`, amber `#ffb703` arcade look. |

### Icons
Only the journey has a stop-type icon set (inline path strings in `journey.js`). The city uses its own
impact icons (clock, wallet, people). Labs have none. No shared SVG files exist.

### Character art
The cast exists only inside the 3D clinic: code-built clay figures (`3d/people.js`: Mags, Theo,
Ana, Ms. Ruiz and the three playable technician looks) with painted face prints (`3d/art/mags.webp`,
`theo.webp`, `technician.webp`). The city names more clients (Ms. Ruiz, Ana, Mrs. Bell and Nico,
Rosa, Priya and Jo) but never draws them. Labs use invented names (Riley) with no picture.

### 3D materials
Two good recipes already exist: the city's vertex-painted batch (one draw per block, Lambert) and
the clinic's rounded clay shells under a "morning" light. Labs build their own lights each time
(mfa-door adds ACES tone mapping and a cold fill, which washes the warm palette toward grey).

## What the kit fixes
1. One set of colour, type, spacing, radius and focus values (`tokens.css`).
2. One button, card, panel, chip and stop-badge style (`components.css`).
3. Eight stop-type icons as SVG files, drawn from the journey's set.
4. A character sheet so labs reuse Mags and the Lantern Line clients instead of inventing people.
5. A 3D starter (`kit3d.js`) that wraps the city/clinic lighting, batching and rounded shells.
