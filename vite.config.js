import { defineConfig } from "vite";

// Keep the same build usable at a domain root or a Pages project subpath.
export default defineConfig({ base: "./" });
