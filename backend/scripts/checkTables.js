import { sequelize } from '../config/database.js';

async function checkTables() {
  try {
    await sequelize.authenticate();
    console.log('Database connected\n');
    
    // Check what tables exist
    const [results] = await sequelize.query('SHOW TABLES');
    console.log('Existing tables:');
    const tableNames = results.map(row => Object.values(row)[0]);
    tableNames.forEach(name => console.log(`  - ${name}`));
    
    // Check if banks table exists and has structure
    if (tableNames.includes('banks')) {
      const [bankCols] = await sequelize.query('DESCRIBE banks');
      console.log('\nbanks table structure:');
      bankCols.forEach(col => {
        console.log(`  ${col.Field.padEnd(20)} | ${col.Type}`);
      });
    } else {
      console.log('\nbanks table does NOT exist');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkTables();



