-- Create table for post supports ("same case")
CREATE TABLE IF NOT EXISTS post_supports (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON UPDATE CASCADE ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unique support per user per post
CREATE UNIQUE INDEX IF NOT EXISTS post_supports_post_id_user_id_key
  ON post_supports(post_id, user_id);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_post_supports_post_id ON post_supports(post_id);
CREATE INDEX IF NOT EXISTS idx_post_supports_user_id ON post_supports(user_id);


