<?php
/* =========================================
   Respuestas JSON con envoltura uniforme:
     éxito → { "ok": true,  "data": ... }
     error → { "ok": false, "error": "mensaje" }
   El cliente HTTP del frontend (js/core/http.js) espera este formato.
   ========================================= */

class Response
{
    public static function json($data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function error(string $message, int $status = 400): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'error' => $message], JSON_UNESCAPED_UNICODE);
        exit;
    }
}
