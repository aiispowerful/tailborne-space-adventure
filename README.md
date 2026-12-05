# TAILBORNE

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/aiispowerful/tailborne-space-adventure/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/aiispowerful/tailborne-space-adventure/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![License: MIT](https://img.shields.io/badge/License-MIT-7dffb0?style=flat-square)](./LICENSE)

**Your home is a dying comet. Five passes of the sun left. Find a world worth leaving it for.**

TAILBORNE is a 2D Canvas space exploration game built with zero external dependencies and offline ES modules. You pilot **Pip**, a tethered coral seed-pod skiff launched from **Mother Wend**—a comet on a fixed elliptical orbit with five perihelion passes remaining—to scan worlds, land the **Burrowmoth** rover, log discoveries in the **TAIL LOG**, and confirm all three **HOME MARKS** (`WATER`, `AIR`, `WARMTH`) on one world before Mother Wend breaks apart.

---

## Run Locally

Requires **Node.js 22+** and a desktop browser (such as Chrome).

```sh
node serve.ts
```

Then open `http://localhost:8080` in your browser.

---

## Controls

### Flight & System Map (`orbit`)
- `W` / `A` / `D` / `S` (or Arrow keys): Thrust, turn, and retro burn (burns **ICE**)
- `CLICK` a world: Plot predicted trajectory and check **ICE** cost, travel days, and comet catch window
- `Q`: Reel back to **Mother Wend** along the tether (docking refills **ICE** from comet mass)
- `SPACE`: Hold near a world to begin orbital scanning
- `E`: Land **Burrowmoth** on the nearby world
- `TAB`: Open the **Refit** bay while docked at Mother Wend (`1`–`4` to fit upgrades)
- `H`: Toggle controls help overlay
- `M`: Mute / unmute WebAudio synthesizer

### Orbital Scan (`scan`)
- `SPACE`: Hold to sweep the scan band and pin surface sites
- `E`: Land rover on the scanned world
- `R`: Leave orbit and return to the system map

### Landfall Surface (`landfall`)
- `A` / `D`: Drive **Burrowmoth**
- `W`: Hop
- `F`: Drill sample (drilling the **Vent Field** confirms `WARMTH`)
- `SPACE`: Sensor ping
- `E`: Return to **Pip** (near Pip or when battery is depleted)

---

## Core Mechanics

- **Tethered Orbit & Return Windows**: Every burn spends **ICE** (`60 t` max). Plan routes against Mother Wend's `D+9`, `D+18`, and `D+27` orbit markers so you can reel or fly back before she outruns your tether.
- **Rule-Changing Discoveries**:
  - **Ice Geyser (Saltgrave)**: Refills `+14 t ICE` in the field without docking
  - **Wreck of the *Lowly Hymn***: Salvages tether reel (`+20%` range)
  - **Brackwater Singing Rings**: Unlocks a sling lane (`-40%` burn)
  - **Beacon "Old Tally"**: Reveals 2 hidden outer worlds
  - **Dead City (Hesper Moth)**: Marks the **Vent Field** on **Oriel Fen**
  - **Relics (`×3`)**: Builds the **Heat Sail** to survive close solar passes
- **Hazards & Endings**: Hide in planet shadows during 3-day solar flare warnings and avoid the sun's **SCORCH LINE**. Confirm `WATER`, `AIR`, and `WARMTH` on one world to launch the **212 sleepers** (**HOME FOUND**), or lose to **LOST WITH THE COMET** (Pass 5) / **ADRIFT** (out of ICE).

---

## Screenshot Staging & Dossier Build

Preview deterministic scenes (`seed=7`) in the browser:
- `http://localhost:8080/?shot=orbit&seed=7`
- `http://localhost:8080/?shot=scan&seed=7`
- `http://localhost:8080/?shot=land&seed=7`
- `http://localhost:8080/?shot=home&seed=7`

Re-capture `screenshots/*.jpg` (requires Node 22 and Chrome):
```sh
node serve.ts
# in a second terminal:
node tools/capture-shots.mjs
```

Build `dossier.json` locally:
```powershell
$env:MAKEFUN_OUTPUT_DIR="out1"; node main.ts
Remove-Item Env:MAKEFUN_OUTPUT_DIR
```
