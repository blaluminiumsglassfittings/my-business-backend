const express = require('express');
const Inquiry = require('../models/Inquiry');
const Visitor = require('../models/Visitor');
const Settings = require('../models/Settings');
const auth = require('../middleware/auth');
const { uploadInquiry } = require('../config/cloudinary');
const router = express.Router();

router.post('/', uploadInquiry.single('photo'), async (req, res) => {
  try {
    const inquiry = new Inquiry({
      name:            req.body.name,
      phone:           req.body.phone,
      city:            req.body.city,
      productCategory: req.body.productCategory,
      size:            req.body.size,
      note:            req.body.note,
      photoUrl:        req.file?.path || ''
    });
    await inquiry.save();
    await Visitor.create({ action: 'inquiry_submit', page: 'inquiry-form' });
    const settings = await Settings.findOne();
    const waNumber = settings?.whatsappNumber || process.env.ADMIN_WHATSAPP;
    const msg = encodeURIComponent("Nayi Inquiry!\n\nNaam: " + inquiry.name + "\nPhone: " + inquiry.phone + "\nCity: " + (inquiry.city||'-') + "\nProduct: " + (inquiry.productCategory||'-') + "\nSize: " + (inquiry.size||'-') + "\nNote: " + (inquiry.note||'-'));
    const waLink = "https://wa.me/" + waNumber + "?text=" + msg;
    res.json({ message: 'Inquiry submit ho gayi!', whatsappLink: waLink, inquiryId: inquiry._id });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/:id/payment', uploadInquiry.single('screenshot'), async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { paymentScreenshot: req.file.path }, { new: true });
    res.json({ message: 'Screenshot upload ho gaya!', inquiry });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const inquiries = await Inquiry.find(filter).sort('-createdAt');
    res.json(inquiries);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id/status', auth, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ message: 'Status update ho gaya!', inquiry });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;