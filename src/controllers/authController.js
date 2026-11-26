/**
 * @file authController.js
 * @description Controlador de autenticación para el registro y el inicio de sesión.
 * Cumple con los requerimientos de la guía:
 *  - Recibe usuario y contraseña.
 *  - Valida credenciales.
 *  - Devuelve "autenticación satisfactoria" en caso de éxito.
 *  - Devuelve "error en la autenticación" en caso contrario.
 *  - Código debidamente documentado con comentarios explicativos.
 */

const userModel = require('../models/userModel');

/**
 * Normaliza los parámetros recibidos en el cuerpo de la petición.
 * Permite recibir campos en español ('usuario', 'contrasena', 'contraseña')
 * o en inglés ('username', 'password') para mayor compatibilidad.
 * @param {Object} body - Objeto req.body
 * @returns {Object} { usuario, contrasena }
 */
function extractCredentials(body) {
    const usuario = body.usuario || body.username;
    const contrasena = body.contrasena || body.contraseña || body.password;
    return { usuario, contrasena };
}

/**
 * Controlador para el registro de un nuevo usuario.
 * Endpoint: POST /api/register (o /api/auth/register)
 * 
 * Flujo:
 *  1. Valida que se hayan proporcionado usuario y contraseña.
 *  2. Verifica que el usuario no exista previamente.
 *  3. Hashea la contraseña y guarda el registro.
 *  4. Retorna respuesta de confirmación de registro.
 */
exports.register = async (req, res) => {
    try {
        const { usuario, contrasena } = extractCredentials(req.body);

        // Validación 1: Campos requeridos
        if (!usuario || !contrasena) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe ingresar un usuario y una contraseña para el registro.'
            });
        }

        // Validación 2: Longitud mínima de contraseña
        if (String(contrasena).length < 4) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'La contraseña debe tener al menos 4 caracteres.'
            });
        }

        // Validación 3: Existencia previa del usuario
        const existingUser = userModel.findByUsername(usuario);
        if (existingUser) {
            return res.status(409).json({
                status: 'error',
                mensaje: `El usuario '${usuario}' ya se encuentra registrado.`
            });
        }

        // Creación del usuario con contraseña encriptada
        const newUser = await userModel.createUser(usuario, String(contrasena));

        // Respuesta exitosa de registro
        return res.status(201).json({
            status: 'success',
            mensaje: 'Usuario registrado exitosamente.',
            datos: {
                id: newUser.id,
                usuario: newUser.usuario,
                fechaCreacion: newUser.fechaCreacion
            }
        });

    } catch (error) {
        console.error('Error durante el registro:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Ocurrió un error interno en el servidor durante el registro.'
        });
    }
};

/**
 * Controlador para el inicio de sesión (Login).
 * Endpoint: POST /api/login (o /api/auth/login)
 * 
 * Requerimiento específico:
 *  "El servicio recibirá un usuario y una contraseña, si la autenticación es correcta
 *   saldrá un mensaje de autenticación satisfactoria, en caso contrario, debe devolver
 *   error en la autenticación."
 */
exports.login = async (req, res) => {
    try {
        const { usuario, contrasena } = extractCredentials(req.body);

        // Si faltan credenciales en la petición, devolver error en la autenticación
        if (!usuario || !contrasena) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'error en la autenticación',
                detalle: 'Se requiere proporcionar usuario y contraseña.'
            });
        }

        // Buscar el usuario en la base de datos / almacenamiento
        const user = userModel.findByUsername(usuario);

        // Si el usuario no existe, retornar mensaje de error requerido
        if (!user) {
            return res.status(401).json({
                status: 'error',
                mensaje: 'error en la autenticación'
            });
        }

        // Comparar la contraseña ingresada con el hash almacenado mediante bcrypt
        const isMatch = await userModel.comparePassword(String(contrasena), user.password);

        // Si la contraseña no coincide, retornar mensaje de error requerido
        if (!isMatch) {
            return res.status(401).json({
                status: 'error',
                mensaje: 'error en la autenticación'
            });
        }

        // Si las credenciales son válidas, devolver mensaje exacto requerido
        return res.status(200).json({
            status: 'success',
            mensaje: 'autenticación satisfactoria',
            usuario: user.usuario
        });

    } catch (error) {
        console.error('Error durante el inicio de sesión:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'error en la autenticación',
            error: error.message
        });
    }
};

/**
 * Controlador informativo para verificar el estado de la API.
 * Endpoint: GET /api/
 */
exports.getStatus = (req, res) => {
    return res.status(200).json({
        nombre: 'API de Gestión y Autenticación de Usuarios y Productos - SENA',
        version: '2.0.0',
        estado: 'En línea',
        documentacionWeb: 'http://localhost:3000/api/docs',
        endpoints: {
            documentacion: 'GET /api/docs',
            moduloUsuarios: {
                registro: 'POST /api/register',
                login: 'POST /api/login',
                listarUsuarios: 'GET /api/users',
                obtenerUsuario: 'GET /api/users/:id',
                actualizarUsuario: 'PUT /api/users/:id',
                eliminarUsuario: 'DELETE /api/users/:id'
            },
            moduloProductos: {
                listarProductos: 'GET /api/products',
                obtenerProducto: 'GET /api/products/:id',
                crearProducto: 'POST /api/products',
                actualizarProducto: 'PUT /api/products/:id',
                eliminarProducto: 'DELETE /api/products/:id'
            }
        }
    });
};

/**
 * Controlador para listar todos los usuarios registrados.
 * Endpoint: GET /api/users (o /api/usuarios)
 * Retorna la lista de usuarios sin exponer hashes de contraseñas.
 */
exports.getUsers = (req, res) => {
    try {
        const users = userModel.getAllPublicUsers();
        return res.status(200).json({
            status: 'success',
            total: users.length,
            datos: users
        });
    } catch (error) {
        console.error('Error al obtener la lista de usuarios:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al consultar usuarios.'
        });
    }
};

/**
 * Controlador para consultar un usuario específico por su ID o nombre de usuario.
 * Endpoint: GET /api/users/:id (o /api/usuarios/:id)
 */
exports.getUserById = (req, res) => {
    try {
        const identifier = req.params.id || req.params.identificador;
        if (!identifier) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe especificar el ID o nombre de usuario a consultar.'
            });
        }

        const user = userModel.findByIdOrUsername(identifier);
        if (!user) {
            return res.status(404).json({
                status: 'error',
                mensaje: `El usuario con identificador '${identifier}' no fue encontrado.`
            });
        }

        // Devolver sin la contraseña encriptada
        const { password, ...safeUser } = user;
        return res.status(200).json({
            status: 'success',
            datos: safeUser
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al consultar el usuario.'
        });
    }
};

/**
 * Controlador para actualizar un usuario existente.
 * Endpoint: PUT /api/users/:id (o /api/usuarios/:id o /api/users)
 * 
 * Permite actualizar:
 *  - Nombre de usuario (usuario / username)
 *  - Contraseña (contrasena / contraseña / password) -> re-encriptada con bcrypt
 *  - Información complementaria (nombre, correo, rol)
 */
exports.updateUser = async (req, res) => {
    try {
        const identifier = req.params.id || req.body.id || req.body.identificador;
        const body = req.body || {};

        if (!identifier) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe especificar el identificador (ID o nombre de usuario) en la URL o en el cuerpo de la petición.'
            });
        }

        const nuevoUsuario = body.usuario || body.username;
        const nuevaContrasena = body.contrasena || body.contraseña || body.password;
        const nombre = body.nombre;
        const correo = body.correo || body.email;
        const rol = body.rol;

        // Verificar si se envió al menos un campo a modificar
        const hasFields = nuevoUsuario || nuevaContrasena || nombre !== undefined || correo !== undefined || rol !== undefined;
        if (!hasFields) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe proporcionar al menos un campo para actualizar (usuario, contrasena, nombre, correo o rol).'
            });
        }

        // Si se envió contraseña, verificar longitud mínima
        if (nuevaContrasena && String(nuevaContrasena).length < 4) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'La nueva contraseña debe tener al menos 4 caracteres.'
            });
        }

        const updateData = {};
        if (nuevoUsuario) updateData.usuario = nuevoUsuario;
        if (nuevaContrasena) updateData.contrasena = nuevaContrasena;
        if (nombre !== undefined) updateData.nombre = nombre;
        if (correo !== undefined) updateData.correo = correo;
        if (rol !== undefined) updateData.rol = rol;

        const updatedUser = await userModel.updateUser(identifier, updateData);

        if (!updatedUser) {
            return res.status(404).json({
                status: 'error',
                mensaje: `El usuario '${identifier}' no fue encontrado para actualizar.`
            });
        }

        return res.status(200).json({
            status: 'success',
            mensaje: 'Usuario actualizado exitosamente.',
            datos: updatedUser
        });

    } catch (error) {
        if (error.code === 'USER_EXISTS') {
            return res.status(409).json({
                status: 'error',
                mensaje: error.message
            });
        }

        console.error('Error al actualizar usuario:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Ocurrió un error interno en el servidor al actualizar el usuario.'
        });
    }
};

/**
 * Controlador para eliminar un usuario.
 * Endpoint: DELETE /api/users/:id (o /api/usuarios/:id o /api/users)
 */
exports.deleteUser = (req, res) => {
    try {
        const identifier = req.params.id || req.body.id || req.body.usuario || req.body.username;

        if (!identifier) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe especificar el ID o nombre del usuario a eliminar en la URL o en el cuerpo de la petición.'
            });
        }

        const deletedUser = userModel.deleteUser(identifier);

        if (!deletedUser) {
            return res.status(404).json({
                status: 'error',
                mensaje: `El usuario '${identifier}' no fue encontrado para ser eliminado.`
            });
        }

        return res.status(200).json({
            status: 'success',
            mensaje: 'Usuario eliminado exitosamente.',
            datosEliminados: deletedUser
        });

    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Ocurrió un error interno en el servidor al eliminar el usuario.'
        });
    }
};
