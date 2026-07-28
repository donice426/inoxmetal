<?php
/* Punto de entrada informativo de la API.
   Útil para comprobar rápidamente que PHP funciona y qué endpoints existen. */
require_once __DIR__ . '/core/bootstrap.php';

Response::json([
    'service'   => 'InoxMetal Ingeniería API',
    'status'    => 'ok',
    'endpoints' => [
        'GET/POST/PUT/DELETE products.php',
        'GET/POST/PUT/DELETE categories.php',
        'GET/POST/PUT/DELETE orders.php',
        'GET/POST/PUT/DELETE soluciones.php',
        'GET/POST/PUT/DELETE proyectos.php',
        'GET/POST/PUT/DELETE galeria.php',
        'GET/POST/DELETE contacto.php',
        'GET/POST/PUT/DELETE customers.php',
        'POST auth.php',
    ],
]);
