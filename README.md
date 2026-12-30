# Motion Index

A visual reference for twenty UI transitions. The data and people in the previews are illustrative. No API keys or accounts are required.

## Try it locally

Use Node.js 22 or newer with npm. Open a terminal in this folder.

    npm install
    npm run dev

Open the local URL printed by Vite. For a production build use `npm run build`. The result is in dist. Both commands generate the gallery's downloadable source archive from a fixed list of public files.

## How to study a pattern

Open a card and set the speed to 0.25×. Drag the timeline to see the initial, intermediate and final states. For instance, compare **Row reordering** to **Filter transition**. What changes when a row leaves the set instead of moving to a new rank?

1. Find the pattern by title in src/data.js. Its id, duration and notes are there.
2. Find the id in the scenes map at the bottom of src/Scenes.jsx. Each React component takes one prop, p, between 0 and 1. The scene is deterministic so you can scrub it in either direction.
3. Inspect the component and its rules in src/scenes.css. The gallery scales each 400 × 274 composition as a unit. That sizing is for demonstrations. In a product, apply the technique to your own responsive markup and real application state.
4. Try changing the easing and duration independently. For example, swap out(p) for smooth(p) in Revenue, then compare 350ms and 950ms. When do the labels become harder to follow?

## Controls and implementation

- src/main.jsx contains usePlayback, Canvas, the detail player and gallery controls. The animation clock uses requestAnimationFrame. Changing speed preserves the current position.
- The gallery respects prefers-reduced-motion for automatic previews. Manual replay remains available. A modal can be closed with Escape. Use left and right to change examples while focus is outside the slider or speed menu.
- Search with / or Ctrl/Cmd+K. Bookmarks, colour mode and grid preferences use this browser's local storage.
- npm test checks the demonstration output at eleven points per timeline using React server rendering. It does not test a real browser.
- Run npm run build after editing if you want to refresh the download archive.

The gallery uses React, Lucide React, Inter and Manrope. The portrait and editorial sheets are generated illustrations. Some resources lead to third-party websites.

## Deploy to GitHub Pages

The production build uses relative asset paths, so it works both at a site root and at a project subpath like `/animation-guide/`. This repository includes a GitHub Actions workflow that tests, builds, and deploys on pushes to `main`. In the repository's Settings → Pages → Build and deployment, select **GitHub Actions** as the source. If necessary, run the workflow manually from the Actions tab.

## Study the tests

Start with `npm test`. Then follow [the browser testing guide](https://github.com/RajathRao2000/animation-guide/tree/main/qa) in the full repository. The in-app ZIP contains the React project and its rendering checks. Clone the repository for the browser scripts and CI configuration.

For a small debugging exercise, save three demos, open the middle one from **Saved** and remove it from the player. Predict which item appears and how the counter changes. Compare `toggleInPlayer` in `src/main.jsx` with the assertions in `qa/browser.mjs`. Notice how the player and gallery both use the same filtered array.
