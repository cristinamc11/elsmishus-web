#!/usr/bin/env python3
"""Lista (con 3.er argumento opcional: export de empresas, también los logos) los /_blob/<id> de las fotos de gatos que se publican (en adopción, reservados, adoptados)
que aún no están en la carpeta de blobs. Uso: python3 -I faltan_blobs.py <export> <carpeta_blobs>"""
import json, pathlib, re, sys

def lee(path):
    for linea in open(path, encoding="utf-8"):
        i = linea.find("{")
        if i < 0:
            continue
        try:
            o = json.loads(linea[i:])
        except Exception:
            continue
        if isinstance(o.get("data"), dict):
            yield o["data"]

carpeta = pathlib.Path(sys.argv[2])
for g in lee(sys.argv[1]):
    if g.get("estado") not in ("En adopción", "Reservado", "Adoptado"):
        continue
    urls = [g.get("foto") or ""]
    if g.get("estado") != "Adoptado":
        urls += [u for u in (g.get("fotosExtra") or [])[:6] if isinstance(u, str)]
    for u in urls:
        m = re.match(r"/_blob/([0-9a-f]+)$", u)
        if m and not list(carpeta.glob(m.group(1) + ".*")):
            print(m.group(1))

if len(sys.argv) > 3:
    for e in lee(sys.argv[3]):
        if (e.get("mostrar") or "").strip() == "No" or not (e.get("nombre") or "").strip():
            continue
        m = re.match(r"/_blob/([0-9a-f]+)$", e.get("foto") or "")
        if m and not list(carpeta.glob(m.group(1) + ".*")):
            print(m.group(1))
