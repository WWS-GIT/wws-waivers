-- Wharfside Watersports Waiver Management System
-- Database Schema

-- Boat Types Table
CREATE TABLE IF NOT EXISTS boat_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    capacity INTEGER NOT NULL DEFAULT 3 CHECK (capacity >= 1 AND capacity <= 12),
    waiver_template TEXT NOT NULL,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id SERIAL PRIMARY KEY,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Question Boat Types Junction Table (many-to-many)
CREATE TABLE IF NOT EXISTS question_boat_types (
    question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
    boat_type_id INTEGER REFERENCES boat_types(id) ON DELETE CASCADE,
    PRIMARY KEY (question_id, boat_type_id)
);

-- Waiver Sessions Table
CREATE TABLE IF NOT EXISTS waiver_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    boat_type_id INTEGER REFERENCES boat_types(id),
    captain_first_name VARCHAR(255) NOT NULL,
    captain_last_name VARCHAR(255) NOT NULL,
    guest_count INTEGER NOT NULL CHECK (guest_count >= 1 AND guest_count <= 12),
    original_guest_count INTEGER,
    guest_count_adjusted BOOLEAN DEFAULT false,
    guest_adjustment_reason TEXT,
    video_completed BOOLEAN DEFAULT false,
    video_completed_at TIMESTAMP,
    quiz_score INTEGER,
    quiz_attempts INTEGER DEFAULT 0,
    quiz_passed BOOLEAN DEFAULT false,
    quiz_completed_at TIMESTAMP,
    insurance_completed BOOLEAN DEFAULT false,
    insurance_completed_at TIMESTAMP,
    insurance_accepted BOOLEAN DEFAULT false,
    insurance_cost DECIMAL(10, 2),
    insurance_deductible DECIMAL(10, 2),
    status VARCHAR(50) DEFAULT 'started' CHECK (status IN ('started', 'video_complete', 'quiz_passed', 'insurance_complete', 'waivers_complete')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    advance_token VARCHAR(255) UNIQUE
);

-- Damage Items Table (configurable per boat type - informational)
CREATE TABLE IF NOT EXISTS damage_items (
    id SERIAL PRIMARY KEY,
    boat_type_id INTEGER REFERENCES boat_types(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    display_order INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insurance Options (per boat type)
CREATE TABLE IF NOT EXISTS insurance_options (
    id SERIAL PRIMARY KEY,
    boat_type_id INTEGER REFERENCES boat_types(id) ON DELETE CASCADE UNIQUE,
    insurance_cost DECIMAL(10, 2) NOT NULL DEFAULT 50.00,
    deductible DECIMAL(10, 2) NOT NULL DEFAULT 500.00,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Waiver Signatures Table
CREATE TABLE IF NOT EXISTS waiver_signatures (
    id SERIAL PRIMARY KEY,
    session_id UUID REFERENCES waiver_sessions(id) ON DELETE CASCADE,
    guest_number INTEGER NOT NULL CHECK (guest_number >= 1),
    full_name VARCHAR(255) NOT NULL,
    signature_data TEXT NOT NULL,
    signed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45)
);

-- Configuration Table
CREATE TABLE IF NOT EXISTS config (
    key VARCHAR(255) PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sessions_status ON waiver_sessions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_created ON waiver_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_captain ON waiver_sessions(captain_last_name, captain_first_name);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON waiver_sessions(advance_token);
CREATE INDEX IF NOT EXISTS idx_signatures_session ON waiver_signatures(session_id);
CREATE INDEX IF NOT EXISTS idx_questions_active ON questions(active);
CREATE INDEX IF NOT EXISTS idx_boat_types_active ON boat_types(active);
CREATE INDEX IF NOT EXISTS idx_damage_items_boat_type ON damage_items(boat_type_id, active);

-- Insert default configuration values
INSERT INTO config (key, value, description) VALUES
    ('youtube_video_url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'URL of the training video on YouTube'),
    ('passing_score', '80', 'Minimum percentage score required to pass the quiz'),
    ('questions_per_quiz', '5', 'Number of questions to show in each quiz attempt')
ON CONFLICT (key) DO NOTHING;

-- Insert sample boat types
INSERT INTO boat_types (name, capacity, waiver_template) VALUES
    ('Dinghy', 3, '<h2>Dinghy Rental Waiver</h2><p>By signing this waiver, you acknowledge that you have received proper training and understand the risks associated with operating a dinghy in the US Virgin Islands waters.</p><p><strong>Risks include but are not limited to:</strong></p><ul><li>Collision with other vessels or objects</li><li>Capsizing or swamping</li><li>Injury from equipment or sudden movements</li><li>Weather-related hazards</li><li>Marine life encounters</li></ul><p>You agree to operate the vessel responsibly and in accordance with all applicable laws and regulations.</p>'),
    ('22 Foot Zodiac', 3, '<h2>22 Foot Zodiac Rental Waiver</h2><p>By signing this waiver, you acknowledge that you have received proper training and understand the risks associated with operating a 22-foot Zodiac vessel in the US Virgin Islands waters.</p><p><strong>Risks include but are not limited to:</strong></p><ul><li>Collision with other vessels or objects</li><li>High-speed operation hazards</li><li>Injury from equipment or sudden movements</li><li>Weather-related hazards</li><li>Marine life encounters</li><li>Fuel system hazards</li></ul><p>You agree to operate the vessel responsibly, maintain safe speeds, and follow all applicable laws and regulations.</p>'),
    ('Medline 9 Twin Engine', 3, '<h2>Medline 9 Twin Engine Rental Waiver</h2><p>By signing this waiver, you acknowledge that you have received proper training and understand the risks associated with operating a Medline 9 twin engine vessel in the US Virgin Islands waters.</p><p><strong>Risks include but are not limited to:</strong></p><ul><li>Collision with other vessels or objects</li><li>Twin engine coordination challenges</li><li>Injury from equipment or sudden movements</li><li>Weather-related hazards</li><li>Marine life encounters</li><li>Fuel system hazards</li><li>Mechanical failures</li></ul><p>You agree to operate the vessel responsibly, understand twin engine operation, and follow all applicable laws and regulations.</p>')
ON CONFLICT (name) DO NOTHING;

-- Insert sample quiz questions
INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer) VALUES
    ('What should you do if you see a red flag at the beach?', 'Go swimming anyway', 'Stay out of the water', 'Only go in waist-deep', 'Check with other swimmers', 'B'),
    ('When approaching a dock, you should:', 'Speed up to maintain control', 'Slow down and approach at an angle', 'Turn off the engine early', 'Approach perpendicular to the dock', 'B'),
    ('If you fall overboard, the first thing you should do is:', 'Try to swim to the boat', 'Remove your life jacket', 'Stay calm and keep your life jacket on', 'Wave your arms frantically', 'C'),
    ('What does a white buoy with orange markings indicate?', 'Swimming area', 'Controlled or restricted area', 'Fishing zone', 'Speed zone', 'B'),
    ('Before starting the engine, you should always:', 'Check fuel levels only', 'Ensure all passengers are seated and aware', 'Rev the engine to test it', 'Untie all lines first', 'B'),
    ('The safest speed to operate in crowded waters is:', 'As fast as possible', 'Half throttle', 'Slow, no-wake speed', 'Full throttle to get through quickly', 'C'),
    ('If caught in a storm while boating, you should:', 'Head to the nearest shore immediately', 'Lower anchor and wait', 'Head to the nearest safe harbor slowly', 'Speed up to outrun the storm', 'C'),
    ('Life jackets should be worn:', 'Only by children', 'Only by non-swimmers', 'By all passengers at all times', 'Only in rough weather', 'C'),
    ('What is the purpose of a kill switch (engine cutoff)?', 'To turn off music', 'To stop the engine if the operator is thrown overboard', 'To control speed', 'To start the engine', 'B'),
    ('When fueling a boat, you must:', 'Keep the engine running', 'Allow smoking on deck', 'Turn off engine and electrical equipment', 'Fill tank while passengers are aboard', 'C'),
    ('The right-of-way rule for boats meeting head-on is:', 'Larger boat has right of way', 'Both turn to starboard (right)', 'Both turn to port (left)', 'Faster boat goes first', 'B'),
    ('How far must you stay from a diver-down flag?', '50 feet', '100 feet', '200 feet', '300 feet', 'D'),
    ('What does three short blasts on a horn mean?', 'I am operating in reverse', 'Danger ahead', 'I am turning right', 'Emergency', 'A'),
    ('If your boat capsizes, you should:', 'Try to flip it back over', 'Stay with the boat', 'Swim to shore', 'Remove your life jacket', 'B'),
    ('The minimum age to operate a motorboat in the USVI is:', '16 years old', '18 years old', '21 years old', '14 years old', 'A'),
    ('When is it legal to operate a boat under the influence?', 'Never', 'Only at night', 'Only in international waters', 'With a designated spotter', 'A'),
    ('What should you check before every trip?', 'Only fuel level', 'Weather forecast, fuel, safety equipment', 'Number of passengers only', 'Radio stations', 'B'),
    ('If you see someone in distress in the water, you should:', 'Jump in immediately to help', 'Throw them a flotation device and call for help', 'Speed toward them quickly', 'Signal for them to swim to you', 'B'),
    ('Navigation lights must be used:', 'Only at night', 'From sunset to sunrise and in reduced visibility', 'Only in harbor', 'Never on small boats', 'B'),
    ('The best way to avoid carbon monoxide poisoning on a boat is:', 'Keep enclosed areas well ventilated', 'Run engine at full speed', 'Close all hatches', 'Disable ventilation fans', 'A')
ON CONFLICT DO NOTHING;

-- Associate all questions with all boat types (for now)
INSERT INTO question_boat_types (question_id, boat_type_id)
SELECT q.id, b.id
FROM questions q
CROSS JOIN boat_types b
ON CONFLICT DO NOTHING;

-- Insert sample damage items for each boat type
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
ON CONFLICT DO NOTHING;

-- Insert default insurance options for each boat type
INSERT INTO insurance_options (boat_type_id, insurance_cost, deductible, description) VALUES
    (1, 35.00, 500.00, 'Covers all damage items listed above. You are responsible for the deductible amount.'),
    (2, 50.00, 750.00, 'Covers all damage items listed above. You are responsible for the deductible amount.'),
    (3, 75.00, 1000.00, 'Covers all damage items listed above. You are responsible for the deductible amount.')
ON CONFLICT DO NOTHING;
