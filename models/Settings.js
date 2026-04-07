const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  businessName:    { type: String, default: 'Aapki Dukan' },
  tagline:         { type: String, default: 'Quality Ka Bharosa' },
  logoUrl:         { type: String, default: '' },
  aboutUs:         { type: String, default: '' },
  whatsappNumber:  { type: String, default: '' },
  phoneNumber:     { type: String, default: '' },
  address:         { type: String, default: '' },
  googleMapsLink:  { type: String, default: '' },
  facebook:        { type: String, default: '' },
  instagram:       { type: String, default: '' },
  youtube:         { type: String, default: '' },
  yearsExperience: { type: Number, default: 5 },
  projectsDone:    { type: Number, default: 100 },
  warrantyText:    { type: String, default: 'Hamari quality pe bharosa rakhen' },
  seoTitle:        { type: String, default: '' },
  seoDescription:  { type: String, default: '' },
  primaryColor:    { type: String, default: '#4f8ef7' },
  footerText:      { type: String, default: '' },
  upiId:           { type: String, default: '' },
  upiQrUrl:        { type: String, default: '' },
  razorpayKeyId:   { type: String, default: '' },
  razorpaySecret:  { type: String, default: '' },
  paymentEnabled:  { type: Boolean, default: false },
  stockEnabled:    { type: Boolean, default: false },
  estimatorRanges: {
    aluminum: {
      min: { type: Number, default: 350 },
      max: { type: Number, default: 600 }
    },
    glass: {
      min: { type: Number, default: 200 },
      max: { type: Number, default: 450 }
    },
    steel: {
      min: { type: Number, default: 300 },
      max: { type: Number, default: 550 }
    },
    sliding: {
      min: { type: Number, default: 400 },
      max: { type: Number, default: 700 }
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', SettingsSchema);