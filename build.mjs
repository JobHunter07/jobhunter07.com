// Static front door: copy site/ to dist/ for Cloudflare Pages.
import { cpSync, rmSync, mkdirSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
cpSync("site", "dist", { recursive: true });
console.log("Built dist/ from site/");
