<?php
/* =========================================
   INOX METAL INGENIERÍA - CONFIGURACIÓN DEL BACKEND (PLANTILLA)
   Copia este archivo como  config.php  y completa con los datos
   reales de tu base de datos de Hostinger.
   (config.php NO debe subirse a repositorios públicos.)
   ========================================= */

return [
    // Conexión a MySQL (panel de Hostinger → Bases de datos MySQL).
    'db' => [
        'host'    => 'localhost',
        'name'    => 'NOMBRE_DE_LA_BASE_DE_DATOS',
        'user'    => 'USUARIO_MYSQL',
        'pass'    => 'CONTRASEÑA_MYSQL',
        'charset' => 'utf8mb4',
    ],

    // Orígenes permitidos para llamadas desde el navegador (CORS).
    // En producción, reemplaza '*' por tu dominio: ['https://inoxmetal.cl'].
    'cors' => [
        'allowed_origins' => ['*'],
    ],

    // Acceso al panel de administración (validación del lado del servidor).
    'admin' => [
        'authorized_emails' => ['inoxmetalingenieria@gmail.com'],
        // Hash de la contraseña del panel. Genera uno con:
        //   php -r "echo password_hash('TU_CLAVE', PASSWORD_DEFAULT);"
        'password_hash' => '', // ← pega aquí el hash generado
    ],
];
