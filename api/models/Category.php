<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Category extends BaseModel
{
    protected string $table = 'categories';
    protected array $fillable = ['id', 'name', 'icon', 'desc', 'items'];
    protected array $jsonFields = ['items']; // subcategorías del menú
}
