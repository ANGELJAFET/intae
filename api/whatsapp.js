// Webhook del bot de WhatsApp de INTAE-SUR (Vercel Serverless Function).
// URL: https://<tu-sitio>.vercel.app/api/whatsapp
//
// Variables de entorno (Vercel → Settings → Environment Variables):
//   WHATSAPP_TOKEN      Token de acceso de Meta (temporal para pruebas, permanente en producción)
//   WHATSAPP_PHONE_ID   "Phone number ID" del número del bot
//   WHATSAPP_VERIFY     Palabra secreta que tú inventas; se pega igual en Meta al configurar el webhook
//   WHATSAPP_APP_SECRET (opcional) App Secret de la app de Meta, para verificar que los mensajes vienen de Meta
//   GRAPH_VERSION       (opcional) versión de la Graph API, por defecto v23.0
//   WHATSAPP_DRY_RUN    (opcional) "1" para no enviar nada y solo mostrar en los logs lo que se enviaría

const crypto = require('crypto');
const { responder } = require('./_bot');

const GRAPH = () => `https://graph.facebook.com/${process.env.GRAPH_VERSION || 'v23.0'}/${process.env.WHATSAPP_PHONE_ID}/messages`;

// Devuelve { raw, datos }. Con los ayudantes de Vercel activos el cuerpo ya
// viene procesado (req.body) y no hay bytes originales: en ese caso raw es null.
// Para verificar la firma con WHATSAPP_APP_SECRET, agrega NODEJS_HELPERS=0.
async function leerCuerpo(req) {
  if ('body' in req) {
    const b = req.body;
    if (Buffer.isBuffer(b)) return { raw: b, datos: JSON.parse(b.toString('utf8') || '{}') };
    if (typeof b === 'string') return { raw: Buffer.from(b), datos: JSON.parse(b || '{}') };
    return { raw: null, datos: b || {} };
  }
  const raw = await new Promise((ok, mal) => {
    const partes = [];
    req.on('data', (c) => partes.push(c));
    req.on('end', () => ok(Buffer.concat(partes)));
    req.on('error', mal);
  });
  return { raw, datos: JSON.parse(raw.toString('utf8') || '{}') };
}

function firmaValida(raw, firma) {
  const secreto = process.env.WHATSAPP_APP_SECRET;
  if (!secreto) return true; // sin App Secret configurado no se verifica
  if (!raw) { console.warn('WHATSAPP_APP_SECRET configurado pero falta NODEJS_HELPERS=0: no se puede verificar la firma'); return true; }
  if (!firma || !firma.startsWith('sha256=')) return false;
  const esperado = 'sha256=' + crypto.createHmac('sha256', secreto).update(raw).digest('hex');
  const a = Buffer.from(esperado), b = Buffer.from(firma);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function llamarAPI(payload) {
  if (process.env.WHATSAPP_DRY_RUN === '1') {
    console.log('[DRY_RUN] →', JSON.stringify(payload));
    return { ok: true };
  }
  const r = await fetch(GRAPH(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) {
    let detalle = await r.text();
    try { const e = JSON.parse(detalle).error || {}; detalle = `código ${e.code}${e.error_subcode ? '/' + e.error_subcode : ''} · ${e.message}${e.error_data && e.error_data.details ? ' · ' + e.error_data.details : ''}`; } catch {}
    console.error(`Error de WhatsApp API ${r.status} → ${detalle} | tipo: ${payload.type || payload.status} | para: ${payload.to || '-'}`);
  }
  return r;
}

async function procesar(valor) {
  const mensajes = (valor && valor.messages) || [];
  for (const m of mensajes) {
    // marcar como leído (palomitas azules)
    llamarAPI({ messaging_product: 'whatsapp', status: 'read', message_id: m.id }).catch(() => {});
    for (const salida of responder(m)) {
      await llamarAPI({ messaging_product: 'whatsapp', recipient_type: 'individual', to: m.from, ...salida });
    }
  }
}

module.exports = async (req, res) => {
  // 1) Verificación del webhook (Meta hace un GET al configurarlo)
  if (req.method === 'GET') {
    const q = new URL(req.url, 'http://x').searchParams;
    if (q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === process.env.WHATSAPP_VERIFY) {
      res.statusCode = 200;
      return res.end(q.get('hub.challenge'));
    }
    res.statusCode = 403;
    return res.end('Token de verificación incorrecto');
  }

  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }

  // 2) Mensajes entrantes
  let raw, datos;
  try { ({ raw, datos } = await leerCuerpo(req)); } catch { res.statusCode = 400; return res.end(); }
  if (!firmaValida(raw, req.headers['x-hub-signature-256'])) { res.statusCode = 401; return res.end(); }

  try {
    for (const entrada of datos.entry || []) {
      for (const cambio of entrada.changes || []) {
        if (cambio.field === 'messages') await procesar(cambio.value);
      }
    }
  } catch (e) {
    console.error('Error procesando el webhook', e);
  }
  // Meta solo necesita un 200 para no reintentar
  res.statusCode = 200;
  res.end('ok');
};
