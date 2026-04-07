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