const express = require('express');
const router = express.Router();

// GET /api/products
router.get('/', (req, res) => {
  res.json({ message: 'Get all products' });
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  res.json({ message: `Get product ${req.params.id}` });
});

// POST /api/products
router.post('/', (req, res) => {
  res.json({ message: 'Create product' });
});

module.exports = router;