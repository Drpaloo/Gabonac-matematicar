// Testovi za satni snimak bogatstva (wealth-lib.mjs). Pokretanje: node --test "test/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { sazmi, dodaj, heš } from "../wealth-lib.mjs";

const W = { total: 49532.526, money: 6160.654, companies: 40397.714, items: 175.568, equipments: 1585.665, weapons: 1212.924 };

test("sazmi: pretvara polja igre u kratka polja", () => {
  assert.deepEqual(sazmi(W), { t: 49532.526, m: 6160.654, c: 40397.714, i: 175.568, e: 1585.665, w: 1212.924 });
});
test("sazmi: nedostajuće ili neispravno ne postaje nula", () => {
  assert.equal(sazmi(null), null);
  assert.equal(sazmi({ ...W, total: 0 }), null);
  assert.equal(sazmi({ ...W, money: null }), null);
  assert.equal(sazmi({ ...W, items: "x" }), null);
});
test("dodaj: prvi snimak pravi satni red i dnevni red", () => {
  const d = dodaj(null, sazmi(W), "2026-12-07T14:40:00.000Z");
  assert.equal(d.r.length, 1);
  assert.equal(d.r[0].ts, "2026-12-07T14:40:00.000Z");
  assert.equal(d.h.length, 1);
  assert.equal(d.h[0].d, "2026-12-07");
});
test("dodaj: dva snimka u istom satu ostaju jedan", () => {
  let d = dodaj(null, sazmi(W), "2026-12-07T14:40:00.000Z");
  d = dodaj(d, sazmi({ ...W, total: 50000 }), "2026-12-07T14:55:00.000Z");
  assert.equal(d.r.length, 1);
  assert.equal(d.r[0].t, 50000);
});
test("dodaj: dnevni red je poslednji snimak dana", () => {
  let d = dodaj(null, sazmi(W), "2026-12-07T10:40:00.000Z");
  d = dodaj(d, sazmi({ ...W, total: 51000 }), "2026-12-07T23:40:00.000Z");
  assert.equal(d.h.length, 1);
  assert.equal(d.h[0].t, 51000);
});
test("dodaj: satni red čuva samo poslednjih 8 dana, dnevni 120", () => {
  let d = null;
  for (let i = 0; i < 130; i++) {
    const t = new Date(Date.UTC(2026, 7, 1) + i * 864e5).toISOString();
    d = dodaj(d, sazmi(W), t);
  }
  assert.equal(d.h.length, 120);
  assert.ok(d.r.length <= 9 && d.r.length >= 8);
});
test("heš: stalan sha-256 u hex obliku, bez ID-a", async () => {
  const h = await heš("abc");
  assert.equal(h, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
