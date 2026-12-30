import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import { serve, out } from "./server.mjs";

const engine = process.argv[2] || "chromium";
const sizes = [
  [320, 568],
  [360, 800],
  [390, 844],
  [412, 915],
  [844, 390],
  [768, 1024],
  [1024, 768],
];
const issues = [];
await serve(async (url) => {
  const browser = await { chromium, webkit }[engine].launch();
  try {
    console.log(engine, browser.version());
    for (const [width, height] of sizes) {
      // This tests browser touch events and responsive CSS, not physical hardware.
      const context = await browser.newContext({
        viewport: { width, height },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      page.setDefaultTimeout(4500);
      const button = (name) => page.getByRole("button", { name, exact: true });
      const snap = async (label) =>
        page.screenshot({
          path: out + engine + "-" + width + "-" + label + ".png",
          animations: "disabled",
        });
      page.on("pageerror", (e) => issues.push([width, e.message]));
      const checkLayout = async (label) => {
        const geometry = await page.evaluate(() => {
          const root = document.documentElement;
          const el =
            document.querySelector("dialog[open] .detail-scroll") || root;
          const cols = document.querySelector(".gallery");
          return {
            overflow: Math.max(
              root.scrollWidth - root.clientWidth,
              el.scrollWidth - el.clientWidth,
            ),
            columns:
              cols &&
              getComputedStyle(cols).gridTemplateColumns.split(" ").length,
          };
        });
        if (geometry.overflow > 1) issues.push([width, label, geometry]);
        if (label === "gallery")
          assert.equal(
            geometry.columns,
            width <= 610 ? 1 : width <= 955 ? 2 : 3,
          );
      };
      try {
        await page.goto(url);
        await page.locator("article").first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        await checkLayout("gallery");
        await snap("gallery");
        assert.equal(await page.locator("article").count(), 12);
        await button("Tables").tap();
        assert.equal(await page.locator("article").count(), 3);
        await button("All").tap();
        await button("Filter by style: All styles").tap();
        await page
          .locator(".style-list button")
          .filter({ hasText: "Smooth" })
          .tap();
        assert.equal(await page.locator("article").count(), 4);
        await button("Open Line chart reveal").tap();
        await page.locator("dialog .main-play[title=Pause]").waitFor();
        await page.locator("dialog .main-play[title=Replay]").waitFor();
        await checkLayout("player");
        await snap("player");
        const range = page.getByRole("slider");
        await range.scrollIntoViewIfNeeded();
        const box = await range.boundingBox();
        await page.touchscreen.tap(
          box.x + box.width * 0.5,
          box.y + box.height / 2,
        );
        const time = Number(await range.inputValue());
        assert.ok(Math.abs(time - 475) < 40, "Tap to seek failed: " + time);
        assert.ok(box.height >= 24, "Slider needs a usable touch target");
        // Touch drag events are only available through Chromium's DevTools protocol.
        if (engine === "chromium") {
          const session = await context.newCDPSession(page);
          const touch = (type, fraction) =>
            session.send("Input.dispatchTouchEvent", {
              type,
              touchPoints:
                fraction == null
                  ? []
                  : [
                      {
                        x: box.x + box.width * fraction,
                        y: box.y + box.height / 2,
                      },
                    ],
            });
          await touch("touchStart", 0.5);
          for (const fraction of [0.6, 0.7, 0.8])
            await touch("touchMove", fraction);
          await touch("touchEnd");
          await session.detach();
          const afterDrag = Number(await range.inputValue());
          assert.ok(
            afterDrag > 700 && afterDrag < 900,
            "Drag to seek failed: " + afterDrag,
          );
        }
        await page.locator("dialog .main-play").tap();
        await page.locator("dialog .main-play[title=Replay]").waitFor();
        await page.locator("dialog .save").tap();
        await button("Next example").tap();
        await page.getByRole("dialog", { name: "Row reordering" }).waitFor();
        await button("Close").tap();
        await page.getByRole("button", { name: /^Saved/ }).tap();
        assert.equal(await page.locator("article").count(), 1);
        await button("Unsave Line chart reveal").tap();
        await button("Browse gallery").tap();
        await button("Websites").tap();
        await button("Open Product spotlight").tap();
        await page.locator("dialog .main-play[title=Pause]").waitFor();
        await page.locator("dialog .main-play[title=Replay]").waitFor();
        await checkLayout("product");
        await snap("product");
        await button("Close").tap();
        await button("Resources").tap();
        await checkLayout("resources");
        const input = page.getByRole("textbox");
        await input.tap();
        await input.fill("scroll");
        await page.locator("main a.ref").first().waitFor();
        assert.equal(await page.locator("main a.ref").count(), 2);
        await checkLayout("search");
        await snap("search");
        await button("Clear search").tap();
        await button("Dark mode").tap();
        await button("Gallery").tap();
        await checkLayout("dark");
        await snap("dark");
        console.log("PASS touch", width, height, "seek", time);
      } catch (err) {
        issues.push([
          width,
          err.message.slice(0, 400),
          err.stack.split("\n").find((l) => l.includes("mobile.mjs")),
        ]);
        await snap("error").catch(() => {});
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
});
console.log("Mobile issues", JSON.stringify(issues));
assert.deepEqual(issues, []);
