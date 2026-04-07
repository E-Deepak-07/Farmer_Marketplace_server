const Product = require('../models/Product');

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Farmer
const createProduct = async (req, res) => {
    try {
        const product = new Product({
            farmer_id: req.user._id,
            ...req.body
        });
        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get farmer's products
// @route   GET /api/products/my
// @access  Private/Farmer
const getMyProducts = async (req, res) => {
    try {
        const products = await Product.find({ farmer_id: req.user._id, is_active: true });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Farmer
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (product.farmer_id.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to update this product' });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Soft delete a product
// @route   DELETE /api/products/:id
// @access  Private/Farmer
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        if (product.farmer_id.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to delete this product' });
        }

        product.is_active = false;
        await product.save();
        
        res.json({ message: 'Product removed (soft delete)' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all active products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const { category, pincode, search, sortBy } = req.query;
        let query = { is_active: true };

        if (category && category !== 'All') {
            query.category = category;
        }

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        if (pincode) {
            const User = require('../models/User');
            const farmersInPincode = await User.find({ role: 'farmer', pincode }).select('_id');
            const farmerIds = farmersInPincode.map(f => f._id);
            query.farmer_id = { $in: farmerIds };
        }

        let sortOption = {};
        if (sortBy === 'price_asc') sortOption.price_per_unit = 1;
        if (sortBy === 'price_desc') sortOption.price_per_unit = -1;
        if (sortBy === 'newest') sortOption.createdAt = -1;

        const products = await Product.find(query)
            .populate('farmer_id', 'name phone address pincode')
            .sort(sortOption);
            
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('farmer_id', 'name phone address pincode');
            
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createProduct,
    getMyProducts,
    updateProduct,
    deleteProduct,
    getProducts,
    getProductById
};
