/* atciv – Österreich als Strategiespiel. Statische Seite, keine externen Anfragen. */
(function () {
'use strict';
const D = window.AT_DATA;
const $ = (s, r = document) => r.querySelector(s);
const SQ3 = Math.sqrt(3);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Zahlenformat (de-AT) ---------- */
const NF0 = new Intl.NumberFormat('de-AT', {maximumFractionDigits: 0});
const NF1 = new Intl.NumberFormat('de-AT', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const fmt = n => n == null || isNaN(n) ? '–' : NF0.format(n);
const fmt1 = n => n == null || isNaN(n) ? '–' : NF1.format(n);
function big(n) {
  if (n == null) return '–';
  const a = Math.abs(n);
  if (a >= 1e9) return NF1.format(n / 1e9).replace(/,0$/, '') + ' Mrd.';
  if (a >= 1e6) return NF1.format(n / 1e6).replace(/,0$/, '') + ' Mio.';
  if (a >= 1e4) return NF0.format(n / 1e3) + ' Tsd.';
  return NF0.format(n);
}
const short = n => {
  if (n >= 1e6) return NF1.format(n / 1e6) + 'M';
  if (n >= 1e4) return NF0.format(n / 1e3) + 'K';
  if (n >= 1e3) return NF1.format(n / 1e3) + 'K';
  return NF0.format(n);
};
const pct = (n, d = 1) => n == null || isNaN(n) ? '–' : (d ? NF1 : NF0).format(n) + ' %';
const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '±') + NF1.format(Math.abs(n)) + ' %';

/* ---------- Stammdaten ---------- */
const LAND = {1:'Burgenland',2:'Kärnten',3:'Niederösterreich',4:'Oberösterreich',5:'Salzburg',6:'Steiermark',7:'Tirol',8:'Vorarlberg',9:'Wien'};
const LAND_COL = {1:'#d9534f',2:'#e8a33d',3:'#3b8fd9',4:'#e06a3a',5:'#c9487a',6:'#4caf50',7:'#9b6bd6',8:'#27a59a',9:'#c23b3b'};
const CAPITALS = {'10101':1,'20101':1,'30201':1,'40101':1,'50101':1,'60101':1,'70101':1,'80207':1,'90001':1};
const LC = D.lcOrder; // wald gras acker bau fels eis wasser busch feucht
const LCI = {}; LC.forEach((k, i) => LCI[k] = 6 + i);

/* Gemeinden */
const G = D.gem.map((g, i) => ({i, k:g[0], n:g[1], p:g[2], p20:g[3], a0:g[4], a65:g[5], area:g[6], el:g[7], x:g[8], y:g[9], b:g[10], nu:g[11], land:+g[0][0], hexes:[],
  aus:g[12], ter:g[13], sek:g[14], ewtq:g[15], alqg:g[16], auspG:g[17], hh:g[18], untG:g[19], astG:g[20], baoG:g[21], phh:g[22], p24:g[23], hist:g[24]}));
const HY = D.histYears.map(Number);
const GK = {}; G.forEach(g => GK[g.k] = g);
const B = D.bez.map((b, i) => Object.assign({i, land:+b.k[0], gems:[]}, b));
const NU = D.nuts.filter(n => n.k !== 'AT');
const AT = D.nuts.find(n => n.k === 'AT');
G.forEach(g => { g.bez = B[g.b]; g.nuts = NU[g.nu]; g.bez.gems.push(g); });
// Gemeinsam ausgewiesene Bezirke: Kopfzahl für Pro-Kopf-Werte
function bezPopFor(b) {
  if (['101','102','103'].includes(b.k)) return ['101','102','103'].reduce((s, k) => s + B.find(x => x.k === k).pop, 0);
  if (['303','305'].includes(b.k)) return ['303','305'].reduce((s, k) => s + B.find(x => x.k === k).pop, 0);
  return b.pop;
}
B.forEach(b => {
  const pp = bezPopFor(b);
  b.jobsPer = b.bao != null ? b.bao / pp * 1000 : null;          // Beschäftigte am Arbeitsort je 1.000 EW
  b.auspPct = b.ausp != null ? b.ausp / (b.besch || 1) * 100 : null; // Auspendler je unselbst. Beschäftigte (Wohnort)
  b.untPer = b.unt != null ? b.unt / pp * 1000 : null;
  b.p20 = b.gems.reduce((s, g) => s + g.p20, 0);
});
NU.forEach(n => {
  n.pop = G.filter(g => g.nuts === n).reduce((s, g) => s + g.p, 0);
  n.nightsPer = n.nights != null ? n.nights / n.pop : null;
  const e = n.emp || {}; const t = e.TOTAL || 1;
  n.sh = {A:(e.A||0)/t*100, BE:(e['B-E']||0)/t*100, F:(e.F||0)/t*100, GI:(e['G-I']||0)/t*100, J:(e.J||0)/t*100, KN:((e.K||0)+(e.L||0)+(e.M_N||0))/t*100, OQ:(e['O-Q']||0)/t*100, RU:(e['R-U']||0)/t*100};
  n.nightsGrow = n.nights24 ? (n.nights / n.nights24 - 1) * 100 : null;
});
{ const e = AT.emp, t = e.TOTAL; AT.sh = {A:e.A/t*100, BE:e['B-E']/t*100, F:e.F/t*100, GI:e['G-I']/t*100, J:e.J/t*100, KN:(e.K+e.L+e.M_N)/t*100, OQ:e['O-Q']/t*100, RU:e['R-U']/t*100}; }

G.forEach(g => {
  g.pfl = g.sek != null && g.ter != null ? Math.max(0, 100 - g.sek - g.ter) : null;
  g.jobsG = g.baoG / g.p24 * 1000;
  g.untPerG = g.untG / g.p24 * 1000;
  g.p51 = g.hist[HY.indexOf(1951)];
  g.g51 = g.p51 ? (g.p / g.p51 - 1) * 100 : null;
  const series = HY.map((y, i) => [y, g.hist[i]]).concat([[2020, g.p20], [2025, g.p]]);
  g.series = series;
  g.peak = series.reduce((b, x) => x[1] > b[1] ? x : b, series[0]);
});
/* Hexes */
const H = D.hex.map((h, i) => {
  const o = {i, c:h[0], r:h[1], g:G[h[2]], el:h[3], emax:h[4], esd:h[5], lc:{}};
  LC.forEach((k, j) => o.lc[k] = h[6 + j]);
  o.x = h[0] * SQ3 + (h[1] & 1 ? SQ3 / 2 : 0); o.y = h[1] * 1.5;
  o.g.hexes.push(o);
  return o;
});
const HK = new Map(); H.forEach(h => HK.set(h.c + ',' + h.r, h));
const hexAt = (c, r) => HK.get(c + ',' + r);
function nbrs(h) {
  const o = h.r & 1;
  return [[h.c+1,h.r],[h.c+o,h.r-1],[h.c-1+o,h.r-1],[h.c-1,h.r],[h.c-1+o,h.r+1],[h.c+o,h.r+1]];
}
// Kante zu Nachbar d: Ecken (pointy-top, y nach unten)  0:-30° 1:30° 2:90° 3:150° 4:210° 5:270°
const EDGE = [[0,1],[5,0],[4,5],[3,4],[2,3],[1,2]];
const CORN = []; for (let i = 0; i < 6; i++) { const a = (60 * i - 30) * Math.PI / 180; CORN.push([Math.cos(a), Math.sin(a)]); }
function pointToHex(x, y) {
  let q = (SQ3 / 3 * x - y / 3), r = 2 / 3 * y, s = -q - r;
  let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
  const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
  return [rq + ((rr - (rr & 1)) >> 1), rr];
}
const hexFromWorld = (x, y) => { const [c, r] = pointToHex(x, y); return hexAt(c, r); };

/* Terrain-Klassifizierung */
H.forEach(h => {
  const l = h.lc;
  h.water = l.wasser >= 45;
  h.glacier = !h.water && (l.eis >= 25);
  h.mount = !h.water && (h.emax >= 2350 || (h.esd >= 260 && h.el >= 1300) || l.fels >= 30);
  h.hill = !h.water && !h.mount && (h.esd >= 110 || h.el >= 750);
  h.forest = l.wald >= 45;
  h.urban = l.bau >= 28;
  h.farm = l.acker >= 35;
});
// Nachbarhöhen für Schattierung
H.forEach(h => {
  let dx = 0, dy = 0;
  nbrs(h).forEach(([c, r], d) => {
    const n = hexAt(c, r); if (!n) return;
    const a = [0, -60, -120, 180, 120, 60][d] * Math.PI / 180;
    dx += Math.cos(a) * (n.el - h.el); dy += Math.sin(a) * (n.el - h.el);
  });
  // Licht von Nordwest
  h.shade = Math.max(-1, Math.min(1, (dx * 0.7 + dy * 0.7) / 900));
});
G.forEach(g => { if (!g.hexes.length) { const h = hexFromWorld(g.x, g.y); g.hexNear = h || null; } });

/* POIs → Gemeinde */
const POI_T = {
  ski:{n:'Skigebiete',c:'#cfe8ff',fg:'#123',g:'❄'}, hydro:{n:'Wasserkraftwerke',c:'#3fa3e0',fg:'#fff',g:'≈'},
  wind:{n:'Windparks',c:'#a7e1c4',fg:'#123',g:'✣'}, mine:{n:'Bergbau',c:'#b08a5a',fg:'#fff',g:'⚒'},
  uni:{n:'Universitäten',c:'#6f8fff',fg:'#fff',g:'∴'}, unesco:{n:'UNESCO-Welterbe',c:'#e2b65a',fg:'#2b1d05',g:'Ⅲ'},
  airport:{n:'Flughäfen',c:'#d0d6de',fg:'#123',g:'✈'}, abbey:{n:'Stifte & Abteien',c:'#b08cff',fg:'#fff',g:'✝'},
  peak:{n:'Gipfel über 3.300 m',c:'#f2f2f2',fg:'#333',g:'▲'}, npark:{n:'Nationalparks',c:'#4caf50',fg:'#fff',g:'♣'}
};
const POIS = D.pois.map(p => {
  const o = {t:p[0], n:p[1], x:p[2], y:p[3], v:p[4], id:p[5]};
  const h = hexFromWorld(o.x, o.y);
  o.g = h ? h.g : G.reduce((b, g) => { const d = (g.x - o.x) ** 2 + (g.y - o.y) ** 2; return d < b[0] ? [d, g] : b; }, [1e9, null])[1];
  return o;
});
G.forEach(g => g.pois = []);
POIS.forEach(p => p.g && p.g.pois.push(p));

/* ---------- Kennzahlen Österreich ---------- */
const tot = {
  pop: G.reduce((s, g) => s + g.p, 0), p20: G.reduce((s, g) => s + g.p20, 0),
  al: B.reduce((s, b) => s + b.al, 0), besch: B.reduce((s, b) => s + b.besch, 0),
  unt: (() => { const seen = new Set(); return B.reduce((s, b) => { if (b.mergedEU) { if (seen.has(b.mergedEU)) return s; seen.add(b.mergedEU); } return s + (b.unt || 0); }, 0); })(),
  gr: (() => { const seen = new Set(); return B.reduce((s, b) => { const key = ['101','102','103'].includes(b.k) ? 'E' : b.k; if (seen.has(key)) return s; seen.add(key); return s + (b.gr || 0); }, 0); })(),
};
tot.alq = D.amsAT.alq; tot.al = D.amsAT.al; tot.besch = D.amsAT.besch;
tot.grow = (tot.pop / tot.p20 - 1) * 100;
const nightsTot = NU.reduce((s, n) => s + (n.nights || 0), 0);

/* ---------- Linsen ---------- */
const RAMPS = {
  pop:['#2a1b4a','#5a2d82','#9b3f8f','#e0647a','#f7a35c','#fbe28f'],
  grow:['#b2413a','#e5896b','#f4d3a7','#bfe0b8','#5fb36b','#1f7a3d'],
  gold:['#2b2410','#5c4a17','#9c7a22','#d4a93a','#f0d070','#fff3bf'],
  blue:['#0f2340','#1d4a7a','#2f78b4','#55a7dc','#93d0f0','#e0f4ff'],
  red:['#1d2a3a','#4b3a4a','#8a3f4a','#c8524a','#ee8156','#ffd08a'],
  green:['#17301c','#245a2c','#3b8a3b','#6db552','#acd96c','#eaf5b0'],
  purple:['#1d1638','#3b2a6e','#6040a8','#8f63d6','#c09bf0','#eedcff'],
  teal:['#0e2a2c','#14524f','#1d817a','#2fb2a3','#79dccb','#d4fff4'],
  earth:['#1f3b25','#4a7a3a','#a7a65a','#b98a52','#9a8a80','#f4f4f4'],
  ice:['#1c2430','#3c4a5c','#6d8099','#a6bbd1','#d7e6f3','#ffffff'],
};
const L = [
  {id:'terrain', grp:'Basiskarte', n:'Gelände', d:'Höhen, Wald, Felder, Gletscher, Seen'},
  {id:'density', grp:'Menschen', n:'Bevölkerungsdichte', d:'EW/km², Gemeinde, 31.10.2025', ramp:'pop', lvl:'g', log:true, f:g => g.p / g.area, u:v => fmt(v) + ' EW/km²', src:'Statistik Austria (Bevölkerung 31.10.2025, via BMF)'},
  {id:'growth', grp:'Menschen', n:'Wachstum seit 2020', d:'31.10.2020 → 31.10.2025, Gemeinde', ramp:'grow', lvl:'g', div:true, f:g => (g.p / g.p20 - 1) * 100, u:v => sgn(v), src:'Statistik Austria (via BMF Finanzausgleich)'},
  {id:'kids', grp:'Menschen', n:'Kinder (0–14)', d:'Anteil an der Bevölkerung, Gemeinde', ramp:'teal', lvl:'g', f:g => g.a0 / g.p * 100, u:v => pct(v), src:'Statistik Austria 31.10.2025'},
  {id:'old', grp:'Menschen', n:'65 Jahre und älter', d:'Anteil an der Bevölkerung, Gemeinde', ramp:'purple', lvl:'g', f:g => g.a65 / g.p * 100, u:v => pct(v), src:'Statistik Austria 31.10.2025'},
  {id:'aus', grp:'Menschen', n:'Ausländische Staatsangehörigkeit', d:'Anteil der Bevölkerung, Gemeinde, 31.10.2024', ramp:'blue', lvl:'g', f:g => g.aus, u:v => pct(v), src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'hh', grp:'Menschen', n:'Haushaltsgröße', d:'Personen je Privathaushalt, Gemeinde, 2024', ramp:'teal', lvl:'g', f:g => g.hh, u:v => fmt1(v) + ' Personen', src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'mage', grp:'Menschen', n:'Medianalter', d:'Jahre, NUTS-3-Region, 2025', ramp:'purple', lvl:'n', f:n => n.mage, u:v => fmt1(v) + ' Jahre', src:'Eurostat demo_r_pjanind3'},
  {id:'ter', grp:'Bildung', n:'Hochschule & Akademie', d:'Tertiärer Abschluss, Anteil ab 15 Jahren, Gemeinde, 2024', ramp:'blue', lvl:'g', f:g => g.ter, u:v => pct(v), src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'pfl', grp:'Bildung', n:'Höchstens Pflichtschule', d:'Anteil ab 15 Jahren ohne weiteren Abschluss, Gemeinde, 2024', ramp:'red', lvl:'g', f:g => g.pfl, u:v => pct(v), src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'gdp', grp:'Wohlstand', n:'BIP pro Kopf', d:'Euro, NUTS-3-Region', ramp:'gold', lvl:'n', f:n => n.gdph, u:v => fmt(v) + ' €', src:'Eurostat nama_10r_3gdp'},
  {id:'brutto', grp:'Wohlstand', n:'Einkommen', d:'Ø Jahresbruttobezug Arbeitnehmer:innen, Bezirk, 2024', ramp:'gold', lvl:'b', f:b => b.brutto, u:v => fmt(v) + ' €', src:'Statistik Austria Lohnsteuerstatistik 2024 (via WKO)'},
  {id:'alq', grp:'Wohlstand', n:'Arbeitslosenquote', d:'Gemeinde, Stichtag 31.10.2024, ab 15 Jahren', ramp:'red', lvl:'g', f:g => g.alqg, u:v => pct(v), src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'alqams', grp:'Wohlstand', n:'Arbeitslosenquote AMS', d:'Jahresdurchschnitt 2025, Bezirk, Beschäftigte nach Wohnort', ramp:'red', lvl:'b', f:b => b.alq, u:v => pct(v), src:'AMS Arbeitsmarktdaten 2025'},
  {id:'ewtq', grp:'Wohlstand', n:'Erwerbstätigenquote', d:'Erwerbstätige 15 bis 64 Jahre, Gemeinde, 2024', ramp:'green', lvl:'g', f:g => g.ewtq, u:v => pct(v), src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'jobs', grp:'Wirtschaft', n:'Arbeitsplätze', d:'Beschäftigte am Arbeitsort je 1.000 EW, Gemeinde, 2024', ramp:'blue', lvl:'g', log:true, f:g => g.jobsG, u:v => fmt(v) + ' je 1.000 EW', src:'Statistik Austria, Arbeitsstättenzählung 2024'},
  {id:'unt', grp:'Wirtschaft', n:'Unternehmensdichte', d:'Unternehmen je 1.000 EW, Gemeinde, 2024', ramp:'gold', lvl:'g', f:g => g.untPerG, u:v => fmt(v) + ' je 1.000 EW', src:'Statistik Austria, Arbeitsstättenzählung 2024'},
  {id:'gruend', grp:'Wirtschaft', n:'Gründungsintensität', d:'Neugründungen je 1.000 EW, Bezirk, 2025', ramp:'green', lvl:'b', f:b => b.grI, u:v => fmt1(v) + ' je 1.000 EW', src:'WKO Gründungsstatistik 2025'},
  {id:'pendler', grp:'Wirtschaft', n:'Auspendler', d:'Erwerbstätige, die zum Arbeiten die Gemeinde verlassen, 2024', ramp:'purple', lvl:'g', f:g => g.auspG, u:v => pct(v, 0), src:'Statistik Austria, Abgestimmte Erwerbsstatistik 2024'},
  {id:'industrie', grp:'Wirtschaft', n:'Industrie', d:'Anteil Erwerbstätige in Industrie & Gewerbe (B–E), NUTS-3', ramp:'red', lvl:'n', f:n => n.sh.BE, u:v => pct(v), src:'Eurostat nama_10r_3empers'},
  {id:'agrar', grp:'Wirtschaft', n:'Land- & Forstwirtschaft', d:'Anteil Erwerbstätige (A), NUTS-3', ramp:'green', lvl:'n', f:n => n.sh.A, u:v => pct(v), src:'Eurostat nama_10r_3empers'},
  {id:'tourism', grp:'Tourismus', n:'Nächtigungen je EW', d:'Beherbergungsbetriebe 2025, NUTS-3', ramp:'blue', lvl:'n', log:true, f:n => n.nightsPer, u:v => fmt1(v) + ' je EW', src:'Eurostat tour_occ_nin3'},
  {id:'g51', grp:'Geschichte', n:'Wachstum seit 1951', d:'Volkszählung 1951 bis 31.10.2025, Gemeinde', ramp:'grow', lvl:'g', div:true, tf:v => Math.log(1 + v / 100), f:g => g.g51, u:v => sgn(v), src:'Statistik Austria, Volkszählungen seit 1869'},
  {id:'peak', grp:'Geschichte', n:'Höchststand der Bevölkerung', d:'In welchem Jahr die Gemeinde am größten war', ramp:'purple', lvl:'g', f:g => g.peak[0], u:v => 'Höchststand ' + Math.round(v), src:'Statistik Austria, Volkszählungen seit 1869 und Bevölkerung 2025'},
  {id:'forest', grp:'Land', n:'Wald', d:'Anteil der Hex-Fläche, 2021', ramp:'green', lvl:'h', f:h => h.lc.wald, u:v => pct(v, 0), src:'ESA WorldCover 2021'},
  {id:'farm', grp:'Land', n:'Ackerland', d:'Anteil der Hex-Fläche, 2021', ramp:'gold', lvl:'h', f:h => h.lc.acker, u:v => pct(v, 0), src:'ESA WorldCover 2021'},
  {id:'grass', grp:'Land', n:'Grünland & Almen', d:'Anteil der Hex-Fläche, 2021', ramp:'teal', lvl:'h', f:h => h.lc.gras, u:v => pct(v, 0), src:'ESA WorldCover 2021'},
  {id:'built', grp:'Land', n:'Verbaut', d:'Anteil der Hex-Fläche, 2021', ramp:'red', lvl:'h', f:h => h.lc.bau, u:v => pct(v, 0), src:'ESA WorldCover 2021'},
  {id:'elev', grp:'Land', n:'Seehöhe', d:'mittlere Höhe des Hex', ramp:'earth', lvl:'h', f:h => h.el, u:v => fmt(v) + ' m', src:'AWS Terrain Tiles (SRTM/EU-DEM)'},
  {id:'ice', grp:'Land', n:'Fels & Gletscher', d:'Anteil der Hex-Fläche, 2021', ramp:'ice', lvl:'h', f:h => h.lc.fels + h.lc.eis, u:v => pct(v, 0), src:'ESA WorldCover 2021'},
];
const LBY = {}; L.forEach(l => LBY[l.id] = l);
function lensValue(l, h) {
  if (l.lvl === 'h') return l.f(h);
  if (l.lvl === 'g') return l.f(h.g);
  if (l.lvl === 'b') return l.f(h.g.bez);
  if (l.lvl === 'n') return l.f(h.g.nuts);
}
function lensValueG(l, g) {
  if (l.lvl === 'g') return l.f(g);
  if (l.lvl === 'b') return l.f(g.bez);
  if (l.lvl === 'n') return l.f(g.nuts);
  if (l.lvl === 'h') { const hs = g.hexes.length ? g.hexes : (g.hexNear ? [g.hexNear] : []); return hs.length ? hs.reduce((s, h) => s + l.f(h), 0) / hs.length : null; }
}
function hexRGB(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function ramp(name, t) {
  const r = RAMPS[name]; t = Math.max(0, Math.min(1, t)) * (r.length - 1);
  const i = Math.min(r.length - 2, Math.floor(t)), f = t - i;
  const a = hexRGB(r[i]), b = hexRGB(r[i + 1]);
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`;
}
function prepLens(l) {
  if (l.id === 'terrain' || l.dom) return;
  const tf = l.tf || (v => v);
  const vals = H.map(h => lensValue(l, h)).filter(v => v != null && isFinite(v)).map(tf).sort((a, b) => a - b);
  const q = p => vals[Math.floor(p * (vals.length - 1))];
  let lo = q(0.02), hi = q(0.98);
  if (l.div) { const m = Math.max(Math.abs(lo), Math.abs(hi)); lo = -m; hi = m; }
  l.dom = [lo, hi]; l.min = vals[0]; l.max = vals[vals.length - 1];
  if (l.tf) { const inv = v => (Math.exp(v) - 1) * 100; l.domU = [inv(lo), inv(hi)]; l.minU = inv(l.min); l.maxU = inv(l.max); }
}
function lensT(l, v) {
  if (v == null || !isFinite(v)) return null;
  if (l.tf) v = l.tf(v);
  let [lo, hi] = l.dom;
  if (l.log) { lo = Math.log(Math.max(lo, 0.1)); hi = Math.log(Math.max(hi, 0.2)); v = Math.log(Math.max(v, 0.1)); }
  return (v - lo) / (hi - lo || 1);
}

/* ---------- Kanten (Grenzen) ---------- */
const EDGES = {nat:[], land:[], bez:[], gem:[]};
H.forEach(h => {
  nbrs(h).forEach(([c, r], d) => {
    const n = hexAt(c, r);
    const [a, b] = EDGE[d];
    const seg = [h.x + CORN[a][0], h.y + CORN[a][1], h.x + CORN[b][0], h.y + CORN[b][1]];
    if (!n) { EDGES.nat.push(seg); return; }
    if (n.i < h.i) return;
    if (n.g.land !== h.g.land) EDGES.land.push(seg);
    else if (n.g.bez !== h.g.bez) EDGES.bez.push(seg);
    else if (n.g !== h.g) EDGES.gem.push(seg);
  });
});
// Landesschwerpunkte für Beschriftung
const LANDC = {};
H.forEach(h => { const k = h.g.land; (LANDC[k] = LANDC[k] || {x:0, y:0, n:0}); LANDC[k].x += h.x; LANDC[k].y += h.y; LANDC[k].n++; });
Object.values(LANDC).forEach(o => { o.x /= o.n; o.y /= o.n; });
LANDC[3].y += 2.5; LANDC[9].y -= 2.2; LANDC[1].x += 1.2; LANDC[7].y -= 1;

/* Bundesländer-Aggregate */
const STATES = Object.keys(LAND).map(k => {
  k = +k;
  const gs = G.filter(g => g.land === k), bs = B.filter(b => b.land === k), ns = NU.filter(n => n.k.length === 5 && gs.some(g => g.nuts === n));
  const pop = gs.reduce((s, g) => s + g.p, 0), p20 = gs.reduce((s, g) => s + g.p20, 0);
  const al = bs.reduce((s, b) => s + b.al, 0), be = bs.reduce((s, b) => s + b.besch, 0);
  const area = gs.reduce((s, g) => s + g.area, 0);
  const gdpm = ns.reduce((s, n) => s + (n.gdpm || 0), 0), npop = ns.reduce((s, n) => s + n.pop, 0);
  const nights = ns.reduce((s, n) => s + (n.nights || 0), 0);
  const a65 = gs.reduce((s, g) => s + g.a65, 0);
  return {k, n:LAND[k], pop, grow:(pop / p20 - 1) * 100, alq: al / (al + be) * 100, area, dens: pop / area, gdph: gdpm * 1e6 / npop, nights, nightsPer: nights / npop, old: a65 / pop * 100, gems: gs.length, bez: bs.length};
});

/* ---------- Rangfolgen ---------- */
const byPop = [...G].sort((a, b) => b.p - a.p); byPop.forEach((g, i) => g.rkPop = i + 1);
const byGrow = [...G].filter(g => g.p >= 1000).sort((a, b) => (b.p / b.p20) - (a.p / a.p20)); byGrow.forEach((g, i) => g.rkGrow = i + 1);
const byDens = [...G].sort((a, b) => b.p / b.area - a.p / a.area); byDens.forEach((g, i) => g.rkDens = i + 1);
const byInc = [...B].filter(b => b.brutto).sort((a, b) => b.brutto - a.brutto); byInc.forEach((b, i) => b.rkInc = i + 1);

/* Gemeindetyp */
G.forEach(g => {
  const hasUni = g.pois.some(p => p.t === 'uni'), ski = g.pois.some(p => p.t === 'ski');
  const stat = /\(Stadt\)|Stadt$|^Wien$/.test(g.bez.n) && g.p > 9000 && g.bez.gems.length === 1;
  let t;
  if (g.k === '90001') t = 'Bundeshauptstadt';
  else if (CAPITALS[g.k]) t = 'Landeshauptstadt';
  else if (hasUni && g.p > 10000) t = 'Universitätsstadt';
  else if (stat) t = 'Statutarstadt';
  else if (ski && g.nuts.nightsPer > 25) t = 'Wintersportort';
  else if (g.nuts.sh.BE >= 25 && g.p >= 5000) t = 'Industriestandort';
  else if (g.p >= 10000) t = 'Stadt';
  else if (g.nuts.nightsPer > 40) t = 'Tourismusgemeinde';
  else if (g.p < 2000) t = 'Landgemeinde';
  else t = 'Gemeinde';
  g.type = t;
});

/* ---------- Sprites ---------- */
function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
const SPR = {};
SPR.conifer = [0, 1, 2].map(v => mk(32, 48, (x) => {
  const g = ['#1f4d2b', '#245a30', '#1b4426'][v];
  x.fillStyle = '#4a3420'; x.fillRect(14, 36, 4, 10);
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(17, 45, 10, 3, 0, 0, 7); x.fill();
  for (let i = 0; i < 3; i++) { x.fillStyle = i === 0 ? g : (i === 1 ? '#2e6b3a' : '#3a7d45');
    x.beginPath(); x.moveTo(16, 4 + i * 9); x.lineTo(4 + i, 26 + i * 6); x.lineTo(28 - i, 26 + i * 6); x.closePath(); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(16, 5); x.lineTo(10, 30); x.lineTo(16, 28); x.fill();
}));
SPR.leaf = [0, 1, 2].map(v => mk(36, 40, (x) => {
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(19, 37, 11, 3, 0, 0, 7); x.fill();
  x.fillStyle = '#5a3d22'; x.fillRect(16, 24, 4, 13);
  const c = [['#3f7f34', '#5aa045'], ['#4b8a2f', '#73b04a'], ['#356f30', '#4f9440']][v];
  [[18, 16, 11], [11, 20, 8], [25, 20, 8]].forEach(([cx, cy, r], i) => { x.fillStyle = i ? c[0] : c[1]; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); });
  x.fillStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.arc(15, 12, 5, 0, 7); x.fill();
}));
SPR.mountain = [0, 1].map(v => mk(64, 48, (x) => {
  x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(34, 45, 28, 4, 0, 0, 7); x.fill();
  const pk = v ? [[2, 46], [20, 14], [30, 26], [42, 6], [62, 46]] : [[4, 46], [30, 6], [60, 46]];
  x.fillStyle = '#7d756c'; x.beginPath(); pk.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill();
  x.fillStyle = '#5c554e'; x.beginPath();
  const top = v ? [42, 6] : [30, 6]; x.moveTo(top[0], top[1]); x.lineTo(62, 46); x.lineTo(top[0] - 2, 46); x.closePath(); x.fill();
}));
SPR.snowpeak = [0, 1].map(v => mk(64, 48, (x) => {
  x.drawImage(SPR.mountain[v], 0, 0);
  const top = v ? [42, 6] : [30, 6];
  x.fillStyle = '#f4f7fb'; x.beginPath(); x.moveTo(top[0], top[1]); x.lineTo(top[0] - 9, top[1] + 13); x.lineTo(top[0] - 3, top[1] + 10); x.lineTo(top[0] + 1, top[1] + 15); x.lineTo(top[0] + 5, top[1] + 10); x.lineTo(top[0] + 9, top[1] + 13); x.closePath(); x.fill();
  if (v) { x.beginPath(); x.moveTo(20, 14); x.lineTo(15, 22); x.lineTo(20, 20); x.lineTo(24, 21); x.closePath(); x.fill(); }
}));
SPR.hill = mk(56, 28, (x) => {
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(28, 25, 26, 3, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(70,90,40,.55)'; x.beginPath(); x.moveTo(2, 25); x.quadraticCurveTo(18, 2, 34, 25); x.fill();
  x.fillStyle = 'rgba(90,110,50,.55)'; x.beginPath(); x.moveTo(20, 25); x.quadraticCurveTo(38, 6, 54, 25); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 2; x.beginPath(); x.moveTo(8, 18); x.quadraticCurveTo(16, 7, 22, 12); x.stroke();
});
SPR.field = [0, 1, 2].map(v => mk(40, 24, (x) => {
  const cs = [['#d9c35a', '#c2a94a'], ['#b5c75a', '#9fb34c'], ['#cf9d52', '#b98845']][v];
  x.save(); x.transform(1, 0, -0.5, 1, 10, 0);
  x.fillStyle = cs[0]; x.fillRect(2, 3, 26, 18);
  x.strokeStyle = cs[1]; x.lineWidth = 1.4; for (let i = 6; i < 28; i += 4) { x.beginPath(); x.moveTo(i, 3); x.lineTo(i, 21); x.stroke(); }
  x.restore();
}));
SPR.house = mk(40, 36, (x) => {
  [[6, 14, '#e9e1cf', '#b34a3a'], [20, 18, '#ddd3bd', '#8f3b2f'], [12, 22, '#f1ead8', '#a8473a']].forEach(([px, py, w, r]) => {
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(px + 2, py + 11, 13, 3);
    x.fillStyle = w; x.fillRect(px, py, 12, 10);
    x.fillStyle = r; x.beginPath(); x.moveTo(px - 2, py); x.lineTo(px + 6, py - 7); x.lineTo(px + 14, py); x.closePath(); x.fill();
    x.fillStyle = '#5a6f80'; x.fillRect(px + 4, py + 4, 3, 3);
  });
});
SPR.glacier = mk(50, 30, (x) => {
  x.strokeStyle = 'rgba(120,160,200,.7)'; x.lineWidth = 1.5;
  [[6, 8, 20, 14], [22, 6, 40, 12], [12, 18, 30, 24], [30, 18, 44, 22]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2, b + 5, c, d); x.stroke(); });
});
SPR.wave = mk(30, 16, (x) => {
  x.strokeStyle = 'rgba(220,240,255,.45)'; x.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) { x.beginPath(); x.moveTo(3, 6 + i * 6); x.quadraticCurveTo(9, 2 + i * 6, 15, 6 + i * 6); x.quadraticCurveTo(21, 10 + i * 6, 27, 6 + i * 6); x.stroke(); }
});
SPR.city = [0, 1, 2, 3].map(v => mk(80, 64, (x) => {
  const n = [5, 8, 12, 16][v];
  const rnd = mulberry(v * 99 + 7);
  const bs = [];
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = rnd() * (10 + v * 5); bs.push([40 + Math.cos(a) * r * 1.4, 44 + Math.sin(a) * r * 0.7]); }
  bs.sort((a, b) => a[1] - b[1]);
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(40, 50, 16 + v * 7, 6 + v * 2, 0, 0, 7); x.fill();
  bs.forEach(([px, py], i) => {
    const tall = v >= 2 && rnd() < 0.35, w = 7 + rnd() * 4, hh = tall ? 16 + rnd() * 18 : 7 + rnd() * 6;
    x.fillStyle = tall ? ['#9fb6c8', '#b6c6d3', '#8aa0b3'][i % 3] : ['#efe6d2', '#e6dac0', '#f4ecdc'][i % 3];
    x.fillRect(px - w / 2, py - hh, w, hh);
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(px + w / 2 - 2, py - hh, 2, hh);
    if (!tall) { x.fillStyle = ['#b04a3a', '#9b3d30', '#c05a45'][i % 3]; x.beginPath(); x.moveTo(px - w / 2 - 1, py - hh); x.lineTo(px, py - hh - 5); x.lineTo(px + w / 2 + 1, py - hh); x.fill(); }
    else { x.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 3; k < hh - 2; k += 4) x.fillRect(px - w / 2 + 1.5, py - hh + k, w - 4, 1.2); }
  });
  if (v >= 1) { x.fillStyle = '#d9c9a0'; x.fillRect(38, 20 - v * 3, 4, 20 + v * 3); x.beginPath(); x.moveTo(37, 20 - v * 3); x.lineTo(40, 10 - v * 4); x.lineTo(43, 20 - v * 3); x.fillStyle = '#4c6b4a'; x.fill(); }
}));
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
H.forEach(h => { h.rnd = mulberry(h.c * 7919 + h.r * 104729)(); h.seed = h.c * 7919 + h.r * 104729; });

/* Grundfarben */
const LCCOL = {wald:[84,128,64], gras:[150,180,96], acker:[210,196,118], bau:[184,172,148], fels:[160,150,138], eis:[238,244,250], wasser:[70,130,185], busch:[140,162,88], feucht:[104,148,116]};
H.forEach(h => {
  let r = 0, g = 0, b = 0, s = 0;
  LC.forEach(k => { const w = h.lc[k]; if (!w) return; const c = LCCOL[k]; r += c[0] * w; g += c[1] * w; b += c[2] * w; s += w; });
  if (!s) { r = 140; g = 160; b = 90; s = 1; }
  r /= s; g /= s; b /= s;
  if (h.mount) { const m = 0.5; r = r * (1 - m) + 160 * m; g = g * (1 - m) + 148 * m; b = b * (1 - m) + 132 * m; }
  if (h.emax > 2900 || h.glacier) { const m = h.glacier ? 0.75 : 0.35; r = r * (1 - m) + 235 * m; g = g * (1 - m) + 240 * m; b = b * (1 - m) + 246 * m; }
  if (h.water) { r = 64; g = 128; b = 186; }
  const sh = h.water ? 0 : h.shade * (h.mount ? 34 : 22) + (h.rnd - 0.5) * 10;
  h.col = `rgb(${Math.round(r + sh)},${Math.round(g + sh)},${Math.round(b + sh)})`;
  h.colDark = `rgb(${Math.round((r + sh) * 0.82)},${Math.round((g + sh) * 0.82)},${Math.round((b + sh) * 0.82)})`;
});

/* ---------- Kamera ---------- */
const cv = $('#map'), ctx = cv.getContext('2d');
let W = 0, Hh = 0, DPR = 1;
const cam = {x: 0, y: 0, s: 6};
const WORLD = {x0: -1, y0: -1, x1: D.meta.cols * SQ3 + 1, y1: D.meta.rows * 1.5 + 1};
{ let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; H.forEach(h => { a = Math.min(a, h.x); b = Math.min(b, h.y); c = Math.max(c, h.x); d = Math.max(d, h.y); }); Object.assign(WORLD, {x0:a - 2, y0:b - 2, x1:c + 2, y1:d + 2}); }
// Manche Browser (Vorschauen, Browser in Apps) melden beim Laden kurz eine
// Fenstergröße von 0. Daraus würde ein negativer Zoom und die Karte stünde auf
// dem Kopf. Dann wartet fit() auf resize() und holt die Anpassung dort nach.
let fitted = false;
function fit() {
  if (W < 100 || Hh < 100) return;
  const pw = Math.max(60, W - (W < 700 ? 12 : 140)), ph = Math.max(60, Hh - 46 - (W < 700 ? 150 : 130));
  cam.s = Math.min(pw / (WORLD.x1 - WORLD.x0), ph / (WORLD.y1 - WORLD.y0));
  cam.x = (WORLD.x0 + WORLD.x1) / 2; cam.y = (WORLD.y0 + WORLD.y1) / 2 + 12 / cam.s;
  fitted = true;
}
const sx = x => (x - cam.x) * cam.s + W / 2;
const sy = y => (y - cam.y) * cam.s + Hh / 2 + 10;
const wx = px => (px - W / 2) / cam.s + cam.x;
const wy = py => (py - Hh / 2 - 10) / cam.s + cam.y;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; Hh = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(Hh * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!fitted) fit();
  req();
}

/* ---------- Zustand ---------- */
const S = {lens: 'terrain', sel: null, hover: null, layers: {rivers: true, rails: true, roads: true, bez: true, labels: true}, res: true, resOn: Object.fromEntries(Object.keys(POI_T).map(k => [k, true]))};

/* ---------- Zeichnen ---------- */
let raf = 0;
function req() { if (!raf) raf = requestAnimationFrame(draw); }
function hexPath(x, y, r) {
  ctx.moveTo(x + CORN[0][0] * r, y + CORN[0][1] * r);
  for (let i = 1; i < 6; i++) ctx.lineTo(x + CORN[i][0] * r, y + CORN[i][1] * r);
  ctx.closePath();
}
function drawLines(arr, pred) {
  for (const [n, pts] of arr) {
    if (pred && !pred(n)) continue;
    ctx.beginPath();
    ctx.moveTo(sx(pts[0][0]), sy(pts[0][1]));
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(sx(pts[i][0]), sy(pts[i][1]), sx(mx), sy(my));
    }
    const l = pts[pts.length - 1]; ctx.lineTo(sx(l[0]), sy(l[1]));
    ctx.stroke();
  }
}
function edgesStroke(list) {
  ctx.beginPath();
  for (const e of list) { ctx.moveTo(sx(e[0]), sy(e[1])); ctx.lineTo(sx(e[2]), sy(e[3])); }
  ctx.stroke();
}
function draw() {
  raf = 0;
  const s = cam.s, lens = LBY[S.lens], terr = S.lens === 'terrain';
  // Hintergrund
  const bg = ctx.createRadialGradient(W / 2, Hh / 2, 50, W / 2, Hh / 2, Math.max(W, Hh) * 0.75);
  bg.addColorStop(0, '#1a2c40'); bg.addColorStop(1, '#0c1520');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, Hh);
  // Nachbarländer: schwaches Hexraster
  if (s > 3) {
    ctx.strokeStyle = 'rgba(120,150,190,.07)'; ctx.lineWidth = 1;
    const c0 = Math.floor(wx(0) / SQ3) - 1, c1 = Math.ceil(wx(W) / SQ3) + 1, r0 = Math.floor(wy(0) / 1.5) - 1, r1 = Math.ceil(wy(Hh) / 1.5) + 1;
    if ((c1 - c0) * (r1 - r0) < 30000) {
      ctx.beginPath();
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { if (hexAt(c, r)) continue; const x = c * SQ3 + (r & 1 ? SQ3 / 2 : 0), y = r * 1.5; hexPath(sx(x), sy(y), s * 0.98); }
      ctx.stroke();
    }
  }
  ctx.font = `600 ${Math.max(11, Math.min(22, s * 1.6))}px ${getComputedStyle(document.body).getPropertyValue('--serif')}`;
  ctx.fillStyle = 'rgba(160,185,215,.28)'; ctx.textAlign = 'center';
  if (s > 2.5) D.neigh.forEach(([n, x, y]) => ctx.fillText(n.split('').join(' '), sx(x), sy(y)));

  // Sichtbare Hexes
  const vis = [], pad = 2;
  const vx0 = wx(-pad * s), vx1 = wx(W + pad * s), vy0 = wy(-pad * s), vy1 = wy(Hh + pad * s);
  for (const h of H) if (h.x > vx0 && h.x < vx1 && h.y > vy0 && h.y < vy1) vis.push(h);
  // Schatten unter dem Land
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.fillStyle = '#2b3a2a';
  ctx.beginPath(); for (const h of vis) hexPath(sx(h.x), sy(h.y), s * 1.02); ctx.fill(); ctx.restore();
  // Füllung
  const rr = s * 1.012;
  for (const h of vis) {
    let col;
    if (terr) col = h.col;
    else {
      const t = lensT(lens, lensValue(lens, h));
      col = t == null ? '#3a4656' : ramp(lens.ramp, t);
    }
    ctx.fillStyle = col; ctx.beginPath(); hexPath(sx(h.x), sy(h.y), rr); ctx.fill();
  }
  // Hex-Konturen
  if (s > 7) {
    ctx.strokeStyle = terr ? 'rgba(0,0,0,.10)' : 'rgba(0,0,0,.16)'; ctx.lineWidth = 1;
    ctx.beginPath(); for (const h of vis) hexPath(sx(h.x), sy(h.y), s); ctx.stroke();
  }
  // Seen (NE-Polygone) im Gelände
  if (terr) {
    ctx.fillStyle = '#4682bd'; ctx.strokeStyle = 'rgba(200,230,255,.5)'; ctx.lineWidth = 1.2;
    D.lakes.forEach(([n, pts]) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(sx(p[0]), sy(p[1])) : ctx.moveTo(sx(p[0]), sy(p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  }
  // Dekoration
  if (terr && s >= 5) decorate(vis, s);
  // Gemeindegrenzen (sehr nah)
  if (s > 28) { ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); edgesStroke(EDGES.gem); ctx.setLineDash([]); }
  // Bezirksgrenzen
  if (S.layers.bez && s > 9) { ctx.strokeStyle = terr ? 'rgba(40,30,10,.45)' : 'rgba(0,0,0,.35)'; ctx.lineWidth = Math.min(2, s / 10); ctx.setLineDash([4, 3]); edgesStroke(EDGES.bez); ctx.setLineDash([]); }
  // Flüsse
  if (S.layers.rivers) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(20,50,90,.55)'; ctx.lineWidth = Math.max(2, s * 0.32) + 2; drawLines(D.rivers);
    ctx.strokeStyle = '#4f9ad6'; ctx.lineWidth = Math.max(1.6, s * 0.32); drawLines(D.rivers);
    ctx.lineWidth = Math.max(2.5, s * 0.55); drawLines(D.rivers, n => n === 'Donau');
  }
  // Bahn
  if (S.layers.rails && s > 4) {
    ctx.strokeStyle = 'rgba(40,28,18,.85)'; ctx.lineWidth = Math.max(1.4, s * 0.14); ctx.setLineDash([]); drawLines(D.rails);
    if (s > 12) { ctx.strokeStyle = '#d8c7a3'; ctx.lineWidth = Math.max(1, s * 0.06); ctx.setLineDash([s * 0.3, s * 0.3]); drawLines(D.rails); ctx.setLineDash([]); }
  }
  // Autobahn
  if (S.layers.roads && s > 4) {
    ctx.strokeStyle = 'rgba(60,30,10,.6)'; ctx.lineWidth = Math.max(2, s * 0.2) + 1.5; drawLines(D.roads);
    ctx.strokeStyle = '#f2b45a'; ctx.lineWidth = Math.max(1.4, s * 0.2); drawLines(D.roads);
  }
  // Landesgrenzen
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = Math.max(2.5, s * 0.28) + 2; edgesStroke(EDGES.land);
  ctx.strokeStyle = '#efe1b8'; ctx.lineWidth = Math.max(1.5, s * 0.22); ctx.setLineDash([Math.max(4, s * 0.8), Math.max(3, s * 0.5)]); edgesStroke(EDGES.land); ctx.setLineDash([]);
  // Staatsgrenze
  ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = Math.max(4, s * 0.42) + 3; edgesStroke(EDGES.nat);
  ctx.strokeStyle = '#e2b65a'; ctx.lineWidth = Math.max(2.5, s * 0.36); edgesStroke(EDGES.nat);
  ctx.strokeStyle = 'rgba(255,240,200,.6)'; ctx.lineWidth = Math.max(1, s * 0.1); edgesStroke(EDGES.nat);
  // Auswahl
  if (S.sel) drawSel();
  // Hover
  if (S.hover && !S.drag) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); hexPath(sx(S.hover.x), sy(S.hover.y), s); ctx.stroke(); }
  // Landesnamen
  if (S.layers.labels) drawStateLabels();
  // Ressourcen
  if (S.res && s > 4.5) drawPois();
  // Städte
  drawCities();
  drawMini();
}
function decorate(vis, s) {
  const big = s > 14;
  for (const h of vis) {
    const X = sx(h.x), Y = sy(h.y), rnd = mulberry(h.seed);
    if (h.water) { if (s > 8) ctx.drawImage(SPR.wave, X - s * 0.5, Y - s * 0.25, s, s * 0.5); continue; }
    if (h.glacier) { ctx.drawImage(SPR.glacier, X - s * 0.6, Y - s * 0.35, s * 1.2, s * 0.7); }
    if (h.mount) {
      const snow = h.emax > 2600;
      const v = h.seed & 1, spr = (snow ? SPR.snowpeak : SPR.mountain)[v];
      const k = 1.5 + Math.min(0.5, h.esd / 1200);
      ctx.drawImage(spr, X - s * k * 0.66, Y - s * k * 0.7, s * k * 1.33, s * k);
      if (big && h.lc.wald > 30) { for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, d = 0.45 + rnd() * 0.3; const tx = X + Math.cos(a) * d * s, ty = Y + Math.abs(Math.sin(a)) * d * s * 0.8 + s * 0.2; ctx.drawImage(SPR.conifer[i % 3], tx - s * 0.13, ty - s * 0.38, s * 0.26, s * 0.38); } }
      continue;
    }
    if (h.hill) ctx.drawImage(SPR.hill, X - s * 0.75, Y - s * 0.2, s * 1.5, s * 0.75);
    if (h.urban && s > 7) { ctx.drawImage(SPR.house, X - s * 0.5, Y - s * 0.5, s, s * 0.9); continue; }
    if (h.forest) {
      const n = Math.round((big ? 7 : 4) * h.lc.wald / 100) + 1, con = h.el > 650;
      const pts = [];
      for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.62; pts.push([X + Math.cos(a) * d * s, Y + Math.sin(a) * d * s * 0.85]); }
      pts.sort((a, b) => a[1] - b[1]);
      pts.forEach(([tx, ty], i) => {
        const useC = con ? rnd() < 0.8 : rnd() < 0.25;
        if (useC) ctx.drawImage(SPR.conifer[i % 3], tx - s * 0.17, ty - s * 0.48, s * 0.34, s * 0.51);
        else ctx.drawImage(SPR.leaf[i % 3], tx - s * 0.2, ty - s * 0.42, s * 0.4, s * 0.45);
      });
    } else if (h.farm) {
      const n = big ? 3 : 2;
      for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = rnd() * 0.45; ctx.drawImage(SPR.field[(h.seed + i) % 3], X + Math.cos(a) * d * s - s * 0.35, Y + Math.sin(a) * d * s * 0.7 - s * 0.2, s * 0.7, s * 0.42); }
    } else if (big && h.lc.gras > 40) {
      ctx.strokeStyle = 'rgba(60,100,30,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < 5; i++) { const tx = X + (rnd() - 0.5) * s * 1.1, ty = Y + (rnd() - 0.5) * s; ctx.moveTo(tx, ty); ctx.lineTo(tx - 2, ty - s * 0.12); ctx.moveTo(tx, ty); ctx.lineTo(tx + 2, ty - s * 0.12); }
      ctx.stroke();
    }
  }
}
function drawSel() {
  const g = S.sel, s = cam.s;
  const hs = g.hexes.length ? g.hexes : (g.hexNear ? [g.hexNear] : []);
  ctx.fillStyle = 'rgba(255,230,140,.18)';
  ctx.beginPath(); hs.forEach(h => hexPath(sx(h.x), sy(h.y), s)); ctx.fill();
  ctx.strokeStyle = '#ffe9a6'; ctx.lineWidth = 2.5; ctx.shadowColor = 'rgba(255,220,120,.8)'; ctx.shadowBlur = 8;
  ctx.beginPath();
  hs.forEach(h => nbrs(h).forEach(([c, r], d) => { const n = hexAt(c, r); if (n && n.g === g) return; const [a, b] = EDGE[d]; ctx.moveTo(sx(h.x + CORN[a][0]), sy(h.y + CORN[a][1])); ctx.lineTo(sx(h.x + CORN[b][0]), sy(h.y + CORN[b][1])); }));
  ctx.stroke(); ctx.shadowBlur = 0;
}
function drawStateLabels() {
  const s = cam.s; if (s > 26 || s < 2.2) return;
  const fs = Math.max(11, Math.min(46, s * 2.6));
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `400 ${fs}px ${getComputedStyle(document.body).getPropertyValue('--serif')}`;
  Object.entries(LANDC).forEach(([k, c]) => {
    const t = LAND[k].toUpperCase();
    const txt = s < 5 && t.length > 10 ? t : t.split('').join(String.fromCharCode(8202));
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,20,10,.35)'; ctx.fillStyle = 'rgba(255,248,225,.62)';
    ctx.strokeText(txt, sx(c.x), sy(c.y)); ctx.fillText(txt, sx(c.x), sy(c.y));
  });
  ctx.restore();
}
const CITY_HIT = [];
function cityVisible(g, s) {
  if (CAPITALS[g.k]) return true;
  if (s < 5) return g.p >= 40000;
  if (s < 8) return g.p >= 20000;
  if (s < 13) return g.p >= 9000;
  if (s < 20) return g.p >= 5000;
  if (s < 30) return g.p >= 2500;
  if (s < 45) return g.p >= 1000;
  return true;
}
function drawCities() {
  const s = cam.s; CITY_HIT.length = 0;
  const list = byPop.filter(g => cityVisible(g, s) && sx(g.x) > -100 && sx(g.x) < W + 100 && sy(g.y) > -60 && sy(g.y) < Hh + 60);
  // Stadt-Sprites
  if (S.lens === 'terrain') {
    for (const g of [...list].sort((a, b) => a.y - b.y)) {
      const v = g.p > 500000 ? 3 : g.p > 80000 ? 2 : g.p > 15000 ? 1 : 0;
      const k = s * (0.9 + v * 0.35);
      if (s < 4 && v < 2) continue;
      ctx.drawImage(SPR.city[v], sx(g.x) - k * 0.75, sy(g.y) - k * 0.8, k * 1.5, k * 1.2);
    }
  } else {
    for (const g of list) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx(g.x), sy(g.y), Math.max(2.5, Math.min(6, s * 0.18)), 0, 7); ctx.fill(); ctx.stroke(); }
  }
  // Banner (kollisionsfrei, größte zuerst)
  const placed = [];
  const fsz = Math.max(10.5, Math.min(14, 9 + s * 0.12));
  ctx.textBaseline = 'middle';
  for (const g of list) {
    const name = g.n.length > 22 ? g.n.replace(/ (an|am|im|in|bei|ob|unter) .*$/i, '') : g.n;
    const capital = CAPITALS[g.k];
    ctx.font = `700 ${fsz * 0.86}px system-ui,sans-serif`;
    const popTxt = short(g.p); const pw = ctx.measureText(popTxt).width + 16;
    ctx.font = `600 ${fsz}px ${getComputedStyle(document.body).getPropertyValue('--serif')}`;
    const label = (capital ? '★ ' : '') + name.toUpperCase();
    const nw = ctx.measureText(label).width + 18;
    const bw = pw + nw, bh = fsz + 9;
    const bx = sx(g.x) - bw / 2, by = sy(g.y) - s * 0.9 - bh - 2;
    const box = [bx - 3, by - 3, bx + bw + 3, by + bh + 3];
    if (placed.some(p => !(box[2] < p[0] || box[0] > p[2] || box[3] < p[1] || box[1] > p[3]))) continue;
    placed.push(box);
    const grow = (g.p / g.p20 - 1) * 100;
    const pc = grow > 3 ? '#3d8b4f' : grow > 0 ? '#5a8c6a' : grow > -3 ? '#7c6a5a' : '#8a4a40';
    // Popfeld
    ctx.fillStyle = 'rgba(0,0,0,.45)'; rrect(bx + 1, by + 2, bw, bh, 5); ctx.fill();
    ctx.fillStyle = pc; rrect(bx, by, pw + 6, bh, 5); ctx.fill();
    ctx.fillStyle = S.sel === g ? '#4a3a18' : '#16202c'; rrect(bx + pw, by, nw, bh, [0, 5, 5, 0]); ctx.fill();
    ctx.strokeStyle = S.sel === g ? '#ffe9a6' : (capital ? '#e2b65a' : 'rgba(226,182,90,.55)'); ctx.lineWidth = capital || S.sel === g ? 1.6 : 1;
    rrect(bx, by, bw, bh, 5); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = `700 ${fsz * 0.86}px system-ui,sans-serif`; ctx.fillText(popTxt, bx + pw / 2, by + bh / 2 + 0.5);
    ctx.font = `600 ${fsz}px ${getComputedStyle(document.body).getPropertyValue('--serif')}`;
    ctx.fillStyle = capital ? '#ffe39a' : '#eef2f7'; ctx.fillText(label, bx + pw + nw / 2, by + bh / 2 + 1);
    // Stiel
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx(g.x), by + bh); ctx.lineTo(sx(g.x), sy(g.y) - s * 0.2); ctx.stroke();
    CITY_HIT.push([box, g]);
  }
}
function rrect(x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}
const POI_HIT = [];
function drawPois() {
  const s = cam.s, r = Math.max(5, Math.min(12, s * 0.36)); POI_HIT.length = 0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const minSep = s < 8 ? 3.2 : s < 14 ? 1.4 : 0.4; const shown = [];
  for (const p of POIS) {
    if (!S.resOn[p.t]) continue;
    if (p.t === 'peak' && s < 18) continue;
    if (shown.some(q => Math.abs(q.x - p.x) < minSep && Math.abs(q.y - p.y) < minSep)) continue;
    const X = sx(p.x), Y = sy(p.y); if (X < -20 || X > W + 20 || Y < -20 || Y > Hh + 20) continue;
    shown.push(p);
    const t = POI_T[p.t];
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(X + 1, Y + 2, r, 0, 7); ctx.fill();
    ctx.fillStyle = t.c; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2b2010'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y, r - 2, 0, 7); ctx.stroke();
    ctx.fillStyle = t.fg; ctx.font = `700 ${r * 1.15}px system-ui,sans-serif`; ctx.fillText(t.g, X, Y + 0.5);
    POI_HIT.push([X, Y, r, p]);
  }
}

/* ---------- Minimap ---------- */
const mm = $('#minimap'), mx = mm.getContext('2d');
let mmBase = null;
function buildMini() {
  const c = document.createElement('canvas'); c.width = 440; c.height = 260; const x = c.getContext('2d');
  const k = Math.min(420 / (WORLD.x1 - WORLD.x0), 240 / (WORLD.y1 - WORLD.y0));
  mmBase = {c, k, ox: (440 - (WORLD.x1 - WORLD.x0) * k) / 2, oy: (260 - (WORLD.y1 - WORLD.y0) * k) / 2};
  x.fillStyle = '#0c1520'; x.fillRect(0, 0, 440, 260);
  H.forEach(h => { x.fillStyle = h.col; x.beginPath(); x.arc(mmBase.ox + (h.x - WORLD.x0) * k, mmBase.oy + (h.y - WORLD.y0) * k, k * 1.05, 0, 7); x.fill(); });
}
function drawMini() {
  if (!mmBase || mm.offsetParent === null) return;
  mm.width = 440; mm.height = 260;
  mx.drawImage(mmBase.c, 0, 0);
  const k = mmBase.k, X = v => mmBase.ox + (v - WORLD.x0) * k, Y = v => mmBase.oy + (v - WORLD.y0) * k;
  mx.strokeStyle = '#ffe9a6'; mx.lineWidth = 3;
  mx.strokeRect(X(wx(0)), Y(wy(46)), (W / cam.s) * k, ((Hh - 46) / cam.s) * k);
}
mm.addEventListener('click', e => {
  const r = mm.getBoundingClientRect(), k = mmBase.k * r.width / 440;
  cam.x = WORLD.x0 + (e.clientX - r.left - mmBase.ox * r.width / 440) / k;
  cam.y = WORLD.y0 + (e.clientY - r.top - mmBase.oy * r.height / 260) / k;
  req(); saveHash();
});

/* ---------- Interaktion ---------- */
let drag = null;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); drag = {x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false}; });
cv.addEventListener('pointermove', e => {
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; S.drag = true; cv.classList.add('drag'); hideTip(); }
    if (drag.moved) { cam.x = drag.cx - dx / cam.s; cam.y = drag.cy - dy / cam.s; req(); }
    return;
  }
  hoverAt(e.clientX, e.clientY);
});
cv.addEventListener('pointerup', e => {
  const wasDrag = drag && drag.moved; drag = null; S.drag = false; cv.classList.remove('drag');
  if (wasDrag) { saveHash(); return; }
  clickAt(e.clientX, e.clientY);
});
cv.addEventListener('pointerleave', () => { S.hover = null; hideTip(); req(); });
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, {passive: false});
cv.addEventListener('dblclick', e => zoomAt(e.clientX, e.clientY, 2));
// Pinch
const touches = new Map(); let pinch0 = null;
cv.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [a, b] = e.touches; pinch0 = {d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: cam.s}; drag = null; } }, {passive: true});
cv.addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch0) { const [a, b] = e.touches; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); const f = pinch0.s * d / pinch0.d / cam.s; zoomAt((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2, f); } }, {passive: true});
cv.addEventListener('touchend', () => { pinch0 = null; touches.clear(); }, {passive: true});
function zoomAt(px, py, f) {
  const x = wx(px), y = wy(py);
  cam.s = Math.max(1, Math.min(90, cam.s * f));
  cam.x = x - (px - W / 2) / cam.s; cam.y = y - (py - Hh / 2 - 10) / cam.s;
  req(); clearTimeout(zoomAt.t); zoomAt.t = setTimeout(saveHash, 300);
}
function hitCity(px, py) { for (let i = CITY_HIT.length - 1; i >= 0; i--) { const [b, g] = CITY_HIT[i]; if (px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3]) return g; } return null; }
function hitPoi(px, py) { for (const [X, Y, r, p] of POI_HIT) if ((px - X) ** 2 + (py - Y) ** 2 <= r * r) return p; return null; }
function hoverAt(px, py) {
  const c = hitCity(px, py), p = !c && S.res ? hitPoi(px, py) : null;
  const h = hexFromWorld(wx(px), wy(py));
  if (h !== S.hover) { S.hover = h; req(); }
  cv.style.cursor = c || p ? 'pointer' : '';
  if (p) return showTip(px, py, `<b>${esc(p.n)}</b><br><small>${esc(POI_T[p.t].n.replace(/e$/, ''))}${p.v && p.t === 'peak' ? ' · ' + fmt(+p.v) + ' m' : ''}${p.v && (p.t === 'hydro' || p.t === 'wind') ? ' · ' + fmt1(+p.v) + ' MW' : ''}</small><br><small>Gemeinde ${esc(p.g ? p.g.n : '–')}</small>`);
  const g = c || (h && h.g);
  if (!g) return hideTip();
  const l = LBY[S.lens];
  let line = '';
  if (S.lens !== 'terrain') { const v = c ? lensValueG(l, g) : lensValue(l, h); line = `<br><span class="v">${esc(l.u(v))}</span> <small>${esc(l.n)}${l.lvl === 'b' ? ' (Bezirk)' : l.lvl === 'n' ? ' (Region)' : l.lvl === 'h' ? ' (Hex)' : ''}</small>`; }
  else if (h && !c) line = `<br><small>${terrainName(h)} · ${fmt(h.el)} m</small>`;
  showTip(px, py, `<b>${esc(g.n)}</b> <small>${esc(short(g.p))} EW</small><br><small>${esc(g.bez.n)} · ${LAND[g.land]}</small>${line}`);
}
function terrainName(h) {
  if (h.water) return 'See';
  if (h.glacier) return 'Gletscher';
  const rel = h.mount ? 'Hochgebirge' : h.hill ? 'Hügel- und Bergland' : 'Flachland';
  const cov = h.urban ? 'verbaut' : h.forest ? 'Wald' : h.farm ? 'Ackerland' : h.lc.gras > 35 ? 'Grünland' : h.lc.fels > 20 ? 'Fels' : 'gemischt';
  return rel + ', ' + cov;
}
function clickAt(px, py) {
  const c = hitCity(px, py); if (c) return select(c, false);
  const p = S.res ? hitPoi(px, py) : null; if (p && p.g) return select(p.g, false, p);
  const h = hexFromWorld(wx(px), wy(py));
  if (h) select(h.g, false); else closePanel();
}
const tip = $('#tooltip');
function showTip(px, py, html) { tip.innerHTML = html; tip.hidden = false; const r = tip.getBoundingClientRect(); tip.style.left = Math.min(W - r.width - 8, px + 14) + 'px'; tip.style.top = Math.min(Hh - r.height - 8, py + 14) + 'px'; }
function hideTip() { tip.hidden = true; }

/* ---------- Panel ---------- */
const panel = $('#panel'), pb = $('#panelBody');
let tab = 'menschen';
function flyTo(x, y, s) {
  const from = {x: cam.x, y: cam.y, s: cam.s}, to = {x, y: y, s: s || Math.max(cam.s, 16)};
  const off = panel.hidden || W < 800 ? 0 : 210 / to.s;
  to.x += off;
  const t0 = performance.now();
  (function step(t) {
    const k = Math.min(1, (t - t0) / 450), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    cam.x = from.x + (to.x - from.x) * e; cam.y = from.y + (to.y - from.y) * e; cam.s = from.s * Math.pow(to.s / from.s, e);
    req(); if (k < 1) requestAnimationFrame(step); else saveHash();
  })(t0);
}
function select(g, fly, poi) {
  S.sel = g; panel.hidden = false; renderPanel(poi); req();
  if (fly) flyTo(g.x, g.y, Math.max(cam.s, g.p > 100000 ? 14 : 22)); else saveHash();
}
function closePanel() { S.sel = null; panel.hidden = true; req(); saveHash(); }
$('#panelClose').addEventListener('click', closePanel);
function medal(rank, n) {
  const c = rank <= Math.max(3, n * 0.02) ? '' : rank <= n * 0.25 ? ' s' : ' b';
  const t = String(rank), sz = t.length >= 4 ? ' xs' : t.length === 3 ? ' sm' : '';
  return `<div class="medal${c}${sz}" title="Rang ${fmt(rank)} von ${fmt(n)}"><span>${t}</span><small>von ${fmt(n)}</small></div>`;
}
function bar(label, v, max, col, ref, txt) {
  return `<div class="b"><span>${esc(label)}</span><div class="track"><div class="fill" data-w="${Math.max(0, Math.min(100, v / max * 100)).toFixed(1)}" data-bg="${col}"></div>${ref != null ? `<div class="mark" data-l="${Math.min(100, ref / max * 100).toFixed(1)}"></div>` : ''}</div><b>${txt}</b></div>`;
}
function applyStyles(root) {
  root.querySelectorAll('[data-w]').forEach(el => el.style.width = el.dataset.w + '%');
  root.querySelectorAll('[data-bg]').forEach(el => el.style.background = el.dataset.bg);
  root.querySelectorAll('[data-l]').forEach(el => el.style.left = el.dataset.l + '%');
  root.querySelectorAll('[data-c]').forEach(el => el.style.setProperty('--c', el.dataset.c));
}
function row(k, v, sub) { return `<div class="row"><span class="k">${esc(k)}</span><span class="v">${v}${sub ? ` <small>${sub}</small>` : ''}</span></div>`; }
function cmpTxt(v, ref, unit, better) {
  if (v == null || ref == null) return '';
  const d = v - ref; const cls = (better === 'up' ? d > 0 : d < 0) ? 'up' : 'down';
  return `<span class="${cls}">${d >= 0 ? '+' : '−'}${unit === '%' ? NF1.format(Math.abs(d)) + ' Pp.' : fmt(Math.abs(d)) + (unit || '')}</span> ggü. Österreich`;
}
function renderPanel(poi) {
  const g = S.sel, b = g.bez, n = g.nuts;
  const grow = (g.p / g.p20 - 1) * 100;
  const hs = g.hexes.length ? g.hexes : (g.hexNear ? [g.hexNear] : []);
  const lc = {}; LC.forEach(k => lc[k] = hs.length ? hs.reduce((s, h) => s + h.lc[k], 0) / hs.length : 0);
  const capital = CAPITALS[g.k];
  const head = `<div class="pHead">
    <div class="kicker">Gemeinde · ${esc(g.k)}</div>
    <div class="pTitle"><div class="popHex" id="popHex">${short(g.p)}</div>
      <div><h2>${capital ? '★ ' : ''}${esc(g.n)}</h2><div class="sub">${esc(b.n)} · ${LAND[g.land]}</div>
      <span class="typeBadge">${esc(g.type)}</span></div></div>
    <div class="kpis">
      <div class="kpi"><div class="l">Bevölkerung</div><div class="v">${fmt(g.p)}</div><div class="d"><span class="${grow >= 0 ? 'up' : 'down'}">${sgn(grow)}</span> seit 2020 · Österreich ${sgn(tot.grow)}</div></div>
      <div class="kpi"><div class="l">Fläche · Dichte</div><div class="v">${fmt1(g.area)} km²</div><div class="d">${fmt(g.p / g.area)} EW/km² · ${fmt(g.el)} m hoch</div></div>
    </div>
    <div class="ranks">
      <div class="rank">${medal(g.rkPop, G.length)}Einwohner</div>
      <div class="rank">${g.rkGrow ? medal(g.rkGrow, byGrow.length) : '<div class="medal b">–</div>'}Wachstum</div>
      <div class="rank">${medal(g.rkDens, G.length)}Dichte</div>
      <div class="rank">${b.rkInc ? medal(b.rkInc, byInc.length) : '<div class="medal b">–</div>'}Einkommen (Bez.)</div>
    </div></div>`;
  const tabs = `<div class="tabs">${[['menschen', 'Menschen'], ['wirtschaft', 'Wirtschaft'], ['land', 'Land'], ['region', 'Region']].map(([k, l]) => `<button class="tab${tab === k ? ' on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'menschen') {
    const a15 = g.p - g.a0 - g.a65, at0 = AT_AGE[0] / tot.pop * 100, at65 = AT_AGE[2] / tot.pop * 100;
    body = `<div class="sec"><h3>Menschen</h3>
      <div class="box"><h4>Generationen</h4>
        <div class="stack"><i data-w="${(g.a0 / g.p * 100).toFixed(1)}" data-bg="#4fd1c5"></i><i data-w="${(a15 / g.p * 100).toFixed(1)}" data-bg="#6f8fff"></i><i data-w="${(g.a65 / g.p * 100).toFixed(1)}" data-bg="#b08cff"></i></div>
        <div class="legendRow"><span data-c="#4fd1c5">0 bis 14 Jahre ${pct(g.a0 / g.p * 100)}</span><span data-c="#6f8fff">15 bis 64 ${pct(a15 / g.p * 100)}</span><span data-c="#b08cff">65 und älter ${pct(g.a65 / g.p * 100)}</span></div>
        <div class="cmp">Österreich ${pct(at0)} Kinder · ${pct(at65)} ab 65</div></div>
      <div class="box"><h4>Bevölkerung seit 1869</h4>${spark(g)}
        <div class="cmp">Volkszählungen 1869 bis 2011, dazu 2020 und 2025. Höchststand ${g.peak[0]} mit ${fmt(g.peak[1])} Menschen${g.g51 != null ? `, seit 1951 ${sgn(g.g51)}` : ''}.</div></div>
      <div class="box"><h4>Herkunft & Bildung (2024)</h4>
        ${row('Ausländische Staatsangehörigkeit', pct(g.aus), 'Ö ' + pct(AT_G.aus))}
        <div class="stack"><i data-w="${(g.pfl || 0).toFixed(1)}" data-bg="#c8524a"></i><i data-w="${(g.sek || 0).toFixed(1)}" data-bg="#6f8fff"></i><i data-w="${(g.ter || 0).toFixed(1)}" data-bg="#4fd1c5"></i></div>
        <div class="legendRow"><span data-c="#c8524a">Pflichtschule ${pct(g.pfl)}</span><span data-c="#6f8fff">Lehre, Fachschule, Matura ${pct(g.sek)}</span><span data-c="#4fd1c5">Hochschule & Akademie ${pct(g.ter)}</span></div>
        <div class="cmp">Höchster Abschluss der Bevölkerung ab 15 Jahren. Österreich ${pct(AT_G.pfl)} · ${pct(AT_G.sek)} · ${pct(AT_G.ter)}</div>
        ${row('Privathaushalte', fmt(g.phh), fmt1(g.hh) + ' Personen je Haushalt')}</div>
      <div class="box"><h4>Entwicklung</h4>
        ${row('31.10.2020', fmt(g.p20))}${row('31.10.2025', fmt(g.p))}${row('Veränderung', `<span class="${grow >= 0 ? 'up' : 'down'}">${g.p - g.p20 >= 0 ? '+' : '−'}${fmt(Math.abs(g.p - g.p20))} (${sgn(grow)})</span>`)}
      </div>
      <div class="box"><h4>Bezirk ${esc(b.n)}</h4>
        ${row('Einwohner:innen', fmt(b.pop))}${row('Gemeinden', fmt(b.gems.length))}${row('Wachstum seit 2020', sgn((b.pop / b.p20 - 1) * 100))}
      </div>
      <div class="box"><h4>Region ${esc(n.n)} (NUTS 3)</h4>${row('Medianalter 2025', fmt1(n.mage) + ' Jahre', 'Ö: ' + fmt1(AT.mage))}</div>
      <p class="note">Quellen. Statistik Austria, Bevölkerung zum 31.10. (Finanzausgleich, veröffentlicht vom BMF), Gebietsstand 1.1.2026; Statistik Austria, Abgestimmte Erwerbsstatistik 2024 und Volkszählungen seit 1869; Eurostat.</p></div>`;
  } else if (tab === 'wirtschaft') {
    const mergedNote = b.mergedEU ? `<p class="note">Einkommen, Arbeitsstätten und Gründungen weist die Quelle für ${esc(b.mergedEU)} aus.</p>` : '';
    body = `<div class="sec"><h3>Arbeit · Gemeinde</h3>
      <div class="box"><h4>Erwerbsleben am 31.10.2024</h4>
        ${row('Erwerbstätigenquote 15 bis 64', pct(g.ewtq), cmpTxt(g.ewtq, AT_G.ewtq, '%', 'up'))}
        ${row('Arbeitslosenquote', pct(g.alqg), cmpTxt(g.alqg, AT_G.alqg, '%', 'down'))}
        ${row('Auspendler:innen', pct(g.auspG, 0), 'arbeiten außerhalb der Gemeinde')}
        ${row('Unternehmen', fmt(g.untG), fmt(g.untPerG) + ' je 1.000 EW')}
        ${row('Arbeitsstätten', fmt(g.astG))}
        ${row('Beschäftigte am Arbeitsort', fmt(g.baoG), fmt(g.jobsG) + ' je 1.000 EW')}</div>
      <h3>Arbeit & Einkommen · Bezirk</h3>
      <div class="box"><h4>Arbeitsmarkt 2025 (AMS)</h4>
        ${row('Arbeitslosenquote', pct(b.alq), cmpTxt(b.alq, tot.alq, '%', 'down'))}
        ${row('Arbeitslose (Ø)', fmt(b.al))}${row('Unselbst. Beschäftigte (Wohnort)', fmt(b.besch))}</div>
      <div class="box"><h4>Einkommen 2024 (Lohnsteuerstatistik)</h4>
        ${row('Ø Jahresbruttobezug', fmt(b.brutto) + ' €', b.rkInc ? `Rang ${b.rkInc} von ${byInc.length}` : '')}
        ${row('Ø Jahresnettobezug', fmt(b.netto) + ' €')}</div>
      <div class="box"><h4>Betriebe & Pendeln</h4>
        ${row('Unternehmen 2024', fmt(b.unt))}${row('Arbeitsstätten 2024', fmt(b.ast))}
        ${row('Beschäftigte am Arbeitsort', fmt(b.bao), fmt(b.jobsPer) + ' je 1.000 EW')}
        ${row('Auspendler:innen 2024', fmt(b.ausp), b.auspBL != null ? fmt(b.auspBL) + ' in ein anderes Bundesland' : '')}
        ${row('Neugründungen 2025', fmt(b.gr), fmt1(b.grI) + ' je 1.000 EW')}</div>
      ${mergedNote}
      <h3>Wirtschaftsstruktur · Region</h3>
      <div class="box"><h4>Erwerbstätige nach Branche (${esc(n.n)})</h4><div class="bars">${sectorBars(n)}</div><div class="cmp">Weiße Markierung = Österreich</div></div>
      <div class="box"><h4>Wohlstand & Tourismus</h4>
        ${row('BIP pro Kopf ' + (n.gdpy || ''), fmt(n.gdph) + ' €', 'Ö: ' + fmt(AT.gdph) + ' €')}
        ${row('Nächtigungen ' + (n.nightsY || ''), big(n.nights), n.nightsGrow != null ? sgn(n.nightsGrow) + ' ggü. Vorjahr' : '')}
        ${row('Nächtigungen je EW', fmt1(n.nightsPer), 'Ö: ' + fmt1(nightsTot / tot.pop))}</div>
      <p class="note">Quellen: AMS; Statistik Austria (via WKO Bezirksdaten); Eurostat nama_10r_3gdp, nama_10r_3empers, tour_occ_nin3.</p></div>`;
  } else if (tab === 'land') {
    const order = [['wald', 'Wald', '#3e7a3a'], ['gras', 'Grünland/Almen', '#93b058'], ['acker', 'Acker', '#d6be5e'], ['bau', 'Verbaut', '#b0a48c'], ['fels', 'Fels', '#8f8a84'], ['eis', 'Gletscher/Schnee', '#e6eef6'], ['wasser', 'Wasser', '#4682bd'], ['busch', 'Gebüsch', '#7e9650'], ['feucht', 'Feuchtgebiet', '#5f8c6e']];
    const atlc = AT_LC;
    body = `<div class="sec"><h3>Land</h3>
      <div class="box"><h4>Bodenbedeckung ${hs.length > 1 ? `(${hs.length} Hexes)` : '(Hex)'}</h4>
        <div class="stack">${order.map(([k, l, c]) => `<i data-w="${lc[k].toFixed(1)}" data-bg="${c}"></i>`).join('')}</div>
        <div class="bars">${order.filter(([k]) => lc[k] >= 1 || atlc[k] >= 3).map(([k, l, c]) => bar(l, lc[k], 100, c, atlc[k], pct(lc[k], 0))).join('')}</div>
        <div class="cmp">Weiße Markierung = Österreich</div></div>
      <div class="box"><h4>Relief</h4>
        ${row('Seehöhe (Gemeindezentrum)', fmt(g.el) + ' m')}
        ${hs.length ? row('Höchster Punkt im Hex', fmt(Math.max(...hs.map(h => h.emax))) + ' m') + row('Gelände', esc(terrainName(hs[0]))) : ''}</div>
      ${g.pois.length ? `<div class="box"><h4>Ressourcen in der Gemeinde</h4><div class="poiList">${g.pois.map(p => `<div class="poi"><span class="ic" data-bg="${POI_T[p.t].c}">${POI_T[p.t].g}</span><span>${esc(p.n)} <small class="k">${esc(POI_T[p.t].n)}${p.v && p.t === 'peak' ? ', ' + fmt(+p.v) + ' m' : ''}${p.v && (p.t === 'hydro' || p.t === 'wind') ? ', ' + fmt1(+p.v) + ' MW' : ''}</small></span></div>`).join('')}</div></div>` : ''}
      <p class="note">Quellen: ESA WorldCover 2021 (10 m, auf Hexes zusammengefasst), AWS Terrain Tiles, Wikidata. Ein Hex misst ${fmt(D.meta.hexKm)} km von Ecke zu Ecke; kleine Gemeinden ohne eigenes Hex zeigen das Hex, in dem ihr Zentrum liegt.</p></div>`;
  } else {
    const st = STATES.find(s => s.k === g.land);
    body = `<div class="sec"><h3>${esc(LAND[g.land])}</h3>
      <div class="box"><h4>Bundesland</h4>
        ${row('Einwohner:innen', fmt(st.pop), sgn(st.grow) + ' seit 2020')}${row('Fläche', fmt(st.area) + ' km²')}
        ${row('Arbeitslosenquote 2025', pct(st.alq))}${row('BIP pro Kopf', fmt(st.gdph) + ' €')}
        ${row('Nächtigungen', big(st.nights), fmt1(st.nightsPer) + ' je EW')}${row('Bezirke · Gemeinden', st.bez + ' · ' + fmt(st.gems))}</div>
      <div class="box"><h4>Größte Gemeinden im Bezirk</h4>${[...b.gems].sort((a, c) => c.p - a.p).slice(0, 8).map(x => `<div class="row"><button class="linkish" data-g="${x.k}">${esc(x.n)}</button><span class="v">${fmt(x.p)}</span></div>`).join('')}</div>
      <div class="box"><h4>Region ${esc(n.n)}</h4>${row('Einwohner:innen', fmt(n.pop))}${row('BIP', big(n.gdpm * 1e6) + ' €')}${row('BIP pro Kopf', fmt(n.gdph) + ' €')}${row('Kaufkraftstandard je EW', fmt(n.pps))}</div>
      <button class="chip gold" id="openStates">Bundesländer vergleichen</button></div>`;
  }
  pb.innerHTML = head + tabs + body;
  const ph = $('#popHex'); ph.style.background = `linear-gradient(${LAND_COL[g.land]}, #1d2a3a)`;
  applyStyles(pb);
  pb.querySelectorAll('[data-tab]').forEach(t => t.addEventListener('click', () => { tab = t.dataset.tab; renderPanel(); }));
  pb.querySelectorAll('[data-g]').forEach(t => t.addEventListener('click', () => select(GK[t.dataset.g], true)));
  const os = $('#openStates'); if (os) os.addEventListener('click', openStates);
}
const ATW = k => { let w = 0, v = 0; G.forEach(g => { if (g[k] != null) { v += g[k] * g.p24; w += g.p24; } }); return v / w; };
const AT_G = {aus: ATW('aus'), ter: ATW('ter'), sek: ATW('sek'), pfl: ATW('pfl'), ewtq: ATW('ewtq'), alqg: ATW('alqg'), auspG: ATW('auspG'), hh: ATW('hh')};
function spark(g) {
  const S_ = g.series, w = 370, h = 110, pl = 4, pr = 4, pt = 16, pb = 18;
  const x0 = 1869, x1 = 2025, max = Math.max(...S_.map(x => x[1])) * 1.05, min = 0;
  const X = y => pl + (y - x0) / (x1 - x0) * (w - pl - pr), Y = v => pt + (1 - (v - min) / (max - min)) * (h - pt - pb);
  const line = S_.map((x, i) => (i ? 'L' : 'M') + X(x[0]).toFixed(1) + ' ' + Y(x[1]).toFixed(1)).join(' ');
  const area = line + ` L${X(2025).toFixed(1)} ${Y(0)} L${X(1869).toFixed(1)} ${Y(0)} Z`;
  const pk = g.peak, last = S_[S_.length - 1], first = S_[0];
  const tk = [1869, 1900, 1934, 1951, 1981, 2001, 2025];
  const ticks = tk.map((y, i) => `<text x="${X(y).toFixed(1)}" y="${h - 4}" fill="#9fb0c6" font-size="9.5" text-anchor="${i === 0 ? 'start' : i === tk.length - 1 ? 'end' : 'middle'}">${y}</text>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Bevölkerung von 1869 bis 2025">
    <defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e2b65a" stop-opacity=".45"/><stop offset="1" stop-color="#e2b65a" stop-opacity="0"/></linearGradient></defs>
    <path d="${area}" fill="url(#sg)"/><path d="${line}" fill="none" stroke="#f3d48a" stroke-width="2"/>
    ${S_.map(x => `<circle cx="${X(x[0]).toFixed(1)}" cy="${Y(x[1]).toFixed(1)}" r="2.2" fill="#f3d48a"/>`).join('')}
    <circle cx="${X(pk[0]).toFixed(1)}" cy="${Y(pk[1]).toFixed(1)}" r="4.5" fill="none" stroke="#fff" stroke-width="1.5"/>
    <text x="${Math.min(w - 60, Math.max(30, X(pk[0]))).toFixed(1)}" y="${(Y(pk[1]) - 6).toFixed(1)}" fill="#fff" font-size="10.5" font-weight="700" text-anchor="middle">${fmt(pk[1])} (${pk[0]})</text>
    <text x="${X(first[0]) + 2}" y="${(Y(first[1]) - 6).toFixed(1)}" fill="#9fb0c6" font-size="10">${fmt(first[1])}</text>
    ${ticks}</svg>`;
}
const AT_AGE = [G.reduce((s, g) => s + g.a0, 0), 0, G.reduce((s, g) => s + g.a65, 0)];
const AT_LC = {}; LC.forEach(k => AT_LC[k] = H.reduce((s, h) => s + h.lc[k], 0) / H.length);
function sectorBars(n) {
  const S_ = [['A', 'Land- & Forstw.', '#6db552'], ['BE', 'Industrie', '#e06a3a'], ['F', 'Bau', '#c9a24a'], ['GI', 'Handel, Verkehr, Gastro', '#3b8fd9'], ['J', 'Information', '#4fd1c5'], ['KN', 'Finanz, Immo, Dienstl.', '#e2b65a'], ['OQ', 'Öffentl., Bildung, Gesundh.', '#b08cff'], ['RU', 'Sonstige', '#9fb0c6']];
  const max = Math.max(...S_.map(([k]) => Math.max(n.sh[k], AT.sh[k]))) * 1.08;
  return S_.map(([k, l, c]) => bar(l, n.sh[k], max, c, AT.sh[k], pct(n.sh[k], 0))).join('');
}

/* ---------- Topbar ---------- */
const ICON = {
  pop: '<svg viewBox="0 0 20 20"><circle cx="7" cy="6" r="3" fill="currentColor"/><circle cx="14" cy="7" r="2.5" fill="currentColor" opacity=".7"/><path d="M1 17c0-4 3-6 6-6s6 2 6 6z" fill="currentColor"/><path d="M12 17c0-2-.6-3.6-1.6-4.6.9-.5 2-.8 3.1-.8 2.8 0 5 1.8 5 5.4z" fill="currentColor" opacity=".7"/></svg>',
  grow: '<svg viewBox="0 0 20 20"><path d="M2 15l5-5 3 3 7-7" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M13 5h5v5" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>',
  gold: '<svg viewBox="0 0 20 20"><ellipse cx="10" cy="5" rx="7" ry="2.6" fill="currentColor"/><path d="M3 5v4c0 1.5 3 2.6 7 2.6s7-1.1 7-2.6V5c0 1.5-3 2.6-7 2.6S3 6.5 3 5zm0 5v4c0 1.5 3 2.6 7 2.6s7-1.1 7-2.6v-4c0 1.5-3 2.6-7 2.6S3 11.5 3 10z" fill="currentColor" opacity=".75"/></svg>',
  prod: '<svg viewBox="0 0 20 20"><path d="M10 1.5l1.7 2.4 2.9-.6.4 2.9 2.7 1.2-1.3 2.6 1.3 2.6-2.7 1.2-.4 2.9-2.9-.6L10 18.5l-1.7-2.4-2.9.6-.4-2.9-2.7-1.2L3.6 10 2.3 7.4 5 6.2l.4-2.9 2.9.6z" fill="currentColor"/><circle cx="10" cy="10" r="3" fill="#142132"/></svg>',
  sci: '<svg viewBox="0 0 20 20"><path d="M7 2h6M8 2v6l-5 8.5c-.4.8.1 1.5 1 1.5h12c.9 0 1.4-.7 1-1.5L12 8V2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M5 13h10l2 3.5H3z" fill="currentColor"/></svg>',
  cul: '<svg viewBox="0 0 20 20"><path d="M10 1l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V4z" fill="currentColor"/><path d="M6.5 9.5l2.5 2.5 4.5-5" stroke="#142132" stroke-width="2" fill="none"/></svg>',
  work: '<svg viewBox="0 0 20 20"><rect x="2" y="6" width="16" height="11" rx="2" fill="currentColor"/><path d="M7 6V4h6v2" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
  bank: '<svg viewBox="0 0 20 20"><path d="M10 2l8 4H2z" fill="#e2b65a"/><path d="M4 8h2v7H4zm5 0h2v7H9zm5 0h2v7h-2zM2 16h16v2H2z" fill="#e2b65a"/></svg>',
  share: '<svg viewBox="0 0 20 20"><circle cx="15" cy="4" r="2.5" fill="#e2b65a"/><circle cx="5" cy="10" r="2.5" fill="#e2b65a"/><circle cx="15" cy="16" r="2.5" fill="#e2b65a"/><path d="M13 5L7 9m0 2l6 4" stroke="#e2b65a" stroke-width="1.8"/></svg>',
  book: '<svg viewBox="0 0 20 20"><path d="M2 4c3-1 5-1 8 1v12c-3-2-5-2-8-1z" fill="#e2b65a"/><path d="M18 4c-3-1-5-1-8 1v12c3-2 5-2 8-1z" fill="#e2b65a" opacity=".7"/></svg>',
};
$('#btnStates').innerHTML = ICON.bank; $('#btnShare').innerHTML = ICON.share; $('#btnAbout').innerHTML = ICON.book;
function stat(cls, ic, v, title) { return `<div class="stat ${cls}" title="${esc(title)}">${ICON[ic]}<span>${v}</span></div>`; }
$('#stats').innerHTML =
  stat('c-pop', 'pop', short(tot.pop), `Bevölkerung 31.10.2025: ${fmt(tot.pop)} (Statistik Austria)`) +
  stat('c-grow', 'grow', sgn(tot.grow), `Wachstum seit 31.10.2020: ${fmt(tot.pop - tot.p20)} Menschen`) +
  stat('c-gold', 'gold', '€' + NF0.format(AT.gdpm / 1000) + ' Mrd.', `Bruttoinlandsprodukt ${AT.gdpy}: ${fmt(AT.gdpm)} Mio. € (Eurostat)`) +
  stat('c-prod', 'prod', short(tot.unt), `Unternehmen 2024: ${fmt(tot.unt)} (Arbeitsstättenzählung)`) +
  stat('c-sci', 'sci', fmt(tot.gr), `Unternehmensneugründungen 2025: ${fmt(tot.gr)} (WKO)`) +
  stat('c-cul', 'cul', NF1.format(nightsTot / 1e6) + 'M', `Nächtigungen 2025 in Beherbergungsbetrieben (NACE I55, Summe der NUTS-3-Regionen): ${fmt(nightsTot)} – Eurostat. Statistik Austria meldet vorläufig 157,27 Mio. (andere Abgrenzung).`) +
  stat('c-work', 'work', pct(tot.alq), `Arbeitslosenquote 2025, Jahresdurchschnitt: ${pct(tot.alq)} – ${fmt(tot.al)} Arbeitslose (AMS)`);

/* ---------- Linsen-UI ---------- */
function rampCss(name) { return `linear-gradient(90deg,${RAMPS[name].join(',')})`; }
function buildLensMenu() {
  const groups = {}; L.forEach(l => (groups[l.grp] = groups[l.grp] || []).push(l));
  $('#lensMenu').innerHTML = `<h3>Linse wählen</h3>` + Object.entries(groups).map(([gname, ls]) => `<h4>${esc(gname)}</h4><div class="lensGrid">${ls.map(l => `<button class="lensBtn${S.lens === l.id ? ' on' : ''}" data-lens="${l.id}">${esc(l.n)}<small>${esc(l.d)}</small><span class="ramp" data-bg="${l.ramp ? rampCss(l.ramp) : 'linear-gradient(90deg,#4e7a3a,#92b058,#cdbe69,#968e84,#eef2f8)'}"></span></button>`).join('')}</div>`).join('');
  applyStyles($('#lensMenu'));
  $('#lensMenu').querySelectorAll('[data-lens]').forEach(b => b.addEventListener('click', () => { setLens(b.dataset.lens); $('#lensMenu').hidden = true; }));
}
function setLens(id) {
  if (!LBY[id]) id = 'terrain';
  S.lens = id; prepLens(LBY[id]);
  document.querySelectorAll('#bottombar [data-lens]').forEach(b => b.classList.toggle('on', b.dataset.lens === id));
  renderLegend(); req(); saveHash();
}
function renderLegend() {
  const l = LBY[S.lens], el = $('#legend');
  if (S.lens === 'terrain') { el.hidden = true; return; }
  el.hidden = false;
  const lvl = {g: 'je Gemeinde', b: 'je Bezirk', n: 'je NUTS-3-Region', h: 'je Hex'}[l.lvl];
  el.innerHTML = `<div class="t">${esc(l.n)} <small>${lvl}</small></div><div class="bar" data-bg="${rampCss(l.ramp)}"></div><div class="ends"><span>${esc(l.u(l.domU ? l.domU[0] : l.dom[0]))}${l.dom[0] > l.min ? ' und weniger' : ''}</span><span>${esc(l.u(l.domU ? l.domU[1] : l.dom[1]))}${l.dom[1] < l.max ? ' und mehr' : ''}</span></div><div class="src">${esc(l.d)} · Quelle: ${esc(l.src)}</div>`;
  applyStyles(el);
}
document.querySelectorAll('#bottombar [data-lens]').forEach(b => b.addEventListener('click', () => setLens(S.lens === b.dataset.lens && b.dataset.lens !== 'terrain' ? 'terrain' : b.dataset.lens)));
$('#btnLenses').addEventListener('click', e => { e.stopPropagation(); $('#layersMenu').hidden = true; buildLensMenu(); $('#lensMenu').hidden = !$('#lensMenu').hidden; });
$('#btnRes').addEventListener('click', () => { S.res = !S.res; $('#btnRes').classList.toggle('off', !S.res); req(); });
function buildLayers() {
  const ls = [['rivers', 'Flüsse'], ['rails', 'Bahnstrecken'], ['roads', 'Autobahnen & Schnellstraßen'], ['bez', 'Bezirksgrenzen'], ['labels', 'Namen der Bundesländer']];
  $('#layersMenu').innerHTML = `<h3>Karte</h3>${ls.map(([k, l]) => `<label class="lyr"><input type="checkbox" data-ly="${k}"${S.layers[k] ? ' checked' : ''}> ${l}</label>`).join('')}<h4>Ressourcen</h4>${Object.entries(POI_T).map(([k, t]) => `<label class="lyr"><input type="checkbox" data-rs="${k}"${S.resOn[k] ? ' checked' : ''}> <span class="ic" data-bg="${t.c}"></span>${t.g} ${t.n} <small>(${POIS.filter(p => p.t === k).length})</small></label>`).join('')}`;
  applyStyles($('#layersMenu'));
  $('#layersMenu').querySelectorAll('[data-ly]').forEach(i => i.addEventListener('change', () => { S.layers[i.dataset.ly] = i.checked; updLayerCount(); req(); }));
  $('#layersMenu').querySelectorAll('[data-rs]').forEach(i => i.addEventListener('change', () => { S.resOn[i.dataset.rs] = i.checked; req(); }));
}
function updLayerCount() { $('#layerCount').textContent = Object.values(S.layers).filter(Boolean).length; }
$('#btnLayers').addEventListener('click', e => { e.stopPropagation(); $('#lensMenu').hidden = true; buildLayers(); $('#layersMenu').hidden = !$('#layersMenu').hidden; });
document.addEventListener('click', e => { if (!e.target.closest('.popup') && !e.target.closest('#bottombar')) { $('#lensMenu').hidden = true; $('#layersMenu').hidden = true; } if (!e.target.closest('#searchWrap')) $('#searchRes').hidden = true; });

/* ---------- Suche ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/sankt /g, 'st. ');
const IDX = [...G.map(g => ({t: 'g', o: g, k: norm(g.n), n: g.n, sub: `${g.bez.n} · ${short(g.p)} EW`})),
  ...B.map(b => ({t: 'b', o: b, k: norm('bezirk ' + b.n), n: 'Bezirk ' + b.n, sub: LAND[b.land]})),
  ...Object.entries(LAND).map(([k, n]) => ({t: 'l', o: +k, k: norm(n), n, sub: 'Bundesland'}))];
const si = $('#search'), sr = $('#searchRes'); let sAct = 0, sList = [];
si.addEventListener('input', () => {
  const q = norm(si.value.trim()); if (!q) { sr.hidden = true; return; }
  sList = IDX.filter(x => x.k.includes(q)).sort((a, b) => (b.k.startsWith(q) - a.k.startsWith(q)) || (a.t === 'l' ? -1 : b.t === 'l' ? 1 : 0) || ((b.o.p || b.o.pop || 0) - (a.o.p || a.o.pop || 0))).slice(0, 12);
  sAct = 0; renderSR();
});
function renderSR() {
  sr.hidden = !sList.length;
  sr.innerHTML = sList.map((x, i) => `<div class="it${i === sAct ? ' act' : ''}" data-i="${i}"><span>${esc(x.n)}</span><small>${esc(x.sub)}</small></div>`).join('');
  sr.querySelectorAll('.it').forEach(el => el.addEventListener('click', () => pick(sList[+el.dataset.i])));
}
si.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { sAct = Math.min(sList.length - 1, sAct + 1); renderSR(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { sAct = Math.max(0, sAct - 1); renderSR(); e.preventDefault(); }
  else if (e.key === 'Enter' && sList[sAct]) pick(sList[sAct]);
  else if (e.key === 'Escape') { si.blur(); sr.hidden = true; }
});
function pick(x) {
  sr.hidden = true; si.value = ''; si.blur();
  if (x.t === 'g') select(x.o, true);
  else if (x.t === 'b') { const g = [...x.o.gems].sort((a, b) => b.p - a.p)[0]; const hs = x.o.gems.flatMap(g => g.hexes); fitHexes(hs); select(g, false); }
  else { const hs = H.filter(h => h.g.land === x.o); fitHexes(hs); const g = byPop.find(g => g.land === x.o); select(g, false); }
}
function fitHexes(hs) {
  if (!hs.length) return;
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; hs.forEach(h => { a = Math.min(a, h.x); b = Math.min(b, h.y); c = Math.max(c, h.x); d = Math.max(d, h.y); });
  const pw = Math.max(60, W - (W > 800 ? 460 : 40)), ph = Math.max(60, Hh - 200);
  const s = Math.max(1, Math.min(40, pw / (c - a + 4), ph / (d - b + 4)));
  panel.hidden = false;
  flyTo((a + c) / 2, (b + d) / 2, s);
}

/* ---------- Hinweis vor dem Start ---------- */
// Steht im HTML über der Karte. Bis er bestätigt ist, bleibt #app gesperrt (inert)
// und die Tastenkürzel unten tun nichts. Er kommt bei jedem Aufruf, weil die Seite
// sich bewusst nichts merkt (kein Cookie, kein localStorage).
const hinweis = $('#hinweis');
// Fokus aufs Fenster, nicht auf den Knopf. Sonst scrollt es am Handy ans Ende
// und man sieht zuerst den Knopf statt den Text.
$('.hinweisCard').focus({preventScroll: true}); $('.hinweisCard').scrollTop = 0;
$('#hinweisOk').addEventListener('click', () => { hinweis.hidden = true; $('#app').inert = false; $('#homeBtn').focus(); });

/* ---------- Modals ---------- */
const modal = $('#modal'), mb = $('#modalBody');
function openModal(html) { mb.innerHTML = html; modal.hidden = false; applyStyles(mb); }
$('#modalClose').addEventListener('click', () => modal.hidden = true);
modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
let stSort = 'pop';
function openStates() {
  const cols = [['n', 'Bundesland'], ['pop', 'Einwohner'], ['grow', 'Wachstum'], ['dens', 'EW/km²'], ['old', '65+'], ['gdph', 'BIP/Kopf'], ['alq', 'ALQ 2025'], ['nightsPer', 'Nächt./EW']];
  const rows = [...STATES].sort((a, b) => stSort === 'n' ? a.n.localeCompare(b.n) : b[stSort] - a[stSort]);
  openModal(`<h2>Bundesländer im Vergleich</h2><p class="note">Klick auf eine Spalte sortiert, Klick auf eine Zeile zeigt das Land auf der Karte.</p>
  <table><thead><tr>${cols.map(([k, l]) => `<th data-s="${k}">${l}${stSort === k ? ' ▾' : ''}</th>`).join('')}</tr></thead><tbody>
  ${rows.map(s => `<tr class="clk" data-l="${s.k}"><td><b>${esc(s.n)}</b></td><td>${fmt(s.pop)}</td><td class="${s.grow >= 0 ? 'up' : 'down'}">${sgn(s.grow)}</td><td>${fmt(s.dens)}</td><td>${pct(s.old)}</td><td>${fmt(s.gdph)} €</td><td>${pct(s.alq)}</td><td>${fmt1(s.nightsPer)}</td></tr>`).join('')}
  <tr><td><b>Österreich</b></td><td>${fmt(tot.pop)}</td><td>${sgn(tot.grow)}</td><td>${fmt(tot.pop / G.reduce((s, g) => s + g.area, 0))}</td><td>${pct(AT_AGE[2] / tot.pop * 100)}</td><td>${fmt(AT.gdph)} €</td><td>${pct(tot.alq)}</td><td>${fmt1(nightsTot / tot.pop)}</td></tr>
  </tbody></table>
  <p class="note">Bevölkerung 31.10.2025 und 2020 (Statistik Austria). BIP pro Kopf ${AT.gdpy} aus den NUTS-3-Regionen (Eurostat). Arbeitslosenquote: AMS, Jahresdurchschnitt 2025, nationale Definition. Nächtigungen 2025 (Eurostat tour_occ_nin3).</p>`);
  mb.querySelectorAll('[data-s]').forEach(th => th.addEventListener('click', () => { stSort = th.dataset.s; openStates(); }));
  mb.querySelectorAll('tr[data-l]').forEach(tr => tr.addEventListener('click', () => { modal.hidden = true; pick({t: 'l', o: +tr.dataset.l}); }));
}
$('#btnStates').addEventListener('click', openStates);
$('#btnAbout').addEventListener('click', () => openModal(ABOUT));
$('#btnHelp').addEventListener('click', () => openModal(HELP));
$('#btnShare').addEventListener('click', () => openModal(`<h2>Teilen</h2><p>Die Adresszeile enthält immer genau das, was du gerade siehst: Linse, Auswahl und Ausschnitt.</p>
  <p><button class="chip gold" id="copyLink">Link kopieren</button> <button class="chip" id="dlPng">Bild herunterladen (PNG)</button></p>`) || bindShare());
function bindShare() {
  $('#copyLink').addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.href); toast('Link kopiert'); } catch (e) { toast('Kopieren nicht möglich – bitte Adresszeile verwenden'); } });
  $('#dlPng').addEventListener('click', () => { cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'oesterreich-karte.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); });
}
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 1800); }
const HELP = `<h2>Tastenkürzel</h2><table class="keys"><tbody>
<tr><td><kbd>Ziehen</kbd> · <kbd>←↑→↓</kbd> · <kbd>WASD</kbd></td><td>Karte verschieben</td></tr>
<tr><td><kbd>Mausrad</kbd> · <kbd>+</kbd> <kbd>−</kbd> · Doppelklick</td><td>Zoomen</td></tr>
<tr><td><kbd>Klick</kbd></td><td>Gemeinde öffnen (Hex, Stadtbanner oder Ressource)</td></tr>
<tr><td><kbd>/</kbd> · <kbd>Strg K</kbd></td><td>Suche</td></tr>
<tr><td><kbd>L</kbd></td><td>Nächste Linse</td></tr>
<tr><td><kbd>R</kbd></td><td>Ressourcen ein/aus</td></tr>
<tr><td><kbd>B</kbd></td><td>Bundesländer im Vergleich</td></tr>
<tr><td><kbd>0</kbd></td><td>Ganz Österreich</td></tr>
<tr><td><kbd>Esc</kbd></td><td>Schließen</td></tr></tbody></table>`;
const ABOUT = `<h2>Über diese Karte</h2>
<p>Das ist das echte Österreich, gezeichnet wie ein Strategiespiel. Erfunden ist nichts: Jedes Hex, jede Gemeinde und jede Zahl stammt aus öffentlichen Daten. Die Idee stammt von Andrej Karpathys <a href="https://karpathy.ai/usaciv/" rel="noopener noreferrer" target="_blank">usaciv</a>, Daten und Umsetzung für Österreich sind eigenständig.</p>
<h3>Wie die Karte gebaut ist</h3>
<p>Österreich ist in der Lambert-Projektion (MGI/Austria Lambert) in ${fmt(H.length)} Hexes zerlegt, jedes ${fmt(D.meta.hexKm)} km von Ecke zu Ecke. Ein Hex gehört zur Gemeinde unter seinem Mittelpunkt. Gelände, Wald, Felder, Gletscher und Seen kommen aus 47 Höhenproben je Hex und aus ESA-WorldCover-Satellitendaten. Städte sind die ${fmt(G.length)} Gemeinden (Gebietsstand 1.1.2026); welche ein Banner bekommen, hängt von der Zoomstufe ab. Ressourcen sind Wikidata-Einträge mit Koordinaten.</p>
<p>Werte gibt es auf vier Ebenen. Je Gemeinde stehen Bevölkerung, Alter, Herkunft, Bildung, Erwerbsleben, Betriebe und die Entwicklung seit 1869. Je Bezirk kommen AMS-Arbeitsmarkt, Einkommen und Gründungen dazu, je NUTS-3-Region BIP, Branchen, Tourismus und Medianalter, je Hex Gelände und Bodenbedeckung. Die Legende jeder Linse sagt, welche Ebene du siehst.</p>
<h3>Quellen</h3><ul>
<li><b>Bevölkerung & Altersgruppen je Gemeinde</b>, 31.10.2025 und 31.10.2020: Statistik Austria, Statistik des Bevölkerungsstandes gemäß FAG, veröffentlicht vom <a href="https://www.bmf.gv.at/themen/budget/finanzbeziehungen-laender-gemeinden/unterlagen-finanzausgleich.html" target="_blank" rel="noopener noreferrer">BMF (Unterlagen zum Finanzausgleich)</a>.</li>
<li><b>Herkunft, Bildung, Erwerbsleben, Pendeln, Haushalte, Unternehmen je Gemeinde</b>, Stichtag 31.10.2024: Statistik Austria, <a href="https://data.statistik.gv.at/" target="_blank" rel="noopener noreferrer">Gemeindeergebnisse der Abgestimmten Erwerbsstatistik und Arbeitsstättenzählung</a> (OGD, CC BY 4.0).</li>
<li><b>Bevölkerung seit 1869 je Gemeinde</b>: Statistik Austria, Volkszählungen 1869 bis 2011 im heutigen Gebietsstand (OGD, CC BY 4.0).</li>
<li><b>Gemeindegrenzen</b>: Statistik Austria (CC BY 4.0), aufbereitet von Flooh Perlot, <a href="https://github.com/ginseng666/GeoJSON-TopoJSON-Austria" target="_blank" rel="noopener noreferrer">GeoJSON-TopoJSON-Austria</a> (Stand 2021, Zusammenlegungen bis 2026 nachgeführt).</li>
<li><b>Arbeitslosigkeit je Bezirk</b>, Jahresdurchschnitt 2025: <a href="https://www.ams.at/arbeitsmarktdaten-und-medien/arbeitsmarkt-daten-und-arbeitsmarkt-forschung/berichte-und-auswertungen/" target="_blank" rel="noopener noreferrer">AMS, Arbeitsmarktdaten nach politischen Bezirken</a>.</li>
<li><b>Einkommen 2024, Arbeitsstätten 2024, Auspendler 2024, Neugründungen 2025</b>: Statistik Austria (Lohnsteuerstatistik, Arbeitsstättenzählung, Abgestimmte Erwerbsstatistik) und WKO, aufbereitet in den <a href="https://www.wko.at/service/zahlen-daten-fakten/wirtschaftsdaten-bezirksebene.html" target="_blank" rel="noopener noreferrer">WKO-Wirtschaftsdaten auf Bezirksebene</a>.</li>
<li><b>BIP, Erwerbstätige nach Branchen, Nächtigungen, Medianalter</b> je NUTS-3-Region: <a href="https://ec.europa.eu/eurostat/web/regions/database" target="_blank" rel="noopener noreferrer">Eurostat</a> (nama_10r_3gdp, nama_10r_3empers, tour_occ_nin3, demo_r_pjanind3).</li>
<li><b>Bodenbedeckung</b>: <a href="https://esa-worldcover.org/" target="_blank" rel="noopener noreferrer">ESA WorldCover 2021</a> (10 m, CC BY 4.0).</li>
<li><b>Höhen</b>: AWS Terrain Tiles (Mapzen; SRTM, EU-DEM u. a.).</li>
<li><b>Flüsse, Seen, Bahn, Autobahnen</b>: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> 1:10 Mio. (gemeinfrei) – bewusst grob, passend zur Hex-Auflösung.</li>
<li><b>Ressourcen</b> (Skigebiete, Kraftwerke, Bergbau, Universitäten, Welterbe, Flughäfen, Stifte, Gipfel, Nationalparks): <a href="https://www.wikidata.org/" target="_blank" rel="noopener noreferrer">Wikidata</a> (CC0). Die Listen sind so vollständig wie Wikidata.</li>
</ul>
<h3>Grenzen der Daten</h3>
<p>Für Eisenstadt, Eisenstadt-Umgebung und Rust sowie Amstetten und Waidhofen an der Ybbs weisen die Quellen Einkommen und Betriebe gemeinsam aus. Regionalwerte (NUTS 3) gelten für alle Gemeinden einer Region gleich. Die Gemeindewerte 2024 der Erwerbsstatistik sind Stichtagswerte zum 31.10.2024 und deshalb nicht mit dem AMS-Jahresdurchschnitt 2025 vergleichbar. Für Fürstenfeld und Matrei am Brenner sind die Anteile aus den früheren Gemeinden nach Einwohnern gewichtet. Die Bodenbedeckung ist eine Satellitenklassifizierung, keine Katasterfläche. Die Arbeitslosenquoten der Bezirke rechnet das AMS mit den Beschäftigten am Wohnort; für Wien ergibt das 13,5 % statt der oft zitierten, am Arbeitsort gerechneten Landesquote. Nächtigungen folgen der Eurostat-Regionalabgrenzung (Beherbergungsbetriebe) und summieren sich auf 134,5 Mio.; Statistik Austria meldet für 2025 vorläufig 157,27 Mio. Nächtigungen; die beiden Statistiken grenzen unterschiedlich ab.</p>
<h3>Ohne Gewähr</h3>
${$('#hinweisText').innerHTML}
${$('#rechtText').innerHTML}
<p class="note">Stand der Daten ${esc(D.meta.stand.split('-').reverse().join('.'))}.</p>`;

/* ---------- Tastatur ---------- */
const lensCycle = L.map(l => l.id);
window.addEventListener('keydown', e => {
  if (!hinweis.hidden || e.target === si) return;
  const k = e.key, step = 80 / cam.s;
  if (k === '/' || (k === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); si.focus(); return; }
  if (k === 'Escape') { if (!modal.hidden) modal.hidden = true; else if (!$('#lensMenu').hidden || !$('#layersMenu').hidden) { $('#lensMenu').hidden = true; $('#layersMenu').hidden = true; } else closePanel(); return; }
  if (!modal.hidden) return;
  if (k === 'ArrowLeft' || k === 'a') cam.x -= step; else if (k === 'ArrowRight' || k === 'd') cam.x += step;
  else if (k === 'ArrowUp' || k === 'w') cam.y -= step; else if (k === 'ArrowDown' || k === 's') cam.y += step;
  else if (k === '+' || k === '=') return zoomAt(W / 2, Hh / 2, 1.4); else if (k === '-') return zoomAt(W / 2, Hh / 2, 1 / 1.4);
  else if (k === 'l' || k === 'L') return setLens(lensCycle[(lensCycle.indexOf(S.lens) + 1) % lensCycle.length]);
  else if (k === 'r' || k === 'R') return $('#btnRes').click();
  else if (k === 'b' || k === 'B') return openStates();
  else if (k === '0') { fit(); req(); saveHash(); return; }
  else if (k === '?') return openModal(HELP);
  else return;
  e.preventDefault(); req(); clearTimeout(zoomAt.t); zoomAt.t = setTimeout(saveHash, 300);
});
$('#homeBtn').addEventListener('click', () => { closePanel(); fit(); req(); saveHash(); });

/* ---------- URL-Zustand ---------- */
function saveHash() {
  const p = new URLSearchParams();
  if (S.lens !== 'terrain') p.set('lens', S.lens);
  if (S.sel) p.set('g', S.sel.k);
  if (fitted) p.set('at', [cam.x.toFixed(1), cam.y.toFixed(1), cam.s.toFixed(2)].join(','));
  history.replaceState(null, '', '#' + p.toString());
}
function loadHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  const at = (p.get('at') || '').split(',').map(Number);
  if (at.length === 3 && at.every(isFinite)) { cam.x = at[0]; cam.y = at[1]; cam.s = Math.max(1, Math.min(90, at[2])); fitted = true; }
  const l = p.get('lens'); setLens(l && LBY[l] ? l : 'terrain');
  const g = p.get('g'); if (g && GK[g]) { S.sel = GK[g]; panel.hidden = false; renderPanel(); }
}

/* ---------- Start ---------- */
window.addEventListener('resize', resize);
resize(); buildMini(); updLayerCount(); loadHash(); req();
$('#loading').remove();
})();
