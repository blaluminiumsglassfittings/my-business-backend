const mongoose = require('mongoose');

const BillItemSchema = new mongoose.Schema({
  materialId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Material' },
  materialName: { type: String },
  unit:         { type: String },
  quantity:     { type: Number },
  rate:         { type: Number },
  amount:       { type: Number }
});

const BillSchema = new mongoose.Schema({
  billNumber:    { type: String, unique: true },
  customerName:  { type: String, required: true },
  customerPhone: { type: String },
  items:         [BillItemSchema],
  subtotal:      { type: Number },
  gstEnabled:    { type: Boolean, default: false },
  gstPercent:    { type: Number, default: 0 },
  gstAmount:     { type: Number, default: 0 },
  totalAmount:   { type: Number },
  notes:         { type: String },
  status:        { 
    type: String, 
    enum: ['draft','sent','paid'], 
    default: 'draft' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Bill', BillSchema);