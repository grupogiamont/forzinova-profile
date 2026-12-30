# Currículum en PDF

`ozy/assets/documents/CV.pdf` no se edita a mano: se genera con los mismos datos que la web.

    python3 herramientas/cv/generar.py

Lee `ozy/data/*.json` y, de `ozy/js/perfil.js`, los hitos por año y las cifras de los casos; monta una página A4 con `cv.css` y la imprime con Chrome (`CHROME=/ruta/al/ejecutable` si no está en `/opt/google/chrome/chrome`). Con `--salida otro.pdf` no toca el publicado; con `--html` deja además `cv-vista.html` para abrirlo en el navegador.

Qué lleva y qué no:

- Solo lo que la página enseña. Sin teléfono y sin documentos de identidad.
- Los 22 puestos y los 13 estudios, completos. Las tecnologías, solo en los puestos de los últimos diez años.
- Los certificados, contados por origen; uno a uno, los de The Bridge, Cisco, Hikvision, idiomas y los itinerarios de FUNDAE.

Tipografías en `fuentes/`, con licencia SIL OFL 1.1 (`OFL-*.txt`): Rajdhani y Sora. Las cuatro Sora estáticas salen de `Sora-Variable.ttf` con `fonttools varLib.instancer` (pesos 400, 600, 700 y 800), porque Chrome incrusta mal la variable en el PDF.
