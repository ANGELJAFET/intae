// Contenido del asistente (chat) de la página de INTAE-SUR.
// Todo el texto que responde el bot está aquí: para actualizar información
// (fechas, teléfonos, carreras) solo se edita este archivo.
// Límites de WhatsApp: título de fila 24 caracteres, descripción 72,
// botón de lista 20, botones de respuesta 20 (máximo 3).
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.INTAE_CONTENIDO = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
const INSTITUTO = 'INTAE-SUR';

const CONTACTO = {
  direccion: 'Barrio Guadalupe, frente a Plaza La Solidaridad, Choluteca, Choluteca',
  telefonos: '2780-0144 · 2780-3316 · 2782-6499',
  correo: 'intaecholuteca@gmail.com',
  mapa: 'https://www.google.com/maps?q=Plaza+La+Solidaridad,+Barrio+Guadalupe,+Choluteca,+Honduras',
  // WhatsApp atendido por una persona (botón "Escribir por WhatsApp" del chat).
  // Formato 504XXXXXXXX. Vacío = no se muestra el botón.
  whatsapp: '',
  web: '', // pegar aquí el enlace de la página en Vercel, p. ej. 'https://intae-sur.vercel.app'
};

const HORARIOS = {
  presencial: 'Lunes a viernes · matutina, vespertina o nocturna',
  isemed: 'Sábados 12:30 m. – 5:30 p. m. · Domingos 7:00 a. m. – 1:20 p. m.',
};

const CARRERAS = [
  { id: 'c_bas', titulo: 'Educación Básica', corto: '7.º a 9.º grado · Presencial e ISEMED', duracion: '3 años (7.º a 9.º grado)', modalidades: ['presencial', 'isemed'],
    desc: 'Forma la base académica, científica y en valores de los estudiantes del tercer ciclo, preparándolos con las competencias esenciales para elegir con éxito su carrera de educación media.' },
  { id: 'c_inf', titulo: 'BTP Informática', corto: '3 años · Presencial e ISEMED', duracion: '3 años', modalidades: ['presencial', 'isemed'],
    desc: 'Capacita al estudiante en el desarrollo de software, programación web, mantenimiento preventivo y correctivo de hardware, instalación de redes y administración de bases de datos, preparándolo tanto para el empleo tecnológico como para ingenierías afines.' },
  { id: 'c_dis', titulo: 'BTP Diseño Gráfico', corto: '3 años · Presencial', duracion: '3 años', modalidades: ['presencial'],
    desc: 'Desarrolla la creatividad y el dominio de herramientas digitales para la comunicación visual. Los egresados aprenden ilustración digital, identidad corporativa (branding), fotografía, edición multimedia y diseño publicitario.' },
  { id: 'c_adm', titulo: 'BTP Administración', corto: 'Administración de Empresas · 3 años', duracion: '3 años', modalidades: ['presencial', 'isemed'],
    desc: 'Forma líderes con visión empresarial capaces de gestionar recursos humanos, planificar proyectos, ejecutar estrategias de mercadeo y dirigir procesos administrativos en organizaciones públicas, privadas o emprendimientos propios.' },
  { id: 'c_con', titulo: 'BTP Contaduría', corto: 'Contaduría y Finanzas · 3 años', duracion: '3 años', modalidades: ['presencial', 'isemed'],
    desc: 'Especializa al alumno en el registro contable, análisis de estados financieros, auditoría, cálculo de costos y cumplimiento tributario, brindando una alta empleabilidad en el sector bancario, comercial y corporativo.' },
  { id: 'c_sal', titulo: 'BTP Salud y Nutrición', corto: 'Salud y Nutrición Comunitaria · 3 años', duracion: '3 años', modalidades: ['presencial'],
    desc: 'Prepara promotores de salud con enfoque preventivo y social. Los estudiantes adquieren conocimientos en primeros auxilios, atención primaria, seguridad alimentaria, evaluación nutricional y gestión de campañas comunitarias.' },
  { id: 'c_coo', titulo: 'BTP Cooperativismo', corto: '3 años · Solo ISEMED (a distancia)', duracion: '3 años', modalidades: ['isemed'],
    desc: 'Enfocado en la economía social y solidaria. Forma técnicos capaces de organizar, administrar y auditar cooperativas, cajas rurales y empresas asociativas que impulsan el desarrollo económico local.',
    nota: 'Exclusivo del sistema a distancia (ISEMED).' },
  { id: 'c_bchr', titulo: 'BCH Regular', corto: '2 años · Presencial e ISEMED', duracion: '2 años', modalidades: ['presencial', 'isemed'],
    desc: 'Orientado a brindar una sólida formación científica, humanística y de pensamiento crítico para aquellos jóvenes cuyo objetivo principal es continuar de inmediato sus estudios universitarios en cualquier área del conocimiento.' },
  { id: 'c_bcha', titulo: 'BCH Acelerado', corto: '1 año · Jornada nocturna', duracion: '1 año', modalidades: ['nocturna'],
    desc: 'Programa intensivo dirigido a personas mayores de edad o jóvenes con rezago educativo que desean culminar su educación media en un año calendario para ingresar a la universidad o mejorar su perfil laboral.',
    nota: 'Exclusivo de la jornada nocturna. Cuenta con transporte gratuito patrocinado por el alcalde de Choluteca, Heber Aplicano.' },
];

const MENU = {
  saludo: `¡Hola! 👋 Soy el asistente virtual de *${INSTITUTO}*, el Instituto Tecnológico en Administración de Empresas del Sur.\n\n¿Sobre qué te gustaría informarte?`,
  boton: 'Ver opciones',
  opciones: [
    { id: 'm_carreras', titulo: 'Carreras', desc: 'Los 9 programas que ofrecemos' },
    { id: 'm_prematricula', titulo: 'Prematrícula 2027', desc: 'Pasos y documentos que necesitas' },
    { id: 'm_horarios', titulo: 'Horarios y modalidades', desc: 'Sistema presencial y a distancia (ISEMED)' },
    { id: 'm_contacto', titulo: 'Ubicación y contacto', desc: 'Dirección, teléfonos y correo' },
    { id: 'm_redes', titulo: 'Redes sociales', desc: 'Facebook, Instagram y TikTok' },
    { id: 'm_humano', titulo: 'Hablar con una persona', desc: 'Te indicamos cómo comunicarte con secretaría' },
  ],
};

const RESPUESTAS = {
  m_prematricula:
    '*Prematrícula 2027 (presencial)* 📝\n\n' +
    '1️⃣ Preséntate en secretaría y di que vienes a prematricularte para el próximo año lectivo.\n' +
    '2️⃣ Si vienes de 9.º grado, lleva tu *partida de nacimiento* y tu *boletín de notas hasta el tercer parcial*.\n' +
    '3️⃣ Secretaría registra tu información y tu prematrícula queda anotada.\n' +
    '4️⃣ La prematrícula no es la matrícula final: regresa en la fecha que te indiquen para formalizarla.\n\n' +
    `📍 ${CONTACTO.direccion}`,
  m_horarios:
    '*Modalidades y horarios* 🕒\n\n' +
    `🏫 *Sistema presencial*\n${HORARIOS.presencial}.\n\n` +
    `📚 *Sistema a distancia (ISEMED)*\nPara jóvenes y adultos mayores de 15 años que trabajan o necesitan flexibilidad.\n${HORARIOS.isemed}.`,
  m_contacto:
    '*Ubicación y contacto* 📍\n\n' +
    `🏫 ${CONTACTO.direccion}\n` +
    `🗺️ Mapa: ${CONTACTO.mapa}\n\n` +
    `📞 Teléfonos: ${CONTACTO.telefonos}\n` +
    `✉️ Correo: ${CONTACTO.correo}` +
    (CONTACTO.web ? `\n🌐 Página web: ${CONTACTO.web}` : ''),
  m_redes:
    '*Síguenos en redes* 📲\n\n' +
    'Facebook: https://www.facebook.com/share/153gTN8gUit/\n' +
    'Instagram: https://www.instagram.com/intaesur\n' +
    'TikTok: https://www.tiktok.com/@intaesur',
  m_humano:
    '*Atención personalizada* 🙋\n\n' +
    'Para hablar con alguien de secretaría puedes:\n\n' +
    `📞 Llamar al ${CONTACTO.telefonos}\n` +
    `✉️ Escribir a ${CONTACTO.correo}\n` +
    `🏫 Visitarnos en ${CONTACTO.direccion}\n\n` +
    'Con gusto te atendemos en horario de clases.',
  m_gracias:
    '¡Con gusto! 😊 Si necesitas algo más, escribe *menú*. ¡Te esperamos en INTAE-SUR! 🦖💚',
  no_entendi:
    'No entendí tu mensaje 🤔. Escribe *menú* para ver las opciones o elige una de la lista.',
  solo_texto:
    'Por ahora solo puedo leer mensajes de texto 🙂. Escribe *menú* para ver las opciones.',
};

const ETIQUETA_MODALIDAD = {
  presencial: `🏫 Presencial: ${HORARIOS.presencial}`,
  isemed: `📚 A distancia (ISEMED): ${HORARIOS.isemed}`,
  nocturna: '🌙 Jornada nocturna: lunes a viernes',
};

// Palabras clave para quien escribe en vez de tocar el menú.
// Se buscan sin tildes y en minúsculas.
const PALABRAS = [
  { claves: ['gracias', 'muchas gracias', 'ok gracias', 'listo gracias'], accion: 'm_gracias' },
  { claves: ['hola', 'buenas', 'buenos dias', 'buenas tardes', 'menu', 'inicio', 'opciones', 'informacion', 'info'], accion: 'menu' },
  { claves: ['prematricula', 'matricula', 'inscripcion', 'inscribir', 'requisito', 'documento', 'cupo'], accion: 'm_prematricula' },
  { claves: ['horario', 'jornada', 'modalidad', 'isemed', 'distancia', 'sabado', 'domingo', 'nocturna'], accion: 'm_horarios' },
  { claves: ['ubicacion', 'direccion', 'donde', 'telefono', 'correo', 'contacto', 'mapa'], accion: 'm_contacto' },
  { claves: ['facebook', 'instagram', 'tiktok', 'redes'], accion: 'm_redes' },
  { claves: ['persona', 'humano', 'asesor', 'secretaria', 'hablar', 'llamar'], accion: 'm_humano' },
  { claves: ['informatica', 'computacion', 'programacion'], accion: 'c_inf' },
  { claves: ['diseno', 'grafico'], accion: 'c_dis' },
  { claves: ['administracion', 'empresas'], accion: 'c_adm' },
  { claves: ['contaduria', 'contabilidad', 'finanzas'], accion: 'c_con' },
  { claves: ['salud', 'nutricion'], accion: 'c_sal' },
  { claves: ['cooperativismo', 'cooperativa'], accion: 'c_coo' },
  { claves: ['acelerado'], accion: 'c_bcha' },
  { claves: ['bch', 'ciencias y humanidades'], accion: 'c_bchr' },
  { claves: ['basica', 'septimo', 'octavo', 'noveno', 'ciclo comun'], accion: 'c_bas' },
  { claves: ['carrera', 'bachillerato', 'btp', 'estudiar', 'programas', 'ofrecen'], accion: 'm_carreras' },
];


// Plan de estudios: por carrera, cada grado con [asignatura, horas semanales] y total (t)
const PLANES = {"c_bchr":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":36},{"g":"11.º grado · año orientador","m":[["Matemáticas",4],["Español",4],["Física",4],["Química",3],["Biología",4],["Inglés",3],["Introducción a la Economía",2],["Antropología",3],["Historia Universal",3],["Filosofía",3],["Educación y Apreciación Artística",3]],"t":36}],"c_bcha":[{"g":"10.º · primer semestre","m":[["Matemáticas",4],["Español",4],["Física",4],["Química",4],["Biología",4],["Historia de Honduras",2],["Sociología",2],["Inglés",2],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":32},{"g":"11.º · segundo semestre","m":[["Matemáticas",4],["Español",4],["Física",4],["Química",4],["Biología",4],["Inglés",2],["Introducción a la Economía",2],["Antropología",2],["Historia Universal",2],["Filosofía",2],["Educación y Apreciación Artística",2]],"t":32}],"c_sal":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":36},{"g":"11.º grado · año orientador","m":[["Matemática Financiera",3],["Español",3],["Educación y Apreciación Artística",2],["Física",3],["Filosofía",2],["Inglés Técnico",3],["Legislación Orientada a la Salud y Nutrición",2],["Desarrollo Social",3],["Informática Aplicada a la Salud y Nutrición",2],["Nutrición Aplicada",5],["Salud Comunitaria",6]],"t":34},{"g":"12.º grado","m":[["Educación No Formal",11],["Investigación en Salud Alimentaria y Nutricional",11],["Formulación y Monitoreo de Proyectos de Salud y Nutrición",14]],"t":36}],"c_adm":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":36},{"g":"11.º grado · año orientador","m":[["Matemática Financiera",3],["Español",3],["Educación y Apreciación Artística",2],["Filosofía",3],["Inglés Técnico",2],["Legislación Mercantil",3],["Cultura Empresarial",2],["Estadística para Administradores",3],["Contabilidad Básica",5],["Administración Organizacional",3],["Investigación y Formulación de Proyectos de Investigación",4],["Informática Empresarial",3]],"t":36},{"g":"12.º grado","m":[["Talento Humano",4],["Mercadotecnia Empresarial",4],["Gerencia de Producción y Operaciones",3],["Auditoría",6],["Administración Financiera Empresarial",4],["Informática Contable",4],["Contabilidad de Costos",4],["Contabilidad de Sociedades",4],["Planificación Estratégica y Ventas",3]],"t":36}],"c_con":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":36},{"g":"11.º grado · año orientador","m":[["Matemática Financiera",5],["Español",3],["Educación y Apreciación Artística",2],["Filosofía",3],["Inglés Técnico",2],["Legislación Mercantil",3],["Gestión Empresarial",3],["Economía",2],["Contabilidad I",10],["Administración General",3]],"t":36},{"g":"12.º grado","m":[["Administración Financiera",6],["Contabilidad de Costos",5],["Contabilidad Bancaria",5],["Operaciones Tributarias",3],["Auditoría",3],["Informática Contable",4],["Contabilidad II",5],["Trámite y Prácticas de Aduanas",3],["Servicio al Cliente",2]],"t":36}],"c_inf":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":36},{"g":"11.º grado · año orientador","m":[["Matemáticas",3],["Español",3],["Educación y Apreciación Artística",2],["Filosofía",3],["Física",3],["Inglés Técnico",2],["Programación I",7],["Ofimática",6],["Análisis y Diseño de Sistemas",3],["Informática Aplicada",2],["Legislación Aplicada a la Informática",2]],"t":36}],"c_dis":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2],["Introducción a la Educación Industrial",4]],"t":40},{"g":"11.º grado · año orientador","m":[["Matemáticas",3],["Español",3],["Educación y Apreciación Artística",2],["Filosofía",3],["Física",2],["Inglés Técnico",2],["Legislación Industrial",2],["Técnicas de Comunicación y Metodología del Diseño",4],["Publicidad",3],["Teoría del Color y Dibujo Artístico",3],["Diagramación",4],["Taller de Diseño Gráfico I",5],["Diseño Web I",4]],"t":40},{"g":"12.º grado","m":[["Gestión Empresarial",3],["Taller de Diseño Gráfico II (2D)",6],["Diseño Web II",3],["Fotografía y Video",6],["Marketing Digital y Community Management",4],["Tecnología del Diseño Tridimensional",5],["Formulación y Evaluación de Proyectos",4],["Ofimática",3],["Redacción General",3],["Inglés Técnico",3]],"t":40}],"c_coo":[{"g":"10.º grado · año base","m":[["Matemáticas",5],["Español",5],["Física",4],["Química",4],["Biología",3],["Historia de Honduras",3],["Sociología",3],["Inglés",3],["Informática",2],["Fundamentos de Psicología",2],["Educación Física y Deportes",2]],"t":36},{"g":"11.º grado · año orientador","m":[["Matemática Financiera",3],["Español",3],["Educación y Apreciación Artística",2],["Filosofía",3],["Inglés Técnico",2],["Legislación Orientada al Cooperativismo",3],["Gestión Empresarial",3],["Fundamentos y Organización del Cooperativismo",4],["Contabilidad",8],["Administración General",3],["Educación Ambiental",2]],"t":36},{"g":"12.º grado","m":[["Administración Financiera Empresarial",4],["Laboratorio Financiero Cooperativista",5],["Constitución y Dirección de Cooperativas",3],["Gestión y Responsabilidad Social Cooperativa",2],["Gestión del Talento Humano y Formación de Líderes",2],["Investigación Social Orientada al Cooperativismo",3],["Contabilidad Aplicada al Cooperativismo",7],["Economía Solidaria",3],["Auditoría",3],["Laboratorio de Ofimática",4]],"t":36}]};

return { PLANES, INSTITUTO, CONTACTO, HORARIOS, CARRERAS, MENU, RESPUESTAS, ETIQUETA_MODALIDAD, PALABRAS };
});
