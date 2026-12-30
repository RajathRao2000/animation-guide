import { zipSync } from "fflate";
import { readFileSync, writeFileSync } from "node:fs";

// Only ship the example project. Hosting settings and credentials stay private.
const files = [
  "index.html",
  "package.json",
  "package-lock.json",
  "package-source.js",
  "vite.config.js",
  "README.md",
  "validate.mjs",
  "src/main.jsx",
  "src/Scenes.jsx",
  "src/main.css",
  "src/scenes.css",
  "src/data.js",
  "public/mark.svg",
  "public/people.webp",
  "public/scenes.webp",
];
const entries = Object.fromEntries(
  files.map((name) => ["motion-index/" + name, readFileSync(name)]),
);
writeFileSync("public/motion-index-react.zip", zipSync(entries, { level: 6 }));
