import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./Home";
import Cart from "./Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import Success from "./pages/Success";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider, CartContext } from "./context/CartContext";
import "./App.css";

function Header() {
  const { cart } = useContext(CartContext);
  return (
    <header className="header">
      <Link to="/" className="logo">🛍️ E-commerce Store</Link>
      <Link to="/cart" className="cart-link">Cart ({cart?.items?.length || 0})</Link>
    </header>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Header />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/success" element={<Success />} />
            <Route path="*" element={<h2>Page Not Found</h2>} />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
