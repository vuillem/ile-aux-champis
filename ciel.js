'use strict';
// Cinquième carte : de petites îles volantes, immobiles, reliées par des ponts et, de maison en maison, par des passerelles.
// Rien ne casse les ponts. Il n'y a pas de sol sous les îles : qui tombe dans les nuages est éliminé.
const CIEL = { R: 122, VIDE: -25, MER: -21, ETAGE: 3.6, RAIL: 1.1, BALCON: 2.4 }; // rayon où l'on peut aller, hauteur où l'on est éliminé, mer de nuages, hauteur d'un étage, rambarde, largeur d'un balcon
// x, z, hauteur, rayon ; maison : étages, demi-largeurs, toit, murs, tuiles, bois
const PLAN_ILES = {
  A: [0, 0, 0, 24, [3, 5, 4.9, 'pignon', '#f6e7c8', '#c9553f', '#7a4a2c']], B: [48, 15, 4, 15, [2, 4.8, 4.8, 'pignon', '#e9f0e2', '#3f7f86', '#6b4630']],
  C: [21, 55, -3, 14.5, [3, 4.7, 4.7, 'pyramide', '#f7dcc0', '#7a5aa8', '#6b4630']], D: [-36, 42, 6, 16, [2, 5, 4.9, 'terrasse', '#fbf1da', '#d98a3a', '#7a4a2c']],
  E: [-55, -6, -2, 14.5, [3, 4.7, 4.8, 'pignon', '#dfe9ef', '#a8443a', '#5a4032']], F: [-23, -49, 3, 15, [2, 4.8, 4.8, 'moulin', '#fff4dd', '#c9553f', '#7a4a2c']],
  G: [32, -44, 7, 15, [2, 4.9, 4.8, 'pyramide', '#f3e0c2', '#2f8f7a', '#6b4630']], H: [88, -19, 10, 13.5, [2, 4.7, 4.7, 'pignon', '#fbe6da', '#d06a8a', '#7a4a2c']],
  I: [74, 65, 1, 15, [3, 4.7, 4.7, 'terrasse', '#e8eedc', '#c98a2f', '#5a4032']], J: [-19, 93, 2, 13.5, [2, 4.7, 4.7, 'pyramide', '#e6e2f2', '#c9553f', '#6b4630']],
  K: [-92, 36, 9, 13.5, [2, 4.7, 4.7, 'pignon', '#fdf3d8', '#4f8fc0', '#7a4a2c']], L: [-78, -61, 4, 15, [2, 4.8, 4.8, 'pignon', '#f2e2ea', '#6a8f3f', '#6b4630']],
  M: [17, -93, -2, 14.5, [3, 4.7, 4.7, 'moulin', '#e9f0f0', '#d98a3a', '#5a4032']] };
const PONTS = ['AB', 'AC', 'AE', 'AF', 'AG', 'BH', 'CI', 'DJ', 'DE', 'EK', 'EL', 'FM'];
const PASSERELLES = [['A', 2, 'T', 0], ['T', 0, 'G', 1], ['A', 2, 'D', 1], ['A', 1, 'E', 2], ['B', 1, 'I', 2], ['C', 2, 'J', 1], ['D', 1, 'K', 1], ['F', 1, 'L', 1], ['G', 1, 'M', 2], ['G', 1, 'H', 1]]; // maison, étage, maison, étage ; T : le grand arbre

/* ---------- forme des îles et des ponts ---------- */
const bordIle = (I, a) => I.r * (1 + .07 * Math.sin(2 * a + I.p[0]) + .05 * Math.sin(3 * a + I.p[1]) + .03 * Math.sin(5 * a + I.p[2]));
function hautIle(I, x, z) { let y = I.y; for (const b of I.bosses) { const d = Math.hypot(x - b.x, z - b.z); if (d < b.r) y += b.h * lisse(b.r, 0, d); } const d = Math.hypot(x - I.x, z - I.z); return y - .45 * lisse(.9, 1.02, d / bordIle(I, Math.atan2(x - I.x, z - I.z))); }
const basIle = (I, k) => I.y - 1.4 - I.fond * Math.pow(Math.max(0, 1 - k), .85); // k : 0 au centre, 1 au bord
function ileEn(x, z) { for (const I of Monde.iles) { const dx = x - I.x, dz = z - I.z, d2 = dx * dx + dz * dz; if (d2 > I.max2) continue; const b = bordIle(I, Math.atan2(dx, dz)); if (d2 < b * b) return I; } return null; }
const pontsPres = (x, z) => Monde.grillePonts.get(cle(x, z)) || RIEN;
const dessusPont = (p, t) => p.y0 + (p.y1 - p.y0) * t + p.f * 4 * t * (1 - t);
function surPont(p, x, z, m = 0) { const dx = x - p.x0, dz = z - p.z0, t = (dx * p.ux + dz * p.uz) / p.L; if (t < 0 || t > 1 || Math.abs(dx * p.uz - dz * p.ux) > p.l + m) return null; return t; }

/* ---------- questions physiques propres au ciel (appelées par monde.js) ---------- */
function appuiCiel(x, y, z, best) { // rend le pont s'il est le plus haut appui
  let o = null; const I = ileEn(x, z); if (I) { const t = hautIle(I, x, z); if (t > best && y >= t - .8) best = t; }
  for (const p of pontsPres(x, z)) { const t = surPont(p, x, z); if (t === null) continue; const h = dessusPont(p, t); if (h > best && y >= h - .8) { best = h; o = p; } }
  appuiCiel.y = best; return o;
}
function solideCiel(x, y, z) {
  const I = ileEn(x, z); if (I && y < hautIle(I, x, z) && y > basIle(I, Math.hypot(x - I.x, z - I.z) / bordIle(I, Math.atan2(x - I.x, z - I.z)))) return true;
  for (const p of pontsPres(x, z)) { const t = surPont(p, x, z); if (t === null) continue; const h = dessusPont(p, t); if (y < h && y > h - .32) return true; } return false;
}
// le dessous du plancher, du toit, du balcon ou du pont dans lequel serait la tête de quelqu'un dont les pieds sont à la hauteur y
function plafondCiel(x, y, z, h = 1.82) {
  let c = null; for (const b of blocsPres(x, z)) if (b.dalle && y + h > b.y0 && dansBloc(b, x, z, .02) && y < haut(b, x, z) - .8 && y < b.y0 && (c === null || b.y0 < c)) c = b.y0;
  for (const p of pontsPres(x, z)) { const t = surPont(p, x, z); if (t === null) continue; const d = dessusPont(p, t); if (y + h > d - .32 && y < d - .8 && (c === null || d - .32 < c)) c = d - .32; } return c;
}
function traverseCiel(r) { // cette planche passerait-elle à travers un plancher, un toit ou un pont ?
  for (const k of [-1.9, 0, 1.9]) for (const u of [-1.2, 0, 1.2]) { const x = r.x + Math.sin(r.a) * k + Math.cos(r.a) * u, z = r.z + Math.cos(r.a) * k - Math.sin(r.a) * u, y = r.y + (r.type === 'rampe' ? MONTEE * (k + 2) / COTE : 0);
    if (plafondCiel(x, y, z, 1.9) !== null || blocsPres(x, z).some(b => b.dalle && dansBloc(b, x, z, 0) && y > b.y0 - .1 && y < haut(b, x, z) - .3)) return true; } return false;
}
function pousseCiel(p, r) {
  const I = ileEn(p.x, p.z); if (I && p.y < hautIle(I, p.x, p.z) - .75) { const dx = p.x - I.x, dz = p.z - I.z, d = Math.hypot(dx, dz) || .01, b = bordIle(I, Math.atan2(dx, dz)); if (p.y + 1.5 > basIle(I, d / b)) { p.x = I.x + dx / d * (b + r); p.z = I.z + dz / d * (b + r); } }
  for (const o of pontsPres(p.x, p.z)) { // la corde retient celui qui marche, pas celui qui saute ou qui est projeté
    const dx = p.x - o.x0, dz = p.z - o.z0, t = (dx * o.ux + dz * o.uz) / o.L; if (t < o.g0 || t > o.g1) continue; const u = dx * o.uz - dz * o.ux, au = Math.abs(u), h = dessusPont(o, t);
    if (au < o.l + .05 && au > o.l - .1 - r && p.y > h - .8 && p.y < h + .35) { const k = (o.l - .1 - r) * Math.sign(u) - u; p.x += o.uz * k; p.z -= o.ux * k; }
  }
  const d = Math.hypot(p.x, p.z); if (d > CIEL.R + 12) { p.x *= (CIEL.R + 12) / d; p.z *= (CIEL.R + 12) / d; }
}
function solCiel(x, z) { const I = ileEn(x, z); if (I) return hautIle(I, x, z); return ileProche(x, z).y; } // la hauteur de l'île, ou de la plus proche
function ileProche(x, z) { let m = null, bd = 1e9; for (const I of Monde.iles) { const d = Math.hypot(x - I.x, z - I.z) - I.r; if (d < bd) { bd = d; m = I; } } return m; }
const abriteCiel = p => solide(p.x, p.y + 3.1, p.z) || solide(p.x, p.y + 3.45, p.z); // sous un toit ou un balcon, le vent ne pousse pas
// au-dessus du vide, le parachute ne descend pas plus bas que les îles et dérive vers la plus proche
function porteCiel(p, dt) { if (ileEn(p.x, p.z) || appui(p.x, p.y, p.z).y > CIEL.VIDE) return; const I = ileProche(p.x, p.z), y = I.y + 5; if (p.y > y + 6) return; p.vy = Math.max(p.vy, Math.min(3, (y - p.y) * 1.5)); const d = Math.hypot(I.x - p.x, I.z - p.z) || 1; p.x += (I.x - p.x) / d * 5 * dt; p.z += (I.z - p.z) / d * 5 * dt; }

/* ---------- construction de la carte ---------- */
const boite = (w, h, d) => new T.BoxGeometry(w, h, d); // arêtes vives : beaucoup de petites pièces, il faut rester léger
const TUBE8 = new T.CylinderGeometry(1, 1, 1, 8), BOL = new T.SphereGeometry(1, 7, 5);
function Bc(x, z, y0, w, h, d, c, o = {}) { if (c) deco(boite(w, h, d), c, x, y0 + h / 2, z); return B(x, z, y0, w, h, d, null, o); }
function creePont(a, b, l, f, type) { // a, b : [x, y, z]
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), p = { pont: true, x0: a[0], y0: a[1], z0: a[2], x1: b[0], y1: b[1], z1: b[2], L, ux: (b[0] - a[0]) / L, uz: (b[2] - a[2]) / L, l, f, g0: 0, g1: 1, style: type };
  Monde.ponts.push(p); return p;
}
// planchers, balcons et toits : tout ce qui est large et ne descend pas jusqu'au sol
const marqueDalles = () => { for (const b of Monde.blocs) if (!b.r && !b.pente && b.hx > .7 && b.hz > .7 && b.y1 - b.y0 < 1) b.dalle = true; };
function rangePonts() { const G = Monde.grillePonts; for (const p of Monde.ponts) for (let s = -1; s <= p.L + 1; s += 2) for (let u = -p.l - 1; u <= p.l + 1; u += 1) { const k = cle(p.x0 + p.ux * s + p.uz * u, p.z0 + p.uz * s - p.ux * u); if (!G.has(k)) G.set(k, []); if (!G.get(k).includes(p)) G.get(k).push(p); } }
const loinPont = (p, x, z) => { const dx = x - p.x0, dz = z - p.z0, s = Math.max(0, Math.min(p.L, dx * p.ux + dz * p.uz)); return Math.hypot(dx - p.ux * s, dz - p.uz * s); };

function batitCiel(g) {
  Object.assign(Monde, { plat: -60, vide: CIEL.VIDE, iles: [], ponts: [], grillePonts: new Map(), tournants: [], brouillard: ['#cfe4f4', 130, 520], teintesCiel: ['#f3f1e2', '#8cc8ec', '#2f7fc8'] });
  const M = {}, E = CIEL.ETAGE, W = CIEL.BALCON;
  for (const k in PLAN_ILES) { const [x, z, y, r, m] = PLAN_ILES[k], I = { nom: k, x, z, y, r, max2: (r * 1.16) ** 2, p: [alea() * 6.28, alea() * 6.28, alea() * 6.28], bosses: [], fond: r * (.75 + alea() * .3), portes: [] }; Monde.iles.push(I); I.maison = M[k] = { I, k, x, z, y0: y + .15, n: m[0], hx: m[1], hz: m[2], toit: m[3], mur: m[4], tuile: m[5], bois: m[6], liens: [] }; }
  const iles = Object.fromEntries(Monde.iles.map(I => [I.nom, I]));
  // chaque maison s'écarte des ponts, pour laisser une place devant elle
  for (const I of Monde.iles) { let sx = 0, sz = 0; for (const p of PONTS) if (p.includes(I.nom)) { const o = iles[p[0] === I.nom ? p[1] : p[0]], d = Math.hypot(o.x - I.x, o.z - I.z); sx += (o.x - I.x) / d; sz += (o.z - I.z) / d; } if (I.nom === 'A') { sx = .68; sz = -.73; } const d = Math.hypot(sx, sz) || 1, e = I.nom === 'A' ? 10 : Math.max(1.5, I.r - 11.2); I.maison.x -= sx / d * e; I.maison.z -= sz / d * e; }
  // ponts d'île en île
  for (const [i, s] of PONTS.entries()) {
    const A = iles[s[0]], B1 = iles[s[1]], a = Math.atan2(B1.x - A.x, B1.z - A.z), ra = bordIle(A, a) - .7, rb = bordIle(B1, a + Math.PI) - .7, q = [[A, a, ra], [B1, a + Math.PI, rb]].map(([I, c, r]) => { const x = I.x + Math.sin(c) * r, z = I.z + Math.cos(c) * r; I.portes.push([x, z]); return [x, hautIle(I, x, z) + .06, z]; });
    const raide = Math.abs(q[1][1] - q[0][1]) / Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]) > .16, pierre = !raide && i % 2 === 0, p = creePont(q[0], q[1], pierre ? 2.5 : 2.1, raide ? -.3 : pierre ? 1.2 : -.9, pierre ? 'pierre' : 'bois'); p.g0 = .3 / p.L; p.g1 = 1 - .3 / p.L;
  }
  // le grand arbre porte une plateforme, à la hauteur du dernier étage de la maison voisine
  const G = { x: 9.5, z: -11.5, r: 1.55 }; M.T = { arbre: true, k: 'T', x: G.x, z: G.z, y0: M.A.y0 + 2 * E, hx: 1.6, hz: 1.6, liens: [] };
  for (const [a, i, b, j] of PASSERELLES) {
    const m = M[a], n = M[b], d = Math.hypot(n.x - m.x, n.z - m.z), ux = (n.x - m.x) / d, uz = (n.z - m.z) / d, sort = h => Math.min((h.hx + W) / Math.max(1e-3, Math.abs(ux)), (h.hz + W) / Math.max(1e-3, Math.abs(uz))) - .7, s0 = sort(m), s1 = d - sort(n);
    const p = creePont([m.x + ux * s0, m.y0 + i * E + .02, m.z + uz * s0], [m.x + ux * s1, n.y0 + j * E + .02, m.z + uz * s1], 1.45, -Math.min(1.3, (s1 - s0) * .035), 'corde'); p.g0 = .75 / p.L; p.g1 = 1 - .75 / p.L; m.liens.push([i, p]); n.liens.push([j, p]);
  }
  rangePonts();
  // petites buttes, loin des maisons et des ponts
  const horsMaison = (I, x, z, e) => Math.max(Math.abs(x - I.maison.x) - I.maison.hx, Math.abs(z - I.maison.z) - I.maison.hz) > e, dedans = (I, x, z, m) => Math.hypot(x - I.x, z - I.z) < bordIle(I, Math.atan2(x - I.x, z - I.z)) - m, bas = p => p.style !== 'corde';
  const cherche = (I, m, e, bon) => { for (let i = 0; i < 60; i++) { const a = alea() * 6.283, d = Math.sqrt(alea()) * I.r, x = I.x + Math.sin(a) * d, z = I.z + Math.cos(a) * d; if (dedans(I, x, z, m) && horsMaison(I, x, z, e) && bon(x, z)) return [x, z]; } return null; };
  const arbreLoin = (x, z) => Math.hypot(x - G.x, z - G.z);
  for (const I of Monde.iles) for (let i = 0; i < (I.nom === 'A' ? 4 : 1); i++) { const r = 3 + alea() * 1.6, q = cherche(I, r + .6, r * .5, (x, z) => Monde.ponts.every(p => !bas(p) || loinPont(p, x, z) > r + 2) && arbreLoin(x, z) > r + 4 && I.bosses.every(b => Math.hypot(b.x - x, b.z - z) > r + b.r)); if (q) I.bosses.push({ x: q[0], z: q[1], r, h: .8 + alea() * .9 }); }
  for (const I of Monde.iles) { batitMaisonCiel(I.maison); if (I.nom === 'A') batitGrandArbre(M.T, G); pose(g); }
  dessineIles(g); pose(g); dessinePonts(g);
  // arbres, rochers, coffres dehors
  const pris = [], libre = (x, z, e) => pris.every(q => Math.hypot(q[0] - x, q[1] - z) > e + q[2]) && arbreLoin(x, z) > e + 3.5, sol = [], arbres = [[], [], []], rocs = [], buissons = [];
  for (const I of Monde.iles) {
    const grand = I.nom === 'A';
    for (let i = 0; i < (grand ? 7 : 3); i++) { const e = .8 + alea() * .5, q = cherche(I, 1.6, 2.4 + 1.6 * e, (x, z) => libre(x, z, 2.4) && Monde.ponts.every(p => loinPont(p, x, z) > p.l + (bas(p) ? 1.4 : 2.7 * e))); if (!q) continue; const y = hautIle(I, q[0], q[1]); pris.push([q[0], q[1], 1.6]); arbres[alea() * 3 | 0].push({ x: q[0], y: y - .1, z: q[1], a: alea() * 6.28, e }); Monde.blocs.push({ x: q[0], z: q[1], y0: y - 1, y1: y + 3.6 * e, r: .38 * e }); }
    for (let i = 0; i < (grand ? 5 : 2); i++) { const e = .8 + alea() * .6, q = cherche(I, 2.2, 3.4, (x, z) => libre(x, z, 1.6) && Monde.ponts.every(p => !bas(p) || loinPont(p, x, z) > p.l + 2)); if (!q) continue; const y = hautIle(I, q[0], q[1]); pris.push([q[0], q[1], 1.4]); rocs.push({ x: q[0], y: y + .45 * e, z: q[1], a: alea() * 6, e: e * 1.25, ey: e * 1.15 }); Monde.blocs.push({ x: q[0], z: q[1], y0: y - 1, y1: y + 1.45 * e, r: 1.1 * e }); }
    for (let i = 0; i < (grand ? 5 : 2); i++) { const q = cherche(I, 2.4, 3, (x, z) => libre(x, z, 1.5) && Monde.ponts.every(p => !bas(p) || loinPont(p, x, z) > p.l + 1.5)); if (!q) continue; pris.push([q[0], q[1], 1.2]); Monde.coffresFixes.push({ x: q[0], z: q[1], y: hautIle(I, q[0], q[1]), a: Math.atan2(I.x - q[0], I.z - q[1]), dehors: true }); }
    for (let i = 0; i < I.r * 1.1; i++) { const q = cherche(I, .9, .5, (x, z) => libre(x, z, .4) && Monde.ponts.every(p => !bas(p) || loinPont(p, x, z) > p.l + .8) && Math.abs(x - I.maison.x - .6) > 1.8); if (q) buissons.push({ x: q[0], y: hautIle(I, q[0], q[1]) - .1, z: q[1], a: alea() * 6, e: .45 + alea() * .75 }); }
    for (let i = 0; i < I.r * I.r * .85; i++) { const q = cherche(I, .35, .3, (x, z) => Monde.ponts.every(p => !bas(p) || loinPont(p, x, z) > p.l + .2)); if (q) sol.push({ x: q[0], y: hautIle(I, q[0], q[1]) - .03, z: q[1], a: alea() * 6.28, e: .7 + alea() * .8 }); }
  }
  const lot = (geo, liste, ombre = true, mat = matCouleurs) => { const c = {}, q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), m = new T.Matrix4(); for (const o of liste) (c[(o.x > 0) + ',' + (o.z > 0)] ||= []).push(o); for (const l of Object.values(c)) { const im = new T.InstancedMesh(geo, mat, l.length); im.castShadow = ombre; im.receiveShadow = true; l.forEach((o, i) => im.setMatrixAt(i, m.compose(new T.Vector3(o.x, o.y, o.z), q.setFromAxisAngle(Y, o.a), new T.Vector3(o.e, o.ey || o.e, o.e)))); g.add(im); } };
  arbres.forEach((l, v) => l.length && lot(geoArbreCiel(v), l));
  lot(fusion([P(caillou(1, 3), '#a9adb0', 0, 0, 0, 1, .85, 1), P(feuillage(.8, 9, ['#5f8f45', '#8fbf5a']), '#ffffff', .1, .62, 0, .95, .32, .9)]), rocs);
  lot(fusion([P(feuillage(.8, 1), '#ffffff', 0, .35, 0, 1, .8, 1), P(feuillage(.6, 2), '#ffffff', .65, .25, .2, 1, .8, 1), P(feuillage(.5, 3), '#ffffff', -.55, .2, -.25, 1, .8, 1)]), buissons.filter((_, i) => i % 3));
  lot(fusion([P(feuillage(.7, 4), '#ffffff', 0, .3, 0, 1.1, .8, 1.1), ...Array.from({ length: 9 }, (_, i) => P(GRAIN, i % 3 ? '#ff9ec0' : '#fff3f7', Math.sin(i * 2.4) * .55, .55 + (i % 3) * .14, Math.cos(i * 2.4) * .55, .13))]), buissons.filter((_, i) => !(i % 3)));
  const brin = new T.ConeGeometry(.07, .7, 3, 1, true), fleur = (c, d) => fusion([P(new T.CylinderGeometry(1, 1, 1, 3, 1, true), '#5f9f45', 0, .22, 0, .03, .45, .03), ...[0, 1, 2, 3, 4].map(i => P(GRAIN, c, Math.sin(i * 1.257) * .12, .48, Math.cos(i * 1.257) * .12, .09, .04, .09)), P(GRAIN, d, 0, .5, 0, .07)]);
  lot(fusion([0, 1, 2, 3, 4].map(i => P(brin, ['#6fae4a', '#9fd062', '#83bf55'][i % 3], Math.sin(i * 1.3) * .2, .28, Math.cos(i * 1.3) * .2, 1, .7 + i * .12, 1, Math.cos(i * 1.3) * .35, 0, -Math.sin(i * 1.3) * .35))), sol.filter((_, i) => i % 5), false);
  [['#ffffff', '#ffc93c'], ['#ffd84f', '#f08a2f'], ['#a9b8ff', '#ffffff']].forEach(([a, b], k) => lot(fleur(a, b), sol.filter((_, i) => i % 15 === k * 5), false));
  Monde.ventVu = creeSouffles(g); Monde.nuagesVus = creeNuagesCiel(g);
  Monde.vitrine = { x: 8, z: 7, a: -.2 }; Monde.vitrine.y = hautIle(iles.A, 8, 7);
}

/* ---------- maisons à étages ---------- */
function batitMaisonCiel(m) {
  const { x, z, hx, hz, n, y0, bois } = m, E = CIEL.ETAGE, W = CIEL.BALCON, e = .3, ix = hx - e, iz = hz - e, SL = 2.25, run = 5.4, s0 = -iz + .8, s1 = s0 + run, blanc = '#fff6e2', sombre2 = '#5b3a24', niveaux = m.toit === 'terrasse' ? n + 1 : n; // SL : largeur de l'escalier
  const O = (dx, dz, y, w, h, d, c, o = {}) => Bc(x + dx, z + dz, y, w, h, d, c, { rond: .04, ...o });
  O(0, 0, y0 - 1.3, 2 * hx + .5, 1.3, 2 * hz + .5, '#a8a294', { rond: .1 }); O(0, 0, y0, 2 * ix, .02, 2 * iz, '#c08a52', { decor: true });
  // un mur, percé : ouvertures [centre, largeur, bas, haut]
  const mur = (axe, pos, y, L, ouv, h = E - .3) => {
    const bloc = (a, b, h0, h1) => { if (b - a < .05 || h1 - h0 < .05) return; axe === 'x' ? O((a + b) / 2, pos, y + h0, b - a, h1 - h0, e, m.mur) : O(pos, (a + b) / 2, y + h0, e, h1 - h0, b - a, m.mur); };
    let u = -L; for (const [c, w, b, t] of ouv.sort((p, q) => p[0] - q[0])) { bloc(u, c - w / 2, 0, h); bloc(c - w / 2, c + w / 2, 0, b); bloc(c - w / 2, c + w / 2, t, h); u = c + w / 2; // encadrement de bois
      const s = pos > 0 ? 1 : -1, D = (du, yy, w2, h2, c2 = bois, ep = .42) => axe === 'x' ? deco(boite(w2, h2, ep, .04), c2, x + du, y + yy, z + pos) : deco(boite(ep, h2, w2, .04), c2, x + pos, y + yy, z + du);
      D(c, t + .08, w + .4, .2); for (const q of [-1, 1]) D(c + q * (w / 2 + .06), (b + t) / 2, .16, t - b + .1); if (b > .1) { D(c, b - .06, w + .5, .16); for (const q of [-1, 1]) axe === 'x' ? deco(boite(w * .42, t - b, .08, .03), m.tuile, x + c + q * (w * .72 + .1), y + (b + t) / 2, z + pos + s * .2) : deco(boite(.08, t - b, w * .42, .03), m.tuile, x + pos + s * .2, y + (b + t) / 2, z + c + q * (w * .72 + .1)); const bac = (dx, dz) => { deco(boite(axe === 'x' ? w : .34, .26, axe === 'x' ? .34 : w, .05), sombre2, x + dx, y + b - .1, z + dz); for (let i = 0; i < 5; i++) { const k = (i / 4 - .5) * w * .8; deco(BOL, ['#ff8fb0', '#ffd84f', '#ffffff', '#f0563f'][(i + n) % 4], x + dx + (axe === 'x' ? k : 0), y + b + .14, z + dz + (axe === 'x' ? 0 : k), .13); deco(BOL, '#6fae4a', x + dx + (axe === 'x' ? k + .1 : .05), y + b + .05, z + dz + (axe === 'x' ? .05 : k + .1), .12); } }; axe === 'x' ? bac(c, pos + s * .33) : bac(pos + s * .33, c); } }
    bloc(u, L, 0, h);
  };
  const porte = [.35, 2.4, 0, 2.5], fen = c => [c, 1.2, 1, 2.25];
  for (let k = 0; k < n; k++) {
    const y = y0 + k * E; mur('x', -hz + e / 2, y, hx, [[...porte], fen(-hx + 1.7)]); mur('x', hz - e / 2, y, hx, [[...porte], fen(-hx + 1.7)]);
    mur('z', -hx + e / 2, y, hz - e, k === 1 && n > 2 || k === n - 1 && niveaux > n && n % 2 === 0 ? [fen(iz - 1)] : [fen(-1.7), fen(1.7)]); mur('z', hx - e / 2, y, hz - e, k === 0 || niveaux > n && k === n - 1 && n % 2 ? [] : [fen(iz - 1.05)]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) deco(boite(.42, E, .42, .06), bois, x + a * (hx - .12), y + E / 2 - .15, z + b * (hz - .12)); // colombages
    for (const b of [-1, 1]) deco(boite(2 * hx + .1, .24, .4, .05), bois, x, y + E - .36, z + b * (hz - .12)); for (const a of [-1, 1]) { deco(boite(.4, .24, 2 * hz + .1, .05), bois, x + a * (hx - .12), y + E - .36, z); }
    // plancher du dessus, avec la trémie de l'escalier ; l'escalier change de côté à chaque étage
    const monte = k + 1 < niveaux, c = k % 2 ? -1 : 1, yh = y + E, t0 = s0 + 1.7;
    if (monte) {
      const xm = c * (ix - SL / 2), bande = (za, zb) => { const u = Math.min(za * c, zb * c), v = Math.max(za * c, zb * c); O(xm, (u + v) / 2, yh - .3, SL, .3, v - u, '#b98350'); };
      O(-c * SL / 2 - c * e * 0, 0, yh - .3, 2 * ix - SL, .3, 2 * iz, '#c08a52'); bande(-iz, t0); bande(s1, iz);
      Monde.blocs.push({ x: x + xm, z: z + c * (s0 + s1) / 2, y0: y, y1: c > 0 ? y : yh, pente: c * E, hx: SL / 2, hz: run / 2 });
      for (let i = 0; i < 12; i++) deco(boite(SL, .34, run / 12 + .06, .03), i % 2 ? '#a8713f' : '#b98350', x + xm, y + (i + .5) * E / 12 - .1, z + c * (s0 + (i + .5) * run / 12)); deco(boite(.12, .2, Math.hypot(run, E), .04), sombre2, x + xm - c * SL / 2, y + E / 2 + .9, z + c * (s0 + s1) / 2, 1, 1, 1, -c * Math.atan2(E, run));
      O(xm - c * (SL / 2 + .05), c * (t0 + s1) / 2, yh, .1, 1, s1 - t0, null); for (let i = 0; i <= 4; i++) deco(TUBE8, sombre2, x + xm - c * (SL / 2 + .05), yh + .5, z + c * (t0 + (s1 - t0) * i / 4), .05, 1, .05); deco(boite(.12, .1, s1 - t0 + .1, .04), sombre2, x + xm - c * (SL / 2 + .05), yh + 1, z + c * (t0 + s1) / 2);
    } else O(0, 0, yh - .3, 2 * hx, .3, 2 * hz, '#b98350');
    // meubles sans collision, contre les murs
    const xt = -c * (ix - 1.1); if (k === 0) { deco(TUBE8, '#8f5a33', x + xt, y + .75, z - .1, .75, .1, .75); deco(TUBE8, '#8f5a33', x + xt, y + .37, z - .1, .12, .75, .12); deco(TUBE8, '#ffffff', x + xt, y + .86, z - .1, .16, .14, .16); Monde.blocs.push({ x: x + xt, z: z - .1, y0: y, y1: y + .8, r: .7 }); } else deco(TUBE8, m.tuile, x - .1, y + .03, z, 1.5, .05, 1.2);
    deco(BOL, '#ffe9a0', x, y + E - .75, z, .24, .3, .24); deco(TUBE8, sombre2, x, y + E - .45, z, .02, .4, .02);
    Monde.coffresFixes.push(k === 0 ? { x: x - ix + 1, z: z + iz - 1, y, a: Math.PI * .75 } : { x: x - c * (n > 2 && k === 1 ? ix - SL - 1 : ix - 1), z: z + (n > 2 && k === 1 ? 1 : -1) * (iz - 1), y, a: n > 2 && k === 1 ? Math.PI : 0 });
    if (k) balcon(m, k, y);
  }
  const yt = y0 + n * E;
  if (m.toit === 'terrasse') { // toit plat avec jardin, où mène le dernier escalier
    for (const b of [-1, 1]) { O(0, b * (hz - .15), yt - .3, 2 * hx, 1.35, .3, m.mur); deco(boite(2 * hx + .3, .14, .5, .05), m.tuile, x, yt + 1.1, z + b * (hz - .15)); } for (const a of [-1, 1]) { O(a * (hx - .15), 0, yt - .3, .3, 1.35, 2 * hz, m.mur); deco(boite(.5, .14, 2 * hz + .3, .05), m.tuile, x + a * (hx - .15), yt + 1.1, z); }
    const c = (n - 1) % 2 ? -1 : 1; Monde.coffresFixes.push({ x: x - c * 2.2, z: z + c * 1.5, y: yt, a: 0 }); for (const [a, b] of [[-c * (ix - 1), -iz + 1], [-c * (ix - 1), iz - 1], [0, iz - .9]]) { R(x + a, z + b, yt, .6, .7, '#c9704a'); deco(feuillage(.75, a + 5), '#ffffff', x + a, yt + 1.1, z + b); }
  } else {
    const P2 = (w, d, h, c) => { const q = new T.BufferGeometry(), v = [[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-w, h, 0], [w, h, 0]], f = [[0, 4, 5], [0, 5, 1], [2, 5, 4], [2, 4, 3], [3, 4, 0], [1, 5, 2], [0, 1, 2], [0, 2, 3]], t = []; for (const l of f) for (const i of l) t.push(...v[i]); q.setAttribute('position', new T.Float32BufferAttribute(t, 3)); q.computeVertexNormals(); deco(q, c, x, yt, z); };
    if (m.toit === 'pignon') { const H = 4.2, d = hz + .7, w = hx + .75, a = Math.atan2(H, d), L = Math.hypot(H, d); P2(hx - .1, d - .15, H - .15, m.mur);
      for (const s of [-1, 1]) { Monde.blocs.push({ x, z: z + s * d / 2, y0: yt - .3, y1: yt + (s > 0 ? H : 0), pente: s > 0 ? -H : H, hx: w, hz: d / 2, dalle: true }); for (let i = 0; i < 9; i++) { const q = (i + .5) / 9; deco(boite(2 * w, .16, L / 9 + .16, .05), i % 2 ? m.tuile : '#' + new T.Color(m.tuile).multiplyScalar(.86).getHexString(), x, yt + H * (1 - q) + .06, z + s * d * q, 1, 1, 1, s * (a + .06)); } for (const u of [-1, 1]) deco(boite(.22, .26, L + .2, .04), bois, x + u * w, yt + H / 2, z + s * d / 2, 1, 1, 1, s * a); }
      deco(boite(2 * w + .2, .3, .5, .1), '#' + new T.Color(m.tuile).multiplyScalar(.7).getHexString(), x, yt + H + .1, z); for (const u of [-1, 1]) { deco(TUBE8, bois, x + u * (hx - .08), yt + 1.7, z, .68, .3, .68, 0, 0, PI2); deco(TUBE8, '#ffe9a0', x + u * (hx - .06), yt + 1.7, z, .5, .34, .5, 0, 0, PI2); }
      deco(boite(.9, 2.6, .9, .06), '#b9856a', x + hx * .45, yt + H * .75 + .6, z - 1.6); deco(boite(1.15, .25, 1.15, .05), '#8f5f4a', x + hx * .45, yt + H * .75 + 1.95, z - 1.6);
    } else { const H = m.toit === 'moulin' ? 5.4 : 5.8, w = hx + .7, d = hz + .7; const cone = new T.CylinderGeometry(0, 1, 1, 4, 1).rotateY(Math.PI / 4); for (let i = 0; i < 7; i++) { const a = i / 7, b = (i + 1) / 7, f = q => 1 - q * .97; const q = new T.CylinderGeometry(f(b), f(a) + .035, H / 7 + .05, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); q.computeVertexNormals(); deco(q, i % 2 ? m.tuile : '#' + new T.Color(m.tuile).multiplyScalar(.87).getHexString(), x, yt + H * (a + b) / 2, z, w * Math.SQRT2, 1, d * Math.SQRT2); Monde.blocs.push({ x, z, y0: yt + H * a, y1: yt + H * b, hx: w * f((a + b) / 2), hz: d * f((a + b) / 2) }); } cone.dispose();
      deco(BOULE, '#ffd23c', x, yt + H + .3, z, .28); deco(TUBE8, bois, x, yt + H + .9, z, .05, 1.4, .05); deco(boite(1.2, .5, .06, .02), '#f3f0e0', x + .6, yt + H + 1.35, z);
      if (m.toit === 'moulin') { const s = z > 0 ? -1 : 1, v = new T.Mesh(fusion([P(TUBE, bois, 0, 0, 0, .4, .7, .4, PI2), ...[0, 1, 2, 3].flatMap(i => { const a = i * PI2, c = Math.cos(a), t = Math.sin(a); return [P(boite(.22, 5.6, .16, .04), bois, t * 2.8, c * 2.8, 0, 1, 1, 1, 0, 0, -a), P(boite(1.3, 4.2, .06, .02), i % 2 ? '#fff6e2' : m.tuile, t * 3.4 + c * .75, c * 3.4 - t * .75, 0, 1, 1, 1, 0, 0, -a)]; })]), matDouble); v.position.set(x - hx * 0, yt + 2.5, z + s * (hz + 1.2)); v.castShadow = true; Monde.groupe.add(v); Monde.tournants.push(v); deco(TUBE8, bois, x, yt + 2.5, z + s * (hz + .3), .22, 2, .22, PI2); }
    }
  }
  // lierre qui grimpe à un angle, lanterne près des portes
  for (let i = 0; i < 7; i++) deco(feuillage(.42 + (i % 3) * .12, i + n), '#ffffff', x + hx + .05, y0 + .3 + i * .48, z - hz + .5 + Math.sin(i * 1.7) * .4, .6, 1, 1);
  for (const s of [-1, 1]) { deco(boite(.3, .42, .3, .06), '#ffe08a', x + 2, y0 + 2.45, z + s * (hz + .28)); deco(CONE, sombre2, x + 2, y0 + 2.76, z + s * (hz + .28), .26, .22, .26); }
}
// plancher et rambarde autour d'un étage ; la rambarde s'ouvre devant chaque passerelle
function balcon(m, k, y) {
  const { x, z, hx, hz } = m, W = CIEL.BALCON, bois = m.bois || '#7a4a2c', L = m.liens.filter(l => l[0] === k).map(l => l[1]);
  for (const s of [-1, 1]) { Bc(x, z + s * (hz + W / 2), y - .3, 2 * (hx + W), .3, W, '#d0a06a', { rond: .04 }); Bc(x + s * (hx + W / 2), z, y - .3, W, .3, 2 * hz, '#c8965e', { rond: .04 }); }
  for (const a of [-1, 1]) for (let i = -2; i <= 2; i++) { deco(boite(2 * (hx + W), .03, .05, .01), '#a8713f', x, y + .005, z + a * (hz + W * (.5 + i * .19))); deco(boite(.05, .03, 2 * hz, .01), '#a8713f', x + a * (hx + W * (.5 + i * .19)), y + .005, z); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [u, v] of [[a * (hx + W - .3), b * (hz + .3)], [a * (hx - .6), b * (hz + W - .3)]]) { const lg = 2.1, ax = Math.abs(u) > hx ? a : 0, bz = ax ? 0 : b; deco(boite(.18, lg * 1.3, .18, .04), bois, x + u - ax * W * .42, y - 1.15, z + v - bz * W * .42, 1, 1, 1, bz * .85, 0, -ax * .85); }
  const l = .07, px = hx + W - .1, pz = hz + W - .1; for (const [axe, s] of [['x', -1], ['x', 1], ['z', -1], ['z', 1]]) {
    const D = axe === 'x' ? px : pz, au = u => axe === 'x' ? [x + u, z + s * pz] : [x + s * px, z + u], ouvert = u => L.some(p => { const [a, b] = au(u); return loinPont(p, a, b) < p.l + .12; });
    const pas = .15, nb = Math.round(2 * D / pas); let d = null; for (let i = 0; i <= nb; i++) { const u = -D + i * 2 * D / nb, o = ouvert(u); if (!o && d === null) d = u; if (d !== null && (o || i === nb)) { const f = o ? u - pas : u, [a, b] = au((d + f) / 2), long = f - d; if (long > .1) { Monde.blocs.push({ x: a, z: b, y0: y, y1: y + CIEL.RAIL, hx: axe === 'x' ? long / 2 : l, hz: axe === 'x' ? l : long / 2 }); for (const [h, e] of [[CIEL.RAIL, .13], [.55, .08]]) deco(boite(axe === 'x' ? long + .1 : e, .1, axe === 'x' ? e : long + .1, .03), bois, a, y + h - .05, b); const np = Math.max(1, Math.round(long / 1.1)); for (let j = 0; j <= np; j++) { const [q, r] = au(d + long * j / np); deco(boite(.11, CIEL.RAIL, .11, .03), bois, q, y + CIEL.RAIL / 2, r); } } d = null; } }
  }
}
/* ---------- végétation ---------- */
function feuillage(r, s = 0, teintes = ['#4f8f3f', '#a6d75f']) { // une masse de feuilles : sphère bosselée, plus claire vers le haut
  const g = new T.SphereGeometry(r, 11, 8), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(teintes[0]), b = new T.Color(teintes[1]), q = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, h = Math.sin(x * 5.1 + s * 2.3) * Math.sin(y * 4.7 + s) * Math.sin(z * 5.3 + s * 1.7), k = 1 + .17 * h + .07 * Math.sin(x * 11 + z * 9 + s); p.setXYZ(i, x * r * k, y * r * k, z * r * k); q.copy(a).lerp(b, Math.min(1, Math.max(0, .42 + y * .5 + h * .5))); q.toArray(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
function caillou(r, s) { const g = new T.DodecahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .13 * Math.sin(x * 3.1 / r + s) * Math.sin(y * 2.7 / r + s * 2) + .08 * Math.sin(z * 4.3 / r + s); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; }
function geoArbreCiel(v) {
  const tronc = (r, h, c = '#7a5236') => pied(r, h, c, 1.7, 8, 5), F = [[['#4f8f3f', '#a6d75f'], [[0, 5.3, 0, 1.9], [1.5, 4.5, .5, 1.4], [-1.4, 4.6, .3, 1.5], [.2, 4.3, -1.5, 1.35], [-.2, 4.1, 1.5, 1.3], [.4, 6.5, .2, 1.3]]], [['#3f8258', '#8fd08a'], [[0, 3.6, 0, 1.75], [0, 5, .1, 1.55], [.1, 6.3, 0, 1.2], [0, 7.4, 0, .8]]], [['#c97a9a', '#ffd3e2'], [[0, 5, 0, 1.7], [1.6, 4.5, 0, 1.3], [-1.3, 4.7, .8, 1.35], [-.6, 4.4, -1.4, 1.3], [.8, 5.7, .9, 1.2]]]][v];
  return fusion([tronc(.36, 4.6), P(TUBE, '#7a5236', .6, 3.6, .2, .12, 1.7, .12, 0, 0, -.8), P(TUBE, '#7a5236', -.6, 3.5, .1, .12, 1.7, .12, 0, 0, .8), ...F[1].map(([x, y, z, r], i) => P(feuillage(r, i + v * 3, F[0]), '#ffffff', x, y, z))]);
}
function batitGrandArbre(m, G) { // le vieil arbre de l'île du milieu, avec sa plateforme
  const y0 = 0, H = 15; Monde.blocs.push({ x: G.x, z: G.z, y0: y0 - 2, y1: y0 + H, r: G.r }); deco(pied(G.r, H, '#6f4a30', 1.75, 14, 9), '#6f4a30', G.x, y0 - .2, G.z);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .3, l = 2.4 + (i % 3) * .5; deco(new T.ConeGeometry(.55, l, 7), i % 2 ? '#7a5236' : '#6a452c', G.x + Math.sin(a) * (G.r + l * .33), y0 + .16, G.z + Math.cos(a) * (G.r + l * .33), 1, 1, .6, PI2 * 1.06, 0, 0 - 0); }
  for (const [a, h, l] of [[.4, 10.6, 5], [2, 11.4, 5.4], [3.6, 10.8, 5], [5.2, 11.6, 5.2]]) deco(new T.CylinderGeometry(.26, .55, l, 8), '#6f4a30', G.x + Math.sin(a) * l * .42, h + l * .28, G.z + Math.cos(a) * l * .42, 1, 1, 1, Math.cos(a) * .95, 0, -Math.sin(a) * .95);
  const T1 = ['#3f7f3a', '#9fd05a']; for (const [x, y, z, r] of [[0, 18.5, 0, 5], [5, 15.6, 2.2, 3.9], [-4.6, 15.8, 2.8, 4], [1.6, 15.4, -5.2, 3.9], [-3.4, 16.2, -3.6, 3.6], [2.2, 15.9, 5.6, 3.5], [5.4, 17.6, -2.6, 3.2], [-1.2, 21.4, 1.4, 3.4], [2.6, 20.4, -2.4, 3]]) deco(feuillage(r, x + y, T1), '#ffffff', G.x + x, y0 + y, G.z + z, 1, .82, 1);
  Bc(G.x, G.z, m.y0 - .3, 3.2, .3, 3.2, '#c8965e', { rond: .04 }); m.bois = '#6b4630'; balcon(m, 0, m.y0); const q = { x: G.x - 2.6, z: G.z - 2.6, y: m.y0, a: .8 }; Monde.coffresFixes.push(q);
  for (let i = 0; i < 9; i++) deco(TUBE8, '#7fae4a', G.x + Math.sin(i * 2.1) * 4.6, 12.2 - (i % 4) * .5, G.z + Math.cos(i * 2.1) * 4.6, .045, 3.4 + i % 4, .045); // lianes
}
/* ---------- îles et ponts, à voir ---------- */
function dessineIles(g) {
  const herbe = textureSol(256, (c, n) => { c.fillStyle = '#f2f2ea'; c.fillRect(0, 0, n, n); for (let i = 0; i < 2600; i++) { const x = alea() * n, y = alea() * n, a = alea(), v = 200 + a * 55 | 0; c.strokeStyle = `rgba(${v},${Math.min(255, v + 12)},${v - 26},.6)`; c.lineWidth = 1 + alea() * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - 5, x + (alea() - .5) * 9, y - 7 - alea() * 6); c.stroke(); } for (let i = 0; i < 26; i++) { const x = alea() * n, y = alea() * n, r = 14 + alea() * 24, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(176,200,140,.35)'); q.addColorStop(1, 'rgba(176,200,140,0)'); c.fillStyle = q; c.fillRect(0, 0, n, n); } }, 1, 1);
  const pos = [], col = [], uv = [], idx = [], rp = [], rc = [], ri = [], c = new T.Color(), h1 = new T.Color('#79bb4c'), h2 = new T.Color('#4c9a52'), h3 = new T.Color('#c3dc66'), terre = new T.Color('#d8b27a'), r1 = new T.Color('#a89a8c'), r2 = new T.Color('#7c7484'), r3 = new T.Color('#c9b79c'), S = 72;
  for (const I of Monde.iles) {
    const N1 = Math.round(I.r / 1.1), b0 = pos.length / 3, m = I.maison;
    for (let j = 0; j <= N1 + 2; j++) for (let s = 0; s <= S; s++) { // dessus, puis une frange d'herbe qui retombe
      const a = s % S / S * 6.283, b = bordIle(I, a), k = Math.min(1, j / N1), pend = j > N1, r = pend ? b + (j === N1 + 1 ? .34 : .16) : b * k, x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r, y = pend ? hautIle(I, I.x + Math.sin(a) * b, I.z + Math.cos(a) * b) - (j === N1 + 1 ? .28 : .9 + 1.1 * hash(s % S * 3 + 7, I.x | 0)) : hautIle(I, x, z), v = bruit(x / 6 + 60, z / 6 + 60);
      pos.push(x, y, z); uv.push(x / 7, z / 7 + (pend ? y / 7 : 0)); c.copy(h1).lerp(h2, lisse(.5, .85, v)).lerp(h3, lisse(.45, .1, v) * .8); if (pend) c.lerp(h2, .5); else { let d = Math.max(Math.abs(x - m.x) - m.hx, Math.abs(z - m.z) - m.hz); for (const [px, pz] of I.portes) { const ex = m.x + .4, ez = m.z + (pz > m.z ? 1 : -1) * (m.hz + 1.6), ux = ex - px, uz = ez - pz, t = Math.min(1, Math.max(0, ((x - px) * ux + (z - pz) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - px - ux * t, z - pz - uz * t) - .5); } c.lerp(terre, .85 * lisse(1.1, .3, d + bruit(x, z) * .5)); } col.push(c.r, c.g, c.b);
      if (j < N1 + 2 && s < S) { const q = b0 + j * (S + 1) + s; idx.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); } }
    const b1 = rp.length / 3, N2 = 9, SR = 36; for (let j = 0; j <= N2; j++) for (let s = 0; s <= SR; s++) { // dessous rocheux, en pointe
      const a = s % SR / SR * 6.283, k = 1 - j / N2, b = bordIle(I, a), w = k ? 1 + .17 * (hash(s % SR + j * 7, I.z | 0) - .5) * (j ? 1 : 0) : 1, r = b * k * w + (j === 0 ? -.1 : 0), y = j === 0 ? hautIle(I, I.x + Math.sin(a) * b, I.z + Math.cos(a) * b) - .5 : basIle(I, k) - (hash(s % SR * 5 + j, I.x | 0) - .3) * (k ? 2.4 : 0) - (k ? 0 : 2.5); rp.push(I.x + Math.sin(a) * r, y, I.z + Math.cos(a) * r); c.copy(r1).lerp(r2, lisse(.15, .9, j / N2)).lerp(r3, hash(j * 3, s % SR >> 1) * .45); rc.push(c.r, c.g, c.b); if (j < N2 && s < SR) { const q = b1 + j * (SR + 1) + s; ri.push(q, q + SR + 1, q + 1, q + 1, q + SR + 1, q + SR + 2); } }
    for (let i = 0; i < I.r * 1.4; i++) { const a = alea() * 6.283, b = bordIle(I, a), l = 1.5 + alea() * 3.6; deco(new T.ConeGeometry(.09, l, 4), i % 2 ? '#5f9f45' : '#3f7f4a', I.x + Math.sin(a) * (b + .2), I.y - .9 - l / 2, I.z + Math.cos(a) * (b + .2), 1, 1, 1, Math.PI); } // racines et lierre qui pendent
    for (let i = 0; i < 3; i++) { const a = alea() * 6.283, d = I.r * (.5 + alea() * .9), e = .6 + alea() * 1.3; deco(caillou(1, i + I.x), '#9a9088', I.x + Math.sin(a) * d, I.y - I.fond * (.75 + alea() * .5), I.z + Math.cos(a) * d, e, e * 1.4, e, alea(), alea() * 3); } // éclats de roche qui flottent dessous
  }
  const mail = (p, k, i, mat, u) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(k, 3)); if (u) q.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); q.setIndex(i); q.computeVertexNormals(); const m = new T.Mesh(q, mat); m.receiveShadow = true; g.add(m); return m; };
  mail(pos, col, idx, new T.MeshLambertMaterial({ vertexColors: true, map: herbe, side: T.DoubleSide }), uv); mail(rp, rc, ri, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }));
}
function dessinePonts(g) {
  Monde.ponts.forEach((p, ip) => {
    const a = Math.atan2(p.ux, p.uz), corde = p.style === 'corde', pierre = p.style === 'pierre', pas = pierre ? 1.1 : corde ? .5 : .62, nb = Math.round(p.L / pas), C = pierre ? ['#cfc7b6', '#bdb4a4', '#d8d0c0'] : corde ? ['#c8965e', '#b98350', '#d0a06a'] : ['#b07a48', '#a06a3c', '#bd8a55'];
    const en = (t, u, h = 0) => [p.x0 + p.ux * p.L * t + p.uz * u, dessusPont(p, t) + h, p.z0 + p.uz * p.L * t - p.ux * u], incl = t => -Math.atan(((p.y1 - p.y0) + p.f * 4 * (1 - 2 * t)) / p.L);
    const pose1 = (geo, c, t, u, h, rx = incl(t)) => { const [x, y, z] = en(t, u, h), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), rx)); pieces.push({ g: geo, c: new T.Color(c), m: new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(1, 1, 1)) }); };
    const lame = boite(p.l * 2, pierre ? .4 : .14, p.L / nb * (pierre ? 1.03 : .86), .03); for (let i = 0; i < nb; i++) pose1(lame, C[(i * 7 + (i >> 1)) % 3], (i + .5) / nb, 0, pierre ? -.2 : -.07);
    const lien = (t0, t1, u, h, e, c, ventre = 0) => { const A = en(t0, u, h), B1 = en(t1, u, h), m = en((t0 + t1) / 2, u, h - ventre), trait = (q, r) => { const d = new T.Vector3(r[0] - q[0], r[1] - q[1], r[2] - q[2]), l = d.length(); pieces.push({ g: TUBE5, c: new T.Color(c), m: new T.Matrix4().compose(new T.Vector3((q[0] + r[0]) / 2, (q[1] + r[1]) / 2, (q[2] + r[2]) / 2), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(e, l + e, e)) }); }; ventre ? (trait(A, m), trait(m, B1)) : trait(A, B1); };
    const np = Math.max(2, Math.round(p.L * (p.g1 - p.g0) / (pierre ? 3 : 2.3)));
    for (const s of [-1, 1]) { const u = s * (p.l - .06); for (let i = 0; i <= np; i++) { const t = p.g0 + (p.g1 - p.g0) * i / np; pose1(boite(pierre ? .34 : .14, pierre ? 1.15 : 1.2, pierre ? .34 : .14, .04), pierre ? '#b3aa9a' : '#6b4630', t, u, .55, 0); if (pierre) pose1(boite(.46, .16, .46, .05), '#d8d0c0', t, u, 1.18, 0); else if (!corde && i % 3 === 1) pose1(boite(.24, .3, .24, .05), '#ffe08a', t, u, 1.3, 0); if (i < np) { const t1 = p.g0 + (p.g1 - p.g0) * (i + 1) / np; lien(t, t1, u, 1.08, pierre ? .1 : .045, pierre ? '#cfc7b6' : '#e2cfa0', pierre ? 0 : .13); lien(t, t1, u, .55, pierre ? .07 : .035, pierre ? '#bdb4a4' : '#e2cfa0', pierre ? 0 : .1); } } }
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) lien(i / 10, (i + 1) / 10, s * p.l * .72, pierre ? -.45 : -.2, pierre ? .3 : .09, pierre ? '#a89f90' : '#7a5236'); // poutres
    if (corde) for (let i = 1; i < np; i += 2) for (const s of [-1, 1]) { const t = p.g0 + (p.g1 - p.g0) * (i + .5) / np; pose1(new T.PlaneGeometry(.4, .42), ['#f0563f', '#ffd23c', '#4fb3e8', '#ffffff', '#6fbf5a'][(i + s + 5) % 5], t, s * (p.l - .06), .72, 0); }
    if (ip % 4 === 3 || ip === Monde.ponts.length - 1) pose(g);
  });
}
const TUBE5 = new T.CylinderGeometry(1, 1, 1, 5, 1, true);

/* ---------- trajets des adversaires : îles, ponts, maisons et étages ---------- */
function creeNavCiel() {
  const mn = 1.2, c = CIEL.R + 2, nb = Math.ceil(c * 2 / mn), n = navVide(nb, nb, -c, -c, mn), marge = (I, x, z) => bordIle(I, Math.atan2(x - I.x, z - I.z)) - Math.hypot(x - I.x, z - I.z) > (Monde.ponts.some(p => p.style !== 'corde' && loinPont(p, x, z) < p.l - .6) ? .3 : 1.5);
  for (let j = 0; j < nb; j++) for (let i = 0; i < nb; i++) {
    const x = -c + (i + .5) * mn, z = -c + (j + .5) * mn, I = ileEn(x, z), ponts = pontsPres(x, z), blocs = blocsPres(x, z); if (!I && !ponts.length && !blocs.length) continue;
    const L = []; if (I && marge(I, x, z)) L.push([hautIle(I, x, z), 0]); for (const p of ponts) { const t = surPont(p, x, z, -.62); if (t !== null) L.push([dessusPont(p, t), 1]); } for (const b of blocs) if (b.y1 - b.y0 < .5 || b.pente || b.hx > 2) if (dansBloc(b, x, z, 0)) L.push([haut(b, x, z), 0]); L.sort((a, b) => a[0] - b[0]);
    let av = -99; for (let [y, pont] of L) { const s = appui(x, y + .3, z).y; if (s - y < .3) y = s; if (y - av < .4 || solide(x, y + 1.7, z) || [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]].some(([u, v]) => solide(x + u, y + .95, z + v)) || s - y > .2) continue; av = y; n.col[j * nb + i].push(n.x.length); n.x.push(x); n.y.push(y); n.z.push(z); n.mat.push(null); n.pont.push(pont); }
  }
  relieNav(n); // on ne garde que ce qui est relié à la grande île
  const vu = new Uint8Array(n.x.length), f = [noeudNef(n, 6.5, 0, 9.5)]; vu[f[0]] = 1; for (let k = 0; k < f.length; k++) for (let q = 0; q < 8; q++) { const m = n.v[f[k] * 8 + q]; if (m >= 0 && !vu[m]) { vu[m] = 1; f.push(m); } }
  n.relie = f.length; n.col = n.col.map(l => l.filter(o => vu[o])); n.bons = f; return n;
}
function endroitCiel(x, z, r, cx, cz) { // un endroit praticable près de (x, z), et à moins de r mètres de (cx, cz)
  const n = Monde.nav; let m = -1, bd = 1e9; for (let i = 0; i < 70; i++) { const o = n.bons[Math.random() * n.bons.length | 0]; if (Math.hypot(n.x[o] - cx, n.z[o] - cz) > r || n.pont[o]) continue; const d = Math.hypot(n.x[o] - x, n.z[o] - z); if (d < bd) { bd = d; m = o; } } return m < 0 ? null : { x: n.x[m], z: n.z[m], y: n.y[m] };
}
function departsCiel(nb) { // au-dessus d'îles différentes autant que possible
  const L = Monde.iles.map(I => [Math.random(), I]).sort((a, b) => a[0] - b[0]).map(v => v[1]); return Array.from({ length: nb }, (_, i) => { const I = L[i % L.length], a = Math.random() * 6.283, r = I.r * .55; return [I.x + Math.sin(a) * r, I.y, I.z + Math.cos(a) * r]; });
}
/* ---------- plan ---------- */
function fondCiel(c, sx, sy, ech) {
  c.fillStyle = '#8cc8ec'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 34; i++) { c.beginPath(); c.ellipse(hash(i, 3) * c.canvas.width, hash(i, 9) * c.canvas.height, 12 + hash(i, 5) * 16, 6 + hash(i, 7) * 6, 0, 0, 7); c.fill(); }
  c.lineCap = 'butt'; for (const p of Monde.ponts) { const corde = p.style === 'corde'; c.strokeStyle = corde ? '#fff0c8' : '#8a5629'; c.lineWidth = corde ? 2.5 : 6; c.beginPath(); c.moveTo(sx(p.x0), sy(p.z0)); c.lineTo(sx(p.x1), sy(p.z1)); c.stroke(); }
  for (const I of Monde.iles) { c.fillStyle = '#5da548'; c.strokeStyle = '#3d7a38'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, b = bordIle(I, a); c.lineTo(sx(I.x + Math.sin(a) * b), sy(I.z + Math.cos(a) * b)); } c.closePath(); c.fill(); c.stroke(); }
  for (const p of Monde.ponts) if (p.style === 'corde') { c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 2; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(sx(p.x0), sy(p.z0)); c.lineTo(sx(p.x1), sy(p.z1)); c.stroke(); c.setLineDash([]); }
  for (const I of Monde.iles) { const m = I.maison, w = m.hx * ech, h = m.hz * ech; c.fillStyle = m.tuile; c.fillRect(sx(m.x) - w, sy(m.z) - h, 2 * w, 2 * h); }
}
