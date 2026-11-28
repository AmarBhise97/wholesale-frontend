
import { useEffect, useState } from "react";
import { Plus, Trash2, Receipt } from "lucide-react";
import "./CreateBill.css";

const API = "http://localhost:8081/api";

function CreateBill() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [paidAmount, setPaidAmount] = useState("");

  useEffect(() => {
    fetch(`${API}/customers`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => setCustomers(data))
      .catch(() => alert("Unable to load customers"));

    fetch(`${API}/products`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => setProducts(data))
      .catch(() => alert("Unable to load products"));
  }, []);

  const addItem = () => {
    const product = products.find(
      p => String(p.id) === selectedProduct
    );

    const qty = Number(quantity);

    if (!product) {
      alert("Please select a product");
      return;
    }

    if (!Number.isFinite(qty) || qty <= 0) {
      alert("Enter a valid quantity");
      return;
    }

    setItems(prev => [
      ...prev,
      {
        product,
        quantity: qty,
        price: Number(product.price)
      }
    ]);

    setSelectedProduct("");
    setQuantity("1");
  };

  const updateQuantity = (index, value) => {
    const qty = Number(value);

    if (!Number.isFinite(qty) || qty <= 0) return;

    setItems(prev =>
      prev.map((item, i) =>
        i === index ? { ...item, quantity: qty } : item
      )
    );
  };

  const removeItem = index => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  const discount = subtotal * 0.10;
  const finalAmount = subtotal - discount;

  const amountReceived =
    paymentMethod === "CREDIT" ? 0 : Number(paidAmount || 0);

  const remainingAmount = Math.max(
    0,
    finalAmount - amountReceived
  );

  const handlePaymentMethod = value => {
    setPaymentMethod(value);
    setPaidAmount(value === "CREDIT" ? "0" : "");
  };

  const generateBill = async () => {
    if (!customerId) {
      alert("Please select a customer");
      return;
    }

    if (items.length === 0) {
      alert("Please add at least one product");
      return;
    }

    if (finalAmount <= 0) {
      alert("Bill amount must be greater than zero");
      return;
    }

    if (
      paymentMethod !== "CREDIT" &&
      (
        paidAmount.trim() === "" ||
        !Number.isFinite(amountReceived) ||
        amountReceived < 0 ||
        amountReceived > finalAmount
      )
    ) {
      alert("Please enter a valid paid amount");
      return;
    }

    const billItems = items.map(item => ({
      product: { id: item.product.id },
      quantity: item.quantity
    }));

    try {
      setLoading(true);

      // Create Bill
      const response = await fetch(
        `${API}/bills/create/${customerId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(billItems)
        }
      );

      if (!response.ok) {
        throw new Error("Bill creation failed");
      }

      const result = await response.json();

      if (!result.id) {
        throw new Error("Bill created but Bill ID was not returned.");
      }

      // Save Payment
      const paymentUrl =
        `${API}/bills/${result.id}/payment` +
        `?paymentMethod=${paymentMethod}` +
        `&paidAmount=${amountReceived}`;

      const paymentResponse = await fetch(paymentUrl, {
        method: "PUT"
      });

      if (!paymentResponse.ok) {
        throw new Error(
          `Bill ${result.billNumber} created, but payment update failed. Please update it from Bill History.`
        );
      }

      const paymentResult = await paymentResponse.json();

      alert(
        `Bill Generated Successfully!\n\n` +
        `Bill No: ${paymentResult.billNumber}\n` +
        `Payment Method: ${paymentResult.paymentMethod}\n` +
        `Paid Amount: ₹${Number(paymentResult.paidAmount).toFixed(2)}\n` +
        `Remaining: ₹${Number(paymentResult.remainingAmount).toFixed(2)}\n` +
        `Status: ${paymentResult.paymentStatus}`
      );

      setCustomerId("");
      setItems([]);
      setSelectedProduct("");
      setQuantity("1");
      setPaymentMethod("CASH");
      setPaidAmount("");

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-bill-page">

      <div className="bill-page-header">
        <div>
          <h1>Create New Bill</h1>
          <p>Select a customer and add products to generate a bill.</p>
        </div>
        <Receipt size={35} />
      </div>

      {/* Customer and Product Selection */}
      <div className="bill-form-card">
        <h3>Customer Details</h3>

        <select
          value={customerId}
          onChange={e => setCustomerId(e.target.value)}
        >
          <option value="">Select Customer</option>

          {customers.map(customer => (
            <option key={customer.id} value={customer.id}>
              {customer.name} - {customer.mobile}
            </option>
          ))}
        </select>

        <h3 className="add-product-heading">Add Products</h3>

        <div className="add-product-row">
          <select
            value={selectedProduct}
            onChange={e => setSelectedProduct(e.target.value)}
          >
            <option value="">Select Product</option>

            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} - ₹{product.price}/{product.unit}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0.01"
            step="any"
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
            placeholder="Quantity"
          />

          <button type="button" onClick={addItem}>
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* Bill Items */}
      <div className="bill-table-card">
        <h3>Bill Items</h3>

        <div className="bill-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-bill">
                    No products added yet.
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr key={index}>
                    <td>{item.product.name}</td>
                    <td>{item.product.unit}</td>
                    <td>₹{item.price.toFixed(2)}</td>

                    <td>
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={item.quantity}
                        onChange={e =>
                          updateQuantity(index, e.target.value)
                        }
                      />
                    </td>

                    <td>
                      ₹{(item.quantity * item.price).toFixed(2)}
                    </td>

                    <td>
                      <button
                        className="remove-item-btn"
                        onClick={() => removeItem(index)}
                        title="Remove product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Payment and Summary - Side by Side */}
        <div className="bottom-bill-section">

          {/* Payment Details - Left */}
          <div className="payment-section">
            <h3>Payment Details</h3>

            <div className="payment-fields">

              <div>
                <label>Payment Method</label>

                <select
                  value={paymentMethod}
                  onChange={e =>
                    handlePaymentMethod(e.target.value)
                  }
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CREDIT">Credit</option>
                </select>
              </div>

              <div>
                <label>Paid Amount (₹)</label>

                <input
                  type="number"
                  min="0"
                  max={finalAmount}
                  step="0.01"
                  value={
                    paymentMethod === "CREDIT" ? "0" : paidAmount
                  }
                  disabled={paymentMethod === "CREDIT"}
                  onChange={e => setPaidAmount(e.target.value)}
                  placeholder="Enter received amount"
                />
              </div>

              <div>
                <label>Remaining Amount (₹)</label>

                <input
                  type="text"
                  value={remainingAmount.toFixed(2)}
                  readOnly
                />
              </div>

            </div>

            <div className="payment-note">
              {paymentMethod === "CREDIT"
                ? "Credit selected: Full amount will remain pending."
                : amountReceived >= finalAmount && finalAmount > 0
                  ? "Full payment received."
                  : amountReceived > 0
                    ? "Partial payment: Some amount is still pending."
                    : "Enter the amount received from the customer."}
            </div>
          </div>

          {/* Bill Summary - Right */}
          <div className="bill-summary">
            <p>
              Subtotal:
              <strong>₹{subtotal.toFixed(2)}</strong>
            </p>

            <p>
              Discount (10%):
              <strong>₹{discount.toFixed(2)}</strong>
            </p>

            <h2>
              Final Amount: ₹{finalAmount.toFixed(2)}
            </h2>
          </div>

        </div>

        <button
          className="generate-bill-btn"
          onClick={generateBill}
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate Bill"}
        </button>

      </div>
    </div>
  );
}

export default CreateBill;
