<?php
require_once __DIR__ . '/../core/BaseModel.php';

class Customer extends BaseModel
{
    protected string $table = 'customers';
    protected array $fillable = ['name', 'email', 'phone', 'password', 'createdAt'];

    // Al crear una cuenta se hashea la contraseña (nunca en texto plano)
    // y se rechazan correos duplicados.
    public function create(array $data): array
    {
        if (empty($data['name']) || empty($data['email']) || empty($data['password'])) {
            throw new RuntimeException('Completa todos los campos.');
        }
        $data['email'] = strtolower(trim($data['email']));
        if ($this->findByEmail($data['email'])) {
            throw new RuntimeException('Ya existe una cuenta con ese correo.');
        }
        $data['password'] = password_hash($data['password'], PASSWORD_DEFAULT);
        $data['createdAt'] = date('c');

        $created = parent::create($data);
        unset($created['password']); // nunca devolver el hash
        return $created;
    }

    // Nunca exponer el hash de la contraseña en listados o consultas.
    protected function decode(array $row): array
    {
        unset($row['password']);
        return parent::decode($row);
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM `{$this->table}` WHERE `email` = ? LIMIT 1");
        $stmt->execute([strtolower(trim($email))]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    // Verifica credenciales; devuelve el cliente sin la contraseña o null.
    public function verify(string $email, string $password): ?array
    {
        $customer = $this->findByEmail($email);
        if ($customer && password_verify($password, $customer['password'])) {
            unset($customer['password']);
            return $customer;
        }
        return null;
    }
}
