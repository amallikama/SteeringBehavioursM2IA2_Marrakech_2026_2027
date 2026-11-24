# Arrival · comportement d'arrivée

Branche de travail `arrival`, créée depuis `avions`. Travail directement dans `3-Arrival/` ; `3-Arrival_correction/` n'est pas modifié. Plan proposé et validé le 24 novembre 2026. Le propriétaire a demandé de réaliser toutes les tâches à la suite, avec une vérification navigateur et un commit local par tâche, sans push.

Décisions validées avec le plan :

- garde de `arrive` : la zone de freinage s'étend au moins `CONFIG.margeFreinage` (20 px) au-delà de `d`, pour éviter la division par zéro (`d = rayon`) et l'inversion du freinage (`d > rayon`) ;
- anneaux du serpent plus rapides que la tête (`CONFIG.facteurAnneaux = 2.5`), pour garder l'écart `d` en mouvement ;
- formations à 5 suiveurs : V derrière le leader, ligne de front derrière lui, pentagone autour de lui, carré en quinconce derrière lui ;
- curseurs supplémentaires : rayon de fuite (tâche 4), taille des cibles (tâche 5) ;
- scénario 6 : des véhicules ronds rejoignent des points aléatoires renouvelés toutes les 3 s ou au clic ;
- `Target` déplacée de `vehicle.js` vers `target.js` (une classe par fichier) ;
- scénario 0 en plus : le code de départ du cours (n véhicules arrivent sur la souris).

## Tâche 0 : corrections et réglages [DONE]
- Bug : circle() prend un DIAMÈTRE ; dessine la zone de freinage avec rayonZoneDeFreinage * 2.
- Complète flee() en inversant la VITESSE DÉSIRÉE (pas la force).
- Panneau de curseurs en haut, semi-transparent, repliable en accordéon : nombre de véhicules
  (1 à 200), vitesse max (0 à 20, step 0.01), force max (0 à 10), rayon de freinage (20 à 300),
  distance d du serpent (0 à 150).
- Debug : touche D en toggle + checkbox synchronisée (zone de freinage, vecteurs vitesse rouges).
- Sélecteur de scénario (menu déroulant) pour passer d'une démo à l'autre (tâches 1 à 6).

## Tâche 1 : deux véhicules [DONE]
- Un véhicule fait arrive sur la souris, le second fait arrive sur le premier.

## Tâche 2 : le serpent [DONE]
- Un tableau de n véhicules : le premier suit la souris, chacun des suivants fait arrive sur le précédent
  avec une distance d (paramètre d de arrive, réglable par curseur).
- Dessine une ligne entre chaque anneau, de la même largeur que les anneaux (strokeWeight), avec de la
  transparence et des bords arrondis (strokeCap(ROUND)). Anneaux de plus en plus petits vers la queue.
- Tête du serpent avec des yeux qui regardent dans la direction du mouvement.

## Tâche 3 : la formation en V [DONE]
- Un leader suit la souris (arrive). 5 cibles placées en V derrière lui (décalages calculés dans le repère
  du leader, donc qui tournent avec lui), et 5 véhicules qui font arrive sur ces cibles.
- Menu pour changer de formation : V, ligne, cercle, carré. Les véhicules passent d'une formation à
  l'autre en douceur.

## Tâche 4 : le texte [DONE]
- Fonction qui prend une chaîne de caractères et utilise font.textToPoints() pour créer une cible par
  point ; un véhicule rond fait arrive sur chaque point.
- Champ de texte pour taper le mot à afficher. Les véhicules partent de positions aléatoires.
- Quand la souris s'approche, les véhicules proches font flee puis reviennent à leur point (arrive).

## Tâche 5 : la grille de 20 cibles (travail à faire du cours) [DONE]
- 20 cibles alignées sur 4 lignes de 5, 20 véhicules à des positions aléatoires : le véhicule n°1 arrive
  sur la cible n°1, etc. Taille des cibles réglable (très petites ou invisibles).
- Variante : une fois tous arrivés, attendre 2 s (setTimeout) puis donner une vitesse aléatoire à chaque
  cible, qui sort de l'écran, les véhicules gardant leur comportement.

## Tâche 6 : animations [TODO]
- Traînée derrière chaque véhicule (longueur limitée), couleur qui dépend de la vitesse
  (lent = bleu, rapide = orange).
- Petite pulsation d'un véhicule quand il arrive sur sa cible (vitesse proche de 0).
- Option "effet psychédélique" (fond semi-transparent, comme suggéré dans le code du professeur).
