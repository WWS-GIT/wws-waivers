/**
 * Migration script to add capacity column to boat_types table
 * Run this if you already have a database set up from before
 */

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function migrate() {
  const sql = neon(process.env.POSTGRES_URL);

  try {
    console.log('Adding capacity column to boat_types table...');

    // Add capacity column if it doesn't exist
    await sql`
      ALTER TABLE boat_types
      ADD COLUMN IF NOT EXISTS capacity INTEGER NOT NULL DEFAULT 3
      CHECK (capacity >= 1 AND capacity <= 12)
    `;

    console.log('✅ Migration completed successfully!');
    console.log('All boat types now have a capacity field (default: 3)');
    console.log('\nYou can update specific boat capacities in the admin panel.');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
