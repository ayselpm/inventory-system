const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get all products with supplier info
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                p.id, p.name, p.quantity, p.price, p.category,
                s.id AS supplier_id, s.name AS supplier_name,
                s.email, s.phone, s.country
            FROM products p
            LEFT JOIN suppliers s
                ON p.supplier_id = s.id
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get a product by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT 
                p.id, p.name, p.quantity, p.price, p.category,
                s.id AS supplier_id, s.name AS supplier_name,
                s.email, s.phone, s.country
            FROM products p
            LEFT JOIN suppliers s
                ON p.supplier_id = s.id
            WHERE p.id = $1
        `, [id]);

        if (result.rows.length === 0)
            return res.status(404).json({ message: 'Product not found' });

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a new product
router.post('/', async (req, res) => {
    try {
        const { name, quantity, price, category, supplier_id } = req.body;
        const result = await pool.query(`
            INSERT INTO products (name, quantity, price, category, supplier_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [name, quantity, price, category, supplier_id]);

        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update a product by ID
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, quantity, price, category, supplier_id } = req.body;

        const result = await pool.query(`
            UPDATE products
            SET name=$1, quantity=$2, price=$3, category=$4, supplier_id=$5
            WHERE id=$6
            RETURNING *
        `, [name, quantity, price, category, supplier_id, id]);

        if (result.rows.length === 0)
            return res.status(404).json({ message: 'Product not found' });

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a product by ID
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            DELETE FROM products
            WHERE id=$1
            RETURNING *
        `, [id]);

        if (result.rows.length === 0)
            return res.status(404).json({ message: 'Product not found' });

        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
