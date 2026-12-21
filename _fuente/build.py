#!/usr/bin/env python3
"""Genera la web pública de Els Mishus a partir del registro (colección «gatos»
del artefacto Gestión Els Mishus, exportada con db_list as_file).

Uso: python3 -I build.py <export_gatos.txt> <plantilla_dir> <salida_dir> [carpeta_blobs] [export_empresas.txt]

Solo publica datos pensados para el público: nunca adoptantes, acogidas,
ubicación, microchip ni notas internas.
"""
import base64, hashlib, json, re, shutil, sys, datetime, pathlib

MAX_ADOPTADOS = 1000
CLAVES = ["Dónde está", "Compatible con gatos", "Test FeLV/FIV", "Adopción conjunta", "Carácter"]


def lee(path):
    for linea in open(path, encoding="utf-8"):
        i = linea.find("{")
        if i < 0:
            continue
        try:
            o = json.loads(linea[i:])
        except Exception:
            continue
        d = o.get("data") if isinstance(o.get("data"), dict) else None
        if d:
            d.setdefault("id", o.get("id"))
            yield d


def notas(t):
    """Separa «Clave: valor. Clave: valor» en un diccionario."""
    t = t or ""
    pat = "(" + "|".join(re.escape(k) for k in CLAVES) + r")\s*:"
    partes = re.split(pat, t)
    out = {}
    for k, v in zip(partes[1::2], partes[2::2]):
        out[k] = v.strip().rstrip(".").strip()
    return out


def edad(d, hoy):
    n = d.get("nacimiento") or ""
    if re.fullmatch(r"\d{4}-\d\d-\d\d", n):
        a = datetime.date.fromisoformat(n)
        m = (hoy.year - a.year) * 12 + hoy.month - a.month - (hoy.day < a.day)
        if m >= 0:
            if m < 1:
                return "Menos de 1 mes"
            if m < 24:
                return f"{m} {'mes' if m == 1 else 'meses'}"
            return f"{m // 12} años"
    return (d.get("edad") or "").strip()


BLOBS = None  # carpeta con las fotos subidas al registro como /_blob/<id> (descargadas con read_asset)
FALTAN = []


def guarda_foto(d, out):
    return guarda_url(d.get("foto") or "", out)


def guarda_fotos(d, out):
    """Foto principal + fotos extra (campo fotosExtra), sin repetir."""
    lista = []
    for u in [d.get("foto") or ""] + list(d.get("fotosExtra") or [])[:6]:
        r = guarda_url(u, out) if isinstance(u, str) else ""
        if r and r not in lista:
            lista.append(r)
    return lista


def guarda_url(f, out, carpeta="fotos"):
    b = re.match(r"/_blob/([0-9a-f]+)$", f)
    if b:
        hallado = sorted(BLOBS.glob(b.group(1) + ".*")) if BLOBS else []
        if not hallado:
            FALTAN.append(b.group(1))
            return ""
        datos = hallado[0].read_bytes()
        ext = {"jpeg": "jpg"}.get(hallado[0].suffix[1:].lower(), hallado[0].suffix[1:].lower())
    else:
        m = re.match(r"data:image/(png|jpe?g|webp|gif);base64,(.+)$", f, re.S)
        if not m:
            return ""
        ext = {"jpeg": "jpg"}.get(m.group(1), m.group(1))
        datos = base64.b64decode(m.group(2))
    nombre = hashlib.sha1(datos).hexdigest()[:16] + "." + ext
    (out / carpeta).mkdir(parents=True, exist_ok=True)
    (out / carpeta / nombre).write_bytes(datos)
    return carpeta + "/" + nombre


def si_no(v):
    v = (v or "").strip().lower()
    return "Sí" if v.startswith("s") else "No" if v.startswith("n") else ""


def main(src, plantilla, out, blobs=None, empresas_src=None):
    global BLOBS
    BLOBS = pathlib.Path(blobs) if blobs else None
    out = pathlib.Path(out)
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(plantilla, out)
    hoy = datetime.date.today()
    gatos = list(lee(src))
    por_id = {g["id"]: g for g in gatos}
    en_adopcion, adoptados = [], []

    for g in gatos:
        est = g.get("estado")
        if est in ("En adopción", "Reservado"):
            n = notas(g.get("notas"))
            felv = g.get("felv") or ""
            juntos = [x["nombre"] for x in gatos if g.get("grupo") and x is not g and x.get("grupo") == g["grupo"]]
            conj = n.get("Adopción conjunta", "")
            if not juntos and conj.lower().startswith("si"):
                resto = re.sub(r"^s[ií]\s*(con)?\s*", "", conj, flags=re.I)
                juntos = [x.strip() for x in re.split(r"[,.&]|\by\b", resto, flags=re.I) if x.strip()]
            en_adopcion.append({
                "id": hashlib.sha1(str(g["id"]).encode()).hexdigest()[:10],
                "nombre": g.get("nombre", "").strip(),
                "estado": est,
                "sexo": g.get("sexo") if g.get("sexo") in ("Macho", "Hembra") else "",
                "edad": edad(g, hoy),
                "color": (g.get("descripcion") or "").strip(),
                "felv": "Negativo" if felv == "Negativo" else felv if felv.startswith("Positivo") else "",
                "esterilizado": {"Sí": "Sí", "No": "No"}.get(g.get("ester"), ""),
                "compatibleGatos": si_no(n.get("Compatible con gatos")),
                "caracter": n.get("Carácter", ""),
                "juntos": juntos,
                "fotos": guarda_fotos(g, out),
            })
            en_adopcion[-1]["foto"] = (en_adopcion[-1]["fotos"] or [""])[0]
        elif est == "Adoptado" and g.get("foto"):
            f = (g.get("adopcion") or {}).get("fecha") or ""
            adoptados.append((f, g))

    # Adopción conjunta: mismo «grupo» en el registro, o misma familia el mismo día.
    # La clave solo sirve para agrupar aquí: nunca se publica nada del adoptante.
    def clave(g):
        if g.get("grupo"):
            return "g:" + str(g["grupo"])
        a = g.get("adopcion") or {}
        quien = re.sub(r"\s+", " ", (a.get("nombre") or "").strip().lower())
        return "a:" + quien + "|" + (a.get("fecha") or "") if quien else "solo:" + str(g.get("id"))
    adoptados.sort(key=lambda x: (x[0], clave(x[1])), reverse=True)
    lista_adop, claves = [], []
    for f, g in adoptados[:MAX_ADOPTADOS]:
        nombre = (g.get("nombreDefinitivo") or g.get("nombre") or "").strip()
        if not nombre or nombre.lower().startswith("sin nombre"):
            continue
        lista_adop.append({"nombre": nombre, "foto": guarda_foto(g, out)})  # sin fecha de adopción (lo pidió Cristina)
        claves.append(clave(g))
    cuenta = {k: claves.count(k) for k in set(claves)}
    packs = {}
    for item, k in zip(lista_adop, claves):
        if cuenta[k] > 1:
            item["pack"] = packs.setdefault(k, len(packs) + 1)

    en_adopcion.sort(key=lambda c: (c["estado"] != "En adopción", c["nombre"].lower()))
    datos = {
        "actualizado": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="minutes"),
        "enAdopcion": en_adopcion,
        "adoptados": lista_adop,
        "totalAdoptados": sum(1 for g in gatos if g.get("estado") == "Adoptado" or g.get("fueAdoptado")),
        "totalRescatados": len(gatos),
    }
    (out / "data.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    if empresas_src:
        publica_empresas(empresas_src, out)
    versiona(out)
    if FALTAN:
        print("AVISO: faltan fotos /_blob/ por descargar: " + " ".join(sorted(set(FALTAN))))
    print(f"{len(en_adopcion)} en adopción, {len(lista_adop)} adoptados recientes, total adoptados {datos['totalAdoptados']}")


def publica_empresas(src, out):
    """Empresas solidarias: solo nombre, colaboración, web (https) y logo. Nunca las notas internas."""
    lista = []
    for e in lee(src):
        nombre = (e.get("nombre") or "").strip()
        if not nombre or (e.get("mostrar") or "").strip() == "No":
            continue
        web = (e.get("web") or "").strip()
        lista.append({
            "n": nombre,
            "c": (e.get("colabora") or "").strip(),
            "w": web if web.lower().startswith("https://") else "",
            "l": guarda_url(e.get("foto") or "", out, "empresas"),
        })
    lista.sort(key=lambda x: x["n"].lower())
    (out / "empresas.json").write_text(json.dumps(lista, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lista)} empresas solidarias")


def versiona(out):
    """Añade ?v=<huella> a los .css/.js de cada página para que el navegador no use copias viejas."""
    huella = {f.name: hashlib.sha1(f.read_bytes()).hexdigest()[:8] for f in out.glob("*") if f.suffix in (".css", ".js")}
    for h in out.glob("*.html"):
        t = h.read_text(encoding="utf-8")
        for nombre, v in huella.items():
            t = re.sub(r'((?:src|href)=")' + re.escape(nombre) + r'(?:\?v=[0-9a-f]+)?"', r'\g<1>' + nombre + "?v=" + v + '"', t)
        h.write_text(t, encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:6])
