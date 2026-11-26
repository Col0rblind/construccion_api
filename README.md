# API REST de Autenticación, Usuarios y Productos (SENA)

**Programa de Formación:** Análisis y Desarrollo de Software (ADSO)  
**Actividad de Aprendizaje:** GA7-220501096-AA5 - Construcción API  
**Evidencia:** Desarrollar servicios web de acuerdo con los requerimientos del proyecto formativo y documentación de cada servicio.  
**Autor:** Isaac David Corredor  

---

## 📌 Descripción del Proyecto

Esta API RESTful ha sido desarrollada con **Node.js** y **Express** para soportar las características del software del proyecto formativo, integrando:

1. **Módulo de Autenticación y Seguridad:**
   - Registro de usuarios con hashing criptográfico unidireccional y sal con **bcryptjs** (10 rondas).
   - Inicio de sesión (Login) con validación estricta de credenciales, retornando **`"autenticación satisfactoria"`** en caso de éxito y **`"error en la autenticación"`** en caso de error (con código 401).
   - Gestión integral de usuarios (CRUD: crear, consultar, actualizar contraseña/datos y eliminar).

2. **Módulo de Productos e Inventario (Proyecto Formativo):**
   - Catálogo de productos con código SKU, nombre, descripción, precio, stock, categoría y estado.
   - Búsqueda y filtrado dinámico por categoría (`?categoria=...`), estado (`?estado=...`) y texto libre (`?q=...`).
   - Operaciones CRUD completas para altas, consultas por ID o código, modificaciones de stock/precio y bajas.

3. **Documentación Completa de Cada Servicio:**
   - **Documentación Web Interactiva:** Disponible en `http://localhost:3000/api/docs`.
   - **Documento Técnico Formal:** En [`docs/DOCUMENTACION_SERVICIOS_API.md`](file:///c:/Users/ISAAC/Documents/SENA/GUIA_DE_APRENDIZAJE_7/GA7-220501096-AA5/EV01/Construcción%20API/docs/DOCUMENTACION_SERVICIOS_API.md).
   - **Colección Postman:** Lista para importar en [`postman/SENA_API_Coleccion.postman_collection.json`](file:///c:/Users/ISAAC/Documents/SENA/GUIA_DE_APRENDIZAJE_7/GA7-220501096-AA5/EV01/Construcción%20API/postman/SENA_API_Coleccion.postman_collection.json).
   - **Suite de Pruebas Automatizadas:** 17 pruebas en `test-api.js`.

---

## 📁 Estructura del Proyecto

```text
Construcción API/
├── src/
│   ├── app.js               # Servidor principal y configuración de Express
│   ├── config/
│   │   └── config.js        # Variables de entorno y rutas de persistencia
│   ├── controllers/
│   │   ├── authController.js# Controladores para login, registro y usuarios
│   │   ├── productController.js # Controladores para catálogo e inventario
│   │   └── docsController.js# Controlador de documentación web interactiva
│   ├── models/
│   │   ├── userModel.js     # Modelo de datos de usuarios y bcrypt
│   │   └── productModel.js  # Modelo de datos de productos e inventario
│   └── routes/
│       ├── authRoutes.js    # Rutas de autenticación y usuarios
│       └── productRoutes.js # Rutas de productos e inventario
├── data/
│   ├── users.json           # Almacenamiento persistente de usuarios
│   └── products.json        # Almacenamiento persistente de productos
├── docs/
│   └── DOCUMENTACION_SERVICIOS_API.md # Documento técnico formal de entrega
├── postman/
│   └── SENA_API_Coleccion.postman_collection.json # Colección de pruebas Postman
├── test-api.js              # Suite de 17 pruebas automatizadas
├── package.json             # Dependencias del proyecto
└── README.md                # Guía de inicio rápido y uso
```

---

## ⚙️ Requisitos Previos

- [Node.js](https://nodejs.org/) (versión 16 o superior)
- Git para el control de versiones

---

## 🚀 Instalación y Ejecución

1. **Ubicarse en el directorio del proyecto:**
   ```bash
   cd "Construcción API"
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar el servidor:**
   ```bash
   npm start
   ```
   El servidor estará escuchando en `http://localhost:3000`.

4. **Acceder a la Documentación Web:**
   Abrir en el navegador: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

5. **Ejecutar las pruebas automatizadas:**
   ```bash
   npm test
   ```

---

## 📖 Mapa de Endpoints de la API

### 1. Documentación y Estado
| Método | Endpoint | Descripción |
| :---: | :--- | :--- |
| `GET` | `/api/docs` | **Documentación Web Interactiva** con visor visual de todos los servicios. |
| `GET` | `/api/` | Estado y salud del servicio (Health Check). |

### 2. Módulo de Autenticación y Usuarios
| Método | Endpoint | Descripción |
| :---: | :--- | :--- |
| `POST` | `/api/register` | Registro de usuario (cifra clave con bcryptjs). |
| `POST` | `/api/login` | Inicio de sesión (`autenticación satisfactoria` o `error en la autenticación`). |
| `GET` | `/api/users` | Listado seguro de todos los usuarios registrados. |
| `GET` | `/api/users/:id` | Consultar usuario por ID o username. |
| `PUT` | `/api/users/:id` | Actualizar datos y re-encriptar contraseña. |
| `DELETE` | `/api/users/:id` | Eliminar usuario de la base de datos. |

### 3. Módulo de Productos e Inventario (Proyecto Formativo)
| Método | Endpoint | Descripción |
| :---: | :--- | :--- |
| `GET` | `/api/products` | Listar catálogo (filtros: `?categoria=...&estado=...&q=...`). |
| `GET` | `/api/products/:id` | Consultar producto por ID o código SKU. |
| `POST` | `/api/products` | Crear nuevo producto (valida código único, precio y stock). |
| `PUT` | `/api/products/:id` | Actualizar precio, existencias de inventario o datos. |
| `DELETE` | `/api/products/:id` | Eliminar producto del catálogo. |

---

## 🧪 Pruebas Automatizadas

La suite evalúa **17 casos de prueba integrales**:
```text
======================================================
 RESUMEN: 17/17 PRUEBAS COMPLETADAS EXITOSAMENTE
======================================================
```

---

## 🔗 Repositorio en GitHub
[https://github.com/Col0rblind/construccion_api](https://github.com/Col0rblind/construccion_api)
