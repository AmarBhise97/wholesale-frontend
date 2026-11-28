
import { useEffect, useState } from "react";
import {
  Receipt, Users, IndianRupee, Clock,
  RefreshCw
} from "lucide-react";
import "./Dashboard.css";

const API = "http://localhost:8081";

function Dashboard() {
  const [bills, setBills] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [billResponse, customerResponse] = await Promise.all([
          fetch(`${API}/api/bills/history`),
          fetch(`${API}/api/customers`)
        ]);

        if (!billResponse.ok || !customerResponse.ok) {
          throw new Error("Unable to load dashboard data");
        }

        const billData = await billResponse.json();
        const customerData = await customerResponse.json();

        setBills(Array.isArray(billData) ? billData : []);
        setCustomers(Array.isArray(customerData) ? customerData : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const totalSales = bills.reduce(
    (sum, bill) => sum + Number(bill.finalAmount || 0), 0
  );

  const pendingAmount = bills.reduce(
    (sum, bill) => sum + Number(bill.remainingAmount || 0), 0
  );

  const recentBills = [...bills]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(amount);

  if (loading) {
    return <div className="dashboard-message">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome! Here is your shop's billing overview.</p>
        </div>
        <button
          className="refresh-button"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}. Please check your backend server and API URLs.
        </div>
      )}

      <div className="dashboard-cards">

        <div className="dashboard-card">
          <div className="card-icon red">
            <Receipt />
          </div>
          <div>
            <p>Total Bills</p>
            <h2>{bills.length}</h2>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-icon yellow">
            <IndianRupee />
          </div>
          <div>
            <p>Total Sales</p>
            <h2>{formatMoney(totalSales)}</h2>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-icon orange">
            <Users />
          </div>
          <div>
            <p>Total Customers</p>
            <h2>{customers.length}</h2>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-icon dark-red">
            <Clock />
          </div>
          <div>
            <p>Pending Amount</p>
            <h2>{formatMoney(pendingAmount)}</h2>
          </div>
        </div>

      </div>

      <div className="recent-bills-section">
        <div className="section-heading">
          <h2>Recent Bills</h2>
          <span>Latest 5 bills</span>
        </div>

        <div className="table-wrapper">
          <table className="bills-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Final Amount</th>
                <th>Payment Status</th>
              </tr>
            </thead>

            <tbody>
              {recentBills.length > 0 ? (
                recentBills.map((bill) => (
                  <tr key={bill.id}>
                    <td>{bill.billNumber}</td>
                    <td>{bill.customer?.name || "-"}</td>
                    <td>
                      {bill.createdAt
                        ? new Date(bill.createdAt).toLocaleDateString("en-IN")
                        : "-"}
                    </td>
                    <td>{formatMoney(Number(bill.finalAmount || 0))}</td>
                    <td>
                      <span className={`payment-status ${(bill.paymentStatus || "pending").toLowerCase()}`}>
                        {bill.paymentStatus || "PENDING"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-row">
                    No bills found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;
