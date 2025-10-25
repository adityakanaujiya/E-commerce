const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get current user's cart
router.get('/', auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    if(!cart) cart = await Cart.create({ user: req.user.id, items: [] });
    res.json(cart);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
});

// Add product to cart
router.post('/add', auth, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if(!productId) return res.status(400).json({ message: 'Product ID is required' });

    const product = await Product.findById(productId);
    if(!product) return res.status(404).json({ message: 'Product not found' });

    let cart = await Cart.findOne({ user: req.user.id });
    if(!cart) cart = await Cart.create({ user: req.user.id, items: [] });

    const existingItem = cart.items.find(i => i.product.toString() === productId);
    if(existingItem) {
      existingItem.quantity += quantity || 1;
    } else {
      cart.items.push({ product: productId, quantity: quantity || 1 });
    }

    await cart.save();
    cart = await cart.populate('items.product');
    res.json(cart);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove product from cart
router.post('/remove', auth, async (req, res) => {
  try {
    const { productId } = req.body;
    let cart = await Cart.findOne({ user: req.user.id });
    if(!cart) return res.status(400).json({ message: 'Cart not found' });

    cart.items = cart.items.filter(i => i.product.toString() !== productId);
    await cart.save();
    cart = await cart.populate('items.product');
    res.json(cart);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
});

// Update quantity
router.post('/update', auth, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    let cart = await Cart.findOne({ user: req.user.id });
    if(!cart) return res.status(400).json({ message: 'Cart not found' });

    const item = cart.items.find(i => i.product.toString() === productId);
    if(!item) return res.status(404).json({ message: 'Item not found' });

    item.quantity = quantity;
    await cart.save();
    cart = await cart.populate('items.product');
    res.json(cart);
  } catch(err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
