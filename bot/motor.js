// Motor del asistente (chat) de la página de INTAE-SUR: decide qué responder.
//
// Entrada:  { tipo: 'texto', texto: '...' }  ó  { tipo: 'opcion', id: 'm_carreras' }  ó  { tipo: 'otro' }
// Salida:   lista de mensajes neutros:
//   { texto }                                          mensaje simple (admite *negrita* y saltos de línea)
//   { texto, lista: { boton, secciones:[{titulo, filas:[{id,titulo,desc}]}] } }   menú de opciones
//   { texto, botones: [[id, titulo], ...] }            hasta 3 botones de respuesta rápida
//   { texto, enlaces: [{ texto, url }] }               botones con enlace (WhatsApp, llamar, correo)
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica(require('./contenido.js'));
  else raiz.INTAE_MOTOR = fabrica(raiz.INTAE_CONTENIDO);
})(typeof self !== 'undefined' ? self : this, function (C) {
  const { PLANES = {}, CARRERAS, CONTACTO, MENU, RESPUESTAS, ETIQUETA_MODALIDAD, PALABRAS } = C;

  const normalizar = (t) =>
    String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').replace(/\s+/g, ' ').trim();

  const volver = (texto) => ({ texto, botones: [['menu', 'Menú principal'], ['m_carreras', 'Ver carreras'], ['m_humano', 'Hablar con alguien']] });

  const menuPrincipal = () => [{ texto: MENU.saludo, lista: { boton: MENU.boton, secciones: [{ titulo: 'INTAE-SUR', filas: MENU.opciones }] } }];

  const fila = (c) => ({ id: c.id, titulo: c.titulo, desc: c.corto });
  const menuCarreras = () => [{
    texto: '*Oferta académica* 🎓\n\nTenemos 9 programas en modalidad presencial y a distancia. Elige uno para ver los detalles.',
    lista: {
      boton: 'Ver carreras',
      secciones: [
        { titulo: 'Educación Básica', filas: CARRERAS.filter((c) => c.id === 'c_bas').map(fila) },
        { titulo: 'Bachillerato Técnico', filas: CARRERAS.filter((c) => /^c_(inf|dis|adm|con|sal|coo)$/.test(c.id)).map(fila) },
        { titulo: 'Ciencias y Humanidades', filas: CARRERAS.filter((c) => /^c_bch/.test(c.id)).map(fila) },
      ],
    },
  }];

  function detalleCarrera(c) {
    const lineas = [`*${c.titulo}* 🎓`, '', c.desc, '', `⏳ Duración: ${c.duracion}`, ...c.modalidades.map((m) => ETIQUETA_MODALIDAD[m])];
    if (c.nota) lineas.push('', `ℹ️ ${c.nota}`);
    if (PLANES[c.id]) return [{ texto: lineas.join('\n'), botones: [['p_' + c.id, '📚 Ver clases'], ['m_carreras', 'Ver carreras'], ['m_humano', 'Hablar con alguien']] }];
    return [{ texto: lineas.join('\n') }, volver('¿Qué más te gustaría saber?')];
  }

  function planCarrera(c) {
    const grados = PLANES[c.id];
    if (!grados) return [{ texto: `Por ahora no tenemos publicado el plan de estudios de *${c.titulo}*. Secretaría puede darte el detalle.` }, volver('¿Te ayudo con algo más?')];
    const msgs = [{ texto: `*Clases de ${c.titulo}* 📚` }];
    grados.forEach((g) => msgs.push({ texto: [`*${g.g}* · ${g.t} h semanales`, ...g.m.map(([a, h]) => `• ${a} — ${h} h`)].join('\n') }));
    if (c.id === 'c_inf') msgs.push({ texto: 'ℹ️ El plan de 12.º grado se publicará próximamente.' });
    msgs.push({ texto: '¿Qué más te gustaría saber?', botones: [[c.id, 'Volver a la carrera'], ['p_menu', 'Clases de otra carrera'], ['menu', 'Menú principal']] });
    return msgs;
  }

  const menuPlanes = () => [{
    texto: '¿De qué carrera quieres ver las clases? 📚',
    lista: { boton: 'Elegir carrera', secciones: [{ titulo: 'Planes de estudio', filas: CARRERAS.filter((c) => PLANES[c.id]).map((c) => ({ id: 'p_' + c.id, titulo: c.titulo, desc: c.corto })) }] },
  }];

  function accionDeTexto(texto) {
    const t = normalizar(texto);
    if (/^[1-6]$/.test(t)) return MENU.opciones[Number(t) - 1].id;
    const frase = ` ${t} `;
    // 1.º temas específicos (la clave puede ser el inicio de la palabra: "carrera" → "carreras")
    const tema = PALABRAS.find((p) => p.accion !== 'menu' && p.claves.some((k) => frase.includes(` ${k}`)));
    // 2.º saludos y "menú" (palabra completa, para que "info" no coincida con "informática")
    const saludo = PALABRAS.find((p) => p.accion === 'menu' && p.claves.some((k) => frase.includes(` ${k} `)));
    const pidePlan = !/horario/.test(t) && /\b(clases?|materias?|asignaturas?|plan|planes|pensum|curriculo|malla|cursos?)\b/.test(t);
    const carrera = PALABRAS.find((p) => /^c_/.test(p.accion) && p.claves.some((k) => frase.includes(` ${k}`)));
    if (pidePlan) return carrera ? 'p_' + carrera.accion : 'p_menu';
    return (tema && tema.accion) || (saludo && saludo.accion) || null;
  }

  function responder(entrada) {
    if (!entrada || entrada.tipo === 'otro') return [{ texto: RESPUESTAS.solo_texto }];
    let accion = entrada.tipo === 'opcion' ? entrada.id : accionDeTexto(entrada.texto);
    if (entrada.tipo === 'texto' && !accion) return [{ texto: RESPUESTAS.no_entendi }, ...menuPrincipal()];

    if (!accion || accion === 'menu') return menuPrincipal();
    if (accion === 'm_carreras') return menuCarreras();
    if (accion === 'p_menu') return menuPlanes();
    if (/^p_c_/.test(accion)) { const c = CARRERAS.find((x) => 'p_' + x.id === accion); if (c) return planCarrera(c); }
    const carrera = CARRERAS.find((c) => c.id === accion);
    if (carrera) return detalleCarrera(carrera);
    if (accion === 'm_gracias') return [{ texto: RESPUESTAS.m_gracias }];
    if (accion === 'm_humano') {
      return [
        { texto: RESPUESTAS.m_humano, enlaces: [
          ...(CONTACTO.whatsapp ? [{ texto: 'Escribir por WhatsApp', url: `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent('Hola, quiero hablar con secretaría de INTAE-SUR.')}` }] : []),
          { texto: 'Llamar a secretaría', url: 'tel:+504' + CONTACTO.telefonos.split('·')[0].replace(/\D/g, '') },
          { texto: 'Enviar un correo', url: `mailto:${CONTACTO.correo}` },
        ] },
        volver('¿Te ayudo con algo más?'),
      ];
    }
    if (RESPUESTAS[accion]) return [{ texto: RESPUESTAS[accion] }, volver('¿Te ayudo con algo más?')];
    return menuPrincipal();
  }

  return { responder, normalizar };
});
