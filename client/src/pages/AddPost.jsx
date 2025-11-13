import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, Input, Textarea, Select, Alert } from '../components/ui/index.js';
import { PaperClipIcon } from '@heroicons/react/24/outline';

export default function AddPost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    node: 'engine',
    symptoms: '',
  });
  
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nodes = [
    { value: 'engine', label: 'Двигатель' },
    { value: 'transmission', label: 'Трансмиссия' },
    { value: 'suspension', label: 'Подвеска' },
    { value: 'brakes', label: 'Тормоза' },
    { value: 'electrical', label: 'Электрика' },
    { value: 'cooling', label: 'Охлаждение' },
    { value: 'body', label: 'Кузов' },
    { value: 'interior', label: 'Салон' },
    { value: 'other', label: 'Другое' },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Загружаем файлы, если есть
      let mediaPaths = [];
      if (files.length > 0) {
        const uploadFormData = new FormData();
        files.forEach((file) => {
          uploadFormData.append('files', file);
        });

        const uploadResponse = await axios.post('/upload/multiple', uploadFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        mediaPaths = uploadResponse.data.data.files.map(f => f.path);
      }

      // 2. Создаем пост
      const postData = {
        title: formData.title,
        body: formData.body,
        node: formData.node,
        symptoms: formData.symptoms
          .split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0),
        media_paths: mediaPaths,
      };

      const response = await axios.post('/posts', postData);
      
      // Перенаправляем на созданный пост
      navigate(`/posts/${response.data.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка создания поста');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <Alert type="warning" title="Требуется авторизация">
            Необходимо войти в систему для создания поста
          </Alert>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Создать пост</h1>

      {error && (
        <Alert type="error" title="Ошибка" onClose={() => setError('')} className="mb-6">
          {error}
        </Alert>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Заголовок */}
          <Input
            label="Заголовок"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Например: Замена масла в двигателе Toyota Camry"
            helperText="Краткое и понятное описание проблемы"
          />

          {/* Описание */}
          <Textarea
            label="Описание проблемы и решение"
            name="body"
            rows={8}
            value={formData.body}
            onChange={handleChange}
            placeholder="Подробно опишите проблему и способ её решения..."
            helperText="Чем подробнее, тем полезнее для других пользователей"
          />

          {/* Узел автомобиля */}
          <Select
            label="Узел автомобиля"
            name="node"
            value={formData.node}
            onChange={handleChange}
            required
            options={nodes}
          />

          {/* Симптомы */}
          <Input
            label="Симптомы (через запятую)"
            name="symptoms"
            value={formData.symptoms}
            onChange={handleChange}
            placeholder="шум, вибрация, стук"
            helperText="Перечислите симптомы проблемы через запятую"
          />

          {/* Медиафайлы */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Фото и видео (до 5 файлов)
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-primary-400 transition-colors">
              <div className="space-y-1 text-center">
                <PaperClipIcon className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                    <span>Выберите файлы</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="pl-1">или перетащите сюда</p>
                </div>
                <p className="text-xs text-gray-500">
                  PNG, JPG, MP4 до 10MB (максимум 5 файлов)
                </p>
                {files.length > 0 && (
                  <p className="text-sm text-primary-600 font-medium mt-2">
                    ✓ Выбрано файлов: {files.length}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Кнопки */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              fullWidth
            >
              Создать пост
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/posts')}
              disabled={loading}
            >
              Отмена
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

