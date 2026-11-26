/**
 * @file docsController.js
 * @description Controlador para renderizar la documentación interactiva web de la API.
 * Proporciona una interfaz gráfica moderna, responsive y sin dependencias externas
 * para consultar y probar todos los servicios web desarrollados.
 */

exports.getDocs = (req, res) => {
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Documentación API REST - SENA ADSO</title>
    <style>
        :root {
            --primary: #39a900;
            --primary-dark: #007832;
            --secondary: #00324d;
            --bg: #f8fafc;
            --card-bg: #ffffff;
            --text: #1e293b;
            --text-muted: #64748b;
            --border: #e2e8f0;
            --code-bg: #0f172a;
            --code-text: #38bdf8;
            --get: #0284c7;
            --post: #16a34a;
            --put: #d97706;
            --delete: #dc2626;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
        body { background-color: var(--bg); color: var(--text); line-height: 1.6; }
        header { background: linear-gradient(135deg, var(--secondary), var(--primary-dark)); color: white; padding: 2.5rem 1.5rem; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
        header h1 { font-size: 2.2rem; margin-bottom: 0.5rem; font-weight: 700; }
        header p { font-size: 1.1rem; opacity: 0.9; max-width: 800px; margin: 0 auto; }
        .badges { margin-top: 1rem; display: flex; justify-content: center; gap: 0.5rem; flex-wrap: wrap; }
        .badge { background: rgba(255,255,255,0.2); padding: 0.35rem 0.8rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; }
        main { max-width: 1100px; margin: 2rem auto; padding: 0 1rem; }
        .info-card { background: var(--card-bg); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem; border: 1px solid var(--border); box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .endpoint-card { background: var(--card-bg); border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid var(--border); overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .endpoint-header { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; background: #fff; cursor: pointer; border-bottom: 1px solid var(--border); }
        .method-tag { font-weight: 800; padding: 0.35rem 0.8rem; border-radius: 6px; color: white; font-size: 0.85rem; letter-spacing: 0.5px; display: inline-block; min-width: 80px; text-align: center; }
        .method-get { background-color: var(--get); }
        .method-post { background-color: var(--post); }
        .method-put { background-color: var(--put); }
        .method-delete { background-color: var(--delete); }
        .endpoint-path { font-family: monospace; font-size: 1.1rem; font-weight: 600; margin-left: 1rem; color: var(--text); flex-grow: 1; }
        .endpoint-desc { color: var(--text-muted); font-size: 0.95rem; }
        .endpoint-body { padding: 1.5rem; background: #fafbfc; }
        .section-title { font-size: 0.9rem; text-transform: uppercase; font-weight: 700; color: var(--text-muted); margin-bottom: 0.5rem; letter-spacing: 0.5px; }
        pre { background: var(--code-bg); color: var(--code-text); padding: 1rem; border-radius: 8px; overflow-x: auto; font-size: 0.9rem; margin-bottom: 1rem; font-family: Consolas, Monaco, monospace; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; font-size: 0.95rem; }
        th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid var(--border); }
        th { background: #f1f5f9; font-weight: 600; color: var(--text-muted); }
        .status-pill { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 700; font-size: 0.8rem; }
        .status-200 { background: #dcfce7; color: #15803d; }
        .status-201 { background: #dcfce7; color: #15803d; }
        .status-400 { background: #fef3c7; color: #b45309; }
        .status-401 { background: #fee2e2; color: #b91c1c; }
        .status-404 { background: #f1f5f9; color: #475569; }
        .status-409 { background: #ffedd5; color: #c2410c; }
        footer { text-align: center; padding: 2rem 1rem; color: var(--text-muted); font-size: 0.9rem; border-top: 1px solid var(--border); margin-top: 3rem; }
    </style>
</head>
<body>
    <header>
        <h1>API REST - Proyecto Formativo SENA</h1>
        <p>Documentación técnica de servicios web desarrollada para la actividad de aprendizaje <strong>GA7-220501096-AA5</strong></p>
        <div class="badges">
            <span class="badge">Node.js</span>
            <span class="badge">Express.js</span>
            <span class="badge">Bcryptjs (Sal & Hash)</span>
            <span class="badge">Arquitectura REST</span>
            <span class="badge">ADSO</span>
        </div>
    </header>

    <main>
        <div class="info-card">
            <h3>Información General del Servicio</h3>
            <p style="margin-top: 0.5rem; color: var(--text-muted);">
                Esta API proporciona servicios web estandarizados para el registro seguro de usuarios, autenticación mediante inicio de sesión (Login), consulta y operaciones de actualización y borrado (CRUD).
            </p>
            <p style="margin-top: 0.5rem;"><strong>URL Base:</strong> <code>http://localhost:3000/api</code></p>
            <p style="margin-top: 0.25rem;"><strong>Colección Postman:</strong> <code>postman/SENA_API_Coleccion.postman_collection.json</code></p>
        </div>

        <!-- 1. GET /api -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-get">GET</span>
                <span class="endpoint-path">/api/</span>
                <span class="endpoint-desc">Estado y salud de la API</span>
            </div>
            <div class="endpoint-body">
                <p>Verifica que el servicio web se encuentre en ejecución y lista los endpoints activos.</p>
                <div class="section-title" style="margin-top: 1rem;">Respuesta (200 OK)</div>
                <pre>{
  "nombre": "API de Gestión y Autenticación de Usuarios - SENA",
  "version": "1.1.0",
  "estado": "En línea",
  "endpoints": { ... }
}</pre>
            </div>
        </div>

        <!-- 2. POST /api/register -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-post">POST</span>
                <span class="endpoint-path">/api/register</span>
                <span class="endpoint-desc">Registro de nuevo usuario</span>
            </div>
            <div class="endpoint-body">
                <p>Crea un usuario cifrando la contraseña con bcryptjs (10 rondas de salt). Valida no duplicidad y longitud mínima.</p>
                <div class="section-title" style="margin-top: 1rem;">Cuerpo de la Petición (JSON Body)</div>
                <pre>{
  "usuario": "aprendiz_sena",
  "contrasena": "ClaveSegura123*",
  "nombre": "Isaac David",
  "correo": "aprendiz@sena.edu.co",
  "rol": "Desarrollador"
}</pre>
                <div class="section-title">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-201">201 Created</span></td><td>Registro exitoso</td><td><code>{"status":"success","mensaje":"Usuario registrado exitosamente.","datos":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-400">400 Bad Request</span></td><td>Faltan campos o clave &lt; 4 caracteres</td><td><code>{"status":"error","mensaje":"Debe ingresar un usuario y una contraseña..."}</code></td></tr>
                    <tr><td><span class="status-pill status-409">409 Conflict</span></td><td>Nombre de usuario ya existente</td><td><code>{"status":"error","mensaje":"El usuario ya se encuentra registrado."}</code></td></tr>
                </table>
            </div>
        </div>

        <!-- 3. POST /api/login -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-post">POST</span>
                <span class="endpoint-path">/api/login</span>
                <span class="endpoint-desc">Inicio de sesión (Login)</span>
            </div>
            <div class="endpoint-body">
                <p>Valida credenciales contra la base de datos comparando el hash de la contraseña. Cumple estrictamente con el mensaje de respuesta requerido por la guía formativa.</p>
                <div class="section-title" style="margin-top: 1rem;">Cuerpo de la Petición (JSON Body)</div>
                <pre>{
  "usuario": "aprendiz_sena",
  "contrasena": "ClaveSegura123*"
}</pre>
                <div class="section-title">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Mensaje Retornado</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Credenciales correctas</td><td><strong><code>"autenticación satisfactoria"</code></strong></td></tr>
                    <tr><td><span class="status-pill status-401">401 Unauthorized</span></td><td>Clave errónea o usuario inexistente</td><td><strong><code>"error en la autenticación"</code></strong></td></tr>
                    <tr><td><span class="status-pill status-400">400 Bad Request</span></td><td>Faltan campos obligatorios</td><td><strong><code>"error en la autenticación"</code></strong> (con detalle)</td></tr>
                </table>
            </div>
        </div>

        <!-- 4. GET /api/users -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-get">GET</span>
                <span class="endpoint-path">/api/users</span>
                <span class="endpoint-desc">Listar todos los usuarios</span>
            </div>
            <div class="endpoint-body">
                <p>Retorna el arreglo de todos los usuarios registrados. Protege la información sensible excluyendo hashes de contraseñas.</p>
                <div class="section-title" style="margin-top: 1rem;">Respuesta (200 OK)</div>
                <pre>{
  "status": "success",
  "total": 2,
  "datos": [
    { "id": 1795199646128, "usuario": "Aprendiz1", "fechaCreacion": "2026-11-20T18:34:06.128Z" }
  ]
}</pre>
            </div>
        </div>

        <!-- 5. GET /api/users/:id -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-get">GET</span>
                <span class="endpoint-path">/api/users/:id</span>
                <span class="endpoint-desc">Consultar usuario por ID o Username</span>
            </div>
            <div class="endpoint-body">
                <p>Busca un usuario específico mediante su ID numérico o su nombre de usuario.</p>
                <div class="section-title" style="margin-top: 1rem;">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Usuario encontrado</td><td><code>{"status":"success","datos":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-404">404 Not Found</span></td><td>Usuario no existe</td><td><code>{"status":"error","mensaje":"El usuario no fue encontrado."}</code></td></tr>
                </table>
            </div>
        </div>

        <!-- 6. PUT /api/users/:id -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-put">PUT</span>
                <span class="endpoint-path">/api/users/:id</span>
                <span class="endpoint-desc">Actualizar datos y contraseña</span>
            </div>
            <div class="endpoint-body">
                <p>Actualiza la información del usuario. Si se incluye contraseña, se genera un nuevo hash bcrypt. Si se modifica el usuario, valida que no esté en uso.</p>
                <div class="section-title" style="margin-top: 1rem;">Cuerpo de la Petición (JSON Body)</div>
                <pre>{
  "usuario": "nuevo_usuario",
  "contrasena": "NuevaClaveSuperSegura456!",
  "nombre": "Isaac David C.",
  "rol": "Líder Técnico"
}</pre>
                <div class="section-title">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Actualización exitosa</td><td><code>{"status":"success","mensaje":"Usuario actualizado exitosamente.","datos":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-400">400 Bad Request</span></td><td>Sin campos a actualizar o contraseña &lt; 4</td><td><code>{"status":"error","mensaje":"Debe proporcionar al menos un campo..."}</code></td></tr>
                    <tr><td><span class="status-pill status-404">404 Not Found</span></td><td>Usuario no encontrado</td><td><code>{"status":"error","mensaje":"El usuario no fue encontrado..."}</code></td></tr>
                    <tr><td><span class="status-pill status-409">409 Conflict</span></td><td>Nombre de usuario ya en uso</td><td><code>{"status":"error","mensaje":"El nombre de usuario ya se encuentra en uso."}</code></td></tr>
                </table>
            </div>
        </div>

        <!-- 7. DELETE /api/users/:id -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-delete">DELETE</span>
                <span class="endpoint-path">/api/users/:id</span>
                <span class="endpoint-desc">Eliminar / Borrar usuario</span>
            </div>
            <div class="endpoint-body">
                <p>Elimina permanentemente al usuario del almacenamiento persistente.</p>
                <div class="section-title" style="margin-top: 1rem;">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Eliminación exitosa</td><td><code>{"status":"success","mensaje":"Usuario eliminado exitosamente.","datosEliminados":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-404">404 Not Found</span></td><td>Usuario no encontrado</td><td><code>{"status":"error","mensaje":"El usuario no fue encontrado para ser eliminado."}</code></td></tr>
                </table>
            </div>
        </div>

        <div style="margin: 2.5rem 0 1rem; border-top: 2px dashed var(--border); padding-top: 1.5rem;">
            <h2 style="color: var(--secondary);">Módulo del Proyecto Formativo: Productos e Inventario</h2>
            <p style="color: var(--text-muted);">Servicios web REST para la gestión del catálogo de productos, control de stock y precios.</p>
        </div>

        <!-- 8. GET /api/products -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-get">GET</span>
                <span class="endpoint-path">/api/products</span>
                <span class="endpoint-desc">Listar productos e inventario</span>
            </div>
            <div class="endpoint-body">
                <p>Retorna todos los productos. Admite filtros por query params: <code>?categoria=Alimentos&estado=activo&q=tamal</code>.</p>
                <div class="section-title" style="margin-top: 1rem;">Respuesta (200 OK)</div>
                <pre>{
  "status": "success",
  "total": 3,
  "datos": [
    {
      "id": 1,
      "codigo": "PRD-001",
      "nombre": "Tamal Tradicional Tolimense",
      "precio": 9500,
      "stock": 45,
      "categoria": "Alimentos",
      "estado": "activo"
    }
  ]
}</pre>
            </div>
        </div>

        <!-- 9. GET /api/products/:id -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-get">GET</span>
                <span class="endpoint-path">/api/products/:id</span>
                <span class="endpoint-desc">Consultar producto por ID o código</span>
            </div>
            <div class="endpoint-body">
                <p>Recupera la ficha de un producto por su ID numérico o código SKU (ej: <code>PRD-001</code>).</p>
                <div class="section-title" style="margin-top: 1rem;">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Producto encontrado</td><td><code>{"status":"success","datos":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-404">404 Not Found</span></td><td>Producto no existe</td><td><code>{"status":"error","mensaje":"El producto no fue encontrado."}</code></td></tr>
                </table>
            </div>
        </div>

        <!-- 10. POST /api/products -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-post">POST</span>
                <span class="endpoint-path">/api/products</span>
                <span class="endpoint-desc">Crear nuevo producto</span>
            </div>
            <div class="endpoint-body">
                <p>Registra un nuevo producto en el catálogo verificando unicidad de código y valores positivos de precio y stock.</p>
                <div class="section-title" style="margin-top: 1rem;">Cuerpo de la Petición (JSON Body)</div>
                <pre>{
  "codigo": "PRD-004",
  "nombre": "Avena Cremosa Casera",
  "descripcion": "Bebida tradicional fría de avena con canela",
  "precio": 4000,
  "stock": 50,
  "categoria": "Bebidas",
  "estado": "activo"
}</pre>
                <div class="section-title">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-201">201 Created</span></td><td>Producto creado</td><td><code>{"status":"success","mensaje":"Producto creado exitosamente.","datos":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-400">400 Bad Request</span></td><td>Falta nombre o precio/stock inválido</td><td><code>{"status":"error","mensaje":"El nombre del producto es obligatorio."}</code></td></tr>
                    <tr><td><span class="status-pill status-409">409 Conflict</span></td><td>Código de producto ya existe</td><td><code>{"status":"error","mensaje":"El código de producto ya se encuentra registrado."}</code></td></tr>
                </table>
            </div>
        </div>

        <!-- 11. PUT /api/products/:id -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-put">PUT</span>
                <span class="endpoint-path">/api/products/:id</span>
                <span class="endpoint-desc">Actualizar producto o inventario</span>
            </div>
            <div class="endpoint-body">
                <p>Modifica datos de un producto (nombre, descripción, precio, categoría, estado o actualiza el stock).</p>
                <div class="section-title" style="margin-top: 1rem;">Cuerpo de la Petición (JSON Body)</div>
                <pre>{
  "precio": 4500,
  "stock": 65
}</pre>
                <div class="section-title">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Actualización exitosa</td><td><code>{"status":"success","mensaje":"Producto actualizado exitosamente.","datos":{...}}</code></td></tr>
                    <tr><td><span class="status-pill status-404">404 Not Found</span></td><td>Producto no encontrado</td><td><code>{"status":"error","mensaje":"El producto no fue encontrado para actualizar."}</code></td></tr>
                </table>
            </div>
        </div>

        <!-- 12. DELETE /api/products/:id -->
        <div class="endpoint-card">
            <div class="endpoint-header">
                <span class="method-tag method-delete">DELETE</span>
                <span class="endpoint-path">/api/products/:id</span>
                <span class="endpoint-desc">Eliminar producto del catálogo</span>
            </div>
            <div class="endpoint-body">
                <p>Remueve un producto permanentemente del inventario por su ID o código.</p>
                <div class="section-title" style="margin-top: 1rem;">Respuestas HTTP</div>
                <table>
                    <tr><th>Código</th><th>Condición</th><th>Respuesta</th></tr>
                    <tr><td><span class="status-pill status-200">200 OK</span></td><td>Eliminación exitosa</td><td><code>{"status":"success","mensaje":"Producto eliminado exitosamente del catálogo."}</code></td></tr>
                    <tr><td><span class="status-pill status-404">404 Not Found</span></td><td>Producto no encontrado</td><td><code>{"status":"error","mensaje":"El producto no fue encontrado para ser eliminado."}</code></td></tr>
                </table>
            </div>
        </div>

    </main>

    <footer>
        <p>Servicio Nacional de Aprendizaje (SENA) - Análisis y Desarrollo de Software (ADSO)</p>
        <p>Evidencia GA7-220501096-AA5 - Autor: Isaac David Corredor</p>
    </footer>
</body>
</html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(html);
};
