# Architecture du jeu d’escorte

Le projet utilise JavaScript sans bundler et p5.js 1.7.0 en mode global. `projet/index.html` charge p5.js depuis `projet/libraries/`, puis les classes dans l’ordre de leurs dépendances, puis `sketch.js`. Le socle et la scène de test sont disponibles. Le diagramme présente les classes prévues pour le jeu complet.

## Classes et boucle de simulation

```mermaid
classDiagram
    Vehicle <|-- Target
    Vehicle <|-- Player
    Vehicle <|-- Follower
    Vehicle <|-- Enemy
    Vehicle <|-- Obstacle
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
        +edges()
    }
    class Target {
        +health
        +endurance
        +fleeing
        +recovering
        +applyBehaviors(ships, elapsedSeconds)
        +takeHit()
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

`Target` dessine son cercle, ses points de vie et sa barre d’endurance. Sa combinaison spécifique appelle `Vehicle.flee()` avec un poids de 1 pendant la fuite. `findNearest()` réalise la sélection spatiale par distances au carré. Le vaisseau donne priorité à `seek` vers la cible détectée la plus proche, avec le poids réglé dans le panneau. Le mode du menu est utilisé hors détection.

Les décisions de tous les agents précèdent les déplacements. Les cibles utilisent `bounceEdges()` pour revenir au point de contact et inverser la composante de vitesse dirigée vers le bord. Après les déplacements, un seul impact par cible et par image retire un point de vie. Les survivantes sont replacées dans le canvas, les mortes sont retirées lors d’un parcours inverse du tableau. Le curseur et le compteur sont synchronisés après la suppression.

L’endurance normalisée `E` diminue de `dt / 2` en fuite et augmente de `dt / 1` en récupération, avec `dt = deltaTime / 1000`. Les valeurs sont bornées à `[0, 1]`. La récupération empêche une nouvelle fuite jusqu’à `E = 1`. La fuite est maintenue au-delà du rayon de détection, jusqu’à la distance de sécurité, sauf épuisement. Les limites de mouvement de croisière sont restaurées en récupération. Les vitesses et forces du cours restent exprimées par image, tandis que l’endurance utilise des secondes.

## Formules de pilotage

On note `p = pos`, `v = vel`, `V = maxSpeed`, `F = maxForce`. `unitaire(0) = 0`. `pilotage(u) = limiter(u − v, F)`, où `u` est la vitesse désirée et la limite porte sur la norme. Les distances sont en pixels et les horizons de prédiction en images.

| Comportement | Calcul |
| --- | --- |
| Seek | `pilotage(V × unitaire(cible − p))`. |
| Flee | `pilotage(V × unitaire(p − cible))`. |
| Pursue | Calculer `q = posCible + velCible × n`, puis `seek(q)`. |
| Evade | Calculer le même `q`, puis `flee(q)`. |
| Arrive | Avec `d = distance(p, cible)`, prendre `s = map(d, 0, rayonFreinage, 0, V, true)`, puis `pilotage(s × unitaire(cible − p))`. Un rayon nul désactive le freinage à distance. |
| Wander | Projeter un centre devant l’agent. La cible est sur un cercle de rayon `R` autour de ce centre, à l’angle `cap + θ`. Dans la variante du cours, ramener le vecteur cible − p à la norme F, puis incrémenter `θ` d’un petit angle aléatoire à chaque image. |
| Path following | Prédire `q = p + v × n` et projeter `q` sur le point le plus proche de l’axe du chemin. Si l’écart dépasse le rayon du couloir, faire `seek(projection)`, éventuellement décalé dans le sens du parcours. Force nulle dans le couloir. |
| Obstacle avoidance | Tester `ahead = p + v × n` et `ahead2 = p + v × n/2` contre les disques des obstacles élargis de `r`. Pour l’obstacle menaçant le plus proche, orienter la correction du centre vers le point détecté et borner la force à `F`. Force nulle en l’absence de menace. |
| Separation | Pour les voisins dans le rayon, sommer `unitaire(p − posVoisin) / distance(p, posVoisin)`, puis borner la somme à `F`. Traiter la distance nulle avant la division. |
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
- `pursue()` conserve la projection linéaire du cours. L’évitement à deux points échantillonne le couloir prédictif décrit par Reynolds.

## Réglages et bonus

La touche `d` bascule le dessin de la vitesse, de la force appliquée, de `ahead`, de `ahead2` et des rayons de perception. Les sliders p5 pilotent `maxSpeed`, `maxForce`, les poids, les rayons et les distances pertinentes.

À l’étape 5, chaque véhicule recevra un `BehaviorManager` défini dans `behaviormanager.js`. `add` inscrit un comportement et son poids, `remove` le retire, `activate` et `deactivate` contrôlent sa participation, `changeWeight` ajuste son poids et `getSteeringForce` retourne la somme pondérée active. `applyBehaviors()` reste le point d’entrée qui applique cette somme.
