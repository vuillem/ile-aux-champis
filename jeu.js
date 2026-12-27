'use strict';
{
/* ================= réglages faciles à modifier ================= */
const NIVEAUX = {
  facile: { bots: 7, erreur: 3.4, degats: .3, reaction: 1.3, pause: 1.8, surJoueur: 1, repit: 32, aide: .30, planches: 20, course: .84 },
  normal: { bots: 11, erreur: 2.3, degats: .36, reaction: .9, pause: 1.2, surJoueur: 2, repit: 24, aide: .20, planches: 14, course: .95 },
  costaud: { bots: 15, erreur: 1.4, degats: .42, reaction: .6, pause: .9, surJoueur: 2, repit: 22, aide: .12, planches: 12, course: 1.03 } };
const ARMES = {
  bulles: { nom: 'Lance-bulles', couleur: '#4fd8ff', cadence: .17, degats: 8, vitesse: 46, portee: 42, taille: .2, ecart: .012, pref: 14 },
  spores: { nom: 'Souffle-spores', couleur: '#c6f04a', cadence: .85, degats: 8, vitesse: 40, portee: 17, taille: .16, ecart: .075, plombs: 7, pref: 7 },
  tartes: { nom: 'Lance-tartes', couleur: '#ff8fc0', cadence: 1.15, degats: 38, vitesse: 27, portee: 45, taille: .42, ecart: .005, splash: 4.2, chute: 9, pref: 16 },
  arc: { nom: 'Arc arc-en-ciel', couleur: '#ffd23c', cadence: .95, degats: 34, vitesse: 85, portee: 75, taille: .2, ecart: 0, pref: 26 } };
const ZONES = [ // attente, durée du rétrécissement, nouveau rayon, dégâts par seconde
  [45, 30, 68, 2], [28, 25, 40, 3], [22, 20, 20, 5], [15, 18, 8, 7], [12, 15, 0, 9]];
const ENTRE_BOTS = .16, TREVE = 14; // dégâts entre adversaires, et secondes de calme au début pour tous
const GRAVITE = 25, SAUT = 10.5, REBOND = 21, VITESSE = 7.4, VITESSE_BOT = 5.9, VITESSE_COURSE = 7.2, PV_PLANCHE = 55, MAX_PLANCHES = 30;
const NOMS = ['Pistache', 'Biscuit', 'Noisette', 'Tornade', 'Caramel', 'Bouton', 'Pépin', 'Flocon', 'Réglisse', 'Cannelle', 'Zébulon', 'Plume', 'Mistral', 'Praline', 'Cactus', 'Moustache'];
/* =============================================================== */

const $ = id => document.getElementById(id), { sin, cos, hypot, min, max, abs, PI } = Math, hasard = (a, b) => a + Math.random() * (b - a);
const garde = { niveau: 'facile', victoires: 0, parties: 0, son: true, carte: 'ile', skin: 0 };
try { Object.assign(garde, JSON.parse(localStorage.getItem('champis') || '{}')); } catch (e) {}
if (!NIVEAUX[garde.niveau]) garde.niveau = 'facile'; if (!CARTES[garde.carte]) garde.carte = 'ile'; if (!SKINS[garde.skin]) garde.skin = 0;
const sauve = () => { try { localStorage.setItem('champis', JSON.stringify(garde)); } catch (e) {} };
Sons.actif = garde.son;

/* ---------- scène ---------- */
const rendu = new T.WebGLRenderer({ canvas: $('scene'), antialias: true, powerPreference: 'high-performance' });
let qualite = min(devicePixelRatio || 1, 2); rendu.setPixelRatio(qualite);
rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.fog = new T.Fog('#ffe3ae', 55, 210);
const camera = new T.PerspectiveCamera(62, 1, .1, 700);
scene.add(new T.HemisphereLight('#fff6dc', '#b9c49a', 1.8));
const soleil = new T.DirectionalLight('#fff0cf', 2.5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .06;
Object.assign(soleil.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 160 }); scene.add(soleil, soleil.target);
const ciel = new T.Mesh(new T.SphereGeometry(600, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying float h;void main(){vec3 a=vec3(1.,.89,.68),b=vec3(.49,.85,.80),c=vec3(.10,.60,.70);float t=clamp(h,0.,1.);gl_FragColor=vec4(t<.3?mix(a,b,t/.3):mix(b,c,(t-.3)/.7),1.);}' }));
scene.add(ciel);
const nuages = new T.Group(); {
  const g = fusion([[0, 0, 0, 1], [1.1, -.15, .2, .75], [-1.1, -.2, 0, .7], [.4, .4, -.1, .7]].map(([x, y, z, s]) => P(PETITE, '#ffffff', x, y, z, s, s * .6, s)));
  const mat = new T.MeshBasicMaterial({ color: '#fffaf0', fog: false });
  for (let i = 0; i < 16; i++) { const m = new T.Mesh(g, mat), a = i / 16 * 6.283 + hasard(-.1, .1); m.position.set(sin(a) * 330, hasard(70, 170), cos(a) * 330); m.scale.setScalar(hasard(14, 30)); m.rotation.y = a; nuages.add(m); } scene.add(nuages);
}
function changeCarte(id) {
  chargeCarte(id, scene); ciel.visible = nuages.visible = Monde.ciel; const [c, a, b] = Monde.brouillard; scene.fog.color.set(c); scene.fog.near = a; scene.fog.far = b; scene.background = new T.Color(c); dessineFond();
}

/* ---------- particules ---------- */
const NP = 260, grains = new T.InstancedMesh(PETITE, new T.MeshBasicMaterial(), NP), part = []; grains.frustumCulled = false; scene.add(grains);
const m4 = new T.Matrix4(), q0 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), teinte = new T.Color();
for (let i = 0; i < NP; i++) { part.push({ v: 0 }); grains.setColorAt(i, teinte.set('#fff')); grains.setMatrixAt(i, m4.makeScale(0, 0, 0)); }
let ip = 0;
function eclat(x, y, z, couleur, n = 8, force = 4, taille = .16, vie = .6) {
  for (let i = 0; i < n; i++) {
    const p = part[ip]; const a = Math.random() * 6.283, b = hasard(-.3, 1);
    Object.assign(p, { x, y, z, vx: sin(a) * force * Math.random(), vy: b * force, vz: cos(a) * force * Math.random(), v: vie * hasard(.6, 1.2), t: taille * hasard(.6, 1.4) });
    grains.setColorAt(ip, teinte.set(Array.isArray(couleur) ? couleur[i % couleur.length] : couleur)); ip = (ip + 1) % NP;
  }
  grains.instanceColor.needsUpdate = true;
}
function majParticules(dt) {
  part.forEach((p, i) => {
    if (p.v <= 0) return; p.v -= dt; p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const s = p.v > 0 ? p.t * min(1, p.v * 4) : 0; grains.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(p.x, p.y, p.z));
  }); grains.instanceMatrix.needsUpdate = true;
}
// spores flottantes
const rondSpore = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.arc(16, 16, 15, 0, 7); g.fill(); return new T.CanvasTexture(c); })();
const spores = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 540 }, (_, i) => i % 3 === 1 ? hasard(0, 16) : hasard(-30, 30)), 3)), new T.PointsMaterial({ color: '#fffbd0', size: .16, map: rondSpore, transparent: true, opacity: .85, depthWrite: false })); spores.frustumCulled = false; scene.add(spores);

/* ---------- personnages ---------- */
const geoParachute = fusion([P(TUBE, '#fff6dd', 0, 2.1, 0, .025, 1.7, .025), ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, t = Math.sqrt(i / 26) * 1.25; return P(PETITE, i % 3 ? '#ffffff' : '#ffe9a8', sin(a) * sin(t) * 1.7, 2.35 + cos(t) * 1.1, cos(a) * sin(t) * 1.7, .24); })]);
const geoBulle = new T.SphereGeometry(1.25, 20, 14), matBulle = new T.MeshBasicMaterial({ color: '#bff6ff', transparent: true, opacity: .35, depthWrite: false });
function creePerso(nom, skin, humain) {
  const M = creeModele(skin), g = new T.Group(); g.add(M.modele); const para = new T.Mesh(geoParachute, matCouleurs); para.castShadow = true; M.modele.add(para); scene.add(g);
  return { nom, skin, couleur: SKINS[skin].haut, humain, g, M, modele: M.modele, para, x: 0, y: 0, z: 0, vy: 0, a: 0, pitch: 0, mx: 0, mz: 0, kx: 0, kz: 0, sonne: 0, vit: 1, zMax: -99, sol: false, support: null, plane: true, pv: 100, bouclier: 0, vivant: true, armes: ['bulles'], choix: 'bulles', recharge: 0, planches: 10, score: 0, coffres: 0, pas: Math.random() * 6, rebond: 0, fin: 0,
    ia: { t: Math.random(), cible: null, vu: 0, but: null, cote: 1, rafale: 1, coince: 0, ox: 0, oz: 0, monte: 0, devie: 0, contour: 0, sens: 1, k: 0 } };
}

/* ---------- coffres ---------- */
const geoCoffre = fusion([P(CUBE, '#b06a34', 0, .32, 0, 1.15, .62, .75), P(CUBE, '#ffd23c', 0, .32, 0, .2, .66, .79), P(CUBE, '#ffd23c', 0, .06, 0, 1.2, .1, .8)]);
const geoCouvercle = fusion([P(TUBE, '#c9793b', 0, .02, .37, .38, 1.15, .38, 0, 0, PI / 2), P(TUBE, '#ffd23c', 0, .02, .37, .4, .2, .4, 0, 0, PI / 2), P(BOULE, '#f0563f', 0, .02, .8, .12)]);
const geoSac = fusion([P(BOULE, '#ff8fc0', 0, .38, 0, .45, .4, .45), P(CONE, '#ff8fc0', 0, .88, 0, .22, .4, .22, PI), P(new T.TorusGeometry(.15, .05, 6, 12), '#ffd23c', 0, .75, 0, 1, 1, 1, PI / 2)]);
const matHalo = new T.MeshBasicMaterial({ color: '#ffe46b', transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false });
function creeCoffre(x, y, z, a, sac, maison) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = a;
  const b = new T.Mesh(sac ? geoSac : geoCoffre, matCouleurs); b.castShadow = true; g.add(b); let c = null;
  if (!sac) { c = new T.Mesh(geoCouvercle, matCouleurs); c.position.set(0, .63, -.37); g.add(c); }
  const halo = new T.Mesh(new T.CylinderGeometry(.75, .75, 3.2, 14, 1, true), matHalo); halo.position.y = 1.6; g.add(halo); scene.add(g);
  const o = { x, y, z, g, c, halo, sac, maison, ouvert: false, t: 0 }; S.coffres.push(o); return o;
}

/* ---------- constructions ---------- */
const geoPlat = fusion([...[0, 1, 2, 3].map(i => P(CUBE, i % 2 ? '#e0a05c' : '#eeb673', -1.5 + i, -.14, 0, .97, .24, 4)), P(CUBE, '#b06a34', 0, -.32, -1.3, 4, .16, .3), P(CUBE, '#b06a34', 0, -.32, 1.3, 4, .16, .3)]);
const geoRampe = geoPlat.clone(); { const p = geoRampe.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + MONTEE * (p.getZ(i) + 2) / 4); geoRampe.computeVertexNormals(); }
const geoTige = fusion([pied(.15, 1, '#fff0d2', 1.4)]);
const matFantome = new T.MeshBasicMaterial({ color: '#7dffe0', transparent: true, opacity: .26, depthWrite: false });
const fantome = new T.Mesh(geoRampe, matFantome); fantome.visible = false; scene.add(fantome);

// Un seul bouton : au sol une rampe, en haut d'une rampe une plateforme, sur une plateforme une rampe, en l'air une plateforme sous les pieds.
function plan(p, angle) {
  let r; const libre = hauteur(p.x, p.z), elan = !p.sol && p.derniere && S.temps - p.tDerniere < .5 && Monde.constructions.includes(p.derniere), c = elan ? p.derniere : p.support; // petit délai de grâce après avoir quitté une planche
  if (!elan && !p.sol && p.y - libre > 1) r = { type: 'plateforme', x: p.x, y: p.y - .2, z: p.z, a: angle };
  else if (!c || !c.type) r = { type: 'rampe', x: p.x + sin(angle) * 2.3, y: p.y - .05, z: p.z + cos(angle) * 2.3, a: angle };
  else if (c.type === 'rampe') r = { type: 'plateforme', x: c.x + sin(c.a) * COTE, y: c.y + MONTEE, z: c.z + cos(c.a) * COTE, a: c.a };
  else { const a = c.a + Math.round(ecart(angle, c.a) / (PI / 2)) * PI / 2; r = { type: 'rampe', x: c.x + sin(a) * COTE, y: c.y, z: c.z + cos(a) * COTE, a }; }
  if (Monde.parcours ? r.y > p.yEtape + 9 : r.y - hauteur(r.x, r.z) > 28 || (Monde.boite ? max(abs(r.x), abs(r.z)) > Monde.boite - 2 || r.y > 34 : hypot(r.x, r.z) > RAYON_ILE + 2)) return null;
  if (Monde.constructions.some(o => hypot(o.x - r.x, o.z - r.z) < 1.8 && abs(o.y - r.y) < 1.4)) return null;
  const m = maisonIci(r.x, r.z, 7); if (m && r.y < m.y + HAUT_MUR && r.y > m.y - 3) return null;
  return r;
}
function construit(p, angle) {
  if (p.planches < 1) { if (p.humain) message('Plus de planches ! Ouvre un coffre.'); return false; }
  const r = plan(p, angle); if (!r) return false;
  p.planches--; r.pv = PV_PLANCHE; r.par = p; r.t = 0;
  r.g = new T.Group(); r.g.position.set(r.x, r.y, r.z); r.g.rotation.y = r.a;
  r.mat = toon({ vertexColors: true }); const m = new T.Mesh(r.type === 'rampe' ? geoRampe : geoPlat, r.mat); m.castShadow = m.receiveShadow = true; r.g.add(m);
  const h = r.y - hauteur(r.x, r.z) + (r.type === 'rampe' ? MONTEE / 2 : 0) - .2; if (h > .6 && h < 30) { const t = new T.Mesh(geoTige, matCouleurs); t.scale.set(1, h, 1); t.position.y = -h + (r.type === 'rampe' ? MONTEE / 2 : 0) - .2; t.castShadow = true; r.g.add(t); }
  scene.add(r.g); Monde.constructions.push(r); if (Monde.constructions.length > 90) detruit(Monde.constructions[0]);
  if (!p.sol) { const h = dessusConstruction(r, p.x, p.z); if (h !== null && p.y > h - 2.2 && p.y < h + .3) { p.vy = 0; p.y = h + .02; } }
  Sons.joue('pose', attenue(p)); eclat(r.x, r.y + .5, r.z, ['#eeb673', '#fff3d6'], 6, 3); return true;
}
function detruit(c) { const i = Monde.constructions.indexOf(c); if (i < 0) return; Monde.constructions.splice(i, 1); scene.remove(c.g); c.mat.dispose(); eclat(c.x, c.y + 1, c.z, ['#e0a05c', '#b06a34'], 14, 5, .22); Sons.joue('casse', attenue(c)); }

/* ---------- état d'une partie ---------- */
const S = { etat: 'menu', persos: [], tirs: [], coffres: [], temps: 0, zone: null, niveau: NIVEAUX.facile, moi: null };
const attenue = p => S.moi ? max(0, 1 - hypot(p.x - S.moi.x, p.z - S.moi.z) / 55) : 0;
const mur = new T.Mesh(new T.CylinderGeometry(1, 1, 90, 72, 1, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 u;varying float h;void main(){u=uv;h=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float t;varying vec2 u;varying float h;void main(){float b=.5+.5*sin(u.x*180.+sin(h*.35+t*2.)*1.6);float a=.6*pow(1.-clamp(h/34.,0.,1.),1.4)*(.7+.3*step(.5,b));gl_FragColor=vec4(mix(vec3(.78,.2,.62),vec3(1.,.55,.78),step(.5,b)),a);}' }));
mur.frustumCulled = false; mur.visible = false; scene.add(mur);

function nettoie() {
  for (const p of S.persos) { scene.remove(p.g); if (p.bulle) scene.remove(p.bulle); }
  for (const c of S.coffres) scene.remove(c.g); for (const t of S.tirs) scene.remove(t.m); for (const c of Monde.constructions) { scene.remove(c.g); c.mat.dispose(); }
  S.persos = []; S.coffres = []; S.tirs = []; Monde.constructions.length = 0;
}
function nouvellePartie() {
  nettoie(); S.niveau = NIVEAUX[garde.niveau]; S.temps = 0; S.etat = 'jeu'; S.place = 0; S.finie = 0;
  S.course = Monde.type === 'course'; S.arrives = []; S.depart = S.course ? 3.2 : 0; S.limite = 0; S.portes = S.course ? 0 : 1;
  const skins = SKINS.map((_, i) => i).filter(i => i !== garde.skin).sort(() => Math.random() - .5);
  const n = S.niveau.bots + 1, debut = Math.random() * 6.283, noms = NOMS.slice().sort(() => Math.random() - .5);
  for (let i = 0; i < n; i++) {
    const p = creePerso(i ? noms[i - 1] : 'Toi', i ? skins[i - 1] : garde.skin, !i), a = debut + i / n * 6.283, r = i ? hasard(30, 88) : 82;
    p.x = sin(a) * r; p.z = cos(a) * r; p.y = i ? hasard(30, 55) : 48; p.a = a + PI; if (!i) { p.planches = S.niveau.planches; p.pitch = -.35; }
    if (Monde.boite) { const r2 = i ? hasard(30, 66) : 58; p.x = sin(a) * r2; p.z = cos(a) * r2; if (abs(p.x) < 5) p.x = 6; if (abs(p.z) < 5) p.z = 6; p.y = i ? hasard(22, 36) : 34; }
    if (S.course) { const rang = i ? i - (i <= (n >> 1) ? 1 : 0) : n >> 1; p.x = -7 + (rang % 6) * 2.8; p.z = -4 - (rang / 6 | 0) * 3; p.y = 0; p.a = 0; p.plane = false; p.pitch = -.12; p.vit = i ? S.niveau.course * hasard(.93, 1.06) : 1; if (!i) p.planches = 4; else p.planches = 0; p.etape = 0; p.yEtape = 0; }
    S.persos.push(p);
  }
  S.moi = S.persos[0];
  for (const c of Monde.coffresFixes) creeCoffre(c.x, (c.y === undefined ? hauteur(c.x, c.z) : c.y) + (c.maison ? .1 : 0), c.z, c.a, false, c.maison);
  // la course change un peu à chaque partie : les fausses portes sont tirées au sort
  for (const b of Monde.blocs) if (b.m && b.porte !== undefined) { b.mort = false; b.touche = null; b.m.visible = true; }
  for (const rang of [0, 1]) { const l = Monde.blocs.filter(b => b.porte === rang), k = [0, 1, 2, 3].sort(() => Math.random() - .5); l.forEach((b, i) => { b.faux = k[i] < 2; }); }
  S.zone = { x: 0, z: 0, r: 112, phase: 0, attente: true, t: ZONES[0][0] }; prochaineZone();
  entree.joy = null; entree.tir = entree.saut = false; aides = 0;
  $('journal').textContent = ''; $('annonce').classList.remove('la'); $('message').classList.remove('la'); $('menu').hidden = $('fin').hidden = $('pause').hidden = true; $('hud').hidden = false; mur.visible = !S.course; $('hud').classList.toggle('course', S.course); vitrine(false);
  armesHud(); garde.parties++; sauve();
}
function prochaineZone() {
  const z = S.zone, r = ZONES[z.phase][2], a = Math.random() * 6.283, d = Math.random() * max(0, min(z.r - r, 45)) * .8, zoneLibre = (x, y) => !Monde.boite || r > 30 || Monde.blocs.every(b => b.y0 > 3 || hypot(max(0, abs(x - b.x) - (b.r || b.hx)), max(0, abs(y - b.z) - (b.r || b.hz))) > 5);
  z.nx = z.x + sin(a) * d; z.nz = z.z + cos(a) * d; const k = hypot(z.nx, z.nz); if (k > 70) { z.nx *= 70 / k; z.nz *= 70 / k; }
  for (let i = 0; i < 200 && !zoneLibre(z.nx, z.nz); i++) { const a2 = Math.random() * 6.283, d2 = Math.random() * max(12, z.r - r); z.nx = min(68, max(-68, z.x + sin(a2) * d2)); z.nz = min(68, max(-68, z.z + cos(a2) * d2)); }
  z.nr = r; z.ox = z.x; z.oz = z.z; z.or = z.r;
}
function majZone(dt) {
  const z = S.zone; if (z.phase >= ZONES.length) return; z.t -= dt;
  const [, duree] = ZONES[z.phase];
  if (z.attente) { if (z.t <= 0) { z.attente = false; z.t = duree; annonce('La zone rétrécit !'); Sons.joue('zone'); } }
  else {
    const k = 1 - max(0, z.t) / duree; z.x = z.ox + (z.nx - z.ox) * k; z.z = z.oz + (z.nz - z.oz) * k; z.r = z.or + (z.nr - z.or) * k;
    if (z.t <= 0) { z.phase++; if (z.phase < ZONES.length) { z.attente = true; z.t = ZONES[z.phase][0]; prochaineZone(); } }
  }
}
const horsZone = p => !S.course && hypot(p.x - S.zone.x, p.z - S.zone.z) > S.zone.r;

/* ---------- mouvement ---------- */
function bouge(p, dt) {
  let v = p.humain && !p.auto ? VITESSE : S.course ? VITESSE_COURSE * p.vit : VITESSE_BOT; if (p.plane) v = 12;
  if (p.sonne > 0) { p.sonne -= dt; v *= .15; } const frein = Math.exp(-dt * 2.6); p.kx *= frein; p.kz *= frein;
  if (p.support && p.support.tapis) p.z += p.support.tapis * dt; if (p.support && p.support.ampl) p.x += p.support.dx;
  p.x += (p.mx * v + p.kx) * dt; p.z += (p.mz * v + p.kz) * dt; pousseHorsMurs(p, .42);
  const avant = p.sol; p.vy -= GRAVITE * dt;
  if (p.plane) p.vy = max(p.vy, p.y - hauteur(p.x, p.z) > 14 ? -8.5 : -5.5);
  if (p.vy > 0) for (const b of blocsPres(p.x, p.z)) if (!b.mort && p.y < b.y0 && p.y + 1.85 + p.vy * dt > b.y0 && dansBloc(b, p.x, p.z, .1)) p.vy = 0;
  if (Monde.plafond && p.y > Monde.plafond - 3) p.vy = min(p.vy, 0);
  p.y += p.vy * dt; const s = appui(p.x, p.y + (p.vy < 0 ? -p.vy * dt : 0), p.z);
  p.sol = false;
  if (p.y <= s.y || (avant && p.vy <= 0 && p.y - s.y < .55)) { if (p.plane) { p.plane = false; eclat(p.x, s.y + .2, p.z, '#fff3d6', 8, 3); } p.y = s.y; p.vy = 0; p.sol = true; p.support = s.objet; if (s.objet && s.objet.type) { p.derniere = s.objet; p.tDerniere = S.temps; } } else p.support = null;
  p.rebond -= dt;
  if (p.rebond <= 0) for (const b of Monde.rebonds) if (abs(b.x - p.x) < 1.9 && abs(b.z - p.z) < 1.9 && hypot(b.x - p.x, b.z - p.z) < 1.8 && p.y < b.y + 1.4 && p.y > b.y - 1) {
    p.vy = REBOND; p.sol = false; p.support = null; p.rebond = .5; p.plane = false; b.anim = 1; p.y = max(p.y, b.y + 1.3); Sons.joue('boing', attenue(p)); eclat(b.x, b.y + 1.3, b.z, ['#ffe14d', '#ff7a4d'], 8, 4);
  }
  if (!Monde.parcours && p.y < .15 && Monde.plat === undefined) p.y = .15;
}
function saute(p) { if (p.sol) { p.vy = SAUT; p.sol = false; p.support = null; if (p.humain) Sons.joue('saut'); } }

/* ---------- course : obstacles, drapeaux, arrivée ---------- */
function choc(p, dx, dz, force, haut) { if (p.sonne > 0) return; const d = hypot(dx, dz) || 1; p.kx = dx / d * force; p.kz = dz / d * force; p.vy = haut; p.sol = false; p.support = null; p.sonne = .55; eclat(p.x, p.y + 1, p.z, ['#ffe46b', '#ffffff'], 9, 5, .14); Sons.joue('boing', p.humain ? 1 : attenue(p) * .6); }
function majObstacles(dt, t) {
  for (const b of Monde.mobiles) { const x = sin(t * b.w + b.phi) * b.ampl; b.dx = x - b.x; b.x = x; b.m.position.x = x; }
  for (const o of Monde.obstacles) {
    if (o.type === 'barre') { o.a = (o.a + o.w * dt) % (2 * PI); o.m.rotation.y = o.a; } else { o.a = 1.05 * sin(t * o.w + o.phi); o.m.rotation.z = o.a; o.bx = sin(o.a) * o.L; o.by = o.y - cos(o.a) * o.L; o.sens = cos(t * o.w + o.phi) > 0 ? 1 : -1; }
    if (S.etat !== 'jeu') continue;
    for (const p of S.persos) {
      if (abs(p.z - o.z) > o.L + 2 || p.sonne > 0) continue;
      if (o.type === 'marteau') { if (hypot(p.x - o.bx, p.y + .9 - o.by, p.z - o.z) < o.r + .6) choc(p, o.sens, .1, 15, 6); continue; }
      const dx = p.x - o.x, dz = p.z - o.z; if (p.y > o.y + .4 || p.y + 1.8 < o.y - .4) continue;
      for (let k = 0; k < o.bras; k++) { const a = o.a + k * 2 * PI / o.bras, l = dx * sin(a) + dz * cos(a), q = dx * cos(a) - dz * sin(a); if (l > .5 && l < o.L + .3 && abs(q) < .78) { choc(p, cos(a) * Math.sign(o.w) + sin(a) * .5, -sin(a) * Math.sign(o.w) + cos(a) * .5, 10, 7); break; } }
    }
  }
  for (const b of Monde.blocs) if (b.touche && !b.mort) { b.mort = true; b.m.visible = false; eclat(b.x, b.y0 + 2.5, b.z, ['#ff9b2f', '#ffc06b', '#fff3d6'], 24, 7, .3, .9); Sons.joue('casse', attenue(b)); b.touche = null; }
}
function renait(p) { // retour au dernier drapeau
  const e = Monde.etapes[p.etape]; eclat(p.x, max(p.y, e.y - 6) + 1, p.z, '#bff6ff', 12, 5, .25); p.x = hasard(-3, 3); p.z = e.z + hasard(0, 1); p.y = e.y + 2.5; p.vy = 0; p.kx = p.kz = p.mx = p.mz = 0; p.pv = 100; p.sonne = 0; p.ia.k = Monde.parcours.findIndex(w => w.z > p.z); p.ia.x = undefined; if (p.humain) { message('Retour au dernier drapeau !', 1.8); Sons.joue('dodo'); }
}
const rangCourse = p => { const i = S.arrives.indexOf(p); return i >= 0 ? i + 1 : S.arrives.length + 1 + S.persos.filter(o => o !== p && !S.arrives.includes(o) && o.z > p.z).length; };
function majCourse(dt) {
  for (const p of S.persos) {
    const E = Monde.etapes; while (p.sol && p.etape < E.length - 1 && p.z > E[p.etape + 1].z) { p.etape++; p.yEtape = E[p.etape].y; if (p.humain) message(E[p.etape].nom, 1.8); }
    if (p.y < p.yEtape - 9) renait(p);
    if (p.z > Monde.arrivee && p.y > p.yEtape - 1 && !S.arrives.includes(p)) {
      S.arrives.push(p); eclat(p.x, p.y + 2, p.z, ['#ffd23c', '#f0563f', '#17a7a0'], 26, 7, .2, 1.2);
      if (p.humain) finit(S.arrives.length); else if (!S.finie) { journal(`${p.nom} est arrivé`); if (S.arrives.length === 1) { S.limite = 60; annonce(`${p.nom} arrive en premier !`); message('Finis ta course : il te reste 60 secondes.', 4); Sons.joue('zone'); } }
    }
  }
  if (S.limite > 0 && !S.finie) { S.limite -= dt; if (S.limite <= 0) finit(rangCourse(S.moi)); }
}
function penseCourse(b, dt) {
  const I = b.ia, parc = Monde.parcours; b.cible = null; let w = parc[I.k];
  if (!w) { b.mx = b.mz = 0; return; }
  if (I.x === undefined) { const xs = w.xs || [0]; let c = xs; if (w.voisin || w.garde || w.rebond) c = xs.slice().sort((m, n) => abs(m - b.x) - abs(n - b.x)).slice(0, w.voisin ? 2 : 1); if (w.porte && I.refus) c = xs.filter(x => !I.refus.includes(x)); I.x = c[Math.random() * c.length | 0] || 0; I.t = 0; }
  const tx = w.mob ? w.mob.x : I.x; let dx = tx - b.x, dz = w.z - b.z;
  if (w.mob ? b.support === w.mob && dz < 1.5 : dz < .7) { I.k++; I.x = undefined; if (!w.porte) I.refus = null; return; }
  const d = hypot(dx, dz) || 1; dx /= d; dz /= d; let v = 1;
  if (w.porte && abs(b.x - I.x) > 1.2 && dz * d < 5) { dx = Math.sign(I.x - b.x); dz = dz * d < 2.6 ? -.35 : 0; } // on se place devant la porte
  if (w.porte) { I.t += dt; if (I.t > 2.6 + d * .12) { (I.refus = I.refus || []).push(I.x); if (I.refus.length > 3) I.refus = []; I.x = undefined; return; } }
  if (w.mob && b.sol && b.support !== w.mob && (w.mob.z - w.mob.hz) - b.z < 3.6 && abs(w.mob.x + w.mob.dx / max(dt, .001) * .5 - b.x) > 2.1) v = 0; // attendre la planche
  for (const o of Monde.obstacles) {
    if (abs(o.z - b.z) > o.L + 1) continue;
    if (o.type === 'marteau') { const e = o.z - b.z; if (e > 1.6 && e < 3 && (I.prudence = I.prudence ?? Math.random()) < .7 && abs(o.bx) < 5.5 && Math.sign(o.bx) !== o.sens) v = 0; }
    else if (b.sol) { const ax = b.x - o.x, az = b.z - o.z; for (let k = 0; k < o.bras; k++) { const a = o.a + k * 2 * PI / o.bras, l = ax * sin(a) + az * cos(a), q = (ax * cos(a) - az * sin(a)) * Math.sign(o.w); if (l > .5 && l < o.L + 1 && q > .4 && q / (abs(o.w) * l) < .3 && !(I.rate > S.temps)) { if (Math.random() < .72) saute(b); else I.rate = S.temps + 1; } } }
  }
  if (b.sol && v) {
    const devant = appui(b.x + dx * .9, b.y, b.z + dz * .9).y, bas = appui(b.x, b.y, b.z); if (devant < b.y - 1.8) saute(b);
    else if (solide(b.x + dx * 1.3, b.y + 1, b.z + dz * 1.3) && !solide(b.x + dx * 1.3, b.y + 2.3, b.z + dz * 1.3)) saute(b);
  }
  I.t2 = (I.t2 || 0) - dt; if (I.t2 <= 0) { I.t2 = 1; const m = hypot(b.x - I.ox, b.z - I.oz); I.ox = b.x; I.oz = b.z; I.coince = m < .5 ? I.coince + 1 : 0; if (I.coince > 2 && b.sol) { saute(b); I.x = undefined; I.coince = 0; } }
  b.mx += (dx * v - b.mx) * min(1, dt * 10); b.mz += (dz * v - b.mz) * min(1, dt * 10); if (dx || dz) b.a += ecart(Math.atan2(dx, dz), b.a) * min(1, dt * 9);
  // de temps en temps, une rafale sur quelqu'un juste devant
  I.tir = (I.tir === undefined ? hasard(6, 14) : I.tir) - dt; if (I.tir < 0) { const c = S.persos.find(p => p !== b && p.z > b.z + 2 && p.z < b.z + 14 && abs(p.x - b.x) < 5 && (!p.humain || S.temps > S.niveau.repit)); if (c && I.tir > -1) { const ex = c.x - b.x + hasard(-1, 1), ey = c.y - b.y, ez = c.z - b.z, n = hypot(ex, ey, ez); tire(b, ex / n, ey / n, ez / n); } else I.tir = hasard(8, 16); }
}

/* ---------- tirs ---------- */
const matTirs = {}, geoTarte = fusion([P(TUBE, '#e0a05c', 0, 0, 0, 1, .4, 1), P(PETITE, '#fff3d6', 0, .25, 0, .8, .4, .8), P(PETITE, '#f0563f', 0, .65, 0, .25)]);
function tire(p, dx, dy, dz) { // direction unitaire
  const w = ARMES[p.choix]; if (p.recharge > 0 || p.plane) return; p.recharge = w.cadence;
  const ox = p.x + sin(p.a) * .7 - cos(p.a) * .4, oz = p.z + cos(p.a) * .7 + sin(p.a) * .4, oy = p.y + 1.2;
  const mat = matTirs[p.choix] || (matTirs[p.choix] = p.choix === 'tartes' ? matCouleurs : new T.MeshBasicMaterial({ color: w.couleur, transparent: p.choix === 'bulles', opacity: .85 }));
  for (let i = 0; i < (w.plombs || 1); i++) {
    if (S.tirs.length > 150) break;
    const e = w.ecart, m = new T.Mesh(p.choix === 'tartes' ? geoTarte : PETITE, mat), t = { m, par: p, w, x: ox, y: oy, z: oz, vx: (dx + hasard(-e, e)) * w.vitesse, vy: (dy + hasard(-e, e)) * w.vitesse, vz: (dz + hasard(-e, e)) * w.vitesse, d: 0 };
    m.scale.setScalar(w.taille); if (p.choix === 'arc') { m.scale.set(.12, .12, 1.1); m.lookAt(t.vx, t.vy, t.vz); } m.position.set(ox, oy, oz); scene.add(m); S.tirs.push(t);
  }
  p.recul = .12; Sons.joue(p.choix, p.humain ? 1 : attenue(p) * .6);
}
function blesse(v, d, par, x, y, z) {
  if (!v.vivant || S.etat !== 'jeu') return; if (par && !par.humain && v.humain) d *= S.niveau.degats; else if (par && !par.humain) d *= ENTRE_BOTS;
  const b = min(v.bouclier, d); v.bouclier -= b; v.pv -= d - b; v.flash = .15;
  if (par) { v.ia.agresseur = par; v.ia.tAgr = 3; }
  if (par && par.humain) { chiffre(v, Math.round(d), b > 0); Sons.joue('touche'); }
  if (v.humain) { Sons.joue('aie'); $('rouge').style.opacity = .8; if (par) S.fleche = { par, t: 1.2 }; }
  if (S.course && par && v.sonne <= 0) { const x2 = v.x - par.x, z2 = v.z - par.z, n = hypot(x2, z2) || 1; v.kx += x2 / n * 1.6; v.kz += z2 / n * 1.6; }
  if (v.pv <= 0) { if (S.course) { if (par) par.score++; if (par && par.humain) annonce(`${v.nom} repart en arrière !`); renait(v); } else elimine(v, par); }
}
function elimine(v, par) {
  v.vivant = false; v.pv = 0; v.fin = 2.2; v.bulle = new T.Mesh(geoBulle, matBulle); scene.add(v.bulle); v.para.visible = false; v.M.arme.visible = false;
  eclat(v.x, v.y + 1, v.z, [v.couleur, '#ffffff', '#ffe46b'], 20, 6, .22, .9); Sons.joue('dodo', v.humain ? 1 : attenue(v));
  if (par) par.score++; const reste = S.persos.filter(p => p.vivant).length;
  journal(par ? `${par.nom === 'Toi' ? 'Tu as' : par.nom + ' a'} envoyé ${v.humain ? 'ton perso' : v.nom} au dodo` : `${v.humain ? 'Tu es resté' : v.nom + ' est resté'} dans la brume`, par && par.humain);
  if (par && par.humain) annonce(`${v.nom} fait dodo !`);
  if (!v.humain) creeCoffre(v.x, appui(v.x, v.y + .5, v.z).y, v.z, 0, true);
  if (v.humain) finit(reste + 1); else if (reste === 1 && S.moi.vivant) finit(1);
}
function finit(place) {
  if (S.finie) return; S.finie = place === 1 ? 2.6 : 1.8; S.place = place;
  if (place === 1) { garde.victoires++; sauve(); Sons.joue('gagne'); annonce('Victoire !'); } else Sons.joue('perdu');
}
function explose(t) {
  eclat(t.x, t.y, t.z, ['#ff8fc0', '#fff3d6', '#f0563f'], 22, 7, .28); Sons.joue('splash', attenue(t));
  for (const p of S.persos) if (p.vivant && p !== t.par) { const d = hypot(p.x - t.x, p.y + .9 - t.y, p.z - t.z); if (d < t.w.splash) { blesse(p, t.w.degats * (1 - .55 * d / t.w.splash), t.par); p.vy = max(p.vy, 5); p.sol = false; } }
  for (const c of Monde.constructions.slice()) if (c.par !== t.par && hypot(c.x - t.x, c.y - t.y, c.z - t.z) < 4.5) abime(c, 45);
}
function abime(c, d) { c.pv -= d; c.mat.color.setScalar(.45 + .55 * max(0, c.pv / PV_PLANCHE)); if (c.pv <= 0) detruit(c); }
function majTirs(dt) {
  for (let i = S.tirs.length - 1; i >= 0; i--) {
    const t = S.tirs[i], n = Math.ceil(hypot(t.vx, t.vy, t.vz) * dt / .5), h = dt / n; let fini = false;
    for (let k = 0; k < n && !fini; k++) {
      const px = t.x, py = t.y, pz = t.z; if (t.w.chute) t.vy -= t.w.chute * h;
      t.x += t.vx * h; t.y += t.vy * h; t.z += t.vz * h; t.d += hypot(t.vx, t.vz) * h;
      if (t.d > t.w.portee || solide(t.x, t.y, t.z)) fini = true;
      if (!fini) for (const p of S.persos) { // capsule du personnage
        if (!p.vivant || p === t.par) continue; const y = min(max(t.y, p.y + .4), p.y + 1.6);
        if ((p.x - t.x) ** 2 + (y - t.y) ** 2 + (p.z - t.z) ** 2 < (t.par.humain ? .72 : .55) ** 2) { fini = true; if (!t.w.splash) { blesse(p, t.w.degats, t.par); eclat(t.x, t.y, t.z, t.w.couleur, 5, 3, .12, .4); } break; }
      }
      if (!fini) for (const c of Monde.constructions) { // on traverse ses propres planches
        if (c.par === t.par) continue; const a = dessusConstruction(c, px, pz), b = dessusConstruction(c, t.x, t.z);
        if (a !== null && b !== null && (py - a) * (t.y - b) <= 0) { fini = true; if (!t.w.splash) abime(c, t.w.degats); eclat(t.x, t.y, t.z, '#eeb673', 4, 3, .12, .4); break; }
      }
    }
    if (fini) { if (t.w.splash) explose(t); else if (t.d <= t.w.portee) eclat(t.x, t.y, t.z, t.w.couleur, 2, 2, .1, .3); scene.remove(t.m); S.tirs.splice(i, 1); }
    else { t.m.position.set(t.x, t.y, t.z); if (t.w.chute) t.m.rotation.x += dt * 9; }
  }
}

/* ---------- coffres ---------- */
function ouvre(c, p) {
  c.ouvert = true; c.halo.visible = false; p.coffres++; Sons.joue('coffre', p.humain ? 1 : attenue(c) * .5); eclat(c.x, c.y + 1, c.z, ['#ffe46b', '#4fd8ff', '#ff8fc0'], 14, 5, .14, .8);
  const dit = []; const manque = Object.keys(ARMES).filter(a => !p.armes.includes(a));
  if (manque.length && !c.sac && (p.armes.length === 1 || Math.random() < .55)) { const a = manque[Math.random() * manque.length | 0]; p.armes.push(a); p.choix = a; dit.push(ARMES[a].nom); if (p.humain) armesHud(); }
  if (p.pv < 70 || c.sac) { p.pv = min(100, p.pv + 40); dit.push('+40 vie'); } else { p.bouclier = min(100, p.bouclier + 40); dit.push('+40 bouclier'); }
  p.planches = min(MAX_PLANCHES, p.planches + 5); dit.push('+5 planches'); if (p.humain) message(dit.join('  ·  '));
}
function majCoffres(dt) {
  for (const c of S.coffres) {
    c.t += dt;
    if (!c.ouvert) { if (c.sac) c.g.children[0].position.y = .15 + sin(c.t * 4) * .1; for (const p of S.persos) if (p.vivant && !p.plane && abs(p.x - c.x) < 2 && abs(p.z - c.z) < 2 && abs(p.y - c.y) < 2 && (c.t > .6 || !c.sac)) { ouvre(c, p); c.t = 0; break; } }
    else if (c.c) c.c.rotation.x = -min(1.9, c.t * 7); else c.g.visible = false;
  }
}

/* ---------- adversaires ---------- */
function pense(b, dt) {
  const I = b.ia, z = S.zone; I.t -= dt; I.tAgr -= dt; I.monte -= dt; I.devie -= dt;
  if (I.cible && (!I.cible.vivant || hypot(I.cible.x - b.x, I.cible.z - b.z) > 46)) I.cible = null;
  if (I.t <= 0) {
    I.t = hasard(.22, .42); const avant = I.cible; let score = 1e9, choix = null;
    for (const p of S.persos) {
      if (p === b || !p.vivant || p.plane || S.temps < TREVE) continue; let d = hypot(p.x - b.x, p.y - b.y, p.z - b.z); if (d > 28) continue;
      if (p.humain) { if (S.temps < S.niveau.repit) continue; if (avant !== p && S.persos.filter(o => o.vivant && o.ia.cible === p).length >= S.niveau.surJoueur && I.agresseur !== p) continue; }
      if (I.tAgr > 0 && I.agresseur === p) d -= 12; if (p === avant) d -= 5; if (d < score && vueLibre(b, p)) { score = d; choix = p; }
    }
    if (choix !== avant) I.vu = 0; I.cible = choix;
    if (Math.random() < .12) I.cote *= -1;
    // meilleure arme pour la distance
    if (choix) { const d = hypot(choix.x - b.x, choix.z - b.z); b.choix = b.armes.slice().sort((m, n) => abs(ARMES[m].pref - d) - abs(ARMES[n].pref - d))[0]; }
    const loin = (x, z2) => hypot(x - z.nx, z2 - z.nz) > max(z.nr, 3) * .85;
    if (!I.but || I.but.ouvert || hypot(I.but.x - b.x, I.but.z - b.z) < 2 || loin(I.but.x, I.but.z)) {
      let best = null, bd = 55; if (z.phase < 3) for (const c of S.coffres) { const d = hypot(c.x - b.x, c.z - b.z) + abs(c.y - b.y) * 3; if (!c.ouvert && c.y - b.y < (Monde.boite ? 2 : 99) && d < bd && !loin(c.x, c.z)) { bd = d; best = c; } }
      if (!best) { const a = Math.random() * 6.283, r = Math.random() * max(z.nr, 2) * .7; best = { x: z.nx + sin(a) * r, z: z.nz + cos(a) * r, y: 0 }; } I.but = best;
    }
    // coincé contre un pied de champignon : on contourne
    const bouge2 = hypot(b.x - I.ox, b.z - I.oz); I.coince = bouge2 < .35 && !b.plane ? I.coince + 1 : 0; I.ox = b.x; I.oz = b.z;
    if (I.coince > 2) { I.devie = hasard(.5, 1); I.angle = Math.random() * 6.283; I.coince = 0; saute(b); if (Math.random() < .3) I.but = null; }
    if (I.cible && b.sol && b.planches > 0 && I.monte <= -5 && !maisonIci(b.x, b.z, 9) && Math.random() < .09) { const a = Math.atan2(I.cible.x - b.x, I.cible.z - b.z); if (construit(b, a)) { I.monte = 1.1; I.angleMonte = a; } }
  }
  let gx = I.but ? I.but.x : z.nx, gz = I.but ? I.but.z : z.nz; const urgent = horsZone(b); if (urgent) { gx = z.nx; gz = z.nz; }
  // passer par la porte pour entrer ou sortir d'une maison
  const ici = maisonIci(b.x, b.z, MUR + .2), la = maisonIci(gx, gz), m = ici !== la ? (la || ici) : null;
  if (m && b.y < m.y + 3) { const bon = dansPorte(m, b.x, b.z, .12); if (!bon || (ici && hypot(b.x - m.x, b.z - m.z) < 7)) { const r = ici ? 8 : bon ? 0 : 8.5; gx = m.x + sin(m.porte) * r; gz = m.z + cos(m.porte) * r; } }
  if (Monde.boite) { // changer de pièce par les grandes ouvertures
    const sx = b.x < 0 ? -1 : 1, sz = b.z < 0 ? -1 : 1, tx = gx < 0 ? -1 : 1, tz = gz < 0 ? -1 : 1;
    if (sx !== tx) { const ok = abs(b.z - sz * 40) < 9; gz = sz * 40; gx = ok ? tx * 4 : sx * 6; } else if (sz !== tz) { const ok = abs(b.x - sx * 40) < 9; gx = sx * 40; gz = ok ? tz * 4 : sz * 6; }
  }
  let dx = gx - b.x, dz = gz - b.z, d = hypot(dx, dz) || 1; dx /= d; dz /= d; if (d < 1.2) dx = dz = 0;
  const c = I.cible;
  if (c) {
    I.vu += dt; const ex = c.x - b.x, ez = c.z - b.z, e = hypot(ex, ez) || 1, w = ARMES[b.choix];
    b.a += ecart(Math.atan2(ex, ez), b.a) * min(1, dt * 7);
    if (!urgent && !ici) { const k = e > w.pref * 1.2 ? 1 : e < w.pref * .55 ? -.8 : 0; dx = ex / e * k + ez / e * I.cote * .75; dz = ez / e * k - ex / e * I.cote * .75; const n = max(1, hypot(dx, dz)); dx /= n; dz /= n; }
    I.rafale -= dt; if (I.rafale < -S.niveau.pause) I.rafale = hasard(.7, 1.4);
    if (I.vu > S.niveau.reaction && I.rafale > 0 && e < w.portee) {
      const t = e / w.vitesse, er = S.niveau.erreur * (.35 + e / 26), bx = ex + c.mx * 5 * t + hasard(-er, er) * .5, bz = ez + c.mz * 5 * t + hasard(-er, er) * .5, by = c.y - b.y - .15 + hasard(-er, er) * .22 + (w.chute ? .5 * w.chute * t * t : 0), n = hypot(bx, by, bz); tire(b, bx / n, by / n, bz / n);
    }
    if (Math.random() < dt * .35) saute(b);
  } else if (dx || dz) b.a += ecart(Math.atan2(dx, dz), b.a) * min(1, dt * 8);
  if (I.monte > 0) { dx = sin(I.angleMonte); dz = cos(I.angleMonte); } else if (I.devie > 0) { dx = sin(I.angle); dz = cos(I.angle); }
  if (Monde.boite && !b.plane && (dx || dz)) { // longer les meubles
    I.contour -= dt; const a0 = Math.atan2(dx, dz), l = hypot(dx, dz), bloque = a => solide(b.x + sin(a) * 1.7, b.y + 1, b.z + cos(a) * 1.7);
    if (I.contour > 0 && !bloque(I.angleC)) { dx = sin(I.angleC) * l; dz = cos(I.angleC) * l; }
    else if (bloque(a0)) { if (!solide(b.x + sin(a0) * 1.7, b.y + 2.4, b.z + cos(a0) * 1.7)) saute(b); else { if (!(I.memoire > S.temps)) I.sens = Math.random() < .5 ? 1 : -1; I.memoire = S.temps + 3; for (let k = 1; k < 7; k++) { const a = a0 + I.sens * k * .5; if (!bloque(a)) { I.angleC = a; I.contour = .3; dx = sin(a) * l; dz = cos(a) * l; break; } } } }
  }
  b.mx += (dx - b.mx) * min(1, dt * 8); b.mz += (dz - b.mz) * min(1, dt * 8);
}

/* ---------- joueur ---------- */
const entree = { joy: null, jx: 0, jy: 0, regard: null, tir: false, saut: false, touches: {} };
const direction = (a, h) => [sin(a) * cos(h), sin(h), cos(a) * cos(h)];
function viseCible(p) { // aide à la visée : l'adversaire visible le plus proche du centre
  const w = ARMES[p.choix]; let best = null, ba = S.niveau.aide; const [dx, dy, dz] = direction(p.a, p.pitch);
  for (const e of S.persos) { if (e === p || !e.vivant) continue; const x = e.x - p.x, y = e.y - p.y - .4, z = e.z - p.z, d = hypot(x, y, z); if (d > w.portee * .95) continue; const a = Math.acos(min(1, (x * dx + y * dy + z * dz) / d)) * (d < 6 ? .6 : 1); if (a < ba && vueLibre(p, e)) { ba = a; best = e; } }
  return best;
}
function joue(p, dt) {
  if (S.depart > 0) { p.mx = p.mz = 0; fantome.visible = false; return; }
  const K = entree.touches; let x = entree.jx, y = entree.jy;
  if (K.KeyA || K.ArrowLeft) x = -1; if (K.KeyD || K.ArrowRight) x = 1; if (K.KeyW || K.ArrowUp) y = 1; if (K.KeyS || K.ArrowDown) y = -1;
  const n = max(1, hypot(x, y)), f = sin(p.a), c = cos(p.a); x /= n; y /= n;
  p.mx = f * y - c * x; p.mz = c * y + f * x;
  if (entree.saut || K.Space) saute(p);
  p.cibleT = (p.cibleT || 0) - dt; if (p.cibleT <= 0 || (p.cible && !p.cible.vivant)) { p.cible = p.plane ? null : viseCible(p); p.cibleT = .1; }
  if ((entree.tir || K.KeyF || K.Enter) && !p.plane) {
    const e = p.cible, w = ARMES[p.choix]; let dx, dy, dz;
    if (e) { // la caméra suit doucement la cible pendant le tir
      const a = Math.atan2(e.x - p.x, e.z - p.z); p.a += ecart(a, p.a) * min(1, dt * 3);
      const d0 = hypot(e.x - p.x, e.z - p.z), t = d0 / w.vitesse; const ve = e.plane ? 12 : VITESSE_BOT; dx = e.x + e.mx * ve * t * .8 - p.x + cos(p.a) * .4; dz = e.z + e.mz * ve * t * .8 - p.z - sin(p.a) * .4; dy = e.y - .15 - p.y + (w.chute ? .5 * w.chute * t * t : 0);
      p.pitch += (Math.atan2(e.y - p.y, d0) - .04 - p.pitch) * min(1, dt * 2);
    } else { // sinon, vers le centre de l'écran
      camera.getWorldDirection(v1); let d = 5; for (; d < 60; d += 1) if (solide(camera.position.x + v1.x * d, camera.position.y + v1.y * d, camera.position.z + v1.z * d)) break; d = max(d, 12);
      dx = camera.position.x + v1.x * d - p.x + cos(p.a) * .4; dy = camera.position.y + v1.y * d - p.y - 1.2; dz = camera.position.z + v1.z * d - p.z - sin(p.a) * .4;
    }
    const l = hypot(dx, dy, dz) || 1; tire(p, dx / l, dy / l, dz / l);
  }
  const r = p.plane ? null : plan(p, p.a); fantome.visible = !!r && p.planches > 0 && entree.apercu > 0; entree.apercu -= dt;
  if (r) { fantome.geometry = r.type === 'rampe' ? geoRampe : geoPlat; fantome.position.set(r.x, r.y + .02, r.z); fantome.rotation.y = r.a; }
  if (S.tIcone !== (r ? r.type : '')) { S.tIcone = r ? r.type : ''; $('b-construit').dataset.type = r ? r.type : 'rampe'; $('b-construit').classList.toggle('non', !r); }
}
let aides = 0; const AIDES = {
  ile: [[.8, 'Pouce gauche : avancer. Glisse à droite : regarder.'], [9, 'Fouille les maisons champignons !'], [18, 'Bouton marron : tu construis pour monter.'], [27, 'Saute sur les champignons jaunes : boing !']],
  course: [[.3, 'Cours jusqu\'à l\'arche dorée. Premier arrivé, gagné !'], [14, 'Si tu tombes, tu repars du dernier drapeau.'], [24, 'Bouton marron : une planche pour éviter un trou.']],
  maison: [[.8, 'Tu es minuscule ! Plane vers une boîte ou un meuble.'], [9, 'Fouille les boîtes : elles cachent des coffres.'], [18, 'Les piles de livres et les planches servent à grimper.']] };

/* ---------- boucle ---------- */
function anime(p, dt) {
  const va = p.sonne > 0 ? 0 : min(1, hypot(p.mx, p.mz)); p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.a; p.recharge -= dt; p.pas += dt * va * 10.5;
  if (!p.vivant) { // on s'envole dans une bulle
    p.fin -= dt; const k = 2.2 - p.fin; p.y += dt * 4; p.modele.rotation.y += dt * 3; p.bulle.position.set(p.x, p.y + .95, p.z); if (p.fin <= 0 && p.g.visible) { p.g.visible = p.bulle.visible = false; eclat(p.x, p.y + 1, p.z, '#bff6ff', 12, 4); } p.modele.scale.setScalar(max(.5, 1 - k * .2)); return;
  }
  p.para.visible = p.plane; p.flash = max(0, (p.flash || 0) - dt); p.recul = max(0, (p.recul || 0) - dt); const e = 1 + p.flash * .9; p.modele.scale.set(e, 1 / e, e);
  p.modele.rotation.x = p.sonne > 0 ? -p.sonne * 1.6 : 0; const c = p.ia.cible, vise = p.humain ? p.pitch : c ? Math.atan2(c.y - p.y, hypot(c.x - p.x, c.z - p.z)) : 0;
  poseModele(p.M, p.choix, p.plane); marcheModele(p.M, p.pas, va, p.sol, vise, p.recul);
  const m = S.moi, loin = m && hypot(p.x - m.x, p.z - m.z) > 45; if (p.loin !== loin) { p.loin = loin; p.modele.traverse(o => { if (o.isMesh) o.castShadow = !loin; }); }
}
function avance(dt) {
  if (S.etat !== 'jeu') return; if (S.depart > 0) { const a = Math.ceil(S.depart); S.depart -= dt; const b = Math.ceil(S.depart); if (b !== a) { annonce(b > 0 ? String(b) : 'Partez !'); Sons.joue(b > 0 ? 'touche' : 'coffre'); } }
  S.temps += dt; if (S.course) majObstacles(dt, S.temps); else majZone(dt);
  for (const p of S.persos) {
    if (p.vivant) {
      if (p.humain && !p.auto) joue(p, dt); else if (S.course) { if (S.depart <= 0) penseCourse(p, dt); } else if (!S.finie || !p.humain) pense(p, dt);
      bouge(p, dt); if (horsZone(p) && !S.finie) { p.brume = (p.brume || 0) + dt; if (p.brume > .5) { p.brume -= .5; blesse(p, ZONES[min(S.zone.phase, 4)][3] * .5, null); } }
    } anime(p, dt);
  }
  if (S.course) majCourse(dt); majTirs(dt); majCoffres(dt); for (const c of Monde.constructions) { c.t += dt; const e = min(1, .6 + c.t * 3); c.g.scale.set(e, 1, e); }
  Monde.rebonds.forEach((b, i) => { b.anim = max(0, b.anim - dt * 1.8); const k = sin(b.anim * 18) * b.anim * .35; Monde.maillesRebond[i].scale.set(1 + k, 1 - k, 1 + k); });
  if (aides < AIDES[Monde.id].length && S.temps > AIDES[Monde.id][aides][0]) { if (garde.parties < 12 && S.moi.vivant) message(AIDES[Monde.id][aides][1], 5); aides++; }
  if (S.finie) { if (S.place === 1 && Math.random() < dt * 9) eclat(S.moi.x + hasard(-5, 5), S.moi.y + 5, S.moi.z + hasard(-5, 5), ['#f0563f', '#ffd23c', '#17a7a0', '#d9418c'], 14, 5, .16, 1.4); S.finie -= dt; if (S.finie <= 0) { S.finie = -1; ecranFin(); } }
}
let cacheeAvant = null;
function placeCamera(dt, t) {
  const p = S.moi;
  if (S.etat === 'menu' || !p) {
    const V = Monde.vitrine, a = V.a + .28 + sin(t * .25) * .12, haut = camera.aspect < 1; const d = haut ? 6 : 5.4; camera.position.set(V.x + sin(a) * d, V.y + 1.5, V.z + cos(a) * d); camera.lookAt(V.x, V.y + (haut ? .7 : .22), V.z); centreOmbre(V.x, V.y, V.z);
    if (Monde.type === 'course') majObstacles(.016, t); if (S.montre) { S.montre.g.rotation.y = V.a; marcheModele(S.montre, t * 2, 0, true, 0, 0); S.montre.torse.scale.y = 1 + sin(t * 2) * .006; } return;
  }
  const dans = maisonIci(p.x, p.z, MUR + .4), maison = dans && p.y < dans.y + HAUT_MUR ? dans : null;
  if (maison !== cacheeAvant) { for (const m of [cacheeAvant, maison]) if (m) { const c = m === maison; m.toit.visible = !c; m.matMur.opacity = c ? .3 : 1; m.matMur.depthWrite = !c; } cacheeAvant = maison; }
  const [dx, dy, dz] = direction(p.a, p.pitch), dist = p.plane ? 9.5 : 6.2, ox = p.x - cos(p.a) * .9, oy = p.y + 1.95, oz = p.z + sin(p.a) * .9; let k = 0;
  for (let i = 1; i <= 16; i++) { const d = dist * i / 16; if (solide(ox - dx * d, oy - dy * d + .25, oz - dz * d, maison)) break; k = d; } k = max(k - .25, .6);
  S.cam = k < (S.cam || dist) ? k : S.cam + (k - S.cam) * min(1, dt * 5);
  camera.position.set(ox - dx * S.cam, max(oy - dy * S.cam + .3, hauteur(ox - dx * S.cam, oz - dz * S.cam) + .3), oz - dz * S.cam); camera.lookAt(ox + dx * 30, oy + dy * 30 + .3, oz + dz * 30); p.modele.visible = S.cam > 1.3; centreOmbre(p.x + dx * 12, p.y, p.z + dz * 12);
}
function centreOmbre(x, y, z) { soleil.target.position.set(Math.round(x), y, Math.round(z)); soleil.position.set(soleil.target.position.x + 34, y + 60, soleil.target.position.z + 22); }

/* ---------- affichage ---------- */
function message(t, d = 3.2) { const m = $('message'); m.textContent = t; m.classList.add('la'); clearTimeout(message.t); message.t = setTimeout(() => m.classList.remove('la'), d * 1000); }
function annonce(t) { const m = $('annonce'); m.textContent = t; m.classList.remove('la'); void m.offsetWidth; m.classList.add('la'); }
function journal(t, moi) { const l = document.createElement('p'); l.textContent = t; if (moi) l.className = 'moi'; $('journal').append(l); while ($('journal').children.length > 3) $('journal').firstChild.remove(); setTimeout(() => l.remove(), 5000); }
const chiffres = Array.from({ length: 10 }, () => { const e = document.createElement('b'); e.className = 'chiffre'; $('hud').append(e); return { e, t: 0 }; }); let ic = 0;
function chiffre(v, n, bouclier) { const c = chiffres[ic = (ic + 1) % 10]; Object.assign(c, { t: .8, x: v.x + hasard(-.4, .4), y: v.y + 2.1, z: v.z }); c.e.textContent = n; c.e.style.color = bouclier ? '#8fe9ff' : '#fff'; }
const ecran = (x, y, z) => { v2.set(x, y, z).project(camera); return v2.z < 1 ? [(v2.x + 1) / 2 * innerWidth, (1 - v2.y) / 2 * innerHeight] : null; };
function armesHud() {
  $('armes').replaceChildren(...Object.keys(ARMES).filter(a => S.moi.armes.includes(a)).map(a => { const b = document.createElement('button'); b.className = a === S.moi.choix ? 'pris' : ''; b.setAttribute('aria-label', ARMES[a].nom); b.innerHTML = `<svg viewBox="0 0 48 48"><use href="#i-${a}"/></svg>`; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); S.moi.choix = a; armesHud(); message(ARMES[a].nom, 1.4); }); return b; }));
}
let ech = 1; const carte = $('carte'), cx = carte.getContext('2d'), fond = document.createElement('canvas'); fond.width = fond.height = carte.width; const CW = carte.width, sx = x => CW / 2 - x * ech, sy = z => CW / 2 - z * ech;
function dessineFond() {
  const c = fond.getContext('2d'); ech = CW / (Monde.boite ? Monde.boite * 2.9 : 236); c.globalAlpha = 1;
  if (Monde.boite) { // plan de la maison, vu de dessus
    c.fillStyle = '#6b4a35'; c.fillRect(0, 0, CW, CW); [[-1, -1, '#dda468'], [1, -1, '#d3e4df'], [-1, 1, '#c4a3dc'], [1, 1, '#f2cf7a']].forEach(([x, z, k]) => { c.fillStyle = k; c.fillRect(x > 0 ? sx(80) : CW / 2, z > 0 ? sy(80) : CW / 2, 80 * ech, 80 * ech); });
    for (const b of Monde.blocs) { const w = (b.r || b.hx) * ech, h = (b.r || b.hz) * ech, mur0 = b.y1 > 40; if (b.y0 > 20) continue; c.fillStyle = mur0 ? '#6b4a35' : 'rgba(110,65,35,.35)'; if (b.r) { c.beginPath(); c.arc(sx(b.x), sy(b.z), w, 0, 7); c.fill(); } else c.fillRect(sx(b.x) - max(w, mur0 ? 3 : 0), sy(b.z) - max(h, mur0 ? 3 : 0), 2 * max(w, mur0 ? 3 : 0), 2 * max(h, mur0 ? 3 : 0)); } return;
  }
  if (Monde.parcours) return;
  c.fillStyle = '#35bfc0'; c.fillRect(0, 0, CW, CW); for (let j = 0; j < CW; j += 3) for (let i = 0; i < CW; i += 3) { const h = hauteur((CW / 2 - i) / ech, (CW / 2 - j) / ech); if (h > .4) { c.fillStyle = h < 1.3 ? '#ffdf9a' : h < 5 ? '#6cc45c' : '#46a765'; c.fillRect(i, j, 3, 3); } }
  for (const g of Monde.geants) { c.fillStyle = COULEURS[g.v][0]; c.globalAlpha = .55; c.beginPath(); c.arc(sx(g.x), sy(g.z), g.R * ech * .8, 0, 7); c.fill(); }
}
function dessineCarte() {
  const z = S.zone, p = S.moi; cx.globalAlpha = 1; cx.drawImage(fond, 0, 0);
  for (const m of Monde.maisons) { const plein = S.coffres.some(c => c.maison === m && !c.ouvert); cx.fillStyle = plein ? '#ffe14d' : '#fff8'; cx.strokeStyle = '#6b3a1e'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx(m.x), sy(m.z), 8, PI, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillRect(sx(m.x) - 4, sy(m.z), 8, 6); }
  if (Monde.boite) { cx.fillStyle = '#ffe14d'; cx.strokeStyle = '#6b3a1e'; cx.lineWidth = 2; for (const c of S.coffres) if (!c.ouvert && !c.sac) { cx.beginPath(); cx.arc(sx(c.x), sy(c.z), 5, 0, 7); cx.fill(); cx.stroke(); } }
  cx.fillStyle = 'rgba(200,50,150,.45)'; cx.beginPath(); cx.rect(0, 0, CW, CW); cx.moveTo(sx(z.x) + max(0, z.r * ech), sy(z.z)); cx.arc(sx(z.x), sy(z.z), max(0, z.r * ech), 0, 7, true); cx.fill('evenodd');
  cx.strokeStyle = '#fff'; cx.lineWidth = 4; if (z.phase < ZONES.length) { cx.setLineDash([9, 7]); cx.beginPath(); cx.arc(sx(z.nx), sy(z.nz), max(2, z.nr * ech), 0, 7); cx.stroke(); cx.setLineDash([]); }
  cx.save(); cx.translate(sx(p.x), sy(p.z)); cx.rotate(-p.a); cx.fillStyle = '#f0563f'; cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(0, -15); cx.lineTo(11, 11); cx.lineTo(0, 5); cx.lineTo(-11, 11); cx.closePath(); cx.stroke(); cx.fill(); cx.restore();
}
let tHud = 0;
function majHud(dt) {
  const p = S.moi; if (!p) return;
  for (const c of chiffres) { if (c.t <= 0) continue; c.t -= dt; c.y += dt * 1.4; const e = ecran(c.x, c.y, c.z); c.e.style.opacity = c.t > 0 && e ? min(1, c.t * 3) : 0; if (e) c.e.style.transform = `translate(${e[0]}px,${e[1]}px) translate(-50%,-50%)`; }
  const e = p.cible && p.vivant && p.cible.vivant ? ecran(p.cible.x, p.cible.y + 2.5, p.cible.z) : null; $('cible').style.opacity = e ? 1 : 0;
  if (e) { $('cible').style.transform = `translate(${e[0]}px,${e[1]}px) translate(-50%,-100%)`; $('cible-nom').textContent = p.cible.nom; $('cible-pv').style.width = p.cible.pv + '%'; } $('viseur').classList.toggle('sur', !!e);
  if (S.fleche && (S.fleche.t -= dt) > 0) { const a = ecart(Math.atan2(S.fleche.par.x - p.x, S.fleche.par.z - p.z), p.a); $('danger').style.opacity = min(1, S.fleche.t * 2); $('danger').style.transform = `translate(-50%,-50%) rotate(${-a}rad)`; } else $('danger').style.opacity = 0;
  if ((tHud -= dt) > 0) return; tHud = .12; $('rouge').style.opacity = horsZone(p) && p.vivant ? .55 : 0;
  $('pv').style.width = p.pv + '%'; $('bouclier').style.width = p.bouclier + '%'; $('t-pv').textContent = Math.ceil(p.pv); $('t-planches').textContent = p.planches; $('score').textContent = p.score;
  if (S.course) { hudCourse(p); return; }
  $('reste').textContent = S.persos.filter(o => o.vivant).length; $('l-reste').textContent = 'en jeu';
  const z = S.zone, s = max(0, Math.ceil(z.t)), h = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; $('chrono').textContent = z.phase >= ZONES.length ? 'Dernier duel !' : horsZone(p) ? 'Rejoins le cercle !' : (z.attente ? 'Zone calme ' : 'Elle rétrécit ') + h; $('chrono').classList.toggle('alerte', horsZone(p) || !z.attente);
  dessineCarte();
}
function hudCourse(p) {
  const n = rangCourse(p); $('reste').textContent = n === 1 ? '1er' : n + 'e'; $('l-reste').textContent = 'sur ' + S.persos.length;
  $('chrono').textContent = S.limite > 0 ? `Fin dans ${Math.ceil(S.limite)} s` : `Arrivée : ${max(0, Math.round(Monde.arrivee - p.z))} m`; $('chrono').classList.toggle('alerte', S.limite > 0);
  $('piste').replaceChildren(...S.persos.slice().reverse().map(o => { const e = document.createElement('i'); e.style.left = min(100, max(0, o.z / Monde.arrivee * 100)) + '%'; e.style.background = o.couleur; if (o.humain) e.className = 'moi'; return e; }));
}
function ecranFin() {
  const p = S.moi, g = S.place === 1; S.etat = 'fin'; $('hud').hidden = true; $('fin').hidden = false; $('fin').classList.toggle('gagne', g); $('f-titre').textContent = g ? 'Victoire !' : S.place === 2 ? 'Presque !' : 'Bien joué !';
  $('f-l-score').textContent = S.course ? 'renvoyés' : 'au dodo'; $('f-place').textContent = g ? (S.course ? 'Tu passes la ligne en premier.' : 'Tu es le dernier champi debout.') : `Tu finis ${S.place}e sur ${S.persos.length}.`; $('f-score').textContent = p.score; $('f-coffres').textContent = p.coffres; $('f-victoires').textContent = garde.victoires; lacheTout(); if (document.pointerLockElement) document.exitPointerLock();
}
function pause(oui) { if (oui && S.etat === 'jeu') { S.etat = 'pause'; $('pause').hidden = false; lacheTout(); if (document.pointerLockElement) document.exitPointerLock(); } else if (!oui && S.etat === 'pause') { S.etat = 'jeu'; $('pause').hidden = true; } }
function vitrine(oui) { // le personnage choisi, présenté dans le menu
  if (S.montre) { scene.remove(S.montre.g); S.montre = null; } if (!oui) return;
  const M = creeModele(garde.skin), V = Monde.vitrine; M.g = new T.Group(); M.g.add(M.modele); M.g.position.set(V.x, V.y, V.z); poseModele(M, ['bulles', 'spores', 'tartes', 'arc'][garde.skin % 4], false); scene.add(M.g); S.montre = M; $('m-skin').textContent = SKINS[garde.skin].nom;
}
function choisitCarte(id) { garde.carte = id; sauve(); $('jouer').disabled = true; setTimeout(() => { changeCarte(id); vitrine(true); $('jouer').disabled = false; affNiveau(); }, 30); affNiveau(); }
function menu() { nettoie(); S.moi = null; if (cacheeAvant) { cacheeAvant.toit.visible = true; cacheeAvant.matMur.opacity = 1; cacheeAvant.matMur.depthWrite = true; cacheeAvant = null; } S.etat = 'menu'; mur.visible = fantome.visible = false; $('hud').hidden = $('fin').hidden = $('pause').hidden = true; $('menu').hidden = false; $('annonce').classList.remove('la'); vitrine(true); affNiveau(); }
function affNiveau() { for (const b of document.querySelectorAll('[data-carte]')) b.setAttribute('aria-pressed', b.dataset.carte === garde.carte); for (const b of document.querySelectorAll('[data-niveau]')) b.setAttribute('aria-pressed', b.dataset.niveau === garde.niveau); $('m-victoires').textContent = garde.victoires ? `${garde.victoires} victoire${garde.victoires > 1 ? 's' : ''}` : ''; for (const b of document.querySelectorAll('.son')) b.textContent = garde.son ? 'Son : oui' : 'Son : non'; }

/* ---------- commandes ---------- */
function lacheTout() { entree.joy = entree.regard = null; entree.jx = entree.jy = 0; entree.tir = entree.saut = false; entree.touches = {}; $('joy').classList.remove('la'); document.querySelectorAll('.appuie').forEach(b => b.classList.remove('appuie')); }
const zoneT = $('toucher');
const tourne = (dx, dy, k = .0062) => { const p = S.moi; if (!p || S.etat !== 'jeu') return; p.a -= dx * k; p.pitch = min(.9, max(-1.1, p.pitch - dy * k * .75)); };
zoneT.addEventListener('pointerdown', e => {
  e.preventDefault(); try { zoneT.setPointerCapture(e.pointerId); } catch (x) {}
  if (e.pointerType === 'mouse') { if (document.pointerLockElement === zoneT) entree.tir = true; else { try { const r = zoneT.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (x) {} entree.regard = { id: e.pointerId, x: e.clientX, y: e.clientY }; } return; }
  if (e.clientX < innerWidth * .45 && !entree.joy) { entree.joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; const j = $('joy'); j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.classList.add('la'); $('manche').style.transform = ''; }
  else if (!entree.regard) entree.regard = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
addEventListener('pointermove', e => {
  if (document.pointerLockElement === zoneT) { tourne(e.movementX, e.movementY, .0026); return; }
  const j = entree.joy, r = entree.regard;
  if (j && j.id === e.pointerId) { let x = e.clientX - j.x, y = e.clientY - j.y; const d = hypot(x, y), R = 58; if (d > R) { x *= R / d; y *= R / d; } entree.jx = d < 7 ? 0 : x / R; entree.jy = d < 7 ? 0 : -y / R; $('manche').style.transform = `translate(${x}px,${y}px)`; }
  else if (r && r.id === e.pointerId) { tourne(e.clientX - r.x, e.clientY - r.y); r.x = e.clientX; r.y = e.clientY; }
});
function relache(e) {
  if (e.pointerType === 'mouse') entree.tir = false;
  if (entree.joy && entree.joy.id === e.pointerId) { entree.joy = null; entree.jx = entree.jy = 0; $('joy').classList.remove('la'); } if (entree.regard && entree.regard.id === e.pointerId) entree.regard = null;
}
addEventListener('pointerup', relache); addEventListener('pointercancel', relache);
function bouton(id, bas, haut) {
  const b = $(id); let doigt = null; b.addEventListener('pointerdown', e => { e.preventDefault(); doigt = e.pointerId; try { b.setPointerCapture(doigt); } catch (x) {} b.classList.add('appuie'); if (S.etat === 'jeu') bas(e); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, e => { if (e.pointerId === doigt) { doigt = null; b.classList.remove('appuie'); if (haut) haut(e); } });
}
// en gardant le doigt sur « tirer », on peut aussi viser en glissant
bouton('b-tir', e => { entree.tir = true; if (!entree.regard) entree.regard = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, () => { entree.tir = false; });
bouton('b-saut', () => { entree.saut = true; }, () => { entree.saut = false; });
const pose = () => { const p = S.moi; entree.apercu = 2.5; if (p && p.vivant && !p.plane) construit(p, p.a); };
bouton('b-construit', pose);
addEventListener('keydown', e => { if (S.etat !== 'jeu') return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.code)) e.preventDefault(); if (e.repeat) return; entree.touches[e.code] = true; if (e.code === 'KeyE') pose(); if (e.code === 'KeyP' || e.code === 'Escape') pause(true); const n = +e.key; if (n >= 1 && S.moi.armes[n - 1]) { S.moi.choix = S.moi.armes[n - 1]; armesHud(); } });
addEventListener('keyup', e => { entree.touches[e.code] = false; });
for (const n of ['gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); }); addEventListener('blur', () => { if (S.etat === 'jeu') lacheTout(); });
const clic = (id, f) => $(id).addEventListener('click', () => { Sons.demarre(); f(); });
clic('jouer', nouvellePartie); clic('rejouer', nouvellePartie); clic('b-pause', () => pause(true)); clic('reprendre', () => pause(false)); clic('quitter', menu); clic('f-menu', menu);
for (const b of document.querySelectorAll('[data-niveau]')) b.addEventListener('click', () => { garde.niveau = b.dataset.niveau; sauve(); affNiveau(); });
for (const b of document.querySelectorAll('[data-carte]')) b.addEventListener('click', () => { if (garde.carte !== b.dataset.carte) choisitCarte(b.dataset.carte); });
for (const [id, s] of [['skin-g', -1], ['skin-d', 1]]) $(id).addEventListener('click', () => { garde.skin = (garde.skin + s + SKINS.length) % SKINS.length; sauve(); vitrine(true); });
for (const b of document.querySelectorAll('.son')) b.addEventListener('click', () => { garde.son = Sons.actif = !garde.son; sauve(); affNiveau(); });

function taille() { const l = innerWidth, h = innerHeight; rendu.setSize(l, h, false); camera.aspect = l / h; camera.fov = l < h ? 74 : 62; camera.updateProjectionMatrix(); }
addEventListener('resize', taille); taille();
let dernier = 0, lent = 0;
function image(t) {
  if (!S.manuel) requestAnimationFrame(image); const brut = (t - dernier) / 1000 || .016, dt = min(.05, brut); dernier = t;
  dessine(dt, t / 1000);
  // si l'appareil peine, on baisse la finesse puis les ombres
  if (S.etat === 'jeu' && brut < .5) { lent = max(0, lent + (brut > .027 ? 1 : -.6)); if (lent > 90) { lent = 0; if (qualite > 1) { qualite = max(1, qualite - .35); rendu.setPixelRatio(qualite); taille(); } else if (soleil.castShadow) soleil.castShadow = false; else if (qualite > .7) { qualite = .7; rendu.setPixelRatio(qualite); taille(); } } }
}
function dessine(dt, t) {
  const n = dt > .026 ? 2 : 1; for (let i = 0; i < n; i++) avance(dt / n);
  majParticules(S.etat === 'pause' ? 0 : dt); placeCamera(dt, t); if (S.etat === 'jeu') majHud(dt);
  ciel.position.copy(camera.position); nuages.rotation.y = t * .004; spores.position.set(camera.position.x, max(hauteur(camera.position.x, camera.position.z), camera.position.y - 9) + sin(t * .5), camera.position.z); spores.rotation.y = t * .03;
  if (Monde.id === 'ile') Monde.eau.position.y = .35 + sin(t * .8) * .08; if (S.zone && mur.visible) { mur.position.set(S.zone.x, 40, S.zone.z); mur.scale.set(max(.01, S.zone.r), 1, max(.01, S.zone.r)); mur.material.uniforms.t.value = t; }
  rendu.render(scene, camera);
}
entree.apercu = 0; changeCarte(garde.carte); vitrine(true); affNiveau(); $('jouer').disabled = false; $('jouer').textContent = 'Jouer'; requestAnimationFrame(image);
window.__jeu = { S, Monde, garde, entree, avance, dessine, nouvellePartie, construit, plan, camera, soleil, rendu, scene, vitrine, changeCarte, choisitCarte, SKINS };
}
