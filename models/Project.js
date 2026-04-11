const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true }, // Photo ka naam (e.g., Sliding Window)
  imageUrl: { type: String, required: true }, // Cloudinary ka link
  createdAt: { type: Date, default: Date.now } // Date apne aap aayegi
});

module.exports = mongoose.model('Project', projectSchema);