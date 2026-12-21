#!/usr/bin/env bash
# Regenera la web desde una exportación del registro y deja el resultado en la raíz del repo.
# Uso: bash _fuente/actualiza.sh <export_gatos.txt> [export_empresas.txt]
# Si no se pasa export_empresas, se conservan las empresas ya publicadas.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
EMP="${2:-}"
if [ -z "$EMP" ] && [ -f "$REPO/empresas.json" ]; then mkdir -p "$TMP/keep"; cp "$REPO/empresas.json" "$TMP/keep/"; [ -d "$REPO/empresas" ] && cp -r "$REPO/empresas" "$TMP/keep/"; fi
python3 -I "$REPO/_fuente/build.py" "$1" "$REPO/_fuente/plantilla" "$TMP/web" "$REPO/_fuente/blobs" $EMP
find "$REPO" -mindepth 1 -maxdepth 1 ! -name .git ! -name _fuente ! -name README.md ! -name CNAME -exec rm -rf {} +
cp -r "$TMP/web/." "$REPO/"
if [ -d "$TMP/keep" ]; then cp -r "$TMP/keep/." "$REPO/"; fi
echo "Web regenerada en $REPO"
