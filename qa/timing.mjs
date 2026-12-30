// A deterministic clock lets us test all speeds without sleeping or relying on
// the runner's refresh rate. Real frame sampling lives separately in profile.mjs.
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
import assert from "node:assert/strict";
import { items } from "../src/data.js";
import { serve } from "./server.mjs";

await serve(async (url) => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      let id = 0,
        now = 0;
      const callbacks = new Map();
      window.requestAnimationFrame = (fn) => {
        callbacks.set(++id, fn);
        return id;
      };
      window.cancelAnimationFrame = (id) => callbacks.delete(id);
      window.advanceFrame = (ms) => {
        now += ms;
        // Work scheduled by a callback belongs to the next frame.
        const pending = [...callbacks.values()];
        callbacks.clear();
        pending.forEach((fn) => fn(now));
        return callbacks.size;
      };
    });
    await page.goto(url);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const slider = page.getByRole("slider");
    const play = page.locator("dialog .main-play");
    const step = (ms) => page.evaluate((ms) => window.advanceFrame(ms), ms);
    let count = 0;
    for (const section of [0, 1]) {
      if (section) await button("Websites").click();
      const group = items.filter((item) => item.section === section);
      await button("Open " + group[0].name).click();
      for (const { name, duration } of group) {
        assert.equal(await page.locator("dialog h2").innerText(), name);
        assert.equal(+(await slider.inputValue()), duration);
        for (const rate of [0.25, 0.5, 1, 1.5, 2]) {
          await page.getByLabel("Playback speed").selectOption(String(rate));
          await play.click();
          await step(0);
          await step(100);
          await page
            .locator('dialog input[type="range"][value="' + 100 * rate + '"]')
            .waitFor({ timeout: 2500 });
          assert.equal(
            +(await slider.inputValue()),
            100 * rate,
            name + " at " + rate,
          );
          await play.click();
          assert.equal(await step(300), 0);
          assert.equal(+(await slider.inputValue()), 100 * rate);
          await slider.press("Home");
          await slider.press("ArrowRight");
          assert.equal(+(await slider.inputValue()), 1);
          await play.click();
          await step(0);
          assert.equal(await step(duration / rate), 0);
          await page
            .locator('dialog button[title="Replay"]')
            .waitFor({ timeout: 2500 });
          assert.equal(+(await slider.inputValue()), duration);
          count++;
        }
        await button("Next example").click();
      }
      assert.equal(await page.locator("dialog h2").innerText(), group[0].name);
      await button("Close").click();
    }
    console.log("PASS", count, "deterministic playback cases");
    await button("Resources").click();
    const received = page.waitForEvent("download");
    await page.getByRole("link", { name: "Download React source" }).click();
    const download = await received;
    assert.equal(download.suggestedFilename(), "motion-index-react.zip");
    const archive = unzipSync(await readFile(await download.path()));
    for (const filename of [
      "src/main.jsx",
      "src/main.css",
      "src/data.js",
      "src/Scenes.jsx",
      "src/scenes.css",
      "package.json",
      "package-lock.json",
      "validate.mjs",
      "public/scenes.webp",
    ]) {
      const expected = await readFile(
        new URL("../" + filename, import.meta.url),
      );
      assert.ok(
        expected.equals(archive["motion-index/" + filename]),
        "Source mismatch in " + filename,
      );
    }
    console.log("PASS source download matches checkout");
  } finally {
    await browser.close();
  }
});
