// Servidor Express para Industriales Diaz
// Configuracion principal de la aplicacion

import express from 'express';
import { dirname, join, normalize } from 'path';
import { fileURLToPath } from 'url';
import morgan from 'morgan';
import indexRoutes from './routes/index.js';

// Obtener ruta absoluta del directorio actual (necesario en ES Modules)
const __dirname = dirname(fileURLToPath(import.meta.url));

// Crear instancia de la aplicacion Express
const app = express();

// Puerto del servidor (usar variable de entorno o valor por defecto)
const PORT = process.env.PORT || 3000;

// --------------------------------------------------------------------------
// Middlewares
// --------------------------------------------------------------------------

// Registro de solicitudes HTTP en consola (solo en desarrollo)
app.use(morgan('dev'));

// Middleware de seguridad para prevenir Path Traversal en archivos estaticos
app.use((req, res, next) => {
    // Normalizar la ruta solicitada para detectar intentos de navegacion maliciosa
    const normalizedPath = normalize(req.path);
    
    // Bloquear rutas que intenten salir del directorio publico
    if (normalizedPath.includes('..')) {
        return res.status(403).send('Acceso denegado');
    }
    
    next();
});

// Servir archivos estaticos desde la carpeta 'public'
// Esto incluye CSS, imagenes y otros recursos
app.use(express.static(join(__dirname, 'public')));

// Parser para datos de formularios
app.use(express.urlencoded({ extended: false }));

// --------------------------------------------------------------------------
// Configuracion del motor de plantillas
// --------------------------------------------------------------------------

// Usar EJS como motor de plantillas
app.set('view engine', 'ejs');

// Directorio donde se encuentran las vistas
app.set('views', join(__dirname, 'views'));

// --------------------------------------------------------------------------
// Rutas
// --------------------------------------------------------------------------

// Rutas principales de la aplicacion
app.use(indexRoutes);

// --------------------------------------------------------------------------
// Manejo de errores
// --------------------------------------------------------------------------

// Ruta no encontrada (404)
app.use((req, res) => {
    res.status(404).render('index', { 
        error: 'Pagina no encontrada' 
    });
});

// --------------------------------------------------------------------------
// Iniciar servidor
// --------------------------------------------------------------------------

app.listen(PORT, () => {
    console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
});
