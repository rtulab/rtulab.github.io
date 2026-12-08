// Vienībtesti: aprēķini, punkti, datu pārbaude, karšu atbildes.
// Palaišana: npm test  (vai: node --test tests/)
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { setup, fixtureB64 } = require("./helpers");

let T, p;
before(async () => {
  T = await setup();
  p = await T.page();
  // Visas datu kopas aizpilda ar rezerves (CSP) vērtībām, visi rādītāji 2.4–2.11 savākti.
  await p.evaluate(() => {
    DSK.forEach(k => { S.up[k] = { status: "fb", vals: fallbackVals(k) }; });
    COL.forEach(c => { S.col[c.k] = "tests"; });
  });
});
after(async () => { await T.close(); });

test("dati: 42 teritorijas, visiem rādītājiem ir skaitliskas vērtības", async () => {
  const r = await p.evaluate(() => {
    const bad = [];
    if (NAMES.length !== 42) bad.push("NAMES=" + NAMES.length);
    NAMES.forEach(n => {
      COL.forEach(c => { if (!Number.isFinite(c.f(n))) bad.push(`${c.k}:${n}`); });
      Object.keys(GD[n] || {}).length || bad.push("GD:" + n);
      ["plat", "maj", "d_veik", "d_skola", "d_bd", "d_slimn", "d_pt"].forEach(k => { if (!Number.isFinite(GD[n][k])) bad.push(`GD.${k}:${n}`); });
      const t = byN(n); [...t.p, ...t.na, ...t.mi, ...t.pu, ...t.pr, ...t.s].forEach((v, i) => { if (!Number.isFinite(v)) bad.push(`D:${n}:${i}`); });
    });
    return bad;
  });
  assert.deepEqual(r, []);
});

test("punkti: maksimums kopā ir tieši 100", async () => {
  const r = await p.evaluate(() => ({ sum: PTS().reduce((a, x) => a + x.max, 0), zero: PTS().filter(x => !(x.max > 0)).map(x => x.id) }));
  assert.equal(r.sum, 100);
  assert.deepEqual(r.zero, []);
});

test("normalizācija: nemainīgs rādītājs nedod NaN vai Infinity (min–max un standartizācija)", async () => {
  const r = await p.evaluate(() => {
    const L = [{ k: "c1", g: "base", f: () => 5 }, { k: "c2", g: "base", f: n => byN(n).p[10] }];
    return ["mm", "z"].map(m => compute(L, { c1: 3, c2: 1 }, m).ok.map(x => x.ix));
  });
  r.forEach(xs => { assert.equal(xs.length, 42); xs.forEach(x => assert.ok(Number.isFinite(x), "ix=" + x)); });
});

test("normalizācija: visi svari 0 dod indeksu 0, nevis NaN", async () => {
  const xs = await p.evaluate(() => compute([{ k: "c2", g: "base", f: n => byN(n).p[10] }], { c2: 0 }, "mm").ok.map(x => x.ix));
  xs.forEach(x => assert.equal(x, 0));
});

test("min–max: indekss 0–100, vietas 1–42 bez atkārtojumiem", async () => {
  const r = await p.evaluate(() => { const R = compute(inds(), null, "mm"); return { ix: R.ok.map(x => x.ix), rk: R.ok.map(x => x.rk) }; });
  r.ix.forEach(x => assert.ok(x >= 0 && x <= 100));
  assert.deepEqual([...r.rk].sort((a, b) => a - b), Array.from({ length: 42 }, (_, i) => i + 1));
});

test("virziens: „+” pirmajā vietā liek lielāko vērtību, „−” – mazāko", async () => {
  const r = await p.evaluate(() => {
    const f = n => byN(n).p[10];
    const big = NAMES.reduce((a, n) => f(n) > f(a) ? n : a), small = NAMES.reduce((a, n) => f(n) < f(a) ? n : a);
    const plus = compute([{ k: "x", g: "base", f }], { x: 1 }, "mm").ok[0].n;
    const minus = compute([{ k: "x", g: "geo", d0: -1, f }], { x: 1 }, "mm").ok[0].n;
    return { big, small, plus, minus };
  });
  assert.equal(r.plus, r.big);
  assert.equal(r.minus, r.small);
});

test("svars 0: rādītājs neietekmē reitingu", async () => {
  const r = await p.evaluate(() => {
    const a = { k: "a", g: "base", f: n => byN(n).s[4] }, b = { k: "b", g: "base", f: n => byN(n).p[10] };
    return { one: compute([a], { a: 1 }, "mm").ok.map(x => x.n), two: compute([a, b], { a: 1, b: 0 }, "mm").ok.map(x => x.n) };
  });
  assert.deepEqual(r.two, r.one);
});

test("teritoriju nosaukumi robežās: kodi, reģistrs, valstspilsētas", async () => {
  const r = await p.evaluate(() => ["Rīga", "RĪGA", "0001000 Rīga", "LV0001000 Rīga", "Rīga (0001000)", "Jūrmalas valstspilsēta", "Jūrmala - LV0009000", "aizkraukles  novads", "Varakļānu novads", "Nezināms"].map(geoNameOf));
  assert.deepEqual(r, ["Rīga", "Rīga", "Rīga", "Rīga", "Rīga", "Jūrmala", "Jūrmala", "Aizkraukles novads", "VARAKLANI", null]);
});

test("scenāriji: P(t) = P2026 · (1 + r)^(t − 2026)", async () => {
  const r = await p.evaluate(() => {
    S.ter = "Cēsu novads"; S.sc = null; ensureSc();
    S.sc[0].nat = -5; S.sc[0].mig = 2;
    const X = scen(), s = X.sc[0];
    return { P0: X.P0, p35: s.p35, p30: s.p30, pct: s.pct, r: s.r };
  });
  assert.ok(Math.abs(r.r - (-3 / 1000)) < 1e-12);
  assert.ok(Math.abs(r.p35 - r.P0 * Math.pow(1 - 0.003, 9)) < 1e-6);
  assert.ok(Math.abs(r.p30 - r.P0 * Math.pow(1 - 0.003, 4)) < 1e-6);
  assert.ok(Math.abs(r.pct - (Math.pow(0.997, 9) - 1) * 100) < 1e-9);
});

test("B3: loģika – AA lielākais, BB mazākais; skaita mainītās likmes", async () => {
  const r = await p.evaluate(() => {
    S.ter = "Cēsu novads"; S.sc = null; ensureSc();
    const before = b3Status();
    [[2, 10], [1, -2], [-3, 4], [-8, -12]].forEach(([a, b], i) => { S.sc[i].nat = a; S.sc[i].mig = b; });
    const good = b3Status();
    S.sc[0].nat = -20; S.sc[0].mig = -20;
    const bad = b3Status();
    return { before, good, bad };
  });
  assert.equal(r.before.set, 0);
  assert.deepEqual(r.good, { set: 4, logic: true });
  assert.equal(r.bad.logic, false);
});

test("B6: intervālu robežas", async () => {
  const r = await p.evaluate(() => [-20, -15.01, -15, -10, -5.01, -5, 0, 5, 5.01, 20].map(binOf));
  assert.deepEqual(r, [0, 0, 1, 1, 1, 2, 2, 2, 3, 3]);
});

test("4.2 karstuma kartes: pareizā atbilde ir starp variantiem un ir galējā vērtība", async () => {
  const r = await p.evaluate(() => HM.map(t => {
    const v = measVals(t.m, t.y), min = /zemāk|mazāk/.test(t.q), pos = /pozitīvs/.test(t.q);
    const ms = measures().find(x => x.id === t.m);
    const others = t.opts.filter(o => o !== t.ans).map(o => v[o]);
    const ok = pos ? v[t.ans] > 0 && others.every(x => x <= 0) : min ? others.every(x => v[t.ans] < x) : others.every(x => v[t.ans] > x);
    return { k: t.k, inOpts: t.opts.includes(t.ans), opts4: new Set(t.opts).size === 4, hasMeasure: !!ms && ms.yrs.includes(t.y), ok, vals: t.opts.map(o => o + "=" + v[o]) };
  }));
  assert.equal(r.length, 12);
  r.forEach(x => { assert.ok(x.inOpts, x.k); assert.ok(x.opts4, x.k); assert.ok(x.hasMeasure, x.k + " mērījums/gads"); assert.ok(x.ok, x.k + " " + x.vals.join(", ")); });
});

test("4.3 blīvuma kartes: 4 dažādi varianti ar dažādām vērtībām, atbilde – lielākā", async () => {
  const r = await p.evaluate(() => DM.map(t => {
    const O = dmOptions(t), vals = O.opts.map(n => objVal(t.o, t.u, n)), mx = Math.max(...NAMES.map(n => objVal(t.o, t.u, n)));
    return { k: t.k, n: new Set(O.opts).size, nv: new Set(vals).size, ansMax: O.ans.every(a => objVal(t.o, t.u, a) === mx), ansIn: O.ans.some(a => O.opts.includes(a)) };
  }));
  assert.equal(r.length, 8);
  r.forEach(x => { assert.equal(x.n, 4, x.k); assert.equal(x.nv, 4, x.k); assert.ok(x.ansMax, x.k); assert.ok(x.ansIn, x.k); });
});

test("4.4 stiprās un vājās puses: katram rādītājam visas 42 teritorijas sadalītas trīs grupās", async () => {
  const r = await p.evaluate(() => SWK.map(k => { const c = { s: 0, m: 0, v: 0 }; NAMES.forEach(n => c[swRight(k, n).c]++); return [k, c]; }));
  assert.equal(r.length, 12);
  r.forEach(([k, c]) => { assert.equal(c.s + c.m + c.v, 42, k); assert.ok(c.s >= 10 && c.m >= 10 && c.v >= 10, k + " " + JSON.stringify(c)); });
});

test("CSV pārbaude: pareizie faili tiek pieņemti", async () => {
  for (const [k, f] of [["irs", "IRS031.csv"], ["dva", "DVA021.csv"], ["rig", "RIG110.csv"]]) {
    const r = await p.evaluate(([k, b64, f]) => { const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const x = validateCSV(k, u8.buffer, f); return { E: x.E, n: x.res && x.res.nrows }; }, [k, fixtureB64(f), f]);
    assert.deepEqual(r.E, [], f);
    assert.ok(r.n > 0, f);
  }
});

test("CSV pārbaude: kļūdaini faili tiek noraidīti ar paskaidrojumu", async () => {
  for (const f of ["bad_cols.csv", "bad_missing.csv", "bad_noyear25.csv", "bad_pivot.csv", "bad_semicolon.csv"]) {
    const E = await p.evaluate(([b64, f]) => { const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); return validateCSV("irs", u8.buffer, f).E; }, [fixtureB64(f), f]);
    assert.ok(E && E.length > 0, f + " būtu jānoraida");
    E.forEach(e => assert.ok(typeof e === "string" && e.length > 10));
  }
  const E2 = await p.evaluate(() => validateCSV("irs", new Uint8Array([0x50, 0x4b, 3, 4]).buffer, "x.csv").E);
  assert.ok(E2.length > 0, "ZIP/Excel fails būtu jānoraida");
});

test("robežas: 2026. gada ZIP – 42 teritorijas; vecais ZIP ar Varakļāniem – kļūda", async () => {
  const ok = await p.evaluate(async b64 => { const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const r = await readBoundaryZip(new File([u8], "robezas.zip")); return { E: r.E, n: r.model ? Object.keys(r.model.t).length : 0 }; }, fixtureB64("robezas_2026.zip"));
  assert.deepEqual(ok.E, []);
  assert.equal(ok.n, 42);
  const old = await p.evaluate(async b64 => { const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); return (await readBoundaryZip(new File([u8], "old.zip"))).E; }, fixtureB64("robezas_ar_varaklaniem.zip"));
  assert.ok(old.length && /Varakļān/.test(old[0]));
  const notZip = await p.evaluate(async () => (await readBoundaryZip(new File(["abc"], "x.zip"))).E);
  assert.ok(notZip.length > 0);
});

test("atskaite: tiek izveidota bez „undefined” un „NaN”, ar StoryMap sadaļu", async () => {
  const r = await p.evaluate(() => {
    S.ter = "Cēsu novads"; S.who = "Tests Testiņš"; S.sc = null; ensureSc();
    const B = buildReport({ hm: {}, dm: {} });
    const txt = JSON.stringify(B.map(b => b.s || b.head || b.rows || ""));
    return { n: B.length, bad: /undefined|NaN|Infinity/.test(txt), story: B.some(b => b.k === "h2" && /StoryMap/.test(b.s)), noScores: !B.some(b => b.k === "h2" && /Vērtējums/.test(b.s)) };
  });
  assert.ok(r.n > 20);
  assert.equal(r.bad, false);
  assert.ok(r.story);
  assert.ok(r.noScores);
});

test("Madonas novads: ja ir rinda „(no 01.07.2025.)”, izmanto to", async () => {
  const r = await p.evaluate(b64 => { const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const x = validateCSV("irs", u8.buffer, "IRS031.csv"); return x.res.vals["Madonas novads"]; }, fixtureB64("IRS031.csv"));
  assert.equal(r["2023"].p, 30897);
  assert.equal(r["2025"].p, 29922);
  assert.equal(r["2024"].na, -321);
});

test("Madonas novads: ja ir tikai vecais dalījums, Madonu un Varakļānus saskaita", async () => {
  const src = require("node:fs").readFileSync(require("./helpers").fixture("IRS031.csv"), "utf8");
  const old = src.split(/\r?\n/).filter(l => !/no 01\.07\.2025/.test(l)).join("\r\n");
  const row = (name, y) => old.split(/\r?\n/).find(l => l.startsWith(`"${name}","${y}"`)).split(",").slice(2).map(Number);
  const r = await p.evaluate(txt => { const x = validateCSV("irs", new TextEncoder().encode(txt).buffer, "IRS031.csv"); return { E: x.E, v: x.res && x.res.vals["Madonas novads"] }; }, old);
  assert.deepEqual(r.E, []);
  for (const y of ["2023", "2024", "2025"]) {
    const li = row("Madonas novads (līdz 01.07.2025.)", y), va = row("Varakļānu novads", y);
    assert.equal(r.v[y].p, li[0] + va[0], "iedzīvotāji " + y);
    assert.equal(r.v[y].na, li[2] + va[2], "dabiskais pieaugums " + y);
    assert.equal(r.v[y].mi, li[3] + va[3], "migrācija " + y);
  }
});

test("kodējums windows-1257: CSV tiek nolasīts tāpat kā UTF-8", async () => {
  const r = await p.evaluate(([a, b]) => {
    const dec = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
    const u = validateCSV("irs", dec(a), "IRS031.csv"), w = validateCSV("irs", dec(b), "IRS031.csv");
    return { E: w.E, same: JSON.stringify(u.res.vals) === JSON.stringify(w.res.vals), n: w.res && w.res.nrows };
  }, [fixtureB64("IRS031.csv"), fixtureB64("IRS031_cp1257.csv")]);
  assert.deepEqual(r.E, []);
  assert.ok(r.same, "vērtības sakrīt");
});

test("kodējums windows-1257: robežu DBF ar .cpg 1257 dod tās pašas 42 teritorijas", async () => {
  const r = await p.evaluate(async b64 => { const u8 = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const x = await readBoundaryZip(new File([u8], "r.zip")); return { E: x.E, n: x.model ? Object.keys(x.model.t).sort() : [] }; }, fixtureB64("robezas_2026_cp1257.zip"));
  assert.deepEqual(r.E, []);
  assert.deepEqual(r.n, await p.evaluate(() => [...NAMES].sort()));
});

test("ģeodati 1. jautājums: pareizā atbilde ir tālākais objekts savā teritorijā", async () => {
  const r = await p.evaluate(() => {
    S.ter = "Cēsu novads"; S.tab = "geo"; renderGeo();
    const ks = ["d_veik", "d_skola", "d_bd", "d_pt"], g = GD["Cēsu novads"], mx = ks.reduce((a, k) => g[k] > g[a] ? k : a);
    return { mx, ok: QDEF.g1(mx).ok, others: ks.filter(k => k !== mx).map(k => QDEF.g1(k).ok) };
  });
  assert.ok(r.ok, r.mx);
  assert.deepEqual(r.others, [false, false, false]);
});

test("lapā nav JavaScript kļūdu", async () => {
  assert.deepEqual(p.errors, []);
});
