#!/bin/sh
# Extrait les méthodes répertoriées, produit les vrais diffs et contrôle les MODIF.
# Aucun filtre ne masque les lignes supprimées ni les différences inattendues.
set -eu
repo_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
exec python3 "$repo_dir/berger-des-saisons/tools/compare_sources.py" --audit --print-diffs --check "$@"
