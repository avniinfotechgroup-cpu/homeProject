import express from 'express';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import BankMaster from '../models/BankMaster.js';
import Bank from '../models/Bank.js';
import StateMaster from '../models/StateMaster.js';
import DistrictMaster from '../models/DistrictMaster.js';

const router = express.Router();

// Helper function to map database fields to frontend expected fields
function mapBranchFields(branch) {
  const data = branch.toJSON ? branch.toJSON() : branch;
  return {
    ...data,
    branch_name: data.branch_code || data.branch_name,
    address: data.branch_address || data.address,
    status: data.branch_status || data.status,
    city: data.city || null
  };
}

// Get all banks
router.get('/banks', async (req, res) => {
  try {
    const banks = await Bank.findAll({
      order: [['bank_name', 'ASC']]
    });
    res.json({ data: banks });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search by Bank Name (with filters: bank, state, district, branch)
router.get('/search/by-bank-name', async (req, res) => {
  try {
    const { bank_id, state, district, state_id, district_id, branch_name, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};

    if (bank_id) {
      where.bank_id = parseInt(bank_id);
    }

    // State: get name from master if state_id provided
    let stateName = state;
    if (state_id) {
      const stateRec = await StateMaster.findByPk(state_id);
      if (stateRec) stateName = stateRec.state_name;
    }
    if (stateName) {
      const stateVal = String(stateName).trim();
      where.state = { [Op.like]: `%${stateVal}%` };
    }

    // District: get name from master if district_id provided
    let districtName = district;
    if (district_id) {
      const districtRec = await DistrictMaster.findByPk(district_id);
      if (districtRec) districtName = districtRec.district_name;
    }
    if (districtName) {
      where.district = { [Op.like]: `%${String(districtName).trim()}%` };
    }

    if (branch_name) {
      where.branch_code = { [Op.like]: `%${branch_name}%` };
    }

    const include = [{
      model: Bank,
      as: 'bank',
      attributes: ['id', 'bank_name']
    }];

    let { count, rows } = await BankMaster.findAndCountAll({
      where,
      include,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['branch_code', 'ASC']]
    });

    // If no results with district filter, retry with state only (fallback)
    if (count === 0 && where.district) {
      const whereWithoutDistrict = { ...where };
      delete whereWithoutDistrict.district;
      const fallback = await BankMaster.findAndCountAll({
        where: whereWithoutDistrict,
        include,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['branch_code', 'ASC']]
      });
      count = fallback.count;
      rows = fallback.rows;
    }

    // Map fields to match frontend expectations
    const mappedBranches = rows.map(mapBranchFields);

    res.json({
      data: {
        branches: mappedBranches,
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search by IFSC Code
router.get('/search/by-ifsc', async (req, res) => {
  try {
    const { ifsc, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    if (!ifsc) {
      return res.status(400).json({ error: 'IFSC code is required' });
    }

    const where = {
      ifsc_code: { [Op.like]: `%${ifsc.toUpperCase().trim()}%` }
    };

    const include = [{
      model: Bank,
      as: 'bank',
      attributes: ['id', 'bank_name']
    }];

    const { count, rows } = await BankMaster.findAndCountAll({
      where,
      include,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['ifsc_code', 'ASC']]
    });

    // Map fields to match frontend expectations
    const mappedBranches = rows.map(mapBranchFields);

    res.json({
      data: {
        branches: mappedBranches,
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search by Address (state, district, address keyword)
router.get('/search/by-address', async (req, res) => {
  try {
    const { state, district, state_id, district_id, address, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};

    let stateName = state;
    if (state_id) {
      const stateRecord = await StateMaster.findByPk(state_id);
      if (stateRecord) stateName = stateRecord.state_name;
    }
    if (stateName) {
      where.state = { [Op.like]: `%${stateName}%` };
    }

    let districtName = district;
    if (district_id) {
      const districtRecord = await DistrictMaster.findByPk(district_id);
      if (districtRecord) districtName = districtRecord.district_name;
    }
    if (districtName) {
      where.district = { [Op.like]: `%${districtName}%` };
    }

    if (address) {
      where[Op.or] = [
        { branch_address: { [Op.like]: `%${address}%` } },
        { branch_code: { [Op.like]: `%${address}%` } }
      ];
    }

    const include = [{
      model: Bank,
      as: 'bank',
      attributes: ['id', 'bank_name']
    }];

    const { count, rows } = await BankMaster.findAndCountAll({
      where,
      include,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['branch_code', 'ASC']]
    });

    // Map fields to match frontend expectations
    const mappedBranches = rows.map(mapBranchFields);

    res.json({
      data: {
        branches: mappedBranches,
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get branch by IFSC (for detail page)
router.get('/branches/ifsc/:code', async (req, res) => {
  try {
    const branch = await BankMaster.findOne({
      where: { ifsc_code: req.params.code.toUpperCase() },
      include: [{
        model: Bank,
        as: 'bank',
        attributes: ['id', 'bank_name']
      }]
    });

    if (!branch) {
      return res.status(404).json({ error: 'Branch not found' });
    }

    // Map fields to match frontend expectations
    const mappedBranch = mapBranchFields(branch);

    res.json({ data: mappedBranch });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all states from state_master table (returns { state_id, state_name } for search)
router.get('/states', async (req, res) => {
  try {
    const states = await StateMaster.findAll({
      attributes: ['state_id', 'state_name'],
      order: [['state_name', 'ASC']]
    });
    res.json({ data: states.map(s => ({ state_id: s.state_id, state_name: s.state_name })) });
  } catch (error) {
    // Fallback to bank_master if state_master table doesn't exist
    try {
      const states = await BankMaster.findAll({
        attributes: [[sequelize.fn('DISTINCT', sequelize.col('state')), 'state']],
        order: [['state', 'ASC']]
      });
      res.json({ data: states.map((s, i) => ({ state_id: i + 1, state_name: s.state })) });
    } catch (fallbackError) {
      res.status(500).json({ error: fallbackError.message });
    }
  }
});

// Get districts from bank_master (matches actual data for search) - use when state_name from master may differ
router.get('/districts-from-banks', async (req, res) => {
  try {
    const { state, state_id } = req.query;
    if (!state && !state_id) {
      return res.status(400).json({ error: 'State or state_id parameter is required' });
    }
    let stateFilter = state?.toString().trim();
    if (state_id) {
      const stateRec = await StateMaster.findByPk(state_id);
      if (stateRec) stateFilter = stateRec.state_name;
    }
    if (!stateFilter) return res.json({ data: [] });
    const rows = await BankMaster.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('district')), 'district']],
      where: { state: { [Op.like]: `%${stateFilter}%` } },
      order: [[sequelize.col('district'), 'ASC']],
      raw: true
    });
    res.json({ data: rows.map(r => ({ district_id: r.district, district_name: r.district })) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get districts by state from table_district_master (accepts state name or state_id)
router.get('/districts', async (req, res) => {
  const { state, state_id } = req.query;
  if (!state && !state_id) {
    return res.status(400).json({ error: 'State or state_id parameter is required' });
  }

  try {
    let stateId = state_id ? parseInt(state_id) : null;
    if (!stateId && state) {
      const stateParam = state.toString().trim();
      const stateRecord = await StateMaster.findOne({
        where: { state_name: { [Op.like]: `%${stateParam}%` } }
      });
      if (!stateRecord) return res.json({ data: [] });
      stateId = stateRecord.state_id;
    }
    if (!stateId) return res.json({ data: [] });

    const districts = await DistrictMaster.findAll({
      attributes: ['district_id', 'district_name'],
      where: { state_id: stateId },
      order: [['district_name', 'ASC']]
    });
    res.json({ data: districts.map(d => ({ district_id: d.district_id, district_name: d.district_name })) });
  } catch (error) {
    // Fallback to bank_master if table_district_master doesn't exist
    try {
      const stateFilter = state_id
        ? (await StateMaster.findByPk(state_id))?.state_name
        : state?.toString().trim();
      if (!stateFilter) return res.json({ data: [] });
      const districts = await BankMaster.findAll({
        attributes: [[sequelize.fn('DISTINCT', sequelize.col('district')), 'district']],
        where: { state: { [Op.like]: `%${stateFilter}%` } },
        order: [['district', 'ASC']]
      });
      res.json({ data: districts.map((d, i) => ({ district_id: i + 1, district_name: d.district })) });
    } catch (fallbackError) {
      res.status(500).json({ error: fallbackError.message });
    }
  }
});

// Get branches by bank (for bank details page)
router.get('/banks/:bankId/branches', async (req, res) => {
  try {
    const { bankId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await BankMaster.findAndCountAll({
      where: { bank_id: bankId },
      include: [{
        model: Bank,
        as: 'bank',
        attributes: ['id', 'bank_name']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['state', 'ASC'], ['district', 'ASC'], ['branch_code', 'ASC']]
    });

    // Map fields to match frontend expectations
    const mappedBranches = rows.map(mapBranchFields);

    res.json({
      data: {
        branches: mappedBranches,
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get bank details
router.get('/banks/:bankId', async (req, res) => {
  try {
    const bank = await Bank.findByPk(req.params.bankId, {
      include: [{
        model: BankMaster,
        as: 'bankMaster',
        attributes: ['id', 'ifsc_code', 'branch_code', 'state', 'district'],
        limit: 10
      }]
    });

    if (!bank) {
      return res.status(404).json({ error: 'Bank not found' });
    }

    // Get total branch count
    const branchCount = await BankMaster.count({
      where: { bank_id: bank.id }
    });

    res.json({
      data: {
        ...bank.toJSON(),
        branchCount
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
