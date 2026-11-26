/**
 * @file test-api.js
 * @description Suite completa de pruebas automatizadas para verificar la API REST.
 * Evalúa:
 *   [MÓDULO DE AUTENTICACIÓN Y USUARIOS]
 *   1. Registro de usuario (POST /api/register)
 *   2. Autenticación satisfactoria (POST /api/login)
 *   3. Error en la autenticación: contraseña incorrecta (POST /api/login)
 *   4. Error en la autenticación: usuario inexistente (POST /api/login)
 *   5. Error en la autenticación: campos vacíos (POST /api/login)
 *   6. Listar usuarios registrados (GET /api/users)
 *   7. Consultar usuario por ID (GET /api/users/:id)
 *   8. Actualizar datos de usuario / contraseña (PUT /api/users/:id)
 *   9. Verificar login con la nueva contraseña actualizada (POST /api/login)
 *  10. Eliminar usuario (DELETE /api/users/:id)
 *  11. Verificar que el usuario eliminado ya no existe (GET /api/users/:id)
 * 
 *   [MÓDULO DEL PROYECTO FORMATIVO: PRODUCTOS E INVENTARIO]
 *  12. Crear nuevo producto en catálogo (POST /api/products)
 *  13. Listar productos con filtrado por categoría (GET /api/products)
 *  14. Consultar producto por código SKU o ID (GET /api/products/:id)
 *  15. Actualizar precio y existencias de inventario (PUT /api/products/:id)
 *  16. Eliminar producto del inventario (DELETE /api/products/:id)
 *  17. Verificar que el producto eliminado ya no existe (GET /api/products/:id)
 */

const http = require('http');
const { Duplex } = require('stream');
const app = require('./src/app');

// Función para ejecutar peticiones HTTP directamente contra la aplicación Express en memoria
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        try {
            const socket = new Duplex({
                read() {},
                write(chunk, enc, cb) { cb(); }
            });
            socket.remoteAddress = '127.0.0.1';
            socket.encrypted = false;

            const req = new http.IncomingMessage(socket);
            req.method = method.toUpperCase();
            req.url = path;
            req.headers = {
                'content-type': 'application/json'
            };

            const payload = data ? JSON.stringify(data) : null;
            if (payload) {
                req.headers['content-length'] = String(Buffer.byteLength(payload));
            }

            let resData = '';
            const res = new http.ServerResponse(req);
            res.assignSocket(socket);

            res.write = (chunk) => {
                if (chunk) resData += chunk.toString();
                return true;
            };

            res.end = (chunk) => {
                if (chunk) resData += chunk.toString();
                try {
                    const parsed = resData ? JSON.parse(resData) : null;
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: resData });
                }
            };

            app.handle(req, res);

            process.nextTick(() => {
                if (payload) {
                    req.push(payload);
                }
                req.push(null);
            });
        } catch (error) {
            reject(error);
        }
    });
}

const get = (path) => request('GET', path);
const post = (path, data) => request('POST', path, data);
const put = (path, data) => request('PUT', path, data);
const del = (path, data = null) => request('DELETE', path, data);

// Ejecución secuencial de los casos de prueba
async function runTests() {
    console.log(`\n======================================================`);
    console.log(` INICIANDO PRUEBAS AUTOMATIZADAS DE LA API COMPLETA`);
    console.log(`======================================================\n`);

    const testUser = `test_user_${Date.now()}`;
    const initialPassword = 'ClaveInicial123*';
    const updatedPassword = 'ClaveModificada456!';
    let createdUserId = null;

    const testProductSku = `TEST-PRD-${Date.now().toString().slice(-4)}`;
    let createdProductId = null;

    let testsPassed = 0;
    const totalTests = 17;

    try {
        // ==========================================
        // SECCIÓN 1: PRUEBAS DE AUTENTICACIÓN Y USUARIOS
        // ==========================================

        console.log(`--- [MÓDULO 1: USUARIOS Y AUTENTICACIÓN] ---\n`);

        // CASO 1: Registro de un nuevo usuario
        console.log(`[PRUEBA 1] Registro de usuario: "${testUser}"`);
        const resRegister = await post('/api/register', {
            usuario: testUser,
            contrasena: initialPassword
        });
        console.log(` - Código HTTP recibido: ${resRegister.statusCode}`);
        console.log(` - Respuesta:`, resRegister.data);
        if (resRegister.statusCode === 201 && resRegister.data.datos?.id) {
            createdUserId = resRegister.data.datos.id;
            testsPassed++;
            console.log(` -> RESULTADO: PASÓ (ID asignado: ${createdUserId})\n`);
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 2: Inicio de sesión con credenciales válidas
        console.log(`[PRUEBA 2] Login válido (Autenticación satisfactoria)`);
        const resLoginSuccess = await post('/api/login', {
            usuario: testUser,
            contrasena: initialPassword
        });
        console.log(` - Código HTTP recibido: ${resLoginSuccess.statusCode}`);
        console.log(` - Respuesta:`, resLoginSuccess.data);
        if (resLoginSuccess.statusCode === 200 && resLoginSuccess.data.mensaje === 'autenticación satisfactoria') {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Mensaje exacto: "autenticación satisfactoria")\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 3: Login con contraseña incorrecta
        console.log(`[PRUEBA 3] Login con contraseña errónea`);
        const resWrongPass = await post('/api/login', {
            usuario: testUser,
            contrasena: 'claveInvalida_999'
        });
        console.log(` - Código HTTP recibido: ${resWrongPass.statusCode}`);
        console.log(` - Respuesta:`, resWrongPass.data);
        if (resWrongPass.statusCode === 401 && resWrongPass.data.mensaje === 'error en la autenticación') {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Mensaje exacto: "error en la autenticación")\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 4: Login con usuario inexistente
        console.log(`[PRUEBA 4] Login con usuario inexistente`);
        const resNotFound = await post('/api/login', {
            usuario: 'usuario_inexistente_xyz_123',
            contrasena: '123456'
        });
        console.log(` - Código HTTP recibido: ${resNotFound.statusCode}`);
        if (resNotFound.statusCode === 401 && resNotFound.data.mensaje === 'error en la autenticación') {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Mensaje exacto: "error en la autenticación")\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 5: Login con datos incompletos
        console.log(`[PRUEBA 5] Login con cuerpo vacío`);
        const resEmpty = await post('/api/login', {});
        console.log(` - Código HTTP recibido: ${resEmpty.statusCode}`);
        if (resEmpty.statusCode === 400 && resEmpty.data.mensaje === 'error en la autenticación') {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Validación correcta)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 6: Listar usuarios (GET /api/users)
        console.log(`[PRUEBA 6] Listar usuarios (GET /api/users)`);
        const resList = await get('/api/users');
        console.log(` - Código HTTP recibido: ${resList.statusCode}`);
        console.log(` - Total usuarios registrados: ${resList.data.total}`);
        const foundUser = resList.data.datos?.find(u => u.usuario === testUser);
        if (resList.statusCode === 200 && foundUser) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Usuario encontrado en listado público)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 7: Consultar usuario por ID (GET /api/users/:id)
        console.log(`[PRUEBA 7] Consultar usuario por ID (${createdUserId})`);
        const resGetById = await get(`/api/users/${createdUserId}`);
        console.log(` - Código HTTP recibido: ${resGetById.statusCode}`);
        console.log(` - Usuario obtenido:`, resGetById.data);
        if (resGetById.statusCode === 200 && resGetById.data.datos?.usuario === testUser) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Consulta por ID exitosa)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 8: Actualizar usuario (PUT /api/users/:id)
        const updatedUsername = `${testUser}_modificado`;
        console.log(`[PRUEBA 8] Actualizar usuario (PUT /api/users/${createdUserId})`);
        console.log(`   Cambiando nombre a "${updatedUsername}" y actualizando clave.`);
        const resUpdate = await put(`/api/users/${createdUserId}`, {
            usuario: updatedUsername,
            contrasena: updatedPassword,
            nombre: 'Estudiante ADSO',
            rol: 'Desarrollador'
        });
        console.log(` - Código HTTP recibido: ${resUpdate.statusCode}`);
        console.log(` - Respuesta:`, resUpdate.data);
        if (resUpdate.statusCode === 200 && resUpdate.data.datos?.usuario === updatedUsername) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Usuario actualizado exitosamente)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 9: Verificar login con la contraseña actualizada
        console.log(`[PRUEBA 9] Login con nuevo nombre y nueva contraseña`);
        const resLoginNewPass = await post('/api/login', {
            usuario: updatedUsername,
            contrasena: updatedPassword
        });
        console.log(` - Código HTTP recibido: ${resLoginNewPass.statusCode}`);
        console.log(` - Respuesta:`, resLoginNewPass.data);
        if (resLoginNewPass.statusCode === 200 && resLoginNewPass.data.mensaje === 'autenticación satisfactoria') {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Autenticación satisfactoria con credenciales actualizadas)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 10: Eliminar usuario (DELETE /api/users/:id)
        console.log(`[PRUEBA 10] Eliminar usuario (DELETE /api/users/${createdUserId})`);
        const resDelete = await del(`/api/users/${createdUserId}`);
        console.log(` - Código HTTP recibido: ${resDelete.statusCode}`);
        console.log(` - Respuesta:`, resDelete.data);
        if (resDelete.statusCode === 200 && resDelete.data.datosEliminados?.id === createdUserId) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Usuario eliminado exitosamente)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 11: Verificar que el usuario ya no existe
        console.log(`[PRUEBA 11] Comprobar que usuario eliminado no existe (404 Not Found)`);
        const resVerifyDeleted = await get(`/api/users/${createdUserId}`);
        console.log(` - Código HTTP recibido: ${resVerifyDeleted.statusCode}`);
        if (resVerifyDeleted.statusCode === 404) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (El usuario ya no existe en la base de datos)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // ==========================================
        // SECCIÓN 2: PRUEBAS DE PRODUCTOS E INVENTARIO
        // ==========================================

        console.log(`--- [MÓDULO 2: PRODUCTOS E INVENTARIO DEL PROYECTO FORMATIVO] ---\n`);

        // CASO 12: Crear nuevo producto en catálogo
        console.log(`[PRUEBA 12] Crear nuevo producto (POST /api/products)`);
        const resCreateProd = await post('/api/products', {
            codigo: testProductSku,
            nombre: 'Tamal de Prueba Automatizada',
            descripcion: 'Tamal para verificación de integración continua',
            precio: 10500,
            stock: 40,
            categoria: 'Alimentos',
            estado: 'activo'
        });
        console.log(` - Código HTTP recibido: ${resCreateProd.statusCode}`);
        console.log(` - Respuesta:`, resCreateProd.data);
        if (resCreateProd.statusCode === 201 && resCreateProd.data.datos?.id) {
            createdProductId = resCreateProd.data.datos.id;
            testsPassed++;
            console.log(` -> RESULTADO: PASÓ (Producto creado con ID: ${createdProductId})\n`);
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 13: Listar productos con filtrado por categoría
        console.log(`[PRUEBA 13] Listar productos por categoría (GET /api/products?categoria=Alimentos)`);
        const resListProd = await get('/api/products?categoria=Alimentos');
        console.log(` - Código HTTP recibido: ${resListProd.statusCode}`);
        console.log(` - Total productos encontrados: ${resListProd.data.total}`);
        const foundProd = resListProd.data.datos?.find(p => p.codigo === testProductSku);
        if (resListProd.statusCode === 200 && foundProd) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Filtro por categoría funcional y producto encontrado)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 14: Consultar producto por código SKU o ID
        console.log(`[PRUEBA 14] Consultar producto por código SKU (${testProductSku})`);
        const resGetProd = await get(`/api/products/${testProductSku}`);
        console.log(` - Código HTTP recibido: ${resGetProd.statusCode}`);
        console.log(` - Datos del producto:`, resGetProd.data);
        if (resGetProd.statusCode === 200 && resGetProd.data.datos?.nombre === 'Tamal de Prueba Automatizada') {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Consulta por SKU exitosa)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 15: Actualizar precio y existencias de inventario
        console.log(`[PRUEBA 15] Actualizar precio y stock (PUT /api/products/${createdProductId})`);
        const resUpdateProd = await put(`/api/products/${createdProductId}`, {
            precio: 11500,
            stock: 55,
            descripcion: 'Tamal actualizado con nueva receta y empaque'
        });
        console.log(` - Código HTTP recibido: ${resUpdateProd.statusCode}`);
        console.log(` - Respuesta:`, resUpdateProd.data);
        if (resUpdateProd.statusCode === 200 && resUpdateProd.data.datos?.precio === 11500 && resUpdateProd.data.datos?.stock === 55) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Inventario y precio actualizados correctamente)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 16: Eliminar producto del inventario
        console.log(`[PRUEBA 16] Eliminar producto del catálogo (DELETE /api/products/${createdProductId})`);
        const resDeleteProd = await del(`/api/products/${createdProductId}`);
        console.log(` - Código HTTP recibido: ${resDeleteProd.statusCode}`);
        console.log(` - Respuesta:`, resDeleteProd.data);
        if (resDeleteProd.statusCode === 200 && resDeleteProd.data.datosEliminados?.id === createdProductId) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (Producto eliminado con éxito)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        // CASO 17: Verificar que producto eliminado devuelve 404
        console.log(`[PRUEBA 17] Comprobar que producto eliminado devuelve 404 Not Found`);
        const resVerifyDelProd = await get(`/api/products/${createdProductId}`);
        console.log(` - Código HTTP recibido: ${resVerifyDelProd.statusCode}`);
        if (resVerifyDelProd.statusCode === 404) {
            testsPassed++;
            console.log(' -> RESULTADO: PASÓ (El producto ya no existe en el catálogo)\n');
        } else {
            console.error(' -> RESULTADO: FALLÓ\n');
        }

        console.log(`======================================================`);
        console.log(` RESUMEN: ${testsPassed}/${totalTests} PRUEBAS COMPLETADAS EXITOSAMENTE`);
        console.log(`======================================================\n`);

        process.exit(testsPassed === totalTests ? 0 : 1);

    } catch (error) {
        console.error('Error durante la ejecución de las pruebas:', error);
        process.exit(1);
    }
}

runTests();
