import { build, transform } from "esbuild";
import { readFileSync, unlinkSync } from "node:fs";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { items, styles, resources, categories } from "./src/data.js";
const path = ".scene-check.mjs";
try {
  await build({
    entryPoints: ["src/Scenes.jsx"],
    platform: "node",
    packages: "external",
    bundle: true,
    format: "esm",
    loader: { ".css": "empty" },
    outfile: path,
  });
  const { default: Scene } = await import("./" + path);
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  const css = readFileSync("src/scenes.css", "utf8");
  let count = 0;
  for (const item of items) {
    assert.ok(
      styles[item.style] && resources[item.resource] && resources[item.related],
    );
    assert.ok(categories[item.section].includes(item.category));
    assert.ok(css.includes(".sc-" + item.id) || item.section === 1);
    const frames = new Set();
    for (let i = 0; i <= 10; i++) {
      const html = renderToStaticMarkup(
        React.createElement(Scene, { item, p: i / 10 }),
      );
      assert.ok(!/NaN|Infinity|undefined/.test(html), item.id + " at " + i);
      assert.ok(html.includes("sc-" + item.id));
      frames.add(html);
      count++;
    }
    assert.ok(frames.size > 3, item.id + " should animate");
  }
  for (const section of [0, 1])
    for (const name of Object.keys(styles))
      assert.ok(items.find((i) => i.section === section && i.style === name));
  await transform(readFileSync("src/main.jsx", "utf8"), { loader: "jsx" });
  console.log(
    count +
      " frames verified across " +
      items.length +
      " animations. All resource keys and style groups present.",
  );
} finally {
  try {
    unlinkSync(path);
  } catch {}
}
try {
  await build({
    entryPoints: ["src/main.jsx"],
    platform: "node",
    packages: "external",
    bundle: true,
    format: "esm",
    loader: { ".css": "empty" },
    external: ["@fontsource-variable/*"],
    plugins: [
      {
        name: "skip-fonts",
        setup(b) {
          b.onResolve({ filter: /^@fontsource-variable/ }, (args) => ({
            path: args.path,
            namespace: "font",
          }));
          b.onLoad({ filter: /.*/, namespace: "font" }, () => ({
            contents: "",
            loader: "js",
          }));
        },
      },
    ],
    outfile: path,
  });
  const { App, ResourcePage } = await import("./" + path + "?main");
  const gallery = renderToStaticMarkup(React.createElement(App));
  assert.equal((gallery.match(/<article/g) || []).length, 12);
  assert.ok(
    gallery.includes("Line chart reveal") && gallery.includes("Data apps"),
  );
  const refs = renderToStaticMarkup(
    React.createElement(ResourcePage, { query: "" }),
  );
  assert.equal(
    (refs.match(/https:\/\//g) || []).length,
    Object.keys(resources).length,
  );
  assert.ok(refs.includes("motion-index-react.zip"));
  console.log("Initial React gallery and all resource links rendered.");
} finally {
  try {
    unlinkSync(path);
  } catch {}
}
