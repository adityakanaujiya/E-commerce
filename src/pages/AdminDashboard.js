import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../api';

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', category: '', image: '' });
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchProducts();
      fetchOrders();
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get('/api/admin/orders');
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post('/api/admin/product', newProduct);
      setNewProduct({ name: '', description: '', price: '', category: '', image: '' });
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/api/admin/product/${editingProduct._id}`, editingProduct);
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await API.delete(`/api/admin/product/${id}`);
        fetchProducts();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (!user || user.role !== 'admin') {
    return <p>Access denied. Admin only.</p>;
  }

  return (
    <div className="container">
      <h1>Admin Dashboard</h1>

      <section>
        <h2>Add New Product</h2>
        <form onSubmit={handleAddProduct}>
          <input name="name" placeholder="Name" value={newProduct.name} onChange={(e) => setNewProduct({...newProduct, name: e.target.value})} required />
          <input name="description" placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({...newProduct, description: e.target.value})} required />
          <input name="price" type="number" placeholder="Price" value={newProduct.price} onChange={(e) => setNewProduct({...newProduct, price: e.target.value})} required />
          <input name="category" placeholder="Category" value={newProduct.category} onChange={(e) => setNewProduct({...newProduct, category: e.target.value})} required />
          <input name="image" placeholder="Image URL" value={newProduct.image} onChange={(e) => setNewProduct({...newProduct, image: e.target.value})} required />
          <button type="submit">Add Product</button>
        </form>
      </section>

      <section>
        <h2>Products</h2>
        <ul>
          {products.map(p => (
            <li key={p._id}>
              {editingProduct && editingProduct._id === p._id ? (
                <form onSubmit={handleUpdateProduct}>
                  <input value={editingProduct.name} onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})} required />
                  <input value={editingProduct.description} onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})} required />
                  <input type="number" value={editingProduct.price} onChange={(e) => setEditingProduct({...editingProduct, price: e.target.value})} required />
                  <input value={editingProduct.category} onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})} required />
                  <input value={editingProduct.image} onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})} required />
                  <button type="submit">Update</button>
                  <button onClick={() => setEditingProduct(null)}>Cancel</button>
                </form>
              ) : (
                <>
                  <strong>{p.name}</strong> - ${p.price}
                  <button onClick={() => setEditingProduct(p)}>Edit</button>
                  <button onClick={() => handleDeleteProduct(p._id)}>Delete</button>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Orders</h2>
        <ul>
          {orders.map(o => (
            <li key={o._id}>
              <strong>Order ID:</strong> {o._id} <br />
              <strong>User:</strong> {o.user.name} ({o.user.email}) <br />
              <strong>Items:</strong>
              <ul>
                {o.items.map(item => (
                  <li key={item._id}>
                    {item.product.name} - Qty: {item.qty} - Price: ${item.price}
                  </li>
                ))}
              </ul>
              <strong>Total:</strong> ${o.total} <br />
              <strong>Status:</strong> {o.status}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
