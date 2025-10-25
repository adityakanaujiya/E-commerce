import React, { useContext, useState } from "react";
import { CartContext } from "./context/CartContext";
import { AuthContext } from "./context/AuthContext";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  if (!user) return <p>Please login to view your cart.</p>;
  if (!cart || !cart.items || cart.items.length === 0) return <p>Your cart is empty.</p>;

  // Filter valid products
  const validItems = cart.items.filter(item => item.product);

  const totalPrice = validItems.reduce(
    (acc, item) => acc + (item.product.price || 0) * (item.quantity || 0),
    0
  );

  const checkout = async () => {
    if (!validItems.length) return alert("No valid products in your cart.");
    setIsCheckingOut(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: validItems.map(item => ({
            product: item.product,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      console.log("Checkout response:", data);

      if (data.url) {
        window.location.href = data.url; // Redirect to Stripe
      } else {
        alert("Checkout failed: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Checkout error. Check console for details.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="container">
      <h1>🛒 Your Cart</h1>

      <ul className="cart-list" style={{ listStyle: "none", padding: 0 }}>
        {validItems.map((item) => (
          <li key={item.product._id} className="cart-item" style={{ display: "flex", marginBottom: "20px", alignItems: "center", border: "1px solid #ccc", borderRadius: "10px", padding: "10px" }}>
            <img
              src={item.product.image ? `http://localhost:5000${item.product.image}` : "https://via.placeholder.com/120"}
              alt={item.product.name || "Unnamed Product"}
              width="100"
              style={{ borderRadius: "10px", marginRight: "15px" }}
            />
            <div className="cart-item-info" style={{ flex: 1 }}>
              <strong>{item.product.name || "Unnamed Product"}</strong>
              <p>${item.product.price || 0} × {item.quantity || 0}</p>
              <div style={{ display: "flex", gap: "10px", marginTop: "5px" }}>
                <button onClick={() => updateQuantity(item.product._id, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                <button onClick={() => updateQuantity(item.product._id, item.quantity + 1)}>+</button>
                <button onClick={() => removeFromCart(item.product._id)}>Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <h3>Total: ${totalPrice.toFixed(2)}</h3>
      <button
        onClick={checkout}
        disabled={isCheckingOut || !validItems.length}
        style={{ padding: "10px 20px", fontSize: "16px", borderRadius: "5px", cursor: "pointer" }}
      >
        {isCheckingOut ? "Processing..." : "Checkout"}
      </button>
    </div>
  );
}
