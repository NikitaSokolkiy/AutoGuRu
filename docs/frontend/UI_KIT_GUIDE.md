# 🎨 Руководство по UI-Kit АвтоГуру

## Дата: 2024-10-30

---

## 📋 Содержание

1. [Введение](#введение)
2. [Установка](#установка)
3. [Компоненты](#компоненты)
4. [Цветовая схема](#цветовая-схема)
5. [Примеры использования](#примеры-использования)

---

## Введение

UI-Kit "АвтоГуру" - это набор профессиональных, переиспользуемых React-компонентов, созданных с использованием TailwindCSS. Все компоненты адаптивны, доступны (accessibility) и следуют единому дизайн-языку.

### Особенности:

- ✅ **8 базовых компонентов** (Button, Card, Input, Modal, Table, Loader, Badge, Alert)
- ✅ **Полная адаптивность** для всех устройств
- ✅ **Accessibility** (ARIA, keyboard navigation)
- ✅ **TypeScript ready** (forwardRef, типизация)
- ✅ **Кастомная цветовая схема** (primary, secondary, accent)
- ✅ **Loading states** для всех интерактивных элементов
- ✅ **Error handling** встроен в компоненты

---

## Установка

Все компоненты уже установлены в проекте. Для использования просто импортируйте:

```javascript
import { Button, Card, Input, Modal } from '../components/ui/index.js';
```

---

## Компоненты

### 1. Button

Универсальная кнопка с множеством вариантов стилизации.

#### Props:

| Prop        | Type      | Default     | Описание                            |
| ----------- | --------- | ----------- | ----------------------------------- |
| variant     | string    | 'primary'   | Вариант стиля                       |
| size        | string    | 'md'        | Размер кнопки                       |
| loading     | boolean   | false       | Состояние загрузки                  |
| disabled    | boolean   | false       | Отключенное состояние               |
| fullWidth   | boolean   | false       | Кнопка на всю ширину                |
| leftIcon    | ReactNode | undefined   | Иконка слева                        |
| rightIcon   | ReactNode | undefined   | Иконка справа                       |

#### Варианты (variants):
- `primary` - Синяя кнопка (основная)
- `secondary` - Серая кнопка
- `danger` - Красная кнопка (удаление)
- `success` - Зеленая кнопка (успех)
- `outline` - Кнопка с обводкой
- `ghost` - Прозрачная кнопка
- `link` - Ссылка

#### Размеры (sizes):
- `sm` - Маленькая
- `md` - Средняя (по умолчанию)
- `lg` - Большая
- `xl` - Очень большая

#### Примеры:

```jsx
// Основная кнопка
<Button variant="primary">
  Сохранить
</Button>

// Кнопка с загрузкой
<Button variant="primary" loading={isLoading}>
  Отправка...
</Button>

// Кнопка с иконкой
<Button 
  variant="danger" 
  leftIcon={<TrashIcon className="h-4 w-4" />}
>
  Удалить
</Button>

// Кнопка на всю ширину
<Button variant="primary" fullWidth>
  Продолжить
</Button>
```

---

### 2. Card

Контейнер для группировки контента.

#### Props:

| Prop         | Type      | Default    | Описание                        |
| ------------ | --------- | ---------- | ------------------------------- |
| title        | string    | undefined  | Заголовок карточки              |
| subtitle     | string    | undefined  | Подзаголовок                    |
| padding      | string    | 'default'  | Размер отступов                 |
| hoverable    | boolean   | false      | Hover эффект                    |
| headerAction | ReactNode | undefined  | Действие в header               |
| footer       | ReactNode | undefined  | Футер карточки                  |

#### Размеры padding:
- `none` - Без отступов
- `sm` - Маленькие отступы
- `default` - Стандартные
- `lg` - Большие
- `xl` - Очень большие

#### Примеры:

```jsx
// Простая карточка
<Card title="Название" subtitle="Описание">
  Содержимое
</Card>

// С действием в header
<Card 
  title="Пользователи"
  headerAction={<Button size="sm">Добавить</Button>}
>
  Список пользователей
</Card>

// С footer
<Card 
  title="Форма"
  footer={
    <div className="flex gap-2">
      <Button>Отмена</Button>
      <Button variant="primary">Сохранить</Button>
    </div>
  }
>
  Поля формы
</Card>
```

---

### 3. Input, Textarea, Select

Компоненты форм с встроенной валидацией.

#### Props (Input):

| Prop        | Type      | Default   | Описание                     |
| ----------- | --------- | --------- | ---------------------------- |
| label       | string    | undefined | Метка поля                   |
| error       | string    | undefined | Текст ошибки                 |
| helperText  | string    | undefined | Вспомогательный текст        |
| leftIcon    | ReactNode | undefined | Иконка слева                 |
| rightIcon   | ReactNode | undefined | Иконка справа                |
| fullWidth   | boolean   | true      | На всю ширину                |

#### Примеры:

```jsx
// Input с валидацией
<Input 
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={errors.email}
  helperText="Введите действующий email"
  required
/>

// Textarea
<Textarea 
  label="Описание"
  rows={5}
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  helperText="Минимум 50 символов"
/>

// Select
<Select 
  label="Категория"
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  options={[
    { value: 'engine', label: 'Двигатель' },
    { value: 'transmission', label: 'Трансмиссия' },
  ]}
  required
/>
```

---

### 4. Modal

Модальное окно для диалогов и подтверждений.

#### Props:

| Prop           | Type     | Default        | Описание                     |
| -------------- | -------- | -------------- | ---------------------------- |
| open           | boolean  | false          | Открыто/закрыто              |
| title          | string   | -              | Заголовок модального окна    |
| size           | string   | 'md'           | Размер                       |
| onClose        | function | -              | Обработчик закрытия          |
| onConfirm      | function | undefined      | Обработчик подтверждения     |
| confirmText    | string   | 'Подтвердить'  | Текст кнопки подтверждения   |
| cancelText     | string   | 'Отмена'       | Текст кнопки отмены          |
| confirmVariant | string   | 'primary'      | Вариант кнопки подтверждения |
| loading        | boolean  | false          | Состояние загрузки           |
| showFooter     | boolean  | true           | Показывать футер             |

#### Размеры:
- `sm`, `md`, `lg`, `xl`, `2xl`, `full`

#### Примеры:

```jsx
// Модальное окно подтверждения
<Modal
  open={isOpen}
  title="Удалить пользователя?"
  onClose={() => setIsOpen(false)}
  onConfirm={handleDelete}
  confirmVariant="danger"
  confirmText="Удалить"
>
  <p>Это действие нельзя отменить. Вы уверены?</p>
</Modal>

// Модальное окно с формой
<Modal
  open={isOpen}
  title="Редактировать профиль"
  size="lg"
  onClose={() => setIsOpen(false)}
  showFooter={false}
>
  <form onSubmit={handleSubmit}>
    <Input label="Имя" value={name} onChange={...} />
    <div className="flex gap-2 mt-4">
      <Button type="button" onClick={onClose}>Отмена</Button>
      <Button type="submit" variant="primary">Сохранить</Button>
    </div>
  </form>
</Modal>
```

---

### 5. Table

Адаптивная таблица для отображения данных.

#### Props:

| Prop         | Type     | Default                   | Описание                |
| ------------ | -------- | ------------------------- | ----------------------- |
| headers      | array    | []                        | Заголовки столбцов      |
| rows         | array    | []                        | Строки данных           |
| hoverable    | boolean  | true                      | Hover эффект            |
| striped      | boolean  | false                     | Чередующиеся строки     |
| compact      | boolean  | false                     | Компактный режим        |
| loading      | boolean  | false                     | Состояние загрузки      |
| emptyMessage | string   | 'Нет данных...'           | Сообщение пустой таблицы|

#### Примеры:

```jsx
<Table 
  headers={['ID', 'Имя', 'Email', 'Роль', 'Действия']}
  rows={users.map(user => [
    user.id,
    user.name,
    user.email,
    <Badge variant={user.role === 'ADMIN' ? 'danger' : 'primary'}>
      {user.role}
    </Badge>,
    <Button size="sm" variant="danger">Удалить</Button>
  ])}
  hoverable
  loading={loading}
/>
```

---

### 6. Loader

Индикатор загрузки.

#### Props:

| Prop       | Type    | Default | Описание               |
| ---------- | ------- | ------- | ---------------------- |
| size       | string  | 'md'    | Размер (sm/md/lg/xl)   |
| text       | string  | undefined | Текст загрузки       |
| fullScreen | boolean | false   | На весь экран          |

#### Примеры:

```jsx
// Стандартный loader
<Loader />

// С текстом
<Loader text="Загрузка данных..." />

// Fullscreen
<Loader size="lg" text="Загрузка..." fullScreen />

// Spinner (маленький индикатор)
import { Spinner } from '../components/ui/index.js';
<Spinner size="sm" />
```

---

### 7. Badge

Метка/бейдж для статусов и категорий.

#### Props:

| Prop    | Type    | Default   | Описание                    |
| ------- | ------- | --------- | --------------------------- |
| variant | string  | 'default' | Вариант цвета               |
| size    | string  | 'md'      | Размер (sm/md/lg)           |
| dot     | boolean | false     | Индикатор точки             |

#### Варианты:
- `default` (серый)
- `primary` (синий)
- `success` (зеленый)
- `warning` (желтый)
- `danger` (красный)
- `info` (голубой)

#### Примеры:

```jsx
<Badge variant="success">Активен</Badge>
<Badge variant="danger" dot>Ошибка</Badge>
<Badge variant="warning" size="lg">Ожидание</Badge>
```

---

### 8. Alert

Уведомления и сообщения.

#### Props:

| Prop    | Type     | Default | Описание                      |
| ------- | -------- | ------- | ----------------------------- |
| type    | string   | 'info'  | Тип (success/error/warning/info) |
| title   | string   | undefined | Заголовок                    |
| onClose | function | undefined | Обработчик закрытия          |

#### Примеры:

```jsx
// Success
<Alert type="success" title="Успех">
  Данные сохранены успешно!
</Alert>

// Error
<Alert type="error" title="Ошибка" onClose={() => setError(null)}>
  {errorMessage}
</Alert>

// Warning
<Alert type="warning">
  Это действие нельзя отменить
</Alert>
```

---

## Цветовая схема

### Primary (Синий) - #2563EB
Используется для основных действий, ссылок, активных элементов.

```jsx
bg-primary text-primary border-primary
```

### Secondary (Темно-синий) - #1E3A8A
Используется для header, footer, второстепенных элементов.

```jsx
bg-secondary text-secondary
```

### Accent (Оранжевый) - #F59E0B
Используется для важных акцентов, предупреждений.

```jsx
bg-accent text-accent
```

### Surface (Светло-серый) - #F9FAFB
Используется для фона карточек, модальных окон.

```jsx
bg-surface bg-surface-dark
```

### Text Dark (Темный текст) - #111827
Используется для основного текста.

```jsx
text-textDark text-textDark-light
```

---

## Примеры использования

### Форма регистрации

```jsx
import { Card, Input, Button, Alert } from '../components/ui/index.js';

function RegisterForm() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // ... API call
  };

  return (
    <Card title="Регистрация" subtitle="Создайте новый аккаунт">
      {error && (
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input 
          label="Имя"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <Input 
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <Input 
          label="Пароль"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
        <Button type="submit" variant="primary" fullWidth loading={loading}>
          Зарегистрироваться
        </Button>
      </form>
    </Card>
  );
}
```

### Таблица с модальным окном удаления

```jsx
import { Card, Table, Button, Modal } from '../components/ui/index.js';

function UsersList() {
  const [users, setUsers] = useState([]);
  const [deleteId, setDeleteId] = useState(null);

  const handleDelete = async () => {
    await axios.delete(`/users/${deleteId}`);
    setUsers(users.filter(u => u.id !== deleteId));
    setDeleteId(null);
  };

  return (
    <Card title="Пользователи" subtitle="Управление пользователями">
      <Table 
        headers={['ID', 'Имя', 'Email', 'Действия']}
        rows={users.map(user => [
          user.id,
          user.name,
          user.email,
          <Button 
            size="sm" 
            variant="danger"
            onClick={() => setDeleteId(user.id)}
          >
            Удалить
          </Button>
        ])}
      />

      <Modal
        open={!!deleteId}
        title="Удалить пользователя?"
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        confirmVariant="danger"
      >
        Это действие нельзя отменить.
      </Modal>
    </Card>
  );
}
```

---

## Best Practices

### 1. Используйте семантические варианты

```jsx
// ✅ Хорошо
<Button variant="danger" onClick={handleDelete}>Удалить</Button>
<Button variant="success" onClick={handleSave}>Сохранить</Button>

// ❌ Плохо
<Button onClick={handleDelete}>Удалить</Button>
```

### 2. Всегда показывайте состояние loading

```jsx
// ✅ Хорошо
<Button loading={isSubmitting}>Отправка...</Button>

// ❌ Плохо
<Button disabled={isSubmitting}>Отправить</Button>
```

### 3. Используйте Alert для уведомлений

```jsx
// ✅ Хорошо
{error && <Alert type="error" onClose={() => setError('')}>{error}</Alert>}

// ❌ Плохо
{error && <div className="text-red-500">{error}</div>}
```

### 4. Валидируйте формы

```jsx
// ✅ Хорошо
<Input 
  label="Email"
  type="email"
  error={errors.email}
  required
/>

// ❌ Плохо
<input type="email" />
```

---

## Accessibility

Все компоненты следуют принципам доступности:

- ✅ **Keyboard navigation** - все интерактивные элементы доступны с клавиатуры
- ✅ **ARIA labels** - корректные aria-атрибуты
- ✅ **Focus states** - видимые состояния фокуса
- ✅ **Error announcements** - ошибки озвучиваются screen readers
- ✅ **Semantic HTML** - правильные HTML теги

---

## Заключение

UI-Kit "АвтоГуру" предоставляет все необходимые компоненты для создания современного, доступного и красивого интерфейса. Все компоненты протестированы, оптимизированы и готовы к использованию в production.

**Создано:** АвтоГуру Team © 2024  
**Версия:** 1.0.0  
**Статус:** ✅ Production Ready

