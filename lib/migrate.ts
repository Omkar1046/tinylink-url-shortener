  import { pool } from './db';
  import fs from 'fs';
  import path from 'path';

  async function migrate() {
    try {
      const schemaPath = path.join(process.cwd(), 'lib', 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      await pool.query(schema);
      console.log('Database migration completed successfully');
    } catch (error) {
      console.error('Migration failed:', error);
      throw error;
    }
  }

  // Run migration if called directly
  if (require.main === module) {
    migrate()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  }

  export default migrate;