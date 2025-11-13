-- Скрипт для исправления опечаток в базе данных
-- Исправляет смешанные латинские и кириллические символы

-- Исправление "Biение" -> "Биение" в постах
UPDATE posts 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  body = REPLACE(body, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';

-- Исправление "Biение" -> "Биение" в issues
UPDATE issues 
SET symptoms = REPLACE(symptoms::text, 'Biение', 'Биение')::text[]
WHERE symptoms::text LIKE '%Biение%';

-- Исправление "Biение" -> "Биение" в car_repairs
UPDATE car_repairs 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  issue_description = REPLACE(issue_description, 'Biение', 'Биение'),
  solution_description = REPLACE(solution_description, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' 
   OR issue_description LIKE '%Biение%' 
   OR solution_description LIKE '%Biение%';

-- Исправление "Vibration" -> "Вибрация" в заголовках постов
UPDATE posts 
SET title = REPLACE(title, 'Vibration при торможении', 'Вибрация при торможении')
WHERE title LIKE '%Vibration при торможении%';

-- Другие частые опечатки (латинские буквы в кириллическом тексте)
-- A -> А, B -> Б, C -> С, E -> Е, H -> Н, K -> К, M -> М, O -> О, P -> Р, T -> Т, X -> Х, Y -> У

-- Проверка результата
SELECT 
  'posts' as table_name,
  COUNT(*) as records_with_typos
FROM posts 
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%'
UNION ALL
SELECT 
  'issues' as table_name,
  COUNT(*) as records_with_typos
FROM issues 
WHERE symptoms::text LIKE '%Biение%'
UNION ALL
SELECT 
  'car_repairs' as table_name,
  COUNT(*) as records_with_typos
FROM car_repairs 
WHERE title LIKE '%Biение%' 
   OR issue_description LIKE '%Biение%' 
   OR solution_description LIKE '%Biение%';

