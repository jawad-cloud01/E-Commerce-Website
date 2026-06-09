# StepUp Store — Shoes & Clothing E-Commerce
### Web Technologies Capstone Project · SP26
**Course:** Web Technologies | **Semester:** BSCS 4th | **Section:** 1M / 2M
**Student Name:** [Your Name Here] | **Roll No:** [Your Roll No Here]

---

## Project Description

StepUp Store is an e-commerce website for selling shoes and clothing. The site has two parts:
- A customer-facing storefront where users can browse products, filter them, and place orders
- An admin panel where the store owner can add, edit, and delete products and manage orders

Built with plain HTML5, CSS3, and vanilla JavaScript using JSON Server as the backend.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| HTML | HTML5 (semantic elements) |
| CSS | Custom CSS (CSS variables, Flexbox, Grid) |
| JavaScript | Vanilla JavaScript (ES6+, async/await) |
| Backend | JSON Server (mock REST API) |
| Data | db.json |
| Fonts | Google Fonts (Bebas Neue, DM Sans) |

---

## File Structure

```
stepup-store/
├── index.html      — Customer shopping page
├── admin.html      — Admin management page
├── style.css       — All CSS styles
├── app.js          — JavaScript for the customer page
├── admin.js        — JavaScript for the admin page
├── db.json         — Database file (read by JSON Server)
└── README.md       — This file
```

---

## How to Run

### Step 1 — Install JSON Server (only need to do this once)
```bash
npm install -g json-server
```
Requires Node.js. Download from https://nodejs.org if not installed.

### Step 2 — Go to the project folder
```bash
cd stepup-store
```

### Step 3 — Start JSON Server
```bash
npx json-server --watch db.json
```
You should see:
```
Resources
http://localhost:3000/products
http://localhost:3000/orders
```
Keep this terminal open while using the app.

### Step 4 — Open the website
Open `index.html` in your browser (double-click or use Live Server in VS Code).

---

## Features

### Customer Page (index.html)
- Browse all active products fetched from JSON Server (GET)
- Filter by category (shoes / clothing)
- Filter by brand
- Filter by max price
- Sort by price or name
- Place an order via form (POST)
- Inline validation — errors shown next to each field, no alert() boxes
- Order summary box shows selected product and total price
- "Order Now" button on each card pre-fills the order form
- Loading spinner while fetching, error message if server is down
- Empty state when no products match filters
- Toast notifications for feedback

### Admin Page (admin.html)
- Dashboard with 5 stat cards: total products, active products, out-of-stock, total orders, revenue
- Inventory bar chart by category
- Products table with search, status filter, and category filter
- Edit product in a side panel (PUT request)
- Delete product with confirmation dialog (DELETE request)
- Add new product form (POST request)
- Orders table with status update (PATCH request)
- Refresh button

### HTTP Methods Used
- GET — load products and orders
- POST — place an order, add a new product
- PUT — edit/update a full product
- PATCH — update just the order status
- DELETE — remove a product

---

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /products | Get all products |
| GET | /orders | Get all orders |
| POST | /orders | Place a new order |
| POST | /products | Add a new product |
| PUT | /products/:id | Edit a product (full update) |
| PATCH | /orders/:id | Update order status (partial) |
| DELETE | /products/:id | Delete a product |

---

*StepUp Store · BSCS 4th Semester · Web Technologies SP26*
