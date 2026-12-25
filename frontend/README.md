# RohitStore — Full-Stack E-Commerce Storefront

**Author:** Rohit Sawase  
**Frontend:** React 18 · Vite 6 · Tailwind CSS · Axios · React Router v6 · Lucide Icons  
**Backend:** Spring Boot REST API (`GET/POST/PUT/DELETE /products`)

---

## Key Features

- **3-Role Login System:** Customer (`user`), Seller (`seller`), and Admin (`admin`) with registration and quick demo autofill on `/login`.
- **Admin Approval Workflow:** Seller submissions start as `PENDING` and stay hidden from customers until an Admin approves (or rejects with a reason) in `/admin`.
- **Live Spring Boot CRUD:** All products load, create, update, and delete directly via Axios (`VITE_API_BASE_URL`).
- **Product Image Upload:** Sellers can upload images directly from their computer (or paste an image URL) with preview and remove support.
- **Cart, Payment & Orders:** Quantity controls, delivery details form, simulated **UPI / Credit & Debit Card / Cash on Delivery** checkout, confirmation receipt, and customer order history.
- **Vercel-Ready:** Includes `vercel.json` SPA rewrites so every route works on direct load and browser refresh.

---

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Customer | `user@rohitstore.com` | `user123` |
| Seller | `seller@rohitstore.com` | `seller123` |
| Admin | `admin@rohitstore.com` | `admin123` |

> Accounts, approval statuses, cart items, orders, and optional product metadata (image, brand, description) are stored in browser `localStorage`, while product records (`prodId`, `name`, `price`) persist in the Spring Boot backend.

---

## Run Locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Ensure your Spring Boot backend is running on `http://localhost:8080` with CORS enabled for `http://localhost:5173`.

---

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_CURRENCY=INR
```

---

## Deploy on Vercel (via GitHub)

1. Push `frontend/` to GitHub.
2. Import the repository in [Vercel](https://vercel.com) → **Add New Project**.
3. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend` *(if this folder is inside a parent repo)*
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Set Environment Variables in Vercel:
   - `VITE_API_BASE_URL` = `https://your-spring-boot-backend.onrender.com` *(no trailing slash)*
   - `VITE_CURRENCY` = `INR`
5. Deploy, then add your Vercel URL to `APP_CORS_ALLOWED_ORIGINS` on your Spring Boot backend.

---

## Spring Boot API Endpoints Used

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/products` | Fetch all products |
| `GET` | `/products/{prodID}` | Fetch a product by ID |
| `POST` | `/products` | Add a new product (`{ prodId, name, price }`) |
| `PUT` | `/products` | Update a product (`{ prodId, name, price }`) |
| `DELETE` | `/products/{prodId}` | Delete a product by ID |
