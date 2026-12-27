# L'île aux Champis

Petit jeu 3D pour enfants (deux batailles et une course d'obstacles), jouable dans Safari sur iPad, contre des adversaires gérés par l'ordinateur.

- `index.html` : écrans, boutons, apparence
- `monde.js` : collisions, formes communes et carte de l'île
- `cartes.js` : choix de la carte, course d'obstacles, maison géante
- `personnages.js` : 16 tenues, animation et armes-jouets
- `jeu.js` : règles, armes, adversaires, commandes. Les réglages (dégâts, nombre d'adversaires, zone) sont en haut du fichier.
- `sons.js` : effets sonores synthétisés

Aucune installation : servir le dossier tel quel (GitHub Pages, par exemple). Le jeu ne charge rien depuis d'autres sites : Three.js 0.160.0 (licence MIT) et les polices Lilita One et Nunito (licence OFL) sont dans `lib/`.

Clavier : ZQSD ou flèches, Espace pour sauter, E pour construire, F ou clic pour tirer, 1 à 4 pour changer d'arme.
