# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée et scène de test transformée en chasse aux cibles, avec musique et effets sonores (tâche 5, `[CURRENT]`) trois scénarios (tâche 6, `[CURRENT]`) thème hiver (tâche 7, `[CURRENT]`) circuit fermé (tâche 8, `[CURRENT]`) et corrections du circuit avec course complète (tâche 9, `[CURRENT]`). Ouvrir `projet/index.html` via Live Server, configuré sur le port 5501 dans `.vscode/settings.json`. Le socle comprend `config.js`, `vehicle.js`, `target.js`, `particle.js`, `rainbowglow.js`, `soundmanager.js`, `snowflake.js`, `snowparticle.js`, `skier.js`, `path.js`, `obstacle.js`, `scenery.js`, `sketch.js`, ainsi que p5.js 1.7.0 et p5.sound 1.0.1 en local. Les sons sont dans `projet/assets/sounds/`, générés par `projet/tools/generate_sounds.py`. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

Les tâches 1 et 2 de [la spécification](1-Specification.md) et les tâches sur les cibles multiples sont intégrées, avec les précisions demandées par le propriétaire : `pursue`, `wander`, `separation`, `evade`, automate d’endurance, contact au rayon, invulnérabilité, `CONFIG` et bonus.

## Ce qui fonctionne

- De 1 à 200 vaisseaux et de 0 à 20 cibles.
- Menu des scénarios. Scénario 1 : `arrive` vers la souris. Scénario 2 : marche aléatoire (nouveau cap toutes les 4 s) puis `pursue` sur la cible détectée, sans fuite des cibles. Scénario 3 : idem, avec fuite des cibles. `separation` est toujours active.
- Les cibles utilisent `wander`, puis, au scénario 3 seulement, `evade` sur le vaisseau le plus proche selon l’automate `NORMAL`, `FUITE`, `EPUISEE`, `RECUPERATION`.
- Contact quand la distance entre centres est inférieure au rayon de la cible : perte d’un point de vie, réapparition et 0,5 s d’invulnérabilité clignotante.
- À la mort, explosion de particules, retrait de la cible et incrément du compteur de cibles tuées. La touche R relance la partie.
- Son : invitation « Cliquez pour activer le son », musique en boucle après la première interaction, effets de touche, de mort et de début de fuite, volumes réglables et sourdine par case ou touche M.
- Scénario 5 : course complète (circuit, sapins, cibles qui fuient, son). Décor des circuits : ciel, montagnes, sapins, fanions. 15 skieurs colorés.
- Scénario 4 : les skieurs suivent le circuit fermé avec `follow` et `separation`. Le compteur Tours totalise les passages de la ligne. Les cibles sont en pause.
- Thème hiver : piste enneigée, skieurs (sprite orienté, inclinaison, traces, gerbes) et neige en profondeur repoussée par la souris. La case « Effets d’hiver » coupe la neige, les traces et les gerbes.
- Tous les poids sont réglables. Les curseurs lisent et écrivent `CONFIG`, que les agents relisent à chaque image.

## Bugs connus

La barre « Réglages » repliée recouvre les 45 px supérieurs du canvas. Les barres d’endurance des cibles proches du bord haut y sont partiellement masquées. Ce défaut existait avant la tâche 5 et n’est pas encore corrigé. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernière opération

Tâche 9. Vérifié dans Chrome headless, piloté par le protocole DevTools, sur la page servie par Live Server (port 5501), sans erreur ni avertissement de console :

- 15 skieurs, 15 couleurs distinctes, 15 variantes de sprite chargées ;
- 3 obstacles, 90 sapins de décor (dont 67 à l’intérieur du circuit), 62 fanions ;
- sapins : au moins 9,4 px au-delà du bord de la piste au rayon maximal. Fanions : base et sommet de hampe à au moins 46,5 px du centre, pour un bord à 41 px ;
- scénario 4 avec 15 skieurs pendant 40 s : 0,30 % des positions hors piste, écart maximal de 41,6 px (bordure à 41), aucune superposition (distance minimale de 25 px), 30 tours ;
- avec 30 skieurs : 1,16 % hors piste et 4 % d’images avec une superposition, à cause de la file d’attente devant les sapins ;
- un clic ajoute un sapin sous le pointeur ;
- scénario 5 en 25 s : 15 tours, cibles en fuite et sons de fuite joués. Aucune cible tuée sur cette durée : avec Follow à 2,5, les skieurs quittent peu la piste ;
- historique des réglages : 1,99 % de sorties avec les sapins placés dans les virages, 0,31 % après déplacement des sapins sur des portions droites et Avoid à 2. Un renfort de `follow` hors piste a été essayé puis retiré, faute d’effet mesurable.

## Dernières décisions

- Sapins-obstacles initiaux au milieu de segments droits : dans les virages, l’évitement poussait les skieurs hors de la piste.
- Réglages retenus après comparaison de 7 variantes : Follow 2,5, Avoid 2, anticipation d’Avoid de 15 images, décalage des sapins de 0,55 rayon.
- `p5.Vector.distSq` n’existe pas en p5 1.7.0 : distances au carré calculées à la main.

- Points de la tâche 8 conservés dans le repère 1 280 × 720 fourni, puis mis à l’échelle du canvas de 1 600 × 900.
- Rayon de piste limité à 44 px pour que la bordure reste dans le canvas.
- `follow` garde une force faible dans le couloir, pour remettre en route les skieurs arrêtés ou à contresens. L’écart est justifié dans ARCHITECTURE.md.
- Un tour exige le passage par la mi-parcours depuis le tour précédent. Le premier passage depuis le départ ne compte pas.
- L’exemple 5 du cours (path following) n’est ni dans le dépôt ni sur `upstream`. L’implémentation suit Reynolds et Shiffman.

- Sprite du skieur dessiné en SVG pour le projet (CC0) plutôt que téléchargé. Un sprite Kenney ou OpenGameArt nécessite l’accord du propriétaire pour le téléchargement.
- Les traces appartiennent au dessin du skieur et ne sont pas des `Vehicle`. L’écart est justifié dans ARCHITECTURE.md.
- La gerbe utilise la force latérale (virage) et la force longitudinale négative (freinage), et non la norme totale, pour ignorer les simples accélérations.
- La case « Effets d’hiver » ne coupe que les effets coûteux. La piste et le skieur restent affichés.

- Scénario 1 au démarrage, dans l’ordre du menu. Le changement de scénario conserve les cibles, et R relance.
- Le scénario 1 utilise `arrive` plutôt que `seek` pour que la flotte s’arrête au pointeur sans osciller. Les contacts restent actifs : on peut guider la flotte sur les cibles.
- La marche aléatoire remplace `wander` pour les vaisseaux. Les cibles gardent `wander`.

- Les sons sont synthétisés par un script du dépôt plutôt que téléchargés. Ils sont libres de droits par construction (CC0) et régénérables. Ils pourront être remplacés par des fichiers externes libres, avec l’accord du propriétaire pour le téléchargement.
- Chaque effet a 3 copies chargées, car `SoundFile.play(…, rate)` change aussi la hauteur de la voix en cours. Plafond global de 6 voix. Un effet qui dépasse est ignoré, y compris une mort.
- La sourdine coupe la sortie générale avec `outputVolume`. La première touche M active le son et la sourdine dans le même geste.

- `EPUISEE` et `RECUPERATION` rechargent au même rythme (une barre par seconde). Elles se distinguent par leur origine, épuisement complet ou fuite réussie, et par leur couleur, rouge ou orange. Les durées validées précédemment restent inchangées.
- Barre verte en `NORMAL`, bleue en `FUITE`, rouge en `EPUISEE`, orange en `RECUPERATION`.
- La séparation suit la formule de Reynolds : `pilotage(V × unitaire(Σ (p − pVoisin) / d²))`. L’écart avec la version « somme bornée » d’ARCHITECTURE est justifié dans ce fichier.
- Le menu des six modes, le repère en croix, le poids unique et le rayon de freinage ont été retirés. `arrive` reste dans `Vehicle` pour le joueur.
- La touche R recrée la population demandée au curseur, et non la population vivante.
- Cinq cibles au démarrage. La norme initiale de 0 à 7 px/image sert de vitesse maximale de croisière en `wander`.
- Le joueur sera un `Vehicle` dirigé par `arrive` vers la souris. Les suiveurs arriveront derrière le leader, esquiveront dans son cercle avant et garderont leurs distances.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.

## Prochaine étape

Attendre la validation des tâches 5 à 9 par le propriétaire, puis passer leurs marqueurs à `[DONE]` dans la spécification. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite (étape 3). L’étape 4 ajoutera les réglages et la vérification de la partie, l’étape 5 un `BehaviorManager` par véhicule. Chaque étape attend sa propre validation.
