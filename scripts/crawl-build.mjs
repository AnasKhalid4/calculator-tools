// Crawl the production build locally: start scripts/preview-vercel-build.mjs, run the metadata
// crawl (scripts/qa-http.mjs) against it as an indexable site, stop the server.
// Run after the build. Report: reports/qa-build-crawl.json (ignored by Git).
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const port = process.env.PORT || "3011";
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["scripts/preview-vercel-build.mjs"], {
  env: { ...process.env, PORT: port },
  stdio: ["ignore", "pipe", "inherit"],
});
const ready = await new Promise((resolve) => {
  const timer = setTimeout(() => resolve(false), 60000);
  server.stdout.on("data", (chunk) => {
    if (String(chunk).includes("ready at")) {
      clearTimeout(timer);
      resolve(true);
    }
  });
  server.on("exit", () => resolve(false));
});
let code = 1;
if (!ready) console.error("The preview server did not start. Was the build run first?");
else {
  mkdirSync("reports", { recursive: true });
  code =
    spawnSync(
      process.execPath,
      [
        "scripts/qa-http.mjs",
        origin,
        "--canonical-origin=https://realcosttools.online",
        "--expect-indexable",
        "--report=reports/qa-build-crawl.json",
      ],
      { stdio: "inherit" },
    ).status ?? 1;
}
server.kill();
process.exit(code);
