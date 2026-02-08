import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const StateMaster = sequelize.define('StateMaster', {
  state_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'state_id'
  },
  state_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'state_name'
  },
  state_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'state_code'
  },
  region_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'region_id'
  }
}, {
  tableName: 'table_state_master',
  timestamps: false
});

export default StateMaster;
