import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "./context/AuthContext";
import { CartContext } from "./context/CartContext";
import "./Home.css";

export default function Home() {
  const { user, login, logout } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setProducts(data);
          setFilteredProducts(data);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    let result = products;
    if (category !== "All") result = result.filter(p => p.category === category);
    if (search.trim() !== "")
      result = result.filter(
        p => p.name && p.name.toLowerCase().includes(search.toLowerCase())
      );
    setFilteredProducts(result);
  }, [search, category, products]);

  return (
    <div className="container">
      <header style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <h1>🛍️ E-Commerce Store</h1>
        <div>
          {!user ? (
            <>
              <Link to="/login" style={{ marginRight: "10px" }}><button>Login</button></Link>
              <Link to="/register"><button>Register</button></Link>
            </>
          ) : (
            <>
              <span>Welcome, {user.name}!</span>
              <button onClick={logout} style={{ marginLeft: "10px" }}>Logout</button>
            </>
          )}
        </div>
      </header>

      <div className="filters" style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Audio">Audio</option>
          <option value="Fashion">Fashion</option>
          <option value="Home">Home</option>
          <option value="Accessories">Accessories</option>
        </select>
      </div>

      <div className="grid" style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {filteredProducts.length > 0 ? (
          filteredProducts.map((p) => (
            <div key={p._id} className="card" style={{ border: "1px solid #ccc", padding: "10px", borderRadius: "8px", width: "200px" }}>
              <img
                src={p.image ? `http://localhost:5000${p.image}` : "https://via.placeholder.com/150"}
                alt={p.name || "Unnamed Product"}
                width="180"
                style={{ borderRadius: "8px" }}
              />
              <h3>{p.name || "Unnamed Product"}</h3>
              <p>{p.description}</p>
              <p className="price">💲{p.price}</p>
              <p className="category">{p.category}</p>
              <button
                onClick={() => {
                  if (!user) return alert("Please login first");
                  addToCart(p._id, 1);
                }}
              >
                Add to Cart
              </button>
            </div>
          ))
        ) : (
          <p>No products found.</p>
        )}
      </div>
    </div>
  );
}
