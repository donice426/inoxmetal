# API — InoxMetal Ingeniería (PHP + MySQL)

Backend del sitio, pensado para Hostinger. Hoy el sitio funciona en modo
`local` (localStorage) y **no** llama a esta API todavía: está lista para
activarse cuando conectes la base de datos.

## Estructura

```
api/
├── index.php            Comprobación rápida / lista de endpoints
├── products.php         Endpoints REST (uno por recurso). Cada uno es
├── categories.php       una línea: Rest::handle(new Modelo()).
├── orders.php
├── soluciones.php
├── proyectos.php
├── galeria.php
├── contacto.php
├── customers.php
├── auth.php             Inicio de sesión (admin y cliente)
├── config/
│   ├── config.php       Credenciales MySQL + CORS (COMPLETAR)
│   ├── config.example.php
│   └── cors.php
├── core/
│   ├── bootstrap.php    Carga común (CORS + clases)
│   ├── Database.php     Conexión PDO (singleton)
│   ├── Request.php      Lectura de método / query / cuerpo JSON
│   ├── Response.php     Respuestas JSON { ok, data } / { ok, error }
│   ├── BaseModel.php    CRUD genérico con consultas preparadas
│   └── Rest.php         Traduce el método HTTP a operación del modelo
├── models/              Una clase por tabla (tabla + campos + JSON)
└── database/
    └── schema.sql       Crea las tablas e inserta las categorías
```

## Contrato REST

Igual que el adaptador `api` del frontend (`js/data/datasource.js`):

| Método | Ruta                     | Acción            |
|--------|--------------------------|-------------------|
| GET    | `recurso.php`            | listar todos      |
| GET    | `recurso.php?id=X`       | obtener uno       |
| POST   | `recurso.php`            | crear             |
| PUT    | `recurso.php?id=X`       | actualizar        |
| DELETE | `recurso.php?id=X`       | eliminar          |

Respuesta: `{ "ok": true, "data": ... }` o `{ "ok": false, "error": "..." }`.

## Pasos para conectar la base de datos (Hostinger)

1. **Crear la base de datos MySQL** en el panel de Hostinger y anotar
   host, nombre, usuario y contraseña.
2. **Importar** `api/database/schema.sql` desde phpMyAdmin.
3. **Completar** `api/config/config.php` con las credenciales reales y,
   para el panel, generar el hash de la contraseña:
   ```
   php -r "echo password_hash('TU_CLAVE', PASSWORD_DEFAULT);"
   ```
   y pegarlo en `admin.password_hash`.
4. **Activar el modo API en el frontend**: en `js/config.js` cambiar
   `dataSource: 'local'` → `dataSource: 'api'`.
5. Listo. No hay que reescribir el frontend: las páginas ya consumen los
   datos de forma asíncrona a través de `Inox.store`.

## Seguridad ya aplicada

- Consultas **preparadas** (PDO) en todo el CRUD → sin inyección SQL.
- Contraseñas **hasheadas** (`password_hash` / `password_verify`).
- **CORS** configurable y manejo de preflight.
- `config/` bloqueado por `.htaccess`; `.sql` no accesible por navegador.

## Pendiente al activar el modo API (recomendado)

- Emitir el token de sesión como cookie **httpOnly** y validarlo en los
  endpoints que modifican datos (proteger el panel).
- Restringir `cors.allowed_origins` al dominio real.
- Opcional: enviar correo al recibir un mensaje de contacto.
