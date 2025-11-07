import { useEffect, useState } from "react";
import API from "../axios";
import "./Products.css";

export default function Products() {
  const [products, setProducts] = useState([]);

  useEffect(() => { API.get("/products").then(res => setProducts(res.data)); }, []);

  return (
    <div className="products-container">
      <h2>All Products</h2>
      <div className="products-grid">
        {products.map(p => (
          <div key={p._id} className="products-card">
            <strong>{p.name}</strong> - ${p.price}
            <p>{p.description}</p>
            <p className="products-user">by {p.user?.username || "Unknown"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
