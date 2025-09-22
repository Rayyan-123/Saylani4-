const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const router = express.Router();

// Add Product
router.post('/', auth, async (req, res) => {
    try {
        const { name, description, price } = req.body;

        // Validate input
        if (!name || !description || !price) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const product = new Product({
            name,
            description,
            price,
            createdBy: req.user._id
        });

        await product.save();
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get All Products
router.get('/', auth, async (req, res) => {
    try {
        const products = await Product.find();
        
        // Log access
        for (let product of products) {
            product.accessLog.push({
                userId: req.user._id,
                accessedAt: new Date()
            });
            await product.save();
        }

        res.json(products);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;