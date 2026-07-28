<?php
/* Endpoint: mensajes de contacto.  GET (admin) | POST (enviar) | DELETE?id=
   TODO opcional: enviar además un correo con mail()/PHPMailer al recibir. */
require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/models/ContactMessage.php';

Rest::handle(new ContactMessage());
