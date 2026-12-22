# OOPS! JUST ONE MORE.

**Tagline:** *One more minute. One more reel. There goes your time.*

A brutalist 3D everyday-life simulation game built for **LARPATHON (December 22, 2026)** about procrastination, distractions, and the temptation to do something *just one more time*.

## Official Colour Palette

- **Electric Lime:** `#B7FF72`
- **Deep Forest:** `#18251D`
- **Concrete Sage:** `#737B70`
- **Warm White:** `#F1F2E9`
- **Dark Charcoal:** `#111512`

## Core Features

- **Explorable 3D Brutalist Apartment** (`React Three Fiber` + `Three.js` + `Drei`) with Study Desk, Car Game Rig, Bedroom, Reading Corner, Living Room (Phone + TV), and Bathroom/Prep area.
- **Selectable Male & Female Streetwear Characters** with identical capabilities, oversized hoodies, cargo pants, sneakers, and activity animations (walk, sit, study, read, game, scroll, watch, rest, prep).
- **Player Chooses, Character Experiences:** Clicking an activity or beacon physically walks the character to the station and frames the camera around it.
- **Playable Embedded 3D Car Racing Mini-Game (`APEX SLAB`):** Lane-dodging racing mini-game with steering (`A/D`, Arrow keys, or touch buttons), lime pickups, wall obstacles, crash/finish states, and *"Just One More Round"* vs *"Stop & Back to Study"*.
- **5 Playable Scenarios + Full Day Sandbox:**
  1. **Just Five More Minutes** (Alarm snooze trap)
  2. **Just One Reel** (Finite original `LOOPR` short-video feed)
  3. **I'll Start in Five Minutes** (Study desk vs distractions)
  4. **One More Episode** (Fictional `SECTOR NINE` TV cliffhangers)
  5. **Get Ready Already!** (4-step morning routine against the clock)
- **Consequence, Status & Habit Awareness:** Visible clock, Energy, Health, Study Progress, Reading Progress, Routine Score, daily schedule, end-of-day reflection, practical takeaway, XP/levels, achievements, and persistent `localStorage` save.
- **Customisation:** Unlock and equip outfits and brutalist apartment decor (floor lamp, rug, planter, typographic poster, shelf light) live in 3D.
- **Procedural Audio:** Built-in Web Audio API sound effects with mute toggle (no external asset dependencies).

## Tech Stack

- React 18 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Zustand (with `persist` middleware)
- Tailwind CSS + Lucide React

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Controls

- **Move:** `WASD` or Arrow keys (or mobile D-pad)
- **Quick Activity Switch:** Keys `1`–`7`, bottom dock buttons, or click 3D world beacons
- **Car Game:** `A`/`D` or `←`/`→` (or on-screen buttons)
- **Pause:** `Escape`

## Project Structure

```
src/
  data/         # Activities, 5 scenarios, finite LOOPR/TV/Study content, outfits & decor
  store/        # Zustand game state, time/consequence engine, localStorage persistence
  systems/      # Procedural Web Audio synthesizer
  components/
    scene/      # ApartmentScene, PlayerCharacter, CameraRig, CarRaceScene
    activities/ # Study, Read, CarGameHUD, SocialFeed (LOOPR), TV Show, Rest, GetReady
    ui/         # Title, CharacterSelect, ScenarioSelect, GameHUD, Pause, Results, Customise, Progress, Settings
```
