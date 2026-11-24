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

## Chantier avions · tâches 0 et 1

Sur la branche `avions`, ouvrir `2-PursueEvade/index.html` avec Live Server. Le canvas suit la taille de la fenêtre. Le panneau translucide **Réglages des avions** se replie en cliquant sur son titre. Les sept curseurs règlent les vitesses, les forces maximales, les rayons de détection et le nombre de cibles (1 à 10), avec leurs valeurs affichées. Les paramètres sont regroupés dans `2-PursueEvade/config.js`.

Tester la vitesse à zéro puis la remonter, changer le nombre de cibles, et basculer **Poursuite parfaite** pendant l’animation. La touche **D** et la case **Debug** restent synchronisées : cercles de détection, vitesses rouges, forces orange et point d’interception sont visibles seulement en debug. Un clic dans le canvas déplace l’attaquant.

Les cibles sont des avions de ligne clairs (`PlaneTarget extends Target`), avec ailes, fuselage, réacteurs, hublots et dérive. Elles changent progressivement de direction avec `wander`, s’orientent selon leur vitesse et réapparaissent au bord opposé via `edges()`. Tester avec plusieurs cibles et activer D pour voir leurs cercles de détection. Les paramètres de wander (distance, rayon, variation angulaire, poids) sont dans CONFIG. L’attaquant poursuit encore la cible la plus proche ; les décisions de détection arriveront dans les tâches suivantes. Voir [la spécification avions](2-PursueEvade/2-Specification.md).

### Tâche 2 · Avion attaquant

Attacker dans attacker.js : chasseur rouge sombre, PATROUILLE avec wander et ATTAQUE sur la cible détectée la plus proche. Poursuite parfaite activée par défaut, bascule simple conservée. Vérification Live Server/Chrome : acquisition et perte de cible, aucune erreur. Tester en augmentant le rayon de détection. Autorisation reçue pour enchaîner toutes les tâches ; prochaine tâche : point d’interception.

### Tâche 3 · Interception prédite

pursuePerfect commentée ligne par ligne avec la loi des sinus, gardes et repli T = distance/maxSpeed. Viseur pulsant, ligne verte, flèche rouge et LOCK ON temporisé avec millis. Chrome : vitesses nulles, cible plus rapide, plusieurs directions et dessin testés sans erreur. Tester près d’une cible en mode poursuite parfaite. Prochaine tâche : fuite.

### Tâche 4 · Fuite des cibles

flee et evade inversent désormais la vitesse désirée avant de soustraire vel. Les cibles fuient la position future du chasseur, puis retrouvent leurs paramètres de croisière au-delà de 1,6 rayon. Deux curseurs règlent les multiplicateurs de vitesse et de force. Chrome : formule flee, entrée en fuite et retour croisière vérifiés sans erreur. Tester en cliquant près d’un avion cible. Prochaine tâche : collisions et particules.

### Tâche 5 · Interceptions et explosions

Particle extends Vehicle : explosion avec freinage et disparition temporelle. Collision à la somme des rayons, nouvelle cible aléatoire, grâce de 700 ms, secousse de 220 ms. Compteur et temps moyen depuis acquisition affichés. Chrome : collision, remplacement, score et particules vérifiés sans erreur. Tester en cliquant sur une cible après sa période de grâce. Prochaine tâche : comparaison des poursuites.

### Tâche 6 · Comparaison des poursuites

Comparison lance un essai : chasseur parfait et fantôme bleu transparent en pursue simple, même position/vitesse et même cible. La cible conserve wander sans fuite pour ne favoriser aucun concurrent ; détection forcée pendant cet essai. Chaque temps est figé au premier contact, la cible est conservée ; délai maximal 20 s avec non interceptée. Un changement de réglage relance la mesure. Chrome : égalité initiale, deux chronos et désactivation vérifiés sans erreur. Activer Comparer avec le fantôme ; R sera ajouté aux finitions. Les résultats mesurés peuvent favoriser chaque méthode. Prochaine tâche : animations.

### Tâche 7 · Animations aériennes

Ciel bleu et Cloud extends Vehicle pour les nuages entraînés par une force de vent. Vapor extends Particle pour des traînées qui dérivent, s’effacent et restent plafonnées à 500 fragments. Ombres, flamme de post-combustion amplifiée en attaque et balayage radar en patrouille, animations basées sur millis. Chrome : héritage des effets, émission et rendu sans erreur. Observer les avions quelques secondes, puis activer le fantôme. Prochaine tâche : finitions et validation globale.
