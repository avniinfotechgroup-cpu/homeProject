import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import Bank from './Bank.js';

const BankMaster = sequelize.define('BankMaster', {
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
  bank_name: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'bank_name'
  },
  branch_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  branch_code: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'branch_code'
  },
  ifsc_code: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'ifsc_code'
  },
  branch_address: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'branch_address'
  },
  state: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'state'
  },
  district: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'district'
  },
  bank_status: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'bank_status'
  },
  branch_status: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'branch_status'
  }
}, {
  tableName: 'bank_master',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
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
    },
    {
      fields: ['branch_code']
    }
  ]
});

// Define associations
BankMaster.belongsTo(Bank, { foreignKey: 'bank_id', as: 'bank' });
Bank.hasMany(BankMaster, { foreignKey: 'bank_id', as: 'bankMaster' });

export default BankMaster;
