# Project instructions

## Recompile the JSX on every change

`index.html` loads `app.js`, which is **generated** from `app.src.jsx`. Editing
`app.src.jsx` alone changes nothing that ships. After every edit, run:

```
npm install --no-save --no-package-lock @babel/core@7 @babel/cli@7 @babel/preset-react@7   # once per checkout
npx babel --presets @babel/preset-react app.src.jsx > app.js
```

and commit both files. Never hand-edit `app.js`.

`art.js` (illustrations and palette) is plain JS and ships as is. It loads before
`app.js` and defines one global, `ART`.

## Service worker cache — bump it on every shipped change

The app is a PWA with a service worker (`sw.js`) that serves the cached app shell
first. If you change `index.html`, `app.js`, or any other shell asset but leave
`sw.js` untouched, clients keep seeing the **old** version even after the deploy
succeeds — a hard refresh often won't fix it on mobile/installed PWAs.

So: any time a shell asset changes, **bump `VERSION` in `sw.js`** (e.g. `eb-v1`
→ `eb-v2`) in the same change. That forces the worker to re-install, precache the
fresh shell, and purge the old cache. A new file (a font, a script) also has to be
added to `SHELL` in `sw.js`, or it won't work offline.

## Ship changes end-to-end

`main` is what GitHub Pages deploys, so nothing is live until it's on `main`.
Take changes all the way: push the feature branch, open a PR and squash-merge it,
then confirm the "pages build and deployment" workflow ran to `success` for the
merge commit before calling it done. Report the status plainly.

The live site: https://djessemann.github.io/exquisite-biome-tribute/

## Design

The look is "muted cut paper": flat, softened color fields with big display type
and chunky cut-out shapes.

- Chicle for headings, buttons and card ranks; Gabarito for everything else. Both
  are in `fonts/`. Don't load fonts from a CDN.
- Colors come from `ART.K` in `art.js`; `index.html` mirrors them as CSS variables.
  Add to the palette rather than using one-off hex values.
- No outlines, hairlines, shadows, gradients, rounded boxes or pill shapes. No
  small tracked-out capitals.
- Each card role has one color everywhere, on its writing screen and in the
  journal: description yellow, feature pink, habits green (`ROLE_BAND`).
- Scenes are drawn from the biome cards: rank picks the place, the second card's
  suit picks the time of day. Spades (deep night) turn any biome indigo.
- All art is original to this app. Don't copy or imitate Si Sweetman's.
- The PNG export (`paintExport`) is drawn on canvas separately from the journal
  screen. Change both together.

### Motion

- Quick and light: about 0.15 to 0.4 seconds, no waiting. State changes at once
  and motion is laid over it, so never delay game logic for an animation.
- Screen changes, travelling cards and exits live in the MOTION section of
  `app.src.jsx` (`Stage`, `Leave`, `markFresh`). Give a card the same `move` name
  on two screens and it flies between them.
- A new screen needs a place in `DEPTH`, which decides which way it slides.
- Presses, pops and looping art are CSS in `index.html`. Use `translate`, `rotate`
  and `scale` there, not `transform`, which would wipe out an element's own tilt.
- Looping art needs the `live` prop on `Art`, and only runs while on screen.
- Everything must stand down under `prefers-reduced-motion` (`calm()` in JS).

Red is **mechanical, not decorative**: the "distinctive feature" table is selected
by card *color*, not suit. Use red only for hearts and diamonds, and keep the
red/black table label on the feature prompt so the mechanic never depends on
color alone.

## Rules text

The prompt tables are Caro Asercion's text, transcribed verbatim. Where the
original addresses a table of players ("discuss with your fellow players", "take
turns"), the wording is minimally adapted for solo play — nothing else is
rewritten. Don't paraphrase the tables.
