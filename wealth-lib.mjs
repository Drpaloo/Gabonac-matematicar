// Satni snimak bogatstva: čiste funkcije (bez mreže), da se mogu testirati.
// Igra daje samo trenutno stanje (user.getUserById → stats.wealth), istoriju pravimo mi.
import { createHash } from "node:crypto";

// kratka polja: t ukupno, m novac, c firme, i stavke, e oprema, w oružje
export function sazmi(w) {
  if (!w || !(w.total > 0)) return null;
  const s = { t: w.total, m: w.money, c: w.companies, i: w.items, e: w.equipments, w: w.weapons };
  for (const k of Object.keys(s)) if (typeof s[k] !== "number" || !Number.isFinite(s[k])) return null;
  return s;
}

// r: satni snimci poslednjih 8 dana (jedan po satu), h: poslednji snimak svakog dana, do 120 dana
export function dodaj(data, snap, iso) {
  const d = { v: 1, h: [], r: [], ...(data || {}) };
  const sat = iso.slice(0, 13), dan = iso.slice(0, 10);
  const granica = Date.parse(iso) - 8 * 864e5;
  d.r = d.r.filter((x) => x.ts.slice(0, 13) !== sat && Date.parse(x.ts) >= granica);
  d.r.push({ ts: iso, ...snap });
  d.r.sort((a, b) => (a.ts < b.ts ? -1 : 1));
  d.h = d.h.filter((x) => x.d !== dan);
  d.h.push({ d: dan, ...snap });
  d.h.sort((a, b) => (a.d < b.d ? -1 : 1));
  d.h = d.h.slice(-120);
  d.updated = iso;
  return d;
}

// ID igrača se ne upisuje u fajl, samo njegov sha-256 (stranica ga računa isto)
export async function heš(id) {
  return createHash("sha256").update(String(id)).digest("hex");
}
