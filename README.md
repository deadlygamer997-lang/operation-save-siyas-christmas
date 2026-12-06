# Operation: Save Siya's Christmas 🎄

A personalized, interactive 3D Christmas Secret Santa adventure built for Siya. Designed to feel like a short interactive Christmas movie right in the browser, it combines a live **Three.js** 3D environment, character animations, sound effects, and three festive mini-games—deployable directly on GitHub Pages with no build step required.

## ✨ Story & Gameplay

1. **Scene 1 — Christmas Welcome:** A warm, animated 3D Christmas living room featuring a twinkling tree, flickering fireplace, falling snow outside the window, and a music-box audio toggle.
2. **Scene 2 — The Grinch's Surprise Attack:** The wooden entrance door swings open and the Grinch sneaks in, steals all three wrapped presents into his sack, and flees—accidentally dropping one orange present on the rug.
3. **Scene 3 — The First Present & Snowy Forest:** Siya picks up the dropped present (kept safe and wrapped in the HUD) and follows a glowing trail of green footprints out into a moonlit 3D snowy forest.
4. **Scene 4 — Mini-Game 1: Christmas Wordle:** A 5-letter Christmas word puzzle with 6 attempts, hints, and no timer, with live Grinch reactions.
5. **Scene 5 — Mini-Game 2: Christmas Crossword:** A 5-word interconnected Christmas crossword with clear clues, hints, and no timer.
6. **Scene 6 — Mini-Game 3: Mystery Challenge:** A Christmas symbol-decoding riddle to unlock the Grinch's secret sack code.
7. **Scene 7 — Final Showdown:** Unleash three bursts of Christmas cheer to defeat the Grinch and recover the remaining two presents.
8. **Scene 8 — Christmas Finale:** Return to the living room to unwrap all three presents together with confetti, sparkles, fanfare, and a personalized Christmas message.

## 📁 Project Structure

```text
operation-save-siya/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── games.css
├── js/
│   ├── script.js
│   ├── scenes.js
│   ├── animations.js
│   ├── grinch.js
│   ├── forest.js
│   └── games.js
└── assets/                  # Optional custom media
    ├── audio/
    │   └── christmas-theme.mp3
    └── models/
        └── grinch.glb
