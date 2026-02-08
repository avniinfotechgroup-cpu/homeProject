import express from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import csv from 'csv-parser';
import fs from 'fs';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import Admin from '../models/Admin.js';
import Bank from '../models/Bank.js';
import Branch from '../models/Branch.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for CSV upload
const upload = multer({
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await admin.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get admin dashboard stats
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const totalBanks = await Bank.count();
    const totalBranches = await Branch.count();
    const activeBranches = await Branch.count({ where: { status: 'active' } });
    const inactiveBranches = await Branch.count({ where: { status: 'inactive' } });

    // Banks by state
    const banksByState = await Branch.findAll({
      attributes: [
        'state',
        [sequelize.fn('COUNT', sequelize.col('Branch.id')), 'count']
      ],
      group: ['state'],
      order: [[sequelize.fn('COUNT', sequelize.col('Branch.id')), 'DESC']],
      limit: 10
    });

    // Recently added branches
    const recentBranches = await Branch.findAll({
      include: [{
        model: Bank,
        as: 'bank'
      }],
      order: [['created_at', 'DESC']],
      limit: 10
    });

    res.json({
      stats: {
        totalBanks,
        totalBranches,
        activeBranches,
        inactiveBranches
      },
      banksByState: banksByState.map(item => ({
        state: item.state,
        count: parseInt(item.dataValues.count)
      })),
      recentBranches
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create branch
router.post('/branch', authenticateToken, async (req, res) => {
  try {
    const { bank_name, branch_name, ifsc_code, address, state, district, status } = req.body;

    // Find or create bank
    let bank = await Bank.findOne({ where: { bank_name } });
    if (!bank) {
      bank = await Bank.create({ bank_name });
    }

    // Check if IFSC already exists
    const existingBranch = await Branch.findOne({ where: { ifsc_code: ifsc_code.toUpperCase() } });
    if (existingBranch) {
      return res.status(400).json({ error: 'IFSC code already exists' });
    }

    const branch = await Branch.create({
      bank_id: bank.id,
      branch_name,
      ifsc_code: ifsc_code.toUpperCase(),
      address,
      state,
      district,
      status: status || 'active'
    });

    const branchWithBank = await Branch.findByPk(branch.id, {
      include: [{ model: Bank, as: 'bank' }]
    });

    res.status(201).json(branchWithBank);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update branch
router.put('/branch/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { bank_name, branch_name, ifsc_code, address, state, district, status } = req.body;

    const branch = await Branch.findByPk(id);
    if (!branch) {
      return res.status(404).json({ error: 'Branch not found' });
    }

    // If bank name changed, update bank
    if (bank_name && bank_name !== branch.bank?.bank_name) {
      let bank = await Bank.findOne({ where: { bank_name } });
      if (!bank) {
        bank = await Bank.create({ bank_name });
      }
      branch.bank_id = bank.id;
    }

    // Check IFSC uniqueness if changed
    if (ifsc_code && ifsc_code.toUpperCase() !== branch.ifsc_code) {
      const existingBranch = await Branch.findOne({
        where: { ifsc_code: ifsc_code.toUpperCase() }
      });
      if (existingBranch) {
        return res.status(400).json({ error: 'IFSC code already exists' });
      }
      branch.ifsc_code = ifsc_code.toUpperCase();
    }

    if (branch_name) branch.branch_name = branch_name;
    if (address) branch.address = address;
    if (state) branch.state = state;
    if (district) branch.district = district;
    if (status) branch.status = status;

    await branch.save();

    const updatedBranch = await Branch.findByPk(branch.id, {
      include: [{ model: Bank, as: 'bank' }]
    });

    res.json(updatedBranch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete branch
router.delete('/branch/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByPk(id);
    if (!branch) {
      return res.status(404).json({ error: 'Branch not found' });
    }

    await branch.destroy();
    res.json({ message: 'Branch deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all branches (admin view with pagination)
router.get('/branches', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where[Op.or] = [
        { branch_name: { [Op.like]: `%${search}%` } },
        { ifsc_code: { [Op.like]: `%${search.toUpperCase()}%` } },
        { state: { [Op.like]: `%${search}%` } },
        { district: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Branch.findAndCountAll({
      where,
      include: [{
        model: Bank,
        as: 'bank'
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      branches: rows,
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CSV Upload
router.post('/upload-csv', authenticateToken, upload.single('csv'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'CSV file is required' });
  }

  const errors = [];
  let successCount = 0;
  let failCount = 0;
  const rows = [];

  try {
    // First, read all rows from CSV
    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (row) => {
          rows.push(row);
        })
        .on('end', resolve)
        .on('error', reject);
    });

    // Process rows sequentially
    for (const row of rows) {
      try {
        const { bank_name, branch_name, ifsc, address, state, district, status } = row;

        if (!bank_name || !branch_name || !ifsc || !state || !district) {
          errors.push({
            row,
            error: 'Missing required fields'
          });
          failCount++;
          continue;
        }

        // Validate IFSC format
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase())) {
          errors.push({
            row,
            error: 'Invalid IFSC format'
          });
          failCount++;
          continue;
        }

        // Find or create bank
        let bank = await Bank.findOne({ where: { bank_name } });
        if (!bank) {
          bank = await Bank.create({ bank_name });
        }

        // Check if IFSC exists
        const existingBranch = await Branch.findOne({
          where: { ifsc_code: ifsc.toUpperCase() }
        });

        if (existingBranch) {
          errors.push({
            row,
            error: 'IFSC code already exists'
          });
          failCount++;
          continue;
        }

        // Create branch
        await Branch.create({
          bank_id: bank.id,
          branch_name,
          ifsc_code: ifsc.toUpperCase(),
          address: address || null,
          state,
          district,
          status: status?.toLowerCase() === 'inactive' ? 'inactive' : 'active'
        });

        successCount++;
      } catch (error) {
        errors.push({
          row,
          error: error.message
        });
        failCount++;
      }
    }

    // Delete uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      message: 'CSV processing completed',
      success: successCount,
      failed: failCount,
      errors: errors.slice(0, 50) // Limit errors to first 50
    });
  } catch (error) {
    // Delete uploaded file on error
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

export default router;

