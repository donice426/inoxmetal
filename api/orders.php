<?php
/* Endpoint: pedidos.  GET | POST | PUT?id= | DELETE?id= */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Order.php';

Rest::handle(new Order());
