<?php
require_once __DIR__ . '/../core/BaseModel.php';

class ContactMessage extends BaseModel
{
    protected string $table = 'contact_messages';
    // Coincide con los campos que envía el formulario (partials/contacto/formulario.html).
    protected array $fillable = ['nombre', 'telefono', 'email', 'asunto', 'mensaje', 'date'];
}
