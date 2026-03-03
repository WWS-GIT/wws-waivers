const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function migrate() {
  const sql = neon(process.env.POSTGRES_URL);

  try {
    console.log('Adding insurance fields to waiver_sessions...');
    await sql`
      ALTER TABLE waiver_sessions
      ADD COLUMN IF NOT EXISTS insurance_accepted BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_cost DECIMAL(10, 2),
      ADD COLUMN IF NOT EXISTS insurance_deductible DECIMAL(10, 2)
    `;

    console.log('Creating insurance_options table...');
    await sql`
      CREATE TABLE IF NOT EXISTS insurance_options (
        id SERIAL PRIMARY KEY,
        boat_type_id INTEGER REFERENCES boat_types(id) ON DELETE CASCADE UNIQUE,
        insurance_cost DECIMAL(10, 2) NOT NULL DEFAULT 50.00,
        deductible DECIMAL(10, 2) NOT NULL DEFAULT 500.00,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Dropping damage_acceptances table (no longer needed)...');
    await sql`DROP TABLE IF EXISTS damage_acceptances CASCADE`;

    console.log('Removing old damage_acceptances index...');
    await sql`DROP INDEX IF EXISTS idx_damage_acceptances_session`;

    console.log('Inserting default insurance options...');
    await sql`
      INSERT INTO insurance_options (boat_type_id, insurance_cost, deductible, description) VALUES
        (1, 35.00, 500.00, 'Covers all damage items listed above. You are responsible for the deductible amount.'),
        (2, 50.00, 750.00, 'Covers all damage items listed above. You are responsible for the deductible amount.'),
        (3, 75.00, 1000.00, 'Covers all damage items listed above. You are responsible for the deductible amount.')
      ON CONFLICT (boat_type_id) DO NOTHING
    `;

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
