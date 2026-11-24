# Combat aérien · PursueEvade

Branche de travail `avions`. Plan proposé le 24 novembre 2026, validé le 24 novembre 2026. Réalisation par tâche avec vérification navigateur et commit local. Le propriétaire a autorisé ensuite la réalisation de toutes les tâches restantes.

## Tâche 0 : réglages [DONE]
- Utilise la variable sliderVitesseMaxCible déjà déclarée dans sketch.js pour le curseur
  "Vitesse max cible" (0 à 15, step 0.1).
- Curseurs : vitesse max attaquant (0 à 20, step 0.1), force max attaquant (0 à 2, step 0.01),
  force max cible (0 à 2, step 0.01), rayon de détection cible (20 à 300), rayon de détection
  attaquant (50 à 500), nombre de cibles (1 à 10). Chaque curseur a un label et affiche sa valeur.
- Panneau en haut de l'écran, semi-transparent, repliable comme un accordéon.
- Debug : touche D en toggle + checkbox synchronisée.
- Checkbox "Poursuite parfaite" pour passer de pursue() à pursuePerfect() en direct.

## Tâche 1 : l'avion cible [DONE]
- Classe PlaneTarget extends Target (planeTarget.js) : avion de ligne (fuselage, ailes, dérive),
  orienté selon vel.heading(), couleur claire.
- Il se déplace avec wander et réapparaît de l'autre côté de l'écran (edges()).
- Cercle de détection visible en mode debug.

## Tâche 2 : l'avion attaquant [DONE]
- Classe Attacker extends Vehicle (attacker.js) : avion de chasse (ailes en flèche, rouge sombre),
  orienté selon la vitesse, plus rapide que la cible.
- Cercle de détection. Automate à états : PATROUILLE (wander) → ATTAQUE (dès qu'une cible entre dans
  son cercle) → PATROUILLE (cible perdue ou détruite).
- En ATTAQUE, il vise la cible la plus proche (cibleLaPlusProche existe déjà) avec pursuePerfect().

## Tâche 3 : la poursuite parfaite et le point d'interception [DONE]
- Explique en commentaire chaque ligne de pursuePerfect() : rapport des vitesses, angle de la cible,
  angle de visée (loi des sinus), distance de prédiction, point d'interception.
- Gère les cas où le calcul échoue (asin hors de [-1, 1], cible plus rapide, vitesse nulle, division
  par zéro) : repli sur pursue avec une prédiction T = distance / maxSpeed.
- Animation du point d'interception : cercle qui pulse + viseur en croix, ligne verte attaquant → point,
  flèche rouge de la vitesse de la cible. Texte "LOCK ON" au-dessus de la cible au début de l'attaque.

## Tâche 4 : la fuite de la cible [DONE]
- Termine le TODO de sketch.js : si l'attaquant entre dans le cercle de détection de la cible, elle fait
  evade (fuite avec prédiction) et accélère temporairement (maxSpeed et maxForce augmentés).

## Tâche 5 : l'interception [DONE]
- Si distance attaquant-cible < somme des rayons : explosion (classe Particle extends Vehicle, particules
  qui s'éloignent et s'effacent), petit tremblement de l'écran, puis la cible réapparaît ailleurs.
- Compteurs à l'écran : interceptions et temps moyen d'interception.

## Tâche 6 : comparaison pursue / pursuePerfect [DONE]
- Second attaquant "fantôme" (semi-transparent, autre couleur) qui utilise pursue simple sur la même
  cible. Checkbox pour l'afficher ou le masquer. Affichage du temps d'interception de chacun, pour
  montrer que pursuePerfect intercepte plus vite.

## Tâche 7 : animations [DONE]
- Traînées de condensation derrière les avions (longueur limitée, qui s'effacent).
- Flamme de post-combustion de l'attaquant, plus longue en mode ATTAQUE.
- Ombre des avions au sol, balayage radar autour de l'attaquant en mode PATROUILLE.
- Fond : ciel avec des nuages qui défilent.

## Tâche 8 : finitions [DONE]
- En debug : état de l'automate affiché au-dessus de chaque avion, tous les cercles et vecteurs.
- Clic souris : place l'attaquant à la position de la souris (comme le code actuel).
- Touche R : relancer. Aucune erreur dans la console.


Note de réalisation : le propriétaire autorise désormais toutes les tâches sans validation intermédiaire. La comparaison mesure les temps réels ; elle ne suppose pas que la poursuite parfaite gagne toujours.

Correction après validation : wander utilise un angle de cercle en repère monde pour éviter les rotations serrées ; tâches 1 et 8 revérifiées, marqueurs DONE conservés.
