[![Gary, a worried cartoon heart, next to the word Hemogoblin](web/img/share.jpg)](https://nearbycoder.github.io/hemogoblin/)

# Hemogoblin

This is Gary. He's a heart. Poke him until the entire universe is full of blood.

**[Play it](https://nearbycoder.github.io/hemogoblin/play/)** or [read the brochure](https://nearbycoder.github.io/hemogoblin/). It installs on Android, iPhone and computers from the browser, works offline and saves on your device.

A clicker game with 20 businesses, 222 upgrades with 222 different drawings, 182 trophies, 24 marrow grafts, leeches, zits, golden clots, and an end. The rules, the gore physics and the 3D models are written in [Blood](https://blood-lang.org/) and compiled to one WebAssembly file with no imports. There are no model files: Gary is sculpted from equations while the page loads.

| ![Gary covered in leeches on a computer](web/img/shot-wide.jpg) | <img src="web/img/shot-tall.jpg" width="260" alt="Gary on a phone"> |
|---|---|

It's cartoon gore, but there is a lot of it. Settings has a Ketchup Mode, a screen shake switch and separate volumes. Holding a finger on Gary pokes him slowly, so nobody needs a new wrist.

## Maximum Blood

The observable universe holds about 7.1 × 10⁸⁷ drops. That is the finish line, and it can be reached. `tools/balance.mjs` plays the real WebAssembly with three robot players:

| Player | Plays | Reaches Maximum Blood |
|---|---|---|
| casual | 3 visits of 10 minutes a day | day 238, 120 hours of play |
| keen | 6 visits of 20 minutes a day | day 52, 105 hours of play |
| unhinged | 16 hours a day | day 34 |

The robots buy the best payback and never forget a clot. You will be slower. CI fails if the keen one can no longer finish.

## Where things are

| | |
|---|---|
| [`core/game.blood`](core/game.blood) | Production, poking, clots, leeches, zits, prestige |
| [`core/content.blood`](core/content.blood) | Every price. The jokes are in [`web/js/content.js`](web/js/content.js) |
| [`core/upgrades.blood`](core/upgrades.blood) | What each upgrade does: 18 kinds of effect, from teaming up buildings to eruptions |
| [`core/sculpt.blood`](core/sculpt.blood) | Gary, the goblin, the leeches and the duck as signed distance fields, turned into meshes |
| [`core/gore.blood`](core/gore.blood) | 900 droplets that fly, stick and run, and a pool with waves |
| [`core/save.blood`](core/save.blood) | Saves, and refusing damaged ones |
| [`core/abi.blood`](core/abi.blood) | The WebAssembly surface. [`web/js/core.js`](web/js/core.js) is the other half |
| [`web/js/gary.js`](web/js/gary.js) | Gary's 48 springs and his moods. Also the flat Gary, for devices that can't do 3D |
| [`web/js/theatre.js`](web/js/theatre.js), [`shaders.js`](web/js/shaders.js) | The WebGL 2 renderer: wet flesh, shadows, blood that soaks in, a pool that reflects |
| [`web/js/emblems.js`](web/js/emblems.js) | One drawing per upgrade |
| [`audio/script.json`](audio/script.json) | Every line, squelch and tune, with the prompt that made it |

## Run it

The compiled WebAssembly is in the repo, so any static server works.

```sh
python3 -m http.server -d web 8000
```

Open <http://localhost:8000/play/>.

## Change it

You need [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28), Clang 16 or newer, `wasm-ld`, and Node 22 or newer for the tools. Blood is pre-release, so other versions may not compile this code.

```sh
(cd core && blood test)            # rules and physics
tools/build.sh                     # core/*.blood -> web/wasm/hemogoblin.wasm
node tools/balance.mjs keen        # how long does it take now?
node tools/calibrate.mjs           # refit the building payback table to a schedule
node tools/smoke.mjs               # play it in headless Chrome
```

Pushing to `main` tests, builds and deploys to GitHub Pages.

## Sound

All audio was rendered on one computer with open models: voices by Qwen3-TTS, effects by MOSS SoundEffect, music by ACE-Step. To re-render, queue `audio/script.json` on SFX Studio with `tools/audio-queue.py`, then run `tools/audio-pack.py`. If a sound file is missing the game squelches one together itself.

## Licence

MIT. The fonts, Rubik Wet Paint and Grandstander, are under the SIL Open Font License; the texts are in [`web/fonts`](web/fonts). This is a fan project and is not affiliated with the Blood language team.
