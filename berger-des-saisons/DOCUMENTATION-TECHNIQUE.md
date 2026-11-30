# Le Berger des Saisons — documentation technique

Un jeu de chien de berger en 3D, piloté par les *steering behaviors* de Craig Reynolds étudiés dans le cours de Michel Buffa. Vous guidez un chien, ou plusieurs ; le troupeau décide seul à chaque image. Des chiens IA apprennent à rassembler les moutons par neuro-évolution, avec le réseau de neurones et l’algorithme génétique du dossier 9b.

**État au 30 novembre 2026 (non commité).**
- Jeu 3D complet sur la vallée des quatre saisons.
- Plusieurs chiens : contrôlé, au repos, qui suivent, ou pilotés par un cerveau qui apprend.
- Moutons avec tous les comportements du cours, dont l’errance du dossier 4 et l’ADN du dossier 8.
- Panneaux de réglages et du réseau, et son.
- La simulation 2D reste la seule source de vérité.

Les décisions prises sans validation sont détaillées dans `HANDOFF.md` ; l’architecture dans `ARCHITECTURE.md` ; le jeu 3D dans `version-3d/README.md`.

## Jouer

- En local, avec Live Server depuis la racine du dépôt (port 5501), ouvrir `http://127.0.0.1:5501/berger-des-saisons/`. L’adresse principale ouvre la 3D.
- La version 2D est accessible à `simulation.html`, par un lien discret du menu.
- Aucune ressource réseau : p5.js, TensorFlow.js et Three.js sont copiés en local.

### Modes (menu d’accueil)

| Mode | Ce qui se passe |
| --- | --- |
| Jouer | Vous contrôlez un chien. Chaque autre chien est au repos, vous suit (leader following, dossier 3) ou est piloté par son cerveau (IA). Tableau des points par chien en fin de manche. |
| Entraîner | Tous les chiens (au moins 4) sont IA et apprennent, à une vitesse de ×1 à ×8 (rendu allégé au-delà de ×2). Départ avec le cerveau entraîné fourni (`ai/brains/chien-entraine.json`) ou avec un cerveau vierge. |
| Observer | Les chiens jouent avec le meilleur cerveau, sans mutation ; un clic sur un chien affiche son cerveau. |
| L’année du berger | Les quatre saisons à la suite, chaque saison avec les survivants de la précédente, puis le bilan. |
| Choisir une saison | Printemps, été, automne ou hiver directement. |
| Réglages | Panneau des réglages, aussi pendant la partie. |

| Saison | Objectif | Ce qui change |
| --- | --- | --- |
| Printemps | Rentrer tout le troupeau | Cerisiers en fleurs, fleurs à brouter, plantes toxiques, pétales. |
| Été | Franchir le pont et rentrer le troupeau | Herbe dorée ; le bélier suit le chemin (path following) ; file indienne sur le pont ; gué et courant ; abeilles. |
| Automne | Protéger le troupeau 2 minutes, puis le rentrer | Loups (dominant, opportuniste, prudent) venus des trouées de la forêt ; pluie, brouillard, feuilles. |
| Hiver | Rentrer le troupeau avant la tempête | Nuit avec un halo autour des chiens ; neige et vent ; rivière gelée ; congères ; grand pâturage resté vert ; loup solitaire aux yeux lumineux. |

Le bélier n’entre jamais seul dans l’enclos : sans chien, aucune victoire. Devant chaque porte ouverte, un cercle d’entrée fait rentrer seuls les moutons et les agneaux qui y arrivent.

## Commandes (3D)

| Commande | Action |
| --- | --- |
| Clic gauche sur le terrain (ou maintenu) | Cible du chien contrôlé (raycasting vers les coordonnées de la simulation) |
| Clic sur un chien / un mouton | Contrôler ce chien / afficher le cerveau de ce mouton |
| ZQSD, flèches | Diriger le chien |
| Espace / Maj | Aboyer / sprint |
| 1 à 8 | Choisir le chien contrôlé |
| V | Caméra : yeux du chien, derrière le chien, vue aérienne qui suit le chien |
| Molette / clic droit glissé | Zoom / regard |
| I ou TAB maintenu | Vision IA au sol : forces, vecteurs « ahead », colliders, comportement dominant de chaque mouton |
| H | Mode photo : interface cachée, partie en pause, caméra libre (ZQSD, E/C pour monter et descendre, souris glissée, molette), Entrée pour enregistrer une image PNG ; H pour revenir |
| Survol d’un mouton | Son nom et son caractère (peureux, curieux, têtu, calme, gourmand, tiré de sa personnalité) |
| P / R / M / Échap | Pause / recommencer / couper le son / menu |

D sert au déplacement ZQSD (« droite ») : la vision IA est donc sur I ou TAB.

## Réglages

Le panneau de gauche propose des curseurs et des boutons − / +. Les réglages s’appliquent en direct ; la manche recommence si le troupeau doit être reconstruit. Un bouton « Valeurs par défaut » les rétablit, et tout est enregistré dans le navigateur.

| Groupe | Réglages |
| --- | --- |
| Effectifs | Chiens (1 à 8), moutons, agneaux, loups, enclos (1 à 3, placés sur les bords de la carte) |
| Moutons | Vitesse et force max, rayon de perception (séparation), rayon de peur, poids de separation, align, cohesion, flee et du suivi du bélier |
| Chiens | Vitesse et force max, sprint, rayon et recharge de l’aboiement. Le mode de chaque chien se règle dans le tableau du panneau « Réseau ». |
| Loups | Vitesse, rayon de détection, temps de retour |
| Apprentissage | Taux de mutation, durée d’une génération, taille du tournoi. Le choix du cerveau, entraîné ou vierge, se fait dans le menu « Entraîner ». |
| Simulation et affichage | Vitesse ×1 à ×8, herbe, ombres, volumes (général, musique, effets), calques de la vision IA |

## Comportements et dossiers du professeur

Tous les comportements viennent de `prof-buffa/`, copiés à l’identique ; chaque écart est marqué `// MODIF`. La liste ligne par ligne est dans [ARCHITECTURE.md](ARCHITECTURE.md#inventaire-exact-des-lignes-modif), et les diffs dans [verification/diffs-professeur.md](verification/diffs-professeur.md). Tous les agents sont des sous-classes de `Vehicle` ; le `BehaviorManager` additionne les forces pondérées.

| Dossier | Comportement | Où |
| --- | --- | --- |
| 1-Seek | seek, flee | Les moutons fuient le chien le plus proche ; les loups fuient le chien |
| 2-PursueEvade | pursue, pursuePerfect, evade | Les loups chassent le mouton isolé ; les moutons échappent aux loups |
| 3-Arrival | arrive, leader following | Chiens (cible de la souris, de leur cerveau, ou point derrière le chien suivi) ; moutons (suivi du bélier, place dans l’enclos, cercle d’entrée) ; agneaux (leur mère) |
| 4-Wander | wander | Bélier ; moutons sans danger, sans fleur ni bélier visible ; loups ; abeilles ; météo 2D |
| 5-1 / 5-3 | Projection scalaire, path following | Le bélier suit le chemin en été |
| 6-ObstacleAvoidance | avoidCorrige, boundaries, separate | Tous les animaux et les chiens ; separate aussi entre chiens |
| 7-Boids | separation, align, cohesion | Le troupeau |
| 8-EvolutionarySteeringBehavior | ADN (4 gènes), eat, santé | Attirance pour les fleurs, plantes toxiques, rayons de perception, santé ; l’agneau hérite de l’ADN muté de sa mère |
| 9b | NeuralNetwork (TensorFlow.js), copy, mutate, tournamentSelection | Cerveau des chiens IA ; cerveau des moutons et agneau héritier |

Les six adaptations d’affichage (`seek`, `pursue`, `pursuePerfect`, `follow`, `avoidCorrige`, `path.js`) sont restaurées à l’identique. Leurs dessins de debug ne sont visibles qu’en vision IA, grâce à `DebugView.compute` dans `debugView.js`. Bilan : 31 extraits identiques, 10 adaptés, 58 lignes `// MODIF`.

## Le réseau de neurones et l’algorithme génétique (dossier 9b)

### Cerveau d’un chien IA

- C’est le `NeuralNetwork` du prof, copie identique (`ai/NeuralNetwork.js`) : 9 entrées, 12 neurones cachés, 3 sorties.
- **Entrées** (normalisées ; angles mesurés par rapport à l’axe troupeau → enclos) :
  - direction et distance du centre du troupeau libre ;
  - direction et distance du mouton libre le plus éloigné de l’enclos ;
  - direction et distance du cercle d’entrée le plus proche ;
  - vitesse du chien ;
  - part du troupeau rentrée ;
  - distance au chien le plus proche.
- **Sorties** : l’angle et la distance d’une **cible** autour du troupeau, et une décision « aboyer ».
- Le chien rejoint la cible avec `arrive`, et garde `avoidCorrige`, `separate` et `boundaries`. Le réseau ne calcule jamais une force.

### Points

- **+10 par animal rentré.** Le point va au chien le plus proche s’il est dans le rayon de peur de l’animal ; sinon au dernier chien qui l’a eu dans ce rayon, moins de 15 s avant.
- **+1 par seconde** où la distance moyenne du troupeau à la porte diminue, pour chaque chien qui a alors un animal libre dans son rayon de peur.
- **−5 par animal emporté** par un loup près du chien.

### Générations

Une génération dure 60 s par défaut (réglable), ou s’arrête à la fin de la manche.
1. `tournamentSelection`, copiée du 9b avec une taille réglable, désigne le meilleur chien. Il devient le **leader** : plus grand, doré, couronné, un peu plus rapide.
2. Son cerveau devient le cerveau champion si l’équipe a fait au moins aussi bien que l’équipe du champion.
3. Tous les chiens IA reçoivent une copie du champion, chacun avec sa propre mutation (`mutate`, taux 0,15 comme dans le 9b). Le leader garde la copie exacte.
4. Les chiens se placent en éventail autour de la cible commune.

### Cerveau des moutons

Il vient de `ai/neuroEvolution.js`. Il module de ±20 % les poids de separation, cohesion et flee. Le premier mouton sauvé donne naissance à un agneau qui hérite de son cerveau (anneau doré) ; le troupeau suivant part de ce cerveau.

### Sauvegarde

« Enregistrer » et « Charger » utilisent le navigateur ; l’export et l’import passent par des fichiers JSON. Le cerveau fourni est produit par `tools/train-dogs.cjs`, en simulation accélérée sans affichage.

## Vérifications

Depuis `berger-des-saisons/`, avec le serveur sur le port 5501 :

| Outil | Rôle |
| --- | --- |
| `tools/test-browser.cjs` | Suite 2D |
| `tools/test-3d.cjs` | Jeu 3D, dont la preuve de déterminisme |
| `../scripts/compare-prof.sh` | Copies du cours et lignes `// MODIF` |
| `tools/pedagogical_audit.py --check` | Empreintes des originaux du prof |
| `tools/modif_inventory.py --check` | Inventaire des lignes `// MODIF` |
| `tools/train-dogs.cjs` | Apprentissage (mesure génération 1 contre génération 20) |
| `tools/capture-elements.cjs` | Une capture par élément 3D (`verification/elements-3d/`) |
| `tools/measure-winter.cjs` | Équilibrage des saisons (chien scripté) |

### Résultats du 30 novembre 2026

- **Suite 2D, test 3D, comparaison avec le prof, audit** : tous réussis, aucune erreur console.
- **Preuve de déterminisme** : même graine, 600 pas. Les positions et vitesses des 36 agents sont identiques dans la 2D seule et dans la 3D. L’empreinte de la simulation ne change pas pendant un rendu seul (`verification/resultats-3d.json`).
- **Images par seconde** (4 chiens, 60 moutons, ×1) : 28 dans Chrome sans tête. À remesurer dans un navigateur normal avec GPU.

**Apprentissage** : cerveau vierge, 4 chiens. Les cerveaux des générations 1 et 20 sont rejoués sans mutation sur 3 graines jamais vues pendant l’entraînement.

| Série | Génération 1 | Génération 20 |
| --- | --- | --- |
| Cerveau fourni (`verification/apprentissage.json`) | 365 points, 11 animaux rentrés | 848 points, 67 animaux rentrés |
| 40 générations (`verification/apprentissage-40-generations.json`) | 902 points, 67 animaux | 920 points, 66 animaux |

Dans la série de 40 générations, l’équipe championne passe de 550 à 1 141 points sur les dispositions d’entraînement, sans progrès sur les graines jamais vues. L’apprentissage est réel mais très bruité.

**Équilibrage** (8 graines, chien scripté, code final ; banc rendu déterministe : horloges et cerveaux remis à zéro à chaque partie) :

| Saison | Victoires | Durée médiane | Pertes | Sans chien |
| --- | --- | --- | --- | --- |
| Printemps | 8/8 | 61 s | 0 | aucune victoire |
| Été | 8/8 | 95 s | 0 | aucune victoire |
| Automne | 8/8 | 155 s (phase 2 : 35 s) | 2,1 | aucune victoire |
| Hiver | 6/8 (2 tempêtes) | 68 s | 0,25 | aucune victoire |

Réglages qui ont ramené ces chiffres dans les cibles :
- printemps : 3 plantes toxiques au lieu de 8. La moitié des moutons, attirée par le poison comme dans le dossier 8, quittait le troupeau (médiane de 190 s) ;
- troupeau : distance `d` de `boundaries` portée à 60 px (25 pour le chien et les loups), pour que le chien puisse passer derrière un mouton plaqué contre un bord ;
- hiver : groupes de départ au nord de la rivière et loin des bords (x de 400 à 1 600, y de 450 à 950), vue du bélier portée à 340 px.

La confirmation sur 30 graines reste à faire.

## Crédits

Voir [CREDITS.md](CREDITS.md). Modèles 3D :
- tevy, CC0 ;
- loup de Quaternius, CC0 ;
- border collie de vinish.dev, CC BY 4.0.

Bibliothèques : Three.js (MIT), TensorFlow.js (Apache 2.0), p5.js (LGPL). Aboiement enregistré : « dog tripple bark », crazymonke9 (Freesound, CC BY 4.0) ; les autres sons sont générés par le code.

Le chien du joueur s’appelle Snowe (étiquette au-dessus de lui, HUD, tableau des chiens, messages).
