// Writes the site address into the offline page, then runs `cap sync ios`.
import { writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
const url = process.env.ZEROSTIM_URL || "https://zerostim-staging.vercel.app";
writeFileSync("www/target.js", `window.ZS_URL = ${JSON.stringify(url)};\n`);
console.log("App will load:", url);
execSync("npx cap sync ios", { stdio: "inherit", env: { ...process.env, ZEROSTIM_URL: url } });
