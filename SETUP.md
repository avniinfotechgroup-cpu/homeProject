# Bank Information System - Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE bank_info;
```

2. Create `.env` file in `backend/` directory:
```env
PORT=5000
DB_NAME=bank_info
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

3. Create `.env` file in `frontend/` directory (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Create Admin User

```bash
cd backend
npm run create-admin
```

Default admin credentials:
- Email: `admin@bank.com`
- Password: `admin123`

**⚠️ Change the password after first login!**

### 4. Run the Application

**Option 1: Run from root (if configured)**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:3000 (or port shown in terminal)
- **Backend API**: http://localhost:5000
- **Admin Login**: http://localhost:3000/admin/login

## Features

### User Features
- ✅ Search banks by IFSC, bank name, state, district
- ✅ View detailed branch information
- ✅ Copy IFSC code
- ✅ Share branch details

### Admin Features
- ✅ JWT-based authentication
- ✅ Dashboard with statistics and charts
- ✅ CSV upload for bulk import
- ✅ Manual branch management (Create, Read, Update, Delete)
- ✅ Search and filter branches
- ✅ State-wise bank statistics
- ✅ Active/Inactive branch visualization

## CSV Upload Format

Your CSV file should have the following columns:

```csv
bank_name,branch_name,ifsc,address,state,district,status
State Bank of India,Main Branch,SBIN0001234,123 Main St,Maharashtra,Mumbai,active
```

**Required fields**: `bank_name`, `branch_name`, `ifsc`, `state`, `district`
**Optional fields**: `address`, `status` (defaults to 'active')

## API Endpoints

### Public Endpoints
- `GET /api/banks` - Get all banks
- `GET /api/branches/search` - Search branches
- `GET /api/branches/ifsc/:code` - Get branch by IFSC
- `GET /api/states` - Get all states
- `GET /api/districts?state=STATE` - Get districts by state

### Admin Endpoints (Requires JWT Token)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/branches` - Get all branches (paginated)
- `POST /api/admin/branch` - Create branch
- `PUT /api/admin/branch/:id` - Update branch
- `DELETE /api/admin/branch/:id` - Delete branch
- `POST /api/admin/upload-csv` - Upload CSV file

## Troubleshooting

### Database Connection Issues
- Check MySQL is running
- Verify database credentials in `.env`
- Ensure database exists

### Port Already in Use
- Change `PORT` in `backend/.env`
- Update `VITE_API_URL` in `frontend/.env` accordingly

### CORS Issues
- Ensure backend CORS is configured correctly
- Check API URL in frontend `.env`

## Next Steps

1. Change default admin password
2. Upload bank data via CSV
3. Customize UI colors and branding
4. Add more features as needed

