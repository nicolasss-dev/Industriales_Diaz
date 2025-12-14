# Industriales Diaz - Website

Sitio web de Industriales Diaz desarrollado con Node.js, Express y EJS.

## Tecnologias

- **Backend**: Node.js + Express
- **Vistas**: EJS (templates)
- **Estilos**: CSS vanilla con variables
- **Email**: Resend
- **Anti-spam**: Cloudflare Turnstile
- **Validacion**: deep-email-validator

## Instalacion

```bash
# Clonar repositorio
git clone https://github.com/nicolasss-dev/Industriales_Diaz.git
cd Industriales_Diaz

# Instalar dependencias
pnpm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales
```

## Configuracion

Editar el archivo `.env` con las siguientes variables:

| Variable | Descripcion |
|----------|-------------|
| `PORT` | Puerto del servidor (default: 3000) |
| `EMAIL_TO` | Correo destino para notificaciones |
| `RESEND_API_KEY` | API Key de Resend |
| `TURNSTILE_SITE_KEY` | Site Key de Cloudflare Turnstile |
| `TURNSTILE_SECRET_KEY` | Secret Key de Cloudflare Turnstile |
| `WHATSAPP_NUMBER` | Numero de WhatsApp (con codigo de pais) |

## Desarrollo

```bash
pnpm dev
```

## Produccion

```bash
pnpm start
```

## Estructura

```
src/
├── index.js          # Servidor principal
├── config.js         # Configuracion centralizada
├── routes/           # Rutas de la aplicacion
├── services/         # Servicios (email, validacion)
├── views/            # Templates EJS
│   └── partials/     # Componentes reutilizables
└── public/           # Archivos estaticos
    └── css/          # Estilos
```

## Seguridad

- Variables sensibles en `.env` (no versionado)
- Middleware contra Path Traversal
- Validacion de emails en servidor
- Proteccion anti-spam con Turnstile
