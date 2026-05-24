import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import netlify from "@netlify/vite-plugin-tanstack-start";
import { readFileSync } from "node:fs";

let nestlinkKey = process.env.NESTLINK_API_KEY || "";
if (!nestlinkKey) {
  try {
    const env = readFileSync(".env", "utf-8");
    const m = env.match(/^NESTLINK_API_KEY=["']?([^"'\n]+)["']?/m);
    if (m) nestlinkKey = m[1];
  } catch {}
}

export default defineConfig({
  cloudflare: false,
  plugins: [netlify()],
  vite: {
    define: {
      "process.env.NESTLINK_API_KEY": JSON.stringify(nestlinkKey),
    },
  },
});
