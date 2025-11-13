-- =====================================================
-- Добавление описания от автора к постам и генерация комментариев
-- =====================================================

-- 1) Обновляем body постов: добавляем блок "От автора" если его нет
UPDATE posts p
SET body =
  CASE 
    WHEN p.body IS NULL OR p.body = '' THEN
      'От автора: ' ||
      CASE COALESCE(p.node, 'other')
        WHEN 'engine' THEN 'Описываю симптомы и решение проблемы по двигателю, надеюсь будет полезно другим владельцам.'
        WHEN 'transmission' THEN 'Делюсь опытом по трансмиссии: что помогло и на что обратить внимание.'
        WHEN 'suspension' THEN 'Подвеска: как проявлялся дефект и какой ремонт понадобился.'
        WHEN 'brakes' THEN 'Тормоза: рассказываю как проявлялась неисправность и чем закончилось.'
        WHEN 'electrical' THEN 'Электрика: что диагностировали, заменили и как проверили результат.'
        ELSE 'Коротко изложил суть проблемы, ход диагностики и результат ремонта.'
      END
    WHEN p.body NOT ILIKE '%От автора:%' THEN
      p.body || '\n\n' || 'От автора: ' ||
      CASE COALESCE(p.node, 'other')
        WHEN 'engine' THEN 'добавляю личный опыт по ремонту двигателя.'
        WHEN 'transmission' THEN 'добавляю личные наблюдения по работе КПП.'
        WHEN 'suspension' THEN 'добавляю замечания по подвеске после ремонта.'
        WHEN 'brakes' THEN 'добавляю заметки по тормозной системе.'
        WHEN 'electrical' THEN 'дополняю отчет по электрике.'
        ELSE 'дополняю личными наблюдениями.'
      END
    ELSE p.body
  END,
    updated_at = NOW()
WHERE TRUE;

-- 2) Справочник шаблонов комментариев по узлам
CREATE TEMP TABLE tmp_comment_templates(
  node TEXT,
  template TEXT
);
INSERT INTO tmp_comment_templates(node, template) VALUES
('engine', 'Была похожая ситуация, помогла чистка дроссельной заслонки.'),
('engine', 'Советую проверить катушки и свечи в первую очередь.'),
('engine', 'Диагностика сканером показала ошибку по датчику — стоит глянуть.'),
('transmission', 'Если есть рывки, попробуйте обновить ПО и заменить масло.'),
('transmission', 'С CVT лучше не затягивать, проверьте давление и фильтр.'),
('suspension', 'Стучало так же — замена опорных подшипников решила вопрос.'),
('suspension', 'Советую проверить стойки стабилизатора, часто они виноваты.'),
('brakes', 'Биение ушло после замены дисков и колодок, как и у вас.'),
('brakes', 'Проверьте направляющие суппортов — у меня там была проблема.'),
('electrical', 'Контакты в разъемах окислились, зачистка помогла.'),
('electrical', 'Посмотрите массу кузова — часто даёт плавающие ошибки.'),
('other', 'Спасибо за подробный отчёт, очень полезно!');

-- 3) Выберем 3 случайных пользователя для комментирования (кроме автора поста)
CREATE TEMP TABLE tmp_random_users AS
SELECT id AS user_id
FROM users
WHERE role IN ('USER','ADMIN');

-- 4) Сгенерируем 1-3 комментария на пост, если их пока нет
WITH candidate_posts AS (
  SELECT p.id AS post_id, p.author_id, COALESCE(p.node, 'other') AS node
  FROM posts p
)
INSERT INTO comments(post_id, author_id, body, created_at)
SELECT 
  cp.post_id,
  ru.user_id,
  (
    SELECT t.template 
    FROM tmp_comment_templates t 
    WHERE t.node = cp.node OR (cp.node NOT IN ('engine','transmission','suspension','brakes','electrical') AND t.node='other')
    ORDER BY random()
    LIMIT 1
  ) ||
  CASE (random()*10)::INT % 3
    WHEN 0 THEN ' '
    WHEN 1 THEN ' Спасибо, возьму на заметку.'
    ELSE ' Подтверждаю, у меня было похоже.'
  END AS body,
  NOW() - (random() * INTERVAL '120 days') AS created_at
FROM candidate_posts cp
JOIN tmp_random_users ru ON ru.user_id <> cp.author_id
LEFT JOIN comments c ON c.post_id = cp.post_id
WHERE c.id IS NULL -- не наращиваем, если уже есть комментарии
AND (random()*10)::INT < 7 -- 70% постов получат комментарии
LIMIT 200;

-- 5) Итоги
SELECT 'Постов всего: ' || COUNT(*)::text FROM posts;
SELECT 'Комментариев всего: ' || COUNT(*)::text FROM comments;
