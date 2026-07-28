<?php
/* Endpoint: categorías.  GET | POST | PUT?id= | DELETE?id= */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Category.php';

Rest::handle(new Category());
