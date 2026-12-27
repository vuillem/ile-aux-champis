# L'île aux Champis

Petit jeu 3D pour enfants (deux batailles et une course d'obstacles), jouable dans Safari sur iPad, contre des adversaires gérés par l'ordinateur.

- `index.html` : écrans, boutons, apparence
- `monde.js` : collisions, formes communes et carte de l'île
- `cartes.js` : choix de la carte, course tirée au sort parmi 16 épreuves, maison géante, place des coffres
- `personnages.js` : 24 tenues (dont 8 à acheter en pièces de jeu), animation et 10 armes-jouets
- `jeu.js` : règles, armes, caractères des adversaires, boutique, sauvegarde, commandes. Les réglages sont en haut du fichier.
- `sons.js` : effets sonores synthétisés

Aucune installation : servir le dossier tel quel (GitHub Pages, par exemple). Le jeu ne charge rien depuis d'autres sites : Three.js 0.160.0 (licence MIT) et les polices Lilita One et Nunito (licence OFL) sont dans `lib/`.

Clavier : ZQSD ou flèches, Espace pour sauter, E pour construire (ou pousser, dans la course), F ou clic pour tirer, 1 à 4 pour changer d'arme.

Les pièces se gagnent en jouant, sans argent réel. Elles sont enregistrées dans le navigateur de l'appareil ; un code affiché dans la boutique permet de les retrouver ailleurs.

`essai.html` et `essai.js` : essai de connexion entre appareils, en vue d'un mode à plusieurs. Cette page seule utilise un service extérieur (mise en relation PeerJS, plus un serveur Google qui aide les appareils à se trouver) ; la bibliothèque PeerJS 1.5.5 (licence MIT) est dans `lib/`.
