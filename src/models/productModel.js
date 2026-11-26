/**
 * @file productModel.js
 * @description Modelo de datos y persistencia para la gestión de productos e inventario.
 * Proporciona métodos para el ciclo CRUD completo, validación de stock y categorías.
 */

const fs = require('fs');
const path = require('path');
const config = require('../config/config');

class ProductModel {
    constructor() {
        this.filePath = config.productsFilePath;
        this._ensureStorageExists();
    }

    /**
     * Verifica que el archivo de productos exista. Si no, lo inicializa.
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
     * Lee y retorna todos los productos del almacenamiento persistente.
     * @returns {Array<Object>} Lista de productos
     */
    getAllProducts(filters = {}) {
        try {
            const data = fs.readFileSync(this.filePath, 'utf-8');
            let products = JSON.parse(data);

            // Filtrado opcional por categoría
            if (filters.categoria) {
                products = products.filter(p => 
                    p.categoria && p.categoria.toLowerCase() === String(filters.categoria).toLowerCase()
                );
            }

            // Filtrado opcional por estado (ej: 'activo', 'inactivo')
            if (filters.estado) {
                products = products.filter(p => 
                    p.estado && p.estado.toLowerCase() === String(filters.estado).toLowerCase()
                );
            }

            // Búsqueda por texto en nombre o descripción
            if (filters.q) {
                const term = String(filters.q).toLowerCase();
                products = products.filter(p => 
                    (p.nombre && p.nombre.toLowerCase().includes(term)) ||
                    (p.descripcion && p.descripcion.toLowerCase().includes(term)) ||
                    (p.codigo && p.codigo.toLowerCase().includes(term))
                );
            }

            return products;
        } catch (error) {
            console.error('Error al leer productos:', error.message);
            return [];
        }
    }

    /**
     * Busca un producto por ID o por código SKU.
     * @param {number|string} identifier - ID numérico o código de producto
     * @returns {Object|null} Producto encontrado o null
     */
    findByIdOrCode(identifier) {
        if (!identifier) return null;
        const products = this.getAllProducts();
        const idStr = String(identifier).trim().toLowerCase();
        return products.find(p => String(p.id) === idStr || (p.codigo && p.codigo.toLowerCase() === idStr)) || null;
    }

    /**
     * Crea un nuevo producto y lo guarda en el archivo JSON.
     * @param {Object} data - Datos del producto
     * @returns {Object} Producto creado
     */
    createProduct(data) {
        const products = this.getAllProducts();

        // Validar unicidad de código de producto si se proporciona
        if (data.codigo) {
            const codeExists = products.some(p => p.codigo && p.codigo.toLowerCase() === String(data.codigo).trim().toLowerCase());
            if (codeExists) {
                const err = new Error(`El código de producto '${data.codigo}' ya se encuentra registrado.`);
                err.code = 'CODE_EXISTS';
                throw err;
            }
        }

        const newProduct = {
            id: Date.now(),
            codigo: data.codigo ? String(data.codigo).trim().toUpperCase() : `PRD-${Date.now().toString().slice(-4)}`,
            nombre: String(data.nombre).trim(),
            descripcion: data.descripcion ? String(data.descripcion).trim() : '',
            precio: Number(data.precio) || 0,
            stock: Number.isInteger(Number(data.stock)) ? Number(data.stock) : 0,
            categoria: data.categoria ? String(data.categoria).trim() : 'General',
            estado: data.estado ? String(data.estado).trim().toLowerCase() : 'activo',
            fechaCreacion: new Date().toISOString()
        };

        products.push(newProduct);
        fs.writeFileSync(this.filePath, JSON.stringify(products, null, 2), 'utf-8');

        return newProduct;
    }

    /**
     * Actualiza un producto existente.
     * @param {number|string} identifier - ID o código del producto
     * @param {Object} updateData - Campos a modificar
     * @returns {Object|null} Producto actualizado o null si no existe
     */
    updateProduct(identifier, updateData) {
        const products = this.getAllProducts();
        const idStr = String(identifier).trim().toLowerCase();

        const index = products.findIndex(p => String(p.id) === idStr || (p.codigo && p.codigo.toLowerCase() === idStr));
        if (index === -1) {
            return null;
        }

        const product = products[index];

        // Validar colisión de código si se cambia
        if (updateData.codigo && String(updateData.codigo).trim().toLowerCase() !== (product.codigo || '').toLowerCase()) {
            const codeExists = products.some(p => 
                String(p.id) !== String(product.id) &&
                p.codigo && p.codigo.toLowerCase() === String(updateData.codigo).trim().toLowerCase()
            );
            if (codeExists) {
                const err = new Error(`El código '${updateData.codigo}' ya pertenece a otro producto.`);
                err.code = 'CODE_EXISTS';
                throw err;
            }
            product.codigo = String(updateData.codigo).trim().toUpperCase();
        }

        if (updateData.nombre !== undefined) product.nombre = String(updateData.nombre).trim();
        if (updateData.descripcion !== undefined) product.descripcion = String(updateData.descripcion).trim();
        if (updateData.precio !== undefined) product.precio = Number(updateData.precio);
        if (updateData.stock !== undefined) product.stock = Number(updateData.stock);
        if (updateData.categoria !== undefined) product.categoria = String(updateData.categoria).trim();
        if (updateData.estado !== undefined) product.estado = String(updateData.estado).trim().toLowerCase();

        product.fechaActualizacion = new Date().toISOString();

        products[index] = product;
        fs.writeFileSync(this.filePath, JSON.stringify(products, null, 2), 'utf-8');

        return product;
    }

    /**
     * Elimina un producto por ID o código.
     * @param {number|string} identifier - ID o código
     * @returns {Object|null} Producto eliminado o null
     */
    deleteProduct(identifier) {
        const products = this.getAllProducts();
        const idStr = String(identifier).trim().toLowerCase();

        const index = products.findIndex(p => String(p.id) === idStr || (p.codigo && p.codigo.toLowerCase() === idStr));
        if (index === -1) {
            return null;
        }

        const [deleted] = products.splice(index, 1);
        fs.writeFileSync(this.filePath, JSON.stringify(products, null, 2), 'utf-8');

        return deleted;
    }
}

module.exports = new ProductModel();
