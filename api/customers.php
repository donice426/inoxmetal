<?php
/* Endpoint: clientes.
   GET            → listar (uso administrativo; nunca devuelve contraseñas)
   POST           → registrar (hashea la contraseña, rechaza correos repetidos)
   PUT?id= / DELETE?id= → actualizar / eliminar
   El inicio de sesión de clientes se hace en auth.php. */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/Customer.php';

Rest::handle(new Customer());
