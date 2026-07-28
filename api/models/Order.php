<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Order extends BaseModel
{
    protected string $table = 'orders';
    protected array $fillable = ['date', 'items', 'total', 'status'];
    protected array $jsonFields = ['items']; // líneas del pedido

    // Pedidos del más reciente al más antiguo (igual que el frontend).
    public function all(): array
    {
        $rows = $this->db->query("SELECT * FROM `{$this->table}` ORDER BY `date` DESC")->fetchAll();
        return array_map([$this, 'decode'], $rows);
    }
}
