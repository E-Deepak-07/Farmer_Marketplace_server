const express = require('express');
const router = express.Router();
const { 
    createProduct, 
    getMyProducts, 
    updateProduct, 
    deleteProduct,
    getProducts,
    getProductById
} = require('../controllers/productController');
const { protect, farmer } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, farmer, createProduct)
    .get(getProducts); // Public access

router.get('/my', protect, farmer, getMyProducts);

router.route('/:id')
    .put(protect, farmer, updateProduct)
    .delete(protect, farmer, deleteProduct)
    .get(getProductById); // Public access

module.exports = router;
