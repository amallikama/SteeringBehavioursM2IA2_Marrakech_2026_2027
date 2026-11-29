## Berger des Saisons — état courant

Voir [berger-des-saisons/HANDOFF.md](berger-des-saisons/HANDOFF.md) (paragraphe unique, tenu à jour). Les entrées ci-dessous sont l’historique.

## Berger des Saisons — étape 9 (accueil, année du berger, bilan) terminée le 25 novembre 2026

- Code : `world/campaign.js` (année : résultats, troupeau d’entrée = survivants, meilleur bilan) ; `sketch.js` (accueil, `playSeason`, `startCampaign`, `enterSeason`, `goToNextSeason`, `seasonWon` signalé une fois, touches 1 à 4, effectif de campagne, buissons solides, `keepInField`) ; `ui.js` (accueil, cartes des saisons, bilan, fondu, carte de départ « L’année du berger · n / 4 ») ; `index.html` (accueil, bilan, fondu, boutons Accueil) ; `world/season.js` (clé de saison, meilleures étoiles), `world/herdRound.js` (`reported`, `readNumber`) ; `config.js` (`campaign`, bergerie, `corners.backStrip`).
- Corrections trouvées en jouant l’année avec le chien scripté : bergerie de l’étape 8 tangente à la clôture → coins pièges (déplacée : y = 88, rayon 45) ; bande de 20 px derrière l’enclos, piège déjà présent à l’étape 7 (vérifié sur la version de l’étape 7 servie à part) → deux buissons solides et `Enclosure.keepInField` (MODIF) ; avertissements « divide by 0 » (deux moutons ramenés au même coin) → buissons de coin solides. 0 avertissement ensuite.
- Mesures (géométrie finale) : automne, chien scripté 4 victoires sur 6, 1 à 6 pertes (médiane 2), sans chien 7 à 13 pertes, aucune victoire ; hiver, chien scripté 5 victoires sur 5 sans perte, sans chien aucune victoire ; 60 images/s avec 60 moutons et tous les effets. Le chien scripté ne sait pas faire l’été (rivière) : l’année complète est vérifiée par le test navigateur.
- Point à signaler au propriétaire : une manche d’automne à 6 pertes (au-delà des 4 et 5 acceptés à l’étape 7) ; médiane 2 sur 17 manches.
- Brouillon du README final dans `berger-des-saisons/README.md` (MON EXPERIENCE vide ; outils à vérifier).
- Vérifications : compare-prof.sh code 0 ; test Chrome headless : 60 groupes, 0 erreur, 0 avertissement.
- Commit local de l’étape 9 sur `berger`, sans push. **Les étapes 8 et 9 attendent la validation du propriétaire.** Ensuite : description de la version 3D (dossier séparé) par le propriétaire.

## Berger des Saisons — étape 8 (décor animé et Hiver) terminée le 25 novembre 2026

- Décisions du propriétaire : étape 7 validée ; arbres = vrais obstacles (`avoidCorrige` inchangé) ; hiver avec vent, glace, congères, nuit et un loup solitaire (rôle « prudent ») dont on ne voit que les yeux dans la nuit ; « Décor animé » coché par défaut, jamais d’obscurité en vision IA ; campagne = survivants de la saison précédente (étape 9) ; fumée dans toutes les saisons ; étapes 8 et 9 enchaînées sans validation intermédiaire, un commit chacune ; l’étape 10 sera une 3D dans un dossier séparé (touches 1 à 4 libres pour les saisons).
- Code : `entities/tree.js`, `sheepfold.js`, `smokePuff.js`, `raindrop.js`, `snowflake.js`, `fogBank.js`, `sparkle.js` ; `world/light.js`, `scenery.js`, `wolfPack.js` (extrait de l’automne), `winter.js` ; `world/season.js` (décor, vent, `terrainFactors`, `inDarkness`, `showGround`, `showNight`), `spring.js`, `summer.js`, `autumn.js` ; `entities/petal.js` (vent, MODIF), `sheep.js` (vent MODIF, terrain), `dog.js`, `wolf.js` (terrain, nuit), `bush.js`, `post.js` (ombres) ; `world/enclosure.js` (« BERGERIE ») ; `sketch.js` (ordre de dessin, décor animé hors simulation, `?saison=hiver`) ; `ui.js`, `index.html`, `config.js`.
- Mesures : hiver, chien scripté 5 victoires sur 5 (20 à 184 s), 0 à 1 perte ; sans chien aucune victoire, 0 à 1 perte (loup entré à 20 s, retenu après une série à 30 s). Images/s avec 60 moutons, 10 agneaux et tous les effets : 60 dans les quatre saisons (3,2 à 3,9 ms par image, 4,8 à 5,4 ms en vision IA).
- Vérifications : compare-prof.sh code 0 (rapport régénéré : deux nouvelles lignes MODIF, vent dans Petal et Sheep) ; test Chrome headless : 56 groupes, 0 erreur, 0 avertissement.
- Commit local de l’étape 8 sur `berger`, sans push. Suite immédiate : étape 9.

## Berger des Saisons — étape 7 (Automne, loups) terminée le 25 novembre 2026

- Décisions du propriétaire : `evade` corrigé comme `flee` (MODIF), `evadePerfect` non touché ; porte fermée en phase 1 par une barrière de Post ; loups en chasse en phase 2 ; bélier jamais emporté ; défaite à une part du troupeau (`defeatShare` = 0,35 après mesures) ; étoiles selon les pertes ; Leaf extends Petal ; une seule classe Wolf ; loups hors de l’enclos ; wander cité par ses lignes sources ; peur des loups par la propagation existante ; calque « Loups ». Réglage B validé. Puis : le bélier n’entre dans l’enclos que poussé par le chien (toutes les saisons), test « sans chien, aucune victoire ».
- Code : `world/autumn.js`, `entities/wolf.js`, `entities/leaf.js` ; `vehicle.js` (evade, 3 lignes MODIF) ; `entities/petal.js` (style) ; `entities/sheep.js` (menace = animal, evade pour un loup) ; `entities/bee.js` (fearRadius) ; `world/season.js`, `world/enclosure.js` (keepOut, MODIF), `world/herdRound.js` (victoire/défaite de la saison) ; `sketch.js` (removeAnimal, onBark, contraintes loups et bélier, `?saison=automne`) ; `ui.js`, `index.html`, `config.js` ; `tools/compare_sources.py` (lignes sources citées dans le rapport).
- Mesures : evade vers le point prédit 0,000 → 0,2 ; réglage B avec la règle du bélier : chien scripté 1 à 5 pertes (médiane 2, 3 victoires sur 5), sans chien 10 à 13 pertes (1 défaite sur 4, aucune victoire) ; 0 image de loup dans l’enclos.
- Vérifications : compare-prof.sh code 0 ; test Chrome headless : 52 groupes, 0 erreur, 0 avertissement (les tests de victoire par téléportation posent le chien près du bélier).
- Point ouvert : avec le chien scripté, 2 manches sur 5 dépassent légèrement la cible de 3 pertes (4 et 5).
- Commit local de l’étape 7 sur `berger`, sans push (push en attente côté propriétaire). Prochaine étape : plan unique des étapes 8 et 9 avant tout code.

## Berger des Saisons — segment de retour en pointillés, le 25 novembre 2026

- Demande du propriétaire : en vision IA, `Path.display(returnFrom)` dessine le sentier visible en trait plein et le segment de retour du chemin fermé en pointillés gris discrets (lignes `// MODIF` d’affichage seulement, `follow` inchangé) ; légende « Pointillés gris : segment de retour du chemin fermé, jamais suivi » (calque « suivi du bélier »). L’inventaire des MODIF inclut désormais `path.js`.
- Vérifications : compare-prof.sh code 0 (path.js passe dans les adaptations, toutes ses lignes ajoutées marquées MODIF, vérifié) ; test Chrome headless : 46 groupes, 0 erreur, 0 avertissement ; légende vérifiée visible en vision IA l’été.
- Pour le plan de l’étape 7 : `evade` et `evadePerfect` du cours inversent la force de pursue (même limite que l’ancien `flee`) ; correction proposée au propriétaire.
- Commit local séparé, sans push. Prochaine étape : plan de l’étape 7.

## Berger des Saisons — étape 6 (Été, transhumance) terminée le 25 novembre 2026

- Décisions du propriétaire : retour du chemin fermé hors du pré (follow identique) ; le bélier seul suit le sentier ; rivière traversable mais coûteuse ; file indienne par commutation sur le pont ; abeilles fuies seulement. Puis, après mesures : roseaux le long des rives sauf au pont et au gué ; sentier arrêté 120 px avant la porte (le bélier attend, le chien le fait entrer) ; arrive(précédent, d) gardé puis remplacé par la variante « point 22 px derrière le précédent, dans l’axe », la règle du propriétaire (plus de 4 de front) ayant été atteinte.
- Code : `world/summer.js`, `entities/bee.js`, `entities/reed.js` ; `world/season.js` (valeurs par défaut des saisons, `Season.create`) ; `sketch.js` (`setSeason`, `?saison=ete`, obstacles solides, bélier en fin de sentier) ; `entities/sheep.js` (menace suivie, abeilles, terrain, pont, courant MODIF) ; `entities/ram.js`, `entities/dog.js`, `entities/post.js` (solide), `world/enclosure.js`, `ui.js`, `index.html`, `config.js` (`seasons.summer`, `summer`).
- Mesures (chien inactif) : bélier sur le pont vers 7 à 10 s, en attente à la fin du sentier vers 13 à 16 s ; aucune victoire sans le chien ; 0 traversée ailleurs qu’au pont et au gué ; variante : 1 à 2 de front sur le tablier intérieur, bouchon possible à l’entrée (jusqu’à 9, 0 à 14 % du temps), traversée 1,7 à 2,1 s ; gué : vitesse × 0,5, dérive d’environ 21 px en 0,5 s ; abeille : peur et menace transmises au voisin.
- Vérifications : `scripts/compare-prof.sh` code 0 ; test Chrome headless via Live Server, trois passages consécutifs puis un passage final : 46 groupes, 0 erreur, 0 avertissement. Le test « Saison suivante » attend désormais un bouton actif au printemps.
- Points ouverts : bouchon d’entrée du pont à surveiller ; en vision IA, `Path.display` montre le segment qui sort du pré depuis la fin du sentier (jamais suivi par le bélier) ; `berger` toujours à pousser par le propriétaire (trousseau macOS).
- Test manuel : `http://127.0.0.1:5501/berger-des-saisons/?saison=ete` (ou victoire du printemps puis « Saison suivante »), Commencer, guider le chien autour du troupeau, faire entrer le bélier.
- Commit local de l’étape 6 sur `berger` (`b2fd6c4`). **Étape 6 validée par le propriétaire** (bouchon d’entrée du pont gardé tel quel).

## Fusion avec upstream et correction de flee, le 25 novembre 2026

- Le propriétaire a fusionné `upstream/main` (commits `58976a5`, `a1b2c25`) pendant une session ; mon commit avait conclu cette fusion par erreur avec des marqueurs dans HANDOFF.md. Réparé avant tout push (option B) : étiquette `backup-86d2efa` ; `berger` ramené à `3018ee6` sans toucher au disque ; corrections recommitées seules (`ee6c9b2`) ; fusion refaite proprement, HANDOFF.md fusionné à la main (contenu du projet gardé, passations #27 à #29 résumées dans « Apports du professeur »). Les restes de l’ancienne fusion, vérifiés identiques à upstream, ont été mis de côté dans un stash puis supprimés une fois la fusion refaite (contenu identique à upstream et à `backup-86d2efa`, vérifié).
- Correction de `flee` (décision du propriétaire, « implémentation correcte » des slides) : vitesse désirée inversée au lieu de la force (`// MODIF`, inventaire). Avant : force nulle pour un mouton qui court vers le chien, recul à l’aboiement de 41 à 77 px dans ce cas (91 à 116 sinon). Après : force maximale à l’opposé du chien, recul de 72 à 105 px dans ce cas. Trois passages complets du test : 42 groupes, 0 erreur, 0 avertissement ; compare-prof.sh code 0 (flee : 5 lignes MODIF à la place du `return` du cours).
- **À faire plus tard** : le professeur a ajouté `common/vehicle.js`, un Vehicle unifié regroupant les comportements des exemples 1 à 7. Comparer notre `berger-des-saisons/vehicle.js` avec le sien (méthodes communes, corrections, écarts), sans changer nos sources avant décision du propriétaire.
- Push de `berger` sur `origin` (fork), demandé par le propriétaire. L’étiquette locale `backup-86d2efa` n’est pas poussée. Prochaine étape : plan de l’étape 6 (Été) avant tout code.

## Berger des Saisons — corrections après l’étape 5, le 25 novembre 2026

- (1) Mode test : `?test` dans l’adresse suffixe les clés localStorage (records et réglages) ; le test navigateur l’utilise toujours et efface ces clés à la fin (il tourne aussi dans un profil Chrome temporaire). (2) Places vérifiées en partie réelle : 4 manches, chaque animal rentré sur sa place (0 hors place), toute la hauteur de l’enclos occupée ; la capture de victoire est prise après 10 s de simulation. (3) « Commencer » replie le panneau. (4) Test de fuite : direction moyenne sur une fenêtre d’1 s, 8 essais, médianes et règle des 7 sur 8, seuils tirés d’une distribution de 40 essais.
- Découverte : le `flee` du cours inverse la force (`vitesse − désirée`) et donne une force nulle à un mouton qui court vers le chien (mesuré 0,000) ; l’aboiement recule alors de 41 à 77 px au lieu de 91 à 116. Méthode laissée identique ; correction proposée au propriétaire. Le test de fuite met le troupeau au repos avant d’aboyer.
- Vérifications : trois passages consécutifs, 42 groupes, 0 erreur, 0 avertissement ; compare-prof.sh code 0 ; tous les chemins d’index.html existent avec la casse exacte (prêt pour GitHub Pages).
- Commit local, puis push de `berger` sur `origin` (fork), demandé par le propriétaire. Prochaine étape : plan de l’étape 6.

## Berger des Saisons — étape 5 (Printemps) terminée le 25 novembre 2026

- Décisions du propriétaire : architecture Season / Spring ; pétales en pluie (wander + descente constante MODIF) et en gerbe au broutage, 40 au plus ; étoiles 3 / 2 / 1 avec seuils 90 et 150 s dans CONFIG ; 12 fleurs ; carte de départ « Commencer » ; séparation adoucie pendant le broutage.
- Code : `world/season.js`, `world/spring.js`, `entities/petal.js` ; `sketch.js` (saison, `startRound`, `started`, décor par la saison, compteurs de broutage) ; `entities/sheep.js` (séparation adoucie, compteurs, gerbe) ; `ui.js` et `index.html` (carte de départ, écran de victoire du niveau, objectif dans le HUD, enregistrement depuis un mouton qui ne broute pas) ; `config.js` (`seasons.spring`, `spring`, `flower.grazeSeparationWeight`).
- Mesures : broutage avec séparation adoucie, 4 manches de 60 s : réussite 55 % → 97 %, abandons 15,5 → 0,8 par minute. Aboiement (test, 9 essais sur 3 passages) : centre déplacé de 71 à 118 px, direction à moins de 45° de « loin du chien », étalement ≤ 191 px.
- Bug trouvé par le test et corrigé : « Enregistrer les réglages » pouvait capturer la séparation temporaire (0,3) d’un mouton en train de brouter, qui devenait ensuite celle de tout le troupeau à la restauration.
- Tests : suite étendue (carte de départ, pétales, étoiles, écran de victoire, broutage, enregistrement) ; plusieurs tests anciens rendus indépendants de l’état laissé par les précédents (rayon de peur restauré à 140, étiquettes isolées du broutage, direction de fuite jugée sur le déplacement du centre, étalement en pixels). Trois passages consécutifs réussis : 41 groupes, 0 erreur, 0 avertissement. compare-prof.sh code 0.
- Jouabilité : avec 12 fleurs, le chien scripté ne gagne plus qu’une partie de ses manches de 180 s (0 sur 3 dans un passage) ; à ajuster après des parties réelles (fleurs, étoiles dans CONFIG).
- Test manuel : `http://127.0.0.1:5501/berger-des-saisons/`, lire la carte puis Commencer (ou Espace), rentrer le troupeau, voir l’écran de victoire et les étoiles, Rejouer.
- Commit local de l’étape 5 sur `berger` (`3018ee6`). **Étape 5 validée par le propriétaire.**

## Berger des Saisons — calques de la vision IA, le 25 novembre 2026

- Demande du propriétaire après validation de l’étape 4 : cases par calque (évitement, forces du troupeau, peur et panique, personnalités, suivi du bélier, enclos et places), toutes visibles par défaut sauf l’évitement. `avoidCorrige` inchangé : ses trois `if (Vehicle.debug)` reçoivent seulement `&& CONFIG.debugLayers.avoid` (MODIF, inventaire régénéré). Marques de personnalité en losange cerné de blanc, légende en losanges.
- Tests stabilisés (préparation des tests, pas le jeu) : tests des étapes 2 et 3 isolés du broutage et de la peur (fleurs garées, chien hors du rayon de peur, autres animaux garés à l’écart) ; cohérence de l’aboiement jugée sur la moyenne de 3 essais (cos > 0,75) avec un plancher par essai (cos > 0,5) ; seuil du suivi du bélier à 200 px à cause des paresseux. Trois passages complets consécutifs réussis : 36 groupes, 0 erreur, 0 avertissement ; compare-prof.sh code 0.
- Limite de jeu observée et documentée : un mouton entouré de voisins atteint mal sa fleur (séparation à pleine force contre arrive qui freine), il abandonne après 6 s.
- Commit local séparé, sans push. Prochaine étape : plan de l’étape 5 présenté au propriétaire, pas de code avant sa validation.

## Berger des Saisons — étape 4 terminée le 25 novembre 2026

- Décisions du propriétaire : personnalités 40 % normaux / 20 % courageux / 20 % peureux / 20 % paresseux, bélier et agneaux normaux ; courageux à laine sombre, marques colorées et légende en vision IA seulement ; valeurs du tableau et facteur 0,6 ; vitesse max × 1,3 pendant la panique.
- Code : `entities/barkWave.js` (BarkWave extends Vehicle), `entities/sheep.js` (personnalité, `startPanic`, `receivedFear` marqué MODIF, laine et marques), `entities/dog.js` (recharge), `sketch.js` (`bark()`, ondes, `assignPersonalities()`, peurs de l’image précédente), `ui.js` et `index.html` (barre d’aboiement, légende en vision IA, raccourcis), `config.js` (`bark`, `personalities`, `fearPropagation`).
- Mesures : propagation 0,714 → 0,429 → 0,257 → 0,154 → 0,093 (rapport 0,6), extinction après le départ du chien ; aboiement sur le troupeau regroupé, à 1 s : cosinus de fuite 0,91 à 1,0, cohérence 0,67 à 0,96, étalement × 1,0 à × 1,8, centre +61 à +106 px ; ensuite retour partiel vers la place du bélier (suivi du leader).
- Vérifications : `scripts/compare-prof.sh` code 0 (24 identiques, 14 adaptations ; aucune méthode copiée modifiée) ; syntaxe ; test Chrome headless via Live Server : 35 groupes réussis, 0 erreur, 0 avertissement (le test échoue désormais sur tout avertissement p5 ; des avertissements « divide by 0 » venaient de tests qui empilaient des animaux au même point, corrigés). Jouabilité indicative avec chien scripté qui aboie : 1 victoire sur 3, 0 entrée par un mur.
- Remarque : en vision IA, les repères de `avoidCorrige` (méthode du professeur, dessinés pour chaque animal) chargent la vue et leur point rouge ressemble à la marque des courageux.
- Test manuel : `http://127.0.0.1:5501/berger-des-saisons/`, aboyer (clic ou Espace) près du troupeau, observer la fuite et la recharge, D pour voir personnalités, peur et panique.
- Commit local de l’étape 4 sur `berger` (`1ecc790`), sans push. **Étape 4 validée par le propriétaire.**

## Berger des Saisons — clôture en bois et buissons, le 25 novembre 2026

- Demande du propriétaire après validation de l’étape 3 : `entities/post.js` (Post extends Obstacle, piquets bruns reliés par deux planches) et `entities/bush.js` (Bush extends Obstacle, touffes et baies). Les deux ne redéfinissent que `show()` ; le `show()` d’Obstacle, celui du professeur, reste utilisé par les obstacles du clic droit. L’enclos relie chaque piquet au suivant du même côté (jamais à travers la porte).
- Vérifications : test Chrome headless via Live Server, 29 groupes réussis (piquets = Post, 4 Bush, obstacles du joueur = Obstacle simple, show d’Obstacle distinct), 0 erreur ; compare-prof.sh OK (Obstacle.show toujours identique). Capture inspectée.
- Commit local séparé, sans push. Prochaine étape : plan de l’étape 4 présenté au propriétaire, pas de code avant sa validation.

## Berger des Saisons — étape 3 terminée le 25 novembre 2026

- Décisions du propriétaire : rayons par espèce dans CONFIG (chien 18, bélier 16, mouton 12, agneau 8, zone = r / 2) et porte de 120 px ; fleurs version (b) ; clic droit pose/retire, R garde les obstacles, bouton « Retirer les obstacles » ; contrainte de collision sur les piquets (option a) ; arrive du chien à 0,5.
- Code : `entities/obstacle.js` (Obstacle extends Vehicle, constructeur et show copiés du dossier 6), `entities/flower.js`, `world/enclosure.js` (84 piquets, `resolvePostCollisions`), `entities/sheep.js` (avoid, broutage, solution de secours paramétrable), `entities/dog.js` (avoid, separate), Ram/Lamb (rayons, pas de broutage), `sketch.js` (obstacles, coins, fleurs, clic droit, mesure des entrées porte/mur), `ui.js`, `index.html`, `config.js`.
- Mesures (chien scripté, manches de 180 s au plus) : évitement seul 97 entrées par un mur en 4 manches, avec contrainte 0 (3 victoires sur 4 dans les deux cas) ; `separate` sur les piquets 119 → 28 → 17 traversées (poids 0/3/6) sans les supprimer ; solution de secours 2, 0 et 0 victoires sur 5 contre 4, 3 et 2 en suivi fidèle : laissée désactivée (`followPennedLeader = true`). Chien : arrive 0,2 → 0,5 fait passer le demi-tour de 0,82 à 0,32 s et le retard derrière la souris de 186 à 80 px.
- Vérifications : `scripts/compare-prof.sh` OK (24 identiques, 14 adaptations, audit MODIF OK ; Obstacle.show identique) ; syntaxe ; test Chrome headless via Live Server : 29 groupes réussis, 0 erreur console, page ou HTTP, 60 moutons à 60 images/s ; 0 entrée par un mur dans les manches jouées par le chien scripté (1 victoire sur 3 dans ce passage, 3 sur 4 lors de la mesure dédiée : indicatif). Les captures du test sont désormais écrites à la fin, car un fichier créé en cours de test déclenchait le rechargement automatique de Live Server.
- Remarque visuelle : le show du professeur (contour noir 3 px, point noir de 10 px) donne aux piquets de rayon 8 l’aspect d’une chaîne noire. Fidèle à la consigne ; une sous-classe Post avec son propre dessin est possible si le propriétaire le souhaite.
- Test manuel : `http://127.0.0.1:5501/berger-des-saisons/`, pousser le troupeau vers la porte, clic droit pour poser/retirer un obstacle, observer le broutage, D pour la vision IA.
- Commit local de l’étape 3 sur `berger` (`c0ca2da`), sans push. **Étape 3 validée par le propriétaire.**

## Berger des Saisons — retouches du début de l’étape 3, le 24 novembre 2026

- (1) Bouton « Effacer le record » (`HerdRound.clearBest()`) : le record de 0,5 s venait d’une victoire faussée (bélier entré par un mur). Prévu dans le plan de l’étape 3 : nouvelle clé localStorage quand la clôture solide sera en place, pour repartir de zéro automatiquement.
- (2) Vision IA : contributions de force dessinées à ×80 au lieu de ×240, curseur « Longueur des vecteurs » (20 à 300).
- (3) Panneau compact : 6 colonnes, libellé et valeur sur une ligne, marges et boutons réduits ; toujours en haut, à 70 % d’opacité, repliable ; ouvert, il couvre 23 % de la hauteur du pré (environ 45 % avant).
- Vérifications : test Chrome headless via Live Server, 24 groupes réussis (dont ces trois retouches), 0 erreur console, page ou HTTP ; compare-prof.sh inchangé et OK. Captures inspectées.
- Commit local séparé, sans push. Prochaine étape : plan de l’étape 3 présenté au propriétaire, pas de code avant sa validation.

## Berger des Saisons — étape 2 terminée le 24 novembre 2026

- Décisions du propriétaire : (1) sources ajoutées `prof-buffa/3-Arrival/cockroachLeader.js` et `cockroachSoldier.js`, copiées à l’identique ; (2) suivi du leader version (a), place unique `getFormationSlot(0, 1.5)` ; (3) 0 à 10 agneaux, 4 par défaut, d = 20 px réglable ; (4) Enclosure classe simple ; (5) meilleur temps dans localStorage.
- Code : `entities/ram.js` (Ram extends Sheep : wander, fuite du chien, boundaries ; getFrontExclusionCenter, getFormationSlot et update identiques au professeur), `entities/lamb.js` (Lamb extends Sheep : arrive(mère.pos, d)), `entities/sheep.js` (règle du soldat `leaderFollowing`, 5 lignes MODIF : nom, forces mémorisées, commutation evadeFront / followLeader ; `enterEnclosure`), `world/enclosure.js`, `world/herdRound.js`, `sketch.js` (troupeau, commutation, manche), `ui.js` (curseurs, HUD, bandeau, sauvegarde depuis un mouton libre), `index.html`, `config.js`.
- Réglages issus des mesures : fond de l’enclos aligné sur la bordure du pré (le bélier se coinçait dans un couloir de 50 px derrière l’enclos) ; rayon de freinage de l’agneau à 30 px (avec 60 px, arrive derrière une mère en marche se stabilisait vers 53 px ; médiane mesurée maintenant 26 px) ; le bélier n’a pas `separation` (le troupeau massé derrière lui le poussait parfois hors du pré ; 0 sortie sur 12 manches de 30 s sans elle).
- **Limite connue de l’étape 2 :** les murs de l’enclos ne sont pas solides ; un animal compte comme rentré dès qu’il est dans le rectangle, et le bélier peut entrer seul en errant, entraînant le troupeau (victoires parfois très rapides). **À l’étape 3, la clôture sera faite d’Obstacle (Vehicle) avec la porte comme seule entrée.**
- Vérifications : `scripts/compare-prof.sh` OK (23 identiques, 13 adaptations, audit MODIF OK) ; syntaxe de tous les scripts ; test Chrome headless via Live Server, deux passages complets réussis : 23 groupes de vérifications (suivi du bélier, cercle avant, agneaux, commutation, victoire, record après rechargement, curseurs), 0 erreur console, 0 erreur de page, 0 HTTP ≥ 400, 60 moutons à 60 images/s ; jouabilité indicative avec un chien scripté : 3 victoires sur 3 (15 à 86 s), et 12 sur 12 pendant la mise au point. Captures inspectées.
- Test manuel : `http://127.0.0.1:5501/berger-des-saisons/`, pousser le bélier vers la porte (côté gauche de l’enclos), regarder le compteur et le chronomètre, D pour la vision IA (cercle avant, place derrière le bélier, trait agneau → mère), R pour rejouer.
- Commit local de l’étape 2 sur `berger` (`8f45a65`), sans push. **Étape 2 validée par le propriétaire.** Il demande trois retouches au début de l’étape 3 (effacer le record faussé, vecteurs plus courts, panneau plus compact), puis le plan de l’étape 3 avant tout code.

## Berger des Saisons — étape 1 terminée le 24 novembre 2026

- Reprise du travail de Codex : après le commit `30d378d`, `git stash pop` l’a restauré à l’identique (patch identique octet pour octet, empreintes SHA-256 conformes pour 12 fichiers modifiés et 7 non suivis). Copie de secours conservée dans `.git/secours-berger/`.
- Fait par Codex et vérifié : panneau superposé en haut du canvas, replié au départ, souris isolée ; cercle de freinage `rayonZoneDeFreinage * 2` marqué MODIF ; Dog (arrive vers la souris, sprint Maj ×1,8, endurance 4 s / recharge 6 s, repos jusqu’à 25 %, barre) ; Sheep 10 à 60 (separation/align/cohesion de 7-Boids, flee de 1-Seek pondéré par la proximité, boundaries de 6) ; curseurs de population, peur, voisinage et 5 poids ; forces calculées avant toute intégration.
- Retouches validées par le propriétaire : (A) `fleeDog` marqué `// MODIF` (multiplication par `1 − d/R`, absente du code du professeur), ajouté à l’inventaire de `berger-des-saisons/ARCHITECTURE.md` ; `compare_sources.py` liste désormais les lignes MODIF de `entities/` dans le rapport généré. (B) Enregistrer/Restaurer couvre le chien (`socle`) et le troupeau (`troupeau`) via `BehaviorManager.save`/`load`, appliqué à tous les moutons et aux moutons ajoutés ensuite. (C) Le chien garde `boundaries`. (D) Panneau à 70 % d’opacité ; plus d’étiquette « troupeau », « fuite » seulement quand la fuite devient la force dominante d’un mouton (`Sheep.debugLabels()`, `DebugView.activeLabels()` pour le chien). (E) Étape 10 (vue 3D) conservée en bonus [TODO], après l’étape 9.
- Vérifications : `scripts/compare-prof.sh` OK (20 identiques, 12 adaptations, audit MODIF OK, sortie dans `verification/compare-prof.txt`) ; syntaxe de tous les scripts ; test Chrome headless via Live Server (port 5501), étendu à la sauvegarde du troupeau et aux étiquettes : 16 groupes de vérifications réussis, 0 erreur console, 0 erreur de page, 0 HTTP ≥ 400, 60 moutons à 60 images/s. Captures inspectées.
- Branche `arrival` réparée (décision F) : `git cherry-pick 30d378d` dans un worktree temporaire, HANDOFF/CHANGELOG sans les entrées berger, commit `f5a133a` ; syntaxe et Chrome headless sans erreur sur 2-PursueEvade et 3-Arrival ; worktree supprimé. Aucun push.
- Test manuel : `http://127.0.0.1:5501/berger-des-saisons/`, déplacer la souris vers le troupeau, Maj pour sprinter, ouvrir le panneau, Enregistrer/Restaurer, D/TAB/P/R.
- Commit local de l’étape 1 sur `berger` (`162b575`), sans push. **Étape 1 validée par le propriétaire.** Prochaine étape : plan de l’étape 2 présenté au propriétaire avant tout code.

## Réparation du merge upstream — terminée le 24 novembre 2026

- Constat : le commit `e0db8bb` (« WIP 3-Arrival », en réalité le merge avec `upstream/main`) a laissé des marqueurs de conflit dans 18 fichiers. `4bf996d`, juste avant, n’en a aucun. Aucun autre dossier n’a été mélangé : les seuls fichiers modifiés des deux côtés sont ces 18.
- Travail de Codex sur l’étape 1 du berger (12 fichiers modifiés, 7 non suivis) mis de côté : `git stash` « WIP berger étape 1 (Codex) ». Copie de secours (patch, archive, empreintes SHA-256) dans `.git/secours-berger/`.
- `2-PursueEvade/`, `3-Arrival/` et `.github/copilot-instructions.md` restaurés depuis `4bf996d` (identique à la pointe de `avions` pour 2-PursueEvade, tâche 16 pour 3-Arrival).
- Décision du propriétaire : les solutions du professeur ajoutées par le merge dans ces deux dossiers (`plane.js`, `attackerPlane.js`, `battlePlane.js`, `targetPlane.js`, `smokePuff.js`, `explosionParticle.js` ; `cockroachLeader.js`, `cockroachMissile.js`, `cockroachSoldier.js`, `food.js`, `gridShaderLayer.js`, `ringHitEffect.js`, `snakeHead.js`, `snakeRing.js`, `snakeShaderTexture.js`, `textFragment.js`, `texteAnime.js`, polices de `3-Arrival/assets/`) sont **conservées mais non chargées** par les `index.html` du propriétaire.
- Fusion à la main, validée par le propriétaire, de `CLAUDE.md`, `GEMINI.md` (renvoi vers AGENTS.md + lectures obligatoires), `AGENTS.md` (règles du propriétaire + règles du cours + sections « fichiers du professeur » et berger), `ARCHITECTURE.md`, `README.md` et `HANDOFF.md` (contenu du propriétaire, puis apports du professeur résumés ; texte complet : `git show upstream/main:HANDOFF.md`). Inventaire du README régénéré par `./scripts/update-readme.sh`.
- Vérifications : `git grep` ne trouve plus aucun marqueur ; 58 fichiers JS de 2-PursueEvade et 3-Arrival passent `node --check` ; Chrome headless isolé via Live Server (port 5501) : 3-Arrival avec les 17 options de ses menus et le debug, 2-PursueEvade en mode démo puis survie (souris, D, Espace, R). Zéro erreur console, zéro erreur de page, zéro HTTP ≥ 400 ; captures inspectées, ce sont bien les versions du propriétaire.
- Commit local « Résoudre les marqueurs de conflit du merge », sans push. La branche `arrival` contient toujours le merge cassé : réparation à proposer au propriétaire, rien n’est fait dessus sans son accord.
- Prochaine étape : `git stash pop` du travail de Codex et comparaison avec la copie de secours, puis analyse de l’étape 1 du berger avant tout code.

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

## Apports du professeur (upstream)

Le merge du 24 novembre 2026 a apporté le journal de passation du dépôt de Michel Buffa (26 passations, Copilot puis Gemini, du 23 au 24 novembre 2026). Elles décrivent **ses** solutions, pas le travail du propriétaire :

- mise en place de l’architecture, des fichiers d’instructions IA et de `scripts/update-readme.sh` (synthèse de l’article GDC 1999 de Reynolds) ;
- `1-Seek`, tâches 1 à 7 : multi-vaisseaux, dégradé arc-en-ciel, cibles mobiles, scénarios, endurance et points de vie, éclatement `TargetFragment`, vagues, moteur audio `SoundEngine` ;
- `2-PursueEvade`, tâches 1 à 7 : `Plane`, `AttackerPlane`, `TargetPlane`, missiles en `pursuePerfect`, `evadePerfect`, fuite avec endurance, `SmokePuff`, scénario Battle Royale (`BattlePlane`), leurres `Flare` ;
- `3-Arrival`, tâches 1 à 5 : serpent `Snake` / `SnakeHead` / `SnakeRing`, texte `TexteAnime` / `TextFragment` avec `textToPoints()`, shaders GLSL du corps et grille déformable, nourriture `Food` et niveaux, escadron de cafards et missiles ;
- `4-Wander` canonique ; `5-3-PathFollowingComplex` : portage de `wander`, panneau, largeur du circuit, espacement, bouton « Créer un serpent ».

Fusion du 25 novembre 2026 (commits `58976a5` et `a1b2c25`) : passations #27 à #29 et un dossier de référence.

- #27 : `5-3-PathFollowingComplex`, curseur « Complexité du circuit » et bouton « Nouveau circuit » (circuits polaires multi-harmoniques sans auto-intersection).
- #28 : `6-ObstacleAvoidance`, deux modes (séparation entre vaisseaux / vaisseaux = obstacles), `avoid` multi-rayons avec zone de danger, nouvelle `6-specification.md`.
- #29 : `common/vehicle.js`, une classe `Vehicle` unifiée (alias `Boid`) regroupant les comportements des exemples 1 à 7, et le banc de test `common/test/index.html`.
- `a1b2c25` : dossier de référence `REPO_BRUNO_VASSELLE/` (160 fichiers), sans passation.

Dans `2-PursueEvade/` et `3-Arrival/`, ses fichiers sont présents mais non chargés (voir la réparation du merge en tête de ce fichier). Texte complet : `git show upstream/main:HANDOFF.md`.

Checklist de reprise du professeur : lire ARCHITECTURE.md et P5JS_BEST_PRACTICES.md, vérifier l’état dans README.md et dans ce fichier, puis, en fin de tâche, mettre à jour README.md (via `./scripts/update-readme.sh` pour l’inventaire) et ajouter une entrée ici.
