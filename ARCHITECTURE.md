# Architecture du jeu d’escorte

Le projet utilise JavaScript sans bundler et p5.js 1.7.0 en mode global. `projet/index.html` charge p5.js puis p5.sound depuis `projet/libraries/`, puis `config.js`, les classes dans l’ordre de leurs dépendances et enfin `sketch.js`. L’objet `CONFIG` de `config.js` regroupe tous les paramètres ; les curseurs portant `data-config` y lisent leur valeur initiale et y écrivent leurs changements, et les agents le relisent à chaque image. Le socle et la scène de test sont disponibles. Le diagramme présente les classes prévues pour le jeu complet.

## Classes et boucle de simulation

```mermaid
classDiagram
    Vehicle <|-- Target
    Vehicle <|-- Particle
    Vehicle <|-- Snowflake
    Vehicle <|-- SnowParticle
    Vehicle <|-- Skier
    Vehicle ..> Path : follow
    Vehicle <|-- Obstacle
    Skier <|-- Player
    Race ..> Player
    Vehicle ..> Obstacle : avoid
    Scenery ..> Path
    Vehicle <|-- Player
    Vehicle <|-- Follower
    Vehicle <|-- Enemy
    Vehicle <|-- Obstacle
    Skier <|-- Player
    Race ..> Player
    Vehicle <|-- Beacon
    Vehicle *-- "0..1" BehaviorManager : étape 5
    class Vehicle {
        +pos
        +vel
        +acc
        +maxSpeed
        +maxForce
        +r
        +applyBehaviors()
        +applyForce(force)
        +update()
        +show()
        +separation(neighbors)
        +follow(path)
        +avoid(obstacles)
        +edges()
    }
    class Target {
        +health
        +endurance
        +state
        +invulnerableTime
        +applyBehaviors(ships, dt)
        +updateState(distance, dt)
        +takeHit()
    }
    class Particle {
        +age
        +lifetime
        +update(dt)
    }
    class Snowflake {
        +depth
        +gravity()
        +applyBehaviors(mouse)
    }
    class Path {
        +points
        +radius
        +length
        +projectOnSegment(p, i, out)
        +closest(p, out)
        +pointAt(along, out)
        +show()
    }
    class Player {
        +applyBehaviors(mouse)
        +applySettings()
    }
    class Race {
        +state
        +elapsed
        +laps
        +update(dt, racers, player)
        +ranking(racers)
        +finish(racers, player)
    }
    class Skier {
        +lean
        +lateralForce
        +longitudinalForce
        +carvingRatio
        +emitSpray(particles)
        +showTracks(now)
    }
    class BehaviorManager {
        +add()
        +remove()
        +activate()
        +deactivate()
        +changeWeight()
        +getSteeringForce()
    }
```

Tout élément graphique animé ou susceptible de se déplacer hérite de `Vehicle` ou en est une instance, y compris les obstacles fixes, la balise et tout score animé éventuel. Les comportements de base sont dans `Vehicle`. Les sous-classes définissent leur rendu, leurs réglages et leurs combinaisons propres.

À chaque image, `applyBehaviors()` calcule la somme pondérée `Σ(poidsᵢ × forceᵢ)` et la transmet à `applyForce()`. Chaque comportement retourne sa force sans l’appliquer et chaque poids est réglable. `applyForce()` ajoute la force à `acc`. `update()` ajoute `acc` à `vel`, borne la vitesse à `maxSpeed`, avance `pos` et remet `acc` à zéro. Le joueur cible la souris par `arrive()`. Sa position évolue via `update()` pendant le pilotage.

`edges()` désigne la réapparition au bord opposé telle qu’elle existe dans le cours. `boundaries()` désigne le **containment** de Reynolds et renvoie une force de rappel. La scène d’escorte utilise cette force pour garder les agents dans l’aire de jeu.

## Cibles multiples de la scène actuelle

`draw()` enchaîne quatre phases : décisions, déplacements, contacts, rendu. Toutes les décisions précèdent les déplacements afin que chaque agent perçoive le même état de départ.

**Scénarios.** `CONFIG.scenario`, piloté par le menu déroulant, choisit la combinaison de chaque image. Le changement ne réinitialise rien.

**Vaisseaux.** Au scénario 1, la somme pondérée vaut `wArrive × arrive(souris) + wSep × separation(flotte)`. La cible souris garde sa dernière position quand le pointeur quitte le canvas. Aux scénarios 2 et 3, chaque vaisseau cherche la cible détectée la plus proche avec `findNearest()`, qui compare des distances au carré. Avec une cible, la somme vaut `wPursue × pursue(cible) + wSep × separation(flotte)`. Sans cible, elle vaut `wAléa × randomWalk() + wSep × separation(flotte)`. `randomWalk()` renvoie `pilotage(V × direction)`, et `updateRandomDirection(dt)` tire une nouvelle direction toutes les `directionPeriod` secondes, avec un premier tirage décalé au hasard pour chaque vaisseau. Les vaisseaux utilisent `edges()`.

**Cibles.** `Target` relit `CONFIG.targets`, choisit la menace la plus proche sans limite de distance et fait avancer son automate. `applyBehaviors(ships, dt, canFlee)` reçoit `canFlee = (scénario === 3)`. Sans droit de fuite, `NORMAL` ne mène plus à `FUITE`, et `FUITE` passe en `RECUPERATION`. En `FUITE`, sa somme vaut `wEvade × evade(menace)` avec les limites de fuite. Dans les autres états, elle vaut `wWander × wander()` avec les limites de croisière. `bounceEdges()` replace la cible au contact du bord et inverse la composante de vitesse dirigée vers lui.

**Automate d’endurance.** L’endurance normalisée `E` est bornée à `[0, 1]`, avec `dt = deltaTime / 1000`.

| État | Évolution de `E` | Sortie |
| --- | --- | --- |
| `NORMAL` | `E = 1` | menace à moins du rayon de détection → `FUITE` |
| `FUITE` | `E −= dt / 2` | `E = 0` → `EPUISEE` ; distance ≥ distance de sécurité → `RECUPERATION` |
| `EPUISEE` | `E += dt / 1` | `E = 1` → `NORMAL` |
| `RECUPERATION` | `E += dt / 1` | `E = 1` → `NORMAL` |

La fuite est maintenue au-delà du rayon de détection, jusqu’à la distance de sécurité (hystérésis). `EPUISEE` et `RECUPERATION` rechargent au même rythme. Elles se distinguent par leur origine (épuisement complet ou fuite réussie) et par la couleur de la barre. Les vitesses et forces du cours restent exprimées par image, tandis que les durées utilisent des secondes.

**Contacts.** Après les déplacements, une cible non invulnérable dont un vaisseau a son centre à une distance strictement inférieure au rayon de la cible perd un point de vie, au plus une fois par image. La survivante réapparaît ailleurs et devient invulnérable 0,5 s ; son dessin clignote toutes les 0,1 s. Une cible sans vie produit des `Particle`, est retirée lors d’un parcours inverse du tableau et incrémente le compteur de cibles tuées.

**Son.** `SoundManager` (`soundmanager.js`) n’est pas un élément graphique et n’hérite donc pas de `Vehicle`. Construit dans `preload()`, il charge la musique et 3 copies de chaque effet, car `play(…, rate)` modifierait aussi la hauteur de la voix en cours sur un même `SoundFile`. `start()` appelle `userStartAudio()` au premier clic ou à la première touche, puis lance la musique en boucle. `play(nom)` choisit une copie libre, tire une vitesse entre 0,9 et 1,1 et respecte un plafond de 6 voix simultanées. La sourdine utilise `outputVolume(0)`. `sketch.js` déclenche `hit` et `death` lors des contacts, et `flee` quand `Target.startedFleeing` signale l’entrée en `FUITE`.

**Thème hiver.** Les animations ne touchent que le dessin, et les déplacements restent pilotés par les comportements.

- `draw()` dessine d’abord la piste, pré-rendue une fois dans un `p5.Graphics`.
- Les vaisseaux sont des `Skier`. Après les déplacements, `updateSteeringComponents()` décompose `lastForce` dans le repère du skieur : longitudinale `f · u` et latérale `u × f`, avec `u = unitaire(vel)`. `show()` en déduit l’inclinaison.
- Les traces sont enregistrées et dessinées dans `showTracks()`, sur un tampon circulaire `Float32Array`. Les segments sont regroupés en 8 paliers d’opacité pour limiter les appels à `stroke()`.
- `carvingRatio = max(|latérale|, −longitudinale) / maxForce` déclenche `emitSpray()`, qui crée des `SnowParticle`.
- `Snowflake` additionne `gravity()`, une force constante `(0, g)`, avec `wander` pour le vent et `flee` depuis la souris dans un rayon donné.
- Le sprite SVG est rastérisé une fois dans `setup()`. En cas d’échec de chargement, `Skier.sprite` vaut `null` et la forme géométrique prend le relais.
- La palette du debug est dans `CONFIG.debugColors`.

**Circuit.** `Path` n’est pas animé, donc pas un `Vehicle`. Ses points, donnés dans un repère de 1 280 × 720, sont mis à l’échelle du canvas. `cumulative[i]` mémorise la distance parcourue jusqu’au sommet `i`, le dernier segment revenant au sommet 0. `closest()` applique la projection scalaire à chaque segment et garde le point le plus proche avec sa distance parcourue `s`. `pointAt(s)` retrouve le point du circuit à `s mod L`. Au scénario 4, la somme vaut `wFollow × follow(path) + wSep × separation`. `countLaps()` suit `r = (s − sDépart) mod L` pour chaque skieur. Un passage de près de `L` à près de 0 compte un tour, si le point de contrôle entre `0,4 L` et `0,6 L` a été franchi depuis le tour précédent.

**Tâche 9.**

- `follow` prédit `pos + vel × n` (`CONFIG.path.predictionFrames`), vise `lookAhead` px après le point projeté et applique la force complète au-delà de `tolerance × rayon`.
- `avoid(obstacles)` teste `ahead` et `ahead2` contre les disques des `Obstacle` élargis du rayon du skieur. Pour la menace la plus proche, il renvoie `pilotage(V × unitaire(point − centre))`.
- `Scenery` pré-rend le ciel, les montagnes et les sapins du décor. Les sapins sont tirés par rejet à plus de `maxRadius + bordure + marge` de la ligne centrale. Les fanions sont recalculés quand le rayon change.
- `Obstacle.drawFir()` dessine le même sapin pour le décor et pour les obstacles.
- `Skier.prepareSprites()` recolore la veste du SVG pour chaque couleur de la palette, puis rastérise chaque variante.
- Au scénario 5, la somme vaut `wFollow × follow + wPursue × pursue (cible détectée) + wAvoid × avoid + wSep × separation`.

**Partie 1 · Course.**

- Au scénario 5, `racers = [player, ...vehicles]` sert à la séparation, aux contacts, aux tours, au rendu et au classement.
- `Player` hérite de `Skier`. Il a été demandé comme sous-classe de `Vehicle`, ce qu’il reste par héritage. Ce choix évite de dupliquer le sprite, l’inclinaison, les traces et la gerbe.
- `applyDeepSnow()` multiplie `maxSpeed` par `offTrackFactor` quand le centre du coureur est hors de la piste, et `update()` borne alors la vitesse.
- `countLaps(list)` calcule aussi `passedStart` et `raceDistance = laps × L + (passedStart ? r : r − L)`.
- `Race` lit ces valeurs, autorise les forces après le GO, chronomètre avec `dt`, enregistre les arrivées, calcule le score et sauvegarde le meilleur temps.
- Le placement sur la grille de départ est une mise en position initiale, non un déplacement.

**Écart signalé.** Les traces de skis ne sont pas des `Vehicle`. Ce sont des points immobiles qui appartiennent au dessin du skieur, comme la barre d’endurance appartient à celui de la cible. En faire des agents créerait jusqu’à 200 × 65 objets par image sans aucun comportement à piloter.

**Particules.** `Particle` hérite de `Vehicle`. Sa seule force est le frottement `F = −k × vel`. Son opacité décroît linéairement sur sa durée de vie, mesurée en secondes.

## Formules de pilotage

On note `p = pos`, `v = vel`, `V = maxSpeed`, `F = maxForce`. `unitaire(0) = 0`. `pilotage(u) = limiter(u − v, F)`, où `u` est la vitesse désirée et la limite porte sur la norme. Les distances sont en pixels et les horizons de prédiction en images.

| Comportement | Calcul |
| --- | --- |
| Seek | `pilotage(V × unitaire(cible − p))`. |
| Flee | `pilotage(V × unitaire(p − cible))`. |
| Pursue | Calculer `q = posCible + velCible × n`, puis `seek(q)`. |
| Evade | Calculer le même `q`, puis `flee(q)`. |
| Arrive | Avec `d = distance(p, cible)`, prendre `s = map(d, 0, rayonFreinage, 0, V, true)`, puis `pilotage(s × unitaire(cible − p))`. Un rayon nul désactive le freinage à distance. |
| Marche aléatoire | Conserver une direction unitaire `d` tirée au hasard pendant une période fixe en secondes, puis la remplacer. Force `pilotage(V × d)`. Contrairement à Wander, le cap ne varie pas entre deux tirages. |
| Wander | Projeter un centre devant l’agent. La cible est sur un cercle de rayon `R` autour de ce centre, à l’angle `cap + θ`. Dans la variante du cours, ramener le vecteur cible − p à la norme F, puis incrémenter `θ` d’un petit angle aléatoire à chaque image. |
| Path following | Prédire `q = p + unitaire(v) × 25` et projeter `q` sur le segment le plus proche : `t = ((q − a) · (b − a)) / |b − a|²` borné à `[0, 1]`, `n = a + t × (b − a)`. Viser le point du chemin situé à `(s(n) + avance) mod L`. Si `|q − n|` dépasse le rayon du couloir, `seek(point visé)`. Dans le couloir, force faible `0,1 × seek(point visé)`. |
| Obstacle avoidance | Tester `ahead = p + v × n` et `ahead2 = p + v × n/2` contre les disques des obstacles élargis de `r`. Pour l’obstacle menaçant le plus proche, orienter la correction du centre vers le point détecté et borner la force à `F`. Force nulle en l’absence de menace. |
| Separation | Pour les voisins dans le rayon, sommer `unitaire(p − posVoisin) / distance(p, posVoisin)`, soit `(p − posVoisin) / d²`, puis `pilotage(V × unitaire(somme))`. Traiter la distance nulle avant la division. Force nulle sans voisin. |
| Alignment | `pilotage(V × unitaire(moyenne des vitesses voisines))`. Force nulle sans voisin. |
| Cohesion | `seek(moyenne des positions voisines)`. Force nulle sans voisin. |
| Flocking | `wSep × separation + wAlign × alignment + wCoh × cohesion`. |
| Leader following | Prendre `h`, le cap unitaire du leader. Utiliser `arrive(posLeader − h × distanceArrière)`. Si le suiveur entre dans le cercle de centre `posLeader + h × distanceAvant`, utiliser `evade(leader)` à la place d’`arrive`. Ajouter la séparation entre suiveurs dans les deux cas. |
| Boundaries | Prédire `q = p + v × n`. Si `q` sort de l’aire autorisée, `seek(point intérieur)`. Force nulle tant que la prédiction reste dans l’aire. |

Pour le suivi du leader, conserver son dernier cap valide lorsqu’il est immobile. Les distances avant et arrière, le rayon du cercle avant, le rayon de séparation et le rayon de freinage sont réglables. Le catalogue inclut des comportements qui pourront être illustrés indépendamment du jeu.

Reynolds décrit aussi la poursuite décalée (`seek(position prédite + décalage)`), le suivi de paroi (maintien d’un écart à la paroi), le suivi de champ de flux (`pilotage(champ(p + v × n))`) et l’évitement entre agents mobiles (prédire le point de rapprochement minimal et corriger si la distance prévue est trop faible). [Article de Craig Reynolds, GDC 1999](https://www.red3d.com/cwr/steer/gdc99/)

## Adaptations annoncées

- `flee()` et `evade()` inversent la vitesse désirée avant la soustraction de `vel`. Les variantes de `2-PursueEvade` inversent la force calculée. L’inversion avant soustraction permet de viser une vitesse de fuite quelle que soit la vitesse actuelle.
- `wander()` conserve le cercle et la variation progressive de l’angle du cours. La méthode `wander()` de `4-Wander` retourne déjà le vecteur vers la cible ramené à la norme `maxForce`. Le projet conserve ce calcul et déplace le dessin des repères dans le rendu de debug.
- `separation()` n’existe pas dans les exemples du cours. La somme des répulsions `1/d` sert de direction de vitesse désirée, puis passe par le pilotage de Reynolds. Borner directement la somme donnerait une force de norme `1/d`, soit 0,025 pour un voisin à 40 px, négligeable face à `maxForce = 0,15`.
- `follow()` renvoie une force faible (`0,1 × seek`) plutôt que nulle dans le couloir. Avec une force nulle, un skieur arrêté, par exemple après le scénario 1, ou lancé à contresens resterait ainsi indéfiniment. L’exemple 5 du cours n’étant pas dans le dépôt, l’implémentation suit Reynolds et le path following de Shiffman, et vise un point du circuit pris modulo la longueur pour franchir le raccord du circuit fermé.
- `pursue()` conserve la projection linéaire du cours. L’évitement à deux points échantillonne le couloir prédictif décrit par Reynolds.

## Réglages et bonus

La touche `d` bascule le dessin de la vitesse, de la force appliquée, des rayons de détection et de séparation, des points prédits et des cercles Wander, puis plus tard de `ahead` et `ahead2`. La touche `r` relance la partie. Les sliders p5 pilotent `maxSpeed`, `maxForce`, les poids, les rayons et les distances pertinentes.

À l’étape 5, chaque véhicule recevra un `BehaviorManager` défini dans `behaviormanager.js`. `add` inscrit un comportement et son poids, `remove` le retire, `activate` et `deactivate` contrôlent sa participation, `changeWeight` ajuste son poids et `getSteeringForce` retourne la somme pondérée active. `applyBehaviors()` reste le point d’entrée qui applique cette somme.

## Chantier avions : socle des réglages

`2-PursueEvade/` possède son propre CONFIG. Les comportements retournent une force, appliquée avant update ; `showDebug` porte les dessins de diagnostic séparément des calculs. Le curseur de nombre conserve les cibles existantes tant que possible.

Écart nécessaire pour les réglages : Target maintient son cap avec `seek(pos + direction)`, soit `limit(maxSpeed × direction − vel, maxForce)`, pour que le curseur de force agisse et que la cible reparte après une vitesse nulle. Le wander viendra à la tâche 1. Les gardes de pursuePerfect anticipent une partie de la tâche 3 : les curseurs autorisent une vitesse nulle et une cible plus rapide. Le repli utilise `pursue` avec un horizon distance/maxSpeed, ou zéro lorsque maxSpeed est nul. Les rayons sont seulement visualisés à la tâche 0.

Tâche 1 : `PlaneTarget` hérite de `Target` et remplace son maintien du cap par `wander`, défini dans `Vehicle` pour être réutilisé par l’attaquant. Le point visé est `pos + distance × unitaire(cap) + rayon × unitaire(angleMonde)`, puis seek retourne la force. Un bruit continu fait évoluer l’angle avec deltaTime (secondes) ; la force est multipliée par wanderWeight avant application. Le dessin utilise le cap de la vitesse et conserve le dernier cap à l’arrêt. `edges()` garde la téléportation de bord du cours, seule exception topologique au déplacement par intégration, en plus du clic autorisé.

### Combat aérien terminé (tâches 2 à 8)

`Attacker extends Vehicle` possède les états PATROUILLE/ATTAQUE ; `PlaneTarget extends Target` possède CROISIERE/FUITE. La cible détectée la plus proche est sélectionnée à chaque image. Les forces sont retournées puis pondérées, toutes calculées avant les déplacements. L’intégration précède les collisions et le rendu. Les limites de vitesse et de force gardent les unités par image du cours ; les durées et animations utilisent millis/deltaTime.

`flee(q)` calcule `limit(maxSpeed × unitaire(pos − q) − vel, maxForce)` ; evade fournit le point futur de la menace. La fuite augmente temporairement les limites et se termine à 1,6 rayon de détection pour éviter un changement d’état à chaque franchissement du cercle. Les contacts remplacent l’instance de cible, avec une grâce de 700 ms. La téléportation de edges, les apparitions et le clic sont les exceptions explicites au déplacement intégré.

`Particle extends Vehicle` freine et s’efface ; `Vapor extends Particle` compose les traînées, limitées à 500 fragments ; `Cloud extends Vehicle` suit une vitesse de vent. Ombres, flammes, radar et viseurs font partie du dessin de leur Vehicle : aucune entité animée indépendante n’est déplacée hors de l’intégration.

`Comparison` est un coordinateur non dessiné. Il utilise deux Attacker identiques au départ, avec pursuit simple pour le fantôme et parfaite pour le chasseur. Pendant l’essai, détection forcée de la même cible et fuite désactivée : une seule trajectoire wander est partagée. Les agents sont figés à leur premier contact, la cible continue pour le second ; arrêt au bout de 20 s, sans inventer de temps pour une interception manquée. Les interceptions de comparaison n’alimentent pas le score de la simulation normale. La performance dépend des accélérations, virages et bords, pas seulement de la solution géométrique.

Correction de wander : le point du cercle utilise un angle dans le repère monde, initialisé selon le cap, et non un angle cumulé réadditionné au cap à chaque image. Cette rétroaction entraînait des rotations serrées. La variation vaut désormais au maximum 0,6 rad/s.

### Tâche 9 · Bombardier

`Bomber extends Vehicle` dans bomber.js utilise wander dans les deux états PATROUILLE/BOMBARDEMENT. Les tirs ciblent la cible détectée la plus proche. Le premier tir attend un intervalle complet ; les suivants utilisent millis, avec un seul largage par mise à jour (pas de rafale de rattrapage après suspension). Un changement de cible dans le cercle ne réinitialise pas la cadence. Le changement du curseur recalcule l’échéance depuis le dernier tir ou la première acquisition.

La trappe est un dessin du Vehicle, interpolé sur 220 ms avant et après le tir. `releaseIfReady` crée provisoirement un Vehicle dans le tableau missiles, en copiant la vitesse du bombardier. La descente utilise `limit((0, vitesseDescente) − vel, forceMax)` puis update, sans modification directe de pos. La tâche 10 remplacera cette construction et le dessin provisoire par Missile. Ces projectiles sont pour le moment visuels et sont retirés après 2,5 s ou à la sortie basse du canvas. R réinitialise bombers et missiles ; pendant la comparaison, le bombardier reste en patrouille sans tirer.

### Tâche 10 · Missiles à tête chercheuse

`Missile extends Vehicle` : `applyBehaviors(candidates, dt)` décrémente le carburant, choisit `pursuePerfect(target)` en GUIDAGE ou `limit((0, vChute) − vel, forceChute)` en CHUTE, puis `applyForce`. `explode()` marque le missile, que sketch.js retire après l’impact (`checkMissileHits`, distance < somme des rayons) ou l’explosion à sec. `Smoke extends Particle` est émise toutes les 35 ms (doublée en chute), plafonnée à 600. `Bomber.releaseIfReady` crée un `Missile` ; le largage provisoire de la tâche 9 est supprimé. La secousse prend une amplitude par explosion (`shakeStrength`).

### Tâche 11 · Défense de la cible

`PlaneTarget.applyBehaviors(threat, missiles, dt)` filtre les missiles en GUIDAGE qui la visent, prend le plus proche et applique `evade`. `releaseFlares()` renvoie les nouveaux `Flare`, ajoutés par sketch.js. `Flare extends Vehicle` : `limit((0, vChute) − vel, forceLeurre)` puis update, `dead` après `flareLife`. `Missile.applyBehaviors(candidates, dt, flares)` choisit le leurre le plus proche dans `missileDecoyDetection` s’il est plus proche que la cible : état LEURRE et `seek(leurre)`. `checkMissileHits` traite d’abord le contact missile–leurre (explosion sans dégât), puis le contact missile–cible (`takeMissileHit`). `checkCrashes` remplace les cibles dont la vrille est terminée. Les cibles en VRILLE sont exclues des candidats du chasseur, des bombardiers et des missiles.

### Tâche 12 · Explosions et effets

Flash, Fireball, Debris et Shockwave héritent de Particle (donc de Vehicle) et vivent dans `particles` ; les bouffées d’explosion sont des Smoke dans `smokes`. `emitExplosion(source, size)` calcule les nombres, le rayon d’onde et la secousse (`shakeStrength`, `shakeUntil`). `drawSky()` dessine le jour ou la nuit ; `drawGlow(x, y, rayon, rgb, alpha)` dessine un dégradé radial en `globalCompositeOperation = "lighter"` dans le repère courant, appelé depuis les show de chaque classe quand `CONFIG.night` est vrai. Les étoiles sont des positions fixes, non animées.

### Tâche 13 · Escadrille et escorte

`Vehicle.arrive(cible, rayon)` et `Vehicle.separation(voisins, rayon)` retournent une force. `Squadron` gère `members` (leader = slot 0), `slotPoint(i)` (V dans le repère du leader), `nearestImage(point, depuis, r)` (copie la plus proche sur l’écran refermé par edges) et l’état commun FORMATION/ATTAQUE. `SquadronFighter.applyBehaviors(squadron, candidates)` : FORMATION → leader wander, ailier `formationWeight × arrive(point anticipé) + separationWeight × separation` ; ATTAQUE → `pursuitWeight × pursuePerfect + separation`. `Escort.applyBehaviors(cibleProtégée, missiles)` : `arrive(poste)` ou `pursuePerfect(missile)`. `checkInterceptions` compte les contacts du chasseur rouge et de l’escadrille ; `checkEscortKills` détruit les missiles touchés par l’escorte. Escadrille et escorte sont suspendues pendant la comparaison.

### Tâche 14 · Mode jeu

`PlayerPlane extends PlaneTarget` remplace `applyBehaviors` par `arrive(souris)` (états PILOTE/ALERTE) et `releaseFlares` par une salve à la demande (`flareRequested`). sketch.js distingue `session` (demo ou survival) et `mode` (MENU, DEMO, SURVIE, FIN) : en survie, le chasseur, l’escadrille et l’escorte ne décident ni ne bougent ; `updateSurvival(dt)` chronomètre et ajoute des bombardiers (`spawnBomber`) ; `checkCrashes` termine la partie quand le joueur s’écrase (`endSurvival`, score, localStorage). Les écrans d’accueil et de fin sont des sections HTML superposées au canvas ; le clic gauche ne déplace plus le chasseur hors de la démo.

### Tâche 15 · Physique d’avion réaliste

`Vehicle.applyForce` applique, pour les avions, le décrochage (`force.limit(maxForce × stallForceFactor)`), accumule la force latérale `u × F` dans `frameLateral` et ajoute la traînée de virage. `Vehicle.update` appelle `updateAttitude(dt)` (roulis et altitude par lerp à taux indépendant des images). `targetAltitude()` est redéfinie par Attacker (piqué en ATTAQUE), SquadronFighter et PlaneTarget (0 en VRILLE). `applyAttitude()` est appelée après `rotate(cap)` dans les show de PlaneTarget, Attacker et Bomber ; `showShadow` utilise l’altitude et le roulis. Les forces restent toutes des forces : la traînée et le décrochage modifient l’accélération, jamais la position.

## Chantier Arrival

`3-Arrival/` possède son propre `CONFIG` (`config.js`). `index.html` charge p5, `config.js`, `vehicle.js`, puis les sous-classes et `sketch.js`. `sketch.js` déclare un objet `SCENARIOS` : chaque scénario fournit `demarrer()`, `etape()` (toutes les forces, puis tous les `update()`), `dessiner()` et, au besoin, `surReglage(cle)`, `redimensionner()`, `arreter()` et `statut()`. Le menu change de scénario et recrée ses entités ; R relance le scénario courant. Les curseurs écrivent dans `CONFIG` ; `Vehicle.appliquerConfig(facteur)` recopie vitesse, force et rayon de freinage à chaque image. La cible souris n’est mise à jour que lorsque le pointeur survole le canvas (pas le panneau). Les touches D et R sont ignorées pendant une saisie dans un champ de texte ou un menu.

**Corrections du code du cours (tâche 0).**

- `seek(target, true, d)` dessine la zone de freinage avec `circle(x, y, 2 × rayon)`, car `circle()` prend un diamètre.
- `flee(cible, rayonFuite = ∞)` : `limiter(maxSpeed × unitaire(pos − cible) − vel, maxForce)`, force nulle au-delà de `rayonFuite`. C’est la vitesse désirée qui est inversée, pas la force.
- Garde de `arrive` : `rayon = max(rayonZoneDeFreinage, d + margeFreinage)`. Sans elle, `map(distance, d, rayon, 0, V)` divise par zéro quand `d = rayon` et inverse le freinage quand `d > rayon`. Quand `distance < d`, `map` donne une vitesse négative : le véhicule recule jusqu’à `d`, ce qui maintient l’écart du serpent.
- `show()` encadre ses styles dans `push()/pop()` et conserve le dernier cap valide à l’arrêt. `showDebug()` dessine le vecteur vitesse en rouge.
- `Target` est déplacée sans changement de comportement dans `target.js` ; une taille nulle la rend invisible.

**Tâche 1.** Les deux forces `arrive(souris, 0)` et `arrive(premier.pos, d)` sont calculées avant les deux `update()`. Le second utilise lui aussi la distance `d` : avec `d = 0`, il se superposerait au premier à l’arrêt.

**Tâche 2 · Serpent.** `Snake` (`snake.js`) est un coordinateur non dessiné comme un `Vehicle`, sur le modèle de `Squadron` : il possède `anneaux`, un tableau de `Vehicle`. Toutes les forces sont appliquées avant les `update()` : `arrive(souris, 0)` pour la tête, `arrive(anneaux[i − 1].pos, d)` pour les autres. Les anneaux reçoivent `appliquerConfig(facteurAnneaux)` (2,5) : à vitesse égale, un anneau suivrait le précédent à la distance où `map(distance, d, R, 0, V)` égale la vitesse de la tête, soit le rayon de freinage complet. Avec le facteur, l’écart en mouvement vaut `d + (R − d) × v / (2,5 V)`, soit 58 px au plus pour `d = 30`, `R = 100`, et exactement `d` à l’arrêt. `setLongueur(n)` ajoute des anneaux derrière le dernier ou retire les derniers. Diamètres et couleurs sont pré-calculés (`majApparence`). Le dessin trace d’abord les liens (`strokeCap(ROUND)`, `strokeWeight` égal au diamètre, couleur transparente), puis les anneaux de la queue vers la tête, puis la tête orientée selon son dernier cap, pupilles décalées vers l’avant.

**Tâche 3 · Formation.** `Formation` (`formation.js`) est un coordinateur qui possède `leader` et `suiveurs`, tous des `Vehicle`. `decalagesPour(type, n, e)` donne les décalages dans le repère du leader (x devant, y à droite) : V par rangs alternés, ligne de front un rang derrière, polygone régulier de rayon 1,3 e autour du leader, quinconce (4 coins et le centre) derrière lui. À chaque image, `place = posLeader + rotation(décalage, cap)`, avec le dernier cap valide du leader. Au changement de formation, chaque décalage est interpolé vers sa nouvelle valeur avec `k = 1 − exp(−vitesseTransition × dt)`, indépendant du nombre d’images par seconde ; l’indice de chaque suiveur ne change pas. Les suiveurs utilisent `appliquerConfig(facteurSuiveurs = 1,5)` et un arrive anticipé, repris de l’escadrille du chantier avions : ils visent `place + vLeader × T`, avec `T = rayonFreinage / maxSpeed`. En ligne droite, arrive laisse le suiveur à `R × v / V` en arrière du point visé, et l’avance `v × T` compense exactement ce retard. À l’arrêt, un suiveur pivote peu à peu vers le cap du leader (dessin seulement).

**Tâche 4 · Texte.** `RoundVehicle extends Vehicle` (`roundVehicle.js`) ne change que le dessin (cercle). `creerCiblesTexte(chaine)` mesure le texte avec `font.textBounds`, réduit la taille au-delà de 90 % de la largeur, centre le rectangle englobant puis appelle `font.textToPoints(…, { sampleFactor })` ; au-delà de `maxPointsTexte`, un point sur k est conservé. `placerTexte()` réaffecte les points aux véhicules existants et ajuste leur nombre. Force de chaque véhicule : `poidsArrive × arrive(point) + poidsFuite × flee(souris, rayonFuite)` (1 et 5, comme dans l’exemple de Shiffman) ; `flee` est nulle hors du rayon, et n’est pas appliquée quand le pointeur est hors du canvas. Les touches D et R sont ignorées quand le champ de texte a le focus.

**Tâche 5 · Grille.** Les 20 cibles sont des `Target` immobilisées à la création (`vel = 0`), placées par `positionGrille(i)`. Le véhicule `i` applique `arrive(ciblesGrille[i].pos, 0)`. Automate `etatGrille` : `ARRIVEE` → (variante cochée et `tousArrives()`, soit distance < 2 px et vitesse < 0,1 pour chaque véhicule) `ATTENTE`, avec `setTimeout(lancerCibles, 2000)` → `LANCEES`. `Target.launch()` tire une vitesse aléatoire de norme 1,5 à 4 et relève `maxSpeed` ; les cibles avancent ensuite par `update()` sans force. Le minuteur est annulé par `clearTimeout` à la relance, au changement de scénario (`arreter()`) et quand la case est décochée pendant l’attente ; `lancerCibles` vérifie aussi le scénario et l’état avant d’agir. Une taille de cible nulle saute le dessin.

**Tâche 6 · Animations.** Chaque scénario expose `vehicules()`. Après `etape()`, `draw()` appelle `enregistrerTrainee()` et `majPulsation()` pour ces véhicules, dessine les traînées sous la scène, puis les ondes de pulsation au-dessus. Ces animations ne modifient ni `pos` ni `vel`.

- Traînée : tampon circulaire `Float32Array` de `longueurMaxTrainee` points (x, y, `v / maxSpeed`), alloué au premier enregistrement. `showTrail()` dessine les `longueurTrainee` derniers segments avec `drawingContext` ; la couleur vient d’une palette pré-calculée de 16 niveaux de vitesse (bleu → orange) × 8 niveaux d’opacité (selon l’âge). Les segments de longueur nulle sont sautés.
- Pulsation : `seek` mémorise `distanceCible = |distance − d|`. Un véhicule est arrivé quand `distanceCible < 3 px` et `vitesse < 0,3` ; la pulsation démarre à la transition, avec une hystérésis (il faut s’éloigner de 9 px pour pulser à nouveau). Pendant `dureePulsation`, `show()` applique `scale(1 + 0,45 × sin(πt))` et `showPulse()` dessine une onde qui s’élargit et s’efface.
- Effet psychédélique : `background(0, 0, 0, alpha)` au lieu de `background(0)`, comme suggéré dans le code du cours.
- Scénario 6 : `RoundVehicle` en `arrive` sur `pointsDemo`, vecteurs réutilisés, retirés toutes les `periodeDemo` ms ou au clic sur le canvas (`canvas.mousePressed`, donc pas sur le panneau).

**Tâche 7 · Comparaison arrive / seek.** Au scénario 1, `fantome` est un `Vehicle` gris semi-transparent qui part du même point que le véhicule `arrive`, avec les mêmes limites (`appliquerConfig()`), et applique `seek(souris)` : vitesse désirée toujours égale à `maxSpeed`, donc dépassement puis oscillation autour de la cible. `SpeedGraph` (`speedGraph.js`) est un affichage, non un élément qui se déplace, et n’hérite donc pas de `Vehicle`. Il garde les mesures `(millis, |vel|)` des 3 dernières secondes, retire les plus anciennes à chaque ajout et trace une courbe par série, axe vertical de 0 à `maxSpeed`. Il est placé en haut à droite, sous le panneau (`basPanneau()` lit le bas de son rectangle à chaque image, panneau ouvert ou replié).

**Tâche 8 · Snake.** `Apple extends Vehicle` (`apple.js`) : immobile (vitesse nulle) mais animée, elle apparaît en 250 ms puis pulse de ±12 %. `touche(véhicule, rayon)` compare la distance des centres à la somme des rayons. Au scénario 2, une pomme apparaît toutes les `intervallePommes` ms tant qu’il y en a moins de `maxPommes` ; le clic sur le canvas en ajoute une (20 au plus). `mangerPommes()` parcourt les pommes à l’envers, retire celles que la tête touche, incrémente le score et appelle `setLongueur(longueur + 2)`, ou `setLongueur(12)` au-delà de 80. `CONFIG.nbVehicules` et son curseur suivent la longueur réelle (`majCurseur`). L’onde de pulsation de la tête marque chaque pomme mangée. En debug, chaque pomme montre son rayon de contact.

**Tâche 9 · Texte qui se transforme.** `motSuivant()` passe au mot suivant de `CONFIG.mots` toutes les `periodeMots` ms (échéance en `millis`, sans minuteur à annuler), recopie le mot dans le champ et appelle `placerTexte()`, qui réaffecte les points aux véhicules existants et n’ajoute ou ne retire que la différence. Saisir un texte décoche le défilement. `calculerArcEnCiel()` donne à chaque véhicule une couleur HSB dont la teinte vaut `map(x du point, xMin, xMax, 0, 300)` ; la couleur rendue est choisie à chaque image entre `couleurArcEnCiel` et `couleurBase`. Explosion au clic : chaque véhicule à moins de `rayonExplosion` reçoit une fois la force `unitaire(pos − clic) × 3 × maxSpeed × (1 − d / R)`, volontairement non bornée par `maxForce` puisqu’il s’agit d’une impulsion, et sa vitesse max est multipliée par 3 pendant 900 ms (`boostJusqua`) ; ensuite `arrive` le ramène. `Shockwave extends Vehicle` (`shockwave.js`) dessine l’onde, immobile, qui grandit puis s’efface. En debug, le rayon d’explosion est tracé en pointillés autour de la souris. `creerCase` prend un rappel optionnel, car p5 ne garde qu’un écouteur `change` par élément.

**Tâche 10 · Formes enchaînées.** `positionForme(forme, i, sortie)` place la cible `i` sur 20 : grille (`positionGrille`), cercle (angle `−π/2 + 2πi/n`), cœur par l’équation paramétrique `x = 16 sin³ t`, `y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t` avec `t = 2πi/n`, mis à l’échelle `R/16` et `y` inversé, spirale d’Archimède (`r` croît linéairement de `0,12 R` à `R` sur 1,5 tour). Les formes sont centrées dans la zone libre sous le panneau, mesurée au placement. `placerCibles()` crée de nouvelles `Target` immobiles pour `formeActive` ; les véhicules gardent leur position et les rejoignent par `arrive`. En mode `enchainer`, le lancement différé est automatique ; en `LANCEES`, quand plus aucune cible n’est à l’écran ou après `dureeMaxEnvol`, `formeActive` passe à la forme suivante (grille → cercle → cœur → spirale → grille). En debug, les cibles sont reliées dans l’ordre de leurs numéros.

**Tâche 11 · Banc de poissons.** Toutes les entités qui bougent héritent de `Vehicle` : `Fish`, `Shark`, `Crumb` et `Bubble`. Le fond (`creerOcean()`) est un `p5.Graphics` pré-rendu sans animation, comme le décor du projet principal ; un scénario peut fournir `fond()`, appelé à la place de `background()`. `Vehicle.separation(voisins, rayon)` applique la formule de Reynolds : `pilotage(V × unitaire(Σ (p − pVoisin) / d²))`, force nulle sans voisin, direction aléatoire en cas de superposition exacte. Force d’un poisson : `wArrive × arrive(nourriture) + wFlee × flee(requin, rayonPeur) + wSep × separation(banc, 18)` ; la nourriture est la miette la plus proche, sinon la souris. `Shark` : `RODE` → `wander()` du cours à la vitesse de croisière ; `CHASSE` → `arrive(proie)` avec vitesse et force × 2 et un rayon de freinage de 30 px. La proie est le poisson le plus proche dans le rayon de détection (distances au carré). Le contact se fait à la gueule (point à `0,8 r` devant le centre). `Crumb` et `Bubble` atteignent une vitesse désirée verticale (chute ou montée) par la force de pilotage habituelle, et sont retirées en sortant de l’écran. La queue des poissons et du requin ondule avec une phase qui augmente de `ondulationQueue × |vel|` à chaque image. Les poissons et le requin utilisent `edges()` ; les traînées sautent les segments de plus de 100 px (passage d’un bord à l’autre). L’ordre décisions → déplacements → contacts est conservé.

**Clic sur le canvas.** `canvas.mousePressed` est appelé avant que p5 mette à jour `mouseX` et `mouseY` ; la position du clic est donc lue dans l’événement (`offsetX`, `offsetY`) et transmise à `clic(x, y)`.

**Tâche 12 · Flocking de Reynolds.** `Vehicle.alignment(voisins, R)` : `pilotage(V × unitaire(moyenne des vel voisines))`, force nulle sans voisin ou si les vitesses s’annulent. `Vehicle.cohesion(voisins, R)` : `seek(moyenne des positions voisines)`, force nulle sans voisin. Les voisins sont filtrés par distance au carré ; un balayage exhaustif reste sous 2 ms pour 150 poissons (3 × 22 500 paires), 60 images/s mesurées. Force d’un poisson : `wSep × separation(18 px) + wAlign × alignment(R) + wCoh × cohesion(R) + (nourriture ? wArrive × arrive(nourriture) : wWander × wander()) + wFlee × flee(requin, rayonPeur)`. La nourriture est la miette la plus proche, sinon la souris si elle survole le canvas, sinon rien.

Écarts au cours, signalés :

- la séparation garde un rayon propre (18 px), plus petit que le rayon de voisinage de l’alignement et de la cohésion (60 px), comme le recommande Reynolds ;
- la cohésion utilise `seek` sans freinage, ce qui correspond à la formulation de Reynolds ;
- chaque force est bornée à `maxForce` avant pondération, mais la somme ne l’est pas, comme dans les exemples de Shiffman ;
- `wander()` du cours est réutilisé tel quel, avec un cercle à l’échelle d’un poisson (distance 50, rayon 22, variation 0,25 rad par image) ; le drapeau `dessinerWander` (vrai par défaut) coupe ses repères de debug pour les poissons, sans changer le calcul.

En debug, `dessinerVoisinage()` trace le rayon de voisinage du poisson sélectionné (clic sur le poisson le plus proche à moins de 30 px ; sinon le clic pose une miette) et une ligne vers chaque voisin.

**Tâche 13 · Requin et poissons plus malins.** La logique du scénario 7 est déplacée dans `Aquarium` (`aquarium.js`), coordinateur non dessiné comme un `Vehicle`, sur le modèle de `Formation` ; `sketch.js` lui délègue `etape`, `dessiner`, `clic`, `fond` et `statut`.

- `Vehicle.pursue(cible, horizon = 10)` : `seek(posCible + velCible × horizon)`. Correction du cours : le point prédit n’est dessiné qu’en debug, dans `push/pop` (il était dessiné à chaque appel et modifiait le `fill` courant).
- `Vehicle.evade(poursuivant, horizon = 10)` : `flee(posPoursuivant + velPoursuivant × horizon)`. Écart signalé : le cours inversait la force de `pursue` ; on inverse la vitesse désirée, comme pour `flee`.
- Poisson : `wFlee × evade(requin le plus proche à moins du rayon de peur, 15 images)` remplace `flee`.
- `Shark` : `RODE` (wander) → `CHASSE` → `DIGESTION` (wander à 45 % de la vitesse, 3 s, aucun repas) → `RODE`, puis `CHASSE` dans la même image si un poisson est visible. En chasse, `pursue(proie, T)` avec `T = min(distance / maxSpeed, 10)` (horizon de Reynolds borné). La faim `f ∈ [0, 1]` augmente de 1/25 par seconde et baisse de 0,45 par repas ; vitesse et force de chasse sont multipliées par `lerp(1,4 ; 2,4 ; f)`. La barre de faim est dessinée au-dessus du requin. Le cap (`dernierCap`), qui place la gueule, est mis à jour dans `update()` et non plus dans `show()`, pour que les contacts ne dépendent pas du dessin.
- Comparaison : la case ajoute un `Shark` en mode `arrive` (rayon de freinage 30 px), mêmes réglages sinon. `tauxCapture(mode)` donne captures, captures par minute et durée moyenne d’une chasse réussie (de l’entrée en `CHASSE` au repas) depuis la dernière bascule de la case.
- Mesures (50 min simulées hors affichage, 5 graines, 60 poissons) : avec un horizon borné à 10 images, `pursue` 283 captures et 2,20 s par chasse, `arrive` 275 et 2,38 s ; avec une borne de 30 images, `pursue` vise trop loin dans un banc qui esquive (2,80 s contre 2,41 s), d’où la borne de 10. Poisson isolé en ligne droite : interception en 56 images avec `pursue`, 62 avec `arrive`. Dans le banc, la différence reste faible : la digestion limite le rythme et le poisson le plus proche change souvent.
- Performance : chaque poisson construit une fois par image sa liste de voisins (`chercherVoisins`, tableau réutilisé), que séparation, alignement et cohésion parcourent ensuite ; 150 poissons et 2 requins : 60 images/s, 0,8 ms par étape de simulation.

**Tâche 14 · Écosystème.** `Aquarium.nourrir(poisson)` : chaque miette mangée ajoute 0,8 px au rayon ; à 12 px, si `population + 2 ≤ populationMax`, deux `Fish` de rayon 4 apparaissent près du parent, avec sa vitesse, et le parent revient à `rNormal` ; sinon il reste à 12 px. Un petit grandit de 0,01 px par image jusqu’à son `rNormal`. Les miettes tombent seules avec une probabilité `frequenceMiettes × dt` par image, depuis le haut. Changement de règle par rapport à la tâche 11 : un poisson mangé n’est plus remplacé ; seul un poisson de secours entre par un bord quand la population passe sous `populationMin` (5). `majRequins()` ajoute ou retire le second requin `pursue` (case **2 requins**) et le requin `arrive` (case **Comparer**). `SpeedGraph` accepte un titre et une étiquette de maximum ; l’aquarium y enregistre toutes les 100 ms `population / populationMax` et la faim moyenne, sur 30 s.

Limite constatée, à garder en tête : sur 6 min simulées (60 poissons au départ, 1,5 miette/s), la population monte de 59 à 118 avec un requin ; avec deux requins, elle baisse de 60 à 47, puis remonte à 81. La faim varie en dents de scie avec les repas. Le couplage est visible (beaucoup de poissons → repas fréquents, faim basse ; peu de poissons → faim haute, chasse plus rapide), mais il n’y a pas de vraies oscillations de Lotka-Volterra : le nombre de requins est fixe et la digestion plafonne leur rythme de capture. Pour obtenir des cycles, les requins devraient se reproduire quand ils sont nourris et mourir de faim.

**Tâche 15 · Décor qui compte.** `Obstacle extends Vehicle` (`obstacle.js`, rocher immobile au contour tiré une fois) et `Seaweed extends Vehicle` (`seaweed.js`, touffe immobile dont les tiges ondulent dans le dessin) ; `Aquarium.creerDecor()` place 3 rochers sur le fond sans chevauchement et 4 touffes sur le sable, loin des rochers.

- `Vehicle.avoid(obstacles, distanceVue)` : `ahead = pos + vel × distanceVue / maxSpeed` (soit `unitaire(vel) × distanceVue × |vel| / maxSpeed`), `ahead2` à mi-chemin. Un obstacle menace si `pos`, `ahead2` ou `ahead` est dans son disque élargi du rayon du véhicule ; pour la menace la plus proche, `pilotage(V × unitaire(point détecté − centre))`. Force nulle sans menace. L’obstacle retenu est gardé dans `obstacleMenacant` pour le debug (`showAvoidDebug`).
- `Vehicle.boundaries()` du cours, corrigée : elle renvoie la force `limiter(désirée − vel, maxForce)` (et non la vitesse désirée), et dans un coin la correction verticale conserve la composante x déjà corrigée. Son dessin de debug est soumis à `dessinerReperes`. `resterDansAquarium()` l’applique au canvas privé du sable, avec une marge de 50 px. Elle remplace `edges()` pour les poissons et les requins.
- Poisson : `+ wAvoid × avoid(rochers, 40 px) + wBords × boundaries` ; requin : `+ wAvoid × avoid(rochers, 110 px) + wBords × boundaries`, poids 3 et 3.
- `Seaweed.cache(poisson)` : centre du poisson dans le rectangle de la touffe. `Aquarium.proiesVisibles()` exclut les poissons cachés de la recherche de `poissonLePlusProche` ; un poisson caché peut encore être mangé s’il passe dans la gueule.
- Mesures : sur 40 s (150 relevés par seconde), aucun centre de poisson dans un rocher ; 0,6 % des relevés légèrement hors de l’aquarium, le containment étant une force et non un mur.

**Tâche 16 · Mode jeu.** `PlayerFish extends Fish` (`playerFish.js`) reprend le dessin du poisson mais pas le banc : `arrive(souris) + wAvoid × avoid(rochers) + wBords × boundaries`, avec ses propres limites (5 px/image, 0,4). `Aquarium.demarrerPartie()` crée le joueur au point le plus éloigné des requins (parmi 12 tirages), invulnérable 2 s, et l’état `jeu` (vies, miettes, début, fin, record). `Shark.applyBehaviors(proies, dt, rochers, prioritaire)` : si le joueur est chassable (ni caché ni invulnérable) et dans le rayon de détection, il devient la proie, quel que soit le poisson le plus proche. Contacts : un requin qui touche le joueur avec sa gueule passe en `DIGESTION`, le joueur perd une vie et réapparaît (`pointSur()`) ; à zéro vie, `jeu.fin` fige le temps et le score `10 × miettes + secondes` est comparé au record (`localStorage`, clé `arrival.banc.record`, lecture et écriture protégées par `try/catch`). Le joueur n’est pas dans `poissons` : il n’entre ni dans le flocking ni dans la reproduction. Pendant une partie, la souris n’est plus la nourriture du banc et le clic ne pose pas de miette. La case **Jouer** relance le scénario ; R relance la partie.

## Berger des Saisons

Le jeu `berger-des-saisons/` (branche `berger`) a sa propre architecture : [berger-des-saisons/ARCHITECTURE.md](berger-des-saisons/ARCHITECTURE.md). Elle liste notamment chaque correction `// MODIF` apportée au code copié depuis `prof-buffa/`, et la comparaison méthode par méthode est dans [berger-des-saisons/verification/diffs-professeur.md](berger-des-saisons/verification/diffs-professeur.md).

---

> La partie suivante vient du dépôt du professeur (`upstream`). Elle sert de référence commune pour tous les dossiers : modèle de Reynolds, catalogue des comportements et conventions du cours.

# Architecture et bonnes pratiques — Steering Behaviors (p5.js)

Ce document définit l'architecture logicielle et les conventions de développement pour toutes les applications p5.js de ce dépôt, basées sur l'article fondateur de **Craig W. Reynolds** (*Steering Behaviors For Autonomous Characters*, GDC 1999 : <https://www.red3d.com/cwr/steer/gdc99/>).

---

## 1. Principes architecturaux fondamentaux

### 1.1 Une classe maximum par fichier
- Chaque fichier `.js` (hors `sketch.js`) contient **au maximum une classe** (sauf éventuelle classe interne strictement liée à son implémentation).
- Le nom du fichier reflète directement la classe qu'il contient en `camelCase` :
  - `vehicle.js` → `class Vehicle`
  - `target.js` → `class Target`
  - `obstacle.js` → `class Obstacle`
  - `player.js` → `class Player`
  - `missile.js` → `class Missile`
  - `animatedScore.js` → `class AnimatedScore`
- Cela garantit une structure modulaire, lisible et facile à charger dans `index.html`.

### 1.2 Tout élément graphique animé (ou potentiellement mobile) est un `Vehicle`
- **Règle absolue** : chaque élément graphique animé est une instance de `Vehicle` (`vehicle.js`) ou d'une **sous-classe de `Vehicle`**, et se déplace exclusivement via les **steering behaviors** (`applyForce()` + intégration physique dans `update()`).
- **Éléments fixes susceptibles de se déplacer** : même des éléments initialement statiques mais qui pourraient bouger ou réagir à des forces (ex. : **obstacles**, cibles fixes, bonus, plateformes, murs mobiles) doivent être modélisés comme des `Vehicle` (ou sous-classes de `Vehicle`), éventuellement avec `vel = (0, 0)` et `maxSpeed = 0` tant qu'ils restent immobiles.
- **Objets spécialisés par héritage** : tout objet métier ou de gameplay (joueur, ennemi, vaisseau spatial, score animé flottant, missile, particule, anneau de serpent, etc.) doit être implémenté comme une **sous-classe de `Vehicle`** :
  ```js
  class Missile extends Vehicle {
    constructor(x, y) {
      super(x, y);
      // propriétés spécifiques au missile
    }
  }
  ```
- On évite de modifier `this.pos` directement à la main dans `draw()` (sauf téléportation/wrap d'écran `edges()` ou initialisation) : le mouvement doit passer par l'application de forces de steering.

---

## 2. Modèle théorique de Craig Reynolds (GDC 1999)

### 2.1 Hiérarchie du mouvement en 3 couches
Craig Reynolds décompose le comportement moteur d'un personnage autonome en trois niveaux :
1. **Action Selection (Sélection d'action)** : niveau stratégique qui choisit le but courant selon l'état du monde (ex. : patrouiller, chasser, fuir un prédateur, esquiver).
2. **Steering (Pilotage)** : niveau intermédiaire qui calcule un vecteur de force désirée (*steering force*) pour satisfaire un ou plusieurs sous-objectifs.
3. **Locomotion (Locomotion)** : niveau bas qui traduit la force de steering en mouvement physique soumis aux contraintes du corps (inertie, vitesse max, force max).

### 2.2 Simple Vehicle Model (Modèle de véhicule simple)
Dans ce modèle à masse ponctuelle (2D dans p5.js) :
- `pos` (`p5.Vector`) : position dans l'espace global
- `vel` (`p5.Vector`) : vélocité courante (définit l'orientation locale *forward* via `vel.heading()`)
- `acc` (`p5.Vector`) : accélération accumulée sur la frame
- `mass` (`number`, optionnel, défaut `1`) : masse du véhicule
- `maxSpeed` (`number`) : vitesse maximale autorisée
- `maxForce` (`number`) : force de pilotage maximale applicable
- `r` (`number`) : rayon englobant (affichage, détection d'obstacles, collisions)

À chaque pas de simulation (`update()`), intégration d'Euler :
```js
// steeringForce = truncate(steeringDirection, maxForce)
// acceleration = steeringForce / mass
this.vel.add(this.acc);
this.vel.limit(this.maxSpeed);
this.pos.add(this.vel);
this.acc.set(0, 0);
```

Formule fondamentale du steering :
$$\vec{F}_{\text{steering}} = \text{limit}\left(\vec{v}_{\text{désirée}} - \vec{v}_{\text{actuelle}},\; \text{maxForce}\right)$$

---

## 3. Catalogue des Steering Behaviors standards (GDC 1999)

### Comportements individuels de base
1. **Seek** : calcule une vitesse désirée de norme `maxSpeed` dirigée vers une cible statique. Produit un dépassement/orbite si non freiné.
2. **Flee** : inverse de *Seek* ; dirige la vitesse désirée à l'opposé de la cible (éventuellement dans un rayon de perception).
3. **Arrival** : identique à *Seek* au loin, mais réduit linéairement la vitesse désirée à l'intérieur d'un rayon de freinage (`rayonZoneDeFreinage` / `slowingDistance`) jusqu'à s'arrêter sur la cible.
4. **Pursuit** : poursuite d'une cible mobile en prédisant sa position future $\vec{p}_{\text{future}} = \vec{p}_{\text{cible}} + \vec{v}_{\text{cible}} \cdot T$, puis application de *Seek* vers cette position prédite. ($T$ peut être fixe ou proportionnel à la distance $D$).
5. **Evasion** : inverse de *Pursuit* ; applique *Flee* par rapport à la position future prédite d'un poursuivant.
6. **Offset Pursuit** : maintient un passage à une distance latérale $R$ de la position prédite d'une cible (utile pour des survols, escortes ou attaques tangentielles sans collision).
7. **Wander** : errance fluide et cohérente. Un cercle de rayon `wanderRadius` est projeté à distance `distanceCercle` devant le véhicule ; un angle `wanderTheta` évolue par petites perturbations aléatoires bornées (`displaceRange`) ou par bruit de Perlin.

### Navigation et environnement
8. **Obstacle Avoidance** : projette un cylindre/boîte de détection le long de l'axe *forward* (proportionnel à la vitesse). Identifie l'obstacle sphérique/circulaire le plus menaçant intersectant ce volume et applique une force latérale pour l'éviter. (À la différence de *Flee*, n'agit pas si l'obstacle est parallèle ou derrière).
9. **Path Following** : prédit la position future, la projette sur l'épine dorsale du chemin (segments ou spline) ; si la distance à l'épine dépasse le rayon du chemin, applique *Seek* vers le point projeté (ou un point légèrement en avant sur le chemin).
10. **Wall Following & Containment** : maintient un décalage constant le long d'un mur ou force le véhicule à rester dans une zone bornée (`boundaries`), en corrigeant la trajectoire dès que la position future sort de la zone autorisée.
11. **Flow Field Following** : échantillonne un champ de vecteurs (grille d'angles/forces) à la position future prédite et utilise le vecteur du champ comme vitesse désirée.

### Comportements de groupe et multi-agents
12. **Unaligned Collision Avoidance** : prédit le point et l'instant de rapprochement minimal (*nearest approach*) entre agents aux trajectoires quelconques, puis freine/accélère et dévie latéralement pour éviter la collision.
13. **Separation** : force répulsive somme des vecteurs d'éloignement des voisins dans le rayon de perception, pondérée par $1/r$ (ou $1/r^2$).
14. **Cohesion** : *Seek* vers le centre de gravité (position moyenne) des voisins dans le champ de perception.
15. **Alignment** : force de steering vers la vélocité moyenne (ou direction *forward* moyenne) des voisins.
16. **Flocking (Boids)** : combinaison des 3 comportements *Separation* + *Cohesion* + *Alignment*, chacun paramétré par un poids, une distance et un angle de perception (champ de vision).
17. **Leader Following** : combine *Arrival* vers un point décalé derrière le leader, dégagement latéral si le suiveur se trouve devant le leader, et *Separation* entre suiveurs.

### Comportements complémentaires cités par Reynolds
- **Interpose** : se placer entre deux agents mobiles (point médian de leurs positions prédites).
- **Shadow** : approcher puis aligner vitesse et cap sur une cible.
- **Docking** : *Arrival* contraint également sur l'orientation finale.
- **Hide** : chercher une position abritée du côté opposé d'un obstacle par rapport à un adversaire.
- **Explore / Forage** : variantes de *Wander* orientées couverture de zone ou recherche de ressources.

---

## 4. Combinaison des comportements

Reynolds distingue deux mécanismes complémentaires :
1. **Commutation discrète (*Action Selection*)** : changement de mode comportemental selon le contexte (ex. : patrouille → fuite quand un prédateur entre dans le rayon de détection).
2. **Mélange continu (*Steering Blending*)** :
   - **Somme pondérée** : $\vec{F} = \sum_i w_i \cdot \vec{F}_i$, puis limitation à `maxForce`. Simple et efficace, mais attention aux forces opposées qui s'annulent.
   - **Par priorité** : évaluer d'abord les comportements critiques (ex. `avoid` ou `boundaries`) ; s'ils retournent une force non nulle, l'appliquer en priorité.
   - **Prioritized Dithering** : évaluation probabiliste selon la priorité pour réduire le coût CPU tout en profitant du filtrage naturel par l'inertie.

---

## 5. Conventions d'implémentation du projet

- **Méthodes de comportement pures** : `seek()`, `flee()`, `arrive()`, `pursue()`, `evade()`, `wander()`, `avoid()`, `separate()`, etc. **retournent un `p5.Vector`** (la force calculée et limitée à `maxForce`) sans appeler `applyForce()` directement, afin de permettre leur pondération dans `applyBehaviors()`.
- **Méthode d'orchestration** : `applyBehaviors(...)` calcule les forces, applique les poids, et appelle `this.applyForce(...)`.
- **Mode Debug** : `static debug = false` sur `Vehicle` pour tracer les vecteurs, zones de freinage et capteurs visuels.
- **Performance & qualité p5.js** : respecter systématiquement [P5JS_BEST_PRACTICES.md](./P5JS_BEST_PRACTICES.md).
