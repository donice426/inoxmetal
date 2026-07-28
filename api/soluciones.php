<?php
/* Endpoint: soluciones de ingeniería.  GET | POST | PUT?id= | DELETE?id= */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Solucion.php';

Rest::handle(new Solucion());
