# Journey art kit

One look for every IBDS sim, lab, game and 3D scene: the warm, illustrated, cosy low-poly
world of Lantern Line City, the 3D clinic and the journey map (ADR 0009, Digital Society Journey).

Worked example: `simulations/mfa-door/` (`examples/mfa-door-before-after.jpg`, plus full-size and phone shots).
Cast at a glance: `examples/characters-sheet.jpg`.
Live demo of every piece: `examples/kit-demo.html`.

## What is in the folder

| File | What it gives you |
|---|---|
| `tokens.css` | Every colour, font, size, radius, shade and the one focus ring, as `--jk-` variables. |
| `components.css` | `jk-` classes: top bar, buttons, cards, panels, I can box, question, feedback, chips, choices, stop badges, character speech bubble, 3D stage and floating tags. |
| `icons/*.svg`, `icons/sprite.svg`, `icons.js` | The eight stop-type icons: watch, learn, lab, game, check, write, case, show it. Same drawings as the journey map. |
| `characters.html`, `characters/` | The cast: Mags, the technician and the Lantern Line clients, with portraits, look values and alt text (`characters.json`). |
| `kit3d.js` | `window.JK3D` for Three.js r149: renderer setup, backdrop, lights, clay materials, rounded blocks, batched scenery, trees, ground base, clay figures, adaptive quality. |
| `send.js` | `window.JKSend`: the **Send to my teacher** card. Opens the lab's Google Form pre-filled with the student's answers (same code as Lantern Line City), with a copy fallback until the Form is linked. Demo: `examples/send-demo.html`. |
| `steps.js` | `window.JKSteps`: shows a long lab one part at a time, with a progress line and Back / Next. How to use it is at the top of the file. Used by Attack Route, MFA Door, Defence Layers and CPU Bench. |
| `AUDIT.md` | What differed across the site before the kit, and why. |

## Adopt the kit in a lab (about 30 minutes)

1. **Link the files** in `<head>`, before the page's own `<style>`, with paths relative to the page:
   ```html
   <link rel="stylesheet" href="../../shared/kit/tokens.css">
   <link rel="stylesheet" href="../../shared/kit/components.css">
   ```
   If the page has a Content-Security-Policy, add `'self'` to `style-src` and `img-src`.
   Keep `connect-src 'none'`: the kit makes no requests of its own.
2. **Swap colours for tokens.** Replace the page's `:root` colours with `var(--jk-…)`. Never type a hex value
   the kit already has. Headings and the question use `var(--jk-serif)` (Georgia); reading text stays system UI.
3. **Use the components.** Primary action `jk-btn jk-primary`, secondary `jk-btn jk-soft`, "next stop" `jk-btn jk-gold`.
   Question `jk-question`, I can `jk-ican`, feedback `jk-fb ok|no|wait`. Mapping your old class names onto the tokens is fine
   when renaming would touch scripts.
4. **Show the stop type** in the top bar: `<header class="jk-topbar">` with a `jk-badge lab with-label` badge
   (inline the path from `icons/sprite.svg`, or call `JKIcons.badge('lab', true)` after loading `icons.js`).
5. **Use the cast.** Need a person in a scenario? Pick one from `characters.html` before inventing a name.
   A made-up student (like Riley in the MFA lab) is fine, but keep the same clay style.
6. **3D scenes** load `kit3d.js` after `three.min.js` (r149):
   ```js
   const r = JK3D.setup(new THREE.WebGLRenderer({canvas, antialias:true}));
   const scene = new THREE.Scene();
   JK3D.backdrop(scene, 'parchment');      // 'sea' on the harbour, 'morning' indoors
   JK3D.lights(scene, {span: 12});
   scene.add(JK3D.ground(10));             // diorama base
   scene.add(JK3D.block('#ffbd58', [1, 1, 1], [0, .5, 0]));
   scene.add(JK3D.figure('mags'));         // or [skin, hair, style] with {jacket, legs, plain}
   const b = JK3D.batch(); JK3D.tree(b, 4, -3, 1); scene.add(b.mesh());  // still scenery = one draw
   ```
   Rules: pass sRGB hex colours (the kit converts them); run every canvas texture through `JK3D.paint()`;
   no ACES tone mapping and no cold blue fill light; render on demand and call `JK3D.shadowsDirty(r)` only
   after something moves; textures 512 px or smaller.
7. **Hand-in.** End the lab with a `JKSend.mount(...)` card (see the top of `send.js`), keep the `SEND_FORM` config block near the top of the script, add `frame-src https://docs.google.com` to the CSP, and write `FORM_SPEC.md` listing each pre-filled question.
8. **Check it.** The lab's own tests still pass, no student-facing words changed, focus ring visible on every control,
   text contrast 4.5:1 or better, readable at 390 px wide. Take before and after screenshots.

## Do and don't

- Do keep the lab's learning content exactly as it is when restyling. The kit changes the look only.
- Do keep `prefers-reduced-motion` and keyboard controls working; `tokens.css` already shortens CSS motion.
- Don't load web fonts, icon libraries or CDN files: pages must work offline on a Chromebook.
- Don't copy kit files into a lab folder; link them, so one change updates every stop.
- Don't restyle a live game (Lantern Line City, clinic, street) through this kit during the January trial.
  They already match; they move onto the tokens after the trial.

## Versioning

`tokens.css` and `kit3d.js` say `v1`. A change that alters how an existing page looks is a new minor
version with a note here. Removing or renaming a token or a `JK3D` function needs every page using it updated in the same commit.
