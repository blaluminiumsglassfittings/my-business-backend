const mongoose = require('mongoose');

const MaterialSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  category:  { 
    type: String, 
    enum: ['aluminum','glass','steel','hardware','other'], 
    required: true 
  },
  unit:      { 
    type: String, 
    enum: ['sqft','feet','meter','piece'], 
    required: true 
  },
  gauge:     { type: String },
  rate:      { type: Number, required: true },
  stock:     { type: Number, default: 0 },
  minStock:  { type: Number, default: 10 },
  isActive:  { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Material', MaterialSchema);