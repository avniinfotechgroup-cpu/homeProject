import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Bank = sequelize.define('Bank', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  bank_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'banks',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

export default Bank;

