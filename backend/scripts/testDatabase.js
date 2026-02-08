import { sequelize } from '../config/database.js';
import BankMaster from '../models/BankMaster.js';
import Bank from '../models/Bank.js';

async function testDatabase() {
  try {
    console.log('Testing database connection...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✓ Database connection successful');
    
    // Sync models (create tables if they don't exist)
    console.log('\nSyncing database models...');
    await sequelize.sync({ alter: false });
    console.log('✓ Database models synchronized');
    
    // Check if tables exist and have data
    console.log('\nChecking tables...');
    
    const bankCount = await Bank.count();
    console.log(`✓ Banks table: ${bankCount} records`);
    
    const branchCount = await BankMaster.count();
    console.log(`✓ Bank Master table: ${branchCount} records`);
    
    if (branchCount === 0) {
      console.log('\n⚠ Warning: No data found in bank_master table');
      console.log('  You may need to import data using the CSV upload feature');
    }
    
    // Test a simple query
    if (branchCount > 0) {
      console.log('\nTesting search query...');
      const testBranch = await BankMaster.findOne({
        include: [{
          model: Bank,
          as: 'bank',
          attributes: ['id', 'bank_name']
        }]
      });
      
      if (testBranch) {
        console.log('✓ Search query test successful');
        console.log(`  Sample branch: ${testBranch.branch_name} - ${testBranch.ifsc_code}`);
      }
    }
    
    // Test states query
    const states = await BankMaster.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('state')), 'state']],
      limit: 5
    });
    console.log(`✓ States query: ${states.length} states found`);
    
    console.log('\n✓ All database tests passed!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n✗ Database test failed:');
    console.error(error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

testDatabase();



