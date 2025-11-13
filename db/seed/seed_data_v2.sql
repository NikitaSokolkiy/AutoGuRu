-- Seed Data for АвтоГуру Database (Version 2)
-- This file contains test data for development and testing

-- =====================================================
-- CLEAR EXISTING DATA (optional, for clean reinstall)
-- =====================================================
-- TRUNCATE TABLE ai_training_data, post_ratings, comments, stats, guides, issues, posts, cars, users RESTART IDENTITY CASCADE;

-- =====================================================
-- 1. USERS
-- =====================================================
-- Password for all test users: password123
-- Hashed with bcrypt (cost 10): $2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6

INSERT INTO users (name, email, password_hash, role) VALUES
('Администратор', 'admin@autoguru.com', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'ADMIN'),
('Иван Петров', 'ivan.petrov@example.com', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'USER'),
('Мария Сидорова', 'maria.sidorova@example.com', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'USER'),
('Алексей Механик', 'alex.mechanic@example.com', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'USER'),
('Екатерина Волкова', 'kate.volkova@example.com', '$2b$10$X1.Kz7ZJqGMvqVZVcPqN9.Y5YmYpJkLhF6RfZzGfZy0Z9wKw5Q5N6', 'USER')
ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- 2. CARS
-- =====================================================
INSERT INTO cars (user_id, vin, brand, model, year, engine, transmission, fuel_type, mileage, color) VALUES
(2, 'X12345VIN67890ABC', 'Toyota', 'Camry', 2015, '2.5L', 'Automatic', 'Petrol', 120000, 'Silver'),
(2, 'Y98765ZXC12345DEF', 'Honda', 'Civic', 2018, '1.8L', 'Manual', 'Petrol', 75000, 'Black'),
(3, 'Z45678MNB09876GHI', 'Volkswagen', 'Polo', 2016, '1.6L', 'Automatic', 'Petrol', 95000, 'White'),
(4, 'A11223QWE44556RTY', 'Hyundai', 'Solaris', 2019, '1.4L', 'Manual', 'Petrol', 45000, 'Blue'),
(5, 'B77889UIO33221ASD', 'Mazda', '3', 2017, '2.0L', 'Automatic', 'Petrol', 88000, 'Red'),
(3, 'C99887JKL55443FGH', 'Kia', 'Rio', 2020, '1.6L', 'Automatic', 'Petrol', 32000, 'Gray')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 3. POSTS
-- =====================================================
INSERT INTO posts (author_id, car_id, title, body, node, symptoms, media_paths, tags, views_count, likes_count, is_public, is_moderated) VALUES
(2, 1, 'Повышенный расход топлива и тряска двигателя Toyota Camry', 
 'После 120 тыс. км двигатель начал троить, расход топлива вырос с 9 до 13 л/100км. Заметил, что на холостых обороты плавают от 600 до 900. Диагностика показала проблему с катушкой зажигания 3-го цилиндра. Заменил катушку за 3500 рублей, проблема исчезла полностью. Рекомендую не тянуть с заменой, иначе можно повредить катализатор.',
 'engine',
 ARRAY['троит двигатель', 'высокий расход топлива', 'плавающие обороты', 'вибрация на холостых'],
 ARRAY['/uploads/img1.jpg', '/uploads/img2.jpg'],
 ARRAY['camry', 'двигатель', 'катушка зажигания', 'расход топлива'],
 156, 24, TRUE, TRUE),

(3, 3, 'Стук в передней подвеске Volkswagen Polo',
 'Появился характерный стук при проезде неровностей. Звук напоминает металлический удар. Поднял машину на подъемнике - оказались изношены втулки стабилизатора. Заменил на полиуретановые, стук пропал. Цена вопроса: 800 рублей за втулки + 1500 за работу.',
 'suspension',
 ARRAY['стук в подвеске', 'шум на кочках', 'металлический звук'],
 ARRAY['/uploads/polo_suspension.jpg'],
 ARRAY['polo', 'подвеска', 'стабилизатор', 'стук'],
 89, 15, TRUE, TRUE),

(4, 4, 'Мягкая педаль тормоза Hyundai Solaris - решение',
 'Педаль тормоза стала проваливаться почти до пола. Проверил уровень тормозной жидкости - в норме. Прокачка системы не помогла. Оказалось, что изношен главный тормозной цилиндр, внутри была утечка. Заменил ГТЦ за 4200 рублей, педаль стала жёсткой, как новая. Важно: если педаль мягкая, но тормоза работают - скорее всего ГТЦ. Если педаль нормальная, но машина плохо тормозит - смотрите колодки.',
 'brakes',
 ARRAY['мягкая педаль тормоза', 'педаль в пол', 'плохо тормозит'],
 ARRAY['/uploads/brakes1.jpg', '/uploads/brakes2.jpg'],
 ARRAY['solaris', 'тормоза', 'главный тормозной цилиндр', 'педаль'],
 203, 42, TRUE, TRUE),

(5, 5, 'Замена цепи ГРМ Mazda 3 - подробный отчёт',
 'На пробеге 85 тыс. км появился характерный звон цепи при запуске холодного двигателя. Диагностика показала растяжение цепи на 7 звеньев. Заменил цепь, натяжитель, успокоители и звёздочки. Работа заняла 6 часов у официального дилера. Стоимость: 18 000 запчасти + 12 000 работа. После замены двигатель работает тихо и мягко. Совет: не затягивайте с заменой, иначе цепь может порвать, и это обойдётся в 10 раз дороже.',
 'engine',
 ARRAY['звон цепи', 'шум при запуске', 'растяжение цепи ГРМ'],
 ARRAY['/uploads/mazda_chain1.jpg', '/uploads/mazda_chain2.jpg', '/uploads/mazda_chain3.jpg'],
 ARRAY['mazda', 'цепь грм', 'двигатель', 'ремонт'],
 312, 67, TRUE, TRUE),

(2, 2, 'Горит Check Engine на Honda Civic - причины и решение',
 'Загорелся Check Engine, машина стала хуже разгоняться. Подключил сканер - ошибка P0420 (низкая эффективность катализатора). Оказалось, что лямбда-зонд вышел из строя. Заменил датчик кислорода за 3800 рублей, ошибка пропала. Важный момент: перед заменой катализатора (очень дорого) - всегда сначала проверяйте лямбда-зонды, они часто дают такую же ошибку.',
 'exhaust',
 ARRAY['check engine', 'ошибка P0420', 'плохая динамика', 'лямбда-зонд'],
 ARRAY['/uploads/civic_check.jpg'],
 ARRAY['civic', 'check engine', 'катализатор', 'лямбда-зонд'],
 178, 31, TRUE, TRUE)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 4. ISSUES
-- =====================================================
INSERT INTO issues (post_id, user_id, car_id, brand, model, year, node, symptoms, diagnosis, solution, repair_cost, repair_time, probability, confidence_score, confirmed, resolved, source, severity) VALUES
(1, 2, 1, 'Toyota', 'Camry', 2015, 'engine', 
 'Троит двигатель, повышенный расход топлива, плавающие обороты',
 'Неисправность катушки зажигания 3-го цилиндра',
 'Замена катушки зажигания',
 3500.00, 1.0, 0.87, 0.92, TRUE, TRUE, 'ai', 'medium'),

(2, 3, 3, 'Volkswagen', 'Polo', 2016, 'suspension',
 'Стук в передней подвеске при проезде неровностей',
 'Износ втулок стабилизатора',
 'Замена втулок стабилизатора',
 2300.00, 2.0, 0.78, 0.85, TRUE, TRUE, 'user', 'low'),

(3, 4, 4, 'Hyundai', 'Solaris', 2019, 'brakes',
 'Мягкая педаль тормоза, проваливается в пол',
 'Износ главного тормозного цилиндра',
 'Замена ГТЦ',
 4200.00, 2.5, 0.91, 0.88, TRUE, TRUE, 'ai', 'high'),

(4, 5, 5, 'Mazda', '3', 2017, 'engine',
 'Звон цепи ГРМ при холодном запуске',
 'Растяжение цепи ГРМ',
 'Замена комплекта ГРМ (цепь, натяжитель, успокоители, звёздочки)',
 30000.00, 6.0, 0.95, 0.94, TRUE, TRUE, 'user', 'critical'),

(5, 2, 2, 'Honda', 'Civic', 2018, 'exhaust',
 'Check Engine P0420, низкая эффективность катализатора',
 'Неисправность лямбда-зонда',
 'Замена датчика кислорода',
 3800.00, 1.5, 0.82, 0.79, TRUE, TRUE, 'ai', 'medium'),

-- Дополнительные issues без привязки к постам
(NULL, 3, 3, 'Volkswagen', 'Polo', 2016, 'electrical',
 'Не работает центральный замок, дребезжит реле',
 NULL, NULL, NULL, NULL, 0.68, 0.71, FALSE, FALSE, 'ai', 'low'),

(NULL, 4, 4, 'Hyundai', 'Solaris', 2019, 'transmission',
 'Рывки при переключении передач',
 NULL, NULL, NULL, NULL, 0.73, 0.69, FALSE, FALSE, 'user', 'medium')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 5. GUIDES
-- =====================================================
INSERT INTO guides (title, description, brand, model, year_from, year_to, year_range, category, file_path, url, language, is_official, is_verified, rating) VALUES
('Руководство по ремонту и эксплуатации Toyota Camry XV50',
 'Официальное руководство производителя для Toyota Camry 2011-2018 годов. Включает полное описание всех систем автомобиля, процедуры технического обслуживания, электрические схемы.',
 'Toyota', 'Camry', 2011, 2018, '2011-2018', 'repair',
 '/guides/toyota_camry_xv50_manual.pdf', NULL, 'ru', TRUE, TRUE, 4.85),

('Замена цепи ГРМ Mazda 3 BM - Видеоинструкция',
 'Подробная видеоинструкция по самостоятельной замене цепи ГРМ на Mazda 3 поколения BM (2013-2019). Все этапы работы, необходимые инструменты, моменты затяжки.',
 'Mazda', '3', 2013, 2019, '2013-2019', 'repair',
 NULL, 'https://youtube.com/example_link', 'ru', FALSE, TRUE, 4.60),

('Техническое обслуживание Volkswagen Polo Sedan',
 'Регламент ТО для Volkswagen Polo Sedan. Интервалы замены масла, фильтров, жидкостей. Артикулы оригинальных запчастей.',
 'Volkswagen', 'Polo', 2010, 2020, '2010-2020', 'maintenance',
 '/guides/vw_polo_maintenance.pdf', NULL, 'ru', FALSE, TRUE, 4.30),

('Диагностика неисправностей Hyundai Solaris',
 'Справочник по диагностике типовых неисправностей Hyundai Solaris. Коды ошибок, способы устранения, электросхемы.',
 'Hyundai', 'Solaris', 2011, 2023, '2011-2023', 'diagnostic',
 '/guides/hyundai_solaris_diagnostic.pdf', NULL, 'ru', FALSE, TRUE, 4.45),

('Руководство по ремонту Honda Civic 9 поколения',
 'Подробное руководство по ремонту Honda Civic 9 поколения (2012-2017). Двигатель, трансмиссия, подвеска, тормозная система, электрика.',
 'Honda', 'Civic', 2012, 2017, '2012-2017', 'repair',
 '/guides/honda_civic_9gen_manual.pdf', 'https://honda-manuals.com/civic9', 'en', TRUE, TRUE, 4.75)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 6. STATS
-- =====================================================
INSERT INTO stats (brand, model, year, node, issue_count, resolved_count, avg_repair_time, avg_repair_cost, avg_probability) VALUES
('Toyota', 'Camry', 2015, 'engine', 15, 12, 3.5, 4200.00, 0.82),
('Toyota', 'Camry', 2015, 'suspension', 8, 7, 2.2, 3500.00, 0.75),
('Volkswagen', 'Polo', 2016, 'suspension', 22, 18, 2.0, 2800.00, 0.79),
('Hyundai', 'Solaris', 2019, 'brakes', 12, 10, 2.3, 4100.00, 0.86),
('Mazda', '3', 2017, 'engine', 18, 14, 5.5, 28000.00, 0.88),
('Honda', 'Civic', 2018, 'exhaust', 10, 9, 1.8, 3900.00, 0.80),
('Volkswagen', 'Polo', 2016, 'electrical', 14, 11, 1.5, 2200.00, 0.71)
ON CONFLICT (brand, model, COALESCE(year, 0), COALESCE(node, '')) DO UPDATE
SET issue_count = EXCLUDED.issue_count,
    resolved_count = EXCLUDED.resolved_count,
    avg_repair_time = EXCLUDED.avg_repair_time,
    avg_repair_cost = EXCLUDED.avg_repair_cost,
    avg_probability = EXCLUDED.avg_probability,
    last_updated = NOW();

-- =====================================================
-- 7. COMMENTS
-- =====================================================
INSERT INTO comments (post_id, user_id, content, is_moderated) VALUES
(1, 3, 'Спасибо за подробный отчёт! У меня была такая же проблема на Камри 2014 года. Тоже менял катушку.', TRUE),
(1, 4, 'А какую катушку ставили - оригинал или аналог?', TRUE),
(2, 2, 'Сколько прошли после замены втулок? Как держатся полиуретановые?', TRUE),
(3, 5, 'Очень полезная информация! У меня Солярис 2020, буду знать на что обратить внимание.', TRUE),
(4, 2, 'Мазда 3 - отличная машина, но цепь ГРМ действительно слабое место. Спасибо за детальный отчёт!', TRUE),
(5, 3, 'У меня тоже Цивик, тоже была ошибка P0420. Действительно лямбда-зонд решил проблему.', TRUE)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 8. POST RATINGS
-- =====================================================
INSERT INTO post_ratings (post_id, user_id, rating) VALUES
(1, 3, 5), (1, 4, 5), (1, 5, 4),
(2, 2, 4), (2, 4, 5), (2, 5, 4),
(3, 2, 5), (3, 3, 5), (3, 5, 5),
(4, 2, 5), (4, 3, 5), (4, 4, 5),
(5, 3, 4), (5, 4, 5), (5, 5, 5)
ON CONFLICT (post_id, user_id) DO NOTHING;

-- =====================================================
-- 9. AI TRAINING DATA
-- =====================================================
INSERT INTO ai_training_data (issue_id, input_features, output_label, confidence, is_validated) VALUES
(1, '{"brand":"Toyota","model":"Camry","year":2015,"node":"engine","symptoms":["троит двигатель","высокий расход топлива","плавающие обороты"],"mileage":120000}'::jsonb,
 'ignition_coil_failure', 0.92, TRUE),
 
(2, '{"brand":"Volkswagen","model":"Polo","year":2016,"node":"suspension","symptoms":["стук в подвеске","шум на кочках"],"mileage":95000}'::jsonb,
 'stabilizer_bushings_worn', 0.85, TRUE),
 
(3, '{"brand":"Hyundai","model":"Solaris","year":2019,"node":"brakes","symptoms":["мягкая педаль тормоза","педаль в пол"],"mileage":45000}'::jsonb,
 'master_cylinder_failure', 0.88, TRUE),
 
(4, '{"brand":"Mazda","model":"3","year":2017,"node":"engine","symptoms":["звон цепи","шум при запуске"],"mileage":85000}'::jsonb,
 'timing_chain_stretched', 0.94, TRUE),
 
(5, '{"brand":"Honda","model":"Civic","year":2018,"node":"exhaust","symptoms":["check engine","ошибка P0420"],"mileage":75000}'::jsonb,
 'oxygen_sensor_failure', 0.79, TRUE)
ON CONFLICT DO NOTHING;

-- =====================================================
-- SEED DATA COMPLETE
-- =====================================================

DO $$
DECLARE
    users_count INT;
    cars_count INT;
    posts_count INT;
    issues_count INT;
BEGIN
    SELECT COUNT(*) INTO users_count FROM users;
    SELECT COUNT(*) INTO cars_count FROM cars;
    SELECT COUNT(*) INTO posts_count FROM posts;
    SELECT COUNT(*) INTO issues_count FROM issues;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Seed data loaded successfully!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Users: %', users_count;
    RAISE NOTICE 'Cars: %', cars_count;
    RAISE NOTICE 'Posts: %', posts_count;
    RAISE NOTICE 'Issues: %', issues_count;
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Default admin user:';
    RAISE NOTICE 'Email: admin@autoguru.com';
    RAISE NOTICE 'Password: password123';
    RAISE NOTICE '========================================';
END $$;

