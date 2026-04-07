const mongoose = require('mongoose');
const TestimonialSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  city:         { type: String },
  review:       { type: String, required: true },
  rating:       { type: Number, min: 1, max: 5, default: 5 },
  isVisible:    { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Testimonial', TestimonialSchema);