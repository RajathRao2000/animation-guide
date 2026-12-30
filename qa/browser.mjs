import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { serve } from "./server.mjs";

const target = process.argv[2] || "chromium";
const nativeMotion = process.argv.includes("--system-motion");
const engine = { chromium, firefox, webkit, edge: chromium }[target];
assert.ok(engine, "Choose chromium, firefox, webkit or edge");

await serve(async (url) => {
  const browser = await engine.launch({
    channel: target === "edge" ? "msedge" : undefined,
    headless: !nativeMotion,
  });
  console.log(target, browser.version());
  try {
    const errors = [];
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      // null leaves the OS setting alone. It must be enabled by the test runner.
      reducedMotion: nativeMotion ? null : "no-preference",
    });
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const btn = (name, root = page) =>
      root.getByRole("button", { name, exact: true });
    const modal = page.getByRole("dialog");
    const seek = page.getByRole("slider");
    const search = page.getByRole("textbox");
    const open = (name) => btn("Open " + name).click();
    const count = async (n) =>
      assert.equal(await page.locator("article").count(), n);
    await page.goto(url);
    await btn("Open Line chart reveal").waitFor();
    await count(12);
    // Captions and controls can move while the bundled web fonts load.
    // Wait for the real fonts and a painted layout before testing clicks.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    });
    console.log(
      "Gallery ready",
      await page.evaluate(() => Math.round(performance.now())),
      "ms",
    );
    if (!nativeMotion) {
      // The regression case requires at least two saved entries. Removing one
      // must change both the list behind the dialog and its navigation controls.
      await btn("Save Line chart reveal").click();
      await btn("Save Row reordering").click();
      await btn("Save Live price update").click();
      await btn("Dark mode").click();
      await btn("2 columns").click();
      await page.reload();
      await btn("Light mode").waitFor();
      assert.equal(await btn("2 columns").getAttribute("aria-pressed"), "true");
      await page.getByRole("button", { name: /^Saved/ }).click();
      await count(3);
      await open("Row reordering");
      await btn("Unsave Row reordering", modal).click();
      assert.equal(await modal.locator("h2").innerText(), "Live price update");
      assert.equal(
        await modal.locator(".pair-actions span").innerText(),
        "2 / 2",
      );
      await btn("Next example").click();
      assert.equal(await modal.locator("h2").innerText(), "Line chart reveal");
      await btn("Unsave Line chart reveal", modal).click();
      assert.equal(await modal.locator("h2").innerText(), "Live price update");
      assert.equal(await btn("Next example").count(), 0);
      await btn("Unsave Live price update", modal).click();
      await btn("Browse gallery").waitFor();
      assert.equal(await modal.count(), 0);
      await count(0);
      await btn("Browse gallery").click();
      await btn("Resources").click();
      assert.equal(await page.locator("a.ref").count(), 16);
      for (const term of ["charts", "chart", "CHARTS"]) {
        await search.fill(term);
        assert.equal(
          await page.locator("a.ref strong").innerText(),
          "Chart.js animations",
        );
      }
      await btn("Gallery").click();
      await btn("Websites").click();
      await count(8);
      await open("Product spotlight");
      await btn("Pause", modal).waitFor();
      await btn("Replay", modal).waitFor();
      assert.equal(await seek.inputValue(), "1100");
      await seek.press("Home");
      await seek.press("ArrowRight");
      const t = Number(await seek.inputValue());
      assert.ok(t > 0 && t < 1100);
      await page.getByLabel("Playback speed").selectOption("0.5");
      await btn("Play", modal).click();
      await btn("Pause", modal).click();
      await btn("Play", modal).waitFor();
      await page.keyboard.press("Escape");
      await modal.waitFor({ state: "hidden" });
      await btn("Data apps").click();
      console.log(
        "PASS bookmarks, search, overlay, speed, seeking and keyboard",
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload();
    }
    // Record the slider over multiple frames, so a brief autoplay cannot
    // masquerade as a successful static final frame.
    assert.equal(
      await page.evaluate(
        () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      ),
      true,
    );
    await open("Upload progress");
    const values = await seek.evaluate(async (input) => {
      const samples = [];
      for (let i = 0; i < 12; i++) {
        await new Promise(requestAnimationFrame);
        samples.push(input.value);
      }
      return samples;
    });
    assert.ok(
      values.every((v) => v === "1500"),
      "Unexpected autoplay: " + values,
    );
    await btn("Replay", modal).click();
    await btn("Pause", modal).waitFor();
    assert.ok(Number(await seek.inputValue()) < 1500);
    await btn("Replay", modal).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "PASS reduced motion and explicit replay",
      nativeMotion ? "OS" : "emulated",
    );
  } finally {
    await browser.close();
  }
});
