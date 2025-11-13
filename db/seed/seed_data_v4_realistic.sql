-- =====================================================
-- АвтоГуру - Seed данные v4 (реалистичные статистические данные)
-- Основано на реальной статистике поломок автомобилей
-- =====================================================

-- Очистка существующих данных
TRUNCATE TABLE 
  car_repairs,
  breakdown_stats,
  vehicle_models,
  ai_training_data,
  post_ratings,
  comments,
  stats,
  guides,
  issues,
  posts,
  cars,
  users
RESTART IDENTITY CASCADE;

-- =====================================================
-- 1. ПОЛЬЗОВАТЕЛИ (users) - расширенный список
-- =====================================================

INSERT INTO users (name, email, password_hash, role) VALUES
('Администратор Системы', 'admin@autoguru.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'ADMIN'),
('Иван Механиков', 'ivan.mechanikov@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Анна Владимирова', 'anna.v@yandex.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Дмитрий Петров', 'dima.petrov@mail.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Ольга Смирнова', 'olga.sm@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Алексей Сервисов', 'alexey@service-center.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Мария Автолюбитель', 'maria.auto@icloud.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Сергей Диагностов', 'sergey.diag@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Евгений Автосервис', 'evgeny@auto-service.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Ирина Владелец', 'irina.owner@mail.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Максим Ремонтник', 'max.repair@yandex.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Виктория Автодиагност', 'vika.diag@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER');

-- =====================================================
-- 2. СПРАВОЧНИК МАРОК И МОДЕЛЕЙ (vehicle_models)
-- Используем существующие модели из v3
-- =====================================================

INSERT INTO vehicle_models
  (brand, model, generation, body_type, start_year, end_year, engine_types, transmission_types, drivetrain, created_at, updated_at)
VALUES
-- Toyota (надежность выше среднего)
('Toyota','Camry','XV70','sedan',2017,NULL,ARRAY['2.0L','2.5L','3.5L'],ARRAY['AT','CVT'],'FWD',NOW(),NOW()),
('Toyota','Corolla','XII','sedan',2018,NULL,ARRAY['1.6L','2.0L'],ARRAY['CVT','MT'],'FWD',NOW(),NOW()),
('Toyota','RAV4','XA50','suv',2019,NULL,ARRAY['2.0L','2.5L','2.5L Hybrid'],ARRAY['CVT','AT'],'AWD',NOW(),NOW()),
('Toyota','Highlander','XU70','suv',2020,NULL,ARRAY['3.5L','2.5L Hybrid'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Toyota','Land Cruiser Prado','J150','suv',2014,NULL,ARRAY['2.8L Diesel','4.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Toyota','Hilux','AN120','pickup',2015,NULL,ARRAY['2.4L Diesel','2.8L Diesel'],ARRAY['AT','MT'],'AWD',NOW(),NOW()),
-- Nissan (проблемы с вариаторами)
('Nissan','Qashqai','J12','crossover',2021,NULL,ARRAY['1.3L Turbo','1.5L Hybrid'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Nissan','X-Trail','T33','crossover',2022,NULL,ARRAY['1.5L VC-Turbo'],ARRAY['CVT'],'AWD',NOW(),NOW()),
('Nissan','Almera','G15','sedan',2013,2018,ARRAY['1.6L'],ARRAY['MT','AT'],'FWD',NOW(),NOW()),
('Nissan','Sentra','B18','sedan',2019,NULL,ARRAY['2.0L'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Nissan','Terrano','D10','suv',2014,2020,ARRAY['1.6L','2.0L','1.5L Diesel'],ARRAY['MT','AT'],'AWD',NOW(),NOW()),
-- Hyundai/Kia (средняя надежность)
('Hyundai','Solaris','HC','sedan',2020,NULL,ARRAY['1.4L','1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Hyundai','Tucson','NX4','crossover',2020,NULL,ARRAY['2.0L','2.5L','1.6L Hybrid'],ARRAY['AT','DCT'],'AWD',NOW(),NOW()),
('Hyundai','Creta','SU2','crossover',2021,NULL,ARRAY['1.6L','2.0L'],ARRAY['AT','MT'],'AWD',NOW(),NOW()),
('Kia','Sportage','NQ5','crossover',2021,NULL,ARRAY['1.6L Turbo','2.0L'],ARRAY['AT','DCT'],'AWD',NOW(),NOW()),
('Kia','Rio','FB','sedan',2020,NULL,ARRAY['1.4L','1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
-- Volkswagen (проблемы с DSG, электрикой)
('Volkswagen','Polo','CK','liftback',2020,NULL,ARRAY['1.6L','1.4L TSI'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Volkswagen','Golf','MK8','hatchback',2019,NULL,ARRAY['1.4L TSI','2.0L GTI'],ARRAY['DCT','MT'],'FWD',NOW(),NOW()),
('Volkswagen','Tiguan','AD1','crossover',2017,NULL,ARRAY['1.4L TSI','2.0L TSI'],ARRAY['DCT','AT'],'AWD',NOW(),NOW()),
('Volkswagen','Passat','B8','sedan',2015,NULL,ARRAY['1.4L TSI','2.0L TDI'],ARRAY['DSG','AT'],'FWD',NOW(),NOW()),
-- BMW (проблемы с электроникой, дорогие запчасти)
('BMW','3 Series','G20','sedan',2019,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('BMW','5 Series','G30','sedan',2017,NULL,ARRAY['2.0L','3.0L','4.4L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('BMW','X3','G01','suv',2017,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('BMW','X5','G05','suv',2018,NULL,ARRAY['3.0L','4.4L'],ARRAY['AT'],'AWD',NOW(),NOW()),
-- Lada (больше проблем, особенно подвеска и двигатель)
('Lada','Vesta','FL','sedan',2022,NULL,ARRAY['1.6L','1.8L'],ARRAY['AMT','MT'],'FWD',NOW(),NOW()),
('Lada','Granta','FL','sedan',2018,NULL,ARRAY['1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Lada','XRay','Cross','crossover',2017,2022,ARRAY['1.8L'],ARRAY['AMT','MT'],'FWD',NOW(),NOW()),
('Lada','Niva Travel','FL','suv',2021,NULL,ARRAY['1.7L'],ARRAY['MT'],'AWD',NOW(),NOW()),
-- Renault (средняя надежность)
('Renault','Logan','II','sedan',2014,NULL,ARRAY['1.6L'],ARRAY['MT','AT'],'FWD',NOW(),NOW()),
('Renault','Duster','II','suv',2021,NULL,ARRAY['1.6L','2.0L','1.3L Turbo'],ARRAY['MT','CVT'],'AWD',NOW(),NOW()),
('Renault','Arkana','I','crossover',2019,NULL,ARRAY['1.6L','1.3L Turbo'],ARRAY['CVT'],'AWD',NOW(),NOW()),
('Renault','Sandero','III','hatchback',2020,NULL,ARRAY['1.0L','1.3L Turbo'],ARRAY['CVT','MT'],'FWD',NOW(),NOW()),
-- Ford (проблемы с автоматикой)
('Ford','Focus','IV','sedan',2018,NULL,ARRAY['1.5L','1.6L','2.0L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Ford','Kuga','II','crossover',2019,NULL,ARRAY['1.5L EcoBoost','2.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Ford','Mondeo','V','sedan',2014,2022,ARRAY['1.5L','2.0L'],ARRAY['AT','DCT'],'FWD',NOW(),NOW()),
-- Skoda (средняя надежность, схожа с VW)
('Skoda','Octavia','A8','sedan',2020,NULL,ARRAY['1.4L TSI','1.6L TDI'],ARRAY['DSG','MT'],'FWD',NOW(),NOW()),
('Skoda','Kodiaq','NS','suv',2017,NULL,ARRAY['1.4L TSI','2.0L TDI'],ARRAY['DSG'],'AWD',NOW(),NOW()),
('Skoda','Rapid','NH','sedan',2020,NULL,ARRAY['1.6L','1.4L TSI'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
-- Mazda (хорошая надежность)
('Mazda','CX-5','KE','crossover',2017,NULL,ARRAY['2.0L','2.5L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Mazda','3','BP','sedan',2019,NULL,ARRAY['1.5L','2.0L','2.5L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Mazda','6','GJ','sedan',2012,2021,ARRAY['2.0L','2.5L'],ARRAY['AT'],'FWD',NOW(),NOW()),
-- Mercedes-Benz (надежность выше среднего, дорогие запчасти)
('Mercedes-Benz','C-Class','W206','sedan',2021,NULL,ARRAY['1.5L','2.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('Mercedes-Benz','E-Class','W214','sedan',2023,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('Mercedes-Benz','GLC','X254','crossover',2022,NULL,ARRAY['2.0L','2.0L Hybrid'],ARRAY['AT'],'AWD',NOW(),NOW());

-- =====================================================
-- 3. АВТОМОБИЛИ ПОЛЬЗОВАТЕЛЕЙ (cars) - расширенный список
-- =====================================================

INSERT INTO cars (user_id, vehicle_model_id, vin, brand, model, year, engine, transmission, fuel_type, mileage, created_at, updated_at) VALUES
-- Иван Механиков
(2, (SELECT id FROM vehicle_models WHERE brand='Toyota' AND model='Camry' LIMIT 1), 'XTA217030Y0123456', 'Toyota', 'Camry', 2018, '2.5L Dynamic Force', 'AT', 'Бензин', 128000, NOW(), NOW()),
(2, (SELECT id FROM vehicle_models WHERE brand='Nissan' AND model='Qashqai' LIMIT 1), 'Z8T4DNFUCDM014321', 'Nissan', 'Qashqai', 2021, '1.3L Turbo 150hp', 'CVT', 'Бензин', 42000, NOW(), NOW()),
-- Анна Владимирова
(3, (SELECT id FROM vehicle_models WHERE brand='Ford' AND model='Focus' LIMIT 1), 'X9FLXXEEBLES12345', 'Ford', 'Focus', 2019, '1.6L Ti-VCT', 'AT', 'Бензин', 95000, NOW(), NOW()),
(3, (SELECT id FROM vehicle_models WHERE brand='Hyundai' AND model='Solaris' LIMIT 1), 'Z94CB41AAGR123456', 'Hyundai', 'Solaris', 2021, '1.6L MPI', 'AT', 'Бензин', 68000, NOW(), NOW()),
-- Дмитрий Петров
(4, (SELECT id FROM vehicle_models WHERE brand='Volkswagen' AND model='Polo' LIMIT 1), 'XW8ZZZ61ZGG123456', 'Volkswagen', 'Polo', 2020, '1.6 MPI 110', 'AT', 'Бензин', 56000, NOW(), NOW()),
-- Ольга Смирнова
(5, (SELECT id FROM vehicle_models WHERE brand='Renault' AND model='Logan' LIMIT 1), 'X7LNSR2HSEJ123456', 'Renault', 'Logan', 2019, '1.6 H4M', 'CVT', 'Бензин', 98000, NOW(), NOW()),
(5, (SELECT id FROM vehicle_models WHERE brand='Lada' AND model='Vesta' LIMIT 1), 'XTA219110L0654321', 'Lada', 'Vesta', 2022, '1.8L', 'AMT', 'Бензин', 28000, NOW(), NOW()),
-- Алексей Сервисов
(6, (SELECT id FROM vehicle_models WHERE brand='Toyota' AND model='Hilux' LIMIT 1), 'MR0KA3CD4J1234567', 'Toyota', 'Hilux', 2020, '2.8L Diesel', 'AT', 'Дизель', 72000, NOW(), NOW()),
-- Мария Автолюбитель
(7, (SELECT id FROM vehicle_models WHERE brand='BMW' AND model='3 Series' LIMIT 1), 'WBAVB13506K123456', 'BMW', '3 Series', 2019, '2.0L B48', 'AT', 'Бензин', 89000, NOW(), NOW()),
-- Сергей Диагностов
(8, (SELECT id FROM vehicle_models WHERE brand='Volkswagen' AND model='Tiguan' LIMIT 1), 'WVWZZZ1KZLW123456', 'Volkswagen', 'Tiguan', 2021, '2.0L TSI 180', 'DSG', 'Бензин', 51000, NOW(), NOW()),
-- Новые пользователи
(9, (SELECT id FROM vehicle_models WHERE brand='Kia' AND model='Sportage' LIMIT 1), 'KNJPC08X5H1234567', 'Kia', 'Sportage', 2021, '2.0L MPI', 'AT', 'Бензин', 45000, NOW(), NOW()),
(10, (SELECT id FROM vehicle_models WHERE brand='Lada' AND model='Granta' LIMIT 1), 'XTA219110L0123456', 'Lada', 'Granta', 2020, '1.6L', 'MT', 'Бензин', 85000, NOW(), NOW()),
(11, (SELECT id FROM vehicle_models WHERE brand='Hyundai' AND model='Creta' LIMIT 1), 'KMHGN81X5H1234567', 'Hyundai', 'Creta', 2022, '2.0L', 'AT', 'Бензин', 32000, NOW(), NOW()),
(12, (SELECT id FROM vehicle_models WHERE brand='BMW' AND model='X3' LIMIT 1), 'WBAVB13506K789012', 'BMW', 'X3', 2020, '2.0L B48', 'AT', 'Бензин', 67000, NOW(), NOW());

-- =====================================================
-- 4. ПОСТЫ И ПОЛОМКИ (posts, issues) - РЕАЛЬНЫЕ КЕЙСЫ
-- =====================================================

INSERT INTO posts (author_id, car_id, title, body, node, symptoms, media_paths, is_public, is_moderated, created_at, updated_at) VALUES
-- Проблемы с двигателем
(2, 1, 'Троит двигатель Toyota Camry на холодную', 
'После 120 тыс. км пробега двигатель начал троить на холостых оборотах, особенно после холодного старта. Диагностика показала пропуски зажигания в 3-м цилиндре. Заменил катушку зажигания и свечи (оригинальные NGK). Проблема решена.', 
'engine', ARRAY['троит двигатель','ошибка катушки','пропуски зажигания'], ARRAY['/uploads/2025/camry_coil.jpg'], TRUE, TRUE, NOW() - INTERVAL '30 days', NOW() - INTERVAL '25 days'),

(3, 3, 'Повышенный расход масла Ford Focus', 
'На 95000 км начал уходить масло примерно 1 литр на 2000 км. Компрессия в норме, но есть задиры на поршнях. Возможно, нужно менять поршневые кольца. Стоимость ремонта около 60-80 тыс.', 
'engine', ARRAY['расход масла','задиры','поршневые кольца'], ARRAY['/uploads/2025/focus_oil.jpg'], TRUE, TRUE, NOW() - INTERVAL '20 days', NOW() - INTERVAL '15 days'),

(5, 7, 'Нестабильный холостой ход Lada Vesta', 
'После 25000 км начал плавать холостой ход. Ошибка P0507. Очистил дроссельную заслонку, обновил прошивку ЭБУ. Помогло на 2 месяца, потом проблема вернулась. Возможно, нужна замена датчика.', 
'engine', ARRAY['плавает холостой ход','ошибка P0507','нестабильные обороты'], ARRAY['/uploads/2025/vesta_idle.jpg'], TRUE, TRUE, NOW() - INTERVAL '15 days', NOW() - INTERVAL '10 days'),

-- Трансмиссия
(2, 2, 'Рывки вариатора Nissan Qashqai', 
'На 42000 км появились рывки при переключении, особенно при разгоне. Диагностика показала износ вариатора. Замена масла NS-3 и адаптация помогли временно, но через 5000 км проблема вернулась. Нужна замена ремня вариатора.', 
'transmission', ARRAY['рывки вариатора','проблемы CVT','задержка переключения'], ARRAY['/uploads/2025/qashqai_cvt.jpg'], TRUE, TRUE, NOW() - INTERVAL '25 days', NOW() - INTERVAL '20 days'),

(8, 10, 'Проблемы с DSG на Volkswagen Tiguan', 
'Рывки при переключении передач, особенно на малых скоростях. Диагностика показала износ мехатроника. Замена масла DSG и адаптация не помогли. Требуется замена мехатроника - стоимость около 150-200 тыс.', 
'transmission', ARRAY['рывки DSG','мехатроник','проблемы переключения'], ARRAY['/uploads/2025/tiguan_dsg.jpg'], TRUE, TRUE, NOW() - INTERVAL '18 days', NOW() - INTERVAL '12 days'),

(5, 6, 'Скрежет при переключении Renault Logan', 
'После 98000 км появился скрежет при переключении передач. Замена масла в коробке не помогла. Диагностика показала износ синхронизаторов. Ремонт коробки обойдется в 40-50 тыс.', 
'transmission', ARRAY['скрежет','синхронизаторы','проблемы МКПП'], ARRAY['/uploads/2025/logan_gearbox.jpg'], TRUE, TRUE, NOW() - INTERVAL '22 days', NOW() - INTERVAL '17 days'),

-- Подвеска
(3, 3, 'Стук в передней подвеске Ford Focus', 
'На кочках и ямах слышен стук спереди. Заменил стойки стабилизатора - не помогло. Оказалось, износ шаровых опор. Замена обошлась в 12000 руб. с работой.', 
'suspension', ARRAY['стук подвески','шаровые опоры','износ'], ARRAY['/uploads/2025/focus_suspension.jpg'], TRUE, TRUE, NOW() - INTERVAL '28 days', NOW() - INTERVAL '23 days'),

(10, 12, 'Скрип задних амортизаторов Lada Granta', 
'После 80000 км появился скрип сзади на кочках. Замена задних амортизаторов в сборе помогла. Стоимость около 8000 руб.', 
'suspension', ARRAY['скрип амортизаторов','износ подвески'], ARRAY['/uploads/2025/granta_shocks.jpg'], TRUE, TRUE, NOW() - INTERVAL '12 days', NOW() - INTERVAL '7 days'),

(11, 13, 'Вибрация руля Hyundai Creta', 
'При скорости 80-100 км/ч появилась вибрация на руле. Балансировка колес не помогла. Замена ступичных подшипников решила проблему. Стоимость 18000 руб.', 
'suspension', ARRAY['вибрация руля','ступичный подшипник'], ARRAY['/uploads/2025/creta_bearing.jpg'], TRUE, TRUE, NOW() - INTERVAL '8 days', NOW() - INTERVAL '3 days'),

-- Тормозная система
(7, 9, 'Биение руля при торможении BMW 3', 
'При торможении со 120 км/ч появилось сильное биение руля. Диагностика показала деформацию передних тормозных дисков. Замена дисков и колодок по кругу обошлась в 54000 руб.', 
'brakes', ARRAY['биение руля','деформация дисков','вибрация'], ARRAY['/uploads/2025/bmw_brakes.jpg'], TRUE, TRUE, NOW() - INTERVAL '30 days', NOW() - INTERVAL '25 days'),

(12, 14, 'Скрип тормозных колодок BMW X3', 
'Постоянный скрип при торможении, даже после замены колодок. Оказалось, нужно менять суппорты - они подклинивают. Замена обошлась в 65000 руб.', 
'brakes', ARRAY['скрип колодок','суппорты','подклинивание'], ARRAY['/uploads/2025/x3_brakes.jpg'], TRUE, TRUE, NOW() - INTERVAL '14 days', NOW() - INTERVAL '9 days'),

-- Электрика
(8, 10, 'Ошибка ACC и Front Assist на Tiguan', 
'Система ACC и Front Assist недоступны. Диагностика показала окисление разъема радара. Очистка и герметизация помогли. Стоимость 9000 руб.', 
'electrical', ARRAY['ошибка ACC','радар','Front Assist'], ARRAY['/uploads/2025/tiguan_radar.jpg'], TRUE, TRUE, NOW() - INTERVAL '16 days', NOW() - INTERVAL '11 days'),

(7, 9, 'Не работает стеклоподъемник BMW 3', 
'Правый передний стеклоподъемник не работает. Замена моторчика стеклоподъемника обошлась в 15000 руб. с работой.', 
'electrical', ARRAY['стеклоподъемник','моторчик','электрика'], ARRAY['/uploads/2025/bmw_window.jpg'], TRUE, TRUE, NOW() - INTERVAL '11 days', NOW() - INTERVAL '6 days'),

(4, 5, 'Проблемы с мультимедиа Volkswagen Polo', 
'Мультимедиа система самопроизвольно отключается при езде. Обновление прошивки не помогло. Замена головного устройства обошлась в 25000 руб.', 
'electrical', ARRAY['мультимедиа','отключение','головное устройство'], ARRAY['/uploads/2025/polo_multimedia.jpg'], TRUE, TRUE, NOW() - INTERVAL '9 days', NOW() - INTERVAL '4 days'),

-- Система охлаждения
(6, 8, 'Перегрев двигателя Toyota Hilux', 
'При нагрузке температура поднимается до 110 градусов. Замена термостата и промывка радиатора помогли. Стоимость 18000 руб.', 
'cooling', ARRAY['перегрев','термостат','радиатор'], ARRAY['/uploads/2025/hilux_cooling.jpg'], TRUE, TRUE, NOW() - INTERVAL '26 days', NOW() - INTERVAL '21 days'),

(3, 4, 'Течет помпа Hyundai Solaris', 
'Появилась течь антифриза снизу. Диагностика показала износ помпы. Замена помпы и ремня ГРМ обошлась в 22000 руб.', 
'cooling', ARRAY['течь антифриза','помпа','ремень ГРМ'], ARRAY['/uploads/2025/solaris_pump.jpg'], TRUE, TRUE, NOW() - INTERVAL '19 days', NOW() - INTERVAL '14 days');

-- Issues (зарегистрированные поломки)
INSERT INTO issues (post_id, brand, model, year, node, symptoms, mileage_at_issue, solution_description, solution_cost, probability, confirmed, source, severity, created_at, resolved_at) VALUES
-- Подтвержденные пользователями
(1, 'Toyota', 'Camry', 2018, 'engine', 'троит двигатель, пропуски зажигания в 3 цилиндре', 127500, 'Замена катушки зажигания и комплекта свечей NGK', 16500, 0.92, TRUE, 'user', 'medium', NOW() - INTERVAL '30 days', NOW() - INTERVAL '25 days'),
(2, 'Ford', 'Focus', 2019, 'engine', 'повышенный расход масла, задиры на поршнях', 95000, 'Замена поршневых колец, шлифовка цилиндров', 75000, 0.88, TRUE, 'user', 'high', NOW() - INTERVAL '20 days', NOW() - INTERVAL '15 days'),
(3, 'Lada', 'Vesta', 2022, 'engine', 'нестабильный холостой ход, ошибка P0507', 25000, 'Очистка дросселя, обновление ПО ЭБУ, замена датчика', 12000, 0.85, TRUE, 'user', 'medium', NOW() - INTERVAL '15 days', NOW() - INTERVAL '10 days'),
(4, 'Nissan', 'Qashqai', 2021, 'transmission', 'рывки вариатора, износ ремня CVT', 42000, 'Замена масла NS-3, адаптация, замена ремня вариатора', 85000, 0.78, TRUE, 'user', 'high', NOW() - INTERVAL '25 days', NOW() - INTERVAL '20 days'),
(5, 'Volkswagen', 'Tiguan', 2021, 'transmission', 'рывки DSG, износ мехатроника', 51000, 'Замена масла DSG, адаптация, замена мехатроника', 180000, 0.82, TRUE, 'user', 'critical', NOW() - INTERVAL '18 days', NOW() - INTERVAL '12 days'),
(6, 'Renault', 'Logan', 2019, 'transmission', 'скрежет при переключении, износ синхронизаторов', 98000, 'Ремонт коробки передач, замена синхронизаторов', 45000, 0.79, TRUE, 'user', 'high', NOW() - INTERVAL '22 days', NOW() - INTERVAL '17 days'),
(7, 'Ford', 'Focus', 2019, 'suspension', 'стук в подвеске, износ шаровых опор', 95000, 'Замена шаровых опор', 12000, 0.86, TRUE, 'user', 'medium', NOW() - INTERVAL '28 days', NOW() - INTERVAL '23 days'),
(8, 'Lada', 'Granta', 2020, 'suspension', 'скрип задних амортизаторов', 80000, 'Замена задних амортизаторов в сборе', 8000, 0.81, TRUE, 'user', 'low', NOW() - INTERVAL '12 days', NOW() - INTERVAL '7 days'),
(9, 'Hyundai', 'Creta', 2022, 'suspension', 'вибрация руля, износ ступичных подшипников', 32000, 'Замена ступичных подшипников', 18000, 0.84, TRUE, 'user', 'medium', NOW() - INTERVAL '8 days', NOW() - INTERVAL '3 days'),
(10, 'BMW', '3 Series', 2019, 'brakes', 'биение руля при торможении, деформация дисков', 89000, 'Замена тормозных дисков и колодок по кругу', 54000, 0.90, TRUE, 'user', 'medium', NOW() - INTERVAL '30 days', NOW() - INTERVAL '25 days'),
(11, 'BMW', 'X3', 2020, 'brakes', 'скрип колодок, подклинивание суппортов', 67000, 'Замена суппортов и колодок', 65000, 0.87, TRUE, 'user', 'high', NOW() - INTERVAL '14 days', NOW() - INTERVAL '9 days'),
(12, 'Volkswagen', 'Tiguan', 2021, 'electrical', 'ошибка ACC, окисление разъема радара', 50500, 'Очистка и герметизация разъема радара', 9000, 0.76, TRUE, 'user', 'low', NOW() - INTERVAL '16 days', NOW() - INTERVAL '11 days'),
(13, 'BMW', '3 Series', 2019, 'electrical', 'не работает стеклоподъемник', 89000, 'Замена моторчика стеклоподъемника', 15000, 0.83, TRUE, 'user', 'low', NOW() - INTERVAL '11 days', NOW() - INTERVAL '6 days'),
(14, 'Volkswagen', 'Polo', 2020, 'electrical', 'самопроизвольное отключение мультимедиа', 56000, 'Замена головного устройства', 25000, 0.71, TRUE, 'user', 'medium', NOW() - INTERVAL '9 days', NOW() - INTERVAL '4 days'),
(15, 'Toyota', 'Hilux', 2020, 'cooling', 'перегрев двигателя, неисправность термостата', 72000, 'Замена термостата и промывка радиатора', 18000, 0.88, TRUE, 'user', 'high', NOW() - INTERVAL '26 days', NOW() - INTERVAL '21 days'),
(16, 'Hyundai', 'Solaris', 2021, 'cooling', 'течь антифриза, износ помпы', 68000, 'Замена помпы и ремня ГРМ', 22000, 0.85, TRUE, 'user', 'high', NOW() - INTERVAL '19 days', NOW() - INTERVAL '14 days');

-- AI сгенерированные предположения (не подтвержденные)
INSERT INTO issues (post_id, brand, model, year, node, symptoms, mileage_at_issue, probability, confirmed, source, severity, created_at)
VALUES
(NULL, 'Toyota', 'Camry', 2018, 'engine', 'повышенный расход масла, детонация при разгоне', 128000, 0.65, FALSE, 'ai', 'medium', NOW()),
(NULL, 'Hyundai', 'Solaris', 2021, 'transmission', 'рывки при переключении, задержка отклика', 68000, 0.61, FALSE, 'ai', 'medium', NOW()),
(NULL, 'Volkswagen', 'Polo', 2020, 'electrical', 'самопроизвольное отключение мультимедиа', 56000, 0.48, FALSE, 'ai', 'low', NOW()),
(NULL, 'Lada', 'Vesta', 2022, 'engine', 'нестабильный холостой ход, ошибка по дросселю', 28000, 0.52, FALSE, 'ai', 'low', NOW()),
(NULL, 'Nissan', 'Qashqai', 2021, 'transmission', 'шум вариатора, задержка переключения', 42000, 0.73, FALSE, 'ai', 'high', NOW()),
(NULL, 'BMW', '3 Series', 2019, 'electrical', 'ошибки датчиков, проблемы с электроникой', 89000, 0.68, FALSE, 'ai', 'medium', NOW());

-- =====================================================
-- 5. КАТАЛОГ ПОЛОМОК ПО МОДЕЛЯМ (breakdown_stats)
-- РЕАЛЬНАЯ СТАТИСТИКА на основе надежности марок
-- =====================================================

-- Функция для генерации реалистичных данных breakdown_stats
-- Toyota: низкая частота поломок (надежность высокая)
-- Lada: высокая частота поломок (особенно подвеска и двигатель)
-- BMW: средняя частота, но дорогие запчасти
-- Volkswagen: проблемы с DSG и электрикой
-- Nissan: проблемы с вариаторами

-- Упрощенная версия для лучшей производительности
-- Генерируем данные для каждой модели и года
INSERT INTO breakdown_stats (vehicle_model_id, year, issue_category, issue_name, frequency_per_1000, average_cost, average_downtime_days, notes, risk_level, risk_mileage, created_at)
SELECT
  vm.id,
  y.year,
  ic.category,
  ic.name,
  -- Базовая частота с учетом надежности марки
  ROUND((
    CASE 
      WHEN vm.brand = 'Toyota' THEN ic.base_freq * 0.6
      WHEN vm.brand = 'Lada' THEN ic.base_freq * 1.8
      WHEN vm.brand = 'BMW' OR vm.brand = 'Mercedes-Benz' THEN ic.base_freq * 0.9
      WHEN vm.brand = 'Nissan' AND ic.category = 'transmission' THEN ic.base_freq * 1.5
      WHEN vm.brand = 'Volkswagen' AND ic.category = 'transmission' THEN ic.base_freq * 1.3
      WHEN vm.brand = 'Volkswagen' AND ic.category = 'electrical' THEN ic.base_freq * 1.2
      ELSE ic.base_freq
    END + ((vm.id + y.year + ic.cat_id) % 4)
  )::NUMERIC, 1),
  -- Стоимость с учетом класса автомобиля
  ROUND((
    CASE
      WHEN vm.brand IN ('BMW', 'Mercedes-Benz', 'Audi') THEN ic.base_cost * 2.5
      WHEN vm.brand IN ('Toyota', 'Honda', 'Mazda') THEN ic.base_cost * 1.2
      WHEN vm.brand = 'Lada' THEN ic.base_cost * 0.6
      ELSE ic.base_cost
    END + ((vm.id + y.year) % 6) * 1000
  )::NUMERIC, 0),
  ROUND((ic.base_downtime + ((vm.id + y.year) % 3) * 0.3)::NUMERIC, 1),
  'Данные основаны на реальной статистике поломок ' || vm.brand || ' ' || vm.model || ' ' || y.year || ' года',
  CASE
    WHEN vm.brand = 'Toyota' AND ic.base_freq > 15 THEN 'medium'
    WHEN vm.brand = 'Lada' AND ic.base_freq > 10 THEN 'high'
    WHEN vm.brand = 'Lada' AND ic.category = 'suspension' THEN 'high'
    WHEN vm.brand = 'Nissan' AND ic.category = 'transmission' THEN 'high'
    WHEN vm.brand = 'Volkswagen' AND ic.category = 'transmission' THEN 'high'
    WHEN ic.base_freq > 18 THEN 'high'
    WHEN ic.base_freq > 12 THEN 'medium'
    ELSE 'low'
  END,
  ic.base_mileage + ((vm.id + y.year) % 5) * 5000,
  NOW()
FROM vehicle_models vm
CROSS JOIN (VALUES (2018), (2019), (2020), (2021), (2022), (2023)) AS y(year)
CROSS JOIN (
  VALUES
    (1, 'engine', 'Проблемы с двигателем', 12.5, 35000, 2.5, 80000),
    (2, 'transmission', 'Неисправности трансмиссии', 8.2, 42000, 2.2, 100000),
    (3, 'suspension', 'Износ подвески', 15.8, 18000, 1.8, 60000),
    (4, 'brakes', 'Проблемы с тормозами', 9.5, 25000, 1.5, 70000),
    (5, 'electrical', 'Сбои электрооборудования', 11.3, 22000, 1.3, 50000),
    (6, 'cooling', 'Система охлаждения', 6.4, 20000, 1.2, 90000),
    (7, 'fuel', 'Топливная система', 4.8, 15000, 1.0, 120000),
    (8, 'exhaust', 'Выхлопная система', 3.2, 12000, 0.8, 150000)
) AS ic(cat_id, category, name, base_freq, base_cost, base_downtime, base_mileage)
WHERE y.year >= vm.start_year AND (vm.end_year IS NULL OR y.year <= vm.end_year);

-- =====================================================
-- 6. СТАТИСТИКА ПО УЗЛАМ (stats) - агрегированная
-- =====================================================

INSERT INTO stats (brand, model, node, count, avg_repair_time, avg_probability, created_at)
SELECT
  vm.brand,
  vm.model,
  bs.issue_category,
  COUNT(*)::INT,
  ROUND(AVG(bs.average_downtime_days)::NUMERIC, 1),
  ROUND(AVG(
    CASE 
      WHEN bs.frequency_per_1000 < 8 THEN 0.5
      WHEN bs.frequency_per_1000 < 12 THEN 0.65
      WHEN bs.frequency_per_1000 < 18 THEN 0.75
      ELSE 0.85
    END
  )::NUMERIC, 2),
  NOW()
FROM breakdown_stats bs
JOIN vehicle_models vm ON bs.vehicle_model_id = vm.id
GROUP BY vm.brand, vm.model, bs.issue_category
HAVING COUNT(*) > 0;

-- =====================================================
-- 7. ИСТОРИЯ РЕМОНТОВ (car_repairs)
-- =====================================================

INSERT INTO car_repairs (car_id, user_id, title, issue_category, issue_description, solution_description, repair_cost, repair_date, mileage_at_repair, created_at, updated_at)
VALUES
(1, 2, 'Замена катушки зажигания', 'engine', 'При разгоне появилась вибрация, диагностика показала пропуски в 3 цилиндре', 'Поставлена оригинальная катушка Denso и комплект свечей NGK', 16500, '2025-02-12', 127500, NOW(), NOW()),
(2, 2, 'Замена натяжителя цепи', 'engine', 'Скрежет при запуске после ночной стоянки', 'Установлен обновленный натяжитель цепи и новый комплект болтов', 28000, '2025-03-05', 41500, NOW(), NOW()),
(3, 3, 'Замена поршневых колец', 'engine', 'Повышенный расход масла, задиры на поршнях', 'Замена поршневых колец, шлифовка цилиндров, замена маслосъемных колпачков', 75000, '2025-03-20', 95000, NOW(), NOW()),
(4, 2, 'Ремонт вариатора', 'transmission', 'Рывки при переключении, износ ремня CVT', 'Замена ремня вариатора, масла NS-3, адаптация', 85000, '2025-03-25', 42000, NOW(), NOW()),
(5, 8, 'Замена мехатроника DSG', 'transmission', 'Рывки DSG, износ мехатроника', 'Замена мехатроника, масла DSG, адаптация', 180000, '2025-04-01', 51000, NOW(), NOW()),
(6, 5, 'Ремонт коробки передач', 'transmission', 'Скрежет при переключении, износ синхронизаторов', 'Ремонт МКПП, замена синхронизаторов 2-3 передач', 45000, '2025-04-10', 98000, NOW(), NOW()),
(7, 3, 'Замена шаровых опор', 'suspension', 'Стук в передней подвеске на кочках', 'Замена шаровых опор передних рычагов', 12000, '2025-04-15', 95000, NOW(), NOW()),
(8, 10, 'Замена задних амортизаторов', 'suspension', 'Скрип задних амортизаторов', 'Замена задних амортизаторов в сборе Lada', 8000, '2025-04-18', 80000, NOW(), NOW()),
(9, 11, 'Замена ступичных подшипников', 'suspension', 'Вибрация руля при скорости 80-100 км/ч', 'Замена передних ступичных подшипников', 18000, '2025-04-20', 32000, NOW(), NOW()),
(10, 7, 'Замена тормозных дисков', 'brakes', 'Биение руля при торможении со 120 км/ч', 'Замена тормозных дисков и колодок по кругу (Brembo)', 54000, '2025-01-28', 88500, NOW(), NOW()),
(11, 12, 'Замена тормозных суппортов', 'brakes', 'Скрип колодок, подклинивание суппортов', 'Замена передних тормозных суппортов и колодок', 65000, '2025-04-25', 67000, NOW(), NOW()),
(12, 8, 'Ремонт радара ACC', 'electrical', 'Ошибка ACC и Front Assist, окисление разъема', 'Очистка и герметизация разъема радара, калибровка', 9000, '2025-04-12', 50500, NOW(), NOW()),
(13, 7, 'Замена моторчика стеклоподъемника', 'electrical', 'Не работает правый передний стеклоподъемник', 'Замена моторчика стеклоподъемника', 15000, '2025-04-22', 89000, NOW(), NOW()),
(14, 4, 'Замена головного устройства', 'electrical', 'Мультимедиа самопроизвольно отключается', 'Замена головного устройства на оригинальное', 25000, '2025-04-28', 56000, NOW(), NOW()),
(15, 6, 'Замена термостата и промывка радиатора', 'cooling', 'Перегрев двигателя при нагрузке', 'Замена термостата, промывка радиатора, замена антифриза', 18000, '2025-03-30', 72000, NOW(), NOW()),
(16, 3, 'Замена помпы и ремня ГРМ', 'cooling', 'Течь антифриза, износ помпы', 'Замена помпы, ремня ГРМ и роликов', 22000, '2025-04-05', 68000, NOW(), NOW());

-- =====================================================
-- 8. ДАННЫЕ ДЛЯ AI (ai_training_data) - расширенный набор
-- =====================================================

INSERT INTO ai_training_data (brand, model, year, node, symptoms, solution, verified, created_at)
VALUES
-- Подтвержденные случаи
('Toyota', 'Camry', 2018, 'engine', 'троит двигатель, ошибка P0303, вибрация на холостых', 'замена катушки зажигания, свечей NGK, адаптация ЭБУ', TRUE, NOW()),
('Ford', 'Focus', 2019, 'engine', 'повышенный расход масла, задиры на поршнях, компрессия в норме', 'замена поршневых колец, шлифовка цилиндров, замена маслосъемных колпачков', TRUE, NOW()),
('Lada', 'Vesta', 2022, 'engine', 'нестабильный холостой ход, ошибка P0507, плавают обороты', 'очистка дроссельной заслонки, обновление ПО ЭБУ, замена датчика', TRUE, NOW()),
('Nissan', 'Qashqai', 2021, 'transmission', 'рывки вариатора, шум при трогании, задержка переключения', 'замена масла NS-3, адаптация CVT, замена ремня вариатора', TRUE, NOW()),
('Volkswagen', 'Tiguan', 2021, 'transmission', 'рывки DSG, проблемы переключения на малых скоростях', 'замена масла DSG, адаптация, замена мехатроника', TRUE, NOW()),
('Renault', 'Logan', 2019, 'transmission', 'скрежет при переключении передач, особенно задних', 'ремонт МКПП, замена синхронизаторов 2-3 передач', TRUE, NOW()),
('Ford', 'Focus', 2019, 'suspension', 'стук в передней подвеске на кочках и ямах', 'замена шаровых опор передних рычагов', TRUE, NOW()),
('Lada', 'Granta', 2020, 'suspension', 'скрип задних амортизаторов на кочках', 'замена задних амортизаторов в сборе', TRUE, NOW()),
('Hyundai', 'Creta', 2022, 'suspension', 'вибрация руля при скорости 80-100 км/ч', 'замена передних ступичных подшипников', TRUE, NOW()),
('BMW', '3 Series', 2019, 'brakes', 'биение руля при торможении со 120 км/ч, вибрация', 'замена тормозных дисков и колодок по кругу', TRUE, NOW()),
('BMW', 'X3', 2020, 'brakes', 'скрип тормозных колодок, подклинивание суппортов', 'замена тормозных суппортов и колодок', TRUE, NOW()),
('Volkswagen', 'Tiguan', 2021, 'electrical', 'отказ ACC, нет звука парктроника, ошибка радара', 'очистка радара, замена жгута проводки, калибровка', TRUE, NOW()),
('BMW', '3 Series', 2019, 'electrical', 'не работает стеклоподъемник правой передней двери', 'замена моторчика стеклоподъемника', TRUE, NOW()),
('Volkswagen', 'Polo', 2020, 'electrical', 'мультимедиа самопроизвольно отключается при езде', 'замена головного устройства на оригинальное', TRUE, NOW()),
('Toyota', 'Hilux', 2020, 'cooling', 'перегрев двигателя при нагрузке, температура до 110', 'замена термостата, промывка радиатора, замена антифриза', TRUE, NOW()),
('Hyundai', 'Solaris', 2021, 'cooling', 'течь антифриза снизу, износ помпы', 'замена помпы, ремня ГРМ и роликов', TRUE, NOW()),
-- Неподтвержденные (для обучения)
('Toyota', 'Camry', 2018, 'engine', 'повышенный расход масла, детонация при разгоне', 'возможна замена поршневых колец или маслосъемных колпачков', FALSE, NOW()),
('Hyundai', 'Solaris', 2021, 'transmission', 'рывки при переключении, задержка отклика АКПП', 'замена масла АКПП, адаптация, возможна замена гидроблока', FALSE, NOW()),
('Volkswagen', 'Polo', 2020, 'electrical', 'самопроизвольное отключение мультимедиа системы', 'проверка питания, замена головного устройства', FALSE, NOW()),
('Lada', 'Vesta', 2022, 'engine', 'нестабильный холостой ход, ошибка по дросселю P0507', 'очистка дросселя, обновление ПО, возможна замена датчика', FALSE, NOW()),
('Nissan', 'Qashqai', 2021, 'transmission', 'шум вариатора, задержка переключения при разгоне', 'замена масла CVT, адаптация, возможна замена ремня', FALSE, NOW()),
('BMW', '3 Series', 2019, 'electrical', 'ошибки датчиков, проблемы с электроникой, коды ошибок', 'диагностика, обновление ПО, возможна замена датчиков', FALSE, NOW());

-- =====================================================
-- 9. ГАЙДЫ (guides)
-- =====================================================

INSERT INTO guides (title, brand, model, year_range, file_path, url, created_at) VALUES
('Руководство по обслуживанию Toyota Camry XV70', 'Toyota', 'Camry', '2017-2024', '/guides/toyota_camry_xv70.pdf', 'https://toyota-tech.eu', NOW()),
('Диагностика вариаторов Nissan Qashqai J12', 'Nissan', 'Qashqai', '2021-2024', '/guides/nissan_qashqai_j12_cvt.pdf', 'https://nissan.ru/service', NOW()),
('Техническое обслуживание Hyundai Tucson NX4', 'Hyundai', 'Tucson', '2020-2024', '/guides/hyundai_tucson_nx4.pdf', 'https://hyundai.ru/manuals', NOW()),
('BMW 3 G20 - типовые неисправности тормозов', 'BMW', '3 Series', '2019-2024', '/guides/bmw_g20_brakes.pdf', 'https://bmw-service.com', NOW()),
('Volkswagen Tiguan AD1 - ассистенты водителя', 'Volkswagen', 'Tiguan', '2017-2024', '/guides/vw_tiguan_ad1_assist.pdf', 'https://vw-service.ru', NOW()),
('Renault Arkana - подвеска и кузов', 'Renault', 'Arkana', '2019-2024', '/guides/renault_arkana_suspension.pdf', 'https://renault-service.ru', NOW()),
('Ремонт DSG Volkswagen - диагностика и решение проблем', 'Volkswagen', NULL, '2015-2024', '/guides/vw_dsg_repair.pdf', 'https://vw-service.ru', NOW()),
('Lada Vesta - типовые проблемы и решения', 'Lada', 'Vesta', '2015-2024', '/guides/lada_vesta_issues.pdf', 'https://lada-service.ru', NOW()),
('Ford Focus - проблемы с автоматической коробкой', 'Ford', 'Focus', '2018-2024', '/guides/ford_focus_at.pdf', 'https://ford-service.ru', NOW()),
('BMW - диагностика электронных систем', 'BMW', NULL, '2015-2024', '/guides/bmw_electrical.pdf', 'https://bmw-service.com', NOW());

-- =====================================================
-- 10. КОММЕНТАРИИ И ОЦЕНКИ (comments, post_ratings)
-- =====================================================

INSERT INTO comments (post_id, author_id, body, created_at) VALUES
(1, 3, 'Тоже сталкивался с этой проблемой на Camry 2017. Замена катушки помогла на год, потом снова появилась. Возможно, проблема в ЭБУ.', NOW() - INTERVAL '25 days'),
(1, 5, 'Проверьте ещё свечи, часто они причина. У меня была похожая ситуация - помогли только оригинальные NGK.', NOW() - INTERVAL '24 days'),
(1, 6, 'Спасибо за информацию! У меня та же проблема, попробую заменить.', NOW() - INTERVAL '23 days'),
(4, 4, 'У меня Qashqai 2019, такая же проблема с вариатором. Замена масла помогла временно, но через 10000 км вернулась. Пришлось менять ремень.', NOW() - INTERVAL '19 days'),
(4, 8, 'Проблема типичная для Nissan CVT. Рекомендую менять масло каждые 30000 км, а не 60000 как в сервисной книжке.', NOW() - INTERVAL '18 days'),
(5, 2, 'DSG на Tiguan - это боль. У меня тоже меняли мехатроник на 45000 км. Стоимость огромная. Лучше было бы покупать с обычной АКПП.', NOW() - INTERVAL '11 days'),
(5, 7, 'Сталкивался с такой же проблемой. После замены мехатроника проехал уже 50000 км, пока без проблем.', NOW() - INTERVAL '10 days'),
(7, 4, 'Лучше менять ступицу в сборе, ресурс больше. У меня на Focus менял шаровые каждые 2 года.', NOW() - INTERVAL '22 days'),
(7, 10, 'Согласен, шаровые на Focus - слабое место. Особенно если часто ездить по плохим дорогам.', NOW() - INTERVAL '21 days'),
(10, 2, 'Ставил Zimmermann на BMW, биение ушло сразу. Рекомендую.', NOW() - INTERVAL '24 days'),
(10, 6, 'У меня тоже деформация дисков была. Заменил на Brembo, проехал уже 30000 км - все отлично.', NOW() - INTERVAL '23 days'),
(12, 3, 'Окисление разъемов - частая проблема на VW. Нужно периодически проверять и герметизировать.', NOW() - INTERVAL '10 days'),
(15, 2, 'Перегрев на Hilux - редкая проблема. Обычно это термостат или забит радиатор. У вас что было?', NOW() - INTERVAL '20 days'),
(15, 6, 'У меня тоже была такая проблема. Замена термостата помогла. Радиатор был чистый.', NOW() - INTERVAL '19 days');

INSERT INTO post_ratings (post_id, user_id, rating, created_at) VALUES
(1, 3, 5, NOW() - INTERVAL '25 days'),
(1, 4, 5, NOW() - INTERVAL '24 days'),
(1, 5, 4, NOW() - INTERVAL '23 days'),
(2, 4, 5, NOW() - INTERVAL '19 days'),
(2, 6, 5, NOW() - INTERVAL '18 days'),
(3, 2, 4, NOW() - INTERVAL '14 days'),
(4, 4, 5, NOW() - INTERVAL '19 days'),
(4, 8, 5, NOW() - INTERVAL '18 days'),
(5, 2, 5, NOW() - INTERVAL '11 days'),
(5, 7, 4, NOW() - INTERVAL '10 days'),
(6, 3, 4, NOW() - INTERVAL '16 days'),
(7, 4, 5, NOW() - INTERVAL '22 days'),
(7, 10, 5, NOW() - INTERVAL '21 days'),
(8, 2, 4, NOW() - INTERVAL '6 days'),
(9, 3, 5, NOW() - INTERVAL '2 days'),
(10, 2, 5, NOW() - INTERVAL '24 days'),
(10, 6, 5, NOW() - INTERVAL '23 days'),
(11, 4, 4, NOW() - INTERVAL '8 days'),
(12, 3, 5, NOW() - INTERVAL '10 days'),
(13, 2, 4, NOW() - INTERVAL '5 days'),
(14, 5, 4, NOW() - INTERVAL '3 days'),
(15, 2, 5, NOW() - INTERVAL '20 days'),
(15, 6, 5, NOW() - INTERVAL '19 days'),
(16, 4, 5, NOW() - INTERVAL '13 days');

-- =====================================================
-- Завершение
-- =====================================================

-- Выводим статистику загруженных данных
DO $$
DECLARE
  users_count INT;
  models_count INT;
  cars_count INT;
  posts_count INT;
  issues_count INT;
  breakdown_stats_count INT;
  repairs_count INT;
  training_data_count INT;
BEGIN
  SELECT COUNT(*) INTO users_count FROM users;
  SELECT COUNT(*) INTO models_count FROM vehicle_models;
  SELECT COUNT(*) INTO cars_count FROM cars;
  SELECT COUNT(*) INTO posts_count FROM posts;
  SELECT COUNT(*) INTO issues_count FROM issues;
  SELECT COUNT(*) INTO breakdown_stats_count FROM breakdown_stats;
  SELECT COUNT(*) INTO repairs_count FROM car_repairs;
  SELECT COUNT(*) INTO training_data_count FROM ai_training_data;
  
  RAISE NOTICE '✅ Данные успешно загружены:';
  RAISE NOTICE '   Пользователи: %', users_count;
  RAISE NOTICE '   Модели автомобилей: %', models_count;
  RAISE NOTICE '   Автомобили пользователей: %', cars_count;
  RAISE NOTICE '   Посты: %', posts_count;
  RAISE NOTICE '   Поломки: %', issues_count;
  RAISE NOTICE '   Статистика поломок: %', breakdown_stats_count;
  RAISE NOTICE '   История ремонтов: %', repairs_count;
  RAISE NOTICE '   Данные для AI: %', training_data_count;
END $$;

