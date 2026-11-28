
import { useEffect, useState } from "react";
import {
  Search,
  Eye,
  Download,
  RefreshCw,
  Receipt,
  IndianRupee,
  X
} from "lucide-react";
import "./BillHistory.css";

const API = "http://localhost:8081/api";

function BillHistory() {
  const [bills, setBills] = useState([]);
  const [searchType, setSearchType] = useState("bill");
  const [searchValue, setSearchValue] = useState("");
  const [selectedBill, setSelectedBill] = useState(null);
  const [loading, setLoading] = useState(false);

  // Payment modal states
  const [paymentBill, setPaymentBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [paidAmount, setPaidAmount] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);

  const loadBills = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/bills/history`);

      if (!response.ok) {
        throw new Error("Unable to load bills");
      }

      const data = await response.json();
      setBills(data);

      return data;
    } catch (error) {
      alert(error.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  const handleSearch = async () => {
    if (!searchValue.trim()) {
      loadBills();
      return;
    }

    const url =
      searchType === "bill"
        ? `${API}/bills/search/${encodeURIComponent(searchValue.trim())}`
        : `${API}/bills/search/customer?name=${encodeURIComponent(searchValue.trim())}`;

    try {
      setLoading(true);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data = await response.json();

      setBills(Array.isArray(data) ? data : [data]);
    } catch (error) {
      alert(error.message);
      setBills([]);
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoice = billId => {
    window.open(`${API}/bills/${billId}/invoice`, "_blank");
  };

  const formatDate = date => {
    if (!date) return "-";
    return new Date(date).toLocaleString("en-IN");
  };

  const getStatusClass = status => {
    return (status || "PENDING").toLowerCase();
  };

  // Open payment modal
  const openPaymentModal = bill => {
    setPaymentBill(bill);

    // Keep existing total paid amount
    setPaidAmount(String(bill.paidAmount || 0));

    setPaymentMethod(
      bill.paymentMethod === "UPI" ? "UPI" : "CASH"
    );
  };

  const closePaymentModal = () => {
    if (savingPayment) return;

    setPaymentBill(null);
    setPaidAmount("");
    setPaymentMethod("CASH");
  };

  const paymentTotal = Number(paidAmount || 0);

  const paymentRemaining = paymentBill
    ? Math.max(
        0,
        Number(paymentBill.finalAmount || 0) - paymentTotal
      )
    : 0;

  // Update existing bill payment
  const updatePayment = async () => {
    if (!paymentBill) return;

    const finalAmount = Number(paymentBill.finalAmount || 0);

    if (
      paidAmount.trim() === "" ||
      !Number.isFinite(paymentTotal) ||
      paymentTotal < 0 ||
      paymentTotal > finalAmount
    ) {
      alert(
        `Enter a valid total paid amount between ₹0 and ₹${finalAmount.toFixed(2)}`
      );
      return;
    }

    try {
      setSavingPayment(true);

      const url =
        `${API}/bills/${paymentBill.id}/payment` +
        `?paymentMethod=${paymentMethod}` +
        `&paidAmount=${paymentTotal}`;

      const response = await fetch(url, {
        method: "PUT"
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Payment update failed");
      }

      const updatedBill = await response.json();

      // Update table immediately
      setBills(prev =>
        prev.map(bill =>
          bill.id === paymentBill.id
            ? { ...bill, ...updatedBill }
            : bill
        )
      );

      // Update view modal if it is open
      setSelectedBill(prev =>
        prev && prev.id === paymentBill.id
          ? { ...prev, ...updatedBill }
          : prev
      );

      alert(
        `Payment Updated Successfully!\n\n` +
        `Bill No: ${updatedBill.billNumber || paymentBill.billNumber}\n` +
        `Paid Amount: ₹${Number(updatedBill.paidAmount ?? paymentTotal).toFixed(2)}\n` +
        `Remaining Amount: ₹${Number(updatedBill.remainingAmount ?? paymentRemaining).toFixed(2)}\n` +
        `Status: ${updatedBill.paymentStatus || "UPDATED"}`
      );

      setPaymentBill(null);
      setPaidAmount("");
      setPaymentMethod("CASH");

      // Reload latest backend data
      await loadBills();

    } catch (error) {
      alert(error.message);
    } finally {
      setSavingPayment(false);
    }
  };

  return (
    <div className="history-page">

      <div className="history-header">
        <div>
          <h1>Bill History</h1>
          <p>View, search and manage your previous bills.</p>
        </div>
        <Receipt size={36} />
      </div>

      {/* Statistics */}
      <div className="history-stats">

        <div className="history-stat-card">
          <span>Total Bills</span>
          <h2>{bills.length}</h2>
        </div>

        <div className="history-stat-card">
          <span>Total Bill Amount</span>
          <h2>
            ₹{bills.reduce(
              (sum, bill) =>
                sum + Number(bill.finalAmount || 0),
              0
            ).toFixed(2)}
          </h2>
        </div>

        <div className="history-stat-card">
          <span>Pending Amount</span>
          <h2>
            ₹{bills.reduce(
              (sum, bill) =>
                sum + Number(bill.remainingAmount || 0),
              0
            ).toFixed(2)}
          </h2>
        </div>

      </div>

      {/* Search */}
      <div className="history-search-card">

        <div className="search-heading">
          <h3>Search Bills</h3>

          <button className="refresh-btn" onClick={loadBills}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="history-search-row">

          <select
            value={searchType}
            onChange={e => setSearchType(e.target.value)}
          >
            <option value="bill">Bill Number</option>
            <option value="customer">Customer Name</option>
          </select>

          <input
            type="text"
            placeholder={
              searchType === "bill"
                ? "Enter bill number..."
                : "Enter customer name..."
            }
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") handleSearch();
            }}
          />

          <button onClick={handleSearch}>
            <Search size={18} /> Search
          </button>

        </div>
      </div>

      {/* Bills Table */}
      <div className="history-table-card">

        <h3>All Bills</h3>

        <div className="history-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Subtotal</th>
                <th>Discount</th>
                <th>Final Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="history-empty">
                    Loading bills...
                  </td>
                </tr>
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan="9" className="history-empty">
                    No bills found.
                  </td>
                </tr>
              ) : (
                bills.map(bill => (
                  <tr key={bill.id}>

                    <td className="bill-number">
                      {bill.billNumber}
                    </td>

                    <td>{bill.customer?.name || "-"}</td>

                    <td>{formatDate(bill.createdAt)}</td>

                    <td>
                      ₹{Number(bill.subtotal || 0).toFixed(2)}
                    </td>

                    <td>
                      ₹{Number(bill.discount || 0).toFixed(2)}
                    </td>

                    <td className="final-amount">
                      ₹{Number(bill.finalAmount || 0).toFixed(2)}
                    </td>

                    <td>{bill.paymentMethod || "-"}</td>

                    <td>
                      <span
                        className={`payment-status ${getStatusClass(
                          bill.paymentStatus
                        )}`}
                      >
                        {bill.paymentStatus || "PENDING"}
                      </span>
                    </td>

                    <td>
                      <div className="history-actions">

                        <button
                          className="view-btn"
                          title="View bill"
                          onClick={() => setSelectedBill(bill)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="pay-btn"
                          title="Pay / Update payment"
                          onClick={() => openPaymentModal(bill)}
                        >
                          <IndianRupee size={17} />
                        </button>

                        <button
                          className="download-btn"
                          title="Download invoice"
                          onClick={() => downloadInvoice(bill.id)}
                        >
                          <Download size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Bill Modal */}
      {selectedBill && (
        <div className="bill-modal-overlay">

          <div className="bill-detail-modal">

            <div className="modal-header">
              <div>
                <h2>Bill Details</h2>
                <p>{selectedBill.billNumber}</p>
              </div>

              <button
                className="close-modal"
                onClick={() => setSelectedBill(null)}
              >
                ×
              </button>
            </div>

            <div className="bill-customer-details">
              <p>
                <strong>Customer:</strong>{" "}
                {selectedBill.customer?.name || "-"}
              </p>

              <p>
                <strong>Mobile:</strong>{" "}
                {selectedBill.customer?.mobile || "-"}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {formatDate(selectedBill.createdAt)}
              </p>
            </div>

            <h3>Products</h3>

            <div className="modal-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {(selectedBill.items || []).map(item => (
                    <tr key={item.id}>
                      <td>{item.product?.name || "-"}</td>
                      <td>{item.quantity}</td>
                      <td>
                        ₹{Number(item.price || 0).toFixed(2)}
                      </td>
                      <td>
                        ₹{Number(item.totalAmount || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="modal-bill-summary">

              <p>
                Subtotal: ₹
                {Number(selectedBill.subtotal || 0).toFixed(2)}
              </p>

              <p>
                Discount: ₹
                {Number(selectedBill.discount || 0).toFixed(2)}
              </p>

              <h3>
                Final Amount: ₹
                {Number(selectedBill.finalAmount || 0).toFixed(2)}
              </h3>

              <p>
                Paid: ₹
                {Number(selectedBill.paidAmount || 0).toFixed(2)}
              </p>

              <p>
                Remaining: ₹
                {Number(selectedBill.remainingAmount || 0).toFixed(2)}
              </p>

              <p>
                Payment Method: {selectedBill.paymentMethod || "-"}
              </p>

              <p>
                Payment Status: {selectedBill.paymentStatus || "-"}
              </p>

            </div>

            <button
              className="modal-download-btn"
              onClick={() => downloadInvoice(selectedBill.id)}
            >
              <Download size={17} /> Download Invoice PDF
            </button>

          </div>
        </div>
      )}

      {/* Update Payment Modal */}
      {paymentBill && (
        <div className="bill-modal-overlay">

          <div className="payment-modal">

            <div className="modal-header">
              <div>
                <h2>Update Payment</h2>
                <p>{paymentBill.billNumber}</p>
              </div>

              <button
                className="close-modal"
                onClick={closePaymentModal}
                disabled={savingPayment}
              >
                <X size={20} />
              </button>
            </div>

            <div className="payment-modal-details">

              <p>
                Customer:
                <strong>
                  {paymentBill.customer?.name || "-"}
                </strong>
              </p>

              <p>
                Final Amount:
                <strong>
                  ₹{Number(paymentBill.finalAmount || 0).toFixed(2)}
                </strong>
              </p>

              <p>
                Previously Paid:
                <strong>
                  ₹{Number(paymentBill.paidAmount || 0).toFixed(2)}
                </strong>
              </p>

            </div>

            <div className="payment-modal-form">

              <label>Payment Method</label>

              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value)}
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
              </select>

              <label>Total Paid Amount (₹)</label>

              <input
                type="number"
                min="0"
                max={paymentBill.finalAmount}
                step="0.01"
                value={paidAmount}
                onChange={e => setPaidAmount(e.target.value)}
                placeholder="Enter total amount paid"
              />

              <div className="payment-remaining-box">
                <span>Remaining Amount</span>
                <strong>
                  ₹{paymentRemaining.toFixed(2)}
                </strong>
              </div>

              <p className="payment-modal-note">
                Enter the total amount received from this customer
                so far, including previous payments.
              </p>

            </div>

            <div className="payment-modal-actions">

              <button
                className="cancel-payment-btn"
                onClick={closePaymentModal}
                disabled={savingPayment}
              >
                Cancel
              </button>

              <button
                className="save-payment-btn"
                onClick={updatePayment}
                disabled={savingPayment}
              >
                {savingPayment ? "Saving..." : "Save Payment"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default BillHistory;
 