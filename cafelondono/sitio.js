// Cuando la familia confirme su número, escribirlo aquí con indicativo y sin signos
// (por ejemplo '573001234567'). El botón pasará de Instagram a WhatsApp con el mensaje listo.
const WHATSAPP = '';

const $ = (id) => document.getElementById(id);
const form = $('form');
const estado = $('estado');
const botones = [...document.querySelectorAll('[data-sabor]')];
const ayuda = WHATSAPP
  ? 'WhatsApp se abre con el mensaje listo para enviar.'
  : estado.textContent;

const SALIDA = 'cubic-bezier(.16, 1, .3, 1)';
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const mover = (el, cuadros, duration = 300) => {
  if (!calma.matches) el.animate(cuadros, { duration, easing: SALIDA });
};

/* ---------- Pedido ---------- */

const cantidad = (campo) => {
  const n = Math.trunc(Number(campo.value)) || 0;
  return Math.min(Number(campo.max), Math.max(Number(campo.min), n));
};
const contar = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const elegidos = () => botones.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.sabor);

// Devuelve el mensaje por partes [clave, texto], para resaltar solo lo que cambió.
function redactar() {
  const { peso, molienda, bolsas, latas, municipio } = form.elements;
  const b = cantidad(bolsas);
  const s = cantidad(latas);
  if (!b && !s) return [];

  const lugar = municipio.value.trim().replace(/[.\s]+$/, '');
  const sabores = elegidos();
  const partes = [['saludo', 'Hola, Café Los Londoño. Quisiera ']];
  if (b) {
    partes.push(['bolsas', contar(b, 'bolsa', 'bolsas')], ['de', ' de '], ['peso', `${peso.value} g`], ['de2', ' de '],
      ['molienda', molienda.value === 'Molido' ? 'café molido' : 'café en grano']);
  }
  if (b && s) partes.push(['y', ' y ']);
  if (s) partes.push(['latas', contar(s, 'soda de café', 'sodas de café')]);
  partes.push(['punto', '.']);
  if (s && sabores.length) {
    const lista = sabores.length > 1 ? `${sabores.slice(0, -1).join(', ')} o ${sabores.at(-1)}` : sabores[0];
    partes.push(['sabores', ` Si hay, me ${s === 1 ? 'gustaría' : 'gustarían'} de ${lista}.`]);
  }
  if (lugar) partes.push(['lugar', ` Estoy en ${lugar}.`]);
  partes.push(['cierre', s && !sabores.length
    ? ' ¿Qué sabores tienen, cuánto cuesta con entrega y cuándo podría recibirlo?'
    : ' ¿Cuánto cuesta con entrega y cuándo podría recibirlo?']);
  return partes;
}
const unir = (partes) => partes.map(([, texto]) => texto).join('');

let antes = null;
function escribir(partes) {
  const previo = antes && new Map(antes);
  antes = partes;
  if (!partes.length) {
    $('mensaje').textContent = 'Agrega al menos una bolsa o una soda y aquí verás tu mensaje.';
    return;
  }
  $('mensaje').replaceChildren(...partes.map(([clave, texto]) => {
    const span = document.createElement('span');
    span.textContent = texto;
    if (previo && clave !== 'cierre' && previo.get(clave) !== texto) {
      span.animate([{ backgroundColor: '#c8953980' }, { backgroundColor: '#c8953900' }], { duration: 1100, easing: 'ease-out' });
    }
    return span;
  }));
}

function rotular(id, texto) {
  const el = $(id);
  if (el.textContent === texto) return;
  el.textContent = texto;
  mover(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 320);
}

function actualizar() {
  const { peso, molienda, bolsas, latas } = form.elements;
  const partes = redactar();
  const texto = unir(partes);
  if (antes && unir(antes) === texto) return;
  escribir(partes);

  const b = cantidad(bolsas);
  const s = cantidad(latas);
  const escala = $('escala');
  const chica = peso.value === '250';
  if (escala.classList.contains('chica') !== chica) {
    // La bolsa se asienta sobre su base al cambiar de tamaño.
    mover($('bolsa-pedido'), [{ transform: 'none' }, { transform: 'scale(1.035, .955)', offset: 0.35 }, { transform: 'none' }], 480);
  }
  escala.classList.toggle('chica', chica);
  escala.classList.toggle('vacia', b === 0);
  escala.classList.toggle('dos', b > 1);
  escala.classList.toggle('tres', b > 2);
  rotular('et-molienda', molienda.value);
  rotular('et-peso', `${peso.value} g`);

  $('sodas-estado').textContent = s ? `En tu pedido: ${contar(s, 'soda', 'sodas')}.` : 'Aún no hay sodas en tu pedido.';
  $('copiar').disabled = !texto;
  form.classList.remove('copiado');
  $('copiar').lastElementChild.textContent = 'Solo copiar';
  $('titulo-mensaje').textContent = texto ? 'Tu pedido ya está escrito' : 'Tu pedido está vacío';
  if (texto) $('canal').removeAttribute('aria-disabled');
  else $('canal').setAttribute('aria-disabled', 'true');
  if (estado.textContent !== ayuda) estado.textContent = ayuda;
  if (WHATSAPP) {
    $('canal').href = `https://wa.me/${WHATSAPP}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
    $('canal').textContent = 'Enviar por WhatsApp';
  }
}

function cambiar(id, paso) {
  const campo = $(id);
  const previa = cantidad(campo);
  campo.value = previa + paso;
  campo.value = cantidad(campo);
  if (paso && Number(campo.value) !== previa) {
    mover(campo, [{ transform: `translateY(${paso * 70}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 260);
  }
  // Sin sodas no hay sabores que pedir.
  if (id === 'latas' && campo.value === '0') botones.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  actualizar();
}

// Copia inmediata, sin esperas: así el mensaje queda listo antes de que se abra la otra pestaña.
function copiar(texto) {
  const foco = document.activeElement;
  const caja = document.createElement('textarea');
  caja.value = texto;
  caja.readOnly = true;
  caja.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(caja);
  caja.select();
  let listo = false;
  try { listo = document.execCommand('copy'); } catch { /* se avisa en avisar() */ }
  caja.remove();
  foco?.focus({ preventScroll: true });
  return listo;
}

function avisar(listo) {
  form.classList.toggle('copiado', listo);
  $('copiar').lastElementChild.textContent = listo ? 'Copiado' : 'Solo copiar';
  if (listo) {
    estado.textContent = WHATSAPP ? 'Mensaje copiado.' : 'Mensaje copiado. En Instagram, toca «Mensaje» y pégalo.';
  } else {
    getSelection().selectAllChildren($('mensaje'));
    estado.textContent = 'No se pudo copiar. El mensaje quedó seleccionado: cópialo y luego abre el chat.';
  }
}

form.addEventListener('input', actualizar);
form.addEventListener('change', (e) => {
  if (e.target.type === 'number') cambiar(e.target.id, 0);
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = unir(redactar());
  if (texto) avisar(copiar(texto));
});
$('canal').addEventListener('click', (e) => {
  const texto = unir(redactar());
  if (!texto) e.preventDefault();
  else if (!WHATSAPP) {
    const listo = copiar(texto);
    avisar(listo);
    if (!listo) e.preventDefault();
  }
});

document.querySelectorAll('[data-paso]').forEach((b) =>
  b.addEventListener('click', () => cambiar(b.dataset.para, Number(b.dataset.paso))));
document.querySelectorAll('[data-peso]').forEach((a) =>
  a.addEventListener('click', () => { form.elements.peso.value = a.dataset.peso; actualizar(); }));

/* ---------- Sodas: la sección se queda fija y el scroll gira la lata de un sabor al otro ---------- */

const sodas = $('sodas');
const sabores = [...$('sabores').children];
const puntos = [...document.querySelectorAll('[data-ir]')];
const fondos = sabores.map((li) => li.dataset.fondo.split(',').map(Number));
const ULTIMO = sabores.length - 1;
const PAUSA = 0.25; // recorrido extra al entrar y al salir, para que nadie se salte un sabor
let pintar = null;
let meta = { pos: 0, giro: 0 };
let vista = { pos: 0, giro: 0 };
let cuadro = 0;

const limitar = (x, a, b) => Math.min(b, Math.max(a, x));
const alturaBarra = () => document.querySelector('.barra').offsetHeight;

function mostrar() {
  const { pos, giro } = vista;
  const i = Math.min(ULTIMO - 1, Math.floor(pos));
  const color = fondos[i].map((v, k) => Math.round(v + (fondos[i + 1][k] - v) * (pos - i)));
  const actual = Math.round(pos);
  sodas.style.backgroundColor = `rgb(${color})`;
  sabores.forEach((li, n) => {
    const d = pos - n;
    li.style.setProperty('--d', d.toFixed(4));
    li.classList.toggle('fuera', Math.abs(d) > 0.75);
    li.classList.toggle('activa', n === actual);
  });
  puntos.forEach((b, n) => (n === actual ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  pintar?.(pos, giro, color);
}

// Sigue al scroll con un poco de inercia y se detiene solo al llegar.
function seguir() {
  cuadro = 0;
  const dp = meta.pos - vista.pos;
  const dg = meta.giro - vista.giro;
  const llego = Math.abs(dp) < 0.0008 && Math.abs(dg) < 0.0008;
  vista = llego ? { ...meta } : { pos: vista.pos + dp * 0.14, giro: vista.giro + dg * 0.14 };
  mostrar();
  if (!llego) cuadro = requestAnimationFrame(seguir);
}

function medir() {
  const { top, height } = sodas.getBoundingClientRect();
  const alto = innerHeight - alturaBarra();
  const recorrido = height - sodas.firstElementChild.offsetHeight;
  const t = limitar((alturaBarra() - top) / recorrido, 0, 1) * (ULTIMO + 2 * PAUSA) - PAUSA;
  const crudo = limitar(t, 0, ULTIMO);
  // Cada sabor descansa de frente y el giro ocurre entre uno y otro.
  const base = Math.min(ULTIMO - 1, Math.floor(crudo));
  const f = limitar((crudo - base - 0.2) / 0.6, 0, 1);
  const pos = base + f * f * (3 - 2 * f);
  const entra = limitar((top - alturaBarra()) / alto, 0, 1);
  const sale = limitar((innerHeight - top - height) / alto, 0, 1);
  meta = { pos, giro: (t - pos) * 0.55 - entra * 1.3 + sale * 0.9 };
  if (!cuadro) cuadro = requestAnimationFrame(seguir);
}

function irA(n) {
  if (calma.matches) {
    vista = { pos: n, giro: 0 };
    mostrar();
    return;
  }
  const recorrido = sodas.offsetHeight - sodas.firstElementChild.offsetHeight;
  const inicio = sodas.getBoundingClientRect().top + scrollY - alturaBarra();
  scrollTo({ top: inicio + ((n + PAUSA) / (ULTIMO + 2 * PAUSA)) * recorrido, behavior: 'smooth' });
}
puntos.forEach((b, n) => b.addEventListener('click', () => irA(n)));

const ajustarBarra = () => document.documentElement.style.setProperty('--barra', `${alturaBarra()}px`);
ajustarBarra();
sodas.classList.add('viva');
if (!calma.matches) {
  sodas.classList.add('gira');
  addEventListener('scroll', medir, { passive: true });
}
mostrar();
// Las fuentes van primero: la etiqueta de la lata se dibuja con ellas.
Promise.all([document.fonts.load('900 20px Serif4'), document.fonts.load('700 20px Sans3')]).catch(() => {}).then(() => {
  pintar = window.crearLata?.($('lata')) ?? null;
  sodas.classList.toggle('sin-gl', !pintar);
  if (calma.matches) mostrar(); else medir();
});
$('lata').addEventListener('webglcontextlost', () => { pintar = null; sodas.classList.add('sin-gl'); });
addEventListener('resize', () => { ajustarBarra(); if (calma.matches) mostrar(); else medir(); });
new IntersectionObserver(([e]) => sodas.classList.toggle('lejos', !e.isIntersecting)).observe(sodas);

function burbujear() {
  if (calma.matches) return;
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('i');
    const lado = 8 + Math.random() * 20;
    b.className = 'burbuja';
    b.style.cssText = `width:${lado}px;height:${lado}px;left:calc(50% + ${Math.random() - 0.5} * var(--lata) * 1.5)`;
    $('vaso').append(b);
    b.animate([
      { transform: 'translate(0, 0) scale(.3)', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { transform: `translate(${Math.random() * 60 - 30}px, ${-200 - Math.random() * 240}px) scale(1)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 700, delay: Math.random() * 350, easing: 'ease-out', fill: 'both' })
      .onfinish = () => b.remove();
  }
  $('lata').animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-2deg)', offset: 0.3 }, { transform: 'none' }], { duration: 560, easing: SALIDA });
}

botones.forEach((b) => b.addEventListener('click', () => {
  const si = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', si);
  if (si) {
    if (cantidad($('latas')) === 0) $('latas').value = 1;
    burbujear();
  }
  actualizar();
}));

/* ---------- Pasos: el scroll enciende cada franja y dibuja su grabado ---------- */

if (!calma.matches) {
  const pasos = $('pasos');
  let pendiente = false;
  const avanzar = () => {
    pendiente = false;
    for (const li of pasos.children) {
      const { top, height } = li.getBoundingClientRect();
      // 0 cuando el centro de la fila asoma por abajo; 1 cuando llega al medio de la pantalla.
      const p = Math.min(1, Math.max(0, (innerHeight * 0.95 - top - height / 2) / (innerHeight * 0.45)));
      li.style.setProperty('--p', p.toFixed(3));
      li.classList.toggle('llego', p > 0.4);
    }
  };
  const pedir = () => {
    if (!pendiente) { pendiente = true; requestAnimationFrame(avanzar); }
  };
  avanzar();
  pasos.classList.add('con-scroll');
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}

/* ---------- Entregas: la bolsa recorre el camino ---------- */

const ruta = $('ruta');
{
  const camino = $('camino');
  const viajera = $('viajera');
  const total = camino.getTotalLength();
  let pendiente = false;
  const andar = () => {
    pendiente = false;
    const { top } = ruta.getBoundingClientRect();
    const r = calma.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.82 - top) / (innerHeight * 0.5)));
    ruta.style.setProperty('--r', r.toFixed(4));
    const { width } = camino.ownerSVGElement.getBoundingClientRect();
    if (width) {
      const a = camino.getPointAtLength(total * r);
      const b = camino.getPointAtLength(Math.min(total, total * r + 4));
      const c = camino.getPointAtLength(Math.max(0, total * r - 4));
      const k = width / 1280;
      viajera.style.left = `${a.x * k}px`;
      viajera.style.top = `${a.y * k}px`;
      // Se inclina con la pendiente, a media fuerza, para que no parezca que se cae.
      viajera.style.rotate = `${(Math.atan2(b.y - c.y, b.x - c.x) * 46).toFixed(2)}deg`;
    } else {
      const ultima = ruta.querySelector('.paradas li:last-child').offsetTop;
      ruta.style.setProperty('--largo', `${ultima}px`);
      viajera.style.left = viajera.style.rotate = '';
      viajera.style.top = `${30 + r * ultima}px`;
    }
  };
  const pedir = () => {
    if (!pendiente) { pendiente = true; requestAnimationFrame(andar); }
  };
  andar();
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}

// El municipio es el mismo dato en la ruta y en el pedido.
const lugarPedido = form.elements.municipio;
const lugarRuta = $('destino-lugar');
lugarPedido.addEventListener('input', () => { lugarRuta.value = lugarPedido.value; });
lugarRuta.addEventListener('input', () => {
  $('destino-estado').textContent = '';
  $('destino-ver').hidden = true;
});
$('destino').addEventListener('submit', (e) => {
  e.preventDefault();
  const lugar = lugarRuta.value.trim();
  $('destino-ver').hidden = !lugar;
  if (!lugar) {
    $('destino-estado').textContent = 'Escribe el nombre de tu municipio.';
    lugarRuta.focus();
    return;
  }
  lugarPedido.value = lugar;
  actualizar();
  $('destino-estado').textContent = `Agregamos ${lugar} a tu pedido.`;
  mover($('viajera'), [{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-5deg)', offset: 0.35 }, { transform: 'none' }], 620);
});

/* ---------- Menú y cinta ---------- */

const menu = document.querySelector('.menu');
const nav = $('nav');
const abrir = (si) => {
  nav.classList.toggle('abierto', si);
  menu.setAttribute('aria-expanded', si);
  if (si) mover(nav, [{ clipPath: 'inset(0 0 100%)' }, { clipPath: 'inset(0)' }], 350);
};
menu.addEventListener('click', () => abrir(!nav.classList.contains('abierto')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('abierto')) {
    abrir(false);
    menu.focus();
  }
});

$('pausa').addEventListener('click', (e) => {
  const quieta = $('cinta').classList.toggle('quieta');
  e.currentTarget.setAttribute('aria-pressed', quieta);
});
new IntersectionObserver(([e]) => $('cinta').classList.toggle('fuera', !e.isIntersecting)).observe($('cinta'));

actualizar();
