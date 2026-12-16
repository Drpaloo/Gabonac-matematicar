# Izvori i formule (kratko)

| Šta | Odakle | Status |
|---|---|---|
| Skilovi, oprema, firme, bitke, cene | `https://api2.warera.io/trpc/` (zvaničan API) | zvaničan |
| Vrednosti skilova (energy 100+10n, production 30+3n, management 1+n, companies 2+n) | API gameConfig, 25-26. 11. 2026 | zvaničan API |
| Motor 24 PP/dan po nivou (nivo 7 = 168) | ekran igre (tooltip) | potvrđeno u igri |
| PP radnika i plate firme | `employee.getCompanyRoster` (`hourly.production`; plata po danu = `24 × (hourly.wageCost + hourly.managerCost)`), traži ključ; nije u javnoj dokumentaciji | API, obračun igre, nije nezavisno proveren |
| Formula plate (Production ÷ 4 × vrednost PP × očekivanje) | poređenje sa API `wage` za dva radnika, 26. 11. 2026; nije u kodu, plata se uzima direktno iz API-ja (`employee.getCompanyRoster`, `hourly.wageCost`) | potvrđeno na 2 primera |
| Employee tax 17% | utiče na sreću (−tax² ÷ 60), ne na platu | zvaničan članak v0.28.3 |
| Management +2% učinka po poenu stata | članak v0.27 i API productionBonus | zvaničan |
| Formule štete i bonusa bitke | merenja u igri i zajednica (war-era.vercel.app/combat) | zajednica, delimično potvrđeno |
| Armor stepenice: redukcija armor/(armor+40) zaokružena na 2 cifre, pa health po udarcu ide u koracima od 0,1 (92 i 95 → 3; 177 i 188 → 1,8) | članak igrača DESU, app.warera.io/article/6a992d1a4e938e233ca18ca3 (api2.warera.io article.getArticleById), pročitano 13. 12. 2026; autor tvrdi da je testirao u igri | zajednica, nije nezavisno proveren; dodge vidi red ispod |
| Health po udarcu po armoru: tabela 47–200 (47:4,6; 48–49:4,5; 50–51:4,4; 52–54:4,3; 55–56:4,2; 57–58:4,1; 59–61:4; 62–63:3,9; 64–66:3,8; 67–69:3,7; 70–72:3,6; 73–75:3,5; 76–83:3,3; 84–91:3,1; 92–95:3; 96–100:2,9; 101–105:2,8; 106–110:2,7; 111–116:2,6; 117–123:2,5; 124–130:2,4; 131–137:2,3; 138–146:2,1; 147–155:2,0; 156–165:1,9; 166–188:1,8; 189–200:1,7); kalkulator je koristi doslovno (Drpalo 16. 12. 2026: „drži se te tabele”). ZASTARELO (16. 12. 2026): „100 − procenat” iz reda iznad, davalo 3,2 na 84 | slika tabele igrača DESU (Drpalo poslao 16. 12. 2026); ekran igre Drpala: 84 armora, Effective 68%, −3,1 uz srce, 16. 12. 2026 | tabela: zajednica; 84 → 3,1 potvrđeno u igri; van 47–200 odsecanje 10×(1−p/100), NEPROVERENO |
| Dodge stepenice: dodge = skil (4 po nivou) + čizme, izbegavanje dodge/(dodge+40) zaokruženo na ceo procenat (48 i 49 → 55%; 87 i 91 → 69%) | članak igrača DESU, deo 2, app.warera.io/article/6a9b0787d94e5a9510ff4e18, pročitano 13. 12. 2026; API user.getUserById polje `dodge.totalAfterSoftCap` daje isti zaokružen broj (Drpalo: 50 → 56, armor 83 → 67), 13. 12. 2026 | prikaz: zvaničan API; da li borba koristi zaokružen broj NEPROVERENO (autor nije testirao) |
| Režimi Farm / Sustain / Push | definicija ponašanja po zahtevu korisnika (7. 12. 2026, screenshot tuđeg alata, brojevi nisu preuzeti); Push limit minusa 400 je izbor korisnika | odluka korisnika, „Farm*” (bez pilule) neprovereno |
| Mastery: nivo 51 = 10.000 XP, +20% po nivou, max 70, 1 poen po nivou, primer 62.850 XP → nivo 54 | zvanični članak v0.28.6-beta (api2.warera.io article 6b1437f66d76ed0e3139d441), 5. 12. 2026 | zvaničan |
| Mastery: XP iznad 50 = osnovni XP + 1,5 × bonus XP, raspon niskog/visokog kraja iz ukupnog XP-a | warera.unikhorne.dev/mastery (zajednica), 6. 12. 2026; poklapa se sa 3 primera iz članka, ostali nisu proveravani | zajednica, nije nezavisno proveren |
| Mastery: nivo iz profila (leveling.level 51, leveling.xp 96600 = prag nivoa 51 = 86.600 + 10.000), prestiž i bonus XP ukinuti od 6. 12. 2026. 16:00 UTC | api2.warera.io user.getUserById Drpalo, 6. 12. 2026 16:52 UTC + zvanični članak v0.28.6-beta (dopunjen 16:52 UTC) | zvaničan |
| Mastery poen dodaje jedan nivo na skil i može iznad 10; nivoi 51–70 daju mastery poene, ne skill poene | Drpalo, igra, 6. 12. 2026. (rečima, bez screenshot-a) + zvanični članak v0.28.6-beta (cena 1, 2, 4, 8 po bonus nivou) | potvrđeno u igri (+1 nivo, iznad 10); cena iznad 8 i gornja granica NEPROVERENO |
| Bonus saveza na skilove (strateški resursi, „plave tačkice”): `skills.<skil>.strategic` je ravna vrednost koja se dodaje na skil; `value` je ne sadrži, `total` je sadrži (npr. health 150 + 10 = 160, loot 15 + 2 = 17, management 1 + 1 = 2; precision 75 + 5 + oprema 37 → 100, višak 17 × 4 = 68 u attack `overflow`) | api2.warera.io user.getUserById, 16. 12. 2026. ~22:00 UTC; kalkulator čita polje direktno za svakog igrača | zvaničan API; koji resurs daje koji skil i zašto neki igrači nemaju bonus NEPROVERENO (ne koristi se u računu) |
| Bonusi regiona, države, depoziti | nije proveravano posle updatea | NEPROVEREno, ne računa se |
| Lični rad, wooden case i pool loot | procena | okvirno |

Kalkulator ne pretvara grešku API-ja u nulu: ako radnici ne stignu, to piše na stranici.

Testovi označeni „zaključano” su karakterizacioni: zaključavaju današnji rezultat koda, a ne dokazuju da je formula tačna. „Provereno” sme da tvrdi samo vrednost sa statusom zvaničan ili potvrđeno u igri iz tabele iznad.
