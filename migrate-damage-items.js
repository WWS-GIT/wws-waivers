const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function migrate() {
  const sql = neon(process.env.POSTGRES_URL);

  try {
    console.log('Creating damage_items table...');
    await sql`
      CREATE TABLE IF NOT EXISTS damage_items (
        id SERIAL PRIMARY KEY,
        boat_type_id INTEGER REFERENCES boat_types(id) ON DELETE CASCADE,
        item_name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        display_order INTEGER DEFAULT 0,
        active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Creating damage_acceptances table...');
    await sql`
      CREATE TABLE IF NOT EXISTS damage_acceptances (
        id SERIAL PRIMARY KEY,
        session_id UUID REFERENCES waiver_sessions(id) ON DELETE CASCADE,
        item_name VARCHAR(255) NOT NULL,
        item_price DECIMAL(10, 2) NOT NULL,
        accepted BOOLEAN NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    console.log('Adding insurance fields to waiver_sessions...');
    await sql`
      ALTER TABLE waiver_sessions
      ADD COLUMN IF NOT EXISTS insurance_completed BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_completed_at TIMESTAMP
    `;

    console.log('Updating status check constraint...');
    // Drop and recreate the constraint with new value
    await sql`
      ALTER TABLE waiver_sessions DROP CONSTRAINT IF EXISTS waiver_sessions_status_check
    `;
    await sql`
      ALTER TABLE waiver_sessions
      ADD CONSTRAINT waiver_sessions_status_check
      CHECK (status IN ('started', 'video_complete', 'quiz_passed', 'insurance_complete', 'waivers_complete'))
    `;

    console.log('Creating indexes...');
    await sql`
      CREATE INDEX IF NOT EXISTS idx_damage_items_boat_type ON damage_items(boat_type_id, active)
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_damage_acceptances_session ON damage_acceptances(session_id)
    `;

    console.log('Inserting sample damage items...');
    await sql`
      INSERT INTO damage_items (boat_type_id, item_name, price, display_order) VALUES
        (1, 'Propeller', 450.00, 1),
        (1, 'Hull Damage', 800.00, 2),
        (1, 'Oar/Paddle', 75.00, 3),
        (1, 'Anchor', 125.00, 4),
        (2, 'Propeller', 650.00, 1),
        (2, 'Hull Damage', 1500.00, 2),
        (2, 'Steering System', 950.00, 3),
        (2, 'Tubes/Pontoons', 2000.00, 4),
        (2, 'Anchor', 200.00, 5),
        (3, 'Propeller (per engine)', 750.00, 1),
        (3, 'Hull Damage', 2500.00, 2),
        (3, 'Steering System', 1200.00, 3),
        (3, 'Engine Damage (per engine)', 3500.00, 4),
        (3, 'Anchor', 250.00, 5)
      ON CONFLICT DO NOTHING
    `;

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
