// Servicio de envio de correos electronicos
// Usa Resend como proveedor principal

import { Resend } from 'resend';
import { emailConfig } from '../config.js';

// Inicializar cliente de Resend (si hay API key configurada)
let resend = null;
if (emailConfig.resendApiKey) {
    resend = new Resend(emailConfig.resendApiKey);
}

/**
 * Envia un correo de notificacion de cotizacion
 * @param {Object} data - Datos del formulario de contacto
 * @param {string} data.email - Correo del cliente
 * @param {string} data.nombre - Nombre del cliente (opcional)
 * @param {string} data.mensaje - Mensaje del cliente (opcional)
 * @returns {Promise<{success: boolean, message: string}>}
 */
export async function sendQuotationNotification(data) {
    const { email, nombre = 'Cliente', mensaje = '' } = data;

    // Si no hay API key, simular envio (modo desarrollo)
    if (!resend) {
        console.log('--- MODO SIMULACION: Correo no enviado ---');
        console.log(`De: ${email}`);
        console.log(`Nombre: ${nombre}`);
        console.log(`Mensaje: ${mensaje || 'Sin mensaje'}`);
        console.log('--- FIN SIMULACION ---');

        return {
            success: true,
            message: 'Solicitud recibida (modo desarrollo)'
        };
    }

    try {
        // Construir contenido del correo
        const htmlContent = `
            <h2>Nueva solicitud de cotizacion</h2>
            <p><strong>Correo del cliente:</strong> ${email}</p>
            <p><strong>Nombre:</strong> ${nombre}</p>
            <p><strong>Mensaje:</strong></p>
            <p>${mensaje || 'El cliente no incluyo un mensaje.'}</p>
            <hr>
            <p><em>Este correo fue enviado desde el formulario de contacto de Industriales Diaz.</em></p>
        `;

        // Enviar correo usando Resend
        const response = await resend.emails.send({
            from: emailConfig.from,
            to: emailConfig.to,
            subject: `Nueva cotizacion de ${nombre}`,
            html: htmlContent,
            reply_to: email
        });

        console.log('Correo enviado exitosamente:', response.id);

        return {
            success: true,
            message: 'Solicitud enviada correctamente'
        };

    } catch (error) {
        console.error('Error al enviar correo:', error.message);

        return {
            success: false,
            message: 'Error al enviar la solicitud. Intenta nuevamente.'
        };
    }
}

/**
 * Envia un correo de confirmacion al cliente
 * @param {string} clientEmail - Correo del cliente
 * @returns {Promise<{success: boolean}>}
 */
export async function sendConfirmationEmail(clientEmail) {
    // Si no hay API key, no enviar
    if (!resend) {
        return { success: true };
    }

    try {
        await resend.emails.send({
            from: emailConfig.from,
            to: clientEmail,
            subject: 'Recibimos tu solicitud - Industriales Diaz',
            html: `
                <h2>Gracias por contactarnos</h2>
                <p>Hemos recibido tu solicitud de cotizacion.</p>
                <p>Nuestro equipo te respondera en menos de 24 horas.</p>
                <br>
                <p>Saludos,<br>Equipo Industriales Diaz</p>
            `
        });

        return { success: true };

    } catch (error) {
        console.error('Error al enviar confirmacion:', error.message);
        return { success: false };
    }
}
