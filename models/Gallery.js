const mongoose = require('mongoose');

const GallerySchema = new mongoose.Schema({
  photoUrl:  { type: String, required: true },
  publicId:  { type: String },
  caption:   { type: String },
  category:  { 
    type: String, 
    enum: ['aluminum-windows','aluminum-doors','glass','steel-railings','sliding'] 
  },
  isVisible: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Gallery', GallerySchema);