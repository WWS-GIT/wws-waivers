/**
 * Migration script to add boat type filtering for questions and guest adjustments
 * Run this to update existing databases
 */

const { neon } = require('@neondatabase/serverless');
require('dotenv').config({ path: '.env.local' });

async function migrate() {
  const sql = neon(process.env.POSTGRES_URL);

  try {
    console.log('Adding question_boat_types junction table...');

    // Create junction table
    await sql`
      CREATE TABLE IF NOT EXISTS question_boat_types (
        question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
        boat_type_id INTEGER REFERENCES boat_types(id) ON DELETE CASCADE,
        PRIMARY KEY (question_id, boat_type_id)
      )
    `;

    console.log('Adding guest adjustment fields to waiver_sessions...');

    // Add guest adjustment fields
    await sql`
      ALTER TABLE waiver_sessions
      ADD COLUMN IF NOT EXISTS original_guest_count INTEGER,
      ADD COLUMN IF NOT EXISTS guest_count_adjusted BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS guest_adjustment_reason TEXT
    `;

    console.log('Associating all questions with all boat types...');

    // Associate all questions with all boat types
    await sql`
      INSERT INTO question_boat_types (question_id, boat_type_id)
      SELECT q.id, b.id
      FROM questions q
      CROSS JOIN boat_types b
      ON CONFLICT DO NOTHING
    `;

    console.log('✅ Migration completed successfully!');
    console.log('- Question-boat type associations created');
    console.log('- Guest adjustment tracking enabled');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
