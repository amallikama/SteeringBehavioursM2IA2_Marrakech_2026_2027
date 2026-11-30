# Mes travaux pendant le cours — Steering Behaviors

*Mouaad AMALIK — Master IA2, cours de Michel Buffa*

Pendant le cours, je ne me suis pas contenté de faire tourner les exemples : à chaque nouveau comportement, j'ai eu envie de le mettre en scène dans un petit jeu, pour comprendre ce qu'il faisait vraiment et voir ses limites. Voici les trois jeux que j'ai construits, chacun à partir d'un dossier du cours. Ils m'ont ensuite beaucoup servi pour mon projet, *Le Berger des Saisons*.

Toutes les images ci-dessous sont dans le dossier `captures-travaux-du-cours/`.

---

## 1. Combat aérien — `2-PursueEvade/`

Quand on a vu `pursue` et `evade`, j'ai tout de suite pensé à des avions de chasse. Je voulais surtout *voir* la différence entre une poursuite naïve et la poursuite parfaite, qui calcule le point d'interception avec la loi des sinus.

![Combat aérien](captures-travaux-du-cours/avions-1-combat.png)

Ce que j'ai fait :
- un avion de ligne qui erre tranquillement avec `wander`, puis qui fuit avec `evade` dès qu'un chasseur entre dans son rayon de détection ;
- un chasseur qui patrouille, puis passe en attaque et vise sa cible avec `pursuePerfect` ; j'affiche le point d'interception et un « LOCK ON » pour qu'on comprenne ce qu'il anticipe ;
- un mode « fantôme » qui fait voler côte à côte `pursue` et `pursuePerfect`, pour comparer les deux en direct ;
- ensuite je me suis pris au jeu : bombardier, missiles à tête chercheuse, leurres, escadrille et escorte, explosions et fumée, et un mode survie où l'on pilote son propre avion à la souris.

![Vision debug : rayons de détection et point d'interception](captures-travaux-du-cours/avions-2-debug.png)

Avec la touche D, on voit les rayons de détection et les vecteurs : c'est là que j'ai vraiment compris pourquoi `pursuePerfect` gagne presque toujours.

**Jouer** : `2-PursueEvade/index.html`

---

## 2. Arrival — `3-Arrival/`

`arrive` paraît simple, mais c'est le comportement que j'ai le plus exploré. Le paramètre `d` (s'arrêter à une distance de la cible) ouvre énormément de possibilités.

![Le serpent](captures-travaux-du-cours/arrival-1-serpent.png)

Ce que j'ai fait :
- d'abord, j'ai corrigé deux détails : la zone de freinage était dessinée avec son rayon au lieu de son diamètre, et `flee` devait inverser la vitesse désirée ;
- un **serpent** : chaque anneau fait `arrive` sur le précédent avec une distance `d`, et j'en ai fait un vrai jeu Snake ;
- des **formations** de suiveurs autour d'un leader (en V, en ligne, en pentagone, en carré), avec le leader following du cours ;

![Formation en V derrière le leader](captures-travaux-du-cours/arrival-2-formation.png)

- du **texte** formé par des centaines de véhicules qui rejoignent chacun leur point, puis qui se transforme ;

![Texte formé par des véhicules](captures-travaux-du-cours/arrival-3-texte.png)

- et pour finir un **aquarium** : un banc de poissons (séparation, alignement, cohésion) qui fuit un requin, des proies et des prédateurs qui naissent et meurent, et un petit graphique qui suit la population.

![Banc de poissons et requin](captures-travaux-du-cours/arrival-4-poissons.png)

**Jouer** : `3-Arrival/index.html` (un menu permet de choisir chaque scénario)

---

## 3. Chasse aux cibles · Hiver — `projet/`

Pour le suivi de chemin, j'ai eu envie de sortir des exemples abstraits : j'ai imaginé des skieurs sur une montagne enneigée.

![Poursuite des cibles](captures-travaux-du-cours/ski-1-poursuite.png)

Ce que j'ai fait :
- au début, les skieurs suivent la souris avec `arrive`, puis ils se lancent sur les cibles les plus proches avec `pursue` (et dans un scénario, les cibles fuient) ;
- ensuite, un **circuit fermé** inspiré de la Formule 1 : les skieurs suivent la piste avec le path following du cours, évitent les sapins avec `avoid` et gardent leurs distances avec `separation` ;

![Circuit fermé](captures-travaux-du-cours/ski-2-circuit.png)

- enfin, une **course** contre les skieurs IA, avec chronomètre et tours ; j'ai ajouté la neige, les particules, de la musique et des sons pour que ça ressemble à un vrai jeu.

![Course contre les IA](captures-travaux-du-cours/ski-3-course.png)

**Jouer** : `projet/index.html`

---

## Ce que ces jeux m'ont apporté pour le Berger des Saisons

En construisant mon projet, je me suis rendu compte que je réutilisais presque tout ce que j'avais appris ici :
- la **poursuite des avions** est devenue celle des **loups**, qui chassent le mouton isolé avec `pursuePerfect` ;
- le **serpent** m'a donné l'idée des **agneaux** qui suivent leur mère avec `arrive` et une distance `d`, et les formations m'ont appris le leader following du **bélier** ;
- le **circuit des skieurs** m'a servi pour le **chemin d'été**, où le troupeau traverse le pont en file.

*Pour ces jeux, je me suis aidé d'assistants IA (ils sont listés dans le README), que j'ai guidés étape par étape : j'ai choisi les idées, validé chaque étape et vérifié le résultat dans le navigateur.*
