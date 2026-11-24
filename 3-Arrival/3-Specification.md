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

## Tâche 6 : animations [DONE]
- Traînée derrière chaque véhicule (longueur limitée), couleur qui dépend de la vitesse
  (lent = bleu, rapide = orange).
- Petite pulsation d'un véhicule quand il arrive sur sa cible (vitesse proche de 0).
- Option "effet psychédélique" (fond semi-transparent, comme suggéré dans le code du professeur).

# Améliorations (tâches 7 à 11)

Demandées par le propriétaire le 24 novembre 2026, mêmes dossier, branche et règles. Une tâche à la fois, avec sa validation entre chaque tâche. Le propriétaire a ensuite demandé de réaliser toutes ces tâches à la suite. Pour chaque tâche : commentaires en français, debug (D) à jour, HANDOFF.md, CHANGELOG.md et marqueurs mis à jour, un commit par tâche, aucune erreur dans la console.

## Tâche 7 : comparaison arrive / seek [DONE]
- Dans le scénario 1, ajoute un véhicule fantôme gris semi-transparent qui fait seek sur la même cible
  (sans freinage), avec l'étiquette "seek".
- Petit graphique en direct (coin supérieur droit) : vitesse du véhicule arrive et du fantôme seek sur
  les 3 dernières secondes, pour montrer que arrive freine jusqu'à 0 alors que seek dépasse et oscille.

## Tâche 8 : Snake [DONE]
- Dans le scénario 2, des pommes (cercles rouges qui pulsent) apparaissent au hasard. Quand la tête en
  touche une : +1 au score et 2 anneaux de plus (maximum 80, puis on repart à 12). Clic = poser une pomme.
- Affiche le score et la longueur.

## Tâche 9 : texte qui se transforme [DONE]
- Dans le scénario 4, les mots défilent toutes les 5 s (IA2, MIAGE, EMSI, ARRIVE, P5.JS) ; les véhicules
  existants reçoivent les nouveaux points (on en ajoute ou on en retire si besoin) au lieu d'être recréés.
  Checkbox "Défilement" pour l'arrêter.
- Option arc-en-ciel : couleur de chaque véhicule selon la position x de son point.
- Clic = explosion : les véhicules proches du clic reçoivent une impulsion vers l'extérieur
  (maxSpeed temporairement ×3), puis reviennent à leur point avec arrive.

## Tâche 10 : formes enchaînées [DONE]
- Dans le scénario 5, menu "Forme" : grille 4×5, cercle, cœur (équation paramétrique du cœur), spirale,
  ou "Enchaîner les formes" (forme suivante après chaque envol).

## Tâche 11 : banc de poissons et requin [DONE]
- Nouveau scénario 7 dans le menu : « Banc de poissons ».
- Classe Fish extends Vehicle (fish.js) : petit poisson orienté selon la vitesse, queue qui ondule
  (vitesse d'ondulation proportionnelle à la vitesse du poisson).
- Classe Shark extends Vehicle (shark.js) : plus gros, plus lent en croisière, gris bleuté.
- Nourriture : la souris (ou des miettes posées au clic, qui coulent lentement). Les poissons font
  arrive dessus ; une miette touchée disparaît.
- Requin : automate à états RODE (wander) → CHASSE (arrive sur le poisson le plus proche dans son
  rayon de détection) → RODE. Un poisson touché est mangé (petites bulles), compteur affiché.
- Poissons : somme pondérée wArrive × arrive(nourriture) + wFlee × flee(requin) si le requin est
  dans leur rayon de peur, + séparation légère pour éviter qu'ils se superposent.
- Curseurs : nombre de poissons, rayon de peur, rayon de détection du requin, vitesse du requin,
  poids arrive / flee.
- Debug (D) : rayon de peur de chaque poisson, rayon de détection et état du requin, vecteurs vitesse.
- Fond océan (dégradé bleu, rayons de lumière, bulles qui montent).

# Améliorations du scénario 7 « Banc de poissons » (tâches 12 à 16)

Demandées par le propriétaire le 24 novembre 2026, mêmes dossier, branche et règles. Une tâche à la fois, avec sa validation entre chaque : ne pas commencer la tâche suivante sans son accord. Après la tâche 12, le propriétaire a demandé de réaliser les tâches 13 à 16 à la suite. Pour chaque tâche : commentaires en français, debug (D) à jour, HANDOFF.md, CHANGELOG.md, README.md et marqueurs mis à jour, un commit par tâche, aucune erreur dans la console, 60 images/s avec 150 poissons.

## Tâche 12 : un vrai banc (flocking de Reynolds) [DONE]
- Ajoute alignment() et cohesion() dans Vehicle (rayon de voisinage réglable), en plus de separation().
- Poissons : wSep × separation + wAlign × alignment + wCoh × cohesion + wArrive × arrive(nourriture)
  + wFlee × flee(requin). Curseurs pour les trois nouveaux poids et le rayon de voisinage.
- Sans nourriture (souris hors du canvas), le banc nage ensemble en wander au lieu de s'arrêter.
- Debug (D) : rayon de voisinage d'un poisson sélectionné au clic + lignes vers ses voisins.
- Formules et écarts au cours dans ARCHITECTURE.md.

## Tâche 13 : un requin et des poissons plus malins [DONE]
- Le requin utilise pursue (prédiction de la position du poisson) au lieu d'arrive en CHASSE.
- Les poissons utilisent evade (fuite de la position future du requin) au lieu de flee.
- Nouvel état DIGESTION après un repas : le requin ralentit (wander lent) pendant 3 s puis revient
  à RODE. Barre de faim au-dessus du requin : plus il a faim, plus il chasse vite.
- Checkbox « Comparer » : affiche le taux de capture (poissons mangés / minute) pour arrive vs pursue.

## Tâche 14 : écosystème proies / prédateurs [TODO]
- Les poissons qui mangent des miettes grandissent (r augmente) ; à une taille seuil, ils se
  reproduisent (2 petits poissons) et reviennent à leur taille normale. Population maximale réglable.
- Les miettes tombent aussi toutes seules (fréquence réglable).
- Graphique en direct (réutilise SpeedGraph ou une classe proche) : nombre de poissons et faim du
  requin sur les 30 dernières secondes, pour voir les cycles proies / prédateurs (Lotka-Volterra).
- Option 2 requins.

## Tâche 15 : décor qui compte [TODO]
- Rochers (Obstacle extends Vehicle, immobiles) : comportement avoid() pour poissons et requin.
- Algues qui ondulent : un poisson caché dans les algues est invisible pour le requin
  (exclu de poissonLePlusProche).
- boundaries() (containment de Reynolds) à la place de edges() : on reste dans l'aquarium.

## Tâche 16 : mode jeu [TODO]
- Checkbox « Jouer » : le joueur dirige un poisson (PlayerFish extends Fish, arrive sur la souris),
  doit manger des miettes et survivre ; le requin le chasse en priorité quand il est proche.
- 3 vies, score = miettes mangées + temps survécu, meilleur score dans localStorage, R pour rejouer.
