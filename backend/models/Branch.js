import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import Bank from './Bank.js';

const Branch = sequelize.define('Branch', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  bank_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'banks',
      key: 'id'
    }
  },
  branch_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  ifsc_code: {
    type: DataTypes.STRING(11),
    allowNull: false,
    unique: true,
    validate: {
      is: /^[A-Z]{4}0[A-Z0-9]{6}$/
    }
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  district: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    allowNull: false,
    defaultValue: 'active'
  }
}, {
  tableName: 'branches',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['ifsc_code']
    },
    {
      fields: ['state']
    },
    {
      fields: ['district']
    },
    {
      fields: ['bank_id']
    }
  ]
});

// Define associations
Branch.belongsTo(Bank, { foreignKey: 'bank_id', as: 'bank' });
Bank.hasMany(Branch, { foreignKey: 'bank_id', as: 'branches' });

export default Branch;

