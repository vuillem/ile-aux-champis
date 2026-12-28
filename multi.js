'use strict';
// Jeu à plusieurs : mise en relation des appareils et envoi des messages. Un hôte, deux invités au plus. Les règles restent dans jeu.js.
// Rien n'est chargé ni contacté tant que l'on n'a pas créé ou rejoint une partie.
const VERSION_JEU = (document.currentScript.src.match(/v=(\d+)/) || [0, 0])[1];
const Reseau = {
  actif: false, hote: false, code: '', liens: [], peer: null, complet: false, // complet : plus personne ne peut entrer (partie en cours)
  recoit() {}, arrive() {}, part() {}, echec() {}, pret() {}, // branchés par jeu.js
  LETTRES: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PREFIXE: 'ile-champis-', MAX_INVITES: 2,
  ERREURS: {
    'peer-unavailable': 'Aucune partie avec ce code. Vérifie le code, et que le jeu est resté ouvert sur l\'appareil qui l\'a créée.',
    'browser-incompatible': 'Ce navigateur ne permet pas de jouer à plusieurs.', bibliotheque: 'Le jeu à plusieurs n\'a pas pu se charger. Vérifie la connexion.',
    network: 'Pas de réponse du service de mise en relation. Vérifie la connexion.', webrtc: 'Les appareils n\'ont pas réussi à se joindre. Vérifiez que vous êtes sur le même Wi-Fi.' },
  charge() {
    if (window.Peer) return Promise.resolve();
    return new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => non(new Error('bibliotheque')); document.head.append(s); });
  },
  options() { const port = +new URLSearchParams(location.search).get('port'); return location.hostname === 'localhost' && port ? { host: 'localhost', port, path: '/', secure: false } : undefined; }, // serveur local, pour les tests
  async ouvre(id, ensuite) {
    const essai = this.essai = (this.essai || 0) + 1; this.actif = true;
    try { await this.charge(); } catch (e) { if (essai === this.essai) this.rate('bibliotheque'); return; }
    if (essai !== this.essai) return;
    const o = this.options(), peer = this.peer = id ? new Peer(id, o) : new Peer(o), delai = setTimeout(() => { if (!peer.open) this.rate('network'); }, 15000); let ouvert = false;
    peer.on('open', () => { clearTimeout(delai); if (peer === this.peer && !ouvert) { ouvert = true; ensuite(peer); } });
    peer.on('disconnected', () => setTimeout(() => this.reconnecte(peer), 1500)); // seule la mise en relation est coupée : les joueurs déjà reliés continuent
    peer.on('error', e => {
      if (peer !== this.peer) return; if (e.type === 'unavailable-id') { clearTimeout(delai); peer.destroy(); this.cree(); return; }
      if (ouvert && this.hote) return; if (this.liens.some(l => l.ouvert)) return; clearTimeout(delai); this.rate(e.type);
    });
  },
  reconnecte(peer = this.peer) { if (peer && peer === this.peer && peer.disconnected && !peer.destroyed && !document.hidden) try { peer.reconnect(); } catch (e) {} },
  rate(type) { const t = this.ERREURS[type] || this.ERREURS.network; this.quitte(); this.echec(t); },
  cree() {
    this.hote = true; this.complet = false; this.code = Array.from(crypto.getRandomValues(new Uint8Array(5)), n => this.LETTRES[n % 32]).join('');
    this.ouvre(this.PREFIXE + this.code, peer => {
      peer.on('connection', c => {
        const refus = this.complet ? 'La partie est déjà commencée. Attends la suivante, puis réessaie.' : this.liens.length >= this.MAX_INVITES ? 'La partie est complète : 3 appareils au maximum.' : '';
        if (refus) { c.on('open', () => { c.send([['refus', refus]]); setTimeout(() => c.close(), 800); }); return; }
        this.relie(c);
      }); this.pret();
    });
  },
  rejoint(code) {
    this.hote = false; this.code = code;
    this.ouvre(null, peer => { const l = this.relie(peer.connect(this.PREFIXE + code, { reliable: true, serialization: 'json' })); setTimeout(() => { if (peer === this.peer && !l.ouvert) this.rate('webrtc'); }, 20000); });
  },
  relie(c) {
    const l = { c, vite: null, ouvert: false, dernier: performance.now(), retard: .06, delai: .12, file: [], p: null }; this.liens.push(l);
    const lit = d => { if (!this.liens.includes(l)) return; l.dernier = performance.now(); try { if (Array.isArray(d)) { for (const e of d) if (Array.isArray(e) && this.liens.includes(l)) this.recoit(l, e); } else if (d && typeof d === 'object') this.recoit(l, ['etat', d]); } catch (e) { console.warn('message ignoré', e); } };
    c.on('open', () => {
      if (l.ouvert || !this.liens.includes(l)) return; l.ouvert = true; l.dernier = performance.now();
      try { // second canal pour les positions : un message perdu n'y bloque pas les suivants
        const v = l.vite = c.peerConnection.createDataChannel('vite', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 }); v.onmessage = m => { try { lit(JSON.parse(m.data)); } catch (e) {} };
      } catch (e) { l.vite = null; }
      this.arrive(l);
    });
    c.on('data', lit); c.on('close', () => this.perd(l)); c.on('error', () => this.perd(l));
    if (this.hote) setTimeout(() => { if (!l.ouvert) this.perd(l); }, 20000); // un essai qui n'aboutit pas ne garde pas une place
    return l;
  },
  perd(l) { const i = this.liens.indexOf(l); if (i < 0) return; this.liens.splice(i, 1); try { l.c.close(); } catch (e) {} this.part(l); },
  vers(l, ...e) { if (l) l.file.push(e); },
  tous(...e) { for (const l of this.liens) l.file.push(e); },
  autres(sauf, ...e) { for (const l of this.liens) if (l !== sauf) l.file.push(e); },
  vide() { for (const l of this.liens) if (l.ouvert && l.file.length && l.c.open) { const f = l.file; l.file = []; for (let i = 0; i < f.length; i += 60) l.c.send(f.slice(i, i + 60)); } },
  positions(m) { // si la file d'attente grossit, on saute un envoi : la position suivante la remplacera
    let texte; for (const l of this.liens) { if (!l.ouvert) continue; if (l.vite && l.vite.readyState === 'open') { if (l.vite.bufferedAmount < 20000) l.vite.send(texte || (texte = JSON.stringify(m))); } else if (l.c.open) l.c.send(m); }
  },
  quitte() { const L = this.liens, peer = this.peer; this.essai = (this.essai || 0) + 1; this.actif = this.hote = this.complet = false; this.liens = []; this.peer = null; this.code = ''; for (const l of L) try { l.c.close(); } catch (e) {} if (peer) setTimeout(() => { try { peer.destroy(); } catch (e) {} }, 200); }
};
