/**
 * @file productController.js
 * @description Controlador para la gestión de productos e inventario.
 * Implementa los endpoints CRUD:
 *  - GET /api/products       (Listar productos con filtros opcionales)
 *  - GET /api/products/:id   (Consultar producto por ID o código)
 *  - POST /api/products      (Crear nuevo producto con validación de precios y stock)
 *  - PUT /api/products/:id   (Actualizar información, inventario o precio)
 *  - DELETE /api/products/:id(Eliminar producto)
 */

const productModel = require('../models/productModel');

/**
 * Listar todos los productos.
 * Soporta filtros por query string: ?categoria=...&estado=...&q=...
 */
exports.getProducts = (req, res) => {
    try {
        const filters = {
            categoria: req.query.categoria,
            estado: req.query.estado,
            q: req.query.q
        };

        const products = productModel.getAllProducts(filters);
        return res.status(200).json({
            status: 'success',
            total: products.length,
            datos: products
        });
    } catch (error) {
        console.error('Error al listar productos:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al consultar los productos.'
        });
    }
};

/**
 * Consultar un producto específico por ID o código.
 */
exports.getProductById = (req, res) => {
    try {
        const identifier = req.params.id;
        const product = productModel.findByIdOrCode(identifier);

        if (!product) {
            return res.status(404).json({
                status: 'error',
                mensaje: `El producto con identificador '${identifier}' no fue encontrado.`
            });
        }

        return res.status(200).json({
            status: 'success',
            datos: product
        });
    } catch (error) {
        console.error('Error al consultar producto:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al consultar el producto.'
        });
    }
};

/**
 * Crear un nuevo producto en el catálogo.
 */
exports.createProduct = (req, res) => {
    try {
        const { nombre, precio, stock, codigo, descripcion, categoria, estado } = req.body;

        // Validaciones obligatorias
        if (!nombre || String(nombre).trim() === '') {
            return res.status(400).json({
                status: 'error',
                mensaje: 'El nombre del producto es obligatorio.'
            });
        }

        if (precio === undefined || isNaN(Number(precio)) || Number(precio) < 0) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'El precio del producto debe ser un número válido mayor o igual a cero.'
            });
        }

        if (stock !== undefined && (isNaN(Number(stock)) || Number(stock) < 0)) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'El stock disponible debe ser un número entero mayor o igual a cero.'
            });
        }

        const newProduct = productModel.createProduct({
            nombre,
            precio,
            stock,
            codigo,
            descripcion,
            categoria,
            estado
        });

        return res.status(201).json({
            status: 'success',
            mensaje: 'Producto creado exitosamente.',
            datos: newProduct
        });

    } catch (error) {
        if (error.code === 'CODE_EXISTS') {
            return res.status(409).json({
                status: 'error',
                mensaje: error.message
            });
        }

        console.error('Error al crear producto:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al crear el producto.'
        });
    }
};

/**
 * Actualizar los datos de un producto.
 */
exports.updateProduct = (req, res) => {
    try {
        const identifier = req.params.id;
        const updateData = req.body;

        if (!identifier) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe especificar el ID o código del producto a actualizar.'
            });
        }

        if (!updateData || Object.keys(updateData).length === 0) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe proporcionar al menos un campo para actualizar.'
            });
        }

        // Validaciones de precio y stock si se proporcionan
        if (updateData.precio !== undefined && (isNaN(Number(updateData.precio)) || Number(updateData.precio) < 0)) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'El precio debe ser un número válido mayor o igual a cero.'
            });
        }

        if (updateData.stock !== undefined && (isNaN(Number(updateData.stock)) || Number(updateData.stock) < 0)) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'El stock debe ser un número válido mayor o igual a cero.'
            });
        }

        const updated = productModel.updateProduct(identifier, updateData);

        if (!updated) {
            return res.status(404).json({
                status: 'error',
                mensaje: `El producto '${identifier}' no fue encontrado para actualizar.`
            });
        }

        return res.status(200).json({
            status: 'success',
            mensaje: 'Producto actualizado exitosamente.',
            datos: updated
        });

    } catch (error) {
        if (error.code === 'CODE_EXISTS') {
            return res.status(409).json({
                status: 'error',
                mensaje: error.message
            });
        }

        console.error('Error al actualizar producto:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al actualizar el producto.'
        });
    }
};

/**
 * Eliminar un producto por ID o código.
 */
exports.deleteProduct = (req, res) => {
    try {
        const identifier = req.params.id;

        if (!identifier) {
            return res.status(400).json({
                status: 'error',
                mensaje: 'Debe especificar el ID o código del producto a eliminar.'
            });
        }

        const deleted = productModel.deleteProduct(identifier);

        if (!deleted) {
            return res.status(404).json({
                status: 'error',
                mensaje: `El producto '${identifier}' no fue encontrado para ser eliminado.`
            });
        }

        return res.status(200).json({
            status: 'success',
            mensaje: 'Producto eliminado exitosamente del catálogo.',
            datosEliminados: deleted
        });

    } catch (error) {
        console.error('Error al eliminar producto:', error);
        return res.status(500).json({
            status: 'error',
            mensaje: 'Error interno del servidor al eliminar el producto.'
        });
    }
};
