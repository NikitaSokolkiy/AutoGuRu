import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axios.js';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/posts');
      setPosts(response.data.data.posts || []);
    } catch (err) {
      setError('Ошибка загрузки постов');
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter((post) =>
    post.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">Посты сообщества</h1>
        <Link to="/posts/new" className="btn btn-primary whitespace-nowrap">
          + Создать пост
        </Link>
      </div>

      {/* Поиск */}
      <div className="mb-8">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Поиск по названию..."
            className="input pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Список постов */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 text-lg">
              {searchQuery ? 'Ничего не найдено' : 'Пока нет постов'}
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => (
            <Link 
              key={post.id} 
              to={`/posts/${post.id}`}
              className="card card-hover block"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-blue-600 hover:text-blue-700">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-3 line-clamp-2">
                    {post.body || 'Нет описания'}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Автор: {post.author?.name || 'Неизвестен'}</span>
                    <span>•</span>
                    <span>{new Date(post.created_at).toLocaleDateString('ru-RU')}</span>
                    {post.node && (
                      <>
                        <span>•</span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          {post.node}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

