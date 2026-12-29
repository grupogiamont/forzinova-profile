/* Perfil de Ozain Giannelli · lee los JSON de data/ y monta la página. ES/EN, tema claro/oscuro. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement;
let EN = raiz.lang === 'en';
const L = (o, k) => (EN && o[k + '_en']) ? o[k + '_en'] : o[k];
const AHORA = 2026, INICIO = 1999;

/* ---------- Textos de la interfaz ---------- */
const T = {
  saltar: ['Saltar al contenido', 'Skip to content'],
  nTray: ['Trayectoria', 'Journey'], nCasos: ['Casos', 'Cases'], nClientes: ['Clientes', 'Clients'], nForm: ['Formación', 'Education'],
  hablemos: ['Hablemos', "Let's talk"],
  antetitulo: ['Arquitecto de software y ciberseguridad · Madrid', 'Software & cybersecurity architect · Madrid'],
  h1a: ['De reparar ordenadores', 'From fixing computers'], h1b: ['a blindar infraestructuras.', 'to hardening infrastructure.'],
  sub: ['Ozain Giannelli. 27 años construyendo tecnología que aguanta: de Caracas a Madrid, del taller a la nube.', 'Ozain Giannelli. 27 years building technology that holds up: from Caracas to Madrid, from the workshop to the cloud.'],
  verTray: ['Recorrer mi trayectoria', 'Walk through my journey'], cv: ['Descargar CV', 'Download CV'],
  tTray: ['27 años, celda a celda.', '27 years, cell by cell.'],
  subTray: ['Arrastra la línea del tiempo: cada año enciende una celda, y lo aprendido se queda.', 'Drag the timeline: every year lights a cell, and what was learned stays.'],
  capas: ['Capacidades acumuladas', 'Skills gathered'], todos: ['Ver los {n} puestos, uno a uno', 'See all {n} roles, one by one'],
  tCasos: ['Casos que caben en una cifra.', 'Cases that fit in one number.'],
  subCasos: ['Proyectos reales, contados por su escala. Ábrelos para ver el reto, la solución y la tecnología.', 'Real projects, told by their scale. Open them to see the challenge, the solution and the technology.'],
  tSobre: ['Cómo trabajo.', 'How I work.'],
  filosofia: ['Cuestionar paradigmas, innovar sin pausa y aplicar tecnología de vanguardia para cambiar cómo operan las personas y las organizaciones.', 'Question paradigms, innovate constantly and apply cutting-edge technology to change how people and organisations operate.'],
  tClientes: ['clientes en un panal.', 'clients in one hive.'],
  filtrarTipo: ['Filtrar por tipo de cliente', 'Filter by client type'],
  subClientes: ['Organizaciones para las que he trabajado como proveedor o consultor. Elige un tipo para encenderlo.', 'Organisations I have worked for as a supplier or consultant. Pick a type to light it up.'],
  tForm1: ['Nunca he dejado de estudiar:', 'I never stopped learning:'], tForm2: ['certificados.', 'certificates.'],
  titulos: ['Títulos y estudios', 'Degrees and studies'], certs: ['Cursos y certificados', 'Courses and certificates'],
  buscar: ['Buscar un certificado', 'Search a certificate'], buscarPh: ['Buscar: Cisco, Python, ciberseguridad…', 'Search: Cisco, Python, cybersecurity…'],
  mas: ['Ver más', 'Show more'],
  tCont: ['¿Construimos algo que aguante?', 'Shall we build something that lasts?'],
  subCont: ['Escríbeme con tu idea: arquitectura, ciberseguridad, infraestructura o un producto desde cero.', 'Write to me with your idea: architecture, cybersecurity, infrastructure or a product from scratch.'],
  donde: ['Madrid, España', 'Madrid, Spain'], pie: ['Parte de', 'Part of'], cerrar: ['Cerrar', 'Close'],
  anios: ['años de trayectoria', 'years of experience'], puestos: ['puestos y proyectos', 'roles and engagements'], clientes: ['clientes atendidos', 'clients served'], certificados: ['cursos y certificados', 'courses and certificates'],
  ver: ['Ver el caso', 'Open the case'], reto: ['El reto', 'The challenge'], solucion: ['La solución', 'The solution'], desarrollo: ['Cómo se hizo', 'How it was built'], resultado: ['Resultado', 'Outcome'],
  todas: ['Todas', 'All'], todosSec: ['Todos', 'All'], ninguno: ['Ningún certificado coincide.', 'No certificate matches.'],
  sinRol: ['Ese año se estaba formando el siguiente paso.', 'That year the next step was taking shape.'],
  masRoles: ['Y {n} más en paralelo', 'And {n} more in parallel'],
  desde: ['desde', 'since'], nuevo: ['nuevo', 'new'],
  pasa: ['Pasa el ratón o toca una celda para ver el cliente.', 'Hover or tap a cell to see the client.'],
};
const t = (k) => (T[k] ? T[k][EN ? 1 : 0] : k);
function traduce() {
  raiz.lang = EN ? 'en' : 'es';
  $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  $$('[data-t-ph]').forEach((e) => { e.placeholder = t(e.dataset.tPh); });
  const b = $('#idioma'); b.textContent = EN ? 'ES' : 'EN'; b.setAttribute('aria-label', EN ? 'Cambiar a español' : 'Change language to English');
  document.title = EN ? 'Ozain Giannelli · Software & cybersecurity architect' : 'Ozain Giannelli · Arquitecto de software y ciberseguridad';
}

/* ---------- Hexágono de oro y cristal ---------- */
const V = (r) => Array.from({ length: 6 }, (_, k) => [50 + r * Math.cos(Math.PI / 180 * (60 * k - 90)), 50 + r * Math.sin(Math.PI / 180 * (60 * k - 90))]);
const P = (r) => V(r).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const marco = (r, w) => `<polygon points="${P(r)}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="${w}" transform="translate(0 1.6)"/><polygon points="${P(r)}" fill="none" stroke="url(#fzOro)" stroke-width="${w}" stroke-linejoin="round"/><polygon points="${P(r - w * .42)}" fill="none" stroke="#fff8dc" stroke-opacity=".6" stroke-width=".8"/>`;
const cuerpo = () => { const v = V(44); return `<polygon points="${P(44)}" fill="url(#fzVid)"/><polygon points="${P(44)}" fill="url(#fzLuz)"/><polygon points="${v[0].join()} ${v[5].join()} ${v[4].join()} 26,52 50,34" fill="url(#fzRefl)" opacity=".5"/>`; };
const gema = (r) => { const v = V(r), c = ['#fff1b8', '#f6d86e', '#c99a22', '#8f6a10', '#b8891c', '#f0cf5c']; return v.map((a, k) => { const b = v[(k + 1) % 6]; return `<polygon points="50,50 ${a.join()} ${b.join()}" fill="${c[k]}"/>`; }).join('') + `<polygon points="${P(r * .42)}" fill="#f7dc7c"/>`; };
/* En la cabecera va el logo maestro de Forzinova (assets/images/forzinova-logo.svg) */
$$('[data-hex="logo"]').forEach((e) => { e.innerHTML = '<img class="logo-fz" src="assets/images/forzinova-logo.svg" alt="" aria-hidden="true">'; });

/* ---------- Celdas hexagonales con relieve: la misma receta que el logo ----------
   Canto metálico del color de la celda, cuerpo de cristal tintado, reflejo, filo de luz
   y, en las celdas «encendidas», una gema facetada como el centro del logo. */
const HXV = (k) => { const r = 50 * k; return [[43.3, 50 - r], [43.3 + r * .866, 50 - r / 2], [43.3 + r * .866, 50 + r / 2], [43.3, 50 + r], [43.3 - r * .866, 50 + r / 2], [43.3 - r * .866, 50 - r / 2]]; };
const HXP = (k) => HXV(k).map((v) => v.map((n) => n.toFixed(2)).join(',')).join(' ');
const tono = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((x) => Math.round(f >= 0 ? x + (255 - x) * f : x * (1 + f))); return `rgb(${c.join(',')})`; };
const defsHex = new Map();
function gradHex(col) {   // degradados compartidos por color, en el <defs> global
  if (defsHex.has(col)) return defsHex.get(col);
  const id = 'hx' + defsHex.size, d = $('svg defs');
  d.insertAdjacentHTML('beforeend',
    `<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tono(col, .8)}"/><stop offset=".22" stop-color="${tono(col, .3)}"/><stop offset=".5" stop-color="${tono(col, -.5)}"/><stop offset=".72" stop-color="${tono(col, .45)}"/><stop offset="1" stop-color="${tono(col, -.6)}"/></linearGradient>` +
    `<linearGradient id="${id}c" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb, ${col} 26%, var(--hx-1))"/><stop offset=".55" style="stop-color:color-mix(in srgb, ${col} 10%, var(--hx-2))"/><stop offset="1" style="stop-color:color-mix(in srgb, ${col} 30%, var(--hx-3))"/></linearGradient>` +
    `<radialGradient id="${id}l" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="${col}" stop-opacity=".5"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`);
  defsHex.set(col, id); return id;
}
const GEMA_C = ['#fff1b8', '#f6d86e', '#c99a22', '#8f6a10', '#b8891c', '#f0cf5c'];
const gemaHex = (k) => { const v = HXV(k); return v.map((a, i) => `<polygon points="43.3,50 ${a.join()} ${v[(i + 1) % 6].join()}" fill="${GEMA_C[i]}"/>`).join('') + `<polygon points="${HXP(k * .42)}" fill="#f7dc7c"/>`; };
// Una celda: cristal (y, si se pide, gema que se enciende por encima)
function celdaHex(col, conGema) {
  const id = gradHex(col), v = HXV(.84);
  const cristal = `<polygon points="${HXP(.84)}" fill="url(#${id}c)"/><polygon points="${HXP(.84)}" fill="url(#${id}l)"/>` +
    `<polygon points="${v[0].join()} ${v[5].join()} ${v[4].join()} 25,54 43.3,36" fill="url(#fzRefl)" opacity=".55"/>`;
  const gema = conGema ? `<g class="hx-gema">${gemaHex(.84)}<polygon points="${v[0].join()} ${v[5].join()} ${v[4].join()} 25,54 43.3,36" fill="#fff" opacity=".22"/></g>` : '';
  return `<svg class="hx" viewBox="0 0 86.6 100" preserveAspectRatio="none" aria-hidden="true">` +
    `<polygon points="${HXP(1)}" fill="url(#${id}m)"/>${cristal}${gema}` +
    `<polygon points="${HXP(.84)}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1.6"/>` +
    `<polygon points="${HXP(.8)}" fill="none" stroke="#fff8dc" stroke-opacity=".5" stroke-width=".9"/>` +
    `<polygon points="${HXP(.985)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.2"/></svg>`;
}
// Gema suelta (botón de reproducir y tirador del deslizador), autónoma para usarla como imagen
const gemaSuelta = () => { const m = `<linearGradient id="o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset=".22" stop-color="#f3d36b"/><stop offset=".5" stop-color="#9c7412"/><stop offset=".72" stop-color="#f6dc80"/><stop offset="1" stop-color="#7a5a0c"/></linearGradient>`;
  const v = HXV(.8); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 86.6 100"><defs>${m}</defs><polygon points="${HXP(1)}" fill="url(#o)"/>${gemaHex(.8)}` +
    `<polygon points="${v[0].join()} ${v[5].join()} ${v[4].join()} 25,54 43.3,36" fill="#fff" opacity=".25"/><polygon points="${HXP(.8)}" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="1.4"/><polygon points="${HXP(.76)}" fill="none" stroke="#fff8dc" stroke-opacity=".55" stroke-width=".9"/><polygon points="${HXP(.985)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.2"/></svg>`; };
// Bisel del marco del retrato: arista de luz, filo oscuro y filo claro interiores
{ const r = $('.retrato-hex'); if (r) r.insertAdjacentHTML('beforeend', `<svg class="hx" viewBox="0 0 86.6 100" preserveAspectRatio="none" aria-hidden="true">` +
  `<polygon points="${HXP(.992)}" fill="none" stroke="#fff6cf" stroke-opacity=".7" stroke-width=".5"/><polygon points="${HXP(.975)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".35"/>` +
  `<polygon points="${HXP(.955)}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".9"/><polygon points="${HXP(.945)}" fill="none" stroke="#fff8dc" stroke-opacity=".45" stroke-width=".35"/></svg>`); }
document.documentElement.style.setProperty('--gema', `url("data:image/svg+xml,${encodeURIComponent(gemaSuelta())}")`);

/* ---------- Tema ---------- */
const temaBtn = $('#temaBtn');
function pintaTema() {
  const claro = raiz.dataset.tema === 'claro';
  temaBtn.setAttribute('aria-pressed', claro);
  temaBtn.setAttribute('aria-label', EN ? (claro ? 'Switch to dark theme' : 'Switch to light theme') : (claro ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'));
  $('meta[name="theme-color"]').content = claro ? '#ebe3d1' : '#050a14';
}
temaBtn.onclick = () => {
  const claro = raiz.dataset.tema !== 'claro';
  if (claro) raiz.dataset.tema = 'claro'; else delete raiz.dataset.tema;
  try { localStorage.setItem('fz-tema', claro ? 'claro' : 'oscuro'); } catch (e) {}
  pintaTema(); fondo.tema();
};

/* ---------- Fondo: panal vivo ---------- */
const fondo = (() => {
  const cv = $('#fondo'), cx = cv.getContext('2d'), tactil = matchMedia('(hover: none)').matches;
  const R = 40, W = Math.sqrt(3) * R, H = 1.5 * R;
  let an = 0, al = 0, dpr = 1, base, luz, rej, desp = scrollY, rx = -999, ry = -999, rf = 0, obj = 0, lat = [], ult = 0;
  const claro = () => raiz.dataset.tema === 'claro';
  const sprite = (on) => {
    const m = 24, w = Math.ceil(W + m * 2), h = Math.ceil(R * 2 + m * 2), c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr;
    const g = c.getContext('2d'); g.scale(dpr, dpr); const x = w / 2, y = h / 2, r = R - 2.5, cl = claro();
    g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 90); g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.closePath();
    const f = g.createLinearGradient(0, y - r, 0, y + r);
    if (on) { g.shadowColor = 'rgba(232,196,74,.85)'; g.shadowBlur = 22; f.addColorStop(0, 'rgba(255,236,170,.3)'); f.addColorStop(1, 'rgba(120,85,10,.2)'); }
    else if (cl) { f.addColorStop(0, 'rgba(255,255,255,.16)'); f.addColorStop(1, 'rgba(160,120,20,.05)'); }
    else { f.addColorStop(0, 'rgba(255,255,255,.035)'); f.addColorStop(1, 'rgba(0,0,0,.28)'); }
    g.fillStyle = f; g.fill(); g.shadowBlur = 0;
    const b = g.createLinearGradient(x - r, y - r, x + r, y + r);
    if (on) { b.addColorStop(0, 'rgba(255,240,190,.95)'); b.addColorStop(1, 'rgba(150,110,20,.8)'); }
    else if (cl) { b.addColorStop(0, 'rgba(255,255,255,.4)'); b.addColorStop(1, 'rgba(150,110,20,.2)'); }
    else { b.addColorStop(0, 'rgba(255,230,160,.16)'); b.addColorStop(1, 'rgba(0,0,0,.35)'); }
    g.lineWidth = on ? 1.4 : 1; g.strokeStyle = b; g.stroke(); return { c, w, h };
  };
  function pinta(t) {
    if (!base) { base = sprite(false); luz = sprite(true); rej = null; }
    const filas = Math.ceil(al / H) + 3, cols = Math.ceil(an / W) + 2, off = (desp * .25) % (H * 2);
    if (!rej) { rej = document.createElement('canvas'); rej.width = an * dpr; rej.height = (al + H * 4) * dpr; const g = rej.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let f = -1; f < filas + 3; f++) for (let c = -1; c < cols; c++) { const x = c * W + (f & 1 ? W / 2 : 0), y = f * H; g.drawImage(base.c, x - base.w / 2, y - base.h / 2, base.w, base.h); } }
    cx.clearRect(0, 0, an, al); cx.drawImage(rej, 0, -off, an, al + H * 4);
    rf += (obj - rf) * .08;
    if (!reducido) { while (lat.length < Math.max(5, Math.round(an * al / 100000))) lat.push({ f: Math.random() * filas | 0, c: Math.random() * cols | 0, t0: t, d: 3200 + Math.random() * 2600 }); lat = lat.filter((l) => t - l.t0 < l.d); }
    const br = new Map(); lat.forEach((l) => br.set(l.f + ',' + l.c, Math.sin(Math.PI * (t - l.t0) / l.d) * .7));
    for (let f = -1; f < filas; f++) { const y = f * H - off; for (let c = -1; c < cols; c++) { const x = c * W + (f & 1 ? W / 2 : 0);
      const e = Math.max(Math.pow(Math.max(0, 1 - Math.hypot(x - rx, y - ry) / 240), 1.6) * rf, br.get(f + ',' + c) || 0);
      if (e > .02) { cx.globalAlpha = e; cx.drawImage(luz.c, x - luz.w / 2, y - luz.h / 2, luz.w, luz.h); } } }
    cx.globalAlpha = 1;
    const v = claro() ? '246,241,230' : '5,10,20', g = cx.createRadialGradient(an / 2, al / 2, Math.min(an, al) * .25, an / 2, al / 2, Math.max(an, al) * .75);
    g.addColorStop(0, `rgba(${v},0)`); g.addColorStop(1, `rgba(${v},.72)`); cx.fillStyle = g; cx.fillRect(0, 0, an, al);
  }
  const ajusta = () => { dpr = Math.min(devicePixelRatio || 1, 2); an = innerWidth; al = innerHeight; cv.width = an * dpr; cv.height = al * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); base = null; pinta(performance.now()); };
  addEventListener('resize', ajusta);
  addEventListener('scroll', () => { desp = scrollY; if (reducido) pinta(0); }, { passive: true });
  if (!tactil) { addEventListener('pointermove', (e) => { rx = e.clientX; ry = e.clientY; obj = 1; }, { passive: true }); document.addEventListener('pointerleave', () => { obj = 0; }); }
  const bucle = (t) => { if (!document.hidden && t - ult > 33) { ult = t; pinta(t); } requestAnimationFrame(bucle); };
  ajusta(); if (!reducido) requestAnimationFrame(bucle);
  return { tema() { base = null; pinta(performance.now()); } };
})();

/* ---------- Cabecera ---------- */
const cab = $('.cab');
addEventListener('scroll', () => cab.classList.toggle('fija', scrollY > 30), { passive: true });
$('#anioPie').textContent = AHORA;

/* ---------- Datos ---------- */
const carga = (n) => fetch(`data/${n}.json`).then((r) => r.json());
Promise.all(['profile', 'experience', 'education', 'projects', 'clients', 'certificates'].map(carga)).then(([perfil, exp, edu, proy, cli, cert]) => {
  const D = { perfil, exp, edu, proy, cli, cert };
  pintaTodo(D);
  $('#idioma').onclick = () => { EN = !EN; try { localStorage.setItem('ozy-idioma', EN ? 'en' : 'es'); } catch (e) {} pintaTodo(D); };
}).catch(() => { $('#roles').innerHTML = '<p class="roles-vacio">No se pudieron cargar los datos.</p>'; });

let montado = false;
function pintaTodo(D) {
  traduce(); pintaTema();
  cifras(D); trayectoria(D); casos(D); sobre(D); clientes(D); formacion(D);
  if (!montado) { montado = true; aparece(); retratoPanal(); navActiva(); }
}

/* ---------- Cifras de la portada ---------- */
function cifras(D) {
  const n = [[AHORA - INICIO, 'anios'], [D.exp.length, 'puestos'], [D.cli.length, 'clientes'], [D.cert.length, 'certificados']];
  $('#cifras').innerHTML = n.map(([v, k]) => `<li data-entra><b data-cuenta="${v}">${v}</b><span>${t(k)}</span></li>`).join('');
  $('#nClientes').textContent = D.cli.length; $('#nCert').textContent = D.cert.length;
  if (montado) $$('#cifras [data-entra]').forEach((e) => e.classList.add('visto'));
  if (!reducido) $$('[data-cuenta]').forEach((b) => cuenta(b));
}
function cuenta(b) {
  const fin = +b.dataset.cuenta, ob = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; ob.disconnect();
    const t0 = performance.now(); const paso = (t) => { const p = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
  b.textContent = '0'; ob.observe(b);
}

/* ---------- Retrato: panal que se enciende alrededor ---------- */
function retratoPanal() {
  const c = $('.retrato-panal'), pos = [[4, 10], [-2, 42], [6, 72], [24, 86], [70, 88], [86, 66], [92, 36], [84, 8], [60, -4], [30, -6], [14, 26], [80, 50]];
  c.innerHTML = pos.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--o:${(.35 + (i % 4) * .14).toFixed(2)}">${celdaHex('#e8c44a')}</i>`).join('');
  $$('i', c).forEach((e, i) => setTimeout(() => e.classList.add('on'), reducido ? 0 : 300 + i * 140));
}

/* ---------- Trayectoria ---------- */
const CAPAS = [
  [1999, 'Soporte y hardware', 'Hardware & support'], [2002, 'Electrónica', 'Electronics'], [2006, 'Diseño gráfico', 'Graphic design'], [2006, 'Desarrollo web', 'Web development'],
  [2008, 'CCTV y seguridad electrónica', 'CCTV & electronic security'], [2009, 'Bases de datos', 'Databases'], [2009, 'Dirección de operaciones', 'Operations management'],
  [2011, 'Redes y servidores', 'Networks & servers'], [2016, 'Blockchain y criptoactivos', 'Blockchain & crypto assets'], [2017, 'Dirección tecnológica', 'Technology leadership'],
  [2021, 'Seguridad pública', 'Public safety'], [2022, 'Formación técnica', 'Technical training'], [2024, 'Ciberseguridad avanzada', 'Advanced cybersecurity'], [2026, 'Cloud y DevSecOps', 'Cloud & DevSecOps'],
];
const rango = (s) => { const a = (String(s).match(/\d{4}/g) || []).map(Number); const fin = /present|actual/i.test(s) ? AHORA : (a[1] || a[0]); return [a[0], fin]; };
let anioAct = INICIO, previo = [];
function trayectoria(D) {
  const roles = D.exp.map((x) => ({ ...x, r: rango(x.year) }));
  const slider = $('#anio'), panal = $('#panalAnios');
  if (!panal.children.length) panal.innerHTML = Array.from({ length: AHORA - INICIO + 1 }, (_, i) => `<i title="${INICIO + i}">${celdaHex('#e8c44a', true)}</i>`).join('');
  $('#capas').innerHTML = CAPAS.map(([y, es, en]) => `<li data-y="${y}">${EN ? en : es}</li>`).join('');
  const pinta = (y, animar) => {
    anioAct = y; slider.value = y; slider.style.setProperty('--p', ((y - INICIO) / (AHORA - INICIO) * 100) + '%');
    $('#anioN').textContent = y;
    $('#anioLugar').textContent = y >= 2025 ? (EN ? 'Madrid, Spain' : 'Madrid, España') : (EN ? 'Caracas, Venezuela' : 'Caracas, Venezuela');
    const todosA = roles.filter((x) => x.r[0] <= y && x.r[1] >= y).sort((a, b) => b.r[0] - a.r[0]), activos = todosA.slice(0, 4), resto = todosA.length - activos.length;
    $('#roles').innerHTML = activos.length ? activos.map((x) => `<article class="rol${x.r[0] === y ? ' nuevo' : ''}"><span class="rol-anio">${x.r[0] === y ? t('nuevo') : t('desde') + ' ' + x.r[0]}</span><h3>${esc(L(x, 'title'))}</h3><p>${esc(x.company)}</p></article>`).join('') : `<p class="roles-vacio">${t('sinRol')}</p>`;
    if (resto > 0) $('#roles').insertAdjacentHTML('beforeend', `<p class="roles-mas">${t('masRoles').replace('{n}', resto)}: ${todosA.slice(4).map((x) => esc(x.company)).join(' · ')}</p>`);
    $$('#capas li').forEach((li) => { const on = +li.dataset.y <= y; if (on && animar && !li.classList.contains('on')) { li.classList.add('recien'); setTimeout(() => li.classList.remove('recien'), 1000); } li.classList.toggle('on', on); });
    $$('i', panal).forEach((c, i) => { c.classList.toggle('on', INICIO + i <= y); c.classList.toggle('actual', INICIO + i === y); });
  };
  slider.oninput = () => pinta(+slider.value, true);
  pinta(anioAct, false);
  // Reproducir: recorre los años solo
  const btn = $('#reproducir'); let temp = null;
  const para = () => { clearInterval(temp); temp = null; btn.classList.remove('activo'); btn.setAttribute('aria-label', EN ? 'Play the journey' : 'Reproducir la trayectoria'); };
  btn.onclick = () => { if (temp) return para(); if (anioAct >= AHORA) pinta(INICIO, false);
    btn.classList.add('activo'); btn.setAttribute('aria-label', EN ? 'Pause' : 'Pausar');
    temp = setInterval(() => { if (anioAct >= AHORA) return para(); pinta(anioAct + 1, true); }, 650); };
  slider.addEventListener('pointerdown', para);
  // Se reproduce sola la primera vez que se ve
  if (!trayectoria.vista && !reducido) { trayectoria.vista = true; const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio > .5) { ob.disconnect(); if (!temp && anioAct === INICIO) btn.click(); } }, { threshold: .5 }); ob.observe($('.maquina')); }
  $('.todos summary').textContent = t('todos').replace('{n}', D.exp.length);
  $('#listaExp').innerHTML = D.exp.map((x) => `<li><small>${esc(L(x, 'year'))}</small><h3>${esc(L(x, 'title'))}</h3><p><b>${esc(x.company)}</b> · ${esc(L(x, 'description'))}</p></li>`).join('');
}

/* ---------- Casos ---------- */
const CIFRA = {
  'proj-7': ['33.000', '33,000', 'equipos renovados en 60 días', 'workstations renewed in 60 days', 1],
  'proj-8': ['120 → 9.000', '120 → 9,000', 'TH/s de potencia de minado', 'TH/s of mining power', 1],
  'proj-6': ['1.550', '1,550', 'cámaras en una sola sala de control', 'cameras in a single control room'],
  'proj-5': ['100.000', '100,000', 'menciones analizadas al día', 'mentions analysed per day'],
  'proj-4': ['1 maletín', '1 case', 'una sala de control entera, desplegable en cualquier lugar', 'a whole control room, deployable anywhere'],
  'proj-2': ['< 3', '< 3', 'pasos para dejar una propina', 'steps to leave a tip', 1],
  'proj-1': ['B2B', 'B2B', 'pagos digitales directos', 'direct digital payments', 1],
};
const ORDEN = ['proj-7', 'proj-8', 'proj-6', 'proj-5', 'proj-4', 'proj-2', 'proj-1'];
function casos(D) {
  const lista = ORDEN.map((id) => D.proy.find((p) => p.id === id)).filter(Boolean).concat(D.proy.filter((p) => !ORDEN.includes(p.id)));
  $('#casosGrid').innerHTML = lista.map((p) => { const c = CIFRA[p.id] || ['', '', '', ''];
    idCaso = p.id; return `<li class="caso${c[4] ? ' grande' : ''}" data-entra><button type="button" data-id="${p.id}"><span class="cifra">${EN ? c[1] : c[0]}</span><span class="cifra-txt">${EN ? c[3] : c[2]}</span><h3>${esc(cap(p.title))}</h3>${EN ? `<p class="caso-sub">${esc(p.subtitle)}</p>` : ""}<span class="abrir">${t('ver')} →</span></button></li>`; }).join('');
  $$('.caso').forEach((li) => { li.onpointermove = (e) => { const r = li.getBoundingClientRect(); li.style.setProperty('--mx', (e.clientX - r.left) + 'px'); li.style.setProperty('--my', (e.clientY - r.top) + 'px'); }; });
  $$('.caso button').forEach((b) => { b.onclick = () => abreCaso(D.proy.find((p) => p.id === b.dataset.id)); });
  if (montado) $$('#casosGrid [data-entra]').forEach((e) => e.classList.add('visto'));
}
const TIT = {
  'proj-1': ['Easylink.ink', 'Easylink.ink'], 'proj-2': ['Scan2Tips', 'Scan2Tips'],
  'proj-4': ['Kit portátil de videoanalítica en el borde', 'Portable edge video-analytics kit'],
  'proj-5': ['Analítica de conversación en redes', 'Social listening analytics'],
  'proj-6': ['Sala de monitoreo central para Odebrecht', 'Central monitoring room for Odebrecht'],
  'proj-7': ['Renovación tecnológica ministerial', 'Ministry-wide technology refresh'],
  'proj-8': ['Infraestructura de minería bitcoin', 'Bitcoin mining infrastructure'],
};
let idCaso = '';
const cap = (s) => { const x = TIT[idCaso]; return x ? x[EN ? 1 : 0] : String(s); };
const dlg = $('#casoDlg');
function abreCaso(p) {
  const c = CIFRA[p.id] || ['', '', '', '']; idCaso = p.id;
  const tec = String(p.technology || '').split(/,\s*/).map((x) => x.replace(/\.$/, '').trim()).filter(Boolean);
  const b = (k, tit) => L(p, k) ? `<div><h4>${t(tit)}</h4><p>${esc(L(p, k))}</p></div>` : '';
  $('#casoCuerpo').innerHTML = `<p class="num">${EN ? c[1] : c[0]} · ${EN ? c[3] : c[2]}</p><h3 id="casoTit">${esc(cap(p.title))}</h3>${EN ? `<p class="caso-sub">${esc(p.subtitle)}</p>` : ""}
    <div class="bloques">${b('problem', 'reto')}${b('solution', 'solucion')}${b('development', 'desarrollo')}${b('results', 'resultado')}</div>
    <ul class="tec">${tec.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  dlg.showModal();
}
$('#casoCerrar').onclick = () => dlg.close();
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- Sobre mí ---------- */
function sobre(D) {
  $('#sobreTxt').innerHTML = String(L(D.perfil, 'aboutText')).split(/\n\n+/).filter((p) => !/^Mi filosofía|^My professional philosophy/.test(p)).map((p) => `<p>${esc(p)}</p>`).join('');
  $('#habilidades').innerHTML = D.perfil.skills.slice().sort((a, b) => b.level - a.level).map((s) => `<li style="--n:${((s.level - 70) / 30).toFixed(2)}">${esc(L(s, 'name'))}</li>`).join('');
}

/* ---------- Clientes ---------- */
const SECTORES = [
  ['empresa', 'Empresas', 'Companies', '#e8c44a', 'empresas', 'companies'],
  ['publico', 'Administraciones públicas', 'Public bodies', '#b48cff', 'administraciones públicas', 'public bodies'],
  ['educacion', 'Centros educativos', 'Schools & universities', '#6ea8ff', 'centros educativos', 'schools & universities'],
  ['salud', 'Centros de salud', 'Healthcare centres', '#7bd88f', 'centros de salud', 'healthcare centres'],
];
let sectorAct = null;
function clientes(D) {
  const cl = D.cli.map((c) => ({ ...c, s: c.tipo || 'empresa' }));
  $('#desglose').textContent = SECTORES.map((s) => `${cl.filter((c) => c.s === s[0]).length} ${EN ? s[5] : s[4]}`).join(' · ');
  const cuenta = (k) => cl.filter((c) => c.s === k).length;
  $('#sectores').setAttribute('aria-label', t('filtrarTipo'));
  $('#sectores').innerHTML = `<button type="button" data-s="" aria-pressed="${!sectorAct}">${t('todosSec')}<b>${cl.length}</b></button>` + SECTORES.map((s) => `<button type="button" data-s="${s[0]}" aria-pressed="${sectorAct === s[0]}"><i style="display:inline-block;width:10px;height:11px;margin-right:8px;clip-path:var(--hex);background:${s[3]}"></i>${EN ? s[2] : s[1]}<b>${cuenta(s[0])}</b></button>`).join('');
  const ini = (n) => n.replace(/^(Centro Comercial|Centro|Unidad Educativa|U\.E|Universidad|Alcaldía del Municipio|Consorcio|Restaurant\.?|Panader[ií]a|Inversiones|Grupo|Corporación|Distribuidora|Servicios|Taller)\s+/i, '').replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9 ]/g, '').split(/\s+/).filter((w) => w.length > 2 || /\d/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || n.slice(0, 2).toUpperCase();
  const cont = $('#panalClientes');
  const monta = () => {
    cont.innerHTML = '<div class="fila"><button type="button" tabindex="-1"></button></div>'; const w = cont.querySelector('button').offsetWidth || 60;
    const porFila = Math.max(4, Math.floor((cont.clientWidth - w / 2) / (w + 4)));
    const filas = []; for (let i = 0; i < cl.length; i += porFila) filas.push(cl.slice(i, i + porFila));
    cont.innerHTML = filas.map((f) => `<div class="fila">${f.map((c) => { const s = SECTORES.find((x) => x[0] === c.s); return `<button type="button" style="--c:${s[3]}" data-n="${esc(c.name)}" data-d="${esc(L(c, 'description') || '')}" data-s="${c.s}" aria-label="${esc(c.name)}">${celdaHex(s[3])}<span>${esc(ini(c.name))}</span></button>`; }).join('')}</div>`).join('');
    aplica();
  };
  const info = $('#clienteInfo');
  const aplica = () => { cont.classList.toggle('filtrando', !!sectorAct); $$('button', cont).forEach((b) => b.classList.toggle('luz', b.dataset.s === sectorAct)); };
  cont.onpointerover = cont.onfocusin = (e) => { const b = e.target.closest('button'); if (!b) return; info.innerHTML = `<b>${esc(b.dataset.n)}</b>${b.dataset.d ? ' · ' + esc(b.dataset.d.replace(/^Ubicación:\s*/, '')) : ''}`; };
  cont.onclick = (e) => { const b = e.target.closest('button'); if (b) cont.onpointerover(e); };
  $('#sectores').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; sectorAct = b.dataset.s || null; $$('#sectores button').forEach((x) => x.setAttribute('aria-pressed', x === b)); aplica(); };
  info.textContent = t('pasa');
  monta(); clearTimeout(clientes.t); addEventListener('resize', () => { clearTimeout(clientes.t); clientes.t = setTimeout(monta, 150); });
}

/* ---------- Formación ---------- */
let instAct = '', vistos = 12;
function formacion(D) {
  $('#estudios').innerHTML = D.edu.map((x) => `<li><small>${esc(L(x, 'year'))}</small><b>${esc(L(x, 'title'))}</b><span>${esc(L(x, 'institution'))}</span></li>`).join('');
  const cnt = {}; D.cert.forEach((c) => { cnt[c.institution] = (cnt[c.institution] || 0) + 1; });
  const insts = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
  const nombre = (i) => ({ 'LICENCIAS Y CERTIFICACIONES': EN ? 'Licences' : 'Licencias', 'VARIOS': EN ? 'Other' : 'Varios', 'IDIOMAS': EN ? 'Languages' : 'Idiomas', 'COMUNIDAD DE MADRID': 'Comunidad de Madrid', 'SECRETARIA CRIPTOACTIVOS': EN ? 'Crypto assets' : 'Criptoactivos', 'THE BRIDGE': 'The Bridge', 'QUIRONPREVENCION': 'Quirónprevención', 'LINKEDIN': 'LinkedIn', 'FANDAULA': 'Fandaula', 'HIKVISION': 'Hikvision' }[i] || i);
  $('#instituciones').setAttribute('aria-label', EN ? 'Filter by institution' : 'Filtrar por institución');
  $('#instituciones').innerHTML = `<button type="button" data-i="" aria-pressed="${!instAct}">${t('todas')}<b>${D.cert.length}</b></button>` + insts.map(([i, n]) => `<button type="button" data-i="${esc(i)}" aria-pressed="${instAct === i}">${esc(nombre(i))}<b>${n}</b></button>`).join('');
  const q = $('#buscarCert');
  const pinta = () => {
    const txt = q.value.trim().toLowerCase();
    const lista = D.cert.filter((c) => (!instAct || c.institution === instAct) && (!txt || (c.name + ' ' + c.institution).toLowerCase().includes(txt)));
    $('#certs').innerHTML = lista.length ? lista.slice(0, vistos).map((c) => { const f = c.pdf || c.image; const tipo = /\.pdf$/i.test(f) ? 'PDF' : 'IMG';
      return `<li><a href="${esc(f)}" target="_blank" rel="noopener"><b>${esc(c.name)}</b><small>${esc(nombre(c.institution))}</small><i>${tipo} ↗</i></a></li>`; }).join('') : `<li class="roles-vacio">${t('ninguno')}</li>`;
    $('#masCerts').hidden = lista.length <= vistos;
  };
  q.oninput = () => { vistos = 12; pinta(); };
  $('#masCerts').onclick = () => { vistos += 24; pinta(); };
  $('#instituciones').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; instAct = b.dataset.i; vistos = 12; $$('#instituciones button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pinta(); };
  pinta();
}

/* ---------- Aparición y navegación ---------- */
function aparece() {
  $$('.sec-cab, .maquina, .sobre-txt, .filosofia, .form-cols, .contacto-in, .panal-clientes').forEach((e) => e.setAttribute('data-entra', ''));
  const ob = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); ob.unobserve(e.target); } }), { threshold: .12 });
  $$('[data-entra]').forEach((e, i) => { e.style.transitionDelay = (e.closest('.cifras, .casos-grid') ? (i % 4) * 90 : 0) + 'ms'; ob.observe(e); });
}
function navActiva() {
  const enl = $$('.cab nav a');
  const ob = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) enl.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => ob.observe(s));
}
})();
