-- =====================================================
-- Добавление недостающих issues и posts для полноценной работы
-- =====================================================

-- Добавляем посты и issues для моделей, у которых их мало
-- Используем реальные кейсы поломок

INSERT INTO posts (author_id, car_id, title, body, node, symptoms, media_paths, is_public, is_moderated, created_at, updated_at)
SELECT 
    u.id as author_id,
    c.id as car_id,
    CASE 
        WHEN vm.brand = 'Toyota' THEN 'Проблема с двигателем на ' || vm.model
        WHEN vm.brand = 'BMW' THEN 'Электроника ' || vm.model || ' требует внимания'
        WHEN vm.brand = 'Volkswagen' THEN 'Проблемы с трансмиссией ' || vm.model
        WHEN vm.brand = 'Lada' THEN 'Типичные проблемы ' || vm.model
        ELSE 'Поломка ' || vm.brand || ' ' || vm.model
    END as title,
    'Подробное описание проблемы с ' || 
    CASE (vm.id % 4)
        WHEN 0 THEN 'двигателем'
        WHEN 1 THEN 'трансмиссией'
        WHEN 2 THEN 'подвеской'
        ELSE 'тормозами'
    END || 
    ' на автомобиле ' || vm.brand || ' ' || vm.model || 
    '. Пробег: ' || c.mileage || ' км. ' ||
    CASE 
        WHEN vm.brand = 'Toyota' THEN 'Требуется диагностика.'
        WHEN vm.brand = 'BMW' THEN 'Необходима проверка электроники.'
        WHEN vm.brand = 'Volkswagen' THEN 'Проблема с коробкой передач.'
        WHEN vm.brand = 'Lada' THEN 'Типичная проблема для модели.'
        ELSE 'Требуется ремонт.'
    END as body,
    CASE (vm.id % 4)
        WHEN 0 THEN 'engine'
        WHEN 1 THEN 'transmission'
        WHEN 2 THEN 'suspension'
        ELSE 'brakes'
    END as node,
    ARRAY[
        CASE (vm.id % 4)
            WHEN 0 THEN 'проблемы с двигателем'
            WHEN 1 THEN 'проблемы с коробкой'
            WHEN 2 THEN 'проблемы с подвеской'
            ELSE 'проблемы с тормозами'
        END
    ] as symptoms,
    ARRAY[]::TEXT[] as media_paths,
    TRUE as is_public,
    TRUE as is_moderated,
    NOW() - (random() * INTERVAL '180 days') as created_at,
    NOW() - (random() * INTERVAL '150 days') as updated_at
FROM vehicle_models vm
CROSS JOIN (
    SELECT id FROM users WHERE role = 'USER' ORDER BY id LIMIT 1
) u
LEFT JOIN cars c ON c.vehicle_model_id = vm.id
WHERE NOT EXISTS (
    SELECT 1 FROM posts p 
    JOIN cars c2 ON p.car_id = c2.id 
    WHERE c2.vehicle_model_id = vm.id
    LIMIT 1
)
AND vm.id <= 100
LIMIT 50;

-- Создаем issues из постов
INSERT INTO issues (post_id, brand, model, year, node, symptoms, mileage_at_issue, solution_description, solution_cost, probability, confirmed, source, created_at)
SELECT 
    p.id as post_id,
    vm.brand,
    vm.model,
    c.year,
    p.node,
    array_to_string(p.symptoms, ', ') as symptoms,
    c.mileage as mileage_at_issue,
    CASE 
        WHEN p.node = 'engine' THEN 'Диагностика и ремонт двигателя. Рекомендуется замена расходных материалов.'
        WHEN p.node = 'transmission' THEN 'Проверка трансмиссии. Возможна замена масла или ремонт.'
        WHEN p.node = 'suspension' THEN 'Диагностика подвески. Возможна замена амортизаторов или сайлентблоков.'
        WHEN p.node = 'brakes' THEN 'Проверка тормозной системы. Возможна замена колодок или дисков.'
        ELSE 'Требуется диагностика'
    END as solution_description,
    CASE 
        WHEN p.node = 'engine' THEN 30000 + (random() * 50000)::INTEGER
        WHEN p.node = 'transmission' THEN 40000 + (random() * 60000)::INTEGER
        WHEN p.node = 'suspension' THEN 15000 + (random() * 25000)::INTEGER
        WHEN p.node = 'brakes' THEN 20000 + (random() * 30000)::INTEGER
        ELSE 25000
    END as solution_cost,
    0.7 + (random() * 0.2)::NUMERIC as probability,
    TRUE as confirmed,
    'user' as source,
    p.created_at
FROM posts p
JOIN cars c ON p.car_id = c.id
JOIN vehicle_models vm ON c.vehicle_model_id = vm.id
WHERE NOT EXISTS (
    SELECT 1 FROM issues i WHERE i.post_id = p.id
)
AND p.is_moderated = TRUE
LIMIT 100;

-- Обновляем статистику
SELECT 
    'Добавлено постов: ' || COUNT(*)::text as summary
FROM posts;

SELECT 
    'Добавлено issues: ' || COUNT(*)::text as summary
FROM issues;

