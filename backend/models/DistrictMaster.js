import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
import StateMaster from './StateMaster.js';

const DistrictMaster = sequelize.define('DistrictMaster', {
  district_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'district_id'
  },
  district_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'district_name'
  },
  state_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'table_state_master',
      key: 'state_id'
    },
    field: 'state_id'
  },
  district_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'district_code'
  }
}, {
  tableName: 'table_district_master',
  timestamps: false
});

DistrictMaster.belongsTo(StateMaster, { foreignKey: 'state_id', targetKey: 'state_id' });

export default DistrictMaster;
