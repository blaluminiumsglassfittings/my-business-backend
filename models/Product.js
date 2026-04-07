const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  category:   { 
    type: String, 
    enum: ['aluminum-windows','aluminum-doors','glass','steel-railings','sliding'], 
    required: true 
  },
  description:{ type: String },
  photos:     [{ url: String, publicId: String }],
  styles:     [String],
  sizes:      [String],
  finishes:   [{ name: String, color: String }],
  glassTypes: [String],
  priceRange: { min: Number, max: Number },
  forWhom:    [{ type: String, enum: ['ghar','dukan','office'] }],
  isVisible:  { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);