# Testing Motion Index

The examples below run from the **repository root**. Use Node.js 22.19 or newer and npm. Install the app and QA dependencies separately so a learner can run the gallery without installing browser tools.

## First run

```sh
npm ci
npm test
npm run build
npm ci --prefix qa
cd qa
npx playwright install chromium firefox webkit
cd ..
node qa/browser.mjs chromium
```

On Linux, replace the install command with `npx playwright install --with-deps chromium firefox webkit` if browser system libraries are missing. Rebuild after changing the app. Each script serves `dist` on a temporary loopback port and closes it on exit.

## What to read first

1. **Follow one frame** in [usePlayback](../src/main.jsx). At 0.5×, 100 ms of elapsed time should advance the slider by 50 ms. [timing.mjs](timing.mjs) supplies those timestamps itself. Try doubling the multiplier in the hook, rebuilding, and running the test. Undo the change when you finish.
2. **Reproduce a bug** in [browser.mjs](browser.mjs). When you remove the middle of three saved examples, the next one takes its place. The counter reads 2 / 2. The test checks that the old example never returns and the last removal closes the dialog.
3. **Inspect a narrow layout** in [mobile.mjs](mobile.mjs). A page can fit its viewport while an inner dialog still scrolls horizontally. Compare each element's scroll width and client width. Try replacing the narrow layout's `minmax(0, 1fr)` track with `1fr` and removing the slider width override.
4. **Study the result** in [profile.mjs](profile.mjs). The slider can land on the correct end time even if the browser skipped frames. Read the measured intervals as a separate check from the deterministic clock.

## Commands

| Command | Coverage |
| --- | --- |
| `npm test` | 11 renders of each of 20 scenes, valid resource keys, style coverage and the initial gallery |
| `node qa/browser.mjs firefox` | Bookmarks, persisted settings, keyboard navigation, search, reduced motion and manual replay. Also accepts `chromium`, `webkit` and `edge` |
| `node qa/timing.mjs` | All five rates, pause, seek and resume for each scene. Verifies the downloaded archive against the checkout |
| `node qa/mobile.mjs chromium` | Seven phone and tablet sizes. Touch taps, dragging the timeline, search, filters, bookmarks, screenshots and overflow |
| `node qa/mobile.mjs webkit` | The same viewport and tap checks. The drag simulation uses a Chromium-only interface |
| `node qa/profile.mjs` | axe accessibility checks and real-time Chromium animation samples |
| `node qa/audit.mjs` | Lighthouse mobile and desktop reports. Requires Google Chrome |
| `node qa/safari.mjs` | Native Safari playback, navigation, saving and search on macOS with Safari Remote Automation enabled |

Edge uses the installed Microsoft Edge browser. The Windows CI job also runs [windows-motion.ps1](windows-motion.ps1) on a disposable hosted worker. It reads and disables Windows animation effects, checks the browser preference, runs a manual replay and restores the original setting. For a local check on Windows, turn off **Settings → Accessibility → Visual effects → Animation effects** and run `node qa/browser.mjs edge --system-motion`. Restore your preferred setting afterwards.

## Inspect the evidence

The [Browser checks workflow](https://github.com/RajathRao2000/animation-guide/actions/workflows/qa.yml) can be started in GitHub Actions. The default builds a preview of the selected revision. Select the live option to test GitHub Pages. Use the deployed revision so the source comparison is meaningful. Pushes to `qa/gallery-browsers` check a preview and pushes to `qa/live` check the deployment.

The workflow keeps screenshots and audit reports for seven days. Locally these appear in `qa/results/`. Open a screenshot at its original size. Check the model label beside the headphones, the right edge of the player, the focus outline, and the search field in the header. Check the same actions with a finger on a real phone when possible. A simulated touch viewport cannot reproduce a phone's keyboard, GPU, or operating system.

- **frames.json** records the rate of animation frame callbacks, the 95th percentile interval in milliseconds, intervals over 50 ms, and distinct observed slider values during each replay. These depend on the runner. They do not measure GPU presentation or guarantee performance on another device.
- **accessibility.json** separates automated violations from findings that need human review, such as contrast over a photograph. The two artwork scans temporarily hide the transparent controls so the scanner can inspect the text below them. The ordinary scans keep every control visible. Test keyboard focus and screen-reader output manually before claiming accessibility conformance.
- **lighthouse-mobile.html** and **lighthouse-desktop.html** record one lab run per profile. Check the URL, throttling and measured timings before comparing scores.
