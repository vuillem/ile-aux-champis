'use strict';
// Le feu du bateau : langues de flamme, fumée, étincelles et lueur au sol, dessinées en un seul appel pour tous les feux.
const Feu = (() => {
  const MAX = 480, N = 128, SMOOTH = t => t * t * (3 - 2 * t);
  // une texture de bruit qui se répète : elle déforme les flammes et la fumée
  const bruit = () => {
    const v = new Float32Array(N * N); let poids = 0;
    for (let g = 4, a = 1; g <= 64; g *= 2, a *= .55) { const G = Array.from({ length: g * g }, Math.random); poids += a;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * g, y = j / N * g, x0 = x | 0, y0 = y | 0, u = SMOOTH(x - x0), w = SMOOTH(y - y0), q = (m, n) => G[(n % g) * g + m % g]; v[j * N + i] += a * ((q(x0, y0) * (1 - u) + q(x0 + 1, y0) * u) * (1 - w) + (q(x0, y0 + 1) * (1 - u) + q(x0 + 1, y0 + 1) * u) * w); } }
    const d = new Uint8Array(N * N * 4); v.forEach((x, i) => { const c = Math.max(0, Math.min(1, (x / poids - .5) * 1.9 + .5)) * 255; d.set([c, c, c, 255], i * 4); });
    const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  };
  let mesh = null, A, B, u;
  function cree(scene) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    A = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); B = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); A.setUsage(T.DynamicDrawUsage); B.setUsage(T.DynamicDrawUsage); g.setAttribute('lieu', A); g.setAttribute('forme', B);
    u = { t: { value: 0 }, bruit: { value: bruit() }, haut: { value: new T.Vector3(0, 1, 0) } };
    // lieu : position et numéro ; forme : largeur, hauteur, force, sorte (0 lueur au sol, 1 fumée, 2 flamme, 3 étincelle)
    const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 lieu,forme;uniform vec3 haut;varying vec2 q;varying vec3 f;varying float g;
void main(){q=position.xy;f=forme.yzw;g=lieu.w;vec3 c=lieu.xyz,p;
if(forme.w<.5)p=c+vec3(position.x*forme.x,0.,(position.y*2.-1.)*forme.x);
else{vec3 v=normalize(cameraPosition-c),r=normalize(cross(haut,v)),h=forme.w>1.5&&forme.w<2.5?normalize(haut+cross(v,r)*.35):cross(v,r);p=c+r*position.x*forme.x+h*(position.y-(forme.w>1.5&&forme.w<2.5?0.:.5))*forme.y+v*(forme.w>1.5?.25:0.);}
gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float t;uniform sampler2D bruit;varying vec2 q;varying vec3 f;varying float g;
void main(){float s=f.z,k=f.y;vec4 c;
if(s<.5){vec2 p=vec2(q.x,q.y*2.-1.);float d=length(p),n=texture2D(bruit,p*.22+g).r,b=smoothstep(1.,.55,d+(n-.5)*.5),e=smoothstep(.95,.1,d+(n-.5)*.35),r=smoothstep(.52,.7,texture2D(bruit,p*.45+g*1.7+vec2(0.,t*.03)).r)*b*(.6+.4*sin(t*5.+g*40.));
c=vec4(vec3(.09,.05,.04)*b*.72,b*.72)*k+vec4(vec3(1.,.42,.08)*(e*.5+r*.8),e*.12)*k;}
else if(s<1.5){vec2 p=vec2(q.x,q.y*2.-1.);float n=texture2D(bruit,p*.28+vec2(g,g*1.9-t*.05)).r,d=length(p),a=smoothstep(.95,.15,d+(n-.5)*1.1)*smoothstep(1.,.6,d)*k;c=vec4(mix(vec3(.17,.14,.14),vec3(.44,.40,.38),n)*a,a);}
else if(s<2.5){float y=q.y,n1=texture2D(bruit,vec2(q.x*.2+g,y*.32-t*.62)).r,n2=texture2D(bruit,vec2(q.x*.5+g*2.3,y*.8-t*1.25)).r,n=n1*.55+n2*.45,x=q.x+(n1-.5)*1.25*y,w=.78*pow(1.-y,.62)*(.62+.38*smoothstep(0.,.22,y));
float d=1.-abs(x)/max(w,.02),v=d*.95+(n-.5)*(1.1+y*1.5)-y*.28,a=smoothstep(.02,.24,v)*smoothstep(0.,.07,y)*k,h=v+(.42-y)*.55;
vec3 r=mix(vec3(.80,.13,.02),vec3(1.,.40,.04),smoothstep(.05,.35,h));r=mix(r,vec3(1.,.74,.16),smoothstep(.34,.62,h));r=mix(r,vec3(1.,.96,.70),smoothstep(.68,1.02,h));c=vec4(r*a,a*mix(.62,.94,smoothstep(.1,.6,h)));}
else{float d=length(vec2(q.x,q.y*2.-1.)),a=smoothstep(1.,.2,d)*k;c=vec4(mix(vec3(1.,.35,.05),vec3(1.,.9,.5),smoothstep(.7,0.,d))*a,a*.6);}
if(c.a<.004&&c.r<.004)discard;gl_FragColor=c;}` });
    mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 6; scene.add(mesh);
  }
  // un nombre fixe par feu et par élément, pour que chacun garde son allure d'une image à l'autre
  const tire = (o, i) => { const v = Math.sin(o.graine * 91.7 + i * 47.3) * 43758.5; return v - Math.floor(v); };
  function dessine(feux, scene, camera, t) {
    if (!feux.length) { if (mesh) mesh.visible = false; return; } if (!mesh) cree(scene); let n = 0;
    const met = (x, y, z, g, l, h, k, s) => { if (n < MAX) { A.setXYZW(n, x, y, z, g); B.setXYZW(n, l, h, k, s); n++; } }, C = camera.position, H = camera.up;
    const L = feux.map(o => { if (o.graine === undefined) o.graine = Math.random(); return [o, Math.hypot(o.x - C.x, o.y - C.y, o.z - C.z)]; }).sort((a, b) => b[1] - a[1]); // du plus loin au plus près
    for (const [o] of L) met(o.x, o.y + .06, o.z, o.graine, o.r * 1.25, 0, Math.min(1, o.r), 0);
    for (const [o, d] of L) {
      const loin = d > 50, r = o.r, vif = Math.min(1, r / 1.2);
      for (let i = 0; i < (loin ? 2 : 3); i++) { const p = (t * .24 + tire(o, i) + i / 3) % 1, e = p * (3.4 + r), a = tire(o, i + 9) * 6.28; met(o.x + H.x * e + Math.sin(a) * r * .3 + p * .7, o.y + 1 + r * .7 + H.y * e, o.z + H.z * e + Math.cos(a) * r * .3, tire(o, i + 20), .6 + r * .35 + p * 1.3, (.6 + r * .35 + p * 1.3) * 2, vif * .5 * Math.min(1, p * 5) * (1 - p), 1); }
      const nb = loin ? 4 : 7, F = []; for (let i = 0; i < nb; i++) { const a = i / nb * 6.28 + tire(o, i + 30), e = i ? r * (.35 + .35 * tire(o, i + 40)) : 0, x = o.x + Math.sin(a) * e, z = o.z + Math.cos(a) * e; F.push([x, z, i, (x - C.x) ** 2 + (z - C.z) ** 2]); } F.sort((a, b) => b[3] - a[3]);
      for (const [x, z, i] of F) { const c = 1 + .13 * Math.sin(t * (5 + 3 * tire(o, i + 50)) + i * 2.1), h = (i ? .75 + .55 * tire(o, i + 60) : 1.45) * (.7 + r * .85) * c; met(x, o.y - .04, z, tire(o, i + 70) * 7, (i ? .34 : .5) * (.55 + r * .55), h, Math.min(1, .35 + r), 2); }
      if (d < 32) for (let i = 0; i < 5; i++) { const p = (t * (.5 + .4 * tire(o, i + 80)) + tire(o, i + 90)) % 1, a = tire(o, i + 100) * 6.28 + t * .6, e = r * .5 * (1 + p), h = .4 + p * (2.2 + r), l = .035 + .03 * tire(o, i + 110); met(o.x + Math.sin(a) * e + H.x * h, o.y + H.y * h, o.z + Math.cos(a) * e + H.z * h, i, l, l * 2, (1 - p) * vif, 3); }
    }
    A.needsUpdate = B.needsUpdate = true; mesh.geometry.instanceCount = n; mesh.visible = true; u.t.value = t % 1000; u.haut.value.copy(H);
  }
  return { dessine };
})();
