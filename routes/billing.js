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