import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { serve, out } from "./server.mjs";
import { items } from "../src/data.js";

await serve(async (url) => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const findings = {};
    const frames = [];
    await page.goto(url);
    await page.locator("article").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const scan = async (label) => {
      const { violations, incomplete } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      findings[label] = { violations, incomplete };
      console.log(
        "axe",
        label,
        violations.length,
        "violations",
        incomplete.length,
        "manual review",
      );
      for (const v of violations)
        console.log(
          label,
          "violation",
          v.id,
          JSON.stringify(
            v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
          ),
        );
    };
    // A transparent button over each preview can prevent axe from determining
    // the color behind the text. Keep the full scan and add a second pass for
    // the artwork alone, restoring the buttons before the next interaction.
    const scanArtwork = async (label) => {
      await page.locator(".gallery").screenshot({ path: out + label + ".png" });
      const style = await page.addStyleTag({
        content: ".media-open { visibility: hidden !important }",
      });
      try {
        await scan(label);
      } finally {
        await style.evaluate((el) => el.remove());
      }
    };
    await scan("gallery");
    await scanArtwork("data-artwork");
    await click("Filter by style: All styles");
    await scan("styles");
    await page.keyboard.press("Escape");
    await click("Dark mode");
    await scan("dark");
    await click("Open Line chart reveal");
    await scan("dark-player");
    await click("Close");
    await click("Light mode");
    await click("Websites");
    await scan("websites");
    await scanArtwork("website-artwork");
    await click("Resources");
    await scan("resources");
    await page.setViewportSize({ width: 360, height: 800 });
    await click("Gallery");
    await scan("phone");
    await click("Open Upload progress");
    await scan("phone-player");
    await click("Close");
    await writeFile(
      out + "accessibility.json",
      JSON.stringify(findings, null, 2),
    );
    await page.setViewportSize({ width: 1366, height: 768 });
    // Static previews isolate the active player from other animations. Manual
    // replay uses the same animation clock with either motion preference.
    for (const section of [0, 1]) {
      if (section) await click("Websites");
      for (const item of items.filter((i) => i.section === section)) {
        await click("Open " + item.name);
        const sample = await page
          .locator("dialog .main-play")
          .evaluate(async (button) => {
            const range = document.querySelector('dialog input[type="range"]');
            const times = [];
            const progress = new Set();
            button.click();
            do {
              times.push(await new Promise(requestAnimationFrame));
              progress.add(range.value);
            } while (
              (times.length < 3 || range.value !== range.max) &&
              times.at(-1) - times[0] < 5000
            );
            const gaps = times
              .slice(1)
              .map((t, i) => t - times[i])
              .sort((a, b) => a - b);
            return {
              fps: +((1000 * gaps.length) / (times.at(-1) - times[0])).toFixed(
                1,
              ),
              p95ms: +gaps[Math.ceil(0.95 * gaps.length) - 1].toFixed(1),
              over50ms: gaps.filter((ms) => ms > 50).length,
              positions: progress.size,
              finished: range.value === range.max,
            };
          });
        console.log("Frames", item.id, JSON.stringify(sample));
        frames.push({ id: item.id, ...sample });
        await click("Close");
      }
    }
    await writeFile(out + "frames.json", JSON.stringify(frames, null, 2));
    assert.ok(
      frames.every((f) => f.finished && f.positions > 1),
      "A replay stalled or skipped to the end",
    );
    assert.ok(
      Object.values(findings).every((row) => row.violations.length === 0),
      "Review axe results",
    );
  } finally {
    await browser.close();
  }
});
