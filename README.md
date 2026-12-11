# Operation: Save Siya's Christmas 🎄

A personalized, cinematic 3D Secret Santa Christmas adventure built for Siya using HTML, CSS, ES Modules JavaScript, and Three.js—optimized for desktop and mobile browsers and deployable directly on GitHub Pages.

## ✨ What's New in Cinematic v3

- **Cinematic Presentation Across All 8 Scenes:** Widescreen movie letterbox bars engage smoothly during cutscenes (Scene 2 Heist, Scene 3 Forest Trail, Scene 7 Defeat).
- **Enhanced 3D Living Room:** Warm PMREM studio reflections, volumetric winter moonlight shaft through the 4-pane window, festive doorway garland with twinkling lights, 8-tier pine tree with clearcoated glass baubles and fairy-light halos, carved brick fireplace with rising sparks, candles, and `"S"` monogram stocking, hot-cocoa & cookie side table, and patterned openable gift boxes that reveal rising golden mystery stars in Scene 8.
- **Overhauled Moonlit Snowy Forest:** 118 snow-laden pine trees rendered with `THREE.InstancedMesh` for a dense Pixar-style winter valley at 60fps, distant snow-capped alpine mountains, shimmering Aurora Borealis curtains, rustic snow-dusted trail fence posts, warm storybook lanterns, floating golden fireflies, and the Grinch's snowy hideout camp (getaway sleigh, crate, and green lantern).
- **Expressive 3D Grinch Rig:** Tactile procedural fur, shearling trim, velvet coat, woven burlap sack, blinking eyelids, and live facial expressions (`mischief`, `smug`, `reluctant`, `shock`, `defeat`) with animated eyebrow shapes, shocked "O" mouth, and hand gestures.
- **Upgraded Mini-Games & Final Showdown:** Challenge progress tracker (`1 · Wordle`, `2 · Crossword`, `3 · Mystery`), beveled 3D-feel tiles, a 3D emerald mischief shield around the Grinch that cracks and shatters with 3D golden starburst particles and snow shockwaves in Scene 7, plus a dedicated polyphonic celesta & sleigh-bell Web Audio engine (`js/audio.js`).
- **Performance Optimizations:** `THREE.InstancedMesh` batching (forest pines, fence posts, wreath fronds/berries), shared materials & geometries, zero per-frame garbage-collection allocations in the render loop, adaptive mobile shadow/DPR scaling, and automatic pause when switching browser tabs.

## 💻 Local Preview

1. Extract `operation-save-siya-cinematic-v3.zip`.
2. Open the `operation-save-siya` folder in your terminal (on Windows, click the File Explorer address bar, type `cmd`, and press **Enter**).
3. Run:
   ```bash
   python -m http.server 8000
   ```
4. Open `http://localhost:8000` in Chrome.

## 🎨 Optional Customizations

- **Edit Siya's Finale Message:** Update `FINALE_MESSAGE` at the top of `js/script.js`.
- **Add Background Christmas Music:** Place your track at `assets/audio/christmas-theme.mp3` and set `USE_CUSTOM_MP3 = true;` at the top of `js/script.js`.
- **Use a Custom Rigged 3D Grinch Model:** Place your `.glb` at `assets/models/grinch.glb` and set `USE_CUSTOM_GLB = true;` near the bottom of `js/grinch.js`.

## 🚀 Deploy to GitHub Pages

1. Upload the **contents** of `operation-save-siya/` (`index.html`, `README.md`, `css/`, `js/`, `assets/`) to the root of a Public GitHub repository.
2. Go to **Settings → Pages** → **Deploy from a branch** → select `main` and `/ (root)` → **Save**.
