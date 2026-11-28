# Wholesale Billing Management System

A web-based billing management application built to simplify wholesale shop billing operations. The system allows a shopkeeper to manage customers, products, create bills, calculate discounts, track payment status, and view billing history.

## 🚀 Project Overview

The Wholesale Billing Management System is a full-stack application with a React.js frontend and a Spring Boot backend. It provides a simple and user-friendly interface for managing daily wholesale billing activities.

## ✨ Features

- **Dashboard** – View total bills, billing amount, customer count, and recent bills.
- **Customer Management** – Add, view, search, update, and delete customer details.
- **Product Management** – Add, view, search, update, and delete products.
- **Create Bill** – Select a customer and add multiple products to a single bill.
- **Automatic Calculations** – Calculate item totals, subtotal, 10% discount, and final amount.
- **Payment Management** – Select Cash, UPI, or Credit payment options and track paid, partial, and pending amounts.
- **Bill History** – Search bills by bill number or customer name.
- **Edit Bills** – Add or remove products and update product quantities in existing bills.
- **Invoice** – Generate and download PDF invoices.
- **Automatic Timestamp** – Save the bill creation date and time.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| HTML5 | Page structure |
| CSS3 | Styling and responsive layout |
| React Router DOM | Page navigation |
| Lucide React | Icons |
| Recharts | Dashboard charts |
| Spring Boot | Backend REST APIs |
| MySQL | Database |

## 📁 Project Structure

```text
wholesale-frontend/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   └── Sidebar.css
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Dashboard.css
│   │   ├── Customers.jsx
│   │   ├── Customers.css
│   │   ├── Products.jsx
│   │   ├── Products.css
│   │   ├── CreateBill.jsx
│   │   ├── CreateBill.css
│   │   ├── BillHistory.jsx
│   │   └── BillHistory.css
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/AmarBhise97/wholesale-frontend.git
```

### 2. Navigate to the project folder

```bash
cd wholesale-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open in browser

```text
http://localhost:5173
```

## 🔗 Backend Integration

The frontend communicates with the Spring Boot backend through REST APIs.

**Backend base URL:**

```text
http://localhost:8081
```

**Main API endpoints:**

| Module | API Endpoint |
|---|---|
| Customers | `/api/customers` |
| Products | `/api/products` |
| Bills | `/api/bills` |
| Bill History | `/api/bills/history` |

Make sure the Spring Boot backend and MySQL database are running before testing the complete application.

## 🎨 User Interface

The application uses a red, yellow, and cream color theme to provide a clean and simple billing experience.

## 🎯 Project Objective

The main objective of this project is to reduce manual billing work, minimize calculation errors, and make wholesale shop billing operations easier and more organized.

## 👨‍💻 Developer

**Amar Bhise**

- GitHub: https://github.com/AmarBhise97
- LinkedIn: https://www.linkedin.com/in/amar-bhise-4355822ab

---

⭐ If you find this project useful, consider giving it a star!
