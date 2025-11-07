import { useState, useEffect } from "react";
import API from "../axios"; // make sure axios instance is setup with baseURL
import "./Dashboard.css";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", price: "" });
  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("token"); // JWT token

  // Fetch user's products
  const fetchProducts = async () => {
    try {
      const res = await API.get("/products"); // get all products
      const userId = JSON.parse(atob(token.split('.')[1])).id; // extract user id from token
      setProducts(res.data.filter(p => p.user && p.user._id === userId));
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return alert("Login required");

    try {
      if (editId) {
        // update product
        await API.put(`/products/${editId}`, form, { headers: { Authorization: `Bearer ${token}` } });
        setEditId(null);
      } else {
        // add new product
        await API.post("/products", form, { headers: { Authorization: `Bearer ${token}` } });
      }

      setForm({ name: "", description: "", price: "" });
      fetchProducts(); // refresh product list
    } catch (err) {
      alert(err.response.data.msg || "Error adding product");
    }
  };

  // Edit a product
  const handleEdit = (p) => {
    setForm({ name: p.name, description: p.description, price: p.price });
    setEditId(p._id);
  };

  // Delete a product
  const handleDelete = async (id) => {
    try {
      await API.delete(`/products/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchProducts();
    } catch (err) {
      alert(err.response.data.msg || "Error deleting product");
    }
  };

  return (
    <div className="dashboard-container">
      <form className="dashboard-form" onSubmit={handleSubmit}>
        <h2>{editId ? "Update" : "Add"} Product</h2>
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required />
        <button type="submit">{editId ? "Update" : "Add"} Product</button>
      </form>

      <h3>Your Products</h3>
      <div className="product-list">
        {products.map(p => (
          <div key={p._id} className="product-card">
            <strong>{p.name}</strong> - ${p.price}
            <p>{p.description}</p>
            <div className="product-actions">
              <button className="edit" onClick={() => handleEdit(p)}>Edit</button>
              <button className="delete" onClick={() => handleDelete(p._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
