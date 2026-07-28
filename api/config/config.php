<?php
/* =========================================
   INOX METAL INGENIERÍA - CONFIGURACIÓN DEL BACKEND (ACTIVA)
   Este es el archivo que realmente usa la aplicación.
   Por ahora contiene marcadores: complétalo con los datos reales
   de Hostinger cuando conectes la base de datos.
   ========================================= */

return [
    'db' => [
        'host'    => 'localhost',
        'name'    => 'NOMBRE_DE_LA_BASE_DE_DATOS',
        'user'    => 'USUARIO_MYSQL',
        'pass'    => 'CONTRASEÑA_MYSQL',
        'charset' => 'utf8mb4',
    ],

    'cors' => [
        'allowed_origins' => ['*'],
    ],

    'admin' => [
        'authorized_emails' => ['inoxmetalingenieria@gmail.com'],
        'password_hash' => '',
    ],
];
