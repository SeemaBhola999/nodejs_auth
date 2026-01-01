const express = require('express');
const router = express.Router();

// GET /api/artists
router.get('/', (req, res) => {
  res.json({ message: 'Get all artists' });
});

// GET /api/artists/:id
router.get('/:id', (req, res) => {
  res.json({ message: `Get artist ${req.params.id}` });
});

// POST /api/artists
router.post('/', (req, res) => {
  res.json({ message: 'Create artist' });
});

module.exports = router;