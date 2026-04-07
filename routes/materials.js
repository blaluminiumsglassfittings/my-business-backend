const express = require('express');
const Material = require('../models/Material');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const items = await Material.find({ isActive: true }).sort('category name');
    res.json(items);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const mat = new Material(req.body);
    await mat.save();
    res.json({ message: 'Material add ho gaya!', mat });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const mat = await Material.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'Material update ho gaya!', mat });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const mat = await Material.findById(req.params.id);
    mat.isActive = !mat.isActive;
    await mat.save();
    res.json({ message: 'Toggle ho gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;