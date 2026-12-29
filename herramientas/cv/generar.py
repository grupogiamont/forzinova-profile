#!/usr/bin/env python3
"""Genera ozy/assets/documents/CV.pdf a partir de los mismos datos que usa la web.

Uso:  python3 herramientas/cv/generar.py
Necesita Chrome o Chromium (variable CHROME para indicar otro ejecutable).
No lleva teléfono ni documentos de identidad: solo lo que la página muestra.
"""
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from collections import Counter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
OZY = os.path.join(RAIZ, 'ozy')
SALIDA = os.path.join(OZY, 'assets', 'documents', 'CV.pdf')
CHROME = os.environ.get('CHROME', '/opt/google/chrome/chrome')

e = lambda s: html.escape(str(s or ''), quote=True)


def datos(n):
    with open(os.path.join(OZY, 'data', n + '.json'), encoding='utf-8') as f:
        return json.load(f)


def de_perfil_js():
    """Hitos, cifras, títulos y orden de los casos: se leen del script de la web para no duplicarlos."""
    js = open(os.path.join(OZY, 'js', 'perfil.js'), encoding='utf-8').read()
    bloque = lambda nombre, fin: js[js.index('const ' + nombre + ' = '):].split(fin, 1)[0]
    capas = [(int(a), b) for a, b in re.findall(r"\[(\d{4}), '([^']+)', '[^']+'\]", bloque('CAPAS', '];'))]
    cifra = {i: (a, c) for i, a, c in re.findall(r"'(proj-\d+)': \['([^']*)', '[^']*', '([^']*)'", bloque('CIFRA', '};'))}
    tit = {i: a for i, a in re.findall(r"'(proj-\d+)': \['([^']*)'", bloque('TIT', '};'))}
    orden = re.findall(r"'(proj-\d+)'", bloque('ORDEN', '];'))
    sub = re.search(r"sub: \['([^']+)'", js).group(1)
    ante = re.search(r"antetitulo: \['([^']+)'", js).group(1)
    inicio = int(re.search(r'INICIO = (\d{4})', js).group(1))
    ahora = int(re.search(r'AHORA = (\d{4})', js).group(1))
    return capas, cifra, tit, orden, sub, ante, inicio, ahora


INST = {'LICENCIAS Y CERTIFICACIONES': 'Licencias', 'VARIOS': 'Varios', 'IDIOMAS': 'Idiomas', 'COMUNIDAD DE MADRID': 'Comunidad de Madrid',
        'SECRETARIA CRIPTOACTIVOS': 'Criptoactivos', 'THE BRIDGE': 'The Bridge', 'QUIRONPREVENCION': 'Quirónprevención', 'LINKEDIN': 'LinkedIn Learning',
        'FANDAULA': 'Fandaula', 'HIKVISION': 'Hikvision', 'CISCO': 'Cisco Networking Academy', 'FUNDAE': 'FUNDAE'}
DESTACADAS = ['THE BRIDGE', 'CISCO', 'HIKVISION', 'IDIOMAS']       # se listan una a una; el resto, por número
MODALIDAD = {'presencial', 'remoto', 'híbrido', '/'}


def fecha(s):
    """Mismo formato en todas las fechas, vengan como vengan en los datos."""
    return re.sub(r'\s+[-–]\s+', ' – ', str(s or '')).replace('Presente', 'Actualidad')


def lugar(s):
    """«Presencial / Remoto» va en minúscula dentro de la frase; un topónimo se deja como está."""
    s = str(s or '')
    return s.lower() if s and all(t in MODALIDAD for t in s.lower().split()) else s


def hexagono(cx, cy, r):
    pts = [(0, -r), (.866 * r, -.5 * r), (.866 * r, .5 * r), (0, r), (-.866 * r, .5 * r), (-.866 * r, -.5 * r)]
    return ' '.join(f'{cx + x:.2f},{cy + y:.2f}' for x, y in pts)


def panal(inicio, ahora, capas):
    """Una celda por año, como en la web: la trayectoria entera de un vistazo."""
    n = ahora - inicio + 1
    paso = 178 / n            # 178 mm: el ancho útil de la hoja
    r = paso * .47
    hitos = {a for a, _ in capas}
    marcas = [inicio, 2006, 2011, 2017, 2022, ahora]
    celdas = []
    for i in range(n):
        anio = inicio + i
        cx = paso / 2 + i * paso
        op = .30 + .70 * i / (n - 1)
        celdas.append(f'<polygon points="{hexagono(cx, 4, r)}" fill="#e8c44a" fill-opacity="{op:.2f}"'
                      + (' stroke="#fff3c4" stroke-width=".28"' if anio in hitos else '') + '/>')
        if anio in marcas:
            celdas.append(f'<text x="{cx:.2f}" y="11.6" text-anchor="middle">{anio}</text>')
    ancho = n * paso
    return (f'<svg class="panal" viewBox="0 0 {ancho:.1f} 13" width="{ancho:.1f}mm" height="13mm" role="img" '
            f'aria-label="Una celda por año, de {inicio} a {ahora}">' + ''.join(celdas) + '</svg>')


def construir():
    perfil, exp, edu, proy, cli, cert = (datos(n) for n in ('profile', 'experience', 'education', 'projects', 'clients', 'certificates'))
    capas, cifra, tit, orden, sub, ante, inicio, ahora = de_perfil_js()
    titulo = ante.split(' · ')[0]
    lema = sub.split('. ', 1)[1] if '. ' in sub else sub

    cab = f'''<header class="cabecera">
  <div class="quien">
    <h1>{e(perfil['name'])}</h1>
    <p class="titulo">{e(titulo)}</p>
    <p class="lema">{e(lema)}</p>
  </div>
  <ul class="contacto">
    <li>Madrid, España</li>
    <li><a href="mailto:{e(perfil['email'])}">{e(perfil['email'])}</a></li>
    <li><a href="{e(perfil['linkedin'])}">linkedin.com/in/ozaingiannelli</a></li>
    <li><a href="https://profile.forzinova.com">profile.forzinova.com</a></li>
  </ul>
  {panal(inicio, ahora, capas)}
</header>'''

    sobre = ''.join(f'<p>{e(p)}</p>' for p in perfil['aboutText'].split('\n\n'))
    por_anio = {}
    for a, c in capas:
        por_anio.setdefault(a, []).append(c)
    cap_html = ''.join(f'<li><b>{a}</b><span>{e(", ".join(cs))}</span></li>' for a, cs in por_anio.items())

    def puesto(x):
        # Las tecnologías solo en los puestos de los últimos diez años: en los antiguos no dicen nada nuevo.
        fin = ahora if re.search('actual|present', x['year'], re.I) else max(map(int, re.findall(r'\d{4}', x['year'])))
        tec = ', '.join(x.get('technologies') or []) if fin >= ahora - 9 else ''
        return (f'<article class="fila"><p class="cuando">{e(fecha(x["year"]))}</p><div class="que">'
                f'<h3>{e(x["title"])}</h3><p class="donde"><b>{e(x["company"])}</b>'
                + (f', {e(lugar(x["location"]))}' if x.get('location') else '') + '</p>'
                + f'<p>{e(x["description"])}</p>' + (f'<p class="tec">{e(tec)}</p>' if tec else '') + '</div></article>')

    def estudio(x):
        return (f'<article class="fila corta"><p class="cuando">{e(fecha(x["year"]))}</p><div class="que">'
                f'<h3>{e(x["title"])}</h3><p class="donde">{e(x["institution"])}</p></div></article>')

    lista = [p for i in orden for p in proy if p['id'] == i] + [p for p in proy if p['id'] not in orden]

    def caso(p):
        c = cifra.get(p['id'], ('', ''))
        return (f'<article class="caso"><p class="cifra">{e(c[0])}</p><div class="que"><h3>{e(tit.get(p["id"], p["title"].capitalize()))}</h3>'
                f'<p class="cifra-txt">{e(c[1])}</p><p class="tec">{e(p.get("technology", ""))}</p></div></article>')

    n_tipo = Counter(c['tipo'] for c in cli)
    clientes = (f'{len(cli)} organizaciones como proveedor o consultor: {n_tipo["empresa"]} empresas, {n_tipo["publico"]} administraciones públicas, '
                f'{n_tipo["educacion"]} centros educativos y {n_tipo["salud"]} centros de salud.')

    n_inst = Counter(c['institution'] for c in cert)
    recuento = ''.join(f'<li><b>{n}</b>{e(INST.get(i, i.title()))}</li>' for i, n in n_inst.most_common() if i not in DESTACADAS)

    def grupo(titulo, items, largo=False):
        lis = ''.join(f'<li><i>{e(a)}</i><span>{e(n)}</span></li>' for n, a in items)
        return f'<div class="grupo{" largo" if largo else ""}"><h3>{e(titulo)}</h3><ul>{lis}</ul></div>'

    def unicos(pares):
        vistos, fuera = set(), []
        for n, a in pares:
            clave = re.sub(r'[^a-záéíóúñ0-9]+', ' ', n.lower()).strip()
            if clave not in vistos:
                vistos.add(clave)
                fuera.append((n, a))
        return fuera

    bloques = [grupo(INST.get(i, i.title()), unicos((c['name'], c.get('date', '')) for c in cert if c['institution'] == i), largo=n_inst[i] > 8)
               for i in DESTACADAS]
    # Los itinerarios de FUNDAE agrupan varios niveles cada uno: se nombra el itinerario, no sus niveles.
    itin = unicos((c['name'].replace('Itinerario ', '').replace(' - ', ', '), c.get('date', '')) for c in cert
                  if c['institution'] == 'FUNDAE' and c['name'].startswith('Itinerario '))
    if itin:
        bloques.insert(2, grupo('FUNDAE, itinerarios completos', itin))
    n_dest = sum(n_inst[i] for i in DESTACADAS)
    anios = [int(a) for c in cert for a in re.findall(r'\d{4}', c.get('date', ''))]

    hab = ''.join(f'<li>{e(s["name"])}</li>' for s in perfil['skills'])

    return f'''<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>{e(perfil['name'])} · Currículum</title>
<meta name="author" content="{e(perfil['name'])}">
<link rel="stylesheet" href="file://{AQUI}/cv.css"></head><body>
{cab}
<main>
<section class="perfil"><h2>Perfil</h2><div class="texto">{sobre}</div></section>
<section><h2>Lo aprendido, año a año</h2><ul class="capas">{cap_html}</ul></section>
<section><h2>Experiencia</h2>{''.join(puesto(x) for x in exp)}</section>
<section class="entera"><h2>Casos, cada uno en una cifra</h2>{''.join(caso(p) for p in lista)}
<p class="nota">{e(clientes)}</p></section>
<section><h2>Formación</h2>{''.join(estudio(x) for x in edu)}</section>
<section><h2>Habilidades</h2><ul class="hab">{hab}</ul></section>
<section><h2>Cursos y certificados</h2>
<p class="nota arriba">{len(cert)} en total, de {min(anios)} a {max(anios)}: {len(cert) - n_dest} repartidos como se ve aquí y otros {n_dest} de {e(', '.join(INST.get(i, i.title()) for i in DESTACADAS[:-1]))} e idiomas, que van uno a uno. Todos se pueden abrir en profile.forzinova.com.</p>
<ul class="recuento">{recuento}</ul>
<div class="certs">{''.join(bloques)}</div></section>
</main></body></html>'''


def main():
    doc = construir()
    with tempfile.TemporaryDirectory() as tmp:
        pagina = os.path.join(tmp, 'cv.html')
        with open(pagina, 'w', encoding='utf-8') as f:
            f.write(doc)
        if '--html' in sys.argv:
            destino = os.path.join(AQUI, 'cv-vista.html')
            open(destino, 'w', encoding='utf-8').write(doc)
            print('HTML en', destino)
        salida = sys.argv[sys.argv.index('--salida') + 1] if '--salida' in sys.argv else SALIDA
        r = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={tmp}/perfil',
                            '--no-pdf-header-footer', '--virtual-time-budget=4000', f'--print-to-pdf={salida}', 'file://' + pagina],
                           capture_output=True, text=True, timeout=120)
        if r.returncode or not os.path.exists(salida):
            sys.exit('Chrome no pudo generar el PDF:\n' + r.stderr[-600:])
    print('PDF en', salida, f'({os.path.getsize(salida) // 1024} KB)')


if __name__ == '__main__':
    main()
