<?php
/* Endpoint: productos.  GET | POST | PUT?id= | DELETE?id=
   GET admite ?categoryId= para filtrar por categoría. */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Product.php';

Rest::handle(new Product());
