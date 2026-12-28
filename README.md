# L'île aux Champis

Petit jeu 3D pour enfants (deux batailles et une course d'obstacles), jouable dans Safari sur iPad, contre des adversaires gérés par l'ordinateur.

- `index.html` : écrans, boutons, apparence
- `monde.js` : collisions, formes communes et carte de l'île
- `cartes.js` : choix de la carte, course tirée au sort parmi 16 épreuves, maison géante, place des coffres
- `personnages.js` : 24 tenues (dont 8 à acheter en pièces de jeu), animation et 10 armes-jouets, mouvements du corps
- `jeu.js` : règles, armes, caractères des adversaires, boutique, sauvegarde, commandes. Les réglages sont en haut du fichier.
- `multi.js` : liaison entre les appareils pour jouer à plusieurs (3 au maximum) ; un appareil est l'hôte et tient les règles, chacun calcule son propre personnage
- `sons.js` : effets sonores synthétisés

Aucune installation : servir le dossier tel quel (GitHub Pages, par exemple). Seul, le jeu ne charge rien depuis d'autres sites : Three.js 0.160.0 (licence MIT) et les polices Lilita One et Nunito (licence OFL) sont dans `lib/`. À plusieurs, il contacte le service de mise en relation de PeerJS et un serveur Google qui aide les appareils à se trouver, seulement quand on crée ou rejoint une partie ; ensuite les appareils se parlent directement si le réseau le permet.

Clavier : ZQSD ou flèches, Espace pour sauter, E pour construire, F ou clic pour tirer, touches 1 à 4 (sans Majuscule) pour changer d'arme.

Les pièces se gagnent en jouant, sans argent réel. Elles sont enregistrées dans le navigateur de l'appareil ; un code affiché dans la boutique permet de les retrouver ailleurs.

`essai.html` et `essai.js` : essai de connexion entre appareils (mêmes services extérieurs que le mode à plusieurs) ; la bibliothèque PeerJS 1.5.5 (licence MIT) est dans `lib/`.
