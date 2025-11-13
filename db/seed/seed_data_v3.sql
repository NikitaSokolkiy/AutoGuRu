-- =====================================================
-- АвтоГуру - Seed данные (расширенная версия v3)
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
-- 1. ПОЛЬЗОВАТЕЛИ (users)
-- =====================================================

INSERT INTO users (name, email, password_hash, role) VALUES
('Администратор Системы', 'admin@autoguru.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'ADMIN'),
('Иван Механиков', 'ivan.mechanikov@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Анна Владимирова', 'anna.v@yandex.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Дмитрий Петров', 'dima.petrov@mail.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Ольга Смирнова', 'olga.sm@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Алексей Сервисов', 'alexey@service-center.ru', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Мария Автолюбитель', 'maria.auto@icloud.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER'),
('Сергей Диагностов', 'sergey.diag@gmail.com', '$2b$10$3eMTiYZ8dL.tkdVi4UG55.vLjcI3pRCTusqQdeINxXp8hz0xriNyy', 'USER');

-- =====================================================
-- 2. СПРАВОЧНИК МАРОК И МОДЕЛЕЙ (vehicle_models)
-- =====================================================

INSERT INTO vehicle_models
  (brand, model, generation, body_type, start_year, end_year, engine_types, transmission_types, drivetrain, created_at, updated_at)
VALUES
-- Toyota
('Toyota','Camry','XV70','sedan',2017,NULL,ARRAY['2.0L','2.5L','3.5L'],ARRAY['AT','CVT'],'FWD',NOW(),NOW()),
('Toyota','Corolla','XII','sedan',2018,NULL,ARRAY['1.6L','2.0L'],ARRAY['CVT','MT'],'FWD',NOW(),NOW()),
('Toyota','RAV4','XA50','suv',2019,NULL,ARRAY['2.0L','2.5L','2.5L Hybrid'],ARRAY['CVT','AT'],'AWD',NOW(),NOW()),
('Toyota','Highlander','XU70','suv',2020,NULL,ARRAY['3.5L','2.5L Hybrid'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Toyota','Land Cruiser Prado','J150','suv',2014,NULL,ARRAY['2.8L Diesel','4.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Toyota','Yaris','XP210','hatchback',2020,NULL,ARRAY['1.0L','1.5L Hybrid'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Toyota','C-HR','AX10','crossover',2017,NULL,ARRAY['1.2L Turbo','2.0L Hybrid'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Toyota','Hilux','AN120','pickup',2015,NULL,ARRAY['2.4L Diesel','2.8L Diesel'],ARRAY['AT','MT'],'AWD',NOW(),NOW()),
('Toyota','Prius','XW60','liftback',2023,NULL,ARRAY['2.0L Hybrid'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Toyota','Fortuner','AN160','suv',2015,NULL,ARRAY['2.7L','2.8L Diesel'],ARRAY['AT'],'AWD',NOW(),NOW()),
-- Nissan
('Nissan','Qashqai','J12','crossover',2021,NULL,ARRAY['1.3L Turbo','1.5L Hybrid'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Nissan','X-Trail','T33','crossover',2022,NULL,ARRAY['1.5L VC-Turbo'],ARRAY['CVT'],'AWD',NOW(),NOW()),
('Nissan','Leaf','ZE1','hatchback',2017,NULL,ARRAY['110kW EV','160kW EV'],ARRAY['1S'],'FWD',NOW(),NOW()),
('Nissan','Murano','Z52','crossover',2016,NULL,ARRAY['3.5L'],ARRAY['CVT'],'AWD',NOW(),NOW()),
('Nissan','Patrol','Y62','suv',2010,NULL,ARRAY['5.6L V8'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Nissan','Almera','G15','sedan',2013,2018,ARRAY['1.6L'],ARRAY['MT','AT'],'FWD',NOW(),NOW()),
('Nissan','Sentra','B18','sedan',2019,NULL,ARRAY['2.0L'],ARRAY['CVT'],'FWD',NOW(),NOW()),
('Nissan','Terrano','D10','suv',2014,2020,ARRAY['1.6L','2.0L','1.5L Diesel'],ARRAY['MT','AT'],'AWD',NOW(),NOW()),
('Nissan','Juke','F16','crossover',2019,NULL,ARRAY['1.0L Turbo'],ARRAY['DCT'],'FWD',NOW(),NOW()),
('Nissan','Skyline','V37','sedan',2014,NULL,ARRAY['3.0L Turbo'],ARRAY['AT'],'RWD',NOW(),NOW()),
-- Hyundai
('Hyundai','Solaris','HC','sedan',2020,NULL,ARRAY['1.4L','1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Hyundai','Tucson','NX4','crossover',2020,NULL,ARRAY['2.0L','2.5L','1.6L Hybrid'],ARRAY['AT','DCT'],'AWD',NOW(),NOW()),
('Hyundai','Santa Fe','TM','crossover',2018,NULL,ARRAY['2.2L Diesel','2.5L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Hyundai','Elantra','CN7','sedan',2020,NULL,ARRAY['1.6L','2.0L'],ARRAY['IVT','MT'],'FWD',NOW(),NOW()),
('Hyundai','Creta','SU2','crossover',2021,NULL,ARRAY['1.6L','2.0L'],ARRAY['AT','MT'],'AWD',NOW(),NOW()),
('Hyundai','Sonata','DN8','sedan',2019,NULL,ARRAY['2.0L','2.5L','1.6L Turbo'],ARRAY['AT'],'FWD',NOW(),NOW()),
('Hyundai','Accent','HC','sedan',2017,NULL,ARRAY['1.4L','1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Hyundai','Palisade','LX2','suv',2018,NULL,ARRAY['3.5L','2.2L Diesel'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Hyundai','i30','PD','hatchback',2017,NULL,ARRAY['1.4L','1.6L Turbo'],ARRAY['DCT','MT'],'FWD',NOW(),NOW()),
('Hyundai','Venue','QX','crossover',2019,NULL,ARRAY['1.6L'],ARRAY['IVT'],'FWD',NOW(),NOW()),
-- Kia
('Kia','Sportage','NQ5','crossover',2021,NULL,ARRAY['1.6L Turbo','2.0L'],ARRAY['AT','DCT'],'AWD',NOW(),NOW()),
('Kia','Sorento','MQ4','crossover',2020,NULL,ARRAY['2.2L Diesel','2.5L Turbo'],ARRAY['AT','DCT'],'AWD',NOW(),NOW()),
('Kia','Rio','FB','sedan',2020,NULL,ARRAY['1.4L','1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Kia','Ceed','CD','hatchback',2018,NULL,ARRAY['1.4L','1.6L'],ARRAY['DCT','MT'],'FWD',NOW(),NOW()),
('Kia','Seltos','SP2','crossover',2019,NULL,ARRAY['1.6L','2.0L','1.4L Turbo'],ARRAY['IVT','AT','DCT'],'AWD',NOW(),NOW()),
('Kia','K5','DL3','sedan',2019,NULL,ARRAY['2.0L','1.6L Turbo'],ARRAY['AT'],'FWD',NOW(),NOW()),
('Kia','Carnival','KA4','minivan',2020,NULL,ARRAY['3.5L','2.2L Diesel'],ARRAY['AT'],'FWD',NOW(),NOW()),
('Kia','Soul','SK3','crossover',2019,NULL,ARRAY['1.6L','1.6L Turbo'],ARRAY['IVT','DCT'],'FWD',NOW(),NOW()),
('Kia','Mohave','HM','suv',2019,NULL,ARRAY['3.0L Diesel'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Kia','Stinger','CK','liftback',2017,NULL,ARRAY['2.0L Turbo','3.3L V6'],ARRAY['AT'],'AWD',NOW(),NOW()),
-- Volkswagen
('Volkswagen','Polo','CK','liftback',2020,NULL,ARRAY['1.6L','1.4L TSI'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Volkswagen','Golf','MK8','hatchback',2019,NULL,ARRAY['1.4L TSI','2.0L GTI'],ARRAY['DCT','MT'],'FWD',NOW(),NOW()),
('Volkswagen','Tiguan','AD1','crossover',2017,NULL,ARRAY['1.4L TSI','2.0L TSI'],ARRAY['DCT','AT'],'AWD',NOW(),NOW()),
('Volkswagen','Passat','B8','sedan',2015,NULL,ARRAY['1.4L TSI','2.0L TDI'],ARRAY['DSG','AT'],'FWD',NOW(),NOW()),
('Volkswagen','Touareg','CR','suv',2018,NULL,ARRAY['3.0L TSI','3.0L TDI'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Volkswagen','Jetta','A7','sedan',2018,NULL,ARRAY['1.4L TSI'],ARRAY['AT'],'FWD',NOW(),NOW()),
('Volkswagen','Arteon','3H','fastback',2017,NULL,ARRAY['2.0L TSI'],ARRAY['DSG'],'AWD',NOW(),NOW()),
('Volkswagen','T-Roc','A1','crossover',2017,NULL,ARRAY['1.0L TSI','1.5L TSI'],ARRAY['DSG','MT'],'AWD',NOW(),NOW()),
('Volkswagen','Caddy','CD','van',2020,NULL,ARRAY['1.5L TSI','2.0L TDI'],ARRAY['DSG','MT'],'FWD',NOW(),NOW()),
('Volkswagen','ID.4','E-SUV','suv',2020,NULL,ARRAY['125kW EV','150kW EV'],ARRAY['1S'],'AWD',NOW(),NOW()),
-- BMW
('BMW','3 Series','G20','sedan',2019,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('BMW','5 Series','G30','sedan',2017,NULL,ARRAY['2.0L','3.0L','4.4L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('BMW','X3','G01','suv',2017,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('BMW','X5','G05','suv',2018,NULL,ARRAY['3.0L','4.4L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('BMW','1 Series','F40','hatchback',2019,NULL,ARRAY['1.5L','2.0L'],ARRAY['DCT','AT'],'FWD',NOW(),NOW()),
('BMW','7 Series','G11','sedan',2015,NULL,ARRAY['3.0L','4.4L','6.6L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('BMW','X1','U11','crossover',2022,NULL,ARRAY['1.5L','2.0L'],ARRAY['DCT','AT'],'AWD',NOW(),NOW()),
('BMW','X6','G06','suv',2020,NULL,ARRAY['3.0L','4.4L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('BMW','4 Series','G22','coupe',2020,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('BMW','Z4','G29','roadster',2019,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
-- Mercedes-Benz
('Mercedes-Benz','C-Class','W206','sedan',2021,NULL,ARRAY['1.5L','2.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('Mercedes-Benz','E-Class','W214','sedan',2023,NULL,ARRAY['2.0L','3.0L'],ARRAY['AT'],'RWD',NOW(),NOW()),
('Mercedes-Benz','GLC','X254','crossover',2022,NULL,ARRAY['2.0L','2.0L Hybrid'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Mercedes-Benz','GLE','W167','suv',2018,NULL,ARRAY['3.0L','4.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Mercedes-Benz','A-Class','W177','hatchback',2018,NULL,ARRAY['1.3L','2.0L'],ARRAY['DCT'],'FWD',NOW(),NOW()),
('Mercedes-Benz','S-Class','W223','sedan',2020,NULL,ARRAY['3.0L','4.0L'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Mercedes-Benz','GLA','H247','crossover',2019,NULL,ARRAY['1.3L','2.0L'],ARRAY['DCT'],'AWD',NOW(),NOW()),
('Mercedes-Benz','GLB','X247','crossover',2019,NULL,ARRAY['1.3L','2.0L'],ARRAY['DCT'],'AWD',NOW(),NOW()),
('Mercedes-Benz','G-Class','W463','suv',2018,NULL,ARRAY['4.0L','2.9L Diesel'],ARRAY['AT'],'AWD',NOW(),NOW()),
('Mercedes-Benz','CLA','C118','sedan',2019,NULL,ARRAY['1.3L','2.0L'],ARRAY['DCT'],'AWD',NOW(),NOW()),
-- Audi
('Audi','A4','B9','sedan',2015,NULL,ARRAY['2.0L TFSI','2.0L TDI'],ARRAY['S tronic','MT'],'AWD',NOW(),NOW()),
('Audi','A6','C8','sedan',2018,NULL,ARRAY['2.0L TFSI','3.0L TDI'],ARRAY['S tronic'],'AWD',NOW(),NOW()),
('Audi','Q5','FY','crossover',2017,NULL,ARRAY['2.0L TFSI','3.0L TDI'],ARRAY['S tronic'],'AWD',NOW(),NOW()),
('Audi','Q7','4M','suv',2015,NULL,ARRAY['3.0L TFSI','3.0L TDI'],ARRAY['Tiptronic'],'AWD',NOW(),NOW()),
('Audi','A3','8Y','hatchback',2020,NULL,ARRAY['1.5L TFSI','2.0L TDI'],ARRAY['S tronic','MT'],'FWD',NOW(),NOW()),
('Audi','Q3','F3','crossover',2018,NULL,ARRAY['1.4L TFSI','2.0L TDI'],ARRAY['S tronic'],'AWD',NOW(),NOW()),
('Audi','A8','D5','sedan',2017,NULL,ARRAY['3.0L TFSI','4.0L TDI'],ARRAY['Tiptronic'],'AWD',NOW(),NOW()),
('Audi','e-tron','GE','suv',2018,NULL,ARRAY['230kW EV','300kW EV'],ARRAY['1S'],'AWD',NOW(),NOW()),
('Audi','TT','FV','coupe',2014,2023,ARRAY['2.0L TFSI'],ARRAY['S tronic'],'AWD',NOW(),NOW()),
('Audi','RS6','C8','wagon',2019,NULL,ARRAY['4.0L V8'],ARRAY['Tiptronic'],'AWD',NOW(),NOW()),
-- Renault
('Renault','Logan','II','sedan',2014,NULL,ARRAY['1.6L'],ARRAY['MT','AT'],'FWD',NOW(),NOW()),
('Renault','Duster','II','suv',2021,NULL,ARRAY['1.6L','2.0L','1.3L Turbo'],ARRAY['MT','CVT'],'AWD',NOW(),NOW()),
('Renault','Arkana','I','crossover',2019,NULL,ARRAY['1.6L','1.3L Turbo'],ARRAY['CVT'],'AWD',NOW(),NOW()),
('Renault','Sandero','III','hatchback',2020,NULL,ARRAY['1.0L','1.3L Turbo'],ARRAY['CVT','MT'],'FWD',NOW(),NOW()),
('Renault','Kaptur','I','crossover',2016,NULL,ARRAY['1.6L','2.0L'],ARRAY['CVT','MT'],'AWD',NOW(),NOW()),
('Renault','Koleos','II','crossover',2016,NULL,ARRAY['2.5L','2.0L Diesel'],ARRAY['CVT'],'AWD',NOW(),NOW()),
('Renault','Megane','IV','hatchback',2016,NULL,ARRAY['1.3L Turbo','1.5L Diesel'],ARRAY['EDC','MT'],'FWD',NOW(),NOW()),
('Renault','Scenic','IV','minivan',2016,NULL,ARRAY['1.3L Turbo','1.5L Diesel'],ARRAY['EDC','MT'],'FWD',NOW(),NOW()),
('Renault','Clio','V','hatchback',2019,NULL,ARRAY['1.0L','1.3L Turbo'],ARRAY['EDC','MT'],'FWD',NOW(),NOW()),
('Renault','Talisman','I','sedan',2015,NULL,ARRAY['1.6L Turbo','1.7L Diesel'],ARRAY['EDC'],'FWD',NOW(),NOW()),
-- Lada
('Lada','Vesta','FL','sedan',2022,NULL,ARRAY['1.6L','1.8L'],ARRAY['AMT','MT'],'FWD',NOW(),NOW()),
('Lada','Granta','FL','sedan',2018,NULL,ARRAY['1.6L'],ARRAY['AT','MT'],'FWD',NOW(),NOW()),
('Lada','Largus','FL','wagon',2021,NULL,ARRAY['1.6L'],ARRAY['MT'],'FWD',NOW(),NOW()),
('Lada','XRay','Cross','crossover',2017,2022,ARRAY['1.8L'],ARRAY['AMT','MT'],'FWD',NOW(),NOW()),
('Lada','Niva Travel','FL','suv',2021,NULL,ARRAY['1.7L'],ARRAY['MT'],'AWD',NOW(),NOW()),
('Lada','Niva Legend','FL','suv',2020,NULL,ARRAY['1.7L'],ARRAY['MT'],'AWD',NOW(),NOW()),
('Lada','Priora','2170','sedan',2007,2018,ARRAY['1.6L'],ARRAY['MT'],'FWD',NOW(),NOW()),
('Lada','Kalina','2192','hatchback',2013,2018,ARRAY['1.6L'],ARRAY['MT'],'FWD',NOW(),NOW()),
('Lada','Samara','2114','hatchback',2004,2013,ARRAY['1.5L','1.6L'],ARRAY['MT'],'FWD',NOW(),NOW()),
('Lada','Oka','1111','micro',1996,2008,ARRAY['0.7L'],ARRAY['MT'],'FWD',NOW(),NOW());

-- =====================================================
-- 3. АВТОМОБИЛИ ПОЛЬЗОВАТЕЛЕЙ (cars)
-- =====================================================

INSERT INTO cars (user_id, vehicle_model_id, vin, brand, model, year, engine, transmission, fuel_type, mileage, created_at, updated_at) VALUES
(2, (SELECT id FROM vehicle_models WHERE brand='Toyota' AND model='Camry' LIMIT 1), 'XTA217030Y0123456', 'Toyota', 'Camry', 2018, '2.5L Dynamic Force', 'AT', 'Бензин', 128000, NOW(), NOW()),
(2, (SELECT id FROM vehicle_models WHERE brand='Nissan' AND model='Qashqai' LIMIT 1), 'Z8T4DNFUCDM014321', 'Nissan', 'Qashqai', 2021, '1.3L Turbo 150hp', 'CVT', 'Бензин', 42000, NOW(), NOW()),
(3, (SELECT id FROM vehicle_models WHERE brand='Ford' AND model='Focus' LIMIT 1), 'X9FLXXEEBLES12345', 'Ford', 'Focus', 2016, '1.6L Ti-VCT', 'AT', 'Бензин', 175000, NOW(), NOW()),
(3, (SELECT id FROM vehicle_models WHERE brand='Hyundai' AND model='Solaris' LIMIT 1), 'Z94CB41AAGR123456', 'Hyundai', 'Solaris', 2021, '1.6L MPI', 'AT', 'Бензин', 68000, NOW(), NOW()),
(4, (SELECT id FROM vehicle_models WHERE brand='Volkswagen' AND model='Polo' LIMIT 1), 'XW8ZZZ61ZGG123456', 'Volkswagen', 'Polo', 2020, '1.6 MPI 110', 'AT', 'Бензин', 56000, NOW(), NOW()),
(5, (SELECT id FROM vehicle_models WHERE brand='Renault' AND model='Logan' LIMIT 1), 'X7LNSR2HSEJ123456', 'Renault', 'Logan', 2019, '1.6 H4M', 'CVT', 'Бензин', 98000, NOW(), NOW()),
(5, (SELECT id FROM vehicle_models WHERE brand='Lada' AND model='Vesta' LIMIT 1), 'XTA219110L0654321', 'Lada', 'Vesta', 2022, '1.8L', 'AMT', 'Бензин', 28000, NOW(), NOW()),
(6, (SELECT id FROM vehicle_models WHERE brand='Toyota' AND model='Hilux' LIMIT 1), 'MR0KA3CD4J1234567', 'Toyota', 'Hilux', 2020, '2.8L Diesel', 'AT', 'Дизель', 72000, NOW(), NOW()),
(7, (SELECT id FROM vehicle_models WHERE brand='BMW' AND model='3 Series' LIMIT 1), 'WBAVB13506K123456', 'BMW', '3 Series', 2019, '2.0L B48', 'AT', 'Бензин', 89000, NOW(), NOW()),
(8, (SELECT id FROM vehicle_models WHERE brand='Volkswagen' AND model='Tiguan' LIMIT 1), 'WVWZZZ1KZLW123456', 'Volkswagen', 'Tiguan', 2021, '2.0L TSI 180', 'DSG', 'Бензин', 51000, NOW(), NOW());

-- =====================================================
-- 4. ПОСТЫ И ПОЛОМКИ (posts, issues)
-- =====================================================

INSERT INTO posts (author_id, car_id, title, body, node, symptoms, media_paths, is_public, is_moderated, created_at, updated_at) VALUES
(2, 1, 'Троит двигатель Toyota Camry', 'На холодную троит, ошибка по катушке третьего цилиндра. Замена катушки и свечей помогла.', 'engine', ARRAY['троит двигатель','ошибка катушки'], ARRAY['/uploads/2025/camry_coil.jpg'], TRUE, TRUE, NOW(), NOW()),
(2, 2, 'Посторонний звук при запуске Qashqai', 'После ночной стоянки слышен скрежет, оказалось натяжитель цепи.', 'engine', ARRAY['скрежет при запуске','натяжитель'], ARRAY['/uploads/2025/qashqai_chain.jpg'], TRUE, TRUE, NOW(), NOW()),
(3, 3, 'Гул ступичного подшипника на Focus', 'При 60 км/ч появился гул слева, поменял ступицу в сборе.', 'suspension', ARRAY['гул слева','ступица'], ARRAY['/uploads/2025/focus_hub.jpg'], TRUE, TRUE, NOW(), NOW()),
(5, 5, 'Скрип передних стоек Logan', 'На кочках неприятный скрип, замена опорных подшипников помогла.', 'suspension', ARRAY['скрип стоек'], ARRAY['/uploads/2025/logan_strut.jpg'], TRUE, TRUE, NOW(), NOW()),
(7, 9, 'Биение руля при торможении BMW 3', 'Биение руля при торможении со 120 км/ч. Замена тормозных дисков.', 'brakes', ARRAY['биение руля','вибрация'], ARRAY['/uploads/2025/bmw_brakes.jpg'], TRUE, TRUE, NOW(), NOW()),
(8, 10, 'Ошибка ACC на Tiguan', 'ACC и Front Assist недоступны. Окислился разъем радара.', 'electrical', ARRAY['нет ACC','ошибка радара'], ARRAY['/uploads/2025/tiguan_radar.jpg'], TRUE, TRUE, NOW(), NOW());

INSERT INTO issues (post_id, brand, model, year, node, symptoms, mileage_at_issue, solution_description, solution_cost, probability, confirmed, source, created_at, resolved_at) VALUES
(1, 'Toyota', 'Camry', 2018, 'engine', 'троит двигатель, пропуски зажигания', 127500, 'Замена катушки зажигания и комплекта свечей', 16500, 0.92, TRUE, 'user', NOW(), NOW()),
(2, 'Nissan', 'Qashqai', 2021, 'engine', 'шум цепи, ошибка натяжителя', 42000, 'Замена натяжителя цепи ГРМ', 28000, 0.78, TRUE, 'user', NOW(), NOW()),
(3, 'Ford', 'Focus', 2016, 'suspension', 'гул ступицы, вибрация', 175300, 'Замена ступичного подшипника в сборе', 18500, 0.84, TRUE, 'user', NOW(), NOW()),
(4, 'Renault', 'Logan', 2019, 'suspension', 'скрип стоек, стук', 98000, 'Замена опорных подшипников стоек', 12500, 0.81, TRUE, 'user', NOW(), NOW()),
(5, 'BMW', '3 Series', 2019, 'brakes', 'биение руля, вибрация при торможении', 89000, 'Замена дисков и колодок по кругу', 54000, 0.9, TRUE, 'user', NOW(), NOW()),
(6, 'Volkswagen', 'Tiguan', 2021, 'electrical', 'ошибка радара ACC, отключение ассистентов', 50500, 'Очистка и герметизация разъема радара', 9000, 0.76, TRUE, 'user', NOW(), NOW());

-- AI сгенерированные предположения
INSERT INTO issues (post_id, brand, model, year, node, symptoms, probability, confirmed, source, created_at)
VALUES
(NULL, 'Toyota', 'Camry', 2018, 'engine', 'повышенный расход масла, детонация при разгоне', 0.65, FALSE, 'ai', NOW()),
(NULL, 'Hyundai', 'Solaris', 2021, 'transmission', 'рывки при переключении, задержка отклика', 0.61, FALSE, 'ai', NOW()),
(NULL, 'Volkswagen', 'Polo', 2020, 'electrical', 'самопроизвольное отключение мультимедиа', 0.48, FALSE, 'ai', NOW()),
(NULL, 'Lada', 'Vesta', 2022, 'engine', 'нестабильный холостой ход, ошибка по дросселю', 0.52, FALSE, 'ai', NOW());

-- =====================================================
-- 5. ГАЙДЫ (guides)
-- =====================================================

INSERT INTO guides (title, brand, model, year_range, file_path, url, created_at) VALUES
('Руководство по обслуживанию Toyota Camry XV70', 'Toyota', 'Camry', '2017-2024', '/guides/toyota_camry_xv70.pdf', 'https://toyota-tech.eu', NOW()),
('Диагностика вариаторов Nissan Qashqai J12', 'Nissan', 'Qashqai', '2021-2024', '/guides/nissan_qashqai_j12_cvt.pdf', 'https://nissan.ru/service', NOW()),
('Техническое обслуживание Hyundai Tucson NX4', 'Hyundai', 'Tucson', '2020-2024', '/guides/hyundai_tucson_nx4.pdf', 'https://hyundai.ru/manuals', NOW()),
('BMW 3 G20 - типовые неисправности тормозов', 'BMW', '3 Series', '2019-2024', '/guides/bmw_g20_brakes.pdf', 'https://bmw-service.com', NOW()),
('Volkswagen Tiguan AD1 - ассистенты водителя', 'Volkswagen', 'Tiguan', '2017-2024', '/guides/vw_tiguan_ad1_assist.pdf', 'https://vw-service.ru', NOW()),
('Renault Arkana - подвеска и кузов', 'Renault', 'Arkana', '2019-2024', '/guides/renault_arkana_suspension.pdf', 'https://renault-service.ru', NOW());

-- =====================================================
-- 6. СТАТИСТИКА ПО УЗЛАМ (stats)
-- =====================================================

INSERT INTO stats (brand, model, node, count, avg_repair_time, avg_probability, created_at) VALUES
('Toyota', 'Camry', 'engine', 42, 3.2, 0.68, NOW()),
('Nissan', 'Qashqai', 'transmission', 35, 2.8, 0.56, NOW()),
('Volkswagen', 'Tiguan', 'electrical', 51, 1.9, 0.61, NOW()),
('BMW', '3 Series', 'brakes', 27, 1.4, 0.73, NOW()),
('Lada', 'Vesta', 'engine', 64, 2.5, 0.49, NOW());

-- =====================================================
-- 7. КАТАЛОГ ПОЛОМОК ПО МОДЕЛЯМ (breakdown_stats)
-- =====================================================

WITH models AS (
  SELECT id, brand, model FROM vehicle_models
),
years AS (
  SELECT * FROM (VALUES (2018),(2020),(2022)) AS y(year)
),
categories AS (
  SELECT * FROM (VALUES
    ('engine', 'Проблемы с двигателем', 14, 32000, 2.4, 45000, 'high'),
    ('transmission', 'Неисправности трансмиссии', 9, 28000, 1.9, 60000, 'medium'),
    ('electrical', 'Сбои электрооборудования', 11, 17500, 1.2, 35000, 'medium')
  ) AS c(issue_category, issue_name, base_frequency, base_cost, base_downtime, base_mileage, base_risk)
)
INSERT INTO breakdown_stats (vehicle_model_id, year, issue_category, issue_name, frequency_per_1000, average_cost, average_downtime_days, notes, risk_level, risk_mileage, created_at)
SELECT
  m.id,
  y.year,
  c.issue_category,
  c.issue_name || ' (' || m.brand || ' ' || m.model || ')',
  c.base_frequency + ((m.id + y.year)::int % 6),
  c.base_cost + (((m.id + y.year)::int % 6) * 1200),
  c.base_downtime + (((m.id + y.year)::int % 4) * 0.3),
  'Данные собраны по обращениям владельцев ' || m.brand || ' ' || m.model || ' ' || y.year,
  CASE
    WHEN c.base_risk = 'high' AND ((m.id + y.year)::int % 6) >= 4 THEN 'critical'
    WHEN c.base_risk = 'high' THEN 'high'
    WHEN c.base_risk = 'medium' AND ((m.id + y.year)::int % 6) >= 4 THEN 'high'
    WHEN c.base_risk = 'medium' THEN 'medium'
    ELSE 'low'
  END,
  c.base_mileage + (((m.id + y.year)::int % 7) * 5000),
  NOW()
FROM models m
CROSS JOIN years y
JOIN categories c ON TRUE;

-- =====================================================
-- 8. ИСТОРИЯ РЕМОНТОВ (car_repairs)
-- =====================================================

INSERT INTO car_repairs (car_id, user_id, title, issue_category, issue_description, solution_description, repair_cost, repair_date, mileage_at_repair, created_at, updated_at)
VALUES
(1, 2, 'Замена катушки зажигания', 'engine', 'При разгоне появилась вибрация, диагностика показала пропуски в 3 цилиндре', 'Поставлена оригинальная катушка Denso и комплект свечей NGK', 16500, '2025-02-12', 127500, NOW(), NOW()),
(2, 2, 'Замена натяжителя цепи', 'engine', 'Скрежет при запуске после ночной стоянки', 'Установлен обновленный натяжитель цепи и новый комплект болтов', 28000, '2025-03-05', 41500, NOW(), NOW()),
(5, 7, 'Замена дисков и колодок', 'brakes', 'Сильная вибрация на руле при торможении с 120 км/ч', 'Установлены Brembo Xtra и колодки TRW', 54000, '2025-01-28', 88500, NOW(), NOW()),
(7, 5, 'Регулировка клапана EGR', 'engine', 'Нестабильный холостой ход, плавают обороты', 'Очистка и адаптация клапана EGR, обновление ПО ЭБУ', 9500, '2025-04-10', 25000, NOW(), NOW());

-- =====================================================
-- 9. ДАННЫЕ ДЛЯ AI (ai_training_data)
-- =====================================================

INSERT INTO ai_training_data (brand, model, year, node, symptoms, solution, verified, created_at)
VALUES
('Toyota', 'Camry', 2018, 'engine', 'троит двигатель, ошибка P0303, вибрация', 'замена катушки зажигания, свечей, адаптация ЭБУ', TRUE, NOW()),
('Nissan', 'Qashqai', 2021, 'transmission', 'рывки вариатора, шум при трогании', 'замена масла NS-3, адаптация CVT, обновление прошивки TCM', TRUE, NOW()),
('Volkswagen', 'Tiguan', 2021, 'electrical', 'отказ ACC, нет звука парктроника', 'очистка радара, замена жгута проводки, калибровка', TRUE, NOW()),
('Lada', 'Vesta', 2022, 'engine', 'нестабильный ХХ, ошибка P0507', 'очистка дросселя, обновление ПО, адаптация', FALSE, NOW());

-- =====================================================
-- 10. КОММЕНТАРИИ И ОЦЕНКИ (comments, post_ratings)
-- =====================================================

INSERT INTO comments (post_id, author_id, body, created_at) VALUES
(1, 3, 'Тоже сталкивался, замена катушки помогла на год.', NOW()),
(1, 5, 'Проверьте ещё свечи, часто они причина.', NOW()),
(3, 4, 'Лучше менять ступицу в сборе, ресурс больше.', NOW()),
(5, 2, 'Ставил Zimmermann, биение ушло.', NOW());

INSERT INTO post_ratings (post_id, user_id, rating, created_at) VALUES
(1, 3, 5, NOW()),
(1, 4, 4, NOW()),
(5, 6, 5, NOW()),
(6, 2, 4, NOW());

-- =====================================================
-- Завершение
-- =====================================================

-- Все данные успешно добавлены

