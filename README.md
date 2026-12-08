# IV0597 – Teritoriālās attīstības potenciāls un scenāriji

Praktiskā darba lietotne kursam IV0597 „Reģionu attīstības sociālekonomiskā analīze, plānošana un organizēšana”.

**Lietotne studentiem:** https://rtulab.github.io/

Viss darbojas pārlūkā: dati netiek sūtīti uz serveri, atskaiti (PDF, DOCX, Excel) un attēlus izveido pati lapa.

## Testi

Testi (35) pārbauda aprēķinus (normalizācija, indekss, scenāriji, punkti – kopā tieši 100), CSV un robežu failu pārbaudi, karšu jautājumu pareizās atbildes uz reālajiem datiem un pilnu studenta darbu pārlūkā (100 punkti, PDF/DOCX/Excel/ZIP lejupielāde, darba saglabāšana un ielāde), drošību (iestrādāts kods, bojāti un pārāk lieli faili, CSP), Windows-1257 kodējumu, Madonas un Varakļānu apvienošanu, rezerves datus un tumšo režīmu.

Pēc katras izmaiņas testi GitHub palaižas automātiski (cilne **Actions**): zaļa ķeksīte – viss kārtībā, sarkans krustiņš – kaut kas salūzis.

Lokāli:

```
npm install
npx playwright install chromium
npm test
```
