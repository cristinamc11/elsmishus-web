#!/usr/bin/env bash
# Regenera la web desde una exportación del registro y deja el resultado en la raíz del repo.
# Uso: bash _fuente/actualiza.sh <export_gatos.txt>
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
python3 -I "$REPO/_fuente/build.py" "$1" "$REPO/_fuente/plantilla" "$TMP/web" "$REPO/_fuente/blobs"
find "$REPO" -mindepth 1 -maxdepth 1 ! -name .git ! -name _fuente ! -name README.md ! -name CNAME -exec rm -rf {} +
cp -r "$TMP/web/." "$REPO/"
echo "Web regenerada en $REPO"
