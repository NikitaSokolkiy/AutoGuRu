-- =====================================================
-- Миграция: Добавление индексов для оптимизации запросов
-- =====================================================

-- Индексы для таблицы posts
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_car_id ON posts(car_id);
CREATE INDEX IF NOT EXISTS idx_posts_node ON posts(node);
CREATE INDEX IF NOT EXISTS idx_posts_is_moderated ON posts(is_moderated) WHERE is_moderated = true;
CREATE INDEX IF NOT EXISTS idx_posts_is_public ON posts(is_public) WHERE is_public = true;

-- Индексы для таблицы issues
CREATE INDEX IF NOT EXISTS idx_issues_confirmed ON issues(confirmed) WHERE confirmed = true;
CREATE INDEX IF NOT EXISTS idx_issues_brand_model ON issues(brand, model);
CREATE INDEX IF NOT EXISTS idx_issues_node ON issues(node);
CREATE INDEX IF NOT EXISTS idx_issues_post_id ON issues(post_id);

-- Индексы для breakdown_stats
CREATE INDEX IF NOT EXISTS idx_breakdown_stats_model_year ON breakdown_stats(vehicle_model_id, year);
CREATE INDEX IF NOT EXISTS idx_breakdown_stats_category ON breakdown_stats(issue_category);
CREATE INDEX IF NOT EXISTS idx_breakdown_stats_risk_level ON breakdown_stats(risk_level);

-- Индексы для cars
CREATE INDEX IF NOT EXISTS idx_cars_user_id ON cars(user_id);
CREATE INDEX IF NOT EXISTS idx_cars_vehicle_model_id ON cars(vehicle_model_id);
CREATE INDEX IF NOT EXISTS idx_cars_brand_model ON cars(brand, model);

-- Индексы для comments
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);

-- Индексы для post_ratings
CREATE INDEX IF NOT EXISTS idx_post_ratings_post_id ON post_ratings(post_id);
CREATE INDEX IF NOT EXISTS idx_post_ratings_user_id ON post_ratings(user_id);

-- Композитные индексы для частых запросов
CREATE INDEX IF NOT EXISTS idx_posts_public_moderated ON posts(is_public, is_moderated) WHERE is_public = true AND is_moderated = true;
CREATE INDEX IF NOT EXISTS idx_breakdown_stats_model_year_category ON breakdown_stats(vehicle_model_id, year, issue_category);

-- Анализ таблиц для оптимизатора
ANALYZE posts;
ANALYZE issues;
ANALYZE breakdown_stats;
ANALYZE cars;
ANALYZE comments;
ANALYZE post_ratings;

