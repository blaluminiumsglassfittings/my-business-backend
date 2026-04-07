const mongoose = require('mongoose');

const InquirySchema = new mongoose.Schema({
  name:              { type: String, required: true },
  phone:             { type: String, required: true },
  city:              { type: String },
  productCategory:   { type: String },
  size:              { type: String },
  note:              { type: String },
  photoUrl:          { type: String },
  paymentScreenshot: { type: String },
  status:            { 
    type: String, 
    enum: ['nayi','pending','complete'], 
    default: 'nayi' 
  },
  notifiedAdmin: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Inquiry', InquirySchema);