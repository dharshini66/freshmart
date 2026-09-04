# 🛒 FreshMart — Smart Full-Stack Grocery Management & POS System

FreshMart is an enterprise-ready, full-stack grocery supermarket management and Point-of-Sale (POS) platform. Built with a modern **React (Vite) frontend**, a robust **Node.js / Express REST API backend**, and a zero-configuration **SQLite database** with JWT security and atomic inventory management.

---

## 🌟 Key Features

### 🛍️ Modern Customer Storefront
- **E-Commerce Catalog**: Browse farm-fresh groceries categorized by Dairy, Fruits, Vegetables, Grains, Bakery, Snacks, and Beverages.
- **Real-Time Search & Filter**: Instant search by product name, category, or barcode.
- **Slide-Out Cart Drawer**: Quantity stepper, dynamic price calculation with 5% GST tax breakdown.
- **One-Click Checkout**: Delivery address capture, multiple payment methods (Cash on Delivery, UPI / QR, Cards).
- **Customer Order History**: Customers can view past orders, track status, and view thermal receipts.

### 🧾 Point-of-Sale (POS) Billing Desk (Cashiers & Staff)
- **Barcode Scanner Simulation**: Scan or type barcodes (e.g. `8901234560001`) or product IDs to instantly add to bill.
- **Quick-Pick Grid**: Tap items to add to current bill with live stock visibility.
- **Atomic Stock Deduction**: Automatically deducts product quantities in an isolated database transaction upon billing.
- **Thermal & A4 Print-Ready Receipts**: Formatted receipts with GSTIN, customer details, cashier name, itemized pricing, and print action.

### 📦 Live Inventory Management (Admin & Staff)
- **Real-Time Stock Monitoring**: View current stock counts, min-stock alert thresholds, and low-stock warning badges.
- **Product CRUD**: Add, edit, and delete products with image URLs, category tags, barcode mapping, and linked suppliers.
- **Low-Stock Triggers**: Instant alerts when items drop below minimum inventory limits.

### 📊 Reports & Visual Analytics (Admin)
- **Key Performance Indicators**: Total Revenue, Total Bills, Items Sold, and Average Bill Value.
- **Period Filtering**: Today, This Week, and This Month views.
- **Interactive Charts (Chart.js)**:
  - Daily sales trend bar chart (last 7 days).
  - Revenue distribution doughnut chart by product category.
- **Searchable Transaction History**: Full audit trail of all store sales with receipt viewing.

### 🚚 Supplier Directory (Admin)
- Track wholesale distributors, farmers, and manufacturers with phone, email, and location.
- View linked product categories and supply counts.

---

## 🔐 Demo Credentials

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Store Manager (Admin)** | `admin` | `admin123` | Full access (Dashboard, Inventory, POS, Reports, Suppliers, Storefront) |
| **Cashier (Staff)** | `cashier1` | `cash123` | Storefront, POS Billing Desk, Inventory, Dashboard |
| **Customer** | `customer` | `cust123` | Storefront, Cart, Online Checkout, Order History |

*(You can also use the one-click demo login buttons inside the Sign In modal!)*

---

## 🛠️ Architecture & Tech Stack

```
freshmart/
├── client/                     # Modern React + Vite Frontend
│   ├── src/
│   │   ├── api/api.js          # Centralized REST API client
│   │   ├── context/            # AuthContext & CartContext
│   │   ├── components/         # Storefront, POS, Inventory, Reports, Modals
│   │   └── App.jsx             # Main router and state coordinator
│   ├── package.json
│   └── vite.config.js
│
├── server/                     # Node.js + Express REST API Backend
│   ├── src/
│   │   ├── controllers/        # Auth, Products, Orders, Suppliers, Analytics
│   │   ├── middleware/         # JWT verification & RBAC authorization
│   │   ├── routes/             # RESTful API route definitions
│   │   ├── db/                 # SQLite connection, schema & seeder
│   │   └── index.js            # Express server entry point & static SPA host
│   ├── data/freshmart.db       # Persistent SQLite database
│   ├── package.json
│   └── .env
│
├── package.json                # Root convenience scripts
└── README.md
```

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Lucide Icons, Chart.js, Plus Jakarta Sans |
| **Backend** | Node.js v22, Express.js, CORS, Dotenv |
| **Database** | SQLite3 (file-based, zero setup required) |
| **Security** | JSON Web Tokens (JWT), Bcrypt.js password hashing, RBAC |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 1. Installation
In the root directory, install dependencies for both server and client:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
cd ..
```

### 2. Seed Database
Initialize the database with 20+ realistic grocery items, 6 suppliers, default users, and 7 days of sales history:

```bash
npm run seed
```

### 3. Run Application

#### Option A — Unified Production Server (Recommended)
Build the frontend and run everything from the Express server:

```bash
# Build frontend
npm run build

# Start the full-stack server
npm start
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser!

#### Option B — Development Mode (Live Reloading)
Run the backend and frontend in separate terminals:

```bash
# Terminal 1: Start Backend (Port 5000)
npm run server:dev

# Terminal 2: Start Frontend Vite Dev Server (Port 3000)
npm run client
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new customer account
- `POST /api/auth/login` — Sign in and receive a JWT bearer token
- `GET /api/auth/me` — Retrieve current authenticated user profile

### Products (`/api/products`)
- `GET /api/products` — List products (filters: `search`, `category`, `stock`)
- `GET /api/products/categories` — Get category breakdown with counts
- `GET /api/products/low-stock` — List products below min stock (Admin/Staff)
- `GET /api/products/:id` — Get product by ID or barcode
- `POST /api/products` — Create new product (Admin/Staff)
- `PUT /api/products/:id` — Update product details (Admin/Staff)
- `DELETE /api/products/:id` — Delete product (Admin only)

### Orders & Billing (`/api/orders`)
- `POST /api/orders` — Create bill / place order (validates stock, decrements inventory atomically)
- `GET /api/orders` — View order history with filters (Admin/Staff)
- `GET /api/orders/my-orders` — View customer's personal orders
- `GET /api/orders/:id` — View single order with full itemized breakdown

### Analytics & Reports (`/api/analytics`)
- `GET /api/analytics/dashboard` — Live store stats (products, sales today, low stock count, recent bills)
- `GET /api/analytics/sales-report?period=today|week|month` — Revenue, items sold, daily sales trend, category distribution

### Suppliers (`/api/suppliers`)
- `GET /api/suppliers` — List all suppliers (Admin/Staff)
- `POST /api/suppliers` — Add supplier (Admin)
- `PUT /api/suppliers/:id` — Update supplier (Admin)
- `DELETE /api/suppliers/:id` — Delete supplier (Admin)

---

## 📤 Pushing Changes to GitHub

To push these new backend and frontend files to your GitHub repository:

```bash
git add .
git commit -m "Feat: Complete full-stack transformation with Express backend, SQLite database, and modern React frontend"
git push origin main
```

---

*FreshMart © 2026 — Built with ❤️ for Modern Grocery Retail*
