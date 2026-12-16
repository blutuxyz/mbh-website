// Local preview serves only the public website, never repository metadata.
import { createServer } from "node:http";
import { readFile, realpath } from "node:fs/promises";
import { extname, join } from "node:path";

const root = await realpath(process.cwd());
const port = Number(process.env.PORT) || 4173;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".ico": "image/x-icon", ".png": "image/png",
};

const publicPath = /^\/(?:index\.html|404\.html|dist\/styles\.css|js\/[\w-]+\.js|assets\/(?:[\w-]+\/)*[\w.-]+\.(?:png|webp|svg|ico|woff2))$/;

async function readPublic(path) {
  if (!publicPath.test(path)) throw new Error();
  const file = join(root, path);
  if (await realpath(file) !== file) throw new Error();
  return readFile(file);
}

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/") path = "/index.html";
    const content = await readPublic(path);
    res.writeHead(200, { "Content-Type": types[extname(path)], "Cache-Control": "no-store" });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": types[".html"] });
    res.end(await readPublic("/404.html").catch(() => "Not found"));
  }
}).listen(port, () => console.log(`MBH preview on http://localhost:${port}`));
