'use strict';
// Personnages (34 tenues, dont 18 à la boutique) et armes-jouets. Le modèle regarde vers +z ; sa droite est vers -x.
const CAPS = (r, l) => new T.CapsuleGeometry(r, l, 3, 9);
function blocRond(w, h, d, r = .08) { // boîte aux arêtes adoucies
  const g = new T.BoxGeometry(2, 2, 2, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, m = [w / 2, h / 2, d / 2]; r = Math.min(r, ...m.map(v => v * .95));
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)], bord = c.map(t => Math.abs(t) > .9), dedans = c.map((t, k) => Math.sign(t) * (m[k] - r));
    v.set(...c.map((t, k) => bord[k] ? Math.sign(t) : 0)).normalize(); p.setXYZ(i, dedans[0] + v.x * r, dedans[1] + v.y * r, dedans[2] + v.z * r); n.setXYZ(i, v.x, v.y, v.z);
  } return g;
}
const TORE = (r, e, a = Math.PI * 2, s = 18) => new T.TorusGeometry(r, e, 6, s, a);
const LOBE = new T.SphereGeometry(1, 12, 9), DEMI = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), PI2 = Math.PI / 2;
const TETE = 1.66; // hauteur du centre de la tête

const CHEVEUX = {
  court: c => [P(LOBE, c, 0, TETE + .07, -.035, .225, .215, .225), P(LOBE, c, .07, TETE + .2, .12, .13, .07, .1, .3, 0, -.3), P(LOBE, c, -.08, TETE + .2, .1, .12, .07, .1, .3, 0, .3)],
  long: c => [P(LOBE, c, 0, TETE + .06, -.04, .24, .225, .23), P(LOBE, c, 0, TETE - .16, -.14, .2, .27, .11), P(LOBE, c, .19, TETE - .06, .02, .06, .2, .1), P(LOBE, c, -.19, TETE - .06, .02, .06, .2, .1), P(LOBE, c, .05, TETE + .2, .12, .17, .07, .1, .3, 0, -.2)],
  queue: c => [P(LOBE, c, 0, TETE + .06, -.03, .228, .215, .225), P(LOBE, c, 0, TETE + .13, -.27, .08, .08, .08), P(LOBE, c, 0, TETE - .08, -.34, .075, .23, .08, .25), P(LOBE, c, 0, TETE + .19, .11, .17, .06, .1, .35)],
  boucles: c => Array.from({ length: 17 }, (_, i) => { const a = i * 2.4, t = .15 + i / 17 * 1.45; return P(PETITE, c, Math.sin(a) * Math.sin(t) * .22, TETE + .06 + Math.cos(t) * .2, Math.cos(a) * Math.sin(t) * .2 - .05, .1); }),
  piques: c => [P(LOBE, c, 0, TETE + .06, -.03, .225, .2, .22), ...[[0, .14, -.5], [.1, .08, -.1], [-.1, .08, -.1], [0, -.02, .1], [.13, -.08, .3], [-.13, -.08, .3], [0, -.17, .6]].map(([x, z, r]) => P(CONE, c, x, TETE + .3, z, .075, .22, .075, -r, 0, -x * 3))],
  carre: c => [P(LOBE, c, 0, TETE + .06, -.04, .245, .22, .235), P(LOBE, c, 0, TETE - .08, -.12, .225, .16, .14), P(LOBE, c, .2, TETE - .04, .03, .05, .15, .09), P(LOBE, c, -.2, TETE - .04, .03, .05, .15, .09), P(blocRond(.36, .07, .08, .03), c, 0, TETE + .16, .185)],
  rien: () => []
};
const COIFFES = {
  casquette: (c, d) => [P(DEMI, c, 0, TETE + .08, -.01, .24, .2, .24), P(blocRond(.3, .03, .2, .015), d, 0, TETE + .1, .29, 1, 1, 1, .12), P(PETITE, d, 0, TETE + .28, -.01, .025)],
  envers: (c, d) => [P(DEMI, c, 0, TETE + .08, -.03, .255, .235, .255), P(blocRond(.28, .03, .18, .015), d, 0, TETE + .08, -.3, 1, 1, 1, -.2)],
  safari: (c, d) => [P(TUBE, c, 0, TETE + .13, 0, .36, .025, .36), P(DEMI, c, 0, TETE + .13, 0, .235, .2, .235), P(TUBE, d, 0, TETE + .16, 0, .24, .05, .24)],
  astronaute: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .95, 2 * Math.PI - 1.9), c, 0, TETE + .02, -.02, .33, .34, .33), P(TORE(.27, .035), d, 0, TETE + .02, .16, 1, 1.08, 1), P(TORE(.2, .05), '#c8d2dc', 0, 1.45, 0, 1, 1, 1, PI2), P(TUBE, d, .33, TETE + .05, -.02, .05, .06, .05, 0, 0, PI2), P(TUBE, d, -.33, TETE + .05, -.02, .05, .06, .05, 0, 0, PI2)],
  ninja: (c, d) => [P(DEMI, c, 0, TETE + .03, -.02, .24, .26, .245), P(LOBE, c, 0, TETE - .1, .01, .222, .17, .225), P(TORE(.235, .025), d, 0, TETE + .1, -.01, 1, 1, 1.6, PI2), P(blocRond(.06, .28, .02), d, .06, TETE - .02, -.27, 1, 1, 1, .3, 0, .25), P(blocRond(.06, .24, .02), d, -.05, TETE, -.27, 1, 1, 1, .3, 0, -.25)],
  pirate: (c, d) => [P(DEMI, c, 0, TETE + .1, 0, .25, .19, .24), ...[0, 2.09, 4.19].map(a => P(blocRond(.52, .16, .04, .02), c, Math.sin(a + Math.PI) * .2, TETE + .18, Math.cos(a + Math.PI) * .2, 1, 1, 1, 0, a, 0)), P(PETITE, d, 0, TETE + .2, .24, .05, .05, .02), P(blocRond(.13, .1, .03), '#22252e', -.085, TETE + .025, .205), P(TORE(.225, .012), '#22252e', 0, TETE + .06, 0, 1, 1, 1, PI2, .25)],
  heaume: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .8, 2 * Math.PI - 1.6), c, 0, TETE, 0, .255, .3, .26), P(TORE(.24, .025), '#e0b13a', 0, TETE + .1, 0, 1, 1, 1, PI2), P(blocRond(.045, .2, .04), c, 0, TETE + .02, .25), ...[0, 1, 2, 3].map(i => P(LOBE, d, 0, TETE + .33 - i * .035, .06 - i * .11, .05, .1, .09))],
  magicien: (c, d) => [P(TUBE, c, 0, TETE + .14, 0, .4, .025, .4), P(CONE, c, 0, TETE + .4, -.02, .24, .52, .24, -.1), P(CONE, c, 0, TETE + .66, -.12, .09, .22, .09, -.7), P(TUBE, d, 0, TETE + .18, 0, .24, .05, .24), ...[0, 1, 2].map(i => P(GRAIN, d, Math.sin(i * 2 + .3) * .15, TETE + .32 + i * .07, Math.cos(i * 2 + .3) * .15, .035))],
  pompier: (c, d) => [P(DEMI, c, 0, TETE + .09, 0, .255, .23, .27), P(TUBE, c, 0, TETE + .1, -.03, .33, .025, .37), P(blocRond(.045, .06, .5), d, 0, TETE + .3, 0), P(blocRond(.14, .15, .03), d, 0, TETE + .2, .25, 1, 1, 1, -.25)],
  champi: (c, d) => chapeau(.42, .3, TETE + .1, c, '#ffe7c4', d, 8, 20),
  couronne: (c, d) => [P(new T.CylinderGeometry(.2, .18, .1, 16, 1, true), c, 0, TETE + .25, 0), ...[0, 1, 2, 3, 4, 5].map(i => P(CONE, c, Math.sin(i * 1.047) * .19, TETE + .34, Math.cos(i * 1.047) * .19, .05, .13, .05)), ...[0, 1, 2, 3, 4, 5].map(i => P(PETITE, d, Math.sin(i * 1.047) * .19, TETE + .41, Math.cos(i * 1.047) * .19, .028))],
  dino: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .85, 2 * Math.PI - 1.7), c, 0, TETE + .02, -.02, .285, .3, .285), P(LOBE, c, 0, TETE + .26, .16, .17, .09, .17), P(PETITE, '#ffffff', .1, TETE + .33, .12, .05), P(PETITE, '#ffffff', -.1, TETE + .33, .12, .05), P(PETITE, '#22252e', .105, TETE + .335, .16, .022), P(PETITE, '#22252e', -.105, TETE + .335, .16, .022), ...[0, 1, 2, 3].map(i => P(CONE, d, 0, TETE + .33 - i * .15, -.18 - (i ? .1 : 0), .06, .15, .06, -.7 - i * .35))],
  robot: (c, d) => [P(blocRond(.46, .42, .42, .07), c, 0, TETE + .03, 0), P(blocRond(.36, .17, .03, .02), '#1c2733', 0, TETE + .06, .205), P(PETITE, d, .08, TETE + .06, .222, .04, .045, .015), P(PETITE, d, -.08, TETE + .06, .222, .04, .045, .015), P(TUBE, '#7d8a99', 0, TETE + .3, 0, .015, .16, .015), P(PETITE, d, 0, TETE + .4, 0, .045), P(TUBE, '#7d8a99', 0, TETE + .03, 0, .06, .54, .06, 0, 0, PI2), P(blocRond(.2, .04, .02), '#7d8a99', 0, TETE - .11, .21)],
  heros: (c, d) => [P(blocRond(.4, .1, .06, .03), c, 0, TETE + .03, .175), P(PETITE, '#ffffff', .083, TETE + .03, .205, .045, .03, .015), P(PETITE, '#ffffff', -.083, TETE + .03, .205, .045, .03, .015)],
  plongee: (c, d) => [P(DEMI, c, 0, TETE + .03, -.02, .238, .25, .24), P(LOBE, c, 0, TETE - .08, -.05, .23, .19, .19), P(blocRond(.36, .16, .1, .05), d, 0, TETE + .04, .18), P(blocRond(.3, .1, .02, .01), '#a8f0ff', 0, TETE + .04, .235), P(TUBE, d, .25, TETE + .16, -.02, .022, .42, .022)],
  viking: (c, d) => [P(DEMI, c, 0, TETE + .06, -.01, .25, .24, .25), P(TORE(.235, .025), '#a86d40', 0, TETE + .08, -.01, 1, 1, 1.4, PI2), ...[-1, 1].flatMap(k => [P(CONE, d, k * .3, TETE + .2, 0, .06, .2, .06, 0, 0, -k * 1.1), P(CONE, d, k * .39, TETE + .33, 0, .04, .18, .04, 0, 0, -k * .2)])],
  cowboy: (c, d) => [P(LOBE, c, 0, TETE + .15, 0, .4, .035, .34), P(TUBE, c, 0, TETE + .25, 0, .19, .2, .2), P(LOBE, c, 0, TETE + .35, 0, .19, .05, .2), P(TUBE, d, 0, TETE + .19, 0, .2, .05, .21), ...[-1, 1].map(k => P(LOBE, c, k * .33, TETE + .2, 0, .09, .03, .26, 0, 0, k * .7))],
  toque: (c) => [P(TUBE, c, 0, TETE + .24, -.01, .2, .2, .2), ...[0, 1, 2, 3, 4, 5].map(i => P(LOBE, c, Math.sin(i * 1.047) * .13, TETE + .38, Math.cos(i * 1.047) * .13, .13, .11, .13)), P(LOBE, c, 0, TETE + .43, 0, .15, .1, .15)],
  abeille: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .85, 2 * Math.PI - 1.7), c, 0, TETE + .02, -.02, .275, .29, .275), P(TORE(.27, .035), d, 0, TETE + .05, -.06, 1, 1, 1, .15), ...[-1, 1].flatMap(k => [P(TUBE, d, k * .1, TETE + .38, .05, .012, .2, .012, .2, 0, -k * .3), P(PETITE, d, k * .13, TETE + .49, .07, .04), P(LOBE, '#dff6ff', k * .3, 1.22, -.24, .24, .13, .02, 0, k * .4, k * .5), P(LOBE, '#dff6ff', k * .24, 1.02, -.23, .17, .1, .02, 0, k * .4, -k * .3)])],
  noel: (c, d) => [P(DEMI, c, 0, TETE + .1, -.01, .24, .24, .24), P(CONE, c, .06, TETE + .36, -.03, .17, .32, .17, -.1, 0, -.5), P(TORE(.235, .045), d, 0, TETE + .11, -.01, 1, 1, 1, PI2), P(PETITE, d, .2, TETE + .47, -.05, .07), P(LOBE, d, 0, TETE - .17, .12, .16, .17, .1), P(LOBE, d, .06, TETE - .075, .2, .07, .03, .03, 0, 0, -.2), P(LOBE, d, -.06, TETE - .075, .2, .07, .03, .03, 0, 0, .2)],
  samourai: (c, d) => [P(DEMI, c, 0, TETE + .05, -.01, .255, .27, .255), P(new T.CylinderGeometry(.26, .38, .2, 18, 1, true, PI2 + .5, 2 * Math.PI - Math.PI - 1), c, 0, TETE - .02, -.02), P(TORE(.25, .02), d, 0, TETE + .07, -.01, 1, 1, 1, PI2), P(TORE(.2, .022, Math.PI), d, 0, TETE + .4, .2, 1, 1, 1, 0, 0, Math.PI), P(PETITE, d, 0, TETE + .2, .23, .045, .045, .02)],
  licorne: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .85, 2 * Math.PI - 1.7), c, 0, TETE + .02, -.02, .28, .3, .28), P(CONE, '#ffd23c', 0, TETE + .42, .1, .05, .3, .05, .25), ...[-1, 1].map(k => P(CONE, c, k * .16, TETE + .34, -.02, .06, .15, .04, 0, 0, -k * .3)), ...['#ff6fae', '#ffd23c', '#4fd8ff', '#a77bf0', '#ff6fae'].map((q, i) => P(LOBE, q, 0, TETE + .32 - i * .13, -.13 - (i ? .12 : 0) - (i > 3 ? -.05 : 0), .07, .1, .1))],
  vampire: (c, d) => [P(LOBE, '#1a1420', 0, TETE + .08, -.04, .228, .21, .225), P(CONE, '#1a1420', 0, TETE + .13, .17, .06, .13, .03, Math.PI - .15), ...[-1, 1].map(k => P(CONE, '#ffffff', k * .025, TETE - .135, .2, .011, .035, .011, Math.PI)), ...[-1, 1].map(k => P(blocRond(.2, .3, .03, .01), c, k * .17, 1.48, -.09, 1, 1, 1, -.2, k * .8, -k * .25)), P(PETITE, d, 0, 1.38, .13, .035)],
  detective: (c, d) => [P(TUBE, c, 0, TETE + .14, 0, .33, .022, .35), P(TUBE, c, 0, TETE + .24, 0, .2, .19, .22), P(LOBE, c, 0, TETE + .33, 0, .2, .045, .22), P(TUBE, d, 0, TETE + .18, 0, .21, .055, .23), P(LOBE, '#5a3a22', .055, TETE - .055, .2, .06, .022, .025, 0, 0, -.2), P(LOBE, '#5a3a22', -.055, TETE - .055, .2, .06, .022, .025, 0, 0, .2)],
  panda: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .8, 2 * Math.PI - 1.6), c, 0, TETE + .03, -.02, .29, .3, .285), ...[-1, 1].flatMap(k => [P(LOBE, d, k * .2, TETE + .28, -.02, .095, .095, .05), P(LOBE, d, k * .1, TETE + .21, .165, .05, .06, .025, -.5, 0, k * .4), P(PETITE, '#ffffff', k * .095, TETE + .22, .19, .018)]), P(PETITE, d, 0, TETE + .16, .22, .035, .025, .025)],
  requin: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .85, 2 * Math.PI - 1.7), c, 0, TETE + .02, -.02, .29, .31, .29), P(CONE, c, 0, TETE + .27, .16, .19, .3, .1, PI2 - .15), P(CONE, c, 0, TETE + .38, -.14, .035, .3, .16, -.45), ...[-3, -2, -1, 0, 1, 2, 3].map(i => P(CONE, '#ffffff', i * .045, TETE + .165 - Math.abs(i) * .012, .235 - Math.abs(i) * .018, .02, .06, .012, Math.PI)), ...[-1, 1].flatMap(k => [P(PETITE, '#ffffff', k * .17, TETE + .24, .13, .035), P(PETITE, '#22252e', k * .185, TETE + .245, .15, .02)]), P(CONE, d, 0, 1.12, -.26, .04, .3, .17, -.9)],
  momie: (c, d) => [P(DEMI, c, 0, TETE + .05, -.01, .225, .215, .23), ...[-.18, -.13, -.08, .1, .15, .2].map((y, i) => P(TORE(.205 - Math.abs(y + .02) * .28, .03), i % 2 ? d : c, 0, TETE + y, 0, 1, 1.05, 1.3, PI2 + (i % 2 ? .12 : -.1), i % 2 ? .06 : -.06)), P(blocRond(.05, .3, .015), c, .15, TETE - .1, -.19, 1, 1, 1, .2, 0, .3), P(blocRond(.045, .22, .015), d, -.1, TETE - .16, -.19, 1, 1, 1, .25, 0, -.2)],
  fee: (c, d) => [P(TORE(.215, .016), c, 0, TETE + .16, .01, 1, 1, 1.2, PI2 - .2), P(PETITE, d, 0, TETE + .22, .2, .035, .05, .02), ...[-1, 1].flatMap(k => [P(PETITE, c, k * .1, TETE + .2, .18, .02, .035, .015), P(LOBE, '#ffd6f2', k * .32, 1.42, -.22, .3, .17, .018, 0, k * .4, k * .75), P(LOBE, '#c9f5ff', k * .25, 1.05, -.2, .2, .13, .018, 0, k * .4, -k * .6)])],
  martien: (c, d) => [P(LOBE, c, 0, TETE + .12, -.02, .27, .24, .25), ...[-1, 1].flatMap(k => [P(TUBE, c, k * .13, TETE + .4, 0, .014, .22, .014, 0, 0, -k * .35), P(PETITE, d, k * .17, TETE + .51, 0, .045), P(LOBE, '#14121a', k * .085, TETE + .035, .195, .06, .075, .025, 0, 0, k * .45), P(PETITE, '#ffffff', k * .075, TETE + .06, .222, .014)])],
  dragon: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .85, 2 * Math.PI - 1.7), c, 0, TETE + .02, -.02, .29, .3, .29), P(LOBE, c, 0, TETE + .24, .17, .15, .08, .17), ...[-1, 1].flatMap(k => [P(CONE, d, k * .15, TETE + .4, -.08, .045, .26, .045, -.5, 0, -k * .25), P(PETITE, '#ffe14d', k * .11, TETE + .32, .12, .04), P(PETITE, '#22252e', k * .113, TETE + .325, .15, .018), P(PETITE, '#22252e', k * .05, TETE + .27, .32, .014), P(CONE, c, k * .36, 1.36, -.24, .26, .5, .02, 0, k * .35, -k * 1.15), P(CONE, d, k * .27, 1.18, -.225, .16, .34, .02, 0, k * .35, -k * 1.7)]), ...[0, 1, 2].map(i => P(CONE, d, 0, TETE + .34 - i * .16, -.16 - (i ? .12 : 0), .05, .14, .05, -.7 - i * .35))],
  pingouin: (c, d) => [P(new T.SphereGeometry(1, 18, 12, PI2 + .85, 2 * Math.PI - 1.7), c, 0, TETE + .02, -.02, .285, .3, .285), P(CONE, d, 0, TETE + .22, .28, .07, .15, .045, PI2), ...[-1, 1].flatMap(k => [P(PETITE, '#ffffff', k * .11, TETE + .27, .15, .045), P(PETITE, '#22252e', k * .11, TETE + .275, .185, .02)])],
  lunettes: (c) => [...[-1, 1].map(s => P(TORE(.062, .012), c, s * .083, TETE + .03, .215)), P(blocRond(.05, .015, .015), c, 0, TETE + .03, .22)],
  bandeau: (c) => [P(TORE(.222, .025), c, 0, TETE + .13, -.01, 1, 1, 1.4, PI2 - .12)],
  rien: () => []
};
// nom, peau, [coiffure, couleur], haut, manches, bas, chaussures, coiffe [type, c1, c2], détails
const SKINS = [
  { nom: 'Exploratrice', peau: '#e8b48c', cheveux: ['queue', '#7a3d1e'], haut: '#c9a263', manche: null, bas: '#6b7a45', chaussure: '#5a3a22', coiffe: ['safari', '#d9bd85', '#7a4a2c'], sac: '#7a4a2c', foulard: '#e0452f' },
  { nom: 'Astronaute', peau: '#f0c7a4', cheveux: ['court', '#3a2618'], haut: '#f4f6f8', manche: '#f4f6f8', bas: '#e4e9ee', chaussure: '#8894a3', gant: '#ff7a2f', coiffe: ['astronaute', '#f4f6f8', '#ff7a2f'], sac: '#c8d2dc', plastron: '#3f86e8', large: 1.12 },
  { nom: 'Ninja', peau: '#e3b18a', cheveux: ['rien'], haut: '#2b3350', manche: '#2b3350', bas: '#232a42', chaussure: '#161b2c', gant: '#161b2c', coiffe: ['ninja', '#2b3350', '#e0452f'], ceinture: '#e0452f', sabre: true },
  { nom: 'Pirate', peau: '#c98d62', cheveux: ['long', '#2a1a14'], haut: '#f4ead6', manche: '#f4ead6', bas: '#3b3f63', chaussure: '#2a1a14', coiffe: ['pirate', '#2d2f45', '#ffd23c'], gilet: '#a32f35', ceinture: '#ffd23c' },
  { nom: 'Chevalier', peau: '#f0c7a4', cheveux: ['rien'], haut: '#aab7c6', manche: '#aab7c6', bas: '#8796a8', chaussure: '#66758a', gant: '#66758a', coiffe: ['heaume', '#c3cedb', '#d8362f'], tabard: '#2f6fd0', epaules: '#c3cedb', cape: '#d8362f', large: 1.08 },
  { nom: 'Footballeuse', peau: '#7c4c30', cheveux: ['boucles', '#231512'], haut: '#18a558', manche: '#18a558', court: true, bas: '#ffffff', short: true, chaussette: '#18a558', chaussure: '#ff7a2f', coiffe: ['bandeau', '#ffffff'], numero: '#ffffff' },
  { nom: 'Magicien', peau: '#f3d0b0', cheveux: ['carre', '#e9edf5'], haut: '#5a3fb0', manche: '#5a3fb0', bas: '#3f2b86', chaussure: '#2a1d5a', coiffe: ['magicien', '#5a3fb0', '#ffd23c'], robe: '#5a3fb0', ceinture: '#ffd23c', cape: '#3f2b86' },
  { nom: 'Super-héroïne', peau: '#a86b45', cheveux: ['long', '#1d1420'], haut: '#e0325c', manche: '#e0325c', bas: '#26337a', chaussure: '#ffd23c', gant: '#ffd23c', coiffe: ['heros', '#26337a'], cape: '#ffd23c', ceinture: '#ffd23c', etoile: '#ffd23c' },
  { nom: 'Pompier', peau: '#e8b48c', cheveux: ['court', '#5a3520'], haut: '#c9302c', manche: '#c9302c', bas: '#2b3146', chaussure: '#1c2030', gant: '#2b3146', coiffe: ['pompier', '#e6e94a', '#c9302c'], bandes: '#e6e94a', sac: '#e6e94a' },
  { nom: 'Scientifique', peau: '#5f3a26', cheveux: ['piques', '#1a1210'], haut: '#ffffff', manche: '#ffffff', bas: '#4a5a78', chaussure: '#2a2f3d', gant: '#7fd6c2', coiffe: ['lunettes', '#1c2733'], robe: '#ffffff', chemise: '#3fb8a8' },
  { nom: 'Robot', peau: '#a9b8c8', cheveux: ['rien'], haut: '#5f8fb8', manche: '#a9b8c8', bas: '#a9b8c8', chaussure: '#3f5f80', gant: '#3f5f80', coiffe: ['robot', '#8fb0cc', '#58ffd2'], plastron: '#58ffd2', epaules: '#3f5f80', sansVisage: true },
  { nom: 'Champi', peau: '#f3d0b0', cheveux: ['carre', '#8a3b1e'], haut: '#fff0d2', manche: '#fff0d2', bas: '#a8693d', chaussure: '#6b3a1e', coiffe: ['champi', '#f0563f', '#fff3d6'], gilet: '#5aa04a', ceinture: '#6b3a1e' },
  { nom: 'Skateuse', peau: '#f0c7a4', cheveux: ['long', '#ff6fae'], haut: '#ff9b2f', manche: '#ff9b2f', bas: '#3c4a6b', chaussure: '#ffffff', coiffe: ['envers', '#17a7a0', '#0e7d78'], capuche: '#e07f16', numero: '#ffffff' },
  { nom: 'Plongeuse', peau: '#d49a70', cheveux: ['rien'], haut: '#1d2a3a', manche: '#1d2a3a', bas: '#1d2a3a', chaussure: '#ffd23c', gant: '#ffd23c', coiffe: ['plongee', '#1d2a3a', '#ffd23c'], bandes: '#2fd0e0', sac: '#ffd23c' },
  { nom: 'Reine', peau: '#8a5636', cheveux: ['boucles', '#2a1a14'], haut: '#d9418c', manche: null, bas: '#b02a6d', chaussure: '#ffd23c', coiffe: ['couronne', '#ffd23c', '#4fd8ff'], cape: '#7a2f9a', col: '#ffffff', ceinture: '#ffd23c' },
  { nom: 'Dino', peau: '#f0c7a4', cheveux: ['court', '#c98a3b'], haut: '#4fae4a', manche: '#4fae4a', bas: '#4fae4a', chaussure: '#2f7d3a', coiffe: ['dino', '#4fae4a', '#ff9b2f'], ventre: '#d9ec9a', queue: '#4fae4a', crete: '#ff9b2f', large: 1.08 },
  // tenues de la boutique
  { nom: 'Cow-girl', prix: 100, peau: '#d49a70', cheveux: ['long', '#a5552a'], haut: '#d8463c', manche: '#d8463c', bas: '#3f62a8', chaussure: '#7a4a2c', coiffe: ['cowboy', '#b8793f', '#5a3a22'], gilet: '#8f5a33', ceinture: '#5a3a22', foulard: '#ffd23c' },
  { nom: 'Cuisinier', prix: 120, peau: '#8a5636', cheveux: ['court', '#1a1210'], haut: '#ffffff', manche: '#ffffff', bas: '#3d4657', chaussure: '#22252e', coiffe: ['toque', '#ffffff'], robe: '#ffffff', foulard: '#e0452f', ceinture: '#e0452f' },
  { nom: 'Viking', prix: 150, peau: '#f0c7a4', cheveux: ['long', '#e09a3a'], haut: '#7a5a3c', manche: null, bas: '#4a5a68', chaussure: '#5a3a22', gant: '#5a3a22', coiffe: ['viking', '#aab7c6', '#fff3d6'], cape: '#3f6fa0', ceinture: '#ffd23c', epaules: '#a86d40', large: 1.12 },
  { nom: 'Abeille', prix: 180, peau: '#e8b48c', cheveux: ['court', '#5a3520'], haut: '#ffc93c', manche: '#22252e', bas: '#22252e', chaussure: '#ffc93c', gant: '#22252e', coiffe: ['abeille', '#ffc93c', '#22252e'], bandes: '#22252e' },
  { nom: 'Père Noël', prix: 200, peau: '#f3d0b0', cheveux: ['court', '#ffffff'], haut: '#d8362f', manche: '#d8362f', bas: '#d8362f', chaussure: '#22252e', gant: '#ffffff', coiffe: ['noel', '#d8362f', '#ffffff'], ceinture: '#22252e', col: '#ffffff', sac: '#8f5a33', large: 1.14 },
  { nom: 'Vampire', prix: 220, peau: '#e6dfe8', cheveux: ['rien', '#1a1420'], haut: '#ffffff', manche: '#22202c', bas: '#22202c', chaussure: '#14121a', coiffe: ['vampire', '#8f1f3a', '#d8362f'], gilet: '#5a1f3a', cape: '#22202c' },
  { nom: 'Samouraï', prix: 260, peau: '#e3b18a', cheveux: ['court', '#14121a'], haut: '#a8322f', manche: '#2b3350', bas: '#2b3350', chaussure: '#22252e', gant: '#22252e', coiffe: ['samourai', '#a8322f', '#ffd23c'], epaules: '#a8322f', robe: '#a8322f', bandes: '#ffd23c', ceinture: '#ffd23c', sabre: true },
  { nom: 'Licorne', prix: 300, peau: '#a86b45', cheveux: ['court', '#3a2618'], haut: '#ffffff', manche: '#ffffff', bas: '#ffffff', chaussure: '#ff8fc0', gant: '#ff8fc0', coiffe: ['licorne', '#ffffff'], ventre: '#ffd6ea', queue: '#c9a5ff', ceinture: '#ff8fc0' },
  // toujours ajouter à la fin : les codes de sauvegarde suivent cet ordre
  { nom: 'Basketteuse', prix: 100, peau: '#8a5636', cheveux: ['queue', '#1d1420'], haut: '#6a3fd0', manche: null, bas: '#6a3fd0', short: true, chaussette: '#ffffff', chaussure: '#ffd23c', coiffe: ['bandeau', '#ffd23c'], numero: '#ffd23c' },
  { nom: 'Détective', prix: 130, peau: '#f0c7a4', cheveux: ['court', '#5a3a22'], haut: '#c9a878', manche: '#c9a878', bas: '#5a4a3c', chaussure: '#3a2618', coiffe: ['detective', '#8f6f4a', '#3a2618'], robe: '#c9a878', chemise: '#ffffff', foulard: '#a8322f', ceinture: '#5a3a22' },
  { nom: 'Momie', prix: 160, peau: '#d8cfb0', cheveux: ['rien', '#8a7f62'], haut: '#efe6cc', manche: '#efe6cc', bas: '#e4d9ba', chaussure: '#cfc29c', gant: '#d8cba6', coiffe: ['momie', '#efe6cc', '#d8cba6'], bandes: '#cbbd94' },
  { nom: 'Pingouin', prix: 180, peau: '#f0c7a4', cheveux: ['court', '#3a2618'], haut: '#2b3350', manche: '#2b3350', bas: '#2b3350', chaussure: '#ff9b2f', gant: '#2b3350', coiffe: ['pingouin', '#2b3350', '#ff9b2f'], ventre: '#ffffff', foulard: '#e0452f', large: 1.1 },
  { nom: 'Panda', prix: 200, peau: '#e3b18a', cheveux: ['court', '#22252e'], haut: '#ffffff', manche: '#22252e', bas: '#22252e', chaussure: '#22252e', gant: '#22252e', coiffe: ['panda', '#ffffff', '#22252e'], ventre: '#f1f1f1', large: 1.12 },
  { nom: 'Martien', prix: 220, peau: '#8ed957', cheveux: ['rien', '#5a9e35'], haut: '#c8d2dc', manche: '#c8d2dc', bas: '#aab7c6', chaussure: '#6a42b8', gant: '#6a42b8', coiffe: ['martien', '#8ed957', '#ff6fae'], plastron: '#ff6fae', ceinture: '#6a42b8', epaules: '#6a42b8' },
  { nom: 'Fée', prix: 240, peau: '#7c4c30', cheveux: ['long', '#d9418c'], haut: '#ff8fc0', manche: null, bas: '#ffd6ea', chaussure: '#d9418c', coiffe: ['fee', '#ffd23c', '#4fd8ff'], robe: '#ff8fc0', ceinture: '#ffd23c' },
  { nom: 'Requin', prix: 280, peau: '#f0c7a4', cheveux: ['court', '#7a3d1e'], haut: '#5f8fb8', manche: '#5f8fb8', bas: '#5f8fb8', chaussure: '#3f6f98', gant: '#3f6f98', coiffe: ['requin', '#5f8fb8', '#3f6f98'], ventre: '#f4f6f8', queue: '#5f8fb8' },
  { nom: 'Dragon', prix: 350, peau: '#d49a70', cheveux: ['court', '#1a1210'], haut: '#c9302c', manche: '#c9302c', bas: '#a8242a', chaussure: '#ffb52e', gant: '#ffb52e', coiffe: ['dragon', '#c9302c', '#ffb52e'], ventre: '#ffd98a', queue: '#c9302c', crete: '#ffb52e', large: 1.06 },
  { nom: 'Champi d\'or', prix: 500, peau: '#f3d0b0', cheveux: ['carre', '#fff3d6'], haut: '#fff0d2', manche: '#fff0d2', bas: '#e0a13a', chaussure: '#b07a1e', gant: '#ffd23c', coiffe: ['champi', '#ffc62e', '#fff8df'], cape: '#8a2f9a', ceinture: '#b07a1e', epaules: '#ffd23c', etoile: '#ffef9a' }
];
const cacheSkin = {}, COU = 1.45;
function geometriesSkin(i) {
  if (cacheSkin[i]) return cacheSkin[i];
  const s = SKINS[i], L = s.large || 1, sombre = c => new T.Color(c).multiplyScalar(.7);
  const profil = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 16);
  const torse = profil([[.001, .8], [.15, .8], [.175, .88], [.158, 1.0], [.18, 1.14], [.208, 1.27], [.19, 1.36], [.1, 1.42], [.07, 1.44]]);
  const t = [P(torse, s.haut, 0, 0, 0, L, 1, .68 * L), P(profil([[.001, .78], [.13, .78], [.18, .84], [.172, .94], [.165, .96]]), s.bas, 0, 0, 0, L * 1.02, 1, .72 * L), P(TUBE, s.peau, 0, 1.45, 0, .065, .14, .065)];
  const tete = [];
  if (!s.sansVisage) {
    tete.push(P(LOBE, s.peau, 0, TETE, 0, .205, .235, .215), P(LOBE, s.peau, 0, TETE - .1, .03, .15, .13, .16), P(PETITE, s.peau, 0, TETE - .025, .215, .028, .035, .035));
    for (const c of [-1, 1]) tete.push(P(PETITE, s.peau, c * .205, TETE - .01, -.01, .03, .05, .035), P(PETITE, '#ffffff', c * .083, TETE + .03, .188, .046, .038, .025), P(PETITE, '#3a2a22', c * .08, TETE + .03, .209, .022, .027, .012), P(blocRond(.085, .02, .02, .008), s.cheveux[1] || '#3a2618', c * .085, TETE + .092, .2, 1, 1, 1, 0, 0, -c * .12));
    tete.push(P(new T.TorusGeometry(.05, .011, 6, 12, 1.9), '#a34a3c', 0, TETE - .062, .188, 1, 1, 1, .12, 0, -PI2 - .95));
  }
  tete.push(...CHEVEUX[s.cheveux[0]](s.cheveux[1]));
  for (const g of COIFFES[s.coiffe[0]](s.coiffe[1], s.coiffe[2])) { g.g.computeBoundingBox(); (g.g.boundingBox.clone().applyMatrix4(g.m).max.y < COU ? t : tete).push(g); } // ailes ou cols de la coiffe : sur le dos
  const devant = (w, h, y, c, r = .02, x = 0, z = .15) => P(blocRond(w, h, .03, r), c, x, y, z * L);
  if (s.sac) t.push(P(blocRond(.3, .36, .15, .06), s.sac, 0, 1.17, -.21 * L), P(blocRond(.22, .12, .06, .03), sombre(s.sac), 0, 1.1, -.29 * L), P(TORE(.15, .02, Math.PI), sombre(s.sac), .1, 1.2, 0, 1, 1.2, 1, 0, PI2, 0), P(TORE(.15, .02, Math.PI), sombre(s.sac), -.1, 1.2, 0, 1, 1.2, 1, 0, PI2, 0));
  if (s.ceinture) t.push(P(TUBE, s.ceinture, 0, .95, 0, .178 * L, .05, .13 * L), devant(.07, .07, .95, '#fff3d6', .015, 0, .13));
  if (s.gilet) t.push(P(new T.CylinderGeometry(1.06, 1, .4, 16, 1, true, .5, 2 * Math.PI - 1), s.gilet, 0, 1.15, 0, .196, 1, .14));
  if (s.robe) t.push(P(new T.CylinderGeometry(.7, 1.15, .5, 16, 1, true, .22, 2 * Math.PI - .44), s.robe, 0, .74, 0, .25, 1, .21));
  if (s.chemise) t.push(devant(.1, .3, 1.2, s.chemise, .02, 0, .13));
  if (s.tabard) t.push(devant(.24, .56, 1.03, s.tabard, .02, 0, .145), devant(.05, .26, 1.12, '#ffd23c', .01, 0, .155), devant(.16, .05, 1.16, '#ffd23c', .01, 0, .155));
  if (s.plastron) t.push(P(blocRond(.2, .14, .06), '#dfe6ee', 0, 1.18, .135 * L), P(PETITE, s.plastron, .05, 1.2, .175 * L, .025), P(PETITE, '#ff5a4a', -.02, 1.2, .175 * L, .02), P(blocRond(.12, .025, .02), s.plastron, 0, 1.14, .165 * L));
  if (s.ventre) t.push(P(LOBE, s.ventre, 0, 1.08, .045, .14, .22, .125));
  if (s.etoile) t.push(P(new T.CylinderGeometry(1, 1, 1, 5), s.etoile, 0, 1.2, .135, .075, .03, .075, PI2), P(new T.CylinderGeometry(1, 1, 1, 3), s.etoile, 0, 1.2, .14, .1, .03, .1, PI2));
  if (s.numero) t.push(devant(.035, .14, 1.19, s.numero, .008, .045, .128), devant(.035, .14, 1.19, s.numero, .008, -.03, .128), devant(.09, .035, 1.25, s.numero, .008, -.03, .128));
  if (s.bandes) for (const y of [1.02, 1.2]) t.push(P(TUBE, s.bandes, 0, y, 0, .2 * L, .035, .137 * L));
  if (s.foulard) t.push(P(TORE(.09, .035), s.foulard, 0, 1.42, .01, 1.1, 1, 1, PI2), P(CONE, s.foulard, 0, 1.33, .13, .06, .14, .025, Math.PI));
  if (s.col) t.push(P(TORE(.13, .05), s.col, 0, 1.4, -.01, 1.2, .9, 1, PI2));
  if (s.capuche) t.push(P(TORE(.13, .055), s.capuche, 0, 1.41, -.05, 1.15, 1.2, 1, PI2 - .3));
  if (s.cape) { const g = new T.PlaneGeometry(1, 1, 4, 5), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k); p.setXYZ(k, x * (.36 + (.5 - y) * .26), y * .85 + .95, -.15 - (.5 - y) * .2 - Math.cos(x * 9) * .02); } g.computeVertexNormals(); t.push(P(g, s.cape), P(blocRond(.38, .06, .08, .03), s.cape, 0, 1.38, -.12)); }
  if (s.sabre) t.push(P(blocRond(.045, .75, .03), '#161b2c', 0, 1.2, -.19, 1, 1, 1, 0, 0, .7), P(blocRond(.05, .2, .045), '#e0452f', -.3, 1.55, -.19, 1, 1, 1, 0, 0, .7));
  if (s.queue) t.push(...[0, 1, 2, 3].map(k => P(LOBE, s.queue, 0, .84 - k * .07, -.2 - k * .13, .13 - k * .027, .12 - k * .025, .13)));
  if (s.crete) t.push(...[0, 1, 2].map(k => P(CONE, s.crete, 0, 1.32 - k * .15, -.18, .05, .13, .05, -PI2)));
  const nu = s.manche === null, m = s.manche || s.peau, gant = s.gant || s.peau;
  const haut = fusion([P(CAPS(.062 * L, .2), m, 0, -.13), ...(nu || s.court ? [P(CAPS(.072, .06), s.haut, 0, -.05)] : []), ...(s.epaules ? [P(DEMI, s.epaules, 0, -.02, 0, .12, .11, .12)] : [])]);
  const avant = fusion([P(CAPS(.052 * L, .17), nu || s.court ? s.peau : m, 0, -.11), P(LOBE, gant, 0, -.27, 0, .055, .065, .06), ...(s.gant ? [P(TUBE, gant, 0, -.19, 0, .066, .05, .066)] : []), ...(s.bandes ? [P(TUBE, s.bandes, 0, -.1, 0, .057, .035, .057)] : [])]);
  const cuisse = fusion([P(new T.CylinderGeometry(.108 * L, .08 * L, .4, 12), s.short ? s.peau : s.bas, 0, -.2), P(LOBE, s.short ? s.peau : s.bas, 0, -.01, 0, .108 * L, .08, .108 * L), P(LOBE, s.short ? s.peau : s.bas, 0, -.42, .004, .082 * L), ...(s.short ? [P(new T.CylinderGeometry(.118, .118, .26, 12), s.bas, 0, -.12)] : [])]);
  const tibia = fusion([P(new T.CylinderGeometry(.082 * L, .062 * L, .36, 12), s.chaussette || s.bas, 0, -.18), P(LOBE, s.chaussette || s.bas, 0, -.1, -.018, .08 * L, .12, .08 * L), P(blocRond(.13, .11, .27, .05), s.chaussure, 0, -.4, .045), P(blocRond(.135, .035, .28, .015), sombre(s.chaussure), 0, -.443, .045), P(TUBE, s.chaussure, 0, -.32, 0, .076, .09, .076), ...(s.bandes ? [P(TUBE, s.bandes, 0, -.18, 0, .074, .035, .074)] : [])]);
  return cacheSkin[i] = { torse: fusion(t), tete: fusion(tete).translate(0, -COU, 0), haut, avant, cuisse, tibia };
}

/* ---------- armes-jouets : formes crédibles, couleurs et matières de jouet ---------- */
const G1 = '#3d4657', G2 = '#262d3b';
const geoArmes = {
  bulles: fusion([ // blaster compact avec réservoir de savon
    P(blocRond(.09, .13, .42, .03), '#1c9fd0', 0, .03, .1), P(blocRond(.095, .05, .3, .02), '#f4f6f8', 0, .09, .1), P(TUBE, G1, 0, .045, .38, .032, .2, .032, PI2), P(TUBE, '#ff7a2f', 0, .045, .485, .045, .05, .045, PI2),
    P(blocRond(.06, .17, .08, .02), G2, 0, -.1, -.02, 1, 1, 1, .25), P(TORE(.045, .012), G2, 0, -.05, .08, 1, 1, 1, 0, PI2), P(CAPS(.055, .1), '#a8f0ff', 0, .18, .02, 1, 1, 1, PI2), P(TUBE, '#ff7a2f', 0, .18, -.09, .045, .03, .045, PI2),
    P(blocRond(.05, .18, .07, .02), '#4fd8ff', 0, -.1, .2, 1, 1, 1, -.12), P(blocRond(.02, .035, .02, .006), G2, 0, .13, .28), P(blocRond(.05, .1, .14, .02), G1, 0, .03, -.17)]),
  spores: fusion([ // fusil à pompe-jouet, gros canon évasé
    P(blocRond(.09, .13, .32, .03), '#5a9e35', 0, .03, .02), P(TUBE, G1, 0, .07, .42, .037, .56, .037, PI2), P(TUBE, G1, 0, 0, .36, .03, .44, .03, PI2), P(new T.CylinderGeometry(.075, .042, .12, 14), '#c6f04a', 0, .07, .74, 1, 1, 1, PI2), P(TUBE, G2, 0, .07, .803, .055, .004, .055, PI2),
    P(blocRond(.085, .08, .2, .03), '#c98a4b', 0, 0, .4), ...[0, 1, 2].map(i => P(blocRond(.09, .085, .015, .006), '#9a6230', 0, 0, .34 + i * .06)), P(blocRond(.06, .14, .3, .03), '#c98a4b', 0, -.03, -.24, 1, 1, 1, -.18), P(blocRond(.065, .16, .03, .012), G2, 0, -.055, -.4, 1, 1, 1, -.18),
    P(blocRond(.055, .13, .07, .02), '#c98a4b', 0, -.08, -.08, 1, 1, 1, .4), ...[0, 1, 2].map(i => P(CAPS(.016, .035), '#d9418c', .056, .035, -.05 + i * .06)), P(PETITE, '#ff7a2f', 0, .115, .68, .014)]),
  tartes: fusion([ // lanceur d'épaule
    P(TUBE, '#e86aa6', 0, .1, .12, .1, .95, .1, PI2), P(TORE(.105, .025), '#fff3d6', 0, .1, .6), P(TORE(.105, .025), '#fff3d6', 0, .1, -.35), P(TUBE, G2, 0, .1, .597, .085, .006, .085, PI2), P(TUBE, G1, 0, .1, .3, .108, .05, .108, PI2), P(TUBE, G1, 0, .1, -.12, .108, .05, .108, PI2),
    P(blocRond(.05, .16, .07, .02), G2, 0, -.07, .05, 1, 1, 1, .2), P(blocRond(.05, .14, .06, .02), G2, 0, -.06, .3), P(blocRond(.05, .08, .16, .02), G1, .1, .2, .16), P(TUBE, '#a8f0ff', .1, .2, .245, .025, .01, .025, PI2), P(blocRond(.09, .05, .18, .02), G2, 0, -.01, -.2), P(PETITE, '#e0452f', 0, .22, .3, .025)]),
  arc: fusion([ // arc à poulies, tenu verticalement
    P(blocRond(.045, .26, .06, .02), G2, 0, 0, .2), P(TORE(.5, .02, 1.05), '#e0452f', 0, 0, -.26, 1, 1, 1.4, 0, -PI2, .28), P(TORE(.5, .02, 1.05), '#ffd23c', 0, 0, -.26, 1, 1, 1.4, 0, -PI2, -1.33),
    P(TUBE, '#fff3d6', 0, 0, -.01, .005, .98, .005), P(TUBE, G1, 0, .49, 0, .04, .02, .04, 0, 0, PI2), P(TUBE, G1, 0, -.49, 0, .04, .02, .04, 0, 0, PI2), P(TUBE, '#e8cfa0', 0, .04, .22, .011, .72, .011, PI2), P(CONE, '#4fd8ff', 0, .04, .61, .03, .08, .03, PI2), P(blocRond(.004, .06, .1, .002), '#3f86e8', 0, .04, -.1), P(blocRond(.06, .004, .1, .002), '#3f86e8', 0, .04, -.1)]),
  confettis: fusion([ // mitraillette-jouet à tambour
    P(blocRond(.09, .13, .44, .03), '#8a5be0', 0, .03, .06), P(TUBE, G1, 0, .05, .42, .038, .32, .038, PI2), ...[0, 1, 2, 3].map(i => P(TORE(.04, .012), '#ffd23c', 0, .05, .34 + i * .06)), P(TUBE, '#ff7a2f', 0, .05, .585, .048, .04, .048, PI2),
    P(TUBE, '#ffd23c', 0, -.11, .15, .12, .09, .12, 0, 0, PI2), P(TUBE, '#d9418c', 0, -.11, .15, .07, .1, .07, 0, 0, PI2), P(blocRond(.055, .16, .07, .02), G2, 0, -.1, -.08, 1, 1, 1, .3), P(blocRond(.05, .11, .24, .03), '#6a42b8', 0, .01, -.27), P(blocRond(.06, .03, .2, .01), G2, 0, .115, .05)]),
  ventouses: fusion([ // gros pistolet à fléchettes-ventouses
    P(blocRond(.1, .13, .34, .03), '#f4f6f8', 0, .04, .06), P(blocRond(.105, .05, .36, .02), '#e0452f', 0, .1, .07), P(TUBE, G1, 0, .05, .32, .042, .2, .042, PI2), P(TUBE, '#ff7a2f', 0, .05, .43, .05, .04, .05, PI2), P(TUBE, '#ffd23c', 0, .05, .5, .016, .12, .016, PI2), P(CONE, '#4fd8ff', 0, .05, .57, .05, .05, .05, -PI2),
    P(TUBE, '#3f86e8', 0, .03, .1, .085, .13, .085, PI2), P(blocRond(.065, .2, .09, .025), G2, 0, -.11, -.05, 1, 1, 1, .28), P(TORE(.045, .012), G2, 0, -.05, .06, 1, 1, 1, 0, PI2)]),
  glace: fusion([ // souffleur à neige avec bonbonne
    P(blocRond(.1, .13, .34, .03), '#e6f4fb', 0, .03, .04), P(TUBE, '#5fb4e0', 0, .05, .36, .045, .34, .045, PI2), P(new T.CylinderGeometry(.095, .045, .12, 14), '#bfeaff', 0, .05, .57, 1, 1, 1, PI2), P(TUBE, G2, 0, .05, .632, .07, .004, .07, PI2), P(CAPS(.085, .18), '#8fdcff', 0, .2, -.02, 1, 1, 1, PI2), P(TORE(.088, .012), '#ffffff', 0, .2, .04), P(TORE(.088, .012), '#ffffff', 0, .2, -.08), P(TUBE, G1, 0, .13, .16, .016, .14, .016, .5), P(blocRond(.06, .17, .08, .02), G2, 0, -.1, -.06, 1, 1, 1, .28), P(blocRond(.055, .1, .22, .03), '#5fb4e0', 0, 0, -.23)]),
  ballons: fusion([ // lanceur à barillet
    P(TUBE, G1, 0, .06, .4, .06, .34, .06, PI2), P(TORE(.062, .016), '#54b948', 0, .06, .56), P(TUBE, '#54b948', 0, .04, .13, .125, .2, .125, PI2), ...[0, 1, 2, 3, 4, 5].map(i => P(PETITE, ['#f0563f', '#ffd23c', '#4fd8ff'][i % 3], Math.sin(i * 1.047) * .08, .04 + Math.cos(i * 1.047) * .08, .23, .034)), P(blocRond(.08, .12, .22, .03), '#3d8f35', 0, .02, -.06), P(blocRond(.055, .13, .26, .03), '#c98a4b', 0, -.03, -.26, 1, 1, 1, -.2), P(blocRond(.055, .15, .07, .02), G2, 0, -.1, -.03, 1, 1, 1, .3), P(blocRond(.06, .08, .16, .02), G2, 0, -.02, .38)]),
  ressort: fusion([ // gant de boxe monté sur ressort
    P(blocRond(.13, .15, .26, .03), '#3f86e8', 0, .02, .02), P(blocRond(.06, .17, .08, .02), G2, 0, -.12, -.04, 1, 1, 1, .25), ...[0, 1, 2, 3, 4].map(i => P(TORE(.055, .013), '#c8d2dc', 0, .03, .18 + i * .045, 1, 1, 1, i % 2 ? .2 : -.2)), P(LOBE, '#e0452f', 0, .04, .5, .13, .12, .13), P(LOBE, '#e0452f', .1, .07, .45, .05, .05, .08), P(TUBE, '#ffffff', 0, .035, .395, .085, .05, .085, PI2), P(PETITE, '#ffd23c', 0, .11, -.02, .025)]),
  abeilles: fusion([ // ruche portative
    ...[0, 1, 2, 3].map(i => P(TORE([.09, .125, .125, .085][i], .045), '#e0a13a', 0, .07, .02 + i * .08)), P(TUBE, '#c98524', 0, .07, .14, .12, .26, .12, PI2), P(new T.CylinderGeometry(.07, .05, .12, 12), '#5a3a22', 0, .07, .37, 1, 1, 1, PI2), P(TUBE, G2, 0, .07, .432, .055, .004, .055, PI2), P(blocRond(.055, .17, .07, .02), '#8f5a33', 0, -.1, -.02, 1, 1, 1, .25), P(blocRond(.05, .1, .22, .03), '#8f5a33', 0, .02, -.2), ...[[.1, .2, .1], [-.09, .22, .22]].flatMap(([x, y, z]) => [P(PETITE, '#ffd23c', x, y, z, .03, .028, .042), P(PETITE, G2, x, y, z, .031, .029, .012), P(LOBE, '#dff6ff', x, y + .03, z, .045, .008, .02)])])
};
Object.assign(geoArmes, { // armes de la boutique
  vent: fusion([ // soufflerie : gros pavillon, hélice et réservoir
    P(TUBE, '#3fb39a', 0, .05, .08, .09, .34, .09, PI2), P(new T.CylinderGeometry(.17, .07, .26, 18, 1, true), '#8fe3c8', 0, .05, .4, 1, 1, 1, PI2), P(TORE(.17, .018), '#ffffff', 0, .05, .53), ...[0, 1, 2].map(i => P(blocRond(.045, .26, .015, .006), '#fff3d6', 0, .05, .4, 1, 1, 1, 0, 0, i * 1.047)), P(PETITE, '#ff7a2f', 0, .05, .42, .03),
    P(CAPS(.06, .12), '#ffffff', 0, .19, 0, 1, 1, 1, PI2), P(TUBE, G1, 0, .12, .1, .016, .1, .016), P(blocRond(.06, .18, .08, .02), G2, 0, -.1, -.02, 1, 1, 1, .25), P(blocRond(.06, .1, .22, .03), '#2f8f7a', 0, .02, -.2), P(TORE(.095, .014), '#ffd23c', 0, .05, .2)]),
  etoiles: fusion([ // sceptre : manche torsadé, étoile en tête
    P(TUBE, '#7a4fd0', 0, .02, .12, .028, .72, .028, PI2), ...[0, 1, 2, 3, 4].map(i => P(TORE(.032, .01), '#ffd23c', 0, .02, -.12 + i * .12, 1, 1, 1, .35)), P(PETITE, '#ff8fc0', 0, .02, -.26, .045), P(TORE(.12, .016), '#c8d2dc', 0, .02, .6, 1, 1, 1, 0, PI2),
    ...[0, 1, 2, 3, 4].map(i => P(CONE, '#ffe14d', Math.sin(i * 1.2566) * .075, .02 + Math.cos(i * 1.2566) * .075, .6, .055, .13, .035, 0, 0, -i * 1.2566)), P(PETITE, '#fff6d0', 0, .02, .6, .055, .055, .04), P(blocRond(.05, .13, .06, .02), G2, 0, -.06, .02, 1, 1, 1, .2)]),
  lunette: fusion([ // long canon à bouchon, avec une vraie lunette de jouet
    P(blocRond(.085, .12, .42, .03), '#8a6ad8', 0, .02, .02), P(TUBE, G1, 0, .045, .58, .028, .72, .028, PI2), P(TUBE, '#ffd23c', 0, .045, .93, .042, .06, .042, PI2), P(TUBE, '#d9a066', 0, .045, .985, .03, .06, .03, PI2), P(TUBE, '#ff8fc0', 0, .045, .42, .036, .05, .036, PI2),
    P(TUBE, G2, 0, .175, .1, .038, .34, .038, PI2), P(TUBE, G2, 0, .175, .3, .055, .08, .055, PI2), P(TUBE, '#a8f0ff', 0, .175, .342, .046, .006, .046, PI2), P(TUBE, G2, 0, .175, -.09, .048, .06, .048, PI2), ...[0, .2].map(z => P(blocRond(.03, .06, .04, .01), '#ffd23c', 0, .11, z)),
    P(blocRond(.06, .14, .32, .03), '#c98a4b', 0, -.03, -.32, 1, 1, 1, -.16), P(blocRond(.065, .16, .03, .012), G2, 0, -.055, -.49, 1, 1, 1, -.16), P(blocRond(.055, .16, .07, .02), G2, 0, -.1, -.08, 1, 1, 1, .3), P(blocRond(.07, .06, .26, .02), '#c98a4b', 0, 0, .34)]),
  epee: fusion([ // épée de bois peinte
    P(blocRond(.035, .075, .78, .016), '#f2dfb0', 0, 0, .52), P(blocRond(.045, .03, .7, .012), '#e8b45a', 0, 0, .5), P(CONE, '#f2dfb0', 0, 0, .96, .02, .12, .042, PI2), P(blocRond(.06, .3, .06, .025), '#e0452f', 0, 0, .11), P(PETITE, '#ffd23c', .035, 0, .11, .035), P(TUBE, '#7a4a2c', 0, 0, 0, .026, .2, .026, PI2), ...[-.05, 0, .05].map(z => P(TORE(.028, .008), '#ffd23c', 0, 0, z)), P(PETITE, '#ffd23c', 0, 0, -.12, .04)]),
  maillet: fusion([ // maillet de fête foraine
    P(TUBE, '#c98a4b', 0, 0, .3, .028, 1, .028, PI2), P(TUBE, '#e0452f', 0, 0, .78, .17, .46, .17), P(TUBE, '#ffd23c', 0, .2, .78, .18, .05, .18), P(TUBE, '#ffd23c', 0, -.2, .78, .18, .05, .18), P(TUBE, '#fff3d6', 0, .235, .78, .14, .02, .14), P(TUBE, '#fff3d6', 0, -.235, .78, .14, .02, .14), ...[-.1, 0, .1].map(z => P(TORE(.03, .01), G2, 0, 0, z)), P(PETITE, '#ffd23c', 0, 0, -.21, .042)]),
  fusee: fusion([ // gros tube de dessin animé : une fusée-champignon qui louche dépasse du pavillon
    P(CAPS(.125, .5), '#2fb8d8', 0, .12, .08, 1, 1, 1, PI2), P(new T.CylinderGeometry(.2, .125, .2, 18), '#ffd23c', 0, .12, .5, 1, 1, 1, PI2), P(TORE(.2, .032), '#ff7a2f', 0, .12, .6), P(TUBE, '#7a3a1c', 0, .12, .597, .18, .006, .18, PI2), P(new T.CylinderGeometry(.21, .09, .24, 18), '#ff8fc0', 0, .12, -.4, 1, 1, 1, -PI2), P(TORE(.205, .028), '#fff3d6', 0, .12, -.52), ...[-.12, .1, .3].map((z, i) => P(TORE(.128, .022), ['#ff7a2f', '#fff3d6', '#ff7a2f'][i], 0, .12, z)),
    P(TUBE, '#fff3d6', 0, .12, .66, .1, .16, .1, PI2), P(DEMI, '#e0452f', 0, .12, .72, .165, .19, .165, PI2), ...[[0, .13], [.1, .02], [-.1, .02], [.055, -.09], [-.055, -.09]].map(([x, y]) => P(PETITE, '#ffffff', x, .12 + y, .722 + .19 * Math.sqrt(1 - (x * x + y * y) / .0273), .034, .034, .02)), ...[-1, 1].flatMap(c => [P(PETITE, '#ffffff', c * .055, .215, .66, .042, .05, .035), P(PETITE, '#22252e', c * .045, .222, .69, .02, .026, .016)]),
    P(CAPS(.045, .14), '#7a4fd0', .15, .26, .1, 1, 1, 1, PI2), P(TORE(.052, .016), '#ffd23c', .15, .26, .22), P(TUBE, '#a8f0ff', .15, .26, .222, .044, .006, .044, PI2), P(blocRond(.05, .08, .05, .02), '#ffd23c', .12, .2, .1), ...[0, 1, 2, 3, 4].map(i => P(CONE, '#ffe14d', -.128, .12 + Math.cos(i * 1.2566) * .035, .2 + Math.sin(i * 1.2566) * .035, .02, .06, .024, i * 1.2566, 0, 0)), P(blocRond(.06, .17, .08, .03), '#ff7a2f', 0, -.08, .05, 1, 1, 1, .2), P(blocRond(.06, .15, .07, .03), '#ff7a2f', 0, -.07, .32)]),
  mines: fusion([ // un champignon plat à pois, avec son témoin
    P(TUBE, '#fff3d6', 0, -.03, .06, .11, .09, .11), P(BOULE, '#d94a3a', 0, .02, .06, .2, .11, .2), ...[[0, .06], [.1, 0], [-.1, .02], [.03, .17]].map(([x, z]) => P(PETITE, '#ffffff', x, .125 - Math.abs(x) * .16 - Math.abs(z - .06) * .16, z, .034, .016, .034)), P(PETITE, '#ff2a1a', 0, .14, .06, .024), P(TUBE, G1, 0, -.08, .06, .13, .03, .13)]),
  gaz: fusion([ // lance-gaz : bonbonne verte, tuyau et buse
    P(CAPS(.09, .24), '#8fc43a', 0, -.02, -.12, 1, 1, 1, PI2), P(TORE(.093, .014), '#ffd23c', 0, -.02, -.02), P(TORE(.093, .014), '#ffd23c', 0, -.02, -.22), P(blocRond(.07, .1, .3, .03), '#4a5a36', 0, .06, .16), P(TUBE, G1, 0, .07, .44, .03, .36, .03, PI2), P(new T.CylinderGeometry(.085, .04, .14, 14), '#c6f04a', 0, .07, .66, 1, 1, 1, PI2), P(TUBE, G2, 0, .07, .732, .062, .004, .062, PI2), P(blocRond(.055, .16, .07, .02), G2, 0, -.06, .12, 1, 1, 1, .25), P(TUBE, '#f4f6f8', 0, .15, .1, .045, .03, .045), P(PETITE, '#e0452f', 0, .17, .1, .02), P(blocRond(.05, .1, .06, .02), G2, 0, -.02, .36)]),
  mitrailleuse: fusion([ // gros jouet : canons en bouquet, tambour-champignon, trépied à boules
    P(blocRond(.16, .18, .4, .06), '#17a7a0', 0, .03, 0), P(blocRond(.165, .06, .42, .03), '#fff3d6', 0, .09, 0), ...[0, 1, 2, 3, 4].map(i => P(TUBE, i % 2 ? '#fff3d6' : '#ffd23c', Math.sin(i * 1.2566) * .052, .05 + Math.cos(i * 1.2566) * .052, .46, .024, .5, .024, PI2)), P(TORE(.082, .024), '#e0452f', 0, .05, .3), P(TORE(.082, .02), '#17a7a0', 0, .05, .5), P(new T.CylinderGeometry(.125, .08, .12, 16), '#ff7a2f', 0, .05, .73, 1, 1, 1, PI2), P(TUBE, G2, 0, .05, .792, .1, .004, .1, PI2),
    P(BOULE, '#e0452f', .12, .02, .02, .11, .16, .16), P(TUBE, '#fff3d6', .1, .02, .02, .13, .05, .13, 0, 0, PI2), ...[[0, 0], [.09, .05], [-.09, .05], [.03, -.1], [-.02, .11]].map(([z, y]) => P(PETITE, '#ffffff', .225 - (z * z + y * y) * 2.6, .02 + y, .02 + z, .014, .03, .03)),
    P(TUBE, '#7a4fd0', 0, .2, .02, .038, .22, .038, PI2), P(TORE(.04, .012), '#ffd23c', 0, .2, .13), P(TUBE, '#a8f0ff', 0, .2, .132, .034, .006, .034, PI2), P(blocRond(.035, .07, .05, .01), '#ffd23c', 0, .15, .02), ...[-1, 1].flatMap(c => [P(CAPS(.02, .36), '#c98a4b', c * .12, -.19, .36, 1, 1, 1, .25, 0, c * .55), P(PETITE, '#ffd23c', c * .23, -.36, .315, .035)]), P(TUBE, '#7a4fd0', 0, -.04, .3, .035, .14, .035), P(blocRond(.055, .16, .07, .02), G2, 0, -.1, -.1, 1, 1, 1, .25), P(blocRond(.08, .14, .2, .04), '#c98a4b', 0, 0, -.28), P(TORE(.03, .012), '#ffd23c', 0, .05, -.4)])
});
const ORDRE_ARMES = ['bulles', 'ventouses', 'confettis', 'spores', 'glace', 'arc', 'tartes', 'ballons', 'ressort', 'abeilles', 'vent', 'etoiles', 'lunette', 'epee', 'maillet', 'fusee', 'mines', 'gaz', 'mitrailleuse']; // toujours ajouter à la fin : les codes de sauvegarde suivent cet ordre
// position de l'arme et des deux mains (repère du buste)
const TENUES_ARMES = { bulles: { a: [-.1, -.1, .27], d: [-.1, -.2, .24], g: [-.07, -.18, .46] }, spores: { a: [-.12, -.08, .24], d: [-.12, -.17, .14], g: [-.1, -.12, .52] }, tartes: { a: [-.2, .06, .12], d: [-.19, -.06, .17], g: [-.15, -.03, .4] }, arc: { a: [.08, 0, .26], d: [-.06, .02, .2], g: [.08, -.02, .47] },
  confettis: { a: [-.12, -.08, .24], d: [-.12, -.18, .17], g: [-.08, -.1, .54] }, ventouses: { a: [-.08, -.02, .28], d: [-.08, -.12, .24], g: [-.03, -.13, .27] }, glace: { a: [-.12, -.1, .24], d: [-.12, -.2, .19], g: [-.08, -.1, .5] }, ballons: { a: [-.12, -.08, .24], d: [-.12, -.18, .21], g: [-.08, -.12, .5] }, ressort: { a: [-.1, -.06, .26], d: [-.1, -.18, .23], g: [-.05, -.08, .33] }, abeilles: { a: [-.12, -.08, .24], d: [-.12, -.18, .22], g: [-.03, -.05, .4] },
  vent: { a: [-.14, -.08, .24], d: [-.14, -.18, .22], g: [-.06, -.06, .42] }, etoiles: { a: [-.12, -.06, .26], d: [-.12, -.12, .28], g: [-.08, -.08, .5] }, lunette: { a: [-.12, -.07, .24], d: [-.12, -.17, .16], g: [-.1, -.1, .55] },
  epee: { a: [-.24, -.12, .3], r: [-.95, 0, 0], d: [-.24, -.12, .3], g: [.22, -.2, .22] }, maillet: { a: [-.12, -.14, .28], r: [-1.05, .25, 0], d: [-.13, -.17, .26], g: [-.08, -.02, .38] }, fusee: { a: [-.2, .06, .12], d: [-.19, -.06, .17], g: [-.15, -.03, .43] },
  mines: { a: [-.12, -.04, .34], d: [-.17, -.12, .34], g: [.02, -.12, .38] }, gaz: { a: [-.12, -.08, .24], d: [-.12, -.18, .32], g: [-.08, -.12, .54] }, mitrailleuse: { a: [-.12, -.08, .26], d: [-.12, -.18, .16], g: [-.09, -.1, .48] } };

const BUSTE = 1.24, BAS = new T.Vector3(0, -1, 0);
function tendBras(b, x, y, z) { // place le coude et la main sur la cible (deux segments)
  const S = b.epaule.position, L1 = .27, L2 = .27, d = new T.Vector3(x, y, z).sub(S); let l = d.length(); if (l > L1 + L2 - .005) { d.multiplyScalar((L1 + L2 - .005) / l); l = d.length(); }
  const u = d.clone().normalize(), a = Math.acos(Math.min(1, (L1 * L1 + l * l - L2 * L2) / (2 * L1 * l))), pole = new T.Vector3(b.cote * .7, -1, -.25); pole.addScaledVector(u, -pole.dot(u)).normalize();
  const c = u.clone().multiplyScalar(Math.cos(a) * L1).addScaledVector(pole, Math.sin(a) * L1);
  b.epaule.quaternion.setFromUnitVectors(BAS, c.clone().normalize()); const f = d.sub(c).normalize().applyQuaternion(b.epaule.quaternion.clone().invert()); b.coude.quaternion.setFromUnitVectors(BAS, f);
}
function creeModele(i) {
  const G = geometriesSkin(i), modele = new T.Group(), large = SKINS[i].large || 1;
  const m = (geo, parent, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, matDouble); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const M = { modele, torse: m(G.torse, modele), buste: new T.Group(), jambes: [], bras: [] }; M.buste.position.y = BUSTE; modele.add(M.buste);
  for (const c of [1, -1]) {
    const cuisse = m(G.cuisse, modele, c * .095 * large, .9, 0), tibia = m(G.tibia, cuisse, 0, -.42, 0); M.jambes.push({ cuisse, tibia });
    const epaule = m(G.haut, M.buste, c * .235 * large, 1.33 - BUSTE, 0), coude = m(G.avant, epaule, 0, -.27, 0); M.bras.push({ epaule, coude, cote: c });
  }
  M.tete = m(G.tete, M.torse, 0, COU, 0); modele.rotation.order = 'XZY';
  M.arme = m(geoArmes.bulles, M.buste); M.pose = ''; return M;
}
// protections : épaulettes, gilet matelassé, carapace, par-dessus la tenue
const geoProtections = [null,
  () => fusion([1, -1].flatMap(c => [P(BOULE, '#e0452f', c * .27, 1.4, 0, .15, .11, .16), P(BOULE, '#ffd23c', c * .3, 1.46, 0, .06, .05, .06), P(CUBE, '#7a4a2c', c * .14, 1.37, .1, .22, .04, .05, 0, 0, c * -.5)])),
  () => fusion([P(BOULE, '#3f7fd0', 0, 1.2, .01, .27, .3, .2), ...[-.13, 0, .13].map(y => P(TUBE, '#ffd23c', 0, 1.2 + y, .01, .275 - Math.abs(y) * .25, .025, .205 - Math.abs(y) * .2)), P(CUBE, '#f4f6f8', 0, 1.2, .2, .05, .34, .04)]),
  () => fusion([P(BOULE, '#4c9a4a', 0, 1.17, -.17, .35, .4, .22), P(BOULE, '#f2dfa8', 0, 1.17, -.1, .38, .43, .1), P(BOULE, '#f2dfa8', 0, 1.17, .06, .26, .3, .15), ...[[0, 0], [.17, .13], [-.17, .13], [.17, -.13], [-.17, -.13], [0, .25], [0, -.25]].map(([x, y]) => P(BOULE, '#2f6f3a', x, 1.17 + y, -.33 + (x * x + y * y) * 1.1, .075, .075, .05))]),
  () => fusion([1, -1].flatMap(c => [P(BOULE, '#3f7fd0', c * .13, .47, .06, .095, .15, .07), P(BOULE, '#ffd23c', c * .13, .47, .12, .045, .06, .025), P(blocRond(.18, .05, .2, .02), '#7a4a2c', c * .13, .36, .01)])), // genouillères et mollets
  () => fusion([P(BOULE, '#b8c4d0', 0, 1.2, .01, .285, .33, .215), P(BOULE, '#d5dee6', 0, 1.3, .06, .23, .19, .19), P(TUBE, '#ffd23c', 0, 1, .01, .26, .04, .195), P(blocRond(.05, .3, .03, .012), '#e0452f', 0, 1.22, .25), P(blocRond(.18, .05, .03, .012), '#e0452f', 0, 1.27, .253), ...[1, -1].flatMap(c => [P(BOULE, '#b8c4d0', c * .28, 1.4, 0, .15, .12, .16), P(TORE(.12, .018), '#ffd23c', c * .28, 1.37, 0, 1, 1, 1, PI2)])])], pretes = [];
const geoEcu = fusion([P(TUBE, '#c98a4b', 0, 0, 0, .33, .05, .33, PI2), ...[-.18, 0, .18].map(x => P(blocRond(.012, .56 - Math.abs(x), .01, .004), '#8f5a33', x, 0, .026)), P(TORE(.32, .035), '#e0452f', 0, 0, 0), P(BOULE, '#ffd23c', 0, 0, .03, .1, .1, .06), ...[0, 1, 2, 3, 4, 5].map(i => P(PETITE, '#ffd23c', Math.sin(i * 1.047) * .32, Math.cos(i * 1.047) * .32, .035, .022))]);
function metEcu(M, oui) { // bouclier : au bras gauche avec une arme à une main, dans le dos sinon
  if (!M.ecu) { if (!oui) return; M.ecu = new T.Mesh(geoEcu, matDouble); M.ecu.castShadow = true; M.buste.add(M.ecu); } M.ecu.visible = oui; M.pose = '';
}
function metProtection(M, n) {
  if (!M.protection) { if (!n) return; M.protection = new T.Mesh(undefined, matDouble); M.protection.castShadow = true; M.torse.add(M.protection); }
  M.protection.visible = !!n; if (n) M.protection.geometry = pretes[n] || (pretes[n] = geoProtections[n]());
}
function poseModele(M, arme, plane) {
  const cle = plane ? 'plane' : arme; if (M.pose === cle) return; M.pose = cle; const [g, d] = M.bras; M.arme.visible = !plane;
  if (plane) { tendBras(g, .07, .62, .06); tendBras(d, -.07, .56, .06); return; }
  const t = TENUES_ARMES[arme]; M.arme.geometry = geoArmes[arme]; M.arme.position.set(...t.a); M.arme.rotation.set(...(t.r || [0, 0, 0])); tendBras(d, ...t.d); tendBras(g, ...t.g);
  if (M.ecu && M.ecu.visible) { if (t.main1) { tendBras(g, .24, -.1, .36); M.ecu.position.set(.22, -.06, .43); M.ecu.rotation.set(0, .22, 0); } else { M.ecu.position.set(0, -.08, -.3); M.ecu.rotation.set(0, Math.PI, 0); } }
}
function poseCoup(M, arme, k) { // k de 0 à 1 : l'épée balaie de droite à gauche, le maillet tombe de haut en bas
  const [g, d] = M.bras, u = k < .5 ? 1 - (1 - 2 * k) ** 2 : 1, r = Math.max(0, k * 2 - 1); M.arme.visible = true; M.pose = ''; M.arme.rotation.order = 'YXZ';
  if (arme === 'epee') { const a = -1.5 + 2.7 * u, x = -.08 + Math.sin(a) * .3, z = .12 + Math.cos(a) * .3; M.arme.rotation.set(-.12, a, 0); M.arme.position.set(x, -.04, z); tendBras(d, x, -.04, z); M.buste.rotation.y += Math.sin(a) * .45 * (1 - r); }
  else { const a = -2.1 + 2.5 * u, y = .02 - Math.sin(a) * .3, z = .14 + Math.cos(a) * .28; M.arme.rotation.set(a, 0, 0); M.arme.position.set(-.04, y, z); tendBras(d, -.06, y, z); tendBras(g, .02, y - Math.sin(a) * .1, z + Math.cos(a) * .1); M.buste.rotation.x += .4 * u * (1 - r); }
}
const REPOS = { lisse: 1, hanche: 0, tete: 0, tz: 0, choc: 0, vy: 0, t: 0 };
function marcheModele(M, phase, va, sol, pitch, recul, A = REPOS) {
  const s = Math.sin(phase), c = Math.cos(phase), k = A.lisse, calme = 1 - va;
  M.jambes.forEach(({ cuisse, tibia }, i) => {
    const f = phase + i * Math.PI; let u, v;
    if (sol) { u = -Math.sin(f) * .98 * va - A.choc * .75; v = (.12 + Math.max(0, Math.cos(f)) * 1.4) * va + A.choc * 1.35; }
    else if (A.vy > 1) { u = i ? .3 : -1.05; v = i ? .7 : 1.25; } // en montant, un genou levé
    else { const b = Math.sin(A.t * 10 + i * Math.PI) * .3; u = (i ? .2 : -.45) + b; v = .55 - b; } // en tombant, les jambes battent
    cuisse.rotation.x += (u - cuisse.rotation.x) * k; tibia.rotation.x += (v - tibia.rotation.x) * k;
  });
  const respire = Math.sin(A.t * 2.1) * calme;
  M.modele.position.y = sol ? (Math.abs(c) * .085 - .04) * va - A.choc * .13 : 0; M.modele.rotation.y = A.hanche + s * .09 * va;
  M.torse.rotation.set(va * .04 + respire * .012, -A.hanche * .7 - s * .2 * va, c * .035 * va + Math.sin(A.t * 1.1) * .018 * calme);
  M.tete.rotation.set(-pitch * .4 - va * .05 + Math.abs(c) * .05 * va + A.choc * .25, -A.hanche * .3 + A.tete + s * .1 * va, -A.tz * .6 - c * .03 * va);
  M.buste.rotation.set(va * .03 - pitch * .75 + respire * .015, -A.hanche - s * .16 * va, c * .05 * va); M.buste.position.set(0, BUSTE + respire * .006 - Math.abs(s) * .02 * va, va * .05 - recul * .5);
}
// Gestes (voir « gestes » dans jeu.js) : la culbute en l'air, le corps à plat, le genou à terre, les bras qui battent, l'échelle de corde et la nage.
const Q1 = new T.Quaternion(), E1 = new T.Euler();
function poseGeste(M, g, A, dt) {
  if (A.rot === undefined) Object.assign(A, { rot: 0, couche: 0, bas: 0, mou: 0 }); const h = Math.min(dt, .05), vol = g === 2 || g === 6, sol = g === 3 || g === 4, vers = (v, k) => Math.min(1, h * k) * v, tour = 2 * Math.PI, m = M.modele;
  if (vol) A.rot += (g === 2 ? 1 : -1) * h * 8.5; else { const but = g === 3 ? PI2 : g === 4 ? -PI2 : 0, cible = but + Math.round((A.rot - but) / tour) * tour; A.rot += vers(cible - A.rot, sol ? 20 : 13); if (!g && Math.abs(A.rot - cible) < .01) A.rot = 0; }
  A.couche += vers((sol ? 1 : 0) - A.couche, 16); A.bas += vers((g === 5 ? 1 : 0) - A.bas, 16); A.mou += vers((vol || sol ? 1 : g === 1 ? .8 : 0) - A.mou, 16);
  m.position.z = 0; if (!g && !A.rot && A.mou < .01 && A.bas < .01 && A.couche < .01) return;
  const c = Math.cos(A.rot), s = Math.sin(A.rot); m.rotation.x += A.rot; m.position.y += .9 * (1 - c) - .7 * A.couche * Math.abs(s) - .4 * A.bas; m.position.z = -.9 * s; if (A.rot || A.couche) { m.rotation.y *= 1 - A.mou; m.rotation.z *= 1 - A.mou; }
  M.jambes.forEach(({ cuisse, tibia }, i) => {
    const b = Math.sin(A.t * 13 + i * Math.PI); let u = -.75 + b * .55, v = 1.1 - b * .4; if (g === 3) { u = i ? -.5 : .08; v = i ? .9 : .15; } else if (g === 4) { u = i ? -.9 : -.15; v = i ? 1.1 : .2; }
    if (g !== 1) { cuisse.rotation.x += (u - cuisse.rotation.x) * A.mou; tibia.rotation.x += (v - tibia.rotation.x) * A.mou; } cuisse.rotation.x += ((i ? .1 : -1.4) - cuisse.rotation.x) * A.bas; tibia.rotation.x += ((i ? 1.45 : 1.45) - tibia.rotation.x) * A.bas;
  });
  if (A.mou > .01) { // le bras libre lâche l'arme et bat l'air ; l'autre la garde
    const { epaule, coude } = M.bras[0], b = Math.sin(A.t * 15); E1.set(sol ? -2.5 : -1.2 + b * .9, 0, sol ? .6 : .9 + b * .3); epaule.quaternion.slerp(Q1.setFromEuler(E1), A.mou); E1.set(-.4, 0, 0); coude.quaternion.slerp(Q1.setFromEuler(E1), A.mou); M.pose = '';
  }
  if (g === 7) { // il grimpe : une main après l'autre, les genoux qui montent
    const h = A.monte || 0; m.rotation.x = .08; m.rotation.z = Math.sin(h) * .06; M.arme.visible = false; M.pose = ''; M.buste.rotation.set(0, Math.sin(h) * .12, 0); M.tete.rotation.set(-.35, 0, 0);
    M.bras.forEach((b, i) => { const k = Math.sin(h + i * Math.PI); tendBras(b, b.cote * .2, .42 + k * .2, .3); }); M.jambes.forEach(({ cuisse, tibia }, i) => { const k = Math.sin(h + (i + 1) * Math.PI); cuisse.rotation.x = -.95 - k * .45; tibia.rotation.x = 1.35 + k * .3; });
  }
  A.brasse = (A.brasse || 0) + ((g === 8 ? 1 : 0) - (A.brasse || 0)) * Math.min(1, h * 9);
  if (g === 8) { // il nage le crawl : le corps se couche quand il avance, les bras tournent, les pieds battent
    const k = A.brasse, va = Math.min(1, A.va), t = A.t * (3 + va * 4), couche = (.35 + va * .95) * k; m.rotation.x = couche; m.rotation.z = Math.sin(t) * .12 * va; m.position.y += -.05 + va * .62 * k + Math.sin(A.t * 2.4) * .05; m.position.z -= va * .75 * k; M.arme.visible = false; M.pose = ''; M.buste.rotation.set(0, Math.sin(t) * .22 * va, 0); M.tete.rotation.set(-couche * .75, Math.sin(t) * .15 * va, 0);
    M.bras.forEach((b, i) => { const u = t + i * Math.PI, c = Math.cos(u), s = Math.sin(u); if (va > .25) tendBras(b, b.cote * .24, .1 + s * .5, .02 + c * .46); else tendBras(b, b.cote * (.42 + c * .1), .02 + s * .08, .22 + c * .12); }); M.jambes.forEach(({ cuisse, tibia }, i) => { const b = Math.sin(A.t * (6 + va * 8) + i * Math.PI); cuisse.rotation.x = b * .42 - .1; tibia.rotation.x = .3 - b * .25; });
  }
  if (g === 1) { m.rotation.z += Math.sin(A.t * 17) * .2 * A.mou; m.rotation.x -= .16 * A.mou; } // il titube
  M.torse.rotation.x += A.bas * .25; M.tete.rotation.x += A.bas * .2 - (g === 3 ? .5 * A.couche : 0);
}
