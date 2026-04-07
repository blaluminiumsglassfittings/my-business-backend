const express = require('express');
const Material = require('../models/Material');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/low', auth, async (req, res) => {
  try {
    const items = await Material.find({ isActive: true, $expr: { $lte: ['$stock', '$minStock'] } });
    res.json(items);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const mat = await Material.findByIdAndUpdate(req.params.id, { stock: req.body.stock, minStock: req.body.minStock }, { new: true });
    res.json({ message: 'Stock update ho gaya!', mat });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;