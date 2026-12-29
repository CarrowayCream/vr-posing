# VR posing app: handoff

Read this first. Keep it true: when you change how something works, change this file in the same commit. This repository is **public**, so never write in it: the owner's name or email, claude.ai links, session ids, or secrets.

## What this is

One page for posing game characters: with the mouse on a computer, or in VR in the Quest 3's own browser, where the owner can also use their own body. It serves an arena fighting game made in another Claude chat. Three things work together:

| Piece | Where | Job |
|---|---|---|
| **This VR app** | GitHub Pages from `main`, folder `/`: https://carrowaycream.github.io/vr-posing/ | Pose with the mouse or in VR, record in VR |
| **Posing page** | private claude.ai artifact | The library: stores finished moves in its database. It still has its own mouse editor, which this app now covers |
| **The game** | private claude.ai artifact, owned by another chat | Reads finished moves from the posing page |

The links are in the private notes (`tools/VR-NOTES.md` inside the posing page artifact). The owner's first message should give you that artifact's link; ask for it if not.

VR has to live here because claude.ai pages cannot start VR. Quest Link was tried and dropped: it crashed.

## Start here

For the chat taking over (AFG Poser 3). The app is finished enough to use and matches game **0.29.0** (`src/game.json` says which). Nothing is half done.

1. `npm install`, then read the rest of this file.
2. **See whether the game moved on.** List the game artifact's files and compare its `version.js` with `src/game.json`. The game chat can be close to a release that is not saved yet, so look again before saying there is nothing new. If it moved, follow **A new game build** below.
3. Ask how the panel went on the real headset (see the end of State now): that is the biggest unknown.

Open, and the owner's to choose: posing NPCs (try the bandit first, see How NPCs differ), recordings into moves, an online database instead of passing a file, clearing out the Quest Link leftovers.

### A new game build

1. Put **all** the game's files in one folder outside this repository, only fetching what changed by checksum. Copy changed models into `assets/`.
2. Read what changed in `data.js`, `view.js` and `poses.js`. **New animations hide in new places**: 0.29.0 added kicks in `kicks` and side and back strikes in `ways`, and the updater saw neither. Teach `tools/extra.mjs` about anything like that.
3. `node tools/capture.cjs <folder> <captured.json>`, then `node tools/fromgame.mjs <folder> <captured.json>`, then `node tools/npcs.mjs <folder>`. Read what they print: changed, new, missing.
4. `npm run build && npm test`, look at pictures of anything new, push, compare the live page byte for byte.
5. Bring the posing page along (`data.js`, `seeds.json`, `extra.js`, `VERSION` in `app.js`), or its import refuses the new moves.

The owner's saved moves are never touched by this: an edited move keeps its own keys, only "as the game has it" changes.

## Working rules

- The owner is a designer, not a programmer. Plain language, short steps, no jargon. Use they/them.
- **Never say something is live until you have fetched it.** After a push, wait for `https://carrowaycream.github.io/vr-posing/` to match your file byte for byte. Pages took a few minutes at first. An earlier host said "ready" while the site did not exist.
- Push to `main`; that is the release. No pull requests unless asked.
- Everything that ships here is downloadable by anyone. The owner agreed to that for the eight heroes and for the NPC models.
- Never change the game artifact from here. Changes it needs go to the owner as a note for the game chat.
- Before updating the posing page, read its live version first. The game chat edits it too (it added `feed.js`).
- Never overwrite or delete the owner's saved moves without asking.

## State now

All eight heroes with all their moves, except Ona's bow shot, editable key by key in VR, and a plain mannequin for making new actions. Checked on an emulated Quest 3. The owner ran the version before the panel on the real headset and it went well; **the panel has not been tried on the real headset yet**.

**The panel** is the heart of it. The owner's rule: "if in doubt I go to the UI". So every action must be on the panel, whatever button also does it, and anything new goes there first. Always on it: undo, load, snapshot mode, play, and the timeline. Below that, one tab at a time: Pose, Body (exact angles), Capture, Strike, Travel, Move, View, Video, Save. It can do everything the posing page can. Keep new controls in the tab they belong to, not in the top part. Orange means the strike, or the one button that matters now; yellow the open tab; white what is switched on. A picture of both controllers sits beside it and lights up what is pressed; change it (`PARTS` in `src/panel.js`) whenever a button changes.

- **On a computer** (`desk` in `src/vr.js`: 1000 pixels wide or more, and not the Quest) the same panel sits beside him as part of the page, so a new control works in both at once. The mouse is a third hand (`mouse`, in `grabs`): drag a dot, Shift to turn it, click it for its angles. Space, arrows, Ctrl Z. Snapshots, life size and recording need the headset. **Work is kept per browser**: what is made on the computer is not in the headset, and the other way round. The library is where they meet.
- **Capture** tab: whole body, or only the bones picked there, into the current key. The source is your body in snapshot mode (after a count of three), the moment on show in a recording, otherwise the pose he is in. The **Takes** button at the top says what A takes: upper body (as before), whole body (legs a guess, wrists from how far the controllers turned since the start), or the picked bones. A bone whose parent is not taken keeps pointing the way it did.
- **Markers:** `got` on a key lists the bones set in it, by capture or by hand (`write` in `src/moves.js`). Diamonds on the timeline are an outline (as the game has it), half full, or full; the Capture tab shows it bone by bone. Only for show: every key still holds a whole pose, because that is what the game reads, and the game drops `got`.
- **The strike window** is the orange block on the timeline. Drag the middle to move it, an edge to stretch it, the white mark after it for how long it can hit. The poses go with it, because keys are phases. The Strike tab has the same in steps of 0.01 s. It is kept as `clip.time`, a request like the hit area and travel (`src/rules.js`): the game changes only when its chat applies it.
- **Upload** is one button: Save tab, or the flat page. It copies the moves and opens the posing page at `#import`, where one paste brings them in. claude.ai pages cannot be reached from another site, so the paste cannot be avoided. That page is the library: the game reads what is marked ready, the rest are candidates. The owner did not want files passed around in GitHub. Its address is private: it comes once through **Link my headset** there (`#library=<id>`) and stays in that browser.
- Trigger: press the panel, or grab a dot (a dot within reach wins). Dots on the floor change the hit area and travel when those are shown. Grip: move the doll, or the panel when pointing at it; both grips resize the doll.
- **Posing with your own body** is how the owner makes keys. It is called **Snapshot mode**: a switch at the top of the panel, and A turns it on too. 3 seconds standing straight, then he copies you, turned the same way as you. **One press of A** puts your upper body and arms (or what Takes says) into the current key, taken from 60 ms before the press because pressing shakes the hand. Both triggers together do the same. Only the switch turns the mode off. A sign over his head says which key you are on, what A takes, and when a snapshot is saved. (The owner could not find this when it was called Pose with my body and needed both triggers. Keep it obvious.) What is not taken stays as the key has it. **Take it in 3 seconds** leaves both hands free. In this mode grips do not drag anything and a single trigger still presses the panel.
- When the owner says "record me" they mean those snapshots. Recording a whole movement is still there, on the panel only (**Record a movement**); A stops it.
- Right hand: A snapshot mode on, then a snapshot each press, B play or stop, stick previous or next key, press it to undo. Left hand: X save pose, Y small or life size, stick turns the doll, press it to bring the panel.
- **The playground.** Load, My actions, New action opens an empty action on the mannequin. An action works like a move (keys, snapshots, undo) and also has a name (keyboard on the panel) and a length. **Show on someone else** (View row) changes who is standing there, not what is edited. **Put into a move** copies its keys into any hero's move and opens it on them; undo gives the old one back. The move keeps its own timing. An action itself never goes to the posing page or the game: neither knows moves that are not a hero's.
- **Heroes load when picked** (3 to 7 MB each). The mannequin stands in until they arrive, or if they cannot be fetched. Only the current hero stays on the graphics chip. Triangles: 87,000 to 200,000 (Baldo is the heaviest; with the ghost on that is three times over), so ask about the frame rate with him first.
- **Moves the game cannot try yet** are marked `wait` in `src/seeds.json`: the finishers (`l4`), Guo San's round kick (`h2`) and the one off the wall (`h3`), Alektryon's strikes to the right, left and back (`sideR`, `sideL`, `back`). They are posed, saved and uploaded like any other, but the game's import (`tryout.js`) refuses their ids, so its chat has to build them in. Marking one ready says so. The other heroes' side and back strikes look exactly like strikes they already have, so they are not listed.
- **NPCs are for watching** (`src/npcs.js`). Load, NPCs: a group, someone, then what they do. All 58, each with everything the game shows of them, play, stop, scrub, speed. **As in the game** follows the game's own timing (`animate` in its `view.js`: the wind-up lasts as long as the warning, the strike .24 s); **As it was animated** plays the clip itself. The panel says who else shares the animations. It is a third `view`, `'npc'`, next to `'move'` and `'take'`: nothing there touches the move, and A and X are refused with a word why. One NPC at a time is kept on the graphics chip. `tower`, `eagle` and `cannon` have no body to show and are not in the list.
- Every change to a move saves by itself. A recording can be stopped and scrubbed anywhere, and **Copy this moment** then **Paste pose** puts it in a move.
- **Batch work** is how the owner means to use it for now: make many moves, **Download a backup** (one file with everything), and open that file in the posing page's import box, or with **Open a backup** in this app on another device. It adds what is missing and asks before replacing. An online database (Firebase) that would do away with all this was offered and is not decided. So the save formats below must stay readable.
- Loading a saved pose puts it into the current key (undo takes it out).
- **Bring in a move** on the flat page takes the posing page's Copy as text. **Copy my moves** on the flat page is the by-hand way to upload; **Import from VR** on the posing page takes it (or a Download all file). It lists what is new, same or replaced before doing anything, keeps the hit area and travel when VR has none, and can put the replaced ones back. 
- **Reference:** a video or photo picked on the flat page hangs on a screen in VR, with frame steps, and frames can be tied to keys. It is gone after a reload.

Not measured on the real headset: frame rate (with the ghost on it draws him three times), text size, and how well hands and legs follow in recordings.

## Files

- `index.html`: the built page, about 1.2 MB. **Built, never edited by hand.** `assets/`: the hero and NPC models, byte for byte the game's own. The page needs a server now; `test/serve.cjs` is one.
- `src/vr.js`: the app. `src/panel.js`: draws the panel and finds what a beam points at. `src/moves.js`: the move being edited, with undo. `src/act.js`: head and hands into a body pose. `src/rules.js`: strike timing, hit area and travel, the same sums as the posing page. `src/floor.js`: what is drawn on the floor. `src/reference.js`: the video screen. `src/page.html`: the flat page around it.
- `src/anim.js`, `src/cast.js`: copies from the game (`cast.js` differs in one place: it loads models through `globalThis.MODELS`). Never edit them.
- `src/dummy.js`: the mannequin, made of simple shapes, with the same answers as `buildHero`. `src/heroes.json`: each hero's name, model file and its fingerprint, so a changed model is fetched again.
- `src/seeds.json`: every hero's starting moves, with names and timing, as the game in `src/game.json` has them. Left out: Ona's bow shot, which the capture skips, and strikes that look just like another one. Big swings have a key or two in the middle: a turn of more than half a circle between two keys goes the wrong way round, which is how Baldo's first strikes and Ketil's finisher looked before 0.29.0.
- `tools/fromgame.mjs <folder>`: **updates to a newer game.** Give it a folder with the game's `anim.js`, `cast.js`, `data.js`, `poses.js` and `version.js`, and `sim.js` with what it loads: it runs the real rules to measure travel. It prints what changed. Moves that are not in the game's `poses.js` come from its code, through the capture below; give that file as the second argument. Copy changed models into `assets/` first.
- `tools/capture.cjs <folder> <captured.json>`: runs the game in a browser and takes the poses its code makes, seconds of work. It turns the hips when the game turns the whole figure (the round kick). `tools/extra.mjs`: the moves the game keeps in unusual places.
- `build.sh`, `pack.py`: build. `test/`: twenty-seven checks on an emulated Quest 3, run by `npm test` in seven groups, about five minutes. `tp.cjs` presses the panel with a real beam.
- `src/npcs.json`: the list, made by `node tools/npcs.mjs <folder with the game's files>` after the models are in `assets/`. Run it again when the game's roster changes; it names anyone missing. Names the game does not have are in that tool.
- `docs/NPCS.md`: every NPC, grouped and ordered for the list, with its model and animation set.

The flat page says when it was built, so the owner can tell an old copy from a new one.

Setup: `npm install && npm run build && npm test`. Needs Playwright with Chromium.

## Formats that must not break

**Rig.** 13 joints: `body torso head armR elR hand armL elL handL legR knR legL knL`. `hand` is the right hand with the weapon. No fingers, wrists, toes or ankles. `y` is hip height as a share of `HIP` (1.24). `q` is one quaternion `[x,y,z,w]` per joint.

**A move** (posing page and game):
`{v:1, hero, id, kind, legs, aim, grip, ready, updated, keys:[{p,name,ease,y,q,got}], area, from, travel, time}`. `time` is `{load, hit, can}` in seconds, only when the strike was moved. `p` runs 0 to 3: 0 to 1 wind-up, 1 to 2 strike, 2 to 3 recovery. `from` is a live link: the first key copies another move's last key.
Database row: collection `poses`, id `<hero>_<move>`, `{hero, move, ready, updated, game, clip}`, where `clip` is the move as a JSON string.

**VR saves.** IndexedDB `vr-posing-test`, store `saves`. Keep the name or migrate it, or the owner loses their work.
- Pose: `{v:1, type:'pose', hero, y, q}`
- Recording: `{v:1, type:'take', hero, made, frames}`. A frame is 24 numbers: seconds, head position 3 and turn 4, left hand 3 and 4, right hand 3 and 4, left lost, right lost. Meters.
- Edited move: key `move_<hero>_<id>`, where Guo San is `guosan` from the time he was alone here, `{v:1, type:'move', hero, id, clip}`. One per move, written over at each change.
- Action: key `action_anyone_<id>`, `{v:1, type:'action', id, clip}`; the clip is a move with `hero:'anyone'`, `name` and `time:{load,hit,can}` in seconds.
- `gift_<hero>_<id>`: the same as an edited move, written for a short time by one version. Still read; a `move_` of the same hero and move wins.
- Sent back: `{v:1, type:'moves', items:[move, ...]}`
- Download: `{v:1, type:'saves', items:[{name, ...save}]}`

**Internal hero names:** peasant = Guo San, mycenaean = Alektryon, berserker = Ketil (model `hallbjorn`), islander = Maka, knight = Baldo (`baldo`), neanderthal = Argunubo (`arru`), hunter = Ona, soldier = Tully. `hunter` is also an NPC (the great wolf), so never use a bare name as a key across both lists.

## Next version

This is the list from the second chat, with what is done.

What the owner asked for: **a VR overhaul, all NPCs, and their animations, chosen from an organized list.** Also already promised: a way to send finished animations back.

What they said about the overhaul: a dashboard of controls like the web page, with a picture of the buttons, and everything on it. That is built (see State now). The rest of the list is a proposal they have seen.

1. Done for heroes: **characters as separate files**. NPCs are 0.2 to 0.7 MB and 2,000 to 11,000 triangles.
2. Done: **a list in VR**, and the same one on a computer, where the panel is part of the page.
3. Done: **every animation of every NPC**.
4. Done: **edit whole moves** on a timeline.
5. **Recordings into moves** (single moments can be copied already): turn a recording into about 5 to 8 editable keys for a chosen move, and allow trimming the ends.
6. Done: **send back**. No logins or tokens. Download all stays as the backup.
7. **NPC editing** (below).
8. Remove what was only for Quest Link: the connection test, the graphics card line, the Link help text. Keep the "last try" log; it found real problems.

### How NPCs differ from heroes

Read `buildFoe`, `fit` and `fitPerson` in `src/cast.js` first.

- **Heroes** are posed live through the 13 joints. **NPCs** play ready-made clips, baked into a texture at 24 frames a second and drawn as instances. They have no 13-joint figure.
- **They share animations.** Seven sets cover all of them (`docs/NPCS.md`). The list has to show this, and editing must ask: change it for this one, or for everyone who uses it?
- **37 people** have their own model (`foe_<kind>.glb`) with the same 16 body parts as the heroes (`SEGS`), plus two for what they hold. The clip is copied onto them from a simple base model. So a 13-joint move should be able to drive them the way `buildHero` drives a hero. **That is a plan, not tested.** Prove it on one (bandit) before promising it.
- **Animals** (wolf and stag models, 51 and 38 bones) have no human joints. Playing works; posing needs its own handles, and acting them out with your body does not apply. Suggest playing only in this version.
- **Riders** (`cataphract`, `lancer`, `chariot`) only ever play idle in the game, on a mount drawn separately.
- `tower`, `eagle` and `cannon` have no posable body.
- An attack needs its two marks: where the wind-up ends and where the strike ends.

**The game cannot use an edited NPC animation yet.** Its import refuses anyone who is not a hero. So:
- Do not put NPC moves in the `poses` collection. Use a separate one, for example `npcPoses`, so nothing that works today breaks.
- The game chat then needs a small change: read those moves and add them as extra rows when a foe is built. Write that up for it, like `HOOK.md` in the posing page did for heroes.
- Tell the owner plainly that NPC edits will not show in the game until then.

### Getting the models

They are in the game artifact under `assets/`. Reading is limited to 4 MB a call. All `foe_*.glb` and the base models (`lean hooded armored wolf stag`) fit in a few calls. `guosan`, `alektryon` and `tully` fit one at a time. **`hallbjorn` (4.5), `arru` (4.8), `maka` (5.9), `ona` (6.1) and `baldo` (7.4) are too big to read, but can be rebuilt exactly.** Take the game's `tools/hero/*.py.txt`, drop the `.txt`, set `MPFB` to a clone of makehumancommunity/mpfb2, `pip install numpy scipy trimesh rtree embreex`, then `python arru.py out.glb`. A few seconds each, and all of them matched the checksums in the artifact's file list. Always compare.

### Done means

- Every character in the list loads and plays each of its animations, checked by a test that walks the whole list.
- Old saves from the current version still open.
- Moves survive a round trip: VR, Copy, Import, posing page, unchanged.
- Loading ten characters in a row does not grow memory.
- `npm test` passes, the live page matches, and the owner has tried it on the headset. The emulator says nothing about speed or comfort: ask for the frame rate shown in "Last try".
