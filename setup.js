const fs = require('fs');
const path = require('path');

const files = {

'models/Visitor.js': `
const mongoose = require('mongoose');
const VisitorSchema = new mongoose.Schema({
  page:   { type: String },
  city:   { type: String },
  device: { type: String },
  action: { type: String, enum: ['pageview','whatsapp_click','inquiry_submit'], default: 'pageview' },
  ip:     { type: String }
}, { timestamps: true });
module.exports = mongoose.model('Visitor', VisitorSchema);
`,

'models/Testimonial.js': `
const mongoose = require('mongoose');
const TestimonialSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  city:         { type: String },
  review:       { type: String, required: true },
  rating:       { type: Number, min: 1, max: 5, default: 5 },
  isVisible:    { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Testimonial', TestimonialSchema);
`,

'routes/auth.js': `
const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ message: 'Username galat hai' });
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Password galat hai' });
    const token = jwt.sign({ id: admin._id, username: admin.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, message: 'Login ho gaye!' });
  } catch (err) { res.status(500).json({ message: 'Server error', err }); }
});

router.post('/setup', async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) return res.status(400).json({ message: 'Admin pehle se ban chuka hai' });
    const { username, password } = req.body;
    const admin = new Admin({ username, password });
    await admin.save();
    res.json({ message: 'Admin ban gaya!' });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.get('/verify', auth, (req, res) => {
  res.json({ valid: true, admin: req.admin });
});

module.exports = router;
`,

'routes/settings.js': `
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
`,

'routes/products.js': `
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
`,

'routes/gallery.js': `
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
`,

'routes/inquiries.js': `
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
    const msg = encodeURIComponent("Nayi Inquiry!\\n\\nNaam: " + inquiry.name + "\\nPhone: " + inquiry.phone + "\\nCity: " + (inquiry.city||'-') + "\\nProduct: " + (inquiry.productCategory||'-') + "\\nSize: " + (inquiry.size||'-') + "\\nNote: " + (inquiry.note||'-'));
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
`,

'routes/materials.js': `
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
`,

'routes/billing.js': `
const express = require('express');
const Bill = require('../models/Bill');
const Material = require('../models/Material');
const Settings = require('../models/Settings');
const auth = require('../middleware/auth');
const router = express.Router();

async function generateBillNo() {
  const count = await Bill.countDocuments();
  const date = new Date();
  return "BILL-" + date.getFullYear() + String(date.getMonth()+1).padStart(2,'0') + "-" + String(count+1).padStart(4,'0');
}

router.get('/', auth, async (req, res) => {
  try {
    const bills = await Bill.find().sort('-createdAt');
    res.json(bills);
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const { customerName, customerPhone, items, gstEnabled, gstPercent, notes } = req.body;
    let subtotal = 0;
    const processedItems = [];
    for (const item of items) {
      const material = await Material.findById(item.materialId);
      if (!material) continue;
      const amount = material.rate * item.quantity;
      subtotal += amount;
      processedItems.push({ materialId: material._id, materialName: material.name, unit: material.unit, quantity: item.quantity, rate: material.rate, amount });
    }
    const gstAmt = gstEnabled ? (subtotal * (gstPercent || 18)) / 100 : 0;
    const total = subtotal + gstAmt;
    const billNo = await generateBillNo();
    const bill = new Bill({ billNumber: billNo, customerName, customerPhone, items: processedItems, subtotal, gstEnabled: gstEnabled||false, gstPercent: gstEnabled?(gstPercent||18):0, gstAmount: gstAmt, totalAmount: total, notes });
    await bill.save();
    const settings = await Settings.findOne();
    if (settings?.stockEnabled) {
      for (const item of processedItems) {
        await Material.findByIdAndUpdate(item.materialId, { $inc: { stock: -item.quantity } });
      }
    }
    res.json({ message: 'Bill ban gaya!', bill });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.patch('/:id/status', auth, async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ message: 'Status update!', bill });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

router.post('/calculate', auth, async (req, res) => {
  try {
    const { items } = req.body;
    let total = 0;
    const result = [];
    for (const item of items) {
      const mat = await Material.findById(item.materialId);
      if (!mat) continue;
      const amount = mat.rate * item.quantity;
      total += amount;
      result.push({ name: mat.name, unit: mat.unit, quantity: item.quantity, rate: mat.rate, amount });
    }
    res.json({ items: result, total });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;
`,

'routes/stock.js': `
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
`,

'routes/visitors.js': `
const express = require('express');
const Visitor = require('../models/Visitor');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    await Visitor.create({ page: req.body.page||'/', device: req.headers['user-agent']?.includes('Mobile')?'mobile':'desktop', action: req.body.action||'pageview', ip: req.ip });
    res.json({ ok: true });
  } catch { res.json({ ok: false }); }
});

router.post('/whatsapp', async (req, res) => {
  try {
    await Visitor.create({ action: 'whatsapp_click', page: req.body.page||'unknown' });
    res.json({ ok: true });
  } catch { res.json({ ok: false }); }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const todayCount    = await Visitor.countDocuments({ createdAt: { $gte: today }, action: 'pageview' });
    const waClicks      = await Visitor.countDocuments({ action: 'whatsapp_click' });
    const inquiryCount  = await Visitor.countDocuments({ action: 'inquiry_submit' });
    const totalVisitors = await Visitor.countDocuments({ action: 'pageview' });
    const pageStats     = await Visitor.aggregate([{ $match: { action: 'pageview' } }, { $group: { _id: '$page', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]);
    res.json({ todayCount, waClicks, inquiryCount, totalVisitors, pageStats });
  } catch (err) { res.status(500).json({ message: 'Error', err }); }
});

module.exports = router;
`,

'routes/testimonials.js': `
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
`

};

// Saari files banao
let count = 0;
for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content.trim(), 'utf8');
  console.log('✅ Bani:', filePath);
  count++;
}

console.log('\n🎉 Sab ho gaya! Total', count, 'files ban gayi!');
console.log('Ab Command Prompt mein chalao: node server.js');