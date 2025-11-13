# 📁 Руководство по загрузке медиафайлов АвтоГуру

## Содержание

- [Обзор](#обзор)
- [Поддерживаемые типы файлов](#поддерживаемые-типы-файлов)
- [Ограничения](#ограничения)
- [API Endpoints](#api-endpoints)
- [Примеры использования](#примеры-использования)
- [Интеграция с постами и гайдами](#интеграция-с-постами-и-гайдами)
- [Безопасность](#безопасность)

---

## Обзор

Система загрузки медиафайлов АвтоГуру позволяет пользователям загружать изображения, видео и документы для прикрепления к постам и гайдам.

### Основные возможности:

- ✅ Загрузка изображений (JPG, PNG, GIF, WEBP)
- ✅ Загрузка видео (MP4, MPEG, MOV)
- ✅ Загрузка документов (PDF, DOC, DOCX)
- ✅ Защита от небезопасных типов файлов
- ✅ Ограничение размера до 10 МБ
- ✅ Валидация MIME-типов
- ✅ Автоматическое создание уникальных имен
- ✅ Хранение в локальной директории `/uploads`

---

## Поддерживаемые типы файлов

### Изображения
- `image/jpeg` (.jpg, .jpeg)
- `image/png` (.png)
- `image/gif` (.gif)
- `image/webp` (.webp)

### Видео
- `video/mp4` (.mp4)
- `video/mpeg` (.mpeg)
- `video/quicktime` (.mov)

### Документы
- `application/pdf` (.pdf)
- `application/msword` (.doc)
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (.docx)

---

## Ограничения

| Параметр                  | Значение  |
| ------------------------- | --------- |
| Максимальный размер файла | 10 МБ     |
| Максимум файлов за раз    | 5         |
| Типы файлов               | Белый список |

---

## API Endpoints

### 1. Загрузить один файл

```
POST /api/upload
```

**Требуется аутентификация:** ✓

**Headers:**
```
Authorization: Bearer <токен>
Content-Type: multipart/form-data
```

**Body (form-data):**
```
file: <файл>
```

**Ответ (201 Created):**
```json
{
  "success": true,
  "message": "Файл успешно загружен",
  "data": {
    "filename": "1730123456789-123456.jpg",
    "path": "/uploads/1730123456789-123456.jpg",
    "url": "http://localhost:4000/uploads/1730123456789-123456.jpg",
    "mimetype": "image/jpeg",
    "size": 2048576,
    "sizeFormatted": "2 MB",
    "type": "image"
  }
}
```

### 2. Загрузить несколько файлов

```
POST /api/upload/multiple
```

**Требуется аутентификация:** ✓

**Headers:**
```
Authorization: Bearer <токен>
Content-Type: multipart/form-data
```

**Body (form-data):**
```
files: <файл 1>
files: <файл 2>
files: <файл 3>
...
```

**Ответ (201 Created):**
```json
{
  "success": true,
  "message": "Загружено 3 файлов",
  "data": {
    "count": 3,
    "files": [
      {
        "filename": "1730123456789-123456.jpg",
        "path": "/uploads/1730123456789-123456.jpg",
        "url": "http://localhost:4000/uploads/1730123456789-123456.jpg",
        "mimetype": "image/jpeg",
        "size": 2048576,
        "sizeFormatted": "2 MB",
        "type": "image"
      },
      // ...
    ]
  }
}
```

### 3. Получить файл

```
GET /api/upload/:filename
```

**Требуется аутентификация:** ✗ (публичный доступ)

**Пример:**
```
GET /api/upload/1730123456789-123456.jpg
```

**Ответ:** Файл напрямую (stream)

**Альтернативный путь (статический):**
```
GET /uploads/1730123456789-123456.jpg
```

### 4. Информация о файле

```
GET /api/upload/info/:filename
```

**Требуется аутентификация:** ✗

**Ответ (200 OK):**
```json
{
  "success": true,
  "data": {
    "filename": "1730123456789-123456.jpg",
    "path": "/uploads/1730123456789-123456.jpg",
    "url": "http://localhost:4000/uploads/1730123456789-123456.jpg",
    "size": 2048576,
    "sizeFormatted": "2 MB",
    "type": "image",
    "created": "2024-10-30T10:30:56.789Z",
    "modified": "2024-10-30T10:30:56.789Z"
  }
}
```

### 5. Удалить файл

```
DELETE /api/upload/:filename
```

**Требуется аутентификация:** ✓

**Headers:**
```
Authorization: Bearer <токен>
```

**Ответ (200 OK):**
```json
{
  "success": true,
  "message": "Файл успешно удален"
}
```

### 6. Список файлов (только для администраторов)

```
GET /api/upload/list
```

**Требуется аутентификация:** ✓ (Admin)

**Ответ (200 OK):**
```json
{
  "success": true,
  "data": {
    "count": 15,
    "files": [
      {
        "filename": "1730123456789-123456.jpg",
        "path": "/uploads/1730123456789-123456.jpg",
        "size": 2048576,
        "sizeFormatted": "2 MB",
        "type": "image",
        "created": "2024-10-30T10:30:56.789Z",
        "modified": "2024-10-30T10:30:56.789Z"
      },
      // ...
    ]
  }
}
```

---

## Примеры использования

### cURL

#### Загрузить изображение

```bash
TOKEN="your_jwt_token_here"

curl -X POST http://localhost:4000/api/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/image.jpg"
```

#### Загрузить несколько файлов

```bash
curl -X POST http://localhost:4000/api/upload/multiple \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@/path/to/image1.jpg" \
  -F "files=@/path/to/image2.jpg" \
  -F "files=@/path/to/document.pdf"
```

#### Скачать файл

```bash
curl -O http://localhost:4000/uploads/1730123456789-123456.jpg
```

#### Удалить файл

```bash
curl -X DELETE http://localhost:4000/api/upload/1730123456789-123456.jpg \
  -H "Authorization: Bearer $TOKEN"
```

---

### JavaScript (Axios)

#### Загрузить файл

```javascript
import axios from 'axios';

const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const token = localStorage.getItem('token');

  try {
    const response = await axios.post('http://localhost:4000/api/upload', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('File uploaded:', response.data.data);
    return response.data.data.path;
  } catch (error) {
    console.error('Upload error:', error.response?.data);
    throw error;
  }
};

// Использование
const fileInput = document.querySelector('input[type="file"]');
fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  const filePath = await uploadFile(file);
  console.log('File path:', filePath);
});
```

#### Загрузить несколько файлов

```javascript
const uploadMultipleFiles = async (files) => {
  const formData = new FormData();
  
  // Добавляем все файлы в FormData
  for (const file of files) {
    formData.append('files', file);
  }

  const token = localStorage.getItem('token');

  try {
    const response = await axios.post('http://localhost:4000/api/upload/multiple', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data.files.map(f => f.path);
  } catch (error) {
    console.error('Upload error:', error.response?.data);
    throw error;
  }
};
```

---

### React Component

```jsx
import { useState } from 'react';
import axios from 'axios';

function FileUploader() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Выберите файл');
      return;
    }

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:4000/api/upload', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setUploadedFile(response.data.data);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка загрузки');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} />
      <button onClick={handleUpload} disabled={uploading}>
        {uploading ? 'Загрузка...' : 'Загрузить'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {uploadedFile && (
        <div>
          <p>Файл загружен успешно!</p>
          <img src={uploadedFile.url} alt="Uploaded" style={{ maxWidth: '300px' }} />
          <p>Путь: {uploadedFile.path}</p>
        </div>
      )}
    </div>
  );
}

export default FileUploader;
```

---

## Интеграция с постами и гайдами

### Создание поста с медиафайлами

```javascript
// 1. Сначала загружаем файлы
const files = [file1, file2, file3];
const uploadedPaths = await uploadMultipleFiles(files);

// 2. Создаем пост с путями к файлам
const postData = {
  title: 'Замена масла в двигателе',
  body: 'Подробная инструкция...',
  node: 'engine',
  symptoms: ['шум', 'вибрация'],
  media_paths: uploadedPaths, // массив путей
};

const response = await axios.post('http://localhost:4000/api/posts', postData, {
  headers: { 'Authorization': `Bearer ${token}` },
});
```

### Создание гайда с PDF

```javascript
// 1. Загружаем PDF файл
const pdfFile = document.querySelector('input[type="file"]').files[0];
const uploaded = await uploadFile(pdfFile);

// 2. Создаем гайд
const guideData = {
  title: 'Руководство по ремонту Toyota Camry',
  brand: 'Toyota',
  model: 'Camry',
  year_range: '2010-2015',
  file_path: uploaded.path, // путь к PDF
};

const response = await axios.post('http://localhost:4000/api/guides', guideData, {
  headers: { 'Authorization': `Bearer ${token}` },
});
```

### Обновление поста с новыми медиафайлами

```javascript
// 1. Загружаем новые файлы
const newFiles = [file1, file2];
const newPaths = await uploadMultipleFiles(newFiles);

// 2. Получаем текущий пост
const post = await axios.get(`http://localhost:4000/api/posts/${postId}`);

// 3. Объединяем старые и новые пути
const updatedMediaPaths = [...post.data.data.media_paths, ...newPaths];

// 4. Обновляем пост
await axios.put(`http://localhost:4000/api/posts/${postId}`, {
  media_paths: updatedMediaPaths,
}, {
  headers: { 'Authorization': `Bearer ${token}` },
});
```

---

## Безопасность

### Реализованные меры безопасности:

#### 1. Валидация MIME-типов
```javascript
// Проверяется MIME-тип, а не расширение файла
const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'video/mp4',
  'application/pdf',
  // ...
];
```

#### 2. Ограничение размера файла
```javascript
// Максимум 10 МБ на файл
limits: {
  fileSize: 10 * 1024 * 1024,
}
```

#### 3. Уникальные имена файлов
```javascript
// Генерация уникального имени для предотвращения перезаписи
const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
const filename = `${uniqueSuffix}.${ext}`;
```

#### 4. Защита от Path Traversal
```javascript
// Валидация имени файла при получении
export const isValidFilename = (filename) => {
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return false;
  }
  const validPattern = /^[a-zA-Z0-9._-]+$/;
  return validPattern.test(filename);
};
```

#### 5. Требование аутентификации для загрузки
```javascript
// Только авторизованные пользователи могут загружать файлы
router.post('/', authenticate, uploadSingle, handleUploadError, uploadSingleFile);
```

#### 6. Проверка владения при удалении
```javascript
// TODO: Проверка, что файл принадлежит пользователю через связь с постом
// Только владелец или администратор может удалить файл
```

---

## Обработка ошибок

### Типичные ошибки:

#### 400 Bad Request - Файл не найден
```json
{
  "success": false,
  "message": "Файл не найден в запросе"
}
```

#### 400 Bad Request - Превышен размер файла
```json
{
  "success": false,
  "message": "Размер файла превышает 10 МБ"
}
```

#### 400 Bad Request - Недопустимый тип файла
```json
{
  "success": false,
  "message": "Недопустимый тип файла: image/svg+xml. Разрешены только изображения, видео и документы."
}
```

#### 400 Bad Request - Превышено количество файлов
```json
{
  "success": false,
  "message": "Превышено максимальное количество файлов (5)"
}
```

#### 401 Unauthorized - Токен отсутствует
```json
{
  "success": false,
  "message": "Токен не предоставлен"
}
```

#### 404 Not Found - Файл не найден
```json
{
  "success": false,
  "message": "Файл не найден"
}
```

---

## Очистка старых файлов

Для очистки файлов старше 30 дней используйте утилиту:

```javascript
import { cleanupOldFiles } from './utils/fileHelper.js';

// Удалить файлы старше 30 дней
const result = await cleanupOldFiles(30);
console.log(result);
// { success: true, deletedCount: 5, message: "Удалено 5 старых файлов" }
```

Рекомендуется настроить cron job для автоматической очистки:

```bash
# Crontab: Очистка каждый день в 3:00 AM
0 3 * * * cd /path/to/server && node -e "import('./src/utils/fileHelper.js').then(m => m.cleanupOldFiles(30))"
```

---

## FAQ

### Можно ли загружать файлы больше 10 МБ?

Нет, максимальный размер ограничен 10 МБ для производительности и безопасности. Для больших файлов рекомендуется использовать внешние сервисы (AWS S3, Cloudinary).

### Как хранятся файлы?

Файлы хранятся локально в директории `/uploads` с уникальными именами. В production рекомендуется использовать CDN или облачное хранилище.

### Можно ли удалять файлы автоматически при удалении поста?

Да, это можно реализовать в контроллере удаления поста:

```javascript
import { extractFilenames, deleteFiles } from '../utils/fileHelper.js';

export const deletePost = async (req, res, next) => {
  const post = await Post.findByPk(req.params.id);
  
  // Удаляем связанные файлы
  const filenames = extractFilenames(post.media_paths);
  await deleteFiles(filenames);
  
  // Удаляем пост
  await post.destroy();
  
  res.json({ success: true });
};
```

---

## Рекомендации для production

1. **Используйте CDN** для раздачи статических файлов
2. **Используйте облачное хранилище** (AWS S3, Google Cloud Storage, Azure Blob)
3. **Настройте backup** загруженных файлов
4. **Добавьте оптимизацию изображений** (сжатие, конвертация в WebP)
5. **Настройте мониторинг** использования дискового пространства
6. **Добавьте антивирусную проверку** загружаемых файлов
7. **Настройте rate limiting** для endpoint'ов загрузки

---

**АвтоГуру Team © 2024**

