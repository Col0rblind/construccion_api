/**
 * @file productRoutes.js
 * @description Definición de rutas y endpoints REST para la gestión de productos e inventario.
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Listar todos los productos (con filtros opcionales: ?categoria=...&estado=...&q=...)
router.get('/products', productController.getProducts);
router.get('/productos', productController.getProducts);

// Consultar producto individual por ID o código SKU
router.get('/products/:id', productController.getProductById);
router.get('/productos/:id', productController.getProductById);

// Crear un nuevo producto
router.post('/products', productController.createProduct);
router.post('/productos', productController.createProduct);

// Actualizar un producto existente
router.put('/products/:id', productController.updateProduct);
router.put('/productos/:id', productController.updateProduct);

// Eliminar un producto
router.delete('/products/:id', productController.deleteProduct);
router.delete('/productos/:id', productController.deleteProduct);

module.exports = router;
