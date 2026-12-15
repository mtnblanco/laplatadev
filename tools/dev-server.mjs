// Servidor local: sirve el sitio y corre las funciones de /api como en Vercel.
// Uso: node tools/dev-server.mjs  →  http://localhost:4378
// Las variables (por ejemplo DISCORD_WEBHOOK_LABURO) se leen de .env.local, que no se sube al repo.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env.PORT) || 4378;
const require = createRequire(import.meta.url);

const envFile = join(root, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname.startsWith("/api/")) {
    const file = join(root, normalize(url.pathname).replace(/^\/+/, "") + ".js");
    if (!file.startsWith(join(root, "api")) || !existsSync(file)) { res.writeHead(404).end(); return; }
    let raw = "";
    for await (const chunk of req) raw += chunk;
    try { req.body = raw && (req.headers["content-type"] || "").includes("json") ? JSON.parse(raw) : raw; } catch { req.body = {}; }
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (obj) => { res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(obj)); return res; };
    delete require.cache[file];
    try { await require(file)(req, res); } catch (e) { console.error(e); if (!res.headersSent) res.status(500).json({ ok: false }); }
    console.log(req.method, url.pathname, res.statusCode);
    return;
  }

  let path = join(root, normalize(decodeURIComponent(url.pathname)));
  if (!path.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(path)).isDirectory()) path = join(path, "index.html");
    const body = await readFile(path);
    res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream", "Cache-Control": "no-store" }).end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("No encontrado");
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
