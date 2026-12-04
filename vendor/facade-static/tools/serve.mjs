// Zero-dependency static server for local development.
// Usage: node tools/serve.mjs [port]
// ES modules and fetch()-based partials need http://, not file://.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const port = Number(process.argv[2] ?? process.env.PORT ?? 5173);

const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".vtt": "text/vtt",
    ".txt": "text/plain; charset=utf-8",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
};

createServer(async (req, res) => {
    try {
        const pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
        let file = normalize(join(root, pathname));
        if (!file.startsWith(root)) throw Object.assign(new Error("Forbidden"), { code: 403 });
        if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");

        const body = await readFile(file);
        res.writeHead(200, {
            "Content-Type": types[extname(file).toLowerCase()] ?? "application/octet-stream",
            "Cache-Control": "no-store",
        });
        res.end(body);
    } catch (error) {
        if (error.code === 403) {
            res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("403 Forbidden");
            return;
        }
        // Like most static hosts: serve the site's 404 page with a 404 status.
        const page = await readFile(join(root, "404.html")).catch(() => "404 Not Found");
        res.writeHead(404, { "Content-Type": typeof page === "string" ? "text/plain; charset=utf-8" : types[".html"] });
        res.end(page);
    }
}).listen(port, () => console.log(`Facade static → http://localhost:${port}`));
