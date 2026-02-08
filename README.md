# Bank Information Management System

A full-stack application for managing bank information with React frontend and Node.js/Express backend.

## Project Structure

```
bk/
├── frontend/          # React + Vite frontend
├── backend/           # Node.js + Express + Sequelize backend
└── uploads/           # File uploads directory
```

## Prerequisites

- Node.js (v18 or higher)
- MySQL/MariaDB database
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

From the root directory:

```bash
npm install
```

Or install separately:

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Database Configuration

1. Create a MySQL database (e.g., `bank_info`)
2. Copy `backend/.env.example` to `backend/.env` (if it exists) or create `backend/.env` with:

```env
PORT=5000
DB_NAME=bank_info
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
NODE_ENV=development
```

### 3. Running the Application

#### Development Mode

**Option 1: Run both frontend and backend from root**
```bash
npm run dev
```

**Option 2: Run separately**

Frontend (from `frontend/` directory):
```bash
npm run dev
```
Frontend will run on http://localhost:3000

Backend (from `backend/` directory):
```bash
npm run dev
```
Backend will run on http://localhost:5000

#### Production Build

Frontend:
```bash
cd frontend
npm run build
```

Backend:
```bash
cd backend
npm start
```

## Technology Stack

### Frontend
- React 18
- Vite
- React Router
- TanStack Query (React Query)
- Axios
- Tailwind CSS
- React Hook Form
- Recharts

### Backend
- Node.js
- Express
- Sequelize ORM
- MySQL2
- CORS

## Project Status

✅ **Project Complete!** All core features have been implemented:

### ✅ Completed Features

**User Features:**
- ✅ Bank search by IFSC, bank name, state, district
- ✅ Branch details page with copy/share functionality
- ✅ Auto-suggestions and instant search results
- ✅ Responsive UI with modern design

**Admin Features:**
- ✅ JWT-based authentication
- ✅ Admin dashboard with statistics and charts
- ✅ CSV upload with validation and duplicate checking
- ✅ Manual branch management (CRUD operations)
- ✅ Search and filter branches
- ✅ State-wise bank statistics visualization
- ✅ Active/Inactive branch charts

**Technical:**
- ✅ Database models (Bank, Branch, Admin)
- ✅ RESTful API endpoints
- ✅ Error handling and validation
- ✅ File upload handling
- ✅ Protected routes
- ✅ Responsive design

## Quick Setup

See [SETUP.md](./SETUP.md) for detailed setup instructions.

1. Install dependencies: `npm install` (in root, backend, and frontend)
2. Create MySQL database: `CREATE DATABASE bank_info;`
3. Configure `.env` files (see SETUP.md)
4. Create admin user: `cd backend && npm run create-admin`
5. Run: `npm run dev` (or separately in backend/ and frontend/)

Default admin: `admin@bank.com` / `admin123`


