const express = require('express');
const router = express.Router();

// GET /api/categories
router.get('/', (req, res) => {
  res.json({ message: 'Get all categories' });
});

// GET /api/categories/:id
router.get('/:id', (req, res) => {
  res.json({ message: `Get category ${req.params.id}` });
});

module.exports = router;