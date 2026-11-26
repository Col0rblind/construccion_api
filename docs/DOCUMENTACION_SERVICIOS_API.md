# SERVICIO NACIONAL DE APRENDIZAJE - SENA
## Centro de Formación en Tecnologías de la Información y las Comunicaciones
### Programa: Análisis y Desarrollo de Software (ADSO)

---

# DOCUMENTACIÓN TÉCNICA DE SERVICIOS WEB - API REST
**Actividad de Aprendizaje:** GA7-220501096-AA5  
**Evidencia:** Desarrollar servicios web de acuerdo con los requerimientos del proyecto formativo y documentación de cada servicio.  
**Autor (Aprendiz):** Isaac David Corredor  
**Fecha:** Noviembre de 2026  
**Tecnologías:** Node.js, Express, REST Architecture, Bcryptjs, JSON Storage, Git.  
**Repositorio GitHub:** [https://github.com/Col0rblind/construccion_api](https://github.com/Col0rblind/construccion_api)

---

## 1. INTRODUCCIÓN Y ALCANCE

El presente documento constituye la especificación técnica formal y documentación completa de los servicios web tipo RESTful desarrollados para la API del proyecto formativo. La solución ha sido construida bajo la arquitectura cliente-servidor y el protocolo HTTP, permitiendo el intercambio seguro de información en formato estándar JSON.

### Objetivos:
- Proporcionar servicios robustos de autenticación (Registro e Inicio de sesión seguro con cifrado unidireccional y sal con `bcryptjs`).
- Proveer operaciones completas de gestión de usuarios (CRUD: Crear, Leer, Actualizar y Eliminar).
- Garantizar la integridad de los datos, validación estricta de entradas y respuestas estandarizadas según los códigos de estado HTTP.
- Facilitar el consumo y la integración con clientes web, móviles y herramientas de prueba como Postman y cURL.

---

## 2. ARQUITECTURA Y ESPECIFICACIONES TÉCNICAS

### 2.1 Estructura del Proyecto
```text
Construcción API/
├── src/
│   ├── app.js               # Servidor principal, configuración de middlewares y rutas
│   ├── config/
│   │   └── config.js        # Variables de entorno y rutas de almacenamiento
│   ├── controllers/
│   │   ├── authController.js# Controladores para login, registro y gestión de usuarios
│   │   └── docsController.js# Controlador de documentación interactiva
│   ├── models/
│   │   └── userModel.js     # Modelo de datos, persistencia en JSON y seguridad bcrypt
│   └── routes/
│       └── authRoutes.js    # Definición de rutas y endpoints REST
├── data/
│   └── users.json           # Almacén de persistencia de datos
├── docs/
│   └── DOCUMENTACION_SERVICIOS_API.md # Documento técnico de especificación
├── postman/
│   └── SENA_API_Coleccion.postman_collection.json # Colección de pruebas Postman
├── test-api.js              # Suite de 11 pruebas automatizadas
├── package.json             # Dependencias del proyecto
└── README.md                # Guía de inicio rápido y uso
```

### 2.2 Convenciones y Estándares
- **URL Base:** `http://localhost:3000/api`
- **Formato de intercambio:** `application/json; charset=utf-8`
- **Manejo de CORS:** Habilitado para permitir peticiones desde cualquier origen cliente.
- **Seguridad en Contraseñas:** Algoritmo `bcryptjs` con factor de coste de 10 rondas de salt.

---

## 3. ESPECIFICACIÓN DETALLADA DE CADA SERVICIO

---

### SERVICIO 1: Verificación de Estado de la API (Health Check)

- **Descripción:** Permite a clientes, sistemas de monitoreo y evaluadores verificar la disponibilidad operativa de la API y obtener el mapa de endpoints disponibles.
- **Método HTTP:** `GET`
- **Ruta / Endpoint:** `/api/` o `/`
- **Headers:** No requiere headers obligatorios.
- **Parámetros de URL / Query:** Ninguno.
- **Cuerpo de la Petición (Body):** No aplica.

#### Respuesta Exitosa (200 OK):
```json
{
  "nombre": "API de Gestión y Autenticación de Usuarios - SENA",
  "version": "1.1.0",
  "estado": "En línea",
  "endpoints": {
    "registro": "POST /api/register",
    "login": "POST /api/login",
    "listarUsuarios": "GET /api/users",
    "obtenerUsuario": "GET /api/users/:id",
    "actualizarUsuario": "PUT /api/users/:id",
    "eliminarUsuario": "DELETE /api/users/:id"
  }
}
```

---

### SERVICIO 2: Registro de Usuario (Create User)

- **Descripción:** Registra un nuevo usuario en el sistema. Valida que el nombre de usuario no se encuentre registrado previamente y encripta la contraseña de forma unidireccional utilizando `bcryptjs` antes de persistirla.
- **Método HTTP:** `POST`
- **Ruta / Endpoint:** `/api/register` (alias: `/api/auth/register`)
- **Headers Requeridos:**
  - `Content-Type: application/json`

#### Estructura de la Petición (JSON Body):
| Campo | Tipo | Requerido | Descripción | Regla de Validación |
| :--- | :--- | :--- | :--- | :--- |
| `usuario` | String | Sí | Nombre identificador del usuario | No vacío (admite también `username`) |
| `contrasena`| String | Sí | Contraseña en texto claro | Longitud mínima de 4 caracteres (admite `contraseña` o `password`) |
| `nombre` | String | No | Nombre completo de la persona | Texto opcional |
| `correo` | String | No | Correo electrónico | Texto opcional |
| `rol` | String | No | Rol dentro del sistema (ej: 'Admin', 'Aprendiz') | Texto opcional |

#### Ejemplo de Petición:
```json
{
  "usuario": "aprendiz_sena",
  "contrasena": "ClaveSegura123*",
  "nombre": "Isaac David",
  "correo": "aprendiz@sena.edu.co",
  "rol": "Desarrollador"
}
```

#### Respuesta Exitosa (201 Created):
```json
{
  "status": "success",
  "mensaje": "Usuario registrado exitosamente.",
  "datos": {
    "id": 1795201632420,
    "usuario": "aprendiz_sena",
    "nombre": "Isaac David",
    "correo": "aprendiz@sena.edu.co",
    "rol": "Desarrollador",
    "fechaCreacion": "2026-11-20T19:07:12.420Z"
  }
}
```

#### Respuestas de Error:
- **400 Bad Request (Faltan campos obligatorios o contraseña corta):**
  ```json
  {
    "status": "error",
    "mensaje": "Debe ingresar un usuario y una contraseña para el registro."
  }
  ```
- **409 Conflict (Usuario ya existente):**
  ```json
  {
    "status": "error",
    "mensaje": "El usuario 'aprendiz_sena' ya se encuentra registrado."
  }
  ```

---

### SERVICIO 3: Inicio de Sesión y Autenticación (Login)

- **Descripción:** Valida las credenciales recibidas contra la base de datos. Compara la contraseña en texto claro contra el hash cifrado almacenado mediante `bcrypt.compare`. Cumple con la respuesta exacta solicitada por la guía de aprendizaje.
- **Método HTTP:** `POST`
- **Ruta / Endpoint:** `/api/login` (alias: `/api/auth/login`)
- **Headers Requeridos:**
  - `Content-Type: application/json`

#### Estructura de la Petición (JSON Body):
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `usuario` | String | Sí | Nombre de usuario registrado |
| `contrasena` | String | Sí | Contraseña correspondiente |

#### Ejemplo de Petición:
```json
{
  "usuario": "aprendiz_sena",
  "contrasena": "ClaveSegura123*"
}
```

#### Respuesta Exitosa (200 OK - Autenticación Correcta):
```json
{
  "status": "success",
  "mensaje": "autenticación satisfactoria",
  "usuario": "aprendiz_sena"
}
```

#### Respuestas de Error:
- **401 Unauthorized (Contraseña errónea o usuario no registrado):**
  ```json
  {
    "status": "error",
    "mensaje": "error en la autenticación"
  }
  ```
- **400 Bad Request (Datos incompletos):**
  ```json
  {
    "status": "error",
    "mensaje": "error en la autenticación",
    "detalle": "Se requiere proporcionar usuario y contraseña."
  }
  ```

---

### SERVICIO 4: Listar Todos los Usuarios (Read All)

- **Descripción:** Recupera la colección completa de usuarios registrados de forma segura, excluyendo los hashes de contraseñas para proteger la privacidad.
- **Método HTTP:** `GET`
- **Ruta / Endpoint:** `/api/users` (alias: `/api/usuarios`)
- **Headers:** No requiere headers obligatorios.
- **Parámetros de URL / Query:** Ninguno.

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "total": 2,
  "datos": [
    {
      "id": 1795199646128,
      "usuario": "Aprendiz1",
      "fechaCreacion": "2026-11-20T18:34:06.128Z"
    },
    {
      "id": 1795201632420,
      "usuario": "aprendiz_sena",
      "nombre": "Isaac David",
      "correo": "aprendiz@sena.edu.co",
      "rol": "Desarrollador",
      "fechaCreacion": "2026-11-20T19:07:12.420Z"
    }
  ]
}
```

---

### SERVICIO 5: Consultar Usuario por Identificador (Read One)

- **Descripción:** Permite consultar la información de un usuario específico mediante su ID numérico o su nombre de usuario.
- **Método HTTP:** `GET`
- **Ruta / Endpoint:** `/api/users/:id` (alias: `/api/usuarios/:id`)
- **Parámetros de Ruta (`:id`):** ID del usuario o nombre de usuario.

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "datos": {
    "id": 1795201632420,
    "usuario": "aprendiz_sena",
    "nombre": "Isaac David",
    "correo": "aprendiz@sena.edu.co",
    "rol": "Desarrollador",
    "fechaCreacion": "2026-11-20T19:07:12.420Z"
  }
}
```

#### Respuesta de Error:
- **404 Not Found (Usuario no existe):**
  ```json
  {
    "status": "error",
    "mensaje": "El usuario con identificador '999999' no fue encontrado."
  }
  ```

---

### SERVICIO 6: Actualizar Usuario (Update User)

- **Descripción:** Modifica los datos de un usuario existente. Si se envía una nueva contraseña, el sistema genera automáticamente un nuevo hash seguro con `bcryptjs`. Si se cambia el nombre de usuario, verifica que no colisione con otro usuario existente.
- **Método HTTP:** `PUT`
- **Ruta / Endpoint:** `/api/users/:id` (alias: `/api/usuarios/:id` o `/api/users` con id en el cuerpo)
- **Headers Requeridos:** `Content-Type: application/json`

#### Estructura de la Petición (JSON Body):
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `usuario` | String | No | Nuevo nombre de usuario |
| `contrasena` | String | No | Nueva clave (será hasheada automáticamente) |
| `nombre` | String | No | Nombre completo a actualizar |
| `correo` | String | No | Correo electrónico a actualizar |
| `rol` | String | No | Nuevo rol asignado |

#### Ejemplo de Petición:
```json
{
  "usuario": "aprendiz_actualizado",
  "contrasena": "NuevaClaveSuperSegura456!",
  "nombre": "Isaac David Corredor",
  "rol": "Líder Técnico"
}
```

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "mensaje": "Usuario actualizado exitosamente.",
  "datos": {
    "id": 1795201632420,
    "usuario": "aprendiz_actualizado",
    "nombre": "Isaac David Corredor",
    "correo": "aprendiz@sena.edu.co",
    "rol": "Líder Técnico",
    "fechaCreacion": "2026-11-20T19:07:12.420Z",
    "fechaActualizacion": "2026-11-24T16:50:00.000Z"
  }
}
```

#### Respuestas de Error:
- **400 Bad Request (No se enviaron campos o clave menor a 4 caracteres):**
  ```json
  {
    "status": "error",
    "mensaje": "Debe proporcionar al menos un campo para actualizar (usuario, contrasena, nombre, correo o rol)."
  }
  ```
- **404 Not Found (Usuario no encontrado):**
  ```json
  {
    "status": "error",
    "mensaje": "El usuario '1795201632420' no fue encontrado para actualizar."
  }
  ```
- **409 Conflict (El nuevo nombre de usuario ya está tomado por otro usuario):**
  ```json
  {
    "status": "error",
    "mensaje": "El nombre de usuario 'admin' ya se encuentra en uso."
  }
  ```

---

### SERVICIO 7: Eliminar Usuario (Delete User)

- **Descripción:** Elimina definitivamente el registro del usuario del almacenamiento persistente `data/users.json`.
- **Método HTTP:** `DELETE`
- **Ruta / Endpoint:** `/api/users/:id` (alias: `/api/usuarios/:id` o `/api/users` con id en el cuerpo)
- **Parámetros de Ruta (`:id`):** ID del usuario o nombre de usuario a borrar.

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "mensaje": "Usuario eliminado exitosamente.",
  "datosEliminados": {
    "id": 1795201632420,
    "usuario": "aprendiz_actualizado",
    "fechaCreacion": "2026-11-20T19:07:12.420Z"
  }
}
```

#### Respuesta de Error:
- **404 Not Found (Usuario no existe):**
  ```json
  {
    "status": "error",
    "mensaje": "El usuario '1795201632420' no fue encontrado para ser eliminado."
  }
  ```

---

## 3.1 MÓDULO DEL PROYECTO FORMATIVO: PRODUCTOS E INVENTARIO

---

### SERVICIO 8: Listar Productos e Inventario (Read Products)

- **Descripción:** Obtiene la lista completa de productos del catálogo de la empresa. Permite aplicar filtros dinámicos mediante parámetros de consulta (query string) para segmentar por categoría, estado o términos de búsqueda.
- **Método HTTP:** `GET`
- **Ruta / Endpoint:** `/api/products` (alias: `/api/productos`)
- **Query Params Opcionales:**
  - `categoria`: Filtra por categoría (ej: `Alimentos`, `Bebidas`).
  - `estado`: Filtra por estado (`activo`, `inactivo`).
  - `q`: Término de búsqueda libre en nombre, descripción o código.

#### Ejemplo de Petición:
```http
GET /api/products?categoria=Alimentos&estado=activo HTTP/1.1
Host: localhost:3000
```

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "total": 2,
  "datos": [
    {
      "id": 1,
      "codigo": "PRD-001",
      "nombre": "Tamal Tradicional Tolimense",
      "descripcion": "Tamal de carne de cerdo y pollo con huevo, arroz y arveja.",
      "precio": 9500,
      "stock": 45,
      "categoria": "Alimentos",
      "estado": "activo",
      "fechaCreacion": "2026-11-20T10:00:00.000Z"
    }
  ]
}
```

---

### SERVICIO 9: Consultar Producto por ID o Código SKU (Read One Product)

- **Descripción:** Permite obtener el detalle técnico completo de un producto utilizando su ID numérico o su código SKU único.
- **Método HTTP:** `GET`
- **Ruta / Endpoint:** `/api/products/:id` (alias: `/api/productos/:id`)
- **Parámetros de Ruta (`:id`):** ID del producto o código SKU (ej: `PRD-001`).

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "datos": {
    "id": 1,
    "codigo": "PRD-001",
    "nombre": "Tamal Tradicional Tolimense",
    "descripcion": "Tamal de carne de cerdo y pollo con huevo, arroz y arveja.",
    "precio": 9500,
    "stock": 45,
    "categoria": "Alimentos",
    "estado": "activo",
    "fechaCreacion": "2026-11-20T10:00:00.000Z"
  }
}
```

#### Respuesta de Error:
- **404 Not Found (Producto no encontrado):**
  ```json
  {
    "status": "error",
    "mensaje": "El producto con identificador 'PRD-999' no fue encontrado."
  }
  ```

---

### SERVICIO 10: Crear Nuevo Producto (Create Product)

- **Descripción:** Añade un nuevo producto al catálogo verificando la unicidad del código SKU, validando que el precio sea mayor o igual a cero y asegurando el formato numérico del stock.
- **Método HTTP:** `POST`
- **Ruta / Endpoint:** `/api/products` (alias: `/api/productos`)
- **Headers Requeridos:** `Content-Type: application/json`

#### Estructura de la Petición (JSON Body):
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `nombre` | String | Sí | Nombre del producto |
| `precio` | Number | Sí | Precio unitario (>= 0) |
| `stock` | Number | No | Cantidad disponible en inventario (>= 0) |
| `codigo` | String | No | Código único SKU (autogenerado si se omite) |
| `descripcion` | String | No | Descripción detallada |
| `categoria` | String | No | Categoría del producto |
| `estado` | String | No | 'activo' o 'inactivo' (por defecto 'activo') |

#### Ejemplo de Petición:
```json
{
  "codigo": "PRD-004",
  "nombre": "Avena Cremosa Casera",
  "descripcion": "Bebida fría artesanal con canela",
  "precio": 4000,
  "stock": 50,
  "categoria": "Bebidas",
  "estado": "activo"
}
```

#### Respuesta Exitosa (201 Created):
```json
{
  "status": "success",
  "mensaje": "Producto creado exitosamente.",
  "datos": {
    "id": 1795539500000,
    "codigo": "PRD-004",
    "nombre": "Avena Cremosa Casera",
    "descripcion": "Bebida fría artesanal con canela",
    "precio": 4000,
    "stock": 50,
    "categoria": "Bebidas",
    "estado": "activo",
    "fechaCreacion": "2026-11-24T17:00:00.000Z"
  }
}
```

#### Respuestas de Error:
- **400 Bad Request (Falta nombre o precio negativo):**
  ```json
  {
    "status": "error",
    "mensaje": "El nombre del producto es obligatorio."
  }
  ```
- **409 Conflict (Código SKU ya existente):**
  ```json
  {
    "status": "error",
    "mensaje": "El código de producto 'PRD-004' ya se encuentra registrado."
  }
  ```

---

### SERVICIO 11: Actualizar Producto e Inventario (Update Product)

- **Descripción:** Modifica los valores comerciales, detalles o existencias de inventario de un producto en el sistema. Valida colisiones de códigos y reglas de integridad.
- **Método HTTP:** `PUT`
- **Ruta / Endpoint:** `/api/products/:id` (alias: `/api/productos/:id`)
- **Headers Requeridos:** `Content-Type: application/json`

#### Ejemplo de Petición:
```json
{
  "precio": 4500,
  "stock": 65,
  "descripcion": "Bebida fría artesanal con canela y clavos de olor"
}
```

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "mensaje": "Producto actualizado exitosamente.",
  "datos": {
    "id": 1795539500000,
    "codigo": "PRD-004",
    "nombre": "Avena Cremosa Casera",
    "descripcion": "Bebida fría artesanal con canela y clavos de olor",
    "precio": 4500,
    "stock": 65,
    "categoria": "Bebidas",
    "estado": "activo",
    "fechaCreacion": "2026-11-24T17:00:00.000Z",
    "fechaActualizacion": "2026-11-24T17:05:00.000Z"
  }
}
```

#### Respuestas de Error:
- **400 Bad Request:** Cuerpo vacío o precio/stock inválido.
- **404 Not Found:** Producto no encontrado.
- **409 Conflict:** El nuevo código SKU asignado ya pertenece a otro producto.

---

### SERVICIO 12: Eliminar Producto del Catálogo (Delete Product)

- **Descripción:** Remueve de forma definitiva el registro del producto del archivo de persistencia `data/products.json`.
- **Método HTTP:** `DELETE`
- **Ruta / Endpoint:** `/api/products/:id` (alias: `/api/productos/:id`)
- **Parámetros de Ruta (`:id`):** ID o código del producto.

#### Respuesta Exitosa (200 OK):
```json
{
  "status": "success",
  "mensaje": "Producto eliminado exitosamente del catálogo.",
  "datosEliminados": {
    "id": 1795539500000,
    "codigo": "PRD-004",
    "nombre": "Avena Cremosa Casera"
  }
}
```

#### Respuesta de Error:
- **404 Not Found:**
  ```json
  {
    "status": "error",
    "mensaje": "El producto 'PRD-999' no fue encontrado para ser eliminado."
  }
  ```

---

## 4. MATRIZ DE CÓDIGOS DE ESTADO HTTP UTILIZADOS

| Código HTTP | Nombre Estándar | Caso de Uso en la API |
| :---: | :--- | :--- |
| **200** | OK | Petición exitosa en GET, PUT, DELETE y Login correcto (`autenticación satisfactoria`). |
| **201** | Created | Registro exitoso de un nuevo usuario en la base de datos. |
| **400** | Bad Request | Datos inválidos, campos faltantes o contraseñas que no cumplen con los requisitos mínimos. |
| **401** | Unauthorized | Credenciales erróneas o usuario inexistente al intentar iniciar sesión (`error en la autenticación`). |
| **404** | Not Found | Ruta inexistente o identificador de usuario no encontrado en la base de datos. |
| **409** | Conflict | Conflicto de unicidad (nombre de usuario ya existente en registro o actualización). |
| **500** | Internal Server Error | Excepción no controlada o fallo interno del servidor. |

---

## 5. SUITE DE PRUEBAS AUTOMATIZADAS

La API cuenta con una suite completa en el archivo `test-api.js` que evalúa 11 casos de prueba automáticos:
1. `[PRUEBA 1]` Registro de nuevo usuario (POST 201).
2. `[PRUEBA 2]` Autenticación con credenciales válidas (POST 200 con `"autenticación satisfactoria"`).
3. `[PRUEBA 3]` Autenticación con contraseña incorrecta (POST 401 con `"error en la autenticación"`).
4. `[PRUEBA 4]` Autenticación con usuario inexistente (POST 401 con `"error en la autenticación"`).
5. `[PRUEBA 5]` Autenticación con cuerpo vacío / incompleto (POST 400).
6. `[PRUEBA 6]` Listado público de usuarios (GET 200).
7. `[PRUEBA 7]` Consulta individual de usuario por ID (GET 200).
8. `[PRUEBA 8]` Actualización de usuario y contraseña (PUT 200).
9. `[PRUEBA 9]` Verificación de login con nueva contraseña (POST 200).
10. `[PRUEBA 10]` Eliminación de usuario (DELETE 200).
11. `[PRUEBA 11]` Comprobación de que el usuario eliminado devuelve 404 Not Found.

### Comando para ejecutar pruebas:
```bash
npm test
```

---

## 6. CONCLUSIONES

1. Se construyó una API REST modular, estructurada bajo el patrón MVC (Modelo, Vista/Ruta, Controlador).
2. Se garantizó la seguridad en el almacenamiento de credenciales aplicando hashing criptográfico unidireccional con algoritmo bcrypt y sal.
3. Se implementaron los servicios de registro, autenticación, consulta, actualización y eliminación de usuarios, satisfaciendo los requerimientos de la actividad de aprendizaje GA7-220501096-AA5.
4. Cada servicio cuenta con especificación detallada de entradas, salidas, tipos de datos y códigos de estado HTTP para su integración en el proyecto formativo.
