// Rutas principales de la aplicacion
// Define las rutas accesibles para los usuarios

import { Router } from 'express';
import { validateEmailAddress, verifyTurnstile } from '../services/validation.js';
import { sendQuotationNotification, sendConfirmationEmail } from '../services/email.js';
import { getWhatsappUrl, turnstileConfig } from '../config.js';

const router = Router();

// --------------------------------------------------------------------------
// Rutas GET (paginas)
// --------------------------------------------------------------------------

// Pagina principal
router.get('/', (req, res) => {
    res.render('index', {
        turnstileSiteKey: turnstileConfig.siteKey,
        whatsappUrl: getWhatsappUrl()
    });
});

// Pagina de tienda/cotizacion
router.get('/store', (req, res) => {
    res.render('store');
});

// --------------------------------------------------------------------------
// Rutas POST (formularios)
// --------------------------------------------------------------------------

// Procesar formulario de contacto
router.post('/contacto', async (req, res) => {
    const { email, nombre, mensaje } = req.body;
    const turnstileToken = req.body['cf-turnstile-response'];

    // Objeto para almacenar errores
    const errors = [];

    // 1. Verificar Turnstile (anti-spam)
    const turnstileResult = await verifyTurnstile(
        turnstileToken,
        req.ip || req.connection.remoteAddress
    );

    if (!turnstileResult.success) {
        errors.push(turnstileResult.error);
    }

    // 2. Validar correo electronico
    const emailResult = await validateEmailAddress(email);

    if (!emailResult.valid) {
        errors.push(emailResult.reason);
    }

    // Si hay errores, mostrar la pagina con los errores
    if (errors.length > 0) {
        return res.status(400).render('index', {
            error: errors.join('. '),
            formData: { email, nombre, mensaje },
            turnstileSiteKey: turnstileConfig.siteKey,
            whatsappUrl: getWhatsappUrl()
        });
    }

    // 3. Enviar correo de notificacion
    const sendResult = await sendQuotationNotification({
        email,
        nombre: nombre || 'Cliente',
        mensaje: mensaje || ''
    });

    if (!sendResult.success) {
        return res.status(500).render('index', {
            error: sendResult.message,
            formData: { email, nombre, mensaje },
            turnstileSiteKey: turnstileConfig.siteKey,
            whatsappUrl: getWhatsappUrl()
        });
    }

    // 4. Enviar correo de confirmacion al cliente (opcional, no bloquea)
    sendConfirmationEmail(email).catch(err => {
        console.error('Error enviando confirmacion:', err);
    });

    // 5. Mostrar mensaje de exito
    res.render('index', {
        success: 'Gracias por contactarnos. Te responderemos en menos de 24 horas.',
        turnstileSiteKey: turnstileConfig.siteKey,
        whatsappUrl: getWhatsappUrl()
    });
});

export default router;
