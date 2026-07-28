<?php
/* =========================================
   DISPATCHER REST GENÉRICO
   Traduce el método HTTP a una operación del modelo, replicando la
   interfaz que consume el frontend (js/data/datasource.js → adaptador api):
     GET    /recurso.php          → listar
     GET    /recurso.php?id=X     → obtener uno
     POST   /recurso.php          → crear
     PUT    /recurso.php?id=X     → actualizar
     DELETE /recurso.php?id=X     → eliminar
   Así cada endpoint se reduce a una línea: Rest::handle(new Modelo()).
   ========================================= */

class Rest
{
    public static function handle(BaseModel $model): void
    {
        $method = Request::method();
        $id = Request::query('id');

        try {
            switch ($method) {
                case 'GET':
                    Response::json($id !== null ? $model->find($id) : $model->all());
                    break;

                case 'POST':
                    Response::json($model->create(Request::body()), 201);
                    break;

                case 'PUT':
                    if ($id === null) {
                        Response::error('Falta el parámetro id', 400);
                    }
                    Response::json($model->update($id, Request::body()));
                    break;

                case 'DELETE':
                    if ($id === null) {
                        Response::error('Falta el parámetro id', 400);
                    }
                    $model->delete($id);
                    Response::json(null);
                    break;

                default:
                    Response::error('Método no permitido', 405);
            }
        } catch (Throwable $e) {
            Response::error('Error del servidor: ' . $e->getMessage(), 500);
        }
    }
}
