const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const { uploadProduct } = require('../config/cloudinary');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = { isVisible: true };
    if (req.query.category) filter.category = req.query.category;
    const products = await Product.find(filter).sort('-createdAt');
    res.json(products);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.get('/admin', auth, async (req, res) => {
  try {
    const products = await Product.find().sort('-createdAt');
    res.json(products);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/', auth, uploadProduct.array('photos', 6), async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    const photos = (req.files || []).map(f => ({ url: f.path, publicId: f.filename }));
    const product = new Product({ ...data, photos });
    await product.save();
    res.json({ message: 'Product add ho gaya!', product });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.put('/:id', auth, uploadProduct.array('photos', 6), async (req, res) => {
  try {
    const data = JSON.parse(req.body.data || '{}');
    const newPhotos = (req.files || []).map(f => ({ url: f.path, publicId: f.filename }));
    if (newPhotos.length > 0) data.photos = newPhotos;
    const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json({ message: 'Product update ho gaya!', product });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    product.isVisible = !product.isVisible;
    await product.save();
    res.json({ message: 'Toggle ho gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product delete ho gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;