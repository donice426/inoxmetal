<?php
/* =========================================
   Arranque común de todos los endpoints:
   CORS + carga de las clases del núcleo.
   ========================================= */

declare(strict_types=1);

require_once __DIR__ . '/../config/cors.php';
require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Response.php';
require_once __DIR__ . '/Request.php';
require_once __DIR__ . '/BaseModel.php';
require_once __DIR__ . '/Rest.php';
