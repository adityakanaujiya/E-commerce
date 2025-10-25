const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

async function seed(){
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  const sample = [
    { title: 'Wireless Headphones', description: 'Bluetooth over-ear...', price: 59.99, category: 'Electronics', tags:['wireless','audio'], stock: 30 },
    { title: 'Running Shoes', description: 'Lightweight running shoes...', price: 79.99, category: 'Sports', tags:['shoes','running'], stock: 20 },
    // add many...
  ];
  await Product.insertMany(sample);
  console.log('seeded');
  process.exit();
}
seed();
