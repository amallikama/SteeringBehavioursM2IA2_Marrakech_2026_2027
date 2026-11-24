# Le Berger des Saisons

Un chien de berger guidera un troupeau autonome à travers quatre saisons grâce aux steering behaviors de Craig Reynolds étudiés dans le cours de Michel Buffa.

**État : étape 0 terminée, en attente de validation.** La prairie d’essai contient un seul véhicule qui rejoint la souris avec `arrive`. Le chien, les moutons et les saisons seront introduits aux étapes suivantes.

## Lancer et tester

Depuis la racine du dépôt, ouvrir `berger-des-saisons/index.html` avec **Live Server**. Avec la configuration actuelle : [ouvrir la prairie](http://127.0.0.1:5501/berger-des-saisons/).

1. Déplacer la souris dans le pré : le triangle accélère, freine et s’arrête près du repère.
2. Régler vitesse, force, rayon de freinage et poids de l’arrivée ; le mouvement change immédiatement.
3. Désactiver « Arrivée active » : la force disparaît, mais le véhicule conserve son inertie, conformément au modèle du cours.
4. Activer D ou la checkbox : cercle de freinage du cours, force verte et nom `arrive`. Maintenir TAB sur le terrain puis relâcher : la vision temporaire revient à l’état du verrou D.
5. P met en pause ; R replace le véhicule et la cible et reprend. Les réglages restent conservés.
6. Enregistrer une combinaison, modifier le poids/l’activation puis restaurer ; la restauration fonctionne aussi après rechargement.

| Commande | Action |
| --- | --- |
| Souris dans le terrain | Position de la cible d’arrivée |
| D / checkbox | Verrou de vision IA |
| TAB maintenue | Vision IA temporaire ; navigation native conservée dans le panneau |
| P | Pause / reprise |
| R | Recommencer la scène sans effacer les réglages |

La sauvegarde nommée `socle` contient les poids et états actifs du BehaviorManager dans `localStorage`. Les fonctions sont enregistrées par le code au démarrage et ne sont jamais sérialisées ni évaluées depuis JSON. Les couleurs de la légende anticipent les étapes suivantes ; seule l’arrivée est active dans cette scène.

## Sources du cours

| Fonctions | Origine dans `prof-buffa/` |
| --- | --- |
| seekOriginal, flee | 1-Seek/vehicle.js |
| pursue, evade, interceptions parfaites | 2-PursueEvade/vehicle.js |
| seek principal, arrive(target, d), applyForce, update | 3-Arrival/vehicle.js |
| wander, drawWanderDebug, drawArrow | 4-Wander/vehicle.js |
| Path, follow, findProjection | **5-3-PathFollowingComplex/** |
| avoid, avoidCorrige, boundaries, separate, voisinage, drawVector | 6-ObstacleAvoidance/vehicle.js |
| align, separation, cohesion, flock | 7-Boids/boids.js |

Voir [l’architecture](ARCHITECTURE.md), [les étapes](specification.md) et **[les diffs complets par méthode](verification/diffs-professeur.md)**. Les commentaires originaux sont conservés dans les corps copiés ; les différences nécessaires sont marquées `// MODIF`.

## Vérifications reproductibles

```sh
python3 berger-des-saisons/tools/compare_sources.py --check
```

Le script lit `../prof-buffa/` et ne l’écrit jamais. Pour une autre localisation : `--source /chemin/vers/prof-buffa`. Il contrôle que le rapport enregistré correspond encore aux sources et aux copies, sans masquer les changements autorisés.

Le test navigateur nécessite Live Server, Node, Playwright et Chrome. Si Playwright n’est pas résolu par Node, fournir `PLAYWRIGHT_MODULE` avec son chemin local ; `CHROME_BIN` et `BERGER_URL` sont également configurables :

```sh
node berger-des-saisons/tools/test-browser.cjs
```

[Résultats navigateur](verification/browser-results.json) · [Capture normale](verification/etape-0.png) · [Capture vision IA](verification/etape-0-debug.png).

La recette a utilisé Chrome headless isolé et le Live Server déjà actif sur le port 5501, car l’accès au navigateur interactif était indisponible. Aucune erreur console ou HTTP ; seuls les messages de Live Server apparaissent. Ces essais concernent le socle et des entrées valides des méthodes importées, pas les futures scènes de troupeau.

## Publication et outils

- GitHub Pages : à renseigner après publication autorisée ; aucun déploiement effectué.
- Vidéo YouTube : à renseigner par le propriétaire.
- IDE : espace de travail VS Code, extension Live Server.
- Assistant IA : Codex (famille GPT-6 ; identifiant précis non exposé dans cette session).
- Bibliothèques : p5.js et p5.sound copiés localement depuis `prof-buffa/1-Seek/libraries/`.

## MON EXPERIENCE

### Pourquoi ce jeu

### Comportements choisis

### Réglages

### Difficultés

### Solutions
