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

## Nouvelle série : tâches 9 à 14

Consigne actuelle : une tâche à la fois, validation du propriétaire entre chaque tâche, un commit par tâche sur `avions`. Debug D, commentaires français, HANDOFF et CHANGELOG à jour, console sans erreur.

## Tâche 9 : le bombardier [DONE]
- Bomber extends Vehicle dans bomber.js : gros avion lent à quatre moteurs, wander en PATROUILLE.
- Rayon de détection réglable. Une cible détectée déclenche BOMBARDEMENT et un largage toutes les 1,5 s (cadence réglable).
- Petite animation d’ouverture de trappe.

## Tâche 10 : les missiles à tête chercheuse [DONE]
- Missile extends Vehicle dans missile.js : vitesse initiale du bombardier, puis pursuePerfect sur la cible, repli pursue si nécessaire.
- Plus rapide mais moins maniable (maxForce faible), carburant limité à 3 s (réglable). À sec, cesse la poursuite, tombe et explose, puis est retiré du tableau.
- Fumée grise qui grossit et s’efface. Curseurs vitesse, force, carburant et cadence de tir.

Réalisation : Missile extends Vehicle (missile.js), automate GUIDAGE → CHUTE → EXPLOSE. Le missile part avec la vitesse du bombardier, poursuit sa cible avec pursuePerfect (repli interne sur pursue avec T = distance / maxSpeed) et reprend la cible la plus proche si la sienne disparaît. Carburant de 3 s mesuré avec deltaTime ; à sec, vitesse désirée verticale (chute) pendant 1,2 s puis explosion. Smoke extends Particle : fumée grise qui grossit et s’efface. Les missiles explosés sont retirés du tableau. Curseurs : vitesse max (7), force max (0,12), carburant (3 s), cadence de tir (1,5 s). Debug : état, jauge de carburant, ligne et point d’interception.

## Tâche 11 : la défense de la cible [DONE]
- Cible poursuivie par un missile : clignotement rouge, texte « ⚠ MISSILE », evade sur le missile le plus proche (inversion de la vitesse désirée).
- Flare extends Vehicle : trois leurres si missile à moins de 150 px, recharge de 5 s ; chute en arc et lueur.
- Un missile détectant un leurre plus proche que sa cible fait seek vers lui.
- Trois points de vie avec barre. À zéro : vrille, fumée et écrasement.

Réalisation : PlaneTarget gagne les états ALERTE et VRILLE (priorité VRILLE > ALERTE > FUITE > CROISIERE). Un missile en GUIDAGE qui la vise déclenche ALERTE : voile rouge et « ⚠ MISSILE » clignotant toutes les 125 ms, evade sur le missile le plus proche (inversion de la vitesse désirée, poids 1,5) avec les boosts de fuite. Flare extends Vehicle (flare.js) : salve de 3 leurres si le missile est à moins de 150 px, recharge de 5 s ; éjection latérale puis chute en arc par une force vers (0, 2,5), lueur radiale pulsée, combustion de 2,5 s. Un missile qui voit un leurre dans son rayon (220 px), plus proche que sa cible, passe en LEURRE (seek vers le leurre) ; s’il l’atteint, il explose sans dégât (compté esquivé) ; si le leurre s’éteint, il reprend sa cible. Trois points de vie avec barre (vert, orange, rouge) ; à zéro, VRILLE : direction désirée tournant à 7 rad/s avec piqué, fumée noire, rotation et rétrécissement du dessin, puis écrasement après 2,5 s, grosse explosion et nouvelle cible. Debug : cercle de déclenchement des leurres, lien cible → missile, ligne pointillée missile → leurre.

## Tâche 12 : explosions et effets [DONE]
- Couches de Particle extends Vehicle : flash blanc, feu orange, fumée et débris ; onde de choc grandissante et secousse proportionnelle à la taille.
- Option jour/nuit : ciel sombre et lueurs des réacteurs, missiles et leurres la nuit.

Réalisation : emitExplosion(source, taille) superpose Flash (éclair blanc de 160 ms), Shockwave (anneau qui grandit jusqu’à 90 px × taille en 450 ms), Fireball (18 × taille particules jaune → orange → rouge), Debris (10 × taille éclats qui tournent et retombent par une force vers (0, 3)) et Smoke (10 × taille bouffées sombres), tous Particle extends Vehicle, une classe par fichier. Tailles : missile 0,6, missile à sec 0,5, interception 1, écrasement 1,6. Secousse d’amplitude 6 px × taille pendant 160 + 140 × taille ms ; une explosion plus faible ne réduit pas une secousse en cours. Case Nuit : ciel bleu nuit avec étoiles fixes, nuages assombris, lueurs additives (drawGlow, mode lighter) sur la post-combustion du chasseur, les moteurs du bombardier, les missiles, les leurres, les boules de feu et les feux de navigation des avions de ligne.

## Tâche 13 : escadrille et escorte [DONE]
- Trois à cinq chasseurs en V derrière un leader : arrive sur des points décalés, puis séparation de la formation pour attaquer une cible détectée.
- Optionnel : escorte alliée bleue protégeant la cible et poursuivant les missiles.

Réalisation : Vehicle reçoit arrive (cours 3-Arrival : vitesse désirée proportionnelle à la distance dans le rayon de freinage) et separation (somme des unitaire(p − pVoisin) / d). Squadron (squadron.js, coordinateur non dessiné) crée un leader et 2 à 4 ailiers SquadronFighter extends Attacker (escadrille de 3 à 5, curseur). Points du V : rang k = ⌈i / 2⌉, décalage local (−55 k, ±44 k) tourné selon le cap du leader. En FORMATION, le leader fait wander à 3,5 px/image ; chaque ailier fait arrive sur son point anticipé de vLeader × (rayon / vMax) images, ce qui compense le retard d’arrive vers un point mobile (offset pursuit), plus separation ; à travers les bords, il vise l’image la plus proche du point. Dès qu’un membre voit une cible dans son rayon, ATTAQUE pour tous : chacun fait pursuePerfect sur la cible la plus proche de lui, avec separation, et la formation se disperse. Escorte optionnelle : 2 Escort extends Attacker bleus en PROTECTION (arrive sur un poste à 70 px sur le côté de la première cible) ou INTERCEPTION (pursuePerfect sur le missile le plus proche de la cible dans 260 px) ; au contact, le missile est détruit. Cases Escadrille et Escorte ; debug : états, points du V, postes de garde.

## Tâche 14 : mode jeu [DONE]
- Accueil : Mode démo / Mode survie.
- Survie : cible pilotée avec arrive vers la souris ; clic droit ou espace pour les leurres.
- Nombre de bombardiers croissant avec le temps. Score : durée de survie + missiles esquivés.
- Meilleur score dans localStorage, fin de partie avec bouton Rejouer et touche R.

Réalisation : Écran d’accueil (la démo tourne derrière) avec Mode démo et Mode survie, et le meilleur score. Mode survie : PlayerPlane extends PlaneTarget (playerPlane.js), seul avion en vol, anneau doré ; états PILOTE et ALERTE avec arrive vers la souris (rayon de freinage 90 px, 5,5 px/image), VRILLE héritée. Leurres à la demande, clic droit (menu contextuel bloqué) ou Espace, avec la recharge de 5 s. Ni chasseur, ni escadrille, ni escorte ; un bombardier au départ puis un de plus toutes les 20 s, apparu sur un bord loin du joueur, jusqu’à 6. Score = 10 points par seconde de survie (deltaTime) + 50 par missile esquivé. À l’écrasement : écran « Abattu ! » avec durée, missiles esquivés, score, meilleur score (localStorage, accès protégés), boutons Rejouer et Menu ; R relance la survie. Bandeau : temps, score, PV, recharge des leurres, bombardiers, esquivés, record.

## Série « rendu professionnel » : tâches 15 à 21

Consigne : même dossier, branche `avions`, mêmes règles. Une tâche à la fois, validation du propriétaire entre chaque, un commit par tâche, commentaires en français, debug D à jour, HANDOFF et CHANGELOG à jour, console sans erreur. La tâche 9 était déjà terminée (avec les tâches 10 à 14) quand cette série a été ajoutée.

## Tâche 15 : physique d’avion réaliste [DONE]
- Roulis : chaque avion s’incline dans les virages selon la force latérale (produit vectoriel entre la direction et la force appliquée) ; le dessin est aplati sur l’axe des ailes selon l’angle de roulis, lissé avec lerp.
- Altitude simulée : propriété altitude ; l’ombre s’écarte et rétrécit quand l’avion monte.
- Décrochage : sous une vitesse minimale, maxForce est réduite. Un virage serré fait perdre de la vitesse.

Réalisation : Les avions (PlaneTarget et PlayerPlane, Attacker et ses sous-classes, Bomber) ont isAircraft. Dans Vehicle.applyForce : force latérale = produit vectoriel u × F = ux·Fy − uy·Fx (u = unitaire(vel)), accumulée sur l’image ; traînée de virage −u × turnDrag × |u × F| (0,25 par défaut, curseur) ; décrochage sous stallSpeedRatio × maxSpeed (0,35, curseur) avec force bornée à maxForce × 0,3. Dans update : roulis visé = maxRoll (60°) × latérale / maxForce borné, lissé par lerp avec k = 1 − (1 − 0,12)^(dt × 60) ; altitude lissée vers une altitude visée (cible 90, chasseur 70 puis 30 en piqué d’attaque, bombardier 150, escadrille 80, escorte 85, joueur 100, 0 en vrille). applyAttitude() dans chaque show : échelle 1 + 0,0015 × altitude puis aplatissement cos(roulis) (≥ 0,2) sur l’axe des ailes. Ombre décalée de (8 + 0,25 alt, 10 + 0,35 alt), réduite par 1 / (1 + alt / 150), plus pâle en altitude. Debug : roulis, altitude, vitesse et « DÉCROCHAGE » sous chaque avion.

## Tâche 16 : navigation proportionnelle des missiles [TODO]
- Vehicle.proportionalNavigation(target, N) retourne une force : accélération latérale = N × vitesse de rapprochement × vitesse de rotation de la ligne de visée (N réglable de 2 à 5), formule commentée.
- Choix du guidage des missiles : pursue / pursuePerfect / navigation proportionnelle, avec le taux de réussite de chacun à l’écran.

## Tâche 17 : caméra et profondeur [TODO]
- Caméra qui suit l’action avec lerp (translate/scale avant le monde), zoom pendant les combats, dézoom au calme ; touche C pour l’activer ou la désactiver.
- Parallaxe : sol, nuages bas et nuages hauts à des vitesses différentes.
- Fond dessiné une seule fois avec createGraphics().

## Tâche 18 : effets visuels de jeu vidéo [TODO]
- blendMode(ADD) pour flammes, explosions, leurres et traînées des missiles.
- Fumée réaliste : particules qui grossissent, s’effacent et dérivent avec un bruit de Perlin.
- Tremblement « trauma » par bruit de Perlin, décroissant avec le temps.
- Hit stop de 50 ms à chaque impact, ralenti de 0,5 s à chaque interception.
- Sprites d’avions vus de dessus (assets/images/, libres de droits, crédits dans le README), repli sur les formes géométriques.

## Tâche 19 : HUD de cockpit [TODO]
- Réticule de verrouillage qui se resserre et passe du jaune au rouge (« LOCKED »).
- Mini-radar avec balayage circulaire (ennemis en rouge, alliés en vert).
- Flèches au bord de l’écran vers les avions hors champ.
- Barres de vie animées (la partie perdue diminue en douceur).

## Tâche 20 : son spatialisé [TODO]
- p5.sound : pan() selon la position, volume selon la distance, Doppler sur les missiles (rate() selon la vitesse relative), moteur en boucle, sirène d’alerte, explosions.
- Démarrage au premier clic (userStartAudio()), mute par la touche M et une case synchronisée.

## Tâche 21 : optimisation [TODO]
- Pools d’objets pour les particules et les missiles.
- Mouvement basé sur deltaTime ; compteur FPS en debug.
- Au moins 50 FPS avec 10 cibles, 3 bombardiers et 200 particules.
