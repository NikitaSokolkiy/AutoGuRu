-- =====================================================
-- АвтоГуру - Seed данные (основная версия)
-- =====================================================
-- Этот файл содержит реалистичные тестовые данные
-- для демонстрации работы системы
-- =====================================================

-- Очистка существующих данных (если есть)
TRUNCATE TABLE ai_training_data, post_ratings, comments, stats, guides, issues, posts, cars, users RESTART IDENTITY CASCADE;

-- =====================================================
-- 1. ПОЛЬЗОВАТЕЛИ (users)
-- =====================================================
-- Пароль для всех: password123
-- Хэш: $2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG

INSERT INTO users (name, email, password_hash, role) VALUES
('Администратор Системы', 'admin@autoguru.ru', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'ADMIN'),
('Иван Механиков', 'ivan.mechanikov@gmail.com', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER'),
('Анна Владимирова', 'anna.v@yandex.ru', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER'),
('Дмитрий Петров', 'dima.petrov@mail.ru', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER'),
('Ольга Смирнова', 'olga.sm@gmail.com', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER'),
('Алексей Сервисов', 'alexey@service-center.ru', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER'),
('Мария Автолюбитель', 'maria.auto@icloud.com', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER'),
('Сергей Диагностов', 'sergey.diag@gmail.com', '$2b$10$rBV2kfTBKW3vZN1y4s9EKeqN5hX6tQYaKGYZQJ9X8jKqFp8q6XVCG', 'USER');

-- =====================================================
-- 2. АВТОМОБИЛИ (cars)
-- =====================================================

INSERT INTO cars (user_id, vin, brand, model, year, engine, mileage) VALUES
-- Иван Механиков
(2, 'XTA217030Y0123456', 'Toyota', 'Camry', 2015, '2.5L 4-цилиндровый', 125000),
(2, 'Z8T4DNFUCDM014321', 'Nissan', 'Qashqai', 2019, '1.3L Turbo', 45000),

-- Анна Владимирова
(3, 'X9FLXXEEBLES12345', 'Ford', 'Focus', 2012, '1.6L Ti-VCT', 187000),
(3, 'Z94CB41AAGR123456', 'Hyundai', 'Solaris', 2018, '1.4L MPI', 80000),

-- Дмитрий Петров
(4, 'XW8ZZZ61ZGG123456', 'Volkswagen', 'Polo', 2017, '1.6L MPI', 95000),

-- Ольга Смирнова
(5, 'X7LNSR2HSEJ123456', 'Renault', 'Logan', 2016, '1.6L K7M', 110000),
(5, 'XTA219110L0654321', 'Lada', 'Vesta', 2020, '1.6L', 35000),

-- Алексей Сервисов
(6, 'XW8AC2A08JK123456', 'Skoda', 'Octavia', 2018, '1.4L TSI', 72000),

-- Мария Автолюбитель
(7, 'WBAVB13506K123456', 'BMW', '3 Series', 2006, '2.0L N46B20', 215000),

-- Сергей Диагностов
(8, 'WVWZZZ1KZBW123456', 'Volkswagen', 'Tiguan', 2014, '2.0L TSI', 145000);

-- =====================================================
-- 3. ПОСТЫ (posts)
-- =====================================================

INSERT INTO posts (author_id, car_id, title, body, node, symptoms, media_paths, is_public, is_moderated) VALUES
-- Проблемы с двигателем
(2, 1, 'Троит двигатель Toyota Camry на холодную', 
'После 120 тыс. км пробега двигатель начал троить на холостых оборотах, особенно после холодного старта. 
Диагностика показала пропуски зажигания в 3-м цилиндре. Заменил катушку зажигания и свечи (оригинальные NGK). 
Проблема решена полностью. Стоимость ремонта: катушка - 3500 руб, свечи - 2000 руб. Время работы - 1 час.',
'engine',
ARRAY['троит двигатель', 'пропуски зажигания', 'неровная работа на холостых', 'вибрация двигателя'],
ARRAY['/uploads/2024/camry_engine_coil.jpg', '/uploads/2024/camry_sparkplugs.jpg'],
TRUE, TRUE),

(2, 2, 'Повышенный расход масла Nissan Qashqai',
'На пробеге 40 тыс. км заметил повышенный расход масла - около 500 мл на 1000 км. 
Обратился в сервис, оказалось проблема в клапане вентиляции картера. 
Заменили по гарантии. После замены расход масла нормализовался.',
'engine',
ARRAY['расход масла', 'синий дым из выхлопной', 'масляный налет'],
ARRAY['/uploads/2024/qashqai_pcv_valve.jpg'],
TRUE, TRUE),

-- Проблемы с подвеской
(3, 3, 'Стук в передней подвеске Ford Focus',
'После 180 тыс. км появился характерный гул/стук в передней левой части при проезде неровностей. 
Диагностика показала износ подшипника ступицы. Замена заняла 2 часа в автосервисе. 
Стоимость: подшипник - 1800 руб, работа - 1500 руб. Стук исчез.',
'suspension',
ARRAY['стук в подвеске', 'гул при езде', 'скрип на кочках', 'люфт колеса'],
ARRAY['/uploads/2024/focus_wheel_bearing.jpg'],
TRUE, TRUE),

(5, 6, 'Скрип передних амортизаторов Renault Logan',
'На неровной дороге появился скрип из передней подвески. Сначала думал, что стойки стабилизатора, 
но оказалось, что изношены опорные подшипники передних стоек. 
Заменил опоры и отбойники - скрип пропал. Цена вопроса: 3000 руб за детали + 2500 руб работа.',
'suspension',
ARRAY['скрип амортизаторов', 'стук при повороте', 'неровная езда'],
ARRAY['/uploads/2024/logan_strut_mount.jpg'],
TRUE, TRUE),

-- Проблемы с трансмиссией
(3, 4, 'Рывки при переключении АКПП Hyundai Solaris',
'На пробеге 75 тыс. км появились рывки при переключении с 2-й на 3-ю передачу. 
Обратился в специализированный сервис. Провели диагностику АКПП, обновили ПО блока управления 
и заменили масло в коробке (оригинальное Hyundai ATF SP-IV). 
Переключения стали мягче, рывки ушли. Стоимость: масло 6л - 4200 руб, прошивка - 2000 руб.',
'transmission',
ARRAY['рывки при переключении', 'задержка переключения', 'толчки АКПП'],
ARRAY['/uploads/2024/solaris_transmission.jpg'],
TRUE, TRUE),

(4, 5, 'Шум при выжимании сцепления VW Polo',
'При выжатой педали сцепления появился характерный свист/шум. Звук пропадает при отпущенной педали. 
Диагностика показала износ выжимного подшипника. Под замену пошло сцепление в сборе (маховик двухмассовый был еще в норме). 
Комплект Sachs - 12000 руб, работа - 8000 руб. Проблема решена.',
'transmission',
ARRAY['шум при выжатом сцеплении', 'свист сцепления', 'скрип педали'],
ARRAY['/uploads/2024/polo_clutch_bearing.jpg'],
TRUE, TRUE),

-- Проблемы с тормозной системой
(7, 9, 'Вибрация при торможении BMW 3',
'На скорости выше 100 км/ч при торможении появилась сильная вибрация на руле и кузове. 
Причина - неравномерный износ тормозных дисков (биение). Передние диски проточили на станке, 
задние заменили. Одновременно поменял колодки на всех колесах. 
Стоимость: диски задние 2шт - 5000 руб, колодки передние - 3500 руб, задние - 2800 руб, проточка - 1500 руб.',
'brakes',
ARRAY['вибрация при торможении', 'биение руля', 'пульсация педали'],
ARRAY['/uploads/2024/bmw_brake_disc.jpg'],
TRUE, TRUE),

-- Электрика
(8, 10, 'Ошибка системы ABS Volkswagen Tiguan',
'Загорелась лампа ABS на панели приборов. Диагностика выявила ошибку датчика скорости колеса - правое переднее. 
Причина оказалась банальной - окисление разъема датчика. Почистили контакты, обработали специальным составом. 
Ошибка сброшена, лампа не горит. Работа бесплатно в рамках диагностики (600 руб).',
'electrical',
ARRAY['горит ABS', 'ошибка датчика ABS', 'отключение системы стабилизации'],
ARRAY['/uploads/2024/tiguan_abs_sensor.jpg'],
TRUE, TRUE),

(5, 7, 'Не работает стеклоподъемник Lada Vesta',
'Перестал работать стеклоподъемник водительской двери. Диагностика показала выход из строя моторчика. 
Заменили на оригинальный. Все заработало. Деталь - 2400 руб, работа - 1000 руб.',
'electrical',
ARRAY['не работает стеклоподъемник', 'не поднимается стекло', 'не реагирует кнопка'],
ARRAY['/uploads/2024/vesta_window_motor.jpg'],
TRUE, TRUE),

-- Система охлаждения
(6, 8, 'Перегрев двигателя Skoda Octavia',
'Стрелка температуры начала подниматься выше нормы в пробках. Диагностика показала неисправность термостата - 
он застрял в закрытом положении. Заменили термостат и антифриз заодно. 
Температурный режим нормализовался. Термостат - 1200 руб, антифриз G12++ 5л - 1800 руб, работа - 1500 руб.',
'cooling',
ARRAY['перегрев двигателя', 'высокая температура', 'кипит двигатель'],
ARRAY['/uploads/2024/octavia_thermostat.jpg'],
TRUE, TRUE);

-- =====================================================
-- 4. ПОЛОМКИ (issues)
-- =====================================================

INSERT INTO issues (post_id, brand, model, year, node, symptoms, probability, confirmed, source) VALUES
-- На основе постов
(1, 'Toyota', 'Camry', 2015, 'engine', 'троит двигатель, пропуски зажигания, неровная работа на холостых', 0.92, TRUE, 'user'),
(2, 'Nissan', 'Qashqai', 2019, 'engine', 'расход масла, синий дым из выхлопной', 0.78, TRUE, 'user'),
(3, 'Ford', 'Focus', 2012, 'suspension', 'стук в подвеске, гул при езде, люфт колеса', 0.89, TRUE, 'user'),
(4, 'Renault', 'Logan', 2016, 'suspension', 'скрип амортизаторов, стук при повороте', 0.82, TRUE, 'user'),
(5, 'Hyundai', 'Solaris', 2018, 'transmission', 'рывки при переключении, толчки АКПП', 0.75, TRUE, 'user'),
(6, 'Volkswagen', 'Polo', 2017, 'transmission', 'шум при выжатом сцеплении, свист сцепления', 0.87, TRUE, 'user'),
(7, 'BMW', '3 Series', 2006, 'brakes', 'вибрация при торможении, биение руля, пульсация педали', 0.94, TRUE, 'user'),
(8, 'Volkswagen', 'Tiguan', 2014, 'electrical', 'горит ABS, ошибка датчика ABS', 0.71, TRUE, 'user'),
(9, 'Lada', 'Vesta', 2020, 'electrical', 'не работает стеклоподъемник', 0.68, TRUE, 'user'),
(10, 'Skoda', 'Octavia', 2018, 'cooling', 'перегрев двигателя, высокая температура', 0.85, TRUE, 'user'),

-- Дополнительные поломки от AI
(NULL, 'Toyota', 'Camry', 2015, 'engine', 'повышенный расход топлива, потеря мощности', 0.73, FALSE, 'ai'),
(NULL, 'Ford', 'Focus', 2012, 'suspension', 'износ шаровых опор, стук снизу', 0.81, FALSE, 'ai'),
(NULL, 'Hyundai', 'Solaris', 2018, 'engine', 'детонация двигателя при разгоне', 0.65, FALSE, 'ai'),
(NULL, 'Volkswagen', 'Polo', 2017, 'electrical', 'разряд аккумулятора, утечка тока', 0.58, FALSE, 'ai'),
(NULL, 'Renault', 'Logan', 2016, 'brakes', 'износ тормозных колодок, увеличенный тормозной путь', 0.88, FALSE, 'ai');

-- =====================================================
-- 5. РУКОВОДСТВА (guides)
-- =====================================================

INSERT INTO guides (title, brand, model, year_range, file_path, url) VALUES
('Руководство по ремонту и эксплуатации Toyota Camry XV50', 'Toyota', 'Camry', '2011-2017', '/guides/toyota_camry_2011-2017_manual.pdf', 'https://toyota-tech.eu'),
('Сервисная книга Nissan Qashqai J11', 'Nissan', 'Qashqai', '2014-2021', '/guides/nissan_qashqai_j11_service.pdf', 'https://nissan.ru/service'),
('Техническое обслуживание Ford Focus 3', 'Ford', 'Focus', '2011-2015', '/guides/ford_focus_3_maintenance.pdf', 'https://ford-manual.com'),
('Инструкция по ремонту Hyundai Solaris', 'Hyundai', 'Solaris', '2017-2020', '/guides/hyundai_solaris_2017_repair.pdf', 'https://hyundai-russia.ru'),
('Руководство VW Polo седан - двигатель и трансмиссия', 'Volkswagen', 'Polo', '2015-2020', '/guides/vw_polo_engine_transmission.pdf', 'https://vw-manual.ru'),
('Электрооборудование Renault Logan 2', 'Renault', 'Logan', '2014-2021', '/guides/renault_logan_2_electrics.pdf', 'https://renault-service.ru'),
('Lada Vesta - руководство по эксплуатации', 'Lada', 'Vesta', '2015-2023', '/guides/lada_vesta_manual.pdf', 'https://lada.ru/manual'),
('Skoda Octavia A7 - система охлаждения и отопления', 'Skoda', 'Octavia', '2013-2020', '/guides/skoda_octavia_a7_cooling.pdf', 'https://skoda-auto.ru'),
('BMW 3 E90 - тормозная система', 'BMW', '3 Series', '2005-2012', '/guides/bmw_3_e90_brakes.pdf', 'https://bmw-service-manual.com'),
('VW Tiguan - подвеска и рулевое управление', 'Volkswagen', 'Tiguan', '2007-2016', '/guides/vw_tiguan_suspension.pdf', 'https://vw-technik.de'),

-- Общие руководства
('Диагностика двигателей внутреннего сгорания', NULL, NULL, NULL, '/guides/general_engine_diagnostics.pdf', 'https://auto-manual.ru'),
('Ремонт подвески легковых автомобилей', NULL, NULL, NULL, '/guides/general_suspension_repair.pdf', 'https://auto-manual.ru'),
('Электрооборудование современных автомобилей', NULL, NULL, NULL, '/guides/general_automotive_electrics.pdf', 'https://auto-manual.ru');

-- =====================================================
-- 6. СТАТИСТИКА (stats)
-- =====================================================

INSERT INTO stats (brand, model, node, count, avg_repair_time, avg_probability) VALUES
-- Toyota
('Toyota', 'Camry', 'engine', 24, 3.4, 0.85),
('Toyota', 'Camry', 'transmission', 8, 5.2, 0.73),
('Toyota', 'Camry', 'suspension', 15, 2.8, 0.79),

-- Ford
('Ford', 'Focus', 'suspension', 32, 2.5, 0.86),
('Ford', 'Focus', 'engine', 18, 4.1, 0.77),
('Ford', 'Focus', 'electrical', 12, 1.9, 0.68),

-- Hyundai
('Hyundai', 'Solaris', 'transmission', 19, 4.5, 0.74),
('Hyundai', 'Solaris', 'engine', 14, 3.8, 0.71),
('Hyundai', 'Solaris', 'suspension', 21, 2.3, 0.82),

-- Volkswagen Polo
('Volkswagen', 'Polo', 'transmission', 16, 5.8, 0.81),
('Volkswagen', 'Polo', 'electrical', 22, 2.1, 0.65),
('Volkswagen', 'Polo', 'engine', 11, 3.5, 0.73),

-- Renault
('Renault', 'Logan', 'suspension', 45, 2.2, 0.88),
('Renault', 'Logan', 'brakes', 28, 1.5, 0.91),
('Renault', 'Logan', 'engine', 19, 3.9, 0.75),

-- Nissan
('Nissan', 'Qashqai', 'engine', 13, 3.2, 0.76),
('Nissan', 'Qashqai', 'electrical', 9, 2.4, 0.69),

-- Lada
('Lada', 'Vesta', 'electrical', 31, 1.8, 0.67),
('Lada', 'Vesta', 'suspension', 27, 2.1, 0.79),

-- Skoda
('Skoda', 'Octavia', 'cooling', 14, 2.7, 0.83),
('Skoda', 'Octavia', 'engine', 17, 3.6, 0.78),

-- BMW
('BMW', '3 Series', 'brakes', 22, 2.3, 0.89),
('BMW', '3 Series', 'suspension', 19, 3.1, 0.82),
('BMW', '3 Series', 'engine', 16, 4.8, 0.74),

-- VW Tiguan
('Volkswagen', 'Tiguan', 'electrical', 18, 2.2, 0.71),
('Volkswagen', 'Tiguan', 'suspension', 24, 2.9, 0.84);

-- =====================================================
-- 7. КОММЕНТАРИИ (comments)
-- =====================================================

INSERT INTO comments (post_id, author_id, body) VALUES
(1, 6, 'У меня была такая же проблема на Camry 2014 года! Тоже катушка зажигания. Хорошо, что заметили вовремя.'),
(1, 4, 'А свечи оригинальные брали или аналог? Разница большая по цене.'),
(1, 2, 'Брал оригинальные NGK. По опыту - они служат дольше.'),

(3, 5, 'Классический износ для Focus после 150 тыс. км. У меня на 165 тыс. поменял оба подшипника.'),
(3, 3, 'Спасибо за информацию! Буду знать на что обратить внимание.'),

(5, 4, 'АКПП на Solaris - слабое место. Лучше менять масло каждые 60 тыс. км, а не по регламенту.'),
(5, 3, 'Учту, спасибо за совет! Следующую замену сделаю раньше.'),

(7, 8, 'Биение дисков - частая проблема на BMW E90. Главное не запускать, а то придется менять и суппорта.'),
(7, 7, 'Согласен, теперь буду следить за состоянием дисков регулярно.'),

(10, 2, 'Термостат на Octavia с двигателем 1.4 TSI действительно проблемное место. Многие меняют около 100 тыс. км.');

-- =====================================================
-- 8. ОЦЕНКИ ПОСТОВ (post_ratings)
-- =====================================================

INSERT INTO post_ratings (post_id, user_id, rating) VALUES
-- Пост 1 (Camry троит)
(1, 3, 5), (1, 4, 5), (1, 5, 4), (1, 6, 5), (1, 7, 5),

-- Пост 3 (Focus подвеска)
(3, 2, 5), (3, 5, 5), (3, 6, 4),

-- Пост 5 (Solaris АКПП)
(5, 2, 4), (5, 4, 5), (5, 6, 4),

-- Пост 7 (BMW тормоза)
(7, 2, 5), (7, 4, 5), (7, 6, 5), (7, 8, 5),

-- Пост 10 (Octavia перегрев)
(10, 2, 5), (10, 3, 4), (10, 5, 5);

-- =====================================================
-- 9. ДАННЫЕ ДЛЯ ОБУЧЕНИЯ AI (ai_training_data)
-- =====================================================

INSERT INTO ai_training_data (brand, model, year, node, symptoms, solution, verified) VALUES
('Toyota', 'Camry', 2015, 'engine', 'троит двигатель, пропуски зажигания', 'замена катушки зажигания и свечей', TRUE),
('Toyota', 'Camry', 2015, 'engine', 'повышенный расход топлива, потеря мощности', 'чистка форсунок, замена воздушного фильтра', TRUE),
('Ford', 'Focus', 2012, 'suspension', 'стук в подвеске, гул при езде', 'замена подшипника ступицы', TRUE),
('Ford', 'Focus', 2012, 'suspension', 'скрип при повороте руля', 'замена наконечников рулевых тяг', TRUE),
('Hyundai', 'Solaris', 2018, 'transmission', 'рывки при переключении АКПП', 'замена масла АКПП, обновление ПО', TRUE),
('Hyundai', 'Solaris', 2018, 'engine', 'детонация при разгоне', 'замена топливного фильтра, очистка клапанов', TRUE),
('Volkswagen', 'Polo', 2017, 'transmission', 'шум при выжатом сцеплении', 'замена выжимного подшипника и сцепления', TRUE),
('Volkswagen', 'Polo', 2017, 'electrical', 'разряд аккумулятора', 'диагностика утечки тока, замена генератора', TRUE),
('Renault', 'Logan', 2016, 'suspension', 'скрип амортизаторов', 'замена опорных подшипников стоек', TRUE),
('Renault', 'Logan', 2016, 'brakes', 'вибрация при торможении', 'проточка или замена тормозных дисков', TRUE),
('BMW', '3 Series', 2006, 'brakes', 'биение руля при торможении', 'замена тормозных дисков и колодок', TRUE),
('BMW', '3 Series', 2006, 'engine', 'перегрев двигателя', 'замена водяного насоса', TRUE),
('Volkswagen', 'Tiguan', 2014, 'electrical', 'ошибка ABS', 'чистка или замена датчика скорости колеса', TRUE),
('Volkswagen', 'Tiguan', 2014, 'suspension', 'стук при проезде неровностей', 'замена стоек стабилизатора', TRUE),
('Lada', 'Vesta', 2020, 'electrical', 'не работает стеклоподъемник', 'замена моторчика стеклоподъемника', TRUE),
('Nissan', 'Qashqai', 2019, 'engine', 'расход масла, синий дым', 'замена клапана вентиляции картера (PCV)', TRUE),
('Skoda', 'Octavia', 2018, 'cooling', 'перегрев двигателя', 'замена термостата', TRUE),
('Skoda', 'Octavia', 2018, 'engine', 'потеря мощности', 'замена турбокомпрессора', TRUE);

-- =====================================================
-- ЗАВЕРШЕНИЕ
-- =====================================================

-- Обновление счетчиков последовательностей
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('cars_id_seq', (SELECT MAX(id) FROM cars));
SELECT setval('posts_id_seq', (SELECT MAX(id) FROM posts));
SELECT setval('issues_id_seq', (SELECT MAX(id) FROM issues));
SELECT setval('guides_id_seq', (SELECT MAX(id) FROM guides));
SELECT setval('stats_id_seq', (SELECT MAX(id) FROM stats));
SELECT setval('comments_id_seq', (SELECT MAX(id) FROM comments));
SELECT setval('post_ratings_id_seq', (SELECT MAX(id) FROM post_ratings));
SELECT setval('ai_training_data_id_seq', (SELECT MAX(id) FROM ai_training_data));

-- Вывод статистики
DO $$
DECLARE
    user_count INTEGER;
    car_count INTEGER;
    post_count INTEGER;
    issue_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO user_count FROM users;
    SELECT COUNT(*) INTO car_count FROM cars;
    SELECT COUNT(*) INTO post_count FROM posts;
    SELECT COUNT(*) INTO issue_count FROM issues;
    
    RAISE NOTICE '✅ Seed-данные успешно загружены!';
    RAISE NOTICE '   Пользователей: %', user_count;
    RAISE NOTICE '   Автомобилей: %', car_count;
    RAISE NOTICE '   Постов: %', post_count;
    RAISE NOTICE '   Поломок: %', issue_count;
END $$;
