
import { useEffect, useState } from "react";
import { Search, Plus, Pencil, Trash2, X, Users } from "lucide-react";
import "./Customers.css";

const API = "http://localhost:8081/api/customers";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    mobile: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);

  // Load all customers
  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Customers load झाले नाहीत.");
      }

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Search customer by name
  const handleSearch = async (value) => {
    setSearch(value);

    try {
      if (!value.trim()) {
        await loadCustomers();
        return;
      }

      const response = await fetch(
        `${API}/search?name=${encodeURIComponent(value)}`
      );

      if (!response.ok) {
        throw new Error("Customer search करता आला नाही.");
      }

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
      setError("");

    } catch (err) {
      setError(err.message);
    }
  };

  // Form input change
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Open Add Customer form
  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // Open Edit Customer form
  const openEditForm = (customer) => {
    setEditingId(customer.id);

    setForm({
      name: customer.name || "",
      mobile: customer.mobile || "",
      address: customer.address || ""
    });

    setShowForm(true);
  };

  // Add or Update customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editingId
        ? `${API}/${editingId}`
        : API;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        throw new Error(
          editingId
            ? "Customer update करता आला नाही."
            : "Customer add करता आला नाही."
        );
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      setSearch("");

      await loadCustomers();

    } catch (err) {
      setError(err.message);
    }
  };

  // Delete customer
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "हा Customer delete करायचा आहे का?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error(
          "Customer delete करता आला नाही. या Customer चे Bill जोडलेले असू शकते."
        );
      }

      await loadCustomers();

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="customers-page">

      {/* Page Heading */}
      <div className="customers-heading">
        <div>
          <h1>Customers</h1>
          <p>Manage your shop customers</p>
        </div>

        <button
          className="add-customer-btn"
          onClick={openAddForm}
        >
          <Plus size={19} />
          Add Customer
        </button>
      </div>

      {/* Customer Summary */}
      <div className="customer-summary">
        <div className="customer-summary-icon">
          <Users size={25} />
        </div>

        <div>
          <p>Total Customers</p>
          <h2>{customers.length}</h2>
        </div>
      </div>

      {/* Customer Table */}
      <div className="customers-table-card">

        {/* Search */}
        <div className="customer-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search customer by name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        {error && (
          <div className="customer-error">
            {error}
          </div>
        )}

        {loading ? (
          <p className="customer-message">
            Loading customers...
          </p>
        ) : (
          <div className="customer-table-wrapper">

            <table className="customer-table">
              <thead>
                <tr>
                  <th>Customer Code</th>
                  <th>Customer Name</th>
                  <th>Mobile</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.length > 0 ? (
                  customers.map((customer) => (
                    <tr key={customer.id}>

                      <td>
                        <span className="customer-code">
                          {customer.customerCode || "-"}
                        </span>
                      </td>

                      <td className="customer-name">
                        {customer.name}
                      </td>

                      <td>
                        {customer.mobile || "-"}
                      </td>

                      <td>
                        {customer.address || "-"}
                      </td>

                      <td>
                        <div className="customer-actions">

                          <button
                            className="edit-btn"
                            title="Edit Customer"
                            onClick={() => openEditForm(customer)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="delete-btn"
                            title="Delete Customer"
                            onClick={() => handleDelete(customer.id)}
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="customer-message">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        )}
      </div>

      {/* Add / Edit Customer Modal */}
      {showForm && (
        <div className="customer-modal-overlay">

          <div className="customer-modal">

            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Customer" : "Add Customer"}
                </h2>

                <p>Enter customer details below</p>
              </div>

              <button
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Customer Name *</label>

              <input
                type="text"
                name="name"
                placeholder="Enter customer name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Mobile Number</label>

              <input
                type="tel"
                name="mobile"
                placeholder="Enter mobile number"
                value={form.mobile}
                onChange={handleChange}
              />

              <label>Address</label>

              <textarea
                name="address"
                placeholder="Enter customer address"
                value={form.address}
                onChange={handleChange}
                rows="3"
              />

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
                  className="save-customer-btn"
                >
                  {editingId ? "Update Customer" : "Save Customer"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Customers;
