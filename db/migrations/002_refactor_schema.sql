-- Migration 002: Refactor Database Schema for АвтоГуру
-- Date: 2025-10-30
-- Description: New schema with users, cars, posts, issues, guides, and stats tables

-- Drop existing tables if needed (commented out for safety)
-- DROP TABLE IF EXISTS user_votes CASCADE;
-- DROP TABLE IF EXISTS issue_tags CASCADE;
-- DROP TABLE IF EXISTS tags CASCADE;
-- DROP TABLE IF EXISTS ai_predictions CASCADE;
-- DROP TABLE IF EXISTS comments CASCADE;
-- DROP TABLE IF EXISTS solutions CASCADE;
-- DROP TABLE IF EXISTS issues CASCADE;
-- DROP TABLE IF EXISTS cars CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(10) DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for email lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- =====================================================
-- 2. CARS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS cars (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  vin VARCHAR(50),
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  year INT CHECK (year >= 1900 AND year <= 2100),
  engine VARCHAR(50),
  transmission VARCHAR(30),
  fuel_type VARCHAR(20),
  mileage INT DEFAULT 0 CHECK (mileage >= 0),
  color VARCHAR(30),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cars_user_id ON cars(user_id);
CREATE INDEX IF NOT EXISTS idx_cars_brand_model ON cars(brand, model);
CREATE INDEX IF NOT EXISTS idx_cars_vin ON cars(vin);

-- =====================================================
-- 3. POSTS TABLE
-- =====================================================
-- User-generated guides, repair reports, and issue descriptions
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  author_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  car_id INTEGER REFERENCES cars(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT,
  node VARCHAR(50),                    -- узел системы (engine, suspension, brakes, etc.)
  symptoms TEXT[],                     -- массив симптомов
  media_paths TEXT[],                  -- пути к фото/видео
  tags TEXT[],                         -- теги для поиска
  views_count INT DEFAULT 0,
  likes_count INT DEFAULT 0,
  is_public BOOLEAN DEFAULT TRUE,
  is_moderated BOOLEAN DEFAULT FALSE,
  moderator_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for search and filtering
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_car_id ON posts(car_id);
CREATE INDEX IF NOT EXISTS idx_posts_node ON posts(node);
CREATE INDEX IF NOT EXISTS idx_posts_is_public ON posts(is_public);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

-- Full-text search index for title and body
CREATE INDEX IF NOT EXISTS idx_posts_search ON posts USING gin(to_tsvector('russian', coalesce(title, '') || ' ' || coalesce(body, '')));

-- =====================================================
-- 4. ISSUES TABLE
-- =====================================================
-- Registered issues by users or AI
CREATE TABLE IF NOT EXISTS issues (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  car_id INTEGER REFERENCES cars(id) ON DELETE SET NULL,
  brand VARCHAR(50),
  model VARCHAR(50),
  year INT,
  node VARCHAR(50),                    -- узел системы
  symptoms TEXT,                       -- описание симптомов
  diagnosis TEXT,                      -- диагноз
  solution TEXT,                       -- решение проблемы
  repair_cost DECIMAL(10, 2),         -- стоимость ремонта
  repair_time FLOAT,                   -- время ремонта в часах
  probability FLOAT DEFAULT 0.0 CHECK (probability >= 0 AND probability <= 1),  -- вероятность от ML
  confidence_score FLOAT,              -- оценка уверенности AI
  confirmed BOOLEAN DEFAULT FALSE,     -- подтверждено пользователем
  resolved BOOLEAN DEFAULT FALSE,      -- решена ли проблема
  source VARCHAR(50) DEFAULT 'user' CHECK (source IN ('user', 'ai', 'admin')),
  severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_issues_post_id ON issues(post_id);
CREATE INDEX IF NOT EXISTS idx_issues_user_id ON issues(user_id);
CREATE INDEX IF NOT EXISTS idx_issues_car_id ON issues(car_id);
CREATE INDEX IF NOT EXISTS idx_issues_brand_model ON issues(brand, model);
CREATE INDEX IF NOT EXISTS idx_issues_node ON issues(node);
CREATE INDEX IF NOT EXISTS idx_issues_confirmed ON issues(confirmed);
CREATE INDEX IF NOT EXISTS idx_issues_resolved ON issues(resolved);
CREATE INDEX IF NOT EXISTS idx_issues_source ON issues(source);

-- =====================================================
-- 5. GUIDES TABLE
-- =====================================================
-- Official guides, manuals, PDFs, links
CREATE TABLE IF NOT EXISTS guides (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  brand VARCHAR(50),
  model VARCHAR(50),
  year_from INT,
  year_to INT,
  year_range TEXT,                     -- текстовое представление диапазона
  category VARCHAR(50),                -- repair, maintenance, diagnostic, etc.
  file_path TEXT,                      -- путь к локальному файлу
  file_size BIGINT,                    -- размер файла в байтах
  file_type VARCHAR(20),               -- pdf, doc, video, etc.
  url TEXT,                            -- внешняя ссылка
  language VARCHAR(10) DEFAULT 'ru',
  pages_count INT,
  author VARCHAR(100),
  publisher VARCHAR(100),
  isbn VARCHAR(20),
  is_official BOOLEAN DEFAULT FALSE,   -- официальное руководство производителя
  is_verified BOOLEAN DEFAULT FALSE,   -- проверено модератором
  downloads_count INT DEFAULT 0,
  rating DECIMAL(3, 2) DEFAULT 0.0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_guides_brand_model ON guides(brand, model);
CREATE INDEX IF NOT EXISTS idx_guides_category ON guides(category);
CREATE INDEX IF NOT EXISTS idx_guides_is_official ON guides(is_official);
CREATE INDEX IF NOT EXISTS idx_guides_rating ON guides(rating DESC);

-- Full-text search for guides
CREATE INDEX IF NOT EXISTS idx_guides_search ON guides USING gin(to_tsvector('russian', coalesce(title, '') || ' ' || coalesce(description, '')));

-- =====================================================
-- 6. STATS TABLE
-- =====================================================
-- Aggregated statistics by brand, model, and node
CREATE TABLE IF NOT EXISTS stats (
  id SERIAL PRIMARY KEY,
  brand VARCHAR(50),
  model VARCHAR(50),
  year INT,
  node VARCHAR(50),
  issue_count INT DEFAULT 0,           -- количество зарегистрированных проблем
  resolved_count INT DEFAULT 0,        -- количество решенных проблем
  avg_repair_time FLOAT,               -- среднее время ремонта (часы)
  avg_repair_cost DECIMAL(10, 2),     -- средняя стоимость ремонта
  avg_probability FLOAT,               -- средняя вероятность от ML
  total_mileage BIGINT,               -- суммарный пробег по всем авто
  avg_mileage INT,                    -- средний пробег
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for analytics
CREATE INDEX IF NOT EXISTS idx_stats_brand_model ON stats(brand, model);
CREATE INDEX IF NOT EXISTS idx_stats_node ON stats(node);
CREATE INDEX IF NOT EXISTS idx_stats_year ON stats(year);
CREATE INDEX IF NOT EXISTS idx_stats_issue_count ON stats(issue_count DESC);

-- Unique constraint to prevent duplicates
CREATE UNIQUE INDEX IF NOT EXISTS idx_stats_unique ON stats(brand, model, COALESCE(year, 0), COALESCE(node, ''));

-- =====================================================
-- 7. ADDITIONAL TABLES FOR EXTENDED FUNCTIONALITY
-- =====================================================

-- Comments on posts
CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE,  -- для ответов на комментарии
  content TEXT NOT NULL,
  is_moderated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);

-- User ratings for posts
CREATE TABLE IF NOT EXISTS post_ratings (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_post_ratings_post_id ON post_ratings(post_id);

-- AI Training Data
CREATE TABLE IF NOT EXISTS ai_training_data (
  id SERIAL PRIMARY KEY,
  issue_id INTEGER REFERENCES issues(id) ON DELETE SET NULL,
  input_features JSONB,                -- входные данные для модели
  output_label VARCHAR(100),           -- метка класса
  confidence FLOAT,
  is_validated BOOLEAN DEFAULT FALSE,  -- проверено экспертом
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_training_issue_id ON ai_training_data(issue_id);
CREATE INDEX IF NOT EXISTS idx_ai_training_validated ON ai_training_data(is_validated);

-- =====================================================
-- 8. TRIGGERS FOR AUTO-UPDATE TIMESTAMPS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_cars_updated_at ON cars;
CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_posts_updated_at ON posts;
CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_issues_updated_at ON issues;
CREATE TRIGGER update_issues_updated_at BEFORE UPDATE ON issues
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_guides_updated_at ON guides;
CREATE TRIGGER update_guides_updated_at BEFORE UPDATE ON guides
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_comments_updated_at ON comments;
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 9. VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for popular issues
CREATE OR REPLACE VIEW popular_issues AS
SELECT 
    brand,
    model,
    node,
    COUNT(*) as issue_count,
    AVG(probability) as avg_probability,
    COUNT(CASE WHEN resolved = TRUE THEN 1 END) as resolved_count
FROM issues
WHERE confirmed = TRUE
GROUP BY brand, model, node
ORDER BY issue_count DESC;

-- View for user statistics
CREATE OR REPLACE VIEW user_stats AS
SELECT 
    u.id,
    u.name,
    u.email,
    COUNT(DISTINCT c.id) as cars_count,
    COUNT(DISTINCT p.id) as posts_count,
    COUNT(DISTINCT i.id) as issues_count
FROM users u
LEFT JOIN cars c ON u.id = c.user_id
LEFT JOIN posts p ON u.id = p.author_id
LEFT JOIN issues i ON u.id = i.user_id
GROUP BY u.id, u.name, u.email;

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================

-- Log migration
DO $$
BEGIN
    RAISE NOTICE 'Migration 002_refactor_schema.sql completed successfully!';
    RAISE NOTICE 'Tables created: users, cars, posts, issues, guides, stats, comments, post_ratings, ai_training_data';
    RAISE NOTICE 'Indexes created for optimal performance';
    RAISE NOTICE 'Triggers set up for auto-updating timestamps';
    RAISE NOTICE 'Views created for common queries';
END $$;

