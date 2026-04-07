const express = require('express');
const Settings = require('../models/Settings');
const auth = require('../middleware/auth');
const { uploadGeneral } = require('../config/cloudinary');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    let s = await Settings.findOne();
    if (!s) s = await Settings.create({});
    const pub = s.toObject();
    delete pub.razorpaySecret;
    res.json(pub);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.get('/admin', auth, async (req, res) => {
  try {
    let s = await Settings.findOne();
    if (!s) s = await Settings.create({});
    res.json(s);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.put('/', auth, async (req, res) => {
  try {
    let s = await Settings.findOne();
    if (!s) s = new Settings();
    Object.assign(s, req.body);
    await s.save();
    res.json({ message: 'Settings save ho gayi!', s });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/logo', auth, uploadGeneral.single('logo'), async (req, res) => {
  try {
    const s = await Settings.findOne() || new Settings();
    s.logoUrl = req.file.path;
    await s.save();
    res.json({ message: 'Logo upload ho gaya!', url: req.file.path });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/upi-qr', auth, uploadGeneral.single('qr'), async (req, res) => {
  try {
    const s = await Settings.findOne() || new Settings();
    s.upiQrUrl = req.file.path;
    await s.save();
    res.json({ message: 'QR Code upload ho gaya!', url: req.file.path });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/payment-toggle', auth, async (req, res) => {
  try {
    const s = await Settings.findOne() || new Settings();
    s.paymentEnabled = !s.paymentEnabled;
    await s.save();
    res.json({ message: "Payment " + (s.paymentEnabled ? 'ON' : 'OFF') + " ho gaya!", paymentEnabled: s.paymentEnabled });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/stock-toggle', auth, async (req, res) => {
  try {
    const s = await Settings.findOne() || new Settings();
    s.stockEnabled = !s.stockEnabled;
    await s.save();
    res.json({ message: "Stock " + (s.stockEnabled ? 'ON' : 'OFF') + " ho gaya!", stockEnabled: s.stockEnabled });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;