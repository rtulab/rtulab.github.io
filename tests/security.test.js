const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { setup, fixture } = require("./helpers");
let T; before(async () => { T = await setup(); }); after(async () => { await T.close(); });
test("drošība: saglabātā darba failā iestrādāts HTML/JavaScript netiek izpildīts un lapa nesalūzt", { timeout: 200000 }, async () => {
  const X = '"><img src=x onerror="window.__x=(window.__x||0)+1">';
  const p = await T.page();
  await p.selectOption("#ter", "Cēsu novads");
  await p.evaluate(() => { DSK.forEach(k => { S.up[k] = { status: "fb", vals: fallbackVals(k) }; }); COL.forEach(c => S.col[c.k] = "x"); save(); });
  const st = JSON.parse(await p.evaluate(() => JSON.stringify(S)));
  // payload into every string field we can
  st.who = X; st.mer = X; st.a2 = X; st.gdMap = X; st.likely = X; st.b5x = X; st.f1 = X; st.f2 = X; st.tab = X; st.meth = X;
  st.sc = [0,1,2,3].map(() => ({ n: X, nat: -5, mig: 0 })); st.scI = st.sc.map(s => ({ nat: 0, mig: 0 })); st.scT = "Cēsu novads";
  st.hm = { h1: { m: X, y: X } }; st.dm = { d1: { o: X, u: X } };
  st.col = Object.fromEntries(Object.keys(st.col).map(k => [k, X]));
  Object.values(st.up).forEach(u => { u.at = X; u.link = X; u.file = X; });
  st.q = { g1: { a: X, ok: false, r: X, rl: X, ex: X, at: X }, sw: { a: { dab: X }, n: 0, at: X }, b5: { a: X, ok: false, rl: X } };
  st.geo = { status: "fb", at: X, file: X };
  const f = path.join(os.tmpdir(), "x.json"); fs.writeFileSync(f, JSON.stringify({ app: "IV0597", at: X, S: st }));
  const q = await T.page();
  await q.setInputFiles("#v-sakums [data-progload]", f); await q.waitForTimeout(500);
  for (const v of ["sakums", "dati", "geo", "kartes", "a", "b", "r"]) { await q.click(`[data-v=${v}]`); await q.waitForTimeout(700); }
  const n = await q.evaluate(() => window.__x || 0);
  console.log("XSS fired:", n, "errors:", q.errors.slice(0, 5));
  assert.equal(n, 0);
});

test("drošība: bojāts saglabātā darba fails tiek noraidīts, pašreizējais darbs paliek", { timeout: 60000 }, async () => {
  const p = await T.page();
  await p.selectOption("#ter", "Rīga");
  for (const [n, c] of [["a.json", "nav JSON {"], ["b.json", JSON.stringify({ app: "cits", S: {} })], ["c.json", JSON.stringify({ app: "IV0597", S: "x" })]]) {
    const f = path.join(os.tmpdir(), n); fs.writeFileSync(f, c);
    await p.setInputFiles("#v-sakums [data-progload]", f);
    await p.waitForTimeout(200);
    assert.match(await p.locator("#v-sakums .prog-msg").innerText(), /nav šīs lietotnes/);
    assert.equal(await p.evaluate(() => S.ter), "Rīga");
  }
  assert.deepEqual(p.errors, []);
});

test("drošība: lapa neielādē skriptus no citām vietnēm", async () => {
  const p = await T.page();
  const ext = await p.evaluate(() => [...document.scripts].map(s => s.src).filter(s => s && !s.startsWith(location.origin)));
  assert.deepEqual(ext, []);
});

test("drošība: bojāta struktūra derīgā failā (sc nav masīvs, w = null, vals = null) – lapa strādā", { timeout: 120000 }, async () => {
  const p = await T.page();
  const bad = { app: "IV0597", S: { ter: "Cēsu novads", sc: "not-an-array", scI: 5, w: null, q: { a1: { a: 1, n: "x" }, a3b: { a: "x", ok: true, x: "abc" }, sw: { a: null } },
    up: { irs: { status: "ok", vals: null }, dva: { status: "ok", vals: { "Rīga": "x", "Cēsu novads": { "2024": 5 } } }, rig: "x" }, hm: { h1: "x", h2: { m: 5 } }, dm: [1, 2], col: { bezd: { a: 1 }, xx: 1 }, dir: { bezd: 7 }, geo: "ok" } };
  const f = path.join(os.tmpdir(), "bad.json"); fs.writeFileSync(f, JSON.stringify(bad));
  await p.setInputFiles("#v-sakums [data-progload]", f);
  await p.waitForFunction(() => S.ter === "Cēsu novads");
  for (const v of ["sakums", "dati", "geo", "kartes", "a", "b", "r"]) { await p.click(`[data-v=${v}]`); await p.waitForTimeout(300); }
  const st = await p.evaluate(() => ({ sc: Array.isArray(S.sc) && S.sc.length, up: Object.keys(S.up), w: typeof S.w, geo: S.geo }));
  assert.ok(st.sc === false || st.sc === 4, "sc: " + st.sc);
  assert.deepEqual(st.up, ["dva"]);
  assert.equal(st.w, "object");
  assert.equal(st.geo, null);
  assert.deepEqual(p.errors, []);
});

test("drošība: pārāk lieli faili netiek nolasīti", { timeout: 60000 }, async () => {
  const p = await T.page();
  const big = path.join(os.tmpdir(), "big.json"); fs.writeFileSync(big, Buffer.alloc(21 * 1024 * 1024, 32));
  await p.setInputFiles("#v-sakums [data-progload]", big);
  await p.waitForTimeout(300);
  assert.match(await p.locator("#v-sakums .prog-msg").innerText(), /pārāk liels/);
  const bigCsv = path.join(os.tmpdir(), "big.csv"); fs.writeFileSync(bigCsv, Buffer.alloc(6 * 1024 * 1024, 32));
  await p.click("[data-v=dati]");
  await p.setInputFiles("#fi-irs", bigCsv);
  await p.waitForTimeout(300);
  assert.match(await p.locator("#ds-cards").innerText(), /pārāk liels/);
  assert.deepEqual(p.errors, []);
});

test("drošība: GitHub versijā ir Content-Security-Policy", async () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const m = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(m, "nav CSP");
  assert.match(m[1], /script-src 'self'(;|$)/);
  assert.match(m[1], /object-src 'none'/);
});
