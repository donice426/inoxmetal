<?php
/* Endpoint: proyectos.  GET | POST | PUT?id= | DELETE?id= */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Proyecto.php';

Rest::handle(new Proyecto());
