// Kopīgās palīgfunkcijas testiem: statiskais serveris un pārlūka atvēršana.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const FIX = path.join(__dirname, "fixtures");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json", ".csv": "text/csv", ".zip": "application/zip" };

function startServer() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
      const f = path.join(ROOT, u === "/" ? "index.html" : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, "127.0.0.1", () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

async function setup() {
  const { srv, url } = await startServer();
  const browser = await chromium.launch();
  return {
    url, browser,
    async page(opts) {
      const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 }, acceptDownloads: true }, opts || {}));
      const p = await ctx.newPage();
      p.errors = [];
      p.on("pageerror", e => p.errors.push(e.message));
      p.on("console", m => { if (m.type() === "error") p.errors.push(m.text()); });
      await p.goto(url);
      await p.waitForFunction(() => typeof PTS === "function" && typeof makePDF === "function");
      return p;
    },
    async close() { await browser.close(); srv.close(); },
  };
}

const fixture = n => path.join(FIX, n);
const fixtureB64 = n => fs.readFileSync(fixture(n)).toString("base64");

module.exports = { setup, fixture, fixtureB64, ROOT };
