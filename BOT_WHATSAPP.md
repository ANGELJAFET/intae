# Bot de WhatsApp de INTAE-SUR

Cuando alguien escribe al WhatsApp del bot, responde con un menú (carreras, prematrícula, horarios, ubicación, redes y atención por una persona). También entiende frases como "quiero estudiar informática" o "dónde quedan".

## Archivos

- `api/whatsapp.js`: el webhook que recibe los mensajes de WhatsApp y responde. En Vercel queda en `https://TU-SITIO.vercel.app/api/whatsapp`.
- `api/_bot.js`: la lógica que decide qué responder.
- `api/_contenido.js`: **todos los textos del bot**. Para cambiar información (fechas, teléfonos, carreras) solo se edita este archivo.
- `scripts/probar-bot.js`: pruebas locales, sin conectarse a Meta: `node scripts/probar-bot.js`.

## Paso 1. Meta (número de prueba gratis)

1. Entra a https://developers.facebook.com → **My Apps** → **Create App** → caso de uso **Other** → tipo **Business**.
2. En la app, agrega el producto **WhatsApp** y entra a **API Setup**.
3. Meta te asigna un **número de prueba**. En **To**, agrega tu número personal y confírmalo con el código que te llega por WhatsApp (puedes agregar hasta 5 números).
4. Copia el **Phone number ID** y el **Temporary access token** (dura 24 horas).

## Paso 2. Vercel (variables de entorno)

En el proyecto de la página: **Settings → Environment Variables**, agrega:

| Nombre | Valor |
| --- | --- |
| `WHATSAPP_TOKEN` | el access token de Meta |
| `WHATSAPP_PHONE_ID` | el Phone number ID |
| `WHATSAPP_VERIFY` | una palabra secreta que tú inventas, por ejemplo `intae-bot-2027` |

Después ve a **Deployments** y haz **Redeploy** del último despliegue para que tome las variables.

## Paso 3. Conectar el webhook en Meta

1. En la app de Meta: **WhatsApp → Configuration → Webhook → Edit**.
2. **Callback URL:** `https://TU-SITIO.vercel.app/api/whatsapp`
3. **Verify token:** la misma palabra que pusiste en `WHATSAPP_VERIFY`.
4. **Verify and save**. Si todo está bien, Meta lo acepta.
5. En **Webhook fields**, activa (**Subscribe**) el campo **messages**.

## Paso 4. Probar

Desde tu WhatsApp, escríbele "Hola" al número de prueba. El bot responde con el menú.

Si no responde, en Vercel abre **Logs** del proyecto (función `/api/whatsapp`) para ver el error. El más común es el token vencido (dura 24 horas).

## Para producción (cuando el cliente acepte)

- **Token permanente:** en business.facebook.com → **Configuración del negocio → Usuarios del sistema**, crea un usuario del sistema con permisos `whatsapp_business_messaging` y `whatsapp_business_management`, y genera un token sin vencimiento.
- **Número real:** registra el número definitivo del colegio (idealmente un chip solo para el bot) y cambia `WHATSAPP_PHONE_ID`.
- **Seguridad (opcional, recomendado):** agrega `WHATSAPP_APP_SECRET` (App Secret de la app de Meta) y `NODEJS_HELPERS=0` para que el bot verifique que cada mensaje viene de Meta.
- **Página web:** cambiar los enlaces `https://wa.me/50400000000` por el número del bot.
- **Hosting:** el plan gratis de Vercel es para uso personal; para un cliente, usar un plan de pago o pasar el bot a su propio repositorio.
- **Costos de Meta:** desde octubre de 2026 las respuestas se cobran por mensaje, con 1,000 mensajes de servicio gratis por número al mes.
