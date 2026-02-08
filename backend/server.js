import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { sequelize } from './config/database.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import Bank from './models/Bank.js';
import BankMaster from './models/BankMaster.js';
import Admin from './models/Admin.js';
// Note: Branch model is imported in admin routes but not synced since we use BankMaster

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware - set FRONTEND_URL in production (e.g. https://your-app.vercel.app)
const corsOptions = {
  origin: process.env.FRONTEND_URL || ['http://localhost:3000', 'http://127.0.0.1:3000'],
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Database connection and sync
sequelize.authenticate()
  .then(async () => {
    console.log('Database connection established successfully.');
    
    // Sync only essential models
    // Note: BankMaster table already exists with data, so we don't sync it
    // Branch model is not synced as we use BankMaster for all operations
    await Bank.sync({ alter: false });
    await Admin.sync({ alter: false });
    console.log('Database models synchronized.');
    
    // Start server
    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

    // Handle server errors
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n⚠ Port ${PORT} is already in use.`);
        console.error('Please either:');
        console.error(`  1. Stop the process using port ${PORT}`);
        console.error('  2. Or change the PORT in .env file');
        console.error('\nTo find and kill the process:');
        console.error(`  Windows: netstat -ano | findstr :${PORT}`);
        console.error(`  Then: taskkill /PID <PID> /F`);
        process.exit(1);
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
    process.exit(1);
  });

export default app;

