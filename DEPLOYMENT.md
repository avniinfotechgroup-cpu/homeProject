# Step-by-Step: Take Your Bank IFSC Project Live

This guide walks you through deploying the **frontend** (React/Vite) and **backend** (Node/Express + MySQL) so your project is live on the internet.

---

## What You Need

| Part | Purpose |
|------|--------|
| **Frontend** | Your React app (search, results, admin UI) |
| **Backend** | Node API (banks, branches, search, admin login) |
| **MySQL** | Database (banks, branches, admins) |

**Recommended (free tier):**
- **Frontend:** Vercel
- **Backend:** Render or Railway
- **Database:** PlanetScale (MySQL) or Railway MySQL

---

## Step 1: Put Your Code on GitHub

1. Create a GitHub account if you don’t have one: https://github.com  
2. Install Git: https://git-scm.com/downloads  
3. In your project folder (e.g. `c:\wamp64\www\bk`), open terminal and run:

```bash
git init
git add .
git commit -m "Initial commit - Bank IFSC project"
```

4. On GitHub, click **New repository**. Name it (e.g. `bank-ifsc`). Do **not** add README.  
5. Link and push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/bank-ifsc.git
git branch -M main
git push -u origin main
```

(Replace `YOUR_USERNAME` and `bank-ifsc` with your repo.)

---

## Step 2: Create a Production MySQL Database

### Option A: PlanetScale (free MySQL)

1. Go to https://planetscale.com and sign up.  
2. Create a new database (e.g. `bank-ifsc-db`).  
3. Go to **Connect** → **Connect with** → **General**.  
4. Copy the **Host**, **Username**, **Password**, and **Database** (or use the connection string).  
5. You’ll use these in Step 4 (backend env vars).  
6. In **Branches** → **Create branch** → create a **Production** branch if you want.  
7. Run your migrations or import your existing data (see Step 5).

### Option B: Railway (MySQL)

1. Go to https://railway.app and sign up.  
2. **New Project** → **Add MySQL**.  
3. After it’s created, open the MySQL service → **Variables** or **Connect** and copy:  
   `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_PORT`.  
4. Use these when setting backend env (Step 4).

---

## Step 3: Prepare the Project for Production

### 3.1 Backend: Environment variables

Create a file **`backend/.env`** (or set these on your hosting dashboard; never commit real passwords to Git). Example:

```env
NODE_ENV=production
PORT=5000

# MySQL (use values from PlanetScale or Railway)
DB_HOST=your-db-host
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=your-db-name
DB_PORT=3306
```

For PlanetScale, `DB_HOST` is like `xxx.connect.psdb.cloud`.  
For Railway MySQL, use the variables they give you (often `MYSQL_HOST` → `DB_HOST`, etc.).

### 3.2 Frontend: API URL

When you deploy the backend (Step 4), you’ll get a URL like `https://your-backend.onrender.com`.  
You’ll set this in the frontend (Step 5) as `VITE_API_URL`.

### 3.3 CORS on backend

Your backend already uses `app.use(cors())`. For production, restrict origin to your frontend URL (e.g. Vercel).  
In **`backend/server.js`**, you can change to:

```javascript
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
```

Then add `FRONTEND_URL=https://your-app.vercel.app` to backend env after you deploy the frontend.

---

## Step 4: Deploy the Backend

### Option A: Render (free tier)

1. Go to https://render.com and sign up.  
2. **New** → **Web Service**.  
3. Connect your GitHub repo.  
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free  
5. **Environment** → Add variables:
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` (from Step 2)
   - Later: `FRONTEND_URL` = your Vercel URL  
6. Deploy. Note the URL (e.g. `https://bank-ifsc-api.onrender.com`).  
7. Use this as your **API URL** in the frontend:  
   `VITE_API_URL=https://bank-ifsc-api.onrender.com/api`

### Option B: Railway

1. Go to https://railway.app → **New Project**.  
2. **Deploy from GitHub** → select your repo.  
3. Set **Root Directory** to `backend`.  
4. Add env vars (same as above). If you added MySQL in the same project, use Railway’s MySQL variables.  
5. Deploy and copy the public URL (e.g. `https://bank-ifsc-api.up.railway.app`).  
6. Set frontend: `VITE_API_URL=https://bank-ifsc-api.up.railway.app/api`

---

## Step 5: Load Data into Production Database (if needed)

If your live DB is empty, you need to create tables and optionally import data.

1. **Tables:** Your app runs `Bank.sync()` and `Admin.sync()` on start. So once the backend connects to the production DB and starts, it will create those tables.  
2. **Banks/Branches data:**  
   - Either use **Admin → Upload CSV** in your live site after first deploy, or  
   - Export from your local MySQL and import into PlanetScale/Railway (e.g. using their CLI or GUI).  
3. **Admin user:** After first deploy, run the create-admin script **once** against the production DB (e.g. from your PC with `backend/.env` pointing to production DB, or via a one-off command on Render/Railway if they support it):

```bash
cd backend
node scripts/createAdmin.js
```

Default login: `admin@bank.com` / `admin123`. Change password after first login if possible.

---

## Step 6: Deploy the Frontend (Vercel)

1. Go to https://vercel.com and sign up (e.g. with GitHub).  
2. **Add New** → **Project** → Import your GitHub repo.  
3. Settings:
   - **Root Directory:** click **Edit** → set to `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`  
4. **Environment Variables:**
   - Name: `VITE_API_URL`  
   - Value: your backend API base URL, e.g. `https://bank-ifsc-api.onrender.com/api` (no trailing slash is fine)  
5. Deploy. Vercel will give you a URL like `https://bank-ifsc.vercel.app`.

---

## Step 7: Connect Backend and Frontend

1. **Backend:** Add your frontend URL to CORS and env:
   - In backend env (Render/Railway):  
     `FRONTEND_URL=https://bank-ifsc.vercel.app`
   - In `server.js` use `cors({ origin: process.env.FRONTEND_URL })` as in Step 3.3.  
2. **Redeploy** the backend so it picks up the new env.  
3. **Frontend:** Confirm `VITE_API_URL` in Vercel points to your backend (e.g. `https://bank-ifsc-api.onrender.com/api`). Redeploy frontend if you change it.

---

## Step 8: Test Your Live Site

1. Open your Vercel URL (e.g. `https://bank-ifsc.vercel.app`).  
2. Test:
   - Search by IFSC, bank name, and location.  
   - Open a branch details page.  
   - Log in to admin and check dashboard/upload.  
3. If something fails, check:
   - Browser console (F12) for errors.  
   - Backend logs on Render/Railway.  
   - `VITE_API_URL` and CORS `FRONTEND_URL` match your real URLs.

---

## Quick Checklist

- [ ] Code on GitHub  
- [ ] Production MySQL created (PlanetScale or Railway)  
- [ ] Backend env vars set (DB_*, PORT, FRONTEND_URL)  
- [ ] Backend deployed (Render or Railway)  
- [ ] DB tables created (and data imported or uploaded via admin)  
- [ ] Admin user created (`createAdmin.js`)  
- [ ] Frontend env: `VITE_API_URL` = backend API URL  
- [ ] Frontend deployed (Vercel)  
- [ ] CORS updated with frontend URL  
- [ ] Live site and admin tested  

---

## Optional: Custom Domain

- **Vercel:** Project → **Settings** → **Domains** → add your domain.  
- **Render/Railway:** Add custom domain in the service settings and point DNS as they instruct.

---

## Troubleshooting

| Issue | What to check |
|-------|----------------|
| "Network Error" or API fails | `VITE_API_URL` correct; backend is running; CORS allows your frontend origin. |
| 401 on admin | Token/refresh; run `createAdmin.js` for production DB. |
| Blank page | Build errors in Vercel; check **Deployments** → **Building** logs. |
| DB connection failed | `DB_*` env vars; DB allows connections from your host (PlanetScale/Railway usually allow from anywhere). |

If you tell me which you prefer (e.g. Render + PlanetScale, or Railway for both backend and DB), I can adapt these steps into exact clicks and commands for that stack.
