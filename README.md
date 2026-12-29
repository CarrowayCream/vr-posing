# vr-posing

Pose and record a character in VR, in the Quest's own browser.

`index.html` is the finished page, served by GitHub Pages. It is built from `src/`, so change the source and rebuild:

    npm install
    npm run build
    npm test

`CLAUDE.md` explains how everything fits together and what comes next. `docs/NPCS.md` lists every NPC.

Tests run on an emulated Quest 3 and need Playwright with Chromium.
Saved poses stay in the headset's browser until **Download all**.
