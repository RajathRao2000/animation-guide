import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import { writeFile } from "node:fs/promises";
import { serve, out } from "./server.mjs";
import assert from "node:assert/strict";

await serve(async (url) => {
  const chrome = await launch({
    chromeFlags: ["--headless=new", "--disable-dev-shm-usage"],
  });
  try {
    for (const mode of ["mobile", "desktop"]) {
      const { lhr, report } = await lighthouse(
        url,
        { port: chrome.port, output: "html", logLevel: "error" },
        mode === "desktop" ? desktopConfig : undefined,
      );
      await writeFile(out + "lighthouse-" + mode + ".html", report);
      assert.ok(!lhr.runtimeError, lhr.runtimeError?.message);
      const scores = Object.fromEntries(
        Object.entries(lhr.categories).map(([name, category]) => [
          name,
          Math.round(category.score * 100),
        ]),
      );
      console.log("Lighthouse", mode, JSON.stringify(scores));
      for (const key of [
        "first-contentful-paint",
        "largest-contentful-paint",
        "total-blocking-time",
        "cumulative-layout-shift",
        "speed-index",
      ]) {
        console.log(mode, key, lhr.audits[key].displayValue);
      }
      for (const category of Object.values(lhr.categories)) {
        for (const { id } of category.auditRefs) {
          const audit = lhr.audits[id];
          if (audit.score !== null && audit.score < 1)
            console.log(mode, "review", id, audit.displayValue ?? "");
        }
      }
    }
  } finally {
    await chrome.kill();
  }
});
