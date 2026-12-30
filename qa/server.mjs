// Exercise the production bundle. The port is assigned by the OS, so parallel
// test workers never fight for the same port. Bind to the loopback interface.
import { preview } from "vite";
import { fileURLToPath } from "node:url";
import { mkdir } from "node:fs/promises";
export const out = fileURLToPath(new URL("./results/", import.meta.url));

export async function serve(run) {
  await mkdir(out, { recursive: true });
  if (process.env.CHECK_PAGES === "true") {
    const url = "https://rajathrao2000.github.io/animation-guide/";
    console.log("Testing GitHub Pages", url);
    return run(url);
  }
  const server = await preview({
    // Match static hosting so missing files return a real 404.
    appType: "mpa",
    root: fileURLToPath(new URL("../", import.meta.url)),
    preview: { host: "127.0.0.1", port: 0, open: false },
  });
  try {
    await run(server.resolvedUrls.local[0]);
  } finally {
    await server.close();
  }
}
