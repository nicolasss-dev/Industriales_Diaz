// Configuracion de la aplicacion
// Carga variables de entorno y exporta configuracion centralizada

import dotenv from 'dotenv';

// Cargar variables de entorno desde archivo .env
dotenv.config();

// Configuracion del servidor
export const serverConfig = {
    port: process.env.PORT || 3000
};

// Configuracion de correo electronico
export const emailConfig = {
    // Correo de destino para notificaciones de cotizacion
    to: process.env.EMAIL_TO || 'contacto@indudiaz.cl',

    // API Key de Resend (vacio = modo simulacion)
    resendApiKey: process.env.RESEND_API_KEY || '',

    // Correo remitente (debe ser verificado en Resend)
    from: 'Industriales Diaz <onboarding@resend.dev>'
};

// Configuracion de Cloudflare Turnstile
export const turnstileConfig = {
    siteKey: process.env.TURNSTILE_SITE_KEY || '1x00000000000000000000AA',
    secretKey: process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA'
};

// Configuracion de WhatsApp
export const whatsappConfig = {
    // Numero de telefono con codigo de pais (sin +)
    number: process.env.WHATSAPP_NUMBER || '56912345678',

    // Mensaje predeterminado al abrir WhatsApp
    defaultMessage: 'Hola, me gustaria solicitar una cotizacion para...'
};

// Generar URL de WhatsApp
export function getWhatsappUrl(message = whatsappConfig.defaultMessage) {
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${whatsappConfig.number}?text=${encodedMessage}`;
}
