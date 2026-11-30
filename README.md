# PlayPatch

A colorful, offline-friendly collection of six mini-games for kids. PlayPatch is a static HTML, CSS, and vanilla JavaScript site: there is no backend, account, analytics, or build step. Progress, nickname, settings, and high scores are stored in the browser's local storage.

## Run locally

Open `index.html` in a modern browser. For browsers that restrict JavaScript modules on `file://`, serve this folder with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

1. Put the contents of this folder in the root of a GitHub repository (or in the selected Pages source folder).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the branch and folder containing `index.html`, then save.
4. Open the published Pages URL. All project files use relative paths, and no server-side configuration is required.

The site has no external assets or dependencies and its game logic works offline once the page files are available locally.

## Included features

- Home, game library, player dashboard, badge garden, and local high-score views.
- Memory Match, Math Challenge, Word Builder, Color Catch, Number Puzzle, and Animal Quiz.
- Category/search/difficulty filters, XP and levels, daily bonus, streaks, badges, sound toggle, and local best scores.
- Responsive layout, keyboard focus styles, reduced-motion support, semantic landmarks, and accessible labels.
- A locally sorted high-score table showing best scores, stars, and completed rounds by game.

## Local data

PlayPatch stores its profile under the `playpatch.save.v1` key in local storage. It is local to the current browser and device; clearing browser site data removes it. Nicknames and scores are not uploaded or shared.
