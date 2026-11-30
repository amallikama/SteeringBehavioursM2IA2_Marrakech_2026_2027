# Le Berger des Saisons — le jeu en 3D

C’est la vue du joueur : l’adresse principale du jeu (`berger-des-saisons/`) ouvre cette page. La simulation 2D (`../simulation.html`, les algorithmes du cours) tourne cachée dans une iframe et reste la seule source de vérité.

## Comment la 3D utilise la simulation

- `simulation.js` est chargé dans l’iframe. Il arrête la boucle p5 (`noLoop`) et expose `berger3D` : `start`, `step` (un `stepWorld(1/60)` par pas fixe, n pas en accéléré), `snapshot` (copies de nombres), `map` (géographie de la saison), `debug` (forces déjà calculées), `dogBrain`, `sheepBrain` et les réglages.
- Les entrées du joueur ne deviennent qu’une **cible** pour l’`arrive` du chien contrôlé : un clic sur le terrain (raycasting Three.js vers le plan du sol, converti en coordonnées 2D), ou la direction de ZQSD.
- Aucun fichier 3D ne calcule de déplacement, de force, de collision, de chemin ou de physique. Les modèles lisent position, cap et vitesse pour choisir leur animation.
- **Preuve** (`tools/test-3d.cjs`) : même graine (7), mêmes 600 entrées en été. Les positions et vitesses du chien et des 35 animaux sont identiques dans la 2D seule et dans la 3D, qui dessine entre les pas. Après 20 images de rendu seul, l’empreinte `fingerprint` n’a pas bougé.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `main.js` | Chargement, boucle à pas fixe, caméras, souris et clavier, lumière des saisons, HUD, menus, fins de manche |
| `world3d.js` | La vallée reconstruite aux positions de la simulation : sol peint, rivière animée (ou gelée), pont voûté, murets, village et église, arbres de saison, forêt, montagnes, rochers, enclos et clôtures, herbe instanciée qui bouge au vent |
| `animals3d.js` | Moutons, agneaux (plus petits, plus clairs), bélier (cornes), chiens (nom ; Snowe, le chien du joueur, avec un anneau bleu ; leader doré à couronne), loups (anneau rouge, yeux lumineux la nuit) |
| `effects3d.js` | Météo (pétales, pollen, feuilles et pluie, neige poussée par le vent), fumée des cheminées, vision IA au sol (rubans épais lisibles en vue aérienne), fleurs, plantes toxiques et abeilles |
| `audio.js` | Sons générés (Web Audio) : aboiement, bêlements, hurlement, rivière, cloche, vent, ambiances et musique ; son spatialisé |
| `panels.js` | Réglages (gauche) et cerveau (droite) : réseau en direct, courbe d’apprentissage, tableau des chiens, onglet Mouton |
| `simulation.js` | Adaptateur dans l’iframe (voir plus haut) |
| `landscape.js`, `animalview.js` | Première scène de démonstration (conservés, plus utilisés) |

## Jouer

Menu : **Jouer**, **Entraîner** (cerveau entraîné ou vierge, vitesse ×1 à ×8), **Observer** (meilleur cerveau, sans mutation), **L’année du berger**, **Choisir une saison**, **Réglages**. Un lien discret ouvre la version 2D.

| Touche | Action |
| --- | --- |
| Clic gauche sur le terrain (ou maintenu) | Cible du chien contrôlé |
| Clic sur un chien / un mouton | Contrôler ce chien / voir le cerveau de ce mouton |
| ZQSD, flèches | Diriger le chien (selon la caméra) |
| Espace | Aboyer |
| Maj | Sprint |
| 1 à 8 | Choisir le chien contrôlé |
| V | Yeux du chien, derrière le chien, vue aérienne qui suit le chien |
| Molette | Zoom (vue aérienne, vue de derrière) |
| Clic droit glissé | Tourner le regard (yeux du chien, derrière le chien) |
| I ou TAB maintenu | Vision IA au sol : vitesses, forces, perception, vecteurs « ahead », cercle de wander et cible des loups, colliders, cercles d’entrée, comportement dominant (D sert au déplacement ZQSD) |
| H | Mode photo : interface cachée, partie en pause, caméra libre (ZQSD, E / C pour monter et descendre, souris glissée, molette), Entrée enregistre une image PNG ; H pour revenir |
| Survol d’un mouton | Son nom et son caractère (peureux, curieux, têtu, calme, gourmand) |
| P, R, M, Échap | Pause, recommencer, couper le son, menu |

## Vérification

`PLAYWRIGHT_MODULE=<chemin de playwright> node tools/test-3d.cjs` depuis `berger-des-saisons/`, avec le serveur du dépôt sur le port 5501. Le test vérifie :
- le déterminisme 2D seule / 3D et l’absence d’écriture par le rendu ;
- le clic sur le terrain, le clavier, les caméras, le zoom et la vision IA au sol ;
- les réglages (nombre de chiens), le choix du chien et les modes ;
- le panneau du réseau, l’enregistrement du cerveau et les 4 saisons, avec leurs captures (`verification/3d-*.png`) ;
- les images par seconde (4 chiens, 60 moutons).

Résultats : `verification/resultats-3d.json`. `python3 tools/montage-3d.py` place chaque saison à côté de son image de référence, dans `verification/archives/3d-comparaisons/` (non publié).

## Ressources

Voir `../CREDITS.md` et `assets/sources.json` : modèles tevy (CC0), loup de Quaternius (CC0), border collie de vinish.dev (CC BY 4.0), Three.js 0.170.0 (MIT). Aboiement : « dog tripple bark », crazymonke9 (Freesound, CC BY 4.0) ; les autres sons sont générés par le code.
