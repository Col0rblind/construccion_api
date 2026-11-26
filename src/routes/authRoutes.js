/**
 * @file authRoutes.js
 * @description Definición de rutas y endpoints para el servicio de autenticación.
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const docsController = require('../controllers/docsController');

// Ruta de información del estado del servicio
router.get('/', authController.getStatus);

// Ruta para la documentación web interactiva de la API
router.get('/docs', docsController.getDocs);

// ==========================================
// RUTAS DE AUTENTICACIÓN (LOGIN / REGISTRO)
// ==========================================

// Ruta para el registro de nuevos usuarios
// Soporta tanto /register como /auth/register
router.post('/register', authController.register);
router.post('/auth/register', authController.register);

// Ruta para el inicio de sesión (Login)
// Soporta tanto /login como /auth/login
router.post('/login', authController.login);
router.post('/auth/login', authController.login);

// ==========================================
// RUTAS CRUD DE GESTIÓN DE USUARIOS
// ==========================================

// Listar todos los usuarios
router.get('/users', authController.getUsers);
router.get('/usuarios', authController.getUsers);

// Obtener un usuario específico por ID o por nombre de usuario
router.get('/users/:id', authController.getUserById);
router.get('/usuarios/:id', authController.getUserById);

// Actualizar usuario por ID o por nombre en URL o cuerpo
router.put('/users/:id', authController.updateUser);
router.put('/usuarios/:id', authController.updateUser);
router.put('/users', authController.updateUser);
router.put('/usuarios', authController.updateUser);

// Eliminar usuario por ID o por nombre en URL o cuerpo
router.delete('/users/:id', authController.deleteUser);
router.delete('/usuarios/:id', authController.deleteUser);
router.delete('/users', authController.deleteUser);
router.delete('/usuarios', authController.deleteUser);

module.exports = router;
