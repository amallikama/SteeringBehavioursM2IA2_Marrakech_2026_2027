# Jeu d’escorte · Steering Behaviors

Projet de Master IA2 pour le cours de Michel Buffa. Le joueur guidé à la souris escorte des sondes jusqu’à une balise à travers des obstacles et des agents adverses. Ce dépôt est un fork du [dépôt pédagogique de Michel Buffa](https://github.com/micbuffa/SteeringBehavioursM2IA2_Marrakech_2026_2027).

La scène actuelle est une chasse aux cibles qui sert de banc d’essai aux comportements. Le jeu d’escorte viendra à l’étape 3.

## Lancer le jeu

Ouvrir le dépôt dans VS Code et lancer Live Server depuis `projet/index.html`. Le canvas mesure 1 600 × 900 px et s’adapte à la largeur disponible. Tous les paramètres par défaut sont dans l’objet `CONFIG` de `projet/config.js`.

Le menu **Scénario** choisit la situation :

1. Les vaisseaux suivent la souris avec `arrive`.
2. Ils ignorent la souris, changent de direction au hasard toutes les 4 secondes et foncent avec `pursue` sur la première cible qu’ils voient.
3. Comme au scénario 2, mais les cibles fuient.
4. Les skieurs suivent un circuit fermé avec `follow` et évitent les sapins posés sur la piste avec `avoid`. Le compteur **Tours** s’incrémente à chaque passage de la ligne en damier. Un clic pose un nouveau sapin. Les cibles sont en pause.
5. Course contre les IA : vous pilotez le skieur magenta (flèche au-dessus) à la souris, avec `arrive`. Après le compte à rebours 3, 2, 1, GO, bouclez les tours (3 par défaut) avant les 15 skieurs IA. Les IA suivent le circuit (`follow`), évitent les sapins (`avoid`), gardent leurs distances (`separation`) et foncent sur les cibles proches (`pursue`), qui fuient. Hors de la piste, la neige profonde divise la vitesse par 2, pour vous comme pour les IA. Le chrono, le tour et votre position s’affichent en haut à gauche. L’écran d’arrivée donne le classement, le temps et le score. Le meilleur temps est conservé dans le navigateur. R relance la course.

Sur le circuit, le décor montre un ciel, des montagnes enneigées, des sapins hors de la piste et des fanions rouges et bleus. Chacun des 15 skieurs a sa couleur.

Dans tous les scénarios, les vaisseaux gardent leurs distances avec `separation`.

Cinq cibles circulaires apparaissent au démarrage avec une couleur claire, un rayon aléatoire et 5 à 10 points de vie. Quand le centre d’un vaisseau entre dans le cercle d’une cible, elle perd un point de vie, réapparaît ailleurs et clignote, invulnérable, pendant 0,5 s. À zéro, elle explose en particules et le compteur de cibles tuées augmente.

Les cibles errent avec `wander`. Au scénario 3, elles fuient le vaisseau le plus proche avec `evade`. La couleur de leur barre d’endurance suit leur état : verte au repos, bleue pendant la fuite (2 s au plus), rouge après épuisement, orange en récupération. Elles ne peuvent fuir à nouveau qu’avec une barre pleine. Le chiffre sombre au centre indique les points de vie restants.

Ouvrir **Réglages** pour changer le nombre d’agents, les rayons de détection et de séparation, la distance de sécurité, les limites de fuite, les horizons de prédiction et le poids de chaque comportement. Les réglages s’appliquent aussi aux nouveaux agents. Les plages sont détaillées dans [la spécification](1-Specification.md).

La scène prend un thème d’hiver : les vaisseaux deviennent des skieurs sur une piste enneigée. Ils s’inclinent dans les virages, laissent des traces de skis qui s’effacent et soulèvent une gerbe de neige dans les virages serrés et les freinages. La neige tombe en profondeur, poussée par le vent (`wander`) et repoussée par la souris (`flee`). Le panneau **Hiver** règle le nombre de flocons, la force du vent et le seuil de la gerbe. La case **Effets d’hiver** coupe la neige, les traces et les gerbes si l’animation ralentit.

La musique et les effets sonores démarrent au premier clic ou à la première touche, comme l’exigent les navigateurs. Les cibles émettent un son lorsqu’elles sont touchées, lorsqu’elles meurent et lorsqu’elles commencent à fuir. Le panneau règle le volume de la musique et celui des effets. La case **Couper le son** et la touche **M** activent la sourdine.

La case **Debug** et la touche **D** affichent les vitesses en rouge, les forces en orange, les cercles de détection et de séparation, les points prédits, le cercle de freinage autour de la souris, la ligne centrale du circuit avec la position prédite et le point projeté de chaque skieur, le cap aléatoire des vaisseaux et les cercles Wander des cibles. Les pointillés orange montrent la distance de sécurité des cibles en fuite. La touche **R** relance la partie.

Le jeu sera publié sur [GitHub Pages](https://amallikama.github.io/SteeringBehavioursM2IA2_Marrakech_2026_2027/projet/). Le lien de la vidéo YouTube reste à renseigner après publication de la vidéo.

## Commandes prévues pour le jeu

| Commande | Action |
| --- | --- |
| Souris | Guider le joueur (scénario 5) ou les skieurs (scénario 1). Ils ralentissent à l’approche du pointeur. Un clic sur le circuit pose un sapin. |
| `d` | Afficher ou masquer les vecteurs et les rayons de debug. |
| `r` | Relancer la partie ou la course. |
| `m` | Couper ou rétablir le son. |
| Curseurs | Régler les vitesses, les forces, les poids, les rayons et les distances. |

## Comportements prévus

Le joueur utilise `arrive`. Les sondes suivent un point derrière le joueur avec `arrive`, utilisent `evade` lorsqu’elles entrent dans son cercle avant, et se répartissent avec `separation`. Les adversaires patrouillent avec `wander` et anticipent les sondes avec `pursue`. Les agents peuvent contourner les obstacles et revenir dans l’aire de jeu avec `boundaries`. Voir [l’architecture et les formules](ARCHITECTURE.md).

## Crédits images

Le sprite du skieur (`projet/assets/images/skier.svg`) a été dessiné pour ce projet en SVG et placé sous licence [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr). Les flocons, les traces, les gerbes et la piste sont dessinés par le code. Aucune image de Kenney.nl ni d’OpenGameArt.org n’est utilisée pour l’instant. Si l’une d’elles est ajoutée, son auteur, son lien et sa licence figureront ici.

## Crédits audio

La musique (`music.wav`) et les effets (`hit.wav`, `death.wav`, `flee.wav`) de `projet/assets/sounds/` ont été synthétisés pour ce projet par `projet/tools/generate_sounds.py`, avec numpy, sans aucun échantillon externe. Ils sont placés sous licence [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr). Pour les régénérer : `python3 projet/tools/generate_sounds.py`. La bibliothèque p5.sound 1.0.1 est distribuée sous licence MIT avec p5.js.

## Outils

IDE utilisé pour le projet — Visual Studio Code avec Live Server et l’extension Codex. Modèle IA indiqué pour le projet — GPT-6.2 Astra.

## MON EXPERIENCE

### Pourquoi ce jeu

### Comportements choisis

### Réglages

### Difficultés

### Solutions

## Combat aérien · Pursue / Evade

Sur la branche `avions`, ouvrir `2-PursueEvade/index.html` avec Live Server. Les tâches 0 à 8 de [la spécification avions](2-PursueEvade/2-Specification.md) sont implémentées. Le canvas suit la fenêtre et le panneau **Réglages des avions** se replie avec son titre.

Le chasseur rouge patrouille avec wander. Dès qu’une cible entre dans son rayon, il poursuit la plus proche. Les avions de ligne fuient la position future du chasseur avec evade et des limites de vitesse/force temporairement augmentées. Au contact, une explosion apparaît, la cible est remplacée et les compteurs sont mis à jour. Le temps moyen mesure le délai depuis la dernière acquisition de cible jusqu’au contact, avec une nouvelle acquisition si la cible suivie change.

- **D** ou la case Debug : états, rayons, vitesses rouges, forces orange et repères de wander/fuite.
- **Clic sur le canvas** : placer le chasseur ; les clics dans les réglages ne le déplacent pas.
- **R** : relancer la simulation, remettre les compteurs à zéro et conserver les réglages.
- **Poursuite parfaite** : basculer entre pursue et pursuePerfect. Le point prédit pulse et LOCK ON apparaît à l’acquisition.
- **Comparer avec le fantôme** : lancer un essai du chasseur parfait contre un fantôme bleu en poursuite simple, depuis la même position et vitesse, sur la même cible. Celle-ci garde wander sans fuite durant l’essai, pour ne favoriser aucun chasseur. Les temps sont figés aux premiers contacts ; chaque chasseur s’immobilise une fois sa mesure prise. Après 20 s, un concurrent sans contact est marqué « non interceptée ». R ou un changement de réglage relance l’essai. La case de poursuite est verrouillée sur parfaite pendant la comparaison, puis retrouve son choix précédent.

Les curseurs règlent les vitesses, forces, rayons, nombre de cibles, horizon de prédiction, poids et boosts. Les paramètres complémentaires (durées, particules, nuages et wander) sont dans `2-PursueEvade/config.js`. Le ciel comporte des nuages mobiles, les avions des ombres et traînées ; la post-combustion s’allonge en attaque et le radar balaie en patrouille.

La poursuite parfaite suppose une cible à vitesse constante pour sa prédiction. Les accélérations, virages et passages aux bords peuvent favoriser l’une ou l’autre méthode : les temps affichés sont mesurés, sans victoire prédéterminée.

### Vérifier le scénario

1. Régler 10 cibles, réduire leur vitesse à zéro puis la remonter ; vérifier qu’elles repartent.
2. Cliquer près d’une cible : observer ATTAQUE/FUITE en debug, le viseur et une interception.
3. Vérifier explosion, compteur, réapparition ; appuyer sur R et vérifier la remise à zéro.
4. Activer le fantôme et observer les deux chronos ; relancer avec R ou un curseur.
5. Replier les réglages et redimensionner la fenêtre. D et la checkbox doivent rester synchronisés.

Validation effectuée via Chrome et Live Server : états, formules flee et sinus, collisions, relance, comparaison, délai maximal, dix cibles, limites des effets, absence d’erreur de console et interface à 390 px.

### Correction : virages des cibles

Wander utilisait un angle cumulé relatif au cap, ce qui entretenait des rotations serrées. Le point du cercle utilise maintenant un angle en repère monde, initialisé selon la vitesse, et une variation plus douce (0,6 rad/s). Les trajectoires deviennent de larges virages ; evade reste inchangé.

### Tâche 9 · Bombardier

Un gros bombardier à quatre moteurs patrouille lentement avec wander. Il conserve sa route lorsqu’une cible entre dans son cercle et passe à BOMBARDEMENT. Sa trappe s’ouvre avant chaque largage, puis se referme. Les réglages **Détection bombardier (px)** et **Intervalle des largages (s)** contrôlent le rayon (50–700 px) et l’intervalle (0,3–5 s, défaut 1,5 s). D affiche son état, son cercle et ses vecteurs ; R recrée le bombardier et efface les projectiles.

Pour tester, ouvrir `2-PursueEvade/index.html` dans Live Server, augmenter le nombre de cibles et le rayon du bombardier, puis activer D. Observer PATROUILLE → BOMBARDEMENT et la trappe. À cette étape, les projectiles sont des Vehicle non guidés qui héritent de la vitesse du bombardier, descendent par une force de pilotage et disparaissent après 2,5 s. Ils ne causent pas encore de dégâts. La classe Missile, sa poursuite, son carburant et son explosion sont réservés à la tâche 10. Le mode comparatif désactive la détection du bombardier pour préserver l’essai des chasseurs.

### Tâche 10 · Missiles à tête chercheuse

Les bombardiers larguent maintenant de vrais missiles guidés. Chaque missile hérite de la vitesse du bombardier, poursuit la cible avec la poursuite parfaite et laisse une fumée grise. Après 3 s de carburant, il cesse de poursuivre, tombe et explose. Un missile qui touche une cible la détruit (compteur « Missiles au but ») ; un missile qui explose à sec compte comme esquivé. Curseurs : vitesse, force, carburant et cadence de tir des missiles.

### Tâche 11 · Défense de la cible

Les cibles se défendent. Poursuivies par un missile, elles clignotent en rouge avec « ⚠ MISSILE », fuient la position future du missile (evade) et lâchent 3 leurres lumineux quand il approche à moins de 150 px (recharge de 5 s). Un missile qui voit un leurre plus proche que sa cible le suit et explose dessus. Chaque cible encaisse 3 missiles (barre de vie) ; au troisième, elle part en vrille, fume et s’écrase. Compteurs : leurres lâchés et cibles abattues.

### Tâche 12 · Explosions et effets

Les explosions sont en couches : éclair blanc, onde de choc, boule de feu, fumée et débris, avec une secousse de l’écran proportionnelle à leur taille (petite pour un missile, forte pour un avion qui s’écrase). La case **Nuit** assombrit le ciel, allume les étoiles et fait briller réacteurs, missiles, leurres et feux de navigation.

### Tâche 13 · Escadrille et escorte

La case **Escadrille** ajoute 3 à 5 chasseurs violets (curseur) qui volent en V derrière un leader, puis se séparent pour attaquer dès que l’un d’eux voit une cible. La case **Escorte** ajoute deux chasseurs alliés bleus qui encadrent la première cible et abattent les missiles qui l’approchent.

### Tâche 14 · Mode jeu

Au lancement, l’écran d’accueil propose **Mode démo** (la simulation complète, avec tous les réglages) ou **Mode survie**. En survie, votre avion (cerclé d’or) suit la souris avec arrive ; clic droit ou Espace lâche 3 leurres (recharge de 5 s). Un bombardier de plus arrive toutes les 20 s, jusqu’à 6. Le score vaut 10 points par seconde de survie plus 50 par missile esquivé ; le meilleur score est conservé dans le navigateur. Après trois missiles, l’avion part en vrille : l’écran de fin propose Rejouer (ou R) et Menu.

### Tâche 15 · Physique d’avion réaliste

Les avions ont maintenant une physique de vol : ils s’inclinent dans les virages (le dessin s’aplatit sur l’axe des ailes), perdent de la vitesse dans les virages serrés et décrochent sous une vitesse minimale (leur force de pilotage est alors réduite). Chaque avion a une altitude : le bombardier vole haut, le chasseur pique en attaque, l’avion abattu tombe ; l’ombre s’écarte et rétrécit avec l’altitude. Deux curseurs règlent la vitesse de décrochage et la perte de vitesse en virage. En debug, roulis, altitude, vitesse et décrochage s’affichent sous chaque avion.

## Arrival · comportement d’arrivée

Sur la branche `arrival`, ouvrir `3-Arrival/index.html` avec Live Server (port 5501). Le menu **Scénario** du panneau **Réglages · Arrival** choisit la démo. Les tâches et leur avancement sont dans [la spécification Arrival](3-Arrival/3-Specification.md).

- **0 · Départ du cours** : n véhicules font `arrive` sur la souris.
- **1 · Deux véhicules et seek** : le blanc fait `arrive` sur la souris, le bleu fait `arrive` sur le blanc à la distance `d` (curseur). Un fantôme gris étiqueté « seek » vise la même souris sans freinage. Le graphique en haut à droite trace la vitesse du véhicule `arrive` (blanc) et du fantôme `seek` (gris) sur les 3 dernières secondes : la première retombe à 0, la seconde dépasse la cible et oscille.
- **2 · Le serpent** : la tête suit la souris, chaque anneau fait `arrive` sur le précédent à la distance `d`. Le curseur **Nombre de véhicules** fixe le nombre d’anneaux sans relancer la scène. Liens transparents aux bouts arrondis, anneaux de plus en plus petits, yeux tournés vers la direction du mouvement, langue qui sort de temps en temps. Jeu Snake : des pommes rouges qui pulsent apparaissent au hasard (4 au plus) ; quand la tête en touche une, le score augmente de 1 et le serpent gagne 2 anneaux (au-delà de 80, il repart à 12). Un clic sur le canvas pose une pomme sous la souris. Le score et la longueur s’affichent sous le panneau.
- **3 · La formation** : le leader orange suit la souris, 5 suiveurs font `arrive` sur leur place, qui tourne avec lui. Le menu **Formation** passe en douceur de V à ligne, cercle ou carré. Les places sont marquées par de petits cercles ; en debug, une ligne relie chaque suiveur à sa place.
- **4 · Le texte** : un véhicule rond par point du mot, obtenu avec `textToPoints`. Les véhicules partent de positions aléatoires. Taper un autre mot dans le champ **Texte** (24 caractères au plus) : les véhicules existants rejoignent les nouveaux points, d’autres apparaissent ou disparaissent. La souris fait fuir les véhicules proches (cercle rouge, curseur **Rayon de fuite**), qui reviennent ensuite à leur point. Avec la case **Défilement des mots**, le texte devient IA2, MIAGE, EMSI, ARRIVE puis P5.JS toutes les 5 s, en réutilisant les véhicules ; écrire dans le champ arrête le défilement. La case **Arc-en-ciel** colore chaque véhicule selon la position horizontale de son point. Un clic provoque une explosion : les véhicules proches sont projetés vers l’extérieur, puis reviennent.
- **5 · La grille de 20 cibles** : 20 cibles roses sur 4 lignes de 5 et 20 véhicules placés au hasard ; le véhicule n°i fait `arrive` sur la cible n°i (numéros et liens en debug). Le curseur **Taille des cibles** va de 0 (invisibles) à 30. Avec la case **Variante**, 2 s après l’arrivée de tous les véhicules (`setTimeout`), chaque cible part à une vitesse aléatoire et sort de l’écran, suivie par son véhicule. R relance la grille. Le menu **Forme** dessine les 20 cibles en grille 4 × 5, en cercle, en cœur ou en spirale ; **Enchaîner les formes** lance automatiquement l’envol après chaque arrivée, puis place la forme suivante quand les cibles ont quitté l’écran (5 s au plus).
- **6 · Animations** : des véhicules ronds (curseur **Nombre de véhicules**) rejoignent des points tirés au hasard toutes les 3 s ou à chaque clic sur le canvas.
- **7 · Banc de poissons** : les poissons forment un vrai banc (flocking de Reynolds : séparation, alignement, cohésion, avec curseurs de poids et de rayon de voisinage) ; quand la souris quitte le canvas et qu’il n’y a pas de miette, le banc continue de nager ensemble en `wander`. En debug, un clic sur un poisson le sélectionne : son rayon de voisinage et des lignes vers ses voisins s’affichent (le premier poisson est sélectionné par défaut). Depuis la tâche 13, les poissons fuient avec `evade` (position future du requin) et le requin chasse avec `pursue` (position future du poisson). Après un repas, il digère 3 s en nageant lentement, puis rôde de nouveau. Sa barre de faim (jaune → rouge) monte avec le temps et baisse à chaque repas : plus il a faim, plus il chasse vite. La case **Comparer pursue / arrive** ajoute un requin violet qui chasse avec `arrive` et affiche, pour chaque mode, le taux de capture (poissons par minute) et la durée moyenne d’une chasse réussie. Écosystème (tâche 14) : des miettes tombent toutes seules (curseur **Miettes par seconde**) ; un poisson qui en mange grandit et, à la taille seuil, pond 2 petits puis reprend sa taille, tant que la **Population maximale** n’est pas atteinte. Les poissons mangés ne sont plus remplacés : la population évolue par les naissances et la prédation (un poisson de secours arrive seulement sous 5 poissons). La case **2 requins** ajoute un second requin. Le graphique en haut à droite trace, sur 30 s, la population rapportée au maximum et la faim moyenne des requins. Décor (tâche 15) : des rochers posés sur le fond sont évités par les poissons et les requins (`avoid`) ; un poisson caché dans une touffe d’algues ondulantes est invisible pour les requins ; poissons et requins restent dans l’aquarium (`boundaries`, containment de Reynolds) au lieu de réapparaître de l’autre côté. En debug : cadre de l’aquarium, disques des rochers, zones de cachette, poissons cachés entourés en vert, points `ahead` des requins et du poisson sélectionné. Mode jeu (tâche 16) : cocher **Jouer** lance une partie. Vous guidez le poisson magenta (anneau blanc et flèche) à la souris ; il doit manger les miettes qui tombent et survivre. Les requins le chassent en priorité dès qu’il est dans leur rayon de détection, sauf s’il est caché dans les algues. Trois vies ; après une capture, il réapparaît loin des requins, invulnérable et clignotant pendant 2 s. Score = 10 points par miette + 1 point par seconde survécue ; le meilleur score est conservé dans le navigateur. R relance une partie ; décocher **Jouer** revient à la simulation. Pendant une partie, le clic ne pose pas de miette et le banc ne suit pas la souris. Sur fond d’océan (dégradé, rayons de lumière, bulles qui montent), les poissons font `arrive` sur la souris ou, s’il y en a, sur la miette la plus proche (un clic pose une miette qui coule lentement ; une miette touchée disparaît). Ils fuient le requin gris bleuté (`flee`) quand il entre dans leur rayon de peur et gardent leurs distances (`separation`). Le requin rôde (`wander`) puis chasse (`arrive`) le poisson le plus proche dans son rayon de détection ; un poisson mangé lâche des bulles, le compteur augmente, et un nouveau poisson entre par un bord 2,5 s plus tard. Curseurs : nombre de poissons, rayon de peur, rayon de détection et vitesse du requin, poids `arrive` et `flee`. En debug : rayons de peur, rayon de détection et état du requin, cercle de `wander`, vecteurs vitesse.

Les cases **Traînées**, **Pulsation à l’arrivée** et **Effet psychédélique** agissent dans tous les scénarios. La traînée de chaque véhicule (curseur **Longueur des traînées**) est bleue quand il est lent et orange quand il est rapide ; elle est activée automatiquement au scénario 6. À l’arrivée sur sa cible, un véhicule grossit brièvement et émet une onde. L’effet psychédélique remplace l’effacement par un fond semi-transparent (curseur **Opacité du fond psychédélique**) : les dessins laissent des rémanences, et une opacité très faible laisse un voile gris persistant, propre à ce procédé.

Commandes : D ou la case **Debug** affichent la zone de freinage (cercle blanc) et le vecteur vitesse (flèche rouge, ×10) ; R ou **Relancer** recrée la scène. Le panneau se replie en cliquant sur son titre. Les curseurs règlent le nombre de véhicules (1 à 200), la vitesse max (0 à 20), la force max (0 à 10), le rayon de freinage (20 à 300) et la distance `d` du serpent (0 à 150) ; un curseur sans effet dans le scénario affiché est grisé. Les autres paramètres sont dans `3-Arrival/config.js`.

