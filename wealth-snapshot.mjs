// Jednom na sat: čita bogatstvo igrača (javni API, bez ključa) i dodaje ga u data/wealth.json.
// ID igrača dolazi iz tajne WEALTH_USER_ID, u fajlu ostaje samo njegov sha-256.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { sazmi, dodaj, heš } from "./wealth-lib.mjs";

const id = process.env.WEALTH_USER_ID;
if (!id) { console.log("WEALTH_USER_ID nije podešen, preskačem"); process.exit(0); }

async function api(uid) {
  const url = "https://api2.warera.io/trpc/user.getUserById?input=" + encodeURIComponent(JSON.stringify({ userId: uid }));
  let greska;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return (await r.json()).result.data;
    } catch (e) { greska = e; await new Promise((s) => setTimeout(s, 2000 * (i + 1))); }
  }
  throw greska;
}

const u = await api(id);
const snap = sazmi(u && u.stats && u.stats.wealth);
if (!snap) { console.error("neispravan ili prazan odgovor, ništa ne upisujem"); process.exit(1); }

const putanja = "data/wealth.json";
let svi = { players: {} };
try { svi = JSON.parse(await readFile(putanja, "utf8")); } catch (e) { if (e.code !== "ENOENT") throw e; }
svi.players = svi.players || {};
const k = await heš(id);
svi.players[k] = dodaj(svi.players[k], snap, new Date().toISOString());
await mkdir("data", { recursive: true });
await writeFile(putanja, JSON.stringify(svi) + "\n");
console.log("snimljeno, ukupno", snap.t);
