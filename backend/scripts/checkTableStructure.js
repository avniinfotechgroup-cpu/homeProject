import { sequelize } from '../config/database.js';

async function checkTableStructure() {
  try {
    await sequelize.authenticate();
    console.log('Database connected\n');
    
    // Check bank_master table structure
    const [results] = await sequelize.query('DESCRIBE bank_master');
    console.log('Current bank_master table structure:');
    console.log('='.repeat(60));
    results.forEach(col => {
      console.log(`${col.Field.padEnd(20)} | ${col.Type.padEnd(20)} | ${col.Null} | ${col.Key} | ${col.Default || 'NULL'}`);
    });
    console.log('='.repeat(60));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkTableStructure();



