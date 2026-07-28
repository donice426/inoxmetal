<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Proyecto extends BaseModel
{
    protected string $table = 'proyectos';
    protected array $fillable = ['title', 'description', 'image'];
}
