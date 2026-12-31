'use strict';
// Quatrième carte : un grand voilier à trois niveaux (cale, entrepont, pont) et deux châteaux, qui coule pendant la partie.
// Le bateau ne bouge jamais dans le calcul : c'est la mer qui monte et s'incline autour de lui, et la caméra qui penche avec elle.
const NEF = { A: -100, B: 110, L: 30, P1: 6.4, P2: 12.8, P3: 19.2, AR: -62, AV: 82, MER: 5, FOND: -14, RAIL: 1.1, EP: .5, MUR: .7 }; // arrière, avant, demi-largeur, planchers, façades des châteaux, flottaison, fond, rambarde
const demiCoque = z => z < NEF.A || z > NEF.B ? 0 : z < -70 ? NEF.L - 6 * ((-70 - z) / 30) ** 2 : z < 40 ? NEF.L : NEF.L * Math.sqrt(Math.max(0, 1 - ((z - 40) / 70) ** 2));
const hautCoque = z => (z <= NEF.AR || z >= NEF.AV ? NEF.P3 : NEF.P2) + NEF.RAIL;
const dedansNef = (x, z, m = 0) => z > NEF.A + m && z < NEF.B && Math.abs(x) < demiCoque(z) - m;
const dansTrou = (N, x, z) => N.trous.some(t => Math.abs(x - t.x) < t.hx && Math.abs(z - t.z) < t.hz);

/* ---------- questions physiques propres au bateau (appelées par monde.js) ---------- */
function appuiNef(x, y, z, best) {
  if (z < NEF.A || z > NEF.B) return best; const l = demiCoque(z), ax = Math.abs(x); if (ax > l + .1) return best;
  for (const N of Monde.niveaux) if (N.y > best && y >= N.y - .8 && z >= N.z0 && z <= N.z1 && !dansTrou(N, x, z)) best = N.y;
  const h = hautCoque(z); if (!Monde.vole && h > best && y >= h - .8 && (ax > l - NEF.MUR || z < NEF.A + NEF.MUR)) best = h; return best;
}
function solideNef(x, y, z) {
  if (z < NEF.A || z > NEF.B || y < -4) return false; const l = demiCoque(z), ax = Math.abs(x); if (ax > l) return false;
  if (y < 0) return true; if ((ax > l - NEF.MUR || z < NEF.A + NEF.MUR) && y < hautCoque(z)) return true;
  for (const N of Monde.niveaux) if (y < N.y && y > N.y - NEF.EP && z >= N.z0 && z <= N.z1 && !dansTrou(N, x, z)) return true; return false;
}
function pousseNef(p, r) {
  if (p.z > NEF.A - r && p.z < NEF.B && p.y > -5.5 && p.y < hautCoque(p.z) - (Monde.vole ? NEF.RAIL + .05 : .75)) { // quelqu'un de projeté passe par-dessus la rambarde
    const l = demiCoque(p.z), ax = Math.abs(p.x), s = p.x < 0 ? -1 : 1;
    if (ax < l + r && ax > l - NEF.MUR - r) p.x = s * (ax < l - NEF.MUR / 2 ? Math.max(0, l - NEF.MUR - r) : l + r);
    if (Math.abs(p.x) < l + .1 && p.z < NEF.A + NEF.MUR + r) p.z = p.z < NEF.A + NEF.MUR / 2 ? NEF.A - r : NEF.A + NEF.MUR + r;
  }
  p.x = Math.max(-62, Math.min(62, p.x)); p.z = Math.max(-135, Math.min(150, p.z));
}

// le dessous du plancher que ce corps toucherait de la tête, ou null
function plafondNef(x, y, z, haut = 1.82) { if (!dedansNef(x, z)) return null; for (const N of Monde.niveaux) if (N.y && y + haut > N.y - NEF.EP && y < N.y - .8 && z >= N.z0 && z <= N.z1 && !dansTrou(N, x, z)) return N.y - NEF.EP; return null; }
// une pièce de construction ne peut pas traverser un plancher : il faut garder la place de s'y tenir
function traverseNef(r) { for (const k of [-1.9, 0, 1.9]) { const x = r.x + Math.sin(r.a) * k, z = r.z + Math.cos(r.a) * k, y = r.y + (r.type === 'rampe' ? MONTEE * (k + 2) / COTE : 0); if (plafondNef(x, y, z, 1.9) !== null || (y < NEF.P2 - .9 && dedansNef(x, z) && Monde.niveaux.some(N => N.y && Math.abs(N.y - y) <= .8 && !dansTrou(N, x, z) && y < N.y - .3))) return true; } return false; }
// départs : des endroits sous le pont, le plus loin possible les uns des autres
function departsNef(nb) { const n = Monde.nav, L = [], C = []; for (let i = 0; i < 900 && C.length < 260; i++) { const o = Math.random() * n.x.length | 0, x = n.x[o], y = n.y[o], z = n.z[o]; if (Math.abs(y) > .1 && Math.abs(y - NEF.P1) > .1) continue; if (y > 1 ? Math.abs(x) < 13.2 : Math.abs(x) < 6) continue; if (z < NEF.A + 6 || !dedansNef(x, z, 4.5) || [0, 1, 2, 3, 4, 5, 6, 7].some(k => solide(x + Math.sin(k * .785) * 1.5, y + 1.2, z + Math.cos(k * .785) * 1.5))) continue; C.push([x, y, z]); }
  L.push(C.pop()); while (L.length < nb) { let m = null, bs = -1; for (const c of C) { const d = Math.min(...L.map(q => Math.hypot(q[0] - c[0], (q[1] - c[1]) * 2.5, q[2] - c[2]))) * (.85 + Math.random() * .15); if (d > bs) { bs = d; m = c; } } L.push(m); } return L; }

// au départ, on regarde du côté le plus dégagé, avec du recul pour la caméra derrière soi
function angleNef(x, y, z) { const libre = (a, m) => { let d = .5; while (d < m && !solide(x + Math.sin(a) * d, y + 1.6, z + Math.cos(a) * d) && !solide(x + Math.sin(a) * d, y + .7, z + Math.cos(a) * d)) d += .5; return d; }; let m = 0, bs = -1; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, s = libre(a, 20) + 2.5 * libre(a + Math.PI, 6.5); if (s > bs) { bs = s; m = a; } } return m; }

/* ---------- la mer ---------- */
// av : avancée du naufrage, de 0 (à flot) à 1 (stabilisé, penché, l'avant sous l'eau), au-delà le bateau disparaît ; sens : côté qui s'enfonce
function plansEau(av, sens) { const a = Math.max(0, Math.min(1, av)); const N = NEF.MER + 14 * Math.pow(a, .9) + Math.max(0, av - 1) * 60, k = lisse(0, .42, a); return { ta: sens * .2 * lisse(.02, 1, a), tb: .12 * lisse(0, .95, a), N, Ni: -2.5 + (N + 2.5) * k, a }; }
const surEau = (P, x, y, z) => { const e = P.ta * x + P.tb * z; return (dedansNef(x, z, .3) && y < NEF.P2 - .4 ? Math.min(P.N, P.Ni) : P.N) + e; }; // hauteur de l'eau là où se trouve ce point ; l'intérieur se remplit avec du retard
const eauEn = (x, y, z) => Monde.eauP ? surEau(Monde.eauP, x, y, z) : -99;

/* ---------- construction ---------- */
function batitBateau(g) {
  const { A, B: AVT, P1, P2, P3, AR, AV } = NEF; Monde.bateau = true; Monde.plat = NEF.FOND; Monde.brouillard = ['#cfeef2', 90, 380];
  const BOIS = ['#b8793f', '#c98a4b', '#a96b35', '#d79a5c'], CREME = '#fff0d2', ROUGE = '#d9503f', BLEU = '#2f7f86', SOMBRE = '#7a4a28';
  const N0 = { y: 0, z0: A, z1: AVT, trous: [] }, N1 = { y: P1, z0: A, z1: AVT, trous: [] }, N2 = { y: P2, z0: A, z1: AVT, trous: [] }, N3 = { y: P3, z0: A, z1: AR, trous: [] }, N4 = { y: P3, z0: AV, z1: AVT, trous: [] }; Monde.niveaux = [N0, N1, N2, N3, N4]; Monde.echelles = []; Monde.mats = [];
  const coffre = (x, z, y, a = 0) => Monde.coffresFixes.push({ x, z, y, a });
  const echelle = (x, z, nx, nz, y0, y1, o = {}) => { const e = { x, z, nx, nz, y0, y1, recul: 1.25, ...o }; Monde.echelles.push(e); return e; };
  const formeEchelle = (h, ec = .45) => { const L = [-1, 1].map(s => P(TUBE, '#e8cf9a', s * .5, h / 2, 0, .07, h, .07)); for (let y = .3; y < h; y += ec) L.push(P(TUBE, '#c98a4b', 0, y, 0, .055, 1.1, .055, 0, 0, PI2)); return fusion(L); };
  // escalier droit, dans l'axe du bateau : zh est le côté haut, zb le côté bas
  const escalier = (x, zh, zb, y, w, N) => { const z = (zh + zb) / 2, hz = Math.abs(zh - zb) / 2, h = P1; Monde.blocs.push({ x, z, y0: y, y1: zh < zb ? y + h : y, pente: zh < zb ? -h : h, hx: w / 2, hz }); if (N) N.trous.push({ x, z, hx: w / 2, hz });
    const n = 13; for (let i = 0; i < n; i++) { const t = (i + .5) / n, zz = zb + (zh - zb) * t, yy = y + h * (i + 1) / n; deco(blocRond(w, .22, hz * 2 / n + .12, .04), i % 2 ? '#d79a5c' : '#e6b878', x, yy - .13, zz); } for (const s of [-1, 1]) { const q = blocRond(.3, .7, hz * 2 + .2, .06), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (zh < zb ? -1 : 1) * h * p.getZ(i) / (hz * 2)); q.computeVertexNormals(); deco(q, SOMBRE, x + s * (w / 2 + .1), y + h / 2 - .1, z); }
    if (N) for (const s of [-1, 1]) deco(blocRond(.25, .35, hz * 2, .06), CREME, x + s * (w / 2 + .12), y + h + .12, z); };
  // cloison droite avec des portes ; axe 'z' : elle court le long du bateau
  const cloison = (axe, c, a, b, y, h, portes, coul, ep = .4) => { let d = a; const H = 3.9, bloc = (u, v, y0, hh) => { if (v - u < .05) return; axe === 'z' ? B(c, (u + v) / 2, y0, ep, hh, v - u, coul, { rond: .06 }) : B((u + v) / 2, c, y0, v - u, hh, ep, coul, { rond: .06 }); };
    for (const [m, l] of portes.slice().sort((p, q) => p[0] - q[0])) { if (m - l / 2 < d || m + l / 2 > b) continue; bloc(d, m - l / 2, y, h); bloc(m - l / 2, m + l / 2, y + H, h - H); for (const s of [-1, 1]) axe === 'z' ? deco(blocRond(ep + .16, H, .22, .05), CREME, c, y + H / 2, m + s * l / 2) : deco(blocRond(.22, H, ep + .16, .05), CREME, m + s * l / 2, y + H / 2, c); d = m + l / 2; } bloc(d, b, y, h); };
  const baril = (x, z, y, c = '#b8793f') => { R(x, z, y, .8, 1.7, c); for (const k of [.35, 1.35]) deco(TORE(.82, .07), '#5b6270', x, y + k, z, 1, 1, 1, PI2); };
  const caisse = (x, z, y, t = 2.2, c = BOIS[alea() * 4 | 0]) => { B(x, z, y, t, t, t, c, { rond: .12 }); for (const s of [-1, 1]) deco(blocRond(t + .08, .22, t + .08, .05), SOMBRE, x, y + t / 2 + s * (t / 2 - .25), z); };
  const lueur = (x, z, y, e = 1, v = alea() * 5 | 0) => { const K = COULEURS[v]; for (const [a, b, q] of [[0, 0, 1], [.55, .35, .6], [-.5, .4, .5]]) deco(fusion([pied(.12, 1, K[3], 1.4, 7, 3), ...chapeau(.55, .4, .9, K[0], K[1], K[2], 5, 10)]), '#fff', x + a * e, y, z + b * e, e * q); };
  const lit = (x, z, y, s) => { for (const h of [.35, 2.5]) { B(x, z, y + h, 2, .45, 4.4, '#c98a4b', { rond: .08 }); deco(blocRond(1.8, .3, 4, .12), h > 1 ? '#7fc4c9' : '#ff9f8a', x, y + h + .55, z); deco(blocRond(1.5, .3, .9, .14), '#ffffff', x, y + h + .75, z - 1.5); } for (const a of [-1, 1]) for (const b of [-1, 1]) deco(TUBE, SOMBRE, x + a * .95, y + 1.8, z + b * 2.15, .09, 3.6, .09); };
  const tablee = (x, z, y) => { B(x, z, y + 1.1, 3.4, .25, 2, '#e0a05c', { rond: .06 }); deco(TUBE, SOMBRE, x, y + .55, z, .25, 1.1, .25); for (const s of [-1, 1]) { R(x + s * 2.4, z, y, .5, .8, '#c94f42'); deco(TUBE, '#fff3d6', x + s * .9, y + 1.4, z, .16, .3, .16); } deco(BOULE, '#ffd23c', x, y + 1.5, z, .22, .16, .22); };

  /* --- escaliers et puits --- */
  escalier(0, -32, -19, P1, 5, N2); escalier(0, 26, 39, P1, 5, N2); escalier(0, 67, 80, P1, 5, N2);
  escalier(0, -62, -75, 0, 5, N1); escalier(0, -14, -1, 0, 5, N1); escalier(0, 43, 56, 0, 5, N1);
  for (const N of [N1, N2]) { N.trous.push({ x: 0, z: 17, hx: 5, hz: 5 }); for (const s of [-1, 1]) { deco(blocRond(10.6, .35, .3, .06), CREME, 0, N.y + .12, 17 + s * 5.1); deco(blocRond(.3, .35, 10.4, .06), CREME, s * 5.1, N.y + .12, 17); } }
  echelle(0, 21.7, 0, -1, 0, P2); deco(formeEchelle(P2), '#fff', 0, 0, 21.7); echelle(4.7, 17, -1, 0, 0, P1); deco(formeEchelle(P1), '#fff', 4.7, 0, 17, 1, 1, 1, 0, PI2); pose(g);

  /* --- cale --- */
  for (const z of [-46, 2, 35]) cloison('x', z, -29.3, 29.3, 0, P1 - .5, [[-20, 5], [-9, 6], [9, 6], [20, 5]], '#a96b35', .5);
  const pris = [], libreIci = (x, z, r) => dedansNef(x, z, 2 + r) && !(Math.abs(x) < 6.5 + r && Math.abs(z - Math.round(z)) < 9) && pris.every(q => Math.hypot(q[0] - x, q[1] - z) > r + q[2] + 1.7) && [-46, 2, 35].every(c => Math.abs(z - c) > r + 2.6);
  for (let i = 0, n = 0; i < 900 && n < 40; i++) { const x = (alea() - .5) * 56, z = -96 + alea() * 190, r = 1.3 + alea() * 1.8; if (!libreIci(x, z, r)) continue; pris.push([x, z, r]); n++;
    if (n % 4 === 0) { coffre(x, z, 0, x > 0 ? -PI2 : PI2); lueur(x, z + 1.9, 0, 1.1); } else if (n % 4 === 1) { for (const [a, b] of [[-.9, -.9], [.9, -.8], [0, .8]]) baril(x + a, z + b, 0); } else if (r > 2.2) { caisse(x - 1.2, z, 0); caisse(x + 1.2, z + .3, 0); caisse(x - .1, z, 2.2, 2); if (n % 3 === 0) coffre(x - .1, z, 4.2); } else { caisse(x, z, 0, 2.4); if (n % 3) caisse(x, z, 2.4, 1.7); } }
  pose(g, false);

  /* --- entrepont : deux couloirs, des cabines de chaque côté, une bande centrale avec les escaliers --- */
  const H1 = P2 - NEF.EP - P1, Z = [-92, -76, -60, -44, -28, -12, 4, 20, 36, 52, 68, 84], murs = ['#d9b98a', '#c9a878', '#b9cfc4', '#e2c39a'];
  for (const s of [-1, 1]) {
    cloison('z', s * 6, -92, 84, P1, H1, [[-84, 5], [-57.5, 6], [-40, 4], [-16.5, 5], [2.5, 5], [17, 7], [41, 4], [60, 5], [82, 3.4]], '#c9a878');
    cloison('z', s * 12, -92, 84, P1, H1, Z.slice(1).map((z, i) => [(z + Z[i]) / 2, 3.6]), '#d9b98a');
    for (let i = 0; i < Z.length; i++) { const z = Z[i], l = demiCoque(z) - NEF.MUR; if (i === 0 || i === Z.length - 1 || alea() > .22) cloison('x', z, s > 0 ? 12.2 : -l, s > 0 ? l : -12.2, P1, H1, alea() < .3 ? [[s * 18, 3.4]] : [], murs[i % 4]);
      if (i === Z.length - 1) break; const m = z + 8, fond = demiCoque(z + 14) - 2.6, genre = (i * 2 + (s > 0 ? 1 : 0)) % 5;
      if (genre === 0) { lit(s * (fond - .3), z + 4, P1, s); lit(s * (fond - .3), z + 12, P1, s); coffre(s * 20, m, P1, -s * PI2); }
      else if (genre === 1) { tablee(s * 20, m, P1); coffre(s * fond, z + 3, P1, -s * PI2); lueur(s * fond, z + 13, P1, 1.4); }
      else if (genre === 2) { for (const k of [3, 5, 12]) baril(s * fond, z + k, P1, k > 4 ? '#c94f42' : '#b8793f'); caisse(s * 17, z + 13, P1); coffre(s * (fond - 2), m, P1, -s * PI2); }
      else if (genre === 3) { caisse(s * fond, z + 3, P1); caisse(s * (fond - 2.4), z + 3, P1, 1.8); caisse(s * fond, z + 13, P1, 2.6); coffre(s * 19, m, P1, -s * PI2); lueur(s * 14.5, z + 2, P1, 1.1); }
      else { lit(s * (fond - .3), z + 12, P1, s); tablee(s * 18, z + 5, P1); coffre(s * fond, z + 4, P1, -s * PI2); }
      if (i === 5) pose(g, false);
    }
    for (let z = -88; z < 84; z += 22) { deco(BOULE, '#ffe46b', s * 9, P2 - 1.2, z, .42); deco(TUBE, SOMBRE, s * 9, P2 - .7, z, .05, .6, .05); }
    pose(g, false);
  }
  coffre(0, -90, P1); coffre(0, 95, P1, Math.PI); coffre(-9, 97, P1, Math.PI); lueur(0, -38, P1, 1.6, 1); lueur(-3, 63, P1, 1.4, 3); caisse(3.6, -86, P1); caisse(-3.6, -52, P1, 1.8);

  /* --- châteaux --- */
  for (const [z, e, xs] of [[AR, -1, 19], [AV, 1, 17]]) { const l = demiCoque(z + e) - NEF.MUR; cloison('x', z + e * .5, -l, l, P2, P3 - NEF.EP - P2, [[-7, 4.4], [7, 4.4]], '#c98a4b', .6);
    for (const s of [-1, 1]) { escalier(s * xs, z, z - e * 13, P2, 6, null); const c = (xs + 3 + l) / 2, w = l - xs - 3; if (w > .4) B(s * c, z + e * .2, P3, w, 1, .3, CREME, { rond: .06 }); } B(0, z + e * .2, P3, xs * 2 - 6, 1, .3, CREME, { rond: .06 });
    deco(blocRond(9, 1.6, .2, .06), ROUGE, 0, P2 + 4.6, z - e * .1 + e * .1); lueur(-12, z - e * 1.2, P2, 1.2, 0); lueur(12, z - e * 1.2, P2, 1.2, 0); }
  tablee(0, -78, P2); lit(-19, -90, P2); lit(19, -90, P2); coffre(-8, -94, P2); coffre(8, -94, P2); coffre(20, -70, P2, -PI2); caisse(-20, -72, P2); for (const k of [-3, 0, 3]) baril(k, 100, P2); coffre(9, 92, P2, -PI2); coffre(-9, 92, P2, PI2);
  // la barre, sur le château arrière
  deco(blocRond(1, 2.2, .6, .1), SOMBRE, 0, P3 + 1.1, -72); deco(TORE(1.25, .13, Math.PI * 2, 24), '#c98a4b', 0, P3 + 2.3, -71.5); for (let i = 0; i < 4; i++) deco(TUBE, '#c98a4b', 0, P3 + 2.3, -71.5, .07, 3.3, .07, 0, 0, i * Math.PI / 4); B(0, -72, P3, 1, 2.2, .6, null);
  coffre(0, -95, P3); coffre(-16, -80, P3, PI2); coffre(16, -86, P3, -PI2); coffre(0, 98, P3, Math.PI); caisse(-12, -92, P3); caisse(11, -76, P3, 1.8); baril(14, 88, P3); lueur(-14, 88, P3, 1.6, 2);
  pose(g);

  /* --- pont --- */
  for (const s of [-1, 1]) {
    for (const z of [-38, -8, 34]) { B(s * 23, z, P2, 3.4, 1.7, 8.4, '#f6f1e2', { rond: .7 }); deco(blocRond(3.6, .25, 8.6, .1), s > 0 ? ROUGE : BLEU, s * 23, P2 + 1.6, z); deco(blocRond(2.5, .1, 6.8, .04), '#e8cf9a', s * 23, P2 + 1.74, z); }
    for (const z of [-24, 8, 22, 50]) { deco(TUBE, '#3f4a5a', s * (demiCoque(z) - 2.6), P2 + 1, z, .42, 3, .42, 0, 0, PI2 + s * .06); deco(BOULE, '#3f4a5a', s * (demiCoque(z) - 4.1), P2 + 1, z, .5); B(s * (demiCoque(z) - 2.9), z, P2, 2.2, .7, 1.3, '#a96b35', { rond: .1 }); }
    for (let z = -96; z < 104; z += 4) deco(blocRond(.5, 1, .3, .06), CREME, s * (demiCoque(z) - .35), hautCoque(z) - .5, z);
  }
  for (const [x, z, n] of [[-14, 14, 3], [13, -20, 3], [-12, 60, 2], [14, 40, 3], [-15, -44, 2]]) { caisse(x, z, P2, 2.6); if (n > 2) { caisse(x + 2.7, z + .4, P2, 2.2); caisse(x + .6, z, P2 + 2.6, 2); } baril(x - 2.6, z + 1, P2); }
  for (const [x, z] of [[-9, -10], [10, 12], [-20, 24], [20, 58], [9, -40], [-20, -26], [21, -20], [-9, 44]]) coffre(x, z, P2, x > 0 ? -PI2 : PI2);
  Monde.rebonds.push({ x: 13, z: -34, y: P2, R: 1.7, anim: 0 }, { x: -13, z: 34, y: P2, R: 1.7, anim: 0 });
  pose(g);

  /* --- le bazar du pont : de quoi se cacher, posé seulement là où la place est libre --- */
  const libre = (x, z, r, y = P2) => dedansNef(x, z, r + .9) && !Monde.blocs.some(b => b.y1 > y + .1 && b.y0 < y + 2.5 && dansBloc(b, x, z, r + .9)) && !Monde.niveaux.some(N => N.y === y && N.trous.some(t => Math.abs(x - t.x) < t.hx + r + 1.4 && Math.abs(z - t.z) < t.hz + r + 1.4)) && !Monde.coffresFixes.some(c => c.y === y && Math.hypot(c.x - x, c.z - z) < r + 1.8) && !Monde.rebonds.some(q => Math.hypot(q.x - x, q.z - z) < r + 3) && !(y === P2 && [-45, 5, 60].some(q => Math.abs(x) < r + 2.6 && Math.abs(z - q) < r + 6.4)) && !(y === P2 && [[AR, -13], [AV, 13]].some(([q, l]) => Math.abs(Math.abs(x) - 18) < r + 4.5 && Math.abs(z - q + l * .55) < 9 + r));
  const oublis = Monde.oublis = [], met = (r, liste, f, y = P2) => { for (const [x, z, a] of liste) if (libre(x, z, r, y)) f(x, z, y, a); else oublis.push([f.name, x, z]); };
  const cordage = (x, z, y) => { R(x, z, y, .95, .62, null); for (let i = 0; i < 4; i++) deco(TORE(.78 - i % 2 * .1, .14), i % 2 ? '#d9b97e' : '#e8cf9a', x, y + .13 + i * .15, z, 1, 1, 1, PI2); deco(CAPS(.11, 1.3), '#e8cf9a', x + 1.1, y + .1, z + .5, 1, 1, 1, PI2, 0, .7); };
  const cabestan = (x, z, y) => { R(x, z, y, 1.25, 1.9, null); deco(new T.CylinderGeometry(.75, 1.2, 1.3, 14), '#a96b35', x, y + .65, z); deco(TUBE, SOMBRE, x, y + 1.55, z, 1.05, .55, 1.05); deco(TORE(1.02, .09), '#ffd23c', x, y + 1.82, z, 1, 1, 1, PI2); for (let i = 0; i < 3; i++) deco(TUBE, '#d79a5c', x, y + 1.55, z, .1, 5, .1, PI2, i * Math.PI / 3, 0); for (let i = 0; i < 3; i++) deco(TORE(.95 - i * .08, .1), '#e8cf9a', x, y + .4 + i * .22, z, 1, 1, 1, PI2); };
  const sacs = (x, z, y, a = 0) => { B(x, z, y, 2.6, 1.5, 1.9, null); for (const [u, v, h, c] of [[-.7, -.35, .42, '#e6cfa0'], [.65, -.3, .42, '#d9bd86'], [0, .5, .42, '#e6cfa0'], [-.1, 0, 1.1, '#efdcb4']]) { deco(BOULE, c, x + u, y + h, z + v, .85, .52, .62, 0, a + u, 0); deco(TUBE, '#c94f42', x + u + .72, y + h + .08, z + v, .1, .2, .1, 0, 0, PI2); } };
  const boulets = (x, z, y) => { B(x, z, y, 1.9, 1.35, 1.9, null); deco(blocRond(2.1, .25, 2.1, .06), SOMBRE, x, y + .12, z); for (const [n, h] of [[3, .5], [2, .95], [1, 1.4]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) deco(BOULE, '#3f4a5a', x + (i - (n - 1) / 2) * .6, y + h, z + (j - (n - 1) / 2) * .6, .3); };
  const treuil = (x, z, y) => { B(x, z, y, 3.4, 2.1, 1.5, null); for (const s of [-1, 1]) deco(blocRond(.35, 2.1, 1.5, .1), '#a96b35', x + s * 1.5, y + 1.05, z); deco(TUBE, '#e8cf9a', x, y + 1.3, z, .6, 2.6, .6, 0, 0, PI2); for (const u of [-.8, 0, .8]) deco(TORE(.62, .07), '#d9b97e', x + u, y + 1.3, z, 1, 1, 1, 0, PI2); deco(TUBE, '#5b6270', x + 1.95, y + 1.3, z, .12, .6, .12, 0, 0, PI2); deco(blocRond(.12, 1.2, .16, .04), '#5b6270', x + 2.2, y + 1.6, z); };
  const cloche = (x, z, y) => { B(x, z, y, 2.4, 3.6, .5, null); for (const s of [-1, 1]) deco(blocRond(.3, 3.6, .4, .08), '#a96b35', x + s, y + 1.8, z); deco(blocRond(2.8, .35, .6, .1), ROUGE, x, y + 3.6, z); deco(new T.CylinderGeometry(.28, .75, 1, 16), '#ffd23c', x, y + 2.8, z); deco(BOULE, '#ffd23c', x, y + 3.25, z, .3); deco(BOULE, '#5b6270', x, y + 2.25, z, .16); };
  const manche = (x, z, y, a = 0) => { R(x, z, y, .7, 2.4, null); deco(TUBE, CREME, x, y + 1.1, z, .55, 2.2, .55); deco(BOULE, CREME, x, y + 2.3, z, .62); deco(new T.CylinderGeometry(.95, .55, .8, 16, 1, true), CREME, x + Math.sin(a) * .6, y + 2.5, z + Math.cos(a) * .6, 1, 1, 1, PI2, 0, -a); deco(TUBE, ROUGE, x + Math.sin(a) * .72, y + 2.5, z + Math.cos(a) * .72, .62, .1, .62, PI2, 0, -a); deco(TORE(.6, .08), ROUGE, x, y + .25, z, 1, 1, 1, PI2); };
  const auvent = (x, z, y) => { for (const u of [-3, 3]) for (const v of [-2.3, 2.3]) { R(x + u, z + v, y, .16, 3.6, null); deco(TUBE, '#d79a5c', x + u, y + 1.8, z + v, .12, 3.6, .12); } for (let i = 0; i < 6; i++) deco(blocRond(1.12, .1, 5.4, .04), i % 2 ? '#fffaf0' : ROUGE, x - 2.8 + i * 1.12, y + 3.75 - Math.abs(i - 2.5) * .12, z, 1, 1, 1, 0, 0, (2.5 - i) * .05); Monde.blocs.push({ x, z, y0: y + 3.45, y1: y + 3.8, hx: 3.4, hz: 2.7 }); tablee(x, z, y); };
  const lanterne = (x, z, y) => { R(x, z, y, .2, 3.4, null); deco(TUBE, SOMBRE, x, y + 1.6, z, .13, 3.2, .13); deco(BOULE, '#ffe46b', x, y + 3.45, z, .36, .44, .36); for (const h of [3.05, 3.9]) deco(TUBE, '#3f4a5a', x, y + h, z, .4, .12, .4); deco(CONE, '#3f4a5a', x, y + 4.12, z, .42, .35, .42); };
  const filet = (x, z, y) => { B(x, z, y, 3.2, .8, 2.2, null, { }); deco(BOULE, '#5fae9f', x, y + .1, z, 1.7, .75, 1.2); deco(BOULE, '#4c9488', x + .5, y + .15, z + .3, 1.1, .85, .8); for (const [u, v, c] of [[-1.2, .7, '#ff7a2f'], [1.3, -.5, '#fff3d6'], [.4, 1, '#ff7a2f'], [-.5, -.9, '#ffd23c']]) deco(BOULE, c, x + u, y + .4, z + v, .3); };
  const seau = (x, z, y) => { deco(new T.CylinderGeometry(.45, .34, .7, 14), '#7d8a99', x, y + .35, z); deco(TUBE, '#7fd6e6', x, y + .66, z, .4, .04, .4); deco(TUBE, '#d79a5c', x + .5, y + 1.05, z, .06, 2.2, .06, 0, 0, -.3); deco(BOULE, '#fff3d6', x + .84, y + .16, z, .34, .2, .34); };
  const ancre = (x, z, y, a = 0) => { B(x, z, y, 1.9, 2.8, .7, null); deco(TUBE, '#4a5668', x, y + 1.4, z, .16, 2.6, .16); deco(TORE(.32, .1), '#4a5668', x, y + 2.9, z); deco(blocRond(1.7, .22, .22, .06), '#a96b35', x, y + 2.3, z); deco(TORE(.95, .15, Math.PI), '#4a5668', x, y + 1.15, z, 1, 1, 1, 0, 0, Math.PI); for (const s of [-1, 1]) deco(CONE, '#4a5668', x + s * .95, y + 1.25, z, .28, .5, .28); };
  const cage = (x, z, y) => { B(x, z, y, 2.4, 1.7, 1.8, null); for (const h of [.1, 1.6]) deco(blocRond(2.4, .2, 1.8, .05), '#a96b35', x, y + h, z); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) deco(TUBE, '#e8cf9a', x - 1.05 + i * .42, y + .85, z + s * .8, .05, 1.5, .05); deco(BOULE, '#ffffff', x + .2, y + .6, z, .42, .4, .55); deco(BOULE, '#ffffff', x + .2, y + 1.05, z + .4, .24); deco(CONE, '#ffb03c', x + .2, y + 1.02, z + .7, .09, .22, .09, PI2); deco(BOULE, ROUGE, x + .2, y + 1.3, z + .38, .07, .14, .16); };
  const tonneaux = (x, z, y) => { B(x, z, y, 3.6, 1.55, 2.2, null); B(x, z, y + 1.5, 1.6, 1.2, 2.2, null); for (const [u, h] of [[-.9, .8], [.9, .8], [0, 2.2]]) { deco(TUBE, h > 1 ? '#c94f42' : '#b8793f', x + u, y + h, z, .8, 2.1, .8, PI2); for (const v of [-.7, .7]) deco(TORE(.82, .07), '#5b6270', x + u, y + h, z + v); } };
  const champisPot = (x, z, y) => { R(x, z, y, .9, 1.1, '#c96f4a', { bas: .7 }); lueur(x, z, y + 1, 1.05, (x + 40) % 5 | 0); };
  met(.95, [[-7, -57], [8, -26], [-24, -14], [25, 1], [-8, 2], [16, 30], [-24, 43], [7, 51], [17, -47], [-6, 64]], cordage); met(1.4, [[-10, -55], [11, 52], [0, -53], [-18, -2]], cabestan); met(1.7, [[-22, -46], [19, -11], [-17, 7], [20, 45], [-7, 30], [12, 63], [-26, 27]], sacs); met(1.2, [[24, -18], [-24, -31], [25, 15], [-24, 15], [24, 56], [-23, 55]], boulets);
  met(1.9, [[-15, -20], [16, 4], [-16, 48]], treuil); met(1.4, [[8, -54], [-10, 66]], cloche); met(.9, [[-8, -33, 0], [8, -33, 0], [-7, 9, 1], [8, 26, 3], [-8, 53, 0], [9, 67, 3]], manche); met(3.6, [[-13, -10], [13, -8], [-14, 24], [13, 26], [-14, -34], [14, 54]], auvent);
  met(.5, [[-28, -50], [28, -50], [-28, 2], [28, -2], [-28, 32], [27, 28], [-7, -12], [7, -12], [-7, 26.5], [7, 40], [-7, 40], [-19, 66], [18, 66]], lanterne); met(1.8, [[20, -33], [-20, -14], [-20, 36], [21, 8], [-9, 19]], filet); met(.8, [[10, -48], [-12, 2], [9, 19], [-19, 42], [6.6, -3]], seau); met(1.2, [[-27, -56], [27, -56], [24, 63]], ancre);
  met(1.6, [[-21, -39], [12, 12], [-10, 38], [22, 24]], cage); met(2, [[25, -45], [-14, -28], [18, 18], [-22, 50], [10, -15]], tonneaux); met(1, [[-28, -44], [28, 9], [-28, 22], [26, 46], [-6, -26], [6, 32]], champisPot);
  // sur les châteaux : longue-vue, cartes, banc, lanternes de poupe
  met(.9, [[-8, -86], [9, -90], [-10, 90], [8, 88]], cordage, P3); met(1.6, [[8, -80], [-6, 92], [-20, -88]], sacs, P3); met(.6, [[-20, -97], [20, -97], [-20, -66], [20, -66], [8, 104], [-8, 104]], lanterne, P3); met(1.4, [[12, -84], [-14, -72], [4, 87]], tonneaux, P3); met(3.6, [[-4, -85]], auvent, P3); met(1, [[6, -66], [-6, -66], [16, 84]], champisPot, P3);
  { const x = 7, z = -96, y = P3; if (libre(x, z, .8, y)) { R(x, z, y, .4, 1.6, null); for (let i = 0; i < 3; i++) deco(TUBE, SOMBRE, x + Math.sin(i * 2.1) * .35, y + .75, z + Math.cos(i * 2.1) * .35, .07, 1.6, .07, Math.cos(i * 2.1) * -.35, 0, Math.sin(i * 2.1) * .35); deco(TUBE, '#ffd23c', x, y + 1.75, z, .2, 1.4, .2, PI2 + .3); deco(TUBE, '#a96b35', x, y + 2, z - .85, .26, .8, .26, PI2 + .3); } }
  // linge et fanions tendus au-dessus du pont, sans gêner
  const guirlande = (x0, y0, z0, x1, y1, z1, linge) => { const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.round(L / 1.6), a = Math.atan2(x1 - x0, z1 - z0); let p = null; for (let i = 0; i <= n; i++) { const t = i / n, c = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 1.3, z0 + (z1 - z0) * t]; if (p) { const dx = c[0] - p[0], dy = c[1] - p[1], dz = c[2] - p[2], l = Math.hypot(dx, dy, dz); deco(TUBE, '#fff3d6', (c[0] + p[0]) / 2, (c[1] + p[1]) / 2, (c[2] + p[2]) / 2, .035, l, .035, PI2 - Math.asin(dy / l), a, 0); const K = [ROUGE, '#ffd23c', BLEU, '#8fd36a', '#ff8fc0'][i % 5], mx = (c[0] + p[0]) / 2, my = (c[1] + p[1]) / 2, mz = (c[2] + p[2]) / 2; if (!linge) deco(CONE, K, mx, my - .45, mz, .42, .85, .05, Math.PI, a + PI2, 0); else if (i % 2) deco(blocRond(.05, 1.3, 1.1, .02), i % 4 === 1 ? '#fffaf0' : K, mx, my - .68, mz, 1, 1, 1, 0, a, 0); } p = c; } };
  pose(g); Monde.guirlandes = []; for (const [mats, ...o] of [[[0, 1], .6, P2 + 10, -44, .6, P2 + 10, 4], [[1, 2], .6, P2 + 10, 6, .6, P2 + 10, 59], [[0], 1, P2 + 11, -46, 18, P3 + 4, -64], [[0], -1, P2 + 11, -46, -18, P3 + 4, -64], [[2], 1, P2 + 11, 61, 13, P3 + 4, 84], [[2], -1, P2 + 11, 61, -13, P3 + 4, 84]]) { guirlande(...o); Monde.guirlandes.push({ m: pose(g), mats, t: 0 }); }
  guirlande(28, P2 + 4.2, -34, 28, P2 + 4.2, -23, 1); guirlande(-28, P2 + 4.2, 6, -28, P2 + 4.2, 19, 1);
  for (const [x, z] of [[28, -34], [28, -23], [-28, 6], [-28, 19]]) { R(x, z, P2, .15, 4.4, null); deco(TUBE, '#d79a5c', x, P2 + 2.2, z, .11, 4.4, .11); }
  for (const [x, z] of [[18, -64], [-18, -64], [13, 84], [-13, 84]]) { R(x, z, P3, .15, 4.2, null); deco(TUBE, '#d79a5c', x, P3 + 2.1, z, .11, 4.2, .11); }
  pose(g);

  /* --- mâts, hunes et échelles de corde : chacun est un objet à part, qui peut tomber --- */
  for (const [k, z] of [[0, -45], [1, 5], [2, 60]]) {
    R(0, z, 0, 1.1, P2, '#d79a5c'); const m = { k, x: 0, z, y: P2, haut: P2 + 27, blocs: [], pv: PV_MAT, mort: false, t: 0 }, parts = [], n0 = Monde.blocs.length, H1 = P2 + 12, H2 = P2 + 21;
    R(0, z, P2, 1.1, 27, null); R(0, z, H1 - .45, 4, .45, null); R(0, z, H2 - .4, 2.6, .4, null); B(0, z, H1 - .8, 30, .8, 1.1, null); B(0, z, H2 - .7, 17, .7, .9, null); m.blocs = Monde.blocs.slice(n0); for (const b of m.blocs) b.mat = m;
    parts.push(P(new T.CylinderGeometry(.55, 1.1, 27, 16), '#d79a5c', 0, 13.5, 0), P(TORE(1.15, .16), ROUGE, 0, 3, 0, 1, 1, 1, PI2), P(TORE(1.15, .16), CREME, 0, 3.4, 0, 1, 1, 1, PI2));
    for (const [y, r] of [[12, 4], [21, 2.6]]) { parts.push(P(new T.CylinderGeometry(r, r - .5, .45, 24), '#c98a4b', 0, y - .225, 0), P(TORE(r - .1, .1, Math.PI * 2, 26), CREME, 0, y + .06, 0, 1, 1, 1, PI2)); }
    for (const [y, l] of [[12, 15], [21, 8.5]]) { parts.push(P(TUBE, '#b8793f', 0, y - .4, 0, .42, l * 2, .42, 0, 0, PI2)); for (const s of [-1, 1]) { parts.push(P(TUBE, '#fffaf0', s * l * .56, y - 1.15, 0, .62, l * .84, .62, 0, 0, PI2)); for (let i = 0; i < 5; i++) parts.push(P(TORE(.66, .07), ROUGE, s * l * (.2 + i * .18), y - 1.1, 0, 1, 1, 1, 0, PI2)); } }
    parts.push(P(blocRond(.06, 1.8, 3, .02), [ROUGE, '#ffd23c', BLEU][k], 0, 25.6, 1.6)); parts.push(...chapeau(1.1, .8, 26.8, '#f0563f', '#ffd9a6', '#fff3d6', 7, 16));
    for (const s of [-1, 1]) for (const d of [-7, 7]) { const lx = s * (demiCoque(z + d) - 1), v = new T.Vector3(lx - s * 1.2, -11.6, d), L = v.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); parts.push({ g: TUBE, c: new T.Color('#e8cf9a'), m: new T.Matrix4().compose(new T.Vector3((lx + s * 1.2) / 2, 5.9, d / 2), q, new T.Vector3(.07, L, .07)) }); }
    for (const s of [-1, 1]) { echelle(0, z + s * 4.3, 0, s, P2, H1, { mat: m }); parts.push(P(formeEchelle(12.1), '#fff', 0, 0, s * 4.3)); } echelle(0, z + 2.85, 0, 1, H1, H2, { mat: m }); parts.push(P(formeEchelle(9.1), '#fff', 0, 12, 2.85));
    m.g = new T.Group(); const o = new T.Mesh(fusion(parts), matDouble); o.castShadow = true; m.g.add(o); m.g.position.set(0, P2, z); g.add(m.g); Monde.mats.push(m); coffre(2, z - 2, H1);
  }
  // échelles de corde le long de la coque, pour remonter à bord
  for (const z of [-80, -30, 12, 48]) for (const s of [-1, 1]) { const x = s * (demiCoque(z) + .2), h = hautCoque(z); echelle(x, z, s, 0, -4, h, { recul: 1.9 }); deco(formeEchelle(h + 4), '#fff', x, -4, z, 1, 1, 1, 0, PI2); }

  /* --- coque et planchers --- */
  const zs = []; for (let z = A; z < 76; z += 4) zs.push(z); for (let z = 76; z <= AVT; z += 2) zs.push(z); zs.push(AR, AR + .01, AV, AV - .01); zs.sort((a, b) => a - b);
  const paroi = (dec, bandes, transom) => { const pos = [], nor = [], col = [], idx = []; const quad = (a, b, c, d, n, k) => { const i = pos.length / 3; for (const q of [a, b, c, d]) { pos.push(...q); nor.push(...n); col.push(k.r, k.g, k.b); } idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    for (const [y0, y1, coul] of bandes) { const k = new T.Color(coul), hb = z => y1 === null ? hautCoque(z) : y1; for (const s of [-1, 1]) for (let i = 0; i + 1 < zs.length; i++) { const a = zs[i], b = zs[i + 1], xa = s * Math.max(0, demiCoque(a) - dec), xb = s * Math.max(0, demiCoque(b) - dec), l = Math.hypot(b - a, xb - xa) || 1; quad([xa, y0, a], [xb, y0, b], [xb, hb(b), b], [xa, hb(a), a], [s * (b - a) / l * (dec ? -1 : 1), 0, -Math.abs(xb - xa) * 0], k); }
      const l = demiCoque(A) - dec; quad([-l, y0, A + dec], [l, y0, A + dec], [l, hb(A), A + dec], [-l, hb(A), A + dec], [0, 0, dec ? 1 : -1], k); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); q.setAttribute('color', new T.Float32BufferAttribute(col, 3)); q.setIndex(idx); return q; };
  const matMur = toon({ vertexColors: true, side: T.DoubleSide }), coqueM = new T.Mesh(paroi(0, [[-4, 3, '#8f3b2e'], [3, 3.7, CREME], [3.7, 6, '#a96b35'], [6, 6.4, SOMBRE], [6.4, 9, '#b8793f'], [9, 9.4, SOMBRE], [9.4, 12.4, '#c98a4b'], [12.4, 13, ROUGE], [13, null, '#c98a4b']]), matMur), dansM = new T.Mesh(paroi(NEF.MUR, [[0, 2, '#96602f'], [2, 5.9, '#b07a42'], [6.4, 8.4, '#b8854e'], [8.4, 12.3, '#d3a768'], [12.8, null, '#d79a5c']]), matMur); coqueM.receiveShadow = dansM.receiveShadow = true; g.add(coqueM, dansM);
  { // dessus de la rambarde
    const pos = [], nor = [], idx = [], bord = (x, z, y) => { pos.push(x, y, z); nor.push(0, 1, 0); }; for (const s of [-1, 1]) for (let i = 0; i + 1 < zs.length; i++) { const a = zs[i], b = zs[i + 1], j = pos.length / 3; for (const [z, d] of [[a, -.15], [b, -.15], [b, .85], [a, .85]]) bord(s * Math.max(0, demiCoque(z) - d), z, hautCoque(a === AR || b === AV ? 0 : (a + b) / 2) + .02); idx.push(j, j + 1, j + 2, j, j + 2, j + 3); }
    const l = demiCoque(A), j = pos.length / 3; for (const [x, z] of [[-l, A - .15], [l, A - .15], [l, A + .85], [-l, A + .85]]) bord(x, z, hautCoque(A) + .02); idx.push(j, j + 1, j + 2, j, j + 2, j + 3); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); q.setIndex(idx); const m = new T.Mesh(q, toon({ color: CREME, side: T.DoubleSide })); m.receiveShadow = true; g.add(m); }
  const contour = (z0, z1, dec) => { const p = []; const L = [z0, ...zs.filter(z => z > z0 && z < z1), z1]; for (const z of L) p.push(new T.Vector2(Math.max(.01, demiCoque(z) - dec), z)); for (const z of L.reverse()) p.push(new T.Vector2(-Math.max(.01, demiCoque(z) - dec), z)); return p; };
  const plancher = (N, a, b) => { const f = new T.Shape(contour(N.z0, N.z1, .3)); for (const t of N.trous) f.holes.push(new T.Path([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => new T.Vector2(t.x + u * t.hx, t.z + v * t.hz)))); const q = new T.ShapeGeometry(f).rotateX(PI2), n = q.attributes.normal, uv = q.attributes.uv; for (let i = 0; i < n.count; i++) { n.setXYZ(i, 0, 1, 0); uv.setXY(i, uv.getX(i) / 9, uv.getY(i) / 18); } const ix = q.index.array; for (let i = 0; i < ix.length; i += 3) { const v = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = v; }
    const t = textureSol(256, (c, n) => { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * n / 6, 0, n / 6 + 1, n); c.fillStyle = 'rgba(80,45,20,.4)'; c.fillRect(i * n / 6, 0, 2.5, n); c.fillRect(i * n / 6, (i * 97) % n, n / 6, 2.5); c.fillStyle = 'rgba(110,60,25,.12)'; for (let k = 0; k < 3; k++) c.fillRect(i * n / 6 + 8 + k * 11, (i * 60 + k * 47) % n, 3, 70); } }, 1, 1), m = new T.Mesh(q, new T.MeshLambertMaterial({ map: t, side: T.DoubleSide })); m.position.y = N.y; m.receiveShadow = true; g.add(m); // les planchers ne font pas d'ombre : l'intérieur reste clair
    if (N.y) { const pl = new T.Mesh(q, new T.MeshBasicMaterial({ color: '#c99a63', side: T.DoubleSide })); pl.position.y = N.y - NEF.EP; g.add(pl); for (const t of N.trous) for (const [u, v, w, d] of [[t.x - t.hx, t.z, .1, t.hz * 2], [t.x + t.hx, t.z, .1, t.hz * 2], [t.x, t.z - t.hz, t.hx * 2, .1], [t.x, t.z + t.hz, t.hx * 2, .1]]) deco(CUBE, SOMBRE, u, N.y - .26, v, w, .5, d); if (N.z1 !== AVT || N.z0 !== A) { const z = N.z0 === A ? AR : AV; deco(CUBE, SOMBRE, 0, P3 - .26, z, demiCoque(z) * 2 - 1, .5, .12); } } };
  plancher(N0, '#96602f', '#8a5629'); plancher(N1, '#c08a50', '#b57f46'); plancher(N2, '#e2b27a', '#d8a56a'); plancher(N3, '#e2b27a', '#d8a56a'); plancher(N4, '#e2b27a', '#d8a56a');
  // hublots, figure de proue, beaupré
  for (const s of [-1, 1]) for (let z = -86; z < 74; z += 16) { const x = s * demiCoque(z); for (const d of [0, -NEF.MUR]) { deco(TORE(.85, .16, Math.PI * 2, 20), '#ffd23c', x + s * d, 9.9, z, 1, 1, 1, 0, PI2); deco(TUBE, '#a8f0ff', x + s * d, 9.9, z, .8, .12, .8, 0, 0, PI2); } }
  deco(TUBE, '#d79a5c', 0, 21.5, 115, .5, 18, .5, PI2 - .35); deco(fusion([pied(1.1, 5, CREME, 1.4), ...chapeau(3, 2.1, 4.6, '#f0563f', '#ffd9a6', '#fff3d6', 9, 20)]), '#fff', 0, 13.5, 111.5, 1, 1, 1, .5); pose(g);
  Monde.vitrine = { x: -8, y: P2, z: -6, a: .5 }; creeMer(g, contour); Monde.eauP = plansEau(0, 1); majMer(0);
}
const PV_MAT = 420; // une planche posée par un joueur en a 55, son poteau 40

/* ---------- mer, iceberg : maillages qui suivent le niveau et la pente ---------- */
function creeMer(g, contour) {
  const COQUE = `float dCoque(vec2 p) { float l = p.y < -100. || p.y > 110. ? 0. : p.y < -70. ? 30. - 6. * pow((-70. - p.y) / 30., 2.) : p.y < 40. ? 30. : 30. * sqrt(max(0., 1. - pow((p.y - 40.) / 70., 2.))); return max(abs(p.x) - l, max(-100. - p.y, p.y - 110.)); }`; // même forme que demiCoque
  const plan = forme => new T.ShapeGeometry(forme).rotateX(PI2);
  const D = 520, loin = new T.Shape([[-D, -D], [D, -D], [D, D], [-D, D]].map(v => new T.Vector2(...v))); loin.holes.push(new T.Path(contour(NEF.A, NEF.B, .25))); const dans = new T.Shape(contour(NEF.A, NEF.B, .25));
  const M = Monde.mer = { dehors: new T.Group(), dedans: new T.Group() }; M.dehors.matrixAutoUpdate = M.dedans.matrixAutoUpdate = false;
  M.dehors.add(new T.Mesh(plan(loin), matEau({ avant: COQUE, rive: 'dCoque(p)' })), new T.Mesh(plan(dans), matEau({ avant: COQUE, rive: '-dCoque(p)', sous: NEF.P2 - .05, opacite: .88 }))); M.dedans.add(new T.Mesh(plan(dans), matEau({ avant: COQUE, rive: '(-.7 - dCoque(p)) * 1.6', opacite: .84, taille: .6, ecume: .7 }))); for (const o of [...M.dehors.children, ...M.dedans.children]) o.renderOrder = 3;
  const glace = (r, h, n) => { const l = []; for (let i = 0; i < n; i++) { const a = i * 2.4, d = i ? r * (.35 + .4 * alea()) : 0, e = i ? .4 + alea() * .35 : 1; l.push(P(new T.DodecahedronGeometry(1), i % 2 ? '#d8f3fb' : '#f4fdff', Math.sin(a) * d, -2, Math.cos(a) * d, r * e * .8, h * e, r * e * .8, alea() * .4, alea() * 3, alea() * .3)); } return fusion(l); }, mg = toon({ vertexColors: true, flatShading: true });
  M.iceberg = new T.Mesh(glace(17, 30, 6), mg); M.dehors.add(M.iceberg); for (const [a, d, e] of [[.5, 260, 1], [1.7, 210, .6], [2.8, 300, 1.3], [3.9, 230, .7], [5.2, 280, 1.1]]) { const m = new T.Mesh(glace(14, 20, 5), mg); m.position.set(Math.sin(a) * d, 0, Math.cos(a) * d); m.scale.setScalar(e); M.dehors.add(m); }
  g.add(M.dehors, M.dedans);
}
function majMer(dt, iceberg) { // iceberg : [x, z] à la surface, ou rien
  const M = Monde.mer, Q = Monde.eauP; M.dehors.matrix.set(1, 0, 0, 0, Q.ta, 1, Q.tb, Q.N, 0, 0, 1, 0, 0, 0, 0, 1); M.dedans.matrix.set(1, 0, 0, 0, Q.ta, 1, Q.tb, Math.min(Q.N, Q.Ni), 0, 0, 1, 0, 0, 0, 0, 1); M.dehors.matrixWorldNeedsUpdate = M.dedans.matrixWorldNeedsUpdate = true;
  M.dedans.visible = Q.Ni > -2; M.dehors.children[1].visible = Q.N + Math.abs(Q.ta) * NEF.L + Q.tb * 100 > NEF.P2 && Q.N - Q.Ni > .05;
  M.iceberg.visible = !!iceberg; if (iceberg) { M.iceberg.position.set(iceberg[0], 0, iceberg[1]); M.iceberg.rotation.y = iceberg[1] * .004; }
}

/* ---------- trajets : tous les planchers, reliés par les escaliers, les sauts et les échelles ---------- */
const MN = 1.6, NX = 40, NZ = 134, X0 = -32, Z0 = -101.6;
function creeNavNef() {
  const n = navVide(NX, NZ, X0, Z0, MN);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + (i + .5) * MN, z = Z0 + (j + .5) * MN; if (!dedansNef(x, z, 1.15)) continue; const L = Monde.niveaux.filter(N => z >= N.z0 && z <= N.z1 && !dansTrou(N, x, z)).map(N => [N.y, null]); for (const b of blocsPres(x, z)) if (dansBloc(b, x, z, -.15)) L.push([haut(b, x, z), b.mat || null]); L.sort((a, b) => a[0] - b[0]);
    let av = -9; for (const [y, mat] of L) { if (y - av < .4 || solide(x, y + 1.7, z) || [[0, 0], [.42, 0], [-.42, 0], [0, .42], [0, -.42]].some(([u, v]) => solide(x + u, y + .95, z + v)) || Math.abs(appui(x, y + .3, z).y - y) > .2) continue; av = y; n.col[j * NX + i].push(n.x.length); n.x.push(x); n.y.push(y); n.z.push(z); n.mat.push(mat); }
  }
  relieNav(n);
  for (const e of Monde.echelles) { const b = noeudNef(n, e.x + e.nx * 1, e.y0 + .1, e.z + e.nz * 1), h = noeudNef(n, e.x - e.nx * 1.4, e.y1 + .1, e.z - e.nz * 1.4); if (b >= 0 && h >= 0 && Math.abs(n.y[h] - e.y1) < 1.3 && Math.abs(n.y[b] - e.y0) < 1) { if (!n.plus.has(b)) n.plus.set(b, []); n.plus.get(b).push([h, e]); } }
  return n;
}
// le réseau des endroits praticables, commun au bateau et aux îles du ciel : des colonnes de n.mn mètres, avec un point par étage
const navVide = (nx, nz, x0, z0, mn) => ({ nx, nz, x0, z0, mn, x: [], y: [], z: [], mat: [], pont: [], col: Array.from({ length: nx * nz }, () => []), v: null, plus: new Map() });
const colNav = (n, x, z) => { const i = Math.floor((x - n.x0) / n.mn), j = Math.floor((z - n.z0) / n.mn); return i < 0 || j < 0 || i >= n.nx || j >= n.nz ? -1 : j * n.nx + i; };
function relieNav(n) { // d'un point aux huit voisins : à plat, en descendant, ou d'un saut
  const T0 = n.x.length; n.v = new Int32Array(T0 * 8).fill(-1);
  for (let a = 0; a < T0; a++) { const x = n.x[a], y = n.y[a], z = n.z[a], c = colNav(n, x, z), i = c % n.nx, j = (c - i) / n.nx; for (let k = 0; k < 8; k++) {
    const p = i + PAS8[k][0], q = j + PAS8[k][1]; if (p < 0 || q < 0 || p >= n.nx || q >= n.nz) continue; const L = n.col[q * n.nx + p]; let m = -1, bd = 9; for (const o of L) { const d = Math.abs(n.y[o] - y); if (d <= .95 && d < bd) { bd = d; m = o; } }
    if (m < 0 && k < 4 && !n.pont[a]) { for (const o of L) if (n.y[o] < y && y - n.y[o] < 6.6) m = o; if (m < 0) for (const o of L) if (n.y[o] > y && n.y[o] - y < 2.25) { m = o; break; } } if (m < 0 || (n.pont[m] && Math.abs(n.y[m] - y) > .95)) continue;
    const y2 = n.y[m], plat = Math.abs(y2 - y) <= .95, ha = plat ? y : Math.max(y, y2), hb = plat ? y2 : ha, u = PAS8[k][1] * .36, v = PAS8[k][0] * .36; let bon = true; for (const h of plat ? [.62, 1.5] : y2 < y ? [.5, 1.5] : [1]) for (const s of [-1, 1]) if (bon && !traitLibre(x + u * s, ha + h, z - v * s, n.x[m] + u * s, hb + h, n.z[m] - v * s, .3)) bon = false; if (bon) n.v[a * 8 + k] = m; } }
  n.vu = new Int32Array(T0); n.de = new Int32Array(T0); n.par = new Array(T0); n.file = new Int32Array(T0); n.tour = 0;
}
function noeudNef(n, x, y, z) { // l'endroit praticable le plus proche
  const i0 = Math.floor((x - n.x0) / n.mn), j0 = Math.floor((z - n.z0) / n.mn); let m = -1, bd = 1e9; for (let r = 0; r < (Monde.iles ? 9 : 5); r++) { for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= n.nx || j >= n.nz || Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; for (const o of n.col[j * n.nx + i]) { if (n.mat[o] && n.mat[o].mort) continue; const dy = n.y[o] - y, d = Math.hypot(n.x[o] - x, n.z[o] - z) + (dy > .9 ? dy * 4 : -dy * 1.5) * (Math.abs(dy) > .9 ? 1 : 0); if (d < bd) { bd = d; m = o; } } } if (m >= 0 && bd < (r + 1) * n.mn) break; } return m;
}
function trajetNef(x, y, z, tx, ty, tz) {
  const n = Monde.nav, a = noeudNef(n, x, y, z), b = noeudNef(n, tx, ty, tz), R = { x: tx, y: ty, z: tz, pts: null }; if (a < 0 || b < 0) return R; const noye = o => Monde.bateau && eauEn(n.x[o], n.y[o] + .5, n.z[o]) > n.y[o] + 1.5, nage = noye(a) || noye(b);
  const t = ++n.tour, { vu, de, par, file } = n; let d = 0, f = 0; file[f++] = a; vu[a] = t; de[a] = -1;
  while (d < f && vu[b] !== t) { const o = file[d++]; const essaie = (m, e) => { if (m < 0 || vu[m] === t || (n.mat[m] && n.mat[m].mort) || (!nage && noye(m))) return; vu[m] = t; de[m] = o; par[m] = e; file[f++] = m; }; for (let k = 0; k < 8; k++) essaie(n.v[o * 8 + k], null); const p = n.plus.get(o); if (p) for (const [m, e] of p) if (!(e.mat && e.mat.mort)) essaie(m, e); }
  if (vu[b] !== t) return R; const L = []; for (let o = b; o >= 0; o = de[o]) L.push([n.x[o], n.y[o], n.z[o], o === a ? null : par[o]]); R.pts = L.reverse(); return R;
}
function droitNef(x, y, z, x2, z2) { const n = Monde.nav, k = Math.ceil(Math.hypot(x2 - x, z2 - z) / .7); for (let i = 1; i <= k; i++) { const c = colNav(n, x + (x2 - x) * i / k, z + (z2 - z) * i / k); if (c < 0) return false; let m = null; for (const o of n.col[c]) if (Math.abs(n.y[o] - y) < .95) m = n.y[o]; if (m === null) return false; y = m; } return true; }
function suitTrajetNef(T, p) { // le point visé : [x, z, échelle éventuelle, faut-il sauter]
  const L = T.pts; if (!L || !L.length) return null; let k = 0, bd = 1e9; for (let i = 0; i < Math.min(L.length, 12); i++) { if (i && L[i][3]) break; const d = Math.hypot(L[i][0] - p.x, L[i][2] - p.z) + Math.abs(L[i][1] - p.y) * 1.5; if (d < bd) { bd = d; k = i; } } if (k) L.splice(0, k);
  if (L.length < 2) return [T.x, T.z, null, false]; const e = L[1][3]; if (e) return [e.x - e.nx * 1.3, e.z - e.nz * 1.3, e, false];
  let m = 1; for (let i = 2; i < Math.min(L.length, 14) && !L[i][3]; i++) { if (droitNef(p.x, p.y, p.z, L[i][0], L[i][2])) m = i; } return [L[m][0], L[m][2], null, L[1][1] - p.y > .8 && Math.hypot(L[1][0] - p.x, L[1][2] - p.z) < 1.9];
}
function abriNef(p, av, sens, loinDe = 0, dessous = false) { // un endroit qui restera au sec, de préférence proche
  const n = Monde.nav, F = plansEau(av, sens); let m = null, bs = 1e9; for (let i = 0; i < 40; i++) { const o = Math.random() * n.x.length | 0, x = n.x[o], y = n.y[o], z = n.z[o]; if (n.mat[o] || (dessous && y > NEF.P1 + 2) || surEau(F, x, y + .5, z) > y - .3 || eauEn(x, y + .5, z) > y + .2) continue; const d = Math.abs(Math.hypot(x - p.x, z - p.z) + Math.abs(y - p.y) * 2 - loinDe); if (d < bs) { bs = d; m = { x, y, z }; } } return m;
}
