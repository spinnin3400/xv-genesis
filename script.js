/* ==========================================================
   XV Años · Génesis Alegría González — script.js
   JavaScript vanilla, sin dependencias.
   ========================================================== */
'use strict';

/* ---------- CONFIGURACIÓN (edita solo esta parte) ---------- */
const CONFIG = {
  // Hora de la ceremonia (24 h): 18:00 = 6:00 p. m. La cuenta regresiva llega a esta hora.
  hora: '18:00',
  // Enlace de Google Maps (pega aquí el enlace de "Compartir" del lugar). Vacío = aviso.
  mapsUrl: 'https://maps.app.goo.gl/yTW9Sn5rywWjKdyh7',
  // Texto de dirección (opcional). Si lo llenas, reemplaza el aviso de "dirección próximamente".
  direccion: 'Club de Leones',
  // Correo que recibe las confirmaciones (FormSubmit).
  correo: 'spinnin11771@gmail.com'
};

const $ = (s, el = document) => el.querySelector(s);
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Avisos breves ---------- */
let avisoTimer;
function aviso(texto) {
  const el = $('#aviso');
  el.textContent = texto;
  el.classList.add('ver');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.classList.remove('ver'), 4500);
}

/* ---------- Partículas doradas y pétalos ---------- */
function iniciarParticulas() {
  if (reducido) return;
  const c = $('#particulas'), ctx = c.getContext('2d');
  const movil = matchMedia('(max-width: 700px)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  let w, h, raf, items = [];

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function crear(tipo) {
    return tipo === 'oro'
      ? { t: 'oro', x: rand(0, w), y: rand(0, h), r: rand(.8, 2.6), vy: -rand(.08, .3), ph: rand(0, 6.3), tw: rand(.6, 1.6) }
      : { t: 'pet', x: rand(0, w), y: rand(-h, 0), s: rand(6, 11), vy: rand(.35, .8), ph: rand(0, 6.3), rot: rand(0, 6.3), vr: rand(-.02, .02) };
  }
  function poblar() {
    items = [];
    for (let i = 0; i < (movil ? 26 : 50); i++) items.push(crear('oro'));
    for (let i = 0; i < (movil ? 6 : 12); i++) items.push(crear('pet'));
  }
  function dibujar(t) {
    ctx.clearRect(0, 0, w, h);
    for (const p of items) {
      if (p.t === 'oro') {
        p.y += p.vy; p.x += Math.sin(t / 2500 + p.ph) * .15;
        if (p.y < -5) { p.y = h + 5; p.x = rand(0, w); }
        ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(t / 1000 * p.tw + p.ph));
        ctx.fillStyle = '#f0d58c';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else {
        p.y += p.vy; p.x += Math.sin(t / 1800 + p.ph) * .6; p.rot += p.vr;
        if (p.y > h + 20) { p.y = -20; p.x = rand(0, w); }
        const s = p.s;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = .55; ctx.fillStyle = '#b4132f';
        ctx.beginPath(); ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * .9, -s * .6, s * .7, s * .7, 0, s);
        ctx.bezierCurveTo(-s * .7, s * .7, -s * .9, -s * .6, 0, -s);
        ctx.fill(); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(dibujar);
  }
  medir(); poblar(); raf = requestAnimationFrame(dibujar);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { medir(); poblar(); }, 250); });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(dibujar);
  });
}

/* ---------- Música ---------- */
const audio = $('#musica'), btnMusica = $('#btnMusica');
function estadoMusica(suena) {
  btnMusica.classList.toggle('sonando', suena);
  btnMusica.setAttribute('aria-pressed', String(suena));
  btnMusica.setAttribute('aria-label', suena ? 'Pausar música' : 'Reproducir música');
}
async function reproducir(silencioso) {
  try { await audio.play(); }
  catch (e) {
    if (!silencioso) aviso('No se pudo reproducir la música. Verifica que el archivo musica.mp3 esté en la carpeta del proyecto.');
  }
}
audio.addEventListener('play', () => estadoMusica(true));
audio.addEventListener('pause', () => estadoMusica(false));
btnMusica.addEventListener('click', () => { audio.paused ? reproducir(false) : audio.pause(); });

/* ---------- Secuencia de apertura ---------- */
const intro = $('#intro');
function abrir() {
  // Lo dispara el invitado al tocar el botón, por eso el navegador permite el audio.
  const T = reducido ? [50, 300, 700] : [1800, 3500, 5100];
  intro.classList.add('abriendo');
  audio.volume = .6;
  reproducir(true);
  setTimeout(() => intro.classList.add('nombre'), T[0]);
  setTimeout(() => {
    intro.classList.add('partida');
    document.body.classList.remove('bloqueado');
    document.body.classList.add('abierto');
    iniciarReveals();
  }, T[1]);
  setTimeout(() => { intro.remove(); }, T[2]);
}
$('#btnAbrir').addEventListener('click', abrir, { once: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
iniciarParticulas();

/* ---------- Aparición al desplazarse ---------- */
function iniciarReveals() {
  const els = document.querySelectorAll('.revela');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('visto')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: .15 });
  els.forEach(e => io.observe(e));
}

/* ---------- Cuenta regresiva (3 de enero de 2027) ---------- */
const [hh, mm] = (CONFIG.hora || '00:00').split(':').map(n => parseInt(n, 10) || 0);
const objetivo = new Date(2027, 0, 3, hh, mm, 0); // mes 0 = enero, hora local del invitado
let cuentaTimer;
function cuenta() {
  let d = objetivo - new Date();
  const fin = d <= 0;
  if (fin) d = 0;
  const s = Math.floor(d / 1000);
  const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
  ['c-dias', 'c-horas', 'c-min', 'c-seg'].forEach((id, i) => {
    $('#' + id).textContent = String(v[i]).padStart(2, '0');
  });
  $('#cuentaFin').hidden = !fin;
  if (fin) clearInterval(cuentaTimer);
}
cuenta();
cuentaTimer = setInterval(cuenta, 1000);

/* ---------- Información del evento ---------- */
if (CONFIG.direccion) $('#notaDireccion').textContent = CONFIG.direccion;
$('#btnMapa').addEventListener('click', () => {
  if (CONFIG.mapsUrl) window.open(CONFIG.mapsUrl, '_blank', 'noopener');
  else aviso('El enlace del mapa y la dirección exacta se compartirán muy pronto.');
});

/* ---------- Fotografías intercaladas + visor ---------- */
// Hay 5 bandas de foto en index.html (data-foto="1" a "5"); cada una busca imagenes/foto-N.jpg.
// Si una foto no existe, su banda queda oculta y no se ve ningún hueco.
const fotos = [];
let actual = 0, ultimoFoco = null;
const visor = $('#visor'), vImg = $('#vImg');

function cargarFotos() {
  const bandas = [...document.querySelectorAll('.foto-banda')];
  Promise.all(bandas.map((banda, i) => new Promise(resolve => {
    const src = `imagenes/foto-${i + 1}.jpg`;
    const prueba = new Image();
    prueba.onload = () => resolve({ banda, src });
    prueba.onerror = () => resolve(null);
    prueba.src = src;
  }))).then(lista => {
    lista.filter(Boolean).forEach(({ banda, src }) => {
      const n = fotos.push(src) - 1;
      const marco = $('.marco-foto', banda), im = $('img', marco);
      im.src = src;
      im.alt = `Fotografía ${n + 1} de Génesis`;
      marco.setAttribute('aria-label', `Ampliar fotografía ${n + 1}`);
      marco.addEventListener('click', () => abrirVisor(n, marco));
      banda.hidden = false;
    });
  });
}
function mostrar(n) {
  actual = (n + fotos.length) % fotos.length;
  $('#vPrev').hidden = $('#vNext').hidden = fotos.length < 2;
  vImg.classList.remove('listo');
  vImg.onload = () => vImg.classList.add('listo');
  vImg.src = fotos[actual];
  vImg.alt = `Fotografía ${actual + 1} de ${fotos.length}`;
  if (vImg.complete) vImg.classList.add('listo');
}
function abrirVisor(n, origen) {
  ultimoFoco = origen;
  mostrar(n);
  visor.classList.add('abierto');
  visor.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  $('#vCerrar').focus();
}
function cerrarVisor() {
  visor.classList.remove('abierto');
  visor.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (ultimoFoco) ultimoFoco.focus();
}
$('#vCerrar').addEventListener('click', cerrarVisor);
$('#vPrev').addEventListener('click', () => mostrar(actual - 1));
$('#vNext').addEventListener('click', () => mostrar(actual + 1));
visor.addEventListener('click', e => { if (e.target === visor) cerrarVisor(); });
document.addEventListener('keydown', e => {
  if (!visor.classList.contains('abierto')) return;
  if (e.key === 'Escape') cerrarVisor();
  if (e.key === 'ArrowLeft') mostrar(actual - 1);
  if (e.key === 'ArrowRight') mostrar(actual + 1);
});
let x0 = null;
visor.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
visor.addEventListener('touchend', e => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
}, { passive: true });
cargarFotos();

/* ---------- Confirmación de asistencia (FormSubmit) ---------- */
const form = $('#formRsvp'), res = $('#resultado'), btnEnv = $('#btnEnviar');
form.addEventListener('submit', async e => {
  e.preventDefault();
  res.className = 'resultado'; res.textContent = '';
  const nombre = form.Nombre.value.trim();
  const asist = form.querySelector('input[name="Asistencia"]:checked');
  $('#err-nombre').textContent = nombre.length < 3 ? 'Escribe tu nombre completo.' : '';
  $('#err-asistencia').textContent = asist ? '' : 'Elige una opción.';
  if (nombre.length < 3) return form.Nombre.focus();
  if (!asist) return form.querySelector('input[name="Asistencia"]').focus();
  if (form._honey.value) return; // trampa anti-spam: un robot la llenó

  btnEnv.disabled = true; btnEnv.textContent = 'Enviando…';
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(CONFIG.correo), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        Nombre: nombre, Asistencia: asist.value, Mensaje: form.Mensaje.value.trim() || '(sin mensaje)',
        _subject: 'Confirmación XV Años · Génesis', _captcha: 'false', _template: 'table'
      })
    });
    const data = await r.json().catch(() => ({}));
    // Solo se muestra éxito si FormSubmit lo confirma (requiere correo activado).
    if (r.ok && (data.success === true || data.success === 'true')) {
      res.className = 'resultado ok';
      res.textContent = `¡Gracias, ${nombre.split(' ')[0]}! Recibimos tu respuesta.`;
      form.reset();
    } else {
      console.warn('FormSubmit:', data.message || r.status);
      throw new Error('no-confirmado');
    }
  } catch (err) {
    res.className = 'resultado mal';
    res.textContent = 'No pudimos enviar tu respuesta. Revisa tu conexión e inténtalo de nuevo en unos minutos.';
  } finally {
    btnEnv.disabled = false; btnEnv.textContent = 'Enviar confirmación';
  }
});
