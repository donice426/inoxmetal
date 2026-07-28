<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Product extends BaseModel
{
    protected string $table = 'products';
    protected array $fillable = ['name', 'categoryId', 'price', 'image', 'badge', 'description'];

    // Filtro opcional por categoría: GET /products.php?categoryId=apicola
    public function all(): array
    {
        $categoryId = $_GET['categoryId'] ?? null;
        if ($categoryId !== null) {
            $stmt = $this->db->prepare("SELECT * FROM `{$this->table}` WHERE `categoryId` = ?");
            $stmt->execute([$categoryId]);
            return $stmt->fetchAll();
        }
        return parent::all();
    }
}
