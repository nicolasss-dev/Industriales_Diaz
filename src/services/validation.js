// Servicio de validacion de datos
// Incluye validacion de emails y verificacion de Turnstile

import { validate as validateEmail } from 'deep-email-validator';
import { turnstileConfig } from '../config.js';

/**
 * Valida un correo electronico
 * Verifica sintaxis, dominio MX y si es correo desechable
 * @param {string} email - Correo a validar
 * @returns {Promise<{valid: boolean, reason: string|null}>}
 */
export async function validateEmailAddress(email) {
    // Validacion basica de formato
    if (!email || typeof email !== 'string') {
        return {
            valid: false,
            reason: 'El correo electronico es requerido'
        };
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Validacion de formato basico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
        return {
            valid: false,
            reason: 'El formato del correo no es valido'
        };
    }

    try {
        // Validacion profunda con deep-email-validator
        const result = await validateEmail({
            email: trimmedEmail,
            validateRegex: true,
            validateMx: true,
            validateTypo: true,
            validateDisposable: true,
            validateSMTP: false // No validar SMTP (puede ser lento y fallar)
        });

        if (!result.valid) {
            // Mapear razones a mensajes en espanol
            const reasonMap = {
                'regex': 'El formato del correo no es valido',
                'mx': 'El dominio del correo no existe o no recibe emails',
                'disposable': 'No se permiten correos temporales o desechables',
                'typo': `Posible error de tipeo. ¿Quisiste decir ${result.validators.typo?.suggestedEmail}?`
            };

            const reason = result.reason;
            return {
                valid: false,
                reason: reasonMap[reason] || 'El correo electronico no es valido',
                suggestion: result.validators?.typo?.suggestedEmail || null
            };
        }

        return {
            valid: true,
            reason: null
        };

    } catch (error) {
        console.error('Error en validacion de email:', error.message);

        // Si falla la validacion profunda, permitir el email
        // (mejor falso positivo que rechazar emails validos)
        return {
            valid: true,
            reason: null
        };
    }
}

/**
 * Verifica el token de Cloudflare Turnstile
 * @param {string} token - Token enviado desde el frontend
 * @param {string} remoteIp - IP del cliente
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export async function verifyTurnstile(token, remoteIp = '') {
    // Si no hay token, rechazar
    if (!token) {
        return {
            success: false,
            error: 'Debes completar la verificacion de seguridad'
        };
    }

    // Si estamos usando las keys de prueba, siempre aprobar
    if (turnstileConfig.secretKey.startsWith('1x')) {
        console.log('Turnstile: Modo de prueba - siempre aprobado');
        return {
            success: true,
            error: null
        };
    }

    try {
        // Verificar token con API de Cloudflare
        const response = await fetch(
            'https://challenges.cloudflare.com/turnstile/v0/siteverify',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    secret: turnstileConfig.secretKey,
                    response: token,
                    remoteip: remoteIp
                })
            }
        );

        const data = await response.json();

        if (!data.success) {
            console.log('Turnstile: Verificacion fallida', data['error-codes']);
            return {
                success: false,
                error: 'La verificacion de seguridad fallo. Intenta nuevamente.'
            };
        }

        return {
            success: true,
            error: null
        };

    } catch (error) {
        console.error('Error verificando Turnstile:', error.message);

        // En caso de error de red, permitir (para no bloquear usuarios)
        return {
            success: true,
            error: null
        };
    }
}
