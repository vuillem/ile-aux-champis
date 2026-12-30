'use strict';
// L'eau des quatre décors : aplats turquoise, filets d'écume qui ondulent, reflets, et un liseré blanc le long des bords.
// Tout est calculé à l'affichage sur les surfaces d'eau déjà là : les règles (hauteur, nage, noyade) ne changent pas.
const tempsEau = { value: 0 };
let grainEau = null;
function motifEau() { // image répétable de cellules : le trait clair suit les bords des cellules
  if (grainEau) return grainEau; const n = 192, nb = 26, d = new Uint8Array(n * n * 4), P = []; let g = 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < nb; i++) P.push([h() * n, h() * n]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 1e9, b = 1e9; for (const [u, v] of P) { let dx = Math.abs(u - x), dy = Math.abs(v - y); if (dx > n / 2) dx = n - dx; if (dy > n / 2) dy = n - dy; const q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q; }
    const e = Math.sqrt(b) - Math.sqrt(a), k = (y * n + x) * 4; d[k] = 255 * Math.max(0, 1 - e / 7); d[k + 1] = Math.min(255, Math.sqrt(a) * 9); d[k + 2] = 0; d[k + 3] = 255; }
  const t = grainEau = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// rive : code qui donne la distance au bord, en mètres, d'un point p ; sous : hauteur sous laquelle on ne dessine pas ; relief : image des fonds, pour l'île
function matEau({ clair = '#46d3cc', fond = '#1787ab', opacite = .9, rive = '99.', avant = '', sous = null, carte = null, taille = 1, ecume = 1 } = {}) {
  const m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: opacite, side: T.DoubleSide, depthWrite: false });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tEau: tempsEau, motif: { value: motifEau() }, cClair: { value: new T.Color(clair) }, cFond: { value: new T.Color(fond) }, fonds: { value: carte } });
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 pEau; varying float hEau;\nvoid main() {\npEau = position.xz; hEau = (modelMatrix * vec4(position, 1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec2 pEau; varying float hEau; uniform float tEau; uniform sampler2D motif; uniform vec3 cClair; uniform vec3 cFond;${carte ? ' uniform sampler2D fonds;' : ''}\n${avant}\nfloat bordEau(vec2 p) { return ${rive}; }\nvoid main() {${sous === null ? '' : `\nif (hEau < ${sous.toFixed(2)}) discard;`}`)
      .replace('#include <color_fragment>', `
  vec2 p = pEau * ${(1 / taille).toFixed(3)}, o = p + vec2(sin(p.y * .21 + tEau * .9), cos(p.x * .19 - tEau * .8)) * 1.1 + vec2(tEau * .35, tEau * .5);
  float houle = sin(p.x * .055 + p.y * .035 + tEau * .55) + sin(p.y * .083 - p.x * .021 - tEau * .4) + .6 * sin(p.x * .13 + tEau * .7);
  float palier = smoothstep(-.35, -.15, houle) * .5 + smoothstep(.95, 1.15, houle) * .5; // trois teintes franches, comme le reste du jeu
  float trait = texture2D(motif, o / 34.).r, fin = texture2D(motif, o.yx / 15. + .37).r, d = bordEau(pEau), plaque = smoothstep(.3, .75, texture2D(motif, o / 97. + .2).g + .18 * houle); // l'écume se forme par plaques, elle ne couvre pas toute la mer
  vec3 c = mix(cFond, cClair, .3 + palier * .42); c = mix(c, cFond * .82, smoothstep(.35, .7, texture2D(motif, (o + 3.) / 34.).r) * .45);
  c = mix(c, vec3(.93, 1., 1.), smoothstep(.58, .72, trait) * plaque * (.45 + .25 * palier) * ${ecume.toFixed(2)});
  c = mix(c, vec3(1.), smoothstep(.72, .8, trait * fin * (1. + .5 * sin(tEau * 2.3 + p.x * .7))) * .9); // éclats de soleil
  float v = d + sin(p.x * .9 + p.y * .7 + tEau * 1.6) * .28 + trait * .7; // écume au bord, et une seconde ligne qui avance et recule
  c = mix(c, cClair * 1.12, 1. - smoothstep(0., 9., d)); c = mix(c, vec3(1.), max(1. - smoothstep(.75, .95, v), (1. - smoothstep(.12, .3, abs(v - 2.3 - .6 * sin(tEau * .9)))) * .65));
  diffuseColor.rgb = c; diffuseColor.a = opacity + (1. - opacity) * max(1. - smoothstep(.75, .95, v), smoothstep(.58, .72, trait) * plaque * .5);`);
  };
  m.customProgramCacheKey = () => ['eau', rive, sous, !!carte, taille, ecume].join('|'); return m;
}
