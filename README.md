# RohitStore — Full-Stack E-Commerce (Single Repository)

**Author:** Rohit Sawase

This single GitHub repository contains both the **Spring Boot backend** and **React + Vite frontend** for **RohitStore**.

```text
RohitStore/
├── backend/       # Spring Boot REST API (Java 21, Dockerfile included)
├── frontend/      # React + Vite + Tailwind storefront (Vercel config included)
├── render.yaml    # Render deployment blueprint for backend/
└── .gitignore
```

---

## 1. Push This Single Repo to GitHub

Create **one** repository on GitHub named `RohitStore`, then run in PowerShell:

```powershell
cd "C:\Users\rohit\OneDrive\Desktop\RohitStore"
git init
git add .
git commit -m "Initial RohitStore commit"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/RohitStore.git
git push -u origin main
```

---

## 2. Deploy Backend on Render (`backend/`)

1. Go to [render.com](https://render.com) → **New +** → **Web Service** → select your `RohitStore` repo.
2. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker`
   - **Dockerfile Path:** `./Dockerfile`
3. Environment Variables:
   - `PORT` = `8080`
   - `APP_CORS_ALLOWED_ORIGINS` = `http://localhost:5173` *(update after Vercel deploy)*
4. Click **Create Web Service** and copy your live backend URL (e.g., `https://rohitstore-backend.onrender.com`).

> Tip: Default database is in-memory H2 so it deploys with zero DB setup. For permanent storage in production, add a PostgreSQL/MySQL driver and set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, and `SPRING_DATASOURCE_DRIVER`.

---

## 3. Deploy Frontend on Vercel (`frontend/`)

1. Go to [vercel.com](https://vercel.com) → **Add New...** → **Project** → import the **same** `RohitStore` repo.
2. Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Environment Variables:
   - `VITE_API_BASE_URL` = `https://rohitstore-backend.onrender.com` *(no trailing slash)*
   - `VITE_CURRENCY` = `INR`
4. Click **Deploy** and copy your Vercel URL (e.g., `https://rohitstore.vercel.app`).

---

## 4. Connect CORS (Final Step)

On **Render** → `rohitstore-backend` → **Environment**, set:

```env
APP_CORS_ALLOWED_ORIGINS=https://rohitstore.vercel.app
```

Save changes and wait for the restart. Your live full-stack app is ready!
