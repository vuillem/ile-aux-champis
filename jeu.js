'use strict';
{
/* ================= réglages faciles à modifier ================= */
// traque : combien d'adversaires cherchent un joueur en permanence ; boutique : combien commencent avec une arme de la boutique
// treve : secondes de calme au début pour tous ; repit : secondes avant que les adversaires visent un joueur ; vitesse : leur allure ; protege : chance que chacun commence avec une protection
// coffres : secondes avant que les adversaires les ouvrent, distance laissée libre autour du joueur, nombre maximum par adversaire
// sape : envie de casser les constructions ; campe : secondes avant qu'un tireur de loin immobile soit pris en chasse (une fois et demie plus pour un joueur qui tourne dans un petit espace, quelle que soit son arme) ; chasseurs : combien viennent le déloger ; assaut : envie de bâtir une passerelle jusqu'à celui qui campe en hauteur
const NIVEAUX = {
  facile: { bots: 7, erreur: 2.5, degats: .38, reaction: .95, pause: 1.35, surJoueur: 2, repit: 22, aide: .27, planches: 20, course: .87, treve: 12, vitesse: 1.03, protege: .2, sape: .5, campe: 13, chasseurs: 2, assaut: .08, coffres: { attente: 24, garde: 27, max: 3 } },
  normal: { bots: 11, ciel: 9, erreur: 1.75, degats: .43, reaction: .65, pause: .95, surJoueur: 2, repit: 15, aide: .15, planches: 14, course: .98, treve: 9, vitesse: 1.09, protege: .5, sape: .85, campe: 7, chasseurs: 4, assaut: .2, coffres: { attente: 12, garde: 17, max: 5 } },
  costaud: { bots: 15, ciel: 10, erreur: .95, degats: .53, reaction: .32, pause: .65, surJoueur: 3, repit: 8, aide: .09, planches: 12, course: 1.03, treve: 5, vitesse: 1.16, protege: .7, traque: 2, boutique: 2, sape: 1, campe: 5, chasseurs: 5, assaut: .3, coffres: { attente: 5, garde: 12, max: 6 } } };
// cadence : temps de rechargement, en secondes entre deux tirs.
// allure : vitesse de déplacement avec l'arme en main (1 par défaut). Grosse et puissante, elle ralentit ; légère, elle accélère.
const ARMES = {
  bulles: { main1: true, nom: 'Lance-bulles', couleur: '#4fd8ff', cadence: .17, degats: 8, vitesse: 46, portee: 22, taille: .2, ecart: .012, pref: 11 },
  spores: { nom: 'Souffle-spores', couleur: '#c6f04a', allure: 0.96, cadence: 1.05, degats: 9, vitesse: 40, portee: 12, taille: .16, ecart: .075, plombs: 7, pref: 6 },
  tartes: { nom: 'Lance-tartes', couleur: '#ff8fc0', allure: 0.82, cadence: 1.8, degats: 55, vitesse: 27, portee: 42, taille: .42, ecart: .005, splash: 4.2, chute: 9, pref: 16 },
  arc: { nom: 'Arc arc-en-ciel', couleur: '#ffd23c', cadence: 1.35, degats: 46, vitesse: 85, portee: 85, taille: .2, ecart: 0, pref: 28 },
  confettis: { nom: 'Mitraille-confettis', couleur: '#ff6fae', cadence: .07, degats: 4.2, vitesse: 44, portee: 18, taille: .13, ecart: .045, pref: 9 },
  ventouses: { main1: true, nom: 'Pistolet à ventouses', couleur: '#ff7a2f', allure: 1.06, cadence: .4, degats: 17, vitesse: 58, portee: 29, taille: .16, ecart: .006, pref: 15 },
  glace: { nom: 'Souffle-glace', couleur: '#bfeaff', allure: 0.96, cadence: .24, degats: 7.5, vitesse: 38, portee: 16, taille: .22, ecart: .02, gele: 1.6, pref: 9 }, // ralentit
  ballons: { nom: 'Lance-ballons', couleur: '#54d06a', allure: 0.85, cadence: 1.45, degats: 44, vitesse: 23, portee: 60, taille: .34, ecart: .01, splash: 4.5, chute: 17, meche: 1.7, pref: 16 }, // rebondit puis éclate
  ressort: { main1: true, nom: 'Gant à ressort', couleur: '#e0452f', allure: 1.05, cadence: .6, degats: 20, vitesse: 42, portee: 5.5, taille: .36, ecart: 0, pousse: 17, pref: 3.5 }, // repousse
  abeilles: { nom: 'Ruche à abeilles', couleur: '#ffd23c', allure: 0.95, cadence: 1.6, degats: 17, vitesse: 16, portee: 34, taille: .17, ecart: .2, plombs: 3, guide: 3, pref: 18 }, // suit sa cible
  // seulement à la boutique (exclu) : jamais dans un coffre. Elles tombent au sol avec leur porteur ; les ramasser ne les débloque pas à la boutique
  vent: { nom: 'Canon à vent', couleur: '#8fe3c8', exclu: true, allure: 0.93, cadence: 1.2, degats: 14, vitesse: 34, portee: 12, taille: .55, ecart: 0, pousse: 25, pref: 6 }, // fait décoller celui qu'il touche
  etoiles: { main1: true, nom: 'Sceptre à étoiles', couleur: '#ffe14d', exclu: true, cadence: .85, degats: 10, vitesse: 34, portee: 30, taille: .24, ecart: .1, plombs: 5, guide: 1.6, pref: 15 }, // gerbe qui se resserre sur la cible
  lunette: { nom: 'Lance-bouchon à lunette', couleur: '#8a6ad8', exclu: true, allure: 0.8, cadence: 2.2, degats: 70, vitesse: 150, portee: 150, taille: .15, ecart: 0, zoom: 17, pref: 36 }, // zoom : champ de vision en degrés, doigt maintenu
  // corps : arme de corps à corps, la seule qui serve en nageant ; arc : largeur du coup, en radians de chaque côté
  epee: { main1: true, nom: 'Épée de bois', couleur: '#e8b45a', exclu: true, corps: true, arc: 1.15, allure: 1.08, cadence: .3, degats: 48, vitesse: 40, portee: 2.7, taille: .2, ecart: 0, pousse: 5, pref: 1.7 },
  maillet: { nom: 'Maillet géant', couleur: '#e0452f', exclu: true, corps: true, arc: .95, allure: .86, cadence: .5, degats: 92, vitesse: 40, portee: 3.2, taille: .2, ecart: 0, pousse: 19, pref: 2 },
  fusee: { nom: 'Lance-fusées à lunette', couleur: '#ff5a3c', exclu: true, allure: .76, cadence: 2.9, degats: 66, vitesse: 62, portee: 130, taille: .2, ecart: 0, splash: 5, zoom: 22, pref: 30 },
  mines: { main1: true, nom: 'Mines-champis', couleur: '#d94a3a', exclu: true, mine: true, cadence: .9, degats: 78, vitesse: 1, portee: 0, taille: .2, ecart: 0, splash: 3.4, pref: 99 }, // MINES par partie ; elles n'éliminent jamais
  gaz: { nom: 'Lance-gaz', couleur: '#9fd63a', exclu: true, allure: .9, cadence: .09, degats: 1.5, vitesse: 17, portee: 9, taille: .3, ecart: .13, poison: 5, pref: 5 }, // poison : secondes d'effet, voir POISON
  mitrailleuse: { nom: 'Mitrailleuse lourde', couleur: '#ff9b2f', exclu: true, fixe: true, allure: .7, cadence: .1, degats: 10, vitesse: 120, portee: 100, taille: .13, ecart: .011, zoom: 30, pref: 32 } }; // fixe : ne tire qu'à l'arrêt, une fois posée
for (const a in ARMES) TENUES_ARMES[a].main1 = !!ARMES[a].main1; // main1 : se tient d'une main, donc va avec le bouclier
const ARME_MINE = 1.1, ARME_MINE_SOI = 2.5; // secondes avant qu'une mine posée réagisse aux autres, puis à celui qui l'a posée
const FROLE_MINE = 2.3; // une mine posée explose quand quelqu'un passe à moins de cette distance, en mètres
const MINES = 5, MINES_COFFRE = 2, CHANCE_MINES = .2, POISON = 8, ECU_PARE = .6; // mines au départ pour qui les a achetées, mines trouvées dans un coffre, chance d'en trouver, dégâts du gaz par seconde, part des coups de face arrêtée par le bouclier
const FIN_COURSE = 80; // secondes laissées aux autres après la première arrivée
const ALLURE_COURSE = .3; // dans la course, l'effet est réduit : l'arme ne doit pas décider du gagnant
const allure = p => { const a = (ARMES[p.choix].allure || 1) * (p.protec ? PROTECTIONS[p.protec].allure : 1); return S.course ? max(.97, 1 + (a - 1) * ALLURE_COURSE) : a; }, poids = a => { const v = ARMES[a].allure || 1; return v > 1 ? 'légère' : v <= .87 ? 'très lourde' : v < 1 ? 'lourde' : ''; }, avecPoids = a => ARMES[a].nom + (poids(a) ? ` (${poids(a)})` : ''), rythme = a => { const c = ARMES[a].cadence; return c <= .2 ? 'recharge éclair' : c <= .6 ? 'recharge rapide' : c < 1.3 ? 'recharge moyenne' : 'recharge lente'; }, distance = a => { const w = ARMES[a], d = w.portee; return w.mine ? `${MINES} par partie` : w.corps ? 'corps à corps' : d <= 12 ? 'très courte portée' : d <= 22 ? 'courte portée' : d <= 42 ? 'portée moyenne' : 'longue portée'; };
const PRIX_ARMES = { ventouses: 80, confettis: 120, spores: 120, glace: 150, ressort: 150, arc: 200, tartes: 200, ballons: 250, abeilles: 300, vent: 350, etoiles: 400, lunette: 500, epee: 300, maillet: 450, fusee: 700, mines: 350, gaz: 450, mitrailleuse: 800 }, MAX_ARMES = 4;
// Caractères des adversaires. tour : envie de bâtir ; etages : hauteur visée ; fuite : vie sous laquelle il se met à l'abri.
// prudence : envie de tirer depuis une cachette ; evite : chance de contourner un adversaire au lieu de l'affronter ; bord : chance de se placer en limite de zone.
const CARACTERES = {
  debutant: { nom: 'débutant', erreur: 1.6, reaction: 1.6, pause: 1.4, tour: 0, abri: 0, fuite: 20, pref: 1, prudence: .2, evite: .3, bord: .35, sape: .4, planches: 6 },
  fonceur: { nom: 'fonceur', erreur: 1.05, reaction: .8, pause: .6, tour: 0, abri: 0, fuite: 0, pref: .5, prudence: .08, evite: 0, bord: .15, sape: .9, planches: 14, arme: ['spores', 'ressort', 'confettis'] },
  batisseur: { nom: 'bâtisseur', erreur: 1, reaction: 1, pause: 1, tour: .3, etages: [2, 5], abri: .25, fuite: 35, pref: 1.2, prudence: .5, evite: .3, bord: .4, sape: .5, planches: 24 },
  tireur: { nom: 'tireur de loin', erreur: .65, reaction: 1.1, pause: 1.1, tour: .16, etages: [2, 3], abri: .1, fuite: 40, pref: 1.7, prudence: .65, evite: .25, bord: .75, sape: .6, planches: 16, arme: ['arc', 'ventouses'] },
  stratege: { nom: 'stratège', erreur: .75, reaction: .75, pause: .8, tour: .12, etages: [1, 3], abri: .5, fuite: 55, pref: 1, prudence: .85, evite: .4, bord: .55, sape: .9, planches: 22, anticipe: true } };
const MELANGE = { facile: ['debutant', 'batisseur', 'debutant', 'fonceur', 'debutant', 'tireur', 'batisseur'], normal: ['batisseur', 'debutant', 'fonceur', 'stratege', 'tireur', 'debutant', 'batisseur', 'fonceur', 'debutant', 'stratege', 'tireur'], costaud: ['stratege', 'batisseur', 'tireur', 'fonceur', 'stratege', 'batisseur', 'debutant', 'fonceur', 'tireur', 'stratege', 'batisseur', 'fonceur', 'stratege', 'debutant', 'tireur'] };
const ZONES = [ // attente, durée du rétrécissement, nouveau rayon, dégâts par seconde
  [50, 32, 68, 2], [28, 25, 40, 3], [22, 20, 20, 5], [15, 18, 8, 7], [12, 15, 0, 9]];
// Le bateau : secondes avant l'iceberg, durée du naufrage, accélération par mât abattu, glissade sur le pont, secondes de répit avant de sombrer pour de bon, secondes entre l'iceberg et les premières explosions (sur la plateforme arrière), part du naufrage à partir de laquelle elles gagnent le reste du bateau, force des projections (on peut passer par-dessus bord), dégâts du feu par seconde
const HEURE_CHOC = 34, DUREE_NAUFRAGE = 150, MAT_AVANCE = .06, MAT_VITESSE = .3, GLISSE = 6.5, VITESSE_ECHELLE = 4.2, STABLE = 75, HEURE_BOUM = 18, BOUM_PARTOUT = .5, PROJETTE = 1.3, BRULURE = { facile: 5, normal: 7, costaud: 9 }, SOUFFLE_BOUM = { facile: 28, normal: 36, costaud: 44 };
// Les îles du ciel : secondes entre deux rafales, secondes d'annonce, durée, force (mètres par seconde), et part de la poussée à laquelle les adversaires résistent
const VENT = { entre: [15, 30], annonce: 1.8, duree: 2.2, force: 3.2, tir: { tartes: 11, ballons: 9, fusee: 20 }, tient: { facile: .75, normal: .9, costaud: 1 } };
const TAILLE_ZONE = { ile: 142, maison: 134, ciel: 122 }; // rayon du premier cercle ; les trois suivants grandissent dans la même proportion
const ENTRE_BOTS = .16, PETIT_ESPACE = 9; // dégâts entre adversaires, et rayon en mètres dans lequel tourne un campeur
// Protections : une seule à la fois ; pare : part des dégâts des tirs et des explosions évitée ; allure : vitesse. Au hasard dans les coffres, ou à la boutique pour commencer avec.
const PROTECTIONS = [null, { nom: 'Épaulettes', pare: .12, allure: 1, prix: 150 }, { nom: 'Gilet matelassé', pare: .2, allure: 1, prix: 300 }, { nom: 'Carapace', pare: .3, allure: .95, prix: 450 }, { nom: 'Jambières', pare: .16, allure: 1, prix: 200 }, { nom: 'Armure de chevalier', pare: .4, allure: .9, prix: 650 }, { nom: 'Bouclier de bois', ecu: true, prix: 350 }], PROTEC_COFFRE = .55, ECU_COFFRE = .14, ECU = 6; // toujours ajouter à la fin ; le bouclier s'ajoute à l'armure, mais ne sert qu'avec une arme à une main
const tireProtec = () => { const h = Math.random(); return h < .26 ? 1 : h < .5 ? 4 : h < .75 ? 2 : h < .92 ? 3 : 5; }, pare = n => n ? PROTECTIONS[n].pare : 0;
const BOUSCULADE = 1.35, BULLE_DRAPEAU = 1.5; // force du contact entre personnages ; dans la course, secondes passées dans une bulle au drapeau après avoir été assommé (joueurs et adversaires)
const GRAVITE = 25, SAUT = 10.5, REBOND = 21, VITESSE = 7.4, VITESSE_BOT = 5.9, VITESSE_COURSE = 7.2, PV_PLANCHE = 55, PV_POTEAU = 40, MAX_PLANCHES = 30;
const NOMS = ['Pistache', 'Biscuit', 'Noisette', 'Tornade', 'Caramel', 'Bouton', 'Pépin', 'Flocon', 'Réglisse', 'Cannelle', 'Zébulon', 'Plume', 'Mistral', 'Praline', 'Cactus', 'Moustache'];
/* =============================================================== */

const $ = id => document.getElementById(id), { sin, cos, hypot, min, max, abs, PI } = Math, hasard = (a, b) => a + Math.random() * (b - a);
const garde = { niveau: 'facile', victoires: 0, parties: 0, son: true, carte: 'ile', skin: 0, pieces: 0, skins: [], armes: [], arme: null, pseudo: '', protections: [], protec: 0, ecu: false };
const propre = v => String(v || '').normalize('NFC').replace(/[^\p{L}\p{N} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim(); // pseudo : lettres, chiffres, espace, tiret, apostrophe
try { Object.assign(garde, JSON.parse(localStorage.getItem('champis') || '{}')); } catch (e) {}
garde.pseudo = propre(garde.pseudo); if (!NIVEAUX[garde.niveau]) garde.niveau = 'facile'; if (!CARTES[garde.carte]) garde.carte = 'ile'; for (const k of ['skins', 'armes', 'protections']) if (!Array.isArray(garde[k])) garde[k] = []; if (!(garde.pieces >= 0)) garde.pieces = 0;
const possede = i => !SKINS[i].prix || garde.skins.includes(SKINS[i].nom); if (!SKINS[garde.skin] || !possede(garde.skin)) garde.skin = 0; if (!garde.armes.includes(garde.arme)) garde.arme = null; if (!garde.protections.includes(ECU)) garde.ecu = false; if (!PROTECTIONS[garde.protec] || PROTECTIONS[garde.protec].ecu || !garde.protections.includes(garde.protec)) garde.protec = 0;
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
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
  uniforms: { a: { value: new T.Vector3(1, .89, .68) }, b: { value: new T.Vector3(.49, .85, .8) }, c: { value: new T.Vector3(.1, .6, .7) } },
  fragmentShader: 'uniform vec3 a,b,c;varying float h;void main(){float t=clamp(h,0.,1.);gl_FragColor=vec4(t<.3?mix(a,b,t/.3):mix(b,c,(t-.3)/.7),1.);}' }));
scene.add(ciel);
const nuages = new T.Group(); {
  const g = fusion([[0, 0, 0, 1], [1.1, -.15, .2, .75], [-1.1, -.2, 0, .7], [.4, .4, -.1, .7]].map(([x, y, z, s]) => P(PETITE, '#ffffff', x, y, z, s, s * .6, s)));
  const mat = new T.MeshBasicMaterial({ color: '#fffaf0', fog: false });
  for (let i = 0; i < 16; i++) { const m = new T.Mesh(g, mat), a = i / 16 * 6.283 + hasard(-.1, .1); m.position.set(sin(a) * 330, hasard(70, 170), cos(a) * 330); m.scale.setScalar(hasard(14, 30)); m.rotation.y = a; nuages.add(m); } scene.add(nuages);
}
function changeCarte(id) {
  chargeCarte(id, scene); ciel.visible = Monde.ciel; nuages.visible = Monde.ciel && !Monde.iles; { const u = ciel.material.uniforms; [['a', 1, .89, .68], ['b', .49, .85, .8], ['c', .1, .6, .7]].forEach(([k, ...v], i) => { if (Monde.teintesCiel) { const q = Monde.teintesCiel[i]; v = [1, 3, 5].map(j => parseInt(q.slice(j, j + 2), 16) / 255); } u[k].value.set(...v); }); } const [c, a, b] = Monde.brouillard; scene.fog.color.set(c); scene.fog.near = a; scene.fog.far = b; scene.background = new T.Color(c); dessineFond();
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
// humain : joué par une personne ; moi : joué sur cet appareil ; distant : simulé ailleurs, on suit ses positions
function creePerso(nom, skin, humain, moi = humain) {
  const M = creeModele(skin), g = new T.Group(); g.add(M.modele); const para = new T.Mesh(geoParachute, matCouleurs); para.castShadow = true; M.modele.add(para); scene.add(g);
  return { nom, skin, couleur: SKINS[skin].haut, humain, moi, distant: false, lien: null, g, M, modele: M.modele, para, x: 0, y: 0, z: 0, vy: 0, a: 0, pitch: 0, mx: 0, mz: 0, kx: 0, kz: 0, sonne: 0, vit: 1, zMax: -99, sol: false, support: null, plane: true, pv: 100, bouclier: 0, vivant: true, armes: ['bulles'], choix: 'bulles', recharge: 0, planches: 10, score: 0, coffres: 0, pas: Math.random() * 6, rebond: 0, fin: 0,
    ia: { t: Math.random(), cible: null, vu: 0, but: null, cote: 1, rafale: 1, coince: 0, ox: 0, oz: 0, monte: 0, devie: 0, contour: 0, sens: 1, k: 0 } };
}

const prendEcu = (p, oui) => { p.ecu = !!oui; metEcu(p.M, p.ecu); }, pareDeFace = p => p.ecu && !!ARMES[p.choix].main1 && !nageur(p) && !p.grimpe;
const protege = (p, n) => { p.protec = PROTECTIONS[n] && !PROTECTIONS[n].ecu ? n : 0; metProtection(p.M, p.protec); };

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
  const o = { id: S.coffres.length, x, y, z, g, c, halo, sac, maison, ouvert: false, t: 0 }; S.coffres.push(o); return o;
}
/* armes laissées par les joueurs assommés */
const DUREE_BUTIN = 80, AVANCE = 7; // secondes au sol, et secondes réservées au joueur quand c'est lui qui a gagné le duel
const geoRond = new T.CylinderGeometry(.62, .62, .05, 20), matsRond = {};
function poseArme(arme, x, y, z, pour = null, refus = null, id = ++S.nButin, stock = 0) {
  const g = new T.Group(), m = new T.Mesh(geoArmes[arme], matDouble), rond = new T.Mesh(geoRond, matsRond[arme] || (matsRond[arme] = new T.MeshBasicMaterial({ color: ARMES[arme].couleur, transparent: true, opacity: .55, depthWrite: false })));
  m.scale.setScalar(1.7); rond.position.y = .05; g.add(m, rond); g.position.set(x, y, z); scene.add(g); S.butins.push({ stock, id, arme, x, y, z, g, m, pour, refus, t: 0, reste: 0 }); if (R.hote) R.tous('butin', id, arme, x, y, z, num(pour));
}
function laisseArmes(v, par) { // tout ce qu'il a récupéré, en cercle autour de lui
  const L = v.armes.filter(a => a !== 'bulles' && (a !== 'mines' || v.mines > 0)), a0 = Math.random() * 6.283;
  L.forEach((a, i) => { const u = a0 + i / L.length * 2 * PI; let x = v.x + sin(u) * 1.7, z = v.z + cos(u) * 1.7; if (solide(x, v.y + 1, z) || appui(x, v.y + .5, z).y < v.y - 3) { x = v.x; z = v.z; } poseArme(a, x, v.y + .2, z, par && par.humain ? par : null, null, undefined, a === 'mines' ? v.mines : 0); });
}
const tombe = (o, dt) => { const s = appui(o.x, o.y + .5, o.z).y; if (o.y > s) { o.y = max(s, o.y - 9 * dt); o.g.position.y = o.y; } }; // si la planche dessous disparaît, le butin descend
const reserve = (o, p) => o.pour && o.pour !== p && o.pour.vivant && o.t < AVANCE;
const montreButin = (o, p) => { if (!p.moi && ARMES[o.arme].exclu) journal(`${p.nom} ramasse : ${ARMES[o.arme].nom}`); Sons.joue('coffre', p.moi ? 1 : attenue(o) * .4); eclat(o.x, o.y + .8, o.z, ARMES[o.arme].couleur, 8, 4, .14, .6); };
const valeur = a => { const w = ARMES[a]; if (w.mine) return 150; return (w.exclu ? 60 : 0) + w.degats * (w.plombs || 1) / w.cadence; }, cede = (b, a) => { const p = b.armes.filter(x => x !== 'bulles').sort((m, n) => valeur(m) - valeur(n))[0]; return p && valeur(a) > valeur(p) * 1.2 ? p : null; }; // l'arme qu'un adversaire laisse pour en prendre une meilleure
function majButins(dt) {
  for (let i = S.butins.length - 1; i >= 0; i--) {
    const o = S.butins[i]; o.t += dt; tombe(o, dt); o.m.position.y = .75 + sin(o.t * 2.6) * .12; o.m.rotation.y = o.t * 1.6; let pris = o.t > DUREE_BUTIN;
    if (o.t > DUREE_BUTIN - 5) o.g.visible = o.t % .4 < .25;
    if (o.refus && hypot(o.refus.x - o.x, o.refus.z - o.z) > 3) o.refus = null;
    if (!pris && o.t > .5 && !invite()) for (const p of S.persos) {
      if (!p.vivant || p.plane || p === o.refus || (p.armes.includes(o.arme) && o.arme !== 'mines') || reserve(o, p) || abs(p.y - o.y) > 1.8 || hypot(p.x - o.x, p.z - o.z) > 1.3) { if (p.humain && o.reste) o.reste = 0; continue; }
      let ancien = null; if (o.arme === 'mines' && p.armes.includes('mines')) { p.mines += o.stock || MINES_COFFRE; dis(p, `+${o.stock || MINES_COFFRE} mines`, 2.4); if (p.moi) armesHud(); montreButin(o, p); if (R.hote) R.tous('pris', o.id, num(p)); pris = true; break; }
      if (p.armes.length >= MAX_ARMES) { // sac plein : il faut rester dessus un instant pour échanger
        if (!p.humain) { ancien = cede(p, o.arme); if (!ancien) continue; } else { if (!o.reste) dis(p, 'Reste ici pour échanger ton arme.', 1.2); o.reste += dt; if (o.reste < .9) continue;
        ancien = p.choix !== 'bulles' ? p.choix : p.armes.find(a => a !== 'bulles' && !ARMES[a].exclu); } p.armes.splice(p.armes.indexOf(ancien), 1); if (p.choix === ancien) p.choix = p.armes[0];
      }
      const stock = p.mines || 0; if (o.arme === 'mines') p.mines = o.stock || MINES_COFFRE; p.armes.push(o.arme); if (p.humain) { prend(p, o.arme); dis(p, ancien ? `${avecPoids(o.arme)}, à la place de : ${ARMES[ancien].nom}` : `${avecPoids(o.arme)} !${ARMES[o.arme].zoom ? ' Garde « tirer » pour zoomer.' : ''}`, 2.4); } else if (!ARMES[o.arme].mine) p.choix = o.arme; S.nPris = (S.nPris || 0) + 1;
      montreButin(o, p); if (R.hote) R.tous('pris', o.id, num(p)); if (ancien) poseArme(ancien, o.x, o.y, o.z, null, p, undefined, ancien === 'mines' ? stock : 0); pris = true; break;
    }
    if (pris) { scene.remove(o.g); S.butins.splice(i, 1); }
  }
}
// un adversaire peut-il prendre ce coffre ? Il laisse au joueur du temps, de la place et une part des coffres
function coffrePermis(c, b) {
  if (b.humain || S.course) return true; if (c.sac) return !reserve(c, b);
  const N = S.niveau.coffres; return S.temps > N.attente && (b.nbCoffres || 0) < N.max && !S.persos.some(m => m.humain && m.vivant && hypot(c.x - m.x, c.z - m.z) < N.garde);
}

/* ---------- constructions ---------- */
const geoPlat = fusion([...[0, 1, 2, 3].map(i => P(CUBE, i % 2 ? '#e0a05c' : '#eeb673', -1.5 + i, -.14, 0, .97, .24, 4)), P(CUBE, '#b06a34', 0, -.32, -1.3, 4, .16, .3), P(CUBE, '#b06a34', 0, -.32, 1.3, 4, .16, .3)]);
const geoRampe = geoPlat.clone(); { const p = geoRampe.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + MONTEE * (p.getZ(i) + 2) / 4); geoRampe.computeVertexNormals(); }
const geoTige = fusion([pied(.15, 1, '#fff0d2', 1.4)]);
const matFantome = new T.MeshBasicMaterial({ color: '#7dffe0', transparent: true, opacity: .26, depthWrite: false });
const fantome = new T.Mesh(geoRampe, matFantome); fantome.visible = false; scene.add(fantome);

// Un seul bouton : au sol une rampe, en haut d'une rampe une plateforme, sur une plateforme une rampe, en l'air une plateforme sous les pieds.
const solBas = (x, z) => Monde.bateau ? (dedansNef(x, z) ? NEF.P2 : NEF.FOND) : Monde.iles ? solCiel(x, z) : hauteur(x, z); // le sol de référence : sur le bateau, le pont
function plan(p, angle) {
  let r; const libre = Monde.nav ? appui(p.x, p.y, p.z).y : hauteur(p.x, p.z), elan = !p.sol && p.derniere && S.temps - p.tDerniere < .5 && Monde.constructions.includes(p.derniere), c = elan ? p.derniere : p.support; // petit délai de grâce après avoir quitté une planche
  if (!elan && !p.sol && p.y - libre > 1) r = { type: 'plateforme', x: p.x, y: p.y - .2, z: p.z, a: angle };
  else if (!c || !c.type) r = { type: 'rampe', x: p.x + sin(angle) * 2.3, y: p.y - .05, z: p.z + cos(angle) * 2.3, a: angle };
  else if (c.type === 'rampe') r = { type: 'plateforme', x: c.x + sin(c.a) * COTE, y: c.y + MONTEE, z: c.z + cos(c.a) * COTE, a: c.a };
  else { const a = c.a + Math.round(ecart(angle, c.a) / (PI / 2)) * PI / 2; r = { type: 'rampe', x: c.x + sin(a) * COTE, y: c.y, z: c.z + cos(a) * COTE, a }; }
  r.base = c && c.type ? c : null;
  if (Monde.parcours ? r.y > Monde.etapes[p.etape].haut + 9 : (Monde.bateau ? r.y > NEF.P2 + 28 : r.y - solBas(r.x, r.z) > 28) || (Monde.iles ? hypot(r.x, r.z) > CIEL.R : Monde.boite ? max(abs(r.x), abs(r.z)) > Monde.boite - 2 || r.y > 34 : hypot(r.x, r.z) > RAYON_ILE + 2)) return null;
  if (Monde.constructions.some(o => hypot(o.x - r.x, o.z - r.z) < 1.8 && abs(o.y - r.y) < 1.4)) return null;
  if (Monde.bateau && traverseNef(r) || Monde.iles && traverseCiel(r)) return null; if (Monde.iles && solide(r.x, r.y + (r.type === 'rampe' ? MONTEE / 2 : 0) + 1, r.z)) return null;
  const m = maisonIci(r.x, r.z, 7); if (m && r.y < m.y + HAUT_MUR && r.y > m.y - 3) return null;
  return r;
}
function construit(p, angle) {
  if (S.course) return false;
  if (p.planches < 1) { if (p.moi) message('Plus de planches ! Ouvre un coffre.'); return false; }
  const r = plan(p, angle); if (!r) { if (p.moi) message('Pas la place de construire ici.', 1.5); return false; }
  pieceDe(r, p); return true;
}
function pieceDe(r, p) { p.planches--; batit(r, p, num(p) * 100000 + ++S.nPlanche); if (R.actif) R.tous('pose', r.id, r.type, r.x, r.y, r.z, r.a, r.base ? r.base.id : 0, num(p)); }
function batit(r, p, id) {
  r.id = id; r.pv = PV_PLANCHE; r.par = p; r.t = 0;
  r.g = new T.Group(); r.g.position.set(r.x, r.y, r.z); r.g.rotation.y = r.a;
  r.mat = toon({ vertexColors: true }); const m = new T.Mesh(r.type === 'rampe' ? geoRampe : geoPlat, r.mat); m.castShadow = m.receiveShadow = true; r.g.add(m);
  const sous = Monde.nav ? appui(r.x, r.y - .3, r.z) : null, ys = sous ? sous.y : hauteur(r.x, r.z); if (sous && sous.objet) { if (sous.objet.mat && sous.objet.mat.blocs) r.surMat = sous.objet.mat; else if (sous.objet.type) r.sur = sous.objet; } // ce qui la porte : un mât ou une autre planche
  const h = r.y - ys + (r.type === 'rampe' ? MONTEE / 2 : 0) - .2; if (h > .6 && h < 30) { const t = new T.Mesh(geoTige, matCouleurs), haut = (r.type === 'rampe' ? MONTEE / 2 : 0) - .2; t.scale.set(1.35, h, 1.35); t.position.y = haut - h; t.castShadow = true; r.g.add(t); r.poteau = { m: t, pv: PV_POTEAU, bas: r.y + haut - h, haut: r.y + haut }; }
  scene.add(r.g); Monde.constructions.push(r); if (Monde.constructions.length > 170) detruit(Monde.constructions[0]);
  if (!p.sol && !p.distant) { const h = dessusConstruction(r, p.x, p.z); if (h !== null && p.y > h - 2.2 && p.y < h + .3 && plafondEn(p.x, h + .02, p.z) === null) { p.vy = 0; p.y = h + .02; } }
  Sons.joue('pose', attenue(p)); eclat(r.x, r.y + .5, r.z, ['#eeb673', '#fff3d6'], 6, 3);
}
function detruit(c) { const i = Monde.constructions.indexOf(c); if (i < 0) return; if (c.casseur) for (const p of S.persos) if (p !== c.casseur && (p.support === c || (!p.sol && p.derniere === c && S.temps - p.tDerniere < .6))) p.effondre = c.casseur; Monde.constructions.splice(i, 1); scene.remove(c.g); c.mat.dispose(); for (const o of Monde.constructions) if (o.base === c || o.sur === c) { o.chute = .16; o.casseur = o.casseur || c.casseur; } /* ce qui repose dessus s'écroule */ eclat(c.x, c.y + 1, c.z, ['#e0a05c', '#b06a34'], 14, 5, .22); Sons.joue('casse', attenue(c)); }

/* ---------- état d'une partie ---------- */
const R = Reseau;
const S = { etat: 'menu', persos: [], tirs: [], coffres: [], butins: [], feux: [], alertes: [], nau: null, tremble: 0, temps: 0, zone: null, niveau: NIVEAUX.facile, cle: 'facile', moi: null, vue: null, nButin: 0, nPlanche: 0, nTir: 0 };
/* À plusieurs : l'hôte simule les adversaires, les dégâts, les coffres et le cercle. Chaque appareil déplace son joueur et décide de ce que touchent ses propres tirs. */
const num = p => p ? S.persos.indexOf(p) : -1, invite = () => R.actif && !R.hote, rond2 = v => Math.round(v * 100) / 100, rond3 = v => Math.round(v * 1000) / 1000;
const dis = (p, texte, d) => { if (!texte) return; if (p.moi) message(texte, d); else if (p.lien) R.vers(p.lien, 'dis', texte, d); };
const proclame = (p, texte) => { if (!p) return; if (p.moi) annonce(texte); else if (p.lien) R.vers(p.lien, 'annonce', texte); };
const aie = (v, par) => { if (v.moi) { Sons.joue('aie'); $('rouge').style.opacity = .8; if (par) S.fleche = { par, t: 1.2 }; } else if (v.lien) R.vers(v.lien, 'aie', num(par)); };
const prend = (p, arme) => { p.choix = arme; if (p.moi) armesHud(); else if (p.lien) { p.prise = arme; p.figeChoix = S.temps + .5; } };

const attenue = p => S.moi ? max(0, 1 - hypot(p.x - S.moi.x, p.z - S.moi.z) / 55) : 0;
const mur = new T.Mesh(new T.CylinderGeometry(1, 1, 90, 72, 1, true), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 }, bas: { value: -99 } },
  vertexShader: 'varying vec2 u;varying float h;void main(){u=uv;h=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float t,bas;varying vec2 u;varying float h;void main(){float b=.5+.5*sin(u.x*180.+sin(h*.35+t*2.)*1.6);float a=.6*pow(1.-clamp(h/34.,0.,1.),1.4)*(.7+.3*step(.5,b))*smoothstep(bas,bas+9.,h);gl_FragColor=vec4(mix(vec3(.78,.2,.62),vec3(1.,.55,.78),step(.5,b)),a);}' }));
mur.frustumCulled = false; mur.visible = false; scene.add(mur);

function nettoie() {
  for (const p of S.persos) { scene.remove(p.g); if (p.bulle) scene.remove(p.bulle); }
  for (const c of S.coffres) scene.remove(c.g); for (const o of S.butins) scene.remove(o.g); for (const t of S.tirs) scene.remove(t.m); for (const c of Monde.constructions) { scene.remove(c.g); c.mat.dispose(); }
  for (const o of S.alertes) scene.remove(o.g); for (const o of S.mines || []) scene.remove(o.g); S.mines = []; S.nMine = 0; S.feux = []; S.alertes = [];
  S.persos = []; S.coffres = []; S.butins = []; S.tirs = []; Monde.constructions.length = 0; S.vue = null; S.decor = null; S.suite = false; S.tSuite = 0; S.bilan = null; S.nButin = S.nPlanche = S.nTir = 0;
}
function nouvellePartie() {
  nettoie(); remetToit(); const semis = Monde.type === 'course' ? renouvelleCourse(scene) : 0; S.cle = garde.niveau; S.niveau = NIVEAUX[S.cle];
  S.course = Monde.type === 'course';
  const J = R.actif ? joueurs() : [{ nom: 'Toi', skin: garde.skin, arme: garde.arme, protec: garde.protec, ecu: garde.ecu, lien: null }], h = J.length, prises = J.map(j => j.skin);
  const skins = SKINS.map((_, i) => i).filter(i => !prises.includes(i)).sort(() => Math.random() - .5);
  const n = (S.niveau[garde.carte] || S.niveau.bots) + 1, debut = Math.random() * 6.283, noms = NOMS.filter(n => !J.some(j => j.nom.toLowerCase() === n.toLowerCase()) && n.toLowerCase() !== garde.pseudo.toLowerCase()).sort(() => Math.random() - .5);
  // les joueurs partent loin les uns des autres ; dans la course, au milieu de la ligne
  const places = J.map((_, i) => Math.round(i * n / h)), rangs = [n >> 1, (n >> 1) + 1, (n >> 1) - 1].slice(0, h); for (let i = 0; i < n; i++) { if (!places.includes(i)) places.push(i); if (!rangs.includes(i)) rangs.push(i); }
  const departs = Monde.bateau ? departsNef(n) : Monde.iles ? departsCiel(n) : null; // les premiers, les plus éloignés entre eux, vont aux joueurs
  for (let i = 0; i < n; i++) {
    const j = J[i], p = creePerso(j ? j.nom : noms[i - h], j ? j.skin : skins[i - h], !!j, i === 0), a = debut + places[i] / n * 6.283, r = j ? 104 : hasard(34, 114);
    p.x = sin(a) * r; p.z = cos(a) * r; p.y = j ? 48 : hasard(30, 55); p.a = a + PI; if (j) { p.planches = S.niveau.planches; p.pitch = -.35; if (j.lien) { p.distant = true; p.lien = j.lien; j.lien.p = p; } }
    if (Monde.boite) { const r2 = j ? 70 : hasard(34, 82); p.x = sin(a) * r2; p.z = cos(a) * r2; if (abs(p.x) < 5) p.x = 6; if (abs(p.z) < 5) p.z = 6; p.y = j ? 34 : hasard(22, 36); }
    if (Monde.bateau) { const [x, y, z] = departs[i]; Object.assign(p, { x, y, z, a: angleNef(x, y, z), pitch: 0, plane: false, sol: true, yAppui: y }); }
    if (Monde.iles) { const [x, y, z] = departs[i]; p.x = x; p.z = z; p.y = y + (j ? 44 : hasard(28, 48)); p.a = Math.atan2(-x, -z); }
    if (S.course) { const rang = rangs[i]; p.x = -7 + (rang % 6) * 2.8; p.z = -4 - (rang / 6 | 0) * 3; p.y = 0; p.a = 0; p.plane = false; p.pitch = -.12; p.vit = j ? 1 : S.niveau.course * hasard(.93, 1.06); p.planches = 0; p.pousseur = null; p.etape = 0; p.yEtape = 0; }
    if (!j) { p.car = CARACTERES[MELANGE[S.cle][i - h]] || CARACTERES.debutant; if (!S.course) { p.planches = p.car.planches; const A = p.car.arme || ['ventouses', 'confettis', 'spores', 'glace']; if (Math.random() < (p.car.arme ? .8 : .55)) p.armes.push(A[Math.random() * A.length | 0]); } } else { p.car = CARACTERES.stratege; if (j.arme) { p.armes.push(j.arme); p.choix = j.arme; } }
    if (!S.course) protege(p, j ? j.protec : Math.random() < S.niveau.protege ? tireProtec() : 0); if (!S.course) prendEcu(p, j ? j.ecu : Math.random() < S.niveau.protege * .3); S.persos.push(p);
  }
  if (!S.course && S.niveau.boutique) { const B = S.persos.filter(p => !p.humain).sort(() => Math.random() - .5), L = ORDRE_ARMES.filter(a => ARMES[a].exclu).sort(() => Math.random() - .5); for (let i = 0; i < S.niveau.boutique && B[i]; i++) { B[i].armes.push(L[i]); B[i].choix = ARMES[L[i]].mine ? 'bulles' : L[i]; } }
  for (const p of S.persos) if (p.armes.includes('mines')) p.mines = MINES;
  S.moi = S.persos[0];
  for (const c of tireCoffres()) creeCoffre(c.x, (c.y === undefined ? hauteur(c.x, c.z) : c.y) + (c.maison ? .1 : 0), c.z, c.a, false, c.maison);
  // la course change un peu à chaque partie : les fausses portes sont tirées au sort
  for (const rang of [0, 1]) { const l = Monde.blocs.filter(b => b.porte === rang), k = [0, 1, 2, 3].sort(() => Math.random() - .5); l.forEach((b, i) => { b.faux = k[i] < 2; }); }
  S.zone = { x: 0, z: 0, r: TAILLE_ZONE[Monde.id] || 112, phase: 0, attente: true, t: ZONES[0][0], fin: finEnPiece() }; if (Monde.bateau) prepareNaufrage(Math.random() < .5 ? -1 : 1); else prochaineZone(); prepareEcran();
  if (R.actif) lancePourTous(semis);
}
function prepareEcran() { // tout remettre à zéro à l'écran, au début d'une partie
  S.temps = 0; S.etat = 'jeu'; S.place = 0; S.finie = 0; S.arrives = []; S.depart = S.course ? 3.2 : 0; S.limite = 0; S.portes = S.course ? 0 : 1; S.gel = false; S.fleche = null; S.cam = undefined; S.zoom = 0; S.vent = null; S.ventA = hasard(16, 26);
  for (const b of Monde.blocs) if (b.m && b.porte !== undefined) { b.mort = false; b.touche = null; b.m.visible = true; }
  entree.joy = null; entree.tir = entree.saut = false; aides = 0;
  $('journal').textContent = ''; $('annonce').classList.remove('la'); $('message').classList.remove('la'); $('menu').hidden = $('fin').hidden = $('pause').hidden = $('plusieurs').hidden = $('boutique').hidden = $('pseudo').hidden = true; $('hud').hidden = false; mur.visible = !S.course && !Monde.bateau; $('noye').style.opacity = 0; S.tremble = 0; $('hud').classList.toggle('course', S.course); $('hud').classList.remove('spectateur'); $('b-construit').hidden = S.course; S.tIcone = null; vitrine(false);
  armesHud(); garde.parties++; sauve();
}
// les îles du ciel : le dernier cercle se ferme sur une île, à un endroit où l'on tient debout dehors
function finCiel() { const I = Monde.iles[Math.random() * Monde.iles.length | 0]; let best = { x: I.x, z: I.z }, bs = -1; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, d = Math.random() * I.r * .6, x = I.x + sin(a) * d, z = I.z + cos(a) * d; let s = 0; for (let k = 0; k < 17; k++) { const q = k * PI / 4, r = k ? k < 9 ? 2.5 : 5 : 0, u = x + sin(q) * r, v = z + cos(q) * r; if (abs(appui(u, 60, v).y - I.y) < 2) s++; } if (s > bs) { bs = s; best = { x, z }; } } return best; }
function finEnPiece() { // dans la maison, la partie finit dans une des 4 pièces, loin des cloisons et là où le sol est dégagé
  if (Monde.iles) return finCiel(); if (!Monde.boite) return null;
  const sx = Math.random() < .5 ? -1 : 1, sz = Math.random() < .5 ? -1 : 1, l = [];
  for (let i = 0; i < 90; i++) { const x = sx * hasard(20, Monde.boite - 20), z = sz * hasard(20, Monde.boite - 20); let libre = 0; for (let k = 0; k < 33; k++) { const r = k ? 2.5 * (1 + (k - 1 >> 3)) : 0, a = k * PI / 4; if (appui(x + sin(a) * r, Monde.plafond - 1, z + cos(a) * r).y < .5) libre++; } l.push({ x, z, libre }); }
  l.sort((a, b) => b.libre - a.libre); return l[Math.random() * 6 | 0];
}
const rayonZone = i => ZONES[i][2] * (i < 3 ? (TAILLE_ZONE[Monde.id] || 112) / 112 : 1);
function prochaineZone() {
  const z = S.zone, r = rayonZone(z.phase), marge = max(0, z.r - r), a = Math.random() * 6.283;
  if (z.fin) { // le nouveau cercle tient dans l'ancien et se rapproche de la pièce finale
    const d = Math.random() * min(6, r * .3); const dx = z.fin.x + sin(a) * d - z.x, dz = z.fin.z + cos(a) * d - z.z, k = min(1, marge / (hypot(dx, dz) || 1)); z.nx = z.x + dx * k; z.nz = z.z + dz * k;
  } else {
    const d = Math.random() * min(marge, 56) * .8; z.nx = z.x + sin(a) * d; z.nz = z.z + cos(a) * d; const k = hypot(z.nx, z.nz); if (k > 90) { z.nx *= 90 / k; z.nz *= 90 / k; }
  }
  z.nr = r; z.ox = z.x; z.oz = z.z; z.or = z.r;
}
function majZone(dt) {
  if (Monde.bateau) return; const z = S.zone; if (z.phase >= ZONES.length) return; z.t -= dt;
  const [, duree] = ZONES[z.phase];
  if (z.attente) { if (z.t <= 0) { z.attente = false; z.t = duree; annonce('La zone rétrécit !'); Sons.joue('zone'); } }
  else {
    const k = 1 - max(0, z.t) / duree; z.x = z.ox + (z.nx - z.ox) * k; z.z = z.oz + (z.nz - z.oz) * k; z.r = z.or + (z.nr - z.or) * k;
    if (z.t <= 0) { z.phase++; if (z.phase < ZONES.length) { z.attente = true; z.t = ZONES[z.phase][0]; prochaineZone(); } }
  }
}
const glace = p => S.nau.fini && p.eau > (S.nau.sombre ? .5 : .9) && !p.grimpe && (S.nau.sombre || !p.sol); // à la fin, l'eau est glacée : nager ne protège plus
const horsZone = p => Monde.bateau ? eauEn(p.x, p.y + 1.5, p.z) > p.y + 1.55 || glace(p) : !S.course && hypot(p.x - S.zone.x, p.z - S.zone.z) > S.zone.r;

/* ---------- mouvement ---------- */
/* ---------- dégâts de chute (sauf dans la course) ---------- */
const CHUTE_SURE = 6.6, CHUTE_MORTELLE = 14.4, CHUTE = [[CHUTE_SURE, 0], [9, 25], [12, 55], [15, 90]]; // hauteur en mètres, points perdus ; un étage = 3 m, avec un peu de marge pour les pentes
/* ---------- les îles du ciel : le vent, et le vide ---------- */
const forceVent = () => { const V = S.vent; if (!V) return 0; const t = S.temps - V.t0; return t < 0 || t > V.duree ? 0 : min(1, t / .5, (V.duree - t) / .6); };
function souffleVent(a, t0) { S.vent = { a, t0, duree: VENT.duree }; S.ventDit = false; } // la rafale commence à l'heure t0
function majVent(dt) {
  const V = S.vent; if (V) { if (!S.ventDit) { S.ventDit = true; message('Le vent se lève : éloigne-toi du bord !', 2.6); Sons.joue('rafale', .7); } if (S.temps > V.t0 + V.duree) S.vent = null; }
  if (invite()) return; if (!S.vent && S.temps > S.ventA) { S.ventA = S.temps + VENT.annonce + VENT.duree + hasard(...VENT.entre); souffleVent(Math.random() * 6.283, S.temps + VENT.annonce); if (R.hote) R.tous('vent', rond3(S.vent.a), rond3(S.vent.t0)); }
  for (const p of S.persos) if (p.vivant && !p.plane && p.y < Monde.vide) { const d = p.dernier; elimine(p, d && d.par !== p && S.temps - d.t < 6 ? d.par : null, false, 'vide'); }
}
// les tartes, ballons et fusées sont déportés par la rafale, sauf sous un toit
function devieTir(t, dt) { const f = forceVent(); if (!f) return; if ((t.tAbri = (t.tAbri || 0) - dt) <= 0) { t.tAbri = .1; t.abrite = abriteCiel(t); } if (t.abrite) return; const a = VENT.tir[t.arme] || VENT.tir.tartes; t.vx += sin(S.vent.a) * a * f * dt; t.vz += cos(S.vent.a) * a * f * dt; }
function pousseVent(p, dt) { // à l'abri d'un toit, on ne le sent pas ; en l'air, il pousse plus fort
  const f = forceVent(); if (!f || p.bloque > 0) return; if ((p.tAbri = (p.tAbri || 0) - dt) <= 0) { p.tAbri = .15; p.abrite = abriteCiel(p); } if (p.abrite) return; const v = VENT.force * f * (p.sol ? 1 : 1.35) * dt; p.x += sin(S.vent.a) * v; p.z += cos(S.vent.a) * v;
}
const degatsChute = h => { if (!(h > CHUTE_SURE)) return 0; for (let i = 1; i < CHUTE.length; i++) { const [a, d] = CHUTE[i - 1], [b, e] = CHUTE[i]; if (h < b) return d + (e - d) * (h - a) / (b - a); } return CHUTE[CHUTE.length - 1][1]; };
const coutChute = (h, casseur) => degatsChute(h) * (S.cle === 'facile' ? .5 : 1) * (casseur ? .5 : 1); // tour détruite par un autre : moitié moins
function atterrit(p, h) { // la hauteur se compte depuis le dernier appui : un saut n'ajoute rien
  const casseur = p.effondre; p.effondre = null; if (invite()) { if (!S.course && degatsChute(h)) { R.tous('chute', h, casseur ? num(casseur) : -1); eclat(p.x, p.y + .2, p.z, '#fff3d6', 10, 4, .16); } return; } if (S.course || !p.vivant || S.etat !== 'jeu' || S.finie) return;
  const d = Math.round(coutChute(h, casseur)); if (!d) return;
  const b = min(p.bouclier, d); p.bouclier -= b; p.pv -= d - b; p.flash = .15; const fatale = p.pv <= 0 && h >= CHUTE_MORTELLE; if (!fatale) p.pv = max(1, p.pv); // sous 5 étages, une chute n'élimine jamais
  eclat(p.x, p.y + .2, p.z, '#fff3d6', 10, 4, .16); aie(p); dis(p, `Aïe ! Chute de ${Math.round(h)} m : −${d}`, 1.8);
  if (fatale) elimine(p, casseur || null, false, true);
}
/* ---------- gestes : 1 déséquilibré, 2 soufflé vers l'avant, 6 vers l'arrière, 3 à plat ventre, 4 sur le dos, 5 un genou à terre ---------- */
const DUREE_SOL = .6, REPIT_SOL = 2.4; // secondes passées au sol, puis secondes pendant lesquelles on ne peut plus être renversé
const aTerre = p => p.geste === 3 || p.geste === 4;
function fait(p, g, duree = .4) { p.geste = g; p.tGeste = duree; }
function projette(p, dx, dz, fort) { fait(p, dx * sin(p.a) + dz * cos(p.a) >= 0 ? 2 : 6, 3); p.renverse = fort && !(p.debout > S.temps); p.tVol = 0; } // en l'air ; « fort » : il s'étale en retombant
function etale(p, dos) { fait(p, dos ? 4 : 3, DUREE_SOL); p.debout = S.temps + DUREE_SOL + REPIT_SOL; p.kx *= .5; p.kz *= .5; eclat(p.x, p.y + .3, p.z, ['#fff3d6', '#ffe46b'], 9, 4, .14, .6); Sons.joue('choc', p.moi ? 1 : attenue(p) * .5); }
function suitGeste(p, dt) { // à chaque image, sur l'appareil qui calcule ce personnage
  if (!p.geste) return; p.tGeste -= dt; const vol = p.geste === 2 || p.geste === 6;
  if (vol) { p.tVol += dt; if (p.sol && p.tVol > .1) { if (p.renverse) etale(p, p.geste === 6); else fait(p, 5, .22); return; } }
  if (p.tGeste <= 0) { if (aTerre(p)) fait(p, 5, .28); else p.geste = 0; }
}
function receptionne(p, h) { // atterrissage brutal
  if (S.course) { if (h > 5 && !(p.debout > S.temps)) etale(p, false); else if (h > 3.4) fait(p, 5, .25); return; }
  const d = degatsChute(h); if (d >= 25) etale(p, false); else if (d > 0) fait(p, 5, .45); else if (h > 4.5) fait(p, 5, .15);
}
function bouge(p, dt) {
  suitGeste(p, dt); if (Monde.echelles && grimpe(p, dt)) return; const eau = p.eau = Monde.bateau ? eauEn(p.x, p.y + .6, p.z) - p.y : -9, x0 = p.x, z0 = p.z; if (Monde.bateau) { suitNage(p, eau); if (p.nage || (p.sol && p.vy <= 0)) p.lance = false; Monde.vole = !!p.lance; }
  let v = p.humain && !p.auto ? VITESSE : S.course ? VITESSE_COURSE * (p.envol ? max(1, p.vit) : p.vit) : VITESSE_BOT * S.niveau.vitesse; v *= allure(p); if (p.plane) v = 12; else if (p.nage) v *= .62; else if (eau > .35) v *= eau > 1.5 ? .5 : 1 - .45 * min(1, eau / 1.3); // dans l'eau, on avance moins vite
  if (p.bloque > 0) { p.bloque -= dt; v = p.kx = p.kz = 0; } if (aTerre(p)) v = 0; else if (p.geste === 5) v *= .4; if (p.lunette > 0) v *= .4;
  if (p.sonne > 0) { p.sonne -= dt; v *= .15; } if (p.gele > 0) { p.gele -= dt; v *= .45; if (Math.random() < dt * 9) eclat(p.x, p.y + 1, p.z, '#dff6ff', 1, 2, .12, .5); } const frein = Math.exp(-dt * (p.lance ? 1.2 : 2.6)); p.kx *= frein; p.kz *= frein;
  if (p.support && p.support.tapis) p.z += p.support.tapis * dt; if (p.support && p.support.tapisX) p.x += p.support.tapisX * dt; if (p.support && p.support.ampl) p.x += p.support.dx;
  p.rx = p.mx * v + p.kx; p.rz = p.mz * v + p.kz; p.x += p.rx * dt; p.z += p.rz * dt; if (Monde.bateau && p.sol && !p.plane) { const Q = Monde.eauP; p.x += Q.ta * GLISSE * dt; p.z += Q.tb * GLISSE * dt; } if (Monde.iles) { pousseVent(p, dt); if (p.plane) porteCiel(p, dt); } pousseHorsMurs(p, .42);
  if (plafonne() && plafondEn(p.x, p.y, p.z) !== null && plafondEn(x0, p.y, z0) === null) { if (plafondEn(p.x, p.y, z0) === null) p.z = z0; else if (plafondEn(x0, p.y, p.z) === null) p.x = x0; else { p.x = x0; p.z = z0; } } // le bord d'un plancher arrête le corps
  const avant = p.sol; p.vy -= GRAVITE * dt;
  if (p.nage) p.vy = nageVers(p, eau, dt); else if (eau > .5 && !avant) { if (p.vy < -7) { eclat(p.x, p.y + eau, p.z, ['#ffffff', '#9fe3ee'], 14, 5, .16); Sons.joue('plouf', attenue(p)); } p.plane = false; p.vy += GRAVITE * .8 * min(1, eau / 1.4) * dt; if (p.vy < -2.4) p.vy += (-2.4 - p.vy) * min(1, dt * 9); p.yAppui = p.y; } // l'eau freine la chute et porte un peu
  if (p.plane) { p.vy = max(p.vy, p.y - solBas(p.x, p.z) > 14 ? -8.5 : -5.5); if (Monde.iles) porteCiel(p, 0); }
  if (Monde.iles && p.vy > 0 && solideCiel(p.x, p.y + 1.85 + p.vy * dt, p.z)) p.vy = 0;
  if (p.vy > 0) for (const b of blocsPres(p.x, p.z)) if (!b.mort && p.y < b.y0 && p.y + 1.85 + p.vy * dt > b.y0 && dansBloc(b, p.x, p.z, .1)) p.vy = 0;
  if (Monde.plafond && p.y > Monde.plafond - 3) p.vy = min(p.vy, 0);
  p.y += p.vy * dt; if (plafonne()) { const c = plafondEn(p.x, p.y, p.z); if (c !== null) { p.y = c - 1.83; p.vy = min(0, p.vy); } } const s = appui(p.x, p.y + (p.vy < 0 ? -p.vy * dt : 0), p.z);
  p.sol = false;
  if (p.y <= s.y || (avant && p.vy <= 0 && p.y - s.y < .55)) { if (p.plane) { p.plane = false; eclat(p.x, s.y + .2, p.z, '#fff3d6', 8, 3); } p.y = s.y; p.vy = 0; p.sol = true; p.support = s.objet; if (s.objet && s.objet.type) { p.derniere = s.objet; p.tDerniere = S.temps; } } else p.support = null; Monde.vole = false;
  const parachute = p.plane || (p.sol && p.yAppui === undefined);
  p.rebond -= dt;
  if (p.rebond <= 0) for (const b of Monde.rebonds) if (abs(b.x - p.x) < b.R + .2 && abs(b.z - p.z) < b.R + .2 && hypot(b.x - p.x, b.z - p.z) < b.R + .1 && p.y < b.y + 1.4 && p.y > b.y - 1) {
    p.vy = REBOND; p.envol = true; p.geste = 0; p.sol = false; p.support = null; p.rebond = .5; p.plane = false; b.anim = 1; p.y = max(p.y, b.y + 1.3); Sons.joue('boing', attenue(p)); eclat(b.x, b.y + 1.3, b.z, ['#ffe14d', '#ff7a4d'], 8, 4);
  }
  if (p.sol) { if (!parachute && !p.envol) { const h = p.yAppui - p.y; if (h > 3 && !p.geste) receptionne(p, h); atterrit(p, h); } p.yAppui = p.y; p.envol = false; p.effondre = null; } // ni après un rebond, ni en parachute
  if (!Monde.parcours && p.y < .15 && Monde.plat === undefined) p.y = .15;
}
function saute(p) {
  if (p.grimpe) { const e = p.grimpe; p.grimpe = null; p.lache = S.temps + .5; p.geste = 0; p.vy = 6; p.kx = e.nx * 5; p.kz = e.nz * 5; return; } // il lâche l'échelle
  if (p.nage || (p.eau > .9 && !(p.sonne > 0))) { // dans l'eau, sauter fait nager ; près d'un rebord, cela sert à se hisser dessus
    if (p.tNage > S.temps) return; const l = hypot(p.mx, p.mz); if (l > .2 && p.eau < 1.6) for (const d of [.9, 1.5]) { const x = p.x + p.mx / l * d, z = p.z + p.mz / l * d, y = appui(x, p.y + 2.4, z).y; if (y > p.y + .3 && y < p.y + 2.4 && plafondNef(x, y, z) === null) { p.vy = 9.6; p.nage = false; p.geste = 0; p.sol = false; p.support = null; p.tNage = S.temps + .7; return; } }
    if (!p.nage) { p.nage = true; p.sol = false; p.support = null; p.vy = 2.5; } return;
  }
  if (p.sol && !(p.bloque > 0) && !aTerre(p)) { p.vy = SAUT; p.sol = false; p.support = null; if (p.moi) Sons.joue('saut'); }
}
/* ---------- échelles de corde : on y monte en avançant vers elles, on descend en reculant ; sauter fait lâcher ---------- */
function grimpe(p, dt) {
  let e = p.grimpe; if (e && ((e.mat && e.mat.mort) || p.sonne > 0 || p.bloque > 0 || aTerre(p))) { e = p.grimpe = null; if (p.geste === 7) p.geste = 0; }
  if (!e) {
    if (p.plane || p.sonne > 0 || p.bloque > 0 || aTerre(p) || p.lache > S.temps) return false;
    for (const q of Monde.echelles) {
      if (q.mat && q.mat.mort) continue; const dx = p.x - q.x, dz = p.z - q.z, n = dx * q.nx + dz * q.nz, l = abs(dx * q.nz - dz * q.nx); if (p.nage && p.humain && !p.auto) { // en nageant, on l'attrape de tous les côtés
        if (l < 1.7 && n < 1.9 && n > -1.9 && p.y > q.y0 - 1.5 && p.y < q.y1 - .25 && -(p.mx * dx + p.mz * dz) > .3 * hypot(dx, dz) * hypot(p.mx, p.mz) && hypot(p.mx, p.mz) > .3) { e = q; p.tenu = true; break; } continue; }
      if (l > .85 || n > 1.1 || n < -1.2) continue; const v = p.mx * q.nx + p.mz * q.nz;
      if (n > 0 && v < -.35 && p.y > q.y0 - 1 && p.y < q.y1 - .9) { e = q; break; }
      if (n < .3 && v > .35 && p.sol && abs(p.y - q.y1) < .7) { e = q; p.y = q.y1 - .7; break; }
    }
    if (!e) return false; if (!p.nage) p.tenu = false; p.grimpe = e; p.lunette = 0; if (p.moi && !(S.dejaGrimpe)) { S.dejaGrimpe = true; message('Avance pour monter, recule pour descendre, saute pour lâcher.', 4); }
  }
  const v = p.tenu ? -(p.mx * sin(p.a) + p.mz * cos(p.a)) : p.mx * e.nx + p.mz * e.nz, sens = v < -.2 ? 1 : v > .2 ? -1 : 0, k = min(1, dt * 14); p.vy = p.kx = p.kz = p.rx = p.rz = 0; p.plane = p.envol = p.sol = p.nage = false; p.support = null; p.lunette = 0; p.yAppui = p.y;
  p.x += (e.x + e.nx * .45 - p.x) * k; p.z += (e.z + e.nz * .45 - p.z) * k; p.y += sens * VITESSE_ECHELLE * dt; fait(p, 7, .12); p.eau = eauEn(p.x, p.y + .6, p.z) - p.y; if (!p.humain || p.auto) p.a = Math.atan2(-e.nx, -e.nz);
  if (sens > 0 && p.y >= e.y1) { p.x = e.x - e.nx * e.recul; p.z = e.z - e.nz * e.recul; p.y = e.y1 + .05; p.grimpe = null; p.geste = 0; p.lache = S.temps + .5; }
  else if (sens < 0) { const s = appui(p.x, p.y + .3, p.z).y; if (p.y <= max(s, e.y0) + .02) { p.y = max(s, p.y); p.grimpe = null; p.geste = 0; p.lache = S.temps + .3; } }
  return true;
}
/* ---------- la nage : dès que l'eau arrive à la poitrine ; on flotte, on plonge en regardant vers le bas, on ne tire pas ---------- */
function suitNage(p, eau) {
  if (p.nage ? eau < .85 || (p.sol && eau < 1.05) : eau > 1.32 && !(p.tNage > S.temps && p.vy > 0)) {
    p.nage = !p.nage; if (p.nage) { p.plane = false; p.lunette = 0; if (p.vy < -5) { Sons.joue('plouf', p.moi ? 1 : attenue(p)); eclat(p.x, p.y + eau, p.z, ['#ffffff', '#9fe3ee'], 14, 5, .16); } if (p.moi && !S.dejaNage) { S.dejaNage = true; message('Tu nages : regarde vers le bas pour plonger. Seul le corps à corps marche.', 4); } } else if (p.geste === 8) p.geste = 0;
  }
  if (p.nage) { p.yAppui = p.y; p.effondre = null; if (!p.geste || p.geste === 8 || p.geste === 5 || p.geste === 1) fait(p, 8, .15); else if (p.geste === 2 || p.geste === 6) { if (p.tVol > .5) fait(p, 8, .15); } p.envol = false; }
}
function nageVers(p, eau, dt) { // vitesse verticale du nageur
  const l = hypot(p.mx, p.mz), avant = p.mx * sin(p.a) + p.mz * cos(p.a); let v = max(-1.6, min(2.8, (eau - 1.22) * 3)); if (p.humain && !p.auto) { if (avant > .3 && p.pitch < -.22) v = max(-3.6, p.pitch * 6.5); } else if (p.ia.nageY !== undefined && l > .1) v = max(-3, min(2.8, (p.ia.nageY - p.y) * 2.5)); p.vy += GRAVITE * dt; return p.vy + (v - p.vy) * min(1, dt * 6); // l'eau le porte
}
/* ---------- le naufrage ---------- */
function prepareNaufrage(sens) {
  S.nau = { sens, av: 0, recu: 0, abattus: 0, choc: false, alerteDite: false, fini: false, tBoum: 1, nb: 0 }; S.dejaGrimpe = S.dejaNage = false; Object.assign(S.zone, { r: 9999, nr: 9999, nx: 0, nz: 0, x: 0, z: 0, ox: 0, oz: 0, or: 9999, attente: true, t: 999 }); Monde.eauP = plansEau(0, sens); majMer(0, [sens * 60, 260]);
  for (const m of Monde.mats) { Object.assign(m, { pv: PV_MAT, mort: false, t: 0, cote: 0, dit: false }); for (const b of m.blocs) b.mort = false; m.g.visible = true; m.g.rotation.set(0, 0, 0); m.g.position.set(m.x, m.y, m.z); }
  for (const o of Monde.guirlandes) { o.t = 0; o.m.visible = true; o.m.position.y = 0; }
}
function majNaufrage(dt) { // l'hôte fait avancer le naufrage ; les invités suivent
  const N = S.nau; if (!N) return; const t = S.temps;
  if (!N.alerteDite && t > HEURE_CHOC - 11) { N.alerteDite = true; annonce('Iceberg droit devant !'); Sons.joue('zone'); }
  if (!N.choc && t >= HEURE_CHOC) { N.choc = true; annonce('CRAC ! Le bateau coule !'); Sons.joue('iceberg'); S.tremble = 1.6; for (const p of S.persos) if (p.vivant && !p.distant && p.sol) { fait(p, 5, .5); p.kx -= N.sens * 5; p.kz -= 3; } for (let i = 0; i < 4; i++) eclat(N.sens * (demiCoque(66) - 1), NEF.P2 + 2, 62 + i * 3, ['#f4fdff', '#bfeaff'], 14, 9, .4, 1.4); }
  if (invite()) N.av += (N.recu - N.av) * min(1, dt * 3); else if (N.choc && N.av < 1) N.av = min(1, N.av + dt / DUREE_NAUFRAGE * (1 + MAT_VITESSE * N.abattus));
  S.zone.phase = N.choc ? min(4, N.av * 5 | 0) : 0; Monde.eauP = plansEau(N.av, N.sens);
  const k = min(1, t / HEURE_CHOC), a = t - HEURE_CHOC, cote = demiCoque(66) + 12; majMer(dt, a > 45 ? null : a < 0 ? [N.sens * (cote + 34 * (1 - k)), 66 + 210 * (1 - k)] : [N.sens * (cote + a * 1.4), 66 - a * 2.2]);
  if (!N.sombre && N.av > 1.002) { N.sombre = true; annonce('Le bateau disparaît !'); Sons.joue('iceberg'); }
  if (!N.fini && N.av >= .995) { N.fini = true; annonce('Attention, ça explose partout !'); Sons.joue('zone'); }
  for (const m of Monde.mats) if (m.mort && m.g.visible) majMat(m, dt);
  for (const o of Monde.guirlandes) if (o.m.visible && o.mats.some(k => Monde.mats[k].mort)) { o.t += dt; o.m.position.y = -11 * o.t * o.t; if (o.t > 1.05) o.m.visible = false; } // les fanions accrochés à un mât tombent avec lui
  const boum = N.choc && t > HEURE_CHOC + HEURE_BOUM; if (boum && !N.boumDit) { N.boumDit = true; annonce('Ça explose à l\'arrière !'); Sons.joue('zone'); }
  majFeux(dt); if (invite() || !boum || S.finie) return;
  if (!N.fini) { // pendant le naufrage : la plateforme arrière d'abord, puis le reste du bateau
    if ((N.tBoum -= dt) <= 0) { N.tBoum = (5.5 - 2.5 * N.av) * hasard(.8, 1.2); const L = S.persos.filter(p => p.vivant && p.y > NEF.P3 - 1 && p.z < NEF.AR && dedansNef(p.x, p.z)), v = Math.random() < .5 && L[Math.random() * L.length | 0]; let q = null;
      if (N.av > BOUM_PARTOUT && Math.random() < .5) q = abriNef({ x: hasard(-25, 25), y: NEF.P2, z: hasard(-60, 40) }, N.av, N.sens, 0);
      else for (let i = 0; i < 12 && !q; i++) { const a = Math.random() * 6.283, x = v ? v.x + sin(a) * hasard(2, 6) : hasard(-22, 22), z = v ? v.z + cos(a) * hasard(2, 6) : hasard(NEF.A + 3, NEF.AR - 3); if (z < NEF.AR - 1.5 && dedansNef(x, z, 2) && abs(appui(x, NEF.P3 + .5, z).y - NEF.P3) < .3 && !solide(x, NEF.P3 + 1, z)) q = { x, y: NEF.P3, z }; }
      if (q) { R.tous('alerte', rond2(q.x), rond2(q.y), rond2(q.z)); montreAlerte(q.x, q.y, q.z); } }
    return;
  }
  N.tFin = (N.tFin || 0) + dt; if (N.tFin > STABLE) { N.av += dt / 170; } // s'il reste du monde, le bateau finit par disparaître : la partie se termine toujours
  // une fois le bateau stabilisé, des explosions de plus en plus rapprochées, annoncées par un cercle rouge
  if ((N.tBoum -= dt) <= 0) { N.nb++; N.tBoum = max(1.1, 5 - N.nb * .28) * hasard(.8, 1.2); const L = S.persos.filter(p => p.vivant), perche = Monde.mats.find(m => !m.mort && L.some(p => p.y > m.y + 7 && abs(p.z - m.z) < 5)); if (perche && Math.random() < .4) { R.tous('alerte', perche.x + 1.6, perche.y, perche.z); montreAlerte(perche.x + 1.6, perche.y, perche.z); return; } const v = Math.random() < .45 && L[Math.random() * L.length | 0], q = abriNef(v || { x: hasard(-25, 25), y: Math.random() < .5 ? NEF.P2 : NEF.P3, z: hasard(-95, 0) }, 1, N.sens, v ? hasard(2, 8) : 0); if (q) { R.tous('alerte', rond2(q.x), rond2(q.y), rond2(q.z)); montreAlerte(q.x, q.y, q.z); } }
}
/* mâts : ils encaissent bien plus que les planches ; en tomber un accélère le naufrage */
const matEn = (x, y, z) => { const b = blocsPres(x, z).find(b => b.mat && !b.mort && y > b.y0 - .4 && y < b.y1 + .4 && dansBloc(b, x, z, .4)); return b ? b.mat : null; };
function abimeMat(m, d, par) { if (m.mort) return; if (invite()) { R.tous('mat', m.k, d); return; } const cote = m.pv - d <= 0 ? (Monde.eauP.a > .15 || !par ? S.nau.sens : par.x < m.x ? 1 : -1) : 0; if (R.hote) R.tous('mat', m.k, m.pv - d, cote, num(par)); useMat(m, m.pv - d, cote, par); }
function useMat(m, pv, cote, par) {
  if (m.mort) return; m.pv = pv; m.g.rotation.z = hasard(-.006, .006); if (!m.dit && pv < PV_MAT / 2) { m.dit = true; Sons.joue('craque', attenue(m) * .7); eclat(m.x, m.y + 2, m.z, ['#d79a5c', '#a96b35'], 12, 5, .2); if (S.moi && hypot(S.moi.x - m.x, S.moi.z - m.z) < 25) message('Le mât craque !'); }
  if (pv > 0) return; m.mort = true; m.t = 0; m.cote = cote || 1; m.par = par; for (const b of m.blocs) b.mort = true; for (const p of S.persos) if (p.vivant && ((p.grimpe && p.grimpe.mat === m) || (p.support && p.support.mat === m))) { p.effondre = par && par !== p ? par : null; p.grimpe = null; }
  for (const c of S.coffres) if (c.y > m.y + 5 && hypot(c.x - m.x, c.z - m.z) < 5) c.chute = true; // le coffre de la hune tombe sur le pont, même ouvert
  for (const c of Monde.constructions) if (c.surMat === m) { c.chute = c.bascule = .35; c.casseur = par; } // et les planches qui s'appuyaient dessus
  S.nau.abattus++; if (!invite() && S.nau.choc) S.nau.av = min(1, S.nau.av + MAT_AVANCE); annonce('Un mât tombe ! Ça coule plus vite !'); Sons.joue('craque'); eclat(m.x, m.y + 1.5, m.z, ['#d79a5c', '#a96b35', '#fff0d2'], 22, 7, .28, .9);
}
function majMat(m, dt) { // il bascule sur le côté, écrase ce qui est dessous, puis part à la mer
  const avant = m.t; m.t += dt; const k = min(1, m.t / 1.7); m.g.rotation.z = -m.cote * k * k * 1.5;
  if (avant < 1.7 && m.t >= 1.7) { S.tremble = max(S.tremble, .7 * attenue(m) + .1); Sons.joue('iceberg', attenue(m) * .6); for (let i = 1; i < 6; i++) eclat(m.x + m.cote * i * 4.4, m.y + .6, m.z, ['#fff0d2', '#d79a5c'], 7, 5, .22);
    if (!invite()) { for (const p of S.persos) if (p.vivant && !p.plane && abs(p.z - m.z) < 1.9 && (p.x - m.x) * m.cote > .8 && (p.x - m.x) * m.cote < 27 && p.y > m.y - 1 && p.y < m.y + 3) { p.cause = 'mat'; blesse(p, 35, m.par && m.par !== p ? m.par : null); if (p.vivant) souleve(p, 6, 0, p.z < m.z ? -7 : 7, true); } for (const c of Monde.constructions.slice()) if (abs(c.z - m.z) < 2.6 && (c.x - m.x) * m.cote > 0 && (c.x - m.x) * m.cote < 28 && c.y > m.y - 1 && c.y < m.y + 6) abime(c, PV_PLANCHE, m.par); } }
  if (m.t > 3.4) { m.g.position.x += m.cote * dt * 9; m.g.position.y -= dt * 4; } if (m.t > 7) { m.g.visible = false; m.g.position.x = m.x; }
}
/* explosions et feu */
const geoBraise = new T.CylinderGeometry(1, 1, .05, 22), matBraise = new T.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: .4, depthWrite: false }), geoAlerte = new T.RingGeometry(.82, 1, 36).rotateX(-PI / 2), RAYON_BOUM = 5.5, MAX_FEUX = 30;
function montreAlerte(x, y, z) { const g = new T.Group(), m = new T.Mesh(geoAlerte, new T.MeshBasicMaterial({ color: '#ff3b2a', transparent: true, opacity: .85, side: T.DoubleSide, depthWrite: false })), f = new T.Mesh(geoBraise, matBraise); g.add(m, f); g.position.set(x, y + .12, z); scene.add(g); const o = { x, y, z, g, m, t: 1.7, bip: 0 }; S.alertes.push(o); Sons.joue('meche', attenue(o)); }
function montreDetone(x, y, z) { const o = { x, z }; eclat(x, y + 1, z, ['#ffd23c', '#ff6a2a', '#fff3d6', '#5b4a45'], 34, 10, .42, .9); Sons.joue('boum', max(.12, attenue(o))); S.tremble = max(S.tremble, .7 * attenue(o)); }
function detone(x, y, z) {
  R.tous('detone', rond2(x), rond2(y), rond2(z)); montreDetone(x, y, z);
  for (const p of S.persos) if (p.vivant && !p.plane) { const d = hypot(p.x - x, p.y - y, p.z - z); if (d >= RAYON_BOUM || (d > 1 && !traitLibre(x, y + .8, z, p.x, p.y + 1.2, p.z))) continue; const k = 1 - .6 * d / RAYON_BOUM, l = hypot(p.x - x, p.z - z) || 1; p.cause = 'boum'; blesse(p, SOUFFLE_BOUM[S.cle] * k, null); if (p.vivant) souleve(p, 7, (p.x - x) / l * 8 * k, (p.z - z) / l * 8 * k, k > .5); }
  souffleMines(x, y + .5, z, 4.5, null); for (const m of Monde.mats) if (!m.mort && hypot(m.x - x, m.z - z) < 4 && abs(y - m.y) < 4) abimeMat(m, PV_MAT / 2, null);
  for (const c of Monde.constructions.slice()) { const d = loinDe(c, x, y + .5, z); if (d < 4.5) abime(c, d < 3 ? PV_PLANCHE : 25, null); } feuPartout(x, y, z, hasard(16, 24));
}
function feuPartout(x, y, z, vie) { if (S.feux.length >= MAX_FEUX) return; R.tous('feu', rond2(x), rond2(y), rond2(z), rond2(vie)); allume(x, y, z, vie); }
function allume(x, y, z, vie) { S.feux.push({ x, y, z, t: 0, vie, r: .3, seme: hasard(3.5, 6) }); } // dessiné par feu.js
const descend = (o, dt) => { const s = appui(o.x, o.y + .5, o.z).y; if (o.y > s + .02) o.y = max(s, o.y - 9 * dt); }; // si ce qui le portait a cédé, le feu tombe aussi
function majFeux(dt) {
  for (let i = S.alertes.length - 1; i >= 0; i--) { const o = S.alertes[i]; o.t -= dt; descend(o, dt); o.g.position.y = o.y + .12; const k = max(0, o.t / 1.7); o.g.scale.set(RAYON_BOUM * (.35 + .65 * k), 1, RAYON_BOUM * (.35 + .65 * k)); o.g.visible = o.t % .24 > .06; if (o.t <= 0) { scene.remove(o.g); S.alertes.splice(i, 1); if (!invite()) detone(o.x, o.y, o.z); } }
  for (let i = S.feux.length - 1; i >= 0; i--) {
    const o = S.feux[i]; o.t += dt; descend(o, dt); const reste = o.vie - o.t; o.r = min(2.3, .6 + o.t * .5) * min(1, max(.1, reste / 2));
    if (reste <= 0 || eauEn(o.x, o.y + .5, o.z) > o.y + .3) { S.feux.splice(i, 1); continue; } if (invite()) continue;
    if ((o.seme -= dt) <= 0) { o.seme = hasard(5, 9); const a = Math.random() * 6.283, x = o.x + sin(a) * 2.8, z = o.z + cos(a) * 2.8, y = appui(x, o.y + .6, z).y; if (abs(y - o.y) < .7 && !solide(x, y + .8, z) && dedansNef(x, z, 1) && traitLibre(o.x, o.y + 1, o.z, x, y + 1, z) && !S.feux.some(q => abs(q.y - y) < 2 && hypot(q.x - x, q.z - z) < 2)) feuPartout(x, y, z, hasard(10, 17)); } // le feu gagne du terrain
    for (const p of S.persos) if (p.vivant && !p.plane && !(p.feu > S.temps) && hypot(p.x - o.x, p.z - o.z) < o.r + .25 && p.y > o.y - .6 && p.y < o.y + 1.5) { p.feu = S.temps + .5; p.cause = 'feu'; blesse(p, BRULURE[S.cle] * .5, null); eclat(p.x, p.y + .8, p.z, ['#ff6a2a', '#ffd23c'], 4, 3, .14); }
  }
}
/* adversaires : quitter ce qui va être noyé, s'écarter du feu et des cercles rouges */
const vaNoyer = b => { const N = S.nau; return b.eau > .6 || (N.choc && (N.av < 1 || N.sombre) && surEau(plansEau(N.sombre ? N.av + .05 : min(1, N.av + (b.y < NEF.P2 - 2 ? .17 : .09)), N.sens), b.x, b.y + .5, b.z) > b.y - .1); };
function fuitFeu(b) {
  const I = b.ia; if (I.fuiteT > S.temps) return I.fuiteD; let m = null, bd = 1e9; for (const o of S.alertes) { const d = hypot(b.x - o.x, b.z - o.z); if (abs(o.y - b.y) < 4 && d < RAYON_BOUM + 1 && d < bd && b.car !== CARACTERES.debutant) { bd = d; m = o; } } for (const o of S.feux) { const d = hypot(b.x - o.x, b.z - o.z) - o.r; if (abs(o.y - b.y) < 2 && d < 1.1 && d < bd) { bd = d; m = o; } } if (!m) return null;
  const a0 = Math.atan2(b.x - m.x, b.z - m.z); for (const k of [0, .6, -.6, 1.2, -1.2, 1.8, -1.8]) { const a = a0 + k, x = b.x + sin(a) * 3, z = b.z + cos(a) * 3; if (solide(x, b.y + 1, z) || b.y - appui(x, b.y + .6, z).y > 7 || S.feux.some(o => abs(o.y - b.y) < 2 && hypot(o.x - x, o.z - z) < o.r + .4)) continue; I.fuiteT = S.temps + .45; return I.fuiteD = [sin(a), cos(a)]; } return null;
}
/* affichage propre au bateau */
function chronoBateau(p) { const N = S.nau, s = max(0, Math.ceil(HEURE_CHOC - S.temps)), eau = horsZone(p) && p.vivant, c = $('chrono'); c.textContent = eau ? (glace(p) ? 'L\'eau est glacée !' : 'Sors la tête de l\'eau !') : !N.choc ? (s > 11 ? 'En mer' : `Iceberg : ${s} s`) : N.fini ? (N.sombre ? 'Le bateau disparaît !' : 'Gare aux explosions !') : `Ça coule : ${Math.round(N.av * 100)} %`; c.classList.toggle('alerte', eau || (N.alerteDite && !N.choc) || N.fini); }
function fondBateau(c) {
  c.fillStyle = '#2aa9bd'; c.fillRect(0, 0, CW, CW); const trace = d => { c.beginPath(); for (let z = NEF.A; z <= NEF.B; z += 2) c.lineTo(sx(demiCoque(z) + d), sy(z)); for (let z = NEF.B; z >= NEF.A; z -= 2) c.lineTo(sx(-demiCoque(z) - d), sy(z)); c.closePath(); c.fill(); };
  c.fillStyle = '#7a4a28'; trace(2); c.fillStyle = '#e2b27a'; trace(-1); c.fillStyle = 'rgba(110,65,35,.45)'; c.fillRect(sx(26), sy(NEF.AR) - 1.5, 52 * ech, 3); c.fillRect(sx(23), sy(NEF.AV) - 1.5, 46 * ech, 3); for (const t of Monde.niveaux[2].trous) c.fillRect(sx(t.x + t.hx), sy(t.z + t.hz), 2 * t.hx * ech, 2 * t.hz * ech); c.fillStyle = '#8a5629'; for (const m of Monde.mats) { c.beginPath(); c.arc(sx(m.x), sy(m.z), 5, 0, 7); c.fill(); }
}
function dessineEau() { // sur le plan : ce qui est déjà sous l'eau, feux et explosions
  const Q = Monde.eauP; cx.fillStyle = 'rgba(20,130,170,.72)'; if (Q.a > .02) for (let z = NEF.A; z < NEF.B; z += 4) { const l = demiCoque(z + 2), y = z <= NEF.AR - 4 || z >= NEF.AV ? NEF.P3 : NEF.P2; for (let x = -l; x < l; x += 4) if (surEau(Q, x + 2, y + 1, z + 2) > y + .2) cx.fillRect(sx(x + 4), sy(z + 4), 4 * ech + .6, 4 * ech + .6); }
  cx.fillStyle = '#ff5a2a'; for (const o of S.feux) { cx.beginPath(); cx.arc(sx(o.x), sy(o.z), 4, 0, 7); cx.fill(); } cx.strokeStyle = '#ff2a1a'; cx.lineWidth = 4; for (const o of S.alertes) { cx.beginPath(); cx.arc(sx(o.x), sy(o.z), 9, 0, 7); cx.stroke(); }
}

/* ---------- course : obstacles, drapeaux, arrivée ---------- */
function choc(p, dx, dz, force, haut) { if (p.distant) { if (R.hote) R.vers(p.lien, 'choc', dx, dz, force, haut); return; } if (p.sonne > 0 || p.bloque > 0) return; const d = hypot(dx, dz) || 1; if (Monde.bateau) { force *= PROJETTE; haut = max(haut, 7.5); p.lance = force > 6; } p.kx = dx / d * force; p.kz = dz / d * force; p.vy = haut; p.sol = false; p.support = null; p.sonne = .55; projette(p, dx, dz, force >= 11); eclat(p.x, p.y + 1, p.z, ['#ffe46b', '#ffffff'], 9, 5, .14); Sons.joue('boing', p.moi ? 1 : attenue(p) * .6); }
/* ---------- bousculade : deux corps qui se touchent se repoussent ---------- */
const CORPS = .95; // distance entre deux personnages au contact
const surPlanche = p => (p.support && p.support.ampl) || (S.course && Monde.parcours[p.ia.k] && Monde.parcours[p.ia.k].mob); // sur une planche volante, ou en train de l'attendre
function bousculade() {
  const L = S.persos, doux = { facile: .6, normal: .8, costaud: 1 }[S.cle];
  for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) {
    const a = L[i], b = L[k]; if (!a.vivant || !b.vivant || a.plane || b.plane || abs(a.y - b.y) > 1.6) continue;
    let nx = b.x - a.x, nz = b.z - a.z, d = hypot(nx, nz); if (d >= CORPS) continue;
    if (d < .02) { const u = Math.random() * 2 * PI; nx = sin(u); nz = cos(u); d = 1; } nx /= d; nz /= d;
    const e = (CORPS - min(d, CORPS)) * .3, va = a.rx * nx + a.rz * nz, vb = b.rx * nx + b.rz * nz, elan = va - vb;
    if (a.distant && b.distant) continue; // chaque appareil ne déplace que les siens
    if (!a.distant) { a.x -= nx * e; a.z -= nz * e; pousseHorsMurs(a, .42); } if (!b.distant) { b.x += nx * e; b.z += nz * e; pousseHorsMurs(b, .42); }
    if (elan < .5) continue;
    // entre adversaires, le choc est amorti : sinon ils se feraient tous tomber dans les passages étroits
    const f = BOUSCULADE * min(14, 3 + elan * .95) * (surPlanche(a) || surPlanche(b) ? .5 : 1) * (a.humain || b.humain ? 1 : .5), fa = f * (a.humain ? doux : 1), fb = f * (b.humain ? doux : 1);
    if (!a.distant) { a.kx -= nx * fa; a.kz -= nz * fa; } if (!b.distant) { b.kx += nx * fb; b.kz += nz * fb; } a.rx -= nx * fa; a.rz -= nz * fa; b.rx += nx * fb; b.rz += nz * fb;
    secoue(a, -nx, -nz, min(f, 14)); secoue(b, nx, nz, min(f, 14));
    if (f > 3) { const [p, v] = va > -vb ? [a, b] : [b, a]; v.pousseur = p; v.tPousse = S.temps; if (f > 7 && v.sol && !v.distant) { v.vy = v.humain ? 2.5 : 4; v.sol = false; v.support = null; } if (!v.distant && !aTerre(v)) { const s = v === b ? 1 : -1; if (S.course && f > 11 && !(v.debout > S.temps) && Math.random() < .4 * (v.humain ? doux : 1)) projette(v, nx * s, nz * s, true); else if (!v.geste) fait(v, 1, .45); } } // un vrai choc décolle celui qui le reçoit
    if (f > 2.5 && !(max(a.tBruit || 0, b.tBruit || 0) > S.temps)) { a.tBruit = b.tBruit = S.temps + .35; eclat((a.x + b.x) / 2, a.y + 1.1, (a.z + b.z) / 2, '#ffffff', 4, 3, .1, .35); Sons.joue('choc', a.moi || b.moi ? 1 : attenue(a) * .5); }
  }
}
const secoue = (p, x, z, f) => { const A = p.A, s = sin(p.a), c = cos(p.a); if (!A) return; A.vx += (x * s + z * c) * f * .55; A.vz -= (x * c - z * s) * f * .55; }; // le corps bascule sous le choc
function majObstacles(dt, t) {
  for (const b of Monde.mobiles) { const x = (b.x0 || 0) + sin(t * b.w + b.phi) * b.ampl; b.dx = x - b.x; b.x = x; b.m.position.x = x; }
  for (const b of Monde.dalles) { // dalles : elles tremblent, tombent, puis reviennent
    if (b.mort) { b.t -= dt; if (b.t > 2) b.m.position.y -= dt * 14; else b.m.visible = false; if (b.t <= 0) { b.mort = false; b.m.visible = true; b.m.position.y = b.base; b.act = 0; b.m.rotation.z = 0; } }
    else if (b.act > 0) { b.act -= dt; b.m.rotation.z = sin(b.act * 60) * .03; if (b.act <= 0) { b.mort = true; b.t = 2.6; Sons.joue('casse', attenue(b) * .5); } }
  }
  if (Monde.dalles.length && S.etat === 'jeu') for (const p of S.persos) if (p.sol && p.support && p.support.tombe && !p.support.act) { p.support.act = 1.1; if (R.actif) R.tous('dalle', Monde.dalles.indexOf(p.support)); }
  for (const o of Monde.obstacles) {
    if (o.type === 'boule') { const u = (t / o.T + o.phi) % 1; o.bz = o.z1 - u * (o.z1 - o.z0); o.by = o.y1 + (o.y0 - o.y1) * u + o.r; o.m.position.set(o.x, o.by, o.bz); o.m.rotation.x = -u * (o.z1 - o.z0) / o.r; }
    else if (o.type === 'vent') { o.on = sin(t * 1.35 + o.phi) > -.15; o.m.rotation.z += dt * (o.on ? 16 : 2); o.v.visible = o.on; o.v.position.x = -o.dir * -.5 + ((t * 9) % 2) * o.dir; }
    else if (o.type === 'barre') { o.a = (o.a + o.w * dt) % (2 * PI); o.m.rotation.y = o.a; } else { o.a = 1.05 * sin(t * o.w + o.phi); o.m.rotation.z = o.a; o.bx = sin(o.a) * o.L; o.by = o.y - cos(o.a) * o.L; o.sens = cos(t * o.w + o.phi) > 0 ? 1 : -1; }
    if (S.etat !== 'jeu') continue;
    for (const p of S.persos) {
      if (p.distant || abs(p.z - o.z) > o.L + 2 || p.sonne > 0) continue;
      if (o.type === 'boule') { if (hypot(p.x - o.x, p.y + .9 - o.by, p.z - o.bz) < o.r + .5) choc(p, (p.x - o.x) * .6 || .2, -1, 11, 6); continue; }
      if (o.type === 'vent') { if (o.on && abs(p.z - o.z) < 2.9 && p.y < o.y + 5) p.x += o.dir * o.f * dt; continue; }
      if (o.type === 'marteau') { if (hypot(p.x - o.bx, p.y + .9 - o.by, p.z - o.z) < o.r + .6) choc(p, o.sens, .1, 15, 6); continue; }
      const dx = p.x - o.x, dz = p.z - o.z; if (p.y > o.y + .4 || p.y + 1.8 < o.y - .4) continue;
      for (let k = 0; k < o.bras; k++) { const a = o.a + k * 2 * PI / o.bras, l = dx * sin(a) + dz * cos(a), q = dx * cos(a) - dz * sin(a); if (l > .5 && l < o.L + .3 && abs(q) < .78) { choc(p, cos(a) * Math.sign(o.w) + sin(a) * .5, -sin(a) * Math.sign(o.w) + cos(a) * .5, 10, 7); break; } }
    }
  }
  for (const b of Monde.blocs) if (b.touche && !b.mort) { if (R.actif && b.touche !== R) R.tous('porte', Monde.blocs.indexOf(b)); b.mort = true; b.m.visible = false; eclat(b.x, b.y0 + 2.5, b.z, ['#ff9b2f', '#ffc06b', '#fff3d6'], 24, 7, .3, .9); Sons.joue('casse', attenue(b)); b.touche = null; }
}
function renait(p, assomme = false) { // retour au dernier drapeau ; même règle pour les joueurs et les adversaires
  if (p.distant) { p.pv = 100; if (R.hote) R.vers(p.lien, 'renait', assomme); return; }
  const e = Monde.etapes[p.etape]; eclat(p.x, max(p.y, e.bas - 6) + 1, p.z, '#bff6ff', 12, 5, .25); p.x = hasard(-3, 3); p.z = e.z + hasard(0, 1); p.y = e.y + 2.5; p.vy = 0; p.kx = p.kz = p.mx = p.mz = 0; p.pv = 100; p.sonne = p.gele = p.geste = 0; p.support = null; p.sol = false; p.bloque = assomme ? BULLE_DRAPEAU : 0; eclat(p.x, p.y + 1, p.z, '#bff6ff', 12, 4, .2); p.ia.k = Monde.parcours.findIndex(w => w.z > p.z); p.ia.x = undefined; if (p.moi) { message('Retour au dernier drapeau !', 1.8); Sons.joue('dodo'); }
}
const rangCourse = p => { const i = S.arrives.indexOf(p); return i >= 0 ? i + 1 : S.arrives.length + 1 + S.persos.filter(o => o !== p && !S.arrives.includes(o) && o.z > p.z).length; };
function chutePoussee(p) { const q = p.pousseur; if (q && S.temps - p.tPousse < 5) { q.score++; proclame(q, `${p.nom} est tombé !`); } p.pousseur = null; }
function majCourse(dt) {
  for (const p of S.persos) {
    if (invite() && !p.moi) continue;
    const E = Monde.etapes; while (p.sol && p.etape < E.length - 1 && p.z > E[p.etape + 1].z) { p.etape++; p.yEtape = E[p.etape].y; if (p.moi) message(E[p.etape].nom, 1.8); }
    if (!p.distant && p.y < E[p.etape].bas - 9) { if (invite()) R.tous('tombe'); else chutePoussee(p); renait(p); }
    if (!invite() && p.z > Monde.arrivee && p.y > p.yEtape - 1 && !S.arrives.includes(p)) {
      if (R.actif) { R.tous('arrive', num(p)); if (!S.arrives.length) S.limite = FIN_COURSE; montreArrivee(p); if (S.persos.every(o => !o.humain || S.arrives.includes(o))) finPourTous(); continue; }
      S.arrives.push(p); eclat(p.x, p.y + 2, p.z, ['#ffd23c', '#f0563f', '#17a7a0'], 26, 7, .2, 1.2);
      if (p.moi) finit(S.arrives.length); else if (!S.finie) { journal(`${p.nom} est arrivé`); if (S.arrives.length === 1) { S.limite = FIN_COURSE; annonce(`${p.nom} arrive en premier !`); message(`Finis ta course : il te reste ${FIN_COURSE} secondes.`, 6); Sons.joue('zone'); } }
    }
  }
  if (S.limite > 0 && !S.finie && !invite()) { S.limite -= dt; if (S.limite <= 0) { if (R.actif) finPourTous(); else finit(rangCourse(S.moi)); } }
}
function montreArrivee(p) { // course à plusieurs
  if (S.arrives.includes(p)) return; S.arrives.push(p); const n = S.arrives.length; eclat(p.x, p.y + 2, p.z, ['#ffd23c', '#f0563f', '#17a7a0'], 26, 7, .2, 1.2);
  if (p.moi) { annonce(n === 1 ? 'Tu arrives en premier !' : `Tu arrives ${n}e !`); message('Bravo ! On attend les autres joueurs.', 6); Sons.joue('gagne'); } else { journal(`${p.nom} est arrivé`); if (n === 1) { annonce(`${p.nom} arrive en premier !`); message(`Finis ta course : il te reste ${FIN_COURSE} secondes.`, 6); Sons.joue('zone'); } }
}
function penseCourse(b, dt) {
  const I = b.ia, parc = Monde.parcours; b.cible = null; let w = parc[I.k];
  if (!w) { b.mx = b.mz = 0; return; }
  if (I.x === undefined) { const xs = w.xs || [0]; let c = xs; if (w.voisin || w.garde || w.rebond) c = xs.slice().sort((m, n) => abs(m - b.x) - abs(n - b.x)).slice(0, w.voisin ? 2 : 1); if (w.porte && I.refus) c = xs.filter(x => !I.refus.includes(x)); I.x = c[Math.random() * c.length | 0] || 0; I.t = 0; }
  const tx = w.mob ? w.mob.x : I.x; let dx = tx - b.x, dz = w.z - b.z;
  if (w.mob ? b.support === w.mob && dz < 1.5 : dz < .7) { I.k++; I.x = undefined; if (!w.porte) I.refus = null; return; }
  const d = hypot(dx, dz) || 1; dx /= d; dz /= d; let v = 1; if (w.rebond && !b.sol) v = min(1, d * .7);
  for (const o of Monde.obstacles) if (o.type === 'boule' && o.bz > b.z - 1 && o.bz - b.z < 7 && abs(o.x - b.x) < 2.3) { dx = o.x > b.x || b.x > 6 ? -.95 : .95; if (b.x < -6) dx = .95; dz = .3; if (o.bz - b.z < 2.6 && b.sol) saute(b); } // esquiver les boules
  if (w.porte && abs(b.x - I.x) > 1.2 && dz * d < 5) { dx = Math.sign(I.x - b.x); dz = dz * d < 2.6 ? -.35 : 0; } // on se place devant la porte
  if (w.porte) { I.t += dt; if (I.t > 2.6 + d * .12) { (I.refus = I.refus || []).push(I.x); if (I.refus.length > 3) I.refus = []; I.x = undefined; return; } }
  if (w.mob && b.sol && b.support !== w.mob && (w.mob.z - w.mob.hz) - b.z < 3.6 && abs(w.mob.x + w.mob.dx / max(dt, .001) * .5 - b.x) > 2.1) v = 0; // attendre la planche
  for (const o of Monde.obstacles) {
    if (abs(o.z - b.z) > o.L + 1) continue;
    if (o.type === 'marteau') { const e = o.z - b.z; if (e > 1.6 && e < 3 && (I.prudence = I.prudence ?? Math.random()) < .7 && abs(o.bx) < 5.5 && Math.sign(o.bx) !== o.sens) v = 0; }
    else if (o.type === 'barre' && b.sol) { const ax = b.x - o.x, az = b.z - o.z; for (let k = 0; k < o.bras; k++) { const a = o.a + k * 2 * PI / o.bras, l = ax * sin(a) + az * cos(a), q = (ax * cos(a) - az * sin(a)) * Math.sign(o.w); if (l > .5 && l < o.L + 1 && q > .4 && q / (abs(o.w) * l) < .3 && !(I.rate > S.temps)) { if (Math.random() < .72) saute(b); else I.rate = S.temps + 1; } } }
  }
  if (w.dalles) { // viser une dalle encore solide, sinon attendre sur la terre ferme
    const tient = i => { const q = w.dalles[i]; return !q.mort && !(q.act > 0 && q.act < .55); };
    if (!tient(w.xs.indexOf(I.x))) { const c = w.xs.filter((x, i) => tient(i) && abs(x - b.x) < 7).sort((m, n) => abs(m - b.x) - abs(n - b.x)); if (c.length) I.x = c[0]; else if (b.sol && !(b.support && b.support.tombe) && dz * d < 4) v = 0; }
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
const geoBallon = fusion([P(BOULE, '#54d06a', 0, 0, 0, 1), P(TORE(1, .1), '#ffffff'), P(TORE(1, .1), '#ffd23c', 0, 0, 0, 1, 1, 1, 0, PI / 2)]), geoGant = fusion([P(LOBE, '#e0452f', 0, 0, .1, 1, .9, 1), P(LOBE, '#e0452f', .8, .2, -.2, .4, .4, .6), P(TUBE, '#ffffff', 0, 0, -.9, .65, .4, .65, PI / 2), ...[0, 1, 2, 3].map(i => P(TORE(.42, .09), '#c8d2dc', 0, 0, -1.4 - i * .5))]);
const geoAbeille = fusion([P(PETITE, '#ffd23c', 0, 0, 0, .8, .75, 1.1), P(TUBE, '#22252e', 0, 0, .15, .8, .25, .77, PI / 2), P(TUBE, '#22252e', 0, 0, -.45, .74, .22, .7, PI / 2), P(LOBE, '#ffffff', .6, .8, 0, .7, .1, .4, 0, 0, .5), P(LOBE, '#ffffff', -.6, .8, 0, .7, .1, .4, 0, 0, -.5)]), geoVentouse = fusion([P(TUBE, '#ffd23c', 0, 0, -.6, .3, 2.6, .3, PI / 2), P(CONE, '#4fd8ff', 0, 0, .9, 1, .9, 1, -PI / 2), P(blocRond(.1, 1.4, .8, .05), '#ff7a2f', 0, 0, -1.6)]);
const geoEtoile = fusion([0, 1, 2, 3, 4].map(i => P(CONE, i % 2 ? '#ffd23c' : '#ffef9a', Math.sin(i * 1.2566) * .55, Math.cos(i * 1.2566) * .55, 0, .42, 1, .22, 0, 0, -i * 1.2566)).concat([P(PETITE, '#fff6d0', 0, 0, 0, .5, .5, .3)])), geoBouchon = fusion([P(TUBE, '#d9a066', 0, 0, 0, .75, 2, .75, PI / 2), P(TUBE, '#8a6ad8', 0, 0, -.7, .8, .3, .8, PI / 2), P(PETITE, '#ffef9a', 0, 0, -1.6, .35, .35, 1.5)]), geoVent = fusion([0, 1, 2].map(i => P(TORE(1 - i * .25, .12), '#ffffff', 0, 0, -i * .7)));
const geoFusee = fusion([ // fusée-champignon : chapeau à pois, gros yeux, ailerons, flamme
  P(LOBE, '#fff3d6', 0, 0, -.6, 1.15, 1.15, 2), P(TORE(1.08, .16), '#2fb8d8', 0, 0, -.9), P(DEMI, '#e0452f', 0, 0, .7, 1.9, 1.9, 1.9, PI / 2), P(TUBE, '#ffd9a6', 0, 0, .68, 1.8, .16, 1.8, PI / 2), ...[[0, 1.1], [1.05, .3], [-1.05, .3], [.65, -.9], [-.65, -.9]].map(([x, y]) => P(PETITE, '#ffffff', x, y, .7 + Math.sqrt(3.6 - x * x - y * y), .34, .34, .16)),
  ...[-1, 1].flatMap(c => [P(PETITE, '#ffffff', c * .5, 1, .1, .42, .5, .4), P(PETITE, '#22252e', c * .42, 1.12, .42, .2, .26, .16)]), ...[0, 1, 2].map(i => P(blocRond(.2, 1.3, 1.2, .09), '#ff8fc0', sin(i * 2.094 + PI) * 1.25, cos(i * 2.094 + PI) * 1.25, -1.9, 1, 1, 1, 0, 0, -i * 2.094 - PI)), P(CONE, '#ff7a2f', 0, 0, -3.3, .8, 2, .8, -PI / 2), P(CONE, '#ffe14d', 0, 0, -3, .5, 1.3, .5, -PI / 2)]);
const matConfettis = ['#ff6fae', '#ffd23c', '#4fd8ff', '#8ed957'].map(c => new T.MeshBasicMaterial({ color: c }));
function tire(p, dx, dy, dz) { // direction unitaire
  const w = ARMES[p.choix]; if (p.recharge > 0 || p.plane || aTerre(p) || p.grimpe || p.geste === 7) return;
  if (nageur(p) && !w.corps) { p.recharge = 1.5; if (p.moi) message('Dans l\'eau, seules les armes de corps à corps marchent.', 2); return; }
  if (w.fixe && (!p.sol || hypot(p.mx, p.mz) > .3)) return; if (w.mine) { poseMine(p); return; } p.recharge = w.cadence; if (w.corps) { cogne(p, w); return; }
  let ox = p.x + sin(p.a) * .7 - cos(p.a) * .4, oz = p.z + cos(p.a) * .7 + sin(p.a) * .4; const oy = p.y + 1.2; if (!traitLibre(p.x, oy, p.z, ox + sin(p.a) * .15, oy, oz + cos(p.a) * .15, .12)) { ox = p.x; oz = p.z; } // collé à un mur, le tir part du corps
  const but = w.guide ? (p.humain && !p.auto ? p.cible : p.ia.cible) : null, n = ++S.nTir; lance(p, p.choix, ox, oy, oz, dx, dy, dz, but, n, false);
  if (R.actif) R.tous('tir', num(p), p.choix, rond2(ox), rond2(oy), rond2(oz), rond3(dx), rond3(dy), rond3(dz), num(but), n);
}
// armes de corps à corps : tout ce qui est devant, à portée de bras, est touché
const nageur = p => !!p.nage || p.geste === 8;
const montreCoup = (p, arme) => { p.coup = DUREE_COUP; p.tTir = S.temps; Sons.joue(arme, p.moi ? 1 : attenue(p) * .6); }, DUREE_COUP = .27; // plus court que la recharge la plus rapide, pour voir chaque coup en entier
function cogne(p, w) {
  const arme = p.choix; montreCoup(p, arme); if (R.actif) R.tous('coup', num(p), arme);
  for (const e of S.persos) { if (e === p || !e.vivant || e.plane) continue; const x = e.x - p.x, z = e.z - p.z, d = hypot(x, z); if (d > w.portee || abs(e.y - p.y) > 2 || (d > .7 && abs(ecart(Math.atan2(x, z), p.a)) > w.arc)) continue;
    if (d > .7 && (!traitLibre(p.x, p.y + 1.2, p.z, e.x, e.y + 1.1, e.z, .2) || plancheEntre(p.x, p.y + 1.2, p.z, e.x, e.y + 1.1, e.z))) continue; const vx = x / (d || 1) * 20, vz = z / (d || 1) * 20; if (invite()) R.tous('touche', num(e), arme, rond2(vx), rond2(vz)); else frappe(e, p, arme, vx, vz); eclat(e.x, e.y + 1.2, e.z, ['#ffffff', w.couleur], 9, 5, .16, .4); }
  for (const m of S.mines.slice()) { const x = m.x - p.x, z = m.z - p.z, d = hypot(x, z); if (m.t > .4 && d < w.portee && abs(m.y - p.y) < 1.4 && (d < .7 || abs(ecart(Math.atan2(x, z), p.a)) < w.arc)) sauteMine(m, p); }
  const fx = p.x + sin(p.a) * w.portee, fz = p.z + cos(p.a) * w.portee, h = p.y + 1.1, c = plancheEntre(p.x, h, p.z, fx, h, fz) || plancheEntre(p.x, h, p.z, fx, p.y + .1, fz, p); if (c && c.par !== p) { abime(c, w.degats, p); eclat(fx, h, fz, '#eeb673', 6, 4, .14, .4); } else { const q = poteauEntre(p.x, h, p.z, fx, h, fz, .5, p); if (q) abimePoteau(q, w.degats, p); }
  if (Monde.mats) { const m = matEn(fx, h, fz); if (m) abimeMat(m, w.degats * .6, p); }
}
/* mines : posées au sol, elles sautent sous n'importe qui, y compris celui qui les a posées, une fois qu'il a eu le temps de s'éloigner ; elles blessent beaucoup mais n'éliminent jamais */
function poseMine(p) {
  if (!(p.mines > 0)) { p.recharge = 1.5; if (p.moi) message('Plus de mines : cherches-en dans les coffres.', 2.4); return; } if (!p.sol || p.support && p.support.mat) return; p.recharge = ARMES.mines.cadence;
  const x = p.x + sin(p.a) * 1.1, z = p.z + cos(p.a) * 1.1, a = appui(x, p.y + .6, z), y = a.y, ok = abs(y - p.y) < .9 && !solide(x, y + .5, z), X = ok ? x : p.x, Z = ok ? z : p.z, Y = ok ? y : p.y; if (Monde.bateau && eauEn(X, Y + .5, Z) > Y + .1) { dis(p, 'Pas de mine dans l\'eau.', 2); return; }
  p.mines--; if (invite()) { armesHud(); R.tous('mine', rond2(X), rond2(Y), rond2(Z)); return; } ajouteMine(p, X, Y, Z); if (p.moi) armesHud();
}
function ajouteMine(p, x, y, z) { const id = ++S.nMine; montreMine(id, x, y, z, p); if (R.hote) R.tous('mine', id, rond2(x), rond2(y), rond2(z), num(p)); }
const geoMine = fusion([P(TUBE, '#fff3d6', 0, .07, 0, .13, .14, .13), P(BOULE, '#d94a3a', 0, .13, 0, .3, .17, .3), ...[[.12, .1], [-.13, .06], [.02, -.15]].map(([x, z]) => P(PETITE, '#ffffff', x, .27, z, .05, .02, .05))]), geoTemoin = new T.SphereGeometry(.06, 8, 6);
function montreMine(id, x, y, z, par) { const g = new T.Group(), m = new T.Mesh(geoMine, matCouleurs), v = new T.Mesh(geoTemoin, new T.MeshBasicMaterial({ color: '#ff2a1a' })); v.position.y = .33; g.add(m, v); g.position.set(x, y, z); scene.add(g); S.mines.push({ id, x, y, z, par, g, v, t: 0 }); Sons.joue('pose', attenue({ x, z }) * .6); }
function oteMine(id, noyee) { const i = S.mines.findIndex(m => m.id === id); if (i < 0) return; const m = S.mines[i]; scene.remove(m.g); S.mines.splice(i, 1); if (!noyee) { eclat(m.x, m.y + .6, m.z, ['#ff6a2a', '#ffd23c', '#fff3d6', '#d94a3a'], 26, 8, .3, .7); Sons.joue('boum', attenue(m) * .7); S.tremble = max(S.tremble || 0, .35 * attenue(m)); } }
function majMines(dt) {
  for (const m of S.mines.slice()) { m.t += dt; m.v.visible = m.t < ARME_MINE_SOI ? m.t % .2 < .1 : m.t % 1.1 < .16; const s = appui(m.x, m.y + .4, m.z).y; if (m.y > s + .02) { m.y = max(s, m.y - 9 * dt); m.g.position.y = m.y; } if (invite()) continue;
    if (Monde.bateau && eauEn(m.x, m.y + .5, m.z) > m.y + .4) { oteMine(m.id, true); if (R.hote) R.tous('minee', m.id, 1); continue; }
    if (Monde.bateau && S.feux.some(f => hypot(f.x - m.x, f.y - m.y, f.z - m.z) < 1.6)) { sauteMine(m, null); continue; }
    if (m.t > ARME_MINE && S.persos.some(p => (p !== m.par || m.t > ARME_MINE_SOI) && p.vivant && !p.plane && abs(p.y - m.y) < 1.8 && hypot(p.x - m.x, p.z - m.z) < FROLE_MINE)) sauteMine(m, m.par);
  }
}
// un tir, un coup ou un souffle la fait exploser aussi : elle blesse tout le monde autour, même celui qui l'a posée, et peut faire sauter les mines voisines
function sauteMine(m, par) {
  if (!S.mines.includes(m)) return; if (invite()) { R.tous('toucheMine', m.id); return; } oteMine(m.id); if (R.hote) R.tous('minee', m.id, 0); const w = ARMES.mines;
  for (const p of S.persos) { if (!p.vivant || p.plane || nageur(p)) continue; const x = p.x - m.x, z = p.z - m.z, l = hypot(x, z), d = hypot(l, p.y - m.y); if (d > w.splash || (d > 1.2 && !traitLibre(m.x, m.y + .5, m.z, p.x, p.y + 1, p.z, .2))) continue;
    blesse(p, min(w.degats * (1 - .4 * d / w.splash), p.pv + p.bouclier - 1), p === par ? null : par, false, true); souleve(p, 9, x / (l || 1) * 6, z / (l || 1) * 6, true); dis(p, 'Une mine !', 1.6); }
  for (const c of Monde.constructions.slice()) if (loinDe(c, m.x, m.y + .3, m.z) < 1.6) abime(c, PV_PLANCHE, par); souffleMines(m.x, m.y + .3, m.z, w.splash, par);
}
function souffleMines(x, y, z, r, par) { for (const o of S.mines.slice()) if (hypot(o.x - x, o.y + .2 - y, o.z - z) < r) sauteMine(o, par); }
/* gaz : une fois touché, on perd de la vie pendant quelques secondes, comme dans la brume */
function majPoison(dt) { for (const p of S.persos) { if (!(p.gazT > 0) || !p.vivant) continue; p.gazT -= dt; if (Math.random() < dt * 9) eclat(p.x + hasard(-.4, .4), p.y + hasard(.6, 1.7), p.z + hasard(-.4, .4), ['#9fd63a', '#6fae2a'], 1, 1.4, .16, .7); if (invite()) continue; p.gazN = (p.gazN || 0) + dt; if (p.gazN >= .5) { p.gazN -= .5; blesse(p, POISON * .5, p.gazPar || null, true); } } }
function lance(p, arme, ox, oy, oz, dx, dy, dz, but, n, visuel) { // visuel : tir parti d'un autre appareil, qui décide seul de ce qu'il touche
  const w = ARMES[arme];
  const mat = matTirs[arme] || (matTirs[arme] = ['tartes', 'ballons', 'ressort', 'abeilles', 'ventouses', 'etoiles', 'lunette', 'fusee'].includes(arme) ? matCouleurs : new T.MeshBasicMaterial({ color: w.couleur, transparent: ['bulles', 'vent', 'gaz'].includes(arme), depthWrite: arme !== 'gaz', opacity: arme === 'gaz' ? .38 : arme === 'vent' ? .5 : .85 }));
  for (let i = 0; i < (w.plombs || 1); i++) {
    if (S.tirs.length > 150) break;
    const e = w.ecart, m = new T.Mesh(arme === 'tartes' ? geoTarte : arme === 'ballons' ? geoBallon : arme === 'ressort' ? geoGant : arme === 'abeilles' ? geoAbeille : arme === 'ventouses' ? geoVentouse : arme === 'etoiles' ? geoEtoile : arme === 'lunette' ? geoBouchon : arme === 'vent' ? geoVent : arme === 'fusee' ? geoFusee : PETITE, mat), t = { m, par: p, w, vie: w.meche || 0, but, x: ox, y: oy, z: oz, arme, visuel, n, vx: (dx + hasard(-e, e)) * w.vitesse, vy: (dy + hasard(-e, e)) * w.vitesse, vz: (dz + hasard(-e, e)) * w.vitesse, d: 0 };
    m.scale.setScalar(w.taille); if (arme === 'arc') { m.scale.set(.12, .12, 1.1); m.lookAt(t.vx, t.vy, t.vz); } else if (arme === 'mitrailleuse') { m.scale.set(.07, .07, .8); m.lookAt(t.vx, t.vy, t.vz); } else if (['ressort', 'ventouses', 'abeilles', 'lunette', 'vent', 'etoiles', 'fusee'].includes(arme)) m.lookAt(t.vx, t.vy, t.vz); else if (arme === 'confettis') { m.material = matConfettis[Math.random() * 4 | 0]; } m.position.set(ox, oy, oz); scene.add(m); S.tirs.push(t);
  }
  p.recul = .12; p.tTir = S.temps; Sons.joue(arme, p.moi ? 1 : attenue(p) * .6);
}
function frappe(p, par, arme, vx, vz) { // un tir direct touche quelqu'un
  const w = ARMES[arme]; blesse(p, w.degats, par); if (!p.vivant) return; if (w.poison) { if (!(p.gazT > 0)) { dis(p, 'Du gaz ! Tu perds de la vie.', 2); p.gazN = 0; if (p.distant) R.vers(p.lien, 'gaz', w.poison); } p.gazT = w.poison; p.gazPar = par; }
  if (w.gele) { dis(p, p.gele > 0 ? '' : 'Gelé ! Tu es ralenti.', 1.4); p.gele = w.gele; if (p.distant) R.vers(p.lien, 'gele', w.gele); } if (w.pousse) choc(p, vx, vz, S.course ? min(17, w.pousse) : w.pousse, w.pousse > 20 && !S.course ? 9 : 7);
}
const souleve = (p, v, dx = 0, dz = 0, fort = false) => { if (p.distant) { R.vers(p.lien, 'souleve', v, dx, dz, fort); return; } p.vy = max(p.vy, v); p.sol = false; p.support = null; p.nage = false; if (p.bloque > 0) return; if (Monde.bateau) { dx *= PROJETTE; dz *= PROJETTE; if (hypot(dx, dz) > 4) { p.lance = true; p.vy = max(p.vy, 8.5); } } p.kx += dx; p.kz += dz; projette(p, dx, dz, fort); };
function blesse(v, d, par, doux = false, reste1 = false) { // doux : gaz, sans secousse ni parade ; reste1 : ne peut pas éliminer
  if (!v.vivant || S.etat !== 'jeu' || invite() || v.bloque > 0) return; const soi = par === v; if (soi) par = null; else if (par && !par.humain && v.humain) d *= S.niveau.degats; else if (par && !par.humain) d *= ENTRE_BOTS;
  if (v.protec && (par || soi) && !doux) d *= 1 - PROTECTIONS[v.protec].pare;
  if (par && !doux && !reste1 && pareDeFace(v) && abs(ecart(Math.atan2(par.x - v.x, par.z - v.z), v.a)) < 1.1) { d *= 1 - ECU_PARE; eclat(v.x + sin(v.a) * .6, v.y + 1.1, v.z + cos(v.a) * .6, ['#ffffff', '#ffd23c'], 4, 4, .1, .3); }
  if (reste1) d = min(d, v.pv + v.bouclier - 1); if (d <= 0) return;
  const b = min(v.bouclier, d); v.bouclier -= b; v.pv -= d - b; v.flash = .15;
  if (par) { v.ia.agresseur = par; v.ia.tAgr = 3; v.dernier = { par, t: S.temps }; }
  if (par && par.moi) { chiffre(v, Math.round(d), b > 0); Sons.joue('touche'); } else if (par && par.lien) R.vers(par.lien, 'num', num(v), Math.round(d), b > 0);
  aie(v, par);
  if (S.course && par && !(v.sonne > 0)) { const x2 = v.x - par.x, z2 = v.z - par.z, n = hypot(x2, z2) || 1; if (v.distant) R.vers(v.lien, 'elan', x2 / n * 1.6, z2 / n * 1.6); else { v.kx += x2 / n * 1.6; v.kz += z2 / n * 1.6; } }
  if (v.pv <= 0) { if (S.course) { if (par) par.score++; proclame(par, `${v.nom} repart au drapeau !`); renait(v, true); } else elimine(v, par, soi, !par && !soi && Monde.bateau ? v.cause || 'eau' : false); }
}
function elimine(v, par, soi = false, chute = false) {
  montreDodo(v, par, soi, chute); if (R.hote) R.tous('dodo', num(v), num(par), soi, chute);
  if (par) par.score++; const reste = S.persos.filter(p => p.vivant).length; v.place = reste + 1;
  if (chute !== 'vide') { const y = appui(v.x, v.y + .5, v.z).y, c = creeCoffre(v.x, y, v.z, 0, true); c.pour = par && par.humain ? par : null; c.protec = v.protec; c.ecu = v.ecu; if (R.hote) R.tous('sac', c.id, v.x, y, v.z, num(c.pour)); laisseArmes(v, par); }
  if (R.actif) { if (v.humain) dis(v, `Tu finis ${v.place}e. Tu peux regarder la suite.`, 6); if (reste <= 1 || !S.persos.some(p => p.vivant && p.humain)) finPourTous(); return; }
  if (v.humain) finit(reste + 1); else if (reste === 1 && S.moi.vivant) finit(1); else if (S.suite && reste <= 1) { const g = S.persos.find(p => p.vivant); if (g) annonce(`${g.nom} gagne !`); S.tSuite = 3; }
}
function montreDodo(v, par, soi, chute) {
  if (!v.vivant) return; v.vivant = false; v.pv = 0; v.fin = 2.2; if (v.bulle) scene.remove(v.bulle); v.bulle = new T.Mesh(geoBulle, matBulle); scene.add(v.bulle); v.para.visible = false; v.M.arme.visible = false;
  eclat(v.x, v.y + 1, v.z, [v.couleur, '#ffffff', '#ffe46b'], 20, 6, .22, .9); Sons.joue('dodo', v.moi ? 1 : attenue(v));
  journal(soi ? (v.moi ? 'Tu as été pris dans ton explosion' : `${v.nom} a été pris dans son explosion`) : par ? `${par.moi ? 'Tu as' : par.nom + ' a'} ${chute === 'vide' ? 'fait tomber' : 'envoyé'} ${v.moi ? 'ton perso' : v.nom} ${chute === 'vide' ? 'dans les nuages' : 'au dodo'}` : typeof chute === 'string' ? `${v.moi ? 'Tu as' : v.nom + ' a'} ${{ eau: 'bu la tasse', feu: 'eu trop chaud', boum: 'été soufflé par une explosion', mat: 'été assommé par un mât', vide: 'disparu dans les nuages' }[chute] || 'coulé'}` : chute ? (v.moi ? 'Tu es tombé de trop haut' : `${v.nom} est tombé de trop haut`) : `${v.moi ? 'Tu es resté' : v.nom + ' est resté'} dans la brume`, par && par.moi);
  if (par && par.moi) annonce(`${v.nom} fait dodo !`); if (v.moi) lacheTout();
}
function finit(place) {
  if (S.finie) return; S.finie = place === 1 ? 2.6 : 1.8; S.place = place;
  if (place === 1) { garde.victoires++; sauve(); Sons.joue('gagne'); annonce('Victoire !'); } else Sons.joue('perdu');
}
const SOUFFLE_SOI = { facile: .3, normal: .45, costaud: .6 }; // part des dégâts que reçoit celui qui a tiré
const CASSE_PLANCHE = 2.4; // mètres entre l'explosion et la planche
function loinDe(c, x, y, z) { const [u, v] = local(c, x, z), p = min(COTE / 2, max(-COTE / 2, u)), q = min(COTE / 2, max(-COTE / 2, v)); return hypot(u - p, v - q, y - (c.type === 'rampe' ? c.y + MONTEE * (q + COTE / 2) / COTE : c.y)); }
const montreBoum = t => { if (t.arme === 'fusee') { eclat(t.x, t.y, t.z, ['#ffd23c', '#ff7a2f', '#fff3d6', '#ff8fc0'], 26, 9, .5, .8); eclat(t.x, t.y + .4, t.z, ['#ffffff', '#e0452f', '#2fb8d8'], 18, 12, .2, 1); Sons.joue('boum', attenue(t) * .8); S.tremble = max(S.tremble || 0, .4 * attenue(t)); return; } eclat(t.x, t.y, t.z, ['#ff8fc0', '#fff3d6', '#f0563f'], 22, 7, .28); Sons.joue('splash', attenue(t)); };
function explose(t) { // le souffle ne traverse pas le décor, et une planche en arrête une bonne partie ; celui qui a tiré est touché aussi
  montreBoum(t); if (invite()) { R.tous('explose', t.arme, t.x, t.y, t.z, t.touche ? t.touche.id : 0, t.n); return; } if (R.hote) R.autres(t.par.lien, 'boum', num(t.par), t.n, t.x, t.y, t.z, t.arme);
  for (const p of S.persos) if (p.vivant && !p.plane && !nageur(p)) {
    const d = hypot(p.x - t.x, p.y + .9 - t.y, p.z - t.z); if (d >= t.w.splash) continue;
    if (d > .8 && !traitLibre(t.x, t.y, t.z, p.x, p.y + .9, p.z, .3) && !traitLibre(t.x, t.y, t.z, p.x, p.y + 1.6, p.z, .3)) continue;
    const abri = plancheEntre(t.x, t.y, t.z, p.x, p.y + .9, p.z) ? .35 : 1, moi = p === t.par ? SOUFFLE_SOI[S.cle] : 1;
    blesse(p, t.w.degats * (1 - .55 * d / t.w.splash) * abri * moi, t.par); if (!p.vivant) continue; { const ex = p.x - t.x, ez = p.z - t.z, l = hypot(ex, ez) || 1, f = (p === t.par ? 2 : 6) * (1 - .5 * d / t.w.splash) * abri; souleve(p, p === t.par ? 7 : 5, ex / l * f, ez / l * f, p !== t.par && abri === 1 && d < t.w.splash * .6); }
  }
  if (S.mines.length) souffleMines(t.x, t.y, t.z, t.w.splash, t.par);
  if (Monde.mats) for (const m of Monde.mats) if (!m.mort && t.y > m.y - 1 && t.y < m.haut && hypot(t.x - m.x, t.z - m.z) < t.w.splash) abimeMat(m, t.w.degats, t.par);
  for (const c of Monde.constructions.slice()) { // une planche proche casse d'un coup, même occupée ; plus loin, elle est seulement abîmée
    if (c.par === t.par && c !== t.touche) continue; const o = c.poteau, e = o ? hypot(t.x - c.x, t.y - min(o.haut, max(o.bas, t.y)), t.z - c.z) : 99; if (e < CASSE_PLANCHE) abimePoteau(c, PV_POTEAU, t.par); else if (e < t.w.splash) abimePoteau(c, 20, t.par);
    const d = loinDe(c, t.x, t.y, t.z); if (d < CASSE_PLANCHE) abime(c, PV_PLANCHE, t.par); else if (d < t.w.splash) abime(c, 28, t.par);
  }
}
function abimePoteau(c, d, par) { // le poteau s'amincit, puis cède : sa planche bascule, avec tout ce qui repose dessus
  const p = c.poteau; if (!p || p.pv <= 0) return; if (invite()) { R.tous('abime', c.id, d, 1); return; } usePoteau(c, p.pv - d, par); if (R.hote) R.tous('usure', c.id, 1, p.pv, num(par));
}
function usePoteau(c, pv, par) {
  const p = c.poteau; if (!p || p.pv <= 0) return; p.pv = pv; c.casseur = par; const e = 1.35 * (.45 + .55 * max(0, p.pv / PV_POTEAU)); p.m.scale.x = p.m.scale.z = e;
  if (p.pv <= 0) { p.m.visible = false; c.chute = c.bascule = .3; eclat(c.x, (p.bas + p.haut) / 2, c.z, ['#fff0d2', '#e8cf9a'], 12, 4, .18); Sons.joue('casse', attenue(c) * .7); }
}
function poteauEntre(x0, y0, z0, x1, y1, z1, rayon, sauf) { // un tir touche-t-il un poteau ? (sauf ceux de « sauf »)
  const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz;
  return Monde.constructions.find(c => { const p = c.poteau; if (!p || p.pv <= 0 || (sauf && c.par === sauf)) return false; const t = l2 ? min(1, max(0, ((c.x - x0) * dx + (c.z - z0) * dz) / l2)) : 0, y = y0 + (y1 - y0) * t; return y > p.bas && y < p.haut && hypot(x0 + dx * t - c.x, z0 + dz * t - c.z) < rayon; });
}
function abime(c, d, par) { if (invite()) { R.tous('abime', c.id, d, 0); return; } const pv = c.pv - d; if (R.hote) R.tous('usure', c.id, 0, pv, num(par)); use(c, pv, par); }
function use(c, pv, par) { c.pv = pv; c.casseur = par; c.mat.color.setScalar(.45 + .55 * max(0, c.pv / PV_PLANCHE)); if (c.pv <= 0) detruit(c); }
function heurteDecor(t) { // obstacles mobiles de la course : boules, marteaux, barres
  const m = t.w.taille * .6;
  return Monde.obstacles.some(o => { if (o.type === 'boule') return hypot(t.x - o.x, t.y - o.by, t.z - o.bz) < o.r + m; if (o.type === 'marteau') return hypot(t.x - o.bx, t.y - o.by, t.z - o.z) < o.r + m; if (o.type !== 'barre' || abs(t.y - o.y) > .5 + m) return false;
    const dx = t.x - o.x, dz = t.z - o.z; for (let k = 0; k < o.bras; k++) { const a = o.a + k * 2 * PI / o.bras, l = dx * sin(a) + dz * cos(a), q = dx * cos(a) - dz * sin(a); if (l > 0 && l < o.L && abs(q) < .45 + m) return true; } return false; });
}
function majTirs(dt) {
  for (let i = S.tirs.length - 1; i >= 0; i--) {
    const t = S.tirs[i], n = Math.ceil(hypot(t.vx, t.vy, t.vz) * dt / (plafonne() ? .28 : .5)), h = dt / n; let fini = false; if (Monde.iles && t.w.splash) devieTir(t, dt); // pas plus long qu'un plancher n'est épais
    for (let k = 0; k < n && !fini; k++) {
      const px = t.x, py = t.y, pz = t.z; if (t.w.chute) t.vy -= t.w.chute * h;
      if (t.but && t.but.vivant && t.d > 1.5) { const ex = t.but.x - t.x, ey = t.but.y + 1 - t.y, ez = t.but.z - t.z, e = hypot(ex, ey, ez) || 1, k = min(1, t.w.guide * h), v = t.w.vitesse; t.vx += (ex / e * v - t.vx) * k; t.vy += (ey / e * v - t.vy) * k; t.vz += (ez / e * v - t.vz) * k; }
      t.x += t.vx * h; t.y += t.vy * h; t.z += t.vz * h; t.d += hypot(t.vx, t.vz) * h;
      const boum = !!t.w.splash, coussin = !fini && rebondEn(t.x, t.y, t.z, boum ? t.w.taille * .6 : 0);
      if (t.d > t.w.portee) { fini = true; if (t.arme === 'fusee') t.d = 0; }
      else if (Monde.bateau && eauEn(t.x, t.y, t.z) > t.y) { fini = t.noye = true; if (Math.random() < .5) eclat(t.x, t.y + .1, t.z, ['#ffffff', '#9fe3ee'], 5, 3, .12, .4); }
      else if (coussin) { // champignon jaune : les explosifs rebondissent, comme les personnages
        if (!boum || (t.sauts = (t.sauts || 0) + 1) > 5) fini = true; else { const b = coussin, dx = t.x - b.x, dz = t.z - b.z, n = hypot(dx, dz) || 1, bord = py < b.y + .5; t.x = px; t.y = max(py, bord ? py : b.y + 1.35 * Math.sqrt(max(0, 1 - (n / b.R) ** 2)) + .3); t.z = pz; if (bord && t.vx * dx + t.vz * dz < 0) { const s = (t.vx * dx + t.vz * dz) / n * 1.6; t.vx -= dx / n * s; t.vz -= dz / n * s; } t.vy = max(abs(t.vy) * .9, Math.sqrt(2 * t.w.chute * 6)); b.anim = 1; Sons.joue('boing', attenue(t)); eclat(b.x, b.y + 1.3, b.z, ['#ffe14d', '#ff7a4d'], 6, 4); break; }
      }
      else if (solide(t.x, t.y, t.z) || (boum && heurteDecor(t))) {
        if (!boum && !t.visuel && Monde.mats) { const m = matEn(t.x, t.y, t.z); if (m) abimeMat(m, t.w.degats, t.par); }
        if (!t.vie) { fini = true; t.x = px; t.y = py; t.z = pz; } else { // le ballon rebondit sur la face touchée
          const enY = solide(px, t.y, pz), enX = solide(t.x, py, pz), enZ = solide(px, py, t.z), rien = !enX && !enY && !enZ; t.x = px; t.y = py; t.z = pz;
          if (enY || rien) { t.vy *= -.62; t.vx *= .8; t.vz *= .8; } if (enX || rien) t.vx *= -.6; if (enZ || rien) t.vz *= -.6; break;
        }
      }
      if (!t.noye && S.mines.length) { const m = S.mines.find(m => m.t > .4 && hypot(m.x - t.x, m.y + .2 - t.y, m.z - t.z) < .62); if (m) { fini = true; if (!t.visuel && !boum) sauteMine(m, t.par); break; } }
      if (!fini) for (const p of S.persos) { // capsule du personnage
        if (!p.vivant || p === t.par || (t.visuel && boum) || nageur(p)) continue; const y = min(max(t.y, p.y + .4), p.y + 1.6);
        if ((p.x - t.x) ** 2 + (y - t.y) ** 2 + (p.z - t.z) ** 2 < (t.par.humain ? .72 : .55) ** 2) { fini = true; if (!boum) { if (!t.visuel) { if (invite()) R.tous('touche', num(p), t.arme, rond2(t.vx), rond2(t.vz)); else frappe(p, t.par, t.arme, t.vx, t.vz); } eclat(t.x, t.y, t.z, t.w.couleur, 5, 3, .12, .4); } break; }
      }
      if (!fini) { // on tire à travers ses propres planches, sauf avec un explosif
        const c = plancheEntre(px, py, pz, t.x, t.y, t.z, boum ? null : t.par);
        if (c) { t.x = px; t.y = py; t.z = pz; eclat(t.x, t.y, t.z, '#eeb673', 4, 3, .12, .4);
          if (t.vie) { const pente = c.type === 'rampe' ? MONTEE / COTE : 0, l = hypot(1, pente), nx = -sin(c.a) * pente / l, ny = 1 / l, nz = -cos(c.a) * pente / l, v = t.vx * nx + t.vy * ny + t.vz * nz; t.vx = (t.vx - 1.6 * v * nx) * .85; t.vy = (t.vy - 1.6 * v * ny) * .95; t.vz = (t.vz - 1.6 * v * nz) * .85; break; }
          fini = true; t.touche = c; if (!boum && !t.visuel) abime(c, t.w.degats, t.par); }
        else { const q = poteauEntre(px, py, pz, t.x, t.y, t.z, (t.par.humain ? .4 : .25) + (boum ? .1 : 0), boum && t.d > 1 ? null : t.par);
          if (q) { fini = true; t.touche = q; eclat(t.x, t.y, t.z, '#fff0d2', 4, 3, .12, .4); if (!boum && !t.visuel) abimePoteau(q, t.w.degats, t.par); } }
      }
    }
    if (t.vie && !fini && (t.vie -= dt) <= 0) fini = true;
    if (fini) { if (t.noye) { if (t.visuel || !t.w.splash) { /* le tir s'éteint dans l'eau */ } else if (invite()) R.tous('tirNoye', t.n); else if (R.hote) R.autres(t.par.lien, 'tirNoye', num(t.par), t.n); } else if (t.w.splash) { if (!t.visuel) explose(t); } else if (t.d <= t.w.portee) eclat(t.x, t.y, t.z, t.w.couleur, 2, 2, .1, .3); scene.remove(t.m); S.tirs.splice(i, 1); }
    else { t.m.position.set(t.x, t.y, t.z); if (t.w.chute) t.m.rotation.x += dt * 9; else if (t.arme === 'fusee') { t.m.lookAt(t.x + t.vx, t.y + t.vy, t.z + t.vz); if ((t.fume = (t.fume || 0) - dt) < 0) { t.fume = .035; eclat(t.x, t.y, t.z, ['#ffffff', '#ffd23c', '#ffb7d5'], 1, .8, .34, .6); } } else if (t.arme === 'gaz') t.m.scale.setScalar(t.w.taille * (.7 + t.d * .34)); else if (t.arme === 'vent') t.m.scale.setScalar(t.w.taille * (1 + t.d * .09)); else if (t.but) t.m.lookAt(t.x + t.vx, t.y + t.vy, t.z + t.vz); }
  }
}

/* ---------- coffres ---------- */
function montreOuvre(c, p) { c.ouvert = true; c.t = 0; c.halo.visible = false; Sons.joue('coffre', p.moi ? 1 : attenue(c) * .5); eclat(c.x, c.y + 1, c.z, ['#ffe46b', '#4fd8ff', '#ff8fc0'], 14, 5, .14, .8); }
const faitPlace = p => { if (p.armes.length < MAX_ARMES) return; let j = p.armes.findIndex((x, i) => i > 0 && x !== p.choix && !ARMES[x].exclu); if (j < 0) j = p.armes.findIndex((x, i) => i > 0 && x !== p.choix); p.armes.splice(j, 1); };
function ouvre(c, p) {
  montreOuvre(c, p); if (R.hote) R.tous('ouvre', c.id, num(p)); p.coffres++; if (!c.sac) p.nbCoffres = (p.nbCoffres || 0) + 1;
  const dit = []; const manque = ORDRE_ARMES.filter(a => !p.armes.includes(a) && !ARMES[a].exclu);
  if (manque.length && !c.sac && (p.armes.length === 1 || Math.random() < .65)) { const a = manque[Math.random() * manque.length | 0]; faitPlace(p); p.armes.push(a); dit.push(avecPoids(a)); if (p.humain) prend(p, a); else if (Math.random() < .5) p.choix = a; }
  if (!S.course) {
    const n = c.sac ? c.protec || 0 : Math.random() < PROTEC_COFFRE ? tireProtec() : 0; if (pare(n) > pare(p.protec)) { protege(p, n); if (R.hote) R.tous('protec', num(p), n); dit.unshift(`${PROTECTIONS[n].nom} : -${Math.round(PROTECTIONS[n].pare * 100)} % de dégâts`); }
    if (!p.ecu && (c.sac ? c.ecu : Math.random() < ECU_COFFRE)) { prendEcu(p, true); if (R.hote) R.tous('ecu', num(p)); dit.unshift('Bouclier de bois, avec une arme à une main'); }
    const deja = p.armes.includes('mines'); if (!c.sac && (deja || Math.random() < CHANCE_MINES)) { if (!deja) { faitPlace(p); p.armes.push('mines'); p.mines = 0; } p.mines += MINES_COFFRE; dit.push(`+${MINES_COFFRE} mines`); if (p.moi) armesHud(); } // on trouve aussi des mines sans les avoir achetées
  }
  if (p.pv < 70 || c.sac) { p.pv = min(100, p.pv + 40); dit.push('+40 vie'); } else { p.bouclier = min(100, p.bouclier + 40); dit.push('+40 bouclier'); }
  if (!S.course) { p.planches = min(MAX_PLANCHES, p.planches + 5); dit.push('+5 planches'); } dis(p, dit.join('  ·  '));
}
function majCoffres(dt) {
  for (const c of S.coffres) {
    c.t += dt; if (c.chute) tombe(c, dt);
    if (!c.ouvert) { if (c.sac) { c.g.children[0].position.y = .15 + sin(c.t * 4) * .1; tombe(c, dt); } if (!invite()) for (const p of S.persos) if (p.vivant && !p.plane && abs(p.x - c.x) < 2 && abs(p.z - c.z) < 2 && abs(p.y - c.y) < 2 && (c.t > .6 || !c.sac) && coffrePermis(c, p)) { ouvre(c, p); c.t = 0; break; } }
    else if (c.c) c.c.rotation.x = -min(1.9, c.t * 7); else c.g.visible = false;
  }
}

/* ---------- adversaires ---------- */
function suitTour(b, dt) { // monte sa tour pièce par pièce (rampe, plateforme tournante, rampe...), puis tire d'en haut
  const I = b.ia, Q = I.tour, p = Q.p; Q.t -= dt;
  if (!Monde.constructions.includes(p) || Q.t <= 0 || horsZone(b)) { I.tour = null; return null; }
  const rampe = p.type === 'rampe', tx = p.x + (rampe ? sin(p.a) * 1.7 : 0), tz = p.z + (rampe ? cos(p.a) * 1.7 : 0), dx = tx - b.x, dz = tz - b.z, d = hypot(dx, dz);
  if (d < (Q.haut ? 1 : .6)) {
    if (Q.haut) return [0, 0];
    if (b.sol && b.support === p) {
      if (!rampe && Q.reste <= 0) { Q.haut = true; Q.t = hasard(9, 18); b.etages = max(b.etages || 0, 1); return [0, 0]; }
      if (!construit(b, rampe ? p.a : p.a + Q.sens * PI / 2)) { if (rampe) I.tour = null; else { Q.haut = true; Q.t = hasard(6, 12); } return [0, 0]; }
      Q.p = Monde.constructions[Monde.constructions.length - 1]; if (Q.p.type === 'rampe') Q.reste--; Q.t = 4;
    }
  }
  const k = min(1, d * 1.4 + .15); return [dx / (d || 1) * k, dz / (d || 1) * k];
}
// au bord d'une grande chute, un adversaire cherche un autre côté ; s'il n'y en a pas, il attend puis saute au moins haut
function eviteChute(b, dx, dz) {
  const I = b.ia, ref = b.sol ? b.y : b.yAppui, l = hypot(dx, dz), vide = (a, k = 1.3) => { const x = b.x + sin(a) * k, z = b.z + cos(a) * k; if (Monde.iles && !videEn(b, a, k)) { const h = ref - appui(x, b.y + .5, z).y; return h > 12 ? 0 : h; } return rebondEn(x, appui(x, b.y + .5, z).y + .5, z, .3) ? 0 : ref - appui(x, b.y + .5, z).y; };
  if (ref === undefined) return [dx, dz];
  const a0 = Math.atan2(dx, dz); if (vide(a0) <= CHUTE_SURE || vide(a0, 0) > CHUTE_SURE) { if (b.sol && S.temps - (I.bordA || 0) > 1.5) I.bord = 0; return [dx, dz]; }
  if (!b.sol) return [0, 0]; if (!I.bord) I.bord = S.temps; I.bordA = S.temps; const abime = Monde.iles ? CHUTE_SURE * 3 : 1e9;
  if (horsZone(b) || S.temps - I.bord > 6) { let m = a0, bas = 1e9; for (let k = 0; k < 12; k++) { const a = k * PI / 6, h = vide(a, 2.6); if (h < bas) { bas = h; m = a; } } if (bas > abime) { I.bord = S.temps - 4; return [0, 0]; } if (!horsZone(b) && bas >= CHUTE_MORTELLE && coutChute(bas) >= b.pv + b.bouclier) { I.bord = S.temps - 4; return [0, 0]; } I.ose = S.temps + 1.6; I.devie = 1.2; I.angle = m; I.bord = 0; return [sin(m), cos(m)]; }
  for (let k = 1; k < 7; k++) for (const s of [1, -1]) { const a = a0 + s * k * .5 * I.cote; if (vide(a) <= CHUTE_SURE) return [sin(a) * l, cos(a) * l]; }
  return [0, 0];
}
// sur quelle construction quelqu'un est-il perché ? (à plus de 2 m du sol)
function perchoir(e) { let m = null, mh = -1e9; for (const c of Monde.constructions) { const h = dessusConstruction(c, e.x, e.z); if (h !== null && e.y > h - .5 && e.y < h + 2.6 && h - solBas(e.x, e.z) > 2.2 && h > mh) { mh = h; m = c; } } return m || (Monde.mats && Monde.mats.find(q => !q.mort && e.y > q.y + 5 && hypot(e.x - q.x, (e.z - q.z)) < 5)) || null; }
const tient = c => c.blocs ? !c.mort : Monde.constructions.includes(c); // toujours debout ? (une planche ou un mât)
// où tirer pour le faire descendre : le poteau le plus bas qu'on voit, sinon une planche
function pointFaible(b, c) {
  if (c.blocs) { const y = max(c.y + 1.2, min(c.y + 9, b.y + 1.2)), l = hypot(b.x - c.x, b.z - c.z) || 1; return b.y > c.y - 1 && traitLibre(b.x, b.y + 1.2, b.z, c.x + (b.x - c.x) / l * 1.5, y, c.z + (b.z - c.z) / l * 1.5) ? { c, x: c.x, y, z: c.z } : null; }
  const L = []; for (; c && L.length < 14 && Monde.constructions.includes(c); c = c.base) if (c.par !== b) L.unshift(c); const oy = b.y + 1.2;
  for (const q of L) { const p = q.poteau; if (!p || p.pv <= 0) continue; const y = max(p.bas + .3, min(p.haut - .4, oy)); if (traitLibre(b.x, oy, b.z, q.x, y, q.z)) return { c: q, x: q.x, y, z: q.z }; }
  for (const q of L) { const y = q.y + (q.type === 'rampe' ? MONTEE / 2 : 0); if (traitLibre(b.x, oy, b.z, q.x, y - .3, q.z)) return { c: q, x: q.x, y, z: q.z }; } return null;
}
const saperAvec = b => { const f = a => { const w = ARMES[a]; return w.portee < 12 ? 0 : w.splash ? 200 / w.cadence : w.degats * (w.plombs || 1) / w.cadence; }; return b.armes.slice().sort((m, n) => f(n) - f(m))[0]; };
function chercheSape(b) { // quelqu'un de perché, ou caché juste derrière une planche
  const I = b.ia; let best = null, bd = 36;
  for (const e of S.persos) {
    if (e === b || !e.vivant || e.plane || (e.humain && S.temps < S.niveau.repit)) continue; const d = hypot(e.x - b.x, e.z - b.z); if (d >= bd) continue;
    if (S.persos.filter(o => o !== b && o.vivant && o.ia.sape && o.ia.sape.e === e).length >= (e.humain ? S.niveau.surJoueur : 2)) continue;
    let c = perchoir(e); if (!c && d < 22 && vueLibre(b, e)) c = plancheEntre(b.x, b.y + 1.4, b.z, e.x, e.y + 1.3, e.z, b); if (!c || c.par === b) continue;
    const p = pointFaible(b, c); if (p) { bd = d; best = { ...p, e }; }
  } if (best) { best.t = 0; best.fin = S.temps + hasard(6, 10); best.fois = I.sape && I.sape.e === best.e ? I.sape.fois : 0; } return best;
}
// un tireur de loin qui ne bouge plus : arc ou lunette en main, il a tiré depuis peu
function suitCampeur(p, dt) {
  // un joueur qui se déplace sans quitter un petit espace, quelle que soit son arme : on le compare à sa position moyenne récente
  if (p.humain && !p.plane) { if (p.centre === undefined) { p.centre = [p.x, p.z]; p.tCoin = 0; } const k = min(1, dt / 9); p.centre[0] += (p.x - p.centre[0]) * k; p.centre[1] += (p.z - p.centre[1]) * k; p.tCoin = hypot(p.x - p.centre[0], p.z - p.centre[1]) < PETIT_ESPACE ? p.tCoin + dt : max(0, p.tCoin - dt * 3); }
  if (!p.ancre || p.plane || hypot(p.x - p.ancre[0], p.z - p.ancre[1]) > 7) { p.ancre = [p.x, p.z]; p.tCampe = p.tHaut = 0; return; }
  p.tHaut = p.y - solBas(p.x, p.z) > (Monde.bateau ? 8 : Monde.iles ? 9 : 3) ? p.tHaut + dt : max(0, p.tHaut - dt * 2); // perché au même endroit, quelle que soit son arme
  if (ARMES[p.choix].pref >= 26 && S.temps - (p.tTir || -99) < 15) p.tCampe += dt; else p.tCampe = max(0, p.tCampe - dt); }
/* passerelle d'assaut : une ligne droite de rampes, puis de plateformes, depuis le sol jusqu'à celui qui est perché */
function traceVers(b, e) {
  const z = S.zone, vers = Math.atan2(b.x - e.x, b.z - e.z), fin = e.y + .1; let best = null, bs = 1e9;
  for (let k = 0; k < 16; k++) for (let plats = 1; plats < 4; plats++) {
    const a = vers + (k & 1 ? -1 : 1) * (k + 1 >> 1) * PI / 8, sx = sin(a), sz = cos(a), L = []; let bon = true, pied = null;
    for (let n = 0; n < 14 && bon && !pied; n++) {
      const rampe = n >= plats, m = 3.2 + 4 * n, y = rampe ? fin - MONTEE * (n - plats + 1) : fin, x = e.x + sx * m, q = e.z + sz * m;
      if (Monde.boite ? max(abs(x), abs(q)) > Monde.boite - 2.2 || y > 33 : hypot(x, q) > RAYON_ILE - 4) { bon = false; break; }
      if (y - solBas(x, q) > 27 || (Monde.iles && !ileEn(x, q))) { bon = false; break; }
      for (let l = -1.6; l < 2 && bon; l += .8) { const h = rampe ? y + MONTEE * (2 - l) / 4 : y, u = x + sx * l, v = q + sz * l, sol = appui(u, h + 1.3, v).y; if (sol > h + .5 && !rampe) bon = false; for (const w of [-.55, .55]) for (const g of [.9, 1.7]) if (bon && h + g > sol + .5 && solide(u + sz * w, h + g, v - sx * w)) bon = false; }
      L.push({ type: rampe ? 'rampe' : 'plateforme', x, y, z: q, a: a + PI });
      if (bon && rampe) { const u = x + sx * 2, v = q + sz * 2, sol = appui(u, y + MONTEE, v).y; if (sol > y - .3) { const d = 2 - min(3.2, max(0, (sol - y) / MONTEE * 4)) + .7; pied = { x: x + sx * d, z: q + sz * d }; if (sol < .3 && !Monde.boite && !Monde.iles || solide(pied.x, sol + 1, pied.z)) bon = false; } }
    }
    if (!bon || !pied || L.length > b.planches || hypot(pied.x - z.x, pied.z - z.z) > z.r - 3) continue;
    const c = hypot(pied.x - b.x, pied.z - b.z) + L.length * 1.5; if (c < bs) { bs = c; best = { e, ex: e.x, ez: e.z, ey: e.y, L: L.reverse(), pied, i: -1, t: 0, fin: S.temps + 6 + c / 3 }; }
  } return best;
}
const campeur = p => p.tCampe > S.niveau.campe || p.tCoin > S.niveau.campe * 1.5;
const quitteAssaut = (I, repos) => { I.pass = null; I.but = null; I.passT = S.temps + repos; };
function suitAssaut(b, dt) { // il pose chaque pièce en marchant sur la précédente
  const I = b.ia, Q = I.pass, e = Q.e; Q.t += dt; const pose1 = i => { const q = Q.L[i], base = Q.L[i - 1]; if (b.planches < 1 || Monde.constructions.some(o => hypot(o.x - q.x, o.z - q.z) < 1 && abs(o.y - q.y) < .8)) return b.planches > 0; q.base = base && Monde.constructions.includes(base) ? base : null; pieceDe(q, b); return true; };
  if (!e.vivant || hypot(e.x - Q.ex, e.z - Q.ez) > 6 || e.y < Q.ey - 3 || horsZone(b)) { quitteAssaut(I, 2); return null; }
  if (Q.i < 0) { if (S.temps > Q.fin) { quitteAssaut(I, 8); return null; } if (!b.sol || hypot(b.x - Q.pied.x, b.z - Q.pied.z) > 1.2) return null; if (!pose1(0)) { quitteAssaut(I, 8); return null; } Q.i = 0; Q.t = 0; }
  const q = Q.L[Q.i], f = q.a, x = q.x + sin(f) * 2, z = q.z + cos(f) * 2, dx = x - b.x, dz = z - b.z, reste = dx * sin(f) + dz * cos(f), h = q.y + (q.type === 'rampe' ? MONTEE * (1 - max(0, min(4, reste)) / 4) : 0);
  if (Q.t > 4 || b.y < h - 2.4 || hypot(dx - sin(f) * reste, dz - cos(f) * reste) > 2.2) { quitteAssaut(I, hasard(3, 6)); return null; }
  if (reste < 2.2 && Q.i + 1 < Q.L.length && !Q.L[Q.i + 1].id && !pose1(Q.i + 1)) { quitteAssaut(I, 8); return null; }
  if (reste < .3) { if (++Q.i >= Q.L.length) { quitteAssaut(I, 6); I.but = { x: e.x, z: e.z, y: e.y }; I.evite = null; return null; } Q.t = 0; }
  const n = hypot(dx + sin(f), dz + cos(f)) || 1; return [(dx + sin(f)) / n, (dz + cos(f)) / n];
}
// un butin au sol qui l'intéresse
const accessible = (o, b) => Monde.nav ? o.y > -20 : o.y - b.y < 1.5 || (!Monde.boite && o.y - hauteur(o.x, o.z) < 1.5); // au sol, même en haut d'une colline
const butinPermis = (o, b) => S.butins.includes(o) && !b.armes.includes(o.arme) && (b.armes.length < MAX_ARMES || !!cede(b, o.arme)) && !reserve(o, b) && accessible(o, b);
// une cachette proche : un endroit au sol que l'adversaire ne voit pas
function cachette(b, e) {
  const z = S.zone; let best = null, bs = 1e9; const a0 = Math.random() * 6.283;
  for (let k = 0; k < 18; k++) {
    const a = a0 + k * 2.4, r = 2.5 + k * .55, x = b.x + sin(a) * r, y0 = b.y, q = b.z + cos(a) * r; if (hypot(x - z.x, q - z.z) > z.r * .95) continue;
    const y = appui(x, y0 + 1, q).y; if (abs(y - y0) > 1.3 || y < .3 && !Monde.boite && !Monde.nav || solide(x, y + .8, q)) continue;
    const pres = hypot(x - e.x, q - e.z); if (pres < 5) continue; if (traitLibre(e.x, e.y + 1.5, e.z, x, y + 1.2, q, .3) && !plancheEntre(e.x, e.y + 1.5, e.z, x, y + 1.2, q)) continue;
    const s = r - min(pres, 20) * .15; if (s < bs) { bs = s; best = { x, z: q }; }
  } return best;
}
// un but au hasard dans le prochain cercle : partout, ou près du bord pour ceux qui aiment ça, plutôt du côté où il se trouve déjà
const but = (b, x, z) => Monde.iles ? endroitCiel(x, z, max(S.zone.nr, 3) * .95, S.zone.nx, S.zone.nz) || { x: b.x, z: b.z, y: b.y } : { x, z, y: 0 };
function flane(b) {
  if (Monde.bateau) { const N = S.nau; return abriNef(b, min(1, N.av + .15), N.sens, hasard(6, 60), N.av < .22 && Math.random() < .5) || { x: b.x, z: b.z, y: b.y }; }
  const I = b.ia, z = S.zone, R = max(z.nr, 2), bord = Math.random() < I.gout, a = Math.random() < .7 ? Math.atan2(b.x - z.nx, b.z - z.nz) + hasard(-1.1, 1.1) : Math.random() * 6.283, r = R * (bord ? hasard(.74, .94) : Math.sqrt(Math.random()) * .88), L = Monde.boite ? Monde.boite - 4 : 0;
  let x = z.nx + sin(a) * r, q = z.nz + cos(a) * r; if (L) { x = max(-L, min(L, x)); q = max(-L, min(L, q)); } else { const k = hypot(x, q); if (k > RAYON_ILE - 12) { x *= (RAYON_ILE - 12) / k; q *= (RAYON_ILE - 12) / k; } } return but(b, x, q);
}
// au bord du vide, dans une rafale : il s'éloigne avant qu'elle arrive, puis marche contre elle
const surCorde = b => { const o = b.support; if (!o || !o.pont) return false; const t = ((b.x - o.x0) * o.ux + (b.z - o.z0) * o.uz) / o.L; return t > o.g0 && t < o.g1; };
const sauteBot = b => { if (Monde.iles && (b.support && b.support.pont || pres1Vide(b, 3.4))) return; saute(b); }; // près du vide, un adversaire ne saute pas au hasard
function videEn(b, a, d) { // une chute dans les nuages l'attend-elle à moins de d mètres par là ? une rambarde ou une corde le retiendrait
  if (surCorde(b)) return false; for (let l = min(.45, d); ; l = min(d, l + .45)) { const x = b.x + sin(a) * l, z = b.z + cos(a) * l; if (solide(x, b.y + .9, z)) return false; if (appui(x, b.y + .5, z).y < b.y - 12) return true; if (l >= d) return false; } }
const pres1Vide = (b, d) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => videEn(b, k * PI / 4, d));
function tientBon(b, dx, dz) {
  const a = S.vent.a, f = forceVent(), k = VENT.tient[S.cle]; if (b.abrite || !(videEn(b, a, 1.5) || videEn(b, a, 3.2) || videEn(b, a, 5))) return [dx, dz]; if (!f) { if (videEn(b, a + PI, 1.5) || Math.random() > k) return [dx, dz]; return [dx * .4 - sin(a) * .7, dz * .4 - cos(a) * .7]; }
  const c = VENT.force * f / (VITESSE_BOT * S.niveau.vitesse) * k; dx -= sin(a) * c; dz -= cos(a) * c; const n = max(1, hypot(dx, dz)); return [dx / n, dz / n];
}
function pense(b, dt) {
  const I = b.ia, z = S.zone, C = b.car; if (I.gout === undefined) { I.gout = min(.95, C.bord * hasard(.5, 1.5)); I.sage = min(.95, C.prudence * hasard(.6, 1.4)); } I.t -= dt; I.tAgr -= dt; I.monte -= dt; I.devie -= dt;
  { const a = b.armes.find(x => ARMES[x].corps); if (a && !(b.recharge > 0) && S.temps > S.niveau.treve) { const e = S.persos.find(p => p !== b && p.vivant && !p.plane && hypot(p.x - b.x, p.z - b.z) < ARMES[a].portee * .85 && abs(p.y - b.y) < 1.6 && !(p.humain && S.temps < S.niveau.repit)); if (e && Math.random() < dt / S.niveau.reaction * 2) { b.a = Math.atan2(e.x - b.x, e.z - b.z); b.choix = a; tire(b, 0, 0, 1); } } // au contact : un coup, même dans l'eau
    if (b.mines > 0 && b.sol && !b.grimpe && !nageur(b) && b.armes.includes('mines') && S.temps > (I.mineT || S.niveau.repit + 4) && !I.tour && !I.pass) { I.mineT = S.temps + hasard(7, 14); if (I.cible ? hypot(I.cible.x - b.x, I.cible.z - b.z) < 18 : Math.random() < .4) { const garde1 = b.choix, r = b.recharge; b.choix = 'mines'; b.recharge = 0; tire(b, 0, 0, 1); b.choix = garde1; b.recharge = max(r, .3); } } }
  if (I.cible && (!I.cible.vivant || hypot(I.cible.x - b.x, I.cible.z - b.z) > 46)) I.cible = null;
  if (I.t <= 0) {
    I.t = hasard(.22, .42); const avant = I.cible; let score = 1e9, choix = null;
    for (const p of S.persos) {
      if (p === b || !p.vivant || p.plane || S.temps < S.niveau.treve || (nageur(p) && !(b.armes.some(a => ARMES[a].corps) && hypot(p.x - b.x, p.z - b.z) < 6)) || (I.evite === p && (!I.chasse || I.chasse.p !== p) && I.eviteT > S.temps && !(I.tAgr > 0 && I.agresseur === p))) continue; let d = hypot(p.x - b.x, p.y - b.y, p.z - b.z); if (d > 28) continue;
      if (p.humain) { if (S.temps < S.niveau.repit) continue; if (avant !== p && S.persos.filter(o => o.vivant && o.ia.cible === p).length >= S.niveau.surJoueur && I.agresseur !== p && !(I.chasse && I.chasse.p === p)) continue; }
      if (I.tAgr > 0 && I.agresseur === p) d -= 12; if (p.humain && S.niveau.traque && S.temps > S.niveau.repit + 25) d -= 7; if (p === avant) d -= 5; if (d < score && vueLibre(b, p)) { if (!plancheEntre(b.x, b.y + 1.4, b.z, p.x, p.y + 1.3, p.z, b)) { if (p === avant) I.vuA = S.temps; } else if (p !== avant || S.temps - (I.vuA || 0) > 2.5) continue; score = d; choix = p; } // caché derrière une planche : oublié après 2,5 s
    }
    if (choix && choix !== avant && !(I.chasse && I.chasse.p === choix) && !(I.tAgr > 0 && I.agresseur === choix) && hypot(choix.x - b.x, choix.z - b.z) > 9 && z.nr > 12) { // un adversaire en vue : l'affronter, ou passer au large ?
      const faible = b.pv + b.bouclier < choix.pv + choix.bouclier - 25, occupe = !!choix.ia.cible && choix.ia.cible !== b;
      if (Math.random() < C.evite * (faible ? 1.8 : 1) * (occupe ? .5 : 1)) { const e = Math.atan2(b.x - choix.x, b.z - choix.z) + hasard(-.9, .9); I.evite = choix; I.eviteT = S.temps + hasard(5, 9); const x = b.x + sin(e) * 16, q = b.z + cos(e) * 16; I.but = !Monde.bateau && hypot(x - z.nx, q - z.nz) < z.nr * .95 && (!Monde.boite || max(abs(x), abs(q)) < Monde.boite - 4) ? but(b, x, q) : flane(b); choix = avant && avant.vivant && avant !== choix ? avant : null; }
    }
    if (choix !== avant) { I.vu = 0; I.vuA = S.temps; } I.cible = choix;
    // tirer un peu, se cacher, ressortir : selon la prudence de chacun
    if (choix && !I.tour && !I.pass && !I.cache && !I.sape && b.sol && !(I.cacheT > S.temps) && z.nr > 5) {
      const touche = I.tAgr > 2.4, bas = b.pv + b.bouclier < C.fuite; if (Math.random() < I.sage * (bas ? .9 : touche ? .5 : I.rafale < 0 ? .3 : .06)) { const q = cachette(b, choix); if (q) { I.cache = { ...q, de: choix, fin: S.temps + 5, reste: bas ? hasard(2.5, 4.5) : hasard(.8, 2) }; I.poste = 0; } else I.cacheT = S.temps + 1; }
    }
    if (Math.random() < .12) I.cote *= -1;
    // meilleure arme pour la distance
    if (!choix && C.anticipe) b.choix = b.armes.filter(a => !ARMES[a].mine).sort((m, n) => (ARMES[n].allure || 1) - (ARMES[m].allure || 1))[0]; // le stratège court avec son arme la plus légère
    if (choix) { const d = hypot(choix.x - b.x, choix.z - b.z); b.choix = b.armes.filter(a => !ARMES[a].mine && (nageur(choix) ? ARMES[a].corps : !ARMES[a].corps || d < 9)).filter((a, i, l) => !ARMES[a].splash || d > ARMES[a].splash + 1.5 || l.every(x => ARMES[x].splash)).sort((m, n) => abs(ARMES[m].pref - d) - abs(ARMES[n].pref - d) + (m === 'bulles' ? 3 : 0) - (n === 'bulles' ? 3 : 0) - (ARMES[m].exclu ? 6 : 0) + (ARMES[n].exclu ? 6 : 0) + (d > ARMES[m].portee ? 30 : 0) - (d > ARMES[n].portee ? 30 : 0) - (b.ecu && ARMES[m].main1 ? 4 : 0) + (b.ecu && ARMES[n].main1 ? 4 : 0))[0] || 'bulles'; }
    const loin = (x, z2, y = b.y) => Monde.bateau ? surEau(plansEau(min(1, S.nau.av + .16), S.nau.sens), x, y + .5, z2) > y + .4 : hypot(x - z.nx, z2 - z.nz) > max(z.nr, 3) * .96;
    if (I.but && !I.but.g && !I.cible && hypot(I.but.x - b.x, I.but.z - b.z) < 2 && !loin(I.but.x, I.but.z, I.but.y) && b.sol && !(I.poste > S.temps) && z.phase < 4 && Math.random() < .25 + I.sage * .6) I.poste = S.temps + hasard(1, 2 + I.sage * 4); // arrivé : il monte la garde un moment
   
    if (!I.but || I.but.ouvert || (I.but.g && !coffrePermis(I.but, b)) || (!I.but.butin && hypot(I.but.x - b.x, I.but.z - b.z) < 2 && !(Monde.nav && abs(I.but.y - b.y) > 2.5)) || (!I.but.chasse && loin(I.but.x, I.but.z, I.but.y))) {
      let best = null, bd = 55; if (z.phase < 3) for (const c of S.coffres) { const d = hypot(c.x - b.x, c.z - b.z) + abs(c.y - b.y) * (Monde.nav ? 1 : 3); if (!c.ouvert && coffrePermis(c, b) && c.y - b.y < (Monde.boite ? 2 : 99) && d < bd && !loin(c.x, c.z, c.y)) { bd = d; best = c; } }
      I.but = best || flane(b);
    }
    // une arme laissée au sol par un éliminé
    if (I.but && I.but.butin && (!butinPermis(I.but.butin, b) || S.temps > I.but.fin)) { if (S.temps > I.but.fin) I.butinNon = I.but.butin; I.but = null; }
    if (!I.but || !I.but.butin) { let bo = null, bd = choix ? 9 : 60; for (const o of S.butins) { const d = hypot(o.x - b.x, o.z - b.z) * (ARMES[o.arme].exclu ? .5 : 1); if (d < bd && o !== I.butinNon && o.t > .8 && butinPermis(o, b) && hypot(o.x - z.x, o.z - z.z) < z.r * .97 && !loin(o.x, o.z, o.y)) { bd = d; bo = o; } } if (bo) { I.but = { x: bo.x, z: bo.z, y: bo.y, butin: bo, fin: S.temps + 6 + bd / 4 }; I.poste = 0; } }
    // blessé : le sac d'un éliminé rend de la vie
    if (b.pv < 75 && !I.tour && !I.pass) { let sac = null, bd = choix ? 9 : 55; for (const c of S.coffres) if (c.sac && !c.ouvert && c.t > .6 && coffrePermis(c, b) && accessible(c, b) && !loin(c.x, c.z, c.y)) { const d = hypot(c.x - b.x, c.z - b.z); if (d < bd) { bd = d; sac = c; } } if (sac && I.but !== sac) { I.but = sac; I.poste = 0; } }
    // déloger celui qui campe
    if (I.chasse && (!I.chasse.p.vivant || S.temps > I.chasse.fin || (I.chasse.p.tCampe < 1 && !(I.chasse.p.tCoin > 1) && !choix && !(S.niveau.traque && I.chasse.p.humain)) || b.pv + b.bouclier < C.fuite)) I.chasse = null;
    if (!I.chasse && !I.tour && !I.pass && b.sol && b.pv + b.bouclier >= C.fuite) for (const p of S.persos) {
      if (p === b || !p.vivant || (p.humain && S.temps < S.niveau.repit) || horsZone(p)) continue; const d = hypot(p.x - b.x, p.z - b.z), touche = I.tAgr > 0 && I.agresseur === p && d > 26 && ARMES[p.choix].pref >= 26;
      if (d > 110 || !(campeur(p) || touche || (p.humain && S.temps > S.niveau.repit + 25 && S.persos.filter(o => o.vivant && o.ia.chasse && o.ia.chasse.p === p).length < (S.niveau.traque || 0))) || S.persos.filter(o => o !== b && o.vivant && o.ia.chasse && o.ia.chasse.p === p).length >= S.niveau.chasseurs) continue;
      if (Math.random() < (touche ? .4 : p.humain ? .3 : .12)) { I.chasse = { p, fin: S.temps + 35, cote: Math.random() < .5 ? 1 : -1 }; I.poste = 0; I.cache = null; I.but = null; break; }
    }
    if (I.chasse && !choix && !(I.but && I.but.chasse && hypot(I.but.x - b.x, I.but.z - b.z) > 3 && S.temps < I.but.fin)) { // il s'approche en biais, pas dans l'axe du tir
      const p = I.chasse.p, d = hypot(b.x - p.x, b.z - p.z), a = Math.atan2(b.x - p.x, b.z - p.z) + I.chasse.cote * (d > 30 ? .55 : .3), r = d > 16 ? d * .7 : 5; I.but = { x: p.x + sin(a) * r, z: p.z + cos(a) * r, y: Monde.bateau ? min(p.y, NEF.P3) : Monde.iles ? p.y : 0, chasse: true, fin: S.temps + 4 };
    }
    // bâtir une passerelle jusqu'à celui qui campe en hauteur
    if (!I.tour && !I.pass && b.sol && b.planches > 3 && !(I.passT > S.temps) && S.temps > S.niveau.treve && z.phase < 4 && b.pv + b.bouclier >= C.fuite && Math.random() < S.niveau.assaut) { I.passT = S.temps + 1.5;
      const e = S.persos.filter(p => p !== b && p.vivant && !p.plane && p.tHaut > S.niveau.campe * .8 && p.y > b.y + 2.5 && !horsZone(p) && hypot(p.x - b.x, p.z - b.z) < 60 && !(p.humain && S.temps < S.niveau.repit) && S.persos.filter(o => o.vivant && o.ia.pass && o.ia.pass.e === p).length < min(2, S.niveau.chasseurs)).sort((m, n) => hypot(m.x - b.x, m.z - b.z) - hypot(n.x - b.x, n.z - b.z))[0];
      if (e) { I.pass = traceVers(b, e); if (I.pass) { I.sape = I.cache = null; I.poste = 0; } else I.passT = S.temps + 5; } }
    if (I.pass && I.pass.i < 0) I.but = { ...I.pass.pied, y: Monde.iles ? solCiel(I.pass.pied.x, I.pass.pied.z) : 0, chasse: true, fin: S.temps + 2 };
    // casser la construction de celui qui est perché ou barricadé
    if (I.sape && (!tient(I.sape.c) || !I.sape.e.vivant || S.temps > I.sape.fin || I.tour || horsZone(b) || (I.tAgr > 2 && I.agresseur !== I.sape.e && I.agresseur && hypot(I.agresseur.x - b.x, I.agresseur.z - b.z) < 14))) { const cassee = !tient(I.sape.c); I.sape = null; I.sapeT = S.temps + (cassee ? hasard(.3, 1) : hasard(3, 6)); }
    if (!I.sape && !I.tour && !I.pass && !b.plane && !I.cache && !(I.sapeT > S.temps) && S.temps > S.niveau.treve) { I.sapeT = S.temps + hasard(.8, 1.6); if (Math.random() < C.sape * S.niveau.sape) { I.sape = chercheSape(b); if (I.sape) { I.poste = 0; b.choix = saperAvec(b); } } }
    // coincé contre un pied de champignon : on contourne
    const bouge2 = hypot(b.x - I.ox, b.z - I.oz); I.coince = bouge2 < .35 && !b.plane && !(I.poste > S.temps) && !I.sape && !b.grimpe && !(I.cache && I.cache.la) && !aTerre(b) ? I.coince + 1 : 0; I.ox = b.x; I.oz = b.z;
    if (I.coince > 2) { I.devie = hasard(.5, 1); I.angle = Math.random() * 6.283; I.coince = 0; I.cache = null; sauteBot(b); if (Math.random() < .3) I.but = null; }
    // bâtir une tour pour prendre de la hauteur
    if (!I.tour && !I.pass && b.sol && C.tour && b.planches >= 4 && !(Monde.iles && (b.support && b.support.pont || pres1Vide(b, 4.5))) && !horsZone(b) && !maisonIci(b.x, b.z, 11) && S.temps > (I.tourPas || 8) && (I.cible || C.etages[1] > 2) && Math.random() < C.tour * (I.cible ? .8 : .12)) {
      const a = I.cible ? Math.atan2(I.cible.x - b.x, I.cible.z - b.z) : Math.random() * 6.283; I.tourPas = S.temps + 14;
      if (construit(b, a)) I.tour = { p: Monde.constructions[Monde.constructions.length - 1], reste: min((b.planches + 1) >> 1, Math.round(hasard(...C.etages))) - 1, sens: Math.random() < .5 ? 1 : -1, t: 4 };
    }
    // se mettre à l'abri derrière une rampe, puis s'éloigner
    if (I.cible && !I.tour && !I.pass && b.pv + b.bouclier < C.fuite && !(I.fuite > S.temps)) { I.fuite = S.temps + 9; const a = Math.atan2(I.cible.x - b.x, I.cible.z - b.z); if (b.sol && Math.random() < C.abri * 1.6) construit(b, a); I.devie = 2.4; I.angle = a + PI + hasard(-.5, .5); I.but = null; }
    else if (I.cible && !I.tour && !I.pass && b.sol && I.tAgr > 0 && b.planches && !(I.garde > S.temps) && Math.random() < C.abri * .25) { I.garde = S.temps + 7; construit(b, Math.atan2(I.cible.x - b.x, I.cible.z - b.z)); I.devie = .7; I.angle = b.a + PI / 2 * I.cote; }
  }
  let gx = I.but ? I.but.x : z.nx, gz = I.but ? I.but.z : z.nz; const noye = Monde.bateau && vaNoyer(b), urgent = horsZone(b) || noye || (!z.attente && hypot(b.x - z.x, b.z - z.z) > z.r - 5 && hypot(b.x - z.nx, b.z - z.nz) > z.nr * .95) || (C.anticipe && z.attente && z.t < 14 && z.phase < ZONES.length && hypot(b.x - z.nx, b.z - z.nz) > z.nr * .9); if (urgent) { I.cache = I.sape = I.chasse = I.pass = null; I.poste = 0; if (noye) { if (!I.abri || S.temps > I.abri.fin || hypot(I.abri.x - b.x, I.abri.z - b.z) < 1.5) { const q = abriNef(b, min(1, S.nau.av + .3), S.nau.sens); I.abri = q ? { ...q, fin: S.temps + 7 } : null; } if (I.abri) { gx = I.abri.x; gz = I.abri.z; } } else if (!I.but || hypot(I.but.x - z.nx, I.but.z - z.nz) > max(z.nr, 3) * .96) { const ex = b.x - z.nx, ez = b.z - z.nz, n = hypot(ex, ez) || 1, k = min(n, z.nr * (I.gout > .5 ? .85 : .6)) / n; gx = z.nx + ex * k; gz = z.nz + ez * k; } } // rejoindre le cercle par le plus court, sans forcément viser son centre
  const K = I.cache; if (K) { gx = K.x; gz = K.z; if (!K.la && hypot(K.x - b.x, K.z - b.z) < 1.3) { K.la = true; K.fin = S.temps + K.reste; }
    if (S.temps > K.fin || I.tour || b.plane || !K.de.vivant) { I.cache = null; I.cacheT = S.temps + hasard(2.5, 5.5) * (1.5 - I.sage); // il ressort sur le côté, là où on ne l'attend pas
      if (K.de.vivant && !I.tour && !I.pass) { const a = Math.atan2(b.x - K.de.x, b.z - K.de.z) + I.cote * hasard(.5, 1.2), r = min(22, max(8, hypot(b.x - K.de.x, b.z - K.de.z) * .85)), x = K.de.x + sin(a) * r, q = K.de.z + cos(a) * r; if (b.pv + b.bouclier >= C.fuite && hypot(x - z.nx, q - z.nz) < z.nr * .95 && (!Monde.boite || max(abs(x), abs(q)) < Monde.boite - 4)) I.but = but(b, x, q); else I.but = null; } } }
  // passer par la porte pour entrer ou sortir d'une maison
  const ici = maisonIci(b.x, b.z, MUR + .2), la = maisonIci(gx, gz), m = ici !== la ? (la || ici) : null;
  if (m && b.y < m.y + 3) { const bon = dansPorte(m, b.x, b.z, .12); if (!bon || (ici && hypot(b.x - m.x, b.z - m.z) < 7)) { const r = ici ? 8 : bon ? 0 : 8.5; gx = m.x + sin(m.porte) * r; gz = m.z + cos(m.porte) * r; } }
  let guide = false;
  if (Monde.boite && b.y < 1.5 && !b.plane) { // dans la maison, suivre un vrai trajet entre les meubles et par les ouvertures
    if (!I.trajet || !(I.trajetT > S.temps) || hypot(I.trajet.x - gx, I.trajet.z - gz) > 4) { I.trajet = trajet(b.x, b.z, gx, gz); I.trajetT = S.temps + hasard(.9, 1.3); }
    const s = suitTrajet(I.trajet, b.x, b.z); if (s) { [gx, gz] = s; guide = true; }
  }
  let echelle = false;
  if (Monde.nav && !b.plane) { // sur le bateau et les îles : trajet par les ponts, les couloirs, les escaliers et les échelles
    const ty = noye && I.abri ? I.abri.y : I.cache ? b.y : I.but && gx === I.but.x ? I.but.y || 0 : Monde.iles ? solCiel(gx, gz) : I.but ? I.but.y || 0 : b.y;
    if ((b.sol || b.eau > .5) && !b.grimpe && (!I.trajet || !(I.trajetT > S.temps) || hypot(I.trajet.x - gx, I.trajet.z - gz) > 3 || abs(I.trajet.y - ty) > 3)) { I.trajet = trajetNef(b.x, b.y, b.z, gx, ty, gz); I.trajetT = S.temps + hasard(1.1, 1.7); }
    if (b.grimpe) { gx = b.grimpe.x - b.grimpe.nx * 3; gz = b.grimpe.z - b.grimpe.nz * 3; echelle = guide = true; } else { const s = I.trajet && suitTrajetNef(I.trajet, b); if (s) { [gx, gz] = s; guide = true; echelle = !!s[2]; if (s[3] || b.nage) sauteBot(b); } }
    if (b.nage) { const T1 = I.trajet && I.trajet.pts && I.trajet.pts[1], fond = dedansNef(b.x, b.z, .5) && b.y < NEF.P2 - 2; I.nageY = fond && T1 ? min(T1[1] + .5, b.y + b.eau - 1.22) : undefined; }
    if (Monde.bateau && b.eau > .5 && !b.grimpe && !dedansNef(b.x, b.z)) { let m = null, bd = 1e9; for (const e of Monde.echelles) if (abs(e.nx) && e.y0 < 0) { const d = hypot(e.x - b.x, e.z - b.z) + (e.x * b.x < 0 ? 60 : 0); if (d < bd) { bd = d; m = e; } } gx = m.x - m.nx; gz = m.z; if (abs(b.z - m.z) > 1) gx = m.x + m.nx * 1.5; guide = echelle = true; } // tombé à la mer : vers l'échelle de coque la plus proche
  }
  if (Monde.boite && !guide) { // en hauteur : viser les grandes ouvertures entre les pièces
    const sx = b.x < 0 ? -1 : 1, sz = b.z < 0 ? -1 : 1, tx = gx < 0 ? -1 : 1, tz = gz < 0 ? -1 : 1;
    if (sx !== tx) { const ok = abs(b.z - sz * Monde.boite / 2) < 9; gz = sz * Monde.boite / 2; gx = ok ? tx * 4 : sx * 6; } else if (sz !== tz) { const ok = abs(b.x - sx * Monde.boite / 2) < 9; gx = sx * Monde.boite / 2; gz = ok ? tz * 4 : sz * 6; }
  }
  let dx = gx - b.x, dz = gz - b.z, d = hypot(dx, dz) || 1; dx /= d; dz /= d; if (d < (I.but && !I.cache && (I.but.butin || I.pass) || (Monde.nav && guide) ? .3 : 1.2) || (I.poste > S.temps && !I.cible && !I.cache && !I.tour && !I.pass)) dx = dz = 0;
  const Q = !urgent && !ici && !echelle ? I.sape : null, c = Q || b.grimpe || b.nage ? null : I.cible, garde2 = I.poste > S.temps && !c;
  if (Q) { // il vise le poteau ou la planche, à bonne distance, en se décalant
    Q.t += dt; const w = ARMES[b.choix], ex = Q.x - b.x, ey = Q.y - b.y - 1.2, ez = Q.z - b.z, e = hypot(ex, ez) || 1, loinDe2 = min(w.portee * .8, w.splash ? 17 : 20), k = e > loinDe2 ? 1 : e < (w.splash ? 8 : 5) ? -.8 : 0;
    b.a += ecart(Math.atan2(ex, ez), b.a) * min(1, dt * 7); if (!guide || k <= 0) { dx = ex / e * k + ez / e * I.cote * .5; dz = ez / e * k - ex / e * I.cote * .5; }
    I.rafale -= dt; if (I.rafale < -S.niveau.pause * C.pause) I.rafale = hasard(.7, 1.4);
    if (Q.t > S.niveau.reaction * C.reaction && I.rafale > 0 && e < w.portee && !(w.splash && e < w.splash + 1)) { const t = e / w.vitesse, er = S.niveau.erreur * C.erreur * .012 * e, x = ex + hasard(-er, er), y = ey + hasard(-er, er) + (w.chute ? .5 * w.chute * t * t : 0), q = ez + hasard(-er, er), n = hypot(x, y, q); tire(b, x / n, y / n, q / n); }
  }
  if (c) {
    I.vu += dt; const ex = c.x - b.x, ez = c.z - b.z, e = hypot(ex, ez) || 1, w = ARMES[b.choix];
    b.a += ecart(Math.atan2(ex, ez), b.a) * min(1, dt * 7);
    if (!urgent && !ici && !echelle && !I.cache && !I.pass && !(I.but && I.but.butin && hypot(I.but.x - b.x, I.but.z - b.z) < 9)) { const pref = w.corps ? w.pref : min(w.pref * C.pref, w.portee * .72), k = e > pref * 1.2 ? (I.sage > .5 && I.tAgr > 0 && e < w.portee ? 0 : 1) : e < pref * .55 ? -.8 : 0; dx = ex / e * k + ez / e * I.cote * .75; dz = ez / e * k - ex / e * I.cote * .75; const n = max(1, hypot(dx, dz)); dx /= n; dz /= n; if (w.fixe && e < w.portee * .8 && e > 7 && b.sol) dx = dz = b.mx = b.mz = 0; }
    I.rafale -= dt; if (I.rafale < -S.niveau.pause * C.pause || w.corps) I.rafale = hasard(.7, 1.4);
    if (I.vu > S.niveau.reaction * C.reaction && I.rafale > 0 && e < w.portee) {
      const t = e / w.vitesse, er = S.niveau.erreur * C.erreur * (.35 + e / 26), bx = ex + c.mx * 5 * t + hasard(-er, er) * .5, bz = ez + c.mz * 5 * t + hasard(-er, er) * .5, by = c.y - b.y - .15 + hasard(-er, er) * .22 + (w.chute ? .5 * w.chute * t * t : 0), n = hypot(bx, by, bz); tire(b, bx / n, by / n, bz / n);
    }
    if (!I.tour && !I.pass && !w.fixe && Math.random() < dt * .35) sauteBot(b);
  } else if (Q) { /* déjà tourné vers la construction */ } else if (dx || dz) b.a += ecart(Math.atan2(dx, dz), b.a) * min(1, dt * 8); else if (garde2) b.a += cos(S.temps * .9 + b.pas) * dt * 1.3; // il surveille autour de lui
  const tour = (I.tour && suitTour(b, dt)) || (I.pass && suitAssaut(b, dt)); if (tour) { [dx, dz] = tour; I.coince = 0; } else if (I.devie > 0) { dx = sin(I.angle); dz = cos(I.angle); }
  if ((Monde.boite || Monde.nav) && !echelle && !tour && !b.plane && (dx || dz) && !(guide && !(c && !urgent) && !(I.devie > 0))) { // longer les meubles
    I.contour -= dt; const a0 = Math.atan2(dx, dz), l = hypot(dx, dz), bloque = a => solide(b.x + sin(a) * 1.7, b.y + 1, b.z + cos(a) * 1.7);
    if (I.contour > 0 && !bloque(I.angleC)) { dx = sin(I.angleC) * l; dz = cos(I.angleC) * l; }
    else if (bloque(a0)) { if (!solide(b.x + sin(a0) * 1.7, b.y + 2.4, b.z + cos(a0) * 1.7)) sauteBot(b); else { if (!(I.memoire > S.temps)) I.sens = Math.random() < .5 ? 1 : -1; I.memoire = S.temps + 3; for (let k = 1; k < 7; k++) { const a = a0 + I.sens * k * .5; if (!bloque(a)) { I.angleC = a; I.contour = .3; dx = sin(a) * l; dz = cos(a) * l; break; } } } }
  }
  if (Monde.bateau && !b.grimpe) { const f = fuitFeu(b); if (f) { [dx, dz] = f; echelle = false; } }
  if (S.mines.length && !echelle && !b.grimpe) for (const m of S.mines) { if (m.par !== b) continue; const x = b.x - m.x, z = b.z - m.z, d = hypot(x, z); if (d < FROLE_MINE + 1.6 && abs(b.y - m.y) < 2) { dx += x / (d || 1) * 1.8; dz += z / (d || 1) * 1.8; const n = hypot(dx, dz) || 1; dx /= n; dz /= n; } } // il s'écarte de ses propres mines
  if (!S.course && !echelle && (dx || dz) && !b.plane && !b.envol && !b.nage && !(I.ose > S.temps)) { [dx, dz] = eviteChute(b, dx, dz); }
  if (S.vent && b.sol && !b.plane) [dx, dz] = tientBon(b, dx, dz);
  b.mx += (dx - b.mx) * min(1, dt * 8); b.mz += (dz - b.mz) * min(1, dt * 8);
  if (Monde.iles && !b.sol && !b.plane && !b.envol) { // en l'air, il se rabat vers l'île s'il risque de la manquer
    const x = b.x + b.kx * .4 + b.mx * 2.6, z = b.z + b.kz * .4 + b.mz * 2.6; if (appui(x, b.y + 1, z).y < CIEL.VIDE || appui(b.x, b.y + 1, b.z).y < CIEL.VIDE) { const I = ileProche(b.x, b.z), n = hypot(I.x - b.x, I.z - b.z) || 1; b.mx = (I.x - b.x) / n; b.mz = (I.z - b.z) / n; } }
  if (Monde.iles && b.sol && !b.plane) { const l = hypot(b.mx, b.mz), a = Math.atan2(b.mx, b.mz); if (l > .05 && videEn(b, a, .6 + l * 1.1)) { b.mx = b.mz = 0; if (videEn(b, a, .7)) { b.mx = -sin(a) * .7; b.mz = -cos(a) * .7; } }
    if (!(b.support && b.support.type)) { let x = 0, z = 0; for (let k = 0; k < 8; k++) if (videEn(b, k * PI / 4, .75)) { x -= sin(k * PI / 4); z -= cos(k * PI / 4); } const n = hypot(x, z); if (n > .1 && b.mx * x + b.mz * z < .5 * n) { b.mx = x / n * .5; b.mz = z / n * .5; } } } // il s'arrête net au bord
}

/* ---------- joueur ---------- */
const entree = { joy: null, jx: 0, jy: 0, regard: null, tir: false, saut: false, touches: {} };
const direction = (a, h) => [sin(a) * cos(h), sin(h), cos(a) * cos(h)];
const visible = e => { const c = camera.position; return [1.5, .8].some(h => !plancheEntre(c.x, c.y, c.z, e.x, e.y + h, e.z) && traitLibre(c.x, c.y, c.z, e.x, e.y + h, e.z, .8)); }; // la tête ou le corps, vus de la caméra
function viseCible(p) { // aide à la visée : l'adversaire visible le plus proche du centre
  const w = ARMES[p.choix]; let best = null, ba = w.corps ? 1 : S.niveau.aide; if (w.mine) return null; const [dx, dy, dz] = direction(p.a, p.pitch);
  for (const e of S.persos) { if (e === p || !e.vivant) continue; const x = e.x - p.x, y = e.y - p.y - .4, z = e.z - p.z, d = hypot(x, y, z); if (d > (w.corps ? w.portee + 1.6 : w.portee * .95) || (!w.corps && nageur(e))) continue; const a = Math.acos(min(1, (x * dx + y * dy + z * dz) / d)) * (d < 6 ? .6 : 1); if (a < ba && vueLibre(p, e) && (p.auto || visible(e))) { ba = a; best = e; } }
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
  // arme à lunette : on garde le doigt pour zoomer et viser, on relâche pour tirer
  const appui1 = entree.tir || K.KeyF || K.Enter, longue = !!ARMES[p.choix].zoom && !p.plane && !aTerre(p); let feu = appui1;
  if (longue) { const fixe = ARMES[p.choix].fixe; if (nageur(p) && appui1) { tire(p, 0, 0, 1); p.vise1 = -dt; } if (fixe && appui1) p.mx = p.mz = 0; if (appui1) p.vise1 = (p.vise1 || 0) + dt; feu = fixe ? appui1 && p.vise1 > .5 && p.sol : !appui1 && p.vise1 > 0; p.lunette = appui1 && p.vise1 > .16 ? 1 : 0; if (!appui1) p.vise1 = 0; } else p.vise1 = p.lunette = 0;
  if (longue && feu && S.zoom > .5) { // tir à la lunette : droit au centre, avec un petit coup de pouce si l'on frôle quelqu'un
    camera.getWorldDirection(v1); let [dx, dy, dz] = v1.toArray(); const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z; let best = null, ba = .012 + S.niveau.aide * .06, d = 8; const portee = ARMES[p.choix].portee;
    for (const e of S.persos) { if (e === p || !e.vivant || nageur(e)) continue; const x = e.x - cx, y = e.y + 1.1 - cy, z = e.z - cz, l = hypot(x, y, z), a = Math.acos(min(1, (x * dx + y * dy + z * dz) / l)) - .5 / l; if (l < portee && a < ba && visible(e)) { ba = a; best = e; } }
    if (best) { const t = hypot(best.x - p.x, best.z - p.z) / ARMES[p.choix].vitesse, ve = best.plane ? 12 : VITESSE_BOT; dx = best.x + best.mx * ve * t - p.x; dy = best.y + 1.05 - p.y - 1.2; dz = best.z + best.mz * ve * t - p.z; }
    else { for (; d < portee; d += .5) if (solide(cx + dx * d, cy + dy * d, cz + dz * d)) break; dx = cx + dx * d - p.x; dy = cy + dy * d - p.y - 1.2; dz = cz + dz * d - p.z; }
    dx += cos(p.a) * .4 - sin(p.a) * .7; dz -= sin(p.a) * .4 + cos(p.a) * .7; const l = hypot(dx, dy, dz) || 1; tire(p, dx / l, dy / l, dz / l);
  } else if (feu && !p.plane) {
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
  if (S.course) { fantome.visible = false; return; }
  const r = p.plane ? null : plan(p, p.a); fantome.visible = !!r && p.planches > 0 && entree.apercu > 0; entree.apercu -= dt;
  if (r) { fantome.geometry = r.type === 'rampe' ? geoRampe : geoPlat; fantome.position.set(r.x, r.y + .02, r.z); fantome.rotation.y = r.a; }
  if (S.tIcone !== (r ? r.type : '')) { S.tIcone = r ? r.type : ''; $('b-construit').dataset.type = r ? r.type : 'rampe'; $('b-construit').classList.toggle('non', !r); }
}
let aides = 0; const AIDES = {
  ciel: [[.8, 'Pose-toi sur une île : dans les nuages, on est éliminé !'], [9, 'Les ponts et les passerelles relient les îles. Rien ne les casse.'], [18, 'Quand le vent se lève, éloigne-toi du bord ou entre dans une maison.'], [30, 'Dans les étages, des passerelles mènent aux autres maisons.']],
  ile: [[.8, 'Pouce gauche : avancer. Glisse à droite : regarder.'], [9, 'Fouille les maisons champignons !'], [18, 'Bouton marron : tu construis pour monter.'], [27, 'Saute sur les champignons jaunes : boing !']],
  course: [[.3, 'Cours jusqu\'à l\'arche dorée. Premier arrivé, gagné !'], [7, 'Fonce dans les autres pour les bousculer !'], [16, 'Si tu tombes, tu repars du dernier drapeau.']],
  maison: [[.8, 'Tu es minuscule ! Plane vers une boîte ou un meuble.'], [9, 'Fouille les boîtes : elles cachent des coffres.'], [18, 'Les piles de livres et les planches servent à grimper.']],
  bateau: [[.8, 'Tu es sous le pont : fouille les cabines et la cale.'], [9, 'Les escaliers mènent aux couloirs, puis au pont.'], [17, 'Avance vers une échelle de corde pour grimper au mât.'], [46, 'L\'eau monte ! Reste au sec et va vers le haut du bateau.'], [70, 'Un mât abattu fait couler le bateau plus vite.']] };

/* ---------- boucle ---------- */
// souplesse : le corps penche vers là où il accélère, le bassin suit la direction de course, la tête regarde dans le virage
function assouplit(p, dt) {
  const A = p.A || (p.A = { a0: p.a, lx: 0, lz: 0, tour: 0, tx: 0, tz: 0, vx: 0, vz: 0, hanche: 0, tete: 0, va: 0, sens: 1, choc: 0, vy: 0, sol: true, t: Math.random() * 9, lisse: 1 }), h = min(dt, .04), s = sin(p.a), c = cos(p.a);
  const libre = !(p.sonne > 0), mx = libre ? p.mx : 0, mz = libre ? p.mz : 0, va = min(1, hypot(mx, mz)); A.t += dt; A.lisse = min(1, dt * 20);
  A.tour += (max(-7, min(7, ecart(p.a, A.a0) / max(dt, .001))) - A.tour) * min(1, dt * 10); A.a0 = p.a; A.lx += (mx - A.lx) * min(1, dt * 6); A.lz += (mz - A.lz) * min(1, dt * 6);
  const ax = mx - A.lx, az = mz - A.lz, avance = ax * s + az * c, cote = ax * c - az * s, borne = (x, m) => max(-m, min(m, x));
  A.vx += ((va * .09 + borne(avance * .3, .3) - A.tx) * 170 - A.vx * 15) * h; A.tx += A.vx * h;
  A.vz += ((-borne(cote * .34 + A.tour * .05 * va, .36) - A.tz) * 170 - A.vz * 15) * h; A.tz += A.vz * h;
  let vers = 0; if (va > .15) { vers = Math.atan2(mx * c - mz * s, mx * s + mz * c); const seuil = A.sens > 0 ? 2 : 1.7; A.sens = abs(vers) > seuil ? -1 : 1; if (A.sens < 0) vers -= Math.sign(vers) * PI; }
  A.hanche += (borne(vers * .85 - A.tour * .07, 1.25) - A.hanche) * min(1, dt * 11); A.tete += (borne(A.tour * .13 + (A.sens > 0 ? vers * .3 : 0), .7) - A.tete) * min(1, dt * 9);
  A.va += (max(va, p.sol ? min(.45, abs(A.tour) * .12) : 0) - A.va) * min(1, dt * 14); // petits pas quand on tourne sur place
  if (p.sol && !A.sol) A.choc = min(1, max(0, -A.vy - 3) / 13); A.sol = p.sol; if (!p.sol) A.vy = p.vy; A.choc = max(0, A.choc - dt * 4.5); p.pas += dt * A.va * 10.5 * allure(p) * A.sens; return A;
}
function anime(p, dt) {
  p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.a; p.recharge -= dt;
  if (p.geste === 7 && Monde.echelles && p.vivant) { let e = p.grimpe; if (!e) { let d = 2; for (const q of Monde.echelles) { const l = hypot(q.x - p.x, q.z - p.z); if (l < d && p.y > q.y0 - 1 && p.y < q.y1 + 1) { d = l; e = q; } } } if (e) p.g.rotation.y = Math.atan2(-e.nx, -e.nz); if (p.A) p.A.monte = p.y * 3.2; }
  if (!p.vivant) { // on s'envole dans une bulle
    p.fin -= dt; const k = 2.2 - p.fin; p.y += dt * 4; p.modele.rotation.y += dt * 3; p.bulle.position.set(p.x, p.y + .95, p.z); if (p.fin <= 0 && p.g.visible) { p.g.visible = p.bulle.visible = false; eclat(p.x, p.y + 1, p.z, '#bff6ff', 12, 4); } p.modele.scale.setScalar(max(.5, 1 - k * .2)); return;
  }
  if (p.bloque > 0 && !p.bulle) { p.bulle = new T.Mesh(geoBulle, matBulle); scene.add(p.bulle); } if (p.bulle) { p.bulle.visible = p.bloque > 0; p.bulle.position.set(p.x, p.y + .95, p.z); }
  p.para.visible = p.plane; p.flash = max(0, (p.flash || 0) - dt); p.recul = max(0, (p.recul || 0) - dt); const A = assouplit(p, dt), e = 1 + p.flash * .9, etire = p.sol ? -A.choc * .16 : max(-.04, min(.09, p.vy * .008)); p.modele.scale.set(e * (1 - etire * .5), (1 + etire) / e, e * (1 - etire * .5));
  p.modele.rotation.x = A.tx - (p.sonne > 0 && !p.geste ? p.sonne * 1.6 : 0); p.modele.rotation.z = A.tz; const c = p.ia.cible, vise = p.vise = p.humain || p.distant ? p.pitch : c ? Math.atan2(c.y - p.y, hypot(c.x - p.x, c.z - p.z)) : 0;
  poseModele(p.M, p.choix, p.plane); marcheModele(p.M, p.pas, A.va, p.sol, vise, p.recul, A); poseGeste(p.M, p.geste || 0, A, dt); if (p.coup > 0) { p.coup -= dt; if (nageur(p)) { p.M.pose = ''; poseModele(p.M, p.choix, false); } if (ARMES[p.choix].corps) poseCoup(p.M, p.choix, 1 - max(0, p.coup) / DUREE_COUP); }
  const m = S.vue || S.moi, loin = m && hypot(p.x - m.x, p.z - m.z) > 45; if (p.loin !== loin) { p.loin = loin; p.modele.traverse(o => { if (o.isMesh) o.castShadow = !loin; }); }
}
function avance(dt) {
  if (S.etat !== 'jeu' || (R.actif && attend())) return; if (S.depart > 0) { const a = Math.ceil(S.depart); S.depart -= dt; const b = Math.ceil(S.depart); if (b !== a) { annonce(b > 0 ? String(b) : 'Partez !', true); Sons.joue(b > 0 ? 'touche' : 'coffre'); } }
  S.temps += dt; if (R.actif) horloge(dt); if (S.course) majObstacles(dt, S.temps); else if (!invite()) majZone(dt); if (Monde.bateau) majNaufrage(dt); if (Monde.iles) majVent(dt); if (S.mines.length) majMines(dt); majPoison(dt);
  for (const p of S.persos) {
    if (p.vivant) {
      if (p.distant) { suitDistant(p, dt); if (invite()) { anime(p, dt); continue; } } else if (p.moi && !p.auto) joue(p, dt); else if (S.course) { if (S.depart <= 0) penseCourse(p, dt); } else if (!S.finie || !p.humain) pense(p, dt);
      if (!p.distant) bouge(p, dt); if (horsZone(p) && !S.finie && !invite()) { p.brume = (p.brume || 0) + dt; if (p.brume > .5) { p.brume -= .5; p.cause = 'eau'; blesse(p, ZONES[min(S.zone.phase, 4)][3] * .5, null); } }
    } anime(p, dt);
  }
  if (!S.course && !invite()) for (const p of S.persos) if (p.vivant) suitCampeur(p, dt);
  bousculade(); if (S.course) majCourse(dt); majTirs(dt); majCoffres(dt); majButins(dt); for (const c of Monde.constructions.slice()) { if (c.chute !== undefined && (c.chute -= dt) <= 0) { detruit(c); continue; } if (c.bascule) { const k = 1 - c.chute / c.bascule; c.g.rotation.x = k * k * .45; c.g.position.y = c.y - k * k * .8; } c.t += dt; const e = min(1, .6 + c.t * 3); c.g.scale.set(e, 1, e); }
  Monde.rebonds.forEach((b, i) => { b.anim = max(0, b.anim - dt * 1.8); const k = sin(b.anim * 18) * b.anim * .35; Monde.maillesRebond[i].scale.set(b.e * (1 + k), 1 - k, b.e * (1 + k)); });
  if (aides < AIDES[Monde.id].length && S.temps > AIDES[Monde.id][aides][0]) { if (garde.parties < 12 && S.moi.vivant) message(AIDES[Monde.id][aides][1], 5); aides++; }
  if (S.tSuite > 0 && (S.tSuite -= dt) <= 0) finSuite();
  if (S.finie) { if (S.place === 1 && Math.random() < dt * 9) eclat(S.moi.x + hasard(-5, 5), S.moi.y + 5, S.moi.z + hasard(-5, 5), ['#f0563f', '#ffd23c', '#17a7a0', '#d9418c'], 14, 5, .16, 1.4); S.finie -= dt; if (S.finie <= 0) { S.finie = -1; ecranFin(); } }
}
const champ = () => innerWidth < innerHeight ? 74 : 62; // champ de vision normal, en degrés
let cacheeAvant = null;
function placeCamera(dt, t) {
  const p = regarde(); if (Monde.bateau && S.etat !== 'menu') { const Q = Monde.eauP; camera.up.set(-Q.ta, 1, -Q.tb).normalize(); } else camera.up.set(0, 1, 0);
  if (S.etat === 'menu' || !p) {
    if (S.zoom) { S.zoom = 0; camera.fov = champ(); camera.updateProjectionMatrix(); $('lunette').hidden = true; $('hud').classList.remove('zoom'); }
    const V = Monde.vitrine, a = V.a + .28 + sin(t * .25) * .12, haut = camera.aspect < 1; const d = haut ? 6 : 5.4; camera.position.set(V.x + sin(a) * d, V.y + 1.5, V.z + cos(a) * d); const cote = innerHeight <= 520 && !haut ? 2.4 : 0; camera.lookAt(V.x + cos(a) * cote, V.y + (camera.aspect < .65 ? -.1 : haut ? .7 : cote ? .75 : 0), V.z - sin(a) * cote); centreOmbre(V.x, V.y, V.z);
    if (Monde.type === 'course') majObstacles(.016, t); if (S.montre) { S.montre.g.rotation.y = V.a; marcheModele(S.montre, t * 2, 0, true, 0, 0, { ...REPOS, t, tete: sin(t * .6) * .3 }); S.montre.torse.scale.y = 1 + sin(t * 2) * .006; } return;
  }
  const dans = maisonIci(p.x, p.z, MUR + .4), maison = dans && p.y < dans.y + HAUT_MUR ? dans : null;
  if (maison !== cacheeAvant) { for (const m of [cacheeAvant, maison]) if (m) { const c = m === maison; m.toit.visible = !c; m.matMur.opacity = c ? .3 : 1; m.matMur.depthWrite = !c; } cacheeAvant = maison; }
  // la caméra recule depuis l'épaule tant que la place est libre autour d'elle et qu'elle voit la tête du personnage
  if (p.moi) S.viseA = undefined; else if (S.viseA === undefined) { S.viseA = p.a; S.viseP = p.vise || 0; } else { const k = min(1, dt * 9); S.viseA += ecart(p.a, S.viseA) * k; S.viseP += ((p.vise || 0) - S.viseP) * k; } // la vue d'un autre suit son regard sans à-coups
  const [dx, dy, dz] = direction(p.moi ? p.a : S.viseA, p.moi ? p.pitch : S.viseP), dist = p.plane ? 9.5 : 6.2, cx0 = -cos(p.a), cz0 = sin(p.a), toit = plafondEn(p.x, p.y, p.z, 2.6), oy = toit === null ? p.y + 1.95 : min(p.y + 1.95, toit - .42), ty = min(p.y + 1.65, oy); let e = 0;
  for (let l = .15; l <= .91 && !encombre(p.x + cx0 * l, oy, p.z + cz0 * l, maison) && !plancheEntre(p.x, oy, p.z, p.x + cx0 * (l + .2), oy, p.z + cz0 * (l + .2)); l += .15) e = l;
  S.epaule = S.epaule === undefined || e < S.epaule ? e : S.epaule + (e - S.epaule) * min(1, dt * 6); const ox = p.x + cx0 * S.epaule, oz = p.z + cz0 * S.epaule;
  const place = d => { const x = ox - dx * d, z = oz - dz * d; return [x, max(oy - dy * d + .3 * min(1, d / 2), hauteur(x, z) + .4), z]; }; let k = 0;
  for (let d = .2; d <= dist + .01; d += .2) { const [x, y, z] = place(d), [x2, y2, z2] = place(d + .3); if (encombre(x, y, z, maison) || plancheEntre(ox, oy, oz, x2, y2, z2)) break; if (!plancheEntre(p.x, ty, p.z, x, y, z) && voitTete(p, x, y, z, ty, maison)) k = d; }
  S.cam = !(S.cam >= 0) || k < S.cam ? k : S.cam + (k - S.cam) * min(1, dt * 5);
  camera.position.set(...place(S.cam)); camera.lookAt(ox + dx * 30, oy + dy * 30 + .3, oz + dz * 30); p.modele.visible = S.cam > 1.3;
  const but = auZoom(p) && ARMES[p.choix].zoom && p.vivant ? 1 : 0, z0 = S.zoom || 0; S.zoom = abs(but - z0) < .02 ? but : z0 + (but - z0) * min(1, dt * 14); if (S.zoom !== S.zoomMis) { S.zoomMis = S.zoom; const f = champ(); camera.fov = f + ((ARMES[p.choix].zoom || f) - f) * S.zoom; camera.updateProjectionMatrix(); $('lunette').hidden = S.zoom < .5; $('hud').classList.toggle('zoom', S.zoom >= .5); }
  if (S.zoom > .5) { camera.position.set(p.x + dx * .3, p.y + 1.62, p.z + dz * .3); camera.lookAt(p.x + dx * 30, p.y + 1.62 + dy * 30, p.z + dz * 30); p.modele.visible = false; } if (S.tremble > 0) { S.tremble = max(0, S.tremble - dt); const k = min(1, S.tremble) * .22; camera.position.x += hasard(-k, k); camera.position.y += hasard(-k, k); camera.position.z += hasard(-k, k); } centreOmbre(p.x + dx * 12, p.y, p.z + dz * 12);
}
const VOISINS = [[0, 0, 0], [.3, 0, 0], [-.3, 0, 0], [0, 0, .3], [0, 0, -.3], [0, .3, 0], [0, -.3, 0]];
const encombre = (x, y, z, sauf) => VOISINS.some(([a, b, c]) => solide(x + a, y + b, z + c, sauf)) || !!rebondEn(x, y, z, .3) || Monde.obstacles.some(o => o.type === 'boule' && hypot(x - o.x, y - o.by, z - o.bz) < o.r + .3);
function voitTete(p, x, y, z, ty, sauf) { const n = Math.ceil(hypot(p.x - x, ty - y, p.z - z) / .3); for (let i = 1; i < n; i++) { const t = i / n; if (solide(x + (p.x - x) * t, y + (ty - y) * t, z + (p.z - z) * t, sauf)) return false; } return true; }
function centreOmbre(x, y, z) { soleil.target.position.set(Math.round(x), y, Math.round(z)); soleil.position.set(soleil.target.position.x + 34, y + 60, soleil.target.position.z + 22); }

/* ---------- affichage ---------- */
function message(t, d = 3.2) { const m = $('message'); m.textContent = t; m.classList.add('la'); clearTimeout(message.t); message.t = setTimeout(() => m.classList.remove('la'), d * 1000); }
$('annonce').addEventListener('animationend', e => e.target.classList.remove('la'));
function annonce(t, compte = false) { const m = $('annonce'); m.textContent = t; m.classList.toggle('compte', compte); m.classList.remove('la'); void m.offsetWidth; m.classList.add('la'); }
function journal(t, moi) { const l = document.createElement('p'); l.textContent = t; if (moi) l.className = 'moi'; $('journal').append(l); while ($('journal').children.length > 3) $('journal').firstChild.remove(); setTimeout(() => l.remove(), 5000); }
const chiffres = Array.from({ length: 10 }, () => { const e = document.createElement('b'); e.className = 'chiffre'; $('hud').append(e); return { e, t: 0 }; }); let ic = 0;
function chiffre(v, n, bouclier) { const c = chiffres[ic = (ic + 1) % 10]; Object.assign(c, { t: .8, x: v.x + hasard(-.4, .4), y: v.y + 2.1, z: v.z }); c.e.textContent = n; c.e.style.color = bouclier ? '#8fe9ff' : '#fff'; }
const ecran = (x, y, z) => { v2.set(x, y, z).project(camera); return v2.z < 1 ? [(v2.x + 1) / 2 * innerWidth, (1 - v2.y) / 2 * innerHeight] : null; };
function choisitArme(a) { // au doigt ou au clavier
  S.moi.choix = a; armesHud(); const q = poids(a); const zoom = ARMES[a].zoom; message(ARMES[a].fixe ? 'Garde le doigt sur « tirer » : elle se pose, zoome et tire. Tu ne bouges plus.' : ARMES[a].mine ? 'Touche « tirer » pour poser une mine, puis éloigne-toi vite !' : ARMES[a].corps ? 'Approche-toi pour frapper. Marche aussi dans l\'eau.' : zoom ? 'Garde le doigt sur « tirer » pour zoomer, relâche pour tirer.' : ARMES[a].nom + (q ? ` : ${q}, tu cours ${q === 'légère' ? 'plus' : 'moins'} vite` : ''), zoom ? 3.4 : q ? 2.4 : 1.4);
}
function armesHud(L = S.moi.armes, choix = S.moi.choix) {
  $('armes').replaceChildren(...L.map(a => { const b = document.createElement('button'); b.className = a === choix ? 'pris' : ''; b.setAttribute('aria-label', ARMES[a].nom); const im = new Image(); im.src = vignettes[a]; im.alt = ''; b.append(im); if (a === 'mines') { const n = document.createElement('i'); n.textContent = (S.vue && !S.moi.vivant ? S.vue : S.moi).mines || 0; b.append(n); } b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); choisitArme(a); }); return b; }));
}
let ech = 1; const carte = $('carte'), cx = carte.getContext('2d'), fond = document.createElement('canvas'); fond.width = fond.height = carte.width; const CW = carte.width, sx = x => CW / 2 - x * ech, sy = z => CW / 2 - (Monde.bateau ? z - 5 : z) * ech;
function dessineFond() {
  const c = fond.getContext('2d'); ech = CW / (Monde.bateau ? 236 : Monde.boite ? Monde.boite * 2.9 : Monde.iles ? 236 : RAYON_ILE * 2.19); c.globalAlpha = 1;
  if (Monde.boite) { // plan de la maison, vu de dessus
    c.fillStyle = '#6b4a35'; c.fillRect(0, 0, CW, CW); [[-1, -1, '#dda468'], [1, -1, '#d3e4df'], [-1, 1, '#c4a3dc'], [1, 1, '#f2cf7a']].forEach(([x, z, k]) => { c.fillStyle = k; const D = Monde.boite; c.fillRect(x > 0 ? sx(D) : CW / 2, z > 0 ? sy(D) : CW / 2, D * ech, D * ech); });
    for (const b of Monde.blocs) { const w = (b.r || b.hx) * ech, h = (b.r || b.hz) * ech, mur0 = b.y1 > 40; if (b.y0 > 20) continue; c.fillStyle = mur0 ? '#6b4a35' : 'rgba(110,65,35,.35)'; if (b.r) { c.beginPath(); c.arc(sx(b.x), sy(b.z), w, 0, 7); c.fill(); } else c.fillRect(sx(b.x) - max(w, mur0 ? 3 : 0), sy(b.z) - max(h, mur0 ? 3 : 0), 2 * max(w, mur0 ? 3 : 0), 2 * max(h, mur0 ? 3 : 0)); } return;
  }
  if (Monde.parcours) return; if (Monde.bateau) { fondBateau(c); return; } if (Monde.iles) { fondCiel(c, sx, sy, ech); return; }
  c.fillStyle = '#35bfc0'; c.fillRect(0, 0, CW, CW); for (let j = 0; j < CW; j += 3) for (let i = 0; i < CW; i += 3) { const h = hauteur((CW / 2 - i) / ech, (CW / 2 - j) / ech); if (h > .4) { c.fillStyle = h < 1.3 ? '#ffdf9a' : h < 5 ? '#6cc45c' : '#46a765'; c.fillRect(i, j, 3, 3); } }
  for (const g of Monde.geants) { c.fillStyle = COULEURS[g.v][0]; c.globalAlpha = .55; c.beginPath(); c.arc(sx(g.x), sy(g.z), g.R * ech * .8, 0, 7); c.fill(); }
}
function dessineCarte() {
  const z = S.zone, p = S.vue || S.moi; cx.globalAlpha = 1; cx.drawImage(fond, 0, 0);
  for (const m of Monde.maisons) { const plein = S.coffres.some(c => c.maison === m && !c.ouvert); cx.fillStyle = plein ? '#ffe14d' : '#fff8'; cx.strokeStyle = '#6b3a1e'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx(m.x), sy(m.z), 8, PI, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillRect(sx(m.x) - 4, sy(m.z), 8, 6); }
  if (!S.course) { cx.fillStyle = '#ffe14d'; cx.strokeStyle = '#6b3a1e'; cx.lineWidth = 2; for (const c of S.coffres) if (!c.ouvert && !c.sac && !c.maison && (Monde.boite || (hypot(c.x - p.x, c.z - p.z) < 45 && !(Monde.bateau && abs(c.y - p.y) > 4)))) { cx.beginPath(); cx.arc(sx(c.x), sy(c.z), 5, 0, 7); cx.fill(); cx.stroke(); } }
  if (Monde.bateau) { dessineEau(); } else { cx.fillStyle = 'rgba(200,50,150,.45)'; cx.beginPath(); cx.rect(0, 0, CW, CW); cx.moveTo(sx(z.x) + max(0, z.r * ech), sy(z.z)); cx.arc(sx(z.x), sy(z.z), max(0, z.r * ech), 0, 7, true); cx.fill('evenodd');
  cx.strokeStyle = '#fff'; cx.lineWidth = 4; if (z.phase < ZONES.length) { cx.setLineDash([9, 7]); cx.beginPath(); cx.arc(sx(z.nx), sy(z.nz), max(2, z.nr * ech), 0, 7); cx.stroke(); cx.setLineDash([]); } }
  if (S.vent) { cx.save(); cx.translate(CW / 2, CW / 2); cx.rotate(-S.vent.a); cx.globalAlpha = .55; cx.strokeStyle = '#ffffff'; cx.lineWidth = 7; cx.beginPath(); for (const u of [-70, 0, 70]) { cx.moveTo(u, 50); cx.lineTo(u, -45); cx.moveTo(u - 15, -25); cx.lineTo(u, -47); cx.lineTo(u + 15, -25); } cx.stroke(); cx.restore(); } // sens du vent
  cx.save(); cx.translate(sx(p.x), sy(p.z)); cx.rotate(-p.a); cx.fillStyle = '#f0563f'; cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(0, -15); cx.lineTo(11, 11); cx.lineTo(0, 5); cx.lineTo(-11, 11); cx.closePath(); cx.stroke(); cx.fill(); cx.restore();
}
let tHud = 0;
function majHud(dt) {
  let p = S.moi; if (!p) return;
  for (const c of chiffres) { if (c.t <= 0) continue; c.t -= dt; c.y += dt * 1.4; const e = ecran(c.x, c.y, c.z); c.e.style.opacity = c.t > 0 && e ? min(1, c.t * 3) : 0; if (e) c.e.style.transform = `translate(${e[0]}px,${e[1]}px) translate(-50%,-50%)`; }
  const e = p.cible && p.vivant && p.cible.vivant ? ecran(p.cible.x, p.cible.y + 2.5, p.cible.z) : null; $('cible').style.opacity = e ? 1 : 0;
  if (e) { $('cible').style.transform = `translate(${e[0]}px,${e[1]}px) translate(-50%,-100%)`; $('cible-nom').textContent = p.cible.nom + (S.course || p.cible.humain ? '' : ' · ' + p.cible.car.nom); $('cible-pv').style.width = p.cible.pv + '%'; } $('viseur').classList.toggle('sur', !!e);
  if (S.fleche && (S.fleche.t -= dt) > 0) { const a = ecart(Math.atan2(S.fleche.par.x - p.x, S.fleche.par.z - p.z), p.a); $('danger').style.opacity = min(1, S.fleche.t * 2); $('danger').style.transform = `translate(-50%,-50%) rotate(${-a}rad)`; } else $('danger').style.opacity = 0;
  { const c = ARMES[p.choix].cadence, k = c > .55 ? min(1, max(0, 1 - p.recharge / c)) : 1, v = Math.round(k * 40) / 40; if (v !== S.jauge) { S.jauge = v; $('b-tir').style.setProperty('--r', v * 360 + 'deg'); $('viseur').style.setProperty('--r', v * 360 + 'deg'); $('b-tir').classList.toggle('charge', v < 1); $('viseur').classList.toggle('charge', v < 1); } }
  if ((tHud -= dt) > 0) return; tHud = .12; if (S.vue && !S.moi.vivant) { p = S.vue; const L = p.distant ? [p.choix] : p.armes, cle = L.join() + p.choix; $('v-points').textContent = `${p.score} au dodo`; if (cle !== S.armeVue) { S.armeVue = cle; armesHud(L, p.choix); } } $('rouge').style.opacity = (horsZone(p) || p.feu > S.temps) && p.vivant ? .55 : 0;
  $('pv').style.width = p.pv + '%'; $('bouclier').style.width = p.bouclier + '%'; $('t-pv').textContent = Math.ceil(p.pv) + (p.protec ? ` · ${PROTECTIONS[p.protec].nom}` : '') + (p.ecu ? ' + bouclier' : ''); $('t-planches').textContent = p.planches; $('score').textContent = p.score;
  if (S.course) { hudCourse(p); return; }
  $('reste').textContent = S.persos.filter(o => o.vivant).length; $('l-reste').textContent = 'en jeu';
  if (Monde.bateau) { chronoBateau(p); dessineCarte(); return; }
  const z = S.zone, s = max(0, Math.ceil(z.t)), h = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; $('chrono').textContent = z.phase >= ZONES.length ? 'Dernier duel !' : horsZone(p) ? 'Rejoins le cercle !' : (z.attente ? 'Zone calme ' : 'Elle rétrécit ') + h; $('chrono').classList.toggle('alerte', horsZone(p) || !z.attente);
  dessineCarte();
}
function hudCourse(p) {
  const n = rangCourse(p); $('reste').textContent = n === 1 ? '1er' : n + 'e'; $('l-reste').textContent = 'sur ' + S.persos.length;
  $('chrono').textContent = S.limite > 0 ? `Fin dans ${Math.ceil(S.limite)} s` : `Arrivée : ${max(0, Math.round(Monde.arrivee - p.z))} m`; $('chrono').classList.toggle('alerte', S.limite > 0);
  $('piste').replaceChildren(...S.persos.slice().reverse().map(o => { const e = document.createElement('i'); e.style.left = min(100, max(0, o.z / Monde.arrivee * 100)) + '%'; e.style.background = o.couleur; if (o.moi) e.className = 'moi'; else if (o.humain) e.className = 'ami'; return e; }));
}
function gains(p) { // récompense de la partie
  const n = S.persos.length, place = S.place === 1 ? 50 : S.place === 2 ? 30 : S.place === 3 ? 20 : S.place <= n / 2 ? 12 : 6; return Math.round((place + p.score * 5 + p.coffres * 2) * { facile: 1, normal: 1.25, costaud: 1.5 }[S.cle]);
}
function ecranFin() {
  const p = S.moi, g = S.place === 1; S.etat = 'fin'; $('hud').hidden = true; $('fin').hidden = false; $('fin').classList.toggle('gagne', g); $('f-titre').textContent = (g ? 'Victoire' : S.place === 2 ? 'Presque' : 'Bien joué') + (garde.pseudo ? `, ${garde.pseudo} !` : ' !');
  $('f-l-score').textContent = S.course ? 'renvoyés' : 'au dodo'; $('f-place').textContent = g ? (S.course ? 'Tu passes la ligne en premier.' : 'Tu es le dernier champi debout.') : `Tu finis ${S.place}e sur ${S.persos.length}.`; $('f-score').textContent = p.score; $('f-coffres').textContent = p.coffres; $('f-victoires').textContent = garde.victoires; const gagne = gains(p); garde.pieces += gagne; sauve(); $('f-pieces').textContent = `+${gagne} pièces (tu en as ${garde.pieces})`; $('pause').hidden = true; $('f-suite').hidden = R.actif || S.course || g || S.persos.filter(p => p.vivant).length < 2; $('rejouer').hidden = invite(); $('f-attente').hidden = !invite(); $('f-classement').hidden = !S.bilan; if (S.bilan) $('f-classement').replaceChildren(...S.bilan.map(([i, place, score]) => { const l = document.createElement('p'), q = S.persos[i]; l.textContent = `${place === 1 ? '1er' : place + 'e'} : ${q.moi ? 'toi' : q.nom} (${score} ${S.course ? 'renvoyé' : 'au dodo'}${S.course && score > 1 ? 's' : ''})`; if (q.moi) l.className = 'moi'; return l; })); lacheTout(); if (document.pointerLockElement) document.exitPointerLock();
}
function pause(oui) { if (R.actif) { if (S.etat === 'jeu') { $('pause').hidden = !oui; if (oui) { lacheTout(); if (document.pointerLockElement) document.exitPointerLock(); } } return; } if (oui && S.etat === 'jeu') { S.etat = 'pause'; $('pause').hidden = false; lacheTout(); if (document.pointerLockElement) document.exitPointerLock(); } else if (!oui && S.etat === 'pause') { S.etat = 'jeu'; $('pause').hidden = true; } }
function vitrine(oui) { // le personnage choisi, présenté dans le menu
  if (S.montre) { scene.remove(S.montre.g); S.montre = null; } if (!oui) return;
  const M = creeModele(garde.skin), V = Monde.vitrine; M.g = new T.Group(); M.g.add(M.modele); M.g.position.set(V.x, V.y, V.z); poseModele(M, garde.arme || 'bulles', false); scene.add(M.g); S.montre = M; $('m-skin').textContent = SKINS[garde.skin].nom;
}
function choisitCarte(id) { garde.carte = id; sauve(); $('jouer').disabled = true; setTimeout(() => { changeCarte(id); vitrine(true); $('jouer').disabled = false; affNiveau(); }, 30); affNiveau(); }
function remetToit() { if (cacheeAvant) { cacheeAvant.toit.visible = true; cacheeAvant.matMur.opacity = 1; cacheeAvant.matMur.depthWrite = true; cacheeAvant = null; } }
function menu() { nettoie(); S.moi = null; remetToit(); if (Monde.id !== garde.carte) changeCarte(garde.carte); S.etat = 'menu'; mur.visible = fantome.visible = false; $('hud').hidden = $('fin').hidden = $('pause').hidden = true; $('menu').hidden = false; $('annonce').classList.remove('la'); vitrine(true); affNiveau(); }
/* ---------- à plusieurs ---------- */
const RYTHME = 1 / 30, CLES_ARMES = Object.keys(ARMES), CLES_CAR = Object.keys(CARACTERES), fini = v => typeof v === 'number' && isFinite(v);
const nomme = L => { const vus = {}; return L.map(([pseudo, k]) => { const nom = pseudo || SKINS[k].nom, c = nom.toLowerCase(); vus[c] = (vus[c] || 0) + 1; return vus[c] > 1 ? `${nom} ${vus[c]}` : nom; }); }; // le pseudo choisi, sinon le nom de la tenue
function joueurs() { // l'hôte d'abord
  const L = R.liens.filter(l => l.profil), noms = nomme([[garde.pseudo, garde.skin], ...L.map(l => [l.profil.pseudo, l.profil.skin])]); R.monNom = noms[0];
  return [{ nom: 'Toi', skin: garde.skin, arme: garde.arme, protec: garde.protec, ecu: garde.ecu, lien: null }, ...L.map((l, i) => ({ nom: noms[i + 1], skin: l.profil.skin, arme: l.profil.arme, protec: l.profil.protec, ecu: l.profil.ecu, lien: l }))];
}
/* --- lancement : tout le monde prépare la même carte, puis on part ensemble --- */
function lancePourTous(semis) {
  const portes = Monde.blocs.filter(b => b.m && b.porte !== undefined).map(b => b.faux ? 1 : 0); R.complet = true; S.gel = true; S.prets = new Set(R.liens.filter(l => l.p)); S.debutAttente = performance.now();
  const m = { carte: Monde.id, semis, cle: S.cle, portes, sens: S.nau ? S.nau.sens : 0, persos: S.persos.map(p => [p.moi ? R.monNom : p.nom, p.skin, p.humain ? 1 : 0, rond2(p.x), rond2(p.y), rond2(p.z), rond3(p.a), p.pitch, p.armes, p.choix, p.planches, CLES_CAR.findIndex(k => CARACTERES[k] === p.car), p.protec || 0, p.ecu ? 1 : 0, p.mines || 0]), coffres: S.coffres.map(c => [rond2(c.x), rond2(c.y), rond2(c.z), rond2(c.a || c.g.rotation.y), c.maison ? Monde.maisons.indexOf(c.maison) : -1]) };
  for (const l of S.prets) { l.file = l.file.filter(e => e[0] !== 'butin'); R.vers(l, 'debut', num(l.p), m); } message('On attend que tout le monde soit prêt…', 20);
}
function rejointPartie(moi, m) {
  nettoie(); remetToit(); if (m.carte === 'course') renouvelleCourse(scene, m.semis); changeCarte(m.carte); S.cle = m.cle; S.niveau = NIVEAUX[m.cle]; S.course = Monde.type === 'course';
  m.persos.forEach(([nom, skin, humain, x, y, z, a, pitch, armes, choix, planches, car, protec, ecu, mines], i) => {
    const p = creePerso(i === moi ? 'Toi' : nom, skin, !!humain, i === moi); Object.assign(p, { x, y, z, a, pitch, armes, choix, planches, distant: i !== moi, car: CARACTERES[CLES_CAR[car]], tampon: [] }); if (S.course) Object.assign(p, { plane: false, etape: 0, yEtape: 0, pousseur: null }); else if (Monde.bateau) Object.assign(p, { plane: false, sol: true, yAppui: y }); protege(p, protec); prendEcu(p, !!ecu); p.mines = mines; S.persos.push(p);
  });
  S.moi = S.persos[moi]; for (const [x, y, z, a, k] of m.coffres) creeCoffre(x, y, z, a, false, k < 0 ? null : Monde.maisons[k]);
  Monde.blocs.filter(b => b.m && b.porte !== undefined).forEach((b, i) => { b.faux = !!m.portes[i]; });
  S.zone = { x: 0, z: 0, r: TAILLE_ZONE[Monde.id] || 112, phase: 0, attente: true, t: ZONES[0][0], nx: 0, nz: 0, nr: rayonZone(0) }; if (Monde.bateau) prepareNaufrage(m.sens < 0 ? -1 : 1); prepareEcran(); S.gel = true; const l = R.liens[0]; l.decalage = undefined; message('On attend que tout le monde soit prêt…', 20); R.tous('pret');
}
function cestParti() { S.gel = false; $('message').classList.remove('la'); }
function attend() { // vrai tant qu'il faut patienter
  const t = performance.now();
  if (S.gel) { if (R.hote && (!S.prets.size || t - S.debutAttente > 15000)) { R.tous('go'); cestParti(); return false; } return true; }
  if (!R.hote && R.liens[0] && t - R.liens[0].dernier > 1500 && !S.finie) { if (!S.coupe) message('Connexion en attente…', 20); S.coupe = true; return true; }
  if (S.coupe) { S.coupe = false; $('message').classList.remove('la'); } return false;
}
/* --- horloge commune : celle de l'hôte --- */
function horloge(dt) {
  for (const l of R.liens) l.delai += (max(.07, min(.28, l.retard + .045)) - l.delai) * min(1, dt * 1.5);
  const l = R.liens[0]; if (R.hote || !l || l.decalage === undefined) return; l.decalage -= dt * .01; const e = performance.now() / 1000 + l.decalage - S.temps; S.temps += abs(e) > .5 ? e : e * min(1, dt * 2);
}
const mesureRetard = (l, t) => { const r = max(0, S.temps - t); l.retard += (r - l.retard) * (r > l.retard ? .25 : .015); }; // monte vite, redescend lentement
/* --- positions : 30 envois par seconde --- */
const auZoom = p => p.distant || (p.humain && !p.auto) ? p.lunette > 0 : !!(ARMES[p.choix].zoom && p.ia.cible && p.ia.cible.vivant && !p.nage && !p.grimpe && !p.plane); // un adversaire vise à la lunette dès qu'il a une cible
const releve = p => [rond2(p.x), rond2(p.y), rond2(p.z), rond2(p.a), rond2(p.humain ? p.pitch : p.vise || 0), rond2(p.vy), rond2(p.mx), rond2(p.mz), (p.sol ? 1 : 0) | (p.plane ? 2 : 0) | (p.sonne > 0 ? 4 : 0) | (p.gele > 0 ? 8 : 0) | (p.envol ? 16 : 0) | (p.bloque > 0 ? 32 : 0) | (p.geste || 0) << 6 | (auZoom(p) ? 1024 : 0), CLES_ARMES.indexOf(p.choix), Math.ceil(p.pv), Math.ceil(p.bouclier), p.score];
function diffuse(t) {
  if (S.etat !== 'jeu' || S.gel || S.coupe || !R.liens.length || t - (R.tEnvoi || 0) < RYTHME * 1000 - 4) return; R.tEnvoi = t;
  if (!R.hote) { if (S.moi.vivant) R.positions({ t: rond3(S.temps), m: releve(S.moi) }); return; }
  const z = S.zone; R.positions({ t: rond3(S.temps), l: rond2(S.limite), n: S.nau ? rond3(S.nau.av) : 0, z: S.course || Monde.bateau ? 0 : [z.x, z.z, z.r, z.phase, z.attente ? 1 : 0, z.t, z.nx, z.nz, z.nr].map(rond2), p: S.persos.map(p => p.vivant ? releve(p) : 0) });
  for (const l of R.liens) { const p = l.p; if (!p) continue; const sac = [p.armes, p.planches, p.score, p.coffres, p.mines || 0], s = JSON.stringify(sac); if (s !== p.sac || p.prise) { p.sac = s; R.vers(l, 'moi', ...sac, p.prise || ''); p.prise = ''; } }
}
function note(p, t, m) { // range une position reçue
  if (!Array.isArray(m) || !m.slice(0, 9).every(fini)) return; const B = p.tampon || (p.tampon = []), q = B[B.length - 1]; if (q && t <= q.t) return;
  const [x, y, z, a, pitch, vy, mx, mz, f] = m, e = { t, x, y, z, a, pitch, vy, mx, mz, f, vx: 0, vz: 0 }; if (q && hypot(x - q.x, z - q.z) < 7) { e.vx = (x - q.x) / (t - q.t); e.vz = (z - q.z) / (t - q.t); } B.push(e); if (B.length > 60) B.shift();
}
function suitDistant(p, dt) { // un peu en retard, pour toujours avoir deux positions entre lesquelles glisser ; pendant une coupure, on prolonge brièvement le mouvement
  const B = p.tampon, l = p.lien || R.liens[0]; if (!B || !B.length || !l) return; const t = S.temps - l.delai; while (B.length > 1 && B[1].t <= t) B.shift();
  const a = B[0], b = B[1]; let x = a.x, y = a.y, z = a.z, an = a.a, pi = a.pitch;
  if (b && t > a.t) { const k = (t - a.t) / (b.t - a.t); if (hypot(b.x - a.x, b.y - a.y, b.z - a.z) < 7) { x += (b.x - x) * k; y += (b.y - y) * k; z += (b.z - z) * k; } an += ecart(b.a, an) * k; pi += (b.pitch - pi) * k; }
  else if (!b && t > a.t) { const k = min(t - a.t, .25); x += a.vx * k; z += a.vz * k; if (!(a.f & 1)) y = max(appui(x, y + .5, z).y, y + a.vy * k); }
  const k = hypot(x - p.x, y - p.y, z - p.z) > 7 || (a.f & 32 && !(p.bloque > 0)) ? 1 : min(1, dt * 28); p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (z - p.z) * k; p.a += ecart(an, p.a) * k; p.pitch += (pi - p.pitch) * k;
  p.rx = a.vx; p.rz = a.vz; p.vy = a.vy; p.mx = a.mx; p.mz = a.mz; p.sol = !!(a.f & 1); p.plane = !!(a.f & 2); p.sonne = a.f & 4 ? .3 : 0; p.gele = a.f & 8 ? .3 : 0; p.bloque = a.f & 32 ? .3 : 0; p.geste = a.f >> 6 & 15; p.lunette = a.f & 1024 ? 1 : 0;
  const envol = !!(a.f & 16); if (envol && !p.envol) { const c = Monde.rebonds.find(c => hypot(c.x - p.x, c.z - p.z) < c.R + 1.5); if (c) c.anim = 1; } p.envol = envol; if (p.gele && Math.random() < dt * 9) eclat(p.x, p.y + 1, p.z, '#dff6ff', 1, 2, .12, .5);
}
/* --- messages reçus --- */
const planche = id => Monde.constructions.find(c => c.id === id), qui = i => S.persos[i] || null;
const DE_TOUS = { // de l'hôte vers les invités, et des invités vers l'hôte, qui les fait suivre aux autres
  tir(l, i, arme, ox, oy, oz, dx, dy, dz, but, n) { const p = R.hote ? l.p : qui(i); if (!p || !p.vivant || !ARMES[arme] || ![ox, oy, oz, dx, dy, dz].every(fini)) return; lance(p, arme, ox, oy, oz, dx, dy, dz, qui(but), n, true); if (R.hote) R.autres(l, 'tir', num(p), arme, ox, oy, oz, dx, dy, dz, but, n); },
  pose(l, id, type, x, y, z, a, base, i) { const p = R.hote ? l.p : qui(i); if (!p || planche(id) || !['rampe', 'plateforme'].includes(type) || ![x, y, z, a].every(fini)) return; if (R.hote) p.planches = max(0, p.planches - 1); batit({ type, x, y, z, a, base: planche(base) || null }, p, id); if (R.hote) R.autres(l, 'pose', id, type, x, y, z, a, base, num(p)); },
  coup(l, i, arme) { const p = R.hote ? l.p : qui(i); if (!p || !p.vivant || !ARMES[arme]) return; montreCoup(p, arme); if (R.hote) R.autres(l, 'coup', num(p), arme); },
  dalle(l, i) { const b = Monde.dalles[i]; if (b && !b.act && !b.mort) b.act = 1.1; if (R.hote) R.autres(l, 'dalle', i); },
  porte(l, i) { const b = Monde.blocs[i]; if (b && b.m && !b.mort) b.touche = R; if (R.hote) R.autres(l, 'porte', i); }
};
const VERS_HOTE = {
  mine(l, x, y, z) { const p = l.p; if (p && p.vivant && p.mines > 0 && [x, y, z].every(fini)) { p.mines--; ajouteMine(p, x, y, z); } }, toucheMine(l, id) { const m = S.mines.find(o => o.id === id); if (m && l.p && l.p.vivant) sauteMine(m, l.p); }, tirNoye(l, n) { if (l.p) { oteTir(l.p, n); R.autres(l, 'tirNoye', num(l.p), n); } },
  profil(l, version, skin, arme, pseudo, protec, ecu) {
    if (version !== VERSION_JEU) { R.vers(l, 'refus', 'Les appareils n\'ont pas la même version du jeu. Recharge la page sur chacun.'); R.vide(); setTimeout(() => R.perd(l), 800); return; }
    if (!l.profil) Sons.joue('coffre'); l.profil = { skin: SKINS[skin] ? skin : 0, arme: ARMES[arme] ? arme : null, pseudo: propre(pseudo), protec: PROTECTIONS[protec] && !PROTECTIONS[protec].ecu ? protec : 0, ecu: ecu === true }; diffuseSalon();
  },
  pret(l) { if (S.prets) S.prets.delete(l); },
  etat(l, d) { const p = l.p; if (!p || !p.vivant || S.etat !== 'jeu' || !fini(d.t)) return; mesureRetard(l, d.t); note(p, d.t, d.m); const arme = d.m && CLES_ARMES[d.m[9]]; if (arme && p.armes.includes(arme) && !(p.figeChoix > S.temps)) p.choix = arme; },
  touche(l, i, arme, vx, vz) { const v = qui(i); if (v && l.p && l.p.vivant && ARMES[arme] && fini(vx) && fini(vz)) frappe(v, l.p, arme, vx, vz); },
  explose(l, arme, x, y, z, id, n) { const w = ARMES[arme]; if (!l.p || !w || !w.splash || ![x, y, z].every(fini)) return; oteTir(l.p, n); explose({ par: l.p, w, arme, x, y, z, touche: planche(id), n }); },
  abime(l, id, d, poteau) { const c = planche(id); if (c && fini(d)) (poteau ? abimePoteau : abime)(c, min(40, max(0, d)), l.p); },
  mat(l, k, d) { const m = Monde.mats && Monde.mats[k]; if (m && l.p && fini(d)) abimeMat(m, min(60, max(0, d)), l.p); },
  chute(l, h, i) { if (l.p && fini(h)) { l.p.effondre = qui(i); atterrit(l.p, h); } },
  tombe(l) { if (l.p) chutePoussee(l.p); }
};
const VERS_INVITE = {
  refus(l, texte) { R.quitte(); accueil(texte); },
  salon(l, d) { R.salon = d; afficheSalon(); },
  debut(l, i, m) { rejointPartie(i, m); }, go() { cestParti(); }, retour() { retourSalon(); },
  etat(l, d) {
    if (S.etat !== 'jeu' || !S.moi || S.gel || !fini(d.t)) return; const e = d.t - performance.now() / 1000; l.decalage = l.decalage === undefined ? e : max(l.decalage, e); mesureRetard(l, d.t); S.limite = d.l; if (S.nau && fini(d.n)) S.nau.recu = d.n;
    if (d.z) { const z = S.zone, avant = z.attente; [z.x, z.z, z.r, z.phase, z.attente, z.t, z.nx, z.nz, z.nr] = d.z; z.attente = !!z.attente; if (avant && !z.attente) { annonce('La zone rétrécit !'); Sons.joue('zone'); } }
    d.p.forEach((m, i) => { const p = S.persos[i]; if (!p || !m || !p.vivant) return; if (m[10] + m[11] < p.pv + p.bouclier) p.flash = .15; p.pv = m[10]; p.bouclier = m[11]; if (!p.moi && fini(m[12])) p.score = m[12]; if (!p.moi) { note(p, d.t, m); p.choix = CLES_ARMES[m[9]] || p.choix; } });
  },
  moi(l, armes, planches, score, coffres, mines, prise) { const p = S.moi; if (!p) return; const avant = p.armes.join() + p.choix + p.mines; Object.assign(p, { armes, planches, score, coffres, mines }); if (prise) p.choix = prise; if (!armes.includes(p.choix)) p.choix = armes[0]; if (avant !== armes.join() + p.choix + mines) armesHud(); },
  dis(l, texte, d) { message(texte, d); }, annonce(l, texte) { annonce(texte); },
  aie(l, i) { aie(S.moi, qui(i)); }, num(l, i, d, b) { if (qui(i)) { chiffre(qui(i), d, b); Sons.joue('touche'); } },
  gaz(l, s) { S.moi.gazT = s; }, choc(l, dx, dz, f, h) { choc(S.moi, dx, dz, f, h); }, elan(l, x, z) { S.moi.kx += x; S.moi.kz += z; }, souleve(l, v, dx, dz, fort) { souleve(S.moi, v, dx, dz, fort); }, gele(l, s) { S.moi.gele = s; }, renait(l, assomme) { renait(S.moi, assomme); },
  boum(l, i, n, x, y, z, arme) { oteTir(qui(i), n); montreBoum({ x, y, z, arme }); }, tirNoye(l, i, n) { oteTir(qui(i), n); },
  usure(l, id, poteau, pv, i) { const c = planche(id); if (c) (poteau ? usePoteau : use)(c, pv, qui(i)); },
  vent(l, a, t0) { if (Monde.iles && fini(a) && fini(t0)) souffleVent(a, t0); },
  mat(l, k, pv, cote, i) { const m = Monde.mats && Monde.mats[k]; if (m) useMat(m, pv, cote, qui(i)); }, alerte(l, x, y, z) { montreAlerte(x, y, z); }, detone(l, x, y, z) { montreDetone(x, y, z); }, feu(l, x, y, z, vie) { allume(x, y, z, vie); },
  ouvre(l, id, i) { const c = S.coffres[id]; if (c && qui(i)) montreOuvre(c, qui(i)); }, sac(l, id, x, y, z, i) { creeCoffre(x, y, z, 0, true).pour = qui(i); },
  protec(l, i, n) { if (qui(i)) protege(qui(i), n); }, ecu(l, i) { if (qui(i)) prendEcu(qui(i), true); },
  mine(l, id, x, y, z, i) { montreMine(id, x, y, z, qui(i)); }, minee(l, id, eau) { oteMine(id, eau); }, butin(l, id, arme, x, y, z, i) { poseArme(arme, x, y, z, qui(i), null, id); }, pris(l, id, i) { const k = S.butins.findIndex(o => o.id === id); if (k >= 0) { montreButin(S.butins[k], qui(i)); scene.remove(S.butins[k].g); S.butins.splice(k, 1); } },
  dodo(l, v, par, soi, chute) { if (qui(v)) montreDodo(qui(v), qui(par), soi, chute); }, arrive(l, i) { if (qui(i)) montreArrivee(qui(i)); },
  parti(l, i) { const p = qui(i); if (p) { p.humain = false; journal(`${p.nom} est parti. L'ordinateur joue à sa place.`); } }, fin(l, L) { finitTous(L); }
};
const oteTir = (p, n) => { const i = S.tirs.findIndex(t => t.par === p && t.n === n && t.visuel); if (i >= 0) { scene.remove(S.tirs[i].m); S.tirs.splice(i, 1); } };
/* --- fin de partie, spectateur, départs --- */
function finPourTous() { // l'hôte annonce le classement des joueurs
  if (S.finie) return; const L = S.persos.filter(p => p.humain).map(p => [num(p), S.course ? rangCourse(p) : p.vivant ? 1 : p.place, p.score, p.coffres]).sort((a, b) => a[1] - b[1]); R.tous('fin', L); finitTous(L);
}
function finitTous(L) { S.bilan = L; for (const [i, , score, coffres] of L) { const p = S.persos[i]; p.score = score; p.coffres = coffres; } R.complet = false; const moi = L.find(([i]) => S.persos[i] === S.moi); finit(moi ? moi[1] : S.persos.length); }
function regarde() { // celui que suit la caméra : moi, puis un autre joueur quand je suis assommé
  const m = S.moi; if ((!R.actif && !S.suite) || !m || m.vivant || m.fin > 0) return m; if (S.vue && S.vue.vivant) return S.vue;
  const v = S.persos.find(p => p.vivant && p.humain) || S.persos.find(p => p.vivant); if (S.vue) S.vue.modele.visible = true; if (!v) return S.vue || m; montreVue(v); return v;
}
function montreVue(v) { if (S.vue && S.vue !== v) S.vue.modele.visible = true; S.vue = v; S.cam = S.epaule = S.viseA = undefined; S.zoom = 0; tHud = 0; S.armeVue = ''; $('hud').classList.add('spectateur'); $('v-nom').textContent = v.nom; $('v-fin').hidden = R.actif; }
function change(sens) { // l'éliminé passe d'un joueur encore en jeu à l'autre
  const n = S.persos.length; if (S.etat !== 'jeu' || !S.vue || S.moi.vivant) return; let i = S.persos.indexOf(S.vue); for (let k = 0; k < n; k++) { i = (i + sens + n) % n; if (S.persos[i].vivant && S.persos[i].g.visible) { montreVue(S.persos[i]); return; } }
}
function regardeSuite() { S.suite = true; S.finie = 0; S.etat = 'jeu'; $('fin').hidden = true; $('hud').hidden = false; lacheTout(); }
function finSuite() { if (!S.suite) return; S.suite = false; S.etat = 'fin'; $('hud').hidden = true; $('fin').hidden = false; const L = S.persos.filter(p => p.vivant); $('f-suite').hidden = L.length < 2; if (L.length === 1) $('f-place').textContent = `Tu finis ${S.place}e sur ${S.persos.length}. ${L[0].nom} gagne la partie.`; }
function departJoueur(l) {
  if (S.prets) S.prets.delete(l); const p = l.p; l.p = null; diffuseSalon(); if (S.etat !== 'jeu' || !p || !S.persos.includes(p)) return;
  Object.assign(p, { distant: false, lien: null, humain: false, car: CARACTERES.stratege, tampon: null, yAppui: p.y, sonne: 0, support: null }); if (S.course) { p.vit = S.niveau.course; p.ia.k = max(0, Monde.parcours.findIndex(w => w.z > p.z)); p.ia.x = undefined; }
  journal(`${p.nom} est parti. L'ordinateur joue à sa place.`); R.tous('parti', num(p)); if (S.course ? S.persos.every(o => !o.humain || S.arrives.includes(o)) : !S.persos.some(o => o.humain && o.vivant)) finPourTous();
}
/* --- salon --- */
const CARTES_NOMS = { ile: "L'île", course: 'La course', maison: 'La maison géante', bateau: 'Le bateau', ciel: 'Les îles du ciel' }, NIVEAUX_NOMS = { facile: 'facile', normal: 'normal', costaud: 'costaud' };
let tVeille = null; const veille = async () => { try { if (R.actif && navigator.wakeLock && !document.hidden) tVeille = await navigator.wakeLock.request('screen'); } catch (e) {} }; // l'écran de l'hôte ne doit pas s'éteindre
function accueil(texte = '') { if (S.etat !== 'menu') menu(); $('menu').hidden = true; $('plusieurs').hidden = false; $('p-accueil').hidden = false; $('p-salon').hidden = true; $('p-etat').textContent = texte; if (tVeille) { tVeille.release().catch(() => {}); tVeille = null; } }
function diffuseSalon() { if (!R.hote) return; const J = joueurs(); R.salon = { carte: garde.carte, niveau: garde.niveau, noms: J.map((j, i) => i ? j.nom : R.monNom) }; for (const l of R.liens) if (l.profil) R.vers(l, 'salon', { ...R.salon, toi: J.findIndex(j => j.lien === l) }); if (S.etat === 'menu') afficheSalon(); }
function afficheSalon() {
  const d = R.salon; if (!d || S.etat !== 'menu') return; const toi = R.hote ? 0 : d.toi; $('menu').hidden = true; $('plusieurs').hidden = false; $('p-accueil').hidden = true; $('p-salon').hidden = false; $('p-code').textContent = R.code; $('p-hote').hidden = $('p-lance').hidden = $('p-invitation').hidden = !R.hote; $('p-partage').hidden = !navigator.share;
  $('p-joueurs').replaceChildren(...d.noms.map((n, i) => { const e = document.createElement('li'); e.textContent = i === toi ? `${n} (toi)` : n; return e; }));
  $('p-lance').disabled = d.noms.length < 2; $('p-etat').textContent = R.hote ? (d.noms.length < 2 ? 'En attente des autres. Garde le jeu ouvert.' : d.noms.length < 3 ? 'Tu peux lancer, ou attendre un troisième joueur.' : 'Tout le monde est là !') : `${CARTES_NOMS[d.carte]}, niveau ${NIVEAUX_NOMS[d.niveau]}. L'hôte va lancer la partie.`;
}
function retourSalon() { menu(); $('menu').hidden = true; R.complet = false; if (R.hote) diffuseSalon(); else afficheSalon(); }
function branchePlusieurs(clic) {
  R.recoit = (l, [type, ...e]) => { const f = (Object.hasOwn(DE_TOUS, type) && DE_TOUS[type]) || (Object.hasOwn(R.hote ? VERS_HOTE : VERS_INVITE, type) && (R.hote ? VERS_HOTE : VERS_INVITE)[type]); if (f && (S.etat === 'jeu' || !DE_TOUS[type])) f(l, ...e); };
  R.arrive = l => { if (!R.hote) { $('p-etat').textContent = 'Connecté !'; envoieProfil(); } veille(); };
  R.part = l => { if (R.hote) departJoueur(l); else { R.quitte(); accueil('La liaison avec l\'autre appareil est coupée.'); } };
  R.echec = t => accueil(t); R.pret = () => { diffuseSalon(); veille(); };
  setInterval(() => { if (!R.actif || document.hidden) return; R.tous('.'); R.vide(); const t = performance.now(); for (const l of R.liens.slice()) if (l.ouvert && t - l.dernier > 20000) R.perd(l); }, 1000);
  const rejoint = () => { const code = $('p-saisie').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(code)) { $('p-etat').textContent = 'Le code a 5 lettres ou chiffres.'; return; } $('p-saisie').blur(); $('p-etat').textContent = 'Recherche de la partie…'; if (R.actif) R.quitte(); R.rejoint(code); };
  clic('b-plusieurs', () => accueil()); clic('p-ferme', () => { R.quitte(); accueil(); $('plusieurs').hidden = true; menu(); }); clic('p-cree', () => { if (R.actif) R.quitte(); $('p-etat').textContent = 'Création de la partie…'; R.cree(); }); clic('p-rejoint', rejoint);
  $('p-saisie').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { Sons.demarre(); rejoint(); } });
  clic('p-lance', () => { if (!$('jouer').disabled) nouvellePartie(); }); clic('p-partage', () => { navigator.share({ title: 'L\'île aux Champis', text: `Rejoins ma partie avec le code ${R.code}`, url: `${location.origin}${location.pathname}?partie=${R.code}` }).catch(() => {}); });
  const code = new URLSearchParams(location.search).get('partie'); if (code && /^[A-Za-z0-9]{5}$/.test(code)) { S.invitation = code.toUpperCase(); }
}
/* ---------- boutique et sauvegarde (tout reste sur l'appareil) ---------- */
const vignettes = {}, scV = new T.Scene(), camV = new T.PerspectiveCamera(30, 1, .1, 20); scV.add(new T.HemisphereLight('#ffffff', '#d8c9a8', 2)); { const l = new T.DirectionalLight('#fff4dd', 2.4); l.position.set(-2, 3, 4); scV.add(l); }
function photographie(liste) { // [clé, objet, distance, hauteur]
  const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); rendu.setPixelRatio(1); rendu.setSize(160, 160, false); rendu.setClearColor('#fff3d6');
  for (const [cle, o, d, h] of liste) { scV.add(o); camV.position.set(0, h, d); camV.lookAt(0, h, 0); rendu.render(scV, camV); x.drawImage(rendu.domElement, 0, 0, 160, 160); vignettes[cle] = c.toDataURL('image/png'); scV.remove(o); }
  rendu.setPixelRatio(qualite); taille();
}
const protecPayantes = PROTECTIONS.map((_, i) => i).filter(i => i); let onglet = 'tenues';
function boutique(quoi = onglet) {
  onglet = quoi; if (!vignettes.s0 && quoi === 'tenues') photographie(SKINS.map((k, i) => { const M = creeModele(i); poseModele(M, 'bulles', false); M.arme.visible = false; M.modele.rotation.y = -.35; return ['s' + i, M.modele, 4.4, 1]; })); if (!vignettes.p1 && quoi === 'protections') photographie(protecPayantes.map(n => { const M = creeModele(garde.skin); poseModele(M, 'bulles', false); M.arme.visible = false; if (n === ECU) metEcu(M, true); else metProtection(M, n); poseModele(M, 'bulles', false); M.modele.rotation.y = n === 3 ? 2.6 : -.35; return ['p' + n, M.modele, 2.6, 1.2]; }));
  $('boutique').hidden = false; $('b-pieces').textContent = garde.pieces; for (const b of document.querySelectorAll('[data-onglet]')) b.setAttribute('aria-pressed', b.dataset.onglet === quoi);
  $('rayon').hidden = quoi === 'sauvegarde'; $('coffre-fort').hidden = quoi !== 'sauvegarde'; if (quoi === 'sauvegarde') { $('mon-code').textContent = codeSauvegarde(); $('code-dit').textContent = ''; return; }
  const articles = quoi === 'tenues' ? SKINS.map((k, i) => ({ cle: 's' + i, nom: k.nom, prix: k.prix, a: possede(i), mis: garde.skin === i, achete: () => garde.skins.push(k.nom), met: () => { garde.skin = i; } })).filter(k => k.prix || R.actif) : quoi === 'protections' ? protecPayantes.map(n => { const k = PROTECTIONS[n]; return { cle: 'p' + n, nom: k.nom, detail: k.ecu ? `arrête ${ECU_PARE * 100} % des coups de face, avec une arme à une main` : `-${Math.round(k.pare * 100)} % de dégâts${k.allure < 1 ? ', un peu lourde' : ''}`, prix: k.prix, a: garde.protections.includes(n), mis: k.ecu ? garde.ecu : garde.protec === n, achete: () => garde.protections.push(n), met: () => { if (k.ecu) garde.ecu = !garde.ecu; else garde.protec = garde.protec === n ? 0 : n; } }; }) : ORDRE_ARMES.filter(a => PRIX_ARMES[a]).map(a => ({ cle: a, nom: ARMES[a].nom, detail: [poids(a), ARMES[a].main1 ? 'une main' : '', distance(a), ARMES[a].mine ? '' : rythme(a)].filter(Boolean).join(', '), exclu: ARMES[a].exclu, prix: PRIX_ARMES[a], a: garde.armes.includes(a), mis: garde.arme === a, achete: () => garde.armes.push(a), met: () => { garde.arme = garde.arme === a ? null : a; } }));
  $('rayon').replaceChildren(...articles.map(k => {
    const b = document.createElement('button'), im = new Image(), n = document.createElement('span'), i = document.createElement('i'), px = document.createElement('b'); im.src = vignettes[k.cle]; im.alt = ''; n.textContent = k.nom; if (k.detail) i.textContent = k.detail; else if (k.poids !== undefined) i.textContent = `${k.poids ? `Arme ${k.poids}` : 'Poids moyen'}, ${k.rythme}`; px.textContent = k.mis ? 'Choisi' : k.a ? 'Prendre' : garde.pieces >= k.prix ? `Acheter : ${k.prix}` : `${k.prix} pièces`; b.className = (k.mis ? 'mis' : k.a ? 'a' : garde.pieces >= k.prix ? 'ok' : 'cher') + (k.exclu ? ' exclu' : ''); b.append(im, n, ...(k.poids !== undefined || k.detail ? [i] : []), px);
    b.addEventListener('click', () => { if (!k.a) { if (garde.pieces < k.prix) { $('dit').textContent = `Il te manque ${k.prix - garde.pieces} pièces.`; return; } garde.pieces -= k.prix; k.achete(); k.met(); Sons.joue('coffre'); $('dit').textContent = `${k.nom} est à toi !`; } else { k.met(); $('dit').textContent = ''; } sauve(); if (S.etat === 'menu') vitrine(true); envoieProfil(); if (R.hote) diffuseSalon(); boutique(); }); return b;
  }));
}
const tenuesPayantes = SKINS.filter(k => k.prix).map(k => k.nom), armesPayantes = ORDRE_ARMES.filter(a => PRIX_ARMES[a]), controle = l => l.reduce((a, v, i) => (a * 31 + v * (i + 7)) % 1291, 17);
function codeSauvegarde() { const m = (l, p) => l.reduce((a, v, i) => a + (p.includes(v) ? 2 ** i : 0), 0), l = [2, garde.pieces, m(tenuesPayantes, garde.skins), m(armesPayantes, garde.armes), garde.victoires, m(protecPayantes, garde.protections)]; return [...l, controle(l)].map(v => v.toString(36).toUpperCase()).join('-'); }
function restaure(code) {
  const l = code.trim().split(/[-\s]+/).map(v => parseInt(v, 36)); if (l.some(v => !Number.isSafeInteger(v) || v < 0) || ![1, 2].includes(l[0]) || l.length !== 5 + l[0] || controle(l.slice(0, -1)) !== l[l.length - 1]) return false; // version 1 : avant les protections
  garde.pieces = max(garde.pieces, l[1]); garde.victoires = max(garde.victoires, l[4]); tenuesPayantes.forEach((v, i) => { if (Math.floor(l[2] / 2 ** i) % 2 && !garde.skins.includes(v)) garde.skins.push(v); }); armesPayantes.forEach((v, i) => { if (Math.floor(l[3] / 2 ** i) % 2 && !garde.armes.includes(v)) garde.armes.push(v); }); if (l[0] > 1) protecPayantes.forEach((v, i) => { if (Math.floor(l[5] / 2 ** i) % 2 && !garde.protections.includes(v)) garde.protections.push(v); }); sauve(); return true;
}
const envoieProfil = () => { if (R.actif && !R.hote && R.liens[0]) R.vers(R.liens[0], 'profil', VERSION_JEU, garde.skin, garde.arme || '', garde.pseudo, garde.protec, garde.ecu); }; // un invité dit à l'hôte ce qu'il porte
function ouvrePseudo() { $('pseudo').hidden = false; $('s-pseudo').value = garde.pseudo; $('s-pseudo').focus(); }
function changePseudo(v) { garde.pseudo = propre(v); sauve(); $('s-pseudo').blur(); $('pseudo').hidden = true; envoieProfil(); affNiveau(); }
function affNiveau() { for (const b of document.querySelectorAll('.b-pseudo')) b.textContent = garde.pseudo || 'Mon pseudo'; if (R.hote) diffuseSalon(); $('m-pieces').textContent = garde.pieces; for (const b of document.querySelectorAll('[data-carte]')) b.setAttribute('aria-pressed', b.dataset.carte === garde.carte); for (const b of document.querySelectorAll('[data-niveau]')) b.setAttribute('aria-pressed', b.dataset.niveau === garde.niveau); $('m-victoires').textContent = garde.victoires ? `${garde.victoires} victoire${garde.victoires > 1 ? 's' : ''}` : ''; for (const b of document.querySelectorAll('.son')) b.textContent = garde.son ? 'Son : oui' : 'Son : non'; }

/* ---------- commandes ---------- */
function lacheTout() { entree.joy = entree.regard = null; entree.jx = entree.jy = 0; entree.tir = entree.saut = false; entree.touches = {}; $('joy').classList.remove('la'); document.querySelectorAll('.appuie').forEach(b => b.classList.remove('appuie')); }
const zoneT = $('toucher');
const tourne = (dx, dy, k = .0062) => { const p = S.moi; if (!p || S.etat !== 'jeu') return; if (S.zoom > .5) k *= .34; p.a -= dx * k; p.pitch = min(.9, max(-1.1, p.pitch - dy * k * .75)); };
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
const pose = () => { const p = S.moi; if (S.course || S.gel) return; entree.apercu = 2.5; if (p && p.vivant && !p.plane) construit(p, p.a); };
bouton('b-construit', pose);
addEventListener('keydown', e => { if (S.etat !== 'jeu') return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.code)) e.preventDefault(); if (e.repeat) return; entree.touches[e.code] = true; if (e.code === 'ArrowLeft') change(-1); if (e.code === 'ArrowRight') change(1); if (e.code === 'KeyE') pose(); if (e.code === 'KeyP' || e.code === 'Escape') pause(true); const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code) || [])[1]; /* la touche elle-même : sans Majuscule sur un clavier français */ if (n >= 1 && S.moi.vivant && S.moi.armes[n - 1]) choisitArme(S.moi.armes[n - 1]); });
addEventListener('keyup', e => { entree.touches[e.code] = false; });
for (const n of ['gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => { if (!(e.target.closest && e.target.closest('.libre'))) e.preventDefault(); });
document.addEventListener('touchmove', e => { if (!(e.target.closest && e.target.closest('.defile'))) e.preventDefault(); }, { passive: false });
addEventListener('pagehide', () => { if (R.actif) R.quitte(); }); // page fermée : les autres sont prévenus tout de suite
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); else if (R.actif) { for (const l of R.liens) l.dernier = performance.now(); R.reconnecte(); veille(); } }); addEventListener('blur', () => { if (S.etat === 'jeu') lacheTout(); });
const clic = (id, f) => $(id).addEventListener('click', () => { Sons.demarre(); f(); });
clic('f-suite', regardeSuite); clic('v-fin', finSuite); clic('v-g', () => change(-1)); clic('v-d', () => change(1)); clic('jouer', nouvellePartie); clic('rejouer', nouvellePartie); branchePlusieurs(clic); clic('b-pause', () => pause(true)); clic('reprendre', () => pause(false)); clic('quitter', () => { if (R.actif) R.quitte(); menu(); }); clic('f-menu', () => { if (!R.actif) menu(); else { if (R.hote) R.tous('retour'); retourSalon(); } }); for (const b of document.querySelectorAll('.b-boutique')) b.addEventListener('click', () => { Sons.demarre(); $('dit').textContent = ''; boutique('tenues'); }); clic('b-ferme', () => { $('boutique').hidden = true; affNiveau(); });
for (const b of document.querySelectorAll('[data-onglet]')) b.addEventListener('click', () => { $('dit').textContent = ''; boutique(b.dataset.onglet); });
for (const b of document.querySelectorAll('.b-pseudo')) b.addEventListener('click', () => { Sons.demarre(); ouvrePseudo(); });
clic('pseudo-ok', () => changePseudo($('s-pseudo').value)); clic('pseudo-non', () => { $('s-pseudo').blur(); $('pseudo').hidden = true; }); $('s-pseudo').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') changePseudo($('s-pseudo').value); });
clic('copie', () => { const c = codeSauvegarde(); try { navigator.clipboard.writeText(c).then(() => { $('code-dit').textContent = 'Code copié.'; }, () => { $('code-dit').textContent = 'Copie impossible : note le code.'; }); } catch (e) { $('code-dit').textContent = 'Copie impossible : note le code.'; } });
clic('restaure', () => { const ok = restaure($('code').value); if (ok) { $('code').value = ''; boutique('sauvegarde'); } $('code-dit').textContent = ok ? 'Sauvegarde retrouvée !' : 'Ce code ne marche pas. Vérifie chaque caractère.'; });
for (const b of document.querySelectorAll('[data-niveau]')) b.addEventListener('click', () => { garde.niveau = b.dataset.niveau; sauve(); affNiveau(); });
for (const b of document.querySelectorAll('[data-carte]')) b.addEventListener('click', () => { if (garde.carte !== b.dataset.carte) choisitCarte(b.dataset.carte); });
for (const [id, s] of [['skin-g', -1], ['skin-d', 1]]) $(id).addEventListener('click', () => { do garde.skin = (garde.skin + s + SKINS.length) % SKINS.length; while (!possede(garde.skin)); sauve(); vitrine(true); });
for (const b of document.querySelectorAll('.son')) b.addEventListener('click', () => { garde.son = Sons.actif = !garde.son; sauve(); affNiveau(); });

function taille() { const l = innerWidth, h = innerHeight; rendu.setSize(l, h, false); camera.aspect = l / h; S.zoomMis = -1; camera.fov = champ(); camera.updateProjectionMatrix(); }
addEventListener('resize', taille); taille();
let dernier = 0, lent = 0;
function image(t) {
  if (!S.manuel) requestAnimationFrame(image); if (R.actif) { diffuse(t); R.vide(); } const brut = (t - dernier) / 1000 || .016, dt = min(.05, brut); dernier = t;
  dessine(dt, t / 1000);
  // si l'appareil peine, on baisse la finesse puis les ombres
  if (S.etat === 'jeu' && brut < .5) { lent = max(0, lent + (brut > .027 ? 1 : -.6)); if (lent > 90) { lent = 0; if (qualite > 1) { qualite = max(1, qualite - .35); rendu.setPixelRatio(qualite); taille(); } else if (soleil.castShadow) soleil.castShadow = false; else if (qualite > .7) { qualite = .7; rendu.setPixelRatio(qualite); taille(); } } }
}
function dessine(dt, t) {
  const n = dt > .026 ? 2 : 1; for (let i = 0; i < n; i++) avance(dt / n);
  majParticules(S.etat === 'pause' ? 0 : dt); placeCamera(dt, t); if (S.etat === 'jeu') majHud(dt);
  if (Monde.decors) { const q = S.etat === 'menu' ? 0 : S.vue && !S.moi.vivant ? S.vue.z : S.moi.z; let d = Monde.decors[0]; for (const o of Monde.decors) if (o.z - 6 < q) d = o; if (d.teinte === undefined) d.teinte = new T.Color(d.brume); scene.fog.color.lerp(d.teinte, min(1, dt * 1.2)); for (const m of Monde.lointains) m.visible = m.zDebut < camera.position.z + 235; if (S.decor !== d && S.etat === 'jeu') { S.decor = d; if (S.temps > 1) annonce(d.nom); } }
  tempsEau.value = t % 4000; ciel.position.copy(camera.position); nuages.rotation.set(0, t * .004, 0); ciel.quaternion.identity(); if (Monde.bateau && S.etat !== 'menu') { ciel.quaternion.setFromUnitVectors(v2.set(0, 1, 0), camera.up); nuages.quaternion.premultiply(ciel.quaternion); } if (Monde.bateau) { const c = camera.position, sous = S.etat === 'jeu' && eauEn(c.x, c.y, c.z) > c.y; if (sous !== S.sous) { S.sous = sous; $('noye').style.opacity = sous ? 1 : 0; ciel.visible = nuages.visible = !sous; const [k, a, f] = sous ? ['#2f9fb8', 2, 70] : Monde.brouillard; scene.fog.color.set(k); scene.fog.near = a; scene.fog.far = f; scene.background.set(k); } if (S.etat === 'menu') { if (Monde.eauP.a) Monde.eauP = plansEau(0, 1); majMer(dt); } } spores.position.set(camera.position.x, max(hauteur(camera.position.x, camera.position.z), camera.position.y - 9) + sin(t * .5), camera.position.z); spores.rotation.y = t * .03;
  if (Monde.iles) { Monde.nuagesVus.maj(camera.position, t); const f = S.etat === 'jeu' && S.vent ? max(forceVent(), .3 * min(1, max(0, (S.temps - S.vent.t0 + VENT.annonce) * 1.5)) * (S.temps < S.vent.t0 ? 1 : 0)) : 0; Monde.ventVu.maj(camera.position, dt, S.vent ? S.vent.a : 0, f); for (const m of Monde.tournants) m.rotation.z = t * (.5 + f * 1.4); }
  if (Monde.id === 'ile') Monde.eau.position.y = .35 + sin(t * .8) * .08; if (S.zone && mur.visible) { mur.position.set(S.zone.x, Monde.iles ? 34 : 40, S.zone.z); mur.scale.set(max(.01, S.zone.r), 1, max(.01, S.zone.r)); mur.material.uniforms.t.value = t; mur.material.uniforms.bas.value = Monde.iles ? -11 : -99; }
  Feu.dessine(S.etat === 'menu' ? [] : S.feux || [], scene, camera, S.temps || 0); rendu.render(scene, camera);
}
entree.apercu = 0; photographie(ORDRE_ARMES.map(a => { const g = new T.Group(), m = new T.Mesh(geoArmes[a], matDouble), b = new T.Box3().setFromBufferAttribute(geoArmes[a].attributes.position), c = b.getCenter(new T.Vector3()), l = b.getSize(new T.Vector3()); m.position.copy(c).negate(); g.add(m); g.rotation.set(.18, PI / 2 + .35, 0, 'XYZ'); return [a, g, max(l.y, l.z) * 2.15 + .25, 0]; }));
changeCarte(garde.carte); vitrine(true); affNiveau(); $('jouer').disabled = false; $('jouer').textContent = 'Jouer'; if (S.invitation) { accueil('Touche Rejoindre pour entrer dans la partie.'); $('p-saisie').value = S.invitation; } requestAnimationFrame(image);
window.__jeu = { prendEcu, nageur, cogne, poseMine, sauteMine, frappe, explose, PROTECTIONS, protege, change, regardeSuite, finSuite, regarde, suitCampeur, campeur, R, blesse, finPourTous, tire, viseCible, poseArme, laisseArmes, coffrePermis, S, Monde, garde, entree, avance, dessine, nouvellePartie, construit, plan, camera, soleil, rendu, scene, vitrine, changeCarte, choisitCarte, SKINS, ARMES, codeSauvegarde, restaure, boutique, tireCoffres, choc, souleve, bouge, anime, pense, perchoir, traceVers, vueLibre, abimeMat, detone, allume, saute, lance, majTirs };
}
