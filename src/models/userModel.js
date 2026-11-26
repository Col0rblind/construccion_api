/**
 * @file userModel.js
 * @description Modelo de datos y gestión de persistencia de usuarios.
 * Maneja la lectura y escritura en archivo JSON y encriptación de contraseñas con bcryptjs.
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const config = require('../config/config');

class UserModel {
    constructor() {
        this.filePath = config.usersFilePath;
        this._ensureStorageExists();
    }

    /**
     * Verifica que el directorio y el archivo de usuarios existan.
     * Si no existen, los crea automáticamente con un arreglo vacío.
     */
    _ensureStorageExists() {
        const dir = path.dirname(this.filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        if (!fs.existsSync(this.filePath)) {
            fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), 'utf-8');
        }
    }

    /**
     * Obtiene todos los usuarios registrados desde el archivo de persistencia.
     * @returns {Array} Lista de usuarios
     */
    getAllUsers() {
        try {
            const data = fs.readFileSync(this.filePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error al leer el archivo de usuarios:', error.message);
            return [];
        }
    }

    /**
     * Busca un usuario por su ID numérico o identificador.
     * @param {number|string} id - ID del usuario a buscar
     * @returns {Object|null} Objeto usuario o null si no se encuentra
     */
    findById(id) {
        const users = this.getAllUsers();
        return users.find(u => String(u.id) === String(id).trim()) || null;
    }

    /**
     * Busca un usuario por su nombre de usuario.
     * @param {string} username - Nombre de usuario a buscar
     * @returns {Object|null} Objeto usuario o null si no se encuentra
     */
    findByUsername(username) {
        if (!username) return null;
        const users = this.getAllUsers();
        // Búsqueda insensible a mayúsculas/minúsculas para evitar duplicados ambiguos
        return users.find(u => u.usuario.toLowerCase() === username.trim().toLowerCase()) || null;
    }

    /**
     * Busca un usuario por ID o por nombre de usuario indistintamente.
     * @param {number|string} identifier - ID o nombre de usuario
     * @returns {Object|null} Objeto usuario o null
     */
    findByIdOrUsername(identifier) {
        if (!identifier) return null;
        const users = this.getAllUsers();
        const idStr = String(identifier).trim().toLowerCase();
        return users.find(u => String(u.id) === idStr || u.usuario.toLowerCase() === idStr) || null;
    }

    /**
     * Obtiene todos los usuarios sin exponer contraseñas (uso público/seguro).
     * @returns {Array<Object>} Lista de usuarios sanitizados
     */
    getAllPublicUsers() {
        const users = this.getAllUsers();
        return users.map(({ id, usuario, fechaCreacion, fechaActualizacion, correo, nombre, rol }) => ({
            id,
            usuario,
            ...(nombre && { nombre }),
            ...(correo && { correo }),
            ...(rol && { rol }),
            fechaCreacion,
            ...(fechaActualizacion && { fechaActualizacion })
        }));
    }

    /**
     * Registra un nuevo usuario con la contraseña encriptada.
     * @param {string} username - Nombre del usuario
     * @param {string} plainPassword - Contraseña en texto plano
     * @param {Object} [extraData={}] - Datos opcionales adicionales (nombre, correo, rol)
     * @returns {Promise<Object>} Usuario creado (sin exponer contraseña sensible en la respuesta)
     */
    async createUser(username, plainPassword, extraData = {}) {
        const users = this.getAllUsers();

        // Generar sal y hash de la contraseña usando bcrypt (10 rondas de hashing)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPassword, salt);

        // Crear la entidad del usuario
        const newUser = {
            id: Date.now(),
            usuario: username.trim(),
            password: hashedPassword,
            ...(extraData.nombre && { nombre: extraData.nombre.trim() }),
            ...(extraData.correo && { correo: extraData.correo.trim().toLowerCase() }),
            ...(extraData.rol && { rol: extraData.rol.trim() }),
            fechaCreacion: new Date().toISOString()
        };

        // Guardar en la colección y persistir en el archivo JSON
        users.push(newUser);
        fs.writeFileSync(this.filePath, JSON.stringify(users, null, 2), 'utf-8');

        // Retornar información pública del usuario (sin el hash de la contraseña)
        return {
            id: newUser.id,
            usuario: newUser.usuario,
            ...(newUser.nombre && { nombre: newUser.nombre }),
            ...(newUser.correo && { correo: newUser.correo }),
            ...(newUser.rol && { rol: newUser.rol }),
            fechaCreacion: newUser.fechaCreacion
        };
    }

    /**
     * Actualiza la información de un usuario existente.
     * Permite modificar el nombre de usuario, la contraseña (re-encriptada con bcrypt)
     * y datos opcionales adicionales.
     * @param {number|string} identifier - ID o nombre de usuario a actualizar
     * @param {Object} updateData - Datos a modificar { usuario, contrasena, nombre, correo, rol }
     * @returns {Promise<Object|null>} Usuario actualizado o null si no se encuentra
     */
    async updateUser(identifier, updateData = {}) {
        const users = this.getAllUsers();
        const idStr = String(identifier).trim().toLowerCase();

        // Encontrar índice del usuario
        const userIndex = users.findIndex(u => String(u.id) === idStr || u.usuario.toLowerCase() === idStr);
        if (userIndex === -1) {
            return null;
        }

        const user = users[userIndex];

        // 1. Si se actualiza el nombre de usuario, validar que no esté en uso por otro registro
        if (updateData.usuario && updateData.usuario.trim() !== '') {
            const newUsername = updateData.usuario.trim();
            const conflict = users.find(u => 
                u.usuario.toLowerCase() === newUsername.toLowerCase() && 
                String(u.id) !== String(user.id)
            );
            if (conflict) {
                const err = new Error(`El nombre de usuario '${newUsername}' ya se encuentra en uso.`);
                err.code = 'USER_EXISTS';
                throw err;
            }
            user.usuario = newUsername;
        }

        // 2. Si se actualiza la contraseña, generar nuevo hash seguro con bcrypt
        if (updateData.contrasena && String(updateData.contrasena).trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(String(updateData.contrasena), salt);
        }

        // 3. Actualizar campos opcionales si se proporcionan
        if (updateData.nombre !== undefined) user.nombre = updateData.nombre.trim();
        if (updateData.correo !== undefined) user.correo = updateData.correo.trim().toLowerCase();
        if (updateData.rol !== undefined) user.rol = updateData.rol.trim();

        // 4. Registrar fecha de modificación
        user.fechaActualizacion = new Date().toISOString();

        // 5. Guardar en el almacenamiento persistente
        users[userIndex] = user;
        fs.writeFileSync(this.filePath, JSON.stringify(users, null, 2), 'utf-8');

        // Retornar información pública del usuario modificado
        return {
            id: user.id,
            usuario: user.usuario,
            ...(user.nombre && { nombre: user.nombre }),
            ...(user.correo && { correo: user.correo }),
            ...(user.rol && { rol: user.rol }),
            fechaCreacion: user.fechaCreacion,
            fechaActualizacion: user.fechaActualizacion
        };
    }

    /**
     * Elimina un usuario por su ID o nombre de usuario.
     * @param {number|string} identifier - ID o nombre de usuario a eliminar
     * @returns {Object|null} Datos del usuario eliminado o null si no existe
     */
    deleteUser(identifier) {
        const users = this.getAllUsers();
        const idStr = String(identifier).trim().toLowerCase();

        const userIndex = users.findIndex(u => String(u.id) === idStr || u.usuario.toLowerCase() === idStr);
        if (userIndex === -1) {
            return null;
        }

        const [deletedUser] = users.splice(userIndex, 1);
        fs.writeFileSync(this.filePath, JSON.stringify(users, null, 2), 'utf-8');

        return {
            id: deletedUser.id,
            usuario: deletedUser.usuario,
            fechaCreacion: deletedUser.fechaCreacion
        };
    }

    /**
     * Compara una contraseña en texto plano contra el hash almacenado.
     * @param {string} plainPassword - Contraseña ingresada
     * @param {string} hashedPassword - Hash almacenado en la base de datos
     * @returns {Promise<boolean>} true si coincide, false en caso contrario
     */
    async comparePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
}

module.exports = new UserModel();
