/**
 * Production Database Setup Script
 * Run this once to initialize your production database with schema and seed data
 */

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const { sql } = require('@vercel/postgres');

async function setupDatabase() {
  console.log('🚀 Starting database setup...\n');

  try {
    // Read schema file
    const fs = require('fs');
    const schema = fs.readFileSync('./schema.sql', 'utf8');

    console.log('📋 Creating database schema...');
    await sql.query(schema);
    console.log('✅ Schema created successfully\n');

    // Insert initial config
    console.log('⚙️  Setting up configuration...');
    await sql`
      INSERT INTO config (key, value, description) VALUES
      ('youtube_video_url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'URL of the training video'),
      ('passing_score', '80', 'Minimum percentage required to pass the quiz'),
      ('questions_per_quiz', '5', 'Number of questions to show in each quiz attempt')
      ON CONFLICT (key) DO NOTHING
    `;
    console.log('✅ Configuration set\n');

    // Insert sample boat types
    console.log('🚤 Creating boat types...');
    await sql`
      INSERT INTO boat_types (name, capacity, waiver_template, active) VALUES
      ('Dinghy', 3, '<h2>Dinghy Rental Agreement</h2><p>This agreement is entered into between Wharfside Watersports and the undersigned renter for the rental of a Dinghy.</p><h3>Terms and Conditions</h3><ol><li>The renter must be at least 18 years of age.</li><li>The renter agrees to operate the vessel safely and responsibly.</li><li>The renter accepts full responsibility for any damage to the vessel.</li><li>The renter agrees to follow all local maritime laws and regulations.</li></ol>', true),
      ('22 Foot Zodiac', 8, '<h2>22 Foot Zodiac Rental Agreement</h2><p>This agreement is entered into between Wharfside Watersports and the undersigned renter for the rental of a 22 Foot Zodiac.</p><h3>Terms and Conditions</h3><ol><li>The renter must be at least 18 years of age.</li><li>The renter agrees to operate the vessel safely and responsibly.</li><li>The renter accepts full responsibility for any damage to the vessel.</li><li>The renter agrees to follow all local maritime laws and regulations.</li><li>Maximum capacity: 8 passengers.</li></ol>', true),
      ('Medline 9 Twin Engine', 12, '<h2>Medline 9 Twin Engine Rental Agreement</h2><p>This agreement is entered into between Wharfside Watersports and the undersigned renter for the rental of a Medline 9 Twin Engine.</p><h3>Terms and Conditions</h3><ol><li>The renter must be at least 18 years of age.</li><li>The renter agrees to operate the vessel safely and responsibly.</li><li>The renter accepts full responsibility for any damage to the vessel.</li><li>The renter agrees to follow all local maritime laws and regulations.</li><li>Maximum capacity: 12 passengers.</li><li>Twin engine operation requires additional care and attention.</li></ol>', true)
      ON CONFLICT (name) DO NOTHING
    `;
    console.log('✅ Boat types created\n');

    // Get boat type IDs
    const { rows: boatTypes } = await sql`SELECT id FROM boat_types ORDER BY id`;

    // Insert sample questions
    console.log('❓ Creating quiz questions...');
    await sql`
      INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, active) VALUES
      ('What should you do before starting the engine?', 'Check that all passengers are seated', 'Turn on the radio', 'Raise the anchor', 'Open the cooler', 'A', true),
      ('What is the maximum speed in a no-wake zone?', 'Idle speed only', '10 mph', '15 mph', '20 mph', 'A', true),
      ('What side should you pass another vessel on when meeting head-on?', 'Port (left) side', 'Starboard (right) side', 'Either side', 'The captain decides', 'B', true),
      ('What does a red buoy indicate?', 'Keep the buoy on your left when returning to harbor', 'Keep the buoy on your right when returning to harbor', 'Danger - stay away', 'Safe swimming area', 'B', true),
      ('What should you do if someone falls overboard?', 'Throw a flotation device and keep them in sight', 'Jump in after them', 'Speed away to get help', 'Wait for them to swim back', 'A', true),
      ('How many life jackets are required on board?', 'One for each passenger', 'Two total', 'Only for children', 'None if everyone can swim', 'A', true),
      ('What does three short horn blasts mean?', 'I am operating in reverse', 'I am turning right', 'I am turning left', 'Emergency', 'A', true),
      ('What is the proper way to fuel the boat?', 'Turn off engine and all electronics', 'Keep engine running', 'Fuel while passengers are swimming', 'Fuel at maximum speed', 'A', true),
      ('What should you do in rough weather?', 'Head to shore immediately and safely', 'Speed up to get through it faster', 'Anchor in place', 'Continue as normal', 'A', true),
      ('What is the minimum age to operate a rental vessel?', '18 years old', '16 years old', '21 years old', 'Any age with a license', 'A', true)
      ON CONFLICT DO NOTHING
    `;
    console.log('✅ Questions created\n');

    // Associate all questions with all boat types
    console.log('🔗 Linking questions to boat types...');
    const { rows: questions } = await sql`SELECT id FROM questions ORDER BY id`;

    for (const question of questions) {
      for (const boatType of boatTypes) {
        await sql`
          INSERT INTO question_boat_types (question_id, boat_type_id)
          VALUES (${question.id}, ${boatType.id})
          ON CONFLICT DO NOTHING
        `;
      }
    }
    console.log('✅ All questions linked to all boat types\n');

    // Create sample damage items
    console.log('💰 Creating damage items for boat types...');
    for (const boatType of boatTypes) {
      await sql`
        INSERT INTO damage_items (boat_type_id, item_name, price, display_order, active) VALUES
        (${boatType.id}, 'Propeller Damage', 500.00, 1, true),
        (${boatType.id}, 'Hull Damage', 1000.00, 2, true),
        (${boatType.id}, 'Lost Anchor', 150.00, 3, true),
        (${boatType.id}, 'Damaged Safety Equipment', 200.00, 4, true),
        (${boatType.id}, 'Engine Damage', 2500.00, 5, true)
        ON CONFLICT DO NOTHING
      `;
    }
    console.log('✅ Damage items created\n');

    // Create insurance options
    console.log('🛡️  Creating insurance options...');
    for (const boatType of boatTypes) {
      await sql`
        INSERT INTO insurance_options (boat_type_id, insurance_cost, deductible, description)
        VALUES (${boatType.id}, 50.00, 500.00, 'Comprehensive coverage with $500 deductible. Covers all damage items listed above.')
        ON CONFLICT (boat_type_id) DO NOTHING
      `;
    }
    console.log('✅ Insurance options created\n');

    console.log('🎉 Database setup complete!');
    console.log('\n📊 Summary:');
    console.log('   - 3 boat types created');
    console.log('   - 10 quiz questions created');
    console.log('   - All questions linked to all boat types');
    console.log('   - Damage items configured');
    console.log('   - Insurance options configured');
    console.log('   - System configuration set');
    console.log('\n✅ Your application is ready to use!');

  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

setupDatabase();
