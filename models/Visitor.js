const mongoose = require('mongoose');
const VisitorSchema = new mongoose.Schema({
  page:   { type: String },
  city:   { type: String },
  device: { type: String },
  action: { type: String, enum: ['pageview','whatsapp_click','inquiry_submit'], default: 'pageview' },
  ip:     { type: String }
}, { timestamps: true });
module.exports = mongoose.model('Visitor', VisitorSchema);