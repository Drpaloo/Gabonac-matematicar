// Testovi: bonus saveza na skilove (strateški resursi saveza, „plave tačkice“ u igri).
// Izvor: zvaničan API user.getUserById (jedan igrač), 16. 12. 2026: skills.<skil>.strategic; value NE sadrži bonus, total ga sadrži
// (health value 150 + strategic 10 = total 160; lootChance 15 + 2 = 17; management 1 + 1 = 2; precision 75 + 5, prelivanje preko 100 u attack 68 = 17 × 4).
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

// isečak odgovora API-ja za jednog igrača, 16. 12. 2026. ~22:00 UTC (samo polja koja kalkulator čita)
const SK = {
  energy: { level: 0, value: 100, total: 100, mastery: 0 },
  health: { level: 5, value: 150, total: 160, mastery: 0, strategic: 10 },
  hunger: { level: 5, value: 9, total: 9, mastery: 0 },
  attack: { level: 9, value: 350, militaryRankPercent: 59, weapon: 148, overflow: 68, total: 1584, mastery: 1 },
  companies: { level: 2, value: 4, total: 4, mastery: 0 },
  production: { level: 0, value: 30, total: 30, mastery: 0 },
  criticalChance: { level: 7, value: 45, mastery: 0 },
  criticalDamages: { level: 6, value: 220, mastery: 0 },
  armor: { level: 5, value: 30, mastery: 0 },
  precision: { level: 5, value: 75, equipment: 37, limited: -17, total: 100, mastery: 0, strategic: 5 },
  dodge: { level: 7, value: 28, mastery: 0 },
  lootChance: { level: 5, value: 15, total: 17, mastery: 0, strategic: 2 },
  management: { level: 0, value: 1, total: 2, mastery: 0, strategic: 1 },
};
const sk = (ctx) => { ctx.__sk = SK; };

test("stratIzApi čita bonus saveza po skilu iz profila", () => {
  const ctx = napravi(); sk(ctx);
  const s = JSON.parse(JSON.stringify(izracunaj(ctx, "stratIzApi(__sk)")));
  assert.deepEqual(s, { health: 10, precision: 5, loot: 2, management: 1 });
});

test("stratIzApi bez saveza (nema polja strategic) daje prazno", () => {
  const ctx = napravi();
  ctx.__s = { health: { value: 120 }, management: { value: 1 } };
  assert.deepEqual(JSON.parse(JSON.stringify(izracunaj(ctx, "stratIzApi(__s)"))), {});
  assert.deepEqual(JSON.parse(JSON.stringify(izracunaj(ctx, "stratIzApi(undefined)"))), {});
});

test("bazaIzApi: skil = value + bonus saveza (health 160, loot 17 kao total u API-ju)", () => {
  const ctx = napravi(); sk(ctx);
  const b = JSON.parse(JSON.stringify(izracunaj(ctx, "bazaIzApi(__sk)")));
  assert.equal(b.health, 160);
  assert.equal(b.loot, 17);
  assert.equal(b.precision, 80);
  assert.equal(b.attack, 350);
  assert.equal(b.rank, 59);
});

test("skVal dodaje bonus saveza na nivo iz optimizatora", () => {
  const ctx = napravi();
  postavi(ctx, "STRAT", { health: 10, loot: 2 });
  assert.equal(izracunaj(ctx, "skVal('health',5)"), 160);
  assert.equal(izracunaj(ctx, "skVal('loot',5)"), 17);
  assert.equal(izracunaj(ctx, "skVal('attack',9)"), 325);
});

test("ecoVal dodaje bonus saveza (management 1 + 1 = 2 kao total u API-ju)", () => {
  const ctx = napravi();
  postavi(ctx, "STRAT", { management: 1 });
  assert.equal(izracunaj(ctx, "ecoVal('management',0)"), 2);
  assert.equal(izracunaj(ctx, "ecoVal('production',0)"), 30);
});

test("precision sa bonusom saveza preliva preko 100 u attack kao u API-ju (17 × 4 = 68)", () => {
  const ctx = napravi(); sk(ctx);
  // rukavice iz profila daju 37 precision-a (skills.precision.equipment)
  izracunaj(ctx, "BASE=bazaIzApi(__sk);D.myGear={gloves:{r:3,v:37}}");
  const st = JSON.parse(JSON.stringify(izracunaj(ctx, "stats(0,3,0.5,{gloves:true})")));
  assert.equal(st.prec, 100);
  assert.equal(st.atk - 350 - st.P.weapon.atk, 68);
});
