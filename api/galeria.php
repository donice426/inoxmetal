<?php
/* Endpoint: galería.  GET | POST | PUT?id= | DELETE?id= */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Galeria.php';

Rest::handle(new Galeria());
