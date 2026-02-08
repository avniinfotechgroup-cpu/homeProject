import { sequelize } from '../config/database.js';

async function checkSampleData() {
  try {
    await sequelize.authenticate();
    console.log('Database connected\n');
    
    // Get a sample record
    const [results] = await sequelize.query('SELECT * FROM bank_master LIMIT 3');
    console.log('Sample bank_master records:');
    console.log('='.repeat(80));
    results.forEach((row, idx) => {
      console.log(`\nRecord ${idx + 1}:`);
      Object.keys(row).forEach(key => {
        const value = row[key];
        const displayValue = value && value.toString().length > 50 ? value.toString().substring(0, 50) + '...' : value;
        console.log(`  ${key.padEnd(20)}: ${displayValue}`);
      });
    });
    console.log('='.repeat(80));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkSampleData();



