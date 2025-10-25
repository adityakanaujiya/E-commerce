const express = require("express");
const router = express.Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const auth = require("../middleware/auth");
const Order = require("../models/Order");
const Cart = require("../models/Cart");

// Create Stripe checkout session
router.post("/", auth, async (req, res) => {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Cart is empty or invalid." });
  }

  try {
    // Map items for Stripe
    const line_items = items.map((item) => {
      if (!item.product || !item.product.name || !item.product.price) {
        throw new Error("Invalid product data in cart.");
      }
      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: item.product.name,
            images: [`http://localhost:5000${item.product.image || ""}`],
          },
          unit_amount: Math.round(item.product.price * 100), // convert to cents
        },
        quantity: item.quantity || 1,
      };
    });

    // Total price calculation
    const total = items.reduce((acc, item) => {
      return acc + (item.product.price || 0) * (item.quantity || 0);
    }, 0);

    // Create Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cart",
    });

    // Save order in DB
    const order = new Order({
      user: req.user.id,
      items: items.map((item) => ({
        product: item.product._id,
        qty: item.quantity,
        price: item.product.price,
      })),
      total,
      stripeSessionId: session.id,
      status: "pending",
    });
    await order.save();

    // Clear cart after order
    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Checkout error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Stripe webhook for payment success
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.log("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const order = await Order.findOne({ stripeSessionId: session.id });
      if (order) {
        order.status = "paid";
        await order.save();
      }
    }

    res.json({ received: true });
  }
);

module.exports = router;
