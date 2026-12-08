"use strict";
/* ================= pamati ================= */
const PUBLIC_URL = "https://rtulab.github.io/"; // GitHub Pages adrese (aizpilda pēc izvietošanas)
const Y0 = 2016, LAST = 2026, E0 = 2021, K42 = 42;
const NAMES = D.map(t => t.n).sort((a, b) => a.localeCompare(b, "lv"));
const NSET = new Set(NAMES);
const DBN = Object.fromEntries(D.map(t => [t.n, t]));
const byN = n => DBN[n];
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => typeof v === "number" && isFinite(v);
const fx = (x, d = 1) => num(x) ? x.toLocaleString("lv-LV", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–";
const f0 = x => fx(x, 0);
const sg = (x, d = 1) => num(x) ? (x > 0 ? "+" : x < 0 ? "−" : "") + fx(Math.abs(x), d) : "–";
const fp = x => num(x) ? (Math.round(x * 2) / 2).toLocaleString("lv-LV") : "–";
const median = xs => { const s = xs.filter(num).sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = xs => { const s = xs.filter(num); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : null; };
const short = n => n.replace(/ novads$/, " nov.");
const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}.`; };
const nowStr = () => { const d = new Date(); return today() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(arr, key) { const r = rng(hashStr(S.seed + "|" + key)), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ================= stāvoklis ================= */
const KEY = "terpot4", GKEY = "terpot4_geo";
const DEF = () => ({ seed: Math.floor(Math.random() * 1e9), who: "", ter: "", tab: "sakums", up: {}, geo: null, col: {}, hm: {}, dm: {}, q: {}, dir: {}, w: {}, meth: "mm", a2: "", f1: "", f2: "", sc: null, scI: null, scT: "", likely: "", b5x: "", mer: "", agree: false, pdf: false, pdfAt: "", gdMap: "d_veik", open: {} });
let S = DEF();
try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") S = Object.assign(DEF(), s); } catch (e) {}
if (S.ter && !NSET.has(S.ter)) S.ter = "";
let saveWarned = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!saveWarned) { saveWarned = true; console.warn("localStorage", e); } } }

/* ================= 2.1–2.3 datu kopas ================= */
const DS = {
  irs: { code: "IRS031", nr: "2.1", t: "Iedzīvotāju skaits un tā izmaiņas", sum: true, yrs: [2023, 2024, 2025], n: 47,
    url: "https://data.stat.gov.lv/pxweb/lv/OSP_PUB/START__POP__IR__IRS/IRS031/",
    det: /iedzīvotāju skaits gada sākumā|dabiskās kustības|dabiskais pieaugums|migrācijas saldo/i,
    cols: [{ k: "p", re: /skaits gada sākumā/i, l: "Iedzīvotāju skaits gada sākumā" }, { k: "avg", re: /vidējais iedzīvotāju skaits/i, l: "Gada vidējais iedzīvotāju skaits" }, { k: "na", re: /dabiskais pieaugums/i, l: "Iedzīvotāju dabiskais pieaugums" }, { k: "mi", re: /migrācijas saldo/i, l: "Migrācijas saldo" }, { k: "tot", re: /skaita izmaiņas/i, l: "Iedzīvotāju skaita izmaiņas – pavisam" }],
    why: "Iedzīvotāju skaits un tā izmaiņas ir teritorijas attīstības pamatrādītājs: tas rāda, vai cilvēki teritorijā paliek un ierodas, vai aizbrauc. No šīs tabulas lietotne rēķina dabisko pieaugumu un migrāciju uz 1000 iedzīvotājiem, kā arī scenārijus līdz 2035. gadam.",
    steps: [
      ["Atveriet <a href=\"https://stat.gov.lv/lv/statistikas-temas\" target=\"_blank\" rel=\"noopener\">stat.gov.lv/lv/statistikas-temas</a>. Dodieties uz sadaļu <b>Iedzīvotāji</b> → <b>Iedzīvotāju skaits un raksturojošie rādītāji</b>.", "irs_p1.jpg"],
      ["Lapas daļā „Statistikas dati” → „Statistikas tabulas” atrodiet datu kopu <b>IRS031 „Iedzīvotāju skaits gada sākumā, tā izmaiņas un dabiskās kustības galvenie rādītāji reģionos, pilsētās un novados”</b> un atveriet to.", "irs_p2.jpg"],
      ["Nospiediet <b>„Skatīt datubāzē”</b>.", "irs_p3.jpg"],
      ["Izvēlieties parametrus kā attēlā:<ol><li><b>Laika periods:</b> 2023, 2024 un 2025 (vairākus gadus atlasa, turot nospiestu Ctrl, Mac datorā Cmd).</li><li><b>Rādītāji:</b> nospiežot „Atlasīt visu”, izvēlieties visus pieejamos rādītājus: Iedzīvotāju skaits gada sākumā; Gada vidējais iedzīvotāju skaits; Iedzīvotāju dabiskais pieaugums; Migrācijas saldo; Iedzīvotāju skaita izmaiņas – pavisam.</li><li><b>Teritoriālā vienība:</b> izvēlieties kategoriju „Valstspilsētas un novadi” un sarakstā atzīmējiet visas vienības („Atlasīt visu”). Izņemiet Latviju (Ctrl + klikšķis uz „LV Latvija”). Jābūt atlasītiem 47 no 48.</li><li>Pēc visu vērtību atlases nospiediet pogu <b>„Turpināt”</b>.</li></ol>", "irs031_1_atlase.jpg"],
      ["Pārveidojiet kolonnu struktūru, lai novadi un gadi būtu rindās, bet rādītāji – kolonnās: <b>„Pagriezt manuāli”</b> → rindās „Teritoriālā vienība” un „Laika periods”, kolonnās „Rādītāji” → „Saglabāt”.", "irs031_2_pagriezt.jpg"],
      ["Izveidojiet saiti uz CSV failu, kurā tiks saglabāti visi jūsu izvēlētie parametri: kreisajā izvēlnē <b>„Saglabāt saiti”</b> → „Manā rezultātā laika periodu nemainīt” → formāts <b>„CSV (komati) ar kolonu virsrakstiem”</b> → „Saglabāt rezultātu”.", "irs031_3_saglabat.jpg"],
      ["Nokopējiet izveidoto saiti (poga „Kopēt”), piemēram, https://data.stat.gov.lv/sq/31197 (jūsu skaitlis būs cits). Katru reizi tiek izveidota jauna unikāla saite, jo tā ir dinamisks vaicājuma (query) URL, ko ģenerē pēc lietotāja izvēlētajiem parametriem. Ielīmējiet saiti zemāk laukā „Saglabātā saite”.", "irs031_4_saite.jpg"],
      ["<b>Lejupielādējiet CSV failu:</b> ielīmējiet saiti pārlūka adreses joslā un nospiediet Enter – lejupielādēsies fails. Iepazīstieties ar tā saturu un augšupielādējiet to zemāk.", null],
    ] },
  dva: { code: "DVA021", nr: "2.2", t: "Aizņemtās darbvietas", sum: true, yrs: [2023, 2024, 2025], n: 44,
    url: "https://data.stat.gov.lv/pxweb/lv/OSP_PUB/START__EMP__DV__DVA/DVA021/",
    det: /aizņemtās darbvietas|sektorā/i,
    cols: [{ k: "pu", re: /sabiedriskajā/i, l: "Aizņemtās darbvietas sabiedriskajā sektorā" }, { k: "pr", re: /privātajā/i, l: "Aizņemtās darbvietas privātajā sektorā" }],
    why: "Aizņemtās darbvietas rāda, cik darba vietu ir pašā teritorijā un kāds ir privātā sektora īpatsvars. Teritorija ar daudzām darbvietām uz iedzīvotāju piesaista cilvēkus; ja privātā sektora daļa ir maza, ekonomika vairāk atkarīga no valsts un pašvaldības iestādēm.",
    steps: [
      ["Atveriet <a href=\"https://stat.gov.lv/lv/statistikas-temas\" target=\"_blank\" rel=\"noopener\">stat.gov.lv/lv/statistikas-temas</a>. Dodieties uz sadaļu <b>Darbs</b> → <b>Darbvietas un darba laiks</b>.", "dva_p1.jpg"],
      ["Daļā „Statistikas tabulas” filtrā „Filtrēt pēc” atzīmējiet <b>„Aizņemtās darbvietas (darbinieku skaits)”</b> un atveriet <b>DVA021 „Aizņemtās darbvietas reģionos, valstspilsētās un novados vidēji gadā”</b>.", "dva_p2.jpg"],
      ["Nospiediet <b>„Skatīt datubāzē”</b>.", "dva_p3.jpg"],
      ["Izvēlieties parametrus kā attēlā:<ol><li><b>Laika periods:</b> 2023, 2024 un 2025.</li><li><b>Rādītāji:</b> „Pavisam”.</li><li><b>Sektors:</b> „Sabiedriskajā sektorā” un „Privātajā sektorā” (ar Ctrl). „PAVISAM” neatlasiet – kopējo skaitu lietotne aprēķinās pati.</li><li><b>Teritoriālā vienība:</b> kategorija „7 valstspilsētas un novadi” → „Atlasīt visu”. Šajā kategorijā Latvijas nav, jābūt atlasītiem 44 no 44.</li><li>Nospiediet <b>„Turpināt”</b>.</li></ol>", "dva021_1_atlase.jpg"],
      ["<b>„Pagriezt manuāli”</b>: rindās „Teritoriālā vienība”, „Rādītāji” un „Laika periods”, kolonnās „Sektors” → „Saglabāt”.", "dva021_2_pagriezt.jpg"],
      ["<b>„Saglabāt saiti”</b> → „Manā rezultātā laika periodu nemainīt” → <b>„CSV (komati) ar kolonu virsrakstiem”</b> → „Saglabāt rezultātu”.", "dva021_3_saglabat.jpg"],
      ["Nokopējiet saiti un ielīmējiet to zemāk laukā „Saglabātā saite”.", "dva021_4_saite.jpg"],
      ["<b>Lejupielādējiet CSV failu</b>, ielīmējot saiti pārlūka adreses joslā, un augšupielādējiet to zemāk.", null],
    ] },
  rig: { code: "RIG110", nr: "2.3", t: "Darba samaksa pēc dzīvesvietas", sum: false, yrs: [2023, 2024, 2025], n: 47,
    url: "https://data.stat.gov.lv/pxweb/lv/OSP_PUB/START__EMP__DS__DSV/RIG110/",
    det: /darba samaksa|bruto|neto/i,
    cols: [{ k: "bv", re: /bruto.*vidējā/i, l: "Bruto mēneša vidējā darba samaksa" }, { k: "bm", re: /bruto.*mediān/i, l: "Bruto mēneša darba samaksas mediāna" }, { k: "nv", re: /neto.*vidējā/i, l: "Neto mēneša vidējā darba samaksa" }, { k: "nm", re: /neto.*mediān/i, l: "Neto mēneša darba samaksas mediāna" }],
    why: "Darba samaksa pēc dzīvesvietas rāda iedzīvotāju ienākumu līmeni tur, kur cilvēki dzīvo (nevis tur, kur strādā). Mediāna labāk nekā vidējā raksturo „tipisko” iedzīvotāju, jo to neietekmē daži ļoti lieli ienākumi.",
    steps: [
      ["Atveriet <a href=\"https://stat.gov.lv/lv/statistikas-temas\" target=\"_blank\" rel=\"noopener\">stat.gov.lv/lv/statistikas-temas</a>. Dodieties uz sadaļu <b>Darbs</b> → <b>Darba samaksa (algas)</b>.", "rig_p1.jpg"],
      ["Daļā „Statistikas tabulas” filtrā atzīmējiet <b>„Vidējā darba samaksa”</b> un spiediet „Ielādēt vēl”, līdz sarakstā parādās <b>RIG110 „Mēneša darba samaksa pēc dzīvesvietas reģionos, novados, pilsētās, pagastos … (eksperimentālā statistika)”</b>. Atveriet to.", "rig_p2.jpg"],
      ["Nospiediet <b>„Skatīt datubāzē”</b>.", "rig_p3.jpg"],
      ["Izvēlieties parametrus kā attēlā:<ol><li><b>Laika periods:</b> 2023, 2024 un 2025.</li><li><b>Bruto/ Neto:</b> abi.</li><li><b>Rādītāji:</b> „Mēneša vidējā darba samaksa” un „Mēneša darba samaksas mediāna”.</li><li><b>Visas teritorijas:</b> kategorija „Valstspilsētas un novadi” → „Atlasīt visu”, tad ar Ctrl + klikšķi noņemiet „LV Latvija” un saraksta beigās „Nezināms novads”. Jābūt atlasītiem 47 no 49. Teritoriju nosaukumiem priekšā ir kods – tas ir pareizi.</li><li>Nospiediet <b>„Turpināt”</b>.</li></ol>", "rig110_1_atlase.jpg"],
      ["<b>„Pagriezt manuāli”</b>: rindās „Visas teritorijas” un „Laika periods”, kolonnās „Bruto/ Neto” un „Rādītāji” → „Saglabāt”.", "rig110_2_pagriezt.jpg"],
      ["<b>„Saglabāt saiti”</b> → „Manā rezultātā laika periodu nemainīt” → <b>„CSV (komati) ar kolonu virsrakstiem”</b> → „Saglabāt rezultātu”.", "rig110_3_saglabat.jpg"],
      ["Nokopējiet saiti un ielīmējiet to zemāk laukā „Saglabātā saite”.", "rig110_4_saite.jpg"],
      ["<b>Lejupielādējiet CSV failu</b>, ielīmējot saiti pārlūka adreses joslā, un augšupielādējiet to zemāk.", null],
    ] },
};
const DSK = ["irs", "dva", "rig"];
function refVal(k, c, n, y) {
  const t = byN(n); if (!t) return null;
  if (k === "irs") { const i = y - Y0; if (c === "p") return t.p[i]; if (c === "na") return t.na[i]; if (c === "mi") return t.mi[i]; if (c === "tot") return t.na[i] + t.mi[i]; return null; }
  const j = y - E0; if (j < 0 || j > 4) return null;
  if (k === "dva") return c === "pu" ? t.pu[j] : c === "pr" ? t.pr[j] : null;
  if (k === "rig") return c === "nm" ? t.s[j] : null;
  return null;
}
const REFCOLS = { irs: ["p", "na", "mi", "tot"], dva: ["pu", "pr"], rig: ["nm"] };
function fallbackVals(k) {
  const v = {};
  NAMES.forEach(n => { v[n] = {}; DS[k].yrs.forEach(y => { v[n][y] = {}; REFCOLS[k].forEach(c => { v[n][y][c] = refVal(k, c, n, y); }); }); });
  return v;
}

/* --- CSV --- */
function csvLine(l, sep) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (q) { if (c === '"') { if (l[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === sep) { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out.map(s => s.trim());
}
const cellNum = s => { const t = String(s).replace(/[\s ]/g, "").replace(",", "."); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null; };
function terrOf(cell) {
  let c = String(cell).trim().replace(/^(LV[0-9A-Z]+|UNK_MUN)\s+/, "").replace(/\s+/g, " ");
  if (/^Madonas novads \(no/.test(c) || c === "Madonas novads") return { n: "Madonas novads", v: "no" };
  if (/^Madonas novads \(līdz/.test(c)) return { n: "Madonas novads", v: "lidz" };
  if (c === "Varakļānu novads") return { n: "Madonas novads", v: "var" };
  if (NSET.has(c)) return { n: c };
  if (/^(Jēkabpils|Ogre|Valmiera)$/.test(c)) return { skip: "city" };
  if (c === "Latvija") return { skip: "lv" };
  if (/reģion/i.test(c)) return { skip: "reg" };
  if (/nezināms/i.test(c)) return { skip: "unk" };
  return { unk: c };
}
function decodeText(buf) {
  let t = new TextDecoder("utf-8").decode(buf);
  if ((t.match(/�/g) || []).length > 3) { try { t = new TextDecoder("windows-1257").decode(buf); } catch (e) {} }
  return t.replace(/^﻿/, "");
}
function validateCSV(key, buf, fname) {
  const spec = DS[key], E = [], W = [];
  const u8 = new Uint8Array(buf);
  if (u8[0] === 0x50 && u8[1] === 0x4b) return { E: ["Šis ir Excel vai ZIP fails, nevis CSV. Saglabājot saiti, izvēlieties formātu ‚CSV (komati) ar kolonu virsrakstiem’."] };
  if (/\.(xlsx?|px|json|zip)$/i.test(fname)) return { E: ["Fails nav CSV. Saglabājot saiti, izvēlieties formātu ‚CSV (komati) ar kolonu virsrakstiem’."] };
  const text = decodeText(buf);
  const lines = text.split(/\r?\n/);
  const nonEmpty = lines.filter(l => l.trim());
  if (!nonEmpty.length) return { E: ["Fails ir tukšs."] };
  const sample = nonEmpty.slice(0, 6).join("\n");
  const nCom = (sample.match(/,/g) || []).length, nSem = (sample.match(/;/g) || []).length, nTab = (sample.match(/\t/g) || []).length;
  if (nSem > nCom || nTab > nCom) return { E: ["Fails nav ar komatiem (atdalītājs ir " + (nSem > nTab ? "semikols" : "tabulācija") + "). Saglabājot saiti, izvēlieties ‚CSV (komati) ar kolonu virsrakstiem’."] };
  const rows = lines.map(l => l.trim() ? csvLine(l, ",") : null);
  let hi = rows.findIndex(r => r && r.length >= 2 && r.some(c => /^(Teritoriālā vienība|Visas teritorijas|Laika periods)$/i.test(c)));
  const title = rows.find(r => r && r.length === 1) ? rows.find(r => r && r.length === 1)[0] : "";
  const yearHead = rows.findIndex(r => r && r.length >= 3 && r.filter(c => /\b20\d\d\b/.test(c)).length >= 2 && !r.some(c => cellNum(c) !== null && !/^20\d\d$/.test(c.trim())));
  if (hi < 0 && yearHead < 0) return { E: ["Failā neatradu kolonu virsrakstus. Saglabājot saiti, izvēlieties ‚CSV (komati) ar kolonu virsrakstiem’."] };
  const head = rows[hi >= 0 ? hi : yearHead];
  // tabula
  const txt = title + " " + head.join(" ");
  const det = ["rig", "dva", "irs"].find(k => DS[k].det.test(txt));
  if (!det) return { E: [`Neizdevās atpazīt tabulu. Augšupielādējiet CSV failu, kas lejupielādēts no ${spec.code} saites.`] };
  if (det !== key) return { E: [`Šis ir ${DS[det].code} fails, bet šajā laukā jāaugšupielādē ${spec.code}.`] };
  // pagriešana
  if (head.some(c => /\b20\d\d\b/.test(c)) || hi < 0 || !head.some(c => /^Laika periods$/i.test(c)))
    return { E: ["Gadi ir kolonnās. Pagrieziet tabulu: ‚Laika periods’ → ‚Pārvietot uz rindām’."] };
  const colIdx = spec.cols.map(c => head.findIndex(h => c.re.test(h)));
  if (key === "dva" && head.some(c => /^Sektors$/i.test(c))) return { E: ["Sektors ir rindās. Pagrieziet tabulu: ‚Sektors’ → ‚Pārvietot uz kolonnām’."] };
  if (key === "rig" && head.some(c => /^Bruto\/?\s*Neto$/i.test(c))) return { E: ["Bruto/Neto ir rindās. Pagrieziet tabulu: ‚Bruto/ Neto’ un ‚Rādītāji’ → ‚Pārvietot uz kolonnām’."] };
  if (key !== "dva" && head.some(c => /^Rādītāji$/i.test(c)) && colIdx.some(i => i < 0)) return { E: ["Rādītāji ir rindās. Pagrieziet tabulu: ‚Rādītāji’ → ‚Pārvietot uz kolonnām’."] };
  const miss = spec.cols.filter((c, i) => colIdx[i] < 0 && (key !== "irs" || c.k !== "avg"));
  if (miss.length) E.push(miss.map(c => `Trūkst kolonnas ‚${c.l}’.`).join(" ") + (key === "dva" ? " Atlasiet abus sektorus." : " Atlasiet visus rādītājus."));
  if (key === "dva" && head.some(c => /^PAVISAM$/i.test(c))) W.push("Failā ir kolonna ‚PAVISAM’. To nevajag – kopējo skaitu lietotne aprēķina pati.");
  const ti = Math.max(0, head.findIndex(h => /^(Teritoriālā vienība|Visas teritorijas)$/i.test(h)));
  const yi = head.findIndex(h => /^Laika periods$/i.test(h));
  const ri = head.findIndex(h => /^Rādītāji$/i.test(h));
  const data = rows.slice(hi + 1).filter(r => r && r.length >= head.length - 1);
  if (!data.length) return { E: ["Failā nav datu rindu."] };
  let rowsUse = data;
  if (key === "dva" && ri >= 0) { rowsUse = data.filter(r => /^pavisam$/i.test(r[ri])); if (!rowsUse.length) return { E: ["Rādītājos atlasiet ‚Pavisam’."] }; if (rowsUse.length < data.length) W.push("Failā ir citi rādītāji, ne tikai ‚Pavisam’; lietotne izmanto tikai ‚Pavisam’."); }
  const yrs = new Set(), raw = {}, skips = new Set(), unk = new Set();
  rowsUse.forEach(r => {
    const t = terrOf(r[ti]), y = parseInt(r[yi], 10);
    if (num(y)) yrs.add(y);
    if (t.skip) { skips.add(t.skip); return; }
    if (t.unk) { unk.add(t.unk); return; }
    const key2 = t.n + "|" + (t.v || "");
    raw[key2] = raw[key2] || {}; raw[key2][y] = {};
    spec.cols.forEach((c, i) => { raw[key2][y][c.k] = colIdx[i] >= 0 ? cellNum(r[colIdx[i]]) : null; });
  });
  const missY = spec.yrs.filter(y => !yrs.has(y));
  if (missY.length) E.push(`Trūkst ${missY.join(", ")}. gada. Atlasiet 2023., 2024. un 2025. gadu.`);
  const present = new Set(Object.keys(raw).map(k => k.split("|")[0]));
  const missT = NAMES.filter(n => !present.has(n));
  if (missT.length) E.push(`Trūkst ${missT.length} ${missT.length === 1 ? "teritorijas" : "teritoriju"}: ${missT.slice(0, 8).join(", ")}${missT.length > 8 ? " …" : ""}. Atlasiet visas valstspilsētas un novadus.`);
  if (unk.size && missT.length) E.push(`Neatpazītas teritorijas: ${[...unk].slice(0, 4).join(", ")}. Vai izvēlējāties klasifikāciju „Valstspilsētas un novadi”?`);
  if (E.length) return { E };
  if (skips.has("lv")) W.push("Failā ir rinda ‚Latvija’. To nevajag – nākamreiz noņemiet to atlasē.");
  if (skips.has("reg")) W.push("Failā ir statistiskie reģioni. Tos nevajag – lietotne tos neizmanto.");
  if (skips.has("unk")) W.push("Failā ir rinda ‚Nezināms novads’. To nevajag – nākamreiz noņemiet to atlasē.");
  // vērtības 42 teritorijām
  const vals = {};
  NAMES.forEach(n => {
    vals[n] = {};
    spec.yrs.forEach(y => {
      vals[n][y] = {};
      spec.cols.forEach(c => {
        let v;
        if (n === "Madonas novads") {
          const no = raw["Madonas novads|no"] && raw["Madonas novads|no"][y], li = raw["Madonas novads|lidz"] && raw["Madonas novads|lidz"][y], va = raw["Madonas novads|var"] && raw["Madonas novads|var"][y];
          if (no && num(no[c.k])) v = no[c.k];
          else if (li && num(li[c.k])) v = spec.sum ? li[c.k] + (va && num(va[c.k]) ? va[c.k] : 0) : li[c.k];
          else v = null;
        } else v = raw[n + "|"] && raw[n + "|"][y] ? raw[n + "|"][y][c.k] : null;
        vals[n][y][c.k] = v;
      });
    });
  });
  // salīdzinājums ar lietotnes datiem
  const bad = [];
  NAMES.filter(n => n !== "Madonas novads").forEach(n => spec.yrs.forEach(y => REFCOLS[key].forEach(c => { const a = vals[n][y][c], b = refVal(key, c, n, y); if (num(a) && num(b) && Math.abs(a - b) > 0.5) bad.push(`${n} ${y}: ${a} (CSP: ${b})`); })));
  if (bad.length) W.push(`${bad.length} vērtības atšķiras no CSP datiem, ko izmanto lietotne (piem., ${bad.slice(0, 2).join("; ")}). Pārbaudiet, vai atlasījāt pareizos rādītājus.`);
  const nData = data.length;
  if (nData !== spec.n * 3) W.push(`Failā ir ${nData} datu rindas (gaidīts ${spec.n * 3}).`);
  return { E: [], W, res: { status: "ok", file: fname, at: nowStr(), title, head, prev: data.slice(0, 10), nrows: nData, raw: data.length <= 400 ? data : data.slice(0, 400), vals, warns: W } };
}

/* ================= robežas (3. solis) ================= */
function dbfParse(u8, enc) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), n = v.getUint32(4, true), hl = v.getUint16(8, true), rl = v.getUint16(10, true);
  const td = new TextDecoder(enc || "utf-8"), F = [];
  for (let p = 32; p < hl - 1 && u8[p] !== 0x0d; p += 32) F.push({ n: td.decode(u8.subarray(p, p + 11)).replace(/\0.*$/s, "").trim(), l: u8[p + 16] });
  const R = [];
  for (let i = 0; i < n; i++) { let p = hl + i * rl + 1; const r = {}; F.forEach(f => { r[f.n] = td.decode(u8.subarray(p, p + f.l)).trim(); p += f.l; }); R.push(r); }
  return { F: F.map(f => f.n), R };
}
function shpParse(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), out = []; let p = 100;
  while (p + 8 <= u8.length) {
    const len = v.getInt32(p + 4, false) * 2, t = v.getInt32(p + 8, true);
    if (t === 5 || t === 15 || t === 25) {
      const np = v.getInt32(p + 44, true), npt = v.getInt32(p + 48, true), parts = [];
      for (let i = 0; i < np; i++) parts.push(v.getInt32(p + 52 + 4 * i, true)); parts.push(npt);
      const b = p + 52 + 4 * np, rings = [];
      for (let i = 0; i < np; i++) { const r = []; for (let j = parts[i]; j < parts[i + 1]; j++) r.push([v.getFloat64(b + 16 * j, true), v.getFloat64(b + 16 * j + 8, true)]); rings.push(r); }
      out.push(rings);
    } else out.push(null);
    p += 8 + len;
  }
  return out;
}
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(), [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
    let md = -1, mi = -1;
    for (let i = a + 1; i < b; i++) { const [px, py] = pts[i]; const d = L > 0 ? Math.abs(dy * (px - ax) - dx * (py - ay)) / L : Math.hypot(px - ax, py - ay); if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function outlineOf(polys) {
  const kf = p => p[0].toFixed(2) + "," + p[1].toFixed(2), cnt = new Map(), seg = new Map();
  polys.forEach(rings => rings.forEach(r => { for (let i = 0; i < r.length - 1; i++) { const a = kf(r[i]), b = kf(r[i + 1]); if (a === b) continue; const k = a < b ? a + "|" + b : b + "|" + a; cnt.set(k, (cnt.get(k) || 0) + 1); if (!seg.has(k)) seg.set(k, [r[i], r[i + 1]]); } }));
  const S1 = [...cnt].filter(([, c]) => c === 1).map(([k]) => seg.get(k));
  const adj = new Map(); S1.forEach((s, i) => s.forEach(p => { const k = kf(p); if (!adj.has(k)) adj.set(k, []); adj.get(k).push(i); }));
  const used = new Uint8Array(S1.length), lines = [];
  for (let i = 0; i < S1.length; i++) {
    if (used[i]) continue; used[i] = 1; const line = [S1[i][0], S1[i][1]];
    for (const end of [1, 0]) {
      for (;;) {
        const pt = end ? line[line.length - 1] : line[0], k = kf(pt), a = adj.get(k) || [];
        if (a.length !== 2) break; const j = a.find(x => !used[x]); if (j === undefined) break;
        used[j] = 1; const s = S1[j], q = kf(s[0]) === k ? s[1] : s[0];
        if (end) line.push(q); else line.unshift(q);
      }
    }
    lines.push(line);
  }
  return lines;
}
const NLOW = new Map(NAMES.map(n => [n.toLocaleLowerCase("lv"), n]));
function geoNameOf(s) {
  s = String(s).replace(/\s+/g, " ").trim();
  if (NSET.has(s)) return s;
  s = s.replace(/^(LV)?\d{4,}\s*[-–:]?\s*/i, "").replace(/\s*[(\[]\s*(LV)?\d{4,}\s*[)\]]$/i, "").replace(/\s*[-–:]\s*(LV)?\d{4,}$/i, "").trim();
  if (NLOW.has(s.toLocaleLowerCase("lv"))) return NLOW.get(s.toLocaleLowerCase("lv"));
  if (s === "Varakļānu novads") return "VARAKLANI";
  const m = s.match(/^(.+?)(as|es|s)? (valsts)?pilsēta$/i);
  if (m) { const g = { "rīgas": "Rīga", "daugavpils": "Daugavpils", "jelgavas": "Jelgava", "jūrmalas": "Jūrmala", "liepājas": "Liepāja", "rēzeknes": "Rēzekne", "ventspils": "Ventspils" }[s.replace(/ (valsts)?pilsēta$/i, "").toLocaleLowerCase("lv")]; if (g) return g; }
  return null;
}
async function readBoundaryZip(file) {
  const E = [];
  let zip;
  try { zip = await JSZip.loadAsync(await file.arrayBuffer()); } catch (e) { return { E: ["Šis nav ZIP fails. Lejupielādējiet resursu .zip formātā un neizpakojiet to."] }; }
  const files = Object.values(zip.files).filter(f => !f.dir);
  const shps = files.filter(f => /\.shp$/i.test(f.name));
  if (!shps.length) return { E: ["Arhīvā nav .shp faila. Vai lejupielādējāt pareizo resursu (Territorial_units_LV_1.2m)?"] };
  let pick = null;
  for (const s of shps) {
    const base = s.name.replace(/\.shp$/i, ""), dbf = files.find(f => f.name.toLowerCase() === (base + ".dbf").toLowerCase());
    if (!dbf) continue;
    const cpg = files.find(f => f.name.toLowerCase() === (base + ".cpg").toLowerCase()), prj = files.find(f => f.name.toLowerCase() === (base + ".prj").toLowerCase());
    let enc = "utf-8"; if (cpg) { const c = (await cpg.async("string")).trim(); if (/1257/.test(c)) enc = "windows-1257"; else if (/1252/.test(c)) enc = "windows-1252"; }
    const d = dbfParse(await dbf.async("uint8array"), enc);
    if (d.F.includes("L0_type") && d.F.includes("L0_name")) { pick = { s, d, prj }; break; }
    if (!pick) pick = { s, d, prj, noL0: true };
  }
  if (!pick) return { E: ["Arhīvā nav .dbf faila ar atribūtiem. Vai lejupielādējāt pareizo resursu?"] };
  if (pick.noL0) return { E: ["Failā nav lauku L0_type un L0_name – tās nav teritoriālo vienību robežas. Lejupielādējiet resursu Territorial_units_LV_1.2m_(2026.01.01.).zip."] };
  const polys = shpParse(await pick.s.async("uint8array"));
  let geog = false;
  if (pick.prj) { const t = await pick.prj.async("string"); geog = !/PROJCS/i.test(t); }
  const groups = {}, unknown = new Set(); let vara = false;
  pick.d.R.forEach((r, i) => {
    const tp = parseInt(r.L0_type, 10); if (tp !== 1 && tp !== 5) return;
    const n = geoNameOf(r.L0_name); if (n === "VARAKLANI") { vara = true; return; }
    if (!n) { unknown.add(r.L0_name); return; }
    const g = polys[i]; if (!g) return;
    const rings = geog ? g.map(rr => rr.map(([x, y]) => [(x - 24) * 0.5466 * 111320 + 500000, y * 110574 - 6000000])) : g;
    (groups[n] = groups[n] || []).push(rings);
  });
  if (vara) return { E: ["Kartē ir Varakļānu novads – šīs ir robežas pirms 2025. gada 1. jūlija. Lejupielādējiet 2026.01.01 failu."] };
  const missT = NAMES.filter(n => !groups[n]);
  if (missT.length) return { E: [`Robežās trūkst ${missT.length} teritoriju: ${missT.slice(0, 6).join(", ")}${missT.length > 6 ? " …" : ""}. Lejupielādējiet resursu Territorial_units_LV_1.2m_(2026.01.01.).zip.`] };
  // modelis
  let x0 = Infinity, y0 = Infinity;
  Object.values(groups).forEach(pp => pp.forEach(rr => rr.forEach(r => r.forEach(([x, y]) => { if (x < x0) x0 = x; if (y < y0) y0 = y; }))));
  x0 = Math.floor(x0); y0 = Math.floor(y0);
  const q = r => { const f = []; r.forEach(([x, y]) => f.push(Math.round((x - x0) / 10), Math.round((y - y0) / 10))); return f; };
  const T = {};
  NAMES.forEach(n => {
    const pp = groups[n], lines = outlineOf(pp).map(l => dp(l, 100));
    const closed = lines.every(l => l.length > 3 && Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) < 1);
    T[n] = closed ? { o: lines.map(q) } : { o: lines.map(q), p: pp.map(rr => rr.map(r => dp(r, 100)).filter(r => r.length >= 4).map(q)).filter(x => x.length) };
  });
  return { E: [], model: { x0, y0, s: 10, t: T }, n: Object.keys(groups).length, nrec: pick.d.R.length, file: file.name };
}
/* sagatavo ģeometriju zīmēšanai */
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function prepGeo(g) {
  const dec = f => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([g.x0 + f[i] * g.s, g.y0 + f[i + 1] * g.s]); return r; };
  const T = {}; let bb = [Infinity, Infinity, -Infinity, -Infinity];
  Object.entries(g.t).forEach(([n, v]) => {
    const o = v.o.map(dec), p = v.p ? v.p.map(pp => pp.map(dec)) : null;
    o.forEach(l => l.forEach(([x, y]) => { bb = [Math.min(bb[0], x), Math.min(bb[1], y), Math.max(bb[2], x), Math.max(bb[3], y)]; }));
    const fillRings = p ? null : o;
    const inside = (x, y) => p ? p.some(pp => { let c = false; pp.forEach(r => { if (inRing(x, y, r)) c = !c; }); return c; }) : (() => { let c = false; o.forEach(r => { if (inRing(x, y, r)) c = !c; }); return c; })();
    let tb = [Infinity, Infinity, -Infinity, -Infinity]; o.forEach(l => l.forEach(([x, y]) => { tb = [Math.min(tb[0], x), Math.min(tb[1], y), Math.max(tb[2], x), Math.max(tb[3], y)]; }));
    let best = [(tb[0] + tb[2]) / 2, (tb[1] + tb[3]) / 2], bd = -1; const N = 26;
    for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) {
      const x = tb[0] + (tb[2] - tb[0]) * i / N, y = tb[1] + (tb[3] - tb[1]) * j / N;
      if (!inside(x, y)) continue;
      let d = Infinity; o.forEach(l => { for (let k = 0; k < l.length - 1; k++) { const e = segDist(x, y, l[k][0], l[k][1], l[k + 1][0], l[k + 1][1]); if (e < d) d = e; } });
      if (d > bd) { bd = d; best = [x, y]; }
    }
    T[n] = { o, p, fillRings, lp: best };
  });
  return { T, bb };
}
let GM = null;
function loadGeo() {
  if (S.geo && S.geo.status === "ok") { try { const g = JSON.parse(localStorage.getItem(GKEY) || "null"); if (g && g.t) { GM = prepGeo(g); return; } } catch (e) {} }
  GM = prepGeo(GEO);
}
const geoReady = () => S.geo && (S.geo.status === "ok" || S.geo.status === "fb");

/* ================= krāsas un zīmēšana ================= */
const VIR = [[68, 1, 84], [72, 40, 120], [62, 74, 137], [49, 104, 142], [38, 130, 142], [31, 158, 137], [53, 183, 121], [110, 206, 88], [181, 222, 43], [253, 231, 37]];
function viridis(t) { t = Math.max(0, Math.min(1, t)); const x = t * (VIR.length - 1), i = Math.min(VIR.length - 2, Math.floor(x)), f = x - i, a = VIR[i], b = VIR[i + 1]; return [0, 1, 2].map(k => Math.round(a[k] + (b[k] - a[k]) * f)); }
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const isDark = () => { const t = document.documentElement.dataset.theme; return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); };
function PAL(light) {
  const d = !light && isDark();
  return d ? { bg: "#0a1514", ink: "#e6efee", mut: "#9db0ae", line: "#23403d", grid: "#152a28", co: "#3fd0b3", sc: ["#3fd0b3", "#4fc3ea", "#ffc832", "#e276c4"], pol: "#c39ad8", hl: "#ff4f7b", nodata: "#2c4643" }
    : { bg: "#ffffff", ink: "#0b1212", mut: "#5a6767", line: "#d5e0de", grid: "#ecf2f1", co: "#005551", sc: ["#00857a", "#0081a8", "#d08a00", "#b72e91"], pol: "#8b5ba4", hl: "#e0004d", nodata: "#c8d4d2" };
}
const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';
function niceTicks(lo, hi, n) {
  if (!(hi > lo)) { hi = lo + 1; }
  const step0 = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(step0))), m = step0 / p, step = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v); return out;
}
function setupCanvas(holder, cssW, cssH) {
  let cv = holder.querySelector("canvas"); if (!cv) { cv = document.createElement("canvas"); holder.appendChild(cv); }
  const r = window.devicePixelRatio || 1; cv.width = Math.round(cssW * r); cv.height = Math.round(cssH * r); cv.style.height = cssH + "px";
  const ctx = cv.getContext("2d"); ctx.setTransform(r, 0, 0, r, 0, 0); return ctx;
}
/* karte: ctx, W, H (CSS pikseļi), o = {vals, title, dec, own, names, light} */
function drawMap(ctx, W, H, o) {
  const P = PAL(o.light), k = Math.max(0.75, Math.min(1.6, W / 900));
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  const titleH = o.title ? 34 * k : 6, legW = 78 * k, pad = 8 * k;
  if (o.title) { ctx.fillStyle = P.ink; ctx.font = `600 ${17 * k}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(o.title, (W - legW) / 2, 8 * k); }
  const [bx0, by0, bx1, by1] = GM.bb, mw = W - legW - 2 * pad, mh = H - titleH - 2 * pad;
  const sc = Math.min(mw / (bx1 - bx0), mh / (by1 - by0)), ox = pad + (mw - (bx1 - bx0) * sc) / 2, oy = titleH + pad + (mh - (by1 - by0) * sc) / 2;
  const X = x => ox + (x - bx0) * sc, Y = y => oy + (by1 - y) * sc;
  const vs = Object.values(o.vals || {}).filter(num), lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
  const col = n => { const v = o.vals ? o.vals[n] : null; return num(v) ? viridis((v - lo) / span) : null; };
  const path = rings => { ctx.beginPath(); rings.forEach(r => { r.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.closePath(); }); };
  Object.entries(GM.T).forEach(([n, g]) => {
    const c = col(n), fs = c ? rgb(c) : (o.vals ? P.nodata : (n === o.own ? "#ffd2de" : P.grid));
    ctx.fillStyle = fs; ctx.strokeStyle = fs; ctx.lineWidth = 0.8;
    if (g.p) g.p.forEach(pp => { path(pp); ctx.fill("evenodd"); ctx.stroke(); }); else { path(g.fillRings); ctx.fill("evenodd"); }
  });
  ctx.strokeStyle = o.vals ? "rgba(255,255,255,.85)" : P.mut; ctx.lineWidth = 0.8 * k; ctx.lineJoin = "round";
  Object.values(GM.T).forEach(g => g.o.forEach(l => { ctx.beginPath(); l.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); }));
  if (o.own && GM.T[o.own]) { const g = GM.T[o.own]; [[5 * k, "#fff"], [2.6 * k, P.hl]].forEach(([w, c]) => { ctx.strokeStyle = c; ctx.lineWidth = w; g.o.forEach(l => { ctx.beginPath(); l.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); }); }); }
  // uzraksti
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  Object.entries(GM.T).forEach(([n, g]) => {
    const v = o.vals ? o.vals[n] : null, c = col(n), lx = X(g.lp[0]), ly = Y(g.lp[1]);
    const dark = c ? (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) > 140 : !isDark() || o.light;
    ctx.fillStyle = dark ? "#0b0d12" : "#ffffff";
    const small = ["Jūrmala", "Jelgava", "Rēzekne", "Ventspils", "Liepāja", "Daugavpils", "Rīga", "Salaspils novads", "Saulkrastu novads", "Olaines novads", "Ādažu novads", "Ķekavas novads", "Mārupes novads", "Līvānu novads", "Valkas novads"].includes(n);
    if (o.vals && num(v)) { ctx.font = `700 ${(small ? 9.5 : 11) * k}px ${FONT}`; ctx.fillText(fx(v, o.dec || 0), lx, ly - (o.names ? 5.5 * k : 0)); }
    if (o.names) { ctx.font = `${(small ? 8 : 9.5) * k}px ${FONT}`; ctx.fillText(short(n), lx, ly + (o.vals ? 6.5 * k : 0)); }
  });
  // skala
  if (o.vals && vs.length) {
    const lx = W - legW + 14 * k, ly0 = titleH + 14 * k, lh = H - titleH - 30 * k, bw = 14 * k;
    for (let i = 0; i < lh; i++) { ctx.fillStyle = rgb(viridis(1 - i / lh)); ctx.fillRect(lx, ly0 + i, bw, 1.2); }
    ctx.fillStyle = P.ink; ctx.font = `${10.5 * k}px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    niceTicks(lo, hi, 5).forEach(t => { const yy = ly0 + (1 - (t - lo) / span) * lh; ctx.fillRect(lx + bw, yy, 4 * k, 1); ctx.fillText(fx(t, Math.abs(hi - lo) < 10 ? 1 : 0), lx + bw + 6 * k, yy); });
  }
}
/* līniju grafiks */
function drawLines(ctx, W, H, o) {
  const P = PAL(o.light), k = Math.max(0.8, Math.min(1.5, W / 760));
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  const L = 62 * k, R = 16 * k, T = (o.title ? 30 : 10) * k, B = 28 * k;
  if (o.title) { ctx.fillStyle = P.ink; ctx.font = `600 ${15 * k}px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(o.title, L, 6 * k); }
  const all = []; o.series.forEach(s => s.pts.forEach(p => all.push(p))); (o.dots || []).forEach(p => all.push(p)); (o.hlines || []).forEach(h => all.push([o.x0, h.y]));
  let lo = Math.min(...all.map(p => p[1])), hi = Math.max(...all.map(p => p[1])); const pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.05 || 1; lo -= pad; hi += pad;
  const X = x => L + (x - o.x0) / (o.x1 - o.x0) * (W - L - R), Yf = y => T + (hi - y) / (hi - lo) * (H - T - B);
  ctx.font = `${11 * k}px ${FONT}`; ctx.textBaseline = "middle"; ctx.textAlign = "right";
  niceTicks(lo, hi, 5).forEach(t => { const y = Yf(t); ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(W - R, y); ctx.stroke(); ctx.fillStyle = P.mut; ctx.fillText(f0(t), L - 6 * k, y); });
  ctx.textAlign = "center"; ctx.textBaseline = "top"; const step = (o.x1 - o.x0) > 12 ? 2 : 1;
  for (let x = o.x0; x <= o.x1; x += step) { ctx.fillStyle = P.mut; ctx.fillText(String(x), X(x), H - B + 7 * k); ctx.strokeStyle = P.line; ctx.beginPath(); ctx.moveTo(X(x), H - B); ctx.lineTo(X(x), H - B + 4 * k); ctx.stroke(); }
  ctx.strokeStyle = P.line; ctx.beginPath(); ctx.moveTo(L, H - B); ctx.lineTo(W - R, H - B); ctx.stroke();
  (o.hlines || []).forEach(h => { ctx.strokeStyle = h.c || P.mut; ctx.setLineDash([3 * k, 3 * k]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, Yf(h.y)); ctx.lineTo(W - R, Yf(h.y)); ctx.stroke(); ctx.setLineDash([]); });
  o.series.forEach(s => {
    ctx.strokeStyle = s.c; ctx.lineWidth = (s.w || 2) * k; ctx.setLineDash(s.dash ? [6 * k, 4 * k] : []); ctx.lineJoin = "round";
    ctx.beginPath(); s.pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Yf(y)) : ctx.moveTo(X(x), Yf(y))); ctx.stroke(); ctx.setLineDash([]);
    if (s.marks) { ctx.fillStyle = s.c; s.pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(X(x), Yf(y), 2.6 * k, 0, 7); ctx.fill(); }); }
    if (s.end) { const [x, y] = s.pts[s.pts.length - 1]; ctx.fillStyle = s.c; ctx.font = `600 ${11 * k}px ${FONT}`; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(s.end, X(x) - 2, Yf(y) - 4 * k); }
  });
  (o.dots || []).forEach(([x, y]) => { ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(X(x), Yf(y), 4 * k, 0, 7); ctx.fill(); });
}
/* reitinga joslas */
function drawRank(ctx, W, H, rows, own, o) {
  const P = PAL(o && o.light), k = Math.max(0.8, Math.min(1.4, W / 700)), rh = (H - 8) / rows.length, nameW = 170 * k, valW = 46 * k;
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, W, H);
  const vals = rows.map(r => r.v), lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), sp = hi - lo || 1, x0 = nameW + 30 * k, bw = W - x0 - valW - 6;
  const X = v => x0 + (v - lo) / sp * bw;
  ctx.textBaseline = "middle";
  rows.forEach((r, i) => {
    const y = 4 + i * rh + rh / 2, me = r.n === own;
    if (me) { ctx.fillStyle = "rgba(18,64,224,.12)"; ctx.fillRect(0, y - rh / 2, W, rh); }
    ctx.font = `${me ? 700 : 400} ${Math.min(12.5 * k, rh * 0.72)}px ${FONT}`; ctx.fillStyle = P.mut; ctx.textAlign = "right"; ctx.fillText(r.rk + ".", 24 * k, y);
    ctx.fillStyle = P.ink; ctx.textAlign = "left"; ctx.fillText(r.n, 30 * k, y);
    ctx.fillStyle = me ? P.hl : P.co; const a = X(Math.min(0, r.v)), b = X(Math.max(0, r.v)); ctx.fillRect(a, y - rh * 0.3, Math.max(1, b - a), rh * 0.6);
    ctx.fillStyle = P.ink; ctx.textAlign = "right"; ctx.fillText(o && o.z ? sg(r.v, 2) : fx(r.v, 1), W - 4, y);
  });
}


/* ================= 2.4–2.11 ekonomiskie rādītāji ================= */
const PX = "https://data.stat.gov.lv/pxweb/lv/OSP_PUB/";
const COL = [
  { k: "bezd", nr: "2.4", l: "Bezdarba līmenis", u: "%", d: 1, code: "EKA140", y: "2025", url: PX + "START__EMP__NBB__NBA/EKA140/", dir: -1, f: n => EX.bezd[n],
    why: "Bezdarba līmenis rāda, cik liela daļa ekonomiski aktīvo iedzīvotāju meklē darbu, bet to neatrod. Augsts bezdarbs nozīmē neizmantotu darbaspēku un zemākus ienākumus, un tas bieži mudina iedzīvotājus aizbraukt – tāpēc tas ietekmē gan potenciāla novērtējumu, gan migrācijas scenārijus." },
  { k: "nod", nr: "2.5", l: "Nodarbinātības līmenis", u: "%", d: 1, code: "EKA140", y: "2025", url: PX + "START__EMP__NBB__NBA/EKA140/", dir: 1, f: n => EX.nod[n],
    why: "Nodarbinātības līmenis rāda, cik liela daļa iedzīvotāju strādā. Augsta nodarbinātība nozīmē lielākus ienākumus un nodokļu ieņēmumus pašvaldībai un mazāku atkarību no sociālā atbalsta. Tas ir viens no galvenajiem ekonomiskā potenciāla rādītājiem." },
  { k: "ikp", nr: "2.6", l: "IKP uz vienu iedzīvotāju", u: "EUR", d: 0, code: "IKR060", y: "2023", url: PX + "START__VEK__IK__IKR/IKR060/", dir: 1, f: n => EX.ikp[n],
    why: "Iekšzemes kopprodukts (IKP) uz vienu iedzīvotāju rāda, cik daudz vērtības teritorijā tiek radīts. Tas raksturo ekonomikas apjomu un produktivitāti. Jāņem vērā, ka IKP uzskaita pēc ražošanas vietas: ja daudzi iedzīvotāji strādā citur (piemēram, Rīgā), viņu radītā vērtība dzīvesvietas novadā neparādās." },
  { k: "uzn", nr: "2.7", l: "Ekonomiski aktīvie uzņēmumi uz 1000 iedz.", u: "", d: 0, code: "UZS041", y: "2024", url: PX + "START__ENT__UZ__UZS/UZS041/", dir: 1, f: n => EX.uzn[n],
    why: "Tirgus sektora ekonomiski aktīvo uzņēmumu skaits uz 1000 iedzīvotājiem raksturo uzņēmējdarbības aktivitāti: vairāk uzņēmumu – vairāk darba vietu un pakalpojumu. Lauku novados skaitu palielina arī zemnieku saimniecības un pašnodarbinātie, tāpēc rādītājs ne vienmēr nozīmē lielus uzņēmumus." },
  { k: "dz", nr: "2.8", l: "Jaunie dzīvokļi 2021–2025 uz 1000 iedz.", u: "", d: 1, code: "BUE021", y: "2021–2025", url: PX + "START__NOZ__BU__BUE/BUE021/", dir: 1, f: n => EX.dz[n] / byN(n).p[10] * 1000,
    why: "Ekspluatācijā pieņemto jauno dzīvokļu skaits (2021–2025 kopā) uz 1000 iedzīvotājiem rāda, vai teritorijā būvē mājokļus. Tas ir pievilcības signāls: kur būvē, tur cilvēki plāno dzīvot. Mājokļu pieejamība ir viens no galvenajiem faktoriem iedzīvotāju skaita scenārijos." },
  { k: "vec", nr: "2.9", l: "Iedzīvotāju vidējais vecums", u: "gadi", d: 1, code: "IRD031", y: "2026", url: PX + "START__POP__IR__IRD/IRD031/", dir: -1, f: n => EX.vec[n],
    why: "Vidējais vecums rāda, cik „veca” ir teritorijas sabiedrība. Augstāks vecums nozīmē mazāk dzimušo nākotnē, vairāk mirušo un lielāku vajadzību pēc veselības un sociālās aprūpes. Tas tieši ietekmē dabiskā pieauguma scenārijus." },
  { k: "slod", nr: "2.10", l: "Demogrāfiskās slodzes līmenis", u: "", d: 0, code: "IRD021", y: "2026", url: PX + "START__POP__IR__IRD/IRD021/", dir: -1, f: n => EX.slod[n],
    why: "Demogrāfiskās slodzes līmenis rāda, cik bērnu un pensijas vecuma iedzīvotāju ir uz 1000 darbspējas vecuma iedzīvotājiem. Slodze 1000 nozīmē, ka uz katru darbspējīgo ir viens apgādājamais. Jo augstāka slodze, jo mazāk darbaroku uz vienu iedzīvotāju un lielāks spiediens uz pašvaldības budžetu." },
  { k: "blv", nr: "2.11", l: "Iedzīvotāju blīvums, cilv./km²", u: "cilv./km²", d: 0, code: "IRD062", y: "2026", url: PX + "START__POP__IR__IRD/IRD062/", dir: 0, f: n => EX.blv[n],
    why: "Iedzīvotāju blīvums rāda, cik koncentrēti dzīvo cilvēki. Blīvi apdzīvotā vietā pakalpojumus un sabiedrisko transportu nodrošināt ir vieglāk un lētāk, bet augsts blīvums nozīmē arī noslodzi un dārgākus mājokļus. Tāpēc blīvuma virziens analīzē nav viennozīmīgs." },
];
const COLK = Object.fromEntries(COL.map(c => [c.k, c]));
const colOk = k => !!(S.col && S.col[k]);

/* ================= ģeodati (3.) ================= */
const p24 = n => byN(n).p[8];
const OBJ = {
  veik: { l: "Veikali", f: n => GD[n].n_veik },
  skola: { l: "Skolas", f: n => GD[n].n_skola },
  bd: { l: "Bērnudārzi", f: n => GD[n].n_bd },
  med: { l: "Ārstniecības iestādes (slimnīcas un poliklīnikas)", f: n => GD[n].n_slimn + GD[n].n_polikl },
  slimn: { l: "Slimnīcas", f: n => GD[n].n_slimn },
  polikl: { l: "Poliklīnikas", f: n => GD[n].n_polikl, warn: 1 },
  prakse: { l: "Ārstu prakses", f: n => GD[n].n_prakse, warn: 1 },
  pt: { l: "Sabiedriskā transporta pieturas", f: n => GD[n].n_pt },
  tc: { l: "Tirdzniecības centri", f: n => GD[n].n_tc },
};
const UNITS = { "1000": "uz 1000 iedzīvotājiem", km2: "uz km²", sk: "skaits" };
const objVal = (o, u, n) => { const v = OBJ[o].f(n); return u === "1000" ? v / p24(n) * 1000 : u === "km2" ? v / GD[n].plat : v; };
const DIST = [
  { k: "d_veik", l: "Vidējais attālums līdz veikalam, m" }, { k: "d_skola", l: "Vidējais attālums līdz skolai, m" }, { k: "d_bd", l: "Vidējais attālums līdz bērnudārzam, m" },
  { k: "d_arsts", l: "Vidējais attālums līdz ārstam, m", warn: 1 }, { k: "d_slimn", l: "Vidējais attālums līdz slimnīcai, m" }, { k: "d_polikl", l: "Vidējais attālums līdz poliklīnikai, m", warn: 1 },
  { k: "d_pt", l: "Vidējais attālums līdz sabiedriskā transporta pieturai, m" },
];
const DENS = [["veik", "Veikali uz 1000 iedz."], ["skola", "Skolas uz 1000 iedz."], ["bd", "Bērnudārzi uz 1000 iedz."], ["med", "Ārstniecības iestādes uz 1000 iedz."], ["pt", "Sabiedriskā transporta pieturas uz 1000 iedz."]];

/* ================= rādītāji indeksam ================= */
const IND = [
  { k: "dab", g: "base", l: "Dabiskais pieaugums uz 1000 iedz.", d: 1, src: "IRS031, 2025", f: n => { const t = byN(n); return t.na[9] / t.p[9] * 1000; } },
  { k: "mig", g: "base", l: "Migrācijas saldo uz 1000 iedz.", d: 1, src: "IRS031, 2025", f: n => { const t = byN(n); return t.mi[9] / t.p[9] * 1000; } },
  { k: "izm", g: "base", l: "Iedzīvotāju skaita izmaiņas 2023–2025, %", d: 1, src: "IRS031", f: n => { const t = byN(n); return (t.p[9] / t.p[7] - 1) * 100; } },
  { k: "darbv", g: "base", l: "Aizņemtās darbvietas uz 1000 iedz.", d: 0, src: "DVA021, IRS031, 2025", f: n => { const t = byN(n); return (t.pu[4] + t.pr[4]) / t.p[9] * 1000; } },
  { k: "priv", g: "base", l: "Privātā sektora darbvietu īpatsvars, %", d: 1, src: "DVA021, 2025", f: n => { const t = byN(n); return t.pr[4] / (t.pu[4] + t.pr[4]) * 100; } },
  { k: "alg", g: "base", l: "Neto darba samaksas mediāna, EUR", d: 0, src: "RIG110, 2025", f: n => byN(n).s[4] },
  { k: "algp", g: "base", l: "Neto darba samaksas mediānas pieaugums 2023–2025, %", d: 1, src: "RIG110", f: n => { const t = byN(n); return (t.s[4] / t.s[2] - 1) * 100; } },
].concat(COL.map(c => ({ k: c.k, g: "ex", l: c.l + (c.u && c.u !== "%" && c.u !== "" && !/km²/.test(c.l) ? ", " + c.u : c.u === "%" ? ", %" : ""), d: c.d, src: `${c.code}, ${c.y}`, ok: c.dir, f: c.f })))
  .concat(DIST.map(x => ({ k: x.k, g: "geo", l: x.l, d: 0, src: "OSM 2024", d0: -1, warn: x.warn, f: n => GD[n][x.k] })))
  .concat(DENS.map(([o, l]) => ({ k: "g_" + o, g: "geo", l, d: 2, src: "OSM 2024", d0: 1, f: n => objVal(o, "1000", n) })));
const INDK = Object.fromEntries(IND.map(i => [i.k, i]));
const indAvail = i => i.g === "base" ? DSK.every(dsOk) : i.g === "ex" ? colOk(i.k) : true;
function inds() { const L = IND.filter(indAvail); L.forEach(i => { if (!(i.k in S.w)) S.w[i.k] = i.g === "geo" ? 0 : 1; }); return L; }
const dirOf = i => i.g === "base" ? 1 : i.g === "geo" ? i.d0 : (S.dir[i.k] === -1 ? -1 : 1);
function compute(L, wOver, meth) {
  meth = meth || "mm";
  const w = L.map(i => wOver && i.k in wOver ? wOver[i.k] : S.w[i.k]);
  const rows = NAMES.map(n => ({ n, v: L.map(i => i.f(n)) }));
  const ok = rows.filter(r => r.v.every((x, j) => num(x) || !w[j]));
  const st = L.map((_, j) => { const xs = ok.map(r => r.v[j]).filter(num), m = mean(xs); return { min: Math.min(...xs), max: Math.max(...xs), m, s: Math.sqrt(mean(xs.map(x => (x - m) ** 2))) || 1 }; });
  const ws = w.reduce((a, b) => a + b, 0);
  ok.forEach(r => {
    r.nv = r.v.map((x, j) => { if (!num(x)) return 0; const s = st[j], d = dirOf(L[j]); if (meth === "z") return d * (x - s.m) / s.s; const u = s.max > s.min ? (x - s.min) / (s.max - s.min) : 0; return d > 0 ? u : 1 - u; });
    r.ix = ws ? r.nv.reduce((a, x, j) => a + x * w[j], 0) / ws * (meth === "z" ? 1 : 100) : 0;
  });
  ok.sort((a, b) => b.ix - a.ix || a.n.localeCompare(b.n, "lv")); ok.forEach((r, i) => r.rk = i + 1);
  return { ok, st };
}
const rankOf = (R, n) => { const r = R.ok.find(x => x.n === n); return r ? r.rk : null; };
function indRank(f, n, dir) { const xs = NAMES.map(m => [m, f(m)]).filter(x => num(x[1])); xs.sort((a, b) => dir >= 0 ? b[1] - a[1] : a[1] - b[1]); return xs.findIndex(x => x[0] === n) + 1; }
const third = rk => rk <= 14 ? 0 : rk <= 28 ? 1 : 2;
const THIRDS = ["augšējā trešdaļā", "vidējā trešdaļā", "apakšējā trešdaļā"];

/* ================= karšu mērījumi ================= */
const dsOk = k => S.up[k] && (S.up[k].status === "ok" || S.up[k].status === "fb");
function measures() {
  const out = [];
  DSK.forEach(k => { if (!dsOk(k)) return; const u = S.up[k], have = u.status === "ok" ? DS[k].cols.map(c => c.k) : REFCOLS[k]; DS[k].cols.filter(c => have.includes(c.k)).forEach(c => out.push({ id: k + ":" + c.k, l: `${c.l} (${DS[k].code})`, yrs: DS[k].yrs.map(String) })); });
  COL.forEach(c => { if (colOk(c.k)) out.push({ id: "ex:" + c.k, l: `${c.l} (${c.code})`, yrs: [c.y] }); });
  return out;
}
function mapVals(ds, c, y) { const u = S.up[ds]; if (!u) return null; const v = {}; NAMES.forEach(n => { const r = u.vals[n] && u.vals[n][y]; v[n] = r ? r[c] : null; }); return v; }
function measVals(id, y) {
  const [a, b] = id.split(":");
  if (a === "ex") { const c = COLK[b]; return Object.fromEntries(NAMES.map(n => [n, c.f(n)])); }
  return mapVals(a, b, y);
}
const measLabel = id => { const [a, b] = id.split(":"); return a === "ex" ? COLK[b].l : DS[a].cols.find(c => c.k === b).l; };
const measDec = id => { const [a, b] = id.split(":"); return a === "ex" ? COLK[b].d : 0; };
const measAvail = id => { const [a, b] = id.split(":"); return a === "ex" ? colOk(b) : dsOk(a); };

/* ================= 4.2 karstuma kartes ================= */
const HM = [
  { k: "h1", m: "irs:mi", y: "2023", head: "Migrācijas saldo", q: "Kurā teritorijā 2023. gadā bija viszemākais migrācijas saldo?", opts: ["Ludzas novads", "Jūrmala", "Rīga", "Ogres novads"], ans: "Rīga",
    th: "Migrācijas saldo ir iebraukušo un izbraukušo starpība. Latvijā iedzīvotāji pārceļas no reģioniem uz Rīgu un it īpaši uz Pierīgu: Rīga pati zaudē iedzīvotājus apkārtējiem novadiem (suburbanizācija), bet Pierīgas novadiem saldo bieži ir pozitīvs. Latgalē un pierobežā saldo parasti ir negatīvs. Absolūtajos skaitļos Rīga izceļas tikai sava lieluma dēļ – salīdzināšanai vajag rādītāju uz 1000 iedzīvotājiem." },
  { k: "h2", m: "irs:na", y: "2024", head: "Dabiskais pieaugums", q: "Kurā no šīm teritorijām 2024. gadā iedzīvotāju dabiskais pieaugums bija pozitīvs (dzimušo vairāk nekā mirušo)?", opts: ["Rīga", "Jelgava", "Daugavpils", "Mārupes novads"], ans: "Mārupes novads",
    th: "Dabiskais pieaugums ir dzimušo un mirušo starpība. Latvijā tas ir negatīvs gandrīz visās teritorijās: dzimstība krītas, sabiedrība noveco. Pozitīvs tas var būt tikai dažos Pierīgas novados, kur pārceļas jaunas ģimenes ar bērniem. Jo vecāka ir teritorijas sabiedrība, jo negatīvāks dabiskais pieaugums." },
  { k: "h3", m: "rig:nm", y: "2025", head: "Darba samaksas mediāna", q: "Kurā teritorijā 2025. gadā bija augstākā neto mēneša darba samaksas mediāna?", opts: ["Daugavpils", "Mārupes novads", "Krāslavas novads", "Rīga"], ans: "Mārupes novads",
    th: "RIG110 rāda darba samaksu pēc dzīvesvietas: cik pelna iedzīvotāji, kas teritorijā dzīvo, neatkarīgi no tā, kur viņi strādā. Augstākā darba samaksa ir Pierīgas novados, kur dzīvo daudzi Rīgā strādājošie, zemākā – Latgalē. Plaisa starp centru un perifēriju ir viens no galvenajiem reģionālās attīstības izaicinājumiem Latvijā." },
  { k: "h4", m: "dva:pu", y: "2024", head: "Aizņemtās darbvietas", q: "Kurā teritorijā 2024. gadā sabiedriskajā sektorā bija vismazāk aizņemto darbvietu?", opts: ["Valkas novads", "Ludzas novads", "Cēsu novads", "Daugavpils"], ans: "Valkas novads",
    th: "Darbvietas Latvijā ir ļoti koncentrētas Rīgā, kur ir vairāk nekā puse no visām darbvietām. Sabiedriskais sektors (valsts un pašvaldību iestādes, skolas, slimnīcas) ir arī mazajos novados, tāpēc perifērijā tā īpatsvars ir lielāks. Absolūtais skaits atkarīgs no teritorijas lieluma – mazākā darbvietu skaitā ir mazākie novadi." },
  { k: "h5", m: "ex:bezd", y: "2025", head: "Bezdarbs", q: "Kurā teritorijā 2025. gada sākumā bezdarba līmenis bija visaugstākais?", opts: ["Ludzas novads", "Daugavpils", "Cēsu novads", "Ādažu novads"], ans: "Ludzas novads",
    th: "Bezdarbs Latvijā ir nevienmērīgs: augstākais tas ir Latgalē (īpaši pierobežas novados), zemākais – Rīgā un Pierīgā, kur ir vairāk darbvietu. Augsts bezdarbs bieži iet kopā ar zemākiem ienākumiem un aizbraukšanu." },
  { k: "h6", m: "ex:nod", y: "2025", head: "Nodarbinātība", q: "Kurā teritorijā 2025. gada sākumā nodarbinātības līmenis bija visaugstākais?", opts: ["Mārupes novads", "Rīga", "Balvu novads", "Krāslavas novads"], ans: "Mārupes novads",
    th: "Nodarbinātības līmeni ietekmē gan darbvietu pieejamība, gan iedzīvotāju vecums: kur ir vairāk pensionāru, tur nodarbināto daļa ir mazāka. Tāpēc jaunākajos Pierīgas novados nodarbinātība ir augstākā, bet Latgales novados ar vecāku sabiedrību – zemākā." },
  { k: "h7", m: "ex:ikp", y: "2023", head: "Iekšzemes kopprodukts", q: "Kurā teritorijā 2023. gadā IKP uz vienu iedzīvotāju bija viszemākais?", opts: ["Augšdaugavas novads", "Ogres novads", "Valmieras novads", "Rīga"], ans: "Augšdaugavas novads",
    th: "IKP uz vienu iedzīvotāju augstākais ir Rīgā un dažos Pierīgas novados, kur atrodas lieli uzņēmumi un loģistikas centri (piemēram, lidosta). Daudzu Rīgas apkārtnes novadu IKP ir zems, jo iedzīvotāji strādā Rīgā un radītā vērtība tiek uzskaitīta tur. Zemākais IKP ir Latgalē. Salīdziniet šo karti ar darba samaksas karti: tās nesakrīt." },
  { k: "h8", m: "ex:uzn", y: "2024", head: "Uzņēmējdarbība", q: "Kurā teritorijā 2024. gadā bija visvairāk ekonomiski aktīvo uzņēmumu uz 1000 iedzīvotājiem?", opts: ["Mārupes novads", "Preiļu novads", "Tukuma novads", "Daugavpils"], ans: "Mārupes novads",
    th: "Uzņēmumu blīvums ir augstākais Rīgā un Pierīgā, bet daži lauku novadi arī izceļas – tur daudz zemnieku saimniecību un pašnodarbināto. Lielās Latgales pilsētās uzņēmumu uz iedzīvotāju ir salīdzinoši maz, tās vairāk balstās uz lieliem darba devējiem un sabiedrisko sektoru." },
  { k: "h9", m: "ex:dz", y: "2021–2025", head: "Mājokļu būvniecība", q: "Kurā teritorijā 2021.–2025. gadā ekspluatācijā pieņēma visvairāk jauno dzīvokļu uz 1000 iedzīvotājiem?", opts: ["Mārupes novads", "Rīga", "Cēsu novads", "Valkas novads"], ans: "Mārupes novads",
    th: "Jaunus mājokļus Latvijā galvenokārt būvē Rīgā un Pierīgā – tur, kur aug iedzīvotāju skaits. Absolūtajā skaitā vadībā ir Rīga, bet uz 1000 iedzīvotājiem – Pierīgas novadi. Lielākajā daļā reģionu jaunu dzīvokļu gandrīz nebūvē, un mājokļu trūkums var kavēt jaunu iedzīvotāju piesaisti." },
  { k: "h10", m: "ex:vec", y: "2026", head: "Iedzīvotāju vecums", q: "Kurā teritorijā 2026. gada sākumā iedzīvotāju vidējais vecums bija visaugstākais?", opts: ["Krāslavas novads", "Rīga", "Siguldas novads", "Mārupes novads"], ans: "Krāslavas novads",
    th: "Latvijas sabiedrība noveco: vidējais vecums gadu no gada pieaug. Vecākie iedzīvotāji ir Latgalē, kur jaunieši aizbrauc, jaunākie – Pierīgā, kur pārceļas jaunas ģimenes. Vidējais vecums ir labs nākotnes dabiskā pieauguma rādītājs." },
  { k: "h11", m: "ex:slod", y: "2026", head: "Demogrāfiskā slodze", q: "Kurā teritorijā 2026. gada sākumā demogrāfiskās slodzes līmenis bija visaugstākais?", opts: ["Valkas novads", "Ventspils", "Rīga", "Rēzeknes novads"], ans: "Valkas novads",
    th: "Demogrāfiskā slodze aug līdz ar sabiedrības novecošanu. Augsta tā var būt gan teritorijās ar daudz pensionāriem, gan ar daudz bērniem – tāpēc vienmēr skatieties, no kā slodze sastāv. Augsta slodze nozīmē lielākas izmaksas sociālajai aprūpei un izglītībai uz vienu strādājošo." },
  { k: "h12", m: "ex:blv", y: "2026", head: "Iedzīvotāju izvietojums", q: "Kurā no šīm teritorijām 2026. gada sākumā iedzīvotāju blīvums bija vismazākais?", opts: ["Ventspils novads", "Ogres novads", "Salaspils novads", "Rīga"], ans: "Ventspils novads",
    th: "Latvija ir reti apdzīvota: lielākajā daļā novadu ir mazāk par 20 cilvēkiem uz km², bet valstspilsētās – simtiem vai tūkstošiem. Valstspilsēta un tās apkārtējais novads (piemēram, Ventspils un Ventspils novads) bieži atrodas pretējos polos. Zems blīvums sadārdzina pakalpojumu nodrošināšanu." },
];
/* ================= 4.3 blīvuma kartes ================= */
const DM = [
  { k: "d1", o: "veik", u: "1000", head: "Veikali", q: "Kurā no šīm teritorijām OSM datos ir visvairāk veikalu uz 1000 iedzīvotājiem?", th: "Rādītājs uz 1000 iedzīvotājiem rāda nodrošinājumu ar pakalpojumu. Reti apdzīvotos novados tas var būt augsts, jo vismaz viens veikals vajadzīgs katrā ciemā arī tad, ja tajā dzīvo maz cilvēku. Ievērojiet arī, ka dažās pilsētās OSM datos atzīmēta tikai daļa veikalu – tās izskatās „sliktāk”, nekā ir patiesībā." },
  { k: "d2", o: "veik", u: "km2", head: "Veikali", q: "Kurā no šīm teritorijām OSM datos ir visvairāk veikalu uz km²?", th: "Rādītājs uz km² rāda telpisko koncentrāciju: pilsētās veikali ir tuvu cits citam, laukos – tālu. Tas skaidro, kāpēc lauku iedzīvotājiem līdz veikalam jābrauc tālāk (salīdziniet ar 3. soļa attālumiem)." },
  { k: "d3", o: "skola", u: "1000", head: "Skolas", q: "Kurā no šīm teritorijām OSM datos ir visvairāk skolu uz 1000 iedzīvotājiem?", th: "Lauku novados skolu uz iedzīvotāju bieži ir vairāk nekā pilsētās, jo skolas ir mazākas un izvietotas tā, lai bērniem nebūtu jābrauc pārāk tālu. Skolu tīkla reforma Latvijā daudzas mazās skolas apvieno, tāpēc šis rādītājs mainās." },
  { k: "d4", o: "skola", u: "km2", head: "Skolas", q: "Kurā no šīm teritorijām OSM datos ir visvairāk skolu uz km²?", th: "Skolu blīvums uz km² ir augstākais pilsētās. Laukos skolas ir tālu viena no otras, tāpēc svarīgs ir skolēnu pārvadājums un ceļu kvalitāte." },
  { k: "d5", o: "bd", u: "1000", head: "Bērnudārzi", q: "Kurā no šīm teritorijām OSM datos ir visvairāk bērnudārzu uz 1000 iedzīvotājiem?", th: "Bērnudārzu pieejamība ir svarīga jaunām ģimenēm, kas izvēlas dzīvesvietu. Pierīgā strauji augošais bērnu skaits rada rindas, bet reģionos bērnudārzi tiek apvienoti ar skolām. OSM ne visi pirmsskolas izglītības iestāžu grupas skolās ir atzīmētas atsevišķi." },
  { k: "d6", o: "bd", u: "km2", head: "Bērnudārzi", q: "Kurā no šīm teritorijām OSM datos ir visvairāk bērnudārzu uz km²?", th: "Bērnudārzu telpiskā koncentrācija ir augstākā pilsētās; laukos vecākiem bērni jāved tālāk. Salīdziniet ar 3. soļa attālumu līdz bērnudārzam." },
  { k: "d7", o: "med", u: "1000", head: "Veselības aprūpe", q: "Kurā no šīm teritorijām OSM datos ir visvairāk ārstniecības iestāžu (slimnīcu un poliklīniku) uz 1000 iedzīvotājiem?", th: "Slimnīcas un poliklīnikas Latvijā ir koncentrētas lielākajās pilsētās un novadu centros; daudzos novados to vispār nav. OSM datos poliklīnikas atzīmētas nepilnīgi, tāpēc šo karti jāinterpretē piesardzīgi." },
  { k: "d8", o: "med", u: "km2", head: "Veselības aprūpe", q: "Kurā no šīm teritorijām OSM datos ir visvairāk ārstniecības iestāžu uz km²?", th: "Uz km² veselības aprūpes iestāžu visvairāk ir lielajās pilsētās. Lauku iedzīvotājiem līdz slimnīcai bieži jābrauc desmitiem kilometru, kas ir svarīgi novecojošai sabiedrībai." },
];
function dmOptions(t) {
  const xs = NAMES.map(n => [n, objVal(t.o, t.u, n)]).sort((a, b) => b[1] - a[1]), top = xs[0];
  const used = new Set([top[1]]), out = [top[0]];
  [11, 24, 37].forEach(i => { let j = i; while (j < xs.length && used.has(xs[j][1])) j++; if (j >= xs.length) { j = i; while (j > 0 && used.has(xs[j][1])) j--; } used.add(xs[j][1]); out.push(xs[j][0]); });
  return { opts: out, ans: NAMES.filter(n => objVal(t.o, t.u, n) === top[1]) };
}

/* ================= 4.4 stiprās un vājās puses ================= */
const SWK = ["dab", "mig", "alg", "darbv", "bezd", "nod", "ikp", "uzn", "dz", "vec", "slod", "blv"];
const swDir = k => { const i = INDK[k]; return i.g === "base" ? 1 : (COLK[k].dir === -1 ? -1 : 1); };
const SWOPT = [["s", "stiprā puse"], ["m", "tuvu vidējam"], ["v", "vājā puse"]];
function swRight(k, n) { const i = INDK[k], rk = indRank(i.f, n, swDir(k)); return { rk, c: ["s", "m", "v"][third(rk)] }; }

/* ================= Prognoze ================= */
function hist(t) { const o = []; for (let y = Y0; y <= 2025; y++) { const i = y - Y0; o.push({ y, p: t.p[i], nat: t.na[i] / t.p[i] * 1000, mig: t.mi[i] / t.p[i] * 1000, na: t.na[i], mi: t.mi[i] }); } return o; }
function refStats(t) { const h = hist(t).filter(r => r.y >= 2021), n = h.map(r => r.nat), m = h.map(r => r.mig); return { nm: mean(n), nmin: Math.min(...n), nmax: Math.max(...n), mm: mean(m), mmin: Math.min(...m), mmax: Math.max(...m) }; }
const FACT = [
  { k: "darb", n: "Darbvietas un uzņēmējdarbība", a: "Jaunas darbvietas un investīcijas", b: "Darbvietu skaits sarūk", src: "DVA021, UZS041",
    hint: n => `aizņemtās darbvietas uz 1000 iedz. ${fx(INDK.darbv.f(n), 0)} (mediāna ${fx(median(NAMES.map(INDK.darbv.f)), 0)}); uzņēmumi uz 1000 iedz. ${fx(EX.uzn[n], 0)} (mediāna ${fx(median(NAMES.map(m => EX.uzn[m])), 0)})` },
  { k: "migr", n: "Migrācija", a: "Iebraucēju vairāk nekā izbraucēju", b: "Aizbraukšana turpinās", src: "IRS031",
    hint: n => { const r = refStats(byN(n)); return `migrācijas saldo 2021–2025 vidēji ${sg(r.mm)} ‰ gadā (no ${sg(r.mmin)} līdz ${sg(r.mmax)})`; } },
  { k: "dzim", n: "Dzimstība", a: "Dzimstība pieaug", b: "Dzimstība turpina samazināties", src: "IRS031",
    hint: n => { const r = refStats(byN(n)); return `dabiskais pieaugums 2021–2025 vidēji ${sg(r.nm)} ‰ gadā (no ${sg(r.nmin)} līdz ${sg(r.nmax)})`; } },
  { k: "maj", n: "Mājokļi", a: "Aktīva mājokļu būvniecība", b: "Jaunu mājokļu trūkums", src: "BUE021",
    hint: n => `jaunie dzīvokļi 2021–2025: ${f0(EX.dz[n])} jeb ${fx(COLK.dz.f(n))} uz 1000 iedz. (mediāna ${fx(median(NAMES.map(COLK.dz.f)))})` },
  { k: "vec", n: "Iedzīvotāju novecošana", a: "Jaunas ģimenes un darbspējīgie paliek", b: "Novecošana paātrinās", src: "IRD031, IRD021",
    hint: n => `vidējais vecums ${fx(EX.vec[n])} gadi (mediāna ${fx(median(NAMES.map(m => EX.vec[m])))}); demogrāfiskā slodze ${f0(EX.slod[n])}` },
];
const QN = ["AA", "AB", "BA", "BB"];
// slīdņu robežas B3: pagātnes diapazons ar rezervi
function scBounds(t) { const rs = refStats(t); return { nmin: Math.floor(Math.min(-20, rs.nmin - 8)), nmax: Math.ceil(Math.max(10, rs.nmax + 8)), mmin: Math.floor(Math.min(-25, rs.mmin - 12)), mmax: Math.ceil(Math.max(25, rs.mmax + 12)) }; }
const MEAS = ["Mājokļu būvniecība", "Jaunas darbvietas un investīcijas", "Atbalsts ģimenēm ar bērniem", "Remigrācijas programma", "Pakalpojumu pieejamības uzlabošana"];
const r1 = x => Math.round(x * 10) / 10;
function ensureSc() {
  if (!S.ter) return;
  if (!S.sc || S.scT !== S.ter) { const r = refStats(byN(S.ter)); S.sc = QN.map(() => ({ n: "", nat: r1(r.nm), mig: r1(r.mm) })); S.scI = S.sc.map(s => ({ nat: s.nat, mig: s.mig })); S.scT = S.ter; save(); }
}
function fLab(i) { const f = FACT.find(x => x.k === (i ? S.f2 : S.f1)); return f || { n: (i ? "2." : "1.") + " faktors", a: "A", b: "B" }; }
function qLabel(q) { const a = fLab(0), b = fLab(1); return (q[0] === "A" ? a.a : a.b) + " + " + (q[1] === "A" ? b.a : b.b); }
const scName = i => (S.sc[i].n || "").trim() || QN[i];
function scen() {
  ensureSc();
  const t = byN(S.ter), P0 = t.p[LAST - Y0];
  const proj = r => { const pts = []; for (let y = LAST; y <= 2035; y++) pts.push([y, P0 * Math.pow(1 + r, y - LAST)]); return pts; };
  const sc = S.sc.map((s, i) => { const r = (s.nat + s.mig) / 1000, pts = proj(r); return { i, q: QN[i], name: scName(i), r, pts, p30: pts[4][1], p35: pts[9][1], pct: (pts[9][1] / P0 - 1) * 100 }; });
  const h = hist(t), base = h.filter(r => r.y <= 2020);
  const rm = mean(base.map(r => (r.na + r.mi) / r.p)), r20 = (base[4].na + base[4].mi) / base[4].p, P21 = t.p[2021 - Y0];
  const bt = rb => { const pts = []; for (let y = 2021; y <= 2026; y++) pts.push([y, P21 * Math.pow(1 + rb, y - 2021)]); return pts; };
  const btm = bt(rm), bt20 = bt(r20), act = t.p[10];
  return { t, P0, sc, h, rm, r20, btm, bt20, act, errM: (btm[5][1] / act - 1) * 100, err20: (bt20[5][1] / act - 1) * 100, off: [], proj };
}
function b3Status() {
  if (!S.ter || !S.sc) return { set: 0, logic: false };
  const set = S.sc.filter((s, i) => S.scI && (s.nat !== S.scI[i].nat || s.mig !== S.scI[i].mig)).length;
  const p = scen().sc.map(s => s.p35);
  return { set, logic: p[0] > p[1] && p[0] > p[2] && p[3] < p[1] && p[3] < p[2] };
}
const B6BINS = ["samazinās vairāk nekā par 15 %", "samazinās par 5–15 %", "mainās mazāk nekā par 5 % (no −5 % līdz +5 %)", "pieaug vairāk nekā par 5 %"];
const binOf = p => p < -15 ? 0 : p < -5 ? 1 : p <= 5 ? 2 : 3;

/* ================= punkti ================= */
const qok = id => !!(S.q[id] && S.q[id].ok);
function a2Check() {
  const L = inds(), w = L.map(i => S.w[i.k]), pos = w.filter(x => x > 0).length, distinct = new Set(w).size > 1;
  const mx = Math.max(...w), top = L.filter(i => S.w[i.k] === mx).map(i => i.k);
  return { pos, distinct, ansOk: !!S.a2 && top.includes(S.a2) && mx > 0, ok: pos >= 4 && distinct && !!S.a2 && top.includes(S.a2) && mx > 0 };
}
function PT(id) {
  const u = k => S.up[k];
  if (id === "2.1" || id === "2.2" || id === "2.3") { const k = DSK.find(x => DS[x].nr === id), s = u(k); return { got: s && s.status === "ok" ? 6 : 0, max: 6, fb: s && s.status === "fb" }; }
  if (/^2\.(\d+)$/.test(id)) { const c = COL.find(x => x.nr === id); return { got: c && colOk(c.k) ? 0.5 : 0, max: 0.5 }; }
  if (id === "COL") return { got: COL.filter(c => colOk(c.k)).length * 0.5, max: 4 };
  if (id === "3") return { got: (qok("g1") ? 2 : 0) + (qok("g2") ? 2 : 0) + (qok("g3") ? 2 : 0), max: 6 };
  if (id === "4.1") return { got: S.geo && S.geo.status === "ok" ? 4 : 0, max: 4, fb: S.geo && S.geo.status === "fb" };
  if (/^h\d+$/.test(id)) return { got: (S.hm[id] && S.hm[id].drawn ? 1 : 0) + (qok(id) ? 1 : 0), max: 2 };
  if (id === "HM") return { got: HM.reduce((a, t) => a + PT(t.k).got, 0), max: 24 };
  if (/^d\d+$/.test(id)) return { got: qok(id) ? 1 : 0, max: 1 };
  if (id === "DM") return { got: DM.reduce((a, t) => a + PT(t.k).got, 0), max: 8 };
  if (id === "4.4") return { got: S.q.sw ? Math.round(8 * S.q.sw.n / SWK.length * 2) / 2 : 0, max: 8 };
  if (id === "A1") return { got: S.q.a1 ? S.q.a1.n * 0.5 : 0, max: 4 };
  if (id === "A2") return { got: a2Check().ok ? 4 : 0, max: 4 };
  if (id === "A3") return { got: (qok("a3a") ? 1 : 0) + (qok("a3b") ? 2 : 0), max: 3 };
  if (id === "A4") return { got: qok("a4") ? 3 : 0, max: 3 };
  if (id === "B1") return { got: (qok("b1a") ? 1 : 0) + (qok("b1b") ? 1 : 0), max: 2 };
  if (id === "B2") return { got: S.f1 && S.f2 && S.f1 !== S.f2 ? 2 : 0, max: 2 };
  if (id === "B3") { const b = b3Status(); return { got: b.set * 0.5 + (b.logic ? 2 : 0), max: 4 }; }
  if (id === "B4") return { got: (qok("b4a") ? 1 : 0) + (qok("b4b") ? 1 : 0), max: 2 };
  if (id === "B5") return { got: (qok("b5") ? 1.5 : 0) + (S.mer ? 0.5 : 0), max: 2 };
  if (id === "B6") return { got: (qok("b6") ? 1 : 0) + (S.likely !== "" && S.likely != null ? 1 : 0), max: 2 };
  return { got: 0, max: 0 };
}
const PTROWS = [["2.1", "2.1 IRS031"], ["2.2", "2.2 DVA021"], ["2.3", "2.3 RIG110"], ["COL", "2.4–2.11 Ekonomisko rādītāju savākšana"], ["3", "3. Ģeodati"], ["4.1", "4.1 Reģionu robežas"], ["HM", "4.2 Karstuma kartes (12)"], ["DM", "4.3 Blīvuma kartes (8)"], ["4.4", "4.4 Stiprās un vājās puses"],
  ["A1", "A1 Rādītāju virziens"], ["A2", "A2 Svari"], ["A3", "A3 Normalizācijas metodes"], ["A4", "A4 Jutīguma pārbaude"],
  ["B1", "B1 Pagātnes tendences"], ["B2", "B2 Nenoteiktības faktori"], ["B3", "B3 Četri scenāriji"], ["B4", "B4 Metodes pārbaude"], ["B5", "B5 Rīcībpolitikas mērķis"], ["B6", "B6 Secinājums"]];
function PTS() { return PTROWS.map(([id, l]) => Object.assign({ id, l }, PT(id))); }
const TOTAL = () => Math.round(PTS().reduce((a, r) => a + r.got, 0) * 2) / 2;

/* ================= UI palīgi ================= */
const QDEF = {}, TMP = {};
function ptLab(id) { const r = PT(id); return r.fb ? `<span class="pt">– (pievienots automātiski)</span>` : `<span class="pt${r.got === r.max ? " full" : ""}">${fp(r.got)} / ${fp(r.max)} p.</span>`; }
function qBlock(id, text, opts, check, o) {
  o = o || {}; QDEF[id] = check;
  const L = S.q[id], sel = L ? L.a : TMP[id];
  const op = opts.map(x => typeof x === "string" ? { v: x, l: x } : x);
  let h = `<div class="q" data-qb="${id}"><div class="qt">${text}</div><div class="opts" role="radiogroup">`;
  op.forEach(x => {
    const chk = sel === x.v, isR = L && (L.rs ? L.rs.includes(x.v) : L.r === x.v), cls = L ? (chk ? (L.ok ? "right" : "wrong") : (!L.ok && isR ? "right" : "")) : "";
    h += `<label class="${cls}"><input type="radio" name="q-${id}" data-q="${id}" value="${esc(x.v)}"${chk ? " checked" : ""}${L ? " disabled" : ""}>${esc(x.l)}</label>`;
  });
  h += `</div>`;
  if (L) h += `<div class="fb ${L.ok ? "ok" : "bad"}">${L.ok ? "Pareizi." : "Nepareizi." + (L.rl ? " Pareizā atbilde: " + esc(L.rl) + "." : "")}${L.ex ? " " + esc(L.ex) : ""}</div>`;
  else h += `<button class="btn small" data-lock="${id}" style="margin-top:8px"${sel == null ? " disabled" : ""}>Apstiprināt atbildi</button>${o.hint ? `<span class="note" style="margin-left:10px">${o.hint}</span>` : ""}`;
  return h + `</div>`;
}
function lockQ(id) {
  const a = TMP[id]; if (a == null || !QDEF[id]) return;
  const r = QDEF[id](a); S.q[id] = { a, ok: r.ok, r: r.r, rs: r.rs, rl: r.rl, ex: r.ex, at: nowStr(), x: r.x }; save(); renderAll();
}
function gate(el, need) {
  const miss = [];
  if (need.includes("ter") && !S.ter) miss.push("izvēlieties savu teritoriju (augšā)");
  if (need.includes("data") && !DSK.every(dsOk)) miss.push("cilnē „Dati” ielādējiet tabulas 2.1–2.3");
  if (need.includes("geo") && !geoReady()) miss.push("cilnē „Kartes” 4.1 uzdevumā ielādējiet reģionu robežas");
  el.innerHTML = miss.length ? `<div class="task"><p class="msg warn">Lai sāktu: ${miss.join("; ")}.</p></div>` : "";
  return !miss.length;
}
function withFocus(fn) { const a = document.activeElement, id = a && a.id; fn(); if (id && $(id) && $(id) !== a) { try { $(id).focus({ preventScroll: true }); } catch (e) {} } }
function stepsHTML(key, steps) {
  const open = S.open[key] !== false;
  return `<details class="inst" data-inst="${key}"${open ? " open" : ""}><summary>Instrukcija soli pa solim</summary><ol class="steps">${steps.map(([t, img]) => `<li><div>${t}</div>${img ? `<img src="img/${img}" alt="" loading="lazy">` : ""}</li>`).join("")}</ol></details>`;
}
function fbBox(k, done, what) {
  if (done) return "";
  return `<div class="panel" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="note" style="margin:0;flex:1 1 260px">Ja neizdodas, lietotne var ielādēt ${what} jūsu vietā. Šis uzdevums tad netiek ieskaitīts.</span>${TMP["fb-" + k] ? `<button class="btn small fill" data-fb="${k}" data-sure="1">Jā, pievienot (0 punktu)</button><button class="btn small ghost" data-fbx="${k}">Atcelt</button>` : `<button class="btn small" data-fb="${k}">Pievienot datus manā vietā</button>`}</div>`;
}

/* ================= Dati (2.) ================= */
const ATT = {};
function renderDati() {
  $("ds-cards").innerHTML = DSK.map(k => {
    const d = DS[k], u = S.up[k], a = ATT[k];
    let st = "";
    if (a && a.E && a.E.length) st += `<div class="msg bad">Fails nav pieņemts (${esc(a.file)}):<ul>${a.E.map(e => `<li>${esc(e)}</li>`).join("")}</ul>Izlabojiet atlasi portālā, lejupielādējiet failu vēlreiz un augšupielādējiet to.</div>`;
    if (u && u.status === "ok") {
      st += `<div class="msg ok">✓ Fails pieņemts: ${esc(u.file)}, ${u.nrows} datu rindas, ${esc(u.at)}.</div>` + (u.warns || []).map(w => `<div class="msg warn">${esc(w)}</div>`).join("");
      st += `<div class="scroll panel"><table><tr>${u.head.map(h => `<th class="l">${esc(h)}</th>`).join("")}</tr>${u.prev.map(r => `<tr>${r.map((c, i) => `<td${i ? "" : ' class="l" style="white-space:nowrap"'}>${esc(c)}</td>`).join("")}</tr>`).join("")}</table><p class="note">Pirmie 10 ieraksti no ${u.nrows}.</p></div>`;
    } else if (u && u.status === "fb") st += `<div class="msg warn">Dati pievienoti automātiski (${esc(u.at)}). Uzdevums netiek ieskaitīts („–”), bet darbu varat turpināt. Ja vēlāk augšupielādēsiet pareizu failu, punkti tiks piešķirti.</div>`;
    const linkMsg = u && u.link && !/^https:\/\/data\.stat\.gov\.lv\/sq\/\d+\/?$/.test(u.link) ? `<div class="msg warn">Saitei jāizskatās šādi: https://data.stat.gov.lv/sq/ un skaitlis, piemēram, https://data.stat.gov.lv/sq/31197</div>` : "";
    return `<div class="task"><h3>${d.nr}. ${d.t} (${d.code}) ${ptLab(d.nr)}</h3>
      <p><b>Kāpēc šie dati?</b> ${d.why}</p>
      ${stepsHTML(k, d.steps)}
      <p class="note">Tiešā saite uz datu kopu (ja ceļš portālā mainījies): <a href="${d.url}" target="_blank" rel="noopener">${d.code}</a>.</p>
      <div class="row"><div><label for="ln-${k}">Saglabātā saite (data.stat.gov.lv/sq/…)</label><input class="in" id="ln-${k}" data-link="${k}" value="${esc(u && u.link || TMP["ln-" + k] || "")}" placeholder="https://data.stat.gov.lv/sq/…" inputmode="url"></div>
      <div><label for="fi-${k}">CSV fails</label><input type="file" class="in" id="fi-${k}" data-file="${k}" accept=".csv,text/csv" style="padding-top:8px"></div></div>${linkMsg}
      ${st}${fbBox(k, u && u.status === "ok", "datus")}</div>`;
  }).join("");
  const t = S.ter;
  $("col-cards").innerHTML = COL.map(c => {
    const xs = NAMES.map(c.f).filter(num), done = colOk(c.k);
    return `<div class="task"><h3>${c.nr}. ${esc(c.l)} ${ptLab(c.nr)}</h3>
      <p class="note" style="margin-top:0">Avots: CSP tabula <a href="${c.url}" target="_blank" rel="noopener">${c.code}</a>, ${c.y}. gads${c.u ? ", " + esc(c.u) : ""}.</p>
      <p><b>Kāpēc šis rādītājs?</b> ${c.why}</p>
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${done ? "" : `<button class="btn fill small" data-col="${c.k}">Ielādēt datus</button>`}
      ${done ? `<span class="msg ok" style="margin:0">✓ Dati ielādēti lietotnē (${esc(S.col[c.k])}). ${t ? `${esc(t)}: ${fx(c.f(t), c.d)}; ` : ""}Latvijā no ${fx(Math.min(...xs), c.d)} līdz ${fx(Math.max(...xs), c.d)}, mediāna ${fx(median(xs), c.d)}.</span>` : ""}</div></div>`;
  }).join("");
}
const MAXMB = { geo: 100, csv: 5 };
async function onFile(k, file) {
  if (!file) return;
  const lim = (k === "geo" ? MAXMB.geo : MAXMB.csv) * 1024 * 1024;
  if (file.size > lim) { ATT[k] = { E: [`Fails ir pārāk liels (${(file.size / 1048576).toFixed(1)} MB; atļauts līdz ${lim / 1048576} MB). Vai izvēlējāties pareizo failu?`], file: file.name }; renderAll(); return; }
  if (k === "geo") {
    ATT.geo = { busy: true, file: file.name }; renderAll();
    let r; try { r = await readBoundaryZip(file); } catch (e) { r = { E: ["Neizdevās nolasīt failu: " + (e && e.message || e)] }; }
    if (r.E.length) ATT.geo = { E: r.E, file: file.name };
    else { ATT.geo = null; try { localStorage.setItem(GKEY, JSON.stringify(r.model)); } catch (e) {} S.geo = { status: "ok", file: r.file, nrec: r.nrec, at: nowStr() }; save(); GM = prepGeo(r.model); }
    renderAll(); return;
  }
  const buf = await file.arrayBuffer();
  let r; try { r = validateCSV(k, buf, file.name); } catch (e) { r = { E: ["Neizdevās nolasīt failu: " + (e && e.message || e)] }; }
  if (r.E && r.E.length) ATT[k] = { E: r.E, file: file.name };
  else { ATT[k] = null; const link = (S.up[k] && S.up[k].link) || TMP["ln-" + k] || ""; S.up[k] = Object.assign(r.res, { link }); save(); }
  renderAll();
}
function fallback(k) {
  if (k === "geo") { S.geo = { status: "fb", at: nowStr() }; GM = prepGeo(GEO); }
  else S.up[k] = { status: "fb", at: nowStr(), vals: fallbackVals(k), link: (S.up[k] && S.up[k].link) || "" };
  delete TMP["fb-" + k]; save(); renderAll();
}
function collect(k) {
  if (!COLK[k] || colOk(k)) return;
  S.col[k] = nowStr(); save(); renderAll();
}

/* ================= Ģeodati (3.) ================= */
function renderGeo() {
  const t = S.ter;
  const rows = DIST.map(x => ({ l: x.l, warn: x.warn, f: n => GD[n][x.k], d: 0 })).concat(DENS.map(([o, l]) => ({ l, f: n => objVal(o, "1000", n), d: 2 })))
    .concat([["slimn", "Slimnīcu skaits"], ["polikl", "Poliklīniku skaits"], ["prakse", "Ārstu prakšu skaits"], ["skola", "Skolu skaits"], ["bd", "Bērnudārzu skaits"], ["veik", "Veikalu skaits"], ["pt", "Sabiedriskā transporta pieturu skaits"]].map(([o, l]) => ({ l, warn: OBJ[o].warn, f: n => OBJ[o].f(n), d: 0 })));
  $("geo-tab").innerHTML = `<tr><th>Rādītājs</th><th>${t ? esc(t) : "—"}</th><th>Mediāna</th><th>Min</th><th>Max</th></tr>` + rows.map(r => { const xs = NAMES.map(r.f); return `<tr><td>${esc(r.l)}${r.warn ? ' <span title="OSM dati var būt nepilnīgi">⚠</span>' : ""}</td><td>${t ? fx(r.f(t), r.d) : "–"}</td><td>${fx(median(xs), r.d)}</td><td>${fx(Math.min(...xs), r.d)}</td><td>${fx(Math.max(...xs), r.d)}</td></tr>`; }).join("");

  const G1 = [["d_veik", "Veikals"], ["d_skola", "Skola"], ["d_bd", "Bērnudārzs"], ["d_pt", "Sabiedriskā transporta pietura"]];
  const G3 = ["Uzskatīt, ka Latvijā ārstu prakšu nav", "Atzīmēt, ka OSM datos prakses nav atzīmētas kā atsevišķs objektu veids, un rādītāju neizmantot vai izmantot piesardzīgi", "Aizstāt visus attālumus līdz ārstam ar nullēm", "Piešķirt šim rādītājam lielāko svaru, jo tas ir neparasts"];
  $("geo-q").innerHTML = `<h3>Jautājumi ${ptLab("3")}</h3>
    ${t ? qBlock("g1", `1. Līdz kuram no šiem objektiem ${esc(t)} vidējais attālums no dzīvojamām ēkām ir vislielākais?`, G1.map(([k, l]) => ({ v: k, l })), a => { const g = GD[S.ter], mx = G1.reduce((b, [k]) => g[k] > g[b] ? k : b, G1[0][0]), lab = G1.find(x => x[0] === mx)[1]; return { ok: a === mx, r: mx, rl: lab, ex: G1.map(([k, l]) => `${l.toLowerCase()} ${f0(g[k])} m`).join("; ") + "." }; }) : `<p class="msg warn">1. jautājums parādīsies, kad izvēlēsieties teritoriju.</p>`}
    ${t ? qBlock("g2", `2. Vai ${esc(t)} vidējais attālums līdz skolai ir mazāks nekā 42 teritoriju mediāna?`, ["Jā", "Nē"], a => { const md = median(NAMES.map(n => GD[n].d_skola)), v = GD[S.ter].d_skola < md ? "Jā" : "Nē"; return { ok: a === v, r: v, rl: v, ex: `${S.ter}: ${f0(GD[S.ter].d_skola)} m; mediāna ${f0(md)} m.` }; }) : `<p class="msg warn">2. jautājums parādīsies, kad izvēlēsieties teritoriju.</p>`}
    ${qBlock("g3", "3. Ārstu prakšu skaits visās teritorijās ir 0, bet vidējais attālums līdz ārstam ir aprēķināts. Ko analītiķim darīt?", shuffle(G3, "g3"), a => ({ ok: a === G3[1], r: G3[1], rl: G3[1], ex: "Ārsti OSM datos atzīmēti citādi (piemēram, kā „doctors” punkti ēkās), tāpēc prakšu skaits nav ticams. Ja nepilnīgu rādītāju izmanto bez piesardzības, secinājumi var būt maldinoši." }))}`;
}
function drawGdMap() {
  const fig = $("gd-fig"); if (!geoReady()) { fig.innerHTML = `<p class="msg warn">Karte būs redzama, kad 4.1 uzdevumā būs ielādētas reģionu robežas. Tabula un jautājumi pieejami jau tagad.</p>`; return; }
  if (!fig.querySelector("canvas")) fig.innerHTML = "";
  const x = DIST.find(d => d.k === S.gdMap) || DIST[0], vals = Object.fromEntries(NAMES.map(n => [n, GD[n][x.k]])), W = Math.min(fig.clientWidth || 900, 1100), H = W * 0.56;
  drawMap(setupCanvas(fig, W, H), W, H, { vals, title: x.l + " (OSM, 2024)", names: W > 700, own: S.ter });
}

/* ================= Kartes (4.) ================= */
function renderKartes() {
  // 4.1
  const g = S.geo, a = ATT.geo;
  let m = "";
  if (a && a.E && a.E.length) m += `<div class="msg bad">Fails nav pieņemts (${esc(a.file)}):<ul>${a.E.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>`;
  if (a && a.busy) m += `<div class="msg">Nolasu failu…</div>`;
  if (g && g.status === "ok") m += `<div class="msg ok">✓ Robežas ielādētas: ${esc(g.file)}, ${g.nrec} ieraksti, ${K42} teritorijas, ${esc(g.at)}.</div>`;
  if (g && g.status === "fb") m += `<div class="msg warn">Robežas pievienotas automātiski (${esc(g.at)}). Uzdevums netiek ieskaitīts („–”).</div>`;
  $("geo-card").innerHTML = `<h3>4.1. Reģionu robežas ${ptLab("4.1")}</h3>
    <p><b>Kāpēc tās vajadzīgas?</b> Lai statistikas datus parādītu kartē, katrai teritorijai vajag tās robežu (poligonu). Robežas savieno ar datiem pēc teritorijas nosaukuma. Svarīgi, lai robežas atbilstu tam pašam laikam kā dati: no 2025. gada 1. jūlija Varakļānu novads ir apvienots ar Madonas novadu.</p>
    ${stepsHTML("geo", [["Atveriet <a href=\"https://data.gov.lv/dati/lv/dataset/robezas\" target=\"_blank\" rel=\"noopener\">data.gov.lv</a> datu kopu „Ģeneralizētas teritoriālo vienību robežas” (Valsts zemes dienests / CSP). Sadaļā „Dati un resursi” atrodiet <b>Territorial_units_LV_1.2m_(2026.01.01.).zip</b> (mērogs 1:1 200 000) un atveriet to.", "geo_p1.jpg"], ["Nospiediet <b>„Lejupielādēt”</b>. ZIP failu neizpakojiet.", "geo_p2.jpg"], ["Augšupielādējiet ZIP failu zemāk. Lietotne atlasa valstspilsētas un novadus (lauks L0_type = 1 un 5), apvieno pagastus pēc lauka L0_name un uzzīmē kontūrkarti.", null]])}
    <div class="row"><div><label for="geo-file">ZIP fails</label><input type="file" class="in" id="geo-file" data-file="geo" accept=".zip,application/zip" style="padding-top:8px"></div></div>
    ${m}<div class="fig" id="geo-fig"></div>${fbBox("geo", g && g.status === "ok", "robežas")}`;
  const fig = $("geo-fig");
  if (geoReady()) { const W = Math.min(fig.clientWidth || 800, 1000); drawMap(setupCanvas(fig, W, W * 0.52), W, W * 0.52, { title: "Valstspilsētas un novadi (42)", names: W > 640, own: S.ter }); }
  // 4.2
  const ms = measures(), order = shuffle(HM.map(t => t.k), "hm-order");
  $("hm").innerHTML = order.map((k, i) => {
    const t = HM.find(x => x.k === k), st = S.hm[k] || {}, ok = st.m === t.m && st.y === t.y;
    const need = !geoReady() ? "Vispirms 4.1 uzdevumā ielādējiet reģionu robežas." : !measAvail(t.m) ? `Šim uzdevumam vajag datus, kas vēl nav savākti (cilne „Dati”).` : "";
    const yrs = st.m ? ((ms.find(x => x.id === st.m) || {}).yrs || []) : [];
    return `<div class="task"><h3>4.2.${i + 1}. ${esc(t.head)} ${ptLab(k)}</h3>
      <p class="th"><b>Teorija.</b> ${esc(t.th)}</p>
      <p><b>Jautājums:</b> ${esc(t.q)}</p>
      <p class="note">Izvēlieties rādītāju un gadu, kas vajadzīgi, lai uz jautājumu atbildētu (1 punkts par pareizi izvēlētu karti, 1 – par atbildi).</p>
      ${need ? `<p class="msg warn">${need}</p>` : `<div class="row"><div><label for="hm-m-${k}">Rādītājs</label><select class="in" id="hm-m-${k}" data-hmm="${k}"><option value="">— izvēlieties —</option>${ms.map(x => `<option value="${x.id}"${st.m === x.id ? " selected" : ""}>${esc(x.l)}</option>`).join("")}</select></div>
      <div><label for="hm-y-${k}">Gads</label><select class="in" id="hm-y-${k}" data-hmy="${k}"><option value="">—</option>${yrs.map(y => `<option${st.y === y ? " selected" : ""}>${y}</option>`).join("")}</select></div></div>
      ${st.m && st.y ? (ok ? `<p class="msg ok">✓ Izvēlēta jautājumam atbilstošā karte.</p>` : `<p class="msg warn">Šī karte neatbilst jautājumam. Varat to apskatīt, bet punkts par karti tiek piešķirts tikai par jautājumā minēto rādītāju un gadu.</p>`) : ""}
      <div class="fig" id="hm-f-${k}"></div>
      ${qBlock(k, esc(t.q), shuffle(t.opts, "opt" + k), a => ({ ok: a === t.ans, r: t.ans, rl: t.ans }))}`}</div>`;
  }).join("");
  order.forEach(k => drawHm(k));
  // 4.3
  const objOpts = Object.entries(OBJ).map(([k, o]) => `<option value="${k}">${esc(o.l)}${o.warn ? " ⚠" : ""}</option>`).join("");
  const dorder = shuffle(DM.map(t => t.k), "dm-order");
  $("dm").innerHTML = dorder.map((k, i) => {
    const t = DM.find(x => x.k === k), st = S.dm[k] || {}, ok = st.o === t.o && st.u === t.u, O = dmOptions(t);
    return `<div class="task"><h3>4.3.${i + 1}. ${esc(t.head)} ${ptLab(k)}</h3>
      <p class="th"><b>Teorija.</b> ${esc(t.th)}</p>
      <p><b>Jautājums:</b> ${esc(t.q)}</p>
      ${!geoReady() ? `<p class="msg warn">Vispirms 4.1 uzdevumā ielādējiet reģionu robežas.</p>` : `<div class="row"><div><label for="dm-o-${k}">Objekts</label><select class="in" id="dm-o-${k}" data-dmo="${k}"><option value="">— izvēlieties —</option>${objOpts.replace(`value="${st.o}"`, `value="${st.o}" selected`)}</select></div>
      <div><label for="dm-u-${k}">Mērvienība</label><select class="in" id="dm-u-${k}" data-dmu="${k}"><option value="">—</option>${Object.entries(UNITS).map(([u, l]) => `<option value="${u}"${st.u === u ? " selected" : ""}>${l}</option>`).join("")}</select></div></div>
      ${st.o && st.u && !ok ? `<p class="msg warn">Šī karte neatbilst jautājumam (to var apskatīt, bet atbildei vajag jautājumā minēto objektu un mērvienību).</p>` : ""}
      <div class="fig" id="dm-f-${k}"></div>
      ${qBlock(k, esc(t.q), shuffle(O.opts, "opt" + k), a => { const O2 = dmOptions(t); return { ok: O2.ans.includes(a), r: O2.ans[0], rs: O2.ans, rl: O2.ans.join(" / ") }; })}`}</div>`;
  }).join("");
  dorder.forEach(k => drawDm(k));
  renderSW();
}
function drawHm(k) {
  const st = S.hm[k] || {}, fig = $("hm-f-" + k); if (!fig) return;
  if (!st.m || !st.y || !geoReady() || !measAvail(st.m)) { fig.innerHTML = ""; return; }
  const vals = measVals(st.m, st.y), W = Math.min(fig.clientWidth || 900, 1100), H = W * 0.56;
  drawMap(setupCanvas(fig, W, H), W, H, { vals, title: `${measLabel(st.m)} (${st.y})`, names: W > 700, own: S.ter, dec: measDec(st.m) });
}
function drawDm(k) {
  const st = S.dm[k] || {}, fig = $("dm-f-" + k); if (!fig) return;
  if (!st.o || !st.u || !geoReady()) { fig.innerHTML = ""; return; }
  const vals = Object.fromEntries(NAMES.map(n => [n, objVal(st.o, st.u, n)])), W = Math.min(fig.clientWidth || 900, 1100), H = W * 0.56;
  drawMap(setupCanvas(fig, W, H), W, H, { vals, title: `${OBJ[st.o].l}, ${UNITS[st.u]} (OSM, 2024)`, names: W > 700, own: S.ter, dec: st.u === "sk" ? 0 : 2 });
}
function swExplain(k, n) {
  const i = INDK[k], v = i.f(n), xs = NAMES.map(i.f), md = median(xs), d = swDir(k), r = swRight(k, n);
  const dirTxt = d > 0 ? "lielāka vērtība ir labāka" : "mazāka vērtība ir labāka";
  return `${fx(v, i.d)}; mediāna ${fx(md, i.d)}; ${r.rk}. vieta no 42 (${dirTxt}${k === "blv" ? ", šeit blīvumu vērtējam kā „+”" : ""}) → ${SWOPT.find(o => o[0] === r.c)[1]}`;
}
function renderSW() {
  const el = $("sw"), L = S.q.sw;
  let h = `<h3>4.4. Manas teritorijas stiprās un vājās puses ${ptLab("4.4")}</h3>
    <p>Pēc kartēm novērtējiet savu teritoriju pēc visiem savāktajiem rādītājiem. Lai teritorijas būtu salīdzināmas, šeit izmantojam rādītājus uz 1000 iedzīvotājiem vai procentos. Atzīmējiet: <b>stiprā puse</b> – teritorija ir starp labākajām (1.–14. vieta), <b>tuvu vidējam</b> (15.–28.), <b>vājā puse</b> – starp sliktākajām (29.–42.). Ņemiet vērā virzienu: bezdarbam, vidējam vecumam un demogrāfiskajai slodzei labāka ir mazāka vērtība. Vietu var redzēt kartēs vai cilnē „Analīze”.</p>`;
  const need = !S.ter ? "Izvēlieties teritoriju." : !DSK.every(dsOk) ? "Ielādējiet tabulas 2.1–2.3." : SWK.filter(k => INDK[k].g === "ex" && !colOk(k)).length ? "Savāciet visus rādītājus 2.4–2.11 (cilne „Dati”)." : "";
  if (need) { el.innerHTML = h + `<p class="msg warn">${need}</p>`; return; }
  const sel = L ? L.a : (TMP.sw || {});
  h += `<div class="scroll"><table class="stack"><tr><th>Rādītājs</th><th>${esc(S.ter)}</th><th>Mediāna</th><th class="l">Jūsu vērtējums</th>${L ? `<th class="l">Paskaidrojums</th>` : ""}</tr>` + SWK.map(k => {
    const i = INDK[k], right = swRight(k, S.ter).c, d = swDir(k);
    return `<tr><td>${esc(i.l)} <span class="note">(${d > 0 ? "labāk – vairāk" : "labāk – mazāk"})</span></td><td><b>${fx(i.f(S.ter), i.d)}</b></td><td>${fx(median(NAMES.map(i.f)), i.d)}</td><td class="l"><div class="opts">${SWOPT.map(([c, l]) => { const chk = sel[k] === c, cls = L ? (chk ? (c === right ? "right" : "wrong") : (c === right ? "right" : "")) : ""; return `<label class="${cls}"><input type="radio" name="sw-${k}" data-sw="${k}" value="${c}"${chk ? " checked" : ""}${L ? " disabled" : ""}>${l}</label>`; }).join("")}</div></td>${L ? `<td class="l note">${esc(swExplain(k, S.ter))}</td>` : ""}</tr>`;
  }).join("") + `</table></div>`;
  if (L) { const c = { s: 0, m: 0, v: 0 }; SWK.forEach(k => c[swRight(k, S.ter).c]++); h += `<div class="fb ${L.n === SWK.length ? "ok" : "bad"}">Pareizi ${L.n} no ${SWK.length}.</div><p class="panel"><b>Kopumā:</b> ${esc(S.ter)} ir ${c.s} stiprās puses, ${c.m} rādītāji tuvu vidējam un ${c.v} vājās puses – teritorija kopumā ir ${c.s - c.v >= 3 ? "virs vidējā līmeņa" : c.v - c.s >= 3 ? "zem vidējā līmeņa" : "tuvu vidējam līmenim"}.</p>`; }
  else h += `<button class="btn small" data-locksw="1"${Object.keys(sel).length < SWK.length ? " disabled" : ""}>Apstiprināt atbildes</button>`;
  el.innerHTML = h;
}

/* ================= Analīze ================= */
function renderA() {
  const ok = gate($("a-gate"), ["ter", "data"]); $("a-body").hidden = !ok; if (!ok) return;
  const L = inds(), a1 = S.q.a1;
  $("a1").innerHTML = `<h3>A1. Rādītāju virziens ${ptLab("A1")}</h3>
    <p>2.1–2.3 pamatrādītājiem virziens jau ir „+”, ģeodatiem tas ir noteikts (attālumiem „−”: jo tuvāk, jo labāk; objektiem uz 1000 iedz. „+”). Katram savāktajam rādītājam 2.4–2.11 izvēlieties virzienu: vai lielāka vērtība nozīmē lielāku (+) vai mazāku (−) attīstības potenciālu? Par katru pareizu – 0,5 punkti. Blīvumam der abi virzieni.</p>
    ${COL.some(c => !colOk(c.k)) ? `<p class="msg warn">Rādītājiem, kas nav savākti, virziens jāizvēlas tāpat; indeksā tie parādīsies pēc savākšanas.</p>` : ""}
    <div class="scroll"><table><tr><th>Rādītājs</th><th class="l">Virziens</th></tr>${COL.map(c => { const v = a1 ? a1.a[c.k] : (TMP.a1 || {})[c.k], okv = c.dir === 0 ? [1, -1] : [c.dir]; return `<tr><td>${c.nr} ${esc(c.l)}</td><td class="l"><div class="opts">${[[1, "+"], [-1, "−"]].map(([d, l]) => { const chk = v === d, cls = a1 ? (chk ? (okv.includes(d) ? "right" : "wrong") : "") : ""; return `<label class="${cls}"><input type="radio" name="a1-${c.k}" data-a1="${c.k}" value="${d}"${chk ? " checked" : ""}${a1 ? " disabled" : ""}>${l}</label>`; }).join("")}</div></td></tr>`; }).join("")}</table></div>
    ${a1 ? `<div class="fb ${a1.n === COL.length ? "ok" : "bad"}">Pareizi ${a1.n} no ${COL.length}. Indeksā izmantoti jūsu izvēlētie virzieni.${a1.n < COL.length ? " Pareizi: bezdarbs −, nodarbinātība +, IKP +, uzņēmumi +, jaunie dzīvokļi +, vidējais vecums −, demogrāfiskā slodze −, blīvums + vai −." : ""}</div>` : `<button class="btn small" data-locka1="1"${Object.keys(TMP.a1 || {}).length < COL.length ? " disabled" : ""}>Apstiprināt virzienus</button>`}`;
  const c2 = a2Check(), grp = { base: "Iedzīvotāji, darbvietas, darba samaksa (2.1–2.3)", ex: "Ekonomiskie rādītāji (2.4–2.11)", geo: "Ģeodati (3.), OpenStreetMap 2024" };
  $("a2").innerHTML = `<h3>A2. Svari ${ptLab("A2")}</h3>
    <p>Piešķiriet svarus no 0 līdz 3 tā, kā uzskatāt par pareizu savas teritorijas potenciāla novērtēšanai. Ģeodatu sākuma svars ir 0: izlemiet paši, vai šos datus iekļaut un kuriem dot svaru (⚠ – dati var būt nepilnīgi). Reitings pārrēķinās uzreiz. Punkti (4): vismaz 4 rādītājiem svars lielāks par 0, svari nav visi vienādi, un atbilde uz jautājumu sakrīt ar svariem.</p>
    <div class="grid2"><div>${["base", "ex", "geo"].map(g => { const LL = L.filter(i => i.g === g); return `<div class="wgh">${grp[g]}</div>` + (LL.length ? LL.map(i => `<div class="wt"><span>${esc(i.l)}${i.warn ? " ⚠" : ""} <span class="note">(${dirOf(i) > 0 ? "+" : "−"})</span></span><input type="range" min="0" max="3" step="1" value="${S.w[i.k]}" id="w-${i.k}" data-w="${i.k}" aria-label="Svars: ${esc(i.l)}"><output id="wo-${i.k}">${S.w[i.k]}</output></div>`).join("") : `<p class="note">Vēl nav savākts neviens rādītājs.</p>`); }).join("")}
      <div class="row"><div><label for="a2-sel">Kurš rādītājs jūsu indeksā ir svarīgākais?</label><select class="in" id="a2-sel" data-a2="1"><option value="">— izvēlieties —</option>${L.map(i => `<option value="${i.k}"${S.a2 === i.k ? " selected" : ""}>${esc(i.l)}</option>`).join("")}</select></div></div>
      <div id="a2-st" class="msg"></div></div>
      <div><div class="panel" style="position:sticky;top:8px"><b id="a-head"></b><p class="note" id="a-sub" style="margin:2px 0 8px"></p><div class="fig" id="rank-fig"></div></div></div></div>`;
  updA2();
  const R = compute(L, null, "mm"), Rz = compute(L, null, "z"), me = rankOf(R, S.ter), mz = rankOf(Rz, S.ter);
  const cand = [Rz.ok[0].n, Rz.ok[1].n, Rz.ok[2].n, R.ok[0].n !== Rz.ok[0].n ? R.ok[0].n : Rz.ok[3].n];
  const a3opts = S.q.a3b ? S.q.a3b.x : shuffle([...new Set(cand)].slice(0, 4), "a3b" + cand.join());
  $("a3").innerHTML = `<h3>A3. Divas normalizācijas metodes ${ptLab("A3")}</h3>
    <p><b>Standartizācija</b> pārveido rādītāja vērtības tā, lai to vidējā vērtība būtu 0, bet standartnovirze – 1. Tad katra vērtība rāda, par cik standartnovirzēm tā atšķiras no vidējās: <span class="formula">z = (x − <span style="text-decoration:overline">x</span>) / s</span>, kur <span style="text-decoration:overline">x</span> – vidējā vērtība, s – standartnovirze; tādu pieeju izmantoja Latvijas teritorijas attīstības indeksa aprēķinā. Pārslēdziet metodi un salīdziniet reitingus.</p>
    <div class="opts" style="margin:8px 0">${[["mm", "Min–max"], ["z", "Standartizācija"]].map(([m, l]) => `<label><input type="radio" name="meth" data-meth="${m}"${S.meth === m ? " checked" : ""}>${l}</label>`).join("")}</div>
    <p class="note" id="a3-info">${esc(S.ter)}: min–max – ${me}. vieta; standartizācija – ${mz}. vieta.</p>
    ${qBlock("a3a", "1. Vai jūsu teritorijas vieta reitingā mainās, pārslēdzot metodi? (1 punkts)", ["Jā", "Nē"], a => { const ch = rankOf(compute(inds(), null, "mm"), S.ter) !== rankOf(compute(inds(), null, "z"), S.ter) ? "Jā" : "Nē"; return { ok: a === ch, r: ch, rl: ch }; })}
    ${qBlock("a3b", "2. Kura teritorija ir pirmajā vietā ar standartizācijas metodi? (2 punkti)", a3opts, a => { const top = compute(inds(), null, "z").ok[0].n; return { ok: a === top, r: top, rl: top, x: a3opts }; })}`;
  const a4opts = S.q.a4 ? S.q.a4.x : L.filter(i => S.w[i.k] > 0).map(i => ({ v: i.k, l: i.l }));
  $("a4").innerHTML = `<h3>A4. Jutīguma pārbaude ${ptLab("A4")}</h3>
    <p>Tabula rāda, kāda būtu jūsu teritorijas vieta (min–max), ja vienu rādītāju izslēgtu (svars 0), bet pārējiem atstātu jūsu svarus. Tā redzams, uz kuriem rādītājiem jūsu teritorijas vērtējums „balstās”.</p>
    <div class="scroll"><table id="a4-tab"></table></div>
    ${qBlock("a4", "Atzīmējiet vienu no rādītājiem, kura izslēgšana visvairāk maina jūsu teritorijas vietu (ja tādi ir vairāki ar vienādu izmaiņu, der jebkurš).", a4opts, a => { const Lx = inds(), base = rankOf(compute(Lx, null, "mm"), S.ter); const s = Lx.filter(i => S.w[i.k] > 0).map(i => ({ k: i.k, l: i.l, d: Math.abs(base - rankOf(compute(Lx, { [i.k]: 0 }, "mm"), S.ter)) })); const mx = Math.max(...s.map(x => x.d)), best = s.filter(x => x.d === mx); return { ok: best.some(x => x.k === a), r: best[0].k, rs: best.map(x => x.k), rl: best.map(x => x.l).join(" / "), ex: `Lielākā izmaiņa: ${mx} ${mx === 1 ? "vieta" : "vietas"}; ${best.length > 1 ? "to dod rādītāji: " : "to dod "}${best.map(x => "„" + x.l + "”").join(", ")}.`, x: a4opts }; })}`;
  updA4();
}
function updA2() {
  const L = inds(), z = S.meth === "z", R = compute(L, null, S.meth), me = R.ok.find(r => r.n === S.ter);
  L.forEach(i => { const o = $("wo-" + i.k); if (o) o.textContent = S.w[i.k]; });
  const c = a2Check(), st = $("a2-st");
  if (st) { st.className = "msg " + (c.ok ? "ok" : "warn"); st.textContent = c.ok ? "✓ Nosacījumi izpildīti." : [c.pos < 4 ? `Rādītāji ar svaru > 0: ${c.pos} (vajag vismaz 4).` : "", !c.distinct ? "Visi svari ir vienādi." : "", !S.a2 ? "Atbildiet uz jautājumu." : !c.ansOk ? "Atbilde nesakrīt ar lielāko svaru." : ""].filter(Boolean).join(" "); }
  if ($("a-head")) { $("a-head").textContent = me ? `${S.ter}: ${me.rk}. vieta no ${R.ok.length} (${z ? "standartizācija" : "min–max"})` : ""; $("a-sub").textContent = me ? `Indekss: ${z ? sg(me.ix, 2) + " (0 = vidējais)" : fx(me.ix) + " no 100"}; ${THIRDS[third(me.rk)]}.` : ""; }
  const fig = $("rank-fig"); if (fig) { const W = Math.min(fig.clientWidth || 520, 640), H = R.ok.length * 17 + 8; drawRank(setupCanvas(fig, W, H), W, H, R.ok.map(r => ({ n: r.n, rk: r.rk, v: r.ix })), S.ter, { z }); }
  const ai = $("a3-info"); if (ai) { ai.textContent = `${S.ter}: min–max – ${rankOf(compute(L, null, "mm"), S.ter)}. vieta; standartizācija – ${rankOf(compute(L, null, "z"), S.ter)}. vieta.`; }
  updA4();
}
function updA4() {
  const tb = $("a4-tab"); if (!tb) return;
  const L = inds(), me = rankOf(compute(L, null, "mm"), S.ter);
  tb.innerHTML = `<tr><th>Izslēgtais rādītājs</th><th>Vieta</th><th>Izmaiņa</th></tr><tr><td><i>Neviens (jūsu svari)</i></td><td>${me}</td><td></td></tr>` + L.filter(i => S.w[i.k] > 0).map(i => { const r = rankOf(compute(L, { [i.k]: 0 }, "mm"), S.ter), d = me - r; return `<tr><td>${esc(i.l)}</td><td>${r}</td><td>${d > 0 ? "↑ " + d : d < 0 ? "↓ " + -d : "0"}</td></tr>`; }).join("");
}

/* ================= Prognoze ================= */
function renderB() {
  const ok = gate($("b-gate"), ["ter", "data"]); $("b-body").hidden = !ok; if (!ok) return;
  const X = scen(), t = X.t, h = X.h, P = PAL();
  const mxY = h.reduce((a, r) => r.mi > a.mi ? r : a, h[0]).y, others = shuffle(h.map(r => r.y).filter(y => y !== mxY), "b1y").slice(0, 3);
  const b1opts = S.q.b1a ? S.q.b1a.x : [mxY, ...others].sort().map(String);
  $("b1").innerHTML = `<h3>B1. Pagātnes tendences ${ptLab("B1")}</h3>
    <p class="th"><b>Teorija.</b> Iedzīvotāju skaits mainās divu iemeslu dēļ: <b>dabiskā kustība</b> (dzimušie mīnus mirušie) un <b>migrācija</b> (iebraukušie mīnus izbraukušie). Latvijā dabiskais pieaugums ir negatīvs gandrīz visur, tāpēc teritorija var augt tikai tad, ja migrācija ir pozitīva un pietiekami liela. Salīdzināšanai izmanto likmes uz 1000 iedzīvotājiem (‰). Scenāriju veidošanā pagātnes likmes kalpo kā orientieris: tās rāda, kas ir reāli iespējams.</p>
    <div class="grid2"><div class="fig" id="b1-fig"></div><div class="scroll"><table><tr><th>Gads</th><th>Iedz. gada sākumā</th><th>Dab. pieaug., ‰</th><th>Migr. saldo, ‰</th></tr>${h.map(r => `<tr><td>${r.y}</td><td>${f0(r.p)}</td><td>${sg(r.nat)}</td><td>${sg(r.mig)}</td></tr>`).join("")}<tr><td>2026</td><td>${f0(t.p[10])}</td><td></td><td></td></tr></table></div></div>
    ${qBlock("b1a", "1. Kurā gadā jūsu teritorijā bija visaugstākais migrācijas saldo?", b1opts, a => ({ ok: +a === mxY, r: String(mxY), rl: String(mxY), x: b1opts }))}
    ${qBlock("b1b", "2. Vai 2021–2025 dabiskais pieaugums jūsu teritorijā bija negatīvs visus piecus gadus?", ["Jā", "Nē"], a => { const v = h.filter(r => r.y >= 2021).every(r => r.na < 0) ? "Jā" : "Nē"; return { ok: a === v, r: v, rl: v }; })}`;
  const f1 = $("b1-fig"), W1 = Math.min(f1.clientWidth || 520, 640);
  drawLines(setupCanvas(f1, W1, 260), W1, 260, { x0: 2016, x1: 2026, series: [{ pts: t.p.map((p, i) => [2016 + i, p]), c: P.co, marks: 1 }], title: "Iedzīvotāju skaits gada sākumā" });
  const fs = k => `<select class="in" id="${k}" data-f="${k}"><option value="">— izvēlieties —</option>${FACT.map(f => `<option value="${f.k}"${S[k] === f.k ? " selected" : ""}>${esc(f.n)}</option>`).join("")}</select>`;
  $("b2").innerHTML = `<h3>B2. Divi nenoteiktības faktori ${ptLab("B2")}</h3>
    <p class="th"><b>Teorija.</b> Matricas asis ir divi faktori, kas stipri ietekmēs iedzīvotāju skaitu, bet kuru attīstība nav zināma. Labi izvēlēti faktori ir <b>svarīgi</b> (tie tiešām maina iedzīvotāju skaitu), <b>nenoteikti</b> (var notikt gan labvēlīgi, gan nelabvēlīgi) un <b>savstarpēji neatkarīgi</b>. Lietotnē ir tikai faktori, par kuriem jums ir dati – zemāk redzami jūsu teritorijas rādītāji, kas palīdz izvēlēties.</p>
    <p class="note">Atcerieties: reālajā plānošanā asis ir dzinējspēki (cēloņi), bet migrācija un dzimstība – to sekas (sk. „Kas ir scenāriju matrica 2×2” augšā).</p>
    <div class="scroll"><table class="stack"><tr><th>Faktors</th><th class="l">A – labvēlīgais pols</th><th class="l">B – nelabvēlīgais pols</th><th class="l">${esc(S.ter)}: dati</th></tr>${FACT.map(f => `<tr${f.k === S.f1 || f.k === S.f2 ? ' class="hl"' : ""}><td>${esc(f.n)}</td><td class="l">${esc(f.a)}</td><td class="l">${esc(f.b)}</td><td class="l note">${esc(f.hint(S.ter))} (${f.src})</td></tr>`).join("")}</table></div>
    <div class="row"><div><label for="f1">1. faktors</label>${fs("f1")}</div><div><label for="f2">2. faktors</label>${fs("f2")}</div></div>
    ${S.f1 && S.f1 === S.f2 ? `<p class="msg warn">Izvēlieties divus dažādus faktorus.</p>` : ""}`;
  const rs = refStats(t), { nmin, nmax, mmin, mmax } = scBounds(t);
  $("b3").innerHTML = `<h3>B3. Četri scenāriji ${ptLab("B3")}</h3>
    <p class="th"><b>Teorija.</b> Katrs kvadrants ir viena iespējamā nākotne: <b>AA</b> – abi faktori attīstās labvēlīgi, <b>BB</b> – abi nelabvēlīgi, <b>AB</b> un <b>BA</b> – jaukti. Katram kvadrantam jūs pieņemat dabiskā pieauguma un migrācijas likmi. Saprātīgas likmes balstās pagātnes datos: labvēlīgajā scenārijā – tuvu labākajiem pēdējo gadu rādītājiem, nelabvēlīgajā – tuvu sliktākajiem. Lielas novirzes no pagātnes jāpamato (piemēram, liela rūpnīca vai jauns dzīvojamais rajons). Īpaši uzmanīgi ar dabisko pieaugumu: to nosaka iedzīvotāju vecuma struktūra, kas mainās lēni, tāpēc 10 gadu laikā tas nevar strauji kļūt no stipri negatīva par pozitīvu. Lielākajā daļā Latvijas teritoriju tas ir stabili negatīvs.</p>
    <p>Orientieris – 2021–2025: dabiskais pieaugums vidēji ${sg(rs.nm)} ‰ (no ${sg(rs.nmin)} līdz ${sg(rs.nmax)}), migrācijas saldo vidēji ${sg(rs.mm)} ‰ (no ${sg(rs.mmin)} līdz ${sg(rs.mmax)}).</p>
    <p class="note">Punkti: 0,5 par katru scenāriju ar savām likmēm (ne sākuma vērtībām) un 2, ja AA dod lielāko, bet BB – mazāko iedzīvotāju skaitu 2035. gadā.</p>
    <div class="mx">${QN.map((q, i) => { const s = S.sc[i]; return `<div class="qd" style="--c:${P.sc[i]}"><div class="qh"><b>${q}</b> <span>${esc(qLabel(q))}</span></div>
      <input class="in" id="sn-${i}" data-sn="${i}" value="${esc(s.n)}" placeholder="Nosaukums (nav obligāti)" aria-label="Scenārija ${q} nosaukums">
      <div class="sl"><label for="snat-${i}">Dab. pieaug.</label><input id="snat-${i}" type="range" min="${nmin}" max="${nmax}" step="0.1" value="${s.nat}" data-sv="${i}" data-k="nat"><output id="onat-${i}">${sg(s.nat)} ‰</output></div>
      <div class="sl"><label for="smig-${i}">Migr. saldo</label><input id="smig-${i}" type="range" min="${mmin}" max="${mmax}" step="0.1" value="${s.mig}" data-sv="${i}" data-k="mig"><output id="omig-${i}">${sg(s.mig)} ‰</output></div>
      <div class="note" id="sres-${i}"></div></div>`; }).join("")}</div>
    <div class="fig" id="b3-fig" style="margin-top:12px"></div><div class="legend" id="b3-leg"></div><div id="b3-st" class="msg"></div>`;
  updB3();
  $("b4").innerHTML = `<h3>B4. Pārbaudiet metodi uz pagātnes datiem ${ptLab("B4")}</h3>
    <p class="th"><b>Teorija.</b> Pirms metodi izmanto nākotnei, to pārbauda uz pagātnes (angliski <i>backtesting</i>): iedomājamies, ka esam 2021. gada sākumā, aprēķinām 2026. gada iedzīvotāju skaitu tikai ar tā laika datiem un salīdzinām ar faktisko. Kļūda rāda, cik lielu neprecizitāti varam sagaidīt. Vienkārša formula neparedz pēkšņus notikumus (piemēram, pandēmiju), tāpēc scenāriju rezultātus vienmēr interpretē kā aptuvenus.</p>
    <div class="grid2"><div class="fig" id="b4-fig"></div><div class="scroll"><table><tr><th>Variants</th><th>Likme, ‰</th><th>2026 aprēķināts</th><th>Kļūda</th></tr>
      <tr><td>Vidējā likme 2016–2020</td><td>${sg(X.rm * 1000)}</td><td>${f0(X.btm[5][1])}</td><td>${sg(X.errM)} %</td></tr>
      <tr><td>2020. gada likme</td><td>${sg(X.r20 * 1000)}</td><td>${f0(X.bt20[5][1])}</td><td>${sg(X.err20)} %</td></tr>
      <tr><td>Faktiski 2026</td><td></td><td>${f0(X.act)}</td><td></td></tr></table></div></div>
    ${qBlock("b4a", "1. Kuram variantam kļūda bija mazāka?", ["Vidējā likme 2016–2020", "2020. gada likme"], a => { const v = Math.abs(X.errM) <= Math.abs(X.err20) ? "Vidējā likme 2016–2020" : "2020. gada likme"; return { ok: a === v, r: v, rl: v }; })}
    ${qBlock("b4b", "2. Vai aprēķins ar vidējo likmi faktisko iedzīvotāju skaitu pārvērtēja vai nenovērtēja?", ["Pārvērtēja (aprēķināts vairāk)", "Nenovērtēja (aprēķināts mazāk)"], a => { const v = X.btm[5][1] > X.act ? "Pārvērtēja (aprēķināts vairāk)" : "Nenovērtēja (aprēķināts mazāk)"; return { ok: a === v, r: v, rl: v }; })}`;
  const f4 = $("b4-fig"), W4 = Math.min(f4.clientWidth || 520, 640);
  drawLines(setupCanvas(f4, W4, 260), W4, 260, { x0: 2016, x1: 2026, title: "Aprēķins no 2021. gada un faktiskais", series: [{ pts: t.p.map((p, i) => [2016 + i, p]), c: P.ink, w: 2, marks: 1 }, { pts: X.btm, c: P.sc[1], dash: 1, end: "vidējā" }, { pts: X.bt20, c: P.sc[2], dash: 1, end: "2020" }] });
  const lk = S.likely === "" || S.likely == null ? null : +S.likely;
  const lkSel = id => `<select class="in" id="${id}" data-likely="1"><option value="">— izvēlieties —</option>${QN.map((q, i) => `<option value="${i}"${lk === i ? " selected" : ""}>${q}: ${esc(scName(i) !== q ? scName(i) : qLabel(q))}</option>`).join("")}</select>`;
  const b5need = lk != null ? -X.sc[lk].r * X.P0 : 0, b5R = Math.max(200, Math.ceil(Math.abs(b5need) * 2.5 / 100) * 100);
  const b5val = S.q.b5 ? S.q.b5.a : S.b5x, sw = c => `<i style="display:inline-block;width:22px;height:0;border-top:3px ${c[1]} ${c[0]};vertical-align:middle;margin-right:6px"></i>`;
  $("b5").innerHTML = `<h3>B5. Rīcībpolitikas mērķis ${ptLab("B5")}</h3>
    <p class="th"><b>Teorija.</b> <b>Rīcībpolitikas mērķis</b> ir rezultāts, ko pašvaldība vēlas sasniegt, piemēram: „2035. gadā iedzīvotāju skaits nav mazāks kā 2026. gadā”. Scenārijs rāda, kas notiks, ja nekas netiks darīts. Mērķis jautā pretējo: <b>cik daudz jāmaina</b>, lai rezultāts būtu cits? Šajā uzdevumā pieņemam, ka pašvaldība ar pasākumiem (mājokļi, darbvietas, atbalsts ģimenēm) katru gadu papildus piesaista <b>X</b> iedzīvotāju – iebraucējus vai papildu dzimušos. Iegūto X salīdziniet ar pagātnes migrācijas saldo: ja vajag daudz vairāk, nekā teritorija jebkad ir piesaistījusi, mērķis nav reāls.</p>
    <p><b>Kā lasīt grafiku:</b></p>
    <ul style="margin:0 0 8px 0;padding-left:20px">
      <li>${sw([PAL().sc[lk == null ? 0 : lk], "solid"])}<b>Krāsainā līnija</b> – izvēlētais scenārijs bez rīcības (kā B3).</li>
      <li>${sw([PAL().pol, "dashed"])}<b>Raustītā līnija</b> – tas pats scenārijs, ja katru gadu papildus piesaista X iedzīvotāju.</li>
      <li>${sw([PAL().mut, "dotted"])}<b>Pelēkā horizontālā līnija</b> – 2026. gada iedzīvotāju skaits (${f0(X.P0)}), t. i., mērķa līmenis.</li>
    </ul>
    <p><b>Uzdevums.</b> 1) Izvēlieties scenāriju, kuru uzskatāt par visticamāko. 2) Mainiet X (ar slīdni vai ierakstot skaitli), līdz <b>raustītā līnija sakrīt ar pelēko horizontālo līniju</b> – tad iedzīvotāju skaits 2035. gadā ir tāds pats kā 2026. gadā. Zem grafika uzreiz redzams, cik iedzīvotāju būtu 2035. gadā un cik tālu tas ir no mērķa. 3) Apstipriniet skaitli (1,5 punkti, pieļaujamā kļūda ±5 %).</p>
    <div class="row"><div><label for="likely">Visticamākais scenārijs</label>${lkSel("likely")}</div>
    <div><label for="b5x">X – papildu iedzīvotāji gadā</label><input class="in" id="b5x" data-b5x="1" inputmode="numeric" value="${esc(b5val)}"${S.q.b5 || lk == null ? " disabled" : ""}></div></div>
    ${lk != null && !S.q.b5 ? `<div class="sl" style="margin:6px 0 4px"><label for="b5r">X</label><input id="b5r" type="range" min="${-b5R}" max="${b5R}" step="1" value="${num(parseFloat(b5val)) ? parseFloat(b5val) : 0}" data-b5r="1" aria-label="X – papildu iedzīvotāji gadā"><output id="b5o">${esc(b5val || "0")}</output></div>` : ""}
    <div class="fig" id="b5-fig"></div><div class="legend" id="b5-leg"></div>
    <div id="b5-res" class="msg"></div>
    ${lk != null ? `<details class="inst" data-inst="b5tip"${S.open.b5tip ? " open" : ""}><summary>Padoms: kā to aprēķināt</summary><p style="margin:4px 0 12px">Scenārijā ${esc(QN[lk])} gada likme ir r = (dabiskais pieaugums + migrācija) / 1000 = (${sg(S.sc[lk].nat)} ${S.sc[lk].mig < 0 ? "−" : "+"} ${fx(Math.abs(S.sc[lk].mig))}) / 1000 = ${sg(X.sc[lk].r * 1000, 1)} ‰. Tātad bez rīcības pirmajā gadā iedzīvotāju skaits mainās par r · P<sub>2026</sub> = ${sg(X.sc[lk].r * 1000, 1)} / 1000 · ${f0(X.P0)} ≈ ${sg(X.sc[lk].r * X.P0, 0)} cilvēku. Lai skaits nemainītos, tieši tik daudz katru gadu jākompensē: <b style="white-space:nowrap">X = −r · P<sub>2026</sub></b>, kur X – papildu iedzīvotāji gadā, r – scenārija gada likme, P<sub>2026</sub> – iedzīvotāju skaits 2026. gada sākumā. Ja scenārijs paredz pieaugumu, X būs negatīvs.</p></details>` : ""}
    ${S.q.b5 ? `<div class="fb ${S.q.b5.ok ? "ok" : "bad"}">${S.q.b5.ok ? "Pareizi." : "Nepareizi. Pareizā atbilde: ap " + esc(S.q.b5.rl) + " iedzīvotāju gadā."}</div>` : `<button class="btn small" data-lockb5="1"${lk == null || S.b5x === "" ? " disabled" : ""}>Apstiprināt skaitli</button>`}
    <div class="row"><div><label for="mer">Kurš pasākums to varētu panākt? (0,5 punkti, nepareizas atbildes nav)</label><select class="in" id="mer" data-mer="1"><option value="">— izvēlieties —</option>${MEAS.map(m => `<option${S.mer === m ? " selected" : ""}>${esc(m)}</option>`).join("")}</select></div></div>`;
  updB5();
  $("b6").innerHTML = `<h3>B6. Secinājums par scenārijiem ${ptLab("B6")}</h3>
    <p class="th"><b>Teorija.</b> Scenāriju vērtība ir diapazonā: starp labāko (AA) un sliktāko (BB) iespējamo nākotni. Plānošanā pašvaldība gatavojas arī nelabvēlīgajam variantam – piemēram, plāno skolu un pakalpojumu tīklu tā, lai tas darbotos arī tad, ja iedzīvotāju būs mazāk.</p>
    ${qBlock("b6", "1. Par cik procentiem mainās iedzīvotāju skaits jūsu BB scenārijā līdz 2035. gadam?", B6BINS.map((l, i) => ({ v: String(i), l })), a => { const p = scen().sc[3].pct, b = String(binOf(p)); return { ok: a === b, r: b, rl: B6BINS[+b] + ` (${sg(p)} %)` }; }, { hint: "Atbilde tiek pārbaudīta pēc jūsu pašreizējām BB likmēm." })}
    <div class="row"><div><label for="likely2">2. Kurš no četriem scenārijiem, jūsuprāt, ir visticamākais? (1 punkts, nepareizas atbildes nav)</label>${lkSel("likely2")}</div></div>
    <p class="note">Šī ir tā pati izvēle kā B5.</p>`;
}
function updB3() {
  if (!S.ter) return;
  const X = scen(), P = PAL();
  const rsW = refStats(X.t);
  X.sc.forEach((s, i) => { const e = $("sres-" + i); if (e) e.innerHTML = `2035: ${f0(s.p35)} (${sg(s.pct)} %)` + (S.sc[i].nat > rsW.nmax + 3 ? `<br><span style="color:var(--warn,#8a5a00)">⚠ Dabiskais pieaugums ir krietni virs 2021–2025 maksimuma (${sg(rsW.nmax)} ‰) – vecuma struktūras dēļ to grūti sasniegt.</span>` : ""); const a = $("onat-" + i), b = $("omig-" + i); if (a) a.textContent = sg(S.sc[i].nat) + " ‰"; if (b) b.textContent = sg(S.sc[i].mig) + " ‰"; });
  const fig = $("b3-fig");
  if (fig) {
    const W = Math.min(fig.clientWidth || 900, 1000), H = 320;
    drawLines(setupCanvas(fig, W, H), W, H, { x0: 2016, x1: 2035, title: "Iedzīvotāju skaits: pagātne un četri scenāriji", series: [{ pts: X.t.p.map((p, i) => [2016 + i, p]), c: P.ink, w: 2, marks: 1 }].concat(X.sc.map((s, i) => ({ pts: s.pts, c: P.sc[i], w: 2.4, end: s.q }))) });
    $("b3-leg").innerHTML = `<span><i style="background:${P.ink}"></i>Faktiski</span>` + X.sc.map((s, i) => `<span><i style="background:${P.sc[i]}"></i>${esc(s.q)}${scName(i) !== s.q ? ": " + esc(scName(i)) : ""}</span>`).join("");
  }
  const st = b3Status(), el = $("b3-st");
  if (el) { el.className = "msg " + (st.set === 4 && st.logic ? "ok" : "warn"); el.textContent = `Savas likmes: ${st.set} no 4. ` + (st.logic ? "✓ AA – lielākais, BB – mazākais 2035. gadā." : "AA vēl nav lielākais vai BB nav mazākais 2035. gadā."); }
}
function updB5() {
  const fig = $("b5-fig"); if (!fig) return;
  const lk = S.likely === "" || S.likely == null ? null : +S.likely; if (lk == null) { fig.innerHTML = `<p class="note">Izvēlieties scenāriju, lai redzētu grafiku.</p>`; $("b5-leg").innerHTML = ""; return; }
  if (!fig.querySelector("canvas")) fig.innerHTML = "";
  const X = scen(), P = PAL(), s = X.sc[lk], x = parseFloat(String(S.q.b5 ? S.q.b5.a : S.b5x).replace(",", ".")) || 0;
  const pol = X.proj(s.r + x / X.P0), W = Math.min(fig.clientWidth || 900, 1000), H = 280;
  drawLines(setupCanvas(fig, W, H), W, H, { x0: 2026, x1: 2035, title: "Scenārijs un rīcībpolitikas mērķis", series: [{ pts: s.pts, c: P.sc[lk], w: 2.4, end: s.q }, { pts: pol, c: P.pol, w: 2.4, dash: 1, end: "ar mērķi" }], hlines: [{ y: X.P0, c: P.mut }] });
  $("b5-leg").innerHTML = `<span><i style="background:${P.sc[lk]}"></i>${esc(s.q)}</span><span><i style="background:${P.pol}"></i>${esc(s.q)} + ${f0(x)} iedz. gadā: 2035. gadā ${f0(pol[9][1])}</span><span>- - - 2026. gada līmenis ${f0(X.P0)}</span>`;
  const res = $("b5-res");
  if (res) {
    const need = -s.r * X.P0, tol = Math.max(0.05 * Math.abs(need), 2), d35 = pol[9][1] - X.P0, hit = Math.abs(x - need) <= tol;
    res.className = "msg " + (hit ? "ok" : "warn");
    res.innerHTML = `Bez rīcības (${esc(s.q)}) 2035. gadā: <b>${f0(s.p35)}</b> iedz. (${sg(s.p35 - X.P0, 0)} pret 2026). Ar X = <b>${f0(x)}</b> gadā 2035. gadā: <b>${f0(pol[9][1])}</b> iedz.; starpība no mērķa (${f0(X.P0)}): <b>${sg(d35, 0)}</b>. ` + (hit ? "✓ Raustītā līnija sakrīt ar pelēko – varat apstiprināt." : d35 < 0 ? "Raustītā līnija ir zem mērķa – palieliniet X." : "Raustītā līnija ir virs mērķa – samaziniet X.");
  }
}
function lockB5() {
  const lk = S.likely === "" || S.likely == null ? null : +S.likely; if (lk == null || S.b5x === "") return;
  const X = scen(), need = -X.sc[lk].r * X.P0, x = parseFloat(String(S.b5x).replace(",", "."));
  S.q.b5 = { a: S.b5x, ok: num(x) && Math.abs(x - need) <= Math.max(0.05 * Math.abs(need), 2), r: need, rl: f0(need), sc: lk, at: nowStr() }; save(); renderAll();
}

/* ================= kopējais ================= */
function renderTop() {
  const tot = TOTAL(); $("sc-top").textContent = fp(tot);
  const sel = $("ter"); if (!sel.options.length) sel.innerHTML = `<option value="">— izvēlieties —</option>` + NAMES.map(n => `<option>${esc(n)}</option>`).join("");
  sel.value = S.ter || "";
  $("who").value = S.who || ""; $("who2").value = S.who || "";
  $("prog").innerHTML = `<tr><th>Uzdevums</th><th>Punkti</th></tr>` + PTS().map(r => `<tr><td>${esc(r.l)}</td><td>${r.fb ? "–" : fp(r.got) + " / " + fp(r.max)}</td></tr>`).join("") + `<tr><td><b>Kopā</b></td><td><b>${fp(tot)} / 100</b></td></tr>`;
  $("pt-1").textContent = S.ter ? "✓ " + S.ter : "";
}
const VIEWS = ["sakums", "dati", "geo", "kartes", "a", "b", "r"];
function show(v) {
  if (!VIEWS.includes(v)) v = "sakums"; S.tab = v; save();
  VIEWS.forEach(x => { $("v-" + x).hidden = x !== v; });
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.v === v));
  renderView(v);
}
function renderView(v) {
  if (v === "dati") renderDati();
  if (v === "geo") renderGeo();
  if (v === "kartes") renderKartes();
  if (v === "a") renderA();
  if (v === "b") renderB();
  if (v === "r" && typeof renderR === "function") renderR();
}
function renderAll() { withFocus(() => { renderTop(); renderView(S.tab); }); }

/* ================= notikumi ================= */
const DEP = ["sw", "g1", "g2", "a3a", "a3b", "a4", "b1a", "b1b", "b4a", "b4b", "b5", "b6"];
let pendingTer = null;
function setTer(n) { S.ter = n; S.sc = null; S.scI = null; S.likely = ""; S.b5x = ""; DEP.forEach(k => delete S.q[k]); delete TMP.sw; ensureSc(); save(); renderAll(); }
$("ter").addEventListener("change", e => {
  const n = e.target.value; if (n === S.ter) return;
  const has = DEP.some(k => S.q[k]) || (S.sc && S.scI && S.sc.some((s, i) => s.nat !== S.scI[i].nat || s.mig !== S.scI[i].mig));
  if (S.ter && has) { pendingTer = n; $("chg-t").textContent = `Mainot teritoriju uz „${n}”, tiks dzēstas atbildes, kas attiecas uz teritoriju (ģeodatu 1. un 2. jautājums, 4.4, A3–A4, Prognoze).`; $("chg").hidden = false; e.target.value = S.ter; return; }
  setTer(n);
});
$("chg-y").addEventListener("click", () => { $("chg").hidden = true; if (pendingTer) setTer(pendingTer); pendingTer = null; });
$("chg-n").addEventListener("click", () => { $("chg").hidden = true; pendingTer = null; });
$("tabs").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) { show(b.dataset.v); window.scrollTo(0, 0); } });
["who", "who2"].forEach(id => $(id).addEventListener("input", e => { S.who = e.target.value; save(); const o = id === "who" ? "who2" : "who"; $(o).value = S.who; }));
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.inst) { S.open[d.dataset.inst] = d.open; save(); } }, true);
document.addEventListener("change", e => {
  const t = e.target, d = t.dataset;
  if (d.file) { onFile(d.file, t.files[0]); t.value = ""; return; }
  if (d.q) { TMP[d.q] = t.value; const b = document.querySelector(`[data-lock="${d.q}"]`); if (b) b.disabled = false; return; }
  if (d.sw) { TMP.sw = TMP.sw || {}; TMP.sw[d.sw] = t.value; renderSW(); return; }
  if (d.a1) { TMP.a1 = TMP.a1 || {}; TMP.a1[d.a1] = +t.value; S.dir[d.a1] = +t.value; save(); renderAll(); return; }
  if (d.hmm || d.hmy) {
    const k = d.hmm || d.hmy, task = HM.find(x => x.k === k); S.hm[k] = S.hm[k] || {};
    if (d.hmm) { S.hm[k].m = t.value; const ms = measures().find(x => x.id === t.value); S.hm[k].y = ms && ms.yrs.length === 1 ? ms.yrs[0] : (ms && ms.yrs.includes(S.hm[k].y) ? S.hm[k].y : ""); } else S.hm[k].y = t.value;
    if (S.hm[k].m === task.m && S.hm[k].y === task.y) S.hm[k].drawn = true;
    save(); renderAll(); return;
  }
  if (d.dmo || d.dmu) { const k = d.dmo || d.dmu; S.dm[k] = S.dm[k] || {}; if (d.dmo) S.dm[k].o = t.value; else S.dm[k].u = t.value; save(); renderAll(); return; }
  if (d.w) { S.w[d.w] = +t.value; save(); renderAll(); return; }
  if (d.meth) { S.meth = d.meth; save(); updA2(); return; }
  if (d.a2) { S.a2 = t.value; save(); renderAll(); return; }
  if (d.f) { S[d.f] = t.value; save(); renderAll(); return; }
  if (d.sv != null) { save(); renderAll(); return; }
  if (d.likely) { S.likely = t.value; save(); renderAll(); return; }
  if (d.mer) { S.mer = t.value; save(); renderAll(); return; }
});
document.addEventListener("input", e => {
  const t = e.target, d = t.dataset;
  if (d.link) { const k = d.link; TMP["ln-" + k] = t.value.trim(); if (S.up[k]) { S.up[k].link = t.value.trim(); save(); } return; }
  if (d.w) { S.w[d.w] = +t.value; const o = $("wo-" + d.w); if (o) o.textContent = t.value; save(); updA2(); renderTop(); return; }
  if (d.sv != null) { S.sc[+d.sv][d.k] = +t.value; save(); updB3(); renderTop(); return; }
  if (d.sn != null) { S.sc[+d.sn].n = t.value; save(); updB3(); return; }
  if (d.b5r) { S.b5x = t.value; const i = $("b5x"); if (i) i.value = t.value; const o = $("b5o"); if (o) o.textContent = t.value; save(); updB5(); const b = document.querySelector("[data-lockb5]"); if (b) b.disabled = S.likely === ""; return; }
  if (d.b5x) { S.b5x = t.value.trim(); const r = $("b5r"), v = parseFloat(S.b5x.replace(",", ".")); if (r && num(v)) r.value = v; const o = $("b5o"); if (o) o.textContent = S.b5x; save(); updB5(); const b = document.querySelector("[data-lockb5]"); if (b) b.disabled = S.likely === "" || S.b5x === ""; return; }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.next) { show(d.next); window.scrollTo(0, 0); return; }
  if (d.lock) return lockQ(d.lock);
  if (d.locksw) { const a = TMP.sw || {}; if (Object.keys(a).length < SWK.length) return; const n = SWK.filter(k => a[k] === swRight(k, S.ter).c).length; S.q.sw = { a: Object.assign({}, a), n, at: nowStr() }; save(); renderAll(); return; }
  if (d.locka1) { const a = TMP.a1 || {}; let n = 0; COL.forEach(c => { if (c.dir === 0 ? a[c.k] != null : a[c.k] === c.dir) n++; }); S.q.a1 = { a: Object.assign({}, a), n, at: nowStr() }; save(); renderAll(); return; }
  if (d.lockb5) return lockB5();
  if (d.col) return collect(d.col);
  if (d.colall) { COL.forEach(c => { if (!colOk(c.k)) S.col[c.k] = nowStr(); }); save(); renderAll(); return; }
  if (d.fb) { if (d.sure) fallback(d.fb); else { TMP["fb-" + d.fb] = 1; renderAll(); } return; }
  if (d.fbx) { delete TMP["fb-" + d.fbx]; renderAll(); return; }
});
let rsz = 0, rsW = 0; const ro = new ResizeObserver(en => { const w = Math.round(en[0].contentRect.width); if (w === rsW) return; const first = !rsW; rsW = w; if (first) return; clearTimeout(rsz); rsz = setTimeout(() => renderView(S.tab), 150); }); ro.observe(document.querySelector("main"));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => renderView(S.tab));

/* ================= stāvokļa pārbaude (bojāts vai svešs saglabātais darbs) ================= */
function sanitizeState(x) {
  const d = DEF(), o = Object.assign(d, x && typeof x === "object" ? x : {});
  const str = v => typeof v === "string" ? v.slice(0, 300) : "", obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const inSet = (v, arr, def) => arr.includes(v) ? v : def;
  o.seed = Number.isFinite(o.seed) ? o.seed : d.seed;
  o.who = str(o.who); o.ter = inSet(o.ter, NAMES, ""); o.tab = inSet(o.tab, ["sakums", "dati", "geo", "kartes", "a", "b", "r"], "sakums");
  o.meth = inSet(o.meth, ["mm", "z"], "mm"); o.f1 = inSet(o.f1, FACT.map(f => f.k), ""); o.f2 = inSet(o.f2, FACT.map(f => f.k), "");
  o.gdMap = inSet(o.gdMap, DIST.map(x => x.k), "d_veik"); o.a2 = inSet(o.a2, IND.map(i => i.k), ""); o.mer = inSet(o.mer, MEAS, "");
  o.likely = inSet(String(o.likely), ["0", "1", "2", "3"], ""); o.b5x = str(o.b5x).slice(0, 20); o.agree = !!o.agree; o.pdf = !!o.pdf;
  ["up", "col", "hm", "dm", "q", "dir", "w", "open"].forEach(k => { o[k] = obj(o[k]); });
  Object.keys(o.up).forEach(k => {
    const u = o.up[k];
    if (!DSK.includes(k) || !u || typeof u !== "object" || !["ok", "fb"].includes(u.status) || !u.vals || typeof u.vals !== "object" || Array.isArray(u.vals)) return delete o.up[k];
    const vals = {};
    NAMES.forEach(n => { const t = u.vals[n]; if (!t || typeof t !== "object") return; vals[n] = {}; Object.keys(t).filter(y => /^\d{4}$/.test(y)).forEach(y => { const r = t[y]; if (!r || typeof r !== "object") return; vals[n][y] = {}; Object.keys(r).filter(c => /^[a-z]{1,4}$/.test(c)).forEach(c => { vals[n][y][c] = Number.isFinite(r[c]) ? r[c] : null; }); }); });
    if (!Object.keys(vals).length) return delete o.up[k];
    ["file", "at", "link"].forEach(f => { u[f] = str(u[f]); });
    u.nrows = Number.isFinite(u.nrows) ? u.nrows : 0;
    u.head = Array.isArray(u.head) ? u.head.slice(0, 20).map(str) : [];
    u.prev = Array.isArray(u.prev) ? u.prev.slice(0, 10).filter(Array.isArray).map(r => r.slice(0, 20).map(v => typeof v === "number" ? String(v) : str(v))) : [];
    u.warns = Array.isArray(u.warns) ? u.warns.slice(0, 10).map(str) : [];
    u.raw = Array.isArray(u.raw) ? u.raw.slice(0, 400).filter(Array.isArray).map(r => r.slice(0, 20).map(v => typeof v === "number" && Number.isFinite(v) ? v : str(v))) : [];
    u.title = str(u.title);
    u.vals = vals;
  });
  Object.keys(o.col).forEach(k => { if (!COLK[k]) delete o.col[k]; else o.col[k] = str(o.col[k]) || "–"; });
  Object.keys(o.hm).forEach(k => { const h = obj(o.hm[k]); if (!HM.some(t => t.k === k)) return delete o.hm[k]; o.hm[k] = { m: typeof h.m === "string" && /^(irs|dva|rig|ex):[a-z_]+$/.test(h.m) ? h.m : "", y: str(h.y).slice(0, 12), drawn: !!h.drawn }; });
  Object.keys(o.dm).forEach(k => { const h = obj(o.dm[k]); if (!DM.some(t => t.k === k)) return delete o.dm[k]; o.dm[k] = { o: OBJ[h.o] ? h.o : "", u: UNITS[h.u] ? h.u : "" }; });
  Object.keys(o.w).forEach(k => { const v = +o.w[k]; if (!INDK[k] || !(v >= 0 && v <= 3)) delete o.w[k]; else o.w[k] = Math.round(v); });
  Object.keys(o.dir).forEach(k => { if (!COLK[k] || ![1, -1].includes(o.dir[k])) delete o.dir[k]; });
  Object.keys(o.q).forEach(k => { const q = o.q[k]; if (!q || typeof q !== "object" || ("x" in q && !Array.isArray(q.x)) || (Array.isArray(q.x) && !q.x.every(v => typeof v === "string" || (v && typeof v === "object" && typeof v.v === "string" && typeof v.l === "string")))) delete o.q[k]; });
  if (o.q.sw && (!o.q.sw.a || typeof o.q.sw.a !== "object" || !Number.isFinite(o.q.sw.n))) delete o.q.sw;
  if (o.q.a1 && (!o.q.a1.a || typeof o.q.a1.a !== "object" || !Number.isFinite(o.q.a1.n))) delete o.q.a1;
  if (o.geo && !(typeof o.geo === "object" && ["ok", "fb"].includes(o.geo.status))) o.geo = null;
  if (!Array.isArray(o.sc) || o.sc.length !== 4 || !o.sc.every(s => s && Number.isFinite(s.nat) && Number.isFinite(s.mig)) || !Array.isArray(o.scI) || o.scI.length !== 4 || o.scT !== o.ter) { o.sc = null; o.scI = null; o.scT = ""; }
  else o.sc.forEach(s => { s.n = str(s.n).slice(0, 80); });
  return o;
}
S = sanitizeState(S);

/* starts */
loadGeo(); ensureSc();
if (S.q.a1) Object.assign(S.dir, S.q.a1.a);
TMP.a1 = S.q.a1 ? Object.assign({}, S.q.a1.a) : Object.assign({}, S.dir);
COL.forEach(c => { if (TMP.a1[c.k] == null) delete TMP.a1[c.k]; });
renderTop(); show(S.tab);
/* publiskā adrese */
if (PUBLIC_URL && !location.href.startsWith(PUBLIC_URL)) { $("pubnote-t").innerHTML = `Studentiem: darbu pildiet un atskaiti lejupielādējiet šeit: <a href="${PUBLIC_URL}" target="_blank" rel="noopener">${PUBLIC_URL}</a>. Šajā versijā failu lejupielāde var nedarboties.`; $("pubnote").hidden = false; }
