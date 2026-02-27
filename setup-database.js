// Quick database setup script
require('dotenv').config({ path: '.env.local' });

const { sql } = require('@vercel/postgres');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  try {
    console.log('📦 Reading schema.sql...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('🔌 Connecting to database...');
    console.log('Host:', process.env.POSTGRES_HOST);

    // Split by semicolons and execute each statement
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    console.log(`📝 Executing ${statements.length} SQL statements...\n`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];

      // Skip comments
      if (statement.startsWith('--')) continue;

      try {
        await sql.query(statement);

        // Show progress for key operations
        if (statement.includes('CREATE TABLE')) {
          const match = statement.match(/CREATE TABLE (?:IF NOT EXISTS )?(\w+)/i);
          if (match) console.log(`  ✓ Created table: ${match[1]}`);
        } else if (statement.includes('CREATE INDEX')) {
          const match = statement.match(/CREATE INDEX (?:IF NOT EXISTS )?(\w+)/i);
          if (match) console.log(`  ✓ Created index: ${match[1]}`);
        } else if (statement.includes('INSERT INTO boat_types')) {
          console.log(`  ✓ Inserted boat types`);
        } else if (statement.includes('INSERT INTO questions')) {
          console.log(`  ✓ Inserted quiz questions`);
        } else if (statement.includes('INSERT INTO config')) {
          console.log(`  ✓ Inserted configuration`);
        }
      } catch (err) {
        // Ignore "already exists" errors
        if (!err.message.includes('already exists')) {
          console.error(`  ✗ Error:`, err.message);
        }
      }
    }

    // Verify setup
    console.log('\n🔍 Verifying setup...');
    const { rows: boatTypes } = await sql`SELECT COUNT(*) as count FROM boat_types`;
    const { rows: questions } = await sql`SELECT COUNT(*) as count FROM questions`;
    const { rows: config } = await sql`SELECT COUNT(*) as count FROM config`;

    console.log(`  ✓ Boat types: ${boatTypes[0].count}`);
    console.log(`  ✓ Questions: ${questions[0].count}`);
    console.log(`  ✓ Config entries: ${config[0].count}`);

    console.log('\n✅ Database setup complete!\n');
    console.log('Next step: Run "npm run dev" to start the application');

  } catch (error) {
    console.error('\n❌ Error setting up database:');
    console.error(error);
    process.exit(1);
  }
}

setupDatabase();
