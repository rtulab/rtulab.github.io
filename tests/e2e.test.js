// Pilns scenārijs: „students” izpilda visu darbu caur lapas saskarni un lejupielādē failus.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { setup, fixture } = require("./helpers");

let T;
const TMPD = fs.mkdtempSync(path.join(os.tmpdir(), "iv0597-"));
before(async () => { T = await setup(); });
after(async () => { await T.close(); });

const TERR = (process.env.TERRITORIES || "Siguldas novads,Rīga").split(",").map(s => s.trim()).filter(Boolean);

async function answer(p, id) {
  const v = await p.evaluate(id => { const r = [...document.querySelectorAll(`[data-q="${id}"]`)].find(i => QDEF[id](i.value).ok); return r ? r.value : null; }, id);
  assert.ok(v != null, "nav pareizas atbildes jautājumam " + id);
  await p.check(`[data-q="${id}"][value="${v}"]`);
  await p.click(`[data-lock="${id}"]`);
}
async function download(p, click, name) {
  const [d] = await Promise.all([p.waitForEvent("download", { timeout: 90000 }), click()]);
  const f = path.join(TMPD, name || d.suggestedFilename()); await d.saveAs(f);
  return { name: d.suggestedFilename(), buf: fs.readFileSync(f), file: f };
}
const score = p => p.locator("#sc-top").innerText();

for (const ter of TERR) {
  test(`pilns darbs (${ter}): 100 punkti, faili lejupielādējas, darbu var saglabāt un ielādēt`, { timeout: 300000 }, async () => {
    const p = await T.page();
    // Bez vārda un teritorijas PDF nedrīkst lejupielādēt
    await p.click("[data-v=r]"); await p.click("#dl-pdf");
    assert.match(await p.locator("#dl-msg").innerText(), /vārdu un uzvārdu/);

    const WHO = Object.fromEntries((process.env.WHO_MAP || "").split(";").filter(Boolean).map(x => x.split("=")))[ter] || "Anna Bērziņa";
    await p.selectOption("#ter", ter); await p.fill("#who2", WHO);
    // 2. Dati
    await p.click("[data-v=dati]");
    for (const [k, f] of [["irs", "IRS031.csv"], ["dva", "DVA021.csv"], ["rig", "RIG110.csv"]]) { await p.setInputFiles("#fi-" + k, fixture(f)); await p.waitForFunction(k => S.up[k] && S.up[k].status === "ok", k); }
    for (const k of ["bezd", "nod", "ikp", "uzn", "dz", "vec", "slod", "blv"]) { await p.click(`[data-col="${k}"]`); await p.waitForFunction(k => !!S.col[k], k); }
    // 3. Ģeodati
    await p.click("[data-v=geo]");
    for (const id of ["g1", "g2", "g3"]) await answer(p, id);
    // 4. Kartes
    await p.click("[data-v=kartes]");
    await p.setInputFiles("#geo-file", fixture("robezas_2026.zip"));
    await p.waitForFunction(() => S.geo && S.geo.status === "ok", null, { timeout: 60000 });
    for (const [k, m, y] of await p.evaluate(() => HM.map(t => [t.k, t.m, t.y]))) {
      await p.selectOption("#hm-m-" + k, m);
      if (await p.locator("#hm-y-" + k).inputValue() !== y) await p.selectOption("#hm-y-" + k, y);
      await answer(p, k);
    }
    for (const [k, o, u] of await p.evaluate(() => DM.map(t => [t.k, t.o, t.u]))) { await p.selectOption("#dm-o-" + k, o); await p.selectOption("#dm-u-" + k, u); await answer(p, k); }
    for (const [k, c] of Object.entries(await p.evaluate(() => Object.fromEntries(SWK.map(k => [k, swRight(k, S.ter).c]))))) await p.check(`[data-sw="${k}"][value="${c}"]`);
    await p.click("[data-locksw]");
    // Analīze
    await p.click("[data-v=a]");
    for (const [k, d] of [["bezd", -1], ["nod", 1], ["ikp", 1], ["uzn", 1], ["dz", 1], ["vec", -1], ["slod", -1], ["blv", 1]]) await p.check(`[data-a1="${k}"][value="${d}"]`);
    await p.click("[data-locka1]");
    await p.fill("#w-alg", "3"); await p.fill("#w-d_skola", "2"); await p.selectOption("#a2-sel", "alg");
    for (const id of ["a3a", "a3b", "a4"]) await answer(p, id);
    // Prognoze
    await p.click("[data-v=b]");
    await answer(p, "b1a"); await answer(p, "b1b");
    await p.selectOption("#f1", "darb"); await p.selectOption("#f2", "maj");
    // AA – virs pagātnes labākā, BB – zem sliktākā, AB/BA – ap vidējo
    const vals = await p.evaluate(() => { const r = refStats(byN(S.ter)), q = x => Math.round(x * 10) / 10; return [[q(r.nmax + 1), q(r.mmax + 1)], [q(r.nm + 0.3), q(r.mm)], [q(r.nm - 0.3), q(r.mm)], [q(r.nmin - 1), q(r.mmin - 1)]]; });
    for (let i = 0; i < 4; i++) { await p.fill("#snat-" + i, String(vals[i][0])); await p.fill("#smig-" + i, String(vals[i][1])); }
    await answer(p, "b4a"); await answer(p, "b4b");
    await p.selectOption("#likely", "1");
    const need = await p.evaluate(() => { const X = scen(); return Math.round(-X.sc[1].r * X.P0); });
    { const sm = p.locator("summary", { hasText: "Padoms: kā to aprēķināt" }); await sm.scrollIntoViewIfNeeded(); await sm.click(); await p.waitForTimeout(1500);
      assert.equal(await p.evaluate(() => document.querySelector("details[data-inst=b5tip]").open), true, "padoms B5 aizveras pats");
      if (process.env.SHOT) await p.locator("details[data-inst=b5tip]").screenshot({ path: process.env.SHOT }); }
    await p.fill("#b5x", String(need)); await p.click("[data-lockb5]");
    await p.selectOption("#mer", { index: 1 });
    await answer(p, "b6");
    // Rezultāts
    const missing = await p.evaluate(() => PTS().filter(r => r.got !== r.max).map(r => `${r.id}:${r.got}/${r.max}`));
    assert.deepEqual(missing, []);
    assert.equal(await score(p), "100");
    // Atskaite un faili
    await p.click("[data-v=r]"); await p.check("#agree");
    const pdf = await download(p, () => p.click("#dl-pdf"));
    assert.equal(pdf.buf.subarray(0, 4).toString(), "%PDF"); if (WHO === "Anna Bērziņa") assert.match(pdf.name, /^Berzina_Anna_.*_IV0597\.pdf$/);
    const docx = await download(p, () => p.click("#dl-docx"));
    assert.equal(docx.buf.subarray(0, 2).toString(), "PK");
    const xlsx = await download(p, () => p.click("#dl-xlsx"));
    assert.equal(xlsx.buf.subarray(0, 2).toString(), "PK");
    const pptx = await download(p, () => p.click("[data-pptx]"));
    assert.equal(pptx.buf.subarray(0, 2).toString(), "PK"); assert.match(pptx.name, /_prezentacija\.pptx$/);
    assert.ok(!/[\/]\x00/.test(pptx.buf.toString("latin1").slice(0, 0)));
    const zip = await download(p, () => p.click("[data-imgzip]"));
    assert.equal(zip.buf.subarray(0, 2).toString(), "PK");
    const prog = await download(p, () => p.locator("#v-r [data-progsave]").click(), "progress.json");
    if (process.env.OUT_DIR) { const d = path.join(process.env.OUT_DIR, ter.replace(/\W+/g, "_")); fs.mkdirSync(d, { recursive: true }); for (const f of [pdf, docx, xlsx, pptx, zip, prog]) fs.copyFileSync(f.file, path.join(d, f.name)); }
    const pj = JSON.parse(prog.buf.toString()); assert.equal(pj.app, "IV0597"); assert.equal(pj.S.ter, ter);
    assert.deepEqual(p.errors, []);

    // Saglabātā darba ielāde tīrā pārlūkā
    const q = await T.page();
    await q.setInputFiles("#v-sakums [data-progload]", prog.file);
    await q.waitForFunction(t => S.ter === t, ter);
    assert.equal(await score(q), "100");
    await q.click("[data-v=kartes]");
    assert.ok(await q.locator("#v-kartes canvas").count() >= 21, "pēc ielādes jābūt redzamām kartēm");
    assert.deepEqual(q.errors, []);
  });
}

test("mobilajā ekrānā lapa nav platāka par ekrānu", async () => {
  const p = await T.page({ viewport: { width: 390, height: 844 } });
  await p.selectOption("#ter", "Cēsu novads");
  for (const v of ["sakums", "dati", "geo", "kartes", "a", "b", "r"]) {
    await p.click(`[data-v=${v}]`);
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(w <= 390, `${v}: platums ${w}`);
  }
  assert.deepEqual(p.errors, []);
});
