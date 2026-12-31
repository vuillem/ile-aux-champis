# L'île aux Champis

Petit jeu 3D pour enfants dans un monde de champignons, à jouer dans le navigateur, sur tablette, téléphone ou ordinateur.

**Jouer : https://vuillem.github.io/ile-aux-champis/**

## Le jeu

- **Cinq cartes** : une bataille sur l'île, une bataille dans une maison géante où l'on est minuscule, une bataille sur un bateau qui coule, une bataille sur treize petites îles volantes reliées par des ponts (qui tombe dans les nuages est éliminé, et des rafales de vent poussent les joueurs), et une course d'obstacles : 19 épreuves tirées au sort parmi 24, à travers six décors (champignons, maison géante, port, banquise, jardin, forêt des lueurs) dont l'ordre change à chaque partie.
- **Seul** contre 7, 11 ou 15 adversaires (7, 9 ou 10 dans les îles du ciel) gérés par l'ordinateur, de cinq caractères différents (ils se cachent, contournent, bâtissent ou foncent, cassent les constructions, bâtissent des passerelles jusqu'à ceux qui campent en hauteur, délogent les tireurs embusqués et ceux qui restent dans un petit espace, ramassent les armes et les sacs des éliminés), sur trois niveaux : facile, normal, costaud.
- **À plusieurs**, chacun pour soi, sur 3 appareils au maximum. Il n'y a ni discussion écrite ni vocale. Chacun peut choisir son pseudo (12 lettres au plus), gardé sur son appareil et montré aux autres joueurs de la partie.
- **Batailles** : fouiller les maisons et les coffres, construire des rampes et des plateformes, rester dans le cercle. Le dernier debout gagne.
- **Bateau** : trois niveaux (cale, couloirs et cabines, pont), des mâts à escalader par des échelles de corde (on ne tire pas en grimpant). À la place du cercle, un iceberg perce la coque : le bateau penche, le pont glisse, l'eau monte. Chacun démarre dans une pièce sous le pont. Quand l'eau monte à la poitrine, on nage, lentement et sans pouvoir tirer, et on perd de la vie la tête dessous. Une explosion ou un choc peut faire passer par-dessus bord ; des échelles de coque permettent de remonter. Un mât abattu accélère le naufrage. Peu après l'iceberg, des explosions et du feu réduisent la place, d'abord sur la plateforme arrière, puis partout.
- **Éliminé** : on peut regarder la suite et passer d'un joueur encore en jeu à l'autre avec deux flèches.
- **Course** : le premier à l'arrivée gagne. Celui qui tombe ou se fait assommer repart au dernier drapeau, joueur comme adversaire.
- **19 armes-jouets**, dont 9 vendues seulement à la boutique (elles tombent au sol quand leur porteur est éliminé, et servent alors à qui les ramasse jusqu'à la fin de la partie) : canon à vent, sceptre à étoiles et lance-bouchon à lunette (garder le doigt sur « tirer » pour zoomer, relâcher pour tirer), épée de bois et maillet géant (corps à corps, les seules armes qui servent dans l'eau), lance-fusées à lunette, lance-gaz (la victime perd de la vie pendant 5 secondes), mitrailleuse lourde (ne tire qu'à l'arrêt) et mines (5 par partie, on en trouve aussi dans les coffres ; elles explosent quand on les frôle (même celui qui les a posées) ou quand on les touche d'un tir, blessent beaucoup mais n'éliminent jamais). La portée dépend de la puissance. En costaud, deux adversaires tirés au sort commencent avec une arme de la boutique. Les plus puissantes sont lourdes et longues à recharger, les plus légères font courir plus vite.
- **5 protections** (épaulettes, jambières, gilet matelassé, carapace, armure de chevalier), une seule à la fois, et un **bouclier** qui arrête une bonne part des coups de face mais ne sert qu'avec une arme à une main ; le tout se trouve dans les coffres ou s'achète à la boutique pour commencer avec.
- **34 tenues**, dont 18 à acheter avec des pièces gagnées en jouant. Il n'y a jamais d'argent réel.

## Jouer à plusieurs

1. Ouvrir la page sur chaque appareil, de préférence sur le même Wi-Fi.
2. Sur le premier, toucher « À plusieurs », puis « Créer » : un code s'affiche.
3. Sur les autres, toucher « À plusieurs », taper le code, puis « Rejoindre ».
4. Le premier choisit la carte et le niveau, puis touche « Lancer ». Il doit garder le jeu à l'écran.

La boutique et le pseudo restent accessibles dans l'écran « À plusieurs » et à la fin d'une partie, sans quitter le groupe.

## Commandes

- **Écran tactile** : pouce gauche pour avancer, glisser à droite pour regarder, boutons pour tirer, sauter et construire.
- **Clavier** : ZQSD ou flèches, Espace pour sauter, E pour construire, F ou clic pour tirer, touches 1 à 4 (sans Majuscule) pour changer d'arme.

## Sauvegarde et services extérieurs

Les pièces et les achats sont enregistrés dans le navigateur de l'appareil. Un code affiché dans la boutique permet de les retrouver ailleurs.

Seul, le jeu ne charge rien depuis d'autres sites. À plusieurs, il contacte le service de mise en relation de PeerJS et un serveur Google qui aide les appareils à se trouver, seulement quand on crée ou rejoint une partie. Ensuite, les appareils se parlent directement si le réseau le permet.

## Pour modifier le jeu

Aucune installation : servir le dossier tel quel (GitHub Pages, par exemple).

- `index.html` : écrans, boutons, apparence
- `jeu.js` : règles, armes, adversaires, boutique, sauvegarde, commandes. Les réglages sont en haut du fichier.
- `multi.js` : liaison entre les appareils. L'un d'eux est l'hôte et tient les règles ; chacun calcule son propre personnage.
- `monde.js` : collisions, formes communes et carte de l'île
- `eau.js` : aspect de la mer et de l'eau
- `cartes.js` : choix de la carte, course, maison géante, place des coffres
- `bateau.js` : le bateau, la mer, et les trajets des adversaires à travers les étages. Durées et dégâts du naufrage sont en haut de `jeu.js`.
- `ciel.js` : les îles du ciel (îles, ponts, maisons à étages, passerelles, trajets des adversaires)
- `nuages.js` : mer de nuages, cumulus et traits de vent, dessinés par la carte graphique
- `feu.js` : flammes, fumée, étincelles et lueur au sol, dessinées par la carte graphique en un seul appel.
- `personnages.js` : tenues, armes-jouets, animation
- `sons.js` : effets sonores synthétisés
- `essai.html` et `essai.js` : essai de connexion entre appareils (mêmes services extérieurs que le jeu à plusieurs)

Bibliothèques, dans `lib/` : Three.js 0.160.0 et PeerJS 1.5.5 (licence MIT), polices Lilita One et Nunito (licence OFL).
