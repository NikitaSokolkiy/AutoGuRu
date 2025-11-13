-- Migration 006: Создание таблицы ai_diagnoses для истории диагностик
-- Дата: 2024-11-13
-- Описание: Таблица для хранения всех AI диагностик пользователей с обратной связью

-- Создание таблицы ai_diagnoses
CREATE TABLE IF NOT EXISTS ai_diagnoses (
  id SERIAL PRIMARY KEY,
  
  -- Связи
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  car_id INTEGER REFERENCES cars(id) ON DELETE SET NULL,
  
  -- Входные данные
  symptoms TEXT NOT NULL,
  node VARCHAR(50),
  car_brand VARCHAR(50),
  car_model VARCHAR(50),
  mileage INTEGER,
  
  -- Результат диагностики
  prediction TEXT NOT NULL,
  probability FLOAT NOT NULL,
  confidence VARCHAR(50),
  source VARCHAR(50), -- 'rule_engine', 'ml_model', 'ml_model_low_confidence'
  advice TEXT[],
  keywords TEXT[],
  
  -- Обратная связь от пользователя
  user_confirmed BOOLEAN DEFAULT NULL, -- true (помогло), false (не помогло), null (ещё не оценено)
  actual_diagnosis TEXT, -- Что оказалось на самом деле
  user_feedback TEXT, -- Комментарий пользователя
  feedback_at TIMESTAMP, -- Когда была оставлена обратная связь
  
  -- Действия пользователя
  created_post_id INTEGER REFERENCES posts(id) ON DELETE SET NULL, -- Если создал пост на основе диагноза
  viewed_similar_posts BOOLEAN DEFAULT FALSE, -- Просмотрел ли похожие посты
  
  -- Метаданные
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_user_id ON ai_diagnoses(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_car_id ON ai_diagnoses(car_id);
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_prediction ON ai_diagnoses(prediction);
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_source ON ai_diagnoses(source);
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_user_confirmed ON ai_diagnoses(user_confirmed);
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_created_at ON ai_diagnoses(created_at DESC);

-- Полнотекстовый поиск по симптомам
CREATE INDEX IF NOT EXISTS idx_ai_diagnoses_symptoms_search 
  ON ai_diagnoses USING gin(to_tsvector('russian', symptoms));

-- Триггер для обновления updated_at
CREATE OR REPLACE FUNCTION update_ai_diagnoses_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_ai_diagnoses_updated_at
  BEFORE UPDATE ON ai_diagnoses
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_diagnoses_updated_at();

-- Комментарии к таблице
COMMENT ON TABLE ai_diagnoses IS 'История AI диагностик пользователей с обратной связью';
COMMENT ON COLUMN ai_diagnoses.user_confirmed IS 'true - помогло, false - не помогло, null - не оценено';
COMMENT ON COLUMN ai_diagnoses.source IS 'Источник диагноза: rule_engine, ml_model, ml_model_low_confidence';
COMMENT ON COLUMN ai_diagnoses.created_post_id IS 'ID поста, созданного на основе этого диагноза';

