// Testovi: Mastery poeni na ekonomskim skilovima (Companies, Production, Management, Energy) menjaju prihod.
// Izvor: Drpalo, igra, 6. 12. 2026 (Mastery nivo dodaje +1 nivo na skil, i na eko); prijava 13. 12. 2026 da se Mastery na eko skilovima ne računa.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

const LV = { companies: 2, production: 4, management: 3, energy: 5 };
const firme = [{ perDay: 10, workGross: 100 }, { perDay: 20, workGross: 200 }];
const poziv = (ctx, E1) => { ctx.__E = E1; ctx.__L = LV; ctx.__F = firme; return JSON.parse(JSON.stringify(izracunaj(ctx, "ecoPromena(__E,__L,__F)"))); };

test("bez Mastery: isti raspored kao u profilu ne menja ništa", () => { // zaključano 13. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  const r = poziv(ctx, { ...LV });
  assert.equal(r.dT, 0); assert.equal(r.sm, 1); assert.equal(r.jm, 1);
});

test("bez Mastery: jedan nivo Production više diže učinak za 3/(30+3*4)", () => { // zaključano 13. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  const r = poziv(ctx, { ...LV, production: 5 });
  assert.ok(Math.abs(r.sm - 45 / 42) < 1e-12);
});

test("Mastery na Production diže učinak kao jedan nivo više", () => {
  const ctx = napravi();
  postavi(ctx, "MAST", { production: 1 });
  const r = poziv(ctx, { ...LV });
  assert.ok(Math.abs(r.sm - 45 / 42) < 1e-12, "sm=" + r.sm);
  assert.ok(Math.abs(r.jm - 45 / 42) < 1e-12);
});

test("Mastery na Energy diže učinak lične zarade", () => {
  const ctx = napravi();
  postavi(ctx, "MAST", { energy: 1 });
  const r = poziv(ctx, { ...LV });
  assert.ok(Math.abs(r.sm - 160 / 150) < 1e-12, "sm=" + r.sm);
});

test("Mastery na Management dodaje 2% bruto učinka radnika po nivou", () => {
  const ctx = napravi();
  postavi(ctx, "MAST", { management: 1 });
  const r = poziv(ctx, { ...LV });
  assert.ok(Math.abs(r.dT - 300 * 0.02) < 1e-12, "dT=" + r.dT);
});

test("Mastery na Companies otvara firmu više (prosek prihoda firme)", () => {
  const ctx = napravi();
  postavi(ctx, "MAST", { companies: 1 });
  // limit 2+2=4 iz profila, sa Mastery 5; imaš 4 firme sa prosekom 15
  ctx.__E = { ...LV }; ctx.__L = LV; ctx.__F = [{perDay:15},{perDay:15},{perDay:15},{perDay:15}];
  const r = izracunaj(ctx, "ecoPromena(__E,__L,__F)");
  assert.equal(r.dT, 15);
});

test("Mastery iz profila je u osnovi: isti Mastery kao u profilu ne menja ništa", () => {
  const ctx = napravi();
  postavi(ctx, "MAST", { production: 1 });
  ctx.__E = { ...LV }; ctx.__L = LV; ctx.__F = firme; ctx.__M = { production: 1 };
  const r = izracunaj(ctx, "ecoPromena(__E,__L,__F,__M)");
  assert.equal(r.sm, 1); assert.equal(r.dT, 0);
});

test("Mastery iz profila 1, novi raspored 2: raste kao jedan nivo", () => {
  const ctx = napravi();
  postavi(ctx, "MAST", { production: 2 });
  ctx.__E = { ...LV }; ctx.__L = LV; ctx.__F = firme; ctx.__M = { production: 1 };
  const r = izracunaj(ctx, "ecoPromena(__E,__L,__F,__M)");
  assert.ok(Math.abs(r.sm - 48 / 45) < 1e-12, "sm=" + r.sm);
});
