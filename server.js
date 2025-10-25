const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const adminRoutes = require('./routes/admin');
const recommendRoutes = require('./routes/recommend');
const checkoutRoutes = require('./routes/checkout');

const app = express();

// Body parsers
app.use(express.json()); // for application/json
app.use('/api/checkout/webhook', express.raw({ type: 'application/json' }));

// CORS
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));

// Serve static images
app.use('/images', express.static('public/images'));

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('Mongo connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/recommend', recommendRoutes);
app.use('/api/checkout', checkoutRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
