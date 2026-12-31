'use strict';
// Outils communs à toutes les cartes (collisions, formes) et première carte, l'île.
// Les cartes sont toujours les mêmes, pour que le joueur apprenne à les connaître.
// Convention d'angle partout : avant = (sin a, cos a) sur (x, z).
const RAYON_ILE = 135, TAILLE = 328, PAS = 2, N = TAILLE / PAS;
const lisse = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const ecart = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

let graine = 20261;
function alea() { // hasard reproductible, réservé à la carte
  graine = (graine + 0x6D2B79F5) | 0;
  let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function hash(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function bruit(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = lisse(0, 1, x - i), v = lisse(0, 1, z - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
function relief(x, z) {
  const r = Math.hypot(x, z);
  const h = 1.6 + Math.pow(bruit(x / 34 + 9, z / 34 + 4), 1.5) * 11 + bruit(x / 11, z / 11) * 1.3;
  return -5 + lisse(152, 122, r) * (h + 5);
}

const Monde = { maisons: [], geants: [], rebonds: [], coffresFixes: [], constructions: [], blocs: [], grille: new Map(), mobiles: [], obstacles: [] }; // carte en cours, voir chargeCarte
const H = new Float32Array((N + 1) * (N + 1));
function hauteur(x, z) {
  if (Monde.plat !== undefined) return Monde.plat;
  let gx = (x + TAILLE / 2) / PAS, gz = (z + TAILLE / 2) / PAS;
  gx = Math.min(N - .001, Math.max(0, gx)); gz = Math.min(N - .001, Math.max(0, gz));
  const i = gx | 0, j = gz | 0, u = gx - i, v = gz - j, k = j * (N + 1) + i;
  const a = H[k], b = H[k + 1], c = H[k + N + 1], d = H[k + N + 2];
  return u + v < 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
}

/* ---------- placement ---------- */
const MUR = 5, HAUT_MUR = 4.6, PORTE = .46; // rayon des murs, hauteur, demi-angle de la porte
function placeIle() {
  Monde.geants.push({ x: 0, z: 0, r: 3.4, h: 17, R: 17, H: 7, v: 0, mega: true });
  let garde = 0;
  while (Monde.maisons.length < 10 && garde++ < 5000) {
    const a = alea() * 6.283, r = 26 + alea() * 62, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Monde.maisons.some(m => Math.hypot(m.x - x, m.z - z) < 31)) continue;
    Monde.maisons.push({ x, z, y: Math.max(2, relief(x, z)), porte: Math.atan2(-x, -z) + (alea() - .5) * 1.6, v: Monde.maisons.length % 4 });
  }
  const nivelle = () => { for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * PAS - TAILLE / 2, z = j * PAS - TAILLE / 2;
    let h = relief(x, z);
    for (const m of Monde.maisons) { const d = Math.hypot(x - m.x, z - m.z); if (d < 17) h += (m.y - h) * lisse(17, 9.5, d); }
    H[j * (N + 1) + i] = h;
  } }; nivelle();
  const libre = (x, z, marge) => Monde.maisons.every(m => Math.hypot(m.x - x, m.z - z) > 9 + marge) && Monde.geants.every(g => Math.hypot(g.x - x, g.z - z) > g.r + marge + 1.5);
  garde = 0;
  while (Monde.geants.length < 62 && garde++ < 9000) {
    const a = alea() * 6.283, r = Math.sqrt(alea()) * 98 + 5, x = Math.sin(a) * r, z = Math.cos(a) * r, e = .75 + alea() * alea() * 1.3;
    if (!libre(x, z, 3.5 * e + 1)) continue;
    Monde.geants.push({ x, z, r: .85 * e, h: 6.2 * e, R: 4.3 * e, H: 2.6 * e, v: 1 + (alea() * 4 | 0), e });
  }
  garde = 0;
  while (Monde.rebonds.length < 30 && garde++ < 5000) {
    const a = alea() * 6.283, r = Math.sqrt(alea()) * 95, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!libre(x, z, 2) || Monde.rebonds.some(b => Math.hypot(b.x - x, b.z - z) < 12)) continue;
    Monde.rebonds.push({ x, z, y: hauteur(x, z), R: 1.7, anim: 0 });
  }
  // couronne ajoutée autour de l'île d'origine, dont le centre ne change pas
  const avant = graine; graine = 4242; const anneau = (a, b) => { const u = alea() * 6.283, r = Math.sqrt(a * a + alea() * (b * b - a * a)); return [Math.sin(u) * r, Math.cos(u) * r]; }, dedans = (x, z, m) => libre(x, z, m) && Monde.rebonds.every(b => Math.hypot(b.x - x, b.z - z) > m + 3);
  for (garde = 0; Monde.maisons.length < 15 && garde < 6000; garde++) { const [x, z] = anneau(98, 116); if (Monde.maisons.some(m => Math.hypot(m.x - x, m.z - z) < 31) || !dedans(x, z, 7)) continue; Monde.maisons.push({ x, z, y: Math.max(2, relief(x, z)), porte: Math.atan2(-x, -z) + (alea() - .5) * 1.6, v: Monde.maisons.length % 4 }); }
  nivelle();
  for (garde = 0; Monde.geants.length < 98 && garde < 9000; garde++) { const [x, z] = anneau(92, 125), e = .75 + alea() * alea() * 1.3; if (dedans(x, z, 3.5 * e + 1)) Monde.geants.push({ x, z, r: .85 * e, h: 6.2 * e, R: 4.3 * e, H: 2.6 * e, v: 1 + (alea() * 4 | 0), e }); }
  for (garde = 0; Monde.rebonds.length < 44 && garde < 5000; garde++) { const [x, z] = anneau(92, 122); if (libre(x, z, 2) && Monde.rebonds.every(b => Math.hypot(b.x - x, b.z - z) > 12)) Monde.rebonds.push({ x, z, y: 0, R: 1.7, anim: 0 }); }
  graine = avant; for (const b of Monde.rebonds) b.y = hauteur(b.x, b.z);
  for (const g of Monde.geants) g.y = hauteur(g.x, g.z) - .3;
  for (const m of Monde.maisons) {
    m.y = hauteur(m.x, m.z);
    for (const d of [-.75, .75]) { const a = m.porte + Math.PI + d; Monde.coffresFixes.push({ x: m.x + Math.sin(a) * 3.3, z: m.z + Math.cos(a) * 3.3, a: a + Math.PI, maison: m }); }
  }
  garde = 0;
  while (Monde.coffresFixes.length < 28 && garde++ < 3000) {
    const a = alea() * 6.283, r = Math.sqrt(alea()) * 92, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (libre(x, z, 2) && Monde.rebonds.every(b => Math.hypot(b.x - x, b.z - z) > 4)) Monde.coffresFixes.push({ x, z, a: alea() * 6, maison: null });
  }
}
const maisonIci = (x, z, r = MUR) => Monde.maisons.find(m => Math.hypot(x - m.x, z - m.z) < r);
const dansPorte = (m, x, z, marge = 0) => Math.abs(ecart(Math.atan2(x - m.x, z - m.z), m.porte)) < PORTE - marge;

/* ---------- constructions ---------- */
const COTE = 4, MONTEE = 3;
function local(c, x, z) { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.a), k = Math.cos(c.a); return [dx * k - dz * s, dx * s + dz * k]; }
function dessusConstruction(c, x, z) { // hauteur de la surface, ou null en dehors
  const [u, v] = local(c, x, z);
  if (Math.abs(u) > COTE / 2 || Math.abs(v) > COTE / 2) return null;
  return c.type === 'rampe' ? c.y + MONTEE * (v + COTE / 2) / COTE : c.y;
}

/* ---------- blocs : boîtes droites ou cylindres (r), sur lesquels on peut monter ---------- */
const CASE = 8, cle = (x, z) => Math.floor(x / CASE) * 4096 + Math.floor(z / CASE), RIEN = [];
const haut = (b, x, z) => b.pente ? b.y1 + b.pente * Math.min(1, Math.max(0, (z - b.z) / (2 * b.hz) + .5)) : b.y1; // dessus d'un bloc, en pente ou non
const dansBloc = (b, x, z, m) => b.r ? (x - b.x) ** 2 + (z - b.z) ** 2 < (b.r + m) ** 2 : Math.abs(x - b.x) < b.hx + m && Math.abs(z - b.z) < b.hz + m;
function rangeBlocs() { // chaque bloc est inscrit dans les cases qu'il touche ; les blocs mobiles, sur toute leur course
  Monde.grille.clear();
  for (const b of Monde.blocs) { const mx = (b.r || b.hx) + 1 + (b.ampl || 0), mz = (b.r || b.hz) + 1; for (let i = Math.floor((b.x - mx) / CASE); i <= Math.floor((b.x + mx) / CASE); i++) for (let j = Math.floor((b.z - mz) / CASE); j <= Math.floor((b.z + mz) / CASE); j++) { const k = i * 4096 + j; if (!Monde.grille.has(k)) Monde.grille.set(k, []); Monde.grille.get(k).push(b); } }
}
const blocsPres = (x, z) => Monde.grille.get(cle(x, z)) || RIEN;

/* ---------- questions physiques ---------- */
const support = { y: 0, objet: null };
function appui(x, y, z) { // le sol sous des pieds situés à la hauteur y
  let best = hauteur(x, z), obj = null;
  for (const g of Monde.geants) {
    const d = Math.hypot(x - g.x, z - g.z); if (d >= g.R) continue;
    const t = g.y + g.h + g.H * Math.sqrt(1 - (d / g.R) ** 2);
    if (t > best && y >= t - .8) { best = t; obj = g; }
  }
  for (const m of Monde.maisons) {
    const d = Math.hypot(x - m.x, z - m.z); if (d >= 7.6) continue;
    const t = m.y + HAUT_MUR + 4 * Math.sqrt(1 - (d / 7.6) ** 2);
    if (t > best && y >= t - .8) { best = t; obj = m; }
  }
  for (const b of blocsPres(x, z)) if (!b.mort && dansBloc(b, x, z, .12)) { const t = haut(b, x, z); if (t > best && y >= t - .8) { best = t; obj = b; } }
  for (const c of Monde.constructions) {
    const t = dessusConstruction(c, x, z);
    if (t !== null && t > best && y >= t - .8) { best = t; obj = c; }
  }
  if (Monde.bateau) { const t = appuiNef(x, y, z, best); if (t > best) { best = t; obj = null; } } else if (Monde.iles) { const p = appuiCiel(x, y, z, best); if (appuiCiel.y > best) { best = appuiCiel.y; obj = p; } }
  support.y = best; support.objet = obj; return support;
}
const evase = (t, k) => 1 + (k - 1) * Math.pow(1 - t, 3) + .22 * Math.pow(t, 4); // profil d'un pied, large en bas et en haut
const rayonPied = (g, y) => g.r * evase(Math.min(1, Math.max(0, (y - g.y) / (g.h * 1.09))), 1.5);
const dessous = t => (1 - t) * .22 - .16 * Math.sin(t * Math.PI); // creux sous un chapeau, en part de sa hauteur
function solide(x, y, z, saufMaison) { // un point est-il dans le décor ?
  if (y < hauteur(x, z) || (Monde.bateau && solideNef(x, y, z)) || (Monde.iles && solideCiel(x, y, z))) return true;
  if (Monde.boite && (Math.abs(x) > Monde.boite || Math.abs(z) > Monde.boite || y > Monde.plafond)) return true;
  for (const b of blocsPres(x, z)) if (!b.mort && y > b.y0 && y < haut(b, x, z) && dansBloc(b, x, z, 0)) return true;
  for (const g of Monde.geants) {
    const d2 = (x - g.x) ** 2 + (z - g.z) ** 2; if (d2 > g.R * g.R) continue;
    const y0 = g.y + g.h;
    if (y < y0 ? d2 < rayonPied(g, y) ** 2 || y > y0 + dessous(Math.sqrt(d2) / g.R) * g.H : d2 / (g.R * g.R) + ((y - y0) / g.H) ** 2 < 1) return true;
  }
  for (const m of Monde.maisons) {
    if (m === saufMaison) continue;
    const d = Math.hypot(x - m.x, z - m.z); if (d > 7.6) continue;
    const y0 = m.y + HAUT_MUR;
    if (y < y0 ? d > MUR - .3 && d < MUR + .4 && !dansPorte(m, x, z) : (d / 7.6) ** 2 + ((y - y0) / 4) ** 2 < 1) return true;
  }
  return false;
}
function plancheEntre(x0, y0, z0, x1, y1, z1, sauf = null) { // une planche coupe-t-elle ce trait ? (sauf celles de « sauf »)
  for (const c of Monde.constructions) {
    if (c.par === sauf && sauf || Math.abs(c.x - x0) > Math.abs(x1 - x0) + 3 || Math.abs(c.z - z0) > Math.abs(z1 - z0) + 3) continue;
    const [u0, v0] = local(c, x0, z0), [u1, v1] = local(c, x1, z1), p = c.type === 'rampe' ? MONTEE / COTE : 0, d0 = c.y + p * (v0 + COTE / 2), d1 = c.y + p * (v1 + COTE / 2), f0 = y0 - d0, f1 = y1 - d1;
    if (f0 * f1 > 0 || f0 === f1) continue;
    const t = f0 / (f0 - f1); if (Math.abs(u0 + (u1 - u0) * t) <= COTE / 2 + .05 && Math.abs(v0 + (v1 - v0) * t) <= COTE / 2 + .05) return c;
  }
  return null;
}
const rebondEn = (x, y, z, m = 0) => Monde.rebonds.find(b => { const d = ((x - b.x) ** 2 + (z - b.z) ** 2) / (b.R + m) ** 2; return d < 1 && y > b.y - .3 && y < b.y + m + 1.35 * Math.sqrt(1 - d); }); // point dans un champignon jaune
function traitLibre(x0, y0, z0, x1, y1, z1, pas = .45) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / pas); for (let i = 1; i < n; i++) { const t = i / n; if (solide(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t)) return false; } return true; }
function vueLibre(a, b) { // ligne de vue entre deux personnages
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz), n = Math.ceil(d / .9);
  for (let i = 1; i < n; i++) { const t = i / n; if (solide(a.x + dx * t, a.y + 1.2 + dy * t, a.z + dz * t)) return false; }
  return true;
}
/* trajets dans la maison : une grille du sol, où l'on cherche le chemin le plus court entre les meubles */
const MAILLE = 1.6; let grilleSol = null;
function creeGrilleSol() {
  const n = Math.ceil(Monde.boite * 2 / MAILLE), libre = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * MAILLE - Monde.boite, z = (j + .5) * MAILLE - Monde.boite; libre[j * n + i] = Math.max(Math.abs(x), Math.abs(z)) < Monde.boite - .9 && Monde.blocs.every(b => b.y0 > 1.9 || b.y1 < .9 || !dansBloc(b, x, z, .75)) ? 1 : 0; }
  return { n, libre, blocs: Monde.blocs };
}
const caseDe = v => Math.floor((v + Monde.boite) / MAILLE), centreCase = i => (i + .5) * MAILLE - Monde.boite;
function caseLibre(x, z) { // la case libre la plus proche d'un point
  const { n, libre } = grilleSol, ci = caseDe(x), cj = caseDe(z); let best = -1, bd = 1e9;
  for (let r = 0; r < 14 && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (i < 0 || j < 0 || i >= n || j >= n || Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || !libre[j * n + i]) continue; const d = (centreCase(i) - x) ** 2 + (centreCase(j) - z) ** 2; if (d < bd) { bd = d; best = j * n + i; } }
  return best;
}
function trajet(x0, z0, x1, z1) {
  if (!grilleSol || grilleSol.blocs !== Monde.blocs) grilleSol = creeGrilleSol();
  const { n, libre } = grilleSol, but = caseLibre(x1, z1), depart = caseLibre(x0, z0), T = { x: x1, z: z1, pts: null }; if (but < 0 || depart < 0) return T;
  // on part du but : chaque case retient la suivante sur le chemin
  const suite = new Int32Array(n * n).fill(-1), file = new Int32Array(n * n); let a = 0, f = 0; file[f++] = but; suite[but] = but;
  while (a < f && suite[depart] < 0) { const c = file[a++], i = c % n, j = (c - i) / n; for (let k = 0; k < 8; k++) { const u = PAS8[k][0], v = PAS8[k][1], p = i + u, q = j + v; if (p < 0 || q < 0 || p >= n || q >= n) continue; const o = q * n + p; if (!libre[o] || suite[o] >= 0 || (u && v && (!libre[j * n + p] || !libre[q * n + i]))) continue; suite[o] = c; file[f++] = o; } }
  if (suite[depart] < 0) return T;
  T.pts = []; for (let c = depart; ; c = suite[c]) { T.pts.push([centreCase(c % n), centreCase(Math.floor(c / n))]); if (c === but) break; }
  if (libre[caseDe(z1) * n + caseDe(x1)]) T.pts.push([x1, z1]); return T;
}
const PAS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function solDegage(x0, z0, x1, z1) { const { n, libre } = grilleSol, k = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .6); for (let i = 1; i <= k; i++) { const p = caseDe(x0 + (x1 - x0) * i / k), q = caseDe(z0 + (z1 - z0) * i / k); if (p < 0 || q < 0 || p >= n || q >= n || !libre[q * n + p]) return false; } return true; }
function suitTrajet(T, x, z) { // le point le plus loin du trajet que l'on peut rejoindre tout droit
  const P = T.pts; if (!P || !P.length) return null; let k = 0, bd = 1e9; for (let i = 0; i < Math.min(P.length, 12); i++) { const d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (d < bd) { bd = d; k = i; } }
  let m = k; for (let i = k + 1; i < Math.min(P.length, k + 14); i++) if (solDegage(x, z, P[i][0], P[i][1])) m = i; if (m === k && bd < .5 && k + 1 < P.length) m = k + 1; if (k > 0) P.splice(0, k); return P[m - k];
}
// plafonds : sur le bateau et dans le ciel, un plancher ou un toit arrête la tête, le tir et la caméra
const plafonne = () => !!(Monde.bateau || Monde.iles);
const plafondEn = (x, y, z, h) => Monde.bateau ? plafondNef(x, y, z, h) : Monde.iles ? plafondCiel(x, y, z, h) : null;
function pousseHorsMurs(p, r) { // pieds et murs repoussent les personnages
  for (const g of Monde.geants) {
    const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz), m = rayonPied(g, Math.max(p.y, g.y + .3) + .3) + r;
    if (d < m && p.y < g.y + g.h) { const k = m / (d || .01); p.x = g.x + dx * k; p.z = g.z + dz * k; }
  }
  for (const m of Monde.maisons) {
    const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz);
    if (Math.abs(d - MUR) > r + .3 || p.y > m.y + HAUT_MUR || p.y < m.y - 2 || dansPorte(m, p.x, p.z, .06)) continue;
    const k = (d < MUR ? MUR - r - .3 : MUR + r + .3) / (d || .01); p.x = m.x + dx * k; p.z = m.z + dz * k;
  }
  for (const b of blocsPres(p.x, p.z)) {
    if (b.mort || p.y >= haut(b, p.x, p.z) - .75 || p.y + 1.7 <= b.y0 || !dansBloc(b, p.x, p.z, r)) continue;
    if (b.dalle && p.y < b.y0 && dansBloc(b, p.x, p.z, 0)) continue; // sous un plancher, c'est le plafond qui arrête, pas le bord
    if (b.faux) { b.touche = p; continue; } // fausse porte : elle éclate
    const dx = p.x - b.x, dz = p.z - b.z;
    if (b.r) { const d = Math.hypot(dx, dz) || .01, k = (b.r + r) / d; p.x = b.x + dx * k; p.z = b.z + dz * k; continue; }
    const ex = b.hx + r - Math.abs(dx), ez = b.hz + r - Math.abs(dz); if (ex < ez) p.x += dx < 0 ? -ex : ex; else p.z += dz < 0 ? -ez : ez;
  }
  if (Monde.boite) { const m = Monde.boite - r - .3; p.x = Math.min(m, Math.max(-m, p.x)); p.z = Math.min(m, Math.max(-m, p.z)); return; }
  if (Monde.bateau) { pousseNef(p, r); return; } if (Monde.iles) { pousseCiel(p, r); return; } if (Monde.parcours) return;
  const d = Math.hypot(p.x, p.z); if (d > RAYON_ILE) { p.x *= RAYON_ILE / d; p.z *= RAYON_ILE / d; }
}

/* ---------- fabrication des formes ---------- */
const T = THREE;
const degrade = new T.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, T.RedFormat);
degrade.minFilter = degrade.magFilter = T.NearestFilter; degrade.needsUpdate = true;
const toon = o => new T.MeshToonMaterial({ gradientMap: degrade, ...o });
const matCouleurs = toon({ vertexColors: true });
const matDouble = toon({ vertexColors: true, side: T.DoubleSide });

// un morceau : géométrie, couleur, position, échelle, rotation
function P(g, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  return { g, c: new T.Color(c), m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)) };
}
function fusion(parts) {
  const pos = [], nor = [], col = [], idx = [];
  for (const { g, c, m } of parts) {
    const q = g.clone().applyMatrix4(m), p = q.attributes.position, n = q.attributes.normal, base = pos.length / 3, vc = q.attributes.color;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
      vc ? col.push(vc.getX(i), vc.getY(i), vc.getZ(i)) : col.push(c.r, c.g, c.b);
    }
    if (q.index) for (let i = 0; i < q.index.count; i++) idx.push(base + q.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(base + i);
  }
  const f = new T.BufferGeometry();
  f.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); f.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); f.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  f.setIndex(idx); return f;
}
const BOULE = new T.SphereGeometry(1, 16, 12), PETITE = new T.SphereGeometry(1, 9, 7), CUBE = new T.BoxGeometry(1, 1, 1), TUBE = new T.CylinderGeometry(1, 1, 1, 14), CONE = new T.ConeGeometry(1, 1, 12), TACHE = new T.SphereGeometry(1, 10, 3, 0, Math.PI * 2, 0, Math.PI / 2), GRAIN = new T.OctahedronGeometry(1);

function chapeau(R, Hc, y, couleur, dessous, taches, nb, seg = 26, fin = seg > 16) { // fin = false : version allégée pour les petites plantes
  const nh = fin ? 8 : 3, nb2 = fin ? 4 : 1;
  const haut = [], bas = [];
  for (let i = 0; i <= nh; i++) { const t = i / nh * Math.PI / 2; haut.push(new T.Vector2(Math.max(.001, R * Math.cos(t)), Hc * Math.sin(t))); }
  for (let i = 0; i <= nb2; i++) { const t = i / nb2; bas.push(new T.Vector2(Math.max(.001, R * t), -Hc * .16 * Math.sin(t * Math.PI) + (1 - t) * Hc * .22)); }
  const parts = [P(new T.LatheGeometry(haut, seg), couleur, 0, y), P(new T.LatheGeometry(bas, seg), dessous, 0, y)];
  if (fin) parts.push(P(new T.TorusGeometry(R * .985, Hc * .055, 4, seg), couleur, 0, y, 0, 1, 1, 1, Math.PI / 2));
  for (let i = 0; i < nb; i++) { // taches posées sur le dôme
    const a = i * 2.4, t = .25 + (i / nb) * 1.15, x = R * Math.cos(t), h = Hc * Math.sin(t), s = R * (.1 + .07 * ((i * 7) % 3));
    const n = new T.Vector3(Math.cos(t) / R * Math.sin(a), Math.sin(t) / Hc, Math.cos(t) / R * Math.cos(a)).normalize();
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n);
    parts.push({ g: fin ? TACHE : GRAIN, c: new T.Color(taches), m: new T.Matrix4().compose(new T.Vector3(x * Math.sin(a), y + h, x * Math.cos(a)), q, new T.Vector3(s, R * .035, s)) });
  }
  return parts;
}
function pied(r, h, c, large = 1.5, seg = 14, n = 6) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new T.Vector2(r * evase(t, large), h * t)); }
  return P(new T.LatheGeometry(pts, seg), c);
}
const COULEURS = [ // chapeau, dessous, taches, pied
  ['#f0563f', '#ffd9a6', '#fff3d6', '#fff0d2'], ['#17a7a0', '#c9f2dc', '#ffe46b', '#fdeccb'], ['#ff9b2f', '#ffe7b0', '#fff6dd', '#ffe9cc'],
  ['#d9418c', '#ffd0dc', '#ffe9f0', '#fff0dc'], ['#6a57c9', '#d9d2ff', '#8ff0e0', '#efe6ff']];

let geoRebond;
function creeRebonds(groupe) {
  geoRebond = geoRebond || fusion([pied(.55, .75, '#fff0d2', 1.3), ...chapeau(1.7, .65, .6, '#ffe14d', '#fff3c0', '#ff7a4d', 9, 22), P(new T.TorusGeometry(1.1, .09, 6, 22), '#ff7a4d', 0, 1.12, 0, 1, 1, 1, Math.PI / 2)]);
  Monde.maillesRebond = Monde.rebonds.map(b => { const o = new T.Mesh(geoRebond, matCouleurs); o.position.set(b.x, b.y, b.z); o.castShadow = true; groupe.add(o); b.e = b.R / 1.7; o.scale.set(b.e, 1, b.e); return o; });
}
const COTES = 170; // demi-côté, en mètres, de l'image des hauteurs qui sert à dessiner l'écume autour de l'île
function cotesIle() { const n = 256, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const h = hauteur(((i + .5) / n - .5) * COTES * 2, ((j + .5) / n - .5) * COTES * 2), k = (j * n + i) * 4; d[k] = Math.max(0, Math.min(255, (h + 8) / 12 * 255)); d[k + 3] = 255; } const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
function creeDecor(scene) {
  // relief
  const pos = [], col = [], idx = [], c = new T.Color(), herbe = new T.Color('#5dbb52'), mousse = new T.Color('#2f9a6b'), clair = new T.Color('#b5d94c'), sable = new T.Color('#ffdf9a'), terre = new T.Color('#e5b06c');
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i * PAS - TAILLE / 2, z = j * PAS - TAILLE / 2, h = H[j * (N + 1) + i], b = bruit(x / 9 + 50, z / 9);
    pos.push(x, h, z);
    c.copy(herbe).lerp(mousse, lisse(.45, .8, b)).lerp(clair, lisse(.45, .15, b) * .7).lerp(sable, lisse(1.7, .5, h));
    for (const m of Monde.maisons) {
      const d = Math.hypot(x - m.x, z - m.z), a = Math.abs(ecart(Math.atan2(x - m.x, z - m.z), m.porte));
      if (d < 7.5 || (d < 15 && a * d < 2.6)) c.lerp(terre, .75);
    }
    col.push(c.r, c.g, c.b);
    if (i < N && j < N) { const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const sol = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); sol.receiveShadow = true; scene.add(sol);
  const eau = new T.Mesh(new T.CircleGeometry(520, 48).rotateX(-Math.PI / 2), matEau({ clair: '#5fe0d2', fond: '#1f9fbb', opacite: .88, carte: cotesIle(), rive: `(.35 - (texture2D(fonds, p / ${COTES * 2}. + .5).r * 12. - 8.)) * 2.2 + max(0., length(p) - ${COTES - 6}.)` })); eau.position.y = .35; scene.add(eau); Monde.eau = eau;

  const m4 = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  const lot = (geo, liste, ombre = true, mat = matCouleurs) => {
    const im = new T.InstancedMesh(geo, mat, liste.length); im.castShadow = ombre; im.receiveShadow = true; 
    liste.forEach((o, i) => im.setMatrixAt(i, m4.compose(new T.Vector3(o.x, o.y, o.z), q.setFromAxisAngle(Y, o.a || 0), new T.Vector3(o.e || 1, o.ey || o.e || 1, o.e || 1)))); scene.add(im); return im;
  };
  // champignons géants
  // semis découpé en carrés : ceux qui sont hors de la vue ne sont pas dessinés
  const instances = (geo, liste, ...reste) => { const c = {}, pas = liste.length > 300 ? TAILLE / 4 : TAILLE / 2; for (const o of liste) (c[Math.floor(o.x / pas) + ',' + Math.floor(o.z / pas)] ||= []).push(o); for (const l of Object.values(c)) lot(geo, l, ...reste); };
  const M = Monde.geants[0], C0 = COULEURS[0];
  const mega = new T.Mesh(fusion([pied(M.r, M.h + 1.2, C0[3]), ...chapeau(M.R, M.H, M.h, C0[0], C0[1], C0[2], 22, 44), P(new T.TorusGeometry(M.r * 1.25, .5, 8, 24), '#ffd9a6', 0, M.h * .66, 0, 1, 1, 1, Math.PI / 2)]), matDouble);
  mega.position.set(M.x, M.y, M.z); mega.castShadow = mega.receiveShadow = true; scene.add(mega);
  for (let v = 1; v <= 4; v++) {
    const K = COULEURS[v], l = Monde.geants.filter(o => o.v === v && !o.mega).map(o => ({ ...o, a: o.x }));
    instances(fusion([pied(.85, 6.8, K[3]), ...chapeau(4.3, 2.6, 6.2, K[0], K[1], K[2], 12)]), l, true, matDouble);
  }
  // champignons-trampolines
  creeRebonds(scene);
  // petites plantes sans collision
  const seme = (n, min, max) => { const l = []; let g2 = 0; while (l.length < n && g2++ < n * 6) { const a = alea() * 6.283, r = Math.sqrt(alea()) * 130, x = Math.sin(a) * r, z = Math.cos(a) * r; if (maisonIci(x, z, 7.5) || hauteur(x, z) < 1.2) continue; l.push({ x, y: hauteur(x, z) - .04, z, a: alea() * 6.28, e: min + alea() * (max - min) }); } return l; };
  const brin = new T.ConeGeometry(.09, .75, 3, 1, true);
  instances(fusion([0, 1, 2, 3, 4].map(i => P(brin, i % 2 ? '#3fae5a' : '#8fd05a', Math.sin(i * 1.3) * .22, .3, Math.cos(i * 1.3) * .22, 1, .7 + i * .12, 1, Math.cos(i * 1.3) * .35, 0, -Math.sin(i * 1.3) * .35))), seme(2000, .7, 1.7), false);
  for (const k of [1, 2, 3, 4]) { const K = COULEURS[k]; instances(fusion([pied(.09, .42, K[3], 1.5, 5, 2), ...chapeau(.3, .22, .36, K[0], K[1], K[2], 4, 8)]), seme(110, .8, 2.4), false); }
  instances(fusion([P(new T.CylinderGeometry(1, 1, 1, 3, 1, true), '#3fae5a', 0, .3, 0, .035, .6, .035), ...[0, 1, 2, 3, 4].map(i => P(GRAIN, '#ffffff', Math.sin(i * 1.257) * .15, .62, Math.cos(i * 1.257) * .15, .11, .05, .11)), P(GRAIN, '#ffc93c', 0, .65, 0, .09)]), seme(370, .8, 1.5), false);
  // rochers de bord de mer
  const rocs = []; for (let i = 0; i < 76; i++) { const a = i / 76 * 6.283 + alea() * .1, r = 139 + alea() * 9; rocs.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, y: 0, a: alea() * 6, e: 1.2 + alea() * 3 }); }
  instances(new T.DodecahedronGeometry(1), rocs, false, toon({ color: '#8f9bb0' }));

  // maisons
  for (const m of Monde.maisons) {
    const K = COULEURS[1 + m.v], g = new T.Group(); g.position.set(m.x, m.y, m.z); g.rotation.y = m.porte; // porte vers +z local
    const mur = new T.CylinderGeometry(MUR, MUR + .35, HAUT_MUR + .3, 40, 1, true, PORTE, 2 * Math.PI - 2 * PORTE);
    m.matMur = toon({ color: '#fff0d2', side: T.DoubleSide, transparent: true });
    m.mur = new T.Mesh(mur, m.matMur); m.mur.position.y = HAUT_MUR / 2; m.mur.castShadow = m.mur.receiveShadow = true; g.add(m.mur);
    m.toit = new T.Mesh(fusion([...chapeau(7.6, 4, HAUT_MUR, K[0], K[1], K[2], 15, 36), P(TUBE, '#e5b06c', 3, 8, -2, .55, 2.2, .55), P(TUBE, '#c98a4b', 3, 9.1, -2, .7, .3, .7)]), matDouble); m.toit.castShadow = true; g.add(m.toit);
    const p = Math.sin(PORTE) * MUR, zp = Math.cos(PORTE) * MUR, parts = [P(TUBE, '#d99a5b', 0, .03, 0, MUR, .1, MUR)];
    for (const s of [-1, 1]) parts.push(P(TUBE, '#c98a4b', s * p, HAUT_MUR / 2, zp, .3, HAUT_MUR, .3), P(PETITE, '#ffe46b', s * (p + .1), 3.4, zp + .55, .32, .4, .32));
    parts.push(P(CUBE, '#c98a4b', 0, HAUT_MUR - .35, zp, p * 2 + .5, .55, .5));
    for (const a of [1.35, -1.35, 2.3, -2.3]) { // fenêtres rondes
      const x = Math.sin(a) * (MUR + .2), z = Math.cos(a) * (MUR + .2);
      parts.push(P(TUBE, '#ffe88a', x, 2.6, z, .7, .16, .7, Math.PI / 2, 0, -a), P(new T.TorusGeometry(.75, .13, 6, 18), '#c98a4b', x, 2.6, z, 1, 1, 1, 0, a, 0));
    }
    // mobilier : tapis, table-champignon, tabourets
    parts.push(P(TUBE, K[0], 0, .1, .4, 2.3, .04, 2.3), P(TUBE, K[1], 0, .12, .4, 1.6, .04, 1.6), P(TUBE, '#fff0d2', 0, .1, -4, .25, 1.5, .25), P(BOULE, '#f0563f', 0, .8, -4, .8, .3, .8));
    for (let i = 0; i < 5; i++) { const u = (i % 2 - .5) * .9, v = MUR + 1.2 + i * 1.7, s = Math.sin(m.porte), k = Math.cos(m.porte); parts.push(P(TUBE, '#f3dcae', u, hauteur(m.x + u * k + v * s, m.z - u * s + v * k) - m.y + .03, v, .75, .08, .6)); }
    const deco = new T.Mesh(fusion(parts), matCouleurs); deco.castShadow = deco.receiveShadow = true; g.add(deco); scene.add(g);
  }
}
