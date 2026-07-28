<?php
/* Cabeceras CORS + manejo de preflight (OPTIONS).
   Se incluye al inicio de cada endpoint (vía core/bootstrap.php). */

$config = require __DIR__ . '/config.php';
$allowed = $config['cors']['allowed_origins'] ?? ['*'];
$origin  = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array('*', $allowed, true)) {
    header('Access-Control-Allow-Origin: *');
} elseif ($origin && in_array($origin, $allowed, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Responder de inmediato a las peticiones de comprobación (preflight).
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}
