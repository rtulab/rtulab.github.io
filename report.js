"use strict";
/* ================= lejupielāde ================= */
let DL = null;
(async () => { try { if (window.claude && typeof window.claude.use === "function") DL = await window.claude.use("downloads"); } catch (e) { DL = null; } })();
async function saveFile(name, blob) {
  if (DL) { const r = await DL.save({ filename: name, data: blob }); return r && r.status || "saved"; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return "saved";
}
const LOADED = {};
function loadScript(src) { if (LOADED[src]) return LOADED[src]; LOADED[src] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => { delete LOADED[src]; rej(new Error("Neizdevās ielādēt " + src)); }; document.head.appendChild(s); }); return LOADED[src]; }
const ascii = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 _.-]+/g, "").trim().replace(/\s+/g, "_");
function fileBase() { const w = (S.who || "").trim().split(/\s+/).filter(Boolean); const nm = w.length > 1 ? ascii(w[w.length - 1]) + "_" + ascii(w.slice(0, -1).join(" ")) : ascii(w[0] || "Students"); return `${nm}_${ascii(S.ter || "teritorija")}_IV0597`; }

/* ================= attēli ================= */
function mkCanvas(W, H, draw, r) { const c = document.createElement("canvas"); r = r || 2; c.width = W * r; c.height = H * r; const ctx = c.getContext("2d"); ctx.scale(r, r); draw(ctx, W, H); c._w = W; c._h = H; return c; }
const mapCanvas = (vals, title, dec) => mkCanvas(900, 510, (c, W, H) => drawMap(c, W, H, { vals, title, names: true, own: S.ter, light: true, dec }), 1.6);
function hmOrder() { return shuffle(HM.map(t => t.k), "hm-order").map(k => HM.find(x => x.k === k)); }
function dmOrder() { return shuffle(DM.map(t => t.k), "dm-order").map(k => DM.find(x => x.k === k)); }
function reportImages() {
  const im = { hm: {}, dm: {} }, P = PAL(true);
  if (geoReady()) {
    im.outline = mkCanvas(900, 470, (c, W, H) => drawMap(c, W, H, { title: "Valstspilsētas un novadi (42)", names: true, own: S.ter, light: true }), 1.6);
    HM.forEach(t => { const st = S.hm[t.k] || {}; if (st.m && st.y && measAvail(st.m)) im.hm[t.k] = mapCanvas(measVals(st.m, st.y), `${measLabel(st.m)} (${st.y})`, measDec(st.m)); });
    DM.forEach(t => { const st = S.dm[t.k] || {}; if (st.o && st.u) im.dm[t.k] = mapCanvas(Object.fromEntries(NAMES.map(n => [n, objVal(st.o, st.u, n)])), `${OBJ[st.o].l}, ${UNITS[st.u]}`, st.u === "sk" ? 0 : 2); });
    if (S.ter) im.gd = mapCanvas(Object.fromEntries(NAMES.map(n => [n, GD[n].d_veik])), "Vidējais attālums līdz veikalam, m (OSM, 2024)", 0);
  }
  if (S.ter && DSK.every(dsOk)) {
    const R = compute(inds(), null, "mm");
    im.rank = mkCanvas(720, R.ok.length * 17 + 8, (c, W, H) => drawRank(c, W, H, R.ok.map(r => ({ n: r.n, rk: r.rk, v: r.ix })), S.ter, { light: true }));
    const X = scen();
    im.hist = mkCanvas(760, 300, (c, W, H) => drawLines(c, W, H, { light: true, x0: 2016, x1: 2026, title: "Iedzīvotāju skaits gada sākumā, 2016–2026", series: [{ pts: X.t.p.map((p, i) => [2016 + i, p]), c: P.ink, marks: 1 }] }));
    im.scen = mkCanvas(860, 360, (c, W, H) => drawLines(c, W, H, { light: true, x0: 2016, x1: 2035, title: "Iedzīvotāju skaits: faktiskais un četri scenāriji līdz 2035. gadam", series: [{ pts: X.t.p.map((p, i) => [2016 + i, p]), c: P.ink, marks: 1 }].concat(X.sc.map((s, i) => ({ pts: s.pts, c: P.sc[i], w: 2.4, end: s.q }))) }));
    im.bt = mkCanvas(760, 280, (c, W, H) => drawLines(c, W, H, { light: true, x0: 2016, x1: 2026, title: "Metodes pārbaude: aprēķins no 2021. gada un faktiskais", series: [{ pts: X.t.p.map((p, i) => [2016 + i, p]), c: P.ink, marks: 1 }, { pts: X.btm, c: P.sc[1], dash: 1, end: "vidējā" }, { pts: X.bt20, c: P.sc[2], dash: 1, end: "2020" }] }));
  }
  return im;
}

/* ================= kopsavilkuma dati (prezentācijai un atskaitei) ================= */
const strip = l => l.replace(/, .*$/, "");
function sumData() {
  const t = S.ter, T = byN(t), dataOk = DSK.every(dsOk), med = f => median(NAMES.map(f));
  const nHm = HM.filter(h => (S.hm[h.k] || {}).drawn).length, nDm = DM.filter(d => { const st = S.dm[d.k] || {}; return st.o === d.o && st.u === d.u; }).length;
  const nInd = dataOk ? inds().filter(i => S.w[i.k] > 0).length : 0, nCol = COL.filter(c => colOk(c.k)).length;
  const did = [
    ["Datu vākšana", `Lejupielādēju un pārbaudīju 3 tabulas no CSP datubāzes un ielādēju ${nCol} ekonomiskos rādītājus`],
    ["Telpiskie dati", "Izpētīju pakalpojumu pieejamību pēc OpenStreetMap datiem un izvērtēju datu kvalitāti"],
    ["Kartes", `Ielādēju teritoriju robežas un uzzīmēju ${nHm} karstuma kartes (ekonomiskie rādītāji) un ${nDm} blīvuma kartes (telpiskie dati)`],
    ["Novērtējums", "Noteicu teritorijas stiprās un vājās puses pēc 12 rādītājiem"],
    ["Indekss", `Izveidoju saliktu attīstības potenciāla indeksu no ${nInd} rādītājiem ar saviem svariem`],
    ["Scenāriji", "Izstrādāju 4 scenārijus līdz 2035. gadam, pārbaudīju metodi un aprēķināju rīcībpolitikas mērķi"],
  ];
  const tiles = [[f0(T.p[10]), "iedzīvotāji 2026. gada sākumā", `${sg((T.p[10] / T.p[0] - 1) * 100)} % kopš 2016`, f0(T.p[0]) + " (2016)"]];
  tiles.push([f0(T.s[4]) + " €", "neto darba samaksas mediāna, 2025", `Latvijā (mediāna): ${f0(med(n => byN(n).s[4]))} €`, f0(med(n => byN(n).s[4])) + " €"]);
  [["bezd", "bezdarba līmenis, 2025", " %"], ["vec", "iedzīvotāju vidējais vecums, 2026", " gadi"], ["ikp", "IKP uz vienu iedzīvotāju, 2023", " €"], ["dz", "jaunie dzīvokļi 2021–2025 uz 1000 iedz.", ""]].forEach(([k, l, u]) => { if (colOk(k)) { const c = COLK[k]; tiles.push([fx(c.f(t), c.d) + u, l, `Latvijā (mediāna): ${fx(med(c.f), c.d)}${u}`, fx(med(c.f), c.d) + u]); } });
  const o = { t, T, dataOk, did, tiles: tiles.slice(0, 6) };
  if (!dataOk) return o;
  const grp = { s: [], m: [], v: [] };
  SWK.forEach(k => { if (INDK[k].g === "ex" && !colOk(k)) return; grp[swRight(k, t).c].push(strip(INDK[k].l)); });
  const L = inds(), R = compute(L, null, "mm"), me = R.ok.find(r => r.n === t), mz = rankOf(compute(L, null, "z"), t);
  const used = L.filter(i => S.w[i.k] > 0), sens = used.map(i => ({ i, d: Math.abs(me.rk - rankOf(compute(L, { [i.k]: 0 }, "mm"), t)) })).sort((a, b) => b.d - a.d);
  const top = L.filter(i => S.w[i.k] === Math.max(...L.map(x => S.w[x.k])) && S.w[i.k] > 0).map(i => strip(i.l));
  const X = scen(), fa = fLab(0), fb = fLab(1), rs = refStats(T), bd = scBounds(T), axes = !!(S.f1 && S.f2);
  const p35 = X.sc.map(x => x.p35), best = X.sc[p35.indexOf(Math.max(...p35))], worst = X.sc[p35.indexOf(Math.min(...p35))];
  const lk = S.likely === "" || S.likely == null ? null : +S.likely;
  const pastMig = mean(hist(T).filter(r => r.y >= 2021).map(r => r.mi));
  const need = lk != null ? -X.sc[lk].r * X.P0 : null;
  const concl = [
    `${t} manā attīstības potenciāla indeksā ir ${me.rk}. vietā no 42 – ${THIRDS[third(me.rk)]}.`,
    grp.s.length ? `Stiprās puses: ${grp.s.slice(0, 4).map(lc1).join(", ").replace(/\.$/, "")}.` : "Izteiktu stipro pušu nav – teritorija ir tuvu vidējam.",
    grp.v.length ? `Vājās puses: ${grp.v.slice(0, 4).map(lc1).join(", ").replace(/\.$/, "")}.` : "Izteiktu vājo pušu nav.",
    `Līdz 2035. gadam iedzīvotāju skaits var mainīties no ${sg(worst.pct)} % (${worst.q}) līdz ${sg(best.pct)} % (${best.q}).`,
  ];
  return Object.assign(o, { grp, L, me, mz, used, sens, top, X, fa, fb, rs, bd, axes, best, worst, lk, pastMig, need, concl });
}
// kartes kopsavilkumam: ekonomiskās, demogrāfiskās un blīvuma
function mapPicks(im) {
  const t = S.ter, note = (vals, dec) => { const f = n => vals[n], v = f(t); return num(v) ? `${t}: ${fx(v, dec)} · Latvijas mediāna: ${fx(median(NAMES.map(f)), dec)} · ${indRank(f, t, 1)}. vieta no 42 (1 – augstākā vērtība)` : ""; };
  const hmItem = k => { const h = HM.find(x => x.k === k), st = S.hm[k] || {}; if (!h || !st.drawn || !im.hm[k] || !st.m) return null; return { c: im.hm[k], head: h.head, note: note(measVals(st.m, st.y), measDec(st.m)) }; };
  const dmItem = k => { const st = S.dm[k] || {}; if (!im.dm[k] || !st.o || !st.u) return null; return { c: im.dm[k], head: `${OBJ[st.o].l.replace(/ \(.*\)$/, "")} ${UNITS[st.u]}`, note: note(Object.fromEntries(NAMES.map(n => [n, objVal(st.o, st.u, n)])), st.u === "sk" ? 0 : 2) }; };
  return {
    eco: ["h3", "h7", "h5", "h6", "h8", "h4", "h9"].map(hmItem).filter(Boolean).slice(0, 4),
    dem: ["h10", "h1", "h2", "h11", "h12"].map(hmItem).filter(Boolean).slice(0, 2),
    dms: ["d1", "d2", "d3", "d5", "d7", "d4", "d6", "d8"].map(dmItem).filter(Boolean).slice(0, 4),
  };
}
const SC_WHAT = "Iedzīvotāju skaits ir galvenais rādītājs teritorijas plānošanā: no tā atkarīgs, cik skolu, bērnudārzu, darbvietu, mājokļu un veselības aprūpes pakalpojumu teritorijai vajadzēs.";
const SC_HOW = "Nākotni nevar zināt precīzi, tāpēc netiek veidota viena prognoze, bet četri iespējamie scenāriji – no labvēlīgākā līdz nelabvēlīgākajam. Tā redzams diapazons, kurā iedzīvotāju skaits var mainīties.";
const scBoundsTxt = d => `dabiskais pieaugums no ${sg(d.bd.nmin, 0)} līdz ${sg(d.bd.nmax, 0)} ‰, migrācijas saldo no ${sg(d.bd.mmin, 0)} līdz ${sg(d.bd.mmax, 0)} ‰`;

/* ================= atskaites saturs ================= */
const plural = (n, a, b) => (n % 10 === 1 && n % 100 !== 11) ? a : b;
function listLv(xs) { xs = xs.filter(Boolean); return xs.length <= 1 ? (xs[0] || "") : xs.slice(0, -1).join(", ") + " un " + xs[xs.length - 1]; }
const qRes = id => { const q = S.q[id]; return !q ? "nav atbildēts" : q.ok ? "pareizi" : "nepareizi (pareizi: " + (q.rl || "") + ")"; };
function buildReport(im) {
  const B = [], t = S.ter, tot = TOTAL(), who = (S.who || "").trim() || "(vārds nav ierakstīts)";
  const H1 = s => B.push({ k: "h1", s }), H2 = s => B.push({ k: "h2", s }), H3 = s => B.push({ k: "h3", s }), Pp = (s, lead) => B.push({ k: "p", s, lead }), Tb = (head, rows, o) => B.push(Object.assign({ k: "t", head, rows }, o || {})), Img = (c, cap, w) => { if (c) B.push({ k: "img", c, cap, w: w || 1 }); }, Imgs = items => { items = items.filter(x => x.c); if (items.length) B.push({ k: "imgs", items }); }, Note = s => B.push({ k: "note", s });
  H1("Teritoriālās attīstības potenciāls un scenāriji");
  Pp("Praktiskais darbs kursā IV0597 „Reģionu attīstības sociālekonomiskā analīze, plānošana un organizēšana”. Tēma: reģionu attīstības virzieni, iespējamie scenāriji un teritoriālās attīstības potenciāls.");
  Tb(["", ""], [["Students", who], ["Teritorija", t || "(nav izvēlēta)"], ["Datums", nowStr()], ["Punkti", `${fp(tot)} no 100`]], { kv: 1 });
  // 2
  if (t) {
    const D = sumData(), MP = mapPicks(im), cap = x => x.charAt(0).toUpperCase() + x.slice(1);
    H2("1. Kopsavilkums");
    Note("Īss pārskats par paveikto un galvenajiem rezultātiem (tāpat kā prezentācijā). Detalizēts apraksts pa uzdevumiem – 2.–6. sadaļā.");
    H3("Ko es darīju");
    Tb(["Nr.", "Solis", "Ko izdarīju"], D.did.map(([h, d], i) => [i + 1 + ".", h, d]));
    H3(`${t} skaitļos`);
    Tb(["Rādītājs", t, "Salīdzinājumam"], D.tiles.map(x => [cap(x[1]), x[0], x[2]]), { num: [1] });
    if (MP.eco.length) {
      H3("Galvenās kartes");
      Imgs(MP.eco.slice(0, 2).map(x => ({ c: x.c, cap: `${x.head}. ${x.note}` })));
      Pp("Visas karstuma kartes (ekonomiskie un demogrāfiskie rādītāji) un blīvuma kartes (telpiskie dati no OpenStreetMap) ir 4. sadaļā.");
    }
    if (D.dataOk) {
      const { grp, me, mz, sens, top, X, fa, fb, rs, axes, best, worst, lk, need, pastMig } = D;
      H3("Stiprās un vājās puses");
      Pp(`Stiprās puses: ${grp.s.length ? listLv(grp.s.map(lc1)) : "nav izteiktu"}. Vājās puses: ${grp.v.length ? listLv(grp.v.map(lc1)) : "nav izteiktu"}. Tuvu Latvijas vidējam: ${grp.m.length} rādītāji. Vērtējums pēc vietas starp 42 teritorijām (trešdaļas).`);
      H3("Attīstības potenciāls");
      Pp(`${t} manā saliktajā attīstības potenciāla indeksā ir ${me.rk}. vietā no 42 (indekss ${fx(me.ix)} no 100, ${THIRDS[third(me.rk)]}); ar standartizāciju – ${mz}. vietā. Svarīgākie rādītāji manā vērtējumā: ${top.slice(0, 3).map(lc1).join(", ") || "–"}.` + (sens[0] && sens[0].d ? ` Vērtējums visvairāk balstās uz rādītāju „${strip(sens[0].i.l)}”.` : ""));
      H3("Scenāriji līdz 2035. gadam");
      Pp(`Cik iedzīvotāju ${t} būs 2035. gadā? ${SC_WHAT}`, "Ko prognozējam. ");
      Pp(SC_HOW + ` Sākumpunkts: 2016–2026 iedzīvotāju skaits mainījās no ${f0(X.t.p[0])} līdz ${f0(X.P0)} (${sg((X.P0 / X.t.p[0] - 1) * 100)} %).`, "Kā. ");
      Pp(axes ? `asis ir divi nenoteiktības faktori – „${fa.n}” (A – ${fa.a.toLowerCase()}, B – ${fa.b.toLowerCase()}) un „${fb.n}” (A – ${fb.a.toLowerCase()}, B – ${fb.b.toLowerCase()}). Pirmais burts apzīmē 1. faktoru, otrais – 2. faktoru: AA – abi attīstās labvēlīgi, BB – abi nelabvēlīgi, AB un BA – jaukti.` : "asis nav izvēlētas.", "Scenāriju matrica 2×2: ");
      Pp(`dabiskā pieauguma un migrācijas likmes katram scenārijam iestatīju pats ar slīdņiem atļautajās robežās (${scBoundsTxt(D)}). Orientieris – pagātnes dati 2021–2025: dabiskais pieaugums vidēji ${sg(rs.nm)} ‰ (no ${sg(rs.nmin)} līdz ${sg(rs.nmax)}), migrācijas saldo vidēji ${sg(rs.mm)} ‰ (no ${sg(rs.mmin)} līdz ${sg(rs.mmax)}). Tas ir eksperiments „kas būtu, ja …”: aprēķins rāda, kā mainītos iedzīvotāju skaits, ja izvēlētās likmes saglabātos visus 10 gadus (P(t) = P(2026) · (1 + r)^(t − 2026), kur r = (dabiskais pieaugums + migrācija) / 1000).`, "Kā noteicu likmes: ");
      Tb(["Scenārijs", "Pieņēmumi", "Dab. p., ‰", "Migr., ‰", "2035", "Izmaiņas"], X.sc.map((sc, i) => [sc.q + (scName(i) !== sc.q ? ` „${scName(i)}”` : ""), axes ? qLabel(sc.q) : "–", sg(S.sc[i].nat), sg(S.sc[i].mig), f0(sc.p35), sg(sc.pct) + " %"]), { num: [2, 3, 4, 5] });
      Img(im.scen, "Iedzīvotāju skaits: faktiskais (2016–2026) un četri scenāriji (2026–2035).", 0.85);
      Pp(`2035. gadā iedzīvotāju skaits būtu no ${f0(worst.p35)} (${worst.q}, ${sg(worst.pct)} %) līdz ${f0(best.p35)} (${best.q}, ${sg(best.pct)} %) – starpība ${f0(best.p35 - worst.p35)} iedzīvotāju. Metodes pārbaude uz pagātnes datiem deva kļūdu ${sg(X.errM)} % piecos gados, tāpēc rezultāts ir aptuvens.`, "Rezultāts. ");
      if (lk != null) {
        H3("Rīcībpolitikas mērķis");
        Pp(`Visticamākais scenārijs, manuprāt, ir ${X.sc[lk].q}${scName(lk) !== X.sc[lk].q ? ` „${scName(lk)}”` : ""} (${sg(X.sc[lk].pct)} % līdz 2035. gadam). Lai 2035. gadā saglabātu 2026. gada iedzīvotāju skaitu, teritorijai katru gadu papildus ${need >= 0 ? "jāpiesaista" : "var zaudēt"} ap ${f0(Math.abs(need))} iedzīvotāju; salīdzinājumam – migrācijas saldo 2021–2025 vidēji ${sg(pastMig, 0)} cilvēku gadā. Pasākums: ${S.mer ? lc1(S.mer) : "nav izvēlēts"}.`);
      }
      H3("Secinājumi");
      D.concl.forEach((c, i) => Pp(c, `${i + 1}. `));
      Note("Šis ir mācību darbs – simulācija, nevis oficiāla prognoze.");
    }
  }
  H2("2. Datu avoti");
  Tb(["Nr.", "Tabula", "Saglabātā saite", "Fails", "Statuss"], DSK.map(k => { const u = S.up[k] || {}; return [DS[k].nr, `${DS[k].code} ${DS[k].t}`, u.link || "–", u.file ? `${u.file} (${u.nrows} rindas)` : "–", u.status === "ok" ? `augšupielādēts ${u.at}` : u.status === "fb" ? `pievienots automātiski ${u.at}` : "nav ielādēts"]; }));
  H3("Ekonomisko rādītāju savākšana (2.4–2.11)");
  Tb(["Nr.", "Rādītājs", "Tabula", "Gads", "Savākts"], COL.map(c => [c.nr, c.l, c.code, c.y, colOk(c.k) ? S.col[c.k] : "nav"]));
  Note("Ģeodati: OpenStreetMap, dati savākti ar uzdevuma autores skriptiem 2024. gadā. Robežas: data.gov.lv, Territorial_units_LV_1.2m_(2026.01.01.). Iedzīvotāju vēsture 2016–2026: CSP IRS031.");
  if (!t) { Pp("Teritorija nav izvēlēta, tāpēc teritorijas apraksts nav sagatavots."); return B; }
  const T = byN(t), popRk = indRank(n => byN(n).p[10], t, 1);
  Pp(`${t} 2026. gada sākumā dzīvoja ${f0(T.p[10])} iedzīvotāju – ${popRk}. vieta pēc iedzīvotāju skaita starp 42 valstspilsētām un novadiem. Kopš 2016. gada iedzīvotāju skaits mainījies par ${sg((T.p[10] / T.p[0] - 1) * 100)} %.`, "Teritorija. ");
  // 3 ģeodati
  H2("3. Ģeodati (OpenStreetMap, 2024)");
  Note("OSM dati var būt neprecīzi vai nepilnīgi: daļa objektu var nebūt atzīmēta, daži objektu veidi atzīmēti nekonsekventi (piemēram, ārstu prakšu skaits ir 0 visās teritorijās). Rādītāji ar ⚠ jāinterpretē piesardzīgi.");
  Tb(["Rādītājs", t, "Mediāna", "Vieta"], DIST.map(x => { const f = n => GD[n][x.k]; return [x.l + (x.warn ? " ⚠" : ""), f0(f(t)), f0(median(NAMES.map(f))), indRank(f, t, -1) + "."]; }).concat(DENS.map(([o, l]) => { const f = n => objVal(o, "1000", n); return [l, fx(f(t), 2), fx(median(NAMES.map(f)), 2), indRank(f, t, 1) + "."]; })), { num: [1, 2, 3] });
  Note("Vieta: 1 – labākā (attālumiem – mazākais, objektiem – visvairāk uz 1000 iedzīvotājiem).");
  const dAll = DIST.filter(x => !x.warn).map(x => ({ l: x.l.replace("Vidējais attālums līdz ", "").replace(", m", ""), rk: indRank(n => GD[n][x.k], t, -1) }));
  const near = dAll.filter(x => x.rk <= 14).map(x => x.l), far = dAll.filter(x => x.rk >= 29).map(x => x.l);
  Pp(`Salīdzinot ar citām teritorijām, ${t} iedzīvotājiem ${near.length ? "tuvāk nekā vairumā teritoriju ir " + listLv(near) : "neviens pakalpojums nav izteikti tuvāk nekā citur"}; ${far.length ? "tālāk – " + listLv(far) : "neviens nav izteikti tālāk"}.`);
  Pp(`1. jautājums (līdz kuram objektam teritorijā ir vistālāk): ${qRes("g1")}. 2. jautājums (attālums līdz skolai un mediāna): ${qRes("g2")}. 3. jautājums (ārstu prakses OSM datos): ${qRes("g3")}.`, "Atbildes: ");
  Img(im.gd, "Vidējais attālums no dzīvojamām ēkām līdz veikalam. Avots: OpenStreetMap, 2024.", 0.8);
  // 4 kartes
  H2("4. Kartes");
  H3("Reģionu robežas");
  Pp(S.geo && S.geo.status === "ok" ? `Robežas ielādētas no faila ${S.geo.file} (${S.geo.nrec} ieraksti), ${S.geo.at}.` : S.geo && S.geo.status === "fb" ? `Robežas pievienotas automātiski (${S.geo.at}); uzdevums netiek ieskaitīts.` : "Robežas nav ielādētas.");
  Img(im.outline, "Valstspilsētas un novadi; studenta teritorija izcelta. Avots: data.gov.lv.", 0.75);
  H3("Karstuma kartes");
  const ho = hmOrder();
  Tb(["Nr.", "Tēma", "Izvēlētā karte", "Karte", "Atbilde"], ho.map((h, i) => { const st = S.hm[h.k] || {}, ok = st.m === h.m && st.y === h.y; return [`4.2.${i + 1}`, h.head, st.m && measAvail(st.m) ? `${measLabel(st.m)}, ${st.y || "–"}` : "nav", st.drawn ? "pareiza" : st.m ? "nepareiza" : "–", S.q[h.k] ? (S.q[h.k].ok ? "pareizi" : "nepareizi") : "–"]; }));
  Imgs(ho.map((h, i) => ({ c: im.hm[h.k], cap: `4.2.${i + 1}. ${h.q}` })));
  const hmTxt = ho.filter(h => { const st = S.hm[h.k] || {}; return st.m === h.m && st.y === h.y; }).map(h => { const v = measVals(h.m, h.y), rk = indRank(n => v[n], t, 1); return `${measLabel(h.m).toLowerCase()} (${h.y}) – ${fx(v[t], measDec(h.m))}, ${rk}. vieta`; });
  if (hmTxt.length) Pp(`${t} kartēs: ${hmTxt.join("; ")}. Vieta 1 nozīmē lielāko vērtību.`, "Jūsu teritorija. ");
  H3("Blīvuma kartes");
  const dmo = dmOrder();
  Tb(["Nr.", "Tēma", "Izvēlētā karte", "Atbilde"], dmo.map((d, i) => { const st = S.dm[d.k] || {}; return [`4.3.${i + 1}`, d.head, st.o && st.u ? `${OBJ[st.o].l}, ${UNITS[st.u]}` : "nav", S.q[d.k] ? (S.q[d.k].ok ? "pareizi" : "nepareizi") : "–"]; }));
  Imgs(dmo.map((d, i) => ({ c: im.dm[d.k], cap: `4.3.${i + 1}. ${d.q}` })));
  // 4.4
  H3("Stiprās un vājās puses");
  const L4 = S.q.sw;
  if (DSK.every(dsOk) && SWK.every(k => INDK[k].g !== "ex" || colOk(k))) {
    const nm = { s: "stiprā", m: "tuvu vidējam", v: "vājā" }, cnt = { s: [], m: [], v: [] };
    Tb(["Rādītājs", t, "Mediāna", "Vieta", "Vērtējums", "Students"], SWK.map(k => { const i = INDK[k], r = swRight(k, t); cnt[r.c].push(i.l.replace(/, .*$/, "").toLowerCase()); return [i.l, fx(i.f(t), i.d), fx(median(NAMES.map(i.f)), i.d), r.rk + ".", nm[r.c], L4 ? (nm[L4.a[k]] || "–") + (L4.a[k] === r.c ? " ✓" : " ✗") : "–"]; }), { num: [1, 2, 3] });
    Note("Vieta ar virziena korekciju: 1 – labākā. Bezdarbam, vidējam vecumam un demogrāfiskajai slodzei labāka ir mazāka vērtība. Stiprā puse – 1.–14. vieta, tuvu vidējam – 15.–28., vājā – 29.–42.");
    Pp(`${t} stiprās puses: ${cnt.s.length ? listLv(cnt.s) : "nav"}. Tuvu vidējam: ${cnt.m.length ? listLv(cnt.m) : "nav"}. Vājās puses: ${cnt.v.length ? listLv(cnt.v) : "nav"}.` + (L4 ? ` Students pareizi novērtēja ${L4.n} no ${SWK.length} rādītājiem.` : ""), "Kopā: ");
  } else Pp("Nav savākti visi rādītāji.");
  // 5 analīze
  let summ = {};
  if (DSK.every(dsOk)) {
    H2("5. Teritoriālās attīstības potenciāls (Analīze)");
    const L = inds(), R = compute(L, null, "mm"), Rz = compute(L, null, "z"), me = R.ok.find(r => r.n === t), mz = Rz.ok.find(r => r.n === t), used = L.filter(i => S.w[i.k] > 0);
    Pp(`Students izveidoja salikto indeksu no ${used.length} rādītājiem ar svariem no 0 līdz 3 (${used.filter(i => i.g === "geo").length ? "tostarp " + used.filter(i => i.g === "geo").length + " ģeodatu rādītāji" : "ģeodati netika iekļauti"}). Rādītāji normalizēti ar min–max metodi (0 – sliktākā, 1 – labākā vērtība), ņemot vērā virzienu; indekss ir svērtais vidējais, reizināts ar 100.`);
    Tb(["Rādītājs", "Virziens", "Svars", t, "Mediāna", "Avots"], L.map(i => [i.l + (i.warn ? " ⚠" : ""), dirOf(i) > 0 ? "+" : "−", String(S.w[i.k]), fx(i.f(t), i.d), fx(median(NAMES.map(i.f)), i.d), i.src]), { num: [1, 2, 3, 4] });
    if (S.q.a1) Note(`A1: virzieni rādītājiem 2.4–2.11 izvēlēti pareizi ${S.q.a1.n} no ${COL.length}.`);
    const top5 = R.ok.slice(0, 5).map(r => `${r.rk}. ${r.n} (${fx(r.ix)})`).join("; ");
    Pp(`Ar studenta svariem ${t} ieņem ${me.rk}. vietu no ${R.ok.length} (indekss ${fx(me.ix)} no 100) – ${THIRDS[third(me.rk)]}. Ar standartizāciju (z-vērtības) teritorija ir ${mz.rk}. vietā; metodes maiņa ${me.rk === mz.rk ? "vietu nemaina" : `vietu maina par ${Math.abs(me.rk - mz.rk)} ${plural(Math.abs(me.rk - mz.rk), "vietu", "vietām")}`}. Pirmās piecas teritorijas: ${top5}.`);
    Img(im.rank, "Attīstības potenciāla indekss (min–max) visām teritorijām; studenta teritorija izcelta.", 0.78);
    const sens = used.map(i => { const r = rankOf(compute(L, { [i.k]: 0 }, "mm"), t); return { i, r, d: me.rk - r }; }).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    const s0 = sens[0];
    if (s0) { const mx = Math.abs(s0.d), all = sens.filter(x => Math.abs(x.d) === mx); Pp(mx === 0 ? "Jutīguma pārbaude: neviena rādītāja izslēgšana nemaina teritorijas vietu – vērtējums ir stabils." : `Jutīguma pārbaude: vislielāk vietu maina ${all.length > 1 ? "rādītāju " + listLv(all.map(x => "„" + x.i.l + "”")) : "rādītāja „" + s0.i.l + "”"} izslēgšana (par ${mx} ${plural(mx, "vietu", "vietām")}). Tas nozīmē, ka teritorijas vērtējums visvairāk balstās uz ${all.length > 1 ? "šiem rādītājiem" : "šo rādītāju"}.`); }
    Pp(`A3: ${qRes("a3a")} / ${qRes("a3b")}. A4: ${qRes("a4")}.`, "Atbildes: ");
    summ = Object.assign(summ, { me, mz, K: R.ok.length });
  }
  // 6 prognoze
  if (DSK.every(dsOk)) {
    H2("6. Attīstības scenāriji (Prognoze)");
    const X = scen(), h = X.h, mxY = h.reduce((a, r) => r.mi > a.mi ? r : a, h[0]), neg = h.filter(r => r.y >= 2021).every(r => r.na < 0);
    Img(im.hist, "Iedzīvotāju skaits gada sākumā. Avots: CSP IRS031.", 0.85);
    const rs = refStats(X.t);
    Pp(`No 2016. līdz 2026. gadam iedzīvotāju skaits mainījās no ${f0(X.t.p[0])} līdz ${f0(X.t.p[10])} (${sg((X.t.p[10] / X.t.p[0] - 1) * 100)} %). Visaugstākais migrācijas saldo bija ${mxY.y}. gadā (${sg(mxY.mi, 0)} cilv., ${sg(mxY.mig)} ‰). Dabiskais pieaugums 2021–2025 ${neg ? "bija negatīvs visus piecus gadus" : "nebija negatīvs visus gadus"}, vidēji ${sg(rs.nm)} ‰ gadā; migrācijas saldo vidēji ${sg(rs.mm)} ‰ gadā.`, "Pagātnes tendences. ");
    const fa = fLab(0), fb = fLab(1);
    Pp(S.f1 && S.f2 ? `„${fa.n}” (A – ${fa.a.toLowerCase()}, B – ${fa.b.toLowerCase()}) un „${fb.n}” (A – ${fb.a.toLowerCase()}, B – ${fb.b.toLowerCase()}).` : "nav izvēlēti.", "Scenāriju matricas asis: ");
    Tb(["Scenārijs", "Pieņēmumi", "Dab. p., ‰", "Migr., ‰", "2030", "2035", "Izmaiņas"], X.sc.map((s, i) => [s.q + (scName(i) !== s.q ? ` „${scName(i)}”` : ""), qLabel(s.q), sg(S.sc[i].nat), sg(S.sc[i].mig), f0(s.p30), f0(s.p35), sg(s.pct) + " %"]), { num: [2, 3, 4, 5, 6] });
    Img(im.scen, "Iedzīvotāju skaits: faktiskais (2016–2026) un četri scenāriji (2026–2035).", 0.95);
    const p35 = X.sc.map(s => s.p35), best = X.sc[p35.indexOf(Math.max(...p35))], worst = X.sc[p35.indexOf(Math.min(...p35))];
    Pp(`Līdz 2035. gadam iedzīvotāju skaits mainās no ${sg(worst.pct)} % (${worst.q}) līdz ${sg(best.pct)} % (${best.q}). ${b3Status().logic ? "Scenāriju loģika ir ievērota: AA dod lielāko, BB – mazāko iedzīvotāju skaitu." : "Scenāriju loģika nav pilnībā ievērota: AA nedod lielāko vai BB nedod mazāko iedzīvotāju skaitu."}`);
    Img(im.bt, "Metodes pārbaude uz 2016–2020 datiem.", 0.8);
    Pp(`Ja 2021. gada sākumā aprēķinātu 2026. gada iedzīvotāju skaitu ar vidējo 2016–2020 likmi (${sg(X.rm * 1000)} ‰), iegūtu ${f0(X.btm[5][1])} (kļūda ${sg(X.errM)} %); ar 2020. gada likmi (${sg(X.r20 * 1000)} ‰) – ${f0(X.bt20[5][1])} (kļūda ${sg(X.err20)} %). Faktiski 2026. gadā bija ${f0(X.act)}. Tik liela var būt arī scenāriju neprecizitāte.`, "Metodes pārbaude. ");
    const lk = S.likely === "" || S.likely == null ? null : +S.likely;
    if (lk != null) {
      const s = X.sc[lk], need = -s.r * X.P0;
      Pp(`Par visticamāko students uzskata scenāriju ${s.q}${scName(lk) !== s.q ? ` „${scName(lk)}”` : ""} (${qLabel(s.q).toLowerCase()}): 2035. gadā ${f0(s.p35)} iedzīvotāju (${sg(s.pct)} %). Lai 2035. gadā saglabātu 2026. gada iedzīvotāju skaitu (${f0(X.P0)}), teritorijai katru gadu papildus ${need >= 0 ? "jāpiesaista ap " + f0(need) : "var zaudēt ap " + f0(-need)} iedzīvotāju${S.q.b5 ? ` (students atbildēja ${S.q.b5.a} – ${S.q.b5.ok ? "pareizi" : "nepareizi"})` : ""}.${S.mer ? ` Kā pasākumu tam students izvēlējās: ${S.mer.toLowerCase()}.` : ""}`, "Rīcībpolitikas mērķis. ");
      summ = Object.assign(summ, { lk, s, need });
    } else Pp("Visticamākais scenārijs nav izvēlēts.", "Rīcībpolitikas mērķis. ");
    summ = Object.assign(summ, { X });
  }
  H2("7. Gala prezentācijai (StoryMap)");
  Note("Šo sadaļu var izmantot StoryMap sadaļā par vieslektoru praktiskajiem darbiem. Attēlus lejupielādējiet ar pogu „Lejupielādēt attēlus (ZIP)”. DOCX failā tekstu var rediģēt un papildināt ar saviem secinājumiem.");
  Pp("Reģionu attīstības virzieni, iespējamie scenāriji un teritoriālās attīstības potenciāls – " + t + ".", "Praktiskā darba tēma. ");
  const nHm = HM.filter(h => (S.hm[h.k] || {}).drawn).length, nDm = DM.filter(d => { const st = S.dm[d.k] || {}; return st.o === d.o && st.u === d.u; }).length;
  Pp(`${nHm} karstuma kartes ar sociālekonomiskajiem rādītājiem, ${nDm} pakalpojumu objektu blīvuma kartes, teritorijas stipro un vājo pušu novērtējums pēc 12 rādītājiem` + (summ.me ? `, saliktais attīstības potenciāla indekss (${t}: ${summ.me.rk}. vieta no ${summ.K})` : "") + (summ.X ? `, četri iedzīvotāju skaita scenāriji līdz 2035. gadam (no ${sg(Math.min(...summ.X.sc.map(s => s.pct)))} % līdz ${sg(Math.max(...summ.X.sc.map(s => s.pct)))} %) un to pārbaude uz 2016–2020 datiem` : "") + ".", "Iegūtie rezultāti. ");
  Pp("Oficiālās statistikas portāla (CSP) datubāzes tabulas IRS031, DVA021, RIG110, EKA140, IKR060, UZS041, BUE021, IRD031, IRD021 un IRD062; teritoriālo vienību robežas no data.gov.lv (shapefile, LKS-92); pakalpojumu pieejamības ģeodati no OpenStreetMap (2024).", "Izmantotie dati. ");
  Pp("Datu atlase un lejupielāde no statistikas datubāzes; telpisko datu sasaiste ar statistiku pēc teritorijas nosaukuma; horopletu (karstuma) un blīvuma karšu veidošana; rādītāju normalizācija (min–max un standartizācija), svēršana un saliktā indeksa aprēķins ar jutīguma pārbaudi; scenāriju matrica 2×2, iedzīvotāju skaita projekcija ar nemainīgu likmi un metodes pārbaude uz pagātnes datiem (backtesting); rīcībpolitikas mērķa aprēķins.", "Apgūtās metodes. ");
  Pp("Šādu analīzi pašvaldība var izmantot attīstības programmas un teritorijas plānojuma sagatavošanā: lai salīdzinātu savu teritoriju ar citām, noteiktu stiprās un vājās puses, izvēlētos prioritātes, novērtētu iedzīvotāju skaita izmaiņu diapazonu un plānotu pakalpojumu (skolu, bērnudārzu, veselības aprūpes) tīklu atbilstoši iespējamajiem scenārijiem.", "Praktiskais pielietojums. ");
  Note(S.agree ? `Students ir izlasījis atskaiti un piekrīt secinājumiem.` : `Students nav apstiprinājis atskaiti.`);
  return B;
}

/* ================= HTML priekšskatījums ================= */
function blocksHTML(B) {
  return B.map(b => {
    if (b.k === "h1") return `<h2 style="font-size:26px;margin:4px 0 8px">${esc(b.s)}</h2>`;
    if (b.k === "h2") return `<h3 style="font-size:20px;margin:22px 0 6px">${esc(b.s)}</h3>`;
    if (b.k === "h3") return `<h4 style="font-size:16px;margin:14px 0 4px">${esc(b.s)}</h4>`;
    if (b.k === "p") return `<p style="margin:6px 0;max-width:85ch">${b.lead ? `<b>${esc(b.lead)}</b>` : ""}${esc(b.s)}</p>`;
    if (b.k === "note") return `<p class="note">${esc(b.s)}</p>`;
    if (b.k === "img") return `<figure style="margin:10px 0"><img src="${b.c.toDataURL("image/jpeg", 0.85)}" alt="${esc(b.cap)}" style="width:${Math.round(b.w * 100)}%;max-width:100%;border:1px solid var(--line);border-radius:6px"><figcaption class="note">${esc(b.cap)}</figcaption></figure>`;
    if (b.k === "imgs") return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:10px 0">${b.items.map(x => `<figure style="margin:0"><img src="${x.c.toDataURL("image/jpeg", 0.85)}" alt="${esc(x.cap)}" style="width:100%;border:1px solid var(--line);border-radius:6px"><figcaption class="note">${esc(x.cap)}</figcaption></figure>`).join("")}</div>`;
    if (b.k === "t") return `<div class="scroll"><table>${b.kv ? "" : `<tr>${b.head.map((h, i) => `<th class="${(b.num || []).includes(i) ? "" : "l"}">${esc(h)}</th>`).join("")}</tr>`}${b.rows.map((r, ri) => `<tr${b.bold === ri ? ' style="font-weight:700"' : ""}>${r.map((c, i) => `<td class="${(b.num || []).includes(i) ? "" : "l"}"${b.kv && !i ? ' style="font-weight:600;width:9em"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
    return "";
  }).join("");
}
function renderR() {
  const R = PTS(), tot = TOTAL();
  $("pt-tot").textContent = fp(tot) + " / 100 p.";
  $("pts").innerHTML = `<tr><th>Uzdevums</th><th>Punkti</th><th>Maks.</th></tr>` + R.map(r => `<tr><td>${esc(r.l)}</td><td>${r.fb ? "–" : fp(r.got)}</td><td>${fp(r.max)}</td></tr>`).join("") + `<tr style="font-weight:700"><td>Kopā</td><td>${fp(tot)}</td><td>100</td></tr>`;
  $("agree").checked = !!S.agree;
  try { $("rep").innerHTML = blocksHTML(buildReport(reportImages())); } catch (e) { console.error(e); $("rep").innerHTML = `<p class="msg bad">Atskaiti neizdevās sagatavot: ${esc(e.message)}</p>`; }
}

/* ================= PDF (lapas zīmē kanvā) ================= */
function richLines(ctx, runs, maxW) {
  const toks = []; runs.forEach(r => String(r.t).split(/(\s+)/).forEach(w => { if (w) toks.push({ w, b: r.b }); }));
  const lines = []; let cur = [], cw = 0;
  toks.forEach(tk => {
    ctx.font = tk.b ? FB : FN; const w = ctx.measureText(tk.w).width;
    if (/^\s+$/.test(tk.w)) { if (cur.length) { cur.push({ w: " ", b: tk.b, x: cw }); cw += ctx.measureText(" ").width; } return; }
    if (cw + w > maxW && cur.length) { while (cur.length && cur[cur.length - 1].w === " ") cur.pop(); lines.push(cur); cur = []; cw = 0; }
    if (w > maxW) { let s = ""; for (const ch of tk.w) { if (ctx.measureText(s + ch).width > maxW) { cur.push({ w: s, b: tk.b, x: cw }); lines.push(cur); cur = []; cw = 0; s = ""; } s += ch; } tk = { w: s, b: tk.b }; }
    cur.push({ w: tk.w, b: tk.b, x: cw }); cw += ctx.measureText(tk.w).width;
  });
  if (cur.length) lines.push(cur); return lines;
}
let FN = "", FB = "";
function layoutPages(B) {
  const PW = 794, PH = 1123, M = 62, CW = PW - 2 * M, BOT = PH - 70, SCL = 2, pages = [];
  let cv, ctx, y;
  const newPage = () => { cv = document.createElement("canvas"); cv.width = PW * SCL; cv.height = PH * SCL; ctx = cv.getContext("2d"); ctx.scale(SCL, SCL); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, PW, PH); ctx.textBaseline = "alphabetic"; y = M; pages.push(cv); };
  newPage();
  const text = (runs, size, lh, color, indent) => {
    FN = `${size}px ${FONT}`; FB = `700 ${size}px ${FONT}`;
    const lines = richLines(ctx, runs, CW - (indent || 0));
    lines.forEach(l => { if (y + lh > BOT) newPage(); l.forEach(tk => { ctx.font = tk.b ? FB : FN; ctx.fillStyle = color; ctx.fillText(tk.w, M + (indent || 0) + tk.x, y + size); }); y += lh; });
  };
  B.forEach((b, bi) => {
    if (b.k === "h1") { text([{ t: b.s, b: 1 }], 24, 30, "#1240e0"); y += 6; }
    else if (b.k === "h2") { const nxt = B[bi + 1]; if (y + 40 + (nxt && nxt.k === "img" ? 200 : 60) > BOT) newPage(); else y += 12; text([{ t: b.s, b: 1 }], 17, 23, "#0b0d12"); ctx.fillStyle = "#1240e0"; ctx.fillRect(M, y + 1, 40, 2.5); y += 10; }
    else if (b.k === "h3") { const nxt = B[bi + 1]; if (y + 30 + (nxt && nxt.k === "img" ? 220 : 40) > BOT) newPage(); else y += 6; text([{ t: b.s, b: 1 }], 13.5, 19, "#0b0d12"); y += 2; }
    else if (b.k === "p") { text((b.lead ? [{ t: b.lead, b: 1 }] : []).concat([{ t: b.s }]), 11.5, 16.5, "#1a1d24"); y += 6; }
    else if (b.k === "note") { text([{ t: b.s }], 9.5, 13.5, "#596072"); y += 6; }
    else if (b.k === "img") {
      const w = CW * b.w, h = w * b.c._h / b.c._w, hh = Math.min(h, BOT - M - 30), ww = hh < h ? hh * b.c._w / b.c._h : w;
      if (y + hh + 26 > BOT) newPage();
      ctx.drawImage(b.c, M + (CW - ww) / 2, y, ww, hh); ctx.strokeStyle = "#dde1ea"; ctx.lineWidth = 0.8; ctx.strokeRect(M + (CW - ww) / 2, y, ww, hh); y += hh + 4;
      text([{ t: b.cap }], 9.5, 13, "#596072"); y += 8;
    }
    else if (b.k === "imgs") {
      const gap = 12, w = (CW - gap) / 2;
      for (let i = 0; i < b.items.length; i += 2) {
        const pair = b.items.slice(i, i + 2), hs = pair.map(x => w * x.c._h / x.c._w), hh = Math.max(...hs);
        FN = `8.5px ${FONT}`; FB = `700 8.5px ${FONT}`;
        const capL = pair.map(x => richLines(ctx, [{ t: x.cap }], w)), capH = Math.max(...capL.map(l => l.length)) * 11.5;
        if (y + hh + capH + 12 > BOT) newPage();
        pair.forEach((x, j) => {
          const xx = M + j * (w + gap); ctx.drawImage(x.c, xx, y, w, hs[j]); ctx.strokeStyle = "#dde1ea"; ctx.lineWidth = 0.8; ctx.strokeRect(xx, y, w, hs[j]);
          capL[j].forEach((l, li) => l.forEach(tk => { ctx.font = FN; ctx.fillStyle = "#596072"; ctx.fillText(tk.w, xx + tk.x, y + hh + 12 + li * 11.5); }));
        });
        y += hh + capH + 14;
      }
    }
    else if (b.k === "t") {
      const fs = 10, lh = 13.5, pad = 5, n = b.head.length, F0 = `${fs}px ${FONT}`, F1 = `700 ${fs}px ${FONT}`;
      const nat = b.head.map((h, i) => { ctx.font = F1; const hw = b.kv ? 0 : ctx.measureText(h).width; ctx.font = F0; return Math.max(hw, ...b.rows.map(r => ctx.measureText(String(r[i])).width)) + 2 * pad + 2; });
      const minW = b.head.map((h, i) => Math.min(nat[i], (b.num || []).includes(i) ? nat[i] : 70));
      let W = nat.slice(); const tot = W.reduce((a, c) => a + c, 0);
      if (tot > CW) { const flex = W.map((w, i) => w - minW[i]), fl = flex.reduce((a, c) => a + c, 0), over = tot - CW; W = W.map((w, i) => w - (fl ? flex[i] / fl * over : over / n)); }
      else if (!b.kv) { const extra = CW - tot; W[0] += extra * 0.6; W[n - 1] += extra * 0.4; }
      else W = [140, CW - 140];
      const cellLines = (txt, w, bold) => { FN = F0; FB = F1; return richLines(ctx, [{ t: String(txt), b: bold }], w - 2 * pad); };
      const drawRow = (cells, bold, bg) => {
        const L = cells.map((c, i) => cellLines(c, W[i], bold || (b.kv && i === 0)));
        const h = Math.max(...L.map(l => l.length)) * lh + 2 * pad - 2;
        if (y + h > BOT) { newPage(); if (!b.kv && !bold) drawRow(b.head, true, "#eef2ff"); }
        if (bg) { ctx.fillStyle = bg; ctx.fillRect(M, y, CW, h); }
        let x = M;
        L.forEach((lines, i) => {
          const right = (b.num || []).includes(i);
          lines.forEach((l, li) => { const lw = l.length ? l[l.length - 1].x + (ctx.font = l[l.length - 1].b ? F1 : F0, ctx.measureText(l[l.length - 1].w).width) : 0; l.forEach(tk => { ctx.font = tk.b ? F1 : F0; ctx.fillStyle = "#0b0d12"; ctx.fillText(tk.w, right ? x + W[i] - pad - lw + tk.x : x + pad + tk.x, y + pad + fs + li * lh - 1); }); });
          x += W[i];
        });
        ctx.strokeStyle = "#dde1ea"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(M, y + h); ctx.lineTo(M + CW, y + h); ctx.stroke();
        y += h;
      };
      if (!b.kv) drawRow(b.head, true, "#eef2ff");
      b.rows.forEach((r, ri) => drawRow(r, b.bold === ri, b.bold === ri ? "#f4f6fb" : null));
      y += 10;
    }
  });
  const who = (S.who || "").trim() || "—", tot = TOTAL();
  pages.forEach((c, i) => { const x = c.getContext("2d"); x.font = `9px ${FONT}`; x.fillStyle = "#596072"; x.textAlign = "left"; x.fillText(`${who} · ${S.ter || "—"} · IV0597 praktiskais darbs · izveidots ${nowStr()}`, M, PH - 34); x.textAlign = "right"; x.fillText(`Punkti: ${tot}/100 · ${i + 1}. lpp. no ${pages.length}`, PW - M, PH - 34); x.strokeStyle = "#dde1ea"; x.beginPath(); x.moveTo(M, PH - 48); x.lineTo(PW - M, PH - 48); x.stroke(); });
  return pages;
}
const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
async function makePDF() {
  await loadScript("lib/pdf-lib.min.js");
  try { await document.fonts.ready; } catch (e) {}
  const B = buildReport(reportImages()), pages = layoutPages(B);
  const pdf = await PDFLib.PDFDocument.create();
  pdf.setTitle(`IV0597 praktiskais darbs – ${S.ter || ""}`); pdf.setAuthor((S.who || "").trim()); pdf.setSubject("Teritoriālās attīstības potenciāls un scenāriji"); pdf.setCreator("IV0597 lietotne"); pdf.setCreationDate(new Date());
  for (const c of pages) { const img = await pdf.embedJpg(await (await toBlob(c, "image/jpeg", 0.9)).arrayBuffer()); const pg = pdf.addPage([595.28, 841.89]); pg.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 }); }
  return new Blob([await pdf.save()], { type: "application/pdf" });
}

/* ================= DOCX ================= */
async function makeDOCX() {
  await loadScript("lib/docx.js");
  const d = window.docx, B = buildReport(reportImages());
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ImageRun, AlignmentType, Footer, PageNumber, ShadingType, BorderStyle } = d;
  const ch = [];
  for (const b of B) {
    if (b.k === "h1") ch.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: b.s })] }));
    else if (b.k === "h2") ch.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: b.s })] }));
    else if (b.k === "h3") ch.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: b.s })] }));
    else if (b.k === "p") ch.push(new Paragraph({ spacing: { after: 120 }, children: (b.lead ? [new TextRun({ text: b.lead, bold: true })] : []).concat([new TextRun({ text: b.s })]) }));
    else if (b.k === "note") ch.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: b.s, size: 18, color: "596072" })] }));
    else if (b.k === "img") {
      const data = new Uint8Array(await (await toBlob(b.c, "image/png")).arrayBuffer()), w = Math.round(600 * b.w), h = Math.round(w * b.c._h / b.c._w);
      ch.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "png", data, transformation: { width: w, height: h } })] }));
      ch.push(new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: b.cap, size: 18, color: "596072", italics: true })] }));
    }
    else if (b.k === "imgs") {
      const { BorderStyle: BS } = d, none = { style: BS.NONE, size: 0, color: "FFFFFF" }, nb = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
      const cell = async x => { if (!x) return new TableCell({ borders: nb, children: [new Paragraph({ children: [] })] }); const data = new Uint8Array(await (await toBlob(x.c, "image/jpeg", 0.88)).arrayBuffer()), w = 295, h = Math.round(w * x.c._h / x.c._w); return new TableCell({ borders: nb, width: { size: 50, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [new ImageRun({ type: "jpg", data, transformation: { width: w, height: h } })] }), new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: x.cap, size: 16, color: "596072", italics: true })] })] }); };
      const rows = [];
      for (let i = 0; i < b.items.length; i += 2) rows.push(new TableRow({ cantSplit: true, children: [await cell(b.items[i]), await cell(b.items[i + 1])] }));
      ch.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: nb, rows }));
      ch.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    }
    else if (b.k === "t") {
      const mk = (cells, head, bold) => new TableRow({ tableHeader: head, children: cells.map((c, i) => new TableCell({ shading: head ? { type: ShadingType.CLEAR, color: "auto", fill: "EEF2FF" } : undefined, children: [new Paragraph({ alignment: (b.num || []).includes(i) ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: String(c), bold: head || bold || (b.kv && i === 0), size: 19 })] })] })) });
      const rows = (b.kv ? [] : [mk(b.head, true)]).concat(b.rows.map((r, ri) => mk(r, false, b.bold === ri)));
      ch.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
      ch.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
    }
  }
  const who = (S.who || "").trim() || "—";
  const doc = new Document({
    creator: who, title: `IV0597 praktiskais darbs – ${S.ter || ""}`,
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [{ properties: {}, footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ text: `${who} · ${S.ter || "—"} · IV0597 · `, size: 16, color: "596072" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "596072" })] })] }) }, children: ch }],
  });
  return await Packer.toBlob(doc);
}

/* ================= XLSX ================= */
const xmlEsc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
function colName(i) { let s = ""; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
async function makeXLSX(sheets) {
  const z = new JSZip();
  z.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
  z.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  z.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xmlEsc(s.name.replace(/[\\/?*[\]:]/g, " ").slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`);
  z.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  z.file("xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEEF2FF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  sheets.forEach((s, si) => {
    const widths = []; s.rows.forEach(r => (r || []).forEach((c, i) => { widths[i] = Math.max(widths[i] || 6, Math.min(60, String(c == null ? "" : c).length + 2)); }));
    const rows = s.rows.map((r, ri) => `<row r="${ri + 1}">${(r || []).map((c, ci) => { if (c == null || c === "") return ""; const ref = colName(ci) + (ri + 1), st = (s.head || []).includes(ri) ? ' s="1"' : (s.bold || []).includes(ri) ? ' s="2"' : ""; return typeof c === "number" && isFinite(c) ? `<c r="${ref}"${st}><v>${c}</v></c>` : `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xmlEsc(c)}</t></is></c>`; }).join("")}</row>`).join("");
    z.file(`xl/worksheets/sheet${si + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">${(s.head || []).includes(0) ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : ""}</sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows}</sheetData></worksheet>`);
  });
  return await z.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function workbookSheets() {
  const sh = [], P = PTS(), r2 = x => num(x) ? Math.round(x * 100) / 100 : x;
  sh.push({ name: "Kopsavilkums", head: [5], rows: [["IV0597 praktiskais darbs: attīstības potenciāls un scenāriji"], ["Students", S.who || ""], ["Teritorija", S.ter || ""], ["Datums", nowStr()], ["Punkti", TOTAL()], ["Uzdevums", "Punkti", "Maks.", "Piezīme"]].concat(P.map(r => [r.l, r.fb ? "–" : r.got, r.max, r.fb ? "pievienots automātiski" : ""])), bold: [0] });
  DSK.forEach(k => {
    const u = S.up[k]; if (!u) return;
    if (u.status === "ok") sh.push({ name: DS[k].code, head: [3], rows: [[u.title || DS[k].code], ["Avots: " + (u.link || DS[k].url) + "; fails " + u.file + "; " + u.at], []].concat([u.head]).concat(u.raw.map(r => r.map((c, i) => { const n = cellNum(c); return n !== null && i > 0 && !/^20\d\d$/.test(c) ? n : c; }))) });
    else { const cols = REFCOLS[k].map(c => DS[k].cols.find(x => x.k === c)); sh.push({ name: DS[k].code, head: [2], rows: [[DS[k].code + " (pievienots automātiski no lietotnes datiem)"], []].concat([["Teritoriālā vienība", "Laika periods"].concat(cols.map(c => c.l))]).concat(NAMES.flatMap(n => DS[k].yrs.map(y => [n, y].concat(cols.map(c => u.vals[n][y][c.k]))))) }); }
  });
  const L = inds();
  sh.push({ name: "Rādītāji", head: [0], rows: [["Teritorija"].concat(L.map(i => `${i.l} (${i.src})`))].concat(NAMES.map(n => [n].concat(L.map(i => r2(i.f(n)))))) });
  if (S.ter && DSK.every(dsOk)) {
    const R = compute(L, null, "mm"), Rz = compute(L, null, "z");
    sh.push({ name: "Indekss", head: [0, L.length + 3], rows: [["Rādītājs", "Virziens", "Svars"]].concat(L.map(i => [i.l, dirOf(i) > 0 ? "+" : "−", S.w[i.k]])).concat([[], ["Reitings"], ["Vieta (min–max)", "Teritorija", "Indekss (min–max)", "Vieta (standartizācija)", "Indekss (z)"]]).concat(R.ok.map(r => { const z = Rz.ok.find(x => x.n === r.n); return [r.rk, r.n, r2(r.ix), z.rk, r2(z.ix)]; })) });
    const X = scen(); const yrs = []; for (let y = 2026; y <= 2035; y++) yrs.push(y);
    sh.push({ name: "Scenāriji", head: [0, 7, 14], rows: [["Scenārijs", "Pieņēmumi", "Nosaukums", "Dabiskais pieaugums, ‰", "Migrācijas saldo, ‰", "r, %"]].concat(X.sc.map((s, i) => [s.q, qLabel(s.q), S.sc[i].n || "", S.sc[i].nat, S.sc[i].mig, r2(s.r * 100)])).concat([[], ["Iedzīvotāju skaits"], []]).concat([["Gads"].concat(X.sc.map(s => s.q))]).concat(yrs.map((y, j) => [y].concat(X.sc.map(s => Math.round(s.pts[j][1]))))).concat([[], ["Metodes pārbaude (no 2021)"], []]).concat([["Gads", "Faktiski", "Vidējā likme 2016–2020", "2020. gada likme"]]).concat([0, 1, 2, 3, 4, 5].map(j => [2021 + j, X.t.p[5 + j], Math.round(X.btm[j][1]), Math.round(X.bt20[j][1])])) });
  }
  const ys = []; for (let y = 2016; y <= 2026; y++) ys.push(y);
  sh.push({ name: "Iedzīvotāji 2016-2026", head: [0, 44, 88], rows: [["Iedzīvotāju skaits gada sākumā"].concat(ys)].concat(NAMES.map(n => [n].concat(byN(n).p))).concat([[], ["Dabiskais pieaugums"].concat(ys.slice(0, 10))]).concat(NAMES.map(n => [n].concat(byN(n).na))).concat([[], ["Migrācijas saldo"].concat(ys.slice(0, 10))]).concat(NAMES.map(n => [n].concat(byN(n).mi))) });
  sh.push({ name: "Ekonomiskie rādītāji", head: [0], rows: [["Teritorija"].concat(COL.map(c => `${c.nr} ${c.l} (${c.code}, ${c.y})${colOk(c.k) ? "" : " – nav savākts"}`))].concat(NAMES.map(n => [n].concat(COL.map(c => r2(c.f(n)))))) });
  sh.push({ name: "Ģeodati OSM 2024", head: [0], rows: [["Teritorija", "Platība, km²", "Dzīvojamās ēkas"].concat(DIST.map(x => x.l)).concat(Object.values(OBJ).map(o => o.l + ", skaits"))].concat(NAMES.map(n => [n, r2(GD[n].plat), GD[n].maj].concat(DIST.map(x => Math.round(GD[n][x.k]))).concat(Object.keys(OBJ).map(o => OBJ[o].f(n))))).concat([[], ["Avots: OpenStreetMap; dati savākti ar uzdevuma autores skriptiem 2024. gadā. Dati var būt nepilnīgi."]]) });
  return sh;
}

/* ================= pogas ================= */
function dlMsg(s, cls) { const m = $("dl-msg"); m.className = "msg " + (cls || ""); m.textContent = s; }
async function doDownload(kind) {
  const miss = [!(S.who || "").trim() ? "ierakstiet vārdu un uzvārdu" : "", !S.ter ? "izvēlieties teritoriju" : ""].filter(Boolean);
  if (miss.length) { dlMsg("Lai saglabātu atskaiti, " + miss.join(" un ") + " (cilnē „Sākums” vai šeit augšā).", "bad"); return; }
  const btn = $("dl-" + kind); btn.disabled = true;
  try {
    let blob, name;
    if (kind === "pdf") {
      const prev = { pdf: S.pdf, at: S.pdfAt }; S.pdf = true; S.pdfAt = nowStr();
      dlMsg("Veidoju PDF…");
      try { blob = await makePDF(); } catch (e) { S.pdf = prev.pdf; S.pdfAt = prev.at; throw e; }
      name = fileBase() + ".pdf";
      let st; try { st = await saveFile(name, blob); } catch (e) { S.pdf = prev.pdf; S.pdfAt = prev.at; save(); throw e; }
      save(); dlMsg(`PDF saglabāts (${name}). Nosūtiet to pasniedzējai uz e-pastu, kas paziņots nodarbībā.`, "ok");
    } else if (kind === "docx") { dlMsg("Veidoju DOCX…"); blob = await makeDOCX(); name = fileBase() + ".docx"; await saveFile(name, blob); dlMsg(`DOCX saglabāts (${name}).`, "ok"); }
    else { dlMsg("Veidoju Excel failu…"); blob = await makeXLSX(workbookSheets()); name = fileBase() + "_dati.xlsx"; await saveFile(name, blob); dlMsg(`Excel fails saglabāts (${name}).`, "ok"); }
  } catch (e) {
    const code = e && e.code;
    dlMsg(code === "declined" ? "Saglabāšana atcelta." : code === "rate_limited" ? "Pagaidiet mirkli un mēģiniet vēlreiz." : code === "host_unavailable" || code === "unavailable" ? "Šeit failus saglabāt nevar. Atveriet lietotni pārlūkā datorā." : "Neizdevās: " + (e && e.message || e), "bad");
  } finally { btn.disabled = false; renderTop(); if (S.tab === "r") renderR(); }
}
$("dl-pdf").addEventListener("click", () => doDownload("pdf"));
$("dl-docx").addEventListener("click", () => doDownload("docx"));
$("dl-xlsx").addEventListener("click", () => doDownload("xlsx"));
$("agree").addEventListener("change", e => { S.agree = e.target.checked; save(); renderTop(); renderR(); });
if (S.tab === "r") renderR();

/* ================= darba saglabāšana un ielāde ================= */
function progMsg(t, cls) { document.querySelectorAll(".prog-msg").forEach(e => { e.className = "msg prog-msg " + (cls || ""); e.innerHTML = t; }); }
async function exportProgress() {
  let geo = null; try { if (S.geo && S.geo.status === "ok") geo = JSON.parse(localStorage.getItem(GKEY) || "null"); } catch (e) {}
  const data = { app: "IV0597", v: 4, at: nowStr(), S, geo };
  const name = fileBase() + "_progress.json";
  try { await saveFile(name, new Blob([JSON.stringify(data)], { type: "application/json" })); progMsg(`✓ Darbs saglabāts failā ${esc(name)}. Lai turpinātu citā datorā, atveriet lietotni un nospiediet „Ielādēt saglabāto darbu”.`, "ok"); }
  catch (e) { progMsg("Failu saglabāt neizdevās.", "bad"); }
}
let IMP = null;
function applyImport() {
  if (!IMP) return; const d = IMP; IMP = null;
  S = sanitizeState(d.S);
  if (d.geo && d.geo.t) { try { localStorage.setItem(GKEY, JSON.stringify(d.geo)); } catch (e) {} GM = prepGeo(d.geo); }
  else loadGeo();
  Object.keys(TMP).forEach(k => delete TMP[k]);
  TMP.a1 = S.q.a1 ? Object.assign({}, S.q.a1.a) : Object.assign({}, S.dir);
  save(); progMsg(`✓ Ielādēts darbs no ${esc(d.at || "faila")}${d.S.who ? " (" + esc(d.S.who) + ")" : ""}.`, "ok"); show(S.tab || "sakums");
  renderTop();
}
async function importProgress(file) {
  if (!file) return;
  if (file.size > 20 * 1024 * 1024) { progMsg("Fails ir pārāk liels – tas nav šīs lietotnes saglabātais darbs.", "bad"); return; }
  let d; try { d = JSON.parse(await file.text()); } catch (e) { d = null; }
  if (!d || d.app !== "IV0597" || !d.S || typeof d.S !== "object") { progMsg("Šis fails nav šīs lietotnes saglabātais darbs (vajag failu …_progress.json).", "bad"); return; }
  IMP = d;
  const has = S.ter || Object.keys(S.q).length || Object.keys(S.up).length;
  if (!has) return applyImport();
  progMsg(`Ielādējot failu, pašreizējais darbs šajā pārlūkā tiks aizstāts. <button class="btn small fill" data-impy="1">Jā, ielādēt</button> <button class="btn small ghost" data-impn="1">Atcelt</button>`, "warn");
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.progsave) exportProgress();
  if (b.dataset.impy) applyImport();
  if (b.dataset.impn) { IMP = null; progMsg("Ielāde atcelta."); }
  if (b.dataset.imgzip) downloadImages(b);
});
document.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.progload) { importProgress(e.target.files[0]); e.target.value = ""; } });

/* ================= attēli StoryMap prezentācijai ================= */
async function downloadImages(btn) {
  if (!S.ter) { dlMsg("Vispirms izvēlieties teritoriju.", "bad"); return; }
  btn.disabled = true; dlMsg("Gatavoju attēlus…");
  try {
    const im = reportImages(), z = new JSZip(), add = async (c, n) => { if (c) z.file(n + ".png", await toBlob(c, "image/png")); };
    await add(im.outline, "4_1_robezas");
    const ho = hmOrder(); for (let i = 0; i < ho.length; i++) await add(im.hm[ho[i].k], `4_2_${String(i + 1).padStart(2, "0")}_${ascii(ho[i].head)}`);
    const dmo = dmOrder(); for (let i = 0; i < dmo.length; i++) await add(im.dm[dmo[i].k], `4_3_${i + 1}_${ascii(dmo[i].head)}_${dmo[i].u === "km2" ? "uz_km2" : "uz_1000"}`);
    await add(im.gd, "3_attalums_lidz_veikalam"); await add(im.rank, "A_attistibas_potenciala_indekss"); await add(im.hist, "B1_iedzivotaju_skaits"); await add(im.scen, "B3_scenariji_2035"); await add(im.bt, "B4_metodes_parbaude");
    const n = Object.keys(z.files).length; if (!n) { dlMsg("Vēl nav neviena attēla – vispirms izpildiet uzdevumus.", "bad"); return; }
    const name = fileBase() + "_atteli.zip"; await saveFile(name, await z.generateAsync({ type: "blob" }));
    dlMsg(`✓ ${n} attēli saglabāti (${name}). Tos var ievietot StoryMap kopā ar tekstu no atskaites sadaļas „Gala prezentācijai (StoryMap)”.`, "ok");
  } catch (e) { console.error(e); dlMsg("Attēlus saglabāt neizdevās.", "bad"); }
  finally { btn.disabled = false; }
}

/* ================= prezentācija par savu teritoriju (PPTX) ================= */
const lc1 = w => /^[A-ZĀČĒĢĪĶĻŅŠŪŽ]{2}/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1);
async function makePPTX() {
  const prevZip = window.JSZip;
  await loadScript("lib/pptxgen.bundle.js");
  if (prevZip) window.JSZip = prevZip;
  const t = S.ter, im = reportImages(), who = (S.who || "").trim(), D = sumData(), MP = mapPicks(im);
  // RTU prezentāciju veidnes krāsas
  const COLR = { tl: "005551", tl2: "27C4A6", lime: "BDCF3C", mag: "B72E91", yel: "FFC832", ink: "1F2A2A", mut: "5F6B6B", gray: "A6A6A6", light: "EEF4F3", white: "FFFFFF" };
  const bg = async f => { const r = await fetch("img/" + f); if (!r.ok) throw new Error("Neizdevās ielādēt " + f); const bl = await r.blob(); return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).replace(/^data:/, "")); fr.readAsDataURL(bl); }); };
  const [BG1, BG3, BG4] = await Promise.all(["rtu_tituls.png", "rtu_saturs.png", "rtu_beigas.png"].map(bg));
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE"; pres.author = who || "Students"; pres.title = t + " – attīstības potenciāls un scenāriji";
  pres.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
  pres.defineSlideMaster({ title: "SATURS", background: { data: BG3 }, objects: [
    { text: { text: "Rīgas Tehniskā universitāte", options: { x: 0.67, y: 6.9, w: 3.6, h: 0.35, fontSize: 11, color: COLR.gray, fontFace: "Arial" } } },
    { text: { text: `${t} · ${who}`, options: { x: 4.3, y: 6.9, w: 6.5, h: 0.35, fontSize: 11, color: COLR.gray, fontFace: "Arial", align: "center" } } },
  ], slideNumber: { x: 12.0, y: 6.9, w: 0.7, h: 0.35, fontSize: 11, color: COLR.gray } });
  const T0 = (s, tx) => s.addText(tx, { x: 0.67, y: 0.35, w: 12, h: 0.85, fontSize: 30, bold: true, color: COLR.tl, fontFace: "Arial", margin: 0, valign: "middle", isTextBox: true });
  const TX = (s, tx, o) => s.addText(tx, Object.assign({ fontSize: 16, color: COLR.ink, fontFace: "Arial", margin: 0, valign: "top", isTextBox: true }, o));
  const CARD = (s, x, y, w, h, c) => s.addShape(pres.ShapeType.rect, { x, y, w, h, fill: { color: c || COLR.light }, line: { color: c || COLR.light } });
  const BAR = (s, x, y, h, c) => s.addShape(pres.ShapeType.rect, { x, y, w: 0.08, h, fill: { color: c || COLR.tl }, line: { color: c || COLR.tl } });
  const DOT = (s, n, x, y) => { s.addShape(pres.ShapeType.ellipse, { x, y, w: 0.6, h: 0.6, fill: { color: COLR.tl }, line: { color: COLR.tl } }); TX(s, String(n), { x, y, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: COLR.white, align: "center", valign: "middle" }); };
  const BUL = (xs, last) => xs.map((x, j) => (typeof x === "string" ? { text: x, options: { bullet: true, breakLine: j < xs.length - 1 } } : Object.assign({}, x, { options: Object.assign({ bullet: true, breakLine: j < xs.length - 1 }, x.options) })));
  const IMGD = c => c.toDataURL("image/png").replace(/^data:/, "");
  const IMGFIT = (s, c, x, y, w, h) => { const r = Math.min(w / c._w, h / c._h), iw = c._w * r, ih = c._h * r; s.addImage({ data: IMGD(c), x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih }); };
  const slide = () => pres.addSlide({ masterName: "SATURS" });
  const SRC = (s, tx) => TX(s, tx, { x: 0.67, y: 6.35, w: 10.5, h: 0.35, fontSize: 11, italic: true, color: COLR.mut });
  const MAPS = (title, items, src) => {
    items = items.filter(x => x && x.c); if (!items.length) return;
    const s = slide(); T0(s, title);
    if (items.length === 1) { const it = items[0]; IMGFIT(s, it.c, 1.9, 1.35, 9.5, 4.4); TX(s, it.note, { x: 0.67, y: 5.85, w: 12, h: 0.4, fontSize: 14, align: "center" }); }
    else items.slice(0, 2).forEach((it, i) => {
      const x = 0.67 + i * 6.1;
      IMGFIT(s, it.c, x, 1.35, 5.9, 3.5);
      TX(s, it.head, { x, y: 4.95, w: 5.9, h: 0.4, fontSize: 17, bold: true, color: COLR.tl, align: "center" });
      TX(s, it.note, { x: x + 0.2, y: 5.38, w: 5.5, h: 0.6, fontSize: 12, color: COLR.mut, align: "center" });
    });
    SRC(s, `Teritorija kartē ir apvilkta. ${src}`);
  };

  // 1. Titullapa (RTU veidne)
  let s = pres.addSlide(); s.background = { data: BG1 };
  TX(s, "IV0597 · Reģionu attīstības sociālekonomiskā analīze, plānošana un organizēšana", { x: 0.8, y: 2.35, w: 11.8, h: 0.5, fontSize: 16, color: COLR.white, align: "center" });
  TX(s, t, { x: 0.8, y: 2.95, w: 11.8, h: 1.3, fontSize: 48, bold: true, color: COLR.white, align: "center", valign: "middle" });
  TX(s, "Teritoriālās attīstības potenciāls un scenāriji līdz 2035. gadam", { x: 0.8, y: 4.3, w: 11.8, h: 0.6, fontSize: 24, color: COLR.white, align: "center" });
  TX(s, [{ text: "Autors: " + (who || "Students"), options: { breakLine: true } }, { text: "Praktiskais darbs, " + nowStr().slice(0, 10) }], { x: 6.3, y: 5.6, w: 6.3, h: 0.9, fontSize: 16, color: COLR.white });

  // 2. Ko es darīju
  s = slide(); T0(s, "Ko es darīju praktiskajā darbā");
  D.did.forEach(([h, d], i) => {
    const y = 1.45 + i * 0.85; DOT(s, i + 1, 0.67, y);
    TX(s, h, { x: 1.5, y, w: 2.5, h: 0.6, fontSize: 18, bold: true, color: COLR.tl, valign: "middle" });
    TX(s, d, { x: 4.0, y, w: 8.6, h: 0.6, fontSize: 15, valign: "middle" });
  });

  // 3. Skaitļos
  s = slide(); T0(s, `${t} skaitļos`);
  D.tiles.forEach(([v, l, cmp], i) => {
    const x = 0.67 + (i % 3) * 4.05, y = 1.45 + Math.floor(i / 3) * 2.45, c = [COLR.tl, COLR.tl2, COLR.lime][i % 3];
    CARD(s, x, y, 3.85, 2.2); BAR(s, x, y, 2.2, c);
    TX(s, v, { x: x + 0.3, y: y + 0.2, w: 3.4, h: 0.8, fontSize: 34, bold: true, color: COLR.tl });
    TX(s, l, { x: x + 0.3, y: y + 1.05, w: 3.4, h: 0.6, fontSize: 14, bold: true });
    TX(s, cmp, { x: x + 0.3, y: y + 1.65, w: 3.4, h: 0.4, fontSize: 12, color: COLR.mut });
  });

  // 4. Karstuma kartes
  const { eco, dem, dms } = MP;
  if (!eco.length && !dem.length && im.outline) { s = slide(); T0(s, "Mana teritorija kartē"); IMGFIT(s, im.outline, 0.67, 1.35, 12, 4.9); }
  MAPS(eco.length > 2 ? "Karstuma kartes: ekonomiskie rādītāji (1/2)" : "Karstuma kartes: ekonomiskie rādītāji", eco.slice(0, 2), "Avoti: CSP, data.gov.lv");
  MAPS("Karstuma kartes: ekonomiskie rādītāji (2/2)", eco.slice(2, 4), "Avoti: CSP, data.gov.lv");
  MAPS("Karstuma kartes: demogrāfiskie rādītāji", dem, "Avoti: CSP, data.gov.lv");
  // 5. Blīvuma kartes
  MAPS(dms.length > 2 ? "Blīvuma kartes: telpiskie dati (1/2)" : "Blīvuma kartes: telpiskie dati", dms.slice(0, 2), "Avoti: OpenStreetMap (2024), CSP, data.gov.lv");
  MAPS("Blīvuma kartes: telpiskie dati (2/2)", dms.slice(2, 4), "Avoti: OpenStreetMap (2024), CSP, data.gov.lv");

  // 6. Pakalpojumu pieejamība
  if (im.gd) {
    s = slide(); T0(s, "Telpiskie dati: pakalpojumu pieejamība");
    IMGFIT(s, im.gd, 0.67, 1.35, 6.9, 4.4);
    const rows = DIST.filter(x => !x.warn).map(x => { const f = n => GD[n][x.k]; return [x.l.replace(/^Vidējais attālums līdz /, "").replace(/, m$/, ""), f0(f(t)), f0(median(NAMES.map(f))), indRank(f, t, -1) + "."]; });
    const hd = o => Object.assign({ bold: true, color: COLR.white, fill: { color: COLR.tl }, fontSize: 12 }, o || {});
    s.addTable([[{ text: "Vidējais attālums līdz…, m", options: hd() }, { text: "Teritorija", options: hd({ align: "right" }) }, { text: "Mediāna", options: hd({ align: "right" }) }, { text: "Vieta", options: hd({ align: "right" }) }]].concat(rows.map((r, i) => r.map((v, j) => ({ text: v, options: { fontSize: 12, color: COLR.ink, align: j ? "right" : "left", fill: { color: i % 2 ? COLR.white : COLR.light } } })))), { x: 7.85, y: 1.5, w: 4.8, colW: [2.15, 1.05, 0.95, 0.65], fontFace: "Arial", border: { type: "solid", pt: 0.5, color: "D5DEDD" }, rowH: 0.42 });
    TX(s, "Vieta: 1 – vistuvāk (labākā pieejamība). Vidējais attālums no dzīvojamām ēkām līdz tuvākajam objektam.", { x: 7.85, y: 4.75, w: 4.8, h: 0.8, fontSize: 12, italic: true, color: COLR.mut });
    SRC(s, "Avoti: OpenStreetMap (2024), data.gov.lv");
  }

  if (D.dataOk) {
    const { grp, me, mz, sens, top, X, fa, fb, rs, axes, best, worst, lk, need, pastMig } = D;
    // 7. Stiprās un vājās puses
    s = slide(); T0(s, "Stiprās un vājās puses");
    [["s", "Stiprās puses", COLR.tl], ["v", "Vājās puses", COLR.mag]].forEach(([k, h, c], i) => {
      const x = 0.67 + i * 6.1;
      CARD(s, x, 1.45, 5.9, 4.5, c);
      TX(s, h, { x: x + 0.35, y: 1.65, w: 5.2, h: 0.6, fontSize: 22, bold: true, color: COLR.white });
      TX(s, grp[k].length ? BUL(grp[k]) : "Nav izteiktu", { x: x + 0.35, y: 2.4, w: 5.2, h: 3.4, fontSize: 16, color: COLR.white, paraSpaceAfter: 8 });
    });
    TX(s, `Tuvu Latvijas vidējam: ${grp.m.length} rādītāji. Vērtējums pēc vietas starp 42 teritorijām (trešdaļas).`, { x: 0.67, y: 6.15, w: 12, h: 0.4, fontSize: 13, italic: true, color: COLR.mut });

    // 8. Potenciāls
    s = slide(); T0(s, "Attīstības potenciāls");
    TX(s, `${me.rk}.`, { x: 0.67, y: 1.4, w: 5.5, h: 1.5, fontSize: 88, bold: true, color: COLR.tl });
    TX(s, "vieta no 42 manā saliktajā attīstības potenciāla indeksā", { x: 0.67, y: 2.95, w: 5.8, h: 0.8, fontSize: 18, bold: true });
    TX(s, BUL([`Indekss: ${fx(me.ix)} no 100 (${THIRDS[third(me.rk)]})`, `Ar standartizāciju: ${mz}. vieta`, `Svarīgākie rādītāji manā vērtējumā: ${top.slice(0, 3).join(", ") || "–"}`].concat(sens[0] && sens[0].d ? [`Vērtējums visvairāk balstās uz: ${strip(sens[0].i.l)}`] : [])), { x: 0.67, y: 3.9, w: 6.0, h: 2.3, fontSize: 15, paraSpaceAfter: 8 });
    if (im.rank) IMGFIT(s, im.rank, 7.0, 1.3, 5.7, 5.3);

    // 9. Scenāriji: ko prognozējam
    s = slide(); T0(s, "Scenāriji: ko mēs prognozējam");
    TX(s, `Cik iedzīvotāju ${t} būs 2035. gadā?`, { x: 0.67, y: 1.4, w: 6.3, h: 0.9, fontSize: 24, bold: true, color: COLR.tl });
    TX(s, [
      { text: "Ko prognozējam. ", options: { bold: true, color: COLR.tl } }, { text: SC_WHAT, options: { breakLine: true } }, { text: " ", options: { fontSize: 8, breakLine: true } },
      { text: "Kā. ", options: { bold: true, color: COLR.tl } }, { text: SC_HOW, options: { breakLine: true } }, { text: " ", options: { fontSize: 8, breakLine: true } },
      { text: "No kā sākam. ", options: { bold: true, color: COLR.tl } }, { text: `2016–2026 iedzīvotāju skaits mainījās no ${f0(X.t.p[0])} līdz ${f0(X.P0)} (${sg((X.P0 / X.t.p[0] - 1) * 100)} %). 2021–2025 vidēji gadā: dabiskais pieaugums ${sg(rs.nm)} ‰, migrācijas saldo ${sg(rs.mm)} ‰.` },
    ], { x: 0.67, y: 2.35, w: 6.3, h: 3.9, fontSize: 15 });
    if (im.hist) IMGFIT(s, im.hist, 7.3, 1.5, 5.4, 2.6);
    CARD(s, 7.3, 4.35, 5.4, 1.75); BAR(s, 7.3, 4.35, 1.75);
    TX(s, [{ text: "Iedzīvotāju skaits mainās divu iemeslu dēļ:", options: { bold: true, breakLine: true } }, { text: "dabiskā kustība (dzimušie − mirušie) un migrācija (iebraukušie − izbraukušie). Abas mēra uz 1000 iedzīvotājiem (‰)." }], { x: 7.6, y: 4.5, w: 4.95, h: 1.5, fontSize: 13 });
    SRC(s, "Avots: CSP IRS031");

    // 10. Scenāriju matrica
    s = slide(); T0(s, "Scenāriju matrica 2×2: divi nenoteiktības faktori");
    const qPos = { AA: [1, 0], BA: [0, 0], AB: [1, 1], BB: [0, 1] }, qCol = { AA: COLR.tl, AB: COLR.tl2, BA: COLR.tl2, BB: COLR.mag };
    const gx = 2.55, gy = 1.45, cw = 2.5, ch = 2.05, gap = 0.12;
    X.sc.forEach((sc, i) => {
      const [cx, cy] = qPos[sc.q], x = gx + cx * (cw + gap), y = gy + cy * (ch + gap);
      CARD(s, x, y, cw, ch, qCol[sc.q]);
      TX(s, sc.q, { x: x + 0.2, y: y + 0.12, w: cw - 0.4, h: 0.55, fontSize: 26, bold: true, color: COLR.white });
      TX(s, (axes ? qLabel(sc.q) : "") + (scName(i) !== sc.q ? `\n„${scName(i)}”` : ""), { x: x + 0.2, y: y + 0.7, w: cw - 0.4, h: ch - 0.8, fontSize: 12, color: COLR.white });
    });
    const yl = (txt, y) => TX(s, txt, { x: 0.67, y, w: 1.75, h: ch, fontSize: 12, color: COLR.ink, valign: "middle", align: "right" });
    yl([{ text: (axes ? fb.n : "2. faktors"), options: { bold: true, color: COLR.tl, breakLine: true } }, { text: "A: " + (axes ? fb.a : "labvēlīgi") }], gy);
    yl([{ text: (axes ? fb.n : "2. faktors"), options: { bold: true, color: COLR.tl, breakLine: true } }, { text: "B: " + (axes ? fb.b : "nelabvēlīgi") }], gy + ch + gap);
    const xl = (txt, x) => TX(s, txt, { x, y: gy + 2 * ch + gap + 0.12, w: cw, h: 0.7, fontSize: 12, align: "center" });
    xl([{ text: (axes ? fa.n : "1. faktors"), options: { bold: true, color: COLR.tl, breakLine: true } }, { text: "B: " + (axes ? fa.b : "nelabvēlīgi") }], gx);
    xl([{ text: (axes ? fa.n : "1. faktors"), options: { bold: true, color: COLR.tl, breakLine: true } }, { text: "A: " + (axes ? fa.a : "labvēlīgi") }], gx + cw + gap);
    CARD(s, 8.0, 1.45, 4.65, 4.95); BAR(s, 8.0, 1.45, 4.95);
    TX(s, [
      { text: "Kā lasīt matricu", options: { bold: true, color: COLR.tl, fontSize: 16, breakLine: true } },
      { text: "Asis ir divi faktori, kas stipri ietekmē iedzīvotāju skaitu, bet kuru attīstība nav zināma. Katram ir labvēlīgais (A) un nelabvēlīgais (B) pols.", options: { breakLine: true } },
      { text: " ", options: { fontSize: 6, breakLine: true } },
      { text: "Pirmais burts – 1. faktors, otrais – 2. faktors. ", options: { bold: true } }, { text: "AA – abi labvēlīgi, BB – abi nelabvēlīgi, AB un BA – jaukti.", options: { breakLine: true } },
      { text: " ", options: { fontSize: 6, breakLine: true } },
      { text: "Kāpēc šie faktori – mani dati:", options: { bold: true, color: COLR.tl, breakLine: true } },
      { text: axes ? `${fa.n}: ${fa.hint(t)} (${fa.src}).` : "Faktori nav izvēlēti.", options: { breakLine: axes } },
    ].concat(axes ? [{ text: `${fb.n}: ${fb.hint(t)} (${fb.src}).` }] : []), { x: 8.3, y: 1.6, w: 4.2, h: 4.7, fontSize: 12 });

    // 11. Kā noteicu likmes
    s = slide(); T0(s, "Kā es noteicu scenāriju likmes");
    const hd = o => Object.assign({ bold: true, color: COLR.white, fill: { color: COLR.tl }, fontSize: 12, valign: "middle" }, o || {});
    const cell = (v, o) => ({ text: v, options: Object.assign({ fontSize: 12, color: COLR.ink, valign: "middle" }, o || {}) });
    const rows = [[cell("Scenārijs", hd()), cell("Pieņēmumi", hd()), cell("Dabiskais pieaugums, ‰", hd({ align: "right" })), cell("Migrācijas saldo, ‰", hd({ align: "right" })), cell("Kopā, ‰ gadā", hd({ align: "right" }))]];
    X.sc.forEach((sc, i) => { const f = { fill: { color: i % 2 ? COLR.white : COLR.light } }; rows.push([cell(sc.q + (scName(i) !== sc.q ? ` „${scName(i)}”` : ""), Object.assign({ bold: true }, f)), cell(axes ? qLabel(sc.q) : "–", f), cell(sg(S.sc[i].nat), Object.assign({ align: "right" }, f)), cell(sg(S.sc[i].mig), Object.assign({ align: "right" }, f)), cell(sg(sc.r * 1000), Object.assign({ align: "right", bold: true }, f))]); });
    const pf = { fill: { color: "FFF4D6" }, italic: true };
    rows.push([cell("Pagātne 2021–2025", Object.assign({ bold: true }, pf)), cell("vidēji (mazākā … lielākā vērtība)", pf), cell(`${sg(rs.nm)} (${sg(rs.nmin)} … ${sg(rs.nmax)})`, Object.assign({ align: "right" }, pf)), cell(`${sg(rs.mm)} (${sg(rs.mmin)} … ${sg(rs.mmax)})`, Object.assign({ align: "right" }, pf)), cell(sg(rs.nm + rs.mm), Object.assign({ align: "right" }, pf))]);
    s.addTable(rows, { x: 0.67, y: 1.4, w: 12, colW: [2.2, 4.4, 1.9, 1.9, 1.6], fontFace: "Arial", border: { type: "solid", pt: 0.5, color: "D5DEDD" }, rowH: 0.42 });
    TX(s, [
      { text: "Likmes iestatīju pats ar slīdņiem lietotnē. ", options: { bold: true } },
      { text: `Slīdņi pieļauj vērtības tikai noteiktās robežās (${scBoundsTxt(D)}). Orientieris – pagātnes dati: labvēlīgajā scenārijā tuvu labākajiem pēdējo gadu rādītājiem, nelabvēlīgajā – tuvu sliktākajiem.`, options: { breakLine: true } },
      { text: " ", options: { fontSize: 6, breakLine: true } },
      { text: "Tas ir eksperiments „kas būtu, ja …”: ", options: { bold: true } },
      { text: "pārbaudām, kā mainītos iedzīvotāju skaits, ja izvēlētās likmes saglabātos visus 10 gadus. Tā nav oficiāla prognoze." },
    ], { x: 0.67, y: 4.55, w: 7.4, h: 1.75, fontSize: 13 });
    CARD(s, 8.4, 4.55, 4.27, 1.7); BAR(s, 8.4, 4.55, 1.7);
    TX(s, [
      { text: "Aprēķina formula", options: { bold: true, color: COLR.tl, breakLine: true } },
      { text: "P", options: { bold: true } }, { text: "t", options: { subscript: true } }, { text: " = P" }, { text: "2026", options: { subscript: true } }, { text: " · (1 + r)" }, { text: "t − 2026", options: { superscript: true, breakLine: true } },
      { text: "r = (dabiskais pieaugums + migrācija) / 1000", options: { fontSize: 12, breakLine: true } },
      { text: "P – iedzīvotāju skaits, t – gads, r – gada likme", options: { fontSize: 11, color: COLR.mut } },
    ], { x: 8.65, y: 4.65, w: 3.9, h: 1.5, fontSize: 16 });

    // 12. Rezultāts
    s = slide(); T0(s, "Rezultāts: iedzīvotāju skaits līdz 2035. gadam");
    if (im.scen) IMGFIT(s, im.scen, 0.67, 1.35, 7.6, 3.6);
    TX(s, [
      { text: "Melnā līnija – faktiskie dati 2016–2026, krāsainās – četri scenāriji 2026–2035.", options: { breakLine: true } },
      { text: `Diapazons 2035. gadā: no ${f0(worst.p35)} (${worst.q}) līdz ${f0(best.p35)} (${best.q}) – starpība ${f0(best.p35 - worst.p35)} iedzīvotāju.`, options: { bold: true, breakLine: true } },
      { text: b3Status().logic ? "Scenāriju loģika ievērota: AA dod lielāko, BB – mazāko iedzīvotāju skaitu." : "Scenāriju loģika nav pilnībā ievērota: AA nedod lielāko vai BB nedod mazāko skaitu." },
    ], { x: 0.67, y: 5.05, w: 7.6, h: 1.2, fontSize: 13 });
    const qc = [COLR.tl, COLR.tl2, COLR.tl2, COLR.mag];
    X.sc.forEach((sc, i) => {
      const x = 8.6 + (i % 2) * 2.1, y = 1.4 + Math.floor(i / 2) * 2.1;
      CARD(s, x, y, 1.95, 1.95, qc[i]);
      TX(s, sc.q, { x, y: y + 0.15, w: 1.95, h: 0.5, fontSize: 22, bold: true, color: COLR.white, align: "center" });
      TX(s, f0(sc.p35), { x, y: y + 0.75, w: 1.95, h: 0.5, fontSize: 18, bold: true, color: COLR.white, align: "center" });
      TX(s, sg(sc.pct) + " %", { x, y: y + 1.3, w: 1.95, h: 0.45, fontSize: 15, color: COLR.white, align: "center" });
    });
    TX(s, `Iedzīvotāji 2035. gadā (2026: ${f0(X.P0)})`, { x: 8.6, y: 5.6, w: 4.05, h: 0.4, fontSize: 12, italic: true, color: COLR.mut, align: "center" });

    // 13. Metodes pārbaude
    if (im.bt) {
      s = slide(); T0(s, "Cik precīza ir metode? Pārbaude uz pagātnes datiem");
      IMGFIT(s, im.bt, 0.67, 1.35, 7.2, 3.9);
      CARD(s, 8.2, 1.45, 4.45, 4.6); BAR(s, 8.2, 1.45, 4.6);
      TX(s, [
        { text: "Ideja", options: { bold: true, color: COLR.tl, breakLine: true } },
        { text: "Iedomājamies, ka esam 2021. gada sākumā, aprēķinām 2026. gada iedzīvotāju skaitu ar tā laika likmi un salīdzinām ar faktisko.", options: { breakLine: true } },
        { text: " ", options: { fontSize: 6, breakLine: true } },
        { text: "Rezultāts", options: { bold: true, color: COLR.tl, breakLine: true } },
        { text: `Faktiski 2026: ${f0(X.act)}`, options: { breakLine: true } },
        { text: `Ar vidējo 2016–2020 likmi: ${f0(X.btm[5][1])} (kļūda ${sg(X.errM)} %)`, options: { breakLine: true } },
        { text: `Ar 2020. gada likmi: ${f0(X.bt20[5][1])} (kļūda ${sg(X.err20)} %)`, options: { breakLine: true } },
        { text: " ", options: { fontSize: 6, breakLine: true } },
        { text: "Secinājums: ", options: { bold: true } }, { text: "metode dod aptuvenu rezultātu un neparedz pēkšņus notikumus, tāpēc scenāriji rāda diapazonu, nevis precīzu skaitli." },
      ], { x: 8.5, y: 1.6, w: 4.0, h: 4.35, fontSize: 13 });
    }

    // 14. Rīcībpolitikas mērķis
    if (lk != null) {
      s = slide(); T0(s, "Rīcībpolitikas mērķis");
      const sc = X.sc[lk];
      TX(s, (need >= 0 ? "+" : "−") + f0(Math.abs(need)), { x: 0.67, y: 1.4, w: 5.8, h: 1.5, fontSize: 80, bold: true, color: COLR.tl });
      TX(s, "iedzīvotāju gadā papildus, lai 2035. gadā saglabātu 2026. gada līmeni", { x: 0.67, y: 2.95, w: 5.8, h: 0.9, fontSize: 18, bold: true });
      TX(s, Math.abs(need) <= Math.max(Math.abs(pastMig), 1) * 1.5 ? "Mērķis ir pagātnes migrācijas mērogā – sasniedzams ar aktīvu rīcību" : "Mērķis daudzkārt pārsniedz pagātnes migrāciju – grūti sasniedzams", { x: 0.67, y: 4.1, w: 5.8, h: 0.9, fontSize: 15, italic: true, color: COLR.mut });
      CARD(s, 7.0, 1.45, 5.65, 3.3); BAR(s, 7.0, 1.45, 3.3);
      TX(s, [
        { text: "Visticamākais scenārijs", options: { bold: true, color: COLR.tl, breakLine: true } }, { text: `${sc.q}${scName(lk) !== sc.q ? " „" + scName(lk) + "”" : ""} (${sg(sc.pct)} % līdz 2035.)`, options: { breakLine: true } },
        { text: " ", options: { breakLine: true } },
        { text: "Salīdzinājumam", options: { bold: true, color: COLR.tl, breakLine: true } }, { text: `migrācijas saldo 2021–2025 vidēji ${sg(pastMig, 0)} cilv. gadā`, options: { breakLine: true } },
        { text: " ", options: { breakLine: true } },
        { text: "Pasākums", options: { bold: true, color: COLR.tl, breakLine: true } }, { text: S.mer || "nav izvēlēts" },
      ], { x: 7.4, y: 1.7, w: 5.0, h: 2.9, fontSize: 15 });
    }

    // 15. Secinājumi
    s = slide(); T0(s, "Secinājumi");
    D.concl.forEach((c, i) => { const y = 1.45 + i * 1.1; DOT(s, i + 1, 0.67, y + 0.18); TX(s, c, { x: 1.55, y, w: 11.1, h: 0.95, fontSize: 17, valign: "middle" }); });
    TX(s, "Šis ir mācību darbs – simulācija, nevis oficiāla prognoze.", { x: 0.67, y: 6.15, w: 12, h: 0.4, fontSize: 13, italic: true, color: COLR.mut });
  }

  // 16. Dati un metodes
  s = slide(); T0(s, "Dati un metodes");
  [["Dati", "CSP datubāze (IRS031, DVA021, RIG110, EKA140, IKR060, UZS041, BUE021, IRD031, IRD021, IRD062); robežas – data.gov.lv; pakalpojumi – OpenStreetMap (2024)"], ["Metodes", "Karstuma kartes (ekonomiskie un demogrāfiskie rādītāji); blīvuma kartes (telpiskie dati); min–max un standartizācija; salikts indekss ar svariem; jutīguma pārbaude; scenāriju matrica 2×2; projekcija ar nemainīgu likmi; pārbaude uz pagātnes datiem"], ["Pielietojums", "Teritorijas salīdzināšana ar citām, prioritāšu izvēle, iedzīvotāju skaita diapazona novērtēšana un pakalpojumu plānošana"]].forEach(([h, d], i) => {
    const y = 1.45 + i * 1.6; CARD(s, 0.67, y, 12, 1.4); BAR(s, 0.67, y, 1.4);
    TX(s, h, { x: 1.0, y, w: 2.4, h: 1.4, fontSize: 19, bold: true, color: COLR.tl, valign: "middle" });
    TX(s, d, { x: 3.4, y, w: 9.0, h: 1.4, fontSize: 14, valign: "middle" });
  });

  // 17. Paldies (RTU veidne)
  s = pres.addSlide(); s.background = { data: BG4 };
  TX(s, "Paldies par uzmanību!", { x: 1.0, y: 2.6, w: 11.33, h: 1.6, fontSize: 48, bold: true, color: COLR.white, align: "center", valign: "middle" });
  TX(s, who, { x: 1.0, y: 4.2, w: 11.33, h: 0.6, fontSize: 18, color: COLR.white, align: "center" });
  // bez mapju ierakstiem ZIP failā (citādi daži mākoņpakalpojumi failu neatver)
  const src = await JSZip.loadAsync(await pres.write({ outputType: "arraybuffer" })), out = new JSZip();
  const names = Object.keys(src.files).filter(n => !src.files[n].dir).sort((a, b) => (a === "[Content_Types].xml" ? -1 : b === "[Content_Types].xml" ? 1 : 0));
  for (const n of names) out.file(n, await src.files[n].async("uint8array"), { createFolders: false });
  return await out.generateAsync({ type: "blob", compression: "DEFLATE", mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
}
async function downloadPPTX(btn) {
  const miss = [!(S.who || "").trim() ? "ierakstiet vārdu un uzvārdu" : "", !S.ter ? "izvēlieties teritoriju" : ""].filter(Boolean);
  if (miss.length) { dlMsg("Lai izveidotu prezentāciju, " + miss.join(" un ") + ".", "bad"); return; }
  btn.disabled = true; dlMsg("Veidoju prezentāciju…");
  try { const name = fileBase() + "_prezentacija.pptx"; await saveFile(name, await makePPTX()); dlMsg(`✓ Prezentācija saglabāta (${name}). To var atvērt PowerPoint vai Google Slides un papildināt.`, "ok"); }
  catch (e) { console.error(e); dlMsg("Prezentāciju neizdevās izveidot.", "bad"); }
  finally { btn.disabled = false; }
}
document.addEventListener("click", e => { const b = e.target.closest("button[data-pptx]"); if (b) downloadPPTX(b); });
