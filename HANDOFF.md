## Berger des Saisons — étape 0 terminée le 24 novembre 2026

- Plan et adaptations validés par le propriétaire. Décision finale : `Path`, `follow` et sa projection viennent de `prof-buffa/5-3-PathFollowingComplex/`, pas de 5-2 ; `boundaries` reste inchangée.
- Branche `berger`. Socle créé exclusivement dans `berger-des-saisons/` : scripts, bibliothèques locales, dossiers réservés, documentation et preuves. À la racine, seuls HANDOFF et CHANGELOG sont mis à jour. Aucun exemple existant ni fichier de `prof-buffa/` modifié.
- Scène : canvas 1280 × 720, un Vehicle en arrive vers la souris ; CONFIG, BehaviorManager complet, panneau accordéon, D/checkbox, TAB temporaire, P, R, sauvegarde/restauration JSON des poids et états.
- Comparaison reproductible : `python3 berger-des-saisons/tools/compare_sources.py --check` ; 21 éléments identiques et 11 adaptations documentées, détails dans `berger-des-saisons/verification/diffs-professeur.md`. La projection du dossier 6 est conservée sous `findProjectionObstacle` pour ne pas remplacer celle du chemin complexe.
- Vérifications : syntaxe de tous les scripts ; Chrome headless isolé via le Live Server existant, port 5501 (accès interactif indisponible). Arrivée et arrêt sur 2000 images, limites physiques, gestionnaire/JSON invalide sans mutation, 18 comportements avec/sans debug, souris, commandes, accordéon, sauvegarde après rechargement et affichage étroit. Zéro erreur console/HTTP. Résultats et captures dans `berger-des-saisons/verification/`.
- Limites conservées et documentées : avoid requiert un obstacle ; flock appelle cette variante ; separation de 7 ne protège pas explicitement les centres confondus ; follow requiert un chemin valide. Ces méthodes ne sont pas actives dans la scène minimale. Aucun changement silencieux de leurs algorithmes.
- Test manuel : ouvrir `http://127.0.0.1:5501/berger-des-saisons/`, déplacer la souris, régler le panneau, essayer D/TAB/P/R et Enregistrer/Restaurer.
- Livraison : commit local de l’étape 0 avec README, spécification, architecture, HANDOFF et CHANGELOG. Aucun push. Prochaine action : attendre la validation de l’étape 0 avant toute implémentation de l’étape 1. Les classes des animaux et saisons ne sont pas encore créées.

## Berger des Saisons — préparation du 24 novembre 2026

- Demande : nouveau jeu isolé dans `berger-des-saisons/`, référence `../prof-buffa/` en lecture seule ; aucun changement dans les exemples existants.
- Branche locale `berger` créée depuis `arrival`, initialement propre. Aucun code écrit, aucun push.
- Lecture des consignes, de l'architecture, des pratiques p5.js et inspection des sources de comportements des dossiers 1 à 7. Les marqueurs de conflit préexistants dans la documentation restent inchangés.
- Points relevés pour le plan : collision des signatures `seek` ; `flock` applique les forces ; `separate` utilise `maxspeed`, `velocity`, `maxforce` absents du constructeur ; `boundaries` retourne la vitesse désirée ; dessins inconditionnels dans `pursue`, `follow` et `avoidCorrige`. `Path` de 5-2 représente un segment.
- Vérifications : état Git initial propre ; création de branche réussie. Aucun test navigateur nécessaire à ce stade sans code.
- Prochaine étape : validation du plan et des adaptations minimales proposées, puis étape 0 seulement. Pour `boundaries`, conserver l'original sans accord explicite de correction. Un commit local et une vérification navigateur par étape ; validation entre étapes ; aucun push sans accord.

<<<<<<< HEAD
# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée et scène de test transformée en chasse aux cibles, avec musique et effets sonores (tâche 5, `[CURRENT]`) trois scénarios (tâche 6, `[CURRENT]`) thème hiver (tâche 7, `[CURRENT]`) circuit fermé (tâche 8, `[CURRENT]`) corrections du circuit (tâche 9, `[CURRENT]`) et partie 1 du jeu, joueur et course (tâche 10, `[CURRENT]`). Les parties 2 à 6 (tâches 11 à 15) sont `[TODO]` et doivent être réalisées une par une, chacune après validation de la précédente. Ouvrir `projet/index.html` via Live Server, configuré sur le port 5501 dans `.vscode/settings.json`. Le socle comprend `config.js`, `vehicle.js`, `target.js`, `particle.js`, `rainbowglow.js`, `soundmanager.js`, `snowflake.js`, `snowparticle.js`, `skier.js`, `path.js`, `obstacle.js`, `scenery.js`, `player.js`, `race.js`, `sketch.js`, ainsi que p5.js 1.7.0 et p5.sound 1.0.1 en local. Les sons sont dans `projet/assets/sounds/`, générés par `projet/tools/generate_sounds.py`. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

Les tâches 1 et 2 de [la spécification](1-Specification.md) et les tâches sur les cibles multiples sont intégrées, avec les précisions demandées par le propriétaire : `pursue`, `wander`, `separation`, `evade`, automate d’endurance, contact au rayon, invulnérabilité, `CONFIG` et bonus.

## Ce qui fonctionne

- De 1 à 200 vaisseaux et de 0 à 20 cibles.
- Menu des scénarios. Scénario 1 : `arrive` vers la souris. Scénario 2 : marche aléatoire (nouveau cap toutes les 4 s) puis `pursue` sur la cible détectée, sans fuite des cibles. Scénario 3 : idem, avec fuite des cibles. `separation` est toujours active.
- Les cibles utilisent `wander`, puis, au scénario 3 seulement, `evade` sur le vaisseau le plus proche selon l’automate `NORMAL`, `FUITE`, `EPUISEE`, `RECUPERATION`.
- Contact quand la distance entre centres est inférieure au rayon de la cible : perte d’un point de vie, réapparition et 0,5 s d’invulnérabilité clignotante.
- À la mort, explosion de particules, retrait de la cible et incrément du compteur de cibles tuées. La touche R relance la partie.
- Son : invitation « Cliquez pour activer le son », musique en boucle après la première interaction, effets de touche, de mort et de début de fuite, volumes réglables et sourdine par case ou touche M.
- Scénario 5 : course contre les IA. Joueur magenta à la souris, départ arrêté avec compte à rebours, neige profonde hors piste (vitesse ÷ 2), chrono, tour, position, écran d’arrivée avec score, meilleur temps dans `localStorage`. Cibles qui fuient et son toujours actifs. Décor des circuits : ciel, montagnes, sapins, fanions. 15 skieurs colorés.
- Scénario 4 : les skieurs suivent le circuit fermé avec `follow` et `separation`. Le compteur Tours totalise les passages de la ligne. Les cibles sont en pause.
- Thème hiver : piste enneigée, skieurs (sprite orienté, inclinaison, traces, gerbes) et neige en profondeur repoussée par la souris. La case « Effets d’hiver » coupe la neige, les traces et les gerbes.
- Tous les poids sont réglables. Les curseurs lisent et écrivent `CONFIG`, que les agents relisent à chaque image.

## Bugs connus

La barre « Réglages » repliée recouvre les 45 px supérieurs du canvas. Les barres d’endurance des cibles proches du bord haut y sont partiellement masquées. Ce défaut existait avant la tâche 5 et n’est pas encore corrigé. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernière opération

Partie 1, le joueur et la course. Vérifié dans Chrome headless, piloté par le protocole DevTools, sur la page servie par Live Server (port 5501), sans erreur ni avertissement de console. Un script pilotait la souris le long du circuit (2 tours) :

- 16 coureurs, joueur magenta avec son sprite, 5e sur la grille. Pendant le décompte : vitesse nulle et positions inchangées ;
- GO après 3 s, puis chrono en marche ;
- neige profonde : souris écartée de 160 px pendant 2 s, le joueur hors piste n’a jamais dépassé 2,25 px/image (4,5 ÷ 2). Les 55 relevés d’IA hors piste étaient tous bornés à 2 ;
- tour affiché 1/2 puis 2/2, positions vues de 11e à 1re, classement en cours toujours trié par distance ;
- arrivée en 28,85 s, 1er sur 16 : score 1 632 (1 600 de place + 32 de bonus), record sauvegardé dans `localStorage` puis relu après rechargement de la page ;
- la touche R relance une course en compte à rebours ;
- captures inspectées : grille et compte à rebours, panneau de course, écran d’arrivée.

Remarque : un premier essai a échoué parce que Live Server a rechargé la page juste après mes écritures de fichiers. Le second essai, identique, a réussi.

## Dernières décisions

- La course se joue au scénario 5, renommé « Course contre les IA ». Les parties suivantes l’enrichiront.
- `Player` hérite de `Skier`, sous-classe de `Vehicle`, pour réutiliser le rendu des skieurs. Écart de forme signalé au propriétaire.
- Le joueur part en 5e place, à 4,5 px/image contre 4 pour les IA, pour compenser un pilotage à la souris moins régulier que `follow`.
- Le meilleur temps est enregistré par nombre de tours.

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

Attendre la validation de la partie 1 (tâche 10) avant de commencer la partie 2. Les tâches 5 à 9 attendent aussi leur validation, puis passer leurs marqueurs à `[DONE]` dans la spécification. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite (étape 3). L’étape 4 ajoutera les réglages et la vérification de la partie, l’étape 5 un `BehaviorManager` par véhicule. Chaque étape attend sa propre validation.

## Chantier avions · 24 novembre 2026

Plan validé par le propriétaire. Travail directement dans `2-PursueEvade/` sur la branche `avions`, selon la nouvelle autorisation inscrite dans AGENTS.md. Les modifications préexistantes et concurrentes du chantier hiver dans `projet/`, `1-Specification.md` et `.vscode/` sont conservées hors du commit avions.

### Dernière opération : tâche 0 terminée

Ajout de CONFIG, de sept curseurs p5, du panneau repliable et des bascules Debug/D et Poursuite parfaite. Le maintien du cap des cibles passe par seek pour permettre la reprise après arrêt. Le calcul par sinus reçoit des gardes contre les valeurs non finies et un repli sur pursue. Les dessins de diagnostic ont été déplacés dans showDebug. README, architecture, changelog et spécification mis à jour dans le même lot.

Vérifications : syntaxe JavaScript et test dans Chrome headless via Live Server (port 5501). Les sept curseurs et valeurs, les populations 1 et 10, les vitesses et forces nulles puis maximales, la reprise après arrêt, les cas dégénérés de poursuite, Debug/D, le repli du panneau sans téléportation ont été vérifiés. Capture de l’interface inspectée. À 390 px, canvas et largeur du document égaux à la fenêtre. Aucune erreur de console.

La tâche 0 est marquée `[DONE]`. Les rayons sont affichés seulement : les automates de détection et la fuite restent à implémenter. Les méthodes flee/evade d’origine ne sont pas encore utilisées et leur inversion de force sera corrigée lors de la fuite. La comparaison avec le fantôme devra mesurer des conditions initiales identiques, sans promettre que pursuePerfect gagne toujours.

Prochaine étape : attendre la validation du propriétaire avant la tâche 1 (PlaneTarget, dessin d’avion et wander). Commit local de la tâche 0 ; aucun push.

### Dernière opération : tâche 1 terminée

Validation reçue pour la tâche 1. Nouveau fichier `2-PursueEvade/planeTarget.js` : PlaneTarget extends Target, avion de ligne clair orienté selon la vitesse. Ajout du wander de Reynolds dans Vehicle : cercle projeté devant le véhicule, variation temporelle avec deltaTime, force retournée et pondérée dans applyBehaviors. Paramètres dans CONFIG ; chargement dans index.html et création des cibles mise à jour dans sketch.js. Aucun changement du chantier hiver.

Vérification Chrome via Live Server : héritage PlaneTarget/Target, changement de cap, absence de déplacement dans applyBehaviors, limites de force/vitesse, passage aux quatre bords. Les contrôles de la tâche 0 passent aussi (sept curseurs, arrêt/reprise, debug D/checkbox, poursuites, accordéon). Largeur 390 px sans débordement, aucune erreur de console. Capture inspectée : avion et cercle de détection visibles. Syntaxe JavaScript vérifiée.

README, architecture, changelog et spécification mis à jour ; tâche 1 `[DONE]`. Commit local sur `avions`, sans push. Prochaine étape : attendre la validation du propriétaire avant la tâche 2 (Attacker et états PATROUILLE/ATTAQUE).

### Dernière opération : Tâche 2 · Avion attaquant

Attacker dans attacker.js : chasseur rouge sombre, PATROUILLE avec wander et ATTAQUE sur la cible détectée la plus proche. Poursuite parfaite activée par défaut, bascule simple conservée. Vérification Live Server/Chrome : acquisition et perte de cible, aucune erreur. Tester en augmentant le rayon de détection. Autorisation reçue pour enchaîner toutes les tâches ; prochaine tâche : point d’interception.

### Dernière opération : Tâche 3 · Interception prédite

pursuePerfect commentée ligne par ligne avec la loi des sinus, gardes et repli T = distance/maxSpeed. Viseur pulsant, ligne verte, flèche rouge et LOCK ON temporisé avec millis. Chrome : vitesses nulles, cible plus rapide, plusieurs directions et dessin testés sans erreur. Tester près d’une cible en mode poursuite parfaite. Prochaine tâche : fuite.

### Dernière opération : Tâche 4 · Fuite des cibles

flee et evade inversent désormais la vitesse désirée avant de soustraire vel. Les cibles fuient la position future du chasseur, puis retrouvent leurs paramètres de croisière au-delà de 1,6 rayon. Deux curseurs règlent les multiplicateurs de vitesse et de force. Chrome : formule flee, entrée en fuite et retour croisière vérifiés sans erreur. Tester en cliquant près d’un avion cible. Prochaine tâche : collisions et particules.

### Dernière opération : Tâche 5 · Interceptions et explosions

Particle extends Vehicle : explosion avec freinage et disparition temporelle. Collision à la somme des rayons, nouvelle cible aléatoire, grâce de 700 ms, secousse de 220 ms. Compteur et temps moyen depuis acquisition affichés. Chrome : collision, remplacement, score et particules vérifiés sans erreur. Tester en cliquant sur une cible après sa période de grâce. Prochaine tâche : comparaison des poursuites.

### Dernière opération : Tâche 6 · Comparaison des poursuites

Comparison lance un essai : chasseur parfait et fantôme bleu transparent en pursue simple, même position/vitesse et même cible. La cible conserve wander sans fuite pour ne favoriser aucun concurrent ; détection forcée pendant cet essai. Chaque temps est figé au premier contact, la cible est conservée ; délai maximal 20 s avec non interceptée. Un changement de réglage relance la mesure. Chrome : égalité initiale, deux chronos et désactivation vérifiés sans erreur. Activer Comparer avec le fantôme ; R sera ajouté aux finitions. Les résultats mesurés peuvent favoriser chaque méthode. Prochaine tâche : animations.

### Dernière opération : Tâche 7 · Animations aériennes

Ciel bleu et Cloud extends Vehicle pour les nuages entraînés par une force de vent. Vapor extends Particle pour des traînées qui dérivent, s’effacent et restent plafonnées à 500 fragments. Ombres, flamme de post-combustion amplifiée en attaque et balayage radar en patrouille, animations basées sur millis. Chrome : héritage des effets, émission et rendu sans erreur. Observer les avions quelques secondes, puis activer le fantôme. Prochaine tâche : finitions et validation globale.

### Tâche 8 en cours

Relance R, clic protégé, états et repères debug, poids des forces et horizon de prédiction ajoutés. Ordre de simulation harmonisé (forces, intégration, contacts, rendu). Vérification globale navigateur en cours.

### Dernière opération : Tâche 8 · Finitions et validation globale

R recrée les agents, remet les compteurs et effets à zéro et conserve CONFIG. D/checkbox synchronisés ; clic limité au canvas, essai comparatif réaligné après un clic. États, cercles de wander/détection, points de fuite et vecteurs visibles en debug. Treize curseurs avec poids et horizon. Tests Chrome/Live Server : classes, curseurs, zéro/reprise, plus proche cible, perte, flee, égalité des temps géométriques de la loi des sinus, contact, explosion, relance, comparaison, timeout, dix cibles pendant cinq secondes puis fantôme pendant cinq secondes, positions finies et effets bornés. Captures desktop 1280×800 et mobile 390×844 inspectées ; aucune erreur de console. Toutes les tâches 0 à 8 sont DONE. Travail terminé localement sur avions ; aucun push. Pour tester : ouvrir 2-PursueEvade/index.html avec Live Server, utiliser D, R, clic et case fantôme.

Dernier ajustement : retour immédiat à PATROUILLE et extinction de LOCK ON lors du remplacement d’une cible touchée. Test de contact et du clic de placement vérifié dans Chrome avant commit final.

### Correction en cours : cibles en rotation

Cause isolée dans wander : angle cumulé relatif au cap, puis cap réinjecté dans le point visé à chaque image, entraînant un virage permanent. Correction : angle du point du cercle en repère monde, initialisé selon la vitesse ; variation réduite à 0,6 rad/s. Comparaison déterministe des trajectoires avant/après en cours.

### Correction : virages des cibles

Wander utilisait un angle cumulé relatif au cap, ce qui entretenait des rotations serrées. Le point du cercle utilise maintenant un angle en repère monde, initialisé selon la vitesse, et une variation plus douce (0,6 rad/s). Les trajectoires deviennent de larges virages ; evade reste inchangé.

Vérification Chrome/Live Server : cinq trajectoires avec les mêmes graines aléatoires, 1 200 intégrations à deltaTime = 1/60 s, sans bords ni attaquant. Rotation cumulée avant : 43,65–49,68 tours ; après : 0,38–0,52 tour. Dix cibles, vitesse nulle puis reprise et entrée en fuite testées ; aucune erreur de console. Correction terminée, commit local sans push.

### Tâches 9 à 14 : préparation

Nouvelle série ajoutée à la spécification avec TODO. Branche avions vérifiée. Le propriétaire demande une validation entre chaque tâche ; seule la tâche 9 est en cours. Le largage de cette étape utilisera provisoirement des Vehicle non guidés, avec vitesse initiale du bombardier ; Missile, guidage, carburant et collisions sont réservés à la tâche 10.

### Dernière opération : tâche 9 terminée

Création de `2-PursueEvade/bomber.js`, chargement HTML et intégration d’un bombardier dans la simulation, R et les traînées. CONFIG regroupe vitesse lente, force, rayon, cadence et trappe. Deux curseurs ajoutés. États et cercle visibles en debug ; quatre moteurs et trappe animée. Les largages sont des Vehicle non guidés temporaires dans missiles ; Missile et ses fonctionnalités restent à la tâche 10.

Validation Chrome via Live Server : acquisition/perte, absence de tir en patrouille, premier tir après 1,5 s, changement de cadence en direct, pas de rafale de rattrapage, trappe avant/après, copie exacte de la vitesse initiale, émission réelle après 1,8 s, nettoyage des projectiles, R et patrouille en mode comparaison. Capture du bombardier inspectée ; interface à 390 px sans débordement, aucune erreur de console. Syntaxe JS et diff vérifiés.

Tâche 9 DONE, tâches 10 à 14 TODO. README, architecture, spécification et changelog mis à jour. Un commit local sur avions, sans push. Attendre maintenant la validation du propriétaire avant la tâche 10.

### Dernière opération : tâche 10 · Missiles à tête chercheuse

Missile et Smoke ajoutés, largage provisoire remplacé. Vérification Chrome headless via Live Server (port 5501), sans erreur de console : premier missile de classe Missile avec la vitesse exacte du bombardier ; 583 relevés en GUIDAGE avec point d’interception fini et force bornée à 0,12 ; fin de guidage à 3,02 s et explosion à 4,20 s (3 + 1,2) ; 6 missiles retirés après explosion en 9 s ; repli pursue face à une cible plus rapide : point (300, 750) attendu ; impact forcé : missile explosé, compteur au but et cible remplacée ; 4 curseurs présents. Capture debug inspectée. Tâche 10 DONE ; tâche 11 en cours (le propriétaire a demandé d’enchaîner toutes les tâches).

### Dernière opération : tâche 11 · Défense de la cible

Défense de la cible ajoutée. Vérification Chrome headless via Live Server, sans erreur de console : evade sur un missile immobile à 100 px donne (3, 0) pour maxSpeed 5 et vel (2, 0), soit la vitesse désirée inversée ; salve de 3 Flare, aucune à 4,9 s, nouvelle salve à 5 s ; leurre combustion 2,52 s avec vitesse verticale tendant vers 2,5 ; missile attiré par un leurre plus proche (état LEURRE) ; points de vie 3 → 2 → 0, VRILLE, écrasement après 2,52 s. Simulation de 20 s : états CROISIERE, ALERTE, FUITE et missiles GUIDAGE, LEURRE, CHUTE observés, 12 leurres, 3 missiles au but et 10 esquivés. Captures inspectées : leurres lumineux, voile rouge d’impact, « ⚠ MISSILE » et barre de vie. Tâche 11 DONE ; tâche 12 en cours.

### Dernière opération : tâche 12 · Explosions et effets

Explosions en couches et option nuit. Vérification Chrome headless via Live Server, sans erreur de console : taille 0,6 → 1 flash, 1 onde, 11 boules de feu, 6 débris, 6 fumées, secousse 3,6 px pendant 244 ms ; taille 1 → 18/10/10, 6 px, 300 ms ; taille 1,6 → 29/16/16, 9,6 px, 384 ms ; toutes les couches sont des Particle et des Vehicle ; une explosion de 0,5 pendant une secousse de 9,6 px la conserve ; onde 0 → 67,5 → 90 px. Six explosions de taille 1,6 simultanées : 60 images/s. Captures jour et nuit inspectées (boule de feu, anneau, débris ; étoiles, feux de navigation, lueurs). Tâche 12 DONE ; tâche 13 en cours.

### Dernière opération : tâche 13 · Escadrille et escorte

Escadrille et escorte ajoutées. Vérification Chrome headless via Live Server, sans erreur de console : points du V pour un leader en (500, 500) cap 0 → (445, 456), (445, 544), (390, 412), (390, 588) ; en formation, écart moyen des ailiers à leur place 2,4 px (max 6,2 px sur 5 s), après correction du retard d’arrive vers un point mobile (48–55 px avant) et du passage des bords (1 278 px avant) ; taille 3, 5 puis 4 appliquée ; attaque : jusqu’à 3 cibles distinctes poursuivies, 13 interceptions en 6 s, retour en FORMATION quand plus rien n’est visible ; escorte : 2 Escort bleus, états PROTECTION et INTERCEPTION, poste de garde rejoint à quelques px, missiles abattus. Captures inspectées. Tâche 13 DONE ; tâche 14 en cours.

### Dernière opération : tâche 14 · Mode jeu

Mode jeu ajouté. Vérification Chrome headless via Live Server, sans erreur de console, avec de vrais clics et touches : accueil visible au chargement, démo en fond ; Mode démo masque l’accueil ; Mode survie crée PlayerPlane seul, un bombardier, panneau replié ; souris vers (300, 300) : distance 658 → 180 px en 1,5 s ; Espace → 3 leurres, Espace en recharge → aucun, clic droit après recharge → 3 de plus ; avec un intervalle de test de 1 s, 6 bombardiers (plafond) ; score égal à la formule (80 pour 8,6 s sans esquive) ; trois impacts → vrille → FIN, résumé « Survie 11,2 s · 2 missiles esquivés · Score 210 », nouveau record sauvegardé ; R relance une survie à 0 s et 3 PV ; Menu revient à l’accueil, démo restaurée, record affiché. Captures inspectées. Tâches 9 à 14 DONE : chantier avions terminé localement sur la branche avions, sans push.

### Dernière opération : tâche 15 · Physique d’avion réaliste

Physique de vol ajoutée ; tâches 15 à 21 inscrites dans la spécification (la tâche 9 était déjà terminée). Vérification Chrome headless via Live Server, sans erreur de console : roulis isolé 60° / −60° / 30° pour une force latérale pleine à droite, à gauche et à moitié, aplatissement cos 60° = 0,50 ; décrochage à 1 px/image (seuil 3,5) : force réduite à 0,075, à 5 px/image : 0,25 ; altitudes atteintes (chasseur en attaque 30, bombardier 150, cible 90), ombre du bombardier décalée de 46 px et réduite à 0,50 contre 16 px et 0,83 pour le chasseur en piqué. Traînée comparée sur 15 s de combat : 0 → 24 % du temps en décrochage, 0,25 → 15 % et vitesse moyenne 8,4, 0,5 → 42 % ; valeur par défaut 0,25. Combat réel : roulis jusqu’à 45°, interceptions et missiles toujours fonctionnels, 61 images/s. Survie, comparaison, nuit, escadrille et escorte revérifiées. Capture debug inspectée (chasseur incliné, roulis 41°). Tâche 15 DONE ; attendre la validation du propriétaire avant la tâche 16.

## Chantier Arrival · 24 novembre 2026

Plan validé par le propriétaire, qui a demandé de réaliser toutes les tâches 0 à 6 à la suite (une vérification et un commit par tâche, sans push). Branche `arrival` créée depuis `avions`. Travail dans `3-Arrival/` ; `3-Arrival_correction/` intact. Les fichiers `.DS_Store` et `.vscode/` non suivis ou modifiés avant le chantier restent hors des commits.

### Dernière opération : tâche 0 terminée

`config.js`, `target.js` (Target sortie de `vehicle.js`), panneau en accordéon (`index.html`, `style.css`), `sketch.js` organisé en scénarios. Corrections de `vehicle.js` : diamètre du cercle de freinage, `flee` par inversion de la vitesse désirée, garde de `arrive`, styles de `show` isolés, dernier cap conservé, `showDebug` (vecteur vitesse rouge).

Vérification Chrome headless via Live Server (port 5501), avec de vrais événements souris et clavier : 20 véhicules arrêtés sur la souris (vitesse < 0,15) ; `flee` avec `vel = (2, 0)`, `maxSpeed = 5`, menace à 100 px à droite → `(−7, 0)`, et force nulle hors du rayon de fuite ; garde `d = rayon = 100` → force finie ; D bascule debug et case ensemble ; curseur nombre 200 puis 1 ; vitesse 0 → arrêt, vitesse 20 et force 10 → rejoint la souris ; accordéon replié ; 60 images/s ; aucune erreur ni avertissement de console. Captures inspectées (cercle de 200 px de diamètre pour un rayon de 100).

Prochaine étape : tâche 1, deux véhicules.

### Dernière opération : tâche 1 terminée

Scénario 1 dans `sketch.js` : le blanc fait `arrive(souris, 0)`, le bleu `arrive(blanc.pos, d)`. Le statut affiche la distance. Le curseur `d` est actif, le nombre de véhicules grisé.

Vérification Chrome headless via Live Server : souris fixe, distance finale égale à `d` pour 0, 30, 80 et 150 px, vitesses nulles ; `d = 150` avec un rayon de 20 (garde) : 150 px, positions finies ; capture debug inspectée (deux cercles de freinage, deux vecteurs rouges). Aucune erreur de console.

Prochaine étape : tâche 2, le serpent.

### Dernière opération : tâche 2 terminée

`snake.js` (classe `Snake`, coordinateur d’un tableau de `Vehicle`) et scénario 2. Paramètres ajoutés dans `CONFIG` : `facteurAnneaux`, tailles et couleurs de la tête et de la queue, transparence des liens.

Vérification Chrome headless via Live Server : souris fixe, 19 écarts tous égaux à 30,00 px et vitesses nulles ; souris en cercle, écart moyen 44 px, cap de la tête égal au cap de sa vitesse ; curseur 200 → 3 → 1 anneaux (tableaux de diamètres cohérents) ; 200 anneaux à 60 images/s, avec ou sans debug ; `d = 0` et `d = 150` : positions finies. Captures inspectées (liens arrondis transparents, dégradé de taille, yeux ; debug avec 200 cercles de freinage et vecteurs). Aucune erreur de console.

Prochaine étape : tâche 3, les formations.

### Dernière opération : tâche 3 terminée

`formation.js` (classe `Formation`) et scénario 3, menu **Formation** dans un groupe de réglages affiché seulement au scénario 3. Paramètres dans `CONFIG` : type, nombre de suiveurs, espacement, vitesse de transition, facteur des suiveurs, couleur du leader.

Vérification Chrome headless via Live Server : décalages de chaque formation contrôlés ; en ligne droite à 4 px/image, écart moyen des suiveurs à leur place 4,7 px ; à l’arrêt 0,07 px ; transitions V → cercle → carré → ligne → V terminées en 3 s (écart ≤ 0,01 px) ; souris en cercle : 17 px d’écart moyen ; suiveurs alignés sur le cap du leader à l’arrêt. Captures inspectées (V, carré, debug). Aucune erreur de console.

Prochaine étape : tâche 4, le texte.

### Dernière opération : tâche 4 terminée

`roundVehicle.js` (`RoundVehicle extends Vehicle`), fonctions `creerCiblesTexte` et `placerTexte` et scénario 4 dans `sketch.js`, champ **Texte** et curseur **Rayon de fuite** dans un groupe propre au scénario 4.

Vérification Chrome headless via Live Server : « Arrival » → 297 points et 297 `RoundVehicle` (aussi des `Vehicle`), tous arrivés (écart max 0,00 px) ; souris au milieu du texte : aucun véhicule à moins de 0,9 × rayon de fuite, distance minimale 97 px pour 100, puis retour (écart max 0,00 px) ; « d » et « r » tapés dans le champ : texte « dr », ni debug ni relance ; « Bonjour M2 é! » → 355 points et véhicules, accent dessiné, arrivés à 0,56 px près en 7 s ; texte vide → 0 véhicule ; D refonctionne après la sortie du champ ; 61 images/s. Captures inspectées. Aucune erreur de console.

Prochaine étape : tâche 5, la grille de 20 cibles.

### Dernière opération : tâche 5 terminée

Scénario 5 dans `sketch.js` (grille, automate `ARRIVEE` / `ATTENTE` / `LANCEES`, `setTimeout`), `Target.launch()`, curseur **Taille des cibles** et case **Variante** dans un groupe propre au scénario 5.

Vérification Chrome headless via Live Server : 20 `Target` immobiles en grille 5 × 4 ; 20 véhicules arrivés en 3,3 s, sans lancement quand la variante est décochée ; taille 0 → cibles invisibles ; variante cochée par un vrai clic → `ATTENTE`, lancement 2,04 s plus tard, vitesses de 1,7 à 3,9 ; 8 s après, plus aucune cible à l’écran ; R pendant l’attente, case décochée pendant l’attente, changement de scénario pendant l’attente : aucun lancement, minuteur annulé. Captures inspectées (debug numéroté, cibles lancées). Aucune erreur de console.

Prochaine étape : tâche 6, les animations.

### Dernière opération : tâche 6 terminée

Traînée, pulsation et onde dans `Vehicle` (et `scale` dans `RoundVehicle.show`), méthode `vehicules()` pour chaque scénario, getter `vehicules` de `Formation`, boucle d’animation dans `draw()`, groupe **Animations** visible dans tous les scénarios, effet psychédélique et scénario 6.

Vérification Chrome headless via Live Server : traînée de 60 points, couleur bleue à v = 0 et orange à v = maxSpeed ; 151 relevés de pulsation en 2,5 s, échelle maximale 1,45 ; clic sur le canvas → nouveaux points et échéance repoussée à 3 s, clic sur le panneau ignoré ; 200 véhicules à traînée : 60 images/s ; texte (297 véhicules) avec traînées : 58 à 60 images/s ; effet psychédélique vérifié par capture ; parcours des 7 scénarios avec debug et traînées. Captures inspectées. Aucune erreur de console.

Tâches 0 à 6 terminées sur la branche `arrival`, commits locaux, sans push.

### Dernière opération : tâches 7 à 11 inscrites

Le propriétaire a ajouté une série d’améliorations : comparaison arrive / seek (7), jeu Snake (8), texte qui se transforme (9), formes enchaînées (10), banc de poissons et requin (11). Elles sont inscrites en `[TODO]` dans `3-Arrival/3-Specification.md`. Pour cette série, chaque tâche attend la validation de la précédente (règle ajoutée dans AGENTS.md).

Prochaine étape : attendre la validation des tâches 0 à 6 et le feu vert pour la tâche 7.

### Dernière opération : tâche 7 terminée

Le propriétaire a demandé de réaliser toutes les tâches 7 à 11 à la suite (règle mise à jour dans AGENTS.md). Fantôme `seek` et étiquettes au scénario 1, classe `SpeedGraph` dans `speedGraph.js`.

Vérification Chrome headless via Live Server : 181 mesures couvrant 3 000 ms ; souris fixe : sur la dernière seconde, vitesse du véhicule `arrive` au plus 0,000 alors que le fantôme `seek` passe de 0 à 4 (moyenne 2,03) et s’éloigne jusqu’à 41,8 px de la cible ; graphique sous le panneau ouvert, puis remonté à 49 px quand le panneau est replié. Captures inspectées (dents de scie de seek, palier à 0 d’arrive). Aucune erreur de console.

Prochaine étape : tâche 8, Snake.

### Dernière opération : tâche 8 terminée

`apple.js` (`Apple extends Vehicle`), jeu Snake au scénario 2 (`ajouterPomme`, `mangerPommes`, score et longueur affichés), `majCurseur(cle)` pour synchroniser un curseur modifié par le programme.

Vérification Chrome headless via Live Server : 2 pommes au départ, toutes des `Vehicle` ; souris amenée sur 3 pommes → score 3, 26 anneaux, curseur et valeur affichée à 26 ; pommes retirées → nouvelle apparition après 2,5 s ; 79 anneaux + 1 pomme → 12 anneaux et curseur à 12 ; le clic pose une pomme sous la souris, que la tête mange aussitôt puisqu’elle suit la souris. Captures inspectées. Aucune erreur de console.

Prochaine étape : tâche 9, texte qui se transforme.

### Dernière opération : tâche 9 terminée

Défilement des mots, arc-en-ciel et explosion au scénario 4 (`motSuivant`, `calculerArcEnCiel`, `exploser`), `shockwave.js` (`Shockwave extends Vehicle`), cases **Défilement des mots** et **Arc-en-ciel**.

Vérification Chrome headless via Live Server : « Arrival » → « IA2 » → « MIAGE » à 4,9 s d’intervalle, champ de texte mis à jour ; passage de 152 à 293 points : les 152 véhicules existants sont conservés ; teintes de 0° (gauche) à 300° (droite) ; clic au centre du texte : 66 véhicules projetés, vitesse jusqu’à 10,2 px/image (maxSpeed 4 × 3), onde créée puis retirée, retour de tous les véhicules à leur point (0,00 px) ; saisie « Salut » : défilement décoché. Captures inspectées. Aucune erreur de console.

Prochaine étape : tâche 10, formes enchaînées.

### Dernière opération : tâche 10 terminée

Menu **Forme** au scénario 5 : `FORMES`, `positionForme`, `placerCibles`, enchaînement automatique après chaque envol.

Vérification Chrome headless via Live Server : 5 options dans le menu ; cœur symétrique (écarts nuls entre les points i et 20 − i) ; cercle, cœur et spirale atteints par les 20 véhicules en 5 s ; formes sous le panneau ouvert (cœur de y = 351 à 789 pour un panneau qui finit à 273) ; enchaînement à vitesse 8 : grille ARRIVEE → ATTENTE (2,1 s) → LANCEES (4,1 s) → cercle (9,0 s) → ATTENTE → LANCEES ; spirale envolée → grille. Captures inspectées (cœur, spirale, debug). Aucune erreur de console.

Prochaine étape : tâche 11, banc de poissons et requin.

### Dernière opération : tâche 11 terminée

Scénario 7 « Banc de poissons » : `fish.js`, `shark.js`, `crumb.js`, `bubble.js`, `Vehicle.separation`, fond océan pré-rendu, six curseurs. Bug corrigé au passage : le rappel de clic sur le canvas lisait `mouseX`/`mouseY` avant leur mise à jour par p5, d’où une pomme, une onde ou une miette posée à l’ancienne position de la souris ; la position vient désormais de l’événement.

Vérification Chrome headless via Live Server : 60 `Fish` et un `Shark`, tous des `Vehicle` ; `separation` d’un voisin à 10 px → `(−4, 0)`, force nulle hors du rayon ; `flee` d’un requin à 50 px → `(−4, 0)` ; distance moyenne à la souris 245 → 88 px en 5 s, aucun couple de poissons à moins de 4 px ; en 20 s, états RODE et CHASSE et 7 poissons mangés, population maintenue par les arrivées ; 2 clics → 2 miettes à leur position exacte, chute stabilisée à 0,6 px/image, puis mangées ; pomme (scénario 2) et onde (scénario 4) exactement au point cliqué ; 60 images/s avec 60 puis 150 poissons, 58 avec traînées et effet psychédélique. Captures inspectées (océan, banc, debug). Aucune erreur de console.

Remarque : le panneau ouvert couvre environ 290 px en haut de l’écran ; le requin peut y passer. Le replier en cliquant sur son titre.

Tâches 0 à 11 terminées sur la branche `arrival`, commits locaux, sans push.

### Dernière opération : tâches 12 à 16 inscrites

Nouvelle série pour le scénario 7 : flocking de Reynolds (12), requin et poissons plus malins (13), écosystème proies / prédateurs (14), décor qui compte (15), mode jeu (16). Inscrites en `[TODO]` dans la spécification. Une validation du propriétaire est requise entre chaque tâche (AGENTS.md).

### Dernière opération : tâche 12 terminée

`alignment()`, `cohesion()` et le drapeau `dessinerWander` dans `Vehicle` ; nouvelle somme pondérée de `Fish` avec `wander` quand il n’y a pas de nourriture ; quatre curseurs (poids de séparation, d’alignement, de cohésion, rayon de voisinage) ; sélection d’un poisson au clic en debug et `dessinerVoisinage()`.

Vérification Chrome headless via Live Server : alignement avec des voisins de vitesses (0, 2) et (2, 0) → `(2,83 ; 2,83)` ; cohésion vers (115, 120) depuis (100, 100) → `(2,4 ; 3,2)` ; forces nulles sans voisin ; souris jamais entrée dans le canvas : vitesse moyenne 3,9 px/image (le banc nage) ; orientation commune (norme de la moyenne des caps unitaires) 0,27 sans alignement ni cohésion, 0,70 six secondes après leur rétablissement ; souris sur le canvas : distance moyenne au pointeur 52 px ; 150 poissons : 62 images/s, 61 avec le debug ; clic sur un poisson isolé → sélectionné, clic hors des poissons → miette. Capture debug inspectée. Aucune erreur de console.

Prochaine étape : attendre la validation du propriétaire avant la tâche 13 (pursue, evade, digestion, faim, comparaison).

### Dernière opération : tâche 13 terminée

Le propriétaire a demandé de réaliser les tâches 13 à 16 à la suite (AGENTS.md). `aquarium.js` (coordinateur du scénario 7), `pursue` et `evade` corrigés dans `Vehicle`, `Shark` avec `pursue`, faim, `DIGESTION` et mode de comparaison, `Fish` avec `evade` et recherche de voisins unique, case **Comparer pursue / arrive**.

Vérification Chrome headless via Live Server : `evade` d’un requin en (150, 100), vitesse (−2, 0), horizon 15 → `(−4, 0)`, identique à `flee` du point (120, 100) ; `pursue` identique à `seek` de la position prédite ; facteur de chasse 1,4 (rassasié) à 2,4 (affamé) ; en 30 s, transitions RODE → CHASSE → DIGESTION → RODE / CHASSE, digestions de 3,00 à 3,02 s ; Comparer ajoute puis retire le requin `arrive` ; 150 poissons et 2 requins à 60 images/s, avec ou sans debug. Bug trouvé et corrigé : le cap du requin n’était mis à jour que dans `show()`. Mesures longues de la comparaison dans ARCHITECTURE.md. Captures inspectées. Aucune erreur de console.

Prochaine étape : tâche 14, écosystème proies / prédateurs.

### Dernière opération : tâche 14 terminée

Croissance et reproduction des poissons (`Aquarium.nourrir`, `Fish.rNormal`, `grandirNaturellement`), miettes automatiques, graphique proies / prédateurs (`SpeedGraph` avec titre et étiquette), case **2 requins**, curseurs **Population maximale** et **Miettes par seconde**.

Vérification Chrome headless via Live Server : ponte forcée → 2 petits de rayon 4, parent revenu à sa taille adulte ; à la population maximale, pas de ponte et parent à 12 px ; en 15 s, 13 miettes mangées, 2 naissances, 165 mesures dans le graphique ; case 2 requins → second requin `pursue` ; 150 poissons et 3 requins (2 requins + comparaison) : 60 images/s, avec ou sans debug. Simulation de 6 min hors affichage : voir la limite décrite dans ARCHITECTURE.md (pas d’oscillation de Lotka-Volterra sans population de requins variable). Capture inspectée. Aucune erreur de console.

Prochaine étape : tâche 15, rochers, algues et containment.

### Dernière opération : tâche 15 terminée

`obstacle.js`, `seaweed.js`, `Vehicle.avoid`, `showAvoidDebug`, `resterDansAquarium` et `boundaries` corrigée ; `Aquarium.creerDecor`, `proiesVisibles` et `estCache` ; poissons et requins sans `edges()`.

Vérification Chrome headless via Live Server : 3 `Obstacle` et 4 `Seaweed`, tous des `Vehicle` ; `boundaries` dans un coin avec `vel = (−2, −1)` → `(4,83 ; 3,83)` (les deux composantes corrigées), force nulle loin des bords ; `avoid` devant un rocher → `(−0,04 ; −0,59)`, rocher retenu, force nulle hors de trajectoire ; sur 40 s, 0 % de poissons dans un rocher et 0,6 % de relevés légèrement hors de l’aquarium ; poisson dans une touffe : caché, absent des proies visibles, non ciblé, puis ciblé dès sa sortie ; 150 poissons et 3 requins à 60 images/s, avec ou sans debug. Bug trouvé et corrigé pendant le test : le nom `this.menace` de `avoid` masquait la méthode `Fish.menace()`. Captures inspectées. Aucune erreur de console.

Prochaine étape : tâche 16, mode jeu.

### Dernière opération : tâche 16 terminée

`playerFish.js` (`PlayerFish extends Fish`), partie dans `Aquarium` (`demarrerPartie`, `joueurChassable`, `pointSur`, `joueurAttrape`, score, écran de fin, record dans `localStorage`), priorité du joueur dans `Shark`, case **Jouer**.

Vérification Chrome headless via Live Server : départ loin des requins (326 px) et invulnérable ; requins neutralisés, joueur sur la souris à 0 px près après 3 s ; clic en partie : aucune miette ajoutée ; miette touchée → 1 miette, score 13 ; requin à 150 px avec un autre poisson plus proche de lui : le joueur reste la proie ; capture → vie perdue, réapparition à 686 px du requin, invulnérable, aucune capture pendant l’invulnérabilité ; 0 vie → fin, score 13, nouveau record écrit dans `localStorage` ; R → nouvelle partie, 3 vies, record relu ; joueur immobile : 3 → 2 → 1 vies en 12 s ; décocher Jouer → simulation sans joueur ; 60 images/s en partie, avec ou sans debug. Passage complet sur les 8 scénarios, avec et sans debug, traînées et effet psychédélique : 58 à 64 images/s. Captures inspectées. Aucune erreur de console.

Remarque : les miettes tombant de la surface, le banc se nourrit souvent près du bord haut, sous le panneau quand il est ouvert ; le replier pour bien voir.

Tâches 0 à 16 terminées sur la branche `arrival`, commits locaux, sans push.
=======
# HANDOFF — Passation entre assistants IA

Ce fichier permet de transférer proprement le contexte du projet d'un assistant IA à un autre (Claude, Codex, Gemini, Copilot, etc.) sans perte d'information.

---

## 1. Checklist de prise en main pour le nouvel assistant

Avant toute modification de code :
1. Lire [ARCHITECTURE.md](./ARCHITECTURE.md) (règles strictes : 1 classe max par fichier, tout élément animé ou potentiellement mobile hérite de `Vehicle`, catalogue Craig Reynolds GDC 99).
2. Lire [P5JS_BEST_PRACTICES.md](./P5JS_BEST_PRACTICES.md) (optimisation `draw()`, `p5.Vector`, `push()`/`pop()`, `p5.disableFriendlyErrors`, profilage).
3. Vérifier l'état courant dans [README.md](./README.md) et la section **État actuel** ci-dessous.
4. **En fin de session / après une tâche significative** : mettre à jour [README.md](./README.md) (inventaire des sketches + journal des évolutions) et ajouter une entrée dans le journal de passation ci-dessous.

---

## 2. État actuel du projet

- **Dépôt** : `SteeringBehavioursM2IA2_Mrrakech_2026_2027/`
- **Stack** : JavaScript ES6 + p5.js (fichiers chargés via `<script>` dans `index.html`, sans bundler).
- **Sketches existants** :
  - `1-Seek/`
  - `2-PursueEvade/` et `2-PursueEvade_correction/`
  - `3-Arrival/` et `3-Arrival_correction/` (`Snake`, `SnakeWander` héritant de `Vehicle`)
  - `4-Wander/`
- **Documentation & automatisation** :
  - `ARCHITECTURE.md`, `P5JS_BEST_PRACTICES.md`, `README.md`, `HANDOFF.md`
  - `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`
  - `scripts/update-readme.sh` (synchronise la table des sketches dans `README.md`)

---

## 3. Journal de passation (à compléter à chaque session)

### Passation #1 — 2026-11-23
- **Assistant sortant** : Copilot
- **Travail effectué** :
  - Lecture et synthèse de l'article GDC 1999 de Craig Reynolds (*Steering Behaviors For Autonomous Characters*).
  - Récupération et synthèse des bonnes pratiques officielles p5.js dans `P5JS_BEST_PRACTICES.md`.
  - Rédaction de `ARCHITECTURE.md` formalisant : 1 classe max par fichier, tout élément graphique animé ou potentiellement mobile est un `Vehicle` (ou sous-classe), et catalogue des comportements standards.
  - Mise à jour de `README.md` avec sections auto-générées + script `scripts/update-readme.sh`.
  - Création des fichiers d'instructions IA : `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.github/copilot-instructions.md`.
- **Décisions prises** :
  - Conservation de l'architecture sans bundler (`<script>` dans `index.html`) cohérente avec les sketches existants du cours.
  - Convention de nommage : classes en `PascalCase`, fichiers en `camelCase` (`vehicle.js`, `animatedScore.js`, etc.).
- **Prochaines étapes suggérées** :
  - Implémenter les prochains sketches/applications (ex. : Obstacle Avoidance, Path Following, Flow Field, Flocking / Boids, ou un mini-jeu complet respectant `Vehicle` pour joueur, ennemis, missiles, obstacles et score animé).
- **Points d'attention** :
  - Certains sketches existants antérieurs à ces règles (ex. `2-PursueEvade/bouncingBall.js`) n'héritent pas encore forcément de `Vehicle` : ne les refactorer que si demandé, mais appliquer strictement `extends Vehicle` pour tout nouveau développement.

### Passation #2 — 2026-11-23
- **Assistant sortant** : Copilot
- **Travail effectué** :
  - Implémentation de la tâche 1 dans `1-Seek` : plusieurs vaisseaux, curseurs de paramètres, panneau repliable et mode debug.
  - Ajout de l'affichage conditionnel des vecteurs vitesse rouges.
- **Fichiers créés / modifiés** :
  - `1-Seek/sketch.js`
  - `1-Seek/vehicle.js`
  - `1-Seek/style.css`
  - `README.md`
- **Décisions prises** :
  - Le panneau utilise les contrôles DOM p5.js existants et reste superposé en haut du canvas.
  - Le raccourci `D` est ignoré lorsque le focus est dans un élément de formulaire.
- **Prochaines étapes** :
  - Implémenter la tâche 2 : dégradé radial arc-en-ciel suivant la souris.

---

### Modèle d'entrée pour les prochaines passations

```markdown
### Passation #N — YYYY-MM-DD
- **Assistant sortant** : (Claude / Codex / Gemini / Copilot / autre)
- **Travail effectué** :
  - ...
- **Fichiers créés / modifiés** :
  - ...
- **Décisions prises** :
  - ...
- **Prochaines étapes** :
  - ...
- **Points d'attention / bugs connus** :
  - ...
```

### Passation #3 — 2026-11-23
- **Assistant sortant** : Copilot
- **Travail effectué** :
  - Correction du raccourci clavier du mode debug dans `1-Seek`.
  - La touche `D` ou `d` inverse maintenant systématiquement l'état du debug et synchronise la checkbox.
- **Fichiers créés / modifiés** :
  - `1-Seek/sketch.js`
  - `HANDOFF.md`
- **Décisions prises** :
  - Le raccourci clavier reste actif même lorsqu'un contrôle du panneau a précédemment reçu le focus.
- **Préférence de workflow** :
  - Mettre à jour `HANDOFF.md` après chaque opération de développement.
- **Prochaines étapes** :
  - Implémenter la tâche 2 : dégradé radial arc-en-ciel suivant la souris.

### Passation #4 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la tâche 2 dans `1-Seek` conformément à `1-Seek/1-Specification.md` :
    - Dégradé radial arc-en-ciel animé centré sur `(mouseX, mouseY)`, rendu derrière la cible et les vaisseaux via `drawingContext.createRadialGradient` avec anneaux concentriques et fondu quadratique en périphérie.
    - Phase d'animation rebouclée modulo `360` (`gradientPhase`) pour éviter toute croissance indéfinie et animer le dégradé même lorsque la souris est immobile.
    - Ajout dans le panneau de contrôle d'une section **Dégradé radial** avec les 5 curseurs spécifiés : `Rayon du dégradé` (`50..1000`, init `350`), `Vitesse d'animation` (`0..2`, pas `0.01`, init `0.2`), `Opacité` (`0..255`, init `180`), `Nombre d'anneaux` (`10..200`, init `80`), `Décalage des couleurs` (`0..360`, init `0`).
    - Mise en cache des paramètres dans `gradientSettings` (aucune lecture DOM dans `draw()`), et ajout d'un défilement vertical borné sur `.controls__content`.
  - Vérification syntaxique (`node --check`) et mise à jour de `README.md` (`./scripts/update-readme.sh` + journal des évolutions).
- **Fichiers créés / modifiés** :
  - `1-Seek/sketch.js`
  - `1-Seek/style.css`
  - `README.md`
  - `HANDOFF.md`
- **Décisions prises** :
  - Utilisation de `drawingContext.createRadialGradient` avec 2 color stops par anneau (un seul appel `ctx.fill()` par frame) pour concilier rendu net des anneaux, absence de cumul d'alpha et fluidité avec 200 vaisseaux.
  - Conservation intégrale du raccourci `D`/`d` et du pipeline `Vehicle` (`applyBehaviors` → `applyForce` → `update`).
- **Prochaines étapes** :
  - Implémenter les nouvelles tâches ajoutées dans `1-Seek/1-Specification.md` :
    1. **Tâche 3** : cibles mobiles (`Target` héritant de `Vehicle`, vitesse aléatoire dans `[-7, 7]`, couleur claire, rayon `10..100`, rebond sur les bords, curseur `0..20`).
    2. **Tâche 4** : cercle de détection des vaisseaux (`150` px, curseur `20..200`, visible en debug), `seek` vers la cible la plus proche, réapparition aléatoire si distance `< 5` px.
    3. **Tâche 5** : cercle de détection des cibles (`100` px, réglable, visible en debug), fuite avec boost temporaire de `maxSpeed` et `maxForce` jusqu'à `300` px (paramètres réglables).
    4. **Tâche 6** : endurance des cibles (2 s de fuite / 1 s de régénération + barre visuelle), points de vie (5..10 affichés au centre, `-1` par contact, mort à 0) et compteur de cibles en haut à droite.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; vérification visuelle interactive à faire dans le navigateur (`1-Seek/index.html`).

### Passation #5 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajout des tâches 3 à 6 dans `1-Seek/1-Specification.md` et ajout des marqueurs de statut `[DONE]`, `[CURRENT]` et `[TODO]` sur chaque tâche.
  - Implémentation de la **tâche 3** dans `1-Seek` :
    - Refonte de `Target` (`1-Seek/target.js`, `extends Vehicle`) : rayon aléatoire `10..100`, position initiale contrainte dans le canvas, couleur aléatoire claire (`RGB` dans `150..255`), direction aléatoire et vitesse dans `[-7, 7]` (`maxSpeed = 7`), rebond sur les bords dans `edges()`, rendu isolé par `push()`/`pop()` dans `show()`.
    - Ajout dans `1-Seek/sketch.js` du tableau `targets`, du curseur `Nombre de cibles` (`0..20`, pas `1`, valeur initiale `5`), de `setTargetCount()` et du cycle `applyBehaviors()` → `update()` → `edges()` → `show()` pour chaque cible.
  - Passage de la tâche 3 à `[DONE]` dans `1-Seek/1-Specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `1-Seek/target.js`
  - `1-Seek/sketch.js`
  - `1-Seek/1-Specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Directive de workflow** :
  - Dans les spécifications (`1-Seek/1-Specification.md`), toujours maintenir les balises `[DONE]` (tâches terminées), `[CURRENT]` (tâche en cours) et `[TODO]` (tâches à faire) à la fin des titres de tâches.
- **Prochaines étapes** :
  - Implémenter la **tâche 4** (`[TODO]`) : cercle de détection autour des vaisseaux (`150` px par défaut, curseur `20..200`, visible en mode debug), `seek` vers la cible la plus proche dans le cercle, et réapparition aléatoire de la cible lorsque distance `< 5` px.
  - Puis **tâche 5** (`[TODO]`) et **tâche 6** (`[TODO]`).
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; vérification visuelle interactive à faire dans le navigateur (`1-Seek/index.html`).

### Passation #6 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Passage du nombre de cibles par défaut à `1` (dans `1-Seek/sketch.js` et `1-Seek/1-Specification.md`).
  - Implémentation de la **tâche 4** dans `1-Seek` :
    - Ajout de `detectionRadius = 150`, `findClosestTarget(targets)` (comparaison optimisée par distance au carré), `drawDetectionCircle()` (visible quand `Vehicle.debug === true`) et mise à jour de `applyBehaviors(target, targets)` dans `1-Seek/vehicle.js` pour faire `seek` sur la cible la plus proche dans le cercle de détection (sinon sur la souris).
    - Ajout de `respawn()` dans `1-Seek/target.js` pour replacer la cible aléatoirement dans les limites du canvas.
    - Ajout du curseur `Rayon de détection (vaisseaux)` (`20..200`, pas `1`, initial `150`) et de `checkVehicleTargetContact(vehicle)` (distance au carré `< 25`, soit `< 5` px) dans `1-Seek/sketch.js`.
  - Mise à jour des statuts `[DONE]` / `[TODO]` dans `1-Seek/1-Specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `1-Seek/vehicle.js`
  - `1-Seek/target.js`
  - `1-Seek/sketch.js`
  - `1-Seek/1-Specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Implémenter la **tâche 5** (`[TODO]`) : cercle de détection des cibles (`100` px, réglable et visible en debug), fuite temporaire (`flee`) avec boost de `maxSpeed` et `maxForce` jusqu'à `300` px de distance (valeurs réglables par curseurs).
  - Puis **tâche 6** (`[TODO]`) : endurance des cibles (2 s de fuite / 1 s de régénération + barre), points de vie (`5..10` affichés au centre, `-1` par contact, mort à `0`) et compteur de cibles en haut à droite.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; vérification visuelle interactive à faire dans le navigateur (`1-Seek/index.html`).

### Passation #7 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajout d'un menu déroulant **Scénario** dans le panneau de contrôle (`1-Seek/sketch.js`, `1-Seek/style.css`) :
    - `Scénario 1 : Suivre la souris` (`seek` vers la souris).
    - `Scénario 2 : Chasse aux cibles` (patrouille aléatoire `randomPatrol()` changeant de direction toutes les 4 s via steering, puis `seek` sur la cible la plus proche dans le cercle de détection).
    - `Scénario 3 : Fuite des cibles` (idem scénario 2 + fuite temporaire des cibles).
  - Implémentation de la **tâche 5** dans `1-Seek/target.js` et `1-Seek/sketch.js` :
    - Cercle de détection des cibles (`detectionRadius = 100`, curseur `20..300`, visible en mode debug avec cercle de sécurité affiché pendant la fuite).
    - Fuite temporaire (`flee` hérité de `Vehicle`) avec boost de `maxSpeed` (`fleeMaxSpeed = 12`) et `maxForce` (`fleeMaxForce = 0.8`) jusqu'à atteindre `safeDistance = 300` px du vaisseau le plus proche, avec 4 curseurs réglables dans la section **Fuite des cibles**.
  - Ajout de la détection avec boost **x3** (`maxSpeed` et `maxForce`) sur `Vehicle` lorsqu'une cible est détectée dans le cercle de détection (conservation de `baseMaxSpeed` / `baseMaxForce` synchronisées avec les curseurs).
  - Passage de la tâche 5 à `[DONE]` dans `1-Seek/1-Specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `1-Seek/vehicle.js`
  - `1-Seek/target.js`
  - `1-Seek/sketch.js`
  - `1-Seek/style.css`
  - `1-Seek/1-Specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Implémenter la **tâche 6** (`[TODO]`) : endurance des cibles (2 s de fuite max, puis régénération en 1 s + barre d'endurance visible), points de vie initiaux (`5..10`, affichés au centre en couleur contrastée, `-1` par contact, mort à `0`) et compteur du nombre de cibles en haut à droite de l'écran.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; vérification visuelle interactive à faire dans le navigateur (`1-Seek/index.html`).

### Passation #8 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la **tâche 6** dans `1-Seek/target.js` et `1-Seek/sketch.js` :
    - **Endurance** sur `Target` : fuite limitée à 2 s (`staminaDrainDurationMs = 2000`), blocage en régénération complète pendant 1 s (`staminaRegenDurationMs = 1000`, `isRegeneratingStamina`), mise à jour basée sur `deltaTime`, et affichage de la barre d'endurance au-dessus de chaque cible (`drawStaminaBar()`, vert en état normal/fuite, orange en régénération forcée).
    - **Points de vie et mort** : PV initiaux aléatoires entre `5` et `10` (`Math.floor(random(5, 11))`), affichés au centre du cercle en couleur sombre contrastée (`drawHealth()`), perte de `1` PV par contact via `takeDamage(1)` (réapparition aléatoire si `hp > 0`, suppression du tableau `targets` à `hp === 0`).
    - **Compteur HUD** : `drawTargetCounter()` affiche le nombre de cibles restantes en haut à droite de l'écran.
  - Passage de la tâche 6 à `[DONE]` dans `1-Seek/1-Specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `1-Seek/target.js`
  - `1-Seek/sketch.js`
  - `1-Seek/1-Specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches spécifiées dans `1-Seek/1-Specification.md` (Tâches 1 à 6) sont `[DONE]`. En attente de nouvelles tâches pour `1-Seek` ou passage au prochain sketch.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; vérification visuelle interactive à faire dans le navigateur (`1-Seek/index.html`).

### Passation #9 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Création de la classe `TargetFragment` (`1-Seek/targetFragment.js`, `extends Vehicle`, 1 classe/fichier) pour animer l'éclatement d'une cible en **8 parts de camembert** (`arc(..., PIE)`) sur **0,3 s** (`300` ms) via steering (`seek` vers un point radial extérieur + rotation et fondu d'opacité).
  - Chargement de `targetFragment.js` dans `1-Seek/index.html` et intégration dans `1-Seek/sketch.js` (`shatterTarget`, `updateAndDrawTargetFragments`).
  - Dans le **Scénario 3**, lorsqu'un vaisseau touche une cible (`distance < target.r + vehicle.r`), elle éclate immédiatement en 8 morceaux et meurt définitivement sans réapparaître (et dans le scénario 2, elle éclate également lorsqu'elle atteint `0` PV).
  - Remplacement du seuil de contact fixe (`< 5` px) par la somme des rayons (`movingTarget.r + vehicle.r`, comparée au carré) dans `checkVehicleTargetContact()`.
  - Restauration exacte de la vitesse initiale (`initialSpeed`) et de l'accélération initiale (`baseMaxForce`, `acc.set(0, 0)`) d'une cible à la fin d'une fuite dans `Target.stopFleeing()`.
  - Ajout des vagues progressives (`targetWave`) : lorsque toutes les cibles sont éliminées (`targets.length === 0` et curseur `> 0`), recréation du nombre indiqué par le curseur avec `speedMultiplier = 1 + (wave - 1) * 0.15` et `forceMultiplier = 1 + (wave - 1) * 0.1`, avec affichage de la vague dans le compteur HUD en haut à droite.
  - Vérification syntaxique (`node --check`) et mise à jour de `1-Seek/1-Specification.md`, `README.md` (`./scripts/update-readme.sh` + changelog) et `HANDOFF.md`.
- **Fichiers créés / modifiés** :
  - `1-Seek/targetFragment.js` (nouveau)
  - `1-Seek/index.html`
  - `1-Seek/sketch.js`
  - `1-Seek/1-Specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `1-Seek/1-Specification.md` sont `[DONE]`. En attente de nouvelles évolutions ou du prochain sketch.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; vérification visuelle interactive à faire dans le navigateur (`1-Seek/index.html`).

### Passation #10 — 2026-11-23
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la **tâche 7** (`1-Seek/soundEngine.js`, `1-Seek/index.html`, `1-Seek/sketch.js`, `1-Seek/style.css`) :
    - Création de `SoundEngine` (API native Web Audio, 1 classe/fichier, sans fichier audio externe) avec déverrouillage automatique sur interaction utilisateur (`mousePressed` / `keyPressed` / bouton audio).
    - **Effet de mort / explosion spatialisé G/D** (`playTargetDeath`) via `StereoPannerNode` (`pan` calculé depuis `x / width`), combinant un bruit blanc filtré (explosion/éclatement) et un oscillateur `sawtooth` en chute rapide (agonie adaptée au rayon de la cible).
    - **Musique contextuelle adaptative** (`updateMusic` / `playMusicStep` / `playWaveStart`) : boucle synthwave / arcade en Ré mineur (kick, basse `sawtooth` filtrée bien audible sur haut-parleurs d'ordinateur, arpège stéréo et hi-hat en poursuite) passant par un `DynamicsCompressorNode`. Le tempo (96 → 168 BPM), la brillance du filtre et la densité rythmique évoluent dynamiquement selon le nombre de cibles restantes, les poursuites/fuites actives et le numéro de vague (+ arpège de nouvelle vague).
    - Ajout dans le panneau de la section **Audio (Web Audio)** avec le bouton **Musique / Sons ON/OFF** et le curseur **Volume** (`0..100`, défaut `60`).
    - Mise en cache de `desiredTargetCount` pour éviter toute lecture DOM dans `draw()`.
  - Passage de la tâche 7 à `[DONE]` dans `1-Seek/1-Specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md` (`./scripts/update-readme.sh` + changelog).
- **Fichiers créés / modifiés** :
  - `1-Seek/soundEngine.js` (nouveau)
  - `1-Seek/index.html`
  - `1-Seek/sketch.js`
  - `1-Seek/style.css`
  - `1-Seek/1-Specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches spécifiées dans `1-Seek/1-Specification.md` (Tâches 1 à 7) sont `[DONE]`. En attente de nouvelles tâches pour `1-Seek` ou passage au prochain sketch.
- **Points d'attention / bugs connus** :
  - L'audio Web Audio démarre dès la première interaction (clic ou touche) conformément à la politique autoplay des navigateurs.

### Passation #11 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Rédaction de la spécification complète `2-PursueEvade/2-specification.md` (Tâches 1 à 4 avec balises `[DONE]` / `[CURRENT]` / `[TODO]`).
  - Implémentation de la **tâche 1** dans `2-PursueEvade/` (1 classe max par fichier, héritage strict de `Vehicle`) :
    - `2-PursueEvade/plane.js` (`class Plane extends Vehicle`) : vol autonome par steering `wander()`, dessin d'avion encapsulé dans `push()`/`pop()`.
    - `2-PursueEvade/attackerPlane.js` (`class AttackerPlane extends Plane`) : radar de détection (`detectionRadius = 300`), délai de délock (`unlockDelayMs = 5000`), `updateLock()`, `applyBehaviors()` faisant `seek` sur la cible tant qu'elle est lockée (sinon `wander()`), cercle de détection et compte à rebours de délock visibles en mode debug.
    - `2-PursueEvade/targetPlane.js` (`class TargetPlane extends Plane`) : vert par défaut, rouge + réticule quand locké.
    - `2-PursueEvade/vehicle.js` : ajout de `static debug = false` et encapsulation `push()`/`pop()` dans `show()`.
    - `2-PursueEvade/sketch.js`, `style.css`, `index.html` : panneau UI semi-transparent et repliable en **haut à droite**, curseurs `Rayon de détection` (`50..600`, défaut `300`) et `Temps de délock (s)` (`0.5..15`, défaut `5`), checkbox `Debug` synchronisée avec la touche `d`/`D`.
  - Vérification syntaxique (`node --check`) et mise à jour de `README.md` (`./scripts/update-readme.sh` + changelog).
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/2-specification.md` (nouveau)
  - `2-PursueEvade/plane.js` (nouveau)
  - `2-PursueEvade/attackerPlane.js` (nouveau)
  - `2-PursueEvade/targetPlane.js` (nouveau)
  - `2-PursueEvade/vehicle.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/style.css`
  - `2-PursueEvade/index.html`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Attendre validation/test de la **tâche 1** de `2-PursueEvade`, puis implémenter :
    - **Tâche 2** (`[TODO]`) : tir de `Missile` (`extends Vehicle`) 1 s après le lock avec `pursuePerfect`, point d'interception visible, vitesse 2× réglable par curseur, disparition et explosion à l'impact.
    - **Tâche 3** (`[TODO]`) : plusieurs avions attaquants et cibles réglables par curseurs (`1` et `1` par défaut).
    - **Tâche 4** (`[TODO]`) : clignotement vert/rouge après 1 s de lock et `evadePerfect` dans `Vehicle`.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #12 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajustements **tâche 1** dans `2-PursueEvade` :
    - Rayon de détection par défaut passé à **`400` px** (`AttackerPlane`, `sketch.js`, `2-specification.md`).
    - Arrêt immédiat du comportement `seek` dès que la cible sort du cercle de détection (`targetInRange === false`), tout en conservant le compte à rebours de délock de 5 s.
  - Implémentation de la **tâche 2** dans `2-PursueEvade` :
    - Sécurisation de `pursuePerfect()` (et `computePerfectInterceptionPoint()`) dans `2-PursueEvade/vehicle.js` contre les `NaN` (trajectoires colinéaires ou cible plus rapide) + visualisation du point d'interception (réticule + ligne).
    - Création de `Missile` (`2-PursueEvade/missile.js`, `extends Vehicle`) : tirés par salve de **2** (ailes droite et gauche à **±90°**), avancent perpendiculairement pendant **`0,3` s** avant de basculer sur `pursuePerfect` (trait vert vers le point d'interception visible uniquement en mode debug avec faible opacité), vitesse par défaut **`1,5×`** celle des avions et accélération max (`maxForce = 0.45`) toutes deux réglables par curseurs.
    - Création de `ExplosionParticle` (`2-PursueEvade/explosionParticle.js`, `extends Vehicle`) : animation d'explosion à l'impact (32 particules en steering radial) lors de la destruction simultanée de l'avion cible et du missile ; chaque cible détruite donne immédiatement naissance à **2 nouvelles cibles**.
    - Ajout dans `2-PursueEvade/sketch.js` du curseur `Vitesse missile (× avion)`, du bouton `Relancer la simulation`, du HUD de manche et du redémarrage automatique avec `+1` cible à chaque manche (`1`, `2`, `3`, …) lorsque toutes les cibles sont détruites.
  - Passage de la tâche 2 à `[DONE]` dans `2-PursueEvade/2-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/missile.js` (nouveau)
  - `2-PursueEvade/explosionParticle.js` (nouveau)
  - `2-PursueEvade/vehicle.js`
  - `2-PursueEvade/attackerPlane.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/index.html`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - **Tâche 3** (`[TODO]`) : gérer plusieurs avions attaquants et plusieurs avions cibles réglables par curseurs (`1` attaquant et `1` cible par défaut).
  - **Tâche 4** (`[TODO]`) : ajouter `evadePerfect` dans `Vehicle`, clignotement vert/rouge des cibles 1 s après lock et bascule vers `evadePerfect`.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #13 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Remplacement de la multiplication par 2 des cibles par une réapparition **1 pour 1** à la mort d'une cible dans `2-PursueEvade/sketch.js`.
  - Implémentation de la **tâche 3** dans `2-PursueEvade/` :
    - Gestion de plusieurs `AttackerPlane` (`attackers`) et plusieurs `TargetPlane` (`targetPlanes`), synchronisés sans réinitialisation via deux nouveaux curseurs : `Nombre d'attaquants` (`1..15`, défaut `1`) et `Nombre de cibles` (`1..20`, défaut `1`).
    - Coordination multi-verrous sur `TargetPlane` (`lockedByAttackers = new Set()`) afin qu'une cible lockée par plusieurs attaquants reste verrouillée tant qu'au moins un attaquant la cible.
    - Mise à jour du HUD (`Attaquants : N · Cibles : M`).
  - Passage de la tâche 3 à `[DONE]` dans `2-PursueEvade/2-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/targetPlane.js`
  - `2-PursueEvade/attackerPlane.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - **Tâche 4** (`[TODO]`) : ajouter `evadePerfect(vehicle)` dans `2-PursueEvade/vehicle.js` (force opposée à `pursuePerfect`), suivi du temps de lock dans `TargetPlane`, clignotement vert/rouge au bout de `1` s de lock et bascule vers `evadePerfect`.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #14 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajout de la **durée de vie maximale des missiles** (`5` s par défaut, curseur `Durée de vie missile (s)` de `1` à `15` s) dans `2-PursueEvade/missile.js` (`ageMs`, `maxLifeMs`, `isExpired()`) et `2-PursueEvade/sketch.js` (auto-destruction avec petite explosion à expiration).
  - Implémentation de la **tâche 4** dans `2-PursueEvade/` :
    - Ajout de `evadePerfect(vehicle, showInterception = false)` dans `2-PursueEvade/vehicle.js` (force opposée à `pursuePerfect`, réutilisable par toutes les sous-classes de `Vehicle`).
    - Mise à jour de `2-PursueEvade/targetPlane.js` : suivi du temps de lock (`lockElapsedMs`), bascule en évasion (`isEvading = true`) au bout de `1` s de lock avec **clignotement vert/rouge** dans `show()` et exécution de `evadePerfect()` vis-à-vis de l'attaquant verrouilleur le plus proche dans `applyBehaviors()`.
    - Correction dans `2-PursueEvade/attackerPlane.js` : remplacement du tir unique par lock (`missileFiredForLock`) par un compte à rebours périodique (`fireCountdownMs` : premier tir à `1` s, puis rechargement toutes les `2` s tant que la cible reste lockée, y compris pendant son évasion).
  - Passage de la tâche 4 à `[DONE]` dans `2-PursueEvade/2-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/vehicle.js`
  - `2-PursueEvade/missile.js`
  - `2-PursueEvade/targetPlane.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `2-PursueEvade/2-specification.md` (Tâches 1 à 4) sont `[DONE]`. En attente de retours de test, de nouvelles tâches ou du passage au dossier suivant (`3-Arrival/`).
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #15 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajout et implémentation de la **tâche 5** dans `2-PursueEvade/` (détection des missiles et fuite boostée avec endurance sur `TargetPlane`, reprise du modèle de `1-Seek`) :
    - `2-PursueEvade/targetPlane.js` : cercle de détection des missiles (`missileDetectionRadius = 150`, visible en mode debug), distance de sécurité (`missileSafeDistance = 300`), fuite prioritaire `flee(closestMissile)` avec boost temporaire (`fleeMaxSpeed = 9`, `fleeMaxForce = 0.7`), endurance (`2` s de fuite max / `1` s de régénération complète) avec barre visuelle (`drawStaminaBar()`), et retour propre aux paramètres initiaux (`stopFleeingMissile()`).
    - `2-PursueEvade/sketch.js` & `style.css` : passage de `missiles` à `plane.applyBehaviors(missiles)`, ajout de la section **Fuite des cibles (missiles)** avec 4 curseurs réglables (`Rayon détection missiles`, `Distance sécurité missiles`, `Vitesse max fuite cible`, `Accél. max fuite cible`), synchronisation lors des respawns.
  - Passage de la tâche 5 à `[DONE]` dans `2-PursueEvade/2-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/targetPlane.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/style.css`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `2-PursueEvade/2-specification.md` (Tâches 1 à 5) sont `[DONE]`. En attente de nouvelles tâches, d'un commit/push ou du passage au dossier suivant.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #16 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Création de `SmokePuff` (`2-PursueEvade/smokePuff.js`, `extends Vehicle`, 1 classe/fichier) : animation de dissipation en nuage de fumée gris-bleuté (expansion + fondu) lorsqu'un missile expire de lui-même (ou perd sa cible), distincte de l'explosion de feu (`ExplosionParticle`) déclenchée lors d'un impact sur une cible.
  - Ajout de la propriété `owner` sur `Missile` et du paramètre réglable **Missiles max / attaquant** (`1..10`, défaut `2`) dans `2-PursueEvade/sketch.js` et `2-PursueEvade/attackerPlane.js` (`canFire`) : chaque attaquant respecte strictement son quota de missiles vivants simultanés.
  - Vérification syntaxique (`node --check`) et mise à jour de `2-PursueEvade/2-specification.md`, `README.md` (`./scripts/update-readme.sh` + changelog) et `HANDOFF.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/smokePuff.js` (nouveau)
  - `2-PursueEvade/index.html`
  - `2-PursueEvade/missile.js`
  - `2-PursueEvade/attackerPlane.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `2-PursueEvade/2-specification.md` (Tâches 1 à 5) sont `[DONE]`. En attente de nouvelles tâches, d'un commit/push ou du passage au dossier suivant.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #17 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajout et implémentation de la **tâche 6** dans `2-PursueEvade/` :
    - Création de `BattlePlane` (`2-PursueEvade/battlePlane.js`, `extends Plane`, 1 classe/fichier) : avion polyvalent combinant détection/lock/tir d'attaquant (`candidate !== this`) et survie de cible (fuite boostée des missiles ennemis `missile.owner !== this` avec barre d'endurance, clignotement et `evadePerfect` 1 s après un lock).
    - Ajout d'un menu déroulant **Scénario** dans `2-PursueEvade/sketch.js` et `style.css` : `Scénario 1 : Attaquants vs Cibles` et `Scénario 2 : Battle Royale` (avec curseur `Avions (Battle Royale)` de `2..20`, défaut `8`).
    - En **Battle Royale**, les avions détruits ne sont pas régénérés ; le dernier survivant est couronné **vainqueur** (halo doré pulsant + bandeau de victoire).
  - Passage de la tâche 6 à `[DONE]` dans `2-PursueEvade/2-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/battlePlane.js` (nouveau)
  - `2-PursueEvade/index.html`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/style.css`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `2-PursueEvade/2-specification.md` (Tâches 1 à 6) sont `[DONE]`. En attente de retours de test, d'un commit/push ou du passage au dossier suivant.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #18 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Ajout et implémentation de la **tâche 7** dans `2-PursueEvade/` (contre-mesures Flares pour le Scénario 1) :
    - Création de `Flare` (`2-PursueEvade/flare.js`, `extends Vehicle`, 1 classe/fichier) : petits cercles jaunes lumineux qui flottent très doucement par steering, durée de vie `3` s (`3000` ms).
    - Mise à jour de `2-PursueEvade/targetPlane.js` : stock initial de `100` flares (`flareCount`), largage par groupes de `10` (`tryReleaseFlares`) dès qu'un missile entre dans `missileDetectionRadius`, virage brutal perpendiculaire + accélération pendant `0,5` s (`breakTimerMs = 500`), label `Flares: N` affiché sous l'avion.
    - Mise à jour de `2-PursueEvade/missile.js` et `2-PursueEvade/sketch.js` : `Missile.selectTarget(flares)` bascule sur le flare le plus proche appartenant à `initialTarget` s'il est plus proche que l'avion ; au contact d'un flare, le missile et le flare sont détruits (petite explosion) et l'avion survit.
  - Passage de la tâche 7 à `[DONE]` dans `2-PursueEvade/2-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `2-PursueEvade/flare.js` (nouveau)
  - `2-PursueEvade/index.html`
  - `2-PursueEvade/missile.js`
  - `2-PursueEvade/targetPlane.js`
  - `2-PursueEvade/sketch.js`
  - `2-PursueEvade/2-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `2-PursueEvade/2-specification.md` (Tâches 1 à 7) sont `[DONE]`. En attente de retours de test, d'un commit/push ou du passage au dossier suivant.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`2-PursueEvade/index.html`).

### Passation #19 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Rédaction de `3-Arrival/3-specification.md` (Tâches 1 à 3 avec balises `[DONE]` / `[TODO]`).
  - Implémentation de la **tâche 1** dans `3-Arrival/` (1 classe max par fichier, toutes sous-classes de `Vehicle`) :
    - `3-Arrival/snakeHead.js` (`class SnakeHead extends Vehicle`) : suit la souris avec `arrive(target, 0)`, mémorise `heading`.
    - `3-Arrival/snakeRing.js` (`class SnakeRing extends Vehicle`) : suit un point calculé derrière le maillon précédent (`getFollowPointBehind`) avec `arrive(followPoint, 0)` et paramètres `maxSpeed` / `maxForce` indépendants pour l'effet élastique.
    - `3-Arrival/snake.js` (`class Snake extends Vehicle`) : orchestre la tête et les anneaux (`30` par défaut), rayon dégressif de la tête à la queue, lignes de liaison semi-transparentes (`drawConnectorLines()`).
    - `3-Arrival/vehicle.js` : suppression de la classe `Target` inutilisée en fin de fichier afin de respecter strictement la règle « 1 classe max par fichier ».
    - `3-Arrival/sketch.js`, `style.css`, `index.html` : panneau UI repliable en haut à droite avec curseurs `Nombre d'anneaux` (`1..100`, défaut `30`), `Vitesse max tête`, `Accélération max tête`, `Vitesse max anneaux`, `Accélération max anneaux`, et mode `Debug` synchronisé avec `d`/`D`.
  - Correction de la fluidité et de l'arrêt du serpent dans `3-Arrival` : remplacement de la projection sur `heading` par `arrive(leader.pos, gapDistance)` (aligné sur `3-Arrival_correction`), mise à jour séquentielle maillon par maillon dans `Snake.applyBehaviors()`, seuil de vitesse pour `heading` (`magSq() > 0.25`) et zone morte à l'arrêt pour supprimer les micro-mouvements.
  - Ajout dans `3-Arrival/snake.js` d'une enveloppe de corps semi-transparente au contour lisse (`buildSmoothBodyContour` + `traceSmoothClosedPath` en `quadraticCurveTo`) et d'une texture procédurale d'écailles pré-calculée dans `createScalesPattern()` (`createGraphics()`).
  - Passage de la tâche 1 à `[DONE]` dans `3-Arrival/3-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `3-Arrival/3-specification.md` (nouveau)
  - `3-Arrival/snakeHead.js` (nouveau)
  - `3-Arrival/snakeRing.js` (nouveau)
  - `3-Arrival/snake.js` (nouveau)
  - `3-Arrival/vehicle.js`
  - `3-Arrival/sketch.js`
  - `3-Arrival/style.css`
  - `3-Arrival/index.html`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Attendre le test de la **tâche 1** de `3-Arrival`, puis spécifier/implémenter les tâches suivantes (`Tâche 2` : enrichissement visuel / cibles alimentaires, `Tâche 3` : multi-serpents & mode autonome).
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`3-Arrival/index.html`).

### Passation #20 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la **tâche 2** dans `3-Arrival/` (`TexteAnime` & `TextFragment`, 1 classe/fichier, `extends Vehicle`) :
    - `3-Arrival/vehicle.js` : implémentation de `flee(target)` (`seek(target).mult(-1)`).
    - `3-Arrival/textFragment.js` (`class TextFragment extends Vehicle`) : petits véhicules circulaires appliquant `flee` si la souris, la tête ou un anneau du serpent se trouve à moins de `40` px par défaut (réglable par curseur `10..200`, comparaison par distance au carré), sinon `arrive(target, 0)` avec zone morte à l'arrêt.
    - `3-Arrival/texteAnime.js` (`class TexteAnime extends Vehicle`) : centrage via `textBounds()` + `textToPoints()`, texte par défaut `"Marrakech EMSI"`, réutilisation fluide des fragments existants lors d'un changement de texte ou de police.
    - Copie de 3 polices locales dans `3-Arrival/assets/` (`ArialBold.ttf`, `CourierNewBold.ttf`, `Chalkduster.ttf`) en plus de `inconsolata.otf`.
    - Ajout dans `3-Arrival/sketch.js` & `style.css` d'un champ texte **Texte** et d'un menu déroulant **Police**, avec protection du raccourci `D` lors de la saisie dans un champ de formulaire.
  - Passage de la tâche 2 à `[DONE]` dans `3-Arrival/3-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `3-Arrival/textFragment.js` (nouveau)
  - `3-Arrival/texteAnime.js` (nouveau)
  - `3-Arrival/assets/ArialBold.ttf`, `CourierNewBold.ttf`, `Chalkduster.ttf` (nouveaux)
  - `3-Arrival/index.html`
  - `3-Arrival/style.css`
  - `3-Arrival/sketch.js`
  - `3-Arrival/3-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Attendre le test de `TexteAnime` / `Snake` dans `3-Arrival/index.html`, puis passer à la **tâche 3** (`[TODO]`) ou à de nouvelles consignes.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`3-Arrival/index.html`).

### Passation #21 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la **tâche 3** dans `3-Arrival/` (shaders GLSL via tampons `WEBGL` hors écran `createGraphics(..., WEBGL)`) :
    - `3-Arrival/snakeShaderTexture.js` (`class SnakeShaderTexture extends Vehicle`) : 4 shaders animés sélectionnables pour la texture du corps du serpent (`Écailles animées`, `Plasma néon`, `Ondes cyber`, `Lave / Magma`), chacun avec ses propres paramètres décrits dans `PRESETS` pour générer dynamiquement les curseurs correspondants dans la UI (`rebuildShaderParamsUI`).
    - `3-Arrival/gridShaderLayer.js` (`class GridShaderLayer extends Vehicle`) : grille semi-transparente en fond d'écran rendue par shader GLSL à demi-résolution (`0.5×`) qui se déforme au passage de la tête et des anneaux du serpent (`u_points[32]`), avec curseurs dédiés (`Espacement grille`, `Rayon déformation`, `Force déformation`, `Opacité grille`, `Épaisseur grille`).
    - Intégration dans `3-Arrival/snake.js`, `3-Arrival/sketch.js`, `3-Arrival/style.css` et `3-Arrival/index.html`.
    - Ajout des réglages contrastés par défaut et des contrôles associés : `Couleur du texte` (`#fbbf24`), `Taille des points` (`1.5..8`, défaut `3.2`), `Couleur du fond` (`#070b18`) et `Couleur des mailles` (`#3b82f6`).
  - Passage de la tâche 3 à `[DONE]` dans `3-Arrival/3-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `3-Arrival/snakeShaderTexture.js` (nouveau)
  - `3-Arrival/gridShaderLayer.js` (nouveau)
  - `3-Arrival/snake.js`
  - `3-Arrival/sketch.js`
  - `3-Arrival/style.css`
  - `3-Arrival/index.html`
  - `3-Arrival/3-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `3-Arrival/3-specification.md` (Tâches 1 à 3) sont `[DONE]`. En attente de retours de test, d'un commit/push ou du passage au dossier suivant (`4-Wander/`).
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`3-Arrival/index.html`).

### Passation #22 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la **tâche 4** dans `3-Arrival/` :
    - `3-Arrival/snakeHead.js` : yeux orientés dont les pupilles suivent en permanence la position de la souris (`drawEyes()`) et langue fourchue animée qui sort et oscille périodiquement (`drawForkedTongue()`).
    - `3-Arrival/food.js` (`class Food extends Vehicle`, 1 classe/fichier) : objets comestibles qui apparaissent aléatoirement, flottent doucement via steering avec rebond sur les bords et s'allument d'un halo pulsant.
    - `3-Arrival/snake.js` : ajout de `grow(amount = 1)` pour allonger le serpent lorsqu'il mange un `Food`.
    - `3-Arrival/sketch.js` & `index.html` : système de niveaux chronométrés (`startLevel`, `getLevelConfig`, `checkFoodCollisions`, `drawLevelHud`, `drawGameOverBanner`), affichant `"Niveau N"` au centre via `TexteAnime`, changeant la couleur de la grille à chaque niveau (`LEVEL_GRID_COLORS`) et augmentant l'objectif / réduisant le temps imparti.
  - Passage de la tâche 4 à `[DONE]` dans `3-Arrival/3-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `3-Arrival/food.js` (nouveau)
  - `3-Arrival/snakeHead.js`
  - `3-Arrival/snake.js`
  - `3-Arrival/sketch.js`
  - `3-Arrival/index.html`
  - `3-Arrival/3-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `3-Arrival/3-specification.md` (Tâches 1 à 4) sont `[DONE]`. En attente de retours de test, d'un commit/push ou du passage au dossier suivant (`4-Wander/`).
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`3-Arrival/index.html`).

### Passation #23 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation de la **tâche 5** dans `3-Arrival/` (1 classe/fichier, toutes `extends Vehicle`) :
    - `3-Arrival/gridShaderLayer.js` & `sketch.js` : opacité de la grille passée à **`100%` (`1.0`)** par défaut.
    - `3-Arrival/cockroachLeader.js` (`class CockroachLeader extends Vehicle`) : patrouille autonome (`wander()`), orientation de la formation basée uniquement sur le vecteur de déplacement entre deux frames (`moveDirectionAngle`, jamais `heading` seul), zone d'exclusion frontale (`frontZoneDistance = 85`, `frontZoneRadius = 75`, visible en mode debug), arrêt périodique toutes les `5..10` s pour donner l'ordre de tir.
    - `3-Arrival/cockroachSoldier.js` (`class CockroachSoldier extends Vehicle`) : formation **4×4** derrière le leader (`arrive` sur son slot), arrêt complet quand le leader s'arrête (`leader.isHalted`), fuite prioritaire (`flee`) s'il se trouve dans la zone d'exclusion devant le leader (*Leader Following*).
    - `3-Arrival/gridShaderLayer.js` : déformation de la grille également par les cafards (`cockroachLeader`, `cockroachSoldiers`) et leurs missiles (`cockroachMissiles`), portée à 64 points max.
    - `3-Arrival/texteAnime.js` & `sketch.js` : affichage de `"Niveau N"` pendant 2 s puis mutation vers `longueur / objectif` avec naissance des nouveaux points depuis les fragments existants (aucun point venant des bords de l'écran).
    - `3-Arrival/cockroachMissile.js` (`class CockroachMissile extends Vehicle`) & `3-Arrival/ringHitEffect.js` (`class RingHitEffect extends Vehicle`) : missiles en `seek` vers les anneaux du serpent (durée de vie max `1,5` s) ; perte de l'anneau + mini animation à l'impact sur un anneau, mort du serpent si un missile touche la tête.
    - `3-Arrival/snake.js` (`removeRingAt()`) & `3-Arrival/sketch.js` : rééquilibrage (`Food` = `+3` anneaux, cafards = `+1` anneau), promotion d'un soldat en leader si le leader est mangé, réapparition des cafards mangés après `5` s à une position aléatoire (`arrive` vers leur slot 4×4), fuite (`flee`) des cafards à l'approche du serpent (`60` px par défaut, réglable par curseur, à vitesse inchangée) et objectif des niveaux basé sur la **longueur du serpent** (`goalLength`).
  - Passage de la tâche 5 à `[DONE]` dans `3-Arrival/3-specification.md`, vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `3-Arrival/cockroachLeader.js` (nouveau)
  - `3-Arrival/cockroachSoldier.js` (nouveau)
  - `3-Arrival/cockroachMissile.js` (nouveau)
  - `3-Arrival/ringHitEffect.js` (nouveau)
  - `3-Arrival/gridShaderLayer.js`
  - `3-Arrival/snake.js`
  - `3-Arrival/sketch.js`
  - `3-Arrival/index.html`
  - `3-Arrival/3-specification.md`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Toutes les tâches de `3-Arrival/3-specification.md` (Tâches 1 à 5) sont `[DONE]`. En attente de retours de test, d'un commit/push ou du passage au dossier suivant (`4-Wander/`).
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`3-Arrival/index.html`).

### Passation #24 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Implémentation canonique du comportement **Wander** (Craig Reynolds, GDC 1999) dans `4-Wander/` :
    - `4-Wander/vehicle.js` : `wander()` projette le cercle de rayon `wanderRadius` à `distanceCercle` devant le vaisseau, calcule le point sur la circonférence avec perturbation `displaceRange` sur `wanderTheta`, et retourne directement le vecteur `pointSurLeCercle - pos` borné par `maxForce` (appliqué par `applyBehaviors()` → `applyForce()` → `update()`).
    - Mode debug complet (`drawWanderDebug()`, `Vehicle.debug === true`) : ligne pointillée de distance, cercle de wander blanc, centre rouge, rayon interne, point cible vert, vecteur direction jaune, vecteur vitesse cyan et flèche de force de steering orange.
    - `4-Wander/sketch.js` & `style.css` : panneau UI repliable en haut à droite avec curseurs `Nombre de vaisseaux` (`1..100`), `Vitesse Max`, `Force Max`, `Rayon Wander`, `Distance Wander`, `Amplitude angle`, `Longueur traînée` et checkbox `Mode Debug (touche D)` synchronisée avec `d`/`D`.
    - Rédaction de `4-Wander/4-specification.md`.
  - Vérification syntaxique (`node --check`) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `4-Wander/4-specification.md` (nouveau)
  - `4-Wander/vehicle.js`
  - `4-Wander/sketch.js`
  - `4-Wander/style.css`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - Tester `4-Wander/index.html` (notamment en mode debug avec la touche `D`), ou ajouter de nouvelles tâches dans `4-Wander/`.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; prêt pour test utilisateur dans le navigateur (`4-Wander/index.html`).

### Passation #25 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Mise à jour de `5-3-PathFollowingComplex/` :
    - `5-3-PathFollowingComplex/index.html`, `sketch.js` : ajout des écouteurs `input` + `change` sur tous les curseurs UI (dont `circuit-width` pour la largeur du circuit) et protection de `mouseDragged()` pour ne pas créer de véhicules lors du glissement sur `#controls`.
    - `5-3-PathFollowingComplex/vehicle.js` (`separate()`), `snakePathFollowing.js` (`setSeparationDistance()`), `index.html` & `sketch.js` : ajout du curseur **Espacement entre entités** (`#entity-spacing`, `10..120` px, défaut `24` px) réglant dynamiquement `separationDistance` pour tous les véhicules et serpents (existants et nouveaux).
  - Vérification syntaxique (`node --check`), exécution des 6 tests unitaires (`node --test 5-3-PathFollowingComplex/tests/*.test.mjs`, 6/6 passés) et mise à jour de `README.md`.
- **Fichiers créés / modifiés** :
  - `5-3-PathFollowingComplex/index.html`
  - `5-3-PathFollowingComplex/vehicle.js`
  - `5-3-PathFollowingComplex/snakePathFollowing.js`
  - `5-3-PathFollowingComplex/sketch.js`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - En attente de retours de test sur `5-3-PathFollowingComplex/index.html` ou de nouvelles tâches.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; 6/6 tests unitaires passent.

### Passation #26 — 2026-11-24
- **Assistant sortant** : Gemini
- **Travail effectué** :
  - Portage du comportement `wander()` de `4-Wander` dans `5-3-PathFollowingComplex/vehicle.js` :
    - `wander()` (Craig Reynolds GDC 1999 : cercle projeté, point sur le cercle, force directe `pointSurLeCercle - pos` bornée par `maxForce`), `drawWanderDebug()`, `displaceRange = 0.3` positif, et ajout de `this.edges()` dans `run()`.
    - Touche `W` / `w` dans `5-3-PathFollowingComplex/sketch.js` crée un véhicule vert avec `wanderWeight = 1`.
  - Refonte de la UI de `5-3-PathFollowingComplex` (`index.html`, `style.css`, `sketch.js`, `path.js`) :
    - Réactivation de `bindSnakeControls()` et `newSnake(...)` dans `setup()` (qui étaient commentés, empêchant le curseur `Largeur du circuit` de fonctionner), et ajout d'un panneau flottant repliable en haut à droite avec le bouton **+ Créer un serpent (T)** et la checkbox **Mode Debug (touche D)** synchronisée avec `D`/`d`.
  - Vérification syntaxique (`node --check`), exécution des 6 tests unitaires (`node --test 5-3-PathFollowingComplex/tests/*.test.mjs`, 6/6 passés), mise à jour de `README.md` et `HANDOFF.md`, puis commit & push.
- **Fichiers créés / modifiés** :
  - `5-3-PathFollowingComplex/vehicle.js`
  - `5-3-PathFollowingComplex/path.js`
  - `5-3-PathFollowingComplex/index.html`
  - `5-3-PathFollowingComplex/style.css`
  - `5-3-PathFollowingComplex/sketch.js`
  - `README.md`
  - `HANDOFF.md`
- **Prochaines étapes** :
  - En attente de retours de test sur `5-3-PathFollowingComplex/index.html` ou de nouvelles tâches.
- **Points d'attention / bugs connus** :
  - Aucun bug connu ; 6/6 tests unitaires passent.
>>>>>>> upstream/main
