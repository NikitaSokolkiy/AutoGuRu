# 🗄️ ORM Guide - АвтоГуру

Полное руководство по работе с ORM (Sequelize) в проекте "АвтоГуру".

---

## 📋 Содержание

1. [Установка](#установка)
2. [Структура моделей](#структура-моделей)
3. [Связи между моделями](#связи-между-моделями)
4. [Синхронизация БД](#синхронизация-бд)
5. [Примеры использования](#примеры-использования)
6. [Валидации](#валидации)
7. [Индексы](#индексы)

---

## 🚀 Установка

### Зависимости уже установлены:

```json
{
  "dependencies": {
    "sequelize": "^6.35.2",
    "pg": "^8.11.3",
    "pg-hstore": "^2.3.4"
  },
  "devDependencies": {
    "sequelize-cli": "^6.6.2"
  }
}
```

### Установка (если нужно):

```bash
cd server
npm install
```

---

## 📦 Структура моделей

### Все модели (9 штук):

```
server/src/models/
├── index.js              # Инициализация Sequelize и связей
├── User.js               # Пользователи
├── Car.js                # Автомобили
├── Post.js               # Посты/гайды
├── Issue.js              # Поломки
├── Guide.js              # Официальные руководства
├── Stat.js               # Статистика
├── Comment.js            # Комментарии
├── PostRating.js         # Оценки постов
└── AITrainingData.js     # Данные для обучения AI
```

---

## 🔗 Связи между моделями

### User Relationships

```javascript
User.hasMany(Car, { foreignKey: 'user_id', as: 'cars' });
User.hasMany(Post, { foreignKey: 'author_id', as: 'posts' });
User.hasMany(Comment, { foreignKey: 'author_id', as: 'comments' });
User.hasMany(PostRating, { foreignKey: 'user_id', as: 'ratings' });
```

### Car Relationships

```javascript
Car.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });
Car.hasMany(Post, { foreignKey: 'car_id', as: 'posts' });
```

### Post Relationships

```javascript
Post.belongsTo(User, { foreignKey: 'author_id', as: 'author' });
Post.belongsTo(Car, { foreignKey: 'car_id', as: 'car' });
Post.hasMany(Issue, { foreignKey: 'post_id', as: 'issues' });
Post.hasMany(Comment, { foreignKey: 'post_id', as: 'comments' });
Post.hasMany(PostRating, { foreignKey: 'post_id', as: 'ratings' });
```

### Issue Relationships

```javascript
Issue.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });
```

### Comment Relationships

```javascript
Comment.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });
Comment.belongsTo(User, { foreignKey: 'author_id', as: 'author' });
```

### PostRating Relationships

```javascript
PostRating.belongsTo(Post, { foreignKey: 'post_id', as: 'post' });
PostRating.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
```

---

## 🔄 Синхронизация БД

### Команды синхронизации:

```bash
# Проверка моделей (без изменений)
npm run sync-db

# Изменить таблицы по моделям (безопасно)
npm run sync-db -- --alter

# Пересоздать все таблицы (удалит данные!)
npm run sync-db -- --force
```

### Из Docker:

```bash
docker exec -it autoguru_server npm run sync-db
docker exec -it autoguru_server npm run sync-db -- --alter
```

---

## 💡 Примеры использования

### 1. Импорт моделей

```javascript
import { User, Car, Post, Issue, Comment } from '../models/index.js';
// или
import { models } from '../models/index.js';
const { User, Car, Post } = models;
```

---

### 2. CRUD операции

#### CREATE (Создание)

```javascript
// Создание пользователя
const user = await User.create({
  name: 'Иван Иванов',
  email: 'ivan@example.com',
  password_hash: hashedPassword,
  role: 'USER',
});

// Создание автомобиля
const car = await Car.create({
  user_id: user.id,
  brand: 'Toyota',
  model: 'Camry',
  year: 2020,
  engine: '2.5L',
  mileage: 50000,
});

// Создание поста
const post = await Post.create({
  author_id: user.id,
  car_id: car.id,
  title: 'Троит двигатель на холодную',
  body: 'Описание проблемы...',
  node: 'engine',
  symptoms: ['троит двигатель', 'неровная работа'],
  is_public: true,
});
```

#### READ (Чтение)

```javascript
// Найти по ID
const user = await User.findByPk(1);

// Найти одного
const user = await User.findOne({
  where: { email: 'ivan@example.com' }
});

// Найти всех
const users = await User.findAll();

// С условиями
const posts = await Post.findAll({
  where: {
    is_public: true,
    is_moderated: true,
  },
  order: [['created_at', 'DESC']],
  limit: 10,
});

// С подсчетом
const { count, rows } = await Post.findAndCountAll({
  where: { is_public: true },
  limit: 10,
  offset: 0,
});
```

#### UPDATE (Обновление)

```javascript
// Обновить запись
await user.update({ name: 'Новое имя' });

// Или через модель
await User.update(
  { name: 'Новое имя' },
  { where: { id: 1 } }
);

// Инкремент
await car.increment('mileage', { by: 1000 });
```

#### DELETE (Удаление)

```javascript
// Удалить запись
await user.destroy();

// Или через модель
await User.destroy({
  where: { id: 1 }
});

// Удалить несколько
await Post.destroy({
  where: {
    is_moderated: false,
    created_at: {
      [Op.lt]: new Date('2020-01-01')
    }
  }
});
```

---

### 3. Связанные запросы (Joins)

#### Получить пользователя с автомобилями

```javascript
const user = await User.findByPk(1, {
  include: [{
    model: Car,
    as: 'cars',
  }],
});

console.log(user.cars); // Массив автомобилей
```

#### Получить пост с автором и автомобилем

```javascript
const post = await Post.findByPk(1, {
  include: [
    {
      model: User,
      as: 'author',
      attributes: ['id', 'name', 'email'], // Только нужные поля
    },
    {
      model: Car,
      as: 'car',
    },
  ],
});

console.log(post.author.name);
console.log(post.car.brand);
```

#### Получить пост с комментариями и авторами

```javascript
const post = await Post.findByPk(1, {
  include: [
    {
      model: Comment,
      as: 'comments',
      include: [{
        model: User,
        as: 'author',
        attributes: ['id', 'name'],
      }],
    },
  ],
});

post.comments.forEach(comment => {
  console.log(`${comment.author.name}: ${comment.body}`);
});
```

#### Получить все посты пользователя с автомобилями

```javascript
const posts = await Post.findAll({
  where: { author_id: userId },
  include: [
    { model: User, as: 'author' },
    { model: Car, as: 'car' },
  ],
  order: [['created_at', 'DESC']],
});
```

---

### 4. Расширенные запросы

#### Поиск с операторами

```javascript
import { Op } from 'sequelize';

// LIKE поиск
const users = await User.findAll({
  where: {
    name: {
      [Op.like]: '%Иван%'
    }
  }
});

// IN
const cars = await Car.findAll({
  where: {
    brand: {
      [Op.in]: ['Toyota', 'Honda', 'Ford']
    }
  }
});

// Диапазон
const cars = await Car.findAll({
  where: {
    year: {
      [Op.between]: [2015, 2020]
    }
  }
});

// OR
const posts = await Post.findAll({
  where: {
    [Op.or]: [
      { node: 'engine' },
      { node: 'transmission' }
    ]
  }
});
```

#### Агрегация

```javascript
// Подсчет
const count = await User.count();
const activePostsCount = await Post.count({
  where: { is_public: true }
});

// Сумма
const totalMileage = await Car.sum('mileage');

// Среднее
const avgRepairTime = await Stat.avg('avg_repair_time');

// Мин/Макс
const oldestCar = await Car.min('year');
const newestCar = await Car.max('year');
```

#### Группировка

```javascript
import { fn, col } from 'sequelize';

// Группировка по бренду
const carsByBrand = await Car.findAll({
  attributes: [
    'brand',
    [fn('COUNT', col('id')), 'count']
  ],
  group: ['brand'],
});

// Статистика по узлам
const issuesByNode = await Issue.findAll({
  attributes: [
    'node',
    [fn('COUNT', col('id')), 'total'],
    [fn('AVG', col('probability')), 'avg_probability']
  ],
  where: { confirmed: true },
  group: ['node'],
  order: [[fn('COUNT', col('id')), 'DESC']],
});
```

---

### 5. Транзакции

```javascript
import { sequelize } from '../models/index.js';

// Автоматическая транзакция
await sequelize.transaction(async (t) => {
  // Создаем пользователя
  const user = await User.create({
    name: 'Test',
    email: 'test@example.com',
    password_hash: 'hash',
  }, { transaction: t });

  // Создаем автомобиль
  await Car.create({
    user_id: user.id,
    brand: 'Toyota',
    model: 'Camry',
    year: 2020,
  }, { transaction: t });

  // Если произойдет ошибка, все откатится
});

// Ручная транзакция
const t = await sequelize.transaction();
try {
  const user = await User.create({ ... }, { transaction: t });
  const car = await Car.create({ ... }, { transaction: t });
  
  await t.commit();
} catch (error) {
  await t.rollback();
  throw error;
}
```

---

### 6. Raw SQL (если нужно)

```javascript
import { sequelize } from '../models/index.js';

// SELECT
const [results, metadata] = await sequelize.query(
  'SELECT * FROM users WHERE role = :role',
  {
    replacements: { role: 'ADMIN' },
    type: sequelize.QueryTypes.SELECT
  }
);

// INSERT
await sequelize.query(
  'INSERT INTO stats (brand, model, count) VALUES (:brand, :model, :count)',
  {
    replacements: { brand: 'Toyota', model: 'Camry', count: 10 }
  }
);
```

---

## ✅ Валидации

Каждая модель имеет встроенные валидации:

### User

- `name`: не пустое, 2-100 символов
- `email`: корректный email, уникальный
- `role`: USER или ADMIN

### Car

- `vin`: 17 символов (если указан)
- `brand`, `model`: не пустые
- `year`: 1900 - текущий год
- `mileage`: >= 0

### Post

- `title`: не пустое, 5-500 символов
- `node`: один из допустимых узлов
- `symptoms`: массив

### Issue

- `probability`: 0-1
- `source`: user, ai или admin
- `node`: один из допустимых узлов

### Comment

- `body`: не пустое, 1-5000 символов

### PostRating

- `rating`: 1-5, целое число
- уникальная пара (post_id, user_id)

### Guide

- `file_path` или `url`: хотя бы одно должно быть указано
- `file_path`: .pdf, .doc, .docx, .txt
- `url`: корректный URL

---

## 📊 Индексы

### Автоматические индексы:

- **User**: `email` (unique), `role`
- **Car**: `user_id`, `brand+model`
- **Post**: `author_id`, `car_id`, `node`, `is_public+is_moderated`, `created_at`
- **Issue**: `post_id`, `brand+model`, `node`, `confirmed`, `source`
- **Guide**: `brand+model`
- **Comment**: `post_id`, `author_id`, `created_at`
- **PostRating**: `post_id+user_id` (unique), `post_id`, `user_id`
- **AITrainingData**: `brand+model+node`, `verified`
- **Stat**: `brand+model+node` (unique)

---

## 🔍 Примеры из контроллеров

### Получить все посты с авторами и комментариями

```javascript
// controllers/postController.js
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.findAll({
      where: { is_public: true, is_moderated: true },
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name'],
        },
        {
          model: Car,
          as: 'car',
          attributes: ['brand', 'model', 'year'],
        },
        {
          model: Comment,
          as: 'comments',
          include: [{
            model: User,
            as: 'author',
            attributes: ['name'],
          }],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: 20,
    });

    res.json({ success: true, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
```

### Создать пост с валидацией

```javascript
// controllers/postController.js
export const createPost = async (req, res) => {
  try {
    const { title, body, car_id, node, symptoms } = req.body;
    const author_id = req.user.id; // Из JWT middleware

    const post = await Post.create({
      author_id,
      car_id,
      title,
      body,
      node,
      symptoms,
      is_public: true,
      is_moderated: false,
    });

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    // Sequelize validation errors
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        errors: error.errors.map(e => e.message),
      });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};
```

---

## 🚨 Обработка ошибок

### Типы ошибок Sequelize:

```javascript
import {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
} from 'sequelize';

try {
  await User.create({ ... });
} catch (error) {
  if (error instanceof ValidationError) {
    // Ошибки валидации
    console.log(error.errors);
  } else if (error instanceof UniqueConstraintError) {
    // Нарушение уникальности (email уже существует)
    console.log('Email already exists');
  } else if (error instanceof ForeignKeyConstraintError) {
    // Неверный foreign key
    console.log('Invalid user_id');
  }
}
```

---

## 📚 Полезные ссылки

- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [Sequelize Querying](https://sequelize.org/docs/v6/core-concepts/model-querying-basics/)
- [Sequelize Associations](https://sequelize.org/docs/v6/core-concepts/assocs/)
- [Sequelize Validations](https://sequelize.org/docs/v6/core-concepts/validations-and-constraints/)

---

**ORM слой готов!** 🎉 Теперь можно создавать API endpoints с использованием этих моделей.

