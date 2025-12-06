const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get all suppliers
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM suppliers`);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get a supplier by ID with product count
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const supplier = await pool.query(`SELECT * FROM suppliers WHERE id=$1`, [id]);

        if (supplier.rows.length === 0)
            return res.status(404).json({ message: 'Supplier not found' });

        const count = await pool.query(
            `SELECT COUNT(*) FROM products WHERE supplier_id=$1`, [id]
        );

        res.json({
            ...supplier.rows[0],
            product_count: parseInt(count.rows[0].count)
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a new supplier
router.post('/', async (req, res) => {
    try {
        const { name, contact_person, email, phone, country } = req.body;
        const result = await pool.query(`
            INSERT INTO suppliers (name, contact_person, email, phone, country)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [name, contact_person, email, phone, country]);

        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update a supplier by ID
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, contact_person, email, phone, country } = req.body;

        const result = await pool.query(`
            UPDATE suppliers
            SET name=$1, contact_person=$2, email=$3, phone=$4, country=$5
            WHERE id=$6
            RETURNING *
        `, [name, contact_person, email, phone, country, id]);

        if (result.rows.length === 0)
            return res.status(404).json({ message: 'Supplier not found' });

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a supplier by ID
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            DELETE FROM suppliers
            WHERE id=$1
            RETURNING *
        `, [id]);

        if (result.rows.length === 0)
            return res.status(404).json({ message: 'Supplier not found' });

        res.json({ message: 'Supplier deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all products of a supplier
router.get('/:id/products', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`SELECT * FROM products WHERE supplier_id=$1`, [id]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
