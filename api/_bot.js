// Lógica del bot: recibe el mensaje del usuario y devuelve la lista de
// mensajes a enviar (en el formato de la API de WhatsApp Cloud).
// No depende de la red, así se puede probar sin conectarse a Meta.

const { CARRERAS, MENU, RESPUESTAS, ETIQUETA_MODALIDAD, PALABRAS } = require('./_contenido');

const corta = (t, n) => (t.length <= n ? t : t.slice(0, n - 1) + '…');
const normalizar = (t) =>
  String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').replace(/\s+/g, ' ').trim();

const texto = (body) => ({ type: 'text', text: { body, preview_url: false } });

const botones = (body, lista) => ({
  type: 'interactive',
  interactive: {
    type: 'button',
    body: { text: corta(body, 1024) },
    action: { buttons: lista.slice(0, 3).map(([id, title]) => ({ type: 'reply', reply: { id, title: corta(title, 20) } })) },
  },
});

const listaInteractiva = (body, boton, secciones) => ({
  type: 'interactive',
  interactive: {
    type: 'list',
    body: { text: corta(body, 1024) },
    action: {
      button: corta(boton, 20),
      sections: secciones.map((s) => ({
        title: corta(s.titulo, 24),
        rows: s.filas.slice(0, 10).map((f) => ({ id: f.id, title: corta(f.titulo, 24), description: corta(f.desc || '', 72) })),
      })),
    },
  },
});

const volver = (body) => botones(body, [['menu', 'Menú principal'], ['m_carreras', 'Ver carreras'], ['m_humano', 'Hablar con alguien']]);

function menuPrincipal() {
  return [listaInteractiva(MENU.saludo, MENU.boton, [{ titulo: 'INTAE-SUR', filas: MENU.opciones }])];
}

function menuCarreras() {
  return [
    listaInteractiva(
      '*Oferta académica* 🎓\n\nTenemos 9 programas en modalidad presencial y a distancia. Elige uno para ver los detalles.',
      'Ver carreras',
      [
        { titulo: 'Educación Básica', filas: CARRERAS.filter((c) => c.id === 'c_bas').map((c) => ({ id: c.id, titulo: c.titulo, desc: c.corto })) },
        { titulo: 'Bachillerato Técnico', filas: CARRERAS.filter((c) => /^c_(inf|dis|adm|con|sal|coo)$/.test(c.id)).map((c) => ({ id: c.id, titulo: c.titulo, desc: c.corto })) },
        { titulo: 'Ciencias y Humanidades', filas: CARRERAS.filter((c) => /^c_bch/.test(c.id)).map((c) => ({ id: c.id, titulo: c.titulo, desc: c.corto })) },
      ]
    ),
  ];
}

function detalleCarrera(c) {
  const lineas = [
    `*${c.titulo}* 🎓`,
    '',
    c.desc,
    '',
    `⏳ Duración: ${c.duracion}`,
    ...c.modalidades.map((m) => ETIQUETA_MODALIDAD[m]),
  ];
  if (c.nota) lineas.push('', `ℹ️ ${c.nota}`);
  return [texto(lineas.join('\n')), volver('¿Qué más te gustaría saber?')];
}

// Decide qué responder a partir del mensaje entrante de WhatsApp.
function responder(mensaje) {
  let accion = null;

  if (mensaje.type === 'interactive') {
    const i = mensaje.interactive || {};
    accion = (i.list_reply && i.list_reply.id) || (i.button_reply && i.button_reply.id) || null;
  } else if (mensaje.type === 'button') {
    accion = normalizar(mensaje.button && mensaje.button.text) === 'menu principal' ? 'menu' : null;
  } else if (mensaje.type === 'text') {
    const t = normalizar(mensaje.text && mensaje.text.body);
    if (/^[1-6]$/.test(t)) accion = MENU.opciones[Number(t) - 1].id;
    else {
      const frase = ` ${t} `;
      // 1.º temas específicos (la clave puede ser el inicio de la palabra: "carrera" → "carreras")
      const tema = PALABRAS.find((p) => p.accion !== 'menu' && p.claves.some((k) => frase.includes(` ${k}`)));
      // 2.º saludos y "menú" (palabra completa, para que "info" no coincida con "informática")
      const saludo = PALABRAS.find((p) => p.accion === 'menu' && p.claves.some((k) => frase.includes(` ${k} `)));
      accion = (tema && tema.accion) || (saludo && saludo.accion) || null;
    }
    if (!accion) return [texto(RESPUESTAS.no_entendi), ...menuPrincipal()];
  } else {
    return [texto(RESPUESTAS.solo_texto)];
  }

  if (!accion || accion === 'menu') return menuPrincipal();
  if (accion === 'm_carreras') return menuCarreras();
  const carrera = CARRERAS.find((c) => c.id === accion);
  if (carrera) return detalleCarrera(carrera);
  if (accion === 'm_gracias') return [texto(RESPUESTAS.m_gracias)];
  if (RESPUESTAS[accion]) return [texto(RESPUESTAS[accion]), volver('¿Te ayudo con algo más?')];
  return menuPrincipal();
}

module.exports = { responder, normalizar };
