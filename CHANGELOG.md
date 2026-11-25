# Historique

## 2026-11-25 · Berger des Saisons · Étape 9 · Accueil, année du berger, bilan

- Accueil : « L’année du berger » (les quatre saisons, troupeau = survivants de la saison précédente) ou « Choisir une saison » (record et étoiles) ; touches 1 à 4 ; fondus.
- Bilan de fin d’année (sauvés, perdus, temps, étoiles) et meilleur bilan gardé dans le navigateur.
- Corrections : plus aucun animal coincé derrière l’enclos, dans un coin ou contre la bergerie ; plus d’avertissement « divide by 0 ».
- Brouillon du README final. compare-prof.sh OK ; Chrome headless sans erreur ni avertissement. Aucun push.

## 2026-11-25 · Berger des Saisons · Étape 8 · Décor animé et Hiver

- Décor animé dans toutes les saisons, sans image externe : arbres obstacles qui se balancent, bergerie et sa fumée, ombres selon la saison ; pluie fine et brouillard en automne ; neige, glace qui scintille en hiver. Case « Décor animé » en vision IA.
- Winter : glace (on glisse), vent en rafales (MODIF), congères, nuit autour du chien, lanterne de la bergerie, loup solitaire dont on ne voit que les yeux.
- 60 images/s avec 60 moutons et tous les effets. compare-prof.sh OK ; Chrome headless sans erreur ni avertissement. Aucun push.

## 2026-11-25 · Berger des Saisons · Étape 7 · Automne (loups)

- Autumn : protéger 2 minutes (porte fermée), puis rentrer le troupeau ; pertes, défaite à 35 %, étoiles selon les pertes ; feuilles.
- Wolf (une classe, trois rôles dans CONFIG) : wander, pursuePerfect du mouton isolé, fuite du chien et de l’aboiement ; jamais dans l’enclos.
- evade corrigé (MODIF) ; moutons en evade face aux loups par la propagation de la peur.
- Le bélier n’entre dans l’enclos que poussé par le chien : sans chien, aucune victoire.
- compare-prof.sh OK ; Chrome headless sans erreur ni avertissement. Aucun push.

## 2026-11-25 · Berger des Saisons · Retour du chemin en pointillés

- Vision IA de l’été : segment de retour du chemin fermé en pointillés gris (Path.display, MODIF d’affichage seulement) et légende.

## 2026-11-25 · Berger des Saisons · Étape 6 · Été (transhumance)

- Summer : sentier suivi par le bélier (Path et follow de 5-3), arrêt 120 px avant la porte ; le chien fait entrer le bélier.
- Pont en file indienne (commutation, cible 22 px derrière le précédent dans l’axe) ; rivière lente à courant (MODIF), rives de roseaux, gué en aval.
- Abeilles en wander autour de deux ruches, fuies par les moutons (menace transmise par la peur).
- « Saison suivante » du printemps vers l’été ; compare-prof.sh OK ; Chrome headless sans erreur ni avertissement. Aucun push.

## 2026-11-25 · Berger des Saisons · Fusion upstream et correction de flee

- Fusion de upstream/main refaite proprement (common/vehicle.js, 6-ObstacleAvoidance, 5-3, REPO_BRUNO_VASSELLE).
- flee corrigé (MODIF) : la vitesse désirée est inversée, plus la force ; recul à l’aboiement quand le troupeau marchait vers le chien 41-77 px → 72-105 px.

## 2026-11-25 · Berger des Saisons · Corrections après le Printemps

- Clés localStorage de test (`?test`) : les tests n’écrivent plus jamais dans les vrais records.
- Places vérifiées en partie réelle ; capture de victoire après 10 s de simulation.
- « Commencer » replie le panneau de réglages.
- Test de fuite robuste (fenêtre d’1 s, 8 essais, médianes) ; limite du flee du cours documentée.

## 2026-11-25 · Berger des Saisons · Étape 5 · Printemps

- Season / Spring ; pré fleuri (12 fleurs) ; pétales en pluie et en gerbe (40 au plus, descente MODIF).
- Carte de départ « Commencer » ; objectif dans le HUD ; écran de victoire du niveau avec étoiles et record du printemps.
- Séparation adoucie pendant le broutage (réussite 55 % → 97 %) ; correctif de l’enregistrement des réglages.
- compare-prof.sh OK ; Chrome headless sans erreur ni avertissement (trois passages). Aucun push.

## 2026-11-25 · Berger des Saisons · Calques de la vision IA

- Cases par calque dans la vision IA ; repères d’avoidCorrige masqués par défaut (condition de calque seulement, MODIF).
- Marques de personnalité en losange ; légende mise à jour.
- Tests stabilisés ; trois passages consécutifs sans erreur ni avertissement.

## 2026-11-25 · Berger des Saisons · Étape 4 · Aboiement et personnalités

- Aboiement au clic gauche ou Espace : onde BarkWave, panique 1 s (vitesse × 1,3), recharge 3 s.
- Personnalités courageux / peureux / paresseux par paramètres (40/20/20/20 %) ; courageux à laine sombre.
- Propagation de la peur entre voisins (facteur 0,6, MODIF).
- compare-prof.sh OK ; Chrome headless sans erreur ni avertissement. Aucun push.

## 2026-11-25 · Berger des Saisons · Clôture en bois et buissons

- Post extends Obstacle : piquets et planches en bois ; Bush extends Obstacle : buissons des coins.
- Le show() d’Obstacle (professeur) reste celui des obstacles posés au clic droit.

## 2026-11-25 · Berger des Saisons · Étape 3 · Clôture, obstacles et fleurs

- Obstacle extends Vehicle (show du professeur) ; clôture de 84 piquets, porte de 120 px seule entrée, contrainte de collision sur les piquets (0 traversée mesurée, 97 sans).
- avoidCorrige (dossier 6, inchangé) pour tous les animaux, rayons par espèce dans CONFIG ; 4 buissons dans les coins.
- Chien : arrive 0,5, avoid 3, separate 0,2, boundaries 3.
- Clic droit pour poser/retirer un obstacle, bouton « Retirer les obstacles » ; fleurs broutées par les moutons calmes.
- Records et sauvegardes sur de nouvelles clés. compare-prof.sh OK ; Chrome headless sans erreur. Aucun push.

## 2026-11-24 · Berger des Saisons · Retouches avant l’étape 3

- Bouton « Effacer le record ».
- Vecteurs de la vision IA plus courts (×80) et curseur « Longueur des vecteurs ».
- Panneau compact sur 6 colonnes : il couvre 23 % du pré une fois ouvert.

## 2026-11-24 · Berger des Saisons · Étape 2 · Le bélier et l’enclos

- Ram extends Sheep : wander, fuite du chien ; zone avant, place de formation et update copiés de cockroachLeader.js.
- Suivi du leader : règle du soldat de cockroachSoldier.js (`Sheep.leaderFollowing`, MODIF annotées) ; tous les moutons visent la place 48 px derrière le bélier, le flocking les répartit, flee × 1,6 dans le cercle avant.
- Lamb extends Sheep : arrive(mère.pos, d), d = 20 px réglable, 0 à 10 agneaux.
- Enclosure (classe simple) : porte, places en grille, commutation vers « place » à l’entrée. HerdRound : compteur, chronomètre, victoire, meilleur temps dans localStorage.
- compare-prof.sh OK (23 identiques, 13 adaptations) ; Chrome headless sans erreur, 60 images/s. Murs solides prévus à l’étape 3. Aucun push.

## 2026-11-24 · Berger des Saisons · Étape 1 · Le chien et le troupeau

- Dog extends Vehicle : arrive vers la souris, sprint Maj, endurance et repos, barre d’endurance ; garde boundaries.
- Sheep extends Vehicle : separation, align, cohesion (7-Boids), flee (1-Seek) multiplié par la proximité du chien (`// MODIF`, listé dans l’inventaire et le rapport), boundaries (6). 10 à 60 moutons en direct.
- Panneau superposé à 70 % d’opacité, accordéon replié ; cercle de freinage au bon diamètre (`// MODIF`, affichage seulement).
- Enregistrer/Restaurer : chien et troupeau via BehaviorManager.save/load. Vision IA : « fuite » seulement quand elle domine.
- compare-prof.sh OK ; Chrome headless sans erreur, 60 moutons à 60 images/s. Aucun push.
- Branche `arrival` : correctif du merge appliqué (`f5a133a`), vérifié sans erreur.

## 2026-11-24 · Dépôt · Réparation du merge upstream

- Le merge `e0db8bb` avait laissé des marqueurs de conflit dans 18 fichiers.
- `2-PursueEvade/`, `3-Arrival/` et `.github/copilot-instructions.md` restaurés depuis `4bf996d` (version du propriétaire). Les solutions du professeur ajoutées par le merge restent dans ces dossiers, non chargées.
- `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `ARCHITECTURE.md`, `README.md` et `HANDOFF.md` fusionnés à la main : règles du propriétaire, règles du cours, notes sur le berger. Inventaire du README régénéré.
- Aucun marqueur restant ; syntaxe et Chrome headless sans erreur sur 2-PursueEvade et 3-Arrival. Aucun push.

## 2026-11-24 · Berger des Saisons · Étape 0 · Socle

- Nouveau dossier isolé `berger-des-saisons/` sur la branche `berger`, sans changement dans les exemples du professeur.
- Vehicle réunit les méthodes des dossiers 1 à 7 ; seek principal de 3-Arrival, seekOriginal/flee de 1-Seek, Path/follow/projection de 5-3-PathFollowingComplex ; boundaries conservée à l’identique.
- BehaviorManager : fonctions nommées, activation, poids, somme bornée, sauvegarde et restauration JSON via localStorage avec validation avant mutation.
- Scène 1280 × 720 : arrivée vers la souris, panneau repliable, vision IA D/TAB/checkbox, pause P et reprise R.
- Documentation française, diagramme Mermaid, spécification 0 à 9 et rubriques MON EXPERIENCE vides. Comparateur des sources et rapport : 21 éléments identiques, 11 adaptations explicitement documentées.
- Syntaxe et tests Chrome headless via Live Server réussis : arrivée/arrêt, limites, 36 appels de comportements, commandes et persistance ; aucune erreur console ou HTTP. Captures et résultats conservés dans le nouveau dossier.
- Étape 0 uniquement ; étapes 1 à 9 en attente. Aucun push.

## 2026-11-24 · Arrival · Tâche 16 · Mode jeu

- PlayerFish extends Fish : poisson du joueur à la souris, chassé en priorité par les requins.
- 3 vies, invulnérabilité de 2 s, score = 10 × miettes + secondes, meilleur score dans localStorage, R pour rejouer.
- Vérification Chrome via Live Server sans erreur de console, 60 images/s.

## 2026-11-24 · Arrival · Tâche 15 · Décor qui compte

- Rochers (Obstacle extends Vehicle) évités avec avoid() par les poissons et les requins.
- Algues qui ondulent (Seaweed extends Vehicle) : un poisson caché est invisible pour les requins.
- boundaries() du cours corrigée (renvoie la force, coins) et utilisée à la place de edges().
- Vérification Chrome via Live Server sans erreur de console, 60 images/s avec 150 poissons.

## 2026-11-24 · Arrival · Tâche 14 · Écosystème proies / prédateurs

- Poissons qui grandissent en mangeant et pondent 2 petits au seuil de taille ; population maximale réglable.
- Miettes qui tombent seules (fréquence réglable) ; option 2 requins.
- Graphique population / faim des requins sur 30 s (SpeedGraph avec titre et étiquette).
- Vérification Chrome via Live Server sans erreur de console, 60 images/s avec 150 poissons.

## 2026-11-24 · Arrival · Tâche 13 · Requin et poissons plus malins

- Requin : pursue en CHASSE, état DIGESTION de 3 s, barre de faim qui accélère la chasse.
- Poissons : evade de la position future du requin ; recherche de voisins unique (60 images/s avec 150 poissons).
- Case Comparer : requin arrive, taux de capture par minute et durée moyenne de chasse.
- Aquarium : la logique du scénario 7 sort de sketch.js ; pursue et evade du cours corrigés.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 12 · Flocking de Reynolds

- Vehicle : alignment() et cohesion() en plus de separation().
- Poissons : séparation + alignement + cohésion + arrive (ou wander sans nourriture) + flee ; 4 curseurs.
- Debug : rayon de voisinage et voisins du poisson sélectionné au clic.
- Vérification Chrome via Live Server sans erreur de console, 60 images/s avec 150 poissons.

## 2026-11-24 · Arrival · Tâches 12 à 16 inscrites

- Spécification complétée : flocking, pursue / evade et digestion, écosystème, décor, mode jeu, toutes `[TODO]`.

## 2026-11-24 · Arrival · Tâche 11 · Banc de poissons et requin

- Scénario 7 : Fish, Shark, Crumb, Bubble (tous Vehicle), fond océan pré-rendu.
- Poissons : arrive sur la nourriture + flee du requin dans le rayon de peur + separation ; requin RODE (wander) / CHASSE (arrive).
- Six curseurs, debug des rayons et de l’état du requin.
- Correction : la position du clic sur le canvas est lue dans l’événement (mouseX n’était pas encore à jour).
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 10 · Formes enchaînées

- Menu Forme au scénario 5 : grille 4 × 5, cercle, cœur (équation paramétrique), spirale.
- Enchaîner les formes : envol automatique, puis forme suivante quand les cibles ont quitté l’écran.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 9 · Texte qui se transforme

- Mots qui défilent toutes les 5 s en réutilisant les véhicules ; case Défilement.
- Option arc-en-ciel selon la position x du point ; explosion au clic avec impulsion, vitesse max ×3 puis retour.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 8 · Snake

- Apple extends Vehicle : pommes qui pulsent, apparition au hasard, clic pour en poser une.
- +1 point et 2 anneaux par pomme, retour à 12 anneaux au-delà de 80 ; score et longueur affichés.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 7 · Comparaison arrive / seek

- Fantôme gris « seek » au scénario 1, même départ et mêmes limites que le véhicule arrive.
- SpeedGraph : vitesses des 3 dernières secondes en direct, en haut à droite sous le panneau.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâches 7 à 11 inscrites

- Spécification complétée : comparaison arrive / seek, Snake, texte qui se transforme, formes enchaînées, banc de poissons et requin, toutes `[TODO]`.

## 2026-11-24 · Arrival · Tâche 6 · Animations

- Traînée de longueur limitée, bleue quand le véhicule est lent, orange quand il est rapide.
- Pulsation et onde à l’arrivée sur la cible ; option d’effet psychédélique (fond semi-transparent).
- Scénario 6 : points aléatoires renouvelés toutes les 3 s ou au clic.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 5 · Grille de 20 cibles

- 20 Target en 4 lignes de 5, véhicule n°i en arrive sur la cible n°i, taille des cibles réglable jusqu’à invisible.
- Variante : setTimeout de 2 s après l’arrivée de tous, puis Target.launch() ; minuteur annulé à la relance ou au changement de scénario.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 4 · Le texte

- RoundVehicle ; creerCiblesTexte() avec font.textToPoints(), texte centré et adapté à la largeur.
- Champ Texte, départ aléatoire, fuite près de la souris puis retour au point ; curseur Rayon de fuite.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 3 · Formations

- Formation : leader en arrive sur la souris, 5 suiveurs en arrive anticipé sur des places tournant avec le leader.
- Menu V, ligne, cercle, carré avec transition douce des places.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 2 · Le serpent

- Snake : tableau de Vehicle, tête en arrive sur la souris, anneaux en arrive sur le précédent à la distance d.
- Liens transparents arrondis de la largeur des anneaux, anneaux décroissants, yeux orientés, langue.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 1 · Deux véhicules

- Scénario 1 : un véhicule fait arrive sur la souris, le second arrive sur le premier à la distance d.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Arrival · Tâche 0 · Corrections et réglages

- Cercle de freinage dessiné avec son diamètre, `flee` qui inverse la vitesse désirée, garde de `arrive` quand `d` atteint le rayon.
- Panneau en accordéon semi-transparent : 5 curseurs, case Debug synchronisée avec D, menu des scénarios, Relancer/R.
- `Target` dans `target.js`, paramètres dans `config.js`, scénario 0 (code de départ du cours).
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 15 · Physique d’avion réaliste

- Roulis selon la force latérale (produit vectoriel), lissé par lerp, dessin aplati sur l’axe des ailes.
- Altitude simulée par type d’avion et par état ; ombre décalée et réduite avec l’altitude.
- Décrochage sous une vitesse minimale (force réduite) et perte de vitesse en virage serré ; deux curseurs.
- Tâches 15 à 21 ajoutées à la spécification. Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 14 · Mode jeu

- Écran d’accueil Mode démo / Mode survie.
- PlayerPlane extends PlaneTarget : arrive vers la souris, leurres au clic droit ou à Espace.
- Bombardiers de plus en plus nombreux, score temps + missiles esquivés, meilleur score dans localStorage, écran de fin avec Rejouer et R.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 13 · Escadrille et escorte

- Vehicle : arrive et separation.
- Squadron et SquadronFighter : formation en V par arrive anticipé, séparation et attaque dès qu’une cible est vue ; taille de 3 à 5.
- Escort : escorte bleue qui garde la première cible et abat les missiles.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 12 · Explosions et effets

- Explosion en couches : Flash, Shockwave, Fireball, Debris et Smoke, tous Particle extends Vehicle.
- Secousse proportionnelle à la taille de l’explosion.
- Option Nuit : ciel étoilé, nuages sombres, lueurs des réacteurs, missiles, leurres et feux de navigation.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 11 · Défense de la cible

- Alerte missile : clignotement rouge, « ⚠ MISSILE », evade sur le missile le plus proche.
- Flare extends Vehicle : salve de 3 leurres sous 150 px, recharge 5 s, chute en arc et lueur ; missiles détournés vers un leurre plus proche.
- Trois points de vie avec barre, vrille avec fumée et écrasement puis nouvelle cible.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 10 · Missiles à tête chercheuse

- Missile extends Vehicle : vitesse initiale du bombardier, pursuePerfect avec repli, carburant 3 s, chute puis explosion, retrait du tableau.
- Smoke extends Particle : fumée grise qui grossit et s’efface.
- Curseurs vitesse, force, carburant et cadence ; compteurs missiles au but et esquivés.
- Vérification Chrome via Live Server sans erreur de console.

## 2026-11-24 · Avions · Tâche 1 terminée

- PlaneTarget extends Target : avion de ligne clair, orienté selon la vitesse, avec ailes, dérive, réacteurs et hublots.
- Wander dans Vehicle : cercle projeté, variation temporelle avec deltaTime, paramètres dans CONFIG, force pondérée.
- Passage aux quatre bords hérité de edges et cercle de détection hérité du debug.
- Vérification Chrome via Live Server : héritage, changement de cap, bornes de force/vitesse, quatre bords, réglages et debug ; aucune erreur de console. Tâche 1 DONE, tâche 2 en attente de validation.

## 2026-11-24 · Tâche 10 · Partie 1 · Le joueur et la course

- Ajout des 6 parties « rendre le jeu amusant » dans la spécification (tâches 10 à 15).
- `Player` (magenta, flèche au-dessus) piloté par `arrive` vers la souris.
- Neige profonde : vitesse maximale divisée par 2 hors de la piste, pour le joueur et les IA.
- `Race` : départ arrêté avec compte à rebours 3, 2, 1, GO, chrono, tour actuel, position, écran d’arrivée avec classement, temps et score, meilleur temps dans `localStorage`.
- Scénario 5 renommé « Course contre les IA ». Curseurs du nombre de tours et de la vitesse et de l’accélération du joueur.

## 2026-11-24 · Avions · Tâche 0 terminée

- CONFIG, sept curseurs avec valeurs, panneau translucide repliable, Debug/D synchronisés et bascule pursue/pursuePerfect.
- Cap des cibles maintenu par seek ; gardes du calcul de poursuite pour les valeurs limites ; dessin de diagnostic séparé des forces.
- Vérification Chrome via Live Server : curseurs, arrêt/reprise, 1–10 cibles, poursuite, debug, accordéon et fenêtre de 390 px ; aucune erreur de console.
- Tâche 0 marquée DONE ; attente de validation avant la tâche 1.

## 2026-11-24 · Préparation du chantier avions

- Création de la branche `avions` et lecture de l’exemple `2-PursueEvade`.
- Création de la spécification des tâches 0 à 8, toutes en attente de validation du plan.
- Ajout de l’autorisation de travail dans ce dossier aux instructions communes.

## 2026-11-24 · Tâche 9 · Corrections du circuit, décor, obstacles, course complète

- `follow` : prédiction proportionnelle à la vitesse, point visé à 50 px, force complète au-delà de 50 % du rayon, curseurs de prédiction, de distance visée et de poids.
- 15 skieurs par défaut, une couleur de veste chacun, départ en grille sur le circuit.
- Décor `Scenery` : ciel, montagnes enneigées, 90 sapins hors piste, fanions rouges et bleus.
- `Obstacle` : 3 sapins sur la piste, nouveau sapin au clic, évitement `avoid` (ahead/ahead2) avec curseurs.
- Scénario 5 · Course complète.

## 2026-11-23 · Tâche 8 · Circuit fermé

- Ajout de `Path` : circuit fermé de 13 points avec ligne droite, virages et chicane, mis à l’échelle du canvas, piste blanche bordée de bleu clair et damier de départ.
- Ajout de `follow(path)` dans `Vehicle` : prédiction à 25 px, projection scalaire sur le segment le plus proche, point visé pris modulo la longueur du circuit.
- Ajout du scénario 4, du compteur de tours protégé contre les allers-retours sur la ligne et des curseurs du rayon de piste et du poids Follow.
- Debug : ligne centrale en pointillés, positions prédites, points projetés et points visés.

## 2026-11-23 · Tâche 7 · Thème hiver, neige et ski

- Piste enneigée pré-rendue et palette de debug lisible sur fond clair.
- `Snowflake` : gravité, `wander` pour le vent, `flee` depuis la souris, profondeur (taille, vitesse, opacité) et réapparition en haut.
- `Skier` : sprite SVG orienté selon la vitesse avec forme de secours, inclinaison proportionnelle à la force latérale et traces de skis qui s’effacent.
- `SnowParticle` : gerbe dans les virages serrés et les freinages, au-delà d’un seuil réglable.
- Curseurs du nombre de flocons, du vent et du seuil de gerbe, et case des effets d’hiver.
- Sprite du skieur dessiné pour le projet (CC0), crédits dans le README.

## 2026-11-23 · Tâche 6 · Scénarios

- Ajout du menu déroulant des scénarios, avec une description du scénario actif.
- Scénario 1 : les vaisseaux suivent la souris avec `arrive`, et une croix repère le pointeur.
- Scénario 2 : marche aléatoire avec un nouveau cap toutes les 4 s, mesuré en secondes, puis `pursue` sur la cible détectée. Les cibles ne fuient pas.
- Scénario 3 : les cibles fuient avec `evade` et l’endurance de la tâche 4.
- Curseurs du poids Arrive, du freinage, du poids et de l’intervalle de la marche aléatoire. Retrait des réglages Wander des vaisseaux.

## 2026-11-23 · Tâche 5 · Musique et effets sonores

- Ajout de p5.sound 1.0.1 en local, reprise des exemples du cours, et de `SoundManager`.
- Musique de fond en boucle activée au premier clic ou à la première touche, avec le message « Cliquez pour activer le son ».
- Effets pour la touche, la mort et le début de fuite d’une cible, avec une vitesse de lecture entre 0,9 et 1,1, 3 copies par effet et 6 voix au plus.
- Curseurs de volume de la musique et des effets, case de sourdine synchronisée avec la touche M.
- Sons synthétisés sous licence CC0 par `projet/tools/generate_sounds.py`, crédits dans le README.
- Ajout des marqueurs `[DONE]`, `[CURRENT]` et `[TODO]` dans la spécification.

## 2026-11-23 · Précisions sur les cibles

- Regroupement des paramètres dans l’objet `CONFIG` (`config.js`), source des valeurs initiales des curseurs.
- Vaisseaux : `pursue` vers la cible détectée avec horizon `n` réglable, `wander` sans cible et `separation` entre vaisseaux, combinés par somme pondérée aux poids réglables.
- Cibles : `evade` par inversion de la vitesse désirée pendant la fuite et `wander` sinon, avec poids et horizon réglables.
- Automate d’endurance `NORMAL`, `FUITE`, `EPUISEE`, `RECUPERATION`, avec une couleur de barre par état.
- Contact lorsque la distance est inférieure au rayon de la cible, réapparition et invulnérabilité clignotante de 0,5 s mesurée en secondes.
- Bonus : explosion de particules (`Particle`, sous-classe de `Vehicle`), compteur de cibles tuées et touche R pour relancer.
- Retrait du menu des six modes, du repère en croix, du poids unique et du rayon de freinage, remplacés par les poids de chaque comportement.

## 2026-11-23 · Cibles multiples, endurance et vie

- Ajout de `Target`, avec apparence et déplacement aléatoires, rebonds et population réglable de 0 à 20.
- Ajout de la détection de la cible la plus proche, des cercles de perception et des réglages de fuite.
- Ajout de l’endurance (2 s de fuite, 1 s de recharge complète), des points de vie et du compteur de cibles vivantes.
- Traitement des impacts simultanés, repositionnement des survivantes et suppression des mortes.
- Vérification dans Chrome via Live Server des limites de population, de la détection, des rebonds, de la fuite, de la recharge, des impacts et des décès, sans erreur de console.

## 2026-11-23 · Réglages supplémentaires

- Ajout des curseurs de taille, poids du comportement, freinage, prédiction et paramètres Wander.
- Application des réglages aux vaisseaux présents et ajoutés ensuite, avec conservation lors des changements de mode.
- Regroupement du panneau en vaisseaux, comportements et halo arc-en-ciel.

## 2026-11-23 · Annulation de la tâche 3

- Annulation du commit `c208dc7` à la demande du propriétaire et retour à la scène précédente de 1 600 × 900 px.

## 2026-11-23 · Nouvel agrandissement

- Agrandissement du canvas et de son conteneur à 1 600 × 900 px, avec adaptation proportionnelle aux fenêtres étroites.

## 2026-11-23 · Aire de simulation

- Agrandissement du canvas à 1 200 × 680 px avec adaptation aux fenêtres étroites.

## 2026-11-23 · Spécification 1

- Ajout d’un accordéon semi-transparent pour régler la flotte et le halo arc-en-ciel.
- Synchronisation de la case Debug avec la touche D et affichage des vecteurs de vitesse en rouge.
- Vérification des interactions dans Chrome via Live Server sans erreur de console.

## 2026-11-23 · Étape 2

- Ajout de p5.js 1.7.0 en local et du socle `Vehicle` avec calcul des forces et somme pondérée.
- Ajout d’une scène de test pour six modes, avec affichage des repères via la touche `d`.
- Vérification sur Chrome via Live Server sans erreur de console.

## 2026-11-23 · Étape 1

- Ajout des instructions communes et de leurs renvois pour Claude, Gemini et Copilot.
- Documentation de l’architecture du jeu d’escorte, des formules de pilotage et des pratiques p5.js.
- Remplacement du README du fork et ajout d’un état de reprise couvrant les étapes 2 à 5.

## 2026-11-24 · Avions · Tâche 2 · Avion attaquant

Attacker dans attacker.js : chasseur rouge sombre, PATROUILLE avec wander et ATTAQUE sur la cible détectée la plus proche. Poursuite parfaite activée par défaut, bascule simple conservée. Vérification Live Server/Chrome : acquisition et perte de cible, aucune erreur. Tester en augmentant le rayon de détection. Autorisation reçue pour enchaîner toutes les tâches ; prochaine tâche : point d’interception.

## 2026-11-24 · Avions · Tâche 3 · Interception prédite

pursuePerfect commentée ligne par ligne avec la loi des sinus, gardes et repli T = distance/maxSpeed. Viseur pulsant, ligne verte, flèche rouge et LOCK ON temporisé avec millis. Chrome : vitesses nulles, cible plus rapide, plusieurs directions et dessin testés sans erreur. Tester près d’une cible en mode poursuite parfaite. Prochaine tâche : fuite.

## 2026-11-24 · Avions · Tâche 4 · Fuite des cibles

flee et evade inversent désormais la vitesse désirée avant de soustraire vel. Les cibles fuient la position future du chasseur, puis retrouvent leurs paramètres de croisière au-delà de 1,6 rayon. Deux curseurs règlent les multiplicateurs de vitesse et de force. Chrome : formule flee, entrée en fuite et retour croisière vérifiés sans erreur. Tester en cliquant près d’un avion cible. Prochaine tâche : collisions et particules.

## 2026-11-24 · Avions · Tâche 5 · Interceptions et explosions

Particle extends Vehicle : explosion avec freinage et disparition temporelle. Collision à la somme des rayons, nouvelle cible aléatoire, grâce de 700 ms, secousse de 220 ms. Compteur et temps moyen depuis acquisition affichés. Chrome : collision, remplacement, score et particules vérifiés sans erreur. Tester en cliquant sur une cible après sa période de grâce. Prochaine tâche : comparaison des poursuites.

## 2026-11-24 · Avions · Tâche 6 · Comparaison des poursuites

Comparison lance un essai : chasseur parfait et fantôme bleu transparent en pursue simple, même position/vitesse et même cible. La cible conserve wander sans fuite pour ne favoriser aucun concurrent ; détection forcée pendant cet essai. Chaque temps est figé au premier contact, la cible est conservée ; délai maximal 20 s avec non interceptée. Un changement de réglage relance la mesure. Chrome : égalité initiale, deux chronos et désactivation vérifiés sans erreur. Activer Comparer avec le fantôme ; R sera ajouté aux finitions. Les résultats mesurés peuvent favoriser chaque méthode. Prochaine tâche : animations.

## 2026-11-24 · Avions · Tâche 7 · Animations aériennes

Ciel bleu et Cloud extends Vehicle pour les nuages entraînés par une force de vent. Vapor extends Particle pour des traînées qui dérivent, s’effacent et restent plafonnées à 500 fragments. Ombres, flamme de post-combustion amplifiée en attaque et balayage radar en patrouille, animations basées sur millis. Chrome : héritage des effets, émission et rendu sans erreur. Observer les avions quelques secondes, puis activer le fantôme. Prochaine tâche : finitions et validation globale.

## 2026-11-24 · Avions · Tâche 8 · Finitions et validation globale

R recrée les agents, remet les compteurs et effets à zéro et conserve CONFIG. D/checkbox synchronisés ; clic limité au canvas, essai comparatif réaligné après un clic. États, cercles de wander/détection, points de fuite et vecteurs visibles en debug. Treize curseurs avec poids et horizon. Tests Chrome/Live Server : classes, curseurs, zéro/reprise, plus proche cible, perte, flee, égalité des temps géométriques de la loi des sinus, contact, explosion, relance, comparaison, timeout, dix cibles pendant cinq secondes puis fantôme pendant cinq secondes, positions finies et effets bornés. Captures desktop 1280×800 et mobile 390×844 inspectées ; aucune erreur de console. Toutes les tâches 0 à 8 sont DONE. Travail terminé localement sur avions ; aucun push. Pour tester : ouvrir 2-PursueEvade/index.html avec Live Server, utiliser D, R, clic et case fantôme.

### Correction : virages des cibles

Wander utilisait un angle cumulé relatif au cap, ce qui entretenait des rotations serrées. Le point du cercle utilise maintenant un angle en repère monde, initialisé selon la vitesse, et une variation plus douce (0,6 rad/s). Les trajectoires deviennent de larges virages ; evade reste inchangé.

Vérification Chrome/Live Server : cinq trajectoires avec les mêmes graines aléatoires, 1 200 intégrations à deltaTime = 1/60 s, sans bords ni attaquant. Rotation cumulée avant : 43,65–49,68 tours ; après : 0,38–0,52 tour. Dix cibles, vitesse nulle puis reprise et entrée en fuite testées ; aucune erreur de console. Correction terminée, commit local sans push.

## Avions · Préparation de la tâche 9

- Spécification des tâches 9 à 14 ajoutée ; retour à une validation entre chaque tâche.
- Bomber, détection, cadence et trappe en cours. Les projectiles provisoires seront remplacés par Missile à la tâche 10.

## Avions · Tâche 9 terminée

- Bomber extends Vehicle, quatre moteurs, wander lent, PATROUILLE/BOMBARDEMENT.
- Rayon réglable, intervalle de largage de 1,5 s par défaut, trappe temporisée et projectiles Vehicle provisoires non guidés.
- Debug, R, nettoyage et intégration à la simulation ; tâche 10 laissée TODO.
- Tests navigateur de détection, cadence, trappe, vitesse héritée, nettoyage et relance réussis ; aucune erreur de console.
