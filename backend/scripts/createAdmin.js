import { sequelize } from '../config/database.js';
import Admin from '../models/Admin.js';
import dotenv from 'dotenv';

dotenv.config();

async function createAdmin() {
  try {
    await sequelize.authenticate();
    console.log('Database connected');

    // Create default admin
    const [admin, created] = await Admin.findOrCreate({
      where: { email: 'admin@bank.com' },
      defaults: {
        name: 'Admin User',
        email: 'admin@bank.com',
        password: 'admin123', // Will be hashed by the model hook
        role: 'admin'
      }
    });

    if (created) {
      console.log('Admin user created successfully!');
      console.log('Email: admin@bank.com');
      console.log('Password: admin123');
    } else {
      console.log('Admin user already exists');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createAdmin();

