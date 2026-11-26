# GAYANE WORLD — Mi vida, mis aventuras

*Vive, viaja, baila, aprende y descubre.* · *Ապրիր, ճանապարհորդիր, պարիր, սովորիր և բացահայտիր։*

3D life-sim / open-world game for learning Spanish (UI and content in Spanish, tap any word for Armenian translation + Spanish voice).

## Run

```bash
npm install
npm run dev
```

## Build / deploy (Vercel)

```bash
npm run build
```

On Vercel: import the repo, framework **Vite**, build `npm run build`, output `dist` (already set in `vercel.json`).

## Controls
- Desktop: WASD / arrows to move, Shift to run, E / Space to interact, drag mouse to rotate camera, wheel to zoom.
- Mobile/tablet: on-screen joystick, ✋ button, swipe to rotate, pinch to zoom.

## What's inside
- Open 3D town (Villa Rosa) with day/night cycle, weather, cars, pedestrians, park, plaza, café, cinema.
- Interiors: apartment (10 chores, cooking, pets, wardrobe, diary, upgrades), supermarket, sport & dance centre, mall, airport.
- 11 travel destinations (Madrid, Barcelona, Valencia, Sevilla, Málaga, Granada, Bilbao, París, Roma, Lisboa, Buenos Aires) with hotel, metro, museum, souvenir shop, photo spot and landmark.
- Non-linear dialogs with free-text answers + practice after each dialog.
- 60 story missions in 6 chapters, daily tasks, achievements, passport, souvenirs.
- 20 mini-games with A1–B2 levels, hints, explanations and restart.
- Rhythm dance game (salsa, bachata, flamenco, hip-hop, contemporary, competition) with generated music.
- Diary with automatic correction and Armenian explanations; personal dictionary; mistake history.
- Progress saved in localStorage. Story and free modes.

## Code map
- `src/world/` — 3D scenes (React Three Fiber), player, camera, NPCs, landmarks
- `src/ui/` — HUD, dialogs, activities, menus
- `src/games/` — 20 mini-games
- `src/data/` — vocabulary, phrases, dialogs, missions, cities, catalog
- `src/lib/` — speech (Web Speech API), audio/music (Web Audio), conjugator, sentence checker
