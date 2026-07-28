<?php
/* =========================================
   Lectura de la petición entrante (método, query y cuerpo JSON).
   ========================================= */

class Request
{
    public static function method(): string
    {
        return $_SERVER['REQUEST_METHOD'] ?? 'GET';
    }

    public static function query(string $key, $default = null)
    {
        return $_GET[$key] ?? $default;
    }

    // Cuerpo de la petición como arreglo asociativo (JSON).
    public static function body(): array
    {
        $raw = file_get_contents('php://input');
        if ($raw === '' || $raw === false) {
            return [];
        }
        $data = json_decode($raw, true);
        return is_array($data) ? $data : [];
    }
}
