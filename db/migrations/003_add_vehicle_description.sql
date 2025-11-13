-- =====================================================
-- Миграция: Добавление поля description в vehicle_models
-- =====================================================

-- Добавляем поле description для подробного описания автомобилей
ALTER TABLE vehicle_models 
ADD COLUMN IF NOT EXISTS description TEXT;

-- Добавляем комментарий к полю
COMMENT ON COLUMN vehicle_models.description IS 'Подробное описание модели автомобиля с техническими характеристиками, особенностями и надежностью';

