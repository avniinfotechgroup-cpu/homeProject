import { sequelize } from '../config/database.js';
import BankMaster from '../models/BankMaster.js';
import Bank from '../models/Bank.js';
import { Op } from 'sequelize';

async function testSearchEndpoints() {
  try {
    await sequelize.authenticate();
    console.log('Testing search endpoints...\n');
    
    // Test 1: Search by IFSC
    console.log('1. Testing IFSC search...');
    const ifscResults = await BankMaster.findAndCountAll({
      where: { ifsc_code: { [Op.like]: '%IBKL0000046%' } },
      include: [{ model: Bank, as: 'bank', attributes: ['id', 'bank_name'] }],
      limit: 5
    });
    console.log(`   ✓ Found ${ifscResults.count} results`);
    if (ifscResults.rows.length > 0) {
      const branch = ifscResults.rows[0];
      console.log(`   ✓ Sample: ${branch.branch_code} - ${branch.ifsc_code}`);
    }
    
    // Test 2: Search by Bank Name
    console.log('\n2. Testing Bank Name search...');
    const bankResults = await BankMaster.findAndCountAll({
      where: { bank_id: 359 },
      include: [{ model: Bank, as: 'bank', attributes: ['id', 'bank_name'] }],
      limit: 5
    });
    console.log(`   ✓ Found ${bankResults.count} results`);
    
    // Test 3: Search by State
    console.log('\n3. Testing State search...');
    const stateResults = await BankMaster.findAndCountAll({
      where: { state: { [Op.like]: '%Kerala%' } },
      include: [{ model: Bank, as: 'bank', attributes: ['id', 'bank_name'] }],
      limit: 5
    });
    console.log(`   ✓ Found ${stateResults.count} results`);
    
    // Test 4: Search by Address
    console.log('\n4. Testing Address search...');
    const addressResults = await BankMaster.findAndCountAll({
      where: {
        [Op.or]: [
          { branch_address: { [Op.like]: '%Trivandrum%' } },
          { branch_code: { [Op.like]: '%Trivandrum%' } }
        ]
      },
      include: [{ model: Bank, as: 'bank', attributes: ['id', 'bank_name'] }],
      limit: 5
    });
    console.log(`   ✓ Found ${addressResults.count} results`);
    
    console.log('\n✓ All search endpoint tests passed!');
    process.exit(0);
    
  } catch (error) {
    console.error('\n✗ Search test failed:');
    console.error(error.message);
    process.exit(1);
  }
}

testSearchEndpoints();



