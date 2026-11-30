# PlayPatch Preschool Learning Portal

A responsive React + Vite learning portal for children aged 2–5. It includes 101 static learning activities, a shared game engine, progress and reward systems, parent reporting, daily challenges, theme management, and Local Storage persistence.

## Run locally

```sh
npm install
npm run dev
```

Open the local Vite URL.

## Build

```sh
npm run build
npm run preview
```

The generated `dist/` folder is a fully static site.

## Deploy to GitHub Pages

1. Push this project to a GitHub repository.
2. Open **Settings → Pages**.
3. Choose GitHub Actions or deploy the contents of `dist/` from a branch.
4. Vite uses relative asset URLs and HashRouter, so route navigation remains compatible with project Pages URLs.

## Architecture

- `src/App.jsx`: route configuration and lazy-loaded game page
- `src/components/Layout.jsx`: shared navigation and page shell
- `src/context/ThemeContext.jsx`: light/dark theme and high-contrast state
- `src/data/games.js`: 101-game catalog
- `src/pages/GamePlay.jsx`: reusable category-aware activity engine
- `src/pages/ClassicTicTacToe.jsx`: app-integrated classic game and profile rewards
- `src/storage/profile.js`: Local Storage profile, XP, coins, stars, streak, and history
- `src/pages/`: Home, library, achievements, daily, parent, progress, rewards, learning path, settings, offline, and leaderboard

## Preservation

The existing standalone six-game folders and Tic Tac Toe folder remain in the repository. They use independent HTML/CSS/JavaScript and continue to be directly deployable:

- `memory-match/`
- `math-challenge/`
- `word-builder/`
- `color-catch/`
- `number-puzzle/`
- `animal-quiz/`
- `tic-tac-toe/`
