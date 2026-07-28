<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Galeria extends BaseModel
{
    protected string $table = 'galeria';
    protected array $fillable = ['image', 'caption'];
}
