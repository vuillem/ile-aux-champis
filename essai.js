'use strict';
/* Essai de connexion entre appareils : un hôte, deux invités au plus. Chaque côté envoie 20 petits messages par seconde pendant 20 s, comme le ferait le jeu. */
const $ = id => document.getElementById(id), LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PREFIXE = 'ile-champis-essai-', DUREE = 20, RYTHME = 20, MAX_INVITES = 2;
const local = location.hostname === 'localhost', port = +new URLSearchParams(location.search).get('port');
const options = local && port ? { host: 'localhost', port, path: '/', secure: false } : undefined; // serveur local pour les tests seulement
const ERREURS = {
  'peer-unavailable': 'Aucune partie avec ce code. Vérifie le code et que la page est restée ouverte sur le premier appareil.',
  'browser-incompatible': 'Ce navigateur ne permet pas la connexion entre appareils.',
  network: 'Le service de mise en relation ne répond pas : réseau coupé, ou site bloqué par le contrôle parental ou la box.',
  'server-error': 'Le service de mise en relation est en panne ou bloqué.', 'socket-error': 'Le service de mise en relation est en panne ou bloqué.', 'socket-closed': 'Le service de mise en relation a coupé la liaison.',
  webrtc: 'Les deux appareils n\'ont pas réussi à se joindre.' };
let peer = null, invites = 0, hote = false;
const dit = t => { $('etat').textContent = t; };

function commence(id) {
  $('choix').hidden = true; dit('Contact du service de mise en relation…');
  peer = id ? new Peer(id, options) : new Peer(options);
  const garde = setTimeout(() => { if (!peer.open) echec('network'); }, 15000);
  peer.on('open', () => clearTimeout(garde));
  peer.on('error', e => { clearTimeout(garde); if (e.type === 'unavailable-id') { peer.destroy(); cree(); } else echec(e.type); });
}
function echec(type) { dit((ERREURS[type] || 'La connexion a échoué.') + ` (${type})`); $('encore').hidden = false; }
function cree() {
  hote = true; const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETTRES[n % 32]).join('');
  commence(PREFIXE + code);
  peer.on('open', () => { $('partie').hidden = false; $('code').textContent = code; dit('En attente des autres appareils. Garde cette page ouverte.'); });
  peer.on('connection', c => { if (invites >= MAX_INVITES) { c.on('open', () => c.close()); return; } invites++; mesure(c, `Appareil ${invites + 1}`); });
}
function rejoint(code) {
  commence(); peer.on('open', () => { dit('Recherche de la partie…'); const c = peer.connect(PREFIXE + code, { reliable: false, serialization: 'json' }); mesure(c, 'Appareil 1');
    setTimeout(() => { if (!c.open && $('encore').hidden) echec('webrtc'); }, 20000); });
}
function mesure(c, nom) {
  const carte = document.createElement('div'), titre = document.createElement('b'), texte = document.createElement('span'); carte.className = 'appareil'; titre.textContent = nom; texte.textContent = 'Connexion…'; carte.append(titre, texte);
  const delais = []; let recus = 0, dernier = -1, trou = 0, tDernier = 0, envoyes = 0, minuterie = 0, fini = false;
  c.on('open', () => {
    $('liste').append(carte); dit('Connecté ! Mesure pendant 20 secondes…');
    minuterie = setInterval(() => {
      if (envoyes >= DUREE * RYTHME) { clearInterval(minuterie); setTimeout(bilan, 1500); return; }
      c.send({ q: envoyes++, t: performance.now(), x: 12.34, y: 5.67, z: -8.9, a: 1.57 });
      if (envoyes % RYTHME === 0) texte.textContent = `${Math.round(envoyes / RYTHME)} s sur ${DUREE}. Aller-retour : ${delais.length ? Math.round(median(delais)) + ' ms' : 'en attente'}`;
    }, 1000 / RYTHME);
  });
  c.on('data', d => {
    if (!d || typeof d !== 'object') return;
    if (typeof d.r === 'number') { const v = performance.now() - d.r; if (v >= 0 && v < 60000) delais.push(v); return; }
    if (typeof d.t !== 'number' || typeof d.q !== 'number') return;
    const m = performance.now(); if (tDernier) trou = Math.max(trou, m - tDernier); tDernier = m; recus++; if (d.q > dernier) dernier = d.q; if (c.open) c.send({ r: d.t });
  });
  c.on('close', () => { clearInterval(minuterie); if (!fini) { texte.textContent = 'La liaison a été coupée avant la fin.'; $('encore').hidden = false; } });
  c.on('error', () => { if (!fini) echec('webrtc'); });
  async function bilan() {
    fini = true; const chemin = await voie(c); delais.sort((a, b) => a - b);
    if (!delais.length) { texte.textContent = 'Connecté, mais aucun message n\'est revenu.'; $('encore').hidden = false; return; }
    const med = median(delais), lent = delais[Math.min(delais.length - 1, delais.length * .95 | 0)], perdus = Math.max(0, Math.round(100 * (1 - delais.length / envoyes)));
    const avis = med < 60 && lent < 150 && perdus < 5 ? 'Très bien pour jouer' : med < 150 && lent < 350 && perdus < 15 ? 'Jouable, avec de petits décalages' : 'Trop lent pour jouer confortablement';
    titre.textContent = `${nom} : ${avis}`;
    texte.textContent = `Aller-retour : ${Math.round(med)} ms (95 % sous ${Math.round(lent)} ms). Messages perdus : ${perdus} %. Plus longue coupure : ${Math.round(trou)} ms. Chemin : ${chemin}.`;
    dit('Mesure terminée. Fais une capture d\'écran de cette page.'); $('encore').hidden = false;
  }
}
const median = l => { const t = l.slice().sort((a, b) => a - b); return t[t.length >> 1]; };
async function voie(c) { // direct sur le Wi-Fi, direct par Internet, ou par un relais
  try {
    const s = await c.peerConnection.getStats(); let paire = null; s.forEach(r => { if (r.type === 'transport' && r.selectedCandidatePairId) paire = s.get(r.selectedCandidatePairId); });
    if (!paire) s.forEach(r => { if (r.type === 'candidate-pair' && r.state === 'succeeded' && (r.nominated || r.selected)) paire = r; });
    const types = [s.get(paire.localCandidateId), s.get(paire.remoteCandidateId)].map(r => r && r.candidateType);
    return types.includes('relay') ? 'par un relais sur Internet' : types.every(t => t === 'host') ? 'direct, dans le Wi-Fi' : `direct entre appareils (${types.join(', ')})`;
  } catch { return 'inconnu'; }
}
$('creer').onclick = cree;
$('rejoindre').onsubmit = e => { e.preventDefault(); const code = $('saisie').value.trim().toUpperCase(); if (/^[A-Z0-9]{5}$/.test(code)) rejoint(code); else dit('Le code a 5 lettres ou chiffres.'); };
$('encore').onclick = () => location.reload();
