const express = require('express');
const Gallery = require('../models/Gallery');
const auth = require('../middleware/auth');
const { uploadGallery } = require('../config/cloudinary');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = { isVisible: true };
    if (req.query.category) filter.category = req.query.category;
    const items = await Gallery.find(filter).sort('-createdAt');
    res.json(items);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.get('/admin', auth, async (req, res) => {
  try {
    const items = await Gallery.find().sort('-createdAt');
    res.json(items);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/', auth, uploadGallery.single('photo'), async (req, res) => {
  try {
    const item = new Gallery({
      photoUrl: req.file.path,
      publicId: req.file.filename,
      caption:  req.body.caption,
      category: req.body.category
    });
    await item.save();
    res.json({ message: 'Photo add ho gayi!', item });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    item.isVisible = !item.isVisible;
    await item.save();
    res.json({ message: 'Toggle ho gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ message: 'Delete ho gayi!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;