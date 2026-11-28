
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Package
} from "lucide-react";

import "./Products.css";

const API = "http://localhost:8081/api/products";

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    price: ""
  };

  const [form, setForm] = useState(emptyForm);

  // Load all products
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Products load झाले नाहीत.");
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Search products by name
  const handleSearch = async (value) => {
    setSearch(value);

    try {
      if (!value.trim()) {
        await loadProducts();
        return;
      }

      const response = await fetch(
        `${API}/search?name=${encodeURIComponent(value)}`
      );

      if (!response.ok) {
        throw new Error("Product search करता आले नाही.");
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
      setError("");

    } catch (err) {
      setError(err.message);
    }
  };

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Open Add Product form
  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
  };

  // Open Edit Product form
  const openEditForm = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      price: product.price ?? ""
    });

    setShowForm(true);
  };

  // Add or Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Product name आवश्यक आहे.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      setError("Valid product price टाका.");
      return;
    }

    try {
      setError("");

      const url = editingId
        ? `${API}/${editingId}`
        : API;

      const method = editingId ? "PUT" : "POST";

      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        quantity: 1
      };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(
          editingId
            ? "Product update करता आला नाही."
            : "Product add करता आला नाही."
        );
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditingId(null);
      setSearch("");

      await loadProducts();

    } catch (err) {
      setError(err.message);
    }
  };

  // Delete Product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "हा Product delete करायचा आहे का?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error(
          "Product delete करता आला नाही."
        );
      }

      await loadProducts();

    } catch (err) {
      setError(err.message);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <div className="products-page">

      <div className="products-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your shop products and prices</p>
        </div>

        <button
          className="add-product-btn"
          onClick={openAddForm}
        >
          <Plus size={19} />
          Add Product
        </button>
      </div>

      {/* Summary */}
      <div className="product-summary">
        <div className="product-summary-icon">
          <Package size={25} />
        </div>

        <div>
          <p>Total Products</p>
          <h2>{products.length}</h2>
        </div>
      </div>

      {/* Product Table */}
      <div className="products-table-card">

        <div className="product-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search product by name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        {error && (
          <div className="product-error">
            {error}
          </div>
        )}

        {loading ? (
          <p className="product-message">
            Loading products...
          </p>
        ) : (
          <div className="product-table-wrapper">

            <table className="product-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>Unit</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.length > 0 ? (
                  products.map((product) => (
                    <tr key={product.id}>

                      <td>#{product.id}</td>

                      <td className="product-name">
                        {product.name}
                      </td>

                      <td>
                        <span className="product-unit">
                          {product.unit || "-"}
                        </span>
                      </td>

                      <td className="product-price">
                        ₹{Number(product.price || 0).toFixed(2)}
                      </td>

                      <td>
                        <span
                          className={
                            product.active
                              ? "product-status active"
                              : "product-status inactive"
                          }
                        >
                          {product.active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        {formatDate(product.createdAt)}
                      </td>

                      <td>
                        <div className="product-actions">

                          <button
                            className="edit-btn"
                            title="Edit Product"
                            onClick={() => openEditForm(product)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="delete-btn"
                            title="Delete Product"
                            onClick={() => handleDelete(product.id)}
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="product-message">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="product-modal-overlay">

          <div className="product-modal">

            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Product" : "Add Product"}
                </h2>

                <p>Enter product details below</p>
              </div>

              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Product Name *</label>

              <input
                type="text"
                name="name"
                placeholder="Example: Milk, Sugar, Rice"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Price *</label>

              <input
                type="number"
                name="price"
                placeholder="Enter product price"
                value={form.price}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                required
              />

              <div className="product-unit-info">
                <strong>Unit:</strong> Automatically assigned by Backend

                <p>
                  Milk / Oil → LITRE | Sugar / Rice / Wheat → KG | Soap / Pen → PIECE
                </p>
              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-btn"
                >
                  {editingId ? "Update Product" : "Save Product"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Products;
