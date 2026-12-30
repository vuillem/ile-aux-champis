'use strict';
// Choix de la carte, puis les deux cartes faites de blocs : la course et la maison géante. Le bateau est dans bateau.js.
const CARTES = { ile: { nom: "L'île", type: 'bataille' }, course: { nom: 'La course', type: 'course' }, maison: { nom: 'La maison géante', type: 'bataille' }, bateau: { nom: 'Le bateau', type: 'bataille' } };
const cartesPretes = {};
function chargeCarte(id, scene, semis = 20261) {
  if (Monde.id === id) return; if (Monde.groupe) Monde.groupe.visible = false;
  if (!cartesPretes[id]) {
    Object.assign(Monde, { id, type: CARTES[id].type, groupe: new T.Group(), maisons: [], geants: [], rebonds: [], coffresFixes: [], blocs: [], grille: new Map(), mobiles: [], obstacles: [], maillesRebond: [], eau: null, plat: undefined, boite: 0, plafond: 0, parcours: null, etapes: null, dalles: [], arrivee: 0, vitrine: null, bateau: false, niveaux: null, echelles: null, mats: null, mer: null, eauP: null, nav: null, ciel: true, brouillard: ['#ffe3ae', 55, 210] });
    graine = semis; ({ ile: batitIle, course: batitCourse, maison: batitMaison, bateau: batitBateau })[id](Monde.groupe);
    rangeBlocs(); if (Monde.bateau) Monde.nav = creeNavNef(); creeRebondsSiBesoin(); cartesPretes[id] = { ...Monde }; delete cartesPretes[id].constructions; scene.add(Monde.groupe);
  } else Object.assign(Monde, cartesPretes[id]);
  Monde.groupe.visible = true;
}
function creeRebondsSiBesoin() { if (!Monde.maillesRebond.length && Monde.rebonds.length) creeRebonds(Monde.groupe); }

function batitIle(g) {
  placeIle(); creeDecor(g); const l = fusion([pied(6, 34, '#f7e3b8'), ...chapeau(26, 15, 32, '#e98a5f', '#ffd9a6', '#ffeccb', 9, 20)]);
  for (const [a, d, e] of [[.6, 260, 1.1], [2.2, 300, 1.6], [3.7, 250, .9], [5.1, 310, 1.4]]) { const m = new T.Mesh(l, matDouble); m.position.set(Math.sin(a) * d, -2, Math.cos(a) * d); m.scale.setScalar(e); g.add(m); }
  const m = Monde.maisons[0]; Monde.vitrine = { x: m.x + Math.sin(m.porte) * 12, z: m.z + Math.cos(m.porte) * 12, a: m.porte }; Monde.vitrine.y = hauteur(Monde.vitrine.x, Monde.vitrine.z);
}

/* ---------- outils de construction ---------- */
let pieces = [], decale = [0, 0]; // decale : décalage des meubles d'une pièce, d'un seul bloc
function B(x, z, y0, w, h, d, c, o = {}) { x += decale[0]; z += decale[1]; const b = { x, z, y0, y1: y0 + h, hx: w / 2, hz: d / 2, ...o }; if (!o.decor) Monde.blocs.push(b); if (c) pieces.push(P(blocRond(w, h, d, o.rond === undefined ? .3 : o.rond), c, x, y0 + h / 2, z)); return b; }
function R(x, z, y0, r, h, c, o = {}) { x += decale[0]; z += decale[1]; const b = { x, z, y0, y1: y0 + h, r, ...o }; if (!o.decor) Monde.blocs.push(b); if (c) pieces.push(P(new T.CylinderGeometry(r, o.bas || r, h, r > 3 ? 32 : 14), c, x, y0 + h / 2, z)); return b; }
const deco = (g, c, x, y, z, ...reste) => pieces.push(P(g.g ? fusion([g]) : g, c, x + decale[0], y, z + decale[1], ...reste));
function pose(g, ombre = true) { if (!pieces.length) return null; const m = new T.Mesh(fusion(pieces), matDouble); m.castShadow = ombre; m.receiveShadow = true; g.add(m); pieces = []; return m; }
function textureSol(n, dessin, rx, ry) { const c = document.createElement('canvas'); c.width = c.height = n; dessin(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }

/* ================= la course ================= */
// Le parcours est tiré au sort à chaque partie : 13 épreuves piochées parmi 17, en montées et descentes.
function renouvelleCourse(scene, semis = (Math.random() * 1e9) | 0) {
  if (Monde.id === 'course') Monde.id = null; const c = cartesPretes.course;
  if (c) { scene.remove(c.groupe); c.groupe.traverse(o => { if (o.geometry && o.geometry !== geoRebond) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); delete cartesPretes.course; }
  chargeCarte('course', scene, semis); return semis;
}
function batitCourse(g) {
  Monde.plat = -60; Monde.brouillard = ['#ffd9c2', 60, 230]; Monde.dalles = [];
  const parc = Monde.parcours = [], etapes = Monde.etapes = []; let z = -14, y = 0, n = alea() * 6 | 0;
  const PASTEL = ['#ffd27a', '#8fd9c6', '#ffa3b8', '#b9a8f2', '#ffb27d', '#9fd0ff'], melange = l => { for (let i = l.length - 1; i > 0; i--) { const j = alea() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const poteau = zz => deco(pied(1.5, 26, '#fff0d2', 1.8, 10), '#fff0d2', 0, y - 27.5, zz);
  const sol = (long, hx = 8, o = {}) => { const c = PASTEL[n++ % PASTEL.length], b = B(0, z + long / 2, y - 1.6, hx * 2, 1.6, long, c, { rond: .45, ...o }); for (const s of [-1, 1]) deco(blocRond(.5, .14, long - .8, .06), '#ffffff', s * (hx - .55), y + .02, z + long / 2); for (let k = 8; k < long; k += 16) poteau(z + k); z += long; return b; };
  const pente = (long, dy, hx = 8, o = {}) => { // dalle inclinée
    const incline = (w, h, d, r) => { const q = blocRond(w, h, d, r), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + dy * (p.getZ(i) / long + .5)); q.computeVertexNormals(); return q; };
    Monde.blocs.push({ x: 0, z: z + long / 2, y0: y + Math.min(0, dy) - 1.6, y1: y, hx, hz: long / 2, pente: dy, ...o }); deco(incline(hx * 2, 1.6, long, .4), o.couleur || PASTEL[n++ % 6], 0, y - .8, z + long / 2); for (const s of [-1, 1]) deco(incline(.5, .14, long - .4, .06), '#ffffff', s * (hx - .55), y + .02, z + long / 2); z += long; y += dy; };
  const etape = nom => { if (etapes.length) { const e = etapes[etapes.length - 1]; e.bas = Math.min(e.y, y); e.haut = Math.max(e.y, y); } etapes.push({ z: z + 1.5, y, nom, bas: y, haut: y }); for (const s of [-1, 1]) { deco(TUBE, '#ffffff', s * 7.2, y + 1.7, z + 1, .07, 3.4, .07); deco(blocRond(1.3, .8, .06, .03), PASTEL[(n + 2) % 6], s * 6.5, y + 2.9, z + 1); } };
  const va = (zz, ...xs) => parc.push({ z: zz, xs }), coffre = (x, zz) => Monde.coffresFixes.push({ x, z: zz, y, a: Math.PI });
  const mobile = (geo, b, mat = matCouleurs) => { const m = new T.Mesh(geo, mat); m.position.set(b.x, b.y1, b.z); m.castShadow = m.receiveShadow = true; g.add(m); b.m = m; Monde.blocs.push(b); return b; };

  const haies = (nb = 4) => { etape('Les haies'); const d = z; sol(nb * 8 + 6); for (let i = 0; i < nb; i++) { const zz = d + 9 + i * 8; B(i % 2 ? 3.9 : -3.9, zz, y, 7.8, 1.25, 1, '#f0563f', { rond: .2 }); B(i % 2 ? -4 : 4, zz, y, 7.8, i % 3 === 2 ? 1.9 : 1.25, 1, '#ffffff', { rond: .2 }); va(zz + 1.5, -5, -2, 2, 5); } };
  const champis = () => { const R0 = 2.5 + alea() * .6, rangs = 4 + (alea() * 2 | 0); etape('Les champignons'); sol(6); coffre(6, z - 2.6); const pas = R0 * 2 + 1.9; let zz = z + R0 + 1.2; for (let i = 0; i < rangs; i++) { const l = i % 2 ? [-6.4, 0, 6.4] : [-3.6, 3.6], xs = []; for (const x of l) { const K = COULEURS[(i + (x > 0 ? 2 : 0)) % 5], h = 24, Hc = .75; Monde.geants.push({ x, z: zz, y: y - h - Hc, r: .8, h, R: R0, H: Hc, v: 0 }); deco(fusion([pied(.8, h, K[3], 1.8, 10), ...chapeau(R0, Hc, h, K[0], K[1], K[2], 9, 22)]), '#fff', x, y - h - Hc, zz); xs.push(x); } parc.push({ z: zz, xs, voisin: true }); zz += pas; } z = zz - pas + R0 + 1.4; };
  const disque = () => { const bras = alea() < .6 ? 1 : 2, large = 11 + (bras - 1), vit = (bras > 1 ? 1 : 1.15 + alea() * .3) * (alea() < .5 ? -1 : 1); etape(bras > 1 ? 'Le grand tourniquet' : 'Le tourniquet'); sol(4, 6); const zc = z + large - .5, c = PASTEL[n++ % 6]; R(0, zc, y - 1.6, large, 1.6, c, { bas: large - 1 }); deco(TORE(large - .5, .16, Math.PI * 2, 40), '#ffffff', 0, y, zc, 1, 1, 1, PI2); deco(TORE(large * .5, .12, Math.PI * 2, 30), '#ffffff', 0, y, zc, 1, 1, .5, PI2); deco(pied(2.4, 26, '#fff0d2', 1.6), '#fff', 0, y - 27.5, zc); R(0, zc, y, 1.1, 2, '#6a57c9'); coffre(-7, zc);
    const m = new T.Mesh(fusion(Array.from({ length: bras }, (_, i) => { const a = i * 2 * Math.PI / bras; return [P(TUBE, '#f0563f', Math.sin(a) * large * .48, 0, Math.cos(a) * large * .48, .36, large * .96, .36, PI2, 0, -a), ...[.35, .6, .85].map(k => P(TUBE, '#fff3d6', Math.sin(a) * large * k, 0, Math.cos(a) * large * k, .38, .8, .38, PI2, 0, -a))]; }).flat()), matCouleurs); m.castShadow = true; m.position.set(0, y + .75, zc); g.add(m);
    Monde.obstacles.push({ type: 'barre', x: 0, y: y + .75, z: zc, L: large * .96, w: vit, bras, m, a: 0 }); va(zc - 5, -5, 5); va(zc, -6, 6); va(zc + large - 2, -3, 0, 3); z = zc + large - .3; };
  const portes = () => { etape('Les portes'); const d = z; sol(34, 10); [10, 21].forEach((k, rang) => { const zz = d + k; for (let i = 0; i <= 4; i++) B(-10 + i * 5, zz, y, .8, 5.4, 1.2, '#6a57c9', { rond: .15 }); deco(blocRond(21, 1, 1.4, .3), '#6a57c9', 0, y + 5.6, zz); const xs = []; for (let i = 0; i < 4; i++) { const x = -7.5 + i * 5; xs.push(x); const m = new T.Mesh(fusion([P(blocRond(4.2, 5, .5, .12), '#ff9b2f', 0, 2.5, 0), P(blocRond(3.2, 1.8, .56, .1), '#ffc06b', 0, 3.6, 0), P(blocRond(3.2, 1.5, .56, .1), '#ffc06b', 0, 1.4, 0), P(PETITE, '#fff3d6', 1.5, 2.5, 0, .2, .2, .45)]), matCouleurs); m.position.set(x, y, zz); m.castShadow = true; g.add(m); Monde.blocs.push({ x, z: zz, y0: y, y1: y + 5, hx: 2.1, hz: .25, porte: rang, m }); } parc.push({ z: zz + 1.6, xs, porte: true }); }); coffre(7, d + 27); va(d + 31, -6, 0, 6); };
  const tremplin = () => { etape('Le grand saut'); const d = z; sol(17); for (const x of [-5.5, 0, 5.5]) Monde.rebonds.push({ x, z: d + 11.5, y, R: 1.7, anim: 0 }); parc.push({ z: d + 11, xs: [-5.5, 0, 5.5], rebond: true }); y += 6.5; B(0, z + 7, y - 9, 16, 9, 14, '#8fd9c6', { rond: .5 }); for (const x of [-4, 0, 4]) deco(CONE, '#fff3d6', x, y - 3, z - .02, .8, 1.6, .1); parc.push({ z: z + 3, xs: [-5.5, 0, 5.5], garde: true }); z += 14; coffre(6, z - 4); };
  const planches = () => { etape('Les planches volantes'); sol(5); let zz = z + 5; for (let i = 0; i < 4; i++) { const b = mobile(fusion([P(blocRond(6.4, .8, 6, .25), '#4fb3e8', 0, -.4, 0), P(blocRond(5.2, .1, 4.8, .04), '#d6f1ff', 0, .01, 0), P(CONE, '#ff9b2f', 1.9, -1.2, 0, .5, 1, .5, Math.PI), P(CONE, '#ff9b2f', -1.9, -1.2, 0, .5, 1, .5, Math.PI)]), { x: 0, z: zz, y0: y - .8, y1: y, hx: 3.2, hz: 3, ampl: 5.5, w: .7 + i * .1, phi: i * 1.7, dx: 0 }); Monde.mobiles.push(b); parc.push({ z: zz, mob: b }); zz += 8.7; } z = zz - 8.7 + 4.8; };
  const marteaux = () => { etape('Les marteaux'); const d = z, nb = 4; sol(nb * 8.5 + 6, 4.2); for (let i = 0; i < nb; i++) { const zz = d + 9 + i * 8.5; for (const s of [-1, 1]) deco(TUBE, '#6a57c9', s * 11, y + 5, zz, .4, 18, .4, 0, 0, s * .12); deco(TUBE, '#6a57c9', 0, y + 13.6, zz, .4, 21, .4, 0, 0, PI2); const m = new T.Mesh(fusion([P(TUBE, '#fff0d2', 0, -5.2, 0, .28, 10.4, .28), P(fusion(chapeau(2, 1.5, 0, '#f0563f', '#ffd9a6', '#fff3d6', 9, 20)), '#fff', 0, -11.4, 0), P(TUBE, '#fff0d2', 0, -10.8, 0, .7, 1.4, .7)]), matDouble); m.position.set(0, y + 13.4, zz); m.castShadow = true; g.add(m); Monde.obstacles.push({ type: 'marteau', x: 0, y: y + 13.4, z: zz, L: 11.6, w: 1.5 + i * .1, phi: i * 1.3, m, r: 1.75 }); va(zz - 2.2, 0); va(zz + 2, 0); } };
  const tapis = () => { etape('Le tapis roulant'); sol(5); B(0, z + 13, y - 1.6, 16, 1.6, 26, '#4a5570', { rond: .3, tapis: -3.6 }); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) deco(blocRond(3.4, .06, .5, .02), '#ffd23c', s * 1.2, y + .01, z + 2.5 + k * 4.2, 1, 1, 1, 0, -s * .6, 0); [[-4, 7], [4, 13], [-4, 19]].forEach(([x, k]) => { B(x, z + k, y, 8, 3.2, 1.2, '#f0563f', { rond: .3 }); va(z + k, -x); va(z + k + 2, -x); }); z += 26; sol(5); coffre(-6, z - 2); };
  // --- nouvelles épreuves ---
  const collines = () => { etape('Les montagnes russes'); sol(4); for (let i = 0; i < 3; i++) { const h = 2.6 + i * .7; pente(9, h); if (i === 1) coffre(6, z + 1.5); sol(3); pente(9, -h); va(z - 10, -4, 0, 4); va(z, -4, 0, 4); } sol(4); };
  const rondins = () => { etape('Les boules qui roulent'); sol(6); const z0 = z, y0 = y; pente(36, 11, 8, { couleur: '#ffb27d' }); for (let i = 0; i < 4; i++) { const m = new T.Mesh(fusion([P(new T.SphereGeometry(1.5, 18, 14), COULEURS[i + 1][0]), P(TORE(1.5, .13, Math.PI * 2, 26), '#fff3d6'), P(TORE(1.5, .13, Math.PI * 2, 26), '#fff3d6', 0, 0, 0, 1, 1, 1, 0, PI2)]), matCouleurs); m.castShadow = true; g.add(m); Monde.obstacles.push({ type: 'boule', x: [-5.6, 1.8, -1.9, 5.6][i], z0, z1: z, z: (z0 + z) / 2, L: 20, y0, y1: y, T: 5.6, phi: [0, .5, .25, .78][i], r: 1.5, m }); } for (let k = 6; k <= 36; k += 6) va(z0 + k, -3.8, 0, 3.8); sol(8); coffre(0, z - 2); va(z - 2, -3, 3); };
  const escalier = () => { etape("L'escalier géant"); sol(5); for (let i = 0; i < 6; i++) { y += 1.6; B(0, z + 2.6, y - 3.4, 16, 3.4, 5.2, PASTEL[(n + i) % 6], { rond: .35 }); deco(blocRond(15, .1, .5, .04), '#ffffff', 0, y + .02, z + .7); if (i === 3) coffre(6, z + 3); z += 5.2; va(z - 2.4, -5, 0, 5); } n++; sol(5); };
  const toboggan = () => { etape('Le toboggan'); sol(5); const z0 = z, y0 = y, dy = -Math.max(9, Math.min(15, y + 2)), L = 44; pente(L, dy, 8, { tapis: 6.5, couleur: '#4fb3e8' }); const h = zz => y0 + dy * (zz - z0) / L; [[-3.5, 9], [4, 15], [0, 22], [-5, 28], [4.5, 32], [-1, 38]].forEach(([x, k]) => { R(x, z0 + k, h(z0 + k) - 1, 1, 4, '#ff6fae'); deco(LOBE, '#ffd23c', x, h(z0 + k) + 3, z0 + k, 1.15, .7, 1.15); }); for (const s of [-1, 1]) B(s * 8.2, z0 + L / 2, y - 1, .5, 1, .1, null, { decor: true }); [[5, 0, -7, 5], [12, 0, -6], [19, -4, 4], [26, 0, 5], [32, -1, 0], [38, -5, 3]].forEach(([k, ...xs]) => va(z0 + k, ...xs)); sol(6); va(z - 2, -3, 3); };
  const ventilos = () => { etape('Les ventilateurs'); sol(5); const d = z; sol(33, 5.5); for (let i = 0; i < 3; i++) { const zz = d + 6 + i * 10.5, s = i % 2 ? 1 : -1; deco(TUBE, '#6a57c9', s * 8.4, y - 4, zz, .5, 10, .5); deco(TORE(2.6, .25, Math.PI * 2, 26), '#6a57c9', s * 8.2, y + 2.4, zz, 1, 1, 1, 0, PI2); const m = new T.Mesh(fusion([0, 1, 2, 3].map(k => P(LOBE, '#4fd8ff', Math.sin(k * PI2) * 1.2, Math.cos(k * PI2) * 1.2, 0, .55, 1.15, .1, 0, .3, -k * PI2)).concat(P(PETITE, '#ffd23c', 0, 0, 0, .45))), matCouleurs), pale = new T.Group(); pale.add(m); pale.position.set(s * 8.1, y + 2.4, zz); pale.rotation.y = PI2; g.add(pale); const v = new T.Mesh(fusion([-1.8, -.6, .7, 1.9].map((k, q) => P(blocRond(9, .06, .12, .03), '#ffffff', q % 2 ? 1 : -1, .7 + (q * .9) % 2.6, k))), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 })); v.position.set(-s * .5, y, zz); g.add(v); Monde.obstacles.push({ type: 'vent', x: 0, z: zz, L: 3, y, dir: -s, f: 5.2, phi: i * 2.1, m, v }); va(zz, 0); } coffre(4, d + 30); va(z - 1, 0); };
  const dalles = () => { etape('Les dalles qui tombent'); sol(5); const geo = fusion([P(blocRond(4.7, .7, 4.7, .2), '#ff9fc4', 0, -.35, 0), P(blocRond(3.7, .08, 3.7, .03), '#ffe3ef', 0, .01, 0)]); for (let r = 0; r < 7; r++) { const xs = [], ds = []; for (const x of [-5, 0, 5]) { if (r % 3 === 1 && x === (r === 1 ? -5 : 5)) continue; xs.push(x); ds.push(mobile(geo, { x, z: z + 2.6 + r * 5, y0: y - .7, y1: y, hx: 2.35, hz: 2.35, tombe: true, act: 0, t: 0, base: y })); } Monde.dalles.push(...ds); parc.push({ z: z + 2.6 + r * 5, xs, dalles: ds, voisin: true }); } z += 35.2; sol(5); va(z - 2, -3, 3); };
  const pistons = () => { etape('Les pistons'); const d = z; sol(40, 7); for (let i = 0; i < 4; i++) { const zz = d + 8 + i * 8.6, s = i % 2 ? 1 : -1, b = mobile(fusion([P(blocRond(8, 3, 2.6, .3), '#ffc93c', 0, -1.5, 0), P(blocRond(.6, 3.3, 2.9, .2), '#f0563f', -s * 4, -1.5, 0), P(TUBE, '#7d8a99', s * 7, -1.5, 0, .6, 7, .6, 0, 0, PI2)]), { x: s * 7.6, x0: s * 7.6, z: zz, y0: y, y1: y + 3, hx: 4.2, hz: 1.35, ampl: 4.6, w: 1.25 + i * .12, phi: i * 1.9, dx: 0 }); Monde.mobiles.push(b); va(zz, -s * 4.6); va(zz + 3.4, -s * 3); } coffre(-5, d + 37); };
  const bonds = () => { etape('Les trampolines géants'); sol(8); Monde.rebonds.push({ x: 0, z: z - 2, y, R: 3.2, anim: 0 }); parc.push({ z: z - 2.4, xs: [0], rebond: true }); for (let i = 0; i < 3; i++) { const zz = z + 9 + i * 10.6, x = [3, -3, 0][i], yy = y + i; Monde.rebonds.push({ x, z: zz, y: yy, R: 3.2, anim: 0 }); R(x, zz, yy - 1.2, 3.4, 1.2, '#b9a8f2', { bas: 2.4 }); deco(pied(1.1, 26, '#fff0d2', 1.8, 10), '#fff', x, yy - 27, zz); parc.push({ z: zz, xs: [x], rebond: true }); } z += 9 + 21.2 + 6; y += 3; sol(12); coffre(6, z - 3); parc.push({ z: z - 7, xs: [-2, 0, 2], garde: true }); };

  sol(30, 10); for (const s of [-1, 1]) deco(TUBE, '#f0563f', s * 9, y + 4, 2, .4, 8, .4); deco(blocRond(20, 2, .8, .3), '#f0563f', 0, y + 8.4, 2); for (let i = 0; i < 9; i++) deco(blocRond(1.1, 1.1, .1, .04), i % 2 ? '#ffffff' : '#3a1d16', -8 + i * 2, y + 8.4, 1.58);
  etapes.push({ z: -6, y: 0, nom: 'Départ', bas: 0, haut: 0 }); va(8, -5, 0, 5); pose(g);
  const plats = melange([haies, champis, disque, disque, portes, planches, marteaux, tapis, ventilos, dalles, pistons]), montees = melange([tremplin, rondins, escalier, bonds]);
  const programme = Monde.programme || [alea() < .5 ? haies : collines, plats[0], montees[0], plats[1], plats[2], montees[1], plats[3], toboggan, plats[4], alea() < .5 ? montees[2] : collines, plats[5], montees[3], plats[6]].filter((f, i, l) => f !== haies || l.indexOf(f) === i);
  const toutes = { haies, champis, disque, portes, tremplin, planches, marteaux, tapis, collines, rondins, escalier, toboggan, ventilos, dalles, pistons, bonds };
  for (const f of programme) { (typeof f === 'string' ? toutes[f] : f)(); pose(g); }
  etape('Dernière ligne droite'); const fin = z + 14; sol(34, 10); Monde.arrivee = fin; va(fin + 4, -4, 0, 4); parc.push({ z: fin + 12, xs: [-7, -4, 0, 4, 7] });
  for (const s of [-1, 1]) { deco(TUBE, '#ffd23c', s * 9, y + 4, fin, .5, 8, .5); deco(BOULE, '#ffd23c', s * 9, y + 8.4, fin, .9); } for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) { deco(blocRond(1, 1, .3, .05), (i + j) % 2 ? '#ffffff' : '#3a1d16', -8.5 + i, y + 7 + j, fin); deco(blocRond(1, .06, 1, .02), (i + j) % 2 ? '#ffffff' : '#3a1d16', -8.5 + i, y + .02, fin + j); }
  deco(fusion([pied(2, 6, '#ffe9a8', 1.6), ...chapeau(5, 3.4, 5.4, '#ffd23c', '#fff3c0', '#ffffff', 12)]), '#fff', 0, y, fin + 16); pose(g);
  // décor : mer et champignons géants de chaque côté
  const eau = new T.Mesh(new T.CircleGeometry(900, 48).rotateX(-PI2), new T.MeshBasicMaterial({ color: '#39c3bf' })); eau.position.set(0, -24, 200); g.add(eau);
  const m4 = new T.Matrix4(), q = new T.Quaternion(); for (let v = 0; v < 5; v++) { const K = COULEURS[v], im = new T.InstancedMesh(fusion([pied(1.1, 9, K[3], 1.6, 10), ...chapeau(5, 3, 8.4, K[0], K[1], K[2], 10, 20)]), matDouble, 24); im.frustumCulled = false; for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, e = 1.6 + alea() * 2.9; im.setMatrixAt(i, m4.compose(new T.Vector3(s * (30 + alea() * 75), -26, (i + v / 5) / 24 * (z + 60) - 20), q, new T.Vector3(e, e, e))); } g.add(im); }
  Monde.vitrine = { x: 0, y: 0, z: 0, a: Math.PI };
}

/* ---------- coffres : tirés au sort à chaque partie ---------- */
function tireCoffres() {
  const h = (a, b) => a + Math.random() * (b - a), mele = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), L = [], loin = (x, z, d) => L.every(c => Math.hypot(c.x - x, c.z - z) > d);
  if (Monde.parcours) return mele(Monde.coffresFixes.slice()).slice(0, 5);
  if (Monde.bateau) { const hunes = Monde.coffresFixes.filter(c => c.y > NEF.P2 + 8); return mele(Monde.coffresFixes.filter(c => !hunes.includes(c))).slice(0, 40).concat(hunes); }
  if (Monde.boite) {
    const nb = Math.max(...Monde.coffresFixes.map(c => c.boite === undefined ? 0 : c.boite)) + 1, B0 = mele(Array.from({ length: nb }, (_, i) => i)).slice(0, nb - 1), m = Monde.boite - 5; for (const c of Monde.coffresFixes) if (c.boite !== undefined && B0.includes(c.boite)) L.push(c);
    for (const c of mele(Monde.coffresFixes.filter(c => c.boite === undefined)).slice(0, 8)) L.push(c);
    const hauts = mele(Monde.blocs.filter(b => b.y1 > 4 && b.y1 < 16 && (b.r || Math.min(b.hx, b.hz)) > 2.6)); let k = 0;
    for (const b of hauts) { if (k >= 6) break; const e = b.r ? b.r * .4 : 0, x = b.x + (b.r ? h(-e, e) : h(-b.hx + 1.6, b.hx - 1.6)), z = b.z + (b.r ? h(-e, e) : h(-b.hz + 1.4, b.hz - 1.4)); if (Monde.blocs.some(o => o !== b && o.y1 > b.y1 + .05 && o.y0 < b.y1 + 2.6 && dansBloc(o, x, z, 1)) || !loin(x, z, 9)) continue; L.push({ x, z, y: b.y1, a: h(0, 6) }); k++; }
    for (let i = 0; i < 900 && L.length < 38; i++) { const x = h(-m, m), z = h(-m, m); if (Math.abs(x) < 4 || Math.abs(z) < 4 || !loin(x, z, 13) || Monde.blocs.some(o => o.y0 < 2.8 && dansBloc(o, x, z, 1.6)) || Monde.rebonds.some(r => Math.hypot(r.x - x, r.z - z) < 4)) continue; L.push({ x, z, y: 0, a: h(0, 6) }); }
    return L;
  }
  for (const m of mele(Monde.maisons.slice()).slice(0, 12)) { const a = m.porte + Math.PI + h(-1.3, .1), nb = Math.random() < .7 ? 2 : 1; for (let i = 0; i < nb; i++) { const b = a + i * h(1, 1.5); L.push({ x: m.x + Math.sin(b) * 3.3, z: m.z + Math.cos(b) * 3.3, a: b + Math.PI, maison: m }); } }
  for (let i = 0; i < 1200 && L.length < 40; i++) { const a = h(0, 6.283), r = Math.sqrt(Math.random()) * 118, x = Math.sin(a) * r, z = Math.cos(a) * r; if (hauteur(x, z) < 1.2 || Monde.maisons.some(m => Math.hypot(m.x - x, m.z - z) < 11) || Monde.geants.some(g => Math.hypot(g.x - x, g.z - z) < g.r + 2) || Monde.rebonds.some(b => Math.hypot(b.x - x, b.z - z) < 4) || !loin(x, z, 12)) continue; L.push({ x, z, a: h(0, 6), maison: null }); }
  return L;
}

/* ================= la maison géante ================= */
function batitMaison(g) {
  Monde.plat = 0; const D = 96, C = D / 2, O = 13.5, L = C - O, K1 = L / 2, K2 = D - L / 2, E = D - 80; Monde.boite = D; /* D : côté d'une pièce ; O : demi-largeur des ouvertures ; E : décalage des meubles */ Monde.plafond = 45; Monde.ciel = false; Monde.brouillard = ['#ffe9c8', 90, 330];
  const coffre = (x, z, y = 0, a = 0) => Monde.coffresFixes.push({ x: x + decale[0], z: z + decale[1], y, a });
  const pieds = (x, z, w, d, h, r, c) => { for (const a of [-1, 1]) for (const b of [-1, 1]) R(x + a * (w / 2 - r - .4), z + b * (d / 2 - r - .4), 0, r, h, c, { bas: r * .75 }); };
  const livres = (x, z, nb, dx, dz) => { const C = ['#c94f42', '#2f7f86', '#e0a13a', '#6a57c9', '#4d8f52', '#d9688f']; for (let i = 0; i < nb; i++) { for (let k = 0; k <= i; k++) { if (k < i) deco(blocRond(5.4, 1.6, 7.2, .15), C[(i + k * 2) % 6], x + dx * i, .85 + k * 1.7, z + dz * i, 1, 1, 1, 0, ((i * 3 + k) % 3 - 1) * .06); else B(x + dx * i, z + dz * i, k * 1.7, 5.6, 1.7, 7.4, C[(i + k * 2) % 6], { rond: .15 }); deco(blocRond(5.3, 1.25, 7.1, .05), '#fff6e0', x + dx * i + .2, .85 + k * 1.7, z + dz * i + .12); } if (i) Monde.blocs.push({ x: x + dx * i + decale[0], z: z + dz * i + decale[1], y0: 0, y1: i * 1.7, hx: 2.8, hz: 3.7 }); } };
  const chaise = (x, z, a, c) => { pieds(x, z, 9, 9, 7, .55, '#b8793f'); B(x, z, 7, 9, 1.2, 9, c, { rond: .5 }); const s = Math.sin(a), k = Math.cos(a), w = Math.abs(k) > .5 ? 9 : 1.2, d = Math.abs(k) > .5 ? 1.2 : 9; for (const q of [-1, 1]) B(x + s * 3.9 + k * q * 3.7, z + k * 3.9 + s * q * 3.7, 8.2, 1.1, 10, 1.1, '#b8793f'); B(x + s * 3.9, z + k * 3.9, 14, w, 4, d, c, { rond: .4 }); };
  const pot = (x, z, c, y = 0) => { R(x, z, y, 2.4, 3.6, '#c96f4a', { bas: 1.8 }); deco(TORE(2.4, .3), '#dd8660', x, y + 3.6, z, 1, 1, 1, PI2); deco(TUBE, '#5a3a28', x, y + 3.5, z, 2.2, .2, 2.2); const K = COULEURS[c]; for (const [a, b, e] of [[0, 0, 1], [.9, .7, .6], [-1, .4, .5]]) deco(fusion([pied(.3, 2.6, K[3], 1.4, 8, 3), ...chapeau(1.3, .9, 2.4, K[0], K[1], K[2], 7, 12)]), '#fff', x + a, y + 3.5, z + b, e); };
  let nbBoites = 0; const boite = (x, z, a, c1, c2) => { // boîte à chaussures renversée : la « maison à fouiller », ouverte d'un côté
    const s = Math.round(Math.sin(a)), k = Math.round(Math.cos(a)), L = 13, W = 11, t = .5, Hb = 7, mx = (u, v) => [x + k * u + s * v, z - s * u + k * v], dim = (u, v) => k ? [u, v] : [v, u];
    for (const q of [-1, 1]) { const [bx, bz] = mx(q * (L / 2), 0), [w, d] = dim(t, W); B(bx, bz, 0, w, Hb, d, c1, { rond: .1 }); } { const [bx, bz] = mx(0, -W / 2), [w, d] = dim(L, t); B(bx, bz, 0, w, Hb, d, c1, { rond: .1 }); }
    for (const q of [-1, 1]) { const [bx, bz] = mx(q * 4.9, W / 2), [w, d] = dim(3.4, t); B(bx, bz, 0, w, Hb, d, c1, { rond: .1 }); }
    { const [w, d] = dim(L + 1.4, W + 1.4); B(x, z, Hb, w, .9, d, c2, { rond: .2 }); } for (const u of [-3, 3]) { const [bx, bz] = mx(u, -3); coffre(bx, bz, 0, a); Monde.coffresFixes[Monde.coffresFixes.length - 1].boite = nbBoites; } nbBoites++; const [ex, ez] = mx(0, W / 2 + .35), [w, d] = dim(3.6, .1); deco(blocRond(w, 1.2, d, .04), '#ffffff', ex, Hb + .45, ez); };

  /* --- sols, murs, plafond --- */
  const bois = (a, b) => (c, n) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * n / 4, 0, n / 4, n); c.fillStyle = 'rgba(90,50,20,.35)'; c.fillRect(i * n / 4, 0, 2, n); c.fillRect(i * n / 4, (i * 97) % n, n / 4, 2); c.fillStyle = 'rgba(110,60,25,.12)'; for (let k = 0; k < 5; k++) c.fillRect(i * n / 4 + 6 + k * 11, (i * 60 + k * 47) % n, 3, 70); } };
  const damier = (a, b) => (c, n) => { c.fillStyle = a; c.fillRect(0, 0, n, n); c.fillStyle = b; c.fillRect(0, 0, n / 2, n / 2); c.fillRect(n / 2, n / 2, n / 2, n / 2); c.fillStyle = 'rgba(90,110,120,.35)'; for (const k of [0, n / 2]) { c.fillRect(k, 0, 2, n); c.fillRect(0, k, n, 2); } };
  const raye = (a, b, motif) => (c, n) => { c.fillStyle = a; c.fillRect(0, 0, n, n); c.fillStyle = b; if (motif) for (const [x, y] of [[.25, .25], [.75, .75]]) { c.beginPath(); c.arc(x * n, y * n, n * .1, Math.PI, 0); c.fill(); c.fillRect(x * n - n * .03, y * n, n * .06, n * .09); } else c.fillRect(0, 0, n / 2, n); };
  const SALLES = [[-1, -1, bois('#d79a5c', '#cb8c4e'), 3.2, raye('#f3dcb4', '#eed2a2'), 9], [1, -1, damier('#f7f3e8', '#9fc9c4'), 5, raye('#cfe8df', '#bfdfd4'), 9], [-1, 1, bois('#b98564', '#ad7957'), 3.2, raye('#d7c6ea', '#b79ad8', 1), 9], [1, 1, bois('#e6b878', '#dcab69'), 3.2, raye('#ffe2a0', '#ff9f6b', 1), 9]];
  for (const [sx, sz, solTex, rep, murTex, rm] of SALLES) {
    const s = new T.Mesh(new T.PlaneGeometry(D, D).rotateX(-PI2), new T.MeshLambertMaterial({ map: textureSol(256, solTex, rep * D / 80, rep * D / 80) })); s.position.set(sx * C, 0, sz * C); s.receiveShadow = true; g.add(s);
    const mat = new T.MeshLambertMaterial({ map: textureSol(128, murTex, rm, rm * 45 / D) }), mur = (x, z, ry) => { const m = new T.Mesh(new T.PlaneGeometry(D, 45), mat); m.position.set(x, 22.5, z); m.rotation.y = ry; g.add(m); };
    mur(sx * D, sz * C, -sx * PI2); mur(sx * C, sz * D, sz > 0 ? Math.PI : 0);
    // cloisons, avec une large ouverture au milieu de chaque côté
    const pan = (long, haut, x, y, z, ry) => { const u = new T.PlaneGeometry(long, haut), uv = u.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * long / D, uv.getY(i) * haut / 45); const m = new T.Mesh(u, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
    for (const k of [K1, K2]) { pan(L, 45, sx * .8, 22.5, sz * k, sx * PI2); pan(L, 45, sx * k, 22.5, sz * .8, sz > 0 ? 0 : Math.PI); } pan(O * 2, 15, sx * .8, 37.5, sz * C, sx * PI2); pan(O * 2, 15, sx * C, 37.5, sz * .8, sz > 0 ? 0 : Math.PI);
    for (const [x, z, w, d] of [[sx * (D - .4), sz * C, .8, D], [sx * C, sz * (D - .4), D, .8]]) deco(blocRond(w, 3, d, .2), '#ffffff', x, 1.5, z);
  }
  for (const s of [-1, 1]) {
    for (const k of [K1, K2]) { B(0, s * k, 0, 1.6, 45, L, null); B(s * k, 0, 0, L, 45, 1.6, null); deco(blocRond(2, 3, L, .2), '#ffffff', 0, 1.5, s * k); deco(blocRond(L, 3, 2, .2), '#ffffff', s * k, 1.5, 0); }
    B(0, s * C, 30, 1.6, 15, O * 2, null); B(s * C, 0, 30, O * 2, 15, 1.6, null);
    for (const q of [-1, 1]) { deco(blocRond(2.6, 31, 1.4, .2), '#ffffff', 0, 15.5, s * C + q * O); deco(blocRond(1.4, 31, 2.6, .2), '#ffffff', s * C + q * O, 15.5, 0); } deco(blocRond(2.6, 1.6, O * 2 + 1.4, .2), '#ffffff', 0, 30.4, s * C); deco(blocRond(O * 2 + 1.4, 1.6, 2.6, .2), '#ffffff', s * C, 30.4, 0);
  }
  const plaf = new T.Mesh(new T.PlaneGeometry(D * 2, D * 2).rotateX(PI2), new T.MeshBasicMaterial({ color: '#fff4dd' })); plaf.position.y = 45; g.add(plaf);
  // fenêtres et cadres
  const vitre = textureSol(256, (c, n) => { const d = c.createLinearGradient(0, 0, 0, n); d.addColorStop(0, '#5cc4d8'); d.addColorStop(1, '#fff0c4'); c.fillStyle = d; c.fillRect(0, 0, n, n); c.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 70, 22], [88, 62, 30], [118, 72, 20], [180, 120, 18], [204, 114, 24]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#6cc45c'; c.beginPath(); c.arc(70, 330, 130, 0, 7); c.arc(210, 340, 130, 0, 7); c.fill(); c.fillStyle = '#f0563f'; c.beginPath(); c.arc(190, 200, 26, Math.PI, 0); c.fill(); c.fillStyle = '#fff0d2'; c.fillRect(183, 200, 14, 22); }, 1, 1);
  for (const [x, z, ry] of [[.3 - D, -40 - E, PI2], [40 + E, .3 - D, 0], [-40 - E, D - .3, Math.PI], [D - .3, 40 + E, -PI2]]) { const m = new T.Mesh(new T.PlaneGeometry(26, 20), new T.MeshBasicMaterial({ map: vitre, fog: false })); m.position.set(x, 27, z); m.rotation.y = ry; g.add(m); const c = Math.abs(Math.cos(ry)) > .5, b = (u, y, w, h) => deco(blocRond(c ? w : 1, h, c ? 1 : w, .2), '#ffffff', x + (c ? u : 0), y, z + (c ? 0 : u)); b(0, 37.3, 28, 1.4); b(0, 16.7, 30, 1.6); b(-13.4, 27, 1.4, 21); b(13.4, 27, 1.4, 21); b(0, 27, .8, 20); b(0, 27, 26, .8); }
  pose(g, false);

  // chaque pièce garde ses meubles contre les murs du fond ; la place gagnée est le long des cloisons
  const pres = (x, z, f) => { const d = decale; decale = [x, z]; f(); decale = d; };
  /* --- salon (x<0, z<0) --- */
  decale = [-E, -E];
  const disc = new T.CylinderGeometry(1, 1, 1, 48); deco(disc, '#c94f42', -38, .08, -42, 21, .1, 21); deco(disc, '#f3dcb4', -38, .1, -42, 18, .1, 18); deco(disc, '#c94f42', -38, .12, -42, 15.5, .1, 15.5);
  B(-67, -42, 1, 13, 6, 36, '#2f8f8a', { rond: 1.2 }); B(-74.5, -42, 1, 5, 15, 38, '#277a76', { rond: 1.6 }); for (const s of [-1, 1]) B(-68, -42 + s * 20, 0, 17, 10.5, 5, '#277a76', { rond: 1.6 }); for (const k of [-9, 9]) deco(blocRond(12.4, 1.2, 17, .5), '#37a49e', -66.6, 7, -42 + k); deco(blocRond(7, 7, 2.4, 1), '#ffc93c', -70.5, 10.6, -53, 1, 1, 1, -.25, .5, 0); deco(blocRond(7, 7, 2.4, 1), '#f0563f', -70.5, 10.6, -31, 1, 1, 1, .25, -.5, 0);
  pieds(-38, -42, 16, 24, 7.2, 1, '#8f5a33'); B(-38, -42, 7.2, 17, 1.3, 25, '#b8793f', { rond: .5 }); livres(-38, -23, 5, 0, -1.2); coffre(-38, -44, 8.5); R(-34, -50, 8.5, 1.8, 3.6, '#f4f6f8', { bas: 1.4 }); deco(TORE(1.1, .3), '#f4f6f8', -31.6, 10.4, -50);
  B(-34, -74.5, 0, 36, 7.5, 9, '#8f5a33', { rond: .5 }); for (const k of [-9, 9]) deco(blocRond(16, 5.4, .4, .15), '#a86d40', -34 + k, 3.8, -69.9); B(-34, -76, 9, 27, 15, 1.4, '#22252e', { rond: .4 }); deco(blocRond(25.4, 13.4, .2, .05), '#4fb3d8', -34, 16.5, -75.2); deco(blocRond(8, 1.6, 4, .3), '#22252e', -34, 8.3, -76); coffre(-46, -73.5, 7.5);
  pres(0, -E, () => { B(-9, -74, 0, 14, 32, 9, '#9a6238', { rond: .4 }); B(-9, -69.2, 0, 13, 31, 1.6, null); for (let e = 0; e < 4; e++) { deco(blocRond(12.4, 6.4, .3, .05), '#6e4223', -9, 4.6 + e * 7.6, -69.45); for (let i = 0; i < 9; i++) { const h = 4.4 + (i * 7 + e * 3) % 3 * .6; deco(blocRond(1.1, h, 1.4, .1), ['#c94f42', '#2f7f86', '#e0a13a', '#6a57c9', '#4d8f52'][(i * 3 + e) % 5], -14.2 + i * 1.3, 1.6 + e * 7.6 + h / 2, -69.2); } } });
  R(-72, -70, 0, 3.4, .8, '#3d4657'); R(-72, -70, .8, .4, 27, '#3d4657'); deco(new T.CylinderGeometry(3.4, 5.6, 7, 20, 1, true), '#ffe7a8', -72, 30, -70); pres(0, 0, () => boite(-15, -14, Math.PI, '#e8d2b0', '#d9688f')); coffre(-62, -42, 8.1, PI2); coffre(-73, -12); pot(-74, -7, 1); pot(-60, -72, 3);
  pose(g);
  /* --- cuisine (x>0, z<0) --- */
  decale = [E, -E];
  B(36, -74, 0, 56, 14, 11, '#f4efe2', { rond: .4 }); B(36, -73.6, 14, 58, 1.2, 12.4, '#7d8a99', { rond: .4 }); for (let i = 0; i < 4; i++) { deco(blocRond(12.6, 11.6, .4, .15), '#5fae9f', 15 + i * 14, 7, -68.4); deco(TUBE, '#3d4657', 15 + i * 14, 11, -68, .25, 3, .25, 0, 0, PI2); } deco(blocRond(13, .3, 8, .1), '#3d4657', 28, 15.3, -73.5); for (const [a, b] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) deco(TORE(1.3, .16), '#c94f42', 28 + a, 15.5, -73.5 + b, 1, 1, 1, PI2); R(52, -74, 15.2, 3, 5, '#e0452f'); deco(TUBE, '#c8d2dc', 52, 20.4, -74, 3.1, .4, 3.1); deco(PETITE, '#22252e', 52, 21, -74, .6);
  B(73, -72, 0, 13, 34, 13, '#e6eef2', { rond: 1 }); deco(blocRond(12.4, .4, .3, .1), '#9fb0ba', 73, 22, -65.4); for (const [y, h] of [[27, 6], [15, 9]]) deco(CAPS(.35, h), '#7d8a99', 68.5, y, -64.8);
  pieds(42, -36, 30, 20, 12.5, 1.1, '#b8793f'); B(42, -36, 12.5, 31, 1.4, 21, '#d79a5c', { rond: .6 }); deco(blocRond(12, .1, 21.4, .03), '#e0452f', 42, 13.95, -36); chaise(42, -19, 0, '#e0a13a'); chaise(42, -53, Math.PI, '#e0a13a'); chaise(64, -36, PI2, '#5fae9f');
  R(36, -38, 13.9, 3.6, 1.6, '#f4f6f8', { bas: 2 }); for (const [x, z, c] of [[35, -39, '#e0452f'], [37.5, -38, '#7bbf3f'], [35.8, -36.6, '#ff9b2f']]) deco(BOULE, c, x, 16.6, z, 1.5); coffre(48, -36, 13.9); coffre(36, -73, 15.2);
  R(23, -20, 0, 3, 3.6, '#e0452f'); deco(TUBE, '#fff3d6', 23, 1.8, -20, 3.05, 1.8, 3.05); B(29, -20, 0, 5, 5.6, 4, '#ffc93c', { rond: .2 }); deco(blocRond(4, 2, .1, .03), '#e0452f', 29, 3.6, -17.95); B(34, -20.5, 0, 4, 7, 5, '#3f86e8', { rond: .2 }); // marches vers la chaise
  boite(66, -13, Math.PI, '#d9e6ea', '#e0a13a'); pot(73, -57, 2); coffre(12, -64, 0); coffre(12, -10, 0); R(12, -30, 0, 4.4, 9, '#7d8a99', { bas: 3.6 }); deco(TORE(4.4, .3), '#aab7c6', 12, 9, -30, 1, 1, 1, PI2);
  pose(g);
  /* --- chambre (x<0, z>0) --- */
  decale = [-E, E];
  deco(blocRond(34, .16, 24, .08), '#7fb7e6', -28, .08, 36); deco(blocRond(30, .18, 20, .08), '#e9f3ff', -28, .09, 36);
  B(-60, 56, 2, 34, 6, 30, '#8f5a33', { rond: .5 }); B(-60, 56, 8, 33, 2.4, 29, '#ffffff', { rond: 1 }); deco(blocRond(23.6, 2.6, 30.4, 1), '#6a57c9', -54.6, 9.2, 56); deco(blocRond(3, 2.8, 30.6, 1), '#d7c6ea', -65.4, 9.3, 56); B(-78, 56, 0, 2.4, 20, 32, '#8f5a33', { rond: .8 }); for (const k of [-7, 7]) deco(blocRond(7, 2.6, 11, 1.1), '#fff3d6', -72, 11.2, 56 + k); coffre(-58, 56, 10.6, PI2);
  B(-72, 32, 0, 11, 10, 11, '#a86d40', { rond: .5 }); deco(blocRond(.4, 3.6, 8.6, .15), '#c98a4b', -66.4, 6.8, 32); deco(blocRond(.4, 3.6, 8.6, .15), '#c98a4b', -66.4, 2.7, 32); R(-73, 32, 10, 1.6, 4, '#ffd23c'); deco(new T.CylinderGeometry(2.4, 4, 4.4, 18, 1, true), '#ff9fb5', -73, 16.4, 32); livres(-58, 30, 5, -1.3, 0);
  B(-20, 73.5, 13, 34, 1.4, 12, '#d79a5c', { rond: .5 }); for (const k of [-15, 15]) B(-20 + k, 73.5, 0, 2, 13, 11, '#c98a4b'); B(-9, 73.5, 0, 9, 13, 10.6, '#c98a4b'); chaise(-24, 60, 0, '#5fae9f'); coffre(-30, 74, 14.4); B(-17, 77, 14.4, 12, 9, 1, '#22252e'); deco(blocRond(11, 8, .2, .05), '#8fd9ff', -17, 18.9, 76.4); coffre(-22, 74, 0);
  pres(0, 0, () => {
  B(-9, 14, 0, 12, 33, 13, '#c98a4b', { rond: .6 }); // armoire
  for (const s of [-1, 1]) { deco(blocRond(5.6, 28, .4, .15), '#dda668', -9 + s * 2.95, 16.5, 20.7); deco(PETITE, '#ffd23c', -9 + s * .8, 16, 21.1, .4); }
  });
  for (const s of [0, 1]) { const x = -40 + s * 7; B(x, 52 + s, 0, 4.4, 1.1, 10, '#f0563f', { rond: .5 }); deco(blocRond(4.6, 2.4, 5, 1), '#ff8a70', x, 1.8, 54.4 + s); } // pantoufles
  boite(-70, 12, PI2, '#cfe0f2', '#6a57c9'); pot(-74, 74, 4); coffre(-44, 74); // ours en peluche
  R(-6, 56, 0, 3.6, 7, null); deco(BOULE, '#b8793f', -6, 3.6, 56, 3.6, 4, 3.4); deco(BOULE, '#e8c79a', -7.4, 3.6, 54.6, 2.2, 2.6, 2.2); deco(BOULE, '#b8793f', -6, 9, 56, 2.7); for (const s of [-1, 1]) { deco(PETITE, '#b8793f', -6 + s * 1.5, 11.2, 56 + s * 1.5, 1); deco(BOULE, '#b8793f', -8 + s * 2, 1.4, 53 + s * 2, 1.5, 1.4, 1.5); } deco(PETITE, '#e8c79a', -7.8, 8.6, 54.2, 1.1); deco(PETITE, '#22252e', -8.5, 9, 53.6, .4);
  pose(g);
  /* --- salle de jeux (x>0, z>0) --- */
  decale = [E, E];
  const CUB = ['#f0563f', '#3f86e8', '#ffc93c', '#54b948', '#d9418c']; const cube = (x, z, y, i) => { B(x, z, y, 5, 5, 5, CUB[i % 5], { rond: .4 }); for (const [a, b, w, d] of [[0, 2.5, 3.4, .14], [0, -2.5, 3.4, .14], [2.5, 0, .14, 3.4], [-2.5, 0, .14, 3.4]]) deco(blocRond(w, 3.4, d, .05), '#fff6e0', x + a, y + 2.5, z + b); };
  [[60, 60, 0], [65, 60, 0], [70, 60, 0], [60, 65, 0], [70, 65, 0], [60, 70, 0], [70, 70, 0], [60, 60, 5], [70, 60, 5], [70, 70, 5], [60, 70, 5], [70, 60, 10]].forEach(([x, z, y], i) => cube(x, z, y, i)); B(65, 65, 5, 5.2, .6, 5.2, '#fff6e0'); coffre(65, 65, 5.6); B(54.5, 60, 0, 5, 1.7, 5, '#ffc93c'); B(54.5, 65, 0, 5, 3.3, 5, '#54b948');
  deco(TORE(17, .3, Math.PI * 2, 48), '#7d8a99', 32, .3, 46, 1, 1, .5, PI2); deco(TORE(14.6, .3, Math.PI * 2, 48), '#7d8a99', 32, .3, 46, 1, 1, .5, PI2); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; deco(blocRond(.9, .2, 4, .05), '#a86d40', 32 + Math.sin(a) * 15.8, .15, 46 + Math.cos(a) * 15.8, 1, 1, 1, 0, a, 0); }
  // petit train
  B(32, 30.2, 1, 8, 4, 4.4, '#e0452f', { rond: .5 }); B(30, 30.2, 5, 4, 4, 4.4, '#3f86e8', { rond: .4 }); deco(TUBE, '#ffd23c', 34.6, 6, 30.2, .7, 2.4, .7); B(42, 32.6, 1, 6.6, 3.4, 4.4, '#ffc93c', { rond: .4 }); for (const [x, z] of [[30, 30.2], [34, 30.2], [40.4, 32.6], [43.6, 32.6]]) for (const s of [-1, 1]) deco(TUBE, '#22252e', x, 1.1, z + s * 2.3, 1.1, .5, 1.1, PI2);
  R(16, 66, 0, 5, 8, null); deco(BOULE, '#ffffff', 16, 5, 66, 5); for (let i = 0; i < 3; i++) deco(TORE(5.02, .35, Math.PI * 2, 30), CUB[i], 16, 5, 66, 1, 1, 1, i * 1.05, i * .8, 0); // ballon
  B(34, 74.5, 0, 26, 9, 8, '#ffffff', { rond: .5 }); for (let i = 0; i < 3; i++) deco(blocRond(7.4, 6.6, .4, .15), CUB[i], 26 + i * 8, 4.6, 70.4); coffre(34, 74, 9); livres(51, 74, 4, -.6, 0);
  for (let i = 0; i < 7; i++) deco(blocRond(.8, 4.4, 2.4, .12), i % 2 ? '#22252e' : '#ffffff', 58 + i * 2.6, 2.2, 28 + Math.sin(i * .6) * 2, 1, 1, 1, 0, -Math.sin(i * .6) * .4, 0); // dominos
  for (const [x, z, a, c] of [[20, 22, .5, '#f0563f'], [25, 18, -.4, '#3f86e8'], [48, 52, 1.1, '#54b948']]) { deco(new T.CylinderGeometry(.7, .7, 11, 6), c, x, .7, z, 1, 1, 1, PI2, 0, a); deco(CONE, '#f3dcae', x + Math.sin(-a) * -6.2 * -1, .7, z + Math.cos(a) * 6.2, .7, 1.6, .7, PI2, 0, a); }
  pres(0, 0, () => boite(14, 14, 0, '#ffe2a0', '#3f86e8')); boite(72, 40, -PI2, '#ffd0dc', '#54b948'); pot(74, 8, 2); coffre(32, 46); coffre(76, 76);
  pose(g);
  /* --- le long des cloisons --- */
  decale = [0, 0];
  { const tas = (x, z, l) => { let y = 0; for (const [dx, dz, w, h, d, c] of l) { B(x + dx, z + dz, y, w, h, d, c, { rond: .3 }); y += h; } };
    // livres empilés (salon), cartons (cuisine), cubes (chambre), tambour et quilles (jeux)
    tas(-80, -20, [[0, 0, 13, 2.2, 9, '#c94f42'], [1, .4, 11, 2.2, 8, '#2f7f86'], [-.6, 0, 9.5, 2.2, 7, '#e0a13a']]); tas(-68, -10, [[0, 0, 7, 2, 9, '#6a57c9'], [.4, 0, 6, 2, 7, '#4d8f52']]); coffre(-80, -20, 6.6);
    B(14, -20, 0, 10, 7, 10, '#d9a066', { rond: .2 }); B(22, -13, 0, 6, 3.4, 6, '#c98c52', { rond: .2 }); B(13, -19, 7, 6, 4.5, 6, '#e3b27c', { rond: .2 }); deco(blocRond(1.4, .1, 10.1, .02), '#f4efe2', 14, 7.02, -20); coffre(17, -23, 7);
    tas(-8, 78, [[0, 0, 6, 6, 6, '#58b8e8'], [.5, .3, 5, 5, 5, '#ffd34d']]); B(-7, 71, 0, 5, 3, 5, '#f0563f', { rond: .4 }); B(-14, 80, 0, 4, 4, 4, '#4fbf7f', { rond: .4 });
    R(78, 17, 0, 6, 6.5, '#e0452f'); R(78, 17, 6.5, 6.3, .6, '#fff6e0'); R(69, 11, 0, 2.6, 3.4, '#3f86e8'); coffre(78, 17, 7.1);
    for (let i = 0; i < 6; i++) R(14 + (i % 3) * 4.5 + (i > 2 ? 2.2 : 0), 72 + (i > 2 ? 4 : 0), 0, .9, 6, i % 2 ? '#fff6e0' : '#f0563f');
  }
  pose(g);
  Monde.rebonds.push(...[[-52, -20], [-22, -58], [20, -46], [58, -58], [56, -20], [-44, 40], [-36, 66], [-18, 40], [50, 44], [24, 62], [50, 14]].map(([x, z]) => ({ x: x + Math.sign(x) * E, z: z + Math.sign(z) * E, y: 0, R: 1.7, anim: 0 })), ...[[-10, -78], [12, -84], [-80, 10], [84, 10], [10, 88], [-12, 86]].map(([x, z]) => ({ x, z, y: 0, R: 1.7, anim: 0 })));
  Monde.vitrine = { x: -28 - E, y: 0, z: -26 - E, a: .75 };
}
