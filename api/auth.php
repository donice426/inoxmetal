<?php
/* =========================================
   Endpoint: autenticación (inicio de sesión).
   POST con cuerpo JSON:
     { "scope": "admin",    "email": "...", "password": "..." }
     { "scope": "customer", "email": "...", "password": "..." }

   Devuelve los datos de sesión (y un token) cuando las credenciales son
   válidas. La verificación se hace SIEMPRE en el servidor:
     • admin    → correo autorizado + password_verify contra el hash de config
     • customer → password_verify contra el hash guardado en MySQL

   Nota: el frontend actual (modo 'local') aún no consume este endpoint;
   queda listo para cuando Inox.config.dataSource pase a 'api'. En ese
   momento, se recomienda emitir el token como cookie httpOnly y validarlo
   en cada endpoint protegido.
   ========================================= */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Customer.php';

if (Request::method() !== 'POST') {
    Response::error('Método no permitido', 405);
}

$body = Request::body();
$scope = $body['scope'] ?? 'customer';
$email = trim($body['email'] ?? '');
$password = (string) ($body['password'] ?? '');

if ($email === '' || $password === '') {
    Response::error('Correo y contraseña son obligatorios.', 422);
}

try {
    if ($scope === 'admin') {
        $config = require __DIR__ . '/config/config.php';
        $authorized = array_map('strtolower', $config['admin']['authorized_emails'] ?? []);
        $hash = $config['admin']['password_hash'] ?? '';

        $ok = in_array(strtolower($email), $authorized, true)
            && $hash !== ''
            && password_verify($password, $hash);

        if (!$ok) {
            Response::error('Credenciales de administrador inválidas.', 401);
        }

        Response::json([
            'email' => strtolower($email),
            'role'  => 'admin',
            'token' => bin2hex(random_bytes(24)),
        ]);
    }

    // scope === 'customer'
    $customer = (new Customer())->verify($email, $password);
    if (!$customer) {
        Response::error('Correo o contraseña incorrectos.', 401);
    }

    Response::json([
        'customer' => $customer,
        'token'    => bin2hex(random_bytes(24)),
    ]);
} catch (Throwable $e) {
    Response::error('Error del servidor: ' . $e->getMessage(), 500);
}
