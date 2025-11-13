-- АвтоГуру Database Initialization Script
-- This script creates the database schema and loads seed data
-- Used by Docker container on first initialization

-- =====================================================
-- PART 1: DATABASE SCHEMA
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'mechanic', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cars table
CREATE TABLE IF NOT EXISTS cars (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INTEGER NOT NULL CHECK (year >= 1900 AND year <= 2100),
    vin VARCHAR(17) UNIQUE,
    mileage INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Issues table (car repair issues/problems)
CREATE TABLE IF NOT EXISTS issues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    car_id UUID NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    severity VARCHAR(50) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Solutions table (crowdsourced solutions to issues)
CREATE TABLE IF NOT EXISTS solutions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    cost_estimate DECIMAL(10, 2),
    time_estimate INTEGER, -- in minutes
    upvotes INTEGER DEFAULT 0,
    downvotes INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Comments table (comments on issues and solutions)
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
    solution_id UUID REFERENCES solutions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_parent CHECK (
        (issue_id IS NOT NULL AND solution_id IS NULL) OR
        (issue_id IS NULL AND solution_id IS NOT NULL)
    )
);

-- AI Predictions table (store AI model predictions)
CREATE TABLE IF NOT EXISTS ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    predicted_issue_type VARCHAR(100),
    confidence_score DECIMAL(3, 2),
    recommendations JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tags table (for categorizing issues)
CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Issue Tags junction table
CREATE TABLE IF NOT EXISTS issue_tags (
    issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (issue_id, tag_id)
);

-- User Votes table (track user votes on solutions)
CREATE TABLE IF NOT EXISTS user_votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    solution_id UUID NOT NULL REFERENCES solutions(id) ON DELETE CASCADE,
    vote_type VARCHAR(10) CHECK (vote_type IN ('upvote', 'downvote')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, solution_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cars_user_id ON cars(user_id);
CREATE INDEX IF NOT EXISTS idx_issues_car_id ON issues(car_id);
CREATE INDEX IF NOT EXISTS idx_issues_user_id ON issues(user_id);
CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_solutions_issue_id ON solutions(issue_id);
CREATE INDEX IF NOT EXISTS idx_solutions_user_id ON solutions(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_issue_id ON comments(issue_id);
CREATE INDEX IF NOT EXISTS idx_comments_solution_id ON comments(solution_id);
CREATE INDEX IF NOT EXISTS idx_ai_predictions_issue_id ON ai_predictions(issue_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_issues_updated_at BEFORE UPDATE ON issues
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_solutions_updated_at BEFORE UPDATE ON solutions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- PART 2: SEED DATA
-- =====================================================

-- Insert sample users
-- Password: password123 (hashed with bcrypt)
INSERT INTO users (email, username, password_hash, role) VALUES
('admin@autoguru.com', 'admin', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'admin'),
('john.doe@example.com', 'johndoe', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'user'),
('mechanic@example.com', 'mechanic_mike', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'mechanic'),
('jane.smith@example.com', 'janesmith', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'user')
ON CONFLICT (email) DO NOTHING;

-- Insert sample data using DO block
DO $$
DECLARE
    user1_id UUID;
    user2_id UUID;
    user3_id UUID;
    car1_id UUID;
    car2_id UUID;
    issue1_id UUID;
    issue2_id UUID;
    solution1_id UUID;
    tag1_id UUID;
    tag2_id UUID;
    tag3_id UUID;
BEGIN
    -- Get user IDs
    SELECT id INTO user1_id FROM users WHERE username = 'johndoe';
    SELECT id INTO user2_id FROM users WHERE username = 'mechanic_mike';
    SELECT id INTO user3_id FROM users WHERE username = 'janesmith';

    -- Skip if data already exists
    IF EXISTS (SELECT 1 FROM cars LIMIT 1) THEN
        RAISE NOTICE 'Seed data already exists, skipping...';
        RETURN;
    END IF;

    -- Insert sample cars
    INSERT INTO cars (user_id, make, model, year, vin, mileage)
    VALUES 
        (user1_id, 'Toyota', 'Camry', 2018, '1HGBH41JXMN109186', 45000),
        (user3_id, 'Honda', 'Civic', 2020, '2HGFC2F59LH123456', 25000)
    RETURNING id INTO car1_id;
    
    SELECT id INTO car2_id FROM cars WHERE vin = '2HGFC2F59LH123456';

    -- Insert sample tags
    INSERT INTO tags (name) VALUES 
        ('Engine'),
        ('Brakes'),
        ('Electrical'),
        ('Transmission'),
        ('Oil')
    RETURNING id INTO tag1_id;
    
    SELECT id INTO tag2_id FROM tags WHERE name = 'Brakes';
    SELECT id INTO tag3_id FROM tags WHERE name = 'Oil';

    -- Insert sample issues
    INSERT INTO issues (car_id, user_id, title, description, status, severity)
    VALUES 
        (car1_id, user1_id, 'Strange engine noise on startup', 
         'My car makes a loud knocking noise when I start it in the morning. It goes away after a few minutes of warming up.',
         'open', 'high'),
        (car2_id, user3_id, 'Brake pedal feels soft',
         'The brake pedal feels softer than usual and I need to press it harder to stop the car.',
         'in_progress', 'high')
    RETURNING id INTO issue1_id;
    
    SELECT id INTO issue2_id FROM issues WHERE title = 'Brake pedal feels soft';

    -- Link tags to issues
    INSERT INTO issue_tags (issue_id, tag_id) VALUES 
        (issue1_id, tag1_id),
        (issue2_id, tag2_id);

    -- Insert sample solutions
    INSERT INTO solutions (issue_id, user_id, description, cost_estimate, time_estimate, upvotes, is_verified)
    VALUES 
        (issue1_id, user2_id, 
         'This sounds like low oil level or worn piston rings. Check your oil level first. If it''s low, top it up and see if the noise persists. If it continues, you may need to get the engine inspected for internal wear.',
         150.00, 60, 5, true),
        (issue2_id, user2_id,
         'Soft brake pedal usually indicates air in the brake lines or low brake fluid. Check the brake fluid reservoir first. If it''s low, there might be a leak. You should get the brake system bled and inspected for leaks.',
         200.00, 90, 3, true)
    RETURNING id INTO solution1_id;

    -- Insert sample comments
    INSERT INTO comments (user_id, issue_id, content) VALUES 
        (user1_id, issue1_id, 'Thank you for the advice! I checked the oil and it was indeed low. Adding oil helped a lot.'),
        (user3_id, issue2_id, 'I noticed the brake fluid was low. Getting it checked at a shop tomorrow.');

    -- Insert sample AI predictions
    INSERT INTO ai_predictions (issue_id, predicted_issue_type, confidence_score, recommendations)
    VALUES 
        (issue1_id, 'Engine Issue', 0.87, 
         '{"recommendations": ["Check oil level", "Inspect timing chain", "Check for engine knock"]}'),
        (issue2_id, 'Brake Issue', 0.92,
         '{"recommendations": ["Inspect brake fluid level", "Check for brake line leaks", "Bleed brake system"]}');

    -- Insert sample user votes
    INSERT INTO user_votes (user_id, solution_id, vote_type) VALUES 
        (user1_id, solution1_id, 'upvote');

    RAISE NOTICE 'Seed data inserted successfully!';
END $$;

