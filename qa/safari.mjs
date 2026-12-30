// Safari's native WebDriver runs on macOS. Playwright WebKit is tested separately.
import { Builder, By, until } from "selenium-webdriver";
import { serve } from "./server.mjs";
import assert from "node:assert/strict";

await serve(async (url) => {
  const driver = await new Builder().forBrowser("safari").build();
  const find = (selector) =>
    driver.wait(until.elementLocated(By.css(selector)), 7500);
  const hit = async (selector) => (await find(selector)).click();
  try {
    console.log("Safari", (await driver.getCapabilities()).getBrowserVersion());
    await driver.get(url);
    await find("article");
    assert.equal((await driver.findElements(By.css("article"))).length, 12);
    await hit('[aria-label="Open Line chart reveal"]');
    await find('dialog .main-play[title="Replay"]');
    await hit("dialog .main-play");
    await find('dialog .main-play[title="Pause"]');
    await hit("dialog .save");
    await hit('[aria-label="Next example"]');
    await driver.wait(
      until.elementTextIs(await find("dialog h2"), "Row reordering"),
      5000,
    );
    await hit('[aria-label="Close"]');
    await hit("nav button:nth-child(2)");
    await hit('[aria-label="Open Line chart reveal"]');
    await hit('dialog [aria-label="Unsave Line chart reveal"]');
    await find(".empty button");
    await hit("nav button:nth-child(3)");
    await (await find('input[aria-label="Search"]')).sendKeys("charts");
    await driver.wait(
      async () => (await driver.findElements(By.css("a.ref"))).length === 1,
      4000,
    );
    assert.equal(
      await (await find(".ref strong")).getText(),
      "Chart.js animations",
    );
    await hit(".logo");
    await hit(".switcher button:last-child");
    await find('[aria-label="Open Product spotlight"]');
    assert.equal((await driver.findElements(By.css("article"))).length, 8);
    console.log(
      "PASS native Safari playback, navigation, bookmarks and resource search",
    );
  } finally {
    await driver.quit();
  }
});
