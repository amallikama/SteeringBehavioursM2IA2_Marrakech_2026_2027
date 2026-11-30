#!/usr/bin/env python3
"""Rapport reproductible des sources pédagogiques, sans modifier le moteur ni les originaux."""
import argparse
import difflib
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent.parent / 'prof-buffa'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
records = json.loads((ROOT / 'verification/sources.json').read_text())
decisions = {
 'seekOriginal': 'Renommage pour réunir deux seek. Non indispensable au calcul ; restaurable en isolant les variantes dans leurs classes originales, sans écraser seek de Arrival.',
 'flee': 'Changement réel de formule : inversion de la vitesse désirée au lieu de la force. Correction historique autorisée par le propriétaire, mais non identique au TP. Non indispensable à l’exécution ; restauration possible avec risque de fuite nulle dans certains états. Décision pédagogique prioritaire à faire approuver avant modification.',
 'seek': 'Diamètre du cercle de freinage multiplié par deux. Non indispensable au calcul ; restauration possible, avec retour à la représentation originale.',
 'pursue': 'Dessins conditionnels, styles isolés et couleur explicite. Non indispensable au calcul ; restauration possible après adaptation externe de l’affichage et de drawVector.',
 'evade': 'Changement réel de formule comme flee. Non indispensable à l’exécution ; restauration possible mais change la réaction aux loups. Autorisation préalable requise pour arbitrer cette correction historique.',
 'pursuePerfect': 'Ajout de Vehicle.debug à la condition de dessin. Non indispensable ; restauration possible en pilotant showInterception depuis les appelants.',
 'follow': 'Drapeau global debug remplacé par Vehicle.debug et styles isolés. Non indispensable au calcul ; restauration possible avec liaison externe du drapeau global.',
 'avoid': 'Ajout du paramètre vehicules au lieu de la globale du TP. Non indispensable ; restauration possible si le contexte global original est fourni.',
 'avoidCorrige': 'Conditions de debug, styles, couleur et capteur affiché supplémentaires. Calcul de force conservé. Non indispensable au calcul ; restauration possible, mais les dessins inconditionnels doivent être pris en compte dans le rendu.',
 'separate': 'maxspeed/velocity/maxforce remplacés par maxSpeed/vel/maxForce. Nécessaire avec les propriétés actuelles ; restauration envisageable avec des alias externes, à tester sans dupliquer le calcul.',
 'flock': 'Les applyForce sont remplacés par une somme retournée et bornée. Modification de structure et de saturation, pas seulement cosmétique. Nécessaire au contrat actuel de composition si utilisé ; restauration possible uniquement en évitant toute double application des forces.',
 'findProjectionObstacle': 'Renommage pour éviter la collision entre deux fonctions de conventions différentes. Nécessaire au chargement global actuel ; restauration possible avec isolation des espaces de noms.',
 'constructor': 'Initialisation commune ajoutée pour les méthodes de plusieurs TP et BehaviorManager. Nécessaire à l’assemblage actuel ; déplacement vers une sous-classe/adaptateur envisageable, pas de restauration isolée sûre.',
 'path.js': 'Signature display étendue et retour du chemin dessiné en pointillés. Non indispensable à la navigation ; restauration possible avec dessin spécifique externe.',
 'leaderFollowing': 'applyBehaviors renommé ; forces mémorisées et activation dans BehaviorManager au lieu de applyForce. Nécessaire à l’orchestration actuelle ; restauration demande un adaptateur pour ne pas appliquer deux fois les forces.',
 'eat': 'Dossier 8 : la liste contient des plantes (Vehicle) dont on lit la position, et une plante mangée repousse ailleurs (consume) au lieu d’être retirée par splice. Calcul (plus proche dans le rayon de perception, seek, effet sur la santé) inchangé. Nécessaire pour des plantes objets du jeu ; restauration possible avec une liste de vecteurs.',
 'tournamentSelection': 'Dossier 9b : la taille du tournoi (5) devient le réglage CONFIG.learning.tournamentSize. Algorithme inchangé ; restauration immédiate en remettant la constante.',
 'obstacle': 'super et vitesse nulle ajoutés dans une classe devenue sous-classe de Vehicle. Nécessaire à la règle actuelle des objets Vehicle ; restauration possible par composition autour de l’Obstacle original, après validation de la règle d’héritage.'
}
out = ['# Conformité pédagogique — état vérifié, pas certification du professeur\n',
'Les éléments identiques et adaptés (bilan en fin de rapport) concernent les entrées du manifeste verification/sources.json, et non des fichiers complets. Une annotation MODIF prouve la traçabilité, pas l’autorisation pédagogique. Aucun comportement n’est modifié par cet audit.\n',
'## Provenance et limites\n',
f'Sources lues uniquement : `{SOURCE}`. Les fichiers complets sont empreintés ci-dessous ; les extraits sont comparés sans normalisation des commentaires. Les deux lignes de provenance de Path sont exclues comme dans l’outil historique.\n',
'BehaviorManager : aucune déclaration `class BehaviorManager` retrouvée dans prof-buffa lors de la recherche locale. Le fichier du jeu est conservé ; son attribution au professeur reste non établie. Vehicle assemble plusieurs versions du cours et ne constitue pas une copie intégrale d’un seul fichier. Classes sources : Vehicle, Boid (7-Boids), Path, Obstacle, CockroachLeader et CockroachSoldier (voir déclarations exactes ci-dessous).\n',
'## Inventaire des fichiers sources\n']
for name in sorted({r['source'] for r in records}):
 data=(SOURCE/name).read_bytes()
 classes=re.findall(r'class\s+(\w+)',data.decode())
 out.append(f'- `{name}` — classes : {", ".join(classes)} — SHA-256 `{hashlib.sha256(data).hexdigest()}`')
out += ['\n## Utilisation réelle et code propre au projet\n',
'Dog compose arrive, avoidCorrige, separate et boundaries. Sheep compose les comportements de troupeau, flee/evade et le suivi du leader ; Ram et Lamb héritent de Sheep. Wolf compose wander, pursuePerfect, flee et seek. Les sous-classes décoratives emploient Vehicle. Les appels sont dans entities/ ; sketch.js orchestre préparation, forces et intégration. BehaviorManager pondère les forces sans deuxième implémentation des steering behaviors.\n',
'Fonctionnalités du projet : saisons, vent/courant, peur transmise, personnalités, ressources florales, collisions de dernier recours, victoire/défaite, campagne, UI, sauvegardes et décor. Les écarts hors extraits sont inventoriés dans verification/diffs-professeur.md. L’inventaire ne couvre pas une preuve exhaustive de provenance de chaque ligne du projet.\n',
'## Comparaisons et examen individuel\n']
changed=0
for r in records:
 original=(SOURCE/r['source']).read_text()
 game=r.get('gameFile','vehicle.js')
 current=(ROOT/game).read_text()
 def extract(text,name,kind):
  pattern=(r'^  '+re.escape(name)+r'\([^\n]*\) \{.*?^  \}' if kind=='method' else r'^function '+re.escape(name)+r'\(.*?^\}')
  return re.search(pattern,text,re.M|re.S).group()+'\n'
 if r['kind']=='file': current=current.split('\n',2)[2]
 else:
  original=extract(original,r['original'],r['kind'])
  current=extract(current,r['game'],r['kind'])
 name=r.get('game',game)
 out.append(f'### {game} — {name}\n\nSource : `{r["source"]}`. SHA-256 extrait original : `{hashlib.sha256(original.encode()).hexdigest()}`.\n')
 if original==current:
  out.append('Identique (diff vide).\n')
  continue
 changed+=1
 key='obstacle' if game=='entities/obstacle.js' else name
 out.append(decisions[key]+'\n')
 out.append('Original :\n```javascript\n'+original+'```\nActuel :\n```javascript\n'+current+'```\nDiff exact :\n```diff\n'+''.join(difflib.unified_diff(original.splitlines(True),current.splitlines(True),fromfile=r['source'],tofile=game))+'```\n')
out += [f'## Bilan\n\n{len(records)-changed} extraits identiques ; {changed} adaptations examinées. flee et evade restaurés à l’identique avec autorisation explicite du propriétaire (non-régression : verification/non-regression-flee-evade.json). Le 30 novembre, seek, pursue, pursuePerfect, follow, avoidCorrige et path.js ont été restaurés à l’identique : leurs dessins de debug sont rendus visibles ou muets par debugView.js (DebugView.compute), le pointillé du sentier est tracé par DebugView.drawPath. Ajouts du 30 novembre : eat (dossier 8), tournamentSelection et NeuralNetwork (dossier 9b).\n',
'## Contrôle après chaque phase\n\n```sh\npython3 tools/pedagogical_audit.py --check\npython3 tools/compare_sources.py --check --audit\n```\nLe premier contrôle échoue si les fichiers sources, extraits ou décisions générées divergent du présent rapport. Ne régénérer la référence qu’après revue des écarts.\n',
'## Three.js\n\nRendu et synchronisation seulement : (x, y) IA vers (X, Z), altitude vers Y. Aucune nouvelle implémentation de steering. Toute modification du code original demande une autorisation préalable. Les règles spécifiques du professeur sur les assistants IA restent à confirmer dans les supports disponibles ; aucune autorisation du professeur n’est déduite de l’usage antérieur des assistants.\n']
content='\n'.join(out)
target=ROOT/'PEDAGOGICAL_COMPLIANCE.md'
if args.check:
 if not target.exists() or target.read_text()!=content: raise SystemExit('ÉCHEC : rapport pédagogique désynchronisé.')
 print(f'OK : {len(records)-changed} identiques, {changed} adaptations ; empreintes sources conformes.')
else:
 target.write_text(content)
 print('Rapport pédagogique écrit.')
