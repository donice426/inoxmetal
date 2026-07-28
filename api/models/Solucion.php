<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Solucion extends BaseModel
{
    protected string $table = 'soluciones';
    protected array $fillable = ['icon', 'title', 'description'];
}
