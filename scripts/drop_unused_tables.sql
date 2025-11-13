-- Скрипт для удаления неиспользуемых таблиц старой схемы
-- ВНИМАНИЕ: Убедитесь, что эти таблицы действительно не используются!
-- Выполняйте только после проверки через check_and_clean_db.js

-- Проверка существования таблиц перед удалением
DO $$
DECLARE
    table_exists BOOLEAN;
BEGIN
    -- Проверка и удаление таблицы solutions
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'solutions'
    ) INTO table_exists;
    
    IF table_exists THEN
        -- Проверяем что таблица пустая
        IF (SELECT COUNT(*) FROM solutions) = 0 THEN
            DROP TABLE IF EXISTS solutions CASCADE;
            RAISE NOTICE 'Таблица solutions удалена';
        ELSE
            RAISE NOTICE 'Таблица solutions не пустая, удаление пропущено';
        END IF;
    END IF;

    -- Проверка и удаление таблицы ai_predictions
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ai_predictions'
    ) INTO table_exists;
    
    IF table_exists THEN
        IF (SELECT COUNT(*) FROM ai_predictions) = 0 THEN
            DROP TABLE IF EXISTS ai_predictions CASCADE;
            RAISE NOTICE 'Таблица ai_predictions удалена';
        ELSE
            RAISE NOTICE 'Таблица ai_predictions не пустая, удаление пропущено';
        END IF;
    END IF;

    -- Проверка и удаление таблицы issue_tags
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'issue_tags'
    ) INTO table_exists;
    
    IF table_exists THEN
        IF (SELECT COUNT(*) FROM issue_tags) = 0 THEN
            DROP TABLE IF EXISTS issue_tags CASCADE;
            RAISE NOTICE 'Таблица issue_tags удалена';
        ELSE
            RAISE NOTICE 'Таблица issue_tags не пустая, удаление пропущено';
        END IF;
    END IF;

    -- Проверка и удаление таблицы tags
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'tags'
    ) INTO table_exists;
    
    IF table_exists THEN
        IF (SELECT COUNT(*) FROM tags) = 0 THEN
            DROP TABLE IF EXISTS tags CASCADE;
            RAISE NOTICE 'Таблица tags удалена';
        ELSE
            RAISE NOTICE 'Таблица tags не пустая, удаление пропущено';
        END IF;
    END IF;

    -- Проверка и удаление таблицы user_votes
    SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'user_votes'
    ) INTO table_exists;
    
    IF table_exists THEN
        IF (SELECT COUNT(*) FROM user_votes) = 0 THEN
            DROP TABLE IF EXISTS user_votes CASCADE;
            RAISE NOTICE 'Таблица user_votes удалена';
        ELSE
            RAISE NOTICE 'Таблица user_votes не пустая, удаление пропущено';
        END IF;
    END IF;

    RAISE NOTICE 'Очистка завершена';
END $$;

