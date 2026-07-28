<?php
/* =========================================
   MODELO BASE (CRUD genérico con consultas preparadas)
   Cada entidad (Product, Order, ...) extiende esta clase y solo declara
   su tabla, sus campos rellenables y qué columnas son JSON. Toda la
   protección contra inyección SQL vive aquí (PDO + prepared statements).
   Los identificadores de columna van entre acentos graves (`) para
   permitir nombres reservados como `desc`.
   ========================================= */

abstract class BaseModel
{
    protected PDO $db;
    protected string $table;
    protected string $primaryKey = 'id';
    protected array $fillable = [];     // columnas que el cliente puede escribir
    protected array $jsonFields = [];   // columnas guardadas como JSON

    public function __construct()
    {
        $this->db = Database::connect();
    }

    public function all(): array
    {
        $rows = $this->db->query("SELECT * FROM `{$this->table}`")->fetchAll();
        return array_map([$this, 'decode'], $rows);
    }

    public function find($id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM `{$this->table}` WHERE `{$this->primaryKey}` = ? LIMIT 1");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? $this->decode($row) : null;
    }

    public function create(array $data): array
    {
        $data = $this->filter($data);
        if (!isset($data[$this->primaryKey])) {
            $data[$this->primaryKey] = $this->generateId();
        }
        $data = $this->encode($data);

        $cols = array_keys($data);
        $columns = implode(', ', array_map(fn($c) => "`$c`", $cols));
        $params  = implode(', ', array_map(fn($c) => ":$c", $cols));

        $stmt = $this->db->prepare("INSERT INTO `{$this->table}` ($columns) VALUES ($params)");
        $stmt->execute($data);

        return $this->find($data[$this->primaryKey]);
    }

    public function update($id, array $data): ?array
    {
        $data = $this->encode($this->filter($data));
        unset($data[$this->primaryKey]);
        if (!$data) {
            return $this->find($id);
        }

        $sets = implode(', ', array_map(fn($c) => "`$c` = :$c", array_keys($data)));
        $data['__id'] = $id;

        $stmt = $this->db->prepare("UPDATE `{$this->table}` SET $sets WHERE `{$this->primaryKey}` = :__id");
        $stmt->execute($data);

        return $this->find($id);
    }

    public function delete($id): void
    {
        $stmt = $this->db->prepare("DELETE FROM `{$this->table}` WHERE `{$this->primaryKey}` = ?");
        $stmt->execute([$id]);
    }

    /* ---------- Helpers ---------- */

    protected function generateId(): string
    {
        // Id de texto compatible con el formato usado por el frontend.
        return substr($this->table, 0, 4) . '_' . uniqid();
    }

    // Deja solo las columnas permitidas (fillable + primaryKey).
    protected function filter(array $data): array
    {
        $allowed = array_flip(array_merge($this->fillable, [$this->primaryKey]));
        return array_intersect_key($data, $allowed);
    }

    protected function encode(array $row): array
    {
        foreach ($this->jsonFields as $f) {
            if (array_key_exists($f, $row) && !is_string($row[$f])) {
                $row[$f] = json_encode($row[$f], JSON_UNESCAPED_UNICODE);
            }
        }
        return $row;
    }

    protected function decode(array $row): array
    {
        foreach ($this->jsonFields as $f) {
            if (isset($row[$f]) && is_string($row[$f])) {
                $row[$f] = json_decode($row[$f], true);
            }
        }
        return $row;
    }
}
