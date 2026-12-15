// Servidor local: sirve el sitio y corre las funciones de /api como en Vercel.
// Uso: node tools/dev-server.mjs  →  http://localhost:4378
// Las variables (por ejemplo DISCORD_WEBHOOK_LABURO) se leen de .env.local, que no se sube al repo.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env.PORT) || 4378;
process.env.NODE_ENV ||= "development";   // así BotID responde «persona» en local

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
    const file = join(root, normalize(url.pathname).replace(/^\/+/, "") + ".mjs");
    if (!file.startsWith(join(root, "api")) || !existsSync(file)) { res.writeHead(404).end(); return; }
    const mod = await import(pathToFileURL(file).href + "?t=" + Date.now());
    const handler = mod[req.method];
    if (!handler) { res.writeHead(405, { Allow: Object.keys(mod).join(", ") }).end(); return; }
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
    const request = new Request(url.href.replace("http://localhost", `http://${req.headers.host}`), { method: req.method, headers, body: raw || undefined });
    try {
      const r = await handler(request);
      res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
    } catch (e) { console.error(e); if (!res.headersSent) res.writeHead(500).end(); }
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
    // como en Vercel: si existe 404.html, se muestra esa página
    const page = await readFile(join(root, "404.html")).catch(() => "No encontrado");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(page);
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
