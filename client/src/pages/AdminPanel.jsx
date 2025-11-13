import { useState, useEffect } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import axios from '../api/axios.js';
import { 
  UsersIcon, 
  DocumentTextIcon, 
  BookOpenIcon, 
  ChartBarIcon,
  CheckIcon,
  XMarkIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { Button, Card, Table, Loader, Badge, Modal, Alert } from '../components/ui/index.js';

// Компонент Dashboard
function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('/admin/dashboard');
      setStats(response.data.data.stats);
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Статистика</h2>
      <div className="grid md:grid-cols-4 gap-6">
        <div className="card text-center">
          <p className="text-3xl font-bold text-blue-600 mb-2">
            {stats?.total_users || 0}
          </p>
          <p className="text-gray-600">Пользователей</p>
        </div>

        <div className="card text-center">
          <p className="text-3xl font-bold text-green-600 mb-2">
            {stats?.total_posts || 0}
          </p>
          <p className="text-gray-600">Постов</p>
        </div>

        <div className="card text-center">
          <p className="text-3xl font-bold text-orange-600 mb-2">
            {stats?.pending_posts || 0}
          </p>
          <p className="text-gray-600">На модерации</p>
        </div>

        <div className="card text-center">
          <p className="text-3xl font-bold text-purple-600 mb-2">
            {stats?.total_guides || 0}
          </p>
          <p className="text-gray-600">Гайдов</p>
        </div>
      </div>
    </div>
  );
}

// Управление пользователями
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/admin/users');
      setUsers(response.data.data.users || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) return;
    
    try {
      await axios.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (err) {
      alert('Ошибка удаления пользователя');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Управление пользователями</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">ID</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Имя</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Роль</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm">{user.id}</td>
                <td className="px-4 py-3 text-sm">{user.name}</td>
                <td className="px-4 py-3 text-sm">{user.email}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    user.role === 'ADMIN' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-right">
                  <button
                    onClick={() => deleteUser(user.id)}
                    className="text-red-600 hover:text-red-800"
                    disabled={user.role === 'ADMIN'}
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Модерация постов
function AdminPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingPosts();
  }, []);

  const fetchPendingPosts = async () => {
    try {
      const response = await axios.get('/admin/posts/pending');
      setPosts(response.data.data.posts || []);
    } catch (err) {
      console.error('Failed to fetch pending posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const moderatePost = async (id, approved) => {
    try {
      await axios.put(`/admin/posts/${id}/moderate`, { approved });
      setPosts(posts.filter(p => p.id !== id));
    } catch (err) {
      alert('Ошибка модерации поста');
    }
  };

  const deletePost = async (id) => {
    if (!confirm('Вы уверены, что хотите удалить этот пост?')) return;
    
    try {
      await axios.delete(`/admin/posts/${id}`);
      setPosts(posts.filter(p => p.id !== id));
    } catch (err) {
      alert('Ошибка удаления поста');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Модерация постов</h2>
      
      {posts.length === 0 ? (
        <p className="text-center text-gray-600 py-8">Нет постов на модерации ✅</p>
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <div key={post.id} className="border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-2">{post.title}</h3>
              <p className="text-gray-600 mb-3 line-clamp-2">{post.body}</p>
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Автор: {post.author?.name} | Узел: {post.node}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => moderatePost(post.id, true)}
                    className="btn btn-success text-sm flex items-center gap-2"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Одобрить
                  </button>
                  <button
                    onClick={() => moderatePost(post.id, false)}
                    className="btn btn-secondary text-sm flex items-center gap-2"
                  >
                    <XMarkIcon className="h-4 w-4" />
                    Отклонить
                  </button>
                  <button
                    onClick={() => deletePost(post.id)}
                    className="btn btn-danger text-sm flex items-center gap-2"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Управление гайдами
function AdminGuides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGuides();
  }, []);

  const fetchGuides = async () => {
    try {
      const response = await axios.get('/admin/guides');
      setGuides(response.data.data.guides || []);
    } catch (err) {
      console.error('Failed to fetch guides:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteGuide = async (id) => {
    if (!confirm('Вы уверены, что хотите удалить этот гайд?')) return;
    
    try {
      await axios.delete(`/admin/guides/${id}`);
      setGuides(guides.filter(g => g.id !== id));
    } catch (err) {
      alert('Ошибка удаления гайда');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold mb-6">Управление гайдами</h2>
      
      <div className="mb-6">
        <button className="btn btn-primary">
          + Добавить гайд
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">Название</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Марка</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Модель</th>
              <th className="px-4 py-3 text-left text-sm font-semibold">Год</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {guides.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                  Гайды не найдены
                </td>
              </tr>
            ) : (
              guides.map(guide => (
                <tr key={guide.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{guide.title}</td>
                  <td className="px-4 py-3 text-sm">{guide.brand}</td>
                  <td className="px-4 py-3 text-sm">{guide.model}</td>
                  <td className="px-4 py-3 text-sm">{guide.year || '—'}</td>
                  <td className="px-4 py-3 text-sm text-right">
                    <button
                      onClick={() => deleteGuide(guide.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Главный компонент админ-панели
export default function AdminPanel() {
  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Административная панель</h1>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Боковое меню */}
        <div className="md:col-span-1">
          <div className="card space-y-2">
            <Link 
              to="/admin" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChartBarIcon className="h-5 w-5 text-gray-600" />
              <span>Dashboard</span>
            </Link>

            <Link 
              to="/admin/users" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <UsersIcon className="h-5 w-5 text-gray-600" />
              <span>Пользователи</span>
            </Link>

            <Link 
              to="/admin/posts" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <DocumentTextIcon className="h-5 w-5 text-gray-600" />
              <span>Посты</span>
            </Link>

            <Link 
              to="/admin/guides" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <BookOpenIcon className="h-5 w-5 text-gray-600" />
              <span>Гайды</span>
            </Link>
          </div>
        </div>

        {/* Контент */}
        <div className="md:col-span-3">
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="guides" element={<AdminGuides />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

