const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB se connect ho gaya!'))
  .catch((err) => console.log('❌ MongoDB error:', err));

// --- SAARE ROUTES ---
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/settings',     require('./routes/settings'));
app.use('/api/products',     require('./routes/products'));
app.use('/api/gallery',      require('./routes/gallery'));
app.use('/api/inquiries',    require('./routes/inquiries'));
app.use('/api/materials',    require('./routes/materials'));
app.use('/api/billing',      require('./routes/billing'));
app.use('/api/stock',        require('./routes/stock'));
app.use('/api/visitors',     require('./routes/visitors'));
app.use('/api/testimonials', require('./routes/testimonials'));

// ✅ BAS YE EK LINE NAYI JODI HAI (Photos upload karne ke liye)
app.use('/api/projects',     require('./routes/projects')); 

app.get('/', (req, res) => {
  res.json({ message: '✅ Server chal raha hai!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server port ${PORT} pe chal raha hai`);
});