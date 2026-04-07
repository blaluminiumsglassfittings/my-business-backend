const express = require('express');
const Testimonial = require('../models/Testimonial');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const items = await Testimonial.find({ isVisible: true }).sort('-createdAt');
    res.json(items);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.get('/admin', auth, async (req, res) => {
  try {
    const items = await Testimonial.find().sort('-createdAt');
    res.json(items);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const t = new Testimonial(req.body);
    await t.save();
    res.json({ message: 'Testimonial add ho gaya!', t });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const t = await Testimonial.findById(req.params.id);
    t.isVisible = !t.isVisible;
    await t.save();
    res.json({ message: 'Toggle ho gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ message: 'Delete ho gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;