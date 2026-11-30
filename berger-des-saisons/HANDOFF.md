# Reprise — Le Berger des Saisons

30 novembre 2026, branche `berger`. Aucun commit, aucun push : tout le travail est sur le disque.

## Comment lancer

- Serveur statique du dépôt sur le port 5501 (Live Server, ou `python3 -m http.server 5501 --bind 127.0.0.1` depuis `mon-travail/`).
- Le jeu 3D : `http://127.0.0.1:5501/berger-des-saisons/`, qui redirige vers `version-3d/`.
- La simulation 2D : `http://127.0.0.1:5501/berger-des-saisons/simulation.html` (lien « Version 2D (simulation) » du menu).

Vérifications, depuis `berger-des-saisons/` :

```sh
PLAYWRIGHT_MODULE=<playwright> node tools/test-browser.cjs   # suite 2D
PLAYWRIGHT_MODULE=<playwright> node tools/test-3d.cjs        # jeu 3D, preuve de déterminisme 2D seule / 3D
bash ../scripts/compare-prof.sh                               # copies du cours
python3 tools/pedagogical_audit.py --check
python3 tools/modif_inventory.py --check
PLAYWRIGHT_MODULE=<playwright> node tools/train-dogs.cjs     # entraînement sans affichage, mesure génération 1 contre 20
python3 tools/montage-3d.py                                    # saisons 3D à côté des images de la vallée (archives)
```

## État

Toutes les étapes de la commande ont été faites, de la 1 à la 12. Mesures et limites : `DOCUMENTATION-TECHNIQUE.md`, section « Vérifications ». Le README ne contient que la section MON EXPERIENCE du propriétaire : ne jamais le modifier.

## Décisions prises seules

1. **Une seule vallée pour les quatre saisons** (`Valley`, `CONFIG.valley`).
   - La carte illustrée du printemps (`IllustratedValley`, autre session) est gardée sur le disque mais n’est plus utilisée.
   - Raisons : elle laissait entrer des animaux par les murs de l’enclos (test « porte seule » en échec), et la 3D doit reconstruire une seule géographie.
2. **L’adresse principale ouvre la 3D.**
   - `index.html` redirige vers `version-3d/`.
   - La 2D est `simulation.html`, copie de l’ancien `index.html`, sans autre changement.
3. **Plusieurs chiens.**
   - Un mouton ou un loup réagit au chien le plus proche (lignes `// MODIF`).
   - Un mouton créé hors de la partie, comme dans certains tests, garde son chien.
   - `separate` (dossier 6) s’applique entre chiens.
   - « Suivre mon chien » : `arrive` vers le point situé derrière le chien suivi.
4. **Entrées du cerveau des chiens.**
   - La liste de l’énoncé compte 9 entrées : le réseau en a donc 9.
   - Les angles sont mesurés par rapport à l’axe troupeau → enclos, pour qu’une même consigne vaille partout.
   - L’angle de sortie part de l’arrière du troupeau. Une sortie sigmoïde vaut 0,5 au départ ; mesuré depuis l’avant, un cerveau vierge visait l’avant du troupeau et le repoussait.
5. **Points.** Un animal rentré seul par le cercle d’entrée rapporte ses +10 au dernier chien qui l’a eu dans son rayon de peur, moins de 15 s avant. Sans cette règle, presque aucun +10 n’était attribué.
6. **Sélection et équipe.**
   - `tournamentSelection` choisit le leader dans la génération.
   - Le cerveau champion n’est remplacé que si l’équipe a fait au moins aussi bien. Les chiens jouent ensemble : sans cette règle, les points baissaient de génération en génération.
   - Une session d’entraînement garde la même disposition de départ.
   - Les chiens se placent en éventail autour de la cible commune : avec un cerveau partagé, ils s’agglutinaient.
   - Taux de mutation : 0,15, comme `MUTATION_RATE` du dossier 9b.
   - L’outil hors ligne additionne les points de 3 dispositions par génération.
7. **Entraîner** utilise au moins 4 chiens ; **Observer** en utilise 4 si un seul chien est réglé.
8. **Cerveau des moutons** (autre session) : modulation des poids limitée à ±20 % au lieu de ±50 %. À ±50 %, des cerveaux aléatoires dispersaient le troupeau (test du suivi du bélier en échec).
9. **Agneau héritier.** Il naît et compte dans la manche, mais pas parmi les sauvés ni les survivants de l’année, qui mesurent le troupeau de départ.
10. **ADN du dossier 8.**
    - 4 gènes, comme chez le prof.
    - Rayon de perception des fleurs tiré entre 60 et 100 px, et non entre 0 et 100 : un mouton doit pouvoir brouter.
    - La santé ne tue pas, puisque le jeu compte les animaux sauvés. Elle ralentit seulement un mouton sous 0,5.
    - Mutation de l’agneau : 0,1 au lieu de 0,01.
    - Plantes toxiques au printemps et en été (8 par saison).
11. **Errance** (`wander`, dossier 4) : seulement quand le mouton ne suit plus le bélier (hors de vue, ou bélier rentré) et n’a ni peur ni fleur.
12. **Enclos 2 et 3** : contre le bord est, porte à l’ouest, deux rochers dans leurs coins rentrants. La victoire compte les animaux de tous les enclos.
13. **Modèles 3D.**
    - Loup de Quaternius (CC0, animé).
    - Pas de bélier libre trouvé : variante du mouton, plus grande, avec des cornes construites en 3D (signalé).
    - Agneau : mouton plus petit et plus clair.
    - Cerisier, hêtre, rocher, roseaux et lupins : tevy, CC0.
14. **Vision IA en 3D : I ou TAB maintenu.** D sert au déplacement ZQSD (« droite »), donc pas à la vision IA.
15. **Son** entièrement généré par le code (Web Audio) : aucune licence tierce.
16. **Restauration des 6 adaptations d’affichage** (`seek`, `pursue`, `pursuePerfect`, `follow`, `avoidCorrige`, `path.js`), à l’identique.
    - `DebugView.compute` rend leurs dessins muets hors de la vision IA.
    - Le drapeau global `debug` du dossier 5-3 est défini par `debugView.js`.
    - `DebugView.drawPath` trace le pointillé du sentier.
    - Un trait demandé sans couleur est rouge, comme le `drawVector` du dossier 2 appelé par `pursue`.
    - Le cercle de freinage reprend le diamètre du cours ; le test a été mis à jour.
17. **Tests 2D adaptés aux ajouts.**
    - Pause pendant les vérifications de poids : le cerveau des moutons les module.
    - Poids de base remis pour le test d’étiquette.
    - Agneau héritier accepté dans le compte de la victoire.
    - Positions des tests déplacées vers des zones libres de la vallée.
19. **Équilibrage du 30 novembre au soir** : 3 plantes toxiques au printemps ; distance `d` de `boundaries` portée à 60 px pour le troupeau ; hiver avec un départ loin des bords et une vue du bélier de 340 px.
20. **Mode photo (H)** : il remplace le mode cinéma. E et C font monter et descendre la caméra, car A est la touche Q (gauche) d’un clavier AZERTY.
21. **Caractères des moutons** : peureux → peureux, courageux → têtu, paresseux → gourmand, normal → calme ou curieux en alternance ; agneau curieux, bélier têtu (Hector).
18. **Menu 3D** : les 4 photos autorisées servent de fond aux cartes « Choisir une saison », seulement à l’accueil.

## Limites connues

- **Apprentissage** : mesure honnête dans `verification/apprentissage.json` (voir `DOCUMENTATION-TECHNIQUE.md`).
- **Images par seconde** : mesurées dans Chrome sans tête (`verification/resultats-3d.json`). À remesurer dans un navigateur normal avec GPU.
- **Équilibrage des saisons sur la vallée** : dans les cibles sur 8 graines (printemps 8/8 en 61 s, été 8/8 en 95 s, automne 8/8 avec 2,1 pertes, hiver 6/8 en 68 s). La confirmation sur 30 graines reste à faire.
- **Interface 2D** : inchangée, puisqu’on ne dessine plus la 2D. Elle reste jouable pour le prof.
