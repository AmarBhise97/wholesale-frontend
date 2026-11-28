
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  Receipt,
  History,
  Store
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Store size={25} />
        </div>
        <div>
          <h2>Wholesale</h2>
          <span>Billing System</span>
        </div>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-menu">
        <NavLink to="/" end>
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/customers">
          <Users size={19} />
          <span>Customers</span>
        </NavLink>

        <NavLink to="/products">
          <Package size={19} />
          <span>Products</span>
        </NavLink>

        <NavLink to="/create-bill">
          <Receipt size={19} />
          <span>Create Bill</span>
        </NavLink>

        <NavLink to="/bill-history">
          <History size={19} />
          <span>Bill History</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <Store size={17} />
        <span>Single Shop Management</span>
      </div>
    </aside>
  );
}

export default Sidebar;
