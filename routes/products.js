// routes/products.js

const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); // Make sure path is correct

// GET all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TEMPORARY: Seed sample products
router.get('/seed', async (req, res) => {
  try {
    // Delete existing products
    await Product.deleteMany({});

    // Sample products
    const sampleProducts = [
      // 🖥️ Electronics
      { name: 'Laptop', description: 'Powerful performance laptop', price: 999, category: 'Electronics', image: '/images/laptop.jpg' },
      { name: 'Smartphone', description: 'Latest 5G smartphone', price: 699, category: 'Electronics', image: '/images/phone.jpg' },
      { name: 'Smartwatch', description: 'Track fitness and notifications', price: 249, category: 'Electronics', image: '/images/watch.jpg' },
      { name: 'Tablet', description: 'Portable and fast tablet', price: 499, category: 'Electronics', image: '/images/tablet.jpg' },

      // 🎧 Audio
      { name: 'Headphones', description: 'Noise-cancelling wireless headphones', price: 199, category: 'Audio', image: '/images/headphone.jpg' },
      { name: 'Bluetooth Speaker', description: 'Compact speaker with deep bass', price: 129, category: 'Audio', image: '/images/speaker.jpg' },
      { name: 'Earbuds', description: 'True wireless with mic', price: 99, category: 'Audio', image: '/images/earbuds.jpg' },
      { name: 'Home Theater', description: '5.1 surround sound system', price: 799, category: 'Audio', image: '/images/hometh.jpg' },

      // 👟 Fashion
      { name: 'Running Shoes', description: 'Lightweight and comfortable', price: 89, category: 'Fashion', image: '/images/shoes.jpg' },
      { name: 'Jacket', description: 'Stylish winter jacket', price: 149, category: 'Fashion', image: '/images/jacket.jpg' },
      { name: 'T-shirt', description: 'Cotton unisex t-shirt', price: 25, category: 'Fashion', image: '/images/t-shirt.jpg' },
      { name: 'Sunglasses', description: 'UV protection and modern design', price: 59, category: 'Fashion', image: '/images/sunglasses.jpg' },

      // 🏠 Home
      { name: 'Vacuum Cleaner', description: 'Powerful bagless vacuum', price: 179, category: 'Home', image: '/images/vc.jpg' },
      { name: 'Coffee Maker', description: 'Automatic drip coffee machine', price: 99, category: 'Home', image: '/images/coffee.jpg' },
      { name: 'Air Purifier', description: 'Removes dust and allergens', price: 149, category: 'Home', image: '/images/airpurifier.jpg' },
      { name: 'Iron', description: 'Steam iron for perfect clothes', price: 45, category: 'Home', image: '/images/iron1.jpg' },

      // 💻 Accessories
      { name: 'Keyboard', description: 'Mechanical RGB keyboard', price: 89, category: 'Accessories', image: '/images/keyboard.jpg' },
      { name: 'Mouse', description: 'Ergonomic wireless mouse', price: 49, category: 'Accessories', image: '/images/mouse.jpg' },
      { name: 'Laptop Stand', description: 'Adjustable aluminum stand', price: 39, category: 'Accessories', image: '/images/stand.jpg' },
      { name: 'Backpack', description: 'Waterproof laptop backpack', price: 69, category: 'Accessories', image: '/images/backpack.jpg' },
    ];

    // Insert sample products
    await Product.insertMany(sampleProducts);

    res.json({ message: 'Sample products added successfully!', count: sampleProducts.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
