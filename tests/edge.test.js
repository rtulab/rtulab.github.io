// Robežgadījumi: rezerves dati, kļūda saglabājot failu, tumšais režīms.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers");

let T;
before(async () => { T = await setup(); });
after(async () => { await T.close(); });

async function useFallback(p) {
  await p.click("[data-v=dati]");
  for (const k of ["irs", "dva", "rig"]) { await p.click(`[data-fb="${k}"]`); await p.click(`[data-fb="${k}"][data-sure]`); }
  await p.click("[data-v=kartes]");
  await p.click('[data-fb="geo"]'); await p.click('[data-fb="geo"][data-sure]');
}

test("rezerves dati: ar „Pievienot datus manā vietā” var turpināt, bet punktu par to nav", { timeout: 120000 }, async () => {
  const p = await T.page();
  await p.selectOption("#ter", "Valkas novads");
  await useFallback(p);
  const r = await p.evaluate(() => Object.fromEntries(["2.1", "2.2", "2.3", "4.1"].map(id => [id, PT(id)])));
  for (const id of ["2.1", "2.2", "2.3", "4.1"]) { assert.equal(r[id].got, 0, id); assert.ok(r[id].fb, id + " atzīmēts kā automātiski pievienots"); }
  // kartes var zīmēt
  const [k, m, y] = await p.evaluate(() => [HM[0].k, HM[0].m, HM[0].y]);
  await p.selectOption("#hm-m-" + k, m); await p.selectOption("#hm-y-" + k, y);
  assert.ok(await p.locator(`#hm-f-${k} canvas`).count() > 0);
  // Analīze un Prognoze ir pieejamas
  await p.click("[data-v=a]"); assert.equal(await p.locator("#a-body").isVisible(), true);
  await p.click("[data-v=b]"); assert.equal(await p.locator("#b-body").isVisible(), true);
  // atskaitē redzams „automātiski”
  await p.click("[data-v=r]");
  assert.match(await p.locator("#rep").innerText(), /pievienots automātiski/);
  assert.deepEqual(p.errors, []);
});

test("kļūda saglabājot failu: parādās paziņojums, lapa turpina strādāt", { timeout: 60000 }, async () => {
  const p = await T.page();
  await p.selectOption("#ter", "Rīga"); await p.click("[data-v=r]"); await p.fill("#who2", "Tests Testiņš");
  await p.evaluate(() => { window.__orig = saveFile; saveFile = async () => { throw new Error("disks pilns"); }; });
  await p.click("#dl-pdf"); await p.waitForFunction(() => !document.getElementById("dl-pdf").disabled);
  assert.match(await p.locator("#dl-msg").innerText(), /neizdevās|Neizdevās|kļūda|Kļūda/);
  assert.equal(await p.evaluate(() => S.pdf), false, "PDF nav atzīmēts kā lejupielādēts");
  await p.evaluate(() => { makePDF = async () => { throw new Error("canvas"); }; saveFile = window.__orig; });
  await p.click("#dl-pdf"); await p.waitForFunction(() => !document.getElementById("dl-pdf").disabled);
  assert.equal(await p.evaluate(() => S.pdf), false);
  await p.click("[data-v=sakums]"); await p.click("[data-v=r]");
  assert.deepEqual(p.errors, []);
});

test("tumšais režīms: visas cilnes un kartes zīmējas bez kļūdām", { timeout: 120000 }, async () => {
  const p = await T.page({ colorScheme: "dark" });
  assert.equal(await p.evaluate(() => matchMedia("(prefers-color-scheme: dark)").matches), true);
  await p.selectOption("#ter", "Cēsu novads");
  await useFallback(p);
  for (const v of ["sakums", "dati", "geo", "kartes", "a", "b", "r"]) { await p.click(`[data-v=${v}]`); await p.waitForTimeout(300); }
  await p.click("[data-v=kartes]");
  assert.ok(await p.locator("#v-kartes canvas").count() > 0);
  await p.emulateMedia({ colorScheme: "light" }); await p.waitForTimeout(400);
  await p.emulateMedia({ colorScheme: "dark" }); await p.waitForTimeout(400);
  assert.deepEqual(p.errors, []);
});

test("2.4–2.11: „Ielādēt datus” ielādē rādītāju lietotnē, bet neko nelejupielādē", { timeout: 60000 }, async () => {
  const p = await T.page();
  let downloads = 0; p.on("download", () => downloads++);
  await p.click("[data-v=dati]");
  await p.click('[data-col="vec"]');
  await p.waitForFunction(() => !!S.col.vec);
  await p.waitForTimeout(500);
  assert.equal(downloads, 0);
  assert.equal(await p.locator('[data-col="vec"]').count(), 0, "poga pazūd pēc ielādes");
  assert.equal(await p.evaluate(() => PT("2.9").got), 0.5);
  assert.deepEqual(p.errors, []);
});
