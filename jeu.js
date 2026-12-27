'use strict';
{
/* ================= réglages faciles à modifier ================= */
const NIVEAUX = {
  facile: { bots: 7, erreur: 3.4, degats: .3, reaction: 1.3, pause: 1.8, surJoueur: 1, repit: 32, aide: .30, planches: 20 },
  normal: { bots: 11, erreur: 2.3, degats: .36, reaction: .9, pause: 1.2, surJoueur: 2, repit: 24, aide: .20, planches: 14 },
  costaud: { bots: 15, erreur: 1.4, degats: .42, reaction: .6, pause: .9, surJoueur: 2, repit: 22, aide: .12, planches: 12 } };
const ARMES = {
  bulles: { nom: 'Lance-bulles', couleur: '#4fd8ff', cadence: .17, degats: 8, vitesse: 46, portee: 42, taille: .2, ecart: .012, pref: 14 },
  spores: { nom: 'Souffle-spores', couleur: '#c6f04a', cadence: .85, degats: 8, vitesse: 40, portee: 17, taille: .16, ecart: .075, plombs: 7, pref: 7 },
  tartes: { nom: 'Lance-tartes', couleur: '#ff8fc0', cadence: 1.15, degats: 38, vitesse: 27, portee: 45, taille: .42, ecart: .005, splash: 4.2, chute: 9, pref: 16 },
  arc: { nom: 'Arc arc-en-ciel', couleur: '#ffd23c', cadence: .95, degats: 34, vitesse: 85, portee: 75, taille: .2, ecart: 0, pref: 26 } };
const ZONES = [ // attente, durée du rétrécissement, nouveau rayon, dégâts par seconde
  [45, 30, 68, 2], [28, 25, 40, 3], [22, 20, 20, 5], [15, 18, 8, 7], [12, 15, 0, 9]];
const ENTRE_BOTS = .16, TREVE = 14; // dégâts entre adversaires, et secondes de calme au début pour tous
const GRAVITE = 25, SAUT = 10.5, REBOND = 21, VITESSE = 7.4, VITESSE_BOT = 5.9, PV_PLANCHE = 55, MAX_PLANCHES = 30;
const NOMS = ['Pistache', 'Biscuit', 'Noisette', 'Tornade', 'Caramel', 'Bouton', 'Pépin', 'Flocon', 'Réglisse', 'Cannelle', 'Zébulon', 'Plume', 'Mistral', 'Praline', 'Cactus', 'Moustache'];
const TENUES = ['#f0563f', '#17a7a0', '#ff9b2f', '#d9418c', '#6a57c9', '#3f86e8', '#54b948', '#a8693d'];
/* =============================================================== */

const $ = id => document.getElementById(id), { sin, cos, hypot, min, max, abs, PI } = Math, hasard = (a, b) => a + Math.random() * (b - a);
const garde = { niveau: 'facile', victoires: 0, parties: 0, son: true };
try { Object.assign(garde, JSON.parse(localStorage.getItem('champis') || '{}')); } catch (e) {}
if (!NIVEAUX[garde.niveau]) garde.niveau = 'facile';
const sauve = () => { try { localStorage.setItem('champis', JSON.stringify(garde)); } catch (e) {} };
Sons.actif = garde.son;

/* ---------- scène ---------- */
const rendu = new T.WebGLRenderer({ canvas: $('scene'), antialias: true, powerPreference: 'high-performance' });
let qualite = min(devicePixelRatio || 1, 1.75); rendu.setPixelRatio(qualite);
rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.fog = new T.Fog('#ffe3ae', 55, 210);
const camera = new T.PerspectiveCamera(62, 1, .1, 700);
scene.add(new T.HemisphereLight('#fff6dc', '#b9c49a', 1.8));
const soleil = new T.DirectionalLight('#fff0cf', 2.5); soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .06;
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
creeDecor(scene);
// îles lointaines
{ const l = fusion([pied(6, 34, '#f7e3b8'), ...chapeau(26, 15, 32, '#e98a5f', '#ffd9a6', '#ffeccb', 9, 20)]); for (const [a, d, e] of [[.6, 260, 1.1], [2.2, 300, 1.6], [3.7, 250, .9], [5.1, 310, 1.4]]) { const m = new T.Mesh(l, matDouble); m.position.set(sin(a) * d, -2, cos(a) * d); m.scale.setScalar(e); scene.add(m); } }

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
const geoArmes = {
  bulles: fusion([P(TUBE, '#1c9fd0', 0, 0, .25, .12, .8, .12, PI / 2), P(BOULE, '#a8f0ff', 0, .2, .02, .21), P(new T.TorusGeometry(.2, .05, 6, 14), '#ffe14d', 0, 0, .68), P(CUBE, '#ff8a3c', 0, -.18, .02, .1, .25, .14)]),
  spores: fusion([P(CONE, '#c6f04a', 0, 0, .5, .32, .55, .32, -PI / 2), P(TUBE, '#5a9e35', 0, 0, .1, .13, .6, .13, PI / 2), P(BOULE, '#d9418c', 0, .14, -.1, .2), P(CUBE, '#ffe9cc', 0, -.18, 0, .1, .25, .14)]),
  tartes: fusion([P(TUBE, '#ff8fc0', 0, .05, .2, .24, 1.1, .24, PI / 2), P(new T.TorusGeometry(.25, .06, 6, 14), '#fff3d6', 0, .05, .76), P(new T.TorusGeometry(.25, .06, 6, 14), '#fff3d6', 0, .05, -.35), P(CUBE, '#a8693d', 0, -.22, .1, .1, .28, .14)]),
  arc: fusion([['#f0563f', .62], ['#ffd23c', .54], ['#3f86e8', .46]].map(([c, r]) => P(new T.TorusGeometry(r, .05, 6, 16, PI), c, 0, 0, .05, 1, 1, 1, 0, PI / 2, PI / 2)).concat(P(TUBE, '#fff3d6', 0, 0, .3, .03, .9, .03, PI / 2), P(CONE, '#ffd23c', 0, 0, .8, .09, .2, .09, PI / 2)))
};
const geoCorps = {}, geoPied = fusion([P(BOULE, '#7a4a2c', 0, .13, .06, .17, .14, .25)]), geoMain = fusion([P(PETITE, '#ffe0bd', 0, 0, 0, .13)]);
const geoParachute = fusion([P(TUBE, '#fff6dd', 0, 2.1, 0, .025, 1.7, .025), ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, t = Math.sqrt(i / 26) * 1.25; return P(PETITE, i % 3 ? '#ffffff' : '#ffe9a8', sin(a) * sin(t) * 1.7, 2.35 + cos(t) * 1.1, cos(a) * sin(t) * 1.7, .24); })]);
const geoBulle = new T.SphereGeometry(1.25, 20, 14), matBulle = new T.MeshBasicMaterial({ color: '#bff6ff', transparent: true, opacity: .35, depthWrite: false });
function corps(c) {
  return geoCorps[c] || (geoCorps[c] = fusion([
    P(BOULE, c, 0, .58, 0, .42, .44, .36), P(new T.TorusGeometry(.37, .055, 6, 18), '#fff3d6', 0, .5, 0, 1, .87, 1, PI / 2),
    P(BOULE, c, 0, 1.3, -.05, .54, .52, .5), P(BOULE, '#ffe0bd', 0, 1.26, .1, .44, .41, .41),
    ...[-1, 1].flatMap(s => [P(PETITE, '#2a1c1a', s * .17, 1.31, .475, .075, .115, .05), P(PETITE, '#ffffff', s * .17 + .025, 1.36, .52, .028), P(PETITE, '#ff9d8a', s * .29, 1.17, .42, .075, .045, .04),
      P(PETITE, '#8ed957', s * .2, 2.02, -.05, .23, .06, .12, 0, 0, s * .45)]),
    P(PETITE, '#a3402f', 0, 1.12, .5, .07, .035, .03), P(TUBE, '#54b948', 0, 1.88, -.05, .035, .3, .035),
    P(BOULE, '#a8693d', 0, .68, -.4, .27, .32, .2), P(CUBE, '#ffd23c', 0, .72, -.6, .16, .1, .06)]));
}
function creePerso(nom, couleur, humain) {
  const g = new T.Group(), modele = new T.Group(); g.add(modele);
  const m = (geo, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, matCouleurs); o.position.set(x, y, z); o.castShadow = true; modele.add(o); return o; };
  m(corps(couleur)); const pg = m(geoPied, .19, 0, 0), pd = m(geoPied, -.19, 0, 0), arme = m(geoArmes.bulles, -.42, .78, .3); m(geoMain, -.42, .7, .34); m(geoMain, .44, .66, .12);
  const para = m(geoParachute); scene.add(g);
  return { nom, couleur, humain, g, modele, pg, pd, arme, para, x: 0, y: 0, z: 0, vy: 0, a: 0, pitch: 0, mx: 0, mz: 0, sol: false, support: null, plane: true, pv: 100, bouclier: 0, vivant: true, armes: ['bulles'], choix: 'bulles', recharge: 0, planches: 10, score: 0, coffres: 0, pas: 0, rebond: 0, fin: 0,
    ia: { t: Math.random(), cible: null, vu: 0, but: null, cote: 1, rafale: 1, coince: 0, ox: 0, oz: 0, monte: 0, devie: 0 } };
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
  if (r.y - hauteur(r.x, r.z) > 28 || hypot(r.x, r.z) > RAYON_ILE + 2) return null;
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
  const h = r.y - hauteur(r.x, r.z) + (r.type === 'rampe' ? MONTEE / 2 : 0) - .2; if (h > .6) { const t = new T.Mesh(geoTige, matCouleurs); t.scale.set(1, h, 1); t.position.y = -h + (r.type === 'rampe' ? MONTEE / 2 : 0) - .2; t.castShadow = true; r.g.add(t); }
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
  const n = S.niveau.bots + 1, debut = Math.random() * 6.283, noms = NOMS.slice().sort(() => Math.random() - .5);
  for (let i = 0; i < n; i++) {
    const p = creePerso(i ? noms[i - 1] : 'Toi', i ? TENUES[1 + (i % 7)] : TENUES[0], !i), a = debut + i / n * 6.283, r = i ? hasard(30, 88) : 82;
    p.x = sin(a) * r; p.z = cos(a) * r; p.y = i ? hasard(30, 55) : 48; p.a = a + PI; if (!i) { p.planches = S.niveau.planches; p.pitch = -.35; } S.persos.push(p);
  }
  S.moi = S.persos[0];
  for (const c of Monde.coffresFixes) creeCoffre(c.x, hauteur(c.x, c.z) + (c.maison ? .1 : 0), c.z, c.a, false, c.maison);
  S.zone = { x: 0, z: 0, r: 112, phase: 0, attente: true, t: ZONES[0][0] }; prochaineZone();
  entree.joy = null; entree.tir = entree.saut = false; aides = 0;
  $('journal').textContent = ''; $('annonce').classList.remove('la'); $('message').classList.remove('la'); $('menu').hidden = $('fin').hidden = $('pause').hidden = true; $('hud').hidden = false; mur.visible = true;
  armesHud(); garde.parties++; sauve();
}
function prochaineZone() {
  const z = S.zone, r = ZONES[z.phase][2], a = Math.random() * 6.283, d = Math.random() * max(0, min(z.r - r, 45)) * .8;
  z.nx = z.x + sin(a) * d; z.nz = z.z + cos(a) * d; const k = hypot(z.nx, z.nz); if (k > 70) { z.nx *= 70 / k; z.nz *= 70 / k; }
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
const horsZone = p => hypot(p.x - S.zone.x, p.z - S.zone.z) > S.zone.r;

/* ---------- mouvement ---------- */
function bouge(p, dt) {
  let v = p.humain && !p.auto ? VITESSE : VITESSE_BOT; if (p.plane) v = 12;
  p.x += p.mx * v * dt; p.z += p.mz * v * dt; pousseHorsMurs(p, .42);
  const avant = p.sol; p.vy -= GRAVITE * dt;
  if (p.plane) p.vy = max(p.vy, p.y - hauteur(p.x, p.z) > 14 ? -8.5 : -5.5);
  p.y += p.vy * dt; const s = appui(p.x, p.y + (p.vy < 0 ? -p.vy * dt : 0), p.z);
  p.sol = false;
  if (p.y <= s.y || (avant && p.vy <= 0 && p.y - s.y < .55)) { if (p.plane) { p.plane = false; eclat(p.x, s.y + .2, p.z, '#fff3d6', 8, 3); } p.y = s.y; p.vy = 0; p.sol = true; p.support = s.objet; if (s.objet && s.objet.type) { p.derniere = s.objet; p.tDerniere = S.temps; } } else p.support = null;
  p.rebond -= dt;
  if (p.rebond <= 0) for (const b of Monde.rebonds) if (abs(b.x - p.x) < 1.9 && abs(b.z - p.z) < 1.9 && hypot(b.x - p.x, b.z - p.z) < 1.8 && p.y < b.y + 1.4 && p.y > b.y - 1) {
    p.vy = REBOND; p.sol = false; p.support = null; p.rebond = .5; p.plane = false; b.anim = 1; p.y = max(p.y, b.y + 1.3); Sons.joue('boing', attenue(p)); eclat(b.x, b.y + 1.3, b.z, ['#ffe14d', '#ff7a4d'], 8, 4);
  }
  if (p.y < .15) p.y = .15;
}
function saute(p) { if (p.sol) { p.vy = SAUT; p.sol = false; p.support = null; if (p.humain) Sons.joue('saut'); } }

/* ---------- tirs ---------- */
const matTirs = {}, geoTarte = fusion([P(TUBE, '#e0a05c', 0, 0, 0, 1, .4, 1), P(PETITE, '#fff3d6', 0, .25, 0, .8, .4, .8), P(PETITE, '#f0563f', 0, .65, 0, .25)]);
function tire(p, dx, dy, dz) { // direction unitaire
  const w = ARMES[p.choix]; if (p.recharge > 0 || p.plane) return; p.recharge = w.cadence;
  const ox = p.x + sin(p.a) * .7 - cos(p.a) * .4, oz = p.z + cos(p.a) * .7 + sin(p.a) * .4, oy = p.y + .95;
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
  if (v.pv <= 0) elimine(v, par);
}
function elimine(v, par) {
  v.vivant = false; v.pv = 0; v.fin = 2.2; v.bulle = new T.Mesh(geoBulle, matBulle); scene.add(v.bulle); v.para.visible = false; v.arme.visible = false;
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
      let best = null, bd = 55; if (z.phase < 3) for (const c of S.coffres) { const d = hypot(c.x - b.x, c.z - b.z) + abs(c.y - b.y) * 3; if (!c.ouvert && d < bd && !loin(c.x, c.z)) { bd = d; best = c; } }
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
  let dx = gx - b.x, dz = gz - b.z, d = hypot(dx, dz) || 1; dx /= d; dz /= d; if (d < 1.2) dx = dz = 0;
  const c = I.cible;
  if (c) {
    I.vu += dt; const ex = c.x - b.x, ez = c.z - b.z, e = hypot(ex, ez) || 1, w = ARMES[b.choix];
    b.a += ecart(Math.atan2(ex, ez), b.a) * min(1, dt * 7);
    if (!urgent && !ici) { const k = e > w.pref * 1.2 ? 1 : e < w.pref * .55 ? -.8 : 0; dx = ex / e * k + ez / e * I.cote * .75; dz = ez / e * k - ex / e * I.cote * .75; const n = max(1, hypot(dx, dz)); dx /= n; dz /= n; }
    I.rafale -= dt; if (I.rafale < -S.niveau.pause) I.rafale = hasard(.7, 1.4);
    if (I.vu > S.niveau.reaction && I.rafale > 0 && e < w.portee) {
      const t = e / w.vitesse, er = S.niveau.erreur * (.35 + e / 26), bx = ex + c.mx * 5 * t + hasard(-er, er) * .5, bz = ez + c.mz * 5 * t + hasard(-er, er) * .5, by = c.y - b.y + hasard(-er, er) * .22 + (w.chute ? .5 * w.chute * t * t : 0), n = hypot(bx, by, bz); tire(b, bx / n, by / n, bz / n);
    }
    if (Math.random() < dt * .35) saute(b);
  } else if (dx || dz) b.a += ecart(Math.atan2(dx, dz), b.a) * min(1, dt * 8);
  if (I.monte > 0) { dx = sin(I.angleMonte); dz = cos(I.angleMonte); } else if (I.devie > 0) { dx = sin(I.angle); dz = cos(I.angle); }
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
      const d0 = hypot(e.x - p.x, e.z - p.z), t = d0 / w.vitesse; const ve = e.plane ? 12 : VITESSE_BOT; dx = e.x + e.mx * ve * t * .8 - p.x + cos(p.a) * .4; dz = e.z + e.mz * ve * t * .8 - p.z - sin(p.a) * .4; dy = e.y + .1 - p.y + (w.chute ? .5 * w.chute * t * t : 0);
      p.pitch += (Math.atan2(e.y - p.y, d0) - .04 - p.pitch) * min(1, dt * 2);
    } else { // sinon, vers le centre de l'écran
      camera.getWorldDirection(v1); let d = 5; for (; d < 60; d += 1) if (solide(camera.position.x + v1.x * d, camera.position.y + v1.y * d, camera.position.z + v1.z * d)) break; d = max(d, 12);
      dx = camera.position.x + v1.x * d - p.x + cos(p.a) * .4; dy = camera.position.y + v1.y * d - p.y - .95; dz = camera.position.z + v1.z * d - p.z - sin(p.a) * .4;
    }
    const l = hypot(dx, dy, dz) || 1; tire(p, dx / l, dy / l, dz / l);
  }
  const r = p.plane ? null : plan(p, p.a); fantome.visible = !!r && p.planches > 0 && entree.apercu > 0; entree.apercu -= dt;
  if (r) { fantome.geometry = r.type === 'rampe' ? geoRampe : geoPlat; fantome.position.set(r.x, r.y + .02, r.z); fantome.rotation.y = r.a; }
  if (S.tIcone !== (r ? r.type : '')) { S.tIcone = r ? r.type : ''; $('b-construit').dataset.type = r ? r.type : 'rampe'; $('b-construit').classList.toggle('non', !r); }
}
let aides = 0; const AIDES = [[.8, 'Pouce gauche : avancer. Glisse à droite : regarder.'], [9, 'Fouille les maisons champignons !'], [18, 'Bouton marron : tu construis pour monter.'], [27, 'Saute sur les champignons jaunes : boing !']];

/* ---------- boucle ---------- */
function anime(p, dt) {
  const va = hypot(p.mx, p.mz); p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.a; p.recharge -= dt; p.pas += dt * va * 13;
  if (!p.vivant) { // on s'envole dans une bulle
    p.fin -= dt; const k = 2.2 - p.fin; p.y += dt * 4; p.modele.rotation.y += dt * 3; p.bulle.position.set(p.x, p.y + .95, p.z); if (p.fin <= 0 && p.g.visible) { p.g.visible = p.bulle.visible = false; eclat(p.x, p.y + 1, p.z, '#bff6ff', 12, 4); } p.modele.scale.setScalar(max(.5, 1 - k * .2)); return;
  }
  const s = sin(p.pas) * min(1, va), sol = p.sol ? 1 : .4; p.pg.position.set(.19, max(0, s) * .22, s * .32 * sol); p.pd.position.set(-.19, max(0, -s) * .22, -s * .32 * sol);
  p.modele.position.y = p.sol ? abs(sin(p.pas)) * .07 * va : 0; p.modele.rotation.x = va * .08; p.para.visible = p.plane;
  p.flash = max(0, (p.flash || 0) - dt); p.recul = max(0, (p.recul || 0) - dt); const e = 1 + p.flash * 1.2; p.modele.scale.set(e, 1 / e, e); p.arme.position.z = .3 - p.recul * 1.6;
  if (p.arme.geometry !== geoArmes[p.choix]) p.arme.geometry = geoArmes[p.choix];
}
function avance(dt) {
  if (S.etat !== 'jeu') return; S.temps += dt; majZone(dt);
  for (const p of S.persos) {
    if (p.vivant) {
      if (p.humain && !p.auto) joue(p, dt); else if (!S.finie || !p.humain) pense(p, dt);
      bouge(p, dt); if (horsZone(p) && !S.finie) { p.brume = (p.brume || 0) + dt; if (p.brume > .5) { p.brume -= .5; blesse(p, ZONES[min(S.zone.phase, 4)][3] * .5, null); } }
    } anime(p, dt);
  }
  majTirs(dt); majCoffres(dt); for (const c of Monde.constructions) { c.t += dt; const e = min(1, .6 + c.t * 3); c.g.scale.set(e, 1, e); }
  Monde.rebonds.forEach((b, i) => { b.anim = max(0, b.anim - dt * 1.8); const k = sin(b.anim * 18) * b.anim * .35; Monde.maillesRebond[i].scale.set(1 + k, 1 - k, 1 + k); });
  if (aides < AIDES.length && S.temps > AIDES[aides][0]) { if (garde.parties < 6 && S.moi.vivant) message(AIDES[aides][1], 5); aides++; }
  if (S.finie) { if (S.place === 1 && Math.random() < dt * 9) eclat(S.moi.x + hasard(-5, 5), S.moi.y + 5, S.moi.z + hasard(-5, 5), ['#f0563f', '#ffd23c', '#17a7a0', '#d9418c'], 14, 5, .16, 1.4); S.finie -= dt; if (S.finie <= 0) { S.finie = -1; ecranFin(); } }
}
let cacheeAvant = null;
function placeCamera(dt, t) {
  const p = S.moi;
  if (S.etat === 'menu' || !p) { const a = t * .05 + 2.2; camera.position.set(sin(a) * 50, 17, cos(a) * 50); camera.lookAt(0, 13, 0); centreOmbre(sin(a) * 16, 5, cos(a) * 16); return; }
  const dans = maisonIci(p.x, p.z, MUR + .4), maison = dans && p.y < dans.y + HAUT_MUR ? dans : null;
  if (maison !== cacheeAvant) { for (const m of [cacheeAvant, maison]) if (m) { const c = m === maison; m.toit.visible = !c; m.matMur.opacity = c ? .3 : 1; m.matMur.depthWrite = !c; } cacheeAvant = maison; }
  const [dx, dy, dz] = direction(p.a, p.pitch), dist = p.plane ? 9.5 : 6.2, ox = p.x - cos(p.a) * .9, oy = p.y + 1.95, oz = p.z + sin(p.a) * .9; let k = 0;
  for (let i = 1; i <= 16; i++) { const d = dist * i / 16; if (solide(ox - dx * d, oy - dy * d + .25, oz - dz * d, maison)) break; k = d; } k = max(k - .25, .6);
  S.cam = k < (S.cam || dist) ? k : S.cam + (k - S.cam) * min(1, dt * 5);
  camera.position.set(ox - dx * S.cam, max(oy - dy * S.cam + .3, hauteur(ox - dx * S.cam, oz - dz * S.cam) + .3), oz - dz * S.cam); camera.lookAt(ox + dx * 30, oy + dy * 30 + .3, oz + dz * 30); p.modele.visible = S.cam > 1.4; centreOmbre(p.x + dx * 12, p.y, p.z + dz * 12);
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
const carte = $('carte'), cx = carte.getContext('2d'), fond = document.createElement('canvas'); fond.width = fond.height = carte.width; const CW = carte.width, ech = CW / 236, sx = x => CW / 2 - x * ech, sy = z => CW / 2 - z * ech;
{ const c = fond.getContext('2d'); c.fillStyle = '#35bfc0'; c.fillRect(0, 0, CW, CW); for (let j = 0; j < CW; j += 3) for (let i = 0; i < CW; i += 3) { const h = hauteur((CW / 2 - i) / ech, (CW / 2 - j) / ech); if (h > .4) { c.fillStyle = h < 1.3 ? '#ffdf9a' : h < 5 ? '#6cc45c' : '#46a765'; c.fillRect(i, j, 3, 3); } }
  for (const g of Monde.geants) { c.fillStyle = COULEURS[g.v][0]; c.globalAlpha = .55; c.beginPath(); c.arc(sx(g.x), sy(g.z), g.R * ech * .8, 0, 7); c.fill(); } }
function dessineCarte() {
  const z = S.zone, p = S.moi; cx.globalAlpha = 1; cx.drawImage(fond, 0, 0);
  for (const m of Monde.maisons) { const plein = S.coffres.some(c => c.maison === m && !c.ouvert); cx.fillStyle = plein ? '#ffe14d' : '#fff8'; cx.strokeStyle = '#6b3a1e'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx(m.x), sy(m.z), 8, PI, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillRect(sx(m.x) - 4, sy(m.z), 8, 6); }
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
  $('pv').style.width = p.pv + '%'; $('bouclier').style.width = p.bouclier + '%'; $('t-pv').textContent = Math.ceil(p.pv); $('t-planches').textContent = p.planches; $('reste').textContent = S.persos.filter(o => o.vivant).length; $('score').textContent = p.score;
  const z = S.zone, s = max(0, Math.ceil(z.t)), h = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; $('chrono').textContent = z.phase >= ZONES.length ? 'Dernier duel !' : horsZone(p) ? 'Rejoins le cercle !' : (z.attente ? 'Zone calme ' : 'Elle rétrécit ') + h; $('chrono').classList.toggle('alerte', horsZone(p) || !z.attente);
  dessineCarte();
}
function ecranFin() {
  const p = S.moi, g = S.place === 1; S.etat = 'fin'; $('hud').hidden = true; $('fin').hidden = false; $('fin').classList.toggle('gagne', g); $('f-titre').textContent = g ? 'Victoire !' : S.place === 2 ? 'Presque !' : 'Bien joué !';
  $('f-place').textContent = g ? 'Tu es le dernier champi debout.' : `Tu finis ${S.place}e sur ${S.persos.length}.`; $('f-score').textContent = p.score; $('f-coffres').textContent = p.coffres; $('f-victoires').textContent = garde.victoires; lacheTout(); if (document.pointerLockElement) document.exitPointerLock();
}
function pause(oui) { if (oui && S.etat === 'jeu') { S.etat = 'pause'; $('pause').hidden = false; lacheTout(); if (document.pointerLockElement) document.exitPointerLock(); } else if (!oui && S.etat === 'pause') { S.etat = 'jeu'; $('pause').hidden = true; } }
function menu() { nettoie(); S.moi = null; if (cacheeAvant) { cacheeAvant.toit.visible = true; cacheeAvant.matMur.opacity = 1; cacheeAvant.matMur.depthWrite = true; cacheeAvant = null; } S.etat = 'menu'; mur.visible = fantome.visible = false; $('hud').hidden = $('fin').hidden = $('pause').hidden = true; $('menu').hidden = false; affNiveau(); }
function affNiveau() { for (const b of document.querySelectorAll('[data-niveau]')) b.setAttribute('aria-pressed', b.dataset.niveau === garde.niveau); $('m-victoires').textContent = garde.victoires ? `${garde.victoires} victoire${garde.victoires > 1 ? 's' : ''}` : ''; for (const b of document.querySelectorAll('.son')) b.textContent = garde.son ? 'Son : oui' : 'Son : non'; }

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
  ciel.position.copy(camera.position); nuages.rotation.y = t * .004; spores.position.set(camera.position.x, hauteur(camera.position.x, camera.position.z) + sin(t * .5), camera.position.z); spores.rotation.y = t * .03;
  Monde.eau.position.y = .35 + sin(t * .8) * .08; if (S.zone && mur.visible) { mur.position.set(S.zone.x, 40, S.zone.z); mur.scale.set(max(.01, S.zone.r), 1, max(.01, S.zone.r)); mur.material.uniforms.t.value = t; }
  rendu.render(scene, camera);
}
entree.apercu = 0; affNiveau(); $('jouer').disabled = false; $('jouer').textContent = 'Jouer'; requestAnimationFrame(image);
window.__jeu = { S, Monde, garde, entree, avance, dessine, nouvellePartie, construit, plan, camera, soleil, rendu };
}
