const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Product = require('../models/Product');

router.post('/product', auth, admin, async (req,res)=>{
  const p = new Product(req.body);
  await p.save();
  res.json(p);
});

router.put('/product/:id', auth, admin, async (req,res)=>{
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(p);
});

router.delete('/product/:id', auth, admin, async (req,res)=>{
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'deleted' });
});

router.get('/orders', auth, admin, async (req,res)=>{
  const Order = require('../models/Order');
  const orders = await Order.find().populate('user').populate('items.product');
  res.json(orders);
});

module.exports = router;
