// Serve the generated Vercel build (.vercel/output) locally for the crawl. Not deployed.
//   node scripts/preview-vercel-build.mjs            port 3001, or PORT
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, relative, extname } from "node:path";
import { Readable } from "node:stream";
import { pathToFileURL } from "node:url";

const port = Number(process.env.PORT || 3001);
const staticRoot = resolve(".vercel/output/static");
const { default: app } = await import(
  pathToFileURL(resolve(".vercel/output/functions/__server.func/index.mjs")).href
);
const mime = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://127.0.0.1:${port}`);
      const file = resolve(staticRoot, "." + decodeURIComponent(url.pathname));
      const rel = relative(staticRoot, file);
      if (
        !rel.startsWith("..") &&
        !rel.includes(":") &&
        (await stat(file).catch(() => null))?.isFile()
      ) {
        res.setHeader("Content-Type", mime[extname(file)] || "application/octet-stream");
        res.end(await readFile(file));
        return;
      }
      if (!["GET", "HEAD"].includes(req.method)) {
        res.writeHead(405).end();
        return;
      }
      const response = await app.fetch(
        new Request(url, { method: req.method, headers: req.headers }),
        { waitUntil: (p) => p.catch(console.error) },
      );
      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body) Readable.fromWeb(response.body).pipe(res);
      else res.end();
    } catch (error) {
      console.error(error);
      if (!res.headersSent) res.writeHead(500);
      res.end("Preview error");
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log(`Generated Vercel build ready at http://127.0.0.1:${port}`),
  );
