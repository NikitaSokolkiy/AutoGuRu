import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios.js';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [addingComment, setAddingComment] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`/posts/${id}`);
      setPost(response.data.data);
    } catch (err) {
      setError('Ошибка загрузки поста');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!commentBody.trim() || addingComment) return;
    setAddingComment(true);
    try {
      const res = await axios.post(`/posts/${id}/comments`, { body: commentBody.trim() });
      const newComment = res.data.data;
      setPost((prev) => ({ ...prev, comments: [newComment, ...(prev.comments || [])] }));
      setCommentBody('');
    } catch (e) {
      // ignore UI errors
    } finally {
      setAddingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Ошибка</h2>
          <p className="text-gray-600 mb-6">{error || 'Пост не найден'}</p>
          <button onClick={() => navigate('/posts')} className="btn btn-primary">
            Вернуться к постам
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button 
        onClick={() => navigate('/posts')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowLeftIcon className="h-5 w-5" />
        Назад к постам
      </button>

      <div className="card">
        {/* Заголовок */}
        <h1 className="text-3xl font-bold mb-4">{post.title}</h1>

        {/* Мета-информация */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-6 pb-6 border-b">
          <span>Автор: <strong>{post.author?.name || 'Неизвестен'}</strong></span>
          <span>•</span>
          <span>{new Date(post.created_at).toLocaleDateString('ru-RU')}</span>
          {post.node && (
            <>
              <span>•</span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                {post.node}
              </span>
            </>
          )}
        </div>

        {/* Автомобиль */}
        {post.car && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-2">Автомобиль:</h3>
            <p className="text-gray-700">
              {post.car.brand} {post.car.model} ({post.car.year})
            </p>
          </div>
        )}

        {/* Содержание */}
        <div className="prose max-w-none mb-6">
          <p className="text-gray-700 whitespace-pre-wrap">{post.body}</p>
        </div>

        {/* Симптомы */}
        {post.symptoms && post.symptoms.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Симптомы:</h3>
            <div className="flex flex-wrap gap-2">
              {post.symptoms.map((symptom, index) => (
                <span 
                  key={index}
                  className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm"
                >
                  {symptom}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Медиафайлы */}
        {post.media_paths && post.media_paths.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Медиафайлы:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {post.media_paths.map((path, index) => (
                <div key={index} className="bg-gray-100 rounded-lg p-4 text-center">
                  <a 
                    href={`http://localhost:4000${path}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    Файл {index + 1}
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Комментарии */}
      <div className="card mt-6">
        <h2 className="text-2xl font-semibold mb-4">Комментарии</h2>

        {/* Форма добавления комментария */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Ваш комментарий</label>
          <div className="flex gap-2">
            <textarea
              className="flex-1 input min-h-[80px]"
              placeholder="Поделитесь опытом по решению проблемы..."
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
            />
            <button
              onClick={handleAddComment}
              disabled={addingComment || !commentBody.trim()}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white ${addingComment || !commentBody.trim() ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'} h-fit`}
            >
              <PaperAirplaneIcon className="w-5 h-5" />
              Отправить
            </button>
          </div>
        </div>

        {/* Список комментариев */}
        {(!post.comments || post.comments.length === 0) ? (
          <div className="text-gray-500 text-center py-8">Пока нет комментариев. Будьте первым!</div>
        ) : (
          <div className="space-y-4">
            {post.comments.map((c) => (
              <div key={c.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-gray-800">{c.author?.name || 'Пользователь'}</div>
                  <div className="text-xs text-gray-500">{new Date(c.created_at).toLocaleString('ru-RU')}</div>
                </div>
                <div className="text-gray-700 whitespace-pre-wrap text-sm">{c.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

