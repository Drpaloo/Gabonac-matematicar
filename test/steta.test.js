// Testovi štete u bitci (calc.js): Dn, incBC, stats, sess.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

const blizu = (x, ocek, naziv) =>
  assert.ok(Math.abs(x - ocek) < 1e-6, `${naziv}: dobijeno ${x}, očekivano ${ocek}`);

test("Dn(40) je 0,5", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "Dn(40)"), 0.5, "Dn(40)");
});

test("Dn(0) je 0", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "Dn(0)"), 0, "Dn(0)");
});

test("incBC bez kontrakta", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "incBC(5000,{bp:0.05})"), 0.25, "incBC");
});

test("incBC kontrakt ispod capa", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "incBC(5000,{ct:0.1,cap:10000,bp:0.05})"), 0.5, "incBC");
});

test("incBC kontrakt iznad capa", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "incBC(5000,{ct:0.1,cap:2000,bp:0.05})"), 0.35, "incBC");
});

test("preciznost preko 100 prelazi u napad", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "BASE", { ...izracunaj(ctx, "BASE"), precision: 100 });
  // oružje 0, sva oprema boje 5 (rukavice daju 51–60 preciznosti), kvalitet 0,5, bez sopstvene opreme
  const st = izracunaj(ctx, "stats(0,5,0.5,false)");
  const B = izracunaj(ctx, "BASE");
  const visak = B.precision + st.P.gloves.v - 100;
  assert.equal(st.prec, 100);
  blizu(visak, 55.5, "višak preciznosti");
  blizu(st.atk, B.attack + st.P.weapon.atk + visak * 4, "atk");
  blizu(st.atk, 577.5, "atk zaključano");
});

test("crit chance preko 100 prelazi u crit damage", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "BASE", { ...izracunaj(ctx, "BASE"), cc: 100 });
  // najjače oružje (boja 5), sva oprema boje 5 (šlem daje crit damage), kvalitet 0,5, bez sopstvene opreme
  const st = izracunaj(ctx, "stats(5,5,0.5,false)");
  const B = izracunaj(ctx, "BASE");
  const visak = B.cc + st.P.weapon.cc - 100;
  assert.equal(st.cc, 100);
  blizu(visak, 45.5, "višak crit chancea");
  blizu(st.cd, B.cd + st.P.helmet.v + visak * 4, "cd");
  blizu(st.cd, 557.5, "cd zaključano");
});

test("sess karakterizacija", () => { // zaključano 30. 11. 2026, ponovo 13. 12. 2026 (dodge u stepenicama), nije nezavisno provereno
  const ctx = napravi();
  const r = izracunaj(ctx, 'sess({bonus:0,food:"bread",mine:"no"},2,2,"ammo",1,120,6,0.5)');
  const ocek = { dmg: 102187.02398334544, h: 72.72727272727272, Y: 1405.071579771, hpHit: 2.64, weapon: 14.32, armor: 35.808, ammo: 61.09090909090908 };
  for (const k of Object.keys(ocek)) blizu(r[k], ocek[k], k);
});

// Armor stepenice: igra zaokružuje redukciju armor/(armor+40) na 2 cifre, pa health po udarcu ide u koracima od 0,1.
// Primeri iz članka igrača DESU (app.warera.io/article/6a992d1a4e938e233ca18ca3), 13. 12. 2026;
// izvor: zajednica, nije nezavisno provereno u igri.
test("armStep: 92 i 95 armora su ista stepenica (70%, 3 health po udarcu)", () => {
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "armStep(92)"), 30);
  assert.equal(izracunaj(ctx, "armStep(95)"), 30);
});

test("armStep: 177 i 188 armora su ista stepenica (82%, 1,8 health po udarcu)", () => {
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "armStep(177)"), 18);
  assert.equal(izracunaj(ctx, "armStep(188)"), 18);
});

test("armStep: 189 armora je sledeća stepenica (1,7)", () => { // zaključano 13. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "armStep(189)"), 17);
});

test("armTip za 95: stepenica 3 počinje od 92, 3 viška, sledeća od 96", () => { // zaključano 13. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  const t = izracunaj(ctx, "armTip(95)");
  assert.match(t, /počinje od 92/);
  assert.match(t, /sledeća stepenica kreće od 96/);
});

// Dodge stepenice: igra prikazuje dodge/(dodge+40) kao ceo procenat. Primeri iz članka igrača DESU, deo 2
// (app.warera.io/article/6a9b0787d94e5a9510ff4e18), 13. 12. 2026; zajednica. API user.getUserById
// polje dodge.totalAfterSoftCap daje isti zaokružen broj (50 → 56), zvaničan API, ali samo prikaz.
// Da li borba koristi zaokružen broj nije nezavisno provereno.
test("dodStep: 48 i 49 dodge-a su ista stepenica (55%)", () => {
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "dodStep(48)"), 55);
  assert.equal(izracunaj(ctx, "dodStep(49)"), 55);
});

test("dodStep: 87 i 91 dodge-a su ista stepenica (69%)", () => {
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "dodStep(87)"), 69);
  assert.equal(izracunaj(ctx, "dodStep(91)"), 69);
});

test("dodStep: 50 dodge-a = 56, kao totalAfterSoftCap u API-ju", () => {
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "dodStep(50)"), 56);
});

test("dodTip za 51: stepenica 56% počinje od 50, 1 viška, sledeća od 52", () => { // zaključano 13. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  const t = izracunaj(ctx, "dodTip(51)");
  assert.match(t, /56%/);
  assert.match(t, /počinje od 50/);
  assert.match(t, /1 viška ne donosi ništa/);
  assert.match(t, /sledeća stepenica kreće od 52 \(\+1 na čizmama\)/);
});

// Health po udarcu po armoru: cela tabela iz članka igrača DESU (slika tabele, Drpalo poslao 16. 12. 2026),
// zajednica. Red 84–91 → 3,1 potvrđen i na Drpalovom ekranu igre (84 armora, Effective 68%, −3,1 uz srce), 16. 12. 2026.
// Drpalo 16. 12. 2026: „drži se te tabele za armor”. Prosto 100 − procenat daje 3,2 na 84, što je pogrešno.
const TABELA_ARMOR = [[47,47,4.6],[48,49,4.5],[50,51,4.4],[52,54,4.3],[55,56,4.2],[57,58,4.1],[59,61,4],[62,63,3.9],
  [64,66,3.8],[67,69,3.7],[70,72,3.6],[73,75,3.5],[76,83,3.3],[84,91,3.1],[92,95,3],[96,100,2.9],[101,105,2.8],
  [106,110,2.7],[111,116,2.6],[117,123,2.5],[124,130,2.4],[131,137,2.3],[138,146,2.1],[147,155,2.0],[156,165,1.9],
  [166,188,1.8],[189,200,1.7]];

test("armStep prati DESU tabelu za svaki armor od 47 do 200", () => {
  const ctx = napravi();
  for (const [od, doo, h] of TABELA_ARMOR)
    for (let x = od; x <= doo; x++)
      assert.equal(izracunaj(ctx, `armStep(${x})`), Math.round(h * 10), `armor ${x}`);
});

test("armTip za 84: stepenica 3,1 od 84 do 91, sledeća od 92", () => {
  const ctx = napravi();
  const t = izracunaj(ctx, "armTip(84)");
  assert.match(t, /stepenici 3[.,]1 health/);
  assert.match(t, /počinje od 84/);
  assert.match(t, /sledeća stepenica kreće od 92/);
});

test("armTip za 83: 76–83 je ista stepenica 3,3 (nema 3,4 ni 3,2)", () => {
  const ctx = napravi();
  const t = izracunaj(ctx, "armTip(83)");
  assert.match(t, /stepenici 3[.,]3 health/);
  assert.match(t, /počinje od 76/);
  assert.match(t, /sledeća stepenica kreće od 84/);
});

test("armTip van tabele (46, 201) nosi oznaku neprovereno, 47 i 200 ne", () => {
  const ctx = napravi();
  assert.match(izracunaj(ctx, "armTip(46)"), /neprovereno/);
  assert.match(izracunaj(ctx, "armTip(201)"), /neprovereno/);
  assert.doesNotMatch(izracunaj(ctx, "armTip(47)"), /neprovereno/);
  assert.doesNotMatch(izracunaj(ctx, "armTip(200)"), /neprovereno/);
});
