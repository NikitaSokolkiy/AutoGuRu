UPDATE posts 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  body = REPLACE(body, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';

UPDATE issues 
SET symptoms = REPLACE(symptoms::text, 'Biение', 'Биение')::text[]
WHERE symptoms::text LIKE '%Biение%';

UPDATE car_repairs 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  issue_description = REPLACE(issue_description, 'Biение', 'Биение'),
  solution_description = REPLACE(solution_description, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' 
   OR issue_description LIKE '%Biение%' 
   OR solution_description LIKE '%Biение%';

SELECT 'Исправление завершено' as status;
